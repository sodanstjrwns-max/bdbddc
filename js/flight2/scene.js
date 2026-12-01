/* ============================================================
 * 치석 플라이트 2 — 3D 무대
 * 금빛 밤하늘 아래 치아 능선·잇몸 협곡을 깊이 방향으로 날아간다.
 * 규칙은 sim.js 가 갖고, 여기는 그 상태를 그리기만 한다.
 * three 좌표: x 좌우, y 위아래, 앞쪽은 -z (규칙의 z 를 뒤집어 쓴다).
 * ============================================================ */
import * as THREE from '../arcade/vendor/three.module.min.js';
import { EffectComposer } from './vendor/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/postprocessing/OutputPass.js';
import { ENEMY_ORDER, ITEM_ORDER } from './data.js';
import { mulberry32 } from './sim.js';
import { C, glowMaterial, molarGeometry, pilotGeometry, enemyGeometries, bossGeometries, itemGeometries, ENEMY_TINT, BOSS_TINT, ITEM_TINT } from './models.js';
import { Particles, Rings, glowSprite } from './fx.js';

const CAM_D = 13.5, FOLLOW = 0.38, CAM_UP = 0.7;
const ZS = 0.62;            // 규칙의 앞쪽 거리를 화면에서는 줄여 그린다(적이 더 크게 보이게)
const EK = 1.28;            // 적을 그리는 배율
const Z_NEAR = 40, Z_FAR = -520;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// 구간별 하늘·빛
const ENV = {
  night: { top: 0x050302, mid: 0x150D07, hor: 0x5A3615, glow: 0xF2B664, glowAmt: 1.0, sun: 0, stars: 1, cloud: 0x3A2411, cloudAmt: 0.5,
    fog: 0x1C1108, fogD: 0.0034, key: 0xFFCF90, keyI: 2.4, fill: 0xB98A5A, fillI: 0.5, hemiS: 0x5A4228, hemiG: 0x140A05, hemiI: 0.5,
    gumA: 0x2C0B0E, gumB: 0x8E3238, rim: 0xFFB060, tooth: 0xEFE4D0, line: 0xF0D49C, envI: 0.3, expo: 1.0 },
  storm: { top: 0x020706, mid: 0x08201D, hor: 0x17584F, glow: 0x8FF0DA, glowAmt: 0.85, sun: 0, stars: 0.12, cloud: 0x2A7067, cloudAmt: 1.5,
    fog: 0x0A2522, fogD: 0.0046, key: 0xC0FFEE, keyI: 2.1, fill: 0x6FB0A2, fillI: 0.5, hemiS: 0x347A70, hemiG: 0x071211, hemiI: 0.55,
    gumA: 0x1C1020, gumB: 0x5E3350, rim: 0x7FE8D4, tooth: 0xD8ECE5, line: 0xBFF7EA, envI: 0.3, expo: 1.0 },
  dawn: { top: 0x15122A, mid: 0x6A3644, hor: 0xEC9C60, glow: 0xFFD79C, glowAmt: 1.05, sun: 1, stars: 0.1, cloud: 0xF0AC90, cloudAmt: 1.0,
    fog: 0x94603F, fogD: 0.0023, key: 0xFFDDB0, keyI: 2.9, fill: 0xFFC198, fillI: 0.7, hemiS: 0xD9A27C, hemiG: 0x3A201A, hemiI: 0.7,
    gumA: 0x3A1216, gumB: 0x9A3F3A, rim: 0xFFCF98, tooth: 0xFFF0DC, line: 0xFFE9C4, envI: 0.45, expo: 0.98 }
};
const ENV_KEYS = ['night', 'storm', 'dawn'];
const COLOR_KEYS = ['top', 'mid', 'hor', 'glow', 'cloud', 'fog', 'key', 'fill', 'hemiS', 'hemiG', 'gumA', 'gumB', 'rim', 'tooth', 'line'];
const NUM_KEYS = ['glowAmt', 'sun', 'stars', 'cloudAmt', 'fogD', 'keyI', 'fillI', 'hemiI', 'envI', 'expo'];
function envState(key) { const e = ENV[key], o = {}; COLOR_KEYS.forEach((k) => { o[k] = C(e[k]); }); NUM_KEYS.forEach((k) => { o[k] = e[k]; }); return o; }

const NOISE = `
float hgt(vec2 p){
  float a = abs(p.x);
  float prof = smoothstep(uBed, uBed + uBank, a);
  float n = sin(p.x*0.13 + p.y*0.07)*0.5 + sin(p.y*0.19 - p.x*0.05 + 1.7)*0.35 + sin(p.x*0.31 + p.y*0.23)*0.15;
  float far = smoothstep(uBed + uBank, uBed + uBank + 70.0, a);
  return -uFloor + prof*uBankH + n*(0.5 + prof*1.6) + far*14.0*(0.5 + 0.5*sin(p.y*0.031 + p.x*0.017));
}`;

export class Stage {
  constructor({ canvas, quality = 'high', reduced = false }) {
    this.canvas = canvas; this.reduced = reduced; this.quality = quality;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.18;
    r.setClearColor(0x100C08, 1);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(52, 1, 0.3, 1600);
    this.t = 0; this.scroll = 0; this.speed = 62; this.mode = 'attract'; this.modeT = 0;
    this.shakeAmt = 0; this.kick = 0; this.flashAmt = 0; this.lightning = 0;
    this.ax = 12; this.ay = 6.4; this.floorY = 10; this.bed = 15;
    this.rnd = mulberry32(20261201);
    this.env = envState('night'); this.envFrom = envState('night'); this.envTo = envState('night'); this.envK = 1; this.envKey = 'night';
    this.camPos = new THREE.Vector3(0, 1, CAM_D); this.camTgt = new THREE.Vector3(0, 0, -60); this.camRoll = 0;
    this._v = new THREE.Vector3(); this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._s = new THREE.Vector3(); this._c = new THREE.Color();
    this.pilotPos = new THREE.Vector3(); this.pilotVel = new THREE.Vector3();

    this._buildEnvMap();
    this._buildSky(); this._buildLights(); this._buildTerrain(); this._buildPilot(); this._buildActors(); this._buildFx();
    this._buildPost();
    this.setQuality(quality);
    this.applyEnv();
  }

