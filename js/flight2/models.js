/* ============================================================
 * 치석 플라이트 2 — 형상(전부 코드로 만든다, 그림 파일 없음)
 * 여러 부품을 꼭짓점 색과 함께 한 덩어리로 합쳐 그리기 호출을 줄인다.
 * aGlow: 꼭짓점마다 스스로 빛나는 정도(눈·불꽃·금테).
 * ============================================================ */
import * as THREE from '../arcade/vendor/three.module.min.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
export const C = (hex) => new THREE.Color(hex);
// 자리·회전·크기 → 행렬
export function tf(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
}

// 부품 묶기: [{ g, c, glow, m, flat }]
export function merge(parts) {
  let n = 0;
  const list = parts.map((p) => {
    let g = p.g.index ? p.g.toNonIndexed() : p.g.clone();
    if (p.m) g.applyMatrix4(p.m);
    if (p.flat) g.computeVertexNormals();
    if (p.smooth) smoothNormals(g);
    n += g.attributes.position.count;
    return { g, c: p.c instanceof THREE.Color ? p.c : C(p.c), glow: p.glow || 0, shade: p.shade };
  });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), glow = new Float32Array(n);
  let o = 0;
  for (const { g, c, glow: gl, shade } of list) {
    const P = g.attributes.position, N = g.attributes.normal;
    pos.set(P.array.subarray(0, P.count * 3), o * 3); nor.set(N.array.subarray(0, P.count * 3), o * 3);
    for (let i = 0; i < P.count; i++) {
      let k = 1;
      if (shade) k = shade(P.getX(i), P.getY(i), P.getZ(i), i);
      col[(o + i) * 3] = c.r * k; col[(o + i) * 3 + 1] = c.g * k; col[(o + i) * 3 + 2] = c.b * k; glow[o + i] = gl;
    }
    o += P.count; g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setAttribute('aGlow', new THREE.BufferAttribute(glow, 1));
  out.computeBoundingSphere();
  return out;
}

// 같은 자리의 꼭짓점 법선을 평균 내 면이 각지지 않게 한다
function smoothNormals(g) {
  g.computeVertexNormals();
  const P = g.attributes.position, N = g.attributes.normal, map = new Map();
  const key = (i) => Math.round(P.getX(i) * 400) + '_' + Math.round(P.getY(i) * 400) + '_' + Math.round(P.getZ(i) * 400);
  for (let i = 0; i < P.count; i++) { const k = key(i); let a = map.get(k); if (!a) { a = [0, 0, 0]; map.set(k, a); } a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); }
  for (let i = 0; i < P.count; i++) { const a = map.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; N.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
}

// 꼭짓점 색 + 스스로 빛나는 부분을 가진 재질
export function glowMaterial(o = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.55, metalness: 0.05 }, o));
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute float aGlow;\nvarying float vGlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
    sh.fragmentShader = 'varying float vGlow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vGlow;');
  };
  m.customProgramCacheKey = () => 'fl2glow';
  return m;
}

const hash3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
// 울퉁불퉁한 바위(같은 자리의 꼭짓점은 같이 움직여 틈이 생기지 않는다)
function rock(radius, detail, amp, squash = 1) {
  const g = new THREE.IcosahedronGeometry(radius, detail), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const k = 1 + (hash3(Math.round(x * 50), Math.round(y * 50), Math.round(z * 50)) - 0.5) * amp;
    P.setXYZ(i, x * k, y * k * squash, z * k);
  }
  g.computeVertexNormals();
  return g;
}

// 눈 한 쌍(성난 눈썹 포함) — 적을 「녀석들」로 보이게 하는 공통 표정. 앞은 +z.
function eyes(parts, y, z, gap, r, color = 0xFFE9A8, brow = 0x1A100A) {
  for (const sx of [-1, 1]) {
    parts.push({ g: new THREE.SphereGeometry(r, 12, 10), c: color, glow: 2.2, m: tf(sx * gap, y, z, 0, 0, 0, 1, 1.15, 0.6) });
    parts.push({ g: new THREE.SphereGeometry(r * 0.42, 8, 8), c: 0x120A06, m: tf(sx * gap * 0.92, y - r * 0.1, z + r * 0.42, 0, 0, 0, 1, 1, 0.5) });
    parts.push({ g: new THREE.BoxGeometry(r * 2.3, r * 0.5, r * 0.6), c: brow, m: tf(sx * gap, y + r * 1.05, z + r * 0.2, 0, 0, sx * -0.42) });
  }
}

