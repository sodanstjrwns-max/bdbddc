// 에나멜 — 잃어버린 빛 · 규칙 (순수 모듈: 화면·프레임 속도와 무관)
export const MAX_HP = 5;
export const MAX_STAMINA = 100;
export const SAVE_KEY = 'bd-enamel2-save-v1';
export const PREF_KEY = 'bd-enamel2-pref-v1';
export const COST = { dodge: 26, glidePerSec: 7, regenPerSec: 34, regenDelay: .55 };
export const COMBO = [
  { dur: .36, from: .07, to: .22, dmg: 1, range: 2.7, arc: 2.5, lunge: 5.5, stop: .055 },
  { dur: .36, from: .07, to: .22, dmg: 1, range: 2.7, arc: 2.5, lunge: 5.5, stop: .055 },
  { dur: .62, from: .16, to: .38, dmg: 2, range: 3.4, arc: 6.3, lunge: 7.5, stop: .11 },
];
export const BOSS_HP = 64;

export function createRun() {
  return { hp: MAX_HP, stamina: MAX_STAMINA, rest: 0, shards: 0, got: [], lit: [false, false, false], litOrder: [], lanterns: [], puzzle: false, bossDown: false, finished: false, time: 0, deaths: 0 };
}
export function litCount(run) { return run.lit.filter(Boolean).length; }
// 0 밤 · 1 · 2 · 3 새벽 · 4 아침(귀환 뒤)
export function dawnStage(run) { return litCount(run) + (run.finished ? 1 : 0); }
export function addShard(run, id) {
  if (run.got.includes(id)) return { added: false, healed: false };
  run.got.push(id); run.shards++;
  const healed = run.shards % 3 === 0 && run.hp < MAX_HP;
  if (healed) run.hp++;
  return { added: true, healed };
}
export function canLight(run, i, guardsLeft) { return i >= 0 && i < 3 && !run.lit[i] && guardsLeft === 0; }
export function lightBeacon(run, i, guardsLeft) {
  if (!canLight(run, i, guardsLeft)) return false;
  run.lit[i] = true; run.litOrder.push(i); run.hp = MAX_HP; run.stamina = MAX_STAMINA;
  return true;
}
export function allLit(run) { return run.lit.every(Boolean); }
export function canEnterArena(run) { return allLit(run); }
export function canFinish(run) { return allLit(run) && run.bossDown && !run.finished; }
export function damage(run, amount, invulnerable) {
  if (invulnerable || run.finished || run.hp <= 0) return 'none';
  run.hp = Math.max(0, run.hp - amount);
  return run.hp === 0 ? 'down' : 'hurt';
}
// 쓰러지면: 켠 봉화·조각·등불은 그대로, 체력만 가득
export function respawn(run) { run.hp = MAX_HP; run.stamina = MAX_STAMINA; run.rest = 0; run.deaths++; }
export function checkpoint(run) { return run.litOrder.length ? run.litOrder[run.litOrder.length - 1] : -1; }
export function spendStamina(run, amount) {
  if (run.stamina < amount) return false;
  run.stamina -= amount; run.rest = 0; return true;
}
export function tickStamina(run, dt, { gliding = false, lifted = false } = {}) {
  if (gliding && !lifted) { run.stamina = Math.max(0, run.stamina - COST.glidePerSec * dt); run.rest = 0; return; }
  run.rest += dt;
  if (run.rest > COST.regenDelay) run.stamina = Math.min(MAX_STAMINA, run.stamina + COST.regenPerSec * dt);
}
// 연속 베기: 끝난 뒤 .32초 안에 다시 누르면 다음 단계
export function comboNext(step, sinceEnd) { return step >= 0 && step < COMBO.length - 1 && sinceEnd <= .32 ? step + 1 : 0; }
// 등불 퍼즐: 표식 수(1→2→3) 순서로 쳐야 한다
export function strikeLantern(run, order) {
  if (run.puzzle) return 'solved-already';
  if (run.lanterns.includes(order)) return 'already';
  if (order !== run.lanterns.length + 1) { run.lanterns = []; return 'reset'; }
  run.lanterns.push(order);
  if (run.lanterns.length === 3) { run.puzzle = true; return 'solved'; }
  return 'lit';
}
export function bossPhase(ratio) { return ratio > .66 ? 1 : ratio > .33 ? 2 : 3; }
export function objective(run) {
  const n = litCount(run);
  if (run.finished) return { tag: 'DAWN', title: '계곡에 아침이 왔습니다', count: '3 / 3' };
  if (run.bossDown) return { tag: 'RETURN', title: '북쪽 성채에 빛을 올리세요', count: '3 / 3' };
  if (n === 3) return { tag: 'THE GUARDIAN', title: '성채 앞 수호자를 넘어서세요', count: '3 / 3' };
  return { tag: ['FIRST LIGHT', 'SECOND LIGHT', 'LAST LIGHT'][n], title: n === 0 ? '잠든 세 봉화를 깨우세요' : n === 1 ? '두 봉화가 남았습니다' : '마지막 봉화가 남았습니다', count: n + ' / 3' };
}
export function formatTime(sec) { const s = Math.max(0, Math.floor(sec)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

export function serialize(run) {
  return JSON.stringify({ v: 1, lit: run.lit, litOrder: run.litOrder, got: run.got, lanterns: run.lanterns, puzzle: run.puzzle, bossDown: run.bossDown, time: Math.round(run.time), deaths: run.deaths });
}
export function parse(text) {
  let d; try { d = JSON.parse(text); } catch { return null; }
  if (!d || d.v !== 1 || !Array.isArray(d.lit) || d.lit.length !== 3) return null;
  const run = createRun();
  run.lit = d.lit.map(Boolean);
  run.litOrder = (Array.isArray(d.litOrder) ? d.litOrder : []).filter((i, k, a) => Number.isInteger(i) && i >= 0 && i < 3 && run.lit[i] && a.indexOf(i) === k);
  for (let i = 0; i < 3; i++) if (run.lit[i] && !run.litOrder.includes(i)) run.litOrder.push(i);
  run.got = (Array.isArray(d.got) ? d.got : []).filter((i, k, a) => Number.isInteger(i) && i >= 0 && i < 64 && a.indexOf(i) === k);
  run.shards = run.got.length;
  run.puzzle = !!d.puzzle || run.lit[2];
  run.lanterns = run.puzzle ? [1, 2, 3] : [];
  run.bossDown = !!d.bossDown && allLit(run);
  run.time = Number.isFinite(d.time) ? Math.max(0, d.time) : 0;
  run.deaths = Number.isInteger(d.deaths) ? Math.max(0, d.deaths) : 0;
  return run;
}
export function hasProgress(run) { return !!run && (litCount(run) > 0 || run.shards > 0 || run.puzzle); }
export function wrapAngle(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
export function approachAngle(cur, target, maxStep) { const d = wrapAngle(target - cur); return cur + Math.max(-maxStep, Math.min(maxStep, d)); }
