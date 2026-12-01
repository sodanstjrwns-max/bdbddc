/* ============================================================
 * TOOTH RUN 2 — 규칙 (화면 없이 돌아가는 순수 모듈)
 * 3레인 달리기: 좌우 레인, 점프·2단 점프, 슬라이드. 기록은 생존 시간(초).
 * 좌표: x = 레인(-1·0·1) × LANE_W, y = 높이(바닥 0), z = 출발점부터 달린 거리.
 * 그리는 쪽(scene.js)은 state 를 읽기만 한다.
 * ============================================================ */
import { sectionAt } from './data.js';

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const C = {
  LANE_W: 2.1,
  G: 46, JUMP_V: 15.2, JUMP2_V: 13.4, DIVE_V: -30,
  SLIDE_T: 0.62, STAND_H: 1.5, SLIDE_H: 0.7,
  PW: 0.42, PD: 0.3, LANE_SPEED: 17,
  HP: 3, INV_T: 1.3, SHIELD_T: 8, MAGNET_T: 6,
  SPAWN_AHEAD: 100, FIRST_ROW: 46, STEP: 1 / 120
};

// 장애물: w 반폭, y0~y1 막는 높이, d 반깊이, dmg 피해, wide 세 레인 전체
export const OBS = {
  tartar: { w: 0.74, y0: 0, y1: 0.95, d: 0.5, dmg: 1 },             // 낮다 — 넘거나 피한다
  sugar: { w: 0.6, y0: 0, y1: 0.9, d: 0.45, dmg: 1, roll: 6 },       // 굴러온다
  soda: { w: 0.72, y0: 0, y1: 2.9, d: 0.55, dmg: 2 },                // 높다 — 피한다(2단 점프로 넘을 수 있다)
  germ: { w: 0.7, y0: 1.2, y1: 2.5, d: 0.45, dmg: 1 },               // 떠 있다 — 슬라이드
  ridge: { w: 9, y0: 0, y1: 0.8, d: 0.45, dmg: 1, wide: true },      // 세 레인을 막는 낮은 턱 — 점프
  beam: { w: 9, y0: 1.15, y1: 1.95, d: 0.3, dmg: 1, wide: true }     // 세 레인을 막는 줄 — 슬라이드
};
const LOW = { tartar: 1, sugar: 1, ridge: 1 };

export const speedAt = (t) => Math.min(48, 16 + 0.75 * t);
export const gapAt = (t) => Math.max(0.5, 1.0 - 0.014 * t);

const PALETTE = [
  [['tartar', 5], ['sugar', 3], ['germ', 2], ['soda', 1]],
  [['soda', 4], ['sugar', 3], ['germ', 3], ['tartar', 2]],
  [['tartar', 5], ['germ', 4], ['soda', 3], ['sugar', 2]],
  [['tartar', 3], ['germ', 3], ['soda', 3], ['sugar', 3]]
];
const PATTERNS = [
  [['one', 6], ['two', 3], ['ridge', 1], ['beam', 1]],
  [['one', 3], ['two', 4], ['ridge', 1.5], ['beam', 1.5], ['three', 1]],
  [['one', 2], ['two', 4], ['ridge', 2], ['beam', 2], ['three', 2.5]],
  [['one', 1], ['two', 4], ['ridge', 2], ['beam', 2], ['three', 4]]
];

