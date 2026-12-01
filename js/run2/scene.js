/* ============================================================
 * TOOTH RUN 2 — 3D 무대 「밤의 치열」
 * 아이보리 치아가 이어진 길, 잇몸 협곡, 금빛 등불과 안개.
 * 규칙(sim.js)의 state 를 읽어 그리기만 한다. 앞으로 달리는 방향은 -z.
 * 길·협곡·등불은 칸 번호로 다시 쓰는 방식이라 끝없이 이어진다.
 * ============================================================ */
import * as THREE from '../arcade/vendor/three.module.min.js';
import { EffectComposer } from './vendor/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/postprocessing/OutputPass.js';
import { makeRunner, makeObstacle, animateObstacle, makeItem, animateItem, roadToothGeometry, crownGeometry } from './models.js';
import { C } from './sim.js';

const col = (h) => new THREE.Color(h);
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const ease = (k) => k * k * (3 - 2 * k);
const TD = 3.0, ROWS = 42, BACK = 4;          // 치아 한 칸 깊이, 그리는 칸 수, 뒤로 남기는 칸 수
const LAMP_SP = 9, LAMPS = 15;

/* 구간별 빛 — 밤 → 탄산 폭풍 → 치석 협곡 → 새벽 */
const THEMES = [
  { top: '#050409', mid: '#0f0a09', hor: '#55331a', fog: '#150d09', fogF: 118, hemiS: '#ffe1b8', hemiG: '#2a160e', hemiI: 0.4, key: '#ffd9a2', keyI: 1.2, rim: '#7f9fff', rimI: 1.0,
    lamp: [2.6, 1.55, 0.55], orb: [-0.2, 0.27, -1], orbC: [1.0, 0.86, 0.62], orbS: 1, star: 1, mote: [1.0, 0.78, 0.45], gum: '#6e3530', tooth: '#e6dbc6', exp: 1.1 },
  { top: '#03100f', mid: '#0b2c2c', hor: '#2f8f84', fog: '#0c2626', fogF: 96, hemiS: '#b8f4e6', hemiG: '#0c2422', hemiI: 0.42, key: '#c6fff0', keyI: 1.1, rim: '#59ffd9', rimI: 1.15,
    lamp: [0.8, 2.8, 2.3], orb: [0.22, 0.2, -1], orbC: [0.5, 1.1, 0.95], orbS: 1.4, star: 0.35, mote: [0.6, 1.3, 1.1], gum: '#5a363c', tooth: '#d6e6e0', exp: 1.1 },
  { top: '#0d0a05', mid: '#2e2410', hor: '#a07a34', fog: '#2c2210', fogF: 88, hemiS: '#ffe7a8', hemiG: '#2a1e0c', hemiI: 0.44, key: '#ffe2a0', keyI: 1.15, rim: '#ff9a5a', rimI: 0.8,
    lamp: [2.6, 1.8, 0.5], orb: [-0.1, 0.12, -1], orbC: [1.3, 0.95, 0.45], orbS: 1.7, star: 0.2, mote: [1.2, 1.0, 0.55], gum: '#66402c', tooth: '#dccfae', exp: 1.08 },
  { top: '#15142c', mid: '#6a3848', hor: '#f0a060', fog: '#6a3e3c', fogF: 150, hemiS: '#ffd9c0', hemiG: '#5a2a26', hemiI: 0.6, key: '#ffd0a0', keyI: 1.5, rim: '#ffd27a', rimI: 1.5,
    lamp: [2.6, 1.7, 0.8], orb: [0, 0.055, -1], orbC: [1.5, 1.0, 0.55], orbS: 2.6, star: 0.05, mote: [1.4, 1.1, 0.7], gum: '#8a463e', tooth: '#f0e4d0', exp: 1.05 }
];
const THEME_KEYS = ['top', 'mid', 'hor', 'fog', 'hemiS', 'hemiG', 'key', 'rim', 'gum', 'tooth'];
function makeTheme(i) {
  const s = THEMES[i], t = { fogF: s.fogF, hemiI: s.hemiI, keyI: s.keyI, rimI: s.rimI, orbS: s.orbS, star: s.star, exp: s.exp };
  THEME_KEYS.forEach((k) => { t[k] = col(s[k]); });
  t.lamp = new THREE.Vector3(...s.lamp); t.orb = new THREE.Vector3(...s.orb).normalize(); t.orbC = new THREE.Vector3(...s.orbC); t.mote = new THREE.Vector3(...s.mote);
  return t;
}
function mixTheme(out, a, b, k) {
  THEME_KEYS.forEach((key) => out[key].copy(a[key]).lerp(b[key], k));
  ['fogF', 'hemiI', 'keyI', 'rimI', 'orbS', 'star', 'exp'].forEach((key) => { out[key] = lerp(a[key], b[key], k); });
  ['lamp', 'orbC', 'mote'].forEach((key) => out[key].copy(a[key]).lerp(b[key], k));
  out.orb.copy(a.orb).lerp(b.orb, k).normalize();
}

