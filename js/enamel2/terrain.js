// 에나멜 — 잃어버린 빛 · 지형과 배치 (순수 계산, 렌더링 없음)
// 좌표: x 동쪽, z 남쪽(북쪽이 -z), y 위. 단위는 미터.
export const WATER_Y = 0;
export const WORLD_LIMIT = 112;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
export function smooth(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

function ihash(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(ihash(xi, yi), ihash(xi + 1, yi), u), lerp(ihash(xi, yi + 1), ihash(xi + 1, yi + 1), u), v);
}
export function fbm(x, y, oct = 4) {
  let a = .5, s = 0, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; }
  return s / n;
}
export function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ───────── 장소
export const SPOTS = {
  camp: { x: 2, z: 88 },
  ruins: { x: -52, z: 36, r: 15 },
  windFoot: { x: 33, z: 37 },
  lake: { x: -44, z: -38, r: 27, islandR: 9.5 },
  arena: { x: 0, z: -68, r: 17 },
  citadel: { x: 0, z: -101 },
};
export const BEACONS = [
  { id: 0, name: '유적의 봉화', en: 'RUIN BEACON', x: -52, z: 36 },
  { id: 1, name: '바람의 봉화', en: 'WIND BEACON', x: 57, z: -28 },
  { id: 2, name: '물결의 봉화', en: 'TIDE BEACON', x: -44, z: -38 },
];
const FLATS = [
  { x: 2, z: 88, r: 7, b: 10, h: 5.2 },
  { x: -52, z: 36, r: 15, b: 11, h: 7 },
  { x: 33, z: 37, r: 6, b: 8, h: 5 },
  { x: 0, z: -68, r: 18, b: 12, h: 9 },
  { x: 0, z: -101, r: 13, b: 10, h: 13.5 },
  { x: 0, z: -86, r: 5, b: 8, h: 11.2 },
];
// 걸어 다니는 길 (지형 색과 풀 밀도에 쓰임)
export const PATHS = [
  [[2, 88], [-4, 72], [-20, 58], [-38, 46], [-52, 40]],
  [[-4, 72], [6, 54], [20, 44], [33, 37]],
  [[6, 54], [2, 30], [-6, 4], [-12, -16], [-21, -26]],
  [[-6, 4], [0, -24], [0, -48], [0, -68], [0, -90]],
  [[-38, 46], [-30, 20], [-6, 4]],
];
function segDist(px, pz, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t);
}
export function pathMask(x, z) {
  let d = 1e9;
  for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) d = Math.min(d, segDist(x, z, p[i], p[i + 1]));
  const w = 1.5 + vnoise(x * .2, z * .2) * 1.2;
  return 1 - smooth(w, w + 1.6, d);
}

export function height(x, z) {
  const r = Math.hypot(x, z);
  let h = 2.2 + fbm(x * .017 + 3.1, z * .017 - 1.7, 4) * 8.5 + (fbm(x * .09, z * .09, 2) - .5) * 1.1;
  // 동쪽 낮은 언덕과 서쪽 완만한 단
  h += smooth(20, 70, x) * 1.5 * vnoise(x * .04, z * .04);
  // 계곡을 둘러싼 능선
  const rimT = smooth(98, 150, r + (fbm(x * .03, z * .03, 3) - .5) * 26);
  const ridge = 1 - Math.abs(fbm(x * .022 - 7, z * .022 + 4, 4) * 2 - 1);
  h += Math.pow(rimT, 1.35) * (30 + ridge * ridge * 44);
  for (const f of FLATS) {
    const d = Math.hypot(x - f.x, z - f.z);
    if (d < f.r + f.b) h = lerp(h, f.h, 1 - smooth(f.r, f.r + f.b, d));
  }
  // 호수
  const L = SPOTS.lake, dl = Math.hypot(x - L.x, z - L.z);
  if (dl < L.r + 10) {
    const wob = (vnoise(x * .11 + 5, z * .11) - .5) * 5;
    const w = 1 - smooth(L.r - 9 + wob, L.r + 7 + wob, dl);
    h = lerp(h, -3.4, w);
    if (dl < L.islandR + 5) h = lerp(h, 2.3, 1 - smooth(L.islandR - 2.5, L.islandR + 3, dl));
  }
  return h;
}
export function normalAt(x, z, e = .6) {
  const hx = height(x + e, z) - height(x - e, z), hz = height(x, z + e) - height(x, z - e);
  const l = Math.hypot(hx, 2 * e, hz);
  return [-hx / l, 2 * e / l, -hz / l];
}

