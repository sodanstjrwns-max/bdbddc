/* ============================================================
 * TOOTH RUN 2 — 형상(주인공 4종 · 장애물 · 아이템)
 * 전부 코드로 빚는다(외부 모델·그림 파일 없음). 앞은 +z.
 * ============================================================ */
import * as THREE from '../arcade/vendor/three.module.min.js';

const V = new THREE.Vector3();
const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.4, metalness: 0 }, o));
const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), fog: false, toneMapped: true });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };

/* 치아 머리(크라운): 둥근 네모 단면, 위는 두 교두와 얕은 홈, 아래로 조금 좁아진다 */
export function crownGeometry(faceted) {
  const g = faceted ? new THREE.IcosahedronGeometry(1, 2) : new THREE.SphereGeometry(1, 30, 22);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    V.fromBufferAttribute(p, i);
    const r = Math.hypot(V.x, V.z);
    if (r > 1e-5) {
      const q = Math.pow(Math.pow(Math.abs(V.x / r), 3) + Math.pow(Math.abs(V.z / r), 3), -1 / 3);
      const k = 1 + (q - 1) * 0.6; V.x *= k; V.z *= k;
    }
    if (V.y > 0.15) {
      const w = Math.min(1, (V.y - 0.15) / 0.7), th = Math.atan2(V.z, V.x), rr = Math.min(1, Math.hypot(V.x, V.z));
      V.y += w * (0.2 * rr * rr * Math.abs(Math.cos(th)) - 0.24 * Math.exp(-rr * rr * 5));
      V.y *= 0.9;
    } else if (V.y < -0.1) {
      const s = 1 - 0.3 * Math.min(1, (-V.y - 0.1) / 0.9); V.x *= s; V.z *= s;
    }
    V.z *= 0.9;
    p.setXYZ(i, V.x, V.y, V.z);
  }
  g.computeVertexNormals();
  return g;
}

/* 길을 이루는 치아: 세 레인 폭의 넓은 어금니. 윗면은 평평하고 레인마다 낮은 교두가 있다 */
export function roadToothGeometry() {
  const g = new THREE.SphereGeometry(1, 44, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    V.fromBufferAttribute(p, i);
    const r = Math.hypot(V.x, V.z);
    if (r > 1e-5) {
      const q = Math.pow(Math.pow(Math.abs(V.x / r), 7) + Math.pow(Math.abs(V.z / r), 7), -1 / 7);
      V.x *= q; V.z *= q;
    }
    if (V.y > 0) {
      const edge = Math.max(Math.abs(V.x), Math.abs(V.z));               // 0 한가운데 → 1 가장자리
      V.y = Math.pow(V.y, 0.45) * 0.42;                                    // 평평한 윗면
      V.y += 0.03 * Math.cos(V.x * Math.PI * 3.33) * (1 - edge * edge) - 0.035 * Math.exp(-V.z * V.z * 26) * (1 - Math.pow(Math.abs(V.x), 6));
    } else {
      const s = 1 - 0.16 * Math.min(1, -V.y); V.x *= s; V.z *= s;
    }
    p.setXYZ(i, V.x, V.y, V.z);
  }
  g.computeVertexNormals();
  return g;
}

function rootLeg(mat) {
  const g = new THREE.Group();
  const c = new THREE.CylinderGeometry(0.17, 0.085, 0.46, 12); c.translate(0, -0.23, 0);
  g.add(mesh(c, mat), mesh(new THREE.SphereGeometry(0.1, 10, 8), mat, 0, -0.46, 0.02));
  return g;
}

