// TOOTH RUN 2 — 규칙 모듈 검사 (node scripts/test-run2.mjs)
// 화면 없이 js/run2/sim.js · data.js 만 돌린다. 끝에 자동 달리기(봇) 결과로 난이도를 가늠한다.
import assert from 'node:assert/strict';
import { createSim, botStep, C, OBS, speedAt, gapAt } from '../js/run2/sim.js';
import { CHARACTERS, GRADES, SECTIONS, gradeOf, nextGrade, sectionAt, parseUnlocks, isUnlocked, applyRun, serializeUnlocks } from '../js/run2/data.js';

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('  ok  ' + name); }
const run = (sim, sec, dt = 1 / 60) => { for (let t = 0; t < sec - 1e-9; t += dt) sim.step(dt); };
const drain = (sim) => sim.state.events.splice(0);
const clear = (sim) => { sim.state.objs.length = 0; sim.state.nextRowZ = 1e9; };   // 장애물 없는 빈 길
const obstacle = (sim, type, lane, ahead) => {
  const S = sim.state, o = Object.assign({ id: 9000 + S.objs.length, kind: 'obs', type, lane, x: lane * C.LANE_W, y: 0, z: S.dist + ahead, hit: false, passed: false, vm: 9, lat: false }, OBS[type]);
  S.objs.push(o); return o;
};

console.log('규칙 검사');

test('데이터: 캐릭터 4종의 id·해금 기준이 옛 게임과 같다', () => {
  assert.deepEqual(CHARACTERS.map((c) => [c.id, c.req]), [['basic', 0], ['glownate', 15], ['ortho', 20], ['sleep', 30]]);
  assert.deepEqual(CHARACTERS.map((c) => c.name), ['기본 치아', '글로우네이트', '교정 치아', '수면 치아']);
});

test('데이터: 등급 이름·기준이 옛 게임과 같다', () => {
  assert.deepEqual(GRADES.map((g) => [g.min, g.name]), [[30, '치아 전설'], [25, '거의 전설'], [15, '제법인데요'], [5, '협곡 탐험가'], [0, '첫 번째 모험']]);
  assert.equal(gradeOf(0).name, '첫 번째 모험');
  assert.equal(gradeOf(4.99).name, '첫 번째 모험');
  assert.equal(gradeOf(5).name, '협곡 탐험가');
  assert.equal(gradeOf(24.9).name, '제법인데요');
  assert.equal(gradeOf(25).name, '거의 전설');
  assert.equal(gradeOf(30).name, '치아 전설');
  assert.equal(gradeOf(999).name, '치아 전설');
  assert.equal(nextGrade(3).name, '협곡 탐험가');
  assert.equal(nextGrade(31), null);
});

test('저장: 옛 형식 { bestTime, selectedChar } 을 그대로 읽고 쓴다', () => {
  assert.deepEqual(parseUnlocks(null), { bestTime: 0, selectedChar: 0 });
  assert.deepEqual(parseUnlocks('깨진 값'), { bestTime: 0, selectedChar: 0 });
  assert.deepEqual(parseUnlocks('{"bestTime":21.337,"selectedChar":2}'), { bestTime: 21.337, selectedChar: 2 });
  assert.deepEqual(parseUnlocks('{"bestTime":16,"selectedChar":3}'), { bestTime: 16, selectedChar: 0 }, '잠긴 캐릭터가 선택돼 있으면 기본으로');
  assert.deepEqual(parseUnlocks('{"bestTime":"x","selectedChar":9}'), { bestTime: 0, selectedChar: 0 });
  assert.equal(serializeUnlocks(21.337, 2), '{"bestTime":21.337,"selectedChar":2}');
  assert.deepEqual(Object.keys(JSON.parse(serializeUnlocks(1, 0))), ['bestTime', 'selectedChar']);
});