// ───────── 발판(떠 있는 섬·징검돌)과 기둥
function dirTo(a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; }
export function buildLayout() {
  const rnd = seeded(20261130);
  const platforms = [], pillars = [], updrafts = [], trees = [], rocks = [], shards = [], lanterns = [], stones = [];
  // 바람 구간: 상승기류 → 섬 A → 섬 B → 징검 바위 → 섬 C → 봉화 섬 D
  const isl = (id, x, z, r, top, thick) => { const p = { id, kind: 'island', x, z, r, top, thick, active: true }; platforms.push(p); return p; };
  isl('A', 45, 28, 6.2, 11, 6);
  isl('B', 56, 15, 5.4, 16.5, 5.5);
  isl('S1', 60.8, 7.4, 1.9, 17.6, 2.2);
  isl('S2', 63.6, 2.6, 1.9, 18.7, 2.2);
  isl('C', 68, -5, 5.2, 19.8, 5.5);
  isl('D', 57, -28, 11, 25, 9);
  updrafts.push({ x: 33, z: 37, r: 3.4, base: height(33, 37), top: 18 });
  updrafts.push({ x: 47.5, z: 25.5, r: 3, base: 11, top: 24 });
  updrafts.push({ x: 69, z: -6.5, r: 3, base: 19.8, top: 33 });
  // 호수 징검돌 (퍼즐을 풀면 떠오름)
  const L = SPOTS.lake, sd = dirTo([L.x, L.z], [-12, -26]);
  for (let i = 0; i < 6; i++) {
    const d = 10.6 + i * 3.1;
    const p = { id: 'W' + i, kind: 'stone', x: L.x + sd[0] * d, z: L.z + sd[1] * d, r: 1.35, top: -1.6, thick: 2, active: false, riseTo: .55 + (i % 2) * .12 };
    platforms.push(p); stones.push(p);
  }
  // 등불 세 개: 표식 수(1·2·3)가 켜는 순서
  const lan = (ang, order) => {
    let d = L.r + 12; const c = Math.cos(ang), s = Math.sin(ang);
    while (d > 8 && height(L.x + c * (d - 1), L.z + s * (d - 1)) > 1.1) d -= .5;
    lanterns.push({ id: lanterns.length, order, x: L.x + c * d, z: L.z + s * d });
  };
  lan(Math.atan2(sd[1], sd[0]) + .42, 2);
  lan(Math.atan2(sd[1], sd[0]) + 1.75, 1);
  lan(Math.atan2(sd[1], sd[0]) - 1.6, 3);
  for (const l of lanterns) pillars.push({ x: l.x, z: l.z, r: .7, top: height(l.x, l.z) + 2.4 });
  // 봉화 받침
  for (const b of BEACONS) pillars.push({ x: b.x, z: b.z, r: 1.7, top: surface(b.x, b.z) + 5, beacon: b.id });
  // 유적: 원형으로 선 기둥과 아치
  const R = SPOTS.ruins, ruinCols = [];
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + .2, rr = 12.2;
    if (i === 2 || i === 7) continue; // 드나드는 틈
    const c = { x: R.x + Math.cos(a) * rr, z: R.z + Math.sin(a) * rr, r: .85, h: 3 + rnd() * 4.5, broken: rnd() < .45, a };
    ruinCols.push(c); pillars.push({ x: c.x, z: c.z, r: c.r, top: 7 + c.h });
  }
  // 성채 앞 기둥
  const A = SPOTS.arena, arenaCols = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + Math.PI / 12, rr = A.r + 1.2;
    if (Math.abs(Math.sin(a)) > .93) continue; // 남북 통로
    const c = { x: A.x + Math.cos(a) * rr, z: A.z + Math.sin(a) * rr, r: .9, h: 5 + rnd() * 3, a };
    arenaCols.push(c); pillars.push({ x: c.x, z: c.z, r: c.r, top: 9 + c.h });
  }
  // 성채 벽
  for (let x = -21; x <= 21; x += 3) pillars.push({ x, z: SPOTS.citadel.z, r: 2.7, top: 80 });
  // 나무·바위 (길·무대·물은 피함)
  const blocked = (x, z, pad = 0) => {
    if (Math.hypot(x, z) > 132) return true;
    if (height(x, z) < 1.2) return true;
    if (pathMask(x, z) > .05) return true;
    for (const f of FLATS) if (Math.hypot(x - f.x, z - f.z) < f.r + 2 + pad) return true;
    for (const u of updrafts) if (Math.hypot(x - u.x, z - u.z) < 6) return true;
    for (const l of lanterns) if (Math.hypot(x - l.x, z - l.z) < 4) return true;
    return false;
  };
  for (let i = 0, n = 0; i < 900 && n < 92; i++) {
    const x = (rnd() - .5) * 250, z = (rnd() - .5) * 250;
    if (blocked(x, z, 2)) continue;
    if (normalAt(x, z)[1] < .86) continue;
    if (fbm(x * .03 + 40, z * .03, 2) < .46 && Math.hypot(x, z) < 96) continue; // 숲은 뭉쳐서
    let near = false; for (const t of trees) if (Math.hypot(t.x - x, t.z - z) < 4.2) { near = true; break; }
    if (near) continue;
    const s = .8 + rnd() * .9;
    trees.push({ x, z, y: height(x, z), s, rot: rnd() * 6.28, tone: rnd() });
    pillars.push({ x, z, r: .42 * s, top: height(x, z) + 4 * s });
    n++;
  }
  for (let i = 0, n = 0; i < 700 && n < 110; i++) {
    const x = (rnd() - .5) * 270, z = (rnd() - .5) * 270;
    if (blocked(x, z)) continue;
    const s = .5 + rnd() * rnd() * 3.2;
    rocks.push({ x, z, y: height(x, z) - .25 * s, s, rot: rnd() * 6.28, sq: .6 + rnd() * .5 });
    if (s > 1.3) pillars.push({ x, z, r: s * .78, top: height(x, z) + s * .9 });
    n++;
  }
  // 빛의 조각 24개
  const S = (x, z, lift = 1.1) => shards.push({ id: shards.length, x, z, y: surface(x, z) + lift });
  S(-2, 76); S(-12, 64); S(-28, 52); S(-44, 30); S(-60, 42); S(-52, 24);           // 유적 길
  S(8, 58); S(22, 44); S(33, 37, 6); S(45, 28); S(52, 20.5, 22 - surface(52, 20.5)); S(56, 15); // 바람 길
  S(62.2, 5, 20.5 - surface(62.2, 5)); S(68, -5); S(63, -17, 30 - surface(63, -17)); S(60, -33);
  S(2, 30); S(-8, 2); S(-16, -22);                                                    // 계곡 가운데
  for (const l of lanterns) S(l.x + 2.2, l.z + 1.6);
  S(L.x + 3, L.z - 4); S(0, -46);
  return { platforms, pillars, updrafts, trees, rocks, shards, lanterns, stones, ruinCols, arenaCols };
}
// 발판 없이 본 땅 높이에 고정 섬 윗면만 더한 값 (배치용)
const FIXED = [[45, 28, 6.2, 11], [56, 15, 5.4, 16.5], [60.8, 7.4, 1.9, 17.6], [63.6, 2.6, 1.9, 18.7], [68, -5, 5.2, 19.8], [57, -28, 11, 25]];
export function surface(x, z) {
  let h = height(x, z);
  for (const f of FIXED) if (Math.hypot(x - f[0], z - f[1]) < f[2]) h = Math.max(h, f[3]);
  return h;
}