// ---------- 치아(능선용 어금니) ----------
export function molarGeometry() {
  const g = new THREE.SphereGeometry(1, 30, 22), P = g.attributes.position;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    x = Math.sign(x) * Math.pow(Math.abs(x), 0.72); z = Math.sign(z) * Math.pow(Math.abs(z), 0.72);
    const top = sm(0.15, 0.85, y);
    const cusp = (Math.cos(x * 5.0 - Math.PI) * 0.5 + 0.5) * (Math.cos(z * 5.0 - Math.PI) * 0.5 + 0.5);
    y = y * 1.12 + top * (cusp * 0.26 - 0.1);
    const waist = 1 - 0.2 * sm(0.1, -0.9, y);
    P.setXYZ(i, x * waist, y, z * waist);
  }
  g.computeVertexNormals();
  return g;
}

// ---------- 주인공: 아이보리 치아 비행사 ----------
function toothShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.74);
  s.bezierCurveTo(0.26, 0.97, 0.8, 1.02, 0.8, 0.42);
  s.bezierCurveTo(0.8, 0.02, 0.66, -0.2, 0.62, -0.56);
  s.bezierCurveTo(0.6, -0.9, 0.52, -1.02, 0.4, -1.02);
  s.bezierCurveTo(0.22, -1.02, 0.26, -0.3, 0, -0.3);
  s.bezierCurveTo(-0.26, -0.3, -0.22, -1.02, -0.4, -1.02);
  s.bezierCurveTo(-0.52, -1.02, -0.6, -0.9, -0.62, -0.56);
  s.bezierCurveTo(-0.66, -0.2, -0.8, 0.02, -0.8, 0.42);
  s.bezierCurveTo(-0.8, 1.02, -0.26, 0.97, 0, 0.74);
  return s;
}
export function pilotGeometry() {
  const body = new THREE.ExtrudeGeometry(toothShape(), { depth: 0.3, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.15, bevelOffset: -0.15, bevelSegments: 9, curveSegments: 18 });
  body.translate(0, 0, -0.15);
  const IV = 0xFBF4E6, GOLD = 0xE6BE78, GOLD2 = 0xFFE2A8, DARK = 0x1A120C, LEATHER = 0x5B3820, RED = 0xD9553A;
  const parts = [{ g: body, c: IV, glow: 0.16, smooth: true, shade: (x, y) => 0.84 + 0.16 * Math.min(1, Math.max(0, (y + 1) / 1.6)) }];
  // 목도리(몸통 허리를 감는다)
  parts.push({ g: new THREE.TorusGeometry(0.66, 0.15, 10, 30), c: RED, glow: 0.12, m: tf(0, -0.1, 0, Math.PI / 2, 0, 0, 1.06, 0.78, 1) });
  parts.push({ g: new THREE.SphereGeometry(0.19, 12, 10), c: RED, glow: 0.12, m: tf(0.5, -0.14, 0.42, 0, 0, 0, 1.1, 0.9, 1) });   // 매듭
  // 고글(앞은 -z) + 끈
  parts.push({ g: new THREE.TorusGeometry(0.71, 0.055, 8, 32), c: LEATHER, m: tf(0, 0.44, 0, Math.PI / 2, 0, 0, 1.08, 0.66, 1) });
  for (const sx of [-1, 1]) {
    parts.push({ g: new THREE.CylinderGeometry(0.24, 0.26, 0.16, 20), c: GOLD, glow: 0.2, m: tf(sx * 0.3, 0.44, -0.45, Math.PI / 2, 0, 0) });
    parts.push({ g: new THREE.SphereGeometry(0.2, 16, 12), c: 0x2A1B10, m: tf(sx * 0.3, 0.44, -0.5, 0, 0, 0, 1, 1, 0.5) });
    parts.push({ g: new THREE.SphereGeometry(0.06, 8, 8), c: 0xFFF4D8, glow: 2.5, m: tf(sx * 0.3 - 0.07, 0.51, -0.6) });
  }
  parts.push({ g: new THREE.BoxGeometry(0.14, 0.08, 0.1), c: GOLD, m: tf(0, 0.44, -0.47) });
  // 제트팩(등은 +z) — 치아가 위아래로 보이도록 작게
  parts.push({ g: new THREE.BoxGeometry(0.7, 0.44, 0.14), c: 0x8A6630, m: tf(0, 0.1, 0.46) });
  for (const sx of [-1, 1]) {
    parts.push({ g: new THREE.CapsuleGeometry(0.17, 0.36, 6, 18), c: GOLD, glow: 0.22, m: tf(sx * 0.21, 0.12, 0.62) });
    parts.push({ g: new THREE.TorusGeometry(0.175, 0.03, 8, 20), c: GOLD2, glow: 0.6, m: tf(sx * 0.21, 0.27, 0.62, Math.PI / 2, 0, 0) });
    parts.push({ g: new THREE.TorusGeometry(0.175, 0.03, 8, 20), c: GOLD2, glow: 0.6, m: tf(sx * 0.21, -0.03, 0.62, Math.PI / 2, 0, 0) });
    parts.push({ g: new THREE.CylinderGeometry(0.1, 0.16, 0.18, 16, 1, true), c: DARK, m: tf(sx * 0.21, -0.3, 0.62) });
    parts.push({ g: new THREE.CylinderGeometry(0.095, 0.095, 0.02, 14), c: 0xFFE2A6, glow: 3, m: tf(sx * 0.21, -0.37, 0.62) });
    // 뒤로 젖힌 작은 날개 + 날개 끝 등
    parts.push({ g: new THREE.BoxGeometry(0.5, 0.045, 0.26), c: GOLD, glow: 0.2, m: tf(sx * 0.6, 0.2, 0.66, 0, sx * -0.5, sx * 0.3) });
    parts.push({ g: new THREE.BoxGeometry(0.26, 0.04, 0.17), c: GOLD2, glow: 0.3, m: tf(sx * 0.86, 0.29, 0.78, 0, sx * -0.7, sx * 0.5) });
    parts.push({ g: new THREE.SphereGeometry(0.055, 8, 8), c: sx > 0 ? 0xBFE9DC : 0xFF9A80, glow: 3, m: tf(sx * 0.98, 0.35, 0.85) });
  }
  return merge(parts);
}