/* ---------- 주인공 ---------- */
export function makeRunner(id) {
  const root = new THREE.Group(), tilt = new THREE.Group(), body = new THREE.Group();
  root.add(tilt); tilt.add(body);
  const look = {
    basic: { enamel: 0xf4ecdc, rough: 0.3 },
    glownate: { enamel: 0xeaf6ff, rough: 0.12, faceted: true, emissive: 0x3d7f9a, emI: 0.32, metal: 0.15 },
    ortho: { enamel: 0xf2ead9, rough: 0.34 },
    sleep: { enamel: 0xe6e0f6, rough: 0.36, emissive: 0x2a2060, emI: 0.25 }
  }[id] || {};
  const enamel = std(look.enamel, { roughness: look.rough, metalness: look.metal || 0.02, flatShading: !!look.faceted, emissive: look.emissive || 0x2a1c10, emissiveIntensity: look.emI == null ? 0.12 : look.emI, envMapIntensity: 1.25 });
  const crown = mesh(crownGeometry(look.faceted), enamel, 0, 0.98, 0);
  crown.scale.set(0.6, 0.6, 0.6);
  body.add(crown);
  const legL = rootLeg(enamel), legR = rootLeg(enamel);
  legL.position.set(-0.22, 0.52, 0); legR.position.set(0.22, 0.52, 0);
  body.add(legL, legR);
  const armM = enamel, armL = mesh(new THREE.SphereGeometry(0.105, 10, 8), armM, -0.62, 0.86, 0.04), armR = mesh(new THREE.SphereGeometry(0.105, 10, 8), armM, 0.62, 0.86, 0.04);
  body.add(armL, armR);

  // 얼굴
  const dark = std(0x1a120c, { roughness: 0.15 }), white = glow(1.6, 1.6, 1.5);
  const face = new THREE.Group(); body.add(face);
  if (id === 'sleep') {
    [-0.2, 0.2].forEach((x) => { const e = mesh(new THREE.TorusGeometry(0.075, 0.02, 6, 14, Math.PI), dark, x, 1.0, 0.535); e.rotation.z = Math.PI; face.add(e); });
  } else {
    [-0.2, 0.2].forEach((x) => {
      face.add(mesh(new THREE.SphereGeometry(0.075, 12, 10), dark, x, 1.04, 0.5));
      face.add(mesh(new THREE.SphereGeometry(0.024, 8, 6), white, x + 0.025, 1.07, 0.565));
    });
    if (id === 'ortho') [-0.2, 0.2].forEach((x, i) => { const b = mesh(new THREE.BoxGeometry(0.2, 0.035, 0.03), dark, x, 1.16, 0.52); b.rotation.z = i ? 0.35 : -0.35; face.add(b); });
  }
  const cheek = new THREE.MeshBasicMaterial({ color: 0xff9a8a, transparent: true, opacity: 0.5 });
  [-0.36, 0.36].forEach((x) => { const c = mesh(new THREE.CircleGeometry(0.07, 14), cheek, x, 0.92, 0.5); c.rotation.y = x > 0 ? 0.5 : -0.5; face.add(c); });
  const mouth = mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12, Math.PI), dark, 0, id === 'sleep' ? 0.9 : 0.93, 0.545);
  mouth.rotation.z = Math.PI; if (id === 'ortho') { mouth.rotation.z = 0; mouth.position.y = 0.88; mouth.scale.set(0.8, 0.5, 1); }
  face.add(mouth);

  // 캐릭터별 포인트 — 뒤에서 봐도 구분되게
  const extra = { tails: [], spin: [], bob: [] };
  if (id === 'basic') {
    const gold = std(0xc8a97e, { roughness: 0.55, emissive: 0x6a4a1e, emissiveIntensity: 0.5 });
    const band = mesh(new THREE.TorusGeometry(0.5, 0.085, 10, 28), gold, 0, 0.7, 0); band.rotation.x = Math.PI / 2; band.scale.set(1.06, 0.92, 1);
    body.add(band, mesh(new THREE.SphereGeometry(0.11, 10, 8), gold, 0.3, 0.7, -0.4));
    for (let i = 0; i < 2; i++) {
      const pg = new THREE.PlaneGeometry(0.16, 0.7, 1, 5); pg.translate(0, -0.35, 0);
      const t = mesh(pg, new THREE.MeshStandardMaterial({ color: 0xc8a97e, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x6a4a1e, emissiveIntensity: 0.5 }), 0.3 + i * 0.06, 0.7, -0.45);
      t.rotation.x = -1.2; t.userData.base = pg.attributes.position.array.slice(); t.userData.ph = i * 1.3;
      body.add(t); extra.tails.push(t);
    }
  } else if (id === 'glownate') {
    const star = mesh(new THREE.OctahedronGeometry(0.15), glow(2.4, 2.9, 3.2), 0, 1.78, 0); star.scale.set(0.7, 1.3, 0.7);
    body.add(star); extra.spin.push(star); extra.bob.push(star);
    const ring = mesh(new THREE.TorusGeometry(0.72, 0.016, 6, 40), glow(1.6, 2.1, 2.4), 0, 1.0, 0); ring.rotation.x = 1.2; body.add(ring); extra.spin.push(ring);
    [[-0.42, 1.36, -0.3], [0.45, 0.74, -0.34], [0.1, 1.25, -0.52]].forEach(([x, y, z]) => { const s = mesh(new THREE.OctahedronGeometry(0.05), glow(2.6, 2.4, 1.6), x, y, z); body.add(s); extra.spin.push(s); });
  } else if (id === 'ortho') {
    const steel = std(0xc3ced6, { roughness: 0.18, metalness: 0.95, envMapIntensity: 1.6 }), mint = glow(0.6, 1.9, 1.5);
    const wire = mesh(new THREE.TorusGeometry(0.5, 0.022, 8, 40), steel, 0, 0.76, 0); wire.rotation.x = Math.PI / 2; wire.scale.set(1.02, 0.9, 1); body.add(wire);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8, x = Math.cos(a), z = Math.sin(a);
      const q = Math.pow(Math.pow(Math.abs(x), 3) + Math.pow(Math.abs(z), 3), -1 / 3), k = 1 + (q - 1) * 0.6;
      const b = mesh(new THREE.BoxGeometry(0.12, 0.12, 0.07), steel, x * k * 0.515, 0.76, z * k * 0.9 * 0.515); b.lookAt(0, 0.76, 0); body.add(b);
      const d = mesh(new THREE.SphereGeometry(0.028, 6, 6), mint, x * k * 0.555, 0.76, z * k * 0.9 * 0.555); body.add(d);
    }
    const band = mesh(new THREE.TorusGeometry(0.47, 0.05, 8, 28), std(0x2fa58a, { roughness: 0.5, emissive: 0x0d5a48, emissiveIntensity: 0.6 }), 0, 1.36, 0); band.rotation.x = Math.PI / 2 - 0.12; body.add(band);
    for (let i = 0; i < 2; i++) {
      const pg = new THREE.PlaneGeometry(0.11, 0.5, 1, 4); pg.translate(0, -0.25, 0);
      const t = mesh(pg, new THREE.MeshStandardMaterial({ color: 0x2fa58a, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x0d5a48, emissiveIntensity: 0.6 }), -0.08 + i * 0.16, 1.34, -0.45);
      t.rotation.x = -1.3; t.userData.base = pg.attributes.position.array.slice(); t.userData.ph = i * 1.7; body.add(t); extra.tails.push(t);
    }
  } else if (id === 'sleep') {
    const cloth = std(0x5b4b9a, { roughness: 0.75, emissive: 0x241a55, emissiveIntensity: 0.6 }), goldM = glow(2.6, 2.0, 1.0);
    const cap = new THREE.Group(); cap.position.set(0, 1.4, 0); cap.rotation.z = -0.1; body.add(cap);
    const cg = new THREE.ConeGeometry(0.47, 0.95, 20, 6, true), cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) { const y = cp.getY(i) + 0.475, k = y / 0.95; cp.setZ(i, cp.getZ(i) - k * k * 0.6); cp.setY(i, cp.getY(i) - k * k * 0.22); }
    cg.computeVertexNormals();
    cap.add(mesh(cg, cloth, 0, 0.42, 0));
    const brim = mesh(new THREE.TorusGeometry(0.45, 0.085, 8, 26), std(0xf5efe4, { roughness: 0.8 }), 0, -0.02, 0); brim.rotation.x = Math.PI / 2; cap.add(brim);
    const pom = mesh(new THREE.SphereGeometry(0.11, 10, 8), goldM, 0, 0.66, -0.6); cap.add(pom); extra.bob.push(pom);
    // 등 뒤의 초승달
    const ms = new THREE.Shape(); ms.absarc(0, 0, 0.2, -Math.PI * 0.5, Math.PI * 0.5, false); ms.absarc(-0.1, 0, 0.225, Math.PI * 0.35, -Math.PI * 0.35, true);
    const moon = mesh(new THREE.ExtrudeGeometry(ms, { depth: 0.05, bevelEnabled: false }), goldM, -0.5, 1.55, -0.5); body.add(moon); extra.bob.push(moon);
    [[0.55, 1.5, -0.4, 0.05], [0.7, 1.15, -0.35, 0.035]].forEach(([x, y, z, s]) => { const st = mesh(new THREE.OctahedronGeometry(s), goldM, x, y, z); body.add(st); extra.spin.push(st); extra.bob.push(st); });
  }
  extra.bob.forEach((o) => { o.userData.y0 = o.position.y; });

  let flip = 0, squash = 0, hitSpin = 0;
  const api = {
    id, root, enamel,
    kick(kind) { if (kind === 'flip') flip = 1; else if (kind === 'land') squash = 1; else if (kind === 'hit') hitSpin = 1; },
    reset() { flip = 0; squash = 0; hitSpin = 0; root.visible = true; },
    /* pose: { phase 달리기 위상, y, vy, grounded, slide(0~1), lean, dt, t, blink, dead(0~1), idle } */
    update(P) {
      const dt = P.dt, run = P.grounded && !P.slide && !P.dead ? 1 : 0;
      const sw = Math.sin(P.phase), bob = run ? Math.abs(Math.cos(P.phase)) * 0.09 : 0;
      flip = Math.max(0, flip - dt * 2.4); squash = Math.max(0, squash - dt * 5); hitSpin = Math.max(0, hitSpin - dt * 1.6);
      root.position.y = P.y + bob;
      // 다리
      const air = !P.grounded;
      const la = run ? sw * 1.0 : (air ? -0.7 : 0.3), ra = run ? -sw * 1.0 : (air ? 0.55 : 0.3);
      legL.rotation.x = legL.rotation.x + (la - legL.rotation.x) * Math.min(1, dt * 22);
      legR.rotation.x = legR.rotation.x + (ra - legR.rotation.x) * Math.min(1, dt * 22);
      armL.position.z = 0.04 - (run ? sw * 0.22 : 0); armR.position.z = 0.04 + (run ? sw * 0.22 : 0);
      armL.position.y = armR.position.y = 0.86 + (air ? 0.26 : 0);
      // 몸: 늘어남·눌림·기울기
      const stretch = air ? THREE.MathUtils.clamp(P.vy * 0.012, -0.1, 0.16) : 0;
      const sy = 1 + stretch - squash * 0.24 + (run ? Math.sin(P.phase * 2) * 0.03 : Math.sin(P.t * 2.2) * 0.015);
      body.scale.set(1 + (1 - sy) * 0.6, sy, 1 + (1 - sy) * 0.6);
      const slide = P.slide || 0;
      tilt.rotation.x = -slide * 1.25 + (run ? 0.12 : 0) + (air ? -0.08 : 0) + (flip > 0 ? (1 - flip) * Math.PI * 2 * (flip > 0 ? 1 : 0) : 0) - (P.dead || 0) * 1.5 - hitSpin * 0.5;
      tilt.position.y = slide * 0.12 + (flip > 0 ? Math.sin((1 - flip) * Math.PI) * 0.25 : 0);
      tilt.position.z = -slide * 0.2;
      tilt.rotation.z = P.lean || 0;
      tilt.rotation.y = (P.dead || 0) * 2.2 + hitSpin * Math.sin(P.t * 40) * 0.2;
      root.visible = !(P.blink && Math.floor(P.t * 16) % 2 === 0);
      // 장식
      extra.spin.forEach((o, i) => { o.rotation.y += dt * (1.6 + i * 0.7); });
      extra.bob.forEach((o, i) => { o.position.y = o.userData.y0 + Math.sin(P.t * 2.4 + i * 1.7) * 0.05; });
      extra.tails.forEach((tl) => {
        const a = tl.geometry.attributes.position, b = tl.userData.base, sp = 8 + (P.speedK || 0) * 10;
        for (let i = 0; i < a.count; i++) { const k = -b[i * 3 + 1] / 0.7; a.setZ(i, Math.sin(P.t * sp + k * 5 + tl.userData.ph) * 0.13 * k); a.setX(i, b[i * 3] + Math.cos(P.t * sp * 0.7 + k * 4 + tl.userData.ph) * 0.05 * k); }
        a.needsUpdate = true;
        tl.rotation.x = -1.2 - (P.speedK || 0) * 0.25 + (air ? 0.5 : 0);
      });
    }
  };
  return api;
}

