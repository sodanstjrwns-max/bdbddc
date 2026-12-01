/* ============================================================
 * 충치 디펜스 2 — 3D 전장 「밤의 입속」
 * 잇몸 판 위에 길을 내고, 가장자리에 치아를 세우고, 금빛 조명·안개·번짐을 얹는다.
 * 규칙(sim.js)은 건드리지 않고 state 를 읽어 그리기만 한다.
 * 좌표: 규칙의 논리 좌표(420×780)에 K 를 곱해 X·Z 로 옮긴다. 위(y=0)가 출현 지점.
 * ============================================================ */
import * as THREE from '../arcade/vendor/three.module.min.js';
import { EffectComposer } from './vendor/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/postprocessing/OutputPass.js';
import { LW, LH, TOWERS } from './data.js';
import { mulberry32 } from './sim.js';
import { createModels } from './units.js';
import { FX } from './fx.js';

export const K = 0.04;
const HX = (LW * K) / 2, HZ = (LH * K) / 2;       // 판의 반폭·반길이(8.4 × 15.6)
const SX = 11.8, SZ = 19.4;                         // 잇몸 판 전체 크기
const wx = (x) => (x - LW / 2) * K, wz = (y) => (y - LH / 2) * K;
const FOV = 32;
const TS = 1.45;                                       // 타워를 모형보다 조금 크게 세운다

const THEMES = {
  dawn: { bg: 0x0d0906, key: 0xffd9a2, keyI: 1.3, rim: 0x86a6ff, rimI: 0.42, sky: 0xffe1b8, ground: 0x24140e, hemiI: 0.5,
    gumA: '#8a4a3e', gumB: '#3b1c18', path: '#dcc0a4', pathEdge: '#2b1512', portal: [2.8, 0.5, 1.5], portalHex: 0xff3a8a, envTop: '#ffdcae', envMid: '#6b4226' },
  dusk: { bg: 0x0d0806, key: 0xffb574, keyI: 1.28, rim: 0xb07cff, rimI: 0.46, sky: 0xffc9a0, ground: 0x24100f, hemiI: 0.46,
    gumA: '#84403c', gumB: '#34161a', path: '#d9b5a0', pathEdge: '#2a1214', portal: [2.6, 0.9, 0.4], portalHex: 0xff6a2a, envTop: '#ffc089', envMid: '#6a3a28' },
  night: { bg: 0x09080a, key: 0xc9d6ff, keyI: 1.15, rim: 0xffc27a, rimI: 0.6, sky: 0xb9c6ea, ground: 0x1a1218, hemiI: 0.44,
    gumA: '#6c4250', gumB: '#281824', path: '#cfbcb0', pathEdge: '#20141c', portal: [0.6, 2.6, 0.9], portalHex: 0x4aff8a, envTop: '#c9d6ff', envMid: '#4a3a44' }
};

const KILL_COLORS = {
  mutans: [[1.6, 0.8, 2.4], [0.8, 0.5, 1.4], [2, 2, 2]], sugar: [[2.6, 2.0, 0.8], [2.4, 2.4, 2.0]], plaqueTank: [[1.6, 1.5, 0.5], [0.8, 0.8, 0.3]],
  ninja: [[0.7, 0.6, 1.4], [2.6, 0.5, 0.4]], acid: [[1.0, 2.6, 0.5], [0.5, 1.2, 0.2]], calculus: [[1.6, 1.5, 1.3], [0.9, 0.85, 0.75]],
  bat: [[1.2, 0.8, 2.2], [0.6, 0.4, 1.2]], kraken: [[2.4, 1.0, 0.4], [1.2, 0.5, 0.2], [2.6, 2.2, 1.4]], sugarlord: [[2.2, 0.8, 2.8], [2.6, 2.0, 0.8]], lich: [[0.6, 2.6, 0.9], [0.8, 1.0, 1.6]]
};
const GOLD = [[2.6, 1.9, 1.0], [1.8, 1.3, 0.6], [2.4, 2.2, 1.8]];
const MINT = [[1.0, 2.4, 2.0], [2.2, 2.4, 2.3], [0.6, 1.6, 1.4]];