// 발 높이 feetY 에서 설 수 있는 가장 높은 바닥
export function groundAt(layout, x, z, feetY) {
  let g = height(x, z);
  for (const p of layout.platforms) {
    if (!p.active) continue;
    const dx = x - p.x, dz = z - p.z;
    if (dx * dx + dz * dz < p.r * p.r && p.top <= feetY + .75 && p.top > g) g = p.top;
  }
  return g;
}
// 기둥·발판 옆면에서 밀어내기. pos = {x,z}, 반환값은 밀렸는지 여부
export function pushOut(layout, pos, radius, feetY) {
  let hit = false;
  for (const c of layout.pillars) {
    if (feetY > c.top) continue;
    const dx = pos.x - c.x, dz = pos.z - c.z, rr = c.r + radius, d2 = dx * dx + dz * dz;
    if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), k = (rr - d) / d; pos.x += dx * k; pos.z += dz * k; hit = true; }
  }
  for (const p of layout.platforms) {
    if (!p.active || feetY >= p.top - .75 || feetY + 1.5 < p.top - p.thick) continue;
    const dx = pos.x - p.x, dz = pos.z - p.z, rr = p.r + radius, d2 = dx * dx + dz * dz;
    if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2), k = (rr - d) / d; pos.x += dx * k; pos.z += dz * k; hit = true; }
  }
  return hit;
}
export function updraftAt(layout, x, y, z) {
  for (const u of layout.updrafts) {
    if (y > u.top + 1 || y < u.base - .5) continue;
    if (Math.hypot(x - u.x, z - u.z) < u.r) return u;
  }
  return null;
}
export function inDeepWater(x, z) { return height(x, z) < WATER_Y - .95; }