/* ---------- 장애물 ---------- */
let SHARED = null;
function shared() {
  if (SHARED) return SHARED;
  SHARED = {
    tartarA: std(0xb9ab8a, { roughness: 0.9, flatShading: true }), tartarB: std(0x8d8163, { roughness: 0.95, flatShading: true }),
    candy: std(0xd8456b, { roughness: 0.22, emissive: 0x7a1030, emissiveIntensity: 0.5 }), candyW: std(0xf5efe4, { roughness: 0.4, emissive: 0x5a4a3a, emissiveIntensity: 0.3 }),
    wrap: new THREE.MeshStandardMaterial({ color: 0xf2c4cf, roughness: 0.35, transparent: true, opacity: 0.85, side: THREE.DoubleSide, emissive: 0x7a2040, emissiveIntensity: 0.35 }),
    can: std(0x1f6e77, { roughness: 0.25, metalness: 0.85, envMapIntensity: 1.5, emissive: 0x0b3a40, emissiveIntensity: 0.6 }), canTop: std(0xd9d2c4, { roughness: 0.3, metalness: 0.9 }),
    canBand: glow(0.5, 2.4, 2.0), canGold: std(0xc8a97e, { roughness: 0.3, metalness: 0.8, emissive: 0x5a3a12, emissiveIntensity: 0.5 }),
    germ: std(0x7a4bc2, { roughness: 0.42, emissive: 0x3a1a78, emissiveIntensity: 0.9 }), germD: std(0x4a2a8a, { roughness: 0.5, emissive: 0x2a1060, emissiveIntensity: 0.7 }),
    germEye: glow(2.6, 2.3, 0.9), dark: std(0x140c0a, { roughness: 0.3 }),
    floss: glow(1.1, 2.6, 2.1), post: std(0x8a6630, { roughness: 0.35, metalness: 0.8, emissive: 0x3a2408, emissiveIntensity: 0.5 }), postCap: glow(2.6, 1.9, 0.9),
    rock: new THREE.IcosahedronGeometry(1, 0), rock1: new THREE.IcosahedronGeometry(1, 1), ball: new THREE.SphereGeometry(1, 18, 14)
  };
  // 치석 돌을 울퉁불퉁하게
  [SHARED.rock, SHARED.rock1].forEach((g, gi) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const n = 1 + (Math.sin(V.x * 7.1 + gi) * Math.cos(V.y * 5.3) * Math.sin(V.z * 6.7 + 1)) * 0.16; p.setXYZ(i, V.x * n, V.y * n, V.z * n); } g.computeVertexNormals(); });
  return SHARED;
}
function tartarClump(S, seed, scale = 1) {
  const g = new THREE.Group(); let s = seed * 9301 + 49297;
  const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const n = 5;
  for (let i = 0; i < n; i++) {
    const big = i === 0, m = mesh(i % 2 ? S.rock : S.rock1, i % 3 === 0 ? S.tartarB : S.tartarA, big ? 0 : (r() - 0.5) * 1.1, 0, big ? 0 : (r() - 0.5) * 0.6);
    const k = (big ? 0.56 : 0.26 + r() * 0.2) * scale; m.scale.set(k * 1.15, k * (big ? 1.0 : 0.9), k); m.position.y = k * 0.72; m.rotation.set(r() * 3, r() * 3, r() * 3);
    g.add(m);
  }
  return g;
}