export function createSim(opts = {}) {
  const rng = mulberry32(opts.seed == null ? (Math.random() * 2 ** 31) | 0 : opts.seed);
  let uid = 0, acc = 0;
  const S = {
    t: 0, dist: 0, speed: speedAt(0),
    hp: C.HP, lane: 0, prevLane: 0, laneT: 9, x: 0, y: 0, vy: 0,
    grounded: true, jumps: 0, slideT: 0, dive: false,
    invT: 0, shieldT: 0, magnetT: 0,
    shards: 0, near: 0, items: 0, dodged: 0,
    section: 0, dead: false,
    objs: [], events: [],
    nextRowZ: C.FIRST_ROW, nextItemT: 6 + rng() * 3, lastSafe: 0, rows: 0
  };
  const ev = (type, data) => { S.events.push(Object.assign({ type }, data)); };
  const pick = (list) => {
    let sum = 0; for (const [, w] of list) sum += w;
    let r = rng() * sum;
    for (const [v, w] of list) { r -= w; if (r <= 0) return v; }
    return list[list.length - 1][0];
  };
  const put = (type, lane, z) => {
    const o = Object.assign({ id: ++uid, kind: 'obs', type, lane, x: lane * C.LANE_W, y: 0, z, hit: false, passed: false, vm: 9, lat: false }, OBS[type]);
    S.objs.push(o); return o;
  };
  const shard = (x, y, z) => { S.objs.push({ id: ++uid, kind: 'shard', x, y, z }); };

  /* ---------- 장애물 줄 만들기 ---------- */
  function spawnRow() {
    const z = S.nextRowZ;
    const tt = S.t + Math.max(0, z - S.dist) / S.speed;      // 이 줄에 닿을 즈음의 시간(난이도 기준)
    const sec = sectionAt(tt);
    let pat = S.rows < 3 ? 'one' : pick(PATTERNS[sec]);
    const lanes = [-1, 0, 1];
    const row = { z, pat, blocked: {}, safe: [], act: {} };   // act[lane] = 'jump' | 'slide' (그 레인을 동작으로 통과할 수 있다)
    const set = (type, lane) => {
      put(type, lane, z); row.blocked[lane] = type;
      if (LOW[type]) row.act[lane] = 'jump'; else if (type === 'germ') row.act[lane] = 'slide';
    };
    if (pat === 'ridge' || pat === 'beam') {
      put(pat, 0, z);
      lanes.forEach((l) => { row.blocked[l] = pat; row.act[l] = pat === 'ridge' ? 'jump' : 'slide'; });
    } else if (pat === 'one') {
      set(pick(PALETTE[sec]), lanes[(rng() * 3) | 0]);
    } else if (pat === 'two') {
      const free = lanes[(rng() * 3) | 0];
      lanes.forEach((l) => { if (l !== free) set(pick(PALETTE[sec]), l); });
    } else {                                                  // three: 세 레인 모두 막되, 적어도 한 레인은 동작으로 통과
      const easy = lanes[(rng() * 3) | 0];
      lanes.forEach((l) => {
        if (l === easy) set(rng() < 0.5 ? 'tartar' : 'germ', l);
        else set(pick(PALETTE[sec]), l);
      });
    }
    lanes.forEach((l) => { if (!row.blocked[l]) row.safe.push(l); });

    // 금빛 조각: 안전한 레인으로 이끌거나, 낮은 장애물 위로 포물선
    const gapDist = speedAt(tt) * gapAt(tt);
    const jumpLanes = lanes.filter((l) => row.act[l] === 'jump');
    if (jumpLanes.length && (row.safe.length === 0 || rng() < 0.4)) {
      const l = jumpLanes[(rng() * jumpLanes.length) | 0], v = speedAt(tt), air = (2 * C.JUMP_V) / C.G;
      for (let i = 0; i < 5; i++) {
        const u = (i + 0.5) / 5, tA = u * air;
        shard(l * C.LANE_W, 0.8 + C.JUMP_V * tA - 0.5 * C.G * tA * tA, z + (u - 0.5) * air * v);
      }
      S.lastSafe = l;
    } else {
      const cands = row.safe.length ? row.safe : lanes.filter((l) => row.act[l]);
      let l = cands[(rng() * cands.length) | 0];
      if (cands.includes(S.lastSafe) && rng() < 0.45) l = S.lastSafe;
      const n = 3 + ((rng() * 3) | 0), sp = Math.min(2.2, (gapDist * 0.5) / n);
      for (let i = 0; i < n; i++) shard(l * C.LANE_W, row.act[l] === 'slide' && !row.safe.length ? 0.45 : 0.8, z - 1.5 - i * sp);
      row.far = Math.abs(l - S.lastSafe) === 2;
      S.lastSafe = l;
    }

    // 능력 아이템: 줄과 줄 사이 한가운데
    if (tt >= S.nextItemT) {
      const type = S.hp < C.HP && rng() < 0.55 ? 'heal' : (rng() < 0.5 ? 'shield' : 'magnet');
      S.objs.push({ id: ++uid, kind: 'item', type, x: lanes[(rng() * 3) | 0] * C.LANE_W, y: 0.95, z: z - gapDist * 0.5 });
      S.nextItemT = tt + 8 + rng() * 5;
    }

    let extra = 1;
    if (row.far && row.safe.length === 1) extra += 0.3;      // 반대편 끝 레인으로 건너가야 하면 숨을 준다
    if (pat === 'ridge' || pat === 'beam' || pat === 'three') extra += 0.15;
    S.nextRowZ = z + gapDist * extra;
    S.rows++;
    S.lastRow = row;
    ev('row', { row });
  }

  /* ---------- 입력 ---------- */
  function input(a) {
    if (S.dead) return false;
    if (a === 'left' || a === 'right') {
      const d = a === 'left' ? -1 : 1, n = S.lane + d;
      if (n < -1 || n > 1) { ev('bump', { dir: d }); return false; }
      S.prevLane = S.lane; S.lane = n; S.laneT = 0;
      ev('lane', { dir: d });
      return true;
    }
    if (a === 'jump') {
      if (S.grounded) {
        S.slideT = 0; S.dive = false;
        S.vy = C.JUMP_V; S.grounded = false; S.jumps = 1;
        ev('jump', { n: 1 });
        return true;
      }
      if (S.jumps < 2) {                                      // 공중에서 한 번 더. 세 번째는 막힌다.
        S.vy = C.JUMP2_V; S.jumps = 2; S.dive = false;
        ev('jump', { n: 2 });
        return true;
      }
      return false;
    }
    if (a === 'slide') {
      if (S.grounded) { S.slideT = C.SLIDE_T; ev('slide', {}); return true; }
      S.vy = Math.min(S.vy, C.DIVE_V); S.dive = true;        // 공중에서는 빠르게 내려와 바로 미끄러진다
      ev('dive', {});
      return true;
    }
    return false;
  }

  function hurt(o) {
    o.hit = true;
    if (S.invT > 0) return;
    if (S.shieldT > 0) { S.shieldT = 0; S.invT = 0.8; ev('shieldBreak', { id: o.id, obs: o.type }); return; }
    S.hp = Math.max(0, S.hp - o.dmg); S.invT = C.INV_T;
    ev('hit', { id: o.id, obs: o.type, dmg: o.dmg, hp: S.hp });
    if (S.hp <= 0) { S.dead = true; ev('dead', { time: S.t, obs: o.type }); }
  }

  function tick(h) {
    S.t += h; S.speed = speedAt(S.t); S.dist += S.speed * h;
    const sec = sectionAt(S.t);
    if (sec !== S.section) { S.section = sec; ev('section', { index: sec }); }

    // 좌우
    const tx = S.lane * C.LANE_W, dx = tx - S.x, mv = C.LANE_SPEED * h;
    S.x = Math.abs(dx) <= mv ? tx : S.x + Math.sign(dx) * mv;
    S.laneT += h;
    // 위아래
    if (!S.grounded) {
      S.vy -= C.G * h; S.y += S.vy * h;
      if (S.y <= 0) {
        const impact = -S.vy;
        S.y = 0; S.vy = 0; S.grounded = true; S.jumps = 0;
        if (S.dive) { S.slideT = C.SLIDE_T * 0.8; S.dive = false; ev('slide', { dive: true }); }
        ev('land', { impact });
      }
    }
    if (S.slideT > 0) S.slideT = Math.max(0, S.slideT - h);
    if (S.invT > 0) S.invT = Math.max(0, S.invT - h);
    if (S.shieldT > 0) { S.shieldT = Math.max(0, S.shieldT - h); if (S.shieldT === 0) ev('powerEnd', { item: 'shield' }); }
    if (S.magnetT > 0) { S.magnetT = Math.max(0, S.magnetT - h); if (S.magnetT === 0) ev('powerEnd', { item: 'magnet' }); }

    while (S.nextRowZ < S.dist + C.SPAWN_AHEAD) spawnRow();

    const ph = S.slideT > 0 && S.grounded ? C.SLIDE_H : C.STAND_H;
    const objs = S.objs;
    for (let i = objs.length - 1; i >= 0; i--) {
      const o = objs[i];
      if (o.kind === 'obs' && o.roll) o.z -= o.roll * h;
      const rel = o.z - S.dist;
      if (rel < -9) { objs.splice(i, 1); continue; }
      if (o.kind === 'shard' || o.kind === 'item') {
        if (o.kind === 'shard' && S.magnetT > 0 && rel < 16 && rel > -1.5) {
          const k = Math.min(1, h * 9);
          o.x += (S.x - o.x) * k; o.y += (S.y + 0.8 - o.y) * k; o.z += (S.dist + 0.2 - o.z) * k * 0.6;
        }
        const r = o.kind === 'item' ? 1.15 : 0.95;
        if (Math.abs(o.z - S.dist) < 0.8 && Math.abs(o.x - S.x) < r && Math.abs(o.y - (S.y + ph * 0.5)) < 1.25) {
          objs.splice(i, 1);
          if (o.kind === 'shard') { S.shards++; ev('shard', { x: o.x, y: o.y, n: S.shards }); }
          else {
            S.items++;
            if (o.type === 'shield') S.shieldT = C.SHIELD_T;
            else if (o.type === 'magnet') S.magnetT = C.MAGNET_T;
            else S.hp = Math.min(C.HP, S.hp + 1);
            ev('item', { item: o.type, hp: S.hp });
          }
        }
        continue;
      }
      // 장애물
      if (!o.passed && Math.abs(rel) < o.d + C.PD) {
        const ox = o.wide || Math.abs(S.x - o.x) < C.PW + o.w;
        const oy = S.y < o.y1 && S.y + ph > o.y0;
        if (ox && oy) { if (!o.hit) hurt(o); }
        else if (ox) o.vm = Math.min(o.vm, S.y >= o.y1 ? S.y - o.y1 : o.y0 - (S.y + ph));
        else if (S.laneT < 0.3 && S.prevLane === o.lane) o.lat = true;
      } else if (!o.passed && rel < -(o.d + C.PD)) {
        o.passed = true;
        if (!o.hit) {
          S.dodged++;
          if (o.vm < 0.5 || o.lat) { S.near++; ev('near', { id: o.id, obs: o.type, n: S.near, how: o.lat ? 'side' : (o.y0 > 0 && S.slideT > 0 ? 'under' : 'over') }); }
        }
      }
      if (S.dead) return;
    }
  }

  function step(dt) {
    if (S.dead) return;
    acc += Math.min(dt, 0.25);
    while (acc >= C.STEP && !S.dead) { tick(C.STEP); acc -= C.STEP; }
  }

  return { state: S, step, input, playerHeight: () => (S.slideT > 0 && S.grounded ? C.SLIDE_H : C.STAND_H) };
}