const TONE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Stage {
  constructor({ canvas, quality, reduced }) {
    this.canvas = canvas; this.reduced = !!reduced; this.quality = quality === 'low' ? 'low' : 'high';
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.18;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 700);
    this.t = 0; this.scroll = 0; this.scrollV = -5; this.mode = 'menu'; this.modeT = 0;
    this.shake = 0; this.fovKick = 0; this.roll = 0; this.phase = 0; this.deadK = 0; this.simDist = 0; this.base = 0;
    this.themeA = makeTheme(0); this.themeB = makeTheme(0); this.theme = makeTheme(0); this.themeK = 1; this.themeIndex = 0;
    this.camPos = new THREE.Vector3(0, 3, 6); this.camLook = new THREE.Vector3(0, 1, -8);
    this._a = new THREE.Vector3(); this._b = new THREE.Vector3(); this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._s = new THREE.Vector3(); this._e = new THREE.Euler(); this._c = new THREE.Color();
    this.glowTex = glowTexture();
    this._env(); this._sky(); this._lights(); this._road(); this._decor(); this._fx();
    this.pools = { obs: {}, item: {} }; this.live = new Map();
    this.runners = {}; this.runner = null; this.setCharacter('basic');
    this._composer();
    this.resize();
    this.applyTheme(0);
  }

  /* ---------- 환경 반사(에나멜 광택) ---------- */
  _env() {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec3 d; void main(){ float h = normalize(d).y; vec3 c = mix(vec3(.10,.055,.03), vec3(.42,.27,.15), smoothstep(-.3,.35,h)); c = mix(c, vec3(.05,.045,.07), smoothstep(.3,.95,h)); gl_FragColor = vec4(c,1.); }' })));
    const panel = (x, y, z, w, h, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panel(-12, 12, 8, 14, 7, new THREE.Color(7, 5.4, 3.4)); panel(14, 6, -10, 8, 10, new THREE.Color(1.6, 2.2, 3.6)); panel(0, 18, -6, 10, 5, new THREE.Color(3.5, 3.0, 2.4)); panel(6, 1, 14, 16, 3, new THREE.Color(2.4, 1.5, 0.8));
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(s, 0.03).texture; pm.dispose();
    this.scene.environmentIntensity = 0.6;
  }

  _sky() {
    this.skyU = { top: { value: col('#000') }, mid: { value: col('#000') }, hor: { value: col('#000') }, orbDir: { value: new THREE.Vector3(0, 0.3, -1) }, orbCol: { value: new THREE.Vector3(1, 1, 1) }, orbS: { value: 1 } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: this.skyU,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec3 d; uniform vec3 top, mid, hor, orbDir, orbCol; uniform float orbS;\nvoid main(){ vec3 n = normalize(d); float h = n.y;\n vec3 c = mix(hor, mid, smoothstep(-.02,.2,h)); c = mix(c, top, smoothstep(.12,.7,h)); c = mix(c, hor*.22, smoothstep(.0,-.25,h));\n float g = max(dot(n, orbDir), 0.);\n float disc = smoothstep(1.-.0009*orbS*orbS, 1.-.0006*orbS*orbS, g);\n c += orbCol * (disc*1.25 + pow(g, 220./orbS)*.4 + pow(g, 16.)*.045*orbS*orbS);\n gl_FragColor = vec4(c,1.);' + TONE + '}' }));
    this.sky.renderOrder = -10; this.sky.frustumCulled = false; this.scene.add(this.sky);
    const n = 420, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = hash(i) * Math.PI * 2, e = 0.06 + hash(i + 900) * 1.25, R = 460; p[i * 3] = Math.cos(a) * Math.cos(e) * R; p[i * 3 + 1] = Math.sin(e) * R; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff1d8, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false, depthWrite: false }));
    this.stars.renderOrder = -9; this.stars.frustumCulled = false; this.scene.add(this.stars);
    this.scene.fog = new THREE.Fog(0x1a110b, 22, 118);
  }

  _lights() {
    this.hemi = new THREE.HemisphereLight(0xffe1b8, 0x2a160e, 0.6); this.scene.add(this.hemi);
    this.key = new THREE.DirectionalLight(0xffd9a2, 1.6); this.key.position.set(-5, 9, 7); this.scene.add(this.key);
    this.rim = new THREE.DirectionalLight(0x7f9fff, 0.9); this.rim.position.set(3, 5, -10); this.scene.add(this.rim);
    this.lampL = new THREE.PointLight(0xffc27a, 9, 16, 1.6); this.lampL.position.set(0, 2.6, -3.5); this.scene.add(this.lampL);
  }

  /* ---------- 치아가 이어진 길 ---------- */
  _road() {
    const M = this.M = {};
    M.tooth = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.02, emissive: 0x24160c, emissiveIntensity: 0.25, envMapIntensity: 0.9 });
    M.gum = new THREE.MeshStandardMaterial({ color: 0x93463e, roughness: 0.62, metalness: 0.0, emissive: 0x2a0c0a, emissiveIntensity: 0.3, envMapIntensity: 0.55 });
    M.stud = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.25, 0.65) });
    this.teeth = new THREE.InstancedMesh(roadToothGeometry(), M.tooth, ROWS);
    this.teeth.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ROWS * 3).fill(1), 3);
    this.studs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10), M.stud, ROWS * 2);
    this.collars = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), M.gum, ROWS * 2);
    this.banks = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 14), M.gum, ROWS * 4);
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(90, 190), M.gum); bed.rotation.x = -Math.PI / 2; bed.position.set(0, -0.82, -75);
    [this.teeth, this.studs, this.collars, this.banks].forEach((m) => { m.frustumCulled = false; this.scene.add(m); });
    this.scene.add(bed);
  }

  /* ---------- 협곡의 큰 치아 · 등불 · 떠다니는 것들 ---------- */
  _decor() {
    const M = this.M;
    M.giant = new THREE.MeshStandardMaterial({ color: 0xe9dfca, roughness: 0.42, emissive: 0x1e140c, emissiveIntensity: 0.5, envMapIntensity: 0.9 });
    this.giants = new THREE.InstancedMesh(crownGeometry(false), M.giant, 12); this.giants.frustumCulled = false; this.scene.add(this.giants);
    M.post = new THREE.MeshStandardMaterial({ color: 0x5a3f1e, roughness: 0.4, metalness: 0.8, emissive: 0x2a1a08, emissiveIntensity: 0.6 });
    this.posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.075, 2.1, 8), M.post, LAMPS * 2); this.posts.frustumCulled = false; this.scene.add(this.posts);
    M.bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.15, 0.4), fog: false });
    this.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 12, 10), M.bulb, LAMPS * 2); this.bulbs.frustumCulled = false; this.scene.add(this.bulbs);
    // 등불의 번짐(후처리가 꺼져도 보이게)
    const hp = new Float32Array(LAMPS * 2 * 3), hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3));
    this.halos = new THREE.Points(hg, new THREE.PointsMaterial({ map: this.glowTex, color: 0xffc27a, size: 3.4, sizeAttenuation: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: true }));
    this.halos.frustumCulled = false; this.scene.add(this.halos);
    // 떠다니는 먼지·거품
    const n = this.moteN = 300, mp = new Float32Array(n * 3), ms = new Float32Array(n);
    for (let i = 0; i < n; i++) { mp[i * 3] = (hash(i) - 0.5) * 34; mp[i * 3 + 1] = hash(i + 50) * 13; mp[i * 3 + 2] = -hash(i + 99) * 110 + 8; ms[i] = 0.4 + hash(i + 7) * 1.2; }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('aS', new THREE.BufferAttribute(ms, 1));
    this.moteU = { uCol: { value: new THREE.Vector3(1, 0.8, 0.45) }, uPx: { value: 300 }, uA: { value: 0.6 }, uStretch: { value: 0 } };
    this.motes = new THREE.Points(mg, new THREE.ShaderMaterial({ uniforms: this.moteU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aS; uniform float uPx; varying float vF; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv; gl_PointSize = aS * uPx * .11 / -mv.z; vF = smoothstep(115., 40., -mv.z) * smoothstep(.5, 4., -mv.z); }',
      fragmentShader: 'uniform vec3 uCol; uniform float uA; varying float vF; void main(){ vec2 q = gl_PointCoord - .5; float d = length(q); float a = smoothstep(.5, .0, d); a *= a; gl_FragColor = vec4(uCol * a * uA * vF, 1.);' + TONE + '}' }));
    this.motes.frustumCulled = false; this.scene.add(this.motes);
  }

  /* ---------- 효과: 불꽃 입자 · 속도선 · 그림자 · 보호막 ---------- */
  _fx() {
    const N = this.PN = 520;
    this.pp = new Float32Array(N * 3); this.pc = new Float32Array(N * 3); this.ps = new Float32Array(N);
    this.pv = new Float32Array(N * 3); this.pl = new Float32Array(N); this.pm = new Float32Array(N); this.pg = new Float32Array(N); this.pz = new Float32Array(N); this.pi = 0;
    this.pcol = new Float32Array(N * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); g.setAttribute('aC', new THREE.BufferAttribute(this.pc, 3)); g.setAttribute('aS', new THREE.BufferAttribute(this.ps, 1));
    this.partU = { uPx: { value: 300 } };
    this.parts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.partU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 aC; attribute float aS; uniform float uPx; varying vec3 vC; void main(){ vC = aC; vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv; gl_PointSize = aS * uPx / max(.5, -mv.z); }',
      fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .0, d); gl_FragColor = vec4(vC * a * a, 1.);' + TONE + '}' }));
    this.parts.frustumCulled = false; this.scene.add(this.parts);

    // 속도선
    const sg = new THREE.PlaneGeometry(0.035, 1); sg.rotateX(Math.PI / 2);
    this.lineM = new THREE.MeshBasicMaterial({ color: 0xfff1d8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.lines = new THREE.InstancedMesh(sg, this.lineM, 44); this.lines.frustumCulled = false; this.scene.add(this.lines);
    this.lineD = []; for (let i = 0; i < 44; i++) this.lineD.push({ a: hash(i * 3.1) * Math.PI * 2, r: 3.6 + hash(i * 5.7) * 5, z: -hash(i * 1.9) * 70, l: 3 + hash(i * 2.3) * 7 });

    // 바닥 그림자
    this.shadowM = new THREE.MeshBasicMaterial({ map: this.glowTex, color: 0x000000, transparent: true, opacity: 0.6, depthWrite: false });
    const cg = new THREE.PlaneGeometry(1, 1); cg.rotateX(-Math.PI / 2);
    this.shadows = new THREE.InstancedMesh(cg, this.shadowM, 48); this.shadows.frustumCulled = false; this.shadows.renderOrder = 2; this.scene.add(this.shadows);

    // 금빛 조각
    this.shardM = new THREE.MeshStandardMaterial({ color: 0xffd98a, roughness: 0.18, metalness: 0.9, emissive: new THREE.Color(1.5, 0.95, 0.3), emissiveIntensity: 1.25, flatShading: true, envMapIntensity: 1.8 });
    const og = new THREE.OctahedronGeometry(0.24); og.scale(0.72, 1.15, 0.72);
    this.shards = new THREE.InstancedMesh(og, this.shardM, 220); this.shards.frustumCulled = false; this.scene.add(this.shards);
    const shp = new Float32Array(220 * 3), shg = new THREE.BufferGeometry(); shg.setAttribute('position', new THREE.BufferAttribute(shp, 3));
    this.shardHalo = new THREE.Points(shg, new THREE.PointsMaterial({ map: this.glowTex, color: 0xffb648, size: 1.5, sizeAttenuation: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.shardHalo.frustumCulled = false; this.scene.add(this.shardHalo);

    // 보호막 · 자석
    this.shieldU = { uA: { value: 0 }, uT: { value: 0 } };
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(1.12, 28, 20), new THREE.ShaderMaterial({ uniforms: this.shieldU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; uniform float uA, uT; void main(){ float f = pow(1. - abs(dot(vN, vV)), 2.4); float band = .5 + .5*sin(vP.y*9. - uT*5.); vec3 c = vec3(.3,1.0,.84) * (f*.9 + band*.035 + .02); gl_FragColor = vec4(c * uA, 1.);' + TONE + '}' }));
    this.shield.visible = false; this.scene.add(this.shield);
    this.magRings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.0, 0.4), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = Math.PI / 2; m.visible = false; this.scene.add(m); return m; });
  }

  _composer() {
    const r = this.renderer;
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.62, 1.0);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  setQuality(q) { this.quality = q === 'low' ? 'low' : 'high'; this.resize(); }
  resize() {
    const w = Math.max(1, this.canvas.clientWidth || window.innerWidth), h = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    this.W = w; this.H = h; this.aspect = w / h;
    this.pixelRatio = this.quality === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    if (this.quality === 'high' && w * h * this.pixelRatio * this.pixelRatio > 2600000) this.pixelRatio = Math.max(1, Math.sqrt(2600000 / (w * h)));
    this.renderer.setPixelRatio(this.pixelRatio); this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.pixelRatio); this.composer.setSize(w, h);
    this.camera.aspect = this.aspect; this.camera.updateProjectionMatrix();
    const px = h * this.pixelRatio; this.partU.uPx.value = px * 0.5; this.moteU.uPx.value = px;
    this.motes.geometry.setDrawRange(0, this.quality === 'low' ? 130 : this.moteN);
    // 뒤따르는 카메라: 세 레인이 화면 폭에 다 들어오게 거리·높이를 정한다
    const fov = this.aspect < 0.8 ? 72 : 60;
    const D = clamp(4.1 / (Math.tan((fov * Math.PI) / 360) * this.aspect), 6.4, 12.5);
    this.play = { fov, back: D * 0.88, h: D * 0.44 + 0.55, lookZ: -9 - D * 0.3, lookY: 1.25 };
  }

  setCharacter(id) {
    if (this.runner) this.scene.remove(this.runner.root);
    this.runner = this.runners[id] || (this.runners[id] = makeRunner(id));
    this.runner.reset();
    this.scene.add(this.runner.root);
    this.charId = id;
  }

  /* 캐릭터 초상(시작 화면 카드용): 같은 렌더러로 작게 한 장 찍는다 */
  portrait(id, size = 220) {
    const s = new THREE.Scene(); s.environment = this.scene.environment; s.environmentIntensity = 1;
    s.background = new THREE.Color(0x1c1510);
    const rn = makeRunner(id); rn.update({ phase: 0.9, y: 0, vy: 0, grounded: true, slide: 0, lean: 0, dt: 0.016, t: 1.2, speedK: 0 });
    rn.root.rotation.y = -0.5; s.add(rn.root);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshBasicMaterial({ map: this.glowTex, color: 0x8a6630, transparent: true, opacity: 0.55 })); disc.position.set(0, 1, -1.4); s.add(disc);
    s.add(new THREE.HemisphereLight(0xffe7c8, 0x3a2416, 0.9));
    const k = new THREE.DirectionalLight(0xffe0b0, 2.2); k.position.set(-3, 4, 5); s.add(k);
    const b = new THREE.DirectionalLight(0x8fb0ff, 1.3); b.position.set(4, 2, -4); s.add(b);
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0.5, 1.5, 4.9); cam.lookAt(0, 1.02, 0);
    const r = this.renderer;
    r.setRenderTarget(null); r.setPixelRatio(1); r.setSize(size, size, false);
    r.render(s, cam);
    let url = '';
    try { url = this.canvas.toDataURL('image/webp', 0.9); } catch (e) { url = ''; }
    this.resize();
    return url;
  }

  setMode(mode) { this.mode = mode; this.modeT = 0; if (mode === 'menu') { this.deadK = 0; this.runner.reset(); this.clearUnits(); this.setSection(0, true); } }
  setSection(i, snap) {
    if (i === this.themeIndex && !snap) return;
    this.themeA = makeTheme(0); mixTheme(this.themeA, this.theme, this.theme, 0);
    this.themeB = makeTheme(i); this.themeIndex = i; this.themeK = snap ? 1 : 0;
    if (snap) this.applyTheme(1);
  }
  applyTheme(k) {
    const T = this.theme; mixTheme(T, this.themeA, this.themeB, ease(clamp(k, 0, 1)));
    this.skyU.top.value.copy(T.top); this.skyU.mid.value.copy(T.mid); this.skyU.hor.value.copy(T.hor); this.skyU.orbDir.value.copy(T.orb); this.skyU.orbCol.value.copy(T.orbC); this.skyU.orbS.value = T.orbS;
    this.scene.fog.color.copy(T.fog); this.scene.fog.far = T.fogF; this.scene.fog.near = T.fogF * 0.2;
    this.hemi.color.copy(T.hemiS); this.hemi.groundColor.copy(T.hemiG); this.hemi.intensity = T.hemiI;
    this.key.color.copy(T.key); this.key.intensity = T.keyI; this.rim.color.copy(T.rim); this.rim.intensity = T.rimI;
    this.rim.position.set(T.orb.x * 12, 2 + T.orb.y * 14, -10);
    this.M.bulb.color.setRGB(T.lamp.x * 0.78, T.lamp.y * 0.78, T.lamp.z * 0.78); this.halos.material.color.setRGB(T.lamp.x / 2.6, T.lamp.y / 2.6, T.lamp.z / 2.6);
    this.lampL.color.setRGB(T.lamp.x / 3, T.lamp.y / 3, T.lamp.z / 3);
    this.M.gum.color.copy(T.gum); this.M.tooth.color.copy(T.tooth);
    this.moteU.uCol.value.copy(T.mote); this.stars.material.opacity = 0.85 * T.star;
    this.renderer.toneMappingExposure = T.exp;
  }

  clearUnits() {
    this.live.forEach((v) => { v.g.visible = false; (this.pools[v.kind][v.type] = this.pools[v.kind][v.type] || []).push(v.g); });
    this.live.clear(); this.shards.count = 0; this.shardHalo.geometry.setDrawRange(0, 0);
    this.shield.visible = false; this.magRings.forEach((m) => { m.visible = false; });
    this.pl.fill(0);
  }

  /* ---------- 입자 ---------- */
  burst(x, y, z, n, c, o = {}) {
    const sp = o.speed || 4, life = o.life || 0.6, size = o.size || 0.2, up = o.up == null ? 1 : o.up, grav = o.grav == null ? 9 : o.grav, zv = o.zv || 0;
    for (let i = 0; i < n; i++) {
      const k = this.pi = (this.pi + 1) % this.PN, a = Math.random() * Math.PI * 2, e = (Math.random() - 0.3) * Math.PI * up, v = sp * (0.4 + Math.random() * 0.8);
      this.pp[k * 3] = x + (Math.random() - 0.5) * (o.spread || 0.3); this.pp[k * 3 + 1] = y + (Math.random() - 0.5) * (o.spread || 0.3); this.pp[k * 3 + 2] = z + (Math.random() - 0.5) * (o.spread || 0.3);
      this.pv[k * 3] = Math.cos(a) * Math.cos(e) * v * (o.flatX || 1); this.pv[k * 3 + 1] = Math.sin(e) * v + (o.vy || 0); this.pv[k * 3 + 2] = Math.sin(a) * Math.cos(e) * v + zv;
      const cc = Array.isArray(c[0]) ? c[(Math.random() * c.length) | 0] : c;
      this.pcol[k * 3] = cc[0]; this.pcol[k * 3 + 1] = cc[1]; this.pcol[k * 3 + 2] = cc[2];
      this.pl[k] = this.pm[k] = life * (0.6 + Math.random() * 0.7); this.pg[k] = grav; this.pz[k] = size * (0.6 + Math.random() * 0.8);
    }
  }
  _particles(dt, flow) {
    const N = this.PN;
    for (let k = 0; k < N; k++) {
      if (this.pl[k] <= 0) { this.ps[k] = 0; continue; }
      this.pl[k] -= dt;
      this.pv[k * 3 + 1] -= this.pg[k] * dt;
      this.pp[k * 3] += this.pv[k * 3] * dt; this.pp[k * 3 + 1] += this.pv[k * 3 + 1] * dt; this.pp[k * 3 + 2] += (this.pv[k * 3 + 2] + flow) * dt;
      if (this.pp[k * 3 + 1] < 0.03 && this.pg[k] > 0) { this.pp[k * 3 + 1] = 0.03; this.pv[k * 3 + 1] *= -0.35; }
      const f = Math.max(0, this.pl[k] / this.pm[k]);
      this.pc[k * 3] = this.pcol[k * 3] * f; this.pc[k * 3 + 1] = this.pcol[k * 3 + 1] * f; this.pc[k * 3 + 2] = this.pcol[k * 3 + 2] * f;
      this.ps[k] = this.pz[k] * (0.5 + f * 0.5);
    }
    const g = this.parts.geometry; g.attributes.position.needsUpdate = true; g.attributes.aC.needsUpdate = true; g.attributes.aS.needsUpdate = true;
  }

  /* ---------- 규칙에서 온 사건 ---------- */
  handle(e, S) {
    const px = S.x, py = S.y, rd = this.reduced;
    if (e.type === 'jump') {
      if (e.n === 2) { this.runner.kick('flip'); this.burst(px, py + 0.3, 0, 16, [[2.4, 1.8, 0.9], [2.2, 2.2, 2.0]], { speed: 3.2, life: 0.45, size: 0.16, up: 0.4, grav: 2, zv: 4 }); }
      else this.burst(px, 0.08, 0, 8, [1.2, 1.1, 0.95], { speed: 2.4, life: 0.35, size: 0.2, up: 0.25, grav: 1, zv: 5 });
    } else if (e.type === 'land') {
      this.runner.kick('land');
      const k = clamp(e.impact / 18, 0.4, 1.6);
      this.burst(px, 0.08, 0, Math.round(12 * k), [[1.15, 1.05, 0.9], [0.9, 0.8, 0.65]], { speed: 3.4 * k, life: 0.42, size: 0.24, up: 0.16, grav: 1.5, zv: 6 });
      if (!rd) this.shake = Math.max(this.shake, 0.05 * k);
    } else if (e.type === 'slide') {
      this.burst(px, 0.08, 0.3, 10, [1.2, 1.1, 0.95], { speed: 2.2, life: 0.4, size: 0.2, up: 0.15, grav: 0.5, zv: 9 });
    } else if (e.type === 'lane') {
      this.roll = -e.dir * 0.05;
      this.burst(px, 0.08, 0, 5, [1.1, 1.0, 0.85], { speed: 1.6, life: 0.3, size: 0.16, up: 0.2, grav: 1, zv: 6 });
    } else if (e.type === 'shard') {
      this.burst(e.x, e.y, 0, 7, [[2.8, 2.0, 0.8], [2.6, 2.4, 1.6]], { speed: 3, life: 0.32, size: 0.13, grav: 3, zv: 3 });
    } else if (e.type === 'item') {
      const c = e.item === 'shield' ? [[0.8, 2.6, 2.1], [2.2, 2.6, 2.4]] : e.item === 'magnet' ? [[2.8, 2.0, 0.8], [2.6, 2.5, 1.8]] : [[2.8, 1.2, 1.4], [2.6, 2.3, 2.2]];
      this.burst(px, py + 0.9, 0, 20, c, { speed: 7.5, life: 0.6, size: 0.13, grav: 2, spread: 1.3 });
      this.fovKick = Math.max(this.fovKick, 4);
    } else if (e.type === 'near') {
      this.burst(px, py + 0.8, 0.2, 14, [[2.6, 2.5, 2.2], [2.6, 2.0, 1.0]], { speed: 2, life: 0.35, size: 0.12, up: 0.3, grav: 0, zv: 22 });
      this.fovKick = Math.max(this.fovKick, 3);
    } else if (e.type === 'hit' || e.type === 'shieldBreak') {
      const v = this.live.get(e.id); if (v) v.knock = 0.001;
      const c = e.type === 'hit' ? [[3, 0.9, 0.5], [2.8, 2.0, 1.0], [2.5, 2.4, 2.2]] : [[0.8, 2.6, 2.1], [2.4, 2.6, 2.5]];
      this.burst(px, py + 0.8, -0.4, 34, c, { speed: 9, life: 0.7, size: 0.17, grav: 8, spread: 1.0 });
      this.runner.kick('hit');
      this.shake = Math.max(this.shake, rd ? 0.06 : (e.dmg === 2 ? 0.55 : 0.38));
      this.fovKick = -6;
    } else if (e.type === 'dead') {
      this.burst(px, py + 0.8, 0, 60, [[2.8, 2.4, 1.6], [2.6, 1.6, 0.8], [1.2, 1.1, 1.0]], { speed: 9, life: 1.1, size: 0.26, grav: 6 });
    }
  }

  /* ---------- 한 장면 갱신 ----------
   * realDt 실제 시간, dt 게임 시간(느린 장면에서는 작다), S 규칙 상태(없으면 시작 화면) */
  update(realDt, dt, S, intro) {
    this.t += realDt; this.modeT += realDt;
    const t = this.t, mode = this.mode;
    if (this.themeK < 1) { this.themeK = Math.min(1, this.themeK + realDt / 2.4); this.applyTheme(this.themeK); }

    // 길이 흐르는 속도
    let speed = 0;
    if (mode === 'menu') { this.scrollV = lerp(this.scrollV, -5.5, Math.min(1, realDt * 3)); this.scroll += this.scrollV * realDt; speed = Math.abs(this.scrollV); }
    else if (mode === 'intro') { this.scrollV = lerp(this.scrollV, 16, Math.min(1, realDt * 2.2)); this.scroll += this.scrollV * realDt; this.base = this.scroll; speed = Math.abs(this.scrollV); }
    else if (S) { this.scroll = this.base + S.dist; speed = mode === 'over' ? 0 : S.speed; this.scrollV = speed; }
    const sk = clamp((speed - 16) / 30, 0, 1);
    this.speedK = sk;

    this._layout(t);
    this._runner(realDt, dt, S, intro, speed, sk);
    if (S) this._units(S, t, dt); else if (this.live.size) this.clearUnits();
    this.shadows.count = this._sh; this.shadows.instanceMatrix.needsUpdate = true;
    this._camera(realDt, S, intro, sk);

    // 속도선
    const lo = this.reduced ? 0 : clamp((speed - 20) / 22, 0, 1) * 0.5 + Math.max(0, this.fovKick) * 0.03;
    this.lineM.opacity = lerp(this.lineM.opacity, mode === 'play' ? lo : 0, Math.min(1, realDt * 6));
    this.lines.visible = this.lineM.opacity > 0.01;
    if (this.lines.visible) {
      for (let i = 0; i < this.lineD.length; i++) {
        const d = this.lineD[i]; d.z += speed * 1.9 * dt; if (d.z > 8) { d.z = -70 - hash(i + t) * 20; d.a = hash(i * 7.7 + t) * Math.PI * 2; }
        this._e.set(0, 0, d.a + Math.PI / 2); this._q.setFromEuler(this._e); this._s.set(1, 1, d.l * (0.6 + sk));
        this._a.set(this.camPos.x * 0.5 + Math.cos(d.a) * d.r, 2.2 + Math.sin(d.a) * d.r * 0.75, d.z);
        if (this._a.y < 0.4) this._a.y = 0.4 + hash(i) * 0.5;
        this._m.compose(this._a, this._q, this._s); this.lines.setMatrixAt(i, this._m);
      }
      this.lines.instanceMatrix.needsUpdate = true;
    }

    // 떠다니는 먼지: 길과 함께 흘러 지나간다
    const mp = this.motes.geometry.attributes.position, flow = (mode === 'menu' ? this.scrollV : speed) * dt;
    const soda = this.themeIndex === 1 ? ease(this.themeK) : (this.themeIndex === 2 && this.themeK < 1 ? 1 - this.themeK : 0);
    for (let i = 0; i < this.moteN; i++) {
      let z = mp.getZ(i) + flow, y = mp.getY(i) + (0.12 + soda * 1.6 * (0.5 + hash(i))) * realDt;
      if (z > 8) z -= 118; else if (z < -110) z += 118;
      if (y > 13) y -= 13;
      mp.setZ(i, z); mp.setY(i, y);
    }
    mp.needsUpdate = true;
    this.moteU.uA.value = 0.55 + soda * 0.5;

    this._particles(realDt, speed * (dt / Math.max(realDt, 1e-4)));
    this.shake *= Math.pow(0.0025, realDt); this.fovKick *= Math.pow(0.02, realDt); this.roll *= Math.pow(0.005, realDt);
  }

  /* 칸 번호로 길·협곡·등불을 놓는다 */
  _layout(t) {
    const sc = this.scroll, k0 = Math.floor(sc / TD) - BACK, m = this._m, q = this._q, s = this._s, a = this._a, e = this._e, c = this._c;
    for (let i = 0; i < ROWS; i++) {
      const k = k0 + i, z = -(k * TD - sc), h1 = hash(k), h2 = hash(k + 0.37), h3 = hash(k * 1.7 + 5);
      e.set(0, (h1 - 0.5) * 0.03, 0); q.setFromEuler(e);
      a.set(0, -0.42, z); s.set(3.56 + h2 * 0.1, 1.0, TD * 0.452);
      m.compose(a, q, s); this.teeth.setMatrixAt(i, m);
      const tint = 0.93 + h3 * 0.07; c.setRGB(tint, tint * (0.975 + h1 * 0.025), tint * (0.9 + h2 * 0.08)); this.teeth.setColorAt(i, c);
      q.identity(); s.set(1, 1, 1);
      a.set(-C.LANE_W / 2, 0.005, z); m.compose(a, q, s); this.studs.setMatrixAt(i * 2, m);
      a.set(C.LANE_W / 2, 0.005, z); m.compose(a, q, s); this.studs.setMatrixAt(i * 2 + 1, m);
      // 잇몸 가장자리
      for (let sd = 0; sd < 2; sd++) {
        const sg = sd ? 1 : -1, hh = hash(k * 2.3 + sd * 11);
        a.set(sg * (4.25 + hh * 0.3), -0.85, z); s.set(1.5 + hh * 0.3, 0.74 + hh * 0.16, TD * 0.62); m.compose(a, q, s); this.collars.setMatrixAt(i * 2 + sd, m);
        const h4 = hash(k * 3.1 + sd * 17), h5 = hash(k * 0.77 + sd * 29);
        a.set(sg * (7.6 + h4 * 2.4), -1.4 + h5 * 1.2, z + h4 * 1.5); s.set(3.3 + h5 * 1.6, 2.2 + h4 * 2.2, 3 + h5 * 1.4); m.compose(a, q, s); this.banks.setMatrixAt(i * 4 + sd * 2, m);
        const wall = 3.5 + 3.5 * (0.5 + 0.5 * Math.sin(k * 0.21 + sd * 2.1)) + h5 * 2.5;
        a.set(sg * (14.5 + h5 * 4), wall * 0.3 - 1, z - h4); s.set(6 + h4 * 2.5, wall, 3.6 + h4 * 2); m.compose(a, q, s); this.banks.setMatrixAt(i * 4 + sd * 2 + 1, m);
      }
    }
    this.teeth.instanceMatrix.needsUpdate = true; this.teeth.instanceColor.needsUpdate = true;
    this.studs.instanceMatrix.needsUpdate = true; this.collars.instanceMatrix.needsUpdate = true; this.banks.instanceMatrix.needsUpdate = true;

    // 협곡의 큰 치아
    const GS = 17, g0 = Math.floor(sc / GS) - 1;
    for (let i = 0; i < 12; i++) {
      const k = g0 + i, z = -(k * GS - sc) - hash(k * 4.4) * 6, sg = k % 2 ? 1 : -1, h1 = hash(k * 9.1), h2 = hash(k * 5.3 + 2);
      const sz = 2.6 + h1 * 2.8;
      e.set((h2 - 0.5) * 0.3, h1 * 6, sg * (0.1 + h2 * 0.22)); q.setFromEuler(e);
      a.set(sg * (10.2 + h2 * 3.6), sz * 0.55 - 0.2, z); s.set(sz, sz * (1.05 + h2 * 0.5), sz);
      m.compose(a, q, s); this.giants.setMatrixAt(i, m);
    }
    this.giants.instanceMatrix.needsUpdate = true;

    // 등불
    const l0 = Math.floor(sc / LAMP_SP) - 1, hp = this.halos.geometry.attributes.position;
    q.identity();
    for (let i = 0; i < LAMPS; i++) {
      const k = l0 + i, z = -(k * LAMP_SP - sc);
      for (let sd = 0; sd < 2; sd++) {
        const x = (sd ? 1 : -1) * 4.05, n = i * 2 + sd, fl = 0.9 + 0.1 * Math.sin(t * 7 + k * 3 + sd);
        a.set(x, 1.0, z); s.set(1, 1, 1); m.compose(a, q, s); this.posts.setMatrixAt(n, m);
        a.set(x, 2.2, z); s.set(fl, fl, fl); m.compose(a, q, s); this.bulbs.setMatrixAt(n, m);
        hp.setXYZ(n, x, 2.2, z);
      }
    }
    this.posts.instanceMatrix.needsUpdate = true; this.bulbs.instanceMatrix.needsUpdate = true; hp.needsUpdate = true;
  }

  _runner(realDt, dt, S, intro, speed, sk) {
    const R = this.runner, mode = this.mode;
    let P;
    if (mode === 'menu' || mode === 'intro') {
      this.phase += realDt * (mode === 'menu' ? 9.5 : 12);
      const turn = mode === 'intro' ? ease(clamp(intro, 0, 1)) : 0;
      R.root.position.x = 0; R.root.rotation.y = Math.PI * turn;
      P = { phase: this.phase, y: mode === 'intro' ? Math.sin(Math.min(1, intro * 1.6) * Math.PI) * 0.9 : 0, vy: 0, grounded: mode === 'menu' || intro > 0.62, slide: 0, lean: 0, dt: realDt, t: this.t, speedK: 0.1 };
    } else {
      if (mode === 'over') this.deadK = Math.min(1, this.deadK + realDt * 2.2);
      this.phase += dt * (8 + speed * 0.42);
      const sliding = S.slideT > 0 && S.grounded;
      this.slideK = lerp(this.slideK || 0, sliding ? 1 : 0, Math.min(1, dt * 22 + (mode === 'over' ? 1 : 0)));
      const lean = clamp((S.lane * C.LANE_W - S.x) * 0.34, -0.5, 0.5);
      this.leanK = lerp(this.leanK || 0, lean, Math.min(1, dt * 20));
      R.root.position.x = S.x; R.root.rotation.y = Math.PI;
      P = { phase: this.phase, y: S.y, vy: S.vy, grounded: S.grounded, slide: this.slideK, lean: this.leanK, dt, t: this.t, speedK: sk, blink: S.invT > 0 && !S.dead, dead: this.deadK };
      if (mode === 'over') { P.y = Math.max(0, S.y + Math.sin(Math.min(1, this.modeT * 1.4) * Math.PI) * 1.4 * (1 - this.deadK * 0.3)); P.grounded = false; R.root.position.z = -Math.min(1, this.modeT) * 0; }
    }
    R.root.position.z = 0;
    R.update(P);
    this.lampL.position.set(R.root.position.x * 0.5, 2.6, mode === 'menu' ? 2.5 : -3.5);
    this.lampL.intensity = mode === 'menu' ? 6 : 5;

    // 그림자(0번은 주인공)
    this._sh = 0;
    const py = P.y; this._shadow(R.root.position.x, 0, clamp(1.5 - py * 0.22, 0.6, 1.5), clamp(0.7 - py * 0.12, 0.15, 0.7));
    // 보호막 · 자석
    const sh = S && S.shieldT > 0 && mode === 'play';
    this.shield.visible = !!sh;
    if (sh) { this.shield.position.set(S.x, S.y + 0.85, 0); this.shieldU.uT.value = this.t; this.shieldU.uA.value = S.shieldT < 2 ? 0.55 + 0.45 * Math.sin(this.t * 18) : 1; const k = this.slideK > 0.5 ? 0.8 : 1; this.shield.scale.set(1, k, 1); }
    const mg = S && S.magnetT > 0 && mode === 'play';
    this.magRings.forEach((r, i) => { r.visible = !!mg; if (mg) { const k = (this.t * 1.3 + i * 0.5) % 1; r.position.set(S.x, S.y + 0.85, 0); const sc = 2.0 - k * 1.4; r.scale.set(sc, sc, sc); r.material.opacity = k * 0.45 * (S.magnetT < 1.5 ? 0.5 + 0.5 * Math.sin(this.t * 18) : 1); r.rotation.x = Math.PI / 2 + Math.sin(this.t * 2 + i) * 0.3; } });
    // 캐릭터별 발자취
    if (mode === 'play' && !this.reduced && S && S.grounded && Math.random() < dt * (this.charId === 'glownate' || this.charId === 'sleep' ? 26 : 8)) {
      const c = this.charId === 'glownate' ? [1.6, 2.4, 2.8] : this.charId === 'sleep' ? [2.4, 1.9, 0.9] : this.charId === 'ortho' ? [0.7, 2.0, 1.6] : [1.4, 1.1, 0.7];
      this.burst(S.x, 0.3 + Math.random() * 0.9, 0.5, 1, c, { speed: 0.6, life: 0.6, size: 0.1, grav: -0.5, zv: 0 });
    }
  }
  _shadow(x, z, size, alpha) {
    if (this._sh >= 48) return;
    this._q.identity(); this._a.set(x, 0.03, z); this._s.set(size, 1, size * (0.7 + alpha * 0.4));
    this._m.compose(this._a, this._q, this._s); this.shadows.setMatrixAt(this._sh++, this._m);
  }

  _units(S, t, dt) {
    const seen = this._seen || (this._seen = new Set()); seen.clear();
    let sc = 0; const hp = this.shardHalo.geometry.attributes.position;
    for (let i = 0; i < S.objs.length; i++) {
      const o = S.objs[i], z = -(o.z - S.dist);
      if (z < -108 || z > 9) continue;
      if (o.kind === 'shard') {
        if (sc >= 220) continue;
        this._e.set(0, t * 3 + o.id, 0.2); this._q.setFromEuler(this._e);
        const pop = clamp((z + 108) / 20, 0, 1); this._s.set(pop, pop, pop);
        this._a.set(o.x, o.y + Math.sin(t * 3 + o.id) * 0.06, z); this._m.compose(this._a, this._q, this._s); this.shards.setMatrixAt(sc, this._m);
        hp.setXYZ(sc, o.x, o.y, z); sc++;
        continue;
      }
      seen.add(o.id);
      let v = this.live.get(o.id);
      if (!v) {
        const kind = o.kind === 'item' ? 'item' : 'obs', pool = this.pools[kind][o.type] || (this.pools[kind][o.type] = []);
        const g = pool.pop() || (kind === 'item' ? makeItem(o.type) : makeObstacle(o.type, o.id));
        g.visible = true; g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); this.scene.add(g);
        v = { g, kind, type: o.type, knock: 0 }; this.live.set(o.id, v);
      }
      const g = v.g;
      if (v.knock > 0) {                                   // 부딪힌 장애물은 튕겨 나간다
        v.knock += dt;
        g.position.set(o.x + (o.x >= S.x ? 1 : -1) * v.knock * 5, v.knock * 7 - v.knock * v.knock * 9, z - v.knock * 6);
        g.rotation.x -= dt * 9; g.rotation.z += dt * 6;
        continue;
      }
      g.position.set(o.wide ? 0 : o.x, o.kind === 'item' ? o.y : 0, z);
      const pop = clamp((z + 108) / 14, 0.001, 1); g.scale.setScalar(ease(pop));
      if (o.kind === 'item') { animateItem(g, t); this._shadow(o.x, z, 1.1, 0.4); }
      else {
        animateObstacle(g, t, this.speedK);
        if (o.type === 'germ') this._shadow(o.x, z, 1.3, 0.5);
        else if (!o.wide) this._shadow(o.x, z, o.type === 'soda' ? 2.0 : 1.7, 0.65);
      }
    }
    this.shards.count = sc; this.shards.instanceMatrix.needsUpdate = true;
    hp.needsUpdate = true; this.shardHalo.geometry.setDrawRange(0, sc);
    this.live.forEach((v, id) => { if (!seen.has(id)) { v.g.visible = false; this.scene.remove(v.g); this.pools[v.kind][v.type].push(v.g); this.live.delete(id); } });
  }

  _camera(realDt, S, intro, sk) {
    const cam = this.camera, P = this.play, a = this._a, b = this._b, mode = this.mode, wide = this.aspect > 1.15;
    // 시작 화면: 주인공이 카메라 쪽으로 달려온다
    const sway = this.reduced ? 0 : Math.sin(this.t * 0.35);
    const mPos = wide ? a.set(-1.9 + sway * 0.2, 1.45, 7.4) : a.set(-1.5 + sway * 0.18, 1.9, 9.6);
    const mLook = this.aspect > 1.9 ? b.set(0.9, 0.1, 0) : wide ? b.set(-0.3, 0.78, 0) : b.set(-0.2, 1.36, 0);
    let fov = wide ? 40 : 44;
    if (mode === 'menu') { this.camPos.copy(mPos); this.camLook.copy(mLook); }
    else {
      const px = S ? S.x : 0, py = S ? S.y : 0;
      const tx = px * 0.62, ty = P.h + py * 0.42, tz = P.back;
      if (mode === 'intro') {
        const k = ease(clamp(intro, 0, 1));
        this.camPos.set(lerp(mPos.x, 0, k), lerp(mPos.y, P.h, k) + Math.sin(k * Math.PI) * 2.2, lerp(mPos.z, P.back, k));
        this.camPos.x += Math.sin(k * Math.PI) * -4.5;
        this.camLook.set(lerp(mLook.x, 0, k), lerp(mLook.y, P.lookY, k), lerp(mLook.z, P.lookZ, k));
        fov = lerp(fov, P.fov, k);
      } else if (mode === 'over') {
        const k = ease(clamp(this.modeT / 1.6, 0, 1)), ang = 0.5 + this.modeT * (this.reduced ? 0 : 0.12);
        a.set(px * 0.4 + Math.sin(ang) * 3.4, 3.4 + k * 1.2, 7.5 + (this.aspect < 0.8 ? 3 : 0));
        this.camPos.lerp(a, Math.min(1, realDt * 2.2));
        b.set(px * 0.7, 0.7, -5); this.camLook.lerp(b, Math.min(1, realDt * 3));
        fov = P.fov - 12 * k;
      } else {
        const f = Math.min(1, realDt * 9);
        this.camPos.x = lerp(this.camPos.x, tx, f); this.camPos.y = lerp(this.camPos.y, ty, Math.min(1, realDt * 6)); this.camPos.z = lerp(this.camPos.z, tz, f);
        b.set(px * 0.42, P.lookY + py * 0.5, P.lookZ); this.camLook.lerp(b, f);
        fov = P.fov + sk * 11 + this.fovKick;
      }
    }
    cam.position.copy(this.camPos);
    if (this.shake > 0.002) { const s = this.shake; cam.position.x += (Math.random() - 0.5) * s; cam.position.y += (Math.random() - 0.5) * s * 0.8; }
    cam.lookAt(this.camLook);
    cam.rotateZ(this.roll + (this.shake > 0.002 ? (Math.random() - 0.5) * this.shake * 0.08 : 0));
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = lerp(cam.fov, fov, mode === 'play' ? Math.min(1, realDt * 5) : 1); cam.updateProjectionMatrix(); }
    this.sky.position.copy(cam.position); this.stars.position.copy(cam.position);
  }

  render() {
    if (this.quality === 'high') { this.bloom.strength = this.mode === 'menu' ? 0.62 : 0.5; this.composer.render(); }
    else { this.renderer.setRenderTarget(null); this.renderer.render(this.scene, this.camera); }
  }
  info() { const i = this.renderer.info; return { calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries, tex: i.memory.textures, live: this.live.size, pr: this.pixelRatio, quality: this.quality }; }
}