test('해금: 최고 기록이 기준을 넘으면 열리고, 새로 열린 것만 알려 준다', () => {
  assert.equal(isUnlocked(0, 0), true);
  assert.equal(isUnlocked(1, 14.9), false);
  assert.equal(isUnlocked(1, 15), true);
  assert.deepEqual(applyRun(0, 21).unlocked.map((c) => c.id), ['glownate', 'ortho']);
  assert.deepEqual(applyRun(21, 22).unlocked, []);
  assert.deepEqual(applyRun(21, 30.2).unlocked.map((c) => c.id), ['sleep']);
  assert.equal(applyRun(21, 8).bestTime, 21, '낮은 기록은 최고 기록을 내리지 않는다');
});

test('구간: 0·10·20·30초에 바뀐다', () => {
  assert.deepEqual(SECTIONS.map((s) => s.at), [0, 10, 20, 30]);
  assert.equal(sectionAt(9.99), 0); assert.equal(sectionAt(10), 1); assert.equal(sectionAt(29.9), 2); assert.equal(sectionAt(300), 3);
  const sim = createSim({ seed: 1 }); clear(sim);
  run(sim, 10.2);
  assert.ok(drain(sim).some((e) => e.type === 'section' && e.index === 1));
});

test('속도: 시간이 갈수록 오르고 상한이 있다. 줄 간격은 줄어들되 0.5초 밑으로 안 내려간다', () => {
  for (let t = 0; t < 120; t++) { assert.ok(speedAt(t + 1) >= speedAt(t)); assert.ok(gapAt(t) >= 0.5); }
  assert.equal(speedAt(0), 16); assert.equal(speedAt(1000), 48);
});

test('같은 씨앗이면 같은 판이 나온다', () => {
  const a = createSim({ seed: 77 }), b = createSim({ seed: 77 });
  run(a, 3); run(b, 3);
  assert.deepEqual(a.state.objs.map((o) => [o.kind, o.type, o.x, o.z]), b.state.objs.map((o) => [o.kind, o.type, o.x, o.z]));
});

test('기록 단위는 생존 시간: step 한 만큼 t 가 흐른다', () => {
  const sim = createSim({ seed: 3 }); clear(sim);
  run(sim, 2);
  assert.ok(Math.abs(sim.state.t - 2) < 0.02, String(sim.state.t));
  assert.ok(sim.state.dist > 32);
});

test('레인: 좌우로 한 칸씩, 끝에서는 더 못 간다', () => {
  const sim = createSim({ seed: 1 }); clear(sim);
  assert.equal(sim.input('left'), true); assert.equal(sim.state.lane, -1);
  assert.equal(sim.input('left'), false); assert.equal(sim.state.lane, -1);
  assert.ok(drain(sim).some((e) => e.type === 'bump'));
  sim.input('right'); sim.input('right'); assert.equal(sim.state.lane, 1);
  assert.equal(sim.input('right'), false);
  run(sim, 0.4);
  assert.ok(Math.abs(sim.state.x - C.LANE_W) < 1e-6, '레인 한가운데에 선다');
});

test('점프: 공중에서 한 번 더, 세 번째는 막히고 착지하면 다시 충전된다', () => {
  const sim = createSim({ seed: 1 }); clear(sim);
  assert.equal(sim.input('jump'), true);
  run(sim, 0.2);
  const y1 = sim.state.y; assert.ok(y1 > 1);
  assert.equal(sim.input('jump'), true, '2단 점프');
  assert.equal(sim.input('jump'), false, '세 번째 점프는 막힌다');
  run(sim, 0.25);
  assert.ok(sim.state.y > 2.9, '2단 점프가 탄산 캔 높이를 넘는다: ' + sim.state.y);
  run(sim, 1.2);
  assert.equal(sim.state.grounded, true); assert.equal(sim.state.jumps, 0);
  assert.ok(drain(sim).some((e) => e.type === 'land'));
  assert.equal(sim.input('jump'), true, '착지 뒤 다시 점프');
});

test('슬라이드: 키가 낮아져 떠 있는 충치균 밑을 지난다', () => {
  const a = createSim({ seed: 1 }); clear(a); obstacle(a, 'germ', 0, 6);
  run(a, 0.6);
  assert.equal(a.state.hp, 2, '서서 가면 부딪힌다');
  const b = createSim({ seed: 1 }); clear(b); obstacle(b, 'germ', 0, 6);
  run(b, 0.2); b.input('slide'); run(b, 0.4);
  assert.equal(b.state.hp, 3, '슬라이드로 통과');
  assert.equal(b.state.dodged, 1);
});

