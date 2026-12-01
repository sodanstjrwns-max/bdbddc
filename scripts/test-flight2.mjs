// 치석 플라이트 2 — 규칙 모듈 검사 (node scripts/test-flight2.mjs)
// 화면 없이 js/flight2/sim.js 만 돌린다. 끝에 자동 조종(봇) 결과를 찍어 난이도와 등급 분포를 가늠한다.
import assert from 'node:assert/strict';
import { createSim } from '../js/flight2/sim.js';
import { RULES, ENEMIES, ENEMY_ORDER, ITEMS, SECTORS, GRADES, gradeOf, nextGrade } from '../js/flight2/data.js';

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('  ok  ' + name); }
const DT = 1 / 60;
const run = (sim, sec, input) => { for (let t = 0; t < sec - 1e-9; t += DT) sim.step(DT, typeof input === 'function' ? input(sim.state) : input); };
const drain = (sim) => sim.state.events.splice(0);
const quiet = (o = {}) => { const sim = createSim(Object.assign({ seed: 7 }, o)); sim.state.phase = 'hold'; sim.state.itemT = 1e9; return sim; };   // 자동 생성 없는 빈 하늘

console.log('규칙 검사');

test('데이터: 옛 게임과 같은 적 6종·점수, 등급 4단계 기준', () => {
  assert.deepEqual(ENEMY_ORDER.map((k) => [ENEMIES[k].name, ENEMIES[k].hp, ENEMIES[k].score]),
    [['치석', 4, 80], ['충치균', 3, 60], ['당분', 1, 100], ['산성음료', 12, 250], ['치태', 2, 70], ['커피', 3, 90]]);
  assert.equal(ENEMIES.soda.dmg, 2);
  assert.deepEqual(GRADES.map((g) => [g.min, g.name]), [[8000, '다이아몬드 치아'], [4000, '에이스 파일럿'], [1500, '궤도 탐험가'], [0, '신입 파일럿']]);
  assert.equal(gradeOf(8000).name, '다이아몬드 치아'); assert.equal(gradeOf(7999).name, '에이스 파일럿');
  assert.equal(gradeOf(1499).name, '신입 파일럿'); assert.equal(nextGrade(100).min, 1500); assert.equal(nextGrade(9000), null);
  assert.equal(Object.keys(ITEMS).length, 3); assert.equal(SECTORS.length, 3);
  SECTORS.forEach((s) => s.pool.concat(s.late).forEach((k) => assert.ok(ENEMIES[k], k)));
});

test('시작 상태: 생명 3, 충격파 완충, 첫 1.6초는 적이 없다', () => {
  const sim = createSim({ seed: 1 });
  assert.equal(sim.state.hp, 3); assert.equal(sim.state.pulse, 100);
  run(sim, 1.5); assert.equal(sim.state.enemies.length, 0);
  run(sim, 3); assert.ok(sim.state.enemies.length > 0);
});

test('같은 씨앗·같은 입력이면 결과가 같다', () => {
  const a = createSim({ seed: 42 }), b = createSim({ seed: 42 });
  const inp = (s) => ({ tx: Math.sin(s.t) * 5, ty: Math.cos(s.t * 0.7) * 2 });
  run(a, 20, inp); run(b, 20, inp);
  assert.equal(a.state.score, b.state.score); assert.equal(a.state.kills, b.state.kills); assert.equal(a.state.hp, b.state.hp);
});

test('이동: 목표로 부드럽게 따라가고 범위를 넘지 않는다', () => {
  const sim = quiet();
  run(sim, 1, { tx: 999, ty: -999 });
  assert.ok(Math.abs(sim.state.px - sim.state.ax) < 0.05); assert.ok(Math.abs(sim.state.py + sim.state.ay) < 0.05);
  const k = quiet(); run(k, 0.5, { kx: -1, ky: 0 }); assert.ok(k.state.px < -5);
});

test('자동 연사 + 조준 보정: 살짝 빗겨 있는 치석을 8발로 부순다(+80, 콤보 1)', () => {
  const sim = quiet();
  const e = sim._spawn('tartar', 1.6, 0.8, 60, 0.0001);
  sim.state.py = sim.state.ty = 0;
  run(sim, 2.2, { tx: 0, ty: 0 });
  const evs = drain(sim);
  assert.equal(evs.filter((x) => x.type === 'hit').length, 7);
  const kill = evs.find((x) => x.type === 'kill');
  assert.ok(kill && kill.kind === 'tartar' && kill.score === 80);
  assert.equal(sim.state.kills, 1); assert.equal(sim.state.combo, 1);
  assert.ok(sim.state.enemies.indexOf(e) < 0);
});