function toothGeometry() {
  const g = new THREE.SphereGeometry(1, 30, 22), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // 네모에 가까운 둥근 단면
    const r = Math.hypot(v.x, v.z);
    const q = r < 1e-5 ? 1 : Math.pow(Math.pow(Math.abs(v.x / r), 4) + Math.pow(Math.abs(v.z / r), 4), -0.25);
    const k = 1 + (q - 1) * 0.75;
    v.x *= k; v.z *= k;
    if (v.y > 0.3) {                                   // 씹는 면: 가운데 홈 + 네 교두
      const w = Math.min(1, (v.y - 0.3) / 0.6), th = Math.atan2(v.z, v.x), rr = Math.min(1, Math.hypot(v.x, v.z));
      v.y += w * (-0.26 * Math.exp(-rr * rr * 4.2) + 0.15 * rr * rr * Math.cos(4 * th - Math.PI));
      v.y *= 0.92;
    } else if (v.y < 0) {                              // 뿌리 쪽으로 살짝 좁아진다
      const s = 1 - 0.2 * Math.min(1, -v.y); v.x *= s; v.z *= s;
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function roundedRect(hx, hz, r) {
  const s = new THREE.Shape();
  s.moveTo(-hx + r, -hz); s.lineTo(hx - r, -hz); s.absarc(hx - r, -hz + r, r, -Math.PI / 2, 0);
  s.lineTo(hx, hz - r); s.absarc(hx - r, hz - r, r, 0, Math.PI / 2);
  s.lineTo(-hx + r, hz); s.absarc(-hx + r, hz - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-hx, -hz + r); s.absarc(-hx + r, -hz + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

export class Stage3D {
  constructor({ gl, fx2d, quality = 'high', reduced = false }) {
    this.canvas = gl; this.fx2d = fx2d; this.ctx2d = fx2d.getContext('2d');
    this.reduced = reduced; this.quality = quality;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: dpr < 2, powerPreference: 'high-performance', alpha: false, stencil: false });
    const r = this.renderer;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.3;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.maxAniso = r.capabilities.getMaxAnisotropy();
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 1, 220);
    this.models = createModels();
    this.fx = new FX(this.scene);
    this.world = new THREE.Group(); this.scene.add(this.world);      // 스테이지마다 새로 짓는 것
    this.units = new THREE.Group(); this.scene.add(this.units);      // 타워·적
    this.toothGeo = toothGeometry();
    this.collarGeo = new THREE.TorusGeometry(1, 0.34, 8, 26); this.collarGeo.rotateX(Math.PI / 2);
    this.enemies = new Map(); this.towers = new Map(); this.zones = new Map();
    this.cam = { yaw: -0.5, pitch: 0.42, dist: 46, tx: 0, ty: 0.8, tz: 4 };
    this.mode = 'attract'; this.focus = null; this.camK = 1.4;
    this.shakeAmt = 0; this.time = 0; this.frame = 0;
    this.safe = { t: 64, b: 150, l: 0, r: 0 };
    this.sel = { spot: -1, tower: null, hover: -1, hint: false };
    this.ray = new THREE.Raycaster(); this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.15);
    this.v = new THREE.Vector3(); this.v2 = new THREE.Vector3(); this.ndc = new THREE.Vector2();
    this._buildStatic();
    this._setupPost();
    this.setQuality(quality);
    this.resize();
  }

  /* ---------- 한 번만 만드는 것 ---------- */
  _buildStatic() {
    const s = this.scene, h = this.models.helpers, M = this.models.M;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 0.7); s.add(this.hemi);
    this.key = new THREE.DirectionalLight(0xffffff, 2.6); this.key.position.set(-10, 20, 9); this.key.castShadow = true;
    const sc = this.key.shadow.camera; sc.left = -15; sc.right = 15; sc.top = 22; sc.bottom = -22; sc.near = 4; sc.far = 60;
    this.key.shadow.bias = -0.0006; this.key.shadow.normalBias = 0.04; this.key.shadow.radius = 4;
    s.add(this.key, this.key.target);
    this.rim = new THREE.DirectionalLight(0xffffff, 0.8); this.rim.position.set(12, 9, -16); s.add(this.rim);
    this.baseLight = new THREE.PointLight(0xffc27a, 3.2, 15, 1.6); s.add(this.baseLight);
    // 바닥(판 아래의 어두운 탁자)
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const gr = x.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#3a2616'); gr.addColorStop(0.45, '#1a110b'); gr.addColorStop(1, '#0a0705');
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const ft = new THREE.CanvasTexture(c); ft.colorSpace = THREE.SRGBColorSpace;
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(90, 48), new THREE.MeshBasicMaterial({ map: ft, fog: true }));
    this.floor.rotation.x = -Math.PI / 2; this.floor.position.y = -2.4; s.add(this.floor);
    // 떠다니는 금빛 먼지
    const n = 170, dp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { dp[i * 3] = (Math.random() - 0.5) * 34; dp[i * 3 + 1] = 0.6 + Math.random() * 9; dp[i * 3 + 2] = (Math.random() - 0.5) * 46; }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: new THREE.Color().setRGB(1.6, 1.2, 0.7), size: 0.09, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    s.add(this.dust);
    // 사거리 표시
    const rg = new THREE.Group();
    this.rangeFill = h.mesh(h.disc(1), new THREE.MeshBasicMaterial({ color: 0xe3c898, transparent: true, opacity: 0.1, depthWrite: false }), 0, 0, 0, false);
    this.rangeEdge = h.mesh(h.flatRing(0.985, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.9, 1.5, 0.9), transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }), 0, 0.004, 0, false);
    rg.add(this.rangeFill, this.rangeEdge); rg.position.y = 0.07; rg.visible = false; rg.renderOrder = 3; s.add(rg); this.rangeObj = rg;
    // 고른 자리의 빛기둥
    const pg = new THREE.CylinderGeometry(0.94, 0.94, 2.8, 32, 1, true); pg.translate(0, 1.3, 0);
    this.pillar = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.6, 1.25, 0.7), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.pillar.visible = false; s.add(this.pillar);
    // 궁극기: 전장을 훑는 큰 칫솔
    const b = new THREE.Group();
    const headG = new THREE.BoxGeometry(20.4, 0.55, 1.9, 8, 1, 4), hp = headG.attributes.position;
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), z = hp.getZ(i), e = Math.max(0, Math.abs(x) - 8.6) / 1.6; hp.setZ(i, z * (1 - 0.45 * e * e)); }   // 양 끝을 둥글게
    headG.computeVertexNormals();
    const head = new THREE.Mesh(headG, M.ivory); head.position.y = 1.95; head.castShadow = true; b.add(head);
    const neck = h.mesh(h.cyl(0.34, 0.5, 4.2, 14), M.ivory, 12.1, 2.05, 0); neck.rotation.z = Math.PI / 2 - 0.06; b.add(neck);
    const grip = h.mesh(h.cyl(0.62, 0.36, 9, 16), M.ivory, 18.6, 2.5, 0); grip.rotation.z = -(Math.PI / 2) - 0.07; b.add(grip);
    const band = h.mesh(h.cyl(0.52, 0.52, 0.5, 16), M.gold, 14.3, 2.2, 0); band.rotation.z = Math.PI / 2; b.add(band);
    const tuftG = new THREE.CylinderGeometry(0.27, 0.22, 1.5, 7), nt = 34;
    const tuftA = new THREE.InstancedMesh(tuftG, M.bristle, nt * 2), tuftB = new THREE.InstancedMesh(tuftG, M.liquid, nt);
    const o = new THREE.Object3D();
    for (let i = 0; i < nt; i++) {
      const x = -9.4 + (i / (nt - 1)) * 18.8;
      o.position.set(x, 0.92, -0.55); o.updateMatrix(); tuftA.setMatrixAt(i, o.matrix);
      o.position.set(x, 0.92, 0.55); o.updateMatrix(); tuftA.setMatrixAt(nt + i, o.matrix);
      o.position.set(x + 0.28, 0.98, 0); o.updateMatrix(); tuftB.setMatrixAt(i, o.matrix);
    }
    tuftA.castShadow = true; b.add(tuftA, tuftB);
    this._brushOwn = [headG, tuftG, tuftA, tuftB];
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(21, 3.4), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.5, 1.2, 1.0), transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
    strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.08, -1.0); b.add(strip);
    b.visible = false; s.add(b); this.brushObj = b;
  }

  _env(theme) {
    const pm = new THREE.PMREMGenerator(this.renderer);
    const es = new THREE.Scene();
    const c = document.createElement('canvas'); c.width = 16; c.height = 128; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, theme.envTop); g.addColorStop(0.42, theme.envMid); g.addColorStop(0.6, '#1a110b'); g.addColorStop(1, '#050302');
    x.fillStyle = g; x.fillRect(0, 0, 16, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide }));
    es.add(sky);
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(9, 7, 4.4), side: THREE.DoubleSide }));
    lamp.position.set(-18, 30, 12); lamp.lookAt(0, 0, 0); es.add(lamp);
    const lamp2 = new THREE.Mesh(new THREE.PlaneGeometry(10, 22), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.4, 2.0, 3.4), side: THREE.DoubleSide }));
    lamp2.position.set(30, 12, -24); lamp2.lookAt(0, 0, 0); es.add(lamp2);
    const rt = pm.fromScene(es, 0.03);
    if (this.envRT) this.envRT.dispose();
    this.envRT = rt; this.scene.environment = rt.texture; this.scene.environmentIntensity = 0.55;
    t.dispose(); sky.geometry.dispose(); sky.material.dispose(); lamp.geometry.dispose(); lamp.material.dispose(); lamp2.geometry.dispose(); lamp2.material.dispose(); pm.dispose();
  }

  _setupPost() {
    const r = this.renderer;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: dpr < 2 ? 4 : 0 });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.62, 1.0);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  setQuality(q) {
    this.quality = q;
    const hi = q === 'high', r = this.renderer, mobile = Math.min(window.innerWidth, window.innerHeight) < 600;
    this.pixelRatio = Math.min(hi ? (mobile ? 1.75 : 2) : 1.25, window.devicePixelRatio || 1);
    r.shadowMap.enabled = hi;
    this.key.castShadow = hi;
    this.key.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
    if (this.key.shadow.map) { this.key.shadow.map.dispose(); this.key.shadow.map = null; }
    this.dust.visible = hi;
    this.scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.needsUpdate = true; }); });
    this.resize();
  }

  /* ---------- 스테이지 짓기 ---------- */
  setStage(stageDef, paths, spots, base) {
    this.clearUnits();
    this._disposeWorld();
    const T = THEMES[stageDef.theme] || THEMES.dawn, M = this.models.M, h = this.models.helpers, W = this.world;
    this.theme = T; this.stageDef = stageDef; this.paths = paths;
    const rnd = mulberry32(stageDef.id * 7919);
    const own = [];
    const keep = (o) => { own.push(o); return o; };
    this.scene.background = new THREE.Color(T.bg);
    this.scene.fog = new THREE.FogExp2(T.bg, 0.0105);
    this.hemi.color.set(T.sky); this.hemi.groundColor.set(T.ground); this.hemi.intensity = T.hemiI;
    this.key.color.set(T.key); this.key.intensity = T.keyI;
    this.rim.color.set(T.rim); this.rim.intensity = T.rimI;
    this._env(T);

    // 치아 자리
    const teeth = [];
    const portals = paths.map((p) => ({ x: wx(p.pts[0][0]), z: wz(p.pts[0][1]) }));
    for (const side of [-1, 1]) for (let z = -15.2; z <= 13.6; z += 2.42) teeth.push({ x: side * (HX + 1.5 + rnd() * 0.22), z: z + (rnd() - 0.5) * 0.4, w: 1.02 + rnd() * 0.2, h: 1.25 + rnd() * 0.55, d: 1.05 + rnd() * 0.14, rot: (rnd() - 0.5) * 0.22 });
    for (let x = -7.3; x <= 7.4; x += 2.42) { if (portals.every((p) => Math.abs(p.x - x) > 2.55)) teeth.push({ x: x + (rnd() - 0.5) * 0.2, z: -17.35 + rnd() * 0.2, w: 1.04 + rnd() * 0.12, h: 1.2 + rnd() * 0.45, d: 1.0, rot: (rnd() - 0.5) * 0.2 }); }
    [-7.6, -5.2, 5.2, 7.6].forEach((x) => teeth.push({ x, z: 17.3, w: 1.05, h: 1.1 + rnd() * 0.3, d: 1.0, rot: (rnd() - 0.5) * 0.2 }));
    this.baseW = { x: wx(base.x), z: wz(base.y) };
    const castleZ = this.baseW.z + 1.75;

    // 잇몸 판
    const tex = this._paintGround(T, paths, spots, teeth, portals, castleZ, rnd);
    const shape = roundedRect(SX, SZ, 3.4);
    const sg = new THREE.ExtrudeGeometry(shape, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.28, bevelSegments: 4, curveSegments: 14 });
    sg.rotateX(-Math.PI / 2); sg.translate(0, -1.9 - 0.28, 0);
    const p = sg.attributes.position, uv = sg.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + SX) / (2 * SX), 1 - (p.getZ(i) + SZ) / (2 * SZ));
    const top = new THREE.MeshStandardMaterial({ map: tex.map, bumpMap: tex.bump, bumpScale: 2.2, roughness: 0.62, metalness: 0 });
    const side = new THREE.MeshStandardMaterial({ color: 0x2a1712, roughness: 0.55 });
    const slab = new THREE.Mesh(sg, [top, side]); slab.receiveShadow = true; W.add(slab);
    // 판 둘레의 금선
    const pts2 = shape.getPoints(20).map((q) => new THREE.Vector3(q.x * 1.012, 0, -q.y * 1.012));
    const trim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2, true), 220, 0.05, 6, true), M.gold);
    trim.position.y = -0.34; W.add(trim);

    // 치아 + 잇몸 테
    const tm = new THREE.MeshStandardMaterial({ color: 0xf1e7d4, roughness: 0.3, emissive: 0x2c2014, emissiveIntensity: 0.25 });
    const gm = new THREE.MeshStandardMaterial({ color: new THREE.Color(T.gumA).multiplyScalar(1.15), roughness: 0.5 });
    const ti = new THREE.InstancedMesh(this.toothGeo, tm, teeth.length), ci = new THREE.InstancedMesh(this.collarGeo, gm, teeth.length);
    const o = new THREE.Object3D();
    teeth.forEach((t, i) => {
      o.position.set(t.x, t.h * 0.55, t.z); o.rotation.set(0, t.rot, 0); o.scale.set(t.w, t.h, t.d); o.updateMatrix(); ti.setMatrixAt(i, o.matrix);
      o.position.set(t.x, 0.02, t.z); o.scale.set(t.w * 0.98, 0.55, t.d * 0.98); o.updateMatrix(); ci.setMatrixAt(i, o.matrix);
    });
    ti.castShadow = ti.receiveShadow = true; ci.receiveShadow = true; W.add(ti, ci);

    // 성채(지켜야 할 큰 어금니)
    const cg = new THREE.Group(); cg.position.set(this.baseW.x, 0, castleZ); W.add(cg); this.castle = cg;
    this.castleMat = new THREE.MeshStandardMaterial({ color: 0xf2e8d6, roughness: 0.28, emissive: 0x3a2a14, emissiveIntensity: 0.35 });
    const big = new THREE.Mesh(this.toothGeo, this.castleMat); big.scale.set(2.05, 2.5, 1.9); big.position.y = 1.5; big.castShadow = big.receiveShadow = true; cg.add(big);
    const col = new THREE.Mesh(this.collarGeo, gm); col.scale.set(2.05, 0.7, 1.9); col.position.y = 0.04; col.receiveShadow = true; cg.add(col);
    const halo = h.mesh(h.tor(1.5, 0.045, 8, 64), M.glowGold, 0, 4.7, 0, false); halo.rotation.x = Math.PI / 2; cg.add(halo); this.halo = halo;
    const halo2 = h.mesh(h.tor(1.95, 0.02, 6, 64), M.glowGold, 0, 4.45, 0, false); halo2.rotation.x = Math.PI / 2; cg.add(halo2); this.halo2 = halo2;
    const emb = h.mesh(h.cyl(0.52, 0.52, 0.1, 28), M.gold, 0, 1.75, -1.92); emb.rotation.x = Math.PI / 2; cg.add(emb);
    const embIn = h.mesh(h.cyl(0.36, 0.36, 0.12, 5), M.glowGold, 0, 1.75, -1.94, false); embIn.rotation.x = Math.PI / 2; cg.add(embIn);
    // 금관: 성채 꼭대기의 금빛 띠와 뾰족한 장식
    const crown = new THREE.Group(); crown.position.y = 3.72; cg.add(crown); this.crown = crown;
    const cb = h.mesh(h.tor(1.0, 0.11, 8, 40), M.gold, 0, 0, 0); cb.rotation.x = Math.PI / 2; cb.scale.set(1.12, 1.02, 1); crown.add(cb);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, sp = h.mesh(h.cone(0.17, i % 2 ? 0.42 : 0.66, 6), M.gold, Math.cos(a) * 1.12, 0.3, Math.sin(a) * 1.02); crown.add(sp); if (i % 2 === 0) crown.add(h.mesh(h.sph(0.085, 8, 6), M.glowGold, Math.cos(a) * 1.12, 0.7, Math.sin(a) * 1.02, false)); }
    this.cavities = [];
    [[-1.1, 2.6, -1.5, 0.5], [1.2, 1.4, -1.6, 0.42], [0.3, 3.4, -0.9, 0.55], [-1.7, 1.2, -0.6, 0.4]].forEach(([x, y, z, r]) => {
      const m = h.mesh(h.sph(1, 12, 10), M.dark, x, y, z, false); m.scale.set(r, r, r * 0.5); m.visible = false; cg.add(m); this.cavities.push(m);
    });
    this.baseLight.position.set(this.baseW.x, 5.2, castleZ - 2.6);
    this.key.target.position.set(0, 0, 0);

    // 출현 지점(충치 구멍)
    this.portals = [];
    const st = this._spiral(T);
    portals.forEach((pt) => {
      const g = new THREE.Group(); g.position.set(pt.x, 0, pt.z); W.add(g);
      const rimM = new THREE.Mesh(this.collarGeo, keep(new THREE.MeshStandardMaterial({ color: 0x24100f, roughness: 0.4 }))); rimM.scale.set(1.5, 0.9, 1.5); rimM.position.y = 0.05; rimM.receiveShadow = true; g.add(rimM);
      const d = new THREE.Mesh(keep(new THREE.CircleGeometry(1.46, 40)), keep(new THREE.MeshBasicMaterial({ map: st }))); d.rotation.x = -Math.PI / 2; d.position.y = 0.09; g.add(d);
      const l = new THREE.PointLight(T.portalHex, 12, 10, 1.7); l.position.y = 1.6; g.add(l);
      this.portals.push({ g, d, l, x: pt.x, z: pt.z });
    });

    // 설치 자리
    this.spots = [];
    this.spotMats = {
      idle: new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.25, 0.98, 0.6) }),
      hot: new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(2.8, 2.1, 1.1) }),
      bad: new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.5, 1.8, 0.6) })
    };
    const pedGeo = h.cyl(0.9, 1.0, 0.16, 32), pedI = new THREE.InstancedMesh(pedGeo, M.bronze, spots.length);
    const plusGeo = this.plusGeo || (this.plusGeo = (() => { const a = new THREE.BoxGeometry(0.56, 0.03, 0.12), b = new THREE.BoxGeometry(0.12, 0.03, 0.56); const g = new THREE.BufferGeometry(); const pa = a.attributes.position.array, pb = b.attributes.position.array; const arr = new Float32Array(pa.length + pb.length); arr.set(pa); arr.set(pb, pa.length); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); const ia = Array.from(a.index.array), ib = Array.from(b.index.array).map((v) => v + pa.length / 3); g.setIndex(ia.concat(ib)); a.dispose(); b.dispose(); return g; })());
    const oozeMat = keep(new THREE.MeshStandardMaterial({ color: 0x1c3a26, roughness: 0.25, emissive: 0x1a6a2a, emissiveIntensity: 0.8 }));
    spots.forEach((sp, i) => {
      const X = wx(sp.x), Z = wz(sp.y);
      o.position.set(X, 0.08, Z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); pedI.setMatrixAt(i, o.matrix);
      const ring = h.mesh(h.tor(0.9, 0.045, 8, 44), this.spotMats.idle, X, 0.17, Z, false); ring.rotation.x = Math.PI / 2; W.add(ring);
      const plus = new THREE.Mesh(plusGeo, this.spotMats.idle); plus.position.set(X, 0.18, Z); W.add(plus);
      const ooze = h.mesh(h.sph(1, 12, 8), oozeMat, X, 0.16, Z, false); ooze.scale.set(0.8, 0.2, 0.8); ooze.visible = false; W.add(ooze);
      this.spots.push({ X, Z, ring, plus, ooze, state: '' });
    });
    pedI.castShadow = pedI.receiveShadow = true; W.add(pedI);

    // 잇몸 위 작은 돌기(질감)
    const bumps = [];
    for (let i = 0; i < 400 && bumps.length < 130; i++) {
      const X = (rnd() - 0.5) * 2 * (SX - 1), Z = (rnd() - 0.5) * 2 * (SZ - 1);
      const lx = X / K + LW / 2, ly = Z / K + LH / 2;
      let ok = true;
      for (const pa of paths) { for (let j = 0; j < pa.pts.length; j += 3) if (Math.hypot(pa.pts[j][0] - lx, pa.pts[j][1] - ly) < 34) { ok = false; break; } if (!ok) break; }
      if (ok) for (const sp of spots) if (Math.hypot(sp.x - lx, sp.y - ly) < 34) { ok = false; break; }
      if (ok) for (const t of teeth) if (Math.hypot(t.x - X, t.z - Z) < 1.5) { ok = false; break; }
      if (ok && Math.hypot(X - this.baseW.x, Z - castleZ) < 3.2) ok = false;
      if (ok) bumps.push([X, Z, 0.1 + rnd() * 0.22]);
    }
    const bi = new THREE.InstancedMesh(h.sph(1, 10, 8), gm, bumps.length);
    bumps.forEach(([X, Z, r], i) => { o.position.set(X, 0, Z); o.scale.set(r, r * 0.55, r); o.updateMatrix(); bi.setMatrixAt(i, o.matrix); });
    bi.receiveShadow = true; W.add(bi);

    this._own = [top, side, tm, gm, this.castleMat, tex.map, tex.bump, st, sg, trim.geometry, ...Object.values(this.spotMats), ...own];
    this._fit();
    this.snapCamera();
  }

  _spiral(T) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const [r, g, b] = T.portal.map((v) => Math.min(255, Math.round(v * 96)));
    const gr = x.createRadialGradient(128, 128, 8, 128, 128, 128);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.42, '#090308'); gr.addColorStop(0.8, `rgba(${r >> 1},${g >> 1},${b >> 1},1)`); gr.addColorStop(1, `rgb(${r},${g},${b})`);
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    x.lineCap = 'round';
    for (let a = 0; a < 5; a++) {
      x.beginPath();
      for (let t = 0; t <= 1; t += 0.02) { const ang = a * 1.2566 + t * 4.4, rad = 20 + t * 106; const px = 128 + Math.cos(ang) * rad, py = 128 + Math.sin(ang) * rad; t ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.strokeStyle = `rgba(${Math.min(255, r + 80)},${Math.min(255, g + 60)},${Math.min(255, b + 80)},0.5)`; x.lineWidth = 5; x.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5);
    return t;
  }

  _paintGround(T, paths, spots, teeth, portals, castleZ, rnd) {
    const CW = this.quality === 'high' ? 1024 : 640, s = CW / (2 * SX), CH = Math.round(s * 2 * SZ);
    const cx = (X) => (X + SX) * s, cy = (Z) => (Z + SZ) * s;
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
    const bc = document.createElement('canvas'); bc.width = CW / 2; bc.height = CH / 2; const b = bc.getContext('2d');
    // 잇몸 바탕
    const g = x.createRadialGradient(CW / 2, CH / 2, CW * 0.1, CW / 2, CH / 2, CH * 0.62);
    g.addColorStop(0, T.gumA); g.addColorStop(1, T.gumB); x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    b.fillStyle = '#808080'; b.fillRect(0, 0, bc.width, bc.height);
    for (let i = 0; i < 2600; i++) {
      const px = rnd() * CW, py = rnd() * CH, r = 3 + rnd() * 20, lt = rnd() > 0.5;
      x.fillStyle = lt ? 'rgba(255,200,170,0.035)' : 'rgba(20,6,6,0.05)'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
      b.fillStyle = lt ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'; b.beginPath(); b.arc(px / 2, py / 2, r / 2, 0, 7); b.fill();
    }
    // 실핏줄 같은 가는 결
    x.lineCap = 'round';
    for (let i = 0; i < 60; i++) {
      let px = rnd() * CW, py = rnd() * CH, a = rnd() * 6.28;
      x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 9; k++) { a += (rnd() - 0.5) * 1.1; px += Math.cos(a) * 16; py += Math.sin(a) * 16; x.lineTo(px, py); }
      x.strokeStyle = 'rgba(40,10,12,0.10)'; x.lineWidth = 1 + rnd() * 1.5; x.stroke();
    }
    // 치아 그늘, 성채 불빛, 출현 지점 그늘
    const soft = (X, Z, r, col) => { const gg = x.createRadialGradient(cx(X), cy(Z), 0, cx(X), cy(Z), r * s); gg.addColorStop(0, col); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.beginPath(); x.arc(cx(X), cy(Z), r * s, 0, 7); x.fill(); };
    teeth.forEach((t) => soft(t.x, t.z, 2.0, 'rgba(18,6,6,0.5)'));
    soft(this.baseW.x, castleZ, 5.2, 'rgba(255,196,120,0.24)'); soft(this.baseW.x, castleZ, 3.0, 'rgba(18,6,6,0.6)');
    const [pr, pg, pb] = T.portal.map((v) => Math.min(255, Math.round(v * 90)));
    portals.forEach((p) => { soft(p.x, p.z, 4.2, `rgba(${pr},${pg},${pb},0.2)`); soft(p.x, p.z, 2.3, 'rgba(8,2,4,0.8)'); });
    // 길
    const stroke = (ctx, k, w, col, dash) => {
      ctx.lineJoin = ctx.lineCap = 'round'; ctx.lineWidth = w * k; ctx.strokeStyle = col; ctx.setLineDash(dash || []);
      paths.forEach((pa) => { ctx.beginPath(); pa.pts.forEach(([lx, ly], i) => { const px = cx(wx(lx)) * (k === s ? 1 : 0.5), py = cy(wz(ly)) * (k === s ? 1 : 0.5); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke(); });
      ctx.setLineDash([]);
    };
    x.save(); x.shadowColor = 'rgba(10,3,3,0.75)'; x.shadowBlur = 0.5 * s; stroke(x, s, 1.78, T.pathEdge); x.restore();
    stroke(x, s, 1.52, T.path);
    stroke(x, s, 1.2, 'rgba(255,246,232,0.16)');
    stroke(x, s, 0.72, 'rgba(120,70,50,0.08)');
    stroke(x, s, 0.06, 'rgba(138,102,48,0.75)', [0.34 * s, 0.5 * s]);
    stroke(b, s / 2, 1.78, 'rgba(0,0,0,0.5)'); stroke(b, s / 2, 1.5, 'rgb(70,70,70)'); stroke(b, s / 2, 1.0, 'rgb(92,92,92)');
    // 길 위의 잔 얼룩
    paths.forEach((pa) => { for (let i = 0; i < pa.pts.length; i += 2) { const [lx, ly] = pa.pts[i]; for (let k = 0; k < 3; k++) { x.fillStyle = rnd() > 0.5 ? 'rgba(90,50,36,0.10)' : 'rgba(255,250,240,0.10)'; x.beginPath(); x.arc(cx(wx(lx)) + (rnd() - 0.5) * 1.3 * s, cy(wz(ly)) + (rnd() - 0.5) * 1.3 * s, 1 + rnd() * 4, 0, 7); x.fill(); } } });
    // 설치 자리 받침 그늘
    spots.forEach((sp) => { soft(wx(sp.x), wz(sp.y), 1.5, 'rgba(14,5,5,0.6)'); });
    // 전장 경계의 가는 금선
    x.strokeStyle = 'rgba(200,169,126,0.2)'; x.lineWidth = 1.5; x.setLineDash([2, 7]);
    x.strokeRect(cx(-HX - 0.2), cy(-HZ - 0.3), (2 * HX + 0.4) * s, (2 * HZ + 0.6) * s); x.setLineDash([]);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = Math.min(8, this.maxAniso);
    const bump = new THREE.CanvasTexture(bc);
    return { map, bump };
  }

  _disposeWorld() {
    (this._own || []).forEach((o) => o && o.dispose && o.dispose());
    this._own = [];
    const W = this.world;
    W.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.dispose) o.dispose(); });
    W.clear();
    this.portals = []; this.spots = [];
  }

  clearUnits() {
    this.enemies.forEach((o) => this.units.remove(o.g)); this.enemies.clear();
    this.towers.forEach((o) => { this.units.remove(o.g); if (o.aura) this.units.remove(o.aura); }); this.towers.clear();
    this.zones.forEach((m) => { this.units.remove(m); m.material.dispose(); }); this.zones.clear();
    this.fx.clear(); this.brushObj.visible = false; this.rangeObj.visible = false; this.pillar.visible = false;
    this.sel = { spot: -1, tower: null, hover: -1, hint: false };
    if (this.canvas) this.canvas.style.filter = '';
  }

  /* ---------- 카메라 ---------- */
  get portrait() { return this.H >= this.W; }
  _fit() {
    const cam = this.camera, port = this.portrait;
    const yaw = port ? -0.1 : -(Math.PI / 2 - 0.15), pitch = port ? 1.06 : 0.88;
    const sf = this.safe, W = this.W, H = this.H;
    const sx0 = -1 + (2 * sf.l) / W, sx1 = 1 - (2 * sf.r) / W, sy0 = -1 + (2 * sf.b) / H, sy1 = 1 - (2 * sf.t) / H;
    const tanH = Math.tan((FOV * Math.PI) / 360);
    let tx = 0, tz = -0.4, dist = 60;
    const bx = HX + (port ? 0.7 : 2.3), z0 = -18.9, z1 = 17.9, hh = 1.4;
    const v = this.v;
    for (let it = 0; it < 10; it++) {
      this._place(cam, yaw, pitch, dist, tx, 0, tz); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      let minX = 9, maxX = -9, minY = 9, maxY = -9;
      for (const X of [-bx, bx]) for (const Z of [z0, z1]) for (const Y of [0, hh]) { v.set(X, Y, Z).project(cam); minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y); }
      const sc = Math.max((maxX - minX) / (sx1 - sx0), (maxY - minY) / (sy1 - sy0));
      const ex = (minX + maxX) / 2 - (sx0 + sx1) / 2, ey = (minY + maxY) / 2 - (sy0 + sy1) / 2;
      const mx = ex * dist * tanH * cam.aspect, mf = (ey * dist * tanH) / Math.sin(pitch);
      tx += Math.cos(yaw) * mx + -Math.sin(yaw) * mf; tz += -Math.sin(yaw) * mx + -Math.cos(yaw) * mf;
      dist *= 1 + (sc - 1) * 0.9;
    }
    this.playPose = { yaw, pitch, dist, tx, ty: 0, tz };
  }
  _place(cam, yaw, pitch, dist, tx, ty, tz) {
    const cp = Math.cos(pitch);
    cam.position.set(tx + Math.sin(yaw) * cp * dist, ty + Math.sin(pitch) * dist, tz + Math.cos(yaw) * cp * dist);
    cam.lookAt(tx, ty, tz);
  }
  _pose() {
    const p = this.playPose, port = this.portrait, t = this.time;
    if (this.mode === 'attract') {
      const sway = this.reduced ? 0 : Math.sin(t * 0.13) * 0.42;
      return port ? { yaw: 0.5 + sway, pitch: 0.5, dist: 50, tx: 0, ty: 1.2, tz: 7.5 } : { yaw: -0.86 + sway * 0.8, pitch: 0.4, dist: 33, tx: 1.5, ty: -2.2, tz: 9 };
    }
    if (this.mode === 'focus' && this.focus && !this.reduced) return this.focus;
    if (this.mode === 'win' && !this.reduced) return { yaw: p.yaw + t * 0.22, pitch: 0.5, dist: port ? 34 : 24, tx: this.baseW.x, ty: 2, tz: this.baseW.z + 0.5 };
    if (this.mode === 'lose' && !this.reduced) return { yaw: p.yaw + 0.35 + Math.sin(t * 0.2) * 0.1, pitch: 0.62, dist: port ? 30 : 20, tx: this.baseW.x, ty: 1.6, tz: this.baseW.z + 0.5 };
    if (this.lift) {                       // 패널에 가린 자리가 보이도록 전장을 화면 위쪽으로 민다
      const mf = ((2 * this.lift) / this.H) * p.dist * Math.tan((FOV * Math.PI) / 360) / Math.sin(p.pitch);
      return { yaw: p.yaw, pitch: p.pitch, dist: p.dist, tx: p.tx + Math.sin(p.yaw) * mf, ty: p.ty, tz: p.tz + Math.cos(p.yaw) * mf };
    }
    return p;
  }
  setLift(px) { this.lift = Math.max(0, px || 0); }
  setMode(mode, k) { this.mode = mode; this.camK = k || (mode === 'play' ? 2.6 : 1.5); if (mode !== 'focus') this.focus = null; if (mode === 'win') this._winT0 = this.time; }
  focusOn(X, Z, o = {}) {
    const p = this.playPose;
    this.focus = { yaw: p.yaw + (o.yaw == null ? 0.28 : o.yaw), pitch: o.pitch || 0.7, dist: p.dist * (o.zoom || 0.5), tx: X, ty: o.ty || 0.8, tz: Z };
    this.mode = 'focus'; this.camK = o.k || 2.4;
  }
  snapCamera() { Object.assign(this.cam, this._pose()); }
  shake(a) { this.shakeAmt = Math.max(this.shakeAmt, a * (this.reduced ? 0.15 : 1)); }
  _updateCamera(dt) {
    const g = this._pose(), c = this.cam, f = 1 - Math.exp(-dt * this.camK);
    for (const k of ['yaw', 'pitch', 'dist', 'tx', 'ty', 'tz']) c[k] += (g[k] - c[k]) * f;
    this._place(this.camera, c.yaw, c.pitch, c.dist, c.tx, c.ty, c.tz);
    if (this.scene.fog) this.scene.fog.density = 0.42 / c.dist;      // 화면 비율에 따라 거리가 달라도 안개 짙기는 같게
    if (this.shakeAmt > 0.001) {
      const a = this.shakeAmt;
      this.camera.position.x += (Math.random() - 0.5) * a; this.camera.position.y += (Math.random() - 0.5) * a; this.camera.position.z += (Math.random() - 0.5) * a;
      this.shakeAmt *= Math.exp(-dt * 7);
    }
    this.camera.updateMatrixWorld();
  }

  setSafe(s) { this.safe = s; if (this.stageDef) this._fit(); }
  resize() {
    const W = this.canvas.clientWidth || window.innerWidth, H = this.canvas.clientHeight || window.innerHeight;
    this.W = W; this.H = H;
    const r = this.renderer;
    r.setPixelRatio(this.pixelRatio || 1); r.setSize(W, H, false);
    this.camera.aspect = W / H; this.camera.updateProjectionMatrix();
    this.composer.setPixelRatio(this.pixelRatio || 1); this.composer.setSize(W, H);
    this.fx.setViewport(H * (this.pixelRatio || 1), FOV);
    const d = Math.min(2, window.devicePixelRatio || 1);
    this.fx2d.width = Math.round(W * d); this.fx2d.height = Math.round(H * d); this.dpr2 = d;
    if (this.stageDef) this._fit();
  }

  /* ---------- 고르기 ---------- */
  pick(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    this.ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const hit = this.ray.ray.intersectPlane(this.plane, this.v);
    if (!hit) return null;
    return { x: hit.x / K + LW / 2, y: hit.z / K + LH / 2 };
  }
  project(x, y, h = 0) {
    this.v2.set(wx(x), h, wz(y)).project(this.camera);
    return { x: (this.v2.x * 0.5 + 0.5) * this.W, y: (-this.v2.y * 0.5 + 0.5) * this.H };
  }
  select(spotId, tower, range) {
    this.sel.spot = spotId == null ? -1 : spotId; this.sel.tower = tower || null;
    const sp = spotId != null && spotId >= 0 ? this.spots[spotId] : null;
    this.pillar.visible = !!sp;
    if (sp) this.pillar.position.set(sp.X, 0.1, sp.Z);
    this.rangeObj.visible = !!(sp && range && range < 900);
    if (this.rangeObj.visible) { this.rangeObj.position.set(sp.X, 0.07, sp.Z); this.rangeObj.scale.set(range * K, 1, range * K); }
  }
  setHover(id) { this.sel.hover = id; }
  setHint(on) { this.sel.hint = on; }

  /* ---------- 규칙 이벤트 → 효과 ---------- */
  handle(ev, S) {
    const fx = this.fx;
    switch (ev.t) {
      case 'spawn': {
        const X = wx(ev.e.x), Z = wz(ev.e.y), c = this.theme.portal;
        fx.burst(X, 0.4, Z, { count: ev.e.boss ? 40 : 7, speed: ev.e.boss ? 5 : 2.4, colors: [c, [c[0] * 0.5, c[1] * 0.5, c[2] * 0.5]], life: 0.7, size: 0.26, up: 1.5, grav: 3 });
        if (ev.e.boss) { fx.ring(X, 0.12, Z, 0.5, 6, 1.0, c, { thin: true }); fx.ring(X, 0.12, Z, 0.3, 3.4, 0.7, c, { opacity: 0.5 }); this.shake(0.5); }
        break;
      }
      case 'kill': {
        const e = ev.e, X = wx(e.x), Z = wz(e.y), R = e.def.size * K, cols = KILL_COLORS[e.type] || GOLD, y = e.def.flying ? 2.2 : R;
        fx.burst(X, y, Z, { count: e.boss ? 90 : 14, speed: e.boss ? 9 : 4.2, colors: cols, life: e.boss ? 1.3 : 0.6, size: e.boss ? 0.42 : 0.26, up: 1.5 });
        fx.ring(X, 0.1, Z, R * 0.4, R * (e.boss ? 5 : 2.4), e.boss ? 0.9 : 0.4, cols[0], { opacity: 0.9 });
        fx.text(X, y + 0.8, Z, '+' + ev.gold, '#E3C898', e.boss ? 22 : 13);
        if (e.boss) { fx.burst(X, y, Z, { count: 50, speed: 5, colors: GOLD, life: 1.6, size: 0.3, up: 5, grav: 5 }); fx.ring(X, 0.1, Z, 1, 11, 1.3, GOLD[0], { thin: true }); this.shake(1.1); }
        break;
      }
      case 'leak': {
        const b = this.baseW;
        fx.burst(b.x, 1.6, b.z + 0.6, { count: 26, speed: 6, colors: [[3, 0.5, 0.3], [1.2, 0.3, 0.6]], life: 0.7, size: 0.32, up: 2 });
        fx.ring(b.x, 0.12, b.z + 1, 1, 5.5, 0.5, [3, 0.5, 0.3]);
        this.shake(0.7 + ev.dmg * 0.12); this.hurt = 1;
        break;
      }
      case 'fire': {
        const t = ev.tower, X = wx(t.x), Z = wz(t.y), o = this.towers.get(t.id);
        if (ev.kind === 'melee') {
          if (o) o.boost = 0.28;
          fx.ring(X, 0.14, Z, 0.8, ev.range * K, 0.26, [1.5, 1.9, 1.7], { thin: true, opacity: 0.55 });
          fx.burst(X, 1.0, Z, { count: 4, speed: 4, colors: MINT, life: 0.3, size: 0.16, flat: true, grav: 2 });
        } else if (ev.kind === 'snipe') {
          const a = this.v.set(X, 1.05, Z);
          if (o && o.g.userData.muzzle) { o.g.userData.aim.rotation.y = -t.aim; o.g.updateMatrixWorld(true); o.g.userData.muzzle.getWorldPosition(a); o.recoil = 1; }
          let ex = ev.tx, ey = ev.ty;
          if (ev.pierced && ev.pierced.length) { const l = ev.pierced[ev.pierced.length - 1]; if (Math.hypot(l.x - t.x, l.y - t.y) > Math.hypot(ex - t.x, ey - t.y)) { ex = l.x; ey = l.y; } }
          const b = this.v2.set(wx(ex), ev.flying ? 2.4 : 0.6, wz(ey));
          const col = t.level >= 2 ? [0.9, 2.6, 2.2] : [2.8, 2.3, 1.5];
          fx.beam(a, b, 0.09, 0.16, col); fx.beam(a, b, 0.03, 0.22, [3, 3, 3]);
          fx.burst(wx(ev.tx), ev.flying ? 2.4 : 0.6, wz(ev.ty), { count: 6, speed: 3.4, colors: [col, [3, 3, 3]], life: 0.3, size: 0.18 });
          (ev.pierced || []).forEach((q) => fx.burst(wx(q.x), 0.6, wz(q.y), { count: 4, speed: 3, colors: [col], life: 0.25, size: 0.16 }));
        } else if (ev.kind === 'nova') {
          if (o) o.squash = 1;
          const r = ev.range * K;
          fx.ring(X, 0.14, Z, 0.5, r, 0.5, [0.35, 0.85, 0.72], { opacity: 0.8 }); fx.ring(X, 0.18, Z, 0.3, r * 0.82, 0.62, [1.3, 1.6, 1.5], { thin: true });
          for (let i = 0; i < 22; i++) { const an = (i / 22) * 6.283, sp = r / 0.45; fx.emit(X, 0.3, Z, Math.cos(an) * sp, 1.2, Math.sin(an) * sp, 0.45, 0.2, 0.8, 1.8, 1.5, 4, 0.6); }
        } else if (ev.kind === 'aura') {
          fx.ring(X, 0.1, Z, ev.range * K * 0.3, ev.range * K, 0.5, [0.5, 1.3, 1.1], { thin: true, opacity: 0.35 });
        }
        break;
      }
      case 'income': { const t = ev.tower, X = wx(t.x), Z = wz(t.y); fx.text(X, 2.6, Z, '+' + ev.amount, '#E3C898', 14); fx.burst(X, 2.3, Z, { count: 8, speed: 1.6, colors: GOLD, life: 0.7, size: 0.2, up: 2.4, grav: 4 }); break; }
      case 'acidShot': { fx.shot(this.v.set(wx(ev.e.x), 1.2, wz(ev.e.y)), this.v2.set(wx(ev.tower.x), 1.1, wz(ev.tower.y)), ev.dur); break; }
      case 'stun': { const t = ev.tower; fx.burst(wx(t.x), 1.2, wz(t.y), { count: 12, speed: 3, colors: [[1.0, 2.6, 0.5], [0.5, 1.2, 0.2]], life: 0.5, size: 0.22 }); break; }
      case 'bossSkill': {
        const e = ev.e, X = wx(e.x), Z = wz(e.y);
        if (ev.skill === 'acidRain' && ev.tower) {
          const tx = wx(ev.tower.x), tz2 = wz(ev.tower.y);
          for (let i = 0; i < 26; i++) fx.emit(tx + (Math.random() - 0.5) * 1.6, 4 + Math.random() * 3, tz2 + (Math.random() - 0.5) * 1.6, 0, -6, 0, 0.9, 0.2, 1.0, 2.6, 0.5, 9, 0);
          fx.ring(tx, 0.14, tz2, 0.3, 1.6, 0.6, [1.0, 2.6, 0.5]);
        } else if (ev.skill === 'summon') { fx.ring(X, 0.12, Z, 0.5, 4, 0.7, [2.2, 0.8, 2.8]); fx.burst(X, 1.5, Z, { count: 18, speed: 4, colors: KILL_COLORS.sugarlord, life: 0.6, size: 0.26 }); }
        else if (ev.skill === 'corrupt' && ev.spot) { const sp = this.spots[ev.spot.id]; fx.beam(this.v.set(X, 3.4, Z), this.v2.set(sp.X, 0.3, sp.Z), 0.1, 0.5, [0.6, 2.6, 0.9]); fx.ring(sp.X, 0.14, sp.Z, 0.2, 1.8, 0.7, [0.6, 2.6, 0.9]); }
        break;
      }
      case 'zone': {
        const z = ev.z, m = new THREE.Mesh(this.models.helpers.disc(1), new THREE.MeshBasicMaterial({ color: 0x3a2a12, transparent: true, opacity: 0.55, depthWrite: false }));
        m.position.set(wx(z.x), 0.06, wz(z.y)); m.scale.set(z.r * K, 1, z.r * K); m.renderOrder = 1; this.units.add(m); this.zones.set(z.id, m);
        break;
      }
      case 'build': case 'upgrade': {
        const t = ev.tower, X = wx(t.x), Z = wz(t.y);
        fx.ring(X, 0.14, Z, 0.4, ev.t === 'build' ? 2.2 : 3, 0.5, GOLD[0]);
        fx.burst(X, 0.6, Z, { count: ev.t === 'build' ? 16 : 26, speed: 3, colors: GOLD, life: 0.8, size: 0.24, up: ev.t === 'build' ? 3 : 5.5, grav: 6 });
        const o = this.towers.get(t.id); if (o) o.born = 0;
        break;
      }
      case 'sell': { const t = ev.tower, X = wx(t.x), Z = wz(t.y); fx.text(X, 1.6, Z, '+' + ev.value, '#E3C898', 14); fx.burst(X, 0.8, Z, { count: 14, speed: 3, colors: GOLD, life: 0.6, size: 0.22, up: 2 }); break; }
      case 'brush': { this.shake(0.5); break; }
      case 'brushHit': { const e = ev.e; fx.burst(wx(e.x), 0.8, wz(e.y), { count: 8, speed: 4, colors: MINT, life: 0.5, size: 0.24, up: 2 }); break; }
      case 'waveClear': { const b = this.baseW; fx.burst(b.x, 3.5, b.z + 1.5, { count: 30, speed: 4, colors: GOLD, life: 1.1, size: 0.24, up: 4, grav: 4 }); fx.ring(b.x, 0.14, b.z + 1.5, 1, 6, 0.9, GOLD[0], { thin: true }); break; }
    }
  }

  /* ---------- 규칙 상태 → 화면 ---------- */
  sync(S, dt) {
    const frame = ++this.frame, t = this.time, fx = this.fx;
    // 적
    for (const e of S.enemies) {
      if (!e.alive) continue;
      let o = this.enemies.get(e.id);
      if (!o) {
        const g = this.models.enemy(e.type);
        o = { g, R: e.def.size * K * 1.02, born: 0, ang: Math.atan2(e.dy, e.dx), flashing: false, op: 1, ph: Math.random() * 6.28 };
        g.scale.setScalar(0.01); this.units.add(g); this.enemies.set(e.id, o);
      }
      o.seen = frame; o.e = e;
      const g = o.g, u = g.userData;
      g.position.set(wx(e.x), 0, wz(e.y));
      if (o.born < 1) { o.born = Math.min(1, o.born + dt * 4); const k = o.born; g.scale.setScalar(o.R * (k < 1 ? 1 - Math.pow(1 - k, 3) : 1)); }
      let da = Math.atan2(e.dy, e.dx) - o.ang; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
      o.ang += da * Math.min(1, dt * 8); g.rotation.y = -o.ang;
      const mv = e.stunT > 0 ? 0 : 1, sp = (e.baseSpeed * e.slowF) / 60;
      o.ph += dt * (4 + sp * 5) * mv;
      if (u.fly) { u.body.position.y = u.fly + Math.sin(o.ph * 0.6) * 0.25; const f = Math.sin(o.ph * 3.2) * 0.75; u.wings[0].rotation.x = -f; u.wings[1].rotation.x = f; }
      else { u.body.position.y = Math.abs(Math.sin(o.ph)) * (e.boss ? 0.06 : 0.16); u.body.rotation.z = Math.sin(o.ph) * 0.06; u.body.scale.y = 1 + Math.sin(o.ph * 2) * 0.05; }
      if (u.tumble) { u.tumble.rotation.z -= dt * 7 * mv; u.tumble.rotation.x += dt * 2.3 * mv; }
      if (u.tents) u.tents.forEach((m, i) => { m.rotation.z = Math.sin(t * 2.2 + i * 0.9) * 0.3; });
      if (u.orbit) u.orbit.rotation.y += dt * 1.6;
      if (u.core) u.core.rotation.y += dt * 0.8;
      if (u.staff) u.staff.rotation.z = Math.sin(t * 2.4) * 0.08;
      if (u.ring) u.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.08);
      const fl = e.hitT > 0;
      if (fl !== o.flashing) { o.flashing = fl; const F = this.models.M.flash; u.flash.forEach(([m, mat]) => { m.material = fl ? F : mat; }); }
      if (u.fade) { const to = e.detected ? 1 : 0.24; o.op += (to - o.op) * Math.min(1, dt * 6); u.fade.forEach((m) => { m.opacity = o.op; }); }
      if (e.type === 'sugar' && frame % 3 === 0) fx.emit(g.position.x, 0.5, g.position.z, 0, 0.6, 0, 0.5, 0.14, 2.4, 2.0, 1.0, 0, 0);
      if (e.type === 'acid' && frame % 9 === 0) fx.emit(g.position.x, 1.3, g.position.z, 0, -0.5, 0, 0.5, 0.14, 0.8, 2.2, 0.4, 3, 0);
      if (e.boss && frame % 4 === 0) { const c = KILL_COLORS[e.type][0]; fx.emit(g.position.x + (Math.random() - 0.5) * 2.4, 0.3 + Math.random() * 2.5, g.position.z + (Math.random() - 0.5) * 2.4, 0, 1.1, 0, 0.9, 0.2, c[0], c[1], c[2], -0.5, 0); }
      if (e.slowF < 1 && frame % 14 === 0) fx.emit(g.position.x, 0.2, g.position.z, 0, 0.9, 0, 0.5, 0.13, 0.7, 1.8, 1.5, 0, 0);
    }
    this.enemies.forEach((o, id) => { if (o.seen !== frame) { this.units.remove(o.g); if (o.g.userData.fade) o.g.userData.fade.forEach((m) => m.dispose()); this.enemies.delete(id); } });

    // 타워
    for (const tw of S.towers) {
      let o = this.towers.get(tw.id);
      if (!o || o.level !== tw.level) {
        if (o) { this.units.remove(o.g); if (o.aura) this.units.remove(o.aura); }
        const g = this.models.tower(tw.type, tw.level);
        g.position.set(wx(tw.x), 0, wz(tw.y)); g.scale.setScalar(0.01);
        o = { g, level: tw.level, born: 0, boost: 0, squash: 0, recoil: 0, aura: null };
        if (tw.type === 'fluoride') { o.aura = this.models.auraDisc(tw.def.levels[tw.level].range * K); o.aura.position.x = g.position.x; o.aura.position.z = g.position.z; this.units.add(o.aura); }
        this.units.add(g); this.towers.set(tw.id, o);
      }
      o.seen = frame; o.t = tw;
      const u = o.g.userData, st = tw.stunned > 0;
      if (o.born < 1) { o.born = Math.min(1, o.born + dt * 3.2); const k = o.born, s = k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) * (1 - k) - Math.pow(1 - k, 3) : 1; o.g.scale.setScalar(Math.max(0.01, s) * TS); }
      if (o.boost > 0) o.boost -= dt;
      if (u.spin && !st) u.spin.rotation.y += dt * (o.boost > 0 ? 20 : u.spinSpeed);
      if (u.spin2) u.spin2.rotation.x += dt * 1.4;
      if (u.bob) u.bob.position.y = u.bobBase + Math.sin(t * 2.2 + o.g.position.x) * 0.1;
      if (u.orbit) u.orbit.rotation.y += dt * 1.8;
      if (u.coin) { u.coin.position.y = 2.25 + Math.sin(t * 2 + o.g.position.z) * 0.08; u.coin.rotation.z += dt * 2.4; }
      if (u.pulse) { o.squash = Math.max(0, o.squash - dt * 3.5); const q = Math.sin(o.squash * Math.PI) * 0.22; u.pulse.scale.set(1 + q, 1 - q, 1 + q); }
      if (u.aim) { let d = -tw.aim - u.aim.rotation.y; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; u.aim.rotation.y += d * Math.min(1, dt * 14); o.recoil = Math.max(0, o.recoil - dt * 6); u.aim.position.set(0, 1.0, 0); u.aim.translateX(-o.recoil * 0.16); }
      o.g.rotation.z = st ? Math.sin(t * 30) * 0.05 : 0;
      if (st && frame % 6 === 0) fx.emit(o.g.position.x + (Math.random() - 0.5) * 0.8, 1.6, o.g.position.z + (Math.random() - 0.5) * 0.8, 0, 0.8, 0, 0.5, 0.16, 0.8, 2.2, 0.4, 0, 0);
      if (tw.slowed && frame % 8 === 0) fx.emit(o.g.position.x + (Math.random() - 0.5) * 0.8, 0.3, o.g.position.z + (Math.random() - 0.5) * 0.8, 0, 0.9, 0, 0.6, 0.18, 0.9, 0.7, 0.2, 0, 0);
    }
    this.towers.forEach((o, id) => { if (o.seen !== frame) { this.units.remove(o.g); if (o.aura) this.units.remove(o.aura); this.towers.delete(id); } });

    // 부식 장판
    const live = new Set(S.zones.map((z) => z.id));
    this.zones.forEach((m, id) => { if (!live.has(id)) { this.units.remove(m); m.material.dispose(); this.zones.delete(id); } });
    S.zones.forEach((z) => { const m = this.zones.get(z.id); if (m) m.material.opacity = Math.min(0.55, z.life * 0.55); });

    // 설치 자리
    const pulse = 1 + Math.sin(t * 4) * 0.07;
    S.spots.forEach((sp, i) => {
      const o = this.spots[i]; if (!o) return;
      const state = sp.corrupted ? 'bad' : sp.tower ? 'used' : (i === this.sel.spot || i === this.sel.hover) ? 'hot' : 'idle';
      if (state !== o.state) {
        o.state = state;
        o.ring.material = state === 'bad' ? this.spotMats.bad : state === 'hot' ? this.spotMats.hot : this.spotMats.idle;
        o.plus.material = o.ring.material;
        o.plus.visible = state === 'idle' || state === 'hot'; o.ooze.visible = state === 'bad'; o.ring.visible = state !== 'used';
      }
      const k = state === 'hot' ? 1.12 : (state === 'idle' && this.sel.hint) ? pulse : 1;
      o.ring.scale.setScalar(k); o.plus.scale.setScalar(k);
    });
    if (this.sel.hint && this.paths) {
      this.hintD = ((this.hintD || 0) + dt * 260) % 1e6;
      this.paths.forEach((pa) => { for (let k = 0; k < 3; k++) { const q = pa.at((this.hintD + (k * pa.total) / 3) % pa.total); fx.emit(wx(q.x), 0.22, wz(q.y), 0, 0.15, 0, 0.55, 0.3, 2.4, 1.8, 0.9, 0, 0); } });
    }
    if (this.pillar.visible) this.pillar.material.opacity = 0.14 + Math.sin(t * 5) * 0.05;

    // 성채 상태
    const dmg = 1 - S.lives / S.maxLives;
    this.cavities.forEach((m, i) => { m.visible = dmg > [0.25, 0.45, 0.65, 0.85][i]; });
    this.hurt = Math.max(0, (this.hurt || 0) - dt * 2.2);
    this.castleMat.color.setRGB(0.9 - dmg * 0.26 + this.hurt * 0.4, 0.83 - dmg * 0.36 - this.hurt * 0.4, 0.7 - dmg * 0.4 - this.hurt * 0.4);
    this.castleMat.emissive.setRGB(0.12 + this.hurt * 1.6, 0.085, 0.04);
    this.baseLight.intensity = (3.2 - dmg * 1.8) * (1 + Math.sin(t * 2.1) * 0.06);
    this.halo.visible = S.lives > 0; this.halo2.visible = S.lives > S.maxLives * 0.5;

    // 양치 타임
    const b = S.brush;
    this.brushObj.visible = !!b;
    if (b) {
      const z = wz(b.pos), wob = this.reduced ? 0 : Math.sin(t * 34) * 0.7;
      this.brushObj.position.set(wob, 0.05, z);
      for (let i = 0; i < 9; i++) { const X = (Math.random() - 0.5) * 19; fx.emit(X, 0.15, z + (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 2, 1 + Math.random() * 2.6, -1.5 - Math.random() * 2, 0.5 + Math.random() * 0.5, 0.2 + Math.random() * 0.22, 1.5 + Math.random(), 2.4, 2.1, 3, 1); }
    }
  }

  /* ---------- 2D 덧그림: 체력 막대 · 숫자 ---------- */
  _overlay(S) {
    const c = this.ctx2d, d = this.dpr2, v = this.v, cam = this.camera, W = this.W, H = this.H;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    if (S && this.mode !== 'attract') {
      this.enemies.forEach((o) => {
        const e = o.e; if (!e || e.boss || e.hp >= e.maxHp || !e.alive) return;
        if (e.def.stealth && !e.detected) return;
        v.set(o.g.position.x, (o.g.userData.fly || 0) + o.R * 2.3 + 0.2, o.g.position.z).project(cam);
        const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H, w = Math.max(18, o.R * 34), f = Math.max(0, e.hp / e.maxHp);
        c.fillStyle = 'rgba(16,12,8,.78)'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
        c.fillStyle = f > 0.5 ? '#E3C898' : f > 0.25 ? '#E8A04A' : '#E8604A'; c.fillRect(x - w / 2, y, w * f, 3);
      });
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of this.fx.texts) {
      v.set(t.x, t.y + t.t * 1.6, t.z).project(cam);
      const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H, f = t.t / t.dur, pop = f < 0.15 ? 0.6 + (f / 0.15) * 0.5 : 1.1 - Math.min(0.1, (f - 0.15) * 0.4);
      c.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1;
      c.font = `500 ${Math.round(t.size * pop)}px "DM Mono", ui-monospace, Menlo, monospace`;
      c.lineWidth = 3; c.strokeStyle = 'rgba(16,12,8,.85)'; c.strokeText(t.str, x, y); c.fillStyle = t.color; c.fillText(t.str, x, y);
    }
    c.globalAlpha = 1;
  }

  render(dt, S) {
    this.time += dt;
    const t = this.time;
    this.portals.forEach((p, i) => { p.d.material.map.rotation = -t * 0.5; p.l.intensity = 12 + Math.sin(t * 3 + i) * 3; });
    if (this.halo) { this.halo.rotation.z = t * 0.5; this.halo.position.y = 4.7 + Math.sin(t * 1.3) * 0.12; this.halo2.rotation.z = -t * 0.3; }
    this.dust.rotation.y = t * 0.012; this.dust.position.y = Math.sin(t * 0.2) * 0.4;
    if (this.mode === 'win' && this.frame % 3 === 0) { const b = this.baseW; this.fx.burst(b.x + (Math.random() - 0.5) * 8, 0.5, b.z + (Math.random() - 0.5) * 6, { count: 3, speed: 2, colors: GOLD, life: 1.6, size: 0.22, up: 5, grav: 2.5 }); }
    this.fx.update(dt);
    this._updateCamera(dt);
    if (this.quality === 'high') this.composer.render(dt); else this.renderer.render(this.scene, this.camera);
    this._overlay(S);
  }

  dispose() {
    this.clearUnits(); this._disposeWorld(); this.fx.dispose(); this.models.dispose();
    this.toothGeo.dispose(); this.collarGeo.dispose(); if (this.plusGeo) this.plusGeo.dispose();
    if (this.envRT) this.envRT.dispose();
    (this._brushOwn || []).forEach((x) => x.dispose()); this.composer.dispose(); this.renderer.dispose();
  }
}