// ---------- 적 6종(반지름 1 기준, 앞은 +z) ----------
export function enemyGeometries() {
  const out = {};
  // 치석: 누런 바위
  {
    const p = [{ g: rock(1, 1, 0.42, 0.9), c: 0xB7A06C, flat: true, shade: (x, y, z, i) => 0.62 + hash3(Math.floor(i / 3), 1, 2) * 0.5 }];
    p.push({ g: rock(0.42, 0, 0.3), c: 0x8B7648, flat: true, m: tf(0.62, 0.52, -0.2) });
    p.push({ g: rock(0.36, 0, 0.3), c: 0xCDB884, flat: true, m: tf(-0.7, -0.4, 0.1) });
    eyes(p, 0.1, 0.83, 0.32, 0.15, 0xFFC56A);
    out.tartar = merge(p);
  }
  // 충치균: 가시 돋친 보라 세균
  {
    const p = [{ g: new THREE.SphereGeometry(0.78, 20, 16), c: 0x6A3F8E, shade: (x, y) => 0.7 + 0.3 * (y + 0.8) / 1.6 }];
    const N = 12;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + 0.5) / N * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      const d = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (d.z > 0.55 && Math.abs(d.y) < 0.6) continue;   // 얼굴 자리는 비운다
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      p.push({ g: new THREE.ConeGeometry(0.17, 0.62, 7), c: 0x3A2152, m: new THREE.Matrix4().compose(d.clone().multiplyScalar(0.98), q, new THREE.Vector3(1, 1, 1)) });
      p.push({ g: new THREE.SphereGeometry(0.07, 6, 6), c: 0xD6A8FF, glow: 1.6, m: tf(d.x * 1.3, d.y * 1.3, d.z * 1.3) });
    }
    eyes(p, 0.12, 0.66, 0.27, 0.15, 0xF4FFB0, 0x1D0F2B);
    p.push({ g: new THREE.TorusGeometry(0.2, 0.05, 6, 12, Math.PI), c: 0x1D0F2B, m: tf(0, -0.3, 0.7, 0, 0, 0) });
    out.cavity = merge(p);
  }
  // 당분: 포장 사탕
  {
    const p = [{ g: new THREE.SphereGeometry(0.72, 18, 14), c: 0xF58CA8, glow: 0.35, m: tf(0, 0, 0, 0, 0, 0, 1, 0.92, 0.92) }];
    p.push({ g: new THREE.TorusGeometry(0.69, 0.07, 6, 24), c: 0xFFF1DC, glow: 0.5, m: tf(0, 0, 0, 0, Math.PI / 2, 0, 0.94, 0.94, 1) });
    p.push({ g: new THREE.TorusGeometry(0.6, 0.06, 6, 24), c: 0xFFF1DC, glow: 0.5, m: tf(0.3, 0, 0, 0, Math.PI / 2, 0, 0.94, 0.94, 1) });
    p.push({ g: new THREE.TorusGeometry(0.6, 0.06, 6, 24), c: 0xFFF1DC, glow: 0.5, m: tf(-0.3, 0, 0, 0, Math.PI / 2, 0, 0.94, 0.94, 1) });
    for (const sx of [-1, 1]) p.push({ g: new THREE.ConeGeometry(0.46, 0.6, 10, 1, true), c: 0xFFC7D6, glow: 0.3, m: tf(sx * 1.02, 0, 0, 0, 0, sx * Math.PI / 2) });
    out.sugar = merge(p);
  }
  // 산성음료: 캔
  {
    const p = [{ g: new THREE.CylinderGeometry(0.62, 0.62, 1.5, 24), c: 0x1E8E84, shade: (x, y, z) => 0.75 + 0.25 * Math.max(0, z) }];
    p.push({ g: new THREE.CylinderGeometry(0.56, 0.62, 0.14, 24), c: 0xD5D2C6, m: tf(0, 0.82, 0) });
    p.push({ g: new THREE.CylinderGeometry(0.62, 0.54, 0.14, 24), c: 0xD5D2C6, m: tf(0, -0.82, 0) });
    p.push({ g: new THREE.CylinderGeometry(0.635, 0.635, 0.12, 24, 1, true), c: 0xE3C898, glow: 0.4, m: tf(0, 0.48, 0) });
    p.push({ g: new THREE.CylinderGeometry(0.635, 0.635, 0.12, 24, 1, true), c: 0xE3C898, glow: 0.4, m: tf(0, -0.5, 0) });
    p.push({ g: new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8), c: 0xFF7E66, glow: 0.3, m: tf(0.22, 1.2, 0, 0, 0, -0.3) });
    for (let i = 0; i < 5; i++) p.push({ g: new THREE.SphereGeometry(0.09 + (i % 3) * 0.04, 8, 6), c: 0xBFF7EA, glow: 1.4, m: tf(Math.cos(i * 2.2) * 0.5, 1.05 + i * 0.16, Math.sin(i * 2.2) * 0.4) });
    eyes(p, 0.08, 0.56, 0.24, 0.13, 0xFFF0B0, 0x0B3B37);
    out.soda = merge(p);
  }
  // 치태: 끈적한 방울 뭉치
  {
    const p = [];
    const blobs = [[0, 0, 0, 0.72], [0.52, 0.28, -0.1, 0.46], [-0.5, 0.22, 0.05, 0.5], [0.2, -0.5, 0.1, 0.44], [-0.3, -0.42, -0.2, 0.4], [0.05, 0.6, -0.15, 0.4]];
    blobs.forEach(([x, y, z, r], i) => p.push({ g: new THREE.SphereGeometry(r, 14, 12), c: i % 2 ? 0xB9C552 : 0xD3DB78, glow: 0.22, m: tf(x, y, z) }));
    eyes(p, 0.08, 0.64, 0.22, 0.12, 0xFFFFFF, 0x4A5216);
    out.plaque = merge(p);
  }
  // 커피: 종이컵
  {
    const p = [{ g: new THREE.CylinderGeometry(0.66, 0.46, 1.36, 22), c: 0xEDE2CF }];
    p.push({ g: new THREE.CylinderGeometry(0.625, 0.535, 0.56, 22, 1, true), c: 0x5A3622, m: tf(0, -0.06, 0) });
    p.push({ g: new THREE.CylinderGeometry(0.7, 0.7, 0.14, 22), c: 0x2A1810, m: tf(0, 0.74, 0) });
    p.push({ g: new THREE.CylinderGeometry(0.5, 0.66, 0.12, 22), c: 0x2A1810, m: tf(0, 0.86, 0) });
    for (let i = 0; i < 4; i++) p.push({ g: new THREE.SphereGeometry(0.1 + i * 0.03, 8, 6), c: 0xFFE2B0, glow: 0.9, m: tf(Math.sin(i * 1.7) * 0.22, 1.12 + i * 0.22, 0) });
    eyes(p, -0.02, 0.6, 0.21, 0.12, 0xFFC27A, 0xEDE2CF);
    out.coffee = merge(p);
  }
  return out;
}
export const ENEMY_TINT = { tartar: 0xD9C48A, cavity: 0xB07AE8, sugar: 0xFF9CB8, soda: 0x59E0CF, plaque: 0xDCE66A, coffee: 0xE0A868 };