test('조준 보정은 반경 밖의 적은 건드리지 않는다', () => {
  const sim = quiet();
  sim._spawn('tartar', 9, 0, 50, 0.0001);
  run(sim, 2, { tx: 0, ty: 0 });
  assert.equal(sim.state.kills, 0); assert.equal(sim.state.enemies[0].hp, 4);
});

test('콤보 5마다 배율 1.5, 피격하면 콤보·배율이 초기화된다', () => {
  const sim = quiet();
  sim.state.fireT = 1e9;
  for (let i = 0; i < 5; i++) sim._spawn('sugar', 0, 0, 30 + i * 0.01, 0.0001);
  sim.state.py = sim.state.ty = 0; sim.state.pulse = 100;
  sim.firePulse();
  assert.equal(sim.state.combo, 5); assert.equal(sim.state.mult, 1.5);
  assert.ok(drain(sim).some((x) => x.type === 'mult'));
  sim.state.shield = 0;
  sim._spawn('tartar', 0, 0, 1, 1);
  run(sim, 0.1, { tx: 0, ty: 0 });
  assert.equal(sim.state.hp, 2); assert.equal(sim.state.combo, 0); assert.equal(sim.state.mult, 1);
  assert.ok(sim.state.inv > 1.3);
});

test('피격: 산성음료는 2 피해, 무적 시간에는 맞지 않는다, 생명 0 이면 끝', () => {
  const sim = quiet(); sim.state.fireT = 1e9; sim.state.py = sim.state.ty = 0;
  sim._spawn('soda', 0, 0, 1, 1); run(sim, 0.1, { tx: 0, ty: 0 });
  assert.equal(sim.state.hp, 1);
  sim._spawn('tartar', 0, 0, 1, 1); run(sim, 0.2, { tx: 0, ty: 0 });
  assert.equal(sim.state.hp, 1, '무적 중');
  sim.state.inv = 0; sim._spawn('tartar', 0, 0, 1, 1); run(sim, 0.1, { tx: 0, ty: 0 });
  assert.equal(sim.state.hp, 0); assert.ok(sim.state.over);
  assert.ok(drain(sim).some((x) => x.type === 'over'));
  const t = sim.state.t; run(sim, 1); assert.equal(sim.state.t, t, '끝난 뒤에는 멈춘다');
});

test('아슬아슬: 스쳐 지나가면 +50·콤보, 멀리 지나가면 없음', () => {
  const sim = quiet(); sim.state.fireT = 1e9; sim.state.py = sim.state.ty = 0;
  const gap = ENEMIES.tartar.r + RULES.playerR + 0.6;
  sim._spawn('tartar', gap, 0, 3, 1); run(sim, 0.4, { tx: 0, ty: 0 });
  assert.equal(sim.state.dodge, 1); assert.equal(sim.state.combo, 1); assert.equal(sim.state.hp, 3);
  const near = drain(sim).find((x) => x.type === 'near'); assert.equal(near.score, 50);
  sim._spawn('tartar', gap + 3, 0, 3, 1); run(sim, 0.4, { tx: 0, ty: 0 });
  assert.equal(sim.state.dodge, 1);
});

test('충격파: 범위 안 피해 4, 보호막 1.2초, 커피에서 나온 당분은 같은 충격파에 안 맞는다, 자기 격파로는 충전 안 됨', () => {
  const sim = quiet(); sim.state.fireT = 1e9; sim.state.py = sim.state.ty = 0;
  sim._spawn('coffee', 1, 0, 20, 0.0001); sim._spawn('soda', -2, 0, 25, 0.0001); sim._spawn('tartar', 0, 0, 90, 0.0001);
  assert.equal(sim.firePulse(), true);
  const st = sim.state;
  assert.equal(st.pulse, 0); assert.ok(Math.abs(st.shield - 1.2) < 1e-9);
  assert.equal(st.enemies.filter((e) => e.type === 'sugar').length, 2, '당분 둘이 남는다');
  assert.equal(st.enemies.find((e) => e.type === 'soda').hp, 8);
  assert.equal(st.enemies.find((e) => e.type === 'tartar').hp, 4, '범위 밖');
  assert.equal(st.kills, 1);
  assert.equal(sim.firePulse(), false, '충전 전에는 못 쓴다');
  run(sim, 12.5); assert.ok(Math.abs(st.pulse - 50) < 1.5, '25초에 완충: ' + st.pulse);
});

test('일반 격파는 충격파를 6씩 충전한다', () => {
  const sim = quiet(); sim.state.py = sim.state.ty = 0; sim.state.pulse = 10;
  sim._spawn('sugar', 0, 0, 20, 0.0001);
  run(sim, 0.9, { tx: 0, ty: 0 });
  assert.equal(sim.state.kills, 1); assert.ok(sim.state.pulse >= 19 && sim.state.pulse < 20.5, String(sim.state.pulse));
});