/* ---------- 자동 달리기(검사·시연용): 다음 줄을 보고 가장 쉬운 길을 고른다 ---------- */
export function botStep(sim, skill = 1) {
  const S = sim.state;
  const rows = {};
  for (const o of S.objs) {
    if (o.kind !== 'obs' || o.passed) continue;
    const rel = o.z - S.dist; if (rel < -0.5) continue;
    const key = Math.round(o.z - (o.roll ? 0 : 0));
    let r = null;
    for (const k in rows) if (Math.abs(rows[k].z - o.z) < 3) r = rows[k];
    if (!r) r = rows[key] = { z: o.z, rel, by: {} };
    r.rel = Math.min(r.rel, rel);
    if (o.wide) [-1, 0, 1].forEach((l) => { r.by[l] = o; }); else r.by[o.lane] = o;
  }
  const list = Object.values(rows).sort((a, b) => a.rel - b.rel);
  const row = list[0];
  if (!row) return;
  const tArr = row.rel / S.speed;
  const cost = (l) => { const o = row.by[l]; if (!o) return 0; if (o.type === 'soda') return 9; return 1; };
  // 레인 고르기
  if (tArr < 0.75 * skill + 0.25) {
    let best = S.lane, bc = cost(S.lane) + 0.01;
    [-1, 0, 1].forEach((l) => { const c = cost(l) + Math.abs(l - S.lane) * 0.3; if (c < bc) { bc = c; best = l; } });
    if (best !== S.lane && S.laneT > 0.12) sim.input(best < S.lane ? 'left' : 'right');
  }
  const o = row.by[S.lane];
  if (!o) return;
  if (o.y0 > 0) { if (tArr < 0.22 && S.grounded && S.slideT <= 0.1) sim.input('slide'); return; }
  const closing = S.speed + (o.roll || 0), tHit = row.rel / closing;
  if (o.type === 'soda') {                                   // 못 피했으면 2단 점프로 넘는다
    if (S.grounded && tHit < 0.5) sim.input('jump');
    else if (!S.grounded && S.jumps === 1 && S.vy < 3) sim.input('jump');
    return;
  }
  if (S.grounded && tHit < 0.3) sim.input('jump');
}