// ---------- 보스(반지름 1 기준) ----------
export function bossGeometries() {
  const out = {};
  {
    const p = [{ g: rock(1, 2, 0.34, 0.92), c: 0xA8925E, flat: true, shade: (x, y, z, i) => 0.5 + hash3(Math.floor(i / 3), 3, 5) * 0.6 }];
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; p.push({ g: new THREE.ConeGeometry(0.16, 0.6 + (i % 2) * 0.22, 6), c: 0xE3C898, glow: 0.25, m: tf(Math.cos(a) * 0.55, 0.9, Math.sin(a) * 0.55, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5) }); }
    for (let i = 0; i < 6; i++) { const a = i * 1.9 + 0.4; p.push({ g: rock(0.3, 0, 0.3), c: 0x8B7648, flat: true, m: tf(Math.cos(a) * 0.95, Math.sin(i * 2.3) * 0.5, Math.sin(a) * 0.5 + 0.2) }); }
    eyes(p, 0.16, 0.86, 0.3, 0.17, 0xFFB45A);
    // 갈라진 입(이글거린다)
    for (let i = 0; i < 6; i++) p.push({ g: new THREE.ConeGeometry(0.075, 0.2, 4), c: 0xFF8A3C, glow: 2.6, m: tf(-0.3 + i * 0.12, -0.28 + (i % 2) * 0.05, 0.9, i % 2 ? Math.PI : 0, 0, 0) });
    p.push({ g: new THREE.BoxGeometry(0.8, 0.16, 0.2), c: 0x2A1608, m: tf(0, -0.28, 0.82) });
    out.tartarKing = merge(p);
  }
  {
    const p = [{ g: new THREE.CylinderGeometry(0.68, 0.68, 1.5, 32), c: 0x1A8A80, shade: (x, y, z) => 0.7 + 0.3 * Math.max(0, z) }];
    p.push({ g: new THREE.CylinderGeometry(0.6, 0.68, 0.14, 32), c: 0xD5D2C6, m: tf(0, 0.82, 0) });
    p.push({ g: new THREE.CylinderGeometry(0.68, 0.58, 0.14, 32), c: 0xD5D2C6, m: tf(0, -0.82, 0) });
    for (const y of [0.52, -0.52]) p.push({ g: new THREE.CylinderGeometry(0.695, 0.695, 0.1, 32, 1, true), c: 0xE3C898, glow: 0.5, m: tf(0, y, 0) });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; p.push({ g: new THREE.ConeGeometry(0.11, 0.5 + (i % 3) * 0.16, 6), c: 0xA8F5E6, glow: 1.5, m: tf(Math.cos(a) * 0.5, 1.1, Math.sin(a) * 0.5, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45) }); }
    for (const sx of [-1, 1]) p.push({ g: new THREE.CylinderGeometry(0.07, 0.07, 1.3, 8), c: 0xFF7E66, glow: 0.4, m: tf(sx * 0.42, 1.25, -0.1, 0, 0, sx * -0.5) });
    eyes(p, 0.1, 0.62, 0.26, 0.15, 0xFFF0B0, 0x0B3B37);
    for (let i = 0; i < 5; i++) p.push({ g: new THREE.ConeGeometry(0.07, 0.18, 4), c: 0xFFFFFF, glow: 1.2, m: tf(-0.24 + i * 0.12, -0.24, 0.68, Math.PI, 0, 0) });
    p.push({ g: new THREE.BoxGeometry(0.66, 0.14, 0.1), c: 0x062A27, m: tf(0, -0.2, 0.65) });
    out.sodaTyrant = merge(p);
  }
  {
    const p = [{ g: new THREE.CylinderGeometry(0.76, 0.52, 1.44, 30), c: 0xEDE2CF }];
    p.push({ g: new THREE.CylinderGeometry(0.72, 0.6, 0.62, 30, 1, true), c: 0x4E2E1C, m: tf(0, -0.08, 0) });
    p.push({ g: new THREE.CylinderGeometry(0.8, 0.8, 0.14, 30), c: 0x24140C, m: tf(0, 0.78, 0) });
    // 왕관
    p.push({ g: new THREE.CylinderGeometry(0.5, 0.56, 0.2, 24, 1, true), c: 0xE3C898, glow: 0.5, m: tf(0, 0.95, 0) });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; p.push({ g: new THREE.ConeGeometry(0.1, 0.36, 5), c: 0xF0D49C, glow: 0.7, m: tf(Math.cos(a) * 0.52, 1.2, Math.sin(a) * 0.52) }); p.push({ g: new THREE.SphereGeometry(0.055, 6, 6), c: 0xFF8A66, glow: 2.4, m: tf(Math.cos(a) * 0.52, 1.4, Math.sin(a) * 0.52) }); }
    p.push({ g: new THREE.TorusGeometry(0.3, 0.08, 8, 16, Math.PI), c: 0xEDE2CF, m: tf(0.86, -0.02, 0, 0, 0, -Math.PI / 2) });   // 손잡이
    eyes(p, 0.0, 0.69, 0.25, 0.14, 0xFFB86A, 0xEDE2CF);
    p.push({ g: new THREE.TorusGeometry(0.2, 0.045, 6, 14, Math.PI), c: 0xFFB86A, glow: 1.6, m: tf(0, -0.42, 0.62, 0, 0, 0) });
    out.coffeeKing = merge(p);
  }
  return out;
}
export const BOSS_TINT = { tartarKing: 0xFFC56A, sodaTyrant: 0x7FF0DC, coffeeKing: 0xFFB070 };