test('아이템: 칫솔=3연발 5초+보호막 2초, 치실=전체 클리어(+30씩), 불소=생명 +1, 각 +100', () => {
  let sim = quiet(); sim.state.py = sim.state.ty = 0;
  sim._item('toothbrush', 0, 0, 2); run(sim, 0.2, { tx: 0, ty: 0 });
  assert.ok(sim.state.power > 4.7); assert.ok(sim.state.shield > 1.7); assert.equal(Math.round(sim.state.score - sim.state.t * 10), 100);
  drain(sim); run(sim, 0.3, { tx: 0, ty: 0 });
  assert.ok(drain(sim).filter((x) => x.type === 'fire').every((x) => x.n === 3));
  run(sim, 5); assert.equal(sim.state.power, 0);

  sim = quiet(); sim.state.fireT = 1e9; sim.state.py = sim.state.ty = 0;
  for (let i = 0; i < 4; i++) sim._spawn('soda', i * 3 - 5, 4, 60 + i, 0.0001);
  sim._item('floss', 0, 0, 2); run(sim, 0.2, { tx: 0, ty: 0 });
  assert.equal(sim.state.enemies.length, 0); assert.equal(sim.state.kills, 4);
  assert.equal(Math.round(sim.state.score - sim.state.t * 10), 220);

  sim = quiet(); sim.state.fireT = 1e9; sim.state.py = sim.state.ty = 0; sim.state.hp = 1;
  sim._item('fluoride', 0, 0, 2); run(sim, 0.2, { tx: 0, ty: 0 });
  assert.equal(sim.state.hp, 2); assert.equal(sim.state.itemCount, 1);
});

test('아이템은 가까이 오면 주인공 쪽으로 끌려온다', () => {
  const sim = quiet(); sim.state.fireT = 1e9; sim.state.py = sim.state.ty = 0;
  sim._item('fluoride', 3.5, 0, 30); run(sim, 1.2, { tx: 0, ty: 0 });
  assert.equal(sim.state.itemCount, 1);
});

test('구간: 34초 뒤 보스 예고 → 보스 등장 → 격파하면 다음 구간, 세 구간 뒤 한 바퀴 더', () => {
  const sim = createSim({ seed: 3 }); const st = sim.state;
  st.hp = st.maxHp = 9999;
  run(sim, RULES.leadIn + 0.1); assert.equal(st.phase, 'cruise');
  sim._toBoss(); run(sim, 0.1); assert.equal(st.phase, 'warn');
  assert.ok(drain(sim).some((x) => x.type === 'warn' && x.name === '대왕 치석'));
  run(sim, RULES.warnTime + 0.1); assert.equal(st.phase, 'boss'); assert.ok(st.boss.entering);
  const hp0 = st.boss.hp;
  run(sim, 1, { tx: 0, ty: st.boss.y }); assert.equal(st.boss.hp, hp0, '들어오는 동안은 무적');
  run(sim, 2); st.hp = 9999; assert.equal(st.boss.entering, false);
  const before = Math.floor(st.score);
  st.boss.hp = 0.5; st.mult = 1;
  for (let i = 0; i < 600 && st.boss; i++) sim.step(DT, { tx: st.boss.x, ty: st.boss.y });
  assert.equal(st.boss, null); assert.equal(st.phase, 'clear'); assert.equal(st.bossCount, 1);
  const down = drain(sim).find((x) => x.type === 'bossDown'); assert.equal(down.score, 600);
  assert.ok(Math.floor(st.score) >= before + 600);
  assert.equal(st.enemies.length, 0); assert.equal(st.items.length >= 1, true, '보스가 아이템을 떨군다');
  run(sim, RULES.clearTime + 0.1); assert.equal(st.sector, 1); assert.equal(st.phase, 'cruise');
  for (let n = 0; n < 2; n++) {
    sim._toBoss(); run(sim, RULES.warnTime + 3.2); st.boss.hp = 0.5;
    for (let i = 0; i < 900 && st.boss; i++) sim.step(DT, { tx: st.boss.x, ty: st.boss.y });
    run(sim, RULES.clearTime + 0.1);
  }
  assert.equal(st.sector, 0); assert.equal(st.loop, 1);
  sim._toBoss(); run(sim, RULES.warnTime + 0.2);
  assert.equal(st.boss.maxHp, Math.round(SECTORS[0].boss.hp * 1.5), '두 번째 바퀴 보스는 체력 1.5배');
});