test('공중 슬라이드: 빠르게 내려와 바로 미끄러진다', () => {
  const sim = createSim({ seed: 1 }); clear(sim);
  sim.input('jump'); run(sim, 0.3); sim.input('slide'); run(sim, 0.15);
  assert.equal(sim.state.grounded, true);
  assert.ok(sim.state.slideT > 0);
  assert.equal(sim.playerHeight(), C.SLIDE_H);
});

test('낮은 장애물은 점프로 넘는다. 세 레인을 막는 턱·줄도 동작으로 지난다', () => {
  const a = createSim({ seed: 1 }); clear(a); obstacle(a, 'tartar', 0, 8);
  run(a, 0.28); a.input('jump'); run(a, 0.6);
  assert.equal(a.state.hp, 3);
  const b = createSim({ seed: 1 }); clear(b); obstacle(b, 'ridge', 0, 8); b.input('left');
  run(b, 0.28); b.input('jump'); run(b, 0.6);
  assert.equal(b.state.hp, 3, '턱은 어느 레인에서든 점프');
  const c = createSim({ seed: 1 }); clear(c); obstacle(c, 'beam', 0, 8); c.input('right');
  run(c, 0.3); c.input('slide'); run(c, 0.5);
  assert.equal(c.state.hp, 3, '줄은 어느 레인에서든 슬라이드');
  const d = createSim({ seed: 1 }); clear(d); obstacle(d, 'beam', 0, 8);
  run(d, 0.8);
  assert.equal(d.state.hp, 2, '가만히 있으면 줄에 걸린다');
});

test('충돌: 체력 3, 맞으면 잠깐 무적, 탄산 캔은 두 칸, 0 이 되면 끝', () => {
  const sim = createSim({ seed: 1 }); clear(sim);
  obstacle(sim, 'tartar', 0, 5); obstacle(sim, 'tartar', 0, 8);
  run(sim, 0.7);
  assert.equal(sim.state.hp, 2, '무적 시간 안의 두 번째 충돌은 무시');
  assert.ok(sim.state.invT > 0);
  run(sim, 1.5);
  obstacle(sim, 'soda', 0, 6);
  run(sim, 0.6);
  assert.equal(sim.state.hp, 0); assert.equal(sim.state.dead, true);
  const evs = drain(sim);
  assert.ok(evs.some((e) => e.type === 'dead'));
  assert.equal(evs.filter((e) => e.type === 'hit').length, 2);
  const t = sim.state.t; run(sim, 1);
  assert.equal(sim.state.t, t, '끝난 뒤에는 시간이 흐르지 않는다');
  assert.equal(sim.input('jump'), false);
});

test('옆 레인의 장애물은 닿지 않는다', () => {
  const sim = createSim({ seed: 1 }); clear(sim);
  obstacle(sim, 'soda', 1, 6); obstacle(sim, 'soda', -1, 6);
  run(sim, 0.8);
  assert.equal(sim.state.hp, 3); assert.equal(sim.state.dodged, 2);
});

test('아슬아슬: 직전에 레인을 바꿔 피하거나 낮게 넘으면 보너스가 센다', () => {
  const sim = createSim({ seed: 1 }); clear(sim);
  obstacle(sim, 'soda', 0, 6);
  run(sim, 0.2); sim.input('left'); run(sim, 0.5);
  assert.equal(sim.state.hp, 3);
  assert.equal(sim.state.near, 1);
  const far = createSim({ seed: 1 }); clear(far);
  obstacle(far, 'soda', 0, 20); far.input('left'); run(far, 1.6);
  assert.equal(far.state.near, 0, '일찍 피하면 보너스가 아니다');
});

test('조각: 닿으면 모이고, 자석이면 옆 레인 것도 끌려온다', () => {
  const sim = createSim({ seed: 1 }); clear(sim);
  sim.state.objs.push({ id: 1, kind: 'shard', x: 0, y: 0.8, z: 5 }, { id: 2, kind: 'shard', x: C.LANE_W, y: 0.8, z: 7 });
  run(sim, 0.7);
  assert.equal(sim.state.shards, 1, '옆 레인 조각은 그냥 지나친다');
  sim.state.magnetT = 3;
  sim.state.objs.push({ id: 3, kind: 'shard', x: C.LANE_W, y: 0.8, z: sim.state.dist + 12 });
  run(sim, 1);
  assert.equal(sim.state.shards, 2);
});