export function makeObstacle(type, seed = 1) {
  const S = shared(), g = new THREE.Group(); g.userData.type = type;
  if (type === 'tartar') {
    g.add(tartarClump(S, seed));
  } else if (type === 'ridge') {
    for (let i = -3; i <= 3; i++) { const c = tartarClump(S, seed + i * 7 + 20, 0.86); c.position.x = i * 1.05; c.rotation.y = i * 0.9; g.add(c); }
  } else if (type === 'sugar') {
    const roll = new THREE.Group(); roll.position.y = 0.48; g.add(roll); g.userData.roll = roll;
    const b = mesh(S.ball, S.candy); b.scale.set(0.46, 0.46, 0.46); roll.add(b);
    for (let i = -1; i <= 1; i++) { const t = mesh(new THREE.TorusGeometry(0.44 * Math.cos(i * 0.5), 0.045, 6, 22), S.candyW, i * 0.2, 0, 0); t.rotation.y = Math.PI / 2; roll.add(t); }
    [-1, 1].forEach((d) => { const c = mesh(new THREE.ConeGeometry(0.3, 0.36, 12, 1, true), S.wrap, d * 0.6, 0, 0); c.rotation.z = d * Math.PI / 2; roll.add(c); });
  } else if (type === 'soda') {
    const can = new THREE.Group(); g.add(can); g.userData.can = can;
    can.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.5, 26), S.can, 0, 1.35, 0));
    can.add(mesh(new THREE.CylinderGeometry(0.5, 0.62, 0.16, 26), S.canTop, 0, 2.68, 0), mesh(new THREE.CylinderGeometry(0.62, 0.52, 0.12, 26), S.canTop, 0, 0.06, 0));
    can.add(mesh(new THREE.CylinderGeometry(0.635, 0.635, 0.1, 26, 1, true), S.canBand, 0, 2.2, 0), mesh(new THREE.CylinderGeometry(0.635, 0.635, 0.05, 26, 1, true), S.canBand, 0, 0.55, 0));
    can.add(mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.62, 26, 1, true), S.canGold, 0, 1.4, 0));
    const tab = mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 14), S.canTop, 0.1, 2.78, 0); tab.rotation.x = Math.PI / 2; can.add(tab);
    const fizz = new THREE.Group(); fizz.position.y = 2.85; g.add(fizz); g.userData.fizz = fizz;
    for (let i = 0; i < 6; i++) { const b = mesh(S.ball, S.canBand, 0, 0, 0); b.userData.ph = i / 6; b.userData.a = i * 2.4; fizz.add(b); }
  } else if (type === 'germ') {
    const b = new THREE.Group(); b.position.y = 1.85; g.add(b); g.userData.body = b;
    const core = mesh(S.ball, S.germ); core.scale.set(0.56, 0.52, 0.56); b.add(core);
    const dirs = new THREE.IcosahedronGeometry(1, 0).attributes.position, seen = {};
    for (let i = 0; i < dirs.count; i++) {
      V.fromBufferAttribute(dirs, i); const key = V.x.toFixed(2) + V.y.toFixed(2) + V.z.toFixed(2); if (seen[key]) continue; seen[key] = 1;
      const sp = mesh(new THREE.ConeGeometry(0.11, 0.36, 7), S.germD, V.x * 0.62, V.y * 0.58, V.z * 0.62); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V.clone().normalize()); b.add(sp);
      b.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), S.germ, V.x * 0.82, V.y * 0.77, V.z * 0.82));
    }
    [-0.2, 0.2].forEach((x, i) => { b.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), S.germEye, x, 0.08, 0.5)); const br = mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), S.dark, x, 0.22, 0.52); br.rotation.z = i ? -0.5 : 0.5; b.add(br); b.add(mesh(new THREE.SphereGeometry(0.04, 6, 6), S.dark, x, 0.07, 0.585)); });
  } else if (type === 'beam') {
    [-3.5, 3.5].forEach((x) => { g.add(mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.3, 10), S.post, x, 1.15, 0), mesh(new THREE.SphereGeometry(0.16, 12, 10), S.postCap, x, 2.36, 0)); });
    const rope = mesh(new THREE.CylinderGeometry(0.07, 0.07, 7, 8, 14), S.floss, 0, 1.55, 0); rope.rotation.z = Math.PI / 2; g.add(rope); g.userData.rope = rope;
    const rope2 = mesh(new THREE.CylinderGeometry(0.03, 0.03, 7, 6, 1), S.floss, 0, 1.86, 0); rope2.rotation.z = Math.PI / 2; g.add(rope2);
    for (let i = -2; i <= 2; i++) g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 4), S.floss, i * 1.4, 1.7, 0));
  }
  return g;
}
export function animateObstacle(g, t, speedK) {
  const u = g.userData;
  if (u.roll) u.roll.rotation.x = t * 9;
  if (u.body) { u.body.position.y = 1.85 + Math.sin(t * 3 + g.id) * 0.1; u.body.rotation.y = Math.sin(t * 1.5 + g.id) * 0.4; u.body.rotation.z = Math.sin(t * 2.2 + g.id) * 0.12; const s = 1 + Math.sin(t * 5 + g.id) * 0.04; u.body.scale.set(s, 2 - s, s); }
  if (u.fizz) u.fizz.children.forEach((b) => { const k = (t * 0.9 + b.userData.ph) % 1; b.position.set(Math.cos(b.userData.a) * 0.28 * (0.4 + k), k * 0.9, Math.sin(b.userData.a) * 0.28 * (0.4 + k)); const s = 0.07 * (1 - k); b.scale.set(s, s, s); });
  if (u.can) u.can.rotation.z = Math.sin(t * 2 + g.id) * 0.025;
  if (u.rope) { const s = 1 + Math.sin(t * 9) * 0.25; u.rope.scale.set(s, 1, s); }
}

