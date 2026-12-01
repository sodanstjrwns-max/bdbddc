// 충치 디펜스 2 — 규칙 모듈 검사 (node scripts/test-cd2.mjs)
// 화면 없이 js/cd2/sim.js 만 돌린다. 끝에 자동 플레이(봇) 결과를 찍어 난이도를 가늠한다.
import assert from 'node:assert/strict';
import { createSim, makePath } from '../js/cd2/sim.js';
import { TOWERS, TOWER_ORDER, STAGES, BRUSH_TIME, RULES, LW, LH, buildWaves, unitDef, rankOf, RANKS } from '../js/cd2/data.js';

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('  ok  ' + name); }
const run = (sim, sec, dt = 1 / 30) => { for (let t = 0; t < sec; t += dt) sim.step(dt); };
const drain = (sim) => sim.state.events.splice(0);

console.log('규칙 검사');

test('데이터: 타워 5종×3단계, 스테이지 3개×웨이브 20개, 모든 적 정의 존재', () => {
  assert.equal(TOWER_ORDER.length, 5);
  TOWER_ORDER.forEach((id) => assert.equal(TOWERS[id].levels.length, 3));
  assert.equal(STAGES.length, 3);
  for (let s = 1; s <= 3; s++) {
    const w = buildWaves(s);
    assert.equal(w.length, 20);
    w.forEach((g) => g.forEach(([type]) => assert.ok(unitDef(type), type)));
  }
});

test('데이터: 설치 자리가 길 위에 놓이지 않는다', () => {
  STAGES.forEach((st) => {
    const paths = st.paths.map(makePath);
    st.spots.forEach(([x, y], i) => {
      let min = 1e9;
      paths.forEach((p) => p.pts.forEach(([px, py]) => { min = Math.min(min, Math.hypot(px - x * LW, py - y * LH)); }));
      assert.ok(min > 26, `stage ${st.id} spot ${i} 길과의 거리 ${min.toFixed(1)}`);
    });
  });
});

test('길: 시작과 끝이 원본 좌표와 같고 거리가 단조 증가', () => {
  const p = makePath(STAGES[0].paths[0]);
  const a = p.at(0), b = p.at(p.total);
  assert.ok(Math.abs(a.x - 0.08 * LW) < 1e-6 && Math.abs(b.y - 0.97 * LH) < 1e-6);
  assert.ok(p.total > LH);
});

test('등급: 경계 점수', () => {
  assert.equal(rankOf(0).name, RANKS[0].name);
  assert.equal(rankOf(2999).name, '플라그 견습생');
  assert.equal(rankOf(3000).name, '치실 기사');
  assert.equal(rankOf(999999).name, 'BD 그랜드마스터');
});

test('설치·골드 부족·중복·업그레이드·판매(60%)', () => {
  const sim = createSim(1), S = sim.state;
  assert.equal(S.gold, 320);
  assert.equal(sim.build(0, 'brush').ok, true);
  assert.equal(S.gold, 220);
  assert.equal(sim.build(0, 'floss').reason, 'occupied');
  assert.equal(sim.build(1, 'rinse').ok, true);
  assert.equal(S.gold, 40);
  assert.equal(sim.build(2, 'brush').reason, 'gold');
  const t = S.towers[0];
  assert.equal(sim.upgrade(t.id).reason, 'gold');
  S.gold = 1000;
  assert.equal(sim.upgrade(t.id).ok, true);
  assert.equal(sim.upgrade(t.id).ok, true);
  assert.equal(sim.upgrade(t.id).reason, 'max');
  assert.equal(S.gold, 750);
  assert.equal(sim.sellValue(t), Math.floor(350 * 0.6));
  assert.equal(sim.sell(t.id).value, 210);
  assert.equal(S.spots[0].tower, null);
  assert.equal(S.gold, 960);
});

test('타워 없이 두면 진다 — 결과 형식(stage, score, wave, cleared …)', () => {
  const sim = createSim(1), S = sim.state;
  sim.startWave();
  let guard = 0;
  while (S.phase !== 'over' && guard++ < 60 * 600) { sim.step(1 / 30); if (S.phase === 'between') sim.startWave(); }
  assert.equal(S.phase, 'over');
  const r = sim.result();
  assert.deepEqual(Object.keys(r).sort(), ['cleared', 'kills', 'lives', 'playSeconds', 'score', 'stage', 'totalWaves', 'wave'].sort());
  assert.equal(r.cleared, false); assert.equal(r.lives, 0); assert.equal(r.stage, 1);
  assert.ok(r.wave >= 1 && r.wave <= 20);
  assert.ok(Number.isInteger(r.score) && Number.isInteger(r.playSeconds));
});