  // ---------- 준비 ----------
  _buildEnvMap() {
    // 반사에 쓸 작은 가상 방(위는 따뜻한 빛, 아래는 어둡게)
    const s = new THREE.Scene();
    const g = new THREE.SphereGeometry(10, 24, 16), P = g.attributes.position, col = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i) / 10, z = P.getZ(i) / 10;
      const k = 0.06 + Math.pow(Math.max(0, y), 1.2) * 0.9 + Math.pow(Math.max(0, -z), 3) * 1.6 * (1 - Math.abs(y));
      col[i * 3] = k * 1.0; col[i * 3 + 1] = k * 0.82; col[i * 3 + 2] = k * 0.6;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pm.fromScene(s, 0.04).texture; pm.dispose(); g.dispose();
    this.scene.environment = this.envTex;
  }

  _buildSky() {
    this.skyU = {
      uTop: { value: C(0) }, uMid: { value: C(0) }, uHor: { value: C(0) }, uGlow: { value: C(0) }, uCloud: { value: C(0) }, uFog: { value: C(0) },
      uGlowAmt: { value: 1 }, uSun: { value: 0 }, uStars: { value: 1 }, uCloudAmt: { value: 0.5 }, uTime: { value: 0 }, uFlash: { value: 0 }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; }',
      fragmentShader: `
        uniform vec3 uTop,uMid,uHor,uGlow,uCloud,uFog; uniform float uGlowAmt,uSun,uStars,uCloudAmt,uTime,uFlash; varying vec3 vDir;
        float hash(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
          float a=hash(vec3(i,1.0)), b=hash(vec3(i+vec2(1,0),1.0)), c=hash(vec3(i+vec2(0,1),1.0)), d=hash(vec3(i+vec2(1,1),1.0));
          return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
        void main(){
          vec3 d = normalize(vDir); float h = d.y;
          vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.2, h));
          col = mix(col, uTop, smoothstep(0.14, 0.72, h));
          // 가는 길 끝(-z)의 빛
          vec3 gd = normalize(vec3(d.x, d.y*2.6 - 0.02, d.z));
          float fwd = max(0.0, dot(gd, vec3(0.0, 0.0, -1.0)));
          col += uGlow * (pow(fwd, 5.0)*0.3 + pow(fwd, 30.0)*0.55) * uGlowAmt;
          // 해
          vec3 sd = normalize(vec3(0.0, 0.052, -1.0));
          float sun = dot(d, sd);
          col += uGlow * (smoothstep(0.9984, 0.9992, sun)*5.0 + pow(max(sun,0.0), 90.0)*1.3) * uSun;
          // 구름 띠
          vec2 cp = d.xz / (abs(h) + 0.12);
          float cl = n2(cp*0.55 + vec2(uTime*0.012, uTime*0.05))*0.6 + n2(cp*1.4 - vec2(uTime*0.02, 0.0))*0.4;
          cl = smoothstep(0.48, 0.86, cl) * smoothstep(0.0, 0.1, h) * (1.0 - smoothstep(0.35, 0.9, h));
          col = mix(col, uCloud * (0.8 + uFlash*5.0), cl * 0.6 * uCloudAmt);
          // 별
          vec3 sp = d*150.0; vec3 g = floor(sp); float st = hash(g);
          float sq = length(fract(sp) - 0.5);
          float tw = 0.55 + 0.45*sin(uTime*2.2 + st*90.0);
          col += vec3(1.0, 0.92, 0.76) * step(0.988, st) * smoothstep(0.16 + fract(st*37.0)*0.14, 0.0, sq) * tw * smoothstep(0.03, 0.35, h) * uStars * (1.0 - cl) * 1.6;
          col += uGlow * uFlash * 0.35;
          col = mix(uFog, col, smoothstep(-0.06, 0.012, h));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), mat);
    this.sky.renderOrder = -10; this.sky.frustumCulled = false;
    this.scene.add(this.sky);
  }

  _buildLights() {
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
    this.key = new THREE.DirectionalLight(0xffffff, 2); this.key.position.set(-0.25, 0.5, -1);          // 길 끝에서 오는 역광
    this.fill = new THREE.DirectionalLight(0xffffff, 1); this.fill.position.set(0.5, 0.8, 1);            // 카메라 쪽 보조광
    this.scene.add(this.hemi, this.key, this.fill);
    this.scene.fog = new THREE.FogExp2(0x24160B, 0.003);
  }

  _buildTerrain() {
    const U = this.floorU = {
      uScroll: { value: 0 }, uBed: { value: 15 }, uBank: { value: 9 }, uFloor: { value: 10 }, uBankH: { value: 8 },
      uGumA: { value: C(0) }, uGumB: { value: C(0) }, uRim: { value: C(0) }, uFog: { value: C(0) }, uFogD: { value: 0.003 },
      uKey: { value: C(0) }, uKeyDir: { value: new THREE.Vector3(-0.25, 0.5, -1).normalize() }, uHemi: { value: C(0) }, uFlash: { value: 0 }
    };
    const geo = new THREE.PlaneGeometry(520, Z_NEAR - Z_FAR + 40, 96, 150);
    geo.rotateX(-Math.PI / 2); geo.translate(0, 0, (Z_NEAR + Z_FAR) / 2);
    const mat = new THREE.ShaderMaterial({
      uniforms: U, fog: false,
      vertexShader: `
        uniform float uScroll,uBed,uBank,uFloor,uBankH; varying vec3 vW; varying vec3 vN; varying vec2 vT; varying float vProf;
        ${NOISE}
        void main(){
          vec2 t = vec2(position.x, position.z - uScroll);
          float h = hgt(t); float e = 1.6;
          vec3 p = vec3(position.x, h, position.z);
          float hx = hgt(t + vec2(e, 0.0)), hz = hgt(t + vec2(0.0, e));
          vN = normalize(vec3(h - hx, e, h - hz));
          vT = t; vProf = smoothstep(uBed, uBed + uBank, abs(position.x));
          vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: `
        uniform vec3 uGumA,uGumB,uRim,uFog,uKey,uKeyDir,uHemi; uniform float uFogD,uFlash; varying vec3 vW; varying vec3 vN; varying vec2 vT; varying float vProf;
        void main(){
          vec3 n = normalize(vN);
          float rug = sin(vT.y*0.42 + sin(vT.x*0.21)*2.2)*0.5 + 0.5;                 // 잇몸 주름
          float spot = sin(vT.x*1.3)*sin(vT.y*1.1);
          float fold = smoothstep(0.42, 0.5, rug) * (1.0 - smoothstep(0.5, 0.58, rug));        // 주름 골
          vec3 base = mix(uGumA, uGumB, clamp(vProf*0.5 + rug*0.42 + spot*0.05, 0.0, 1.0)) * (1.0 - fold*0.35);
          vec3 v = normalize(cameraPosition - vW);
          float dif = max(dot(n, uKeyDir), 0.0);
          float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
          vec3 hv = normalize(uKeyDir + v);
          float spec = pow(max(dot(n, hv), 0.0), 70.0);
          float path = exp(-pow(vW.x - cameraPosition.x*0.4, 2.0)*0.004) * smoothstep(-70.0, -300.0, vW.z);          // 길 끝 빛이 바닥에 비친다
          vec3 col = base * (uHemi*0.5 + uKey*dif*0.34) + uRim*fres*0.07 + uKey*spec*(0.08 + rug*0.22) + uRim*path*0.12*(0.4 + rug*0.8) + uRim*uFlash*0.25;
          float d = length(cameraPosition - vW);
          float f = 1.0 - exp(-pow(d*uFogD, 2.0));
          col = mix(col, uFog, f);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    this.floor = new THREE.Mesh(geo, mat); this.floor.frustumCulled = false;
    this.scene.add(this.floor);

    // 치아 능선: 가까운 줄 + 먼 줄
    const mg = molarGeometry();
    this.toothMat = new THREE.MeshStandardMaterial({ color: 0xF7EFE0, roughness: 0.36, metalness: 0.0, envMapIntensity: 1.0 });
    this.gumMat = new THREE.MeshStandardMaterial({ color: 0xB0584A, roughness: 0.6, metalness: 0.0, envMapIntensity: 0.3 });
    const N1 = 44, N2 = 18;
    this.teeth = new THREE.InstancedMesh(mg, this.toothMat, N1 + N2); this.teeth.frustumCulled = false;
    this.mounds = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 10), this.gumMat, N1 + N2); this.mounds.frustumCulled = false;
    this.toothData = [];
    const range = Z_NEAR - Z_FAR, rnd = this.rnd;
    for (let i = 0; i < N1 + N2; i++) {
      const near = i < N1, side = i % 2 ? 1 : -1, n = near ? N1 : N2, k = near ? i : i - N1;
      this.toothData.push({
        near, side, q: Z_FAR + (Math.floor(k / 2) + (side > 0 ? 0.5 : 0) + (rnd() - 0.5) * 0.5) * (range / (n / 2)),
        off: near ? rnd() * 6 : 24 + rnd() * 18, s: near ? 4.2 + rnd() * 3.0 : 10 + rnd() * 8, h: near ? 1.1 + rnd() * 0.6 : 1.3 + rnd() * 0.8,
        ry: rnd() * 6.28, tilt: (rnd() - 0.5) * 0.22, tilt2: (rnd() - 0.5) * 0.16
      });
    }
    this.scene.add(this.mounds, this.teeth);

    // 지평선의 큰 치아 그림자(움직이지 않는다)
    const NR = 16;
    this.ridge = new THREE.InstancedMesh(mg, this.toothMat, NR); this.ridge.frustumCulled = false;
    for (let i = 0; i < NR; i++) {
      const x = (i - (NR - 1) / 2) * 62 + (rnd() - 0.5) * 30; if (Math.abs(x) < 46) { this._m.makeScale(0, 0, 0); this.ridge.setMatrixAt(i, this._m); continue; }
      const s = 26 + rnd() * 30 + Math.abs(x) * 0.07;
      this._m.compose(this._v.set(x, -14 + s * 0.55, Z_FAR + 30 - rnd() * 60), this._q.setFromEuler(this._e.set((rnd() - 0.5) * 0.2, rnd() * 6, (rnd() - 0.5) * 0.3)), this._s.set(s, s * (1.3 + rnd() * 0.6), s));
      this.ridge.setMatrixAt(i, this._m);
    }
    this.scene.add(this.ridge);
  }

  hgt(x, q) {
    const a = Math.abs(x), U = this.floorU, bed = U.uBed.value, bank = U.uBank.value;
    const prof = sstep(bed, bed + bank, a);
    const n = Math.sin(x * 0.13 + q * 0.07) * 0.5 + Math.sin(q * 0.19 - x * 0.05 + 1.7) * 0.35 + Math.sin(x * 0.31 + q * 0.23) * 0.15;
    const far = sstep(bed + bank, bed + bank + 70, a);
    return -U.uFloor.value + prof * U.uBankH.value + n * (0.5 + prof * 1.6) + far * 14 * (0.5 + 0.5 * Math.sin(q * 0.031 + x * 0.017));
  }

  _buildPilot() {
    const g = this.pilot = new THREE.Group();
    this.pilotMat = glowMaterial({ roughness: 0.3, metalness: 0.12, envMapIntensity: 1.1 });
    this.pilotMesh = new THREE.Mesh(pilotGeometry(), this.pilotMat);
    g.add(this.pilotMesh);
    // 분사 불꽃
    const fg = new THREE.ConeGeometry(0.115, 0.8, 10, 1, true); fg.translate(0, -0.5, 0);
    this.flameMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) } },
      vertexShader: 'varying float vK; void main(){ vK = clamp(-position.y/0.8, 0.0, 1.0); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform float uA; uniform vec3 uTint; varying float vK; void main(){ vec3 c = mix(vec3(2.6,1.9,1.0), vec3(1.9,0.55,0.12), smoothstep(0.0,0.55,vK))*uTint; float a = pow(1.0 - vK, 1.6); gl_FragColor = vec4(c*a*uA, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    });
    this.flames = [-1, 1].map((sx) => { const m = new THREE.Mesh(fg, this.flameMat); m.position.set(sx * 0.21, -0.37, 0.62); g.add(m); return m; });
    this.engineGlow = glowSprite(new THREE.Color(1.6, 0.9, 0.35), 0.5); this.engineGlow.scale.setScalar(1.6); this.engineGlow.position.set(0, -0.6, 0.66); g.add(this.engineGlow);
    g.scale.setScalar(1.24);
    // 보호막
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(1.75, 28, 20), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0 }, uT: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = position; vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform float uA,uT; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 3.6); float band = 0.7 + 0.3*sin(vP.y*9.0 - uT*7.0); gl_FragColor = vec4(vec3(0.6,1.4,1.2)*f*band*uA*1.25, 1.0); }'
    }));
    this.shield.visible = false; g.add(this.shield);
    this.scene.add(g);
    // 목도리 자락 두 가닥
    this.ribbons = [0, 1].map((i) => {
      const N = 7, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 2 * 3), idx = [];
      for (let k = 0; k < N - 1; k++) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: i ? 0xB8432E : 0xD2543A, roughness: 0.7, side: THREE.DoubleSide, emissive: 0x4A140A, emissiveIntensity: 0.6 }));
      mesh.frustumCulled = false; this.scene.add(mesh);
      return { mesh, pos, N, pts: Array.from({ length: N }, () => new THREE.Vector3()), init: false, ph: i * 1.7, len: i ? 0.16 : 0.2 };
    });
  }

  _buildActors() {
    const eg = enemyGeometries(), CAP = 56;
    this.enemyMat = glowMaterial({ roughness: 0.5, metalness: 0.05, envMapIntensity: 0.7 });
    this.enemyMesh = {};
    for (const k of ENEMY_ORDER) {
      const m = new THREE.InstancedMesh(eg[k], this.enemyMat, CAP); m.count = 0; m.frustumCulled = false;
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3).fill(1), 3);
      this.enemyMesh[k] = m; this.scene.add(m);
    }
    const ig = itemGeometries();
    this.itemMat = glowMaterial({ roughness: 0.3, metalness: 0.1 });
    this.itemMesh = {};
    for (const k of ITEM_ORDER) { const m = new THREE.InstancedMesh(ig[k], this.itemMat, 8); m.count = 0; m.frustumCulled = false; this.itemMesh[k] = m; this.scene.add(m); }
    this.haloMesh = new THREE.InstancedMesh(ig.halo, this.itemMat, 8); this.haloMesh.count = 0; this.haloMesh.frustumCulled = false; this.scene.add(this.haloMesh);
    this.itemGlow = [0, 1, 2, 3].map(() => { const s = glowSprite(new THREE.Color(1.2, 1.6, 1.3), 0.5); s.visible = false; this.scene.add(s); return s; });

    // 보스
    this.bossGeo = bossGeometries();
    this.bossMat = glowMaterial({ roughness: 0.45, metalness: 0.08, envMapIntensity: 0.9 });
    this.boss = new THREE.Group(); this.boss.visible = false;
    this.bossMesh = new THREE.Mesh(this.bossGeo.tartarKing, this.bossMat); this.boss.add(this.bossMesh);
    this.bossAura = glowSprite(new THREE.Color(2, 1.2, 0.5), 0.5); this.bossAura.scale.setScalar(4.4); this.bossAura.position.z = -1.2; this.bossAura.renderOrder = -1; this.boss.add(this.bossAura);
    this.bossOrbit = new THREE.InstancedMesh(eg.tartar, this.enemyMat, 6); this.bossOrbit.frustumCulled = false; this.boss.add(this.bossOrbit);
    this.orbitGeo = { tartarKing: eg.tartar, sodaTyrant: eg.sugar, coffeeKing: eg.sugar };
    this.scene.add(this.boss);

    // 탄(길게 늘인 빛줄기)
    const bg = new THREE.OctahedronGeometry(1, 0); bg.scale(0.11, 0.11, 2.3);
    this.shotMesh = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.5, 1.1), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }), 96);
    this.shotMesh.count = 0; this.shotMesh.frustumCulled = false; this.scene.add(this.shotMesh);

    // 조준 표시
    this.reticle = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 4, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.9), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
    this.reticle.visible = false; this.reticle.renderOrder = 5; this.scene.add(this.reticle);
  }

  _buildFx() {
    this.parts = new Particles(1500); this.scene.add(this.parts.points);
    this.rings = new Rings(18); this.scene.add(this.rings.group);
    // 속도선
    const N = 90, g = new THREE.BoxGeometry(1, 1, 1);
    this.lineMat = new THREE.MeshBasicMaterial({ color: 0xF0D49C, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
    this.lines = new THREE.InstancedMesh(g, this.lineMat, N); this.lines.frustumCulled = false;
    this.lineData = Array.from({ length: N }, () => this._newLine({}, true));
    this.scene.add(this.lines);
    // 충격파 껍질
    this.pulseShell = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 3.0); gl_FragColor = vec4(vec3(1.2,1.7,1.45)*f*uA, 1.0); }'
    }));
    this.pulseShell.visible = false; this.pulseT = 9; this.scene.add(this.pulseShell);
    this.ambT = 0;
  }
  _newLine(o, first) {
    const a = this.rnd() * 6.283, r = 9 + this.rnd() * 26;
    o.x = Math.cos(a) * r; o.y = Math.sin(a) * r * 0.7 + 2; o.z = first ? -260 + this.rnd() * 280 : -260 - this.rnd() * 40; o.len = 4 + this.rnd() * 9; o.w = 0.025 + this.rnd() * 0.04;
    return o;
  }

  _buildPost() {
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.6, 0.92);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  setQuality(q) {
    this.quality = q;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : 1.25);
    this.lines.count = q === 'high' ? 90 : 46;
    this.resize();
  }

  // ---------- 화면 크기 → 조종 범위 ----------
  resize() {
    const W = this.canvas.clientWidth || window.innerWidth, H = this.canvas.clientHeight || window.innerHeight;
    if (!W || !H) return { ax: this.ax, ay: this.ay };
    this.W = W; this.H = H;
    const asp = W / H; this.portrait = asp < 0.82;
    const fov = this.fov0 = this.portrait ? 68 : asp < 1.3 ? 60 : 52;
    this.camera.aspect = asp; this.camera.fov = fov; this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(this.pixelRatio || 1); this.renderer.setSize(W, H, false);
    this.composer.setPixelRatio(this.pixelRatio || 1); this.composer.setSize(W, H);
    this.parts.setScale(H * (this.pixelRatio || 1), fov);
    this.halfH = CAM_D * Math.tan(fov * Math.PI / 360); this.halfW = this.halfH * asp;
    // HUD 자리(위 아래)를 빼고 조종 범위를 잡는다
    const topPad = Math.min(0.3, 96 / H * 2), botPad = Math.min(0.4, (this.portrait ? 150 : 110) / H * 2);
    this.yLo = (-this.halfH * (1 - botPad) + CAM_UP) / (1 - FOLLOW); this.yHi = (this.halfH * (1 - topPad) + CAM_UP) / (1 - FOLLOW);
    this.ax = this.halfW * 0.9 / (1 - FOLLOW);
    this.yMid = (this.yLo + this.yHi) / 2; this.ay = (this.yHi - this.yLo) / 2;
    // 협곡 폭·깊이도 범위에 맞춘다
    const U = this.floorU;
    this.bed = this.ax + (this.portrait ? 4.5 : 8); U.uBed.value = this.bed; U.uBank.value = this.portrait ? 6 : 9;
    this.floorY = this.ay + 5.5 - this.yMid; U.uFloor.value = this.floorY; U.uBankH.value = this.floorY * 0.62;
    return { ax: this.ax, ay: this.ay };
  }
  // 규칙 좌표 ↔ 세계 좌표
  wy(y) { return y + this.yMid; }
  // 화면 점 → 조종 평면 좌표(규칙 좌표)
  screenToPlane(cx, cy) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((cx - rect.left) / rect.width) * 2 - 1, ny = -(((cy - rect.top) / rect.height) * 2 - 1);
    return { x: nx * this.halfW / (1 - FOLLOW), y: (ny * this.halfH + CAM_UP) / (1 - FOLLOW) - this.yMid };
  }
  project(x, y, z) {
    const v = this._v.set(x, this.wy(y), -z * ZS).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.W, y: (-v.y * 0.5 + 0.5) * this.H, ok: v.z < 1 && v.z > -1 };
  }

  // ---------- 구간 분위기 ----------
  setSector(index, instant) {
    const key = ENV_KEYS[index % 3];
    if (key === this.envKey && !instant) return;
    this.envKey = key; this.envTo = envState(key);
    if (instant) { this.env = envState(key); this.envK = 1; this.applyEnv(); return; }
    this.envFrom = {}; COLOR_KEYS.forEach((k) => { this.envFrom[k] = this.env[k].clone(); }); NUM_KEYS.forEach((k) => { this.envFrom[k] = this.env[k]; });
    this.envK = 0;
  }
  applyEnv() {
    const e = this.env, S = this.skyU, F = this.floorU;
    S.uTop.value.copy(e.top); S.uMid.value.copy(e.mid); S.uHor.value.copy(e.hor); S.uGlow.value.copy(e.glow); S.uCloud.value.copy(e.cloud); S.uFog.value.copy(e.fog);
    S.uGlowAmt.value = e.glowAmt; S.uSun.value = e.sun; S.uStars.value = e.stars; S.uCloudAmt.value = e.cloudAmt;
    this.scene.fog.color.copy(e.fog); this.scene.fog.density = e.fogD;
    this.key.color.copy(e.key); this.key.intensity = e.keyI; this.fill.color.copy(e.fill); this.fill.intensity = e.fillI;
    this.hemi.color.copy(e.hemiS); this.hemi.groundColor.copy(e.hemiG); this.hemi.intensity = e.hemiI;
    F.uGumA.value.copy(e.gumA); F.uGumB.value.copy(e.gumB); F.uRim.value.copy(e.rim); F.uFog.value.copy(e.fog); F.uFogD.value = e.fogD;
    F.uKey.value.copy(e.key); F.uHemi.value.copy(e.hemiS).lerp(this._c.setRGB(1, 1, 1), 0.6).multiplyScalar(e.hemiI * 1.25);
    this.toothMat.color.copy(e.tooth); this.gumMat.color.copy(e.gumB).lerp(e.gumA, 0.5);
    this.lineMat.color.copy(e.line);
    this.scene.environmentIntensity = e.envI; this.renderer.toneMappingExposure = e.expo;
  }

  setMode(mode) { if (this.mode !== mode) { this.mode = mode; this.modeT = 0; } }
  shake(a) { this.shakeAmt = Math.min(1.4, Math.max(this.shakeAmt, a * (this.reduced ? 0.12 : 1))); }

  // ---------- 규칙 사건 → 연출 ----------
  handle(events) {
    const P = this.parts, R = this.rings;
    for (const e of events) {
      const y = e.y != null ? this.wy(e.y) : 0, z = e.z != null ? -e.z * ZS : 0;
      switch (e.type) {
        case 'hit': P.burst(e.x, y, z + 0.6, 5, 0xFFE2A6, 9, 0.28, 0.5); break;
        case 'kill': {
          const tint = ENEMY_TINT[e.kind] || 0xffffff, big = e.kind === 'soda';
          P.burst(e.x, y, z, big ? 46 : 22, tint, big ? 22 : 15, 0.75, big ? 1.5 : 1.0);
          P.burst(e.x, y, z, 8, 0xFFF4D8, 7, 0.35, 1.6);
          R.spawn(e.x, y, z, 0.5, big ? 4.6 : 2.5, 0.38, tint, 0.9);
          this.shake(big ? 0.38 : 0.1);
          break;
        }
        case 'wipe': P.burst(e.x, y, z, 12, ENEMY_TINT[e.kind] || 0xffffff, 12, 0.6, 0.9); R.spawn(e.x, y, z, 0.4, 1.9, 0.35, ENEMY_TINT[e.kind] || 0xBFE0FF, 0.7); break;
        case 'shieldKill': P.burst(e.x, y, z, 16, 0x9CF2DE, 16, 0.5, 1); R.spawn(e.x, y, z, 0.5, 3, 0.3, 0x9CF2DE, 1.2); this.shake(0.12); break;
        case 'near': R.spawn(e.x, this.wy(e.y), 0, 1.1, 3.0, 0.4, 0xF0D49C, 1.1); P.burst(e.x, this.wy(e.y), 0.5, 10, 0xF0D49C, 10, 0.4, 0.7); break;
        case 'hurt': P.burst(e.x, y, 0, 40, 0xFF6A4A, 20, 0.8, 1.3); R.spawn(e.x, y, 0, 0.8, 6, 0.45, 0xFF6A4A, 1.6); this.shake(0.75); break;
        case 'item': P.burst(e.x, y, 0, 30, ITEM_TINT[e.kind], 16, 0.8, 1.0); R.spawn(e.x, y, 0, 0.8, 3.8, 0.5, ITEM_TINT[e.kind], 1.1); R.spawn(e.x, y, 0, 0.4, 2.4, 0.35, 0xF0D49C, 0.9); break;
        case 'pulse':
          this.pulseT = 0; this.pulseAt = [e.x, y]; this.kick = 1; this.shake(0.6);
          R.spawn(e.x, y, 0, 1, 24, 0.7, 0x9CF2DE, 2.4, true); R.spawn(e.x, y, -6, 1, 18, 0.85, 0xF0D49C, 1.8, true); R.spawn(e.x, y, -14, 1, 13, 1.0, 0x9CF2DE, 1.4, true);
          P.burst(e.x, y, 0, 70, 0xBFF7EA, 42, 0.7, 1.2);
          break;
        case 'bossHit': {
          const a = this.rnd() * 6.283, rr = 2 + this.rnd() * 1.6;
          P.burst(e.x + Math.cos(a) * rr, y + Math.sin(a) * rr, z + 3.5, e.cause === 'shot' ? 5 : 30, 0xFFE2A6, 12, 0.35, 0.8);
          if (e.cause !== 'shot') this.shake(0.3);
          break;
        }
        case 'bossDown':
          this.bossDie = { t: 0, x: e.x, y, z, tint: BOSS_TINT[e.key] };
          this.shake(1.2); this.flashAmt = 1;
          break;
        default: break;
      }
    }
  }

  // ---------- 프레임 갱신 ----------
  // s: 규칙 상태(없으면 대기 화면), dt: 화면 시간
  update(s, dt) {
    const t = (this.t += dt);
    this.modeT += dt;
    const play = this.mode === 'play' && s;
    // 분위기 보간
    if (this.envK < 1) {
      this.envK = Math.min(1, this.envK + dt / 3.2);
      const k = this.envK * this.envK * (3 - 2 * this.envK);
      COLOR_KEYS.forEach((c) => this.env[c].copy(this.envFrom[c]).lerp(this.envTo[c], k));
      NUM_KEYS.forEach((n) => { this.env[n] = this.envFrom[n] + (this.envTo[n] - this.envFrom[n]) * k; });
      this.applyEnv();
    }
    // 번개(탄산 폭풍)
    if (this.envKey === 'storm' && this.envK > 0.6 && !this.reduced) { if (this.rnd() < dt * 0.22) this.lightning = 1; }
    this.lightning = Math.max(0, this.lightning - dt * 3.2);
    const fl = this.lightning > 0 ? this.lightning * (0.6 + 0.4 * Math.sin(t * 70)) : 0;
    this.skyU.uFlash.value = fl; this.floorU.uFlash.value = fl; this.skyU.uTime.value = t;
    if (fl > 0) { this.hemi.intensity = this.env.hemiI + fl * 2.2; } else if (this.envK >= 1) this.hemi.intensity = this.env.hemiI;

    // 속도
    const diff = play ? Math.min(2.4, 1 + (s.loop * 3 + s.sector) * 0.1 + (s.phase === 'boss' ? -0.25 : 0)) : this.mode === 'over' ? 0.35 : 0.8;
    this.speed += (62 * diff - this.speed) * Math.min(1, dt * 1.5);
    this.scroll += this.speed * dt;
    this.floorU.uScroll.value = this.scroll;

    this._updateTerrain();
    this._updatePilot(s, dt, play);
    this._updateCamera(s, dt, play);
    this._updateActors(s, dt, play);
    this._updateFx(s, dt, play);
  }

  _updateTerrain() {
    const range = Z_NEAR - Z_FAR;
    for (let i = 0; i < this.toothData.length; i++) {
      const d = this.toothData[i];
      let z = d.q + this.scroll; z = ((z - Z_FAR) % range + range) % range + Z_FAR;
      const x = d.side * (this.bed + (this.portrait ? 3.5 : 6) + d.off + d.s * 0.35);
      const y = this.hgt(x, z - this.scroll);
      this._q.setFromEuler(this._e.set(d.tilt, d.ry, d.tilt2 - d.side * 0.06));
      this._m.compose(this._v.set(x, y + d.s * d.h * 0.72, z), this._q, this._s.set(d.s, d.s * d.h, d.s));
      this.teeth.setMatrixAt(i, this._m);
      this._m.compose(this._v.set(x, y - d.s * 0.1, z), this._q.identity(), this._s.set(d.s * 1.42, d.s * 0.46, d.s * 1.42));
      this.mounds.setMatrixAt(i, this._m);
    }
    this.teeth.instanceMatrix.needsUpdate = true; this.mounds.instanceMatrix.needsUpdate = true;
  }

  _updatePilot(s, dt, play) {
    const p = this.pilot, t = this.t;
    let x, y, vx = 0, vy = 0, lean = -0.2;
    if (play) { x = s.px; y = this.wy(s.py); vx = s.pvx; vy = s.pvy; }
    else if (this.mode === 'over') {
      this.fallV = (this.fallV || 0) + dt * 9; x = this.pilotPos.x; y = this.pilotPos.y - this.fallV * dt;
      if (y < -this.floorY + 1.5) y = -this.floorY + 1.5;
    } else { x = Math.sin(t * 0.45) * 0.5; y = this.wy(0) + Math.sin(t * 1.3) * 0.28; vx = Math.cos(t * 0.45) * 2; lean = -0.16; }
    if (this.mode !== 'over') this.fallV = 0;
    this.pilotVel.set(vx, vy, 0);
    p.position.set(x, y + (play ? Math.sin(t * 3.1) * 0.05 : 0), 0); this.pilotPos.copy(p.position);
    const bank = clamp(-vx * 0.03, -0.62, 0.62), pitch = clamp(vy * 0.018, -0.3, 0.3);
    if (this.mode === 'over') { p.rotation.x += dt * 2.6; p.rotation.z += dt * 3.4; }
    else {
      p.rotation.z += (bank - p.rotation.z) * Math.min(1, dt * 9);
      p.rotation.x += (lean + pitch - p.rotation.x) * Math.min(1, dt * 9);
      p.rotation.y += (clamp(-vx * 0.012, -0.3, 0.3) - p.rotation.y) * Math.min(1, dt * 9);
    }
    // 무적 깜박임 · 보호막
    const inv = play && s.inv > 0 && s.shield <= 0;
    this.pilotMesh.visible = !inv || Math.floor(t * 16) % 2 === 0;
    const sh = play ? Math.min(1, s.shield * 2.5) : 0;
    this.shield.visible = sh > 0.01; this.shield.material.uniforms.uA.value = sh * (0.7 + 0.3 * Math.sin(t * 9)); this.shield.material.uniforms.uT.value = t;
    // 불꽃
    const boost = this.mode === 'over' ? 0.2 : 1 + (play && s.power > 0 ? 0.5 : 0);
    this.flameMat.uniforms.uTint.value.setRGB(1, 1, 1); if (play && s.power > 0) this.flameMat.uniforms.uTint.value.setRGB(0.6, 1.25, 1.1);
    this.flames.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 40 + i) * 0.12, (1.0 + Math.sin(t * 53 + i * 2) * 0.22 + Math.abs(vx) * 0.01) * boost, 1); });
    this.engineGlow.quaternion.copy(this.camera.quaternion).premultiply(this._q.copy(p.quaternion).invert());
    this.engineGlow.scale.setScalar(1.5 * boost + Math.sin(t * 31) * 0.12);
    // 배기 입자
    if (this.mode !== 'over' || this.modeT < 1.4) {
      for (const f of this.flames) {
        f.getWorldPosition(this._v);
        const smoke = this.mode === 'over';
        this.parts.emit(this._v.x, this._v.y - 0.3, this._v.z + 0.2, (this.rnd() - 0.5) * 1.2, -2 - this.rnd() * 2 + (smoke ? 5 : 0), 12 + this.rnd() * 8, smoke ? 0x8A6A52 : (play && s.power > 0 ? 0xBFF7EA : 0xFFC878), smoke ? 0.9 : 0.34, smoke ? 1.4 : 0.75);
      }
    }
    // 목도리 자락
    p.updateMatrixWorld(true);
    for (const rb of this.ribbons) {
      const anchor = this._v.set(0.5, -0.16, 0.5).applyMatrix4(p.matrixWorld);
      if (!rb.init) { rb.pts.forEach((q, k) => q.set(anchor.x, anchor.y, anchor.z + k * rb.len)); rb.init = true; }
      rb.pts[0].copy(anchor);
      for (let k = 1; k < rb.N; k++) {
        const prev = rb.pts[k - 1], q = rb.pts[k];
        const wx = Math.sin(t * 9 + k * 0.9 + rb.ph) * 0.09 * k, wy = Math.cos(t * 7.3 + k * 0.8 + rb.ph) * 0.08 * k + 0.02 * k;
        const tx = prev.x + wx * 0.35 + 0.03, ty = prev.y + wy * 0.35, tz = prev.z + rb.len;
        const kk = Math.min(1, dt * (26 - k * 1.4));
        q.x += (tx - q.x) * kk; q.y += (ty - q.y) * kk; q.z += (tz - q.z) * kk;
        // 간격 유지
        const dx = q.x - prev.x, dy = q.y - prev.y, dz = q.z - prev.z, L = Math.hypot(dx, dy, dz) || 1, m = rb.len / L;
        q.set(prev.x + dx * m, prev.y + dy * m, prev.z + dz * m);
      }
      for (let k = 0; k < rb.N; k++) {
        const q = rb.pts[k], w = 0.13 * (1 - k / rb.N * 0.5), tw = Math.sin(t * 6 + k * 0.7 + rb.ph) * 0.5;
        const ox = Math.sin(tw) * w, oy = Math.cos(tw) * w;
        rb.pos.set([q.x - ox, q.y + oy, q.z, q.x + ox, q.y - oy, q.z], k * 6);
      }
      rb.mesh.geometry.attributes.position.needsUpdate = true; rb.mesh.geometry.computeVertexNormals();
    }
  }

  _updateCamera(s, dt, play) {
    const cam = this.camera, t = this.t, P = this.pilotPos;
    let px, py, pz, tx, ty, tz, roll = 0, fov = this.fov0, ease = 6;
    if (play) {
      px = P.x * FOLLOW; py = P.y * FOLLOW + CAM_UP; pz = CAM_D;
      tx = px; ty = py - 0.5; tz = -60;
      roll = clamp(-this.pilotVel.x * 0.0035, -0.07, 0.07);
      ease = 14;
    } else if (this.mode === 'over') {
      const a = 0.9 + this.modeT * 0.25;
      px = P.x + Math.sin(a) * 9; py = P.y + 3.2; pz = Math.cos(a) * 9;
      tx = P.x; ty = P.y + 0.4; tz = -1; ease = 2.2;
    } else {
      // 대기 화면: 뒤 옆에서 따라가는 구도
      const a = (this.portrait ? 0.34 : 0.2) + Math.sin(t * 0.16) * 0.09, R = this.portrait ? (this.H < 640 ? 12.5 : 10.5) : (this.H < 560 ? 7.6 : 6.6);
      px = P.x + Math.sin(a) * R; py = P.y + (this.portrait ? 1.5 : 1.25) + Math.sin(t * 0.21) * 0.25; pz = Math.cos(a) * R;
      tx = P.x; ty = P.y + 0.3; tz = -3; ease = 3;
    }
    // 대기 화면에서는 글자 자리를 비우려고 그림을 옆(세로 화면은 아래)으로 민다
    const at = this.mode === 'attract', wantOx = at && !this.portrait ? -0.27 : 0, wantOy = at ? (this.portrait ? (this.H < 640 ? -0.04 : 0.03) : this.H > 560 ? 0.15 : 0.13) : 0;
    this.viewOx = (this.viewOx || 0) + (wantOx - (this.viewOx || 0)) * Math.min(1, dt * 4); this.viewOy = (this.viewOy || 0) + (wantOy - (this.viewOy || 0)) * Math.min(1, dt * 4);
    if (Math.abs(this.viewOx) > 0.001 || Math.abs(this.viewOy) > 0.001) cam.setViewOffset(this.W, this.H, this.viewOx * this.W, this.viewOy * this.H, this.W, this.H);
    else if (cam.view && cam.view.enabled) cam.clearViewOffset();
    const k = this.modeT < 0.05 && this.t < 0.2 ? 1 : Math.min(1, dt * ease);
    this.camPos.x += (px - this.camPos.x) * k; this.camPos.y += (py - this.camPos.y) * k; this.camPos.z += (pz - this.camPos.z) * k;
    this.camTgt.x += (tx - this.camTgt.x) * k; this.camTgt.y += (ty - this.camTgt.y) * k; this.camTgt.z += (tz - this.camTgt.z) * k;
    this.camRoll += (roll - this.camRoll) * Math.min(1, dt * 5);
    // 흔들림
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 2.6);
    const sh = this.shakeAmt * this.shakeAmt * 0.55;
    cam.position.set(this.camPos.x + Math.sin(t * 61) * sh, this.camPos.y + Math.cos(t * 53) * sh, this.camPos.z);
    cam.up.set(Math.sin(this.camRoll + Math.sin(t * 47) * sh * 0.04), Math.cos(this.camRoll), 0);
    cam.lookAt(this.camTgt.x, this.camTgt.y, this.camTgt.z);
    // 충격파 때 시야가 훅 넓어진다
    this.kick = Math.max(0, this.kick - dt * 2.2);
    const want = fov + (this.reduced ? 0 : this.kick * this.kick * 9) + (play && s.power > 0 && !this.reduced ? 2 : 0);
    if (Math.abs(cam.fov - want) > 0.01) { cam.fov += (want - cam.fov) * Math.min(1, dt * 10); cam.updateProjectionMatrix(); }
    this.sky.position.copy(cam.position);
  }

  _updateActors(s, dt, play) {
    const t = this.t, m = this._m, q = this._q, e3 = this._e, v = this._v, sc = this._s, col = this._c;
    for (const k of ENEMY_ORDER) this.enemyMesh[k].count = 0;
    for (const k of ITEM_ORDER) this.itemMesh[k].count = 0;
    this.haloMesh.count = 0; this.shotMesh.count = 0;
    this.itemGlow.forEach((g) => { g.visible = false; });
    let aim = null;
    if (s) {
      for (const e of s.enemies) {
        const mesh = this.enemyMesh[e.type]; if (mesh.count >= 56) continue;
        const sd = e.seed * 40, pop = sstep(138, 116, e.z), sz = e.r * pop * EK * (e.type === 'tartar' ? 1 : 1.1);
        if (e.type === 'sugar') e3.set(t * (2 + e.seed * 2) + sd, t * 1.3 + sd, sd);
        else if (e.type === 'tartar') e3.set(Math.sin(t * 1.1 + sd) * 0.5, Math.sin(t * 0.9 + sd) * 0.6, t * (0.4 + e.seed) + sd);
        else e3.set(Math.sin(t * 2.3 + sd) * 0.16, Math.sin(t * 1.7 + sd) * 0.3, Math.sin(t * 2 + sd) * 0.22);
        m.compose(v.set(e.x, this.wy(e.y), -e.z * ZS), q.setFromEuler(e3), sc.set(sz, sz, sz));
        const i = mesh.count++; mesh.setMatrixAt(i, m);
        const f = e.flash > 0 ? 1 + e.flash * 34 : 1; mesh.setColorAt(i, col.setRGB(f, f, f));
        if (s.aimId === e.id) aim = e;
      }
      for (const it of s.items) {
        const mesh = this.itemMesh[it.type]; if (mesh.count >= 8) continue;
        const bob = Math.sin(t * 3 + it.id) * 0.25, pop = sstep(138, 120, it.z);
        m.compose(v.set(it.x, this.wy(it.y) + bob, -it.z * ZS), q.setFromEuler(e3.set(0, t * 2.2 + it.id, 0.15)), sc.set(1.25 * pop, 1.25 * pop, 1.25 * pop));
        mesh.setMatrixAt(mesh.count++, m);
        const h = this.haloMesh.count;
        m.compose(v, q.setFromEuler(e3.set(Math.sin(t * 1.4 + it.id) * 0.5, t * 1.1, t * 0.7)), sc.set(1.3 * pop, 1.3 * pop, 1.3 * pop));
        this.haloMesh.setMatrixAt(this.haloMesh.count++, m);
        if (h < 4) { const g = this.itemGlow[h]; g.visible = true; g.position.copy(v); g.quaternion.copy(this.camera.quaternion); g.scale.setScalar(5.5 * pop + Math.sin(t * 5) * 0.4); g.material.uniforms.uColor.value.set(ITEM_TINT[it.type]).multiplyScalar(1.5); }
      }
      for (const b of s.shots) {
        if (this.shotMesh.count >= 96) break;
        v.set(b.x, this.wy(b.y), -b.z * ZS);
        e3.set(Math.atan2(b.vy, 150 * ZS), Math.atan2(-b.vx, 150 * ZS), 0);
        m.compose(v, q.setFromEuler(e3), sc.set(1, 1, 1));
        this.shotMesh.setMatrixAt(this.shotMesh.count++, m);
      }
      if (s.boss && s.aimId === s.boss.id) aim = s.boss;
    }
    for (const k of ENEMY_ORDER) { const me = this.enemyMesh[k]; me.instanceMatrix.needsUpdate = true; me.instanceColor.needsUpdate = true; }
    for (const k of ITEM_ORDER) this.itemMesh[k].instanceMatrix.needsUpdate = true;
    this.haloMesh.instanceMatrix.needsUpdate = true; this.shotMesh.instanceMatrix.needsUpdate = true;

    // 조준 표시
    if (aim && play) {
      const r = (aim.r || 1) * (aim === s.boss ? 0.5 : 1.5 * EK);
      this.reticle.visible = true; this.reticle.position.set(aim.x, this.wy(aim.y), -aim.z * ZS);
      this.reticle.quaternion.copy(this.camera.quaternion); this.reticle.rotateZ(t * 2.4);
      this.reticle.scale.setScalar(r * (1 + Math.sin(t * 12) * 0.06));
    } else this.reticle.visible = false;

    // 보스
    const b = s && s.boss;
    if (b) {
      if (this.bossKey !== b.key) {
        this.bossKey = b.key; this.bossMesh.geometry = this.bossGeo[b.key]; this.bossOrbit.geometry = this.orbitGeo[b.key];
        this.bossAura.material.uniforms.uColor.value.set(BOSS_TINT[b.key]).multiplyScalar(1.3);
      }
      this.boss.visible = true;
      this.boss.position.set(b.x, this.wy(b.y) + Math.sin(t * 1.6) * 0.35, -b.z * ZS);
      this.boss.scale.setScalar(b.r);
      this.bossMesh.rotation.set(Math.sin(t * 0.9) * 0.12, Math.sin(t * 0.6) * 0.28 + (s.px - b.x) * 0.012, Math.sin(t * 1.3) * 0.1);
      const f = b.flash > 0 ? 1 + b.flash * 22 : 1; this.bossMat.color.setRGB(f, f, f);
      this.bossAura.quaternion.copy(this.camera.quaternion); this.bossAura.scale.setScalar(4.2 + Math.sin(t * 3) * 0.3);
      for (let i = 0; i < 6; i++) {
        const a = t * 1.1 + i * 1.047, rr = 1.75 + Math.sin(t * 2 + i) * 0.12;
        m.compose(v.set(Math.cos(a) * rr, Math.sin(a * 1.0 + i) * 0.5, Math.sin(a) * rr * 0.6), q.setFromEuler(e3.set(t + i, t * 1.3, i)), sc.set(0.2, 0.2, 0.2));
        this.bossOrbit.setMatrixAt(i, m); this.bossOrbit.setColorAt(i, col.setRGB(1, 1, 1));
      }
      this.bossOrbit.instanceMatrix.needsUpdate = true; if (this.bossOrbit.instanceColor) this.bossOrbit.instanceColor.needsUpdate = true;
    } else this.boss.visible = false;
  }

  _updateFx(s, dt, play) {
    const t = this.t, P = this.parts;
    // 속도선
    const m = this._m, sp = this.speed * 3.1;
    for (let i = 0; i < this.lines.count; i++) {
      const d = this.lineData[i]; d.z += sp * dt; if (d.z > 30) this._newLine(d, false);
      const len = d.len * (0.6 + this.speed / 62 * 0.5);
      m.compose(this._v.set(d.x + this.camPos.x * 0.6, d.y + this.camPos.y * 0.5, d.z), this._q.identity(), this._s.set(d.w, d.w, len));
      this.lines.setMatrixAt(i, m);
    }
    this.lines.instanceMatrix.needsUpdate = true;
    this.lineMat.opacity = (this.mode === 'over' ? 0.05 : 0.13) + (this.envKey === 'storm' ? 0.12 : 0) + this.kick * 0.3;
    // 떠다니는 것(먼지·탄산 방울)
    this.ambT += dt;
    const every = this.quality === 'high' ? 0.035 : 0.09;
    while (this.ambT > every) {
      this.ambT -= every;
      const storm = this.envKey === 'storm';
      P.emit((this.rnd() - 0.5) * 70 + this.camPos.x, -this.floorY + this.rnd() * (this.floorY + 14), -150 - this.rnd() * 60, 0, storm ? 2.5 + this.rnd() * 3 : 0.3, this.speed * 0.95, storm ? 0x9CF2DE : this.envKey === 'dawn' ? 0xFFE0B8 : 0xF0D49C, 2.6, storm ? 0.9 : 0.55, 0);
    }
    // 충격파 껍질
    if (this.pulseT < 0.8) {
      this.pulseT += dt; const k = this.pulseT / 0.8;
      this.pulseShell.visible = true; this.pulseShell.position.set(this.pulseAt[0], this.pulseAt[1], -2 - k * 10);
      this.pulseShell.scale.setScalar(1 + (1 - Math.pow(1 - k, 3)) * 24); this.pulseShell.material.uniforms.uA.value = (1 - k) * 0.8;
    } else this.pulseShell.visible = false;
    // 보스 폭발(여러 번에 걸쳐 터진다)
    const bd = this.bossDie;
    if (bd) {
      const before = bd.t; bd.t += dt;
      for (let i = 0; i < 6; i++) {
        const at = i * 0.22;
        if (before <= at && bd.t > at) {
          const ox = (this.rnd() - 0.5) * 6, oy = (this.rnd() - 0.5) * 6, last = i === 5;
          P.burst(bd.x + ox, bd.y + oy, bd.z, last ? 150 : 46, last ? 0xFFF4D8 : bd.tint, last ? 42 : 24, last ? 1.5 : 0.9, last ? 2.2 : 1.5);
          this.rings.spawn(bd.x + ox, bd.y + oy, bd.z, 1, last ? 34 : 11, last ? 1.0 : 0.5, last ? 0xFFF4D8 : bd.tint, 2.4, true);
          this.shake(last ? 1.2 : 0.45); if (last) this.flashAmt = 1;
        }
      }
      if (bd.t > 2) this.bossDie = null;
    }
    this.flashAmt = Math.max(0, this.flashAmt - dt * 1.8);
    P.update(dt, this.speed);
    this.rings.update(dt, this.camera);
    this.bloom.strength = 0.42 + this.flashAmt * 0.7 + this.kick * 0.2 + this.lightning * 0.3;
  }

  render(dt) {
    if (this.quality === 'high') this.composer.render(dt);
    else this.renderer.render(this.scene, this.camera);
  }

  // 주인공이 쓰러질 때 한 번
  crash() {
    this.parts.burst(this.pilotPos.x, this.pilotPos.y, 0, 90, 0xFFB070, 26, 1.2, 1.6);
    this.rings.spawn(this.pilotPos.x, this.pilotPos.y, 0, 1, 16, 0.8, 0xFF6A4A, 2.4, true);
    this.shake(1.1);
  }
  reset() {
    this.parts.clear(); this.rings.clear(); this.bossDie = null; this.pulseT = 9; this.kick = 0; this.shakeAmt = 0; this.flashAmt = 0; this.bossKey = null;
    this.pilot.rotation.set(-0.3, 0, 0); this.fallV = 0; this.ribbons.forEach((r) => { r.init = false; });
  }
}