/* ---------- 아이템 ---------- */
export function makeItem(type) {
  const g = new THREE.Group(), spin = new THREE.Group(); g.add(spin); g.userData.spin = spin;
  const col = type === 'shield' ? [0.9, 2.4, 2.0] : type === 'magnet' ? [2.7, 2.0, 0.9] : [2.6, 1.3, 1.5];
  const gm = glow(col[0], col[1], col[2]);
  const ring = mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 40), gm); g.add(ring); g.userData.ring = ring;
  const ring2 = mesh(new THREE.TorusGeometry(0.74, 0.012, 6, 40), gm); ring2.rotation.x = 1.1; g.add(ring2); g.userData.ring2 = ring2;
  const bubble = mesh(new THREE.SphereGeometry(0.5, 20, 14), new THREE.MeshStandardMaterial({ color: new THREE.Color(col[0] * 0.3, col[1] * 0.3, col[2] * 0.3), transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2, depthWrite: false })); g.add(bubble);
  const ivory = std(0xf5efe4, { roughness: 0.3, emissive: 0x6a5a48, emissiveIntensity: 0.6 });
  if (type === 'shield') {                                   // 칫솔
    const h = mesh(new THREE.CapsuleGeometry(0.05, 0.56, 4, 8), ivory, 0, -0.06, 0); const head = mesh(new THREE.BoxGeometry(0.13, 0.26, 0.08), ivory, 0, 0.3, 0);
    spin.add(h, head);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) spin.add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.13, 6).rotateX(Math.PI / 2), gm, -0.035 + j * 0.07, 0.22 + i * 0.08, 0.1));
    spin.rotation.z = -0.6;
  } else if (type === 'magnet') {                            // 말굽 자석
    const arc = mesh(new THREE.TorusGeometry(0.2, 0.075, 10, 20, Math.PI), std(0xc8a97e, { roughness: 0.3, metalness: 0.7, emissive: 0x7a5a20, emissiveIntensity: 0.9 }), 0, 0.02, 0);
    spin.add(arc);
    [-0.2, 0.2].forEach((x) => { spin.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.14, 10), std(0xc8a97e, { roughness: 0.3, metalness: 0.7, emissive: 0x7a5a20, emissiveIntensity: 0.9 }), x, -0.05, 0), mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.12, 10), ivory, x, -0.18, 0)); });
  } else {                                                   // 불소 방울 + 십자
    const dg = new THREE.SphereGeometry(0.24, 18, 14), p = dg.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = 1 - Math.pow(y / 0.24, 1.6) * 0.75; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.7); } }
    dg.computeVertexNormals();
    spin.add(mesh(dg, std(0xffc2cc, { roughness: 0.15, emissive: 0xb84a5a, emissiveIntensity: 0.9 }), 0, -0.08, 0));
    spin.add(mesh(new THREE.BoxGeometry(0.2, 0.06, 0.06), ivory, 0, -0.08, 0.24), mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), ivory, 0, -0.08, 0.24));
    spin.add(mesh(new THREE.BoxGeometry(0.2, 0.06, 0.06), ivory, 0, -0.08, -0.24), mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), ivory, 0, -0.08, -0.24));
  }
  return g;
}
export function animateItem(g, t) {
  g.userData.spin.rotation.y = t * 2.4;
  g.userData.ring.rotation.y = t * 1.7; g.userData.ring.rotation.x = Math.sin(t * 1.1) * 0.5;
  g.userData.ring2.rotation.z = t * 1.3;
  g.position.y += Math.sin(t * 3 + g.id) * 0.004;
}