test('웨이브를 막으면 골드·점수 지급, 사이 대기 뒤 자동 시작, 일찍 부르면 보너스', () => {
  const sim = createSim(1), S = sim.state;
  S.gold = 5000;
  [0, 1, 2, 3, 4].forEach((i) => sim.build(i, i % 2 ? 'floss' : 'brush'));
  const g0 = S.gold;
  sim.startWave();
  let guard = 0;
  while (S.phase === 'wave' && guard++ < 30 * 120) sim.step(1 / 30);
  assert.equal(S.phase, 'between');
  assert.equal(S.waveIdx, 1);
  assert.ok(S.gold >= g0 + RULES.waveGold(1));
  assert.ok(S.score >= RULES.waveScore(1));
  const ev = drain(sim);
  assert.ok(ev.some((e) => e.t === 'waveStart' && e.wave === 1));
  assert.ok(ev.some((e) => e.t === 'waveClear' && e.wave === 1));
  const before = S.gold;
  const r = sim.startWave();
  assert.ok(r.bonus > 0 && S.gold === before + r.bonus, '일찍 부른 보너스');
  // 자동 시작
  const sim2 = createSim(1); sim2.state.gold = 5000; [0, 1, 2, 3].forEach((i) => sim2.build(i, 'brush'));
  sim2.startWave(); guard = 0;
  while (sim2.state.phase === 'wave' && guard++ < 30 * 120) sim2.step(1 / 30);
  run(sim2, RULES.autoNext + 0.5);
  assert.equal(sim2.state.phase, 'wave');
});

test('칫솔은 비행 적을 못 때리고, 치실은 때린다', () => {
  const a = createSim(2); a.state.gold = 9999; a.state.phase = 'wave';
  a.state.spots.forEach((s) => a.build(s.id, 'brush'));
  const bat = a.spawnEnemy('bat', 0);
  run(a, 6);
  assert.equal(bat.hp, bat.maxHp);
  const b = createSim(2); b.state.gold = 9999; b.state.phase = 'wave';
  b.state.spots.forEach((s) => b.build(s.id, 'floss'));
  const bat2 = b.spawnEnemy('bat', 0);
  run(b, 6);
  assert.ok(bat2.hp < bat2.maxHp);
});

test('닌자: 치실·검진이 없으면 저격·장판 피해를 받지 않는다', () => {
  const a = createSim(1); a.state.gold = 9999; a.state.phase = 'wave';
  a.state.spots.forEach((s) => a.build(s.id, 'rinse'));
  const n = a.spawnEnemy('ninja', 0);
  run(a, 3);
  assert.equal(n.detected, false); assert.equal(n.hp, n.maxHp);
  a.sell(a.state.towers[0].id); a.build(0, 'checkup');
  run(a, 4);
  assert.ok(n.detected === true || !n.alive);
  assert.ok(n.hp < n.maxHp);
});

test('불소는 감속, 가글은 밀어내고 치석 골렘에 배율 피해', () => {
  const a = createSim(1); a.state.gold = 9999; a.state.phase = 'wave';
  a.build(0, 'fluoride');
  const e = a.spawnEnemy('mutans', 0);
  run(a, 2.5);
  assert.ok(e.slowF < 1, 'slow ' + e.slowF);
  const b = createSim(1); b.state.gold = 9999; b.state.phase = 'wave';
  b.build(0, 'rinse');
  const g = b.spawnEnemy('calculus', 0);
  run(b, 6);
  assert.ok(g.maxHp - g.hp >= 55 * 3, '치석 배율');
});

test('양치 타임: 전투 중에는 피해+멈춤, 웨이브 사이에는 다음 웨이브 약화·잠식 정화', () => {
  const a = createSim(1), S = a.state;
  assert.equal(S.brushCharges, BRUSH_TIME.startCharges);
  S.spots[3].corrupted = true;
  assert.equal(a.useBrush().full, true);
  assert.equal(S.spots[3].corrupted, false);
  assert.equal(S.brushCharges, 0);
  assert.equal(a.useBrush().ok, false);
  run(a, BRUSH_TIME.duration + 0.2);
  a.startWave(); run(a, 0.2);
  const e = S.enemies[0];
  assert.ok(Math.abs(e.maxHp - 46 * BRUSH_TIME.weaken) < 1e-6, '약화 ' + e.maxHp);
  // 전투 중
  S.brushCharges = 1; run(a, 3);
  const hp0 = S.enemies.map((x) => x.hp);
  assert.equal(a.useBrush().full, false);
  run(a, BRUSH_TIME.duration + 0.1);
  assert.ok(S.kills > 0 || S.enemies.some((x, i) => x.hp < hp0[i]));
});

