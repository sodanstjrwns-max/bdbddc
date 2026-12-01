/* ============================================================
 * 충치 디펜스 2 — 타워·적·보스 형상 (전부 코드로 만든 지오메트리)
 * 외부 모델 파일을 쓰지 않는다. 재질·지오메트리는 한 번 만들어 나눠 쓴다.
 * 모든 유닛은 +X 가 앞, 원점이 발밑.
 * ============================================================ */
import * as THREE from '../arcade/vendor/three.module.min.js';

const hdr = (r, g, b) => new THREE.Color().setRGB(r, g, b);

export function createModels() {
  const geos = new Map();
  const G = (key, make) => { if (!geos.has(key)) geos.set(key, make()); return geos.get(key); };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0 }, o));
  const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));

  const M = {
    ivory: std(0xf3ead9, { roughness: 0.34 }),
    ivoryDim: std(0xd9cdb8, { roughness: 0.5 }),
    gold: std(0xd2ae78, { roughness: 0.3, metalness: 0.9 }),
    bronze: std(0x4a3524, { roughness: 0.5, metalness: 0.55 }),
    dark: std(0x1c1510, { roughness: 0.6, metalness: 0.3 }),
    bristle: std(0xfffaf0, { roughness: 0.7, emissive: 0xbfe9dc, emissiveIntensity: 0.35 }),
    mint: std(0xc4efe2, { roughness: 0.12, emissive: 0x56c2aa, emissiveIntensity: 0.9, transparent: true, opacity: 0.92 }),
    glass: std(0xf5efe4, { roughness: 0.08, transparent: true, opacity: 0.38, depthWrite: false }),
    liquid: std(0x8fe0cf, { roughness: 0.2, emissive: 0x3fb59c, emissiveIntensity: 1.1 }),
    mirror: std(0xfdf8ee, { roughness: 0.05, metalness: 1 }),
    glowGold: basic(hdr(2.6, 1.9, 1.0)),
    glowMint: basic(hdr(1.0, 2.4, 2.0)),
    ringGold: basic(hdr(1.1, 0.84, 0.5), { transparent: true, opacity: 0.95, side: THREE.DoubleSide }),
    cone: basic(hdr(1.6, 1.3, 0.8), { transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    aura: basic(0x9fe6d4, { transparent: true, opacity: 0.07, depthWrite: false }),
    auraEdge: basic(hdr(0.7, 1.5, 1.3), { transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }),
    // 적
    plum: std(0x7a4fa8, { roughness: 0.42, emissive: 0x3a1a66, emissiveIntensity: 0.7 }),
    plumDark: std(0x4a2d72, { roughness: 0.5, emissive: 0x200d3a, emissiveIntensity: 0.6 }),
    sugar: std(0xfff4d6, { roughness: 0.25, emissive: 0xf0a020, emissiveIntensity: 0.75 }),
    plaque: std(0xb3a556, { roughness: 0.75, emissive: 0x4a4210, emissiveIntensity: 0.5 }),
    plaquePlate: std(0x6f6734, { roughness: 0.6, metalness: 0.2, flatShading: true }),
    ninja: std(0x34304e, { roughness: 0.4, emissive: 0x15122a, emissiveIntensity: 0.8 }),
    acid: std(0x9fd03c, { roughness: 0.3, emissive: 0x4f8a10, emissiveIntensity: 0.9 }),
    rock: std(0xbdb49c, { roughness: 0.85, flatShading: true, emissive: 0x2a261c, emissiveIntensity: 0.5 }),
    rockDark: std(0x8a8371, { roughness: 0.9, flatShading: true }),
    bat: std(0x5a4590, { roughness: 0.5, emissive: 0x241650, emissiveIntensity: 0.8 }),
    wing: std(0x3a2a66, { roughness: 0.6, side: THREE.DoubleSide, emissive: 0x1a0f3a, emissiveIntensity: 0.7 }),
    cola: std(0x6a321e, { roughness: 0.18, emissive: 0x3a1206, emissiveIntensity: 0.8 }),
    colaDark: std(0x3c1a0e, { roughness: 0.3 }),
    lord: std(0x9a4fc0, { roughness: 0.2, flatShading: true, emissive: 0x4a1670, emissiveIntensity: 0.9 }),
    robe: std(0x34485e, { roughness: 0.7, flatShading: true, emissive: 0x101c28, emissiveIntensity: 0.8 }),
    bone: std(0xdcd5bd, { roughness: 0.6 }),
    eye: basic(hdr(3.0, 2.3, 0.7)),
    eyeRed: basic(hdr(3.2, 0.5, 0.3)),
    eyeGreen: basic(hdr(0.8, 3.0, 0.9)),
    flash: basic(hdr(2.4, 2.2, 2.0))
  };

  const mesh = (geo, mat, x = 0, y = 0, z = 0, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; return m; };
  const cyl = (rt, rb, h, seg = 20) => G(`cyl${rt}_${rb}_${h}_${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
  const sph = (r, w = 18, h = 14) => G(`sph${r}_${w}_${h}`, () => new THREE.SphereGeometry(r, w, h));
  const box = (x, y, z) => G(`box${x}_${y}_${z}`, () => new THREE.BoxGeometry(x, y, z));
  const tor = (r, t, a = 10, b = 32, arc = Math.PI * 2) => G(`tor${r}_${t}_${a}_${b}_${arc}`, () => new THREE.TorusGeometry(r, t, a, b, arc));
  const cone = (r, h, seg = 12) => G(`cone${r}_${h}_${seg}`, () => new THREE.ConeGeometry(r, h, seg));
  const flatRing = (a, b) => G(`ring${a}_${b}`, () => { const g = new THREE.RingGeometry(a, b, 48); g.rotateX(-Math.PI / 2); return g; });
  const disc = (r) => G(`disc${r}`, () => { const g = new THREE.CircleGeometry(r, 48); g.rotateX(-Math.PI / 2); return g; });

  // 울퉁불퉁한 덩어리(세균 몸통)
  const blob = (seed, amp) => G(`blob${seed}_${amp}`, () => {
    const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 + seed * 1.7) + Math.sin(v.z * 3.7 - seed) * 0.6;
      v.multiplyScalar(1 + n * amp); p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals(); return g;
  });
  const roundBox = () => G('roundBox', () => {
    const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize().multiplyScalar(0.62); v.lerp(n, 0.32); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g;
  });
  const drop = () => G('drop', () => {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16, a = t * Math.PI; pts.push(new THREE.Vector2(Math.sin(a) * (0.36 - 0.2 * t * t) * (t < 1 ? 1 : 0), -0.32 + t * 0.9 - Math.sin(a) * 0.05)); }
    return new THREE.LatheGeometry(pts, 20);
  });
  const wingGeo = () => G('wing', () => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0.25, 0.5); s.lineTo(0.2, 1.25); s.lineTo(-0.1, 0.9); s.lineTo(-0.3, 1.1); s.lineTo(-0.35, 0.6); s.lineTo(-0.6, 0.7); s.lineTo(-0.45, 0);
    const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g;       // 평면을 눕혀 +Z 로 뻗게
  });
  const tentacle = () => G('tent', () => {
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.75, 0.15, 0), new THREE.Vector3(1.25, -0.62, 0));
    const g = new THREE.TubeGeometry(c, 10, 0.15, 7, false), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = 1 - Math.min(1, x / 1.3) * 0.65; p.setY(i, p.getY(i) * (x > 0.1 ? 1 : 1)); p.setZ(i, p.getZ(i) * k); }
    g.computeVertexNormals(); return g;
  });

  const eyes = (g, mat, x, y, d, r) => { g.add(mesh(sph(r, 10, 8), mat, x, y, d, false), mesh(sph(r, 10, 8), mat, x, y, -d, false)); };

  /* ---------------- 타워 ---------------- */
  function tower(type, level) {
    const g = new THREE.Group(), u = g.userData;
    u.type = type; u.level = level;
    // 공통 받침: 청동 원반 + 금테 + 단계 표시(바닥의 금빛 고리 1~3개)
    g.add(mesh(cyl(0.6, 0.72, 0.2, 28), M.bronze, 0, 0.24));
    const rim = mesh(tor(0.6, 0.045, 8, 36), M.gold, 0, 0.34); rim.rotation.x = Math.PI / 2; g.add(rim);
    for (let i = 0; i <= level; i++) { const r = mesh(flatRing(0.8 + i * 0.1, 0.85 + i * 0.1), M.ringGold, 0, 0.14, 0, false); g.add(r); }

    if (type === 'brush') {
      g.add(mesh(cyl(0.1, 0.15, 0.8), M.gold, 0, 0.74));
      const rot = new THREE.Group(); rot.position.y = 1.2; g.add(rot); u.spin = rot; u.spinSpeed = 1.6;
      const bar = mesh(cyl(0.07, 0.07, 1.5, 12), M.ivory); bar.rotation.z = Math.PI / 2; rot.add(bar);
      rot.add(mesh(sph(0.15), M.gold));
      const head = (x) => {
        if (level < 2) { rot.add(mesh(box(0.5, 0.14, 0.26), M.ivory, x, 0, 0)); rot.add(mesh(box(0.42, 0.24, 0.2), M.bristle, x, -0.18, 0)); }
        else { rot.add(mesh(cyl(0.24, 0.24, 0.14), M.ivory, x, 0, 0)); rot.add(mesh(cyl(0.2, 0.2, 0.24), M.bristle, x, -0.18, 0)); }
      };
      head(0.66);
      if (level >= 1) head(-0.66); else rot.add(mesh(sph(0.11), M.gold, -0.72, 0, 0));
      if (level >= 2) { const halo = mesh(tor(0.95, 0.025, 6, 48), M.glowMint, 0, 0, 0, false); halo.rotation.x = Math.PI / 2; rot.add(halo); }
    } else if (type === 'floss') {
      g.add(mesh(cyl(0.34, 0.34, 0.42), M.ivory, 0, 0.56));
      g.add(mesh(cyl(0.44, 0.44, 0.05), M.gold, 0, 0.36), mesh(cyl(0.44, 0.44, 0.05), M.gold, 0, 0.78));
      const tur = new THREE.Group(); tur.position.y = 1.0; g.add(tur); u.aim = tur;
      tur.add(mesh(box(0.5, 0.26, 0.34), M.bronze, -0.05, 0, 0));
      const len = [1.0, 1.25, 1.45][level];
      const barrel = mesh(cyl(0.045, 0.06, len, 10), M.ivory, len / 2, 0.02, 0); barrel.rotation.z = -Math.PI / 2; tur.add(barrel);
      const tip = mesh(cone(0.08, 0.2, 10), M.gold, len + 0.08, 0.02, 0); tip.rotation.z = -Math.PI / 2; tur.add(tip);
      const muzzle = mesh(sph(0.06, 8, 6), level >= 2 ? M.glowMint : M.glowGold, len + 0.2, 0.02, 0, false); tur.add(muzzle); u.muzzle = muzzle;
      if (level >= 1) { const sc = mesh(tor(0.12, 0.025, 6, 20), M.gold, 0.5, 0.02, 0); sc.rotation.y = Math.PI / 2; tur.add(sc); }
      if (level >= 2) { tur.add(mesh(cyl(0.1, 0.1, 0.36, 10), M.liquid, -0.28, 0.2, 0.12), mesh(cyl(0.1, 0.1, 0.36, 10), M.liquid, -0.28, 0.2, -0.12)); }
    } else if (type === 'fluoride') {
      g.add(mesh(cyl(0.5, 0.34, 0.3, 24), M.gold, 0, 0.49));
      g.add(mesh(disc(0.44), M.liquid, 0, 0.645, 0, false));
      const bob = new THREE.Group(); bob.position.y = 1.2; g.add(bob); u.bob = bob; u.bobBase = 1.2;
      const d = mesh(drop(), M.mint); d.scale.setScalar(1 + level * 0.12); bob.add(d);
      if (level >= 1) {
        const orb = new THREE.Group(); bob.add(orb); u.orbit = orb;
        const n = level === 1 ? 2 : 4;
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, m = mesh(drop(), M.mint, Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62); m.scale.setScalar(0.32); orb.add(m); }
      }
      if (level >= 2) { const halo = mesh(tor(0.5, 0.02, 6, 40), M.glowMint, 0, 0.72, 0, false); halo.rotation.x = Math.PI / 2; bob.add(halo); }
    } else if (type === 'rinse') {
      const b = new THREE.Group(); b.position.y = 0.34; g.add(b); u.pulse = b;
      const s = 1 + level * 0.1;
      b.add(mesh(cyl(0.3, 0.3, 0.6 * s, 20), M.liquid, 0, 0.32 * s));
      b.add(mesh(cyl(0.37, 0.37, 0.84 * s, 20), M.glass, 0, 0.42 * s, 0, false));
      b.add(mesh(cyl(0.16, 0.37, 0.2, 20), M.ivory, 0, 0.94 * s));
      b.add(mesh(cyl(0.2, 0.2, 0.18, 16), M.gold, 0, 1.13 * s));
      if (level >= 1) b.add(mesh(cyl(0.385, 0.385, 0.08, 20), M.gold, 0, 0.3 * s));
      if (level >= 2) { const halo = mesh(tor(0.52, 0.025, 6, 40), M.glowMint, 0, 0.62 * s, 0, false); halo.rotation.x = Math.PI / 2; b.add(halo); }
    } else if (type === 'checkup') {
      g.add(mesh(cyl(0.05, 0.08, 1.25, 10), M.gold, 0, 0.96));
      const head = new THREE.Group(); head.position.y = 1.62; g.add(head); u.spin = head; u.spinSpeed = 0.9;
      const mir = new THREE.Group(); mir.rotation.z = -0.9; mir.position.x = 0.16; head.add(mir);
      mir.add(mesh(cyl(0.36, 0.36, 0.04, 28), M.mirror));
      const rr = mesh(tor(0.36, 0.035, 8, 32), M.gold); rr.rotation.x = Math.PI / 2; mir.add(rr);
      const beam = mesh(G('scanCone', () => { const c = new THREE.ConeGeometry(0.75, 1.5, 20, 1, true); c.translate(0, -0.75, 0); return c; }), M.cone, 0.2, 0, 0, false);
      beam.rotation.z = 0.5; head.add(beam);
      if (level >= 1) { const arc = mesh(tor(0.62, 0.04, 8, 28, Math.PI), M.gold, 0, -0.2, 0); arc.rotation.x = Math.PI / 2; head.add(arc); }
      if (level >= 2) { const ct = mesh(tor(0.78, 0.07, 10, 40), M.ivory, 0, 1.0, 0); g.add(ct); u.spin2 = ct; }
      const coin = mesh(cyl(0.14, 0.14, 0.04, 16), M.glowGold, 0, 2.25, 0, false); coin.rotation.x = Math.PI / 2; g.add(coin); u.coin = coin;
    }
    return g;
  }

  // 불소 장판(사거리 표시) — 타워와 따로 바닥에 깐다
  function auraDisc(r) {
    const g = new THREE.Group();
    g.add(mesh(disc(1), M.aura, 0, 0, 0, false), mesh(flatRing(0.985, 1), M.auraEdge, 0, 0.002, 0, false));
    g.scale.set(r, 1, r); g.position.y = 0.05; g.renderOrder = 2;
    return g;
  }

  /* ---------------- 적 ---------------- */
  // 모형은 반지름 1 기준으로 만들고, 그룹 크기로 실제 크기를 맞춘다.
  function enemy(type) {
    const g = new THREE.Group(), body = new THREE.Group(), u = g.userData;
    g.add(body); u.body = body; u.type = type;
    let fade = null;
    if (type === 'mutans') {
      const b = mesh(blob(1, 0.07), M.plum, 0, 0.9, 0); b.scale.set(1, 0.9, 1); body.add(b);
      [[-0.2, 1.75, 0.2, 0.3], [-0.45, 1.55, -0.3, -0.5], [0.1, 1.7, -0.35, 0.2], [-0.6, 1.3, 0.3, -0.9]].forEach(([x, y, z, r]) => { const c = mesh(cone(0.16, 0.5, 6), M.plumDark, x, y, z); c.rotation.z = r; body.add(c); });
      eyes(body, M.eye, 0.82, 1.05, 0.34, 0.16);
    } else if (type === 'sugar') {
      const t = new THREE.Group(); t.position.y = 0.95; body.add(t); u.tumble = t;
      const b = mesh(roundBox(), M.sugar); b.scale.setScalar(1.55); t.add(b);
    } else if (type === 'plaqueTank') {
      const b = mesh(blob(4, 0.09), M.plaque, 0, 0.78, 0); b.scale.set(1.1, 0.78, 1.0); body.add(b);
      [[-0.35, 1.3, 0, 0.5], [-0.75, 0.95, 0.5, 0.42], [-0.75, 0.95, -0.5, 0.42], [0.1, 1.38, 0.45, 0.3], [0.1, 1.38, -0.45, 0.3]].forEach(([x, y, z, s]) => { const p = mesh(G('dod', () => new THREE.DodecahedronGeometry(1, 0)), M.plaquePlate, x, y, z); p.scale.set(s, s * 0.55, s); body.add(p); });
      eyes(body, M.eye, 0.98, 0.82, 0.36, 0.13);
    } else if (type === 'ninja') {
      fade = [M.ninja.clone(), M.eyeRed.clone(), M.plumDark.clone()];
      fade.forEach((m) => { m.transparent = true; });
      const b = mesh(sph(1, 16, 14), fade[0], 0, 1.05, 0); b.scale.set(0.62, 1.05, 0.62); body.add(b);
      const band = mesh(tor(0.6, 0.09, 6, 20), fade[1], 0, 1.5, 0, false); band.rotation.x = Math.PI / 2; band.scale.set(0.82, 0.82, 1); body.add(band);
      const tail = mesh(cone(0.12, 0.7, 5), fade[2], -0.7, 1.55, 0.1); tail.rotation.z = 1.2; body.add(tail);
      body.add(mesh(sph(0.1, 8, 6), fade[1], 0.52, 1.22, 0.2, false), mesh(sph(0.1, 8, 6), fade[1], 0.52, 1.22, -0.2, false));
    } else if (type === 'acid') {
      body.add(mesh(blob(7, 0.05), M.acid, 0, 0.92, 0));
      const nz = mesh(cyl(0.2, 0.3, 0.6, 10), M.dark, 0.35, 1.85, 0); nz.rotation.z = -0.6; body.add(nz);
      body.add(mesh(sph(0.2, 10, 8), M.eyeGreen, 0.62, 2.12, 0, false));
      eyes(body, M.eye, 0.86, 1.0, 0.33, 0.14);
    } else if (type === 'calculus') {
      const dod = G('dod', () => new THREE.DodecahedronGeometry(1, 0));
      const b = mesh(dod, M.rock, 0, 1.0, 0); b.scale.set(1, 1.08, 1); b.rotation.set(0.3, 0.4, 0.1); body.add(b);
      [[-0.2, 1.85, 0.5, 0.45], [-0.3, 1.8, -0.55, 0.4], [0.2, 0.45, 0.8, 0.42], [0.2, 0.45, -0.8, 0.42], [-0.8, 1.2, 0, 0.5]].forEach(([x, y, z, s], i) => { const r = mesh(dod, M.rockDark, x, y, z); r.scale.setScalar(s); r.rotation.set(i, i * 2, i * 3); body.add(r); });
      eyes(body, M.eyeRed, 0.83, 1.15, 0.3, 0.12);
    } else if (type === 'bat') {
      const b = mesh(sph(1, 14, 12), M.bat, 0, 0, 0); b.scale.set(0.75, 0.6, 0.6); body.add(b);
      const e1 = mesh(cone(0.16, 0.45, 5), M.bat, 0.3, 0.6, 0.28), e2 = mesh(cone(0.16, 0.45, 5), M.bat, 0.3, 0.6, -0.28); body.add(e1, e2);
      const wl = new THREE.Group(), wr = new THREE.Group();
      const a = mesh(wingGeo(), M.wing, 0, 0, 0.3); a.scale.set(1.25, 1.25, -1.25); wl.add(a);
      const c = mesh(wingGeo(), M.wing, 0, 0, -0.3); c.scale.setScalar(1.25); wr.add(c);
      body.add(wl, wr); u.wings = [wl, wr];
      eyes(body, M.eye, 0.68, 0.12, 0.24, 0.12);
      body.position.y = 2.6; u.fly = 2.6;
    } else if (type === 'kraken') {
      const h = mesh(sph(1, 26, 20), M.cola, 0, 1.05, 0); h.scale.set(1, 0.88, 1); body.add(h);
      const cap = mesh(G('cap', () => new THREE.CylinderGeometry(0.62, 0.7, 0.26, 18, 1)), M.gold, -0.05, 1.98, 0); body.add(cap);
      body.add(mesh(cyl(0.5, 0.56, 0.08, 18), M.dark, -0.05, 2.14, 0));
      u.tents = [];
      for (let i = 0; i < 8; i++) {
        const piv = new THREE.Group(); piv.rotation.y = (i / 8) * Math.PI * 2 + 0.2; piv.position.y = 0.62;
        const t = mesh(tentacle(), i % 2 ? M.cola : M.colaDark, 0.72, 0, 0); piv.add(t); body.add(piv); u.tents.push(t);
      }
      eyes(body, M.eye, 0.9, 1.25, 0.36, 0.17);
    } else if (type === 'sugarlord') {
      const b = mesh(G('oct', () => new THREE.OctahedronGeometry(1, 0)), M.lord, 0, 1.35, 0); b.scale.set(0.85, 1.3, 0.85); body.add(b); u.core = b;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const c = mesh(cone(0.13, 0.5, 5), M.gold, Math.cos(a) * 0.42, 2.55, Math.sin(a) * 0.42); c.rotation.z = -Math.cos(a) * 0.4; c.rotation.x = Math.sin(a) * 0.4; body.add(c); }
      const cr = mesh(tor(0.42, 0.06, 6, 20), M.gold, 0, 2.3, 0); cr.rotation.x = Math.PI / 2; body.add(cr);
      const orb = new THREE.Group(); orb.position.y = 1.2; body.add(orb); u.orbit = orb;
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const c = mesh(roundBox(), M.sugar, Math.cos(a) * 1.25, Math.sin(a * 2) * 0.25, Math.sin(a) * 1.25); c.scale.setScalar(0.4); orb.add(c); }
      eyes(body, M.eye, 0.52, 1.6, 0.2, 0.12);
    } else if (type === 'lich') {
      const robe = mesh(G('robe', () => new THREE.ConeGeometry(0.95, 2.2, 9, 1)), M.robe, 0, 1.1, 0); body.add(robe);
      const sh = mesh(tor(0.42, 0.16, 6, 14), M.robe, 0, 1.9, 0); sh.rotation.x = Math.PI / 2; body.add(sh);
      body.add(mesh(sph(0.42, 16, 12), M.bone, 0.05, 2.3, 0));
      const hood = mesh(G('hood', () => new THREE.SphereGeometry(0.52, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)), M.robe, -0.06, 2.34, 0); hood.rotation.z = 0.35; body.add(hood);
      eyes(body, M.eyeGreen, 0.42, 2.32, 0.16, 0.09);
      const st = new THREE.Group(); st.position.set(0.55, 0, 0.8); body.add(st); u.staff = st;
      st.add(mesh(cyl(0.05, 0.05, 2.7, 8), M.bronze, 0, 1.35, 0));
      st.add(mesh(sph(0.22, 12, 10), M.eyeGreen, 0, 2.85, 0, false));
      const hr = mesh(tor(0.34, 0.03, 6, 20), M.gold, 0, 2.85, 0); st.add(hr);
      const ar = mesh(flatRing(1.25, 1.4), basic(hdr(0.4, 1.6, 0.5), { transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), 0, 0.04, 0, false); g.add(ar); u.ring = ar;
    }
    // 피격 번쩍임용: 몸통 재질 목록
    const fl = [];
    body.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) fl.push([o, o.material]); });
    u.flash = fl; u.fade = fade;
    return g;
  }

  function dispose() {
    geos.forEach((g) => g.dispose());
    Object.values(M).forEach((m) => m.dispose());
  }
  return { tower, enemy, auraDisc, M, G, dispose, helpers: { mesh, cyl, sph, tor, cone, flatRing, disc, box } };
}