test('아이템: 보호막은 한 번 막고, 불소는 체력을 3 까지만 채운다', () => {
  const sim = createSim({ seed: 1 }); clear(sim);
  sim.state.objs.push({ id: 1, kind: 'item', type: 'shield', x: 0, y: 0.95, z: 4 });
  run(sim, 0.4);
  assert.ok(sim.state.shieldT > 0); assert.equal(sim.state.items, 1);
  obstacle(sim, 'soda', 0, 5); run(sim, 0.5);
  assert.equal(sim.state.hp, 3); assert.equal(sim.state.shieldT, 0);
  assert.ok(drain(sim).some((e) => e.type === 'shieldBreak'));
  sim.state.objs.push({ id: 2, kind: 'item', type: 'heal', x: 0, y: 0.95, z: sim.state.dist + 4 });
  run(sim, 0.4);
  assert.equal(sim.state.hp, 3, '가득 찬 체력은 넘치지 않는다');
  sim.state.hp = 1;
  sim.state.objs.push({ id: 3, kind: 'item', type: 'heal', x: 0, y: 0.95, z: sim.state.dist + 4 });
  run(sim, 0.4);
  assert.equal(sim.state.hp, 2);
});

test('모든 줄에는 지나갈 길이 있다(빈 레인 또는 점프·슬라이드로 통과)', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const sim = createSim({ seed });
    sim.state.hp = 1e9;
    let rows = 0;
    for (let t = 0; t < 70; t += 1 / 30) {
      sim.step(1 / 30);
      for (const e of drain(sim)) {
        if (e.type !== 'row') continue;
        rows++;
        const r = e.row, ok = r.safe.length > 0 || [-1, 0, 1].some((l) => r.act[l]);
        assert.ok(ok, 'seed ' + seed + ' z ' + r.z + ' ' + r.pat);
      }
    }
    assert.ok(rows > 60, 'rows ' + rows);
  }
});

test('줄 사이 간격은 그 속도에서 0.5초 이상', () => {
  const sim = createSim({ seed: 5 }); sim.state.hp = 1e9;
  const zs = [];
  for (let t = 0; t < 60; t += 1 / 30) { sim.step(1 / 30); for (const e of drain(sim)) if (e.type === 'row') zs.push(e.row.z); }
  for (let i = 1; i < zs.length; i++) assert.ok(zs[i] - zs[i - 1] >= 0.5 * 16 - 1e-6, 'gap ' + (zs[i] - zs[i - 1]));
});

console.log('\n자동 달리기(봇) — 난이도 가늠');
function botRun(seed, skill, maxT = 90) {
  const sim = createSim({ seed });
  while (!sim.state.dead && sim.state.t < maxT) { botStep(sim, skill); sim.step(1 / 60); sim.state.events.length = 0; }
  return sim.state;
}
test('잘하는 봇은 30초(전설 기준)를 넘길 수 있다', () => {
  const times = [];
  for (let seed = 1; seed <= 30; seed++) times.push(botRun(seed, 1).t);
  times.sort((a, b) => a - b);
  const over30 = times.filter((t) => t >= 30).length;
  console.log('      봇 30판: 최소 ' + times[0].toFixed(1) + ' · 중앙 ' + times[15].toFixed(1) + ' · 최대 ' + times[29].toFixed(1) + '초, 30초 이상 ' + over30 + '판');
  assert.ok(over30 >= 10, '30초 이상 ' + over30 + '판');
});
test('아무것도 안 하면 오래 못 버틴다', () => {
  const times = [];
  for (let seed = 1; seed <= 30; seed++) { const sim = createSim({ seed }); run(sim, 60); times.push(sim.state.t); }
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  console.log('      가만히 30판 평균 ' + avg.toFixed(1) + '초');
  assert.ok(avg < 22, String(avg));
});

console.log('\n' + passed + '개 통과');