// ---------- 아이템 ----------
export function itemGeometries() {
  const out = {};
  {
    const p = [{ g: new THREE.BoxGeometry(0.2, 1.5, 0.16), c: 0xBFE9DC, glow: 0.55, m: tf(0, -0.25, 0, 0, 0, 0.5) }];
    p.push({ g: new THREE.BoxGeometry(0.26, 0.5, 0.2), c: 0xBFE9DC, glow: 0.55, m: tf(-0.36, 0.5, 0, 0, 0, 0.5) });
    for (let i = 0; i < 4; i++) p.push({ g: new THREE.BoxGeometry(0.26, 0.085, 0.24), c: 0xFFFFFF, glow: 1.4, m: tf(-0.52 - (i - 1.5) * 0.065 + 0.07, 0.42 + (i - 1.5) * 0.12 + 0.06, 0, 0, 0, 0.5) });
    out.toothbrush = merge(p);
  }
  {
    const p = [{ g: new THREE.CylinderGeometry(0.5, 0.5, 0.36, 22), c: 0xFFF6E4, glow: 0.5, m: tf(0, 0, 0, Math.PI / 2, 0, 0) }];
    for (const z of [-0.22, 0.22]) p.push({ g: new THREE.CylinderGeometry(0.6, 0.6, 0.08, 22), c: 0x9FD8FF, glow: 0.8, m: tf(0, 0, z, Math.PI / 2, 0, 0) });
    p.push({ g: new THREE.TorusGeometry(0.72, 0.035, 6, 22, Math.PI * 1.2), c: 0xFFFFFF, glow: 1.8, m: tf(0.1, -0.1, 0, 0, 0, -0.6) });
    out.floss = merge(p);
  }
  {
    const p = [{ g: new THREE.CapsuleGeometry(0.34, 0.6, 6, 16), c: 0x8FEFCB, glow: 0.7, m: tf(0, 0, 0, 0, 0, 0.6) }];
    p.push({ g: new THREE.CylinderGeometry(0.35, 0.35, 0.34, 16), c: 0xFFF6E4, glow: 0.7, m: tf(0.17, -0.25, 0, 0, 0, 0.6) });
    p.push({ g: new THREE.BoxGeometry(0.34, 0.1, 0.1), c: 0xFFFFFF, glow: 2.2, m: tf(-0.16, 0.23, 0.33) });
    p.push({ g: new THREE.BoxGeometry(0.1, 0.34, 0.1), c: 0xFFFFFF, glow: 2.2, m: tf(-0.16, 0.23, 0.33) });
    out.fluoride = merge(p);
  }
  out.halo = merge([{ g: new THREE.TorusGeometry(1.15, 0.05, 8, 40), c: 0xF0D49C, glow: 1.6 }, { g: new THREE.TorusGeometry(1.36, 0.02, 6, 40), c: 0xF0D49C, glow: 1.0 }]);
  return out;
}
export const ITEM_TINT = { toothbrush: 0xBFE9DC, floss: 0xBFE0FF, fluoride: 0x9BF2CE };