test('보스 공격은 가만히 있으면 맞고, 사이 빈칸이 있다', () => {
  const sim = createSim({ seed: 9 }); const st = sim.state;
  st.fireT = 1e9; run(sim, RULES.leadIn + 0.1); sim._toBoss();
  run(sim, RULES.warnTime + 3);
  st.enemies.length = 0; st.hp = 3;
  for (let i = 0; i < 60 * 14 && !st.over; i++) { st.fireT = 1e9; sim.step(DT, { tx: 0, ty: 0 }); }
  assert.ok(st.hp < 3, '가만히 서 있으면 피해를 입는다');
});

test('난이도: 구간·바퀴가 오를수록 빨라지고 촘촘해진다, 휴대폰은 더 느슨하다', () => {
  const a = createSim({ seed: 1 }), m = createSim({ seed: 1, mobile: true });
  const d0 = a.difficulty(); a.state.sector = 2; a.state.loop = 1; const d1 = a.difficulty();
  assert.ok(d1.speed > d0.speed && d1.interval < d0.interval);
  assert.ok(m.difficulty().interval > d0.interval && m.difficulty().speed < d0.speed);
  assert.ok(d1.speed <= 2.8);
});

// ---------- 자동 조종(난이도 가늠) ----------
function bot(seed, skill, mobile) {
  const sim = createSim({ seed, mobile, ax: mobile ? 5 : 12, ay: mobile ? 8.8 : 6.4 }), st = sim.state;
  let tx = 0, ty = 0, think = 0, j = seed * 977 + 1; const jit = () => { j = (j * 16807) % 2147483647; return j / 2147483647; };
  for (let i = 0; i < 60 * 900 && !st.over; i++) {
    think -= DT;
    if (think <= 0) {
      think = skill.react;
      // 곧 닿을 적을 피하고, 아이템과 멀리 있는 적 쪽으로 간다
      let fx = 0, fy = 0, danger = 0;
      for (const e of st.enemies) {
        const eta = e.z / e.vz; if (eta > skill.look || e.z < -1) continue;
        const ex = e.x + e.vx * eta, ey = e.y + e.vy * eta, dx = st.px - ex, dy = st.py - ey, d = Math.hypot(dx, dy) || 0.01, safe = e.r + RULES.playerR + 1.2;
        if (d < safe + 2) { const w = (safe + 2 - d) / (eta + 0.15); fx += dx / d * w; fy += dy / d * w; danger += w; }
      }
      let gx = st.px, gy = st.py;
      const it = st.items.find((x) => x.z < 70);
      if (it) { gx = it.x; gy = it.y; }
      else if (st.boss && !st.boss.entering) { gx = st.boss.x; gy = st.boss.y; }
      else { let best = null; for (const e of st.enemies) if (e.z > 30 && (!best || e.z < best.z)) best = e; if (best) { gx = best.x; gy = best.y; } }
      tx = gx + fx * skill.dodge + (jit() - 0.5) * skill.err; ty = gy + fy * skill.dodge + (jit() - 0.5) * skill.err;
      if (danger > skill.panic && st.pulse >= 100) sim.firePulse();
    }
    sim.step(DT, { tx, ty });
  }
  return { score: Math.floor(st.score), t: st.t, sector: st.loop * 3 + st.sector + 1, kills: st.kills, boss: st.bossCount, combo: st.maxCombo, dodge: st.dodge };
}
const SKILLS = { '초보': { react: 0.5, look: 0.55, dodge: 1.0, panic: 9, err: 5 }, '보통': { react: 0.28, look: 0.8, dodge: 2.0, panic: 5, err: 2.5 }, '숙련': { react: 0.1, look: 1.2, dodge: 3.2, panic: 3.5, err: 0.8 } };
console.log('\n자동 조종 12판 평균 (PC / 휴대폰)');
for (const [name, skill] of Object.entries(SKILLS)) {
  for (const mobile of [false, true]) {
    const rs = []; for (let s = 1; s <= 12; s++) rs.push(bot(s * 31, skill, mobile));
    const avg = (k) => rs.reduce((a, r) => a + r[k], 0) / rs.length;
    const grades = {}; rs.forEach((r) => { const g = gradeOf(r.score).name; grades[g] = (grades[g] || 0) + 1; });
    console.log(`  ${name} ${mobile ? '휴대폰' : 'PC    '} 점수 ${Math.round(avg('score')).toString().padStart(6)} · ${avg('t').toFixed(0).padStart(4)}초 · 구간 ${avg('sector').toFixed(1)} · 보스 ${avg('boss').toFixed(1)} · 격파 ${avg('kills').toFixed(0)} · 아슬 ${avg('dodge').toFixed(0)} · 초당 ${(avg('score') / avg('t')).toFixed(0)}점  ${JSON.stringify(grades)}`);
  }
}

console.log(`\n${passed}개 통과`);