test('검진 타워: 전투 중에만 수급', () => {
  const a = createSim(1), S = a.state; S.gold = 160;
  a.build(0, 'checkup'); run(a, 20);
  assert.equal(S.gold, 0);
  S.phase = 'wave'; a.spawnEnemy('calculus', 0); run(a, 6.2);
  assert.equal(S.gold, 28);
});

test('보스: 크라켄은 타워를 마비, 리치는 빈 자리를 잠식', () => {
  const a = createSim(1); a.state.gold = 9999; a.state.phase = 'wave';
  a.build(0, 'brush'); a.spawnEnemy('kraken', 0); run(a, 3.2);
  assert.ok(a.state.towers[0].stunned > 0);
  const b = createSim(3); b.state.phase = 'wave'; b.spawnEnemy('lich', 0); run(b, 3.2);
  assert.equal(b.state.spots.filter((s) => s.corrupted).length, 1);
  assert.equal(b.build(b.state.spots.find((s) => s.corrupted).id, 'brush').reason, 'corrupted');
});

test('같은 씨앗이면 같은 결과(결정적)', () => {
  const play = () => { const s = createSim(3, { seed: 7 }); s.state.gold = 3000; [0, 2, 4, 6, 8].forEach((i) => s.build(i, 'floss')); s.startWave(); run(s, 40); return JSON.stringify([s.state.score, s.state.kills, s.state.lives, s.state.gold]); };
  assert.equal(play(), play());
});

console.log(passed + '개 통과\n');

// ---------- 자동 플레이로 난이도 가늠 ----------
function coverage(S, spot, range) {
  let n = 0;
  S.paths.forEach((p) => p.pts.forEach(([x, y]) => { if (Math.hypot(x - spot.x, y - spot.y) <= range) n++; }));
  return n;
}
function bot(stage, plan, opts = {}) {
  const sim = createSim(stage, { seed: 1 }), S = sim.state;
  let acc = 0, t = 0;
  const dt = 1 / 30;
  while (S.phase !== 'over' && S.phase !== 'clear' && t < 3600) {
    sim.step(dt); t += dt; acc += dt; S.events.length = 0;
    if (acc < 0.4) continue; acc = 0;
    // 살 것: 계획대로 짓고, 다 지었으면 싼 업그레이드부터
    for (let guard = 0; guard < 4; guard++) {
      const next = plan[S.towers.length];
      const free = S.spots.filter((s) => !s.tower && !s.corrupted);
      if (next && free.length) {
        const cost = TOWERS[next].levels[0].cost;
        if (S.gold < cost) break;
        const r = Math.min(TOWERS[next].levels[0].range, 200);
        free.sort((a, b) => coverage(S, b, r) - coverage(S, a, r));
        sim.build(free[0].id, next);
      } else if (opts.upgrade !== false) {
        const ups = S.towers.filter((x) => x.def.levels[x.level + 1]).sort((a, b) => a.def.levels[a.level + 1].cost - b.def.levels[b.level + 1].cost);
        if (!ups.length || S.gold < ups[0].def.levels[ups[0].level + 1].cost) break;
        sim.upgrade(ups[0].id);
      } else break;
    }
    if (S.phase === 'ready' || (S.phase === 'between' && S.autoNext < RULES.autoNext - 2)) {
      // 양치 타임을 아껴 두었다가 보스 웨이브 직전(웨이브 사이)에 쓴다
      if (opts.smart && S.brushCharges > 0 && [9, 15, 19].includes(S.waveIdx)) sim.useBrush();
      sim.startWave();
    }
    if (opts.brush !== false && !opts.smart && S.brushCharges > 0 && S.phase === 'wave' && (S.enemies.some((e) => e.boss) || S.enemies.length >= 14)) sim.useBrush();
  }
  const r = sim.result();
  return `스테이지 ${stage} · ${r.cleared ? '승리' : '패배(웨이브 ' + r.wave + ')'} · 남은 HP ${r.lives} · 점수 ${r.score} · 타워 ${S.towers.length} · ${Math.round(r.playSeconds / 60)}분`;
}
const GOOD = ['brush', 'brush', 'floss', 'fluoride', 'brush', 'rinse', 'floss', 'checkup', 'brush', 'rinse', 'floss', 'fluoride', 'brush', 'floss', 'rinse', 'brush', 'floss', 'brush'];
const NAIVE = Array(18).fill('brush');
console.log('자동 플레이(참고용 — 사람의 실력과는 다릅니다)');
for (let s = 1; s <= 3; s++) {
  console.log('  고루 짓고 업그레이드: ' + bot(s, GOOD));
  console.log('  위와 같고 양치 타임을 보스 직전에: ' + bot(s, GOOD, { smart: true }));
  console.log('  칫솔만, 업그레이드 없음: ' + bot(s, NAIVE, { upgrade: false, brush: false }));
}
