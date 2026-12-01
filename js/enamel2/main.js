// 에나멜 — 잃어버린 빛 · 진입점: 진행 흐름, 주인공 조작, 카메라, 연출
import { T, createGfx, noiseTexture } from './gfx.js';
import { patchFog, createAtmosphere } from './atmosphere.js';
import { buildWorld } from './world.js';
import { buildLayout, groundAt, pushOut, updraftAt, height, surface, SPOTS, BEACONS, WORLD_LIMIT } from './terrain.js';
import * as R from './rules.js';
import { createHero } from './hero.js';
import { createFoes } from './foes.js';
import { createFx } from './fx.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createUI } from './ui.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);
const V = (x, y, z) => new T.Vector3(x, y, z);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* 저장 불가 환경 */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* */ } } };

const canvas = $('world'), ui = createUI();
const reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
const E2E = navigator.webdriver === true;
const G = { mode: 'boot', prev: 'title', run: R.createRun(), time: 0, hitstop: 0, slow: 0, quality: 'high', auto: true, arena: 'closed', bossSeen: false, hints: {}, blink: 0, flash: 0, playT: 0, lost: false, pending: null, perf: { acc: 0, n: 0, bad: 0, done: false }, toastCd: 0 };
const P = { pos: V(0, 0, 0), vel: V(0, 0, 0), yaw: Math.PI, onGround: true, ground: 0, coyote: 0, jumpBuf: 0, airT: 0, gliding: false, attack: null, combo: -1, sinceAtk: 9, queued: false, dodge: null, dodgeCd: 0, inv: 0, hurtT: 0, landT: 0, deadT: 0, alive: true, safe: V(0, 0, 0), safeIsland: false, safeT: 0, lifted: false };
const cam = { yaw: Math.PI, pitch: .3, pos: V(0, 20, 110), look: V(0, 5, 80), idle: 9 };
let gfx, scene, camera, atmo, layout, world, hero, foes, fx, input, audio, cine = null, last = 0;

const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
boot().catch(err => { console.error(err); fail(); });

function fail() { ui.show('title-screen', false); ui.show('hud', false); ui.show('nogl-screen', true); }
async function boot() {
  try { gfx = createGfx(canvas); if (!gfx.renderer.capabilities.isWebGL2) throw new Error('webgl2'); } catch { fail(); return; }
  const pref = (() => { try { return JSON.parse(store.get(R.PREF_KEY)) || {}; } catch { return {}; } })();
  G.quality = pref.quality === 'low' || pref.quality === 'high' ? pref.quality : (matchMedia('(pointer:coarse)').matches ? 'low' : 'high');
  const steps = [
    [.06, '하늘을 올리는 중', () => { patchFog(); scene = new T.Scene(); camera = new T.PerspectiveCamera(55, 1, .3, 900); gfx.setQuality(G.quality); atmo = createAtmosphere(scene, gfx, noiseTexture()); atmo.setShadowQuality(G.quality === 'high'); }],
    [.24, '능선과 물길을 빚는 중', () => { layout = buildLayout(); }],
    [.42, '풀과 유적을 세우는 중', () => { world = buildWorld(scene, layout, atmo, G.quality); }],
    [.66, '모험가를 깨우는 중', () => { hero = createHero(scene); fx = createFx(scene); }],
    [.8, '어둠을 풀어놓는 중', () => {
      foes = createFoes(scene, layout, fx, { hero: P, hurt: hurtHero, sfx: n => audio.sfx(n), onKill, onBossDying, onBossDown, onBossTired: () => { hint('tired', '수호자가 지쳤습니다. 지금 몰아치세요'); } });
      input = createInput(canvas, $('touch')); audio = createAudio();
      input.onTouchMode = v => document.body.classList.toggle('touch', v); document.body.classList.toggle('touch', input.touch);
    }],
    [.92, '첫 장면을 그리는 중', () => {
      const saved = R.parse(store.get(R.SAVE_KEY) || ''); if (saved && R.hasProgress(saved)) G.run = saved;
      applyRun(); resize(); wire(); G.mode = 'title'; stepSim(1 / 60); render();
    }],
  ];
  for (const [p, text, fn] of steps) { ui.loading(p, text); await nextFrame(); fn(); }
  ui.quality(G.quality); ui.sound(false);
  const has = R.hasProgress(G.run);
  ui.ready(has, has ? `봉화 ${R.litCount(G.run)} / 3 · 빛의 조각 ${G.run.shards}` : '');
  last = performance.now(); requestAnimationFrame(frame);
  if (E2E) hook();
}

// ───────── 진행 상태
function save() { if (!G.run.finished) store.set(R.SAVE_KEY, R.serialize(G.run)); }
function spawnPoint() {
  const run = G.run; let x, z;
  if (R.allLit(run) && !run.bossDown) { x = 0; z = -44; }
  else { const cp = R.checkpoint(run); if (cp < 0 || run.bossDown) { x = run.bossDown ? 0 : SPOTS.camp.x; z = run.bossDown ? -62 : SPOTS.camp.z; } else { const b = BEACONS[cp], l = Math.hypot(b.x, b.z) || 1; x = b.x - b.x / l * 4.6; z = b.z - b.z / l * 4.6; } }
  return V(x, groundAt(layout, x, z, 200), z);
}
function placeAtSpawn() {
  P.pos.copy(spawnPoint()); P.vel.set(0, 0, 0); P.onGround = true; P.alive = true; P.deadT = 0; P.attack = null; P.dodge = null; P.gliding = false; P.inv = 1.2; P.hurtT = 0; P.combo = -1;
  P.yaw = Math.atan2(-P.pos.x * .3, -1 - P.pos.z * .01); if (R.allLit(G.run)) P.yaw = Math.PI;
  cam.yaw = P.yaw; cam.pitch = .3; P.safe.copy(P.pos); P.safeIsland = false; P.ground = P.pos.y;
  cam.look.copy(P.pos).y += 1.5; cam.pos.copy(followPos()); hero?.resetTails();
}
function applyRun() {
  const run = G.run;
  world.beacons.forEach((b, i) => b.set(run.lit[i], true));
  world.lanterns.forEach(l => l.set(run.puzzle || run.lanterns.includes(l.order)));
  layout.stones.forEach(s => { s.active = run.puzzle; s.top = run.puzzle ? s.riseTo : -1.6; });
  world.shards.forEach(s => { s.taken = run.got.includes(s.id); s.g.visible = !s.taken; });
  world.citadel.target = world.citadel.glow = run.finished ? 1 : 0; world.citadel.great.set(run.finished, true);
  atmo.setStage(R.dawnStage(run)); foes.reset(run);
  G.arena = run.bossDown ? 'done' : R.allLit(run) ? 'open' : 'closed'; G.bossSeen = false;
  placeAtSpawn(); ui.resetHud(); ui.quest(run); audio.setStage(R.litCount(run)); audio.setDanger(false);
}
function hint(key, text, sec = 3.4) { if (G.hints[key]) return; G.hints[key] = 1; ui.toast(text, sec); }

// ───────── 버튼
function wire() {
  const e = ui.el, on = (id, fn) => e[id].addEventListener('click', fn);
  let helpThen = null, restartArmed = 0;
  const openHelp = (label, then) => { e['close-help-label'].textContent = label; helpThen = then; ui.show('help-screen', true); e['close-help'].focus(); };
  on('start', () => openHelp('모험 시작', () => begin(false)));
  on('fresh', () => openHelp('처음부터 시작', () => begin(true)));
  on('title-help', () => openHelp('알겠어요', null));
  on('close-help', () => { ui.show('help-screen', false); audio.sfx('ui'); const t = helpThen; helpThen = null; t?.(); });
  on('pause', () => pause()); on('resume', resume);
  on('help', () => openHelp('알겠어요', null));
  on('sound', () => setSound(!audio.on)); on('s-on', () => setSound(true)); on('s-off', () => setSound(false));
  on('q-high', () => setQuality('high')); on('q-low', () => setQuality('low'));
  on('restart', () => { if (performance.now() - restartArmed < 4000) { e.restart.textContent = '처음부터 다시 시작'; ui.show('pause-screen', false); newRun(); } else { restartArmed = performance.now(); e.restart.textContent = '한 번 더 누르면 처음으로 돌아갑니다'; } });
  on('again', () => { ui.show('end-screen', false); newRun(); });
  on('interact', () => input.press('interact'));
  addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 200));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.mode === 'play' || G.mode === 'cine' || G.mode === 'dead') pause('화면이 가려져 잠시 멈췄습니다.'); audio.suspend(); } else if (G.mode !== 'paused') audio.resume(); });
  canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); G.lost = true; if (G.mode === 'play' || G.mode === 'cine' || G.mode === 'dead') pause('그래픽 연결이 끊겨 잠시 멈췄습니다. 잠시 뒤 이어 하기를 눌러 주세요.'); });
  canvas.addEventListener('webglcontextrestored', () => { G.lost = false; gfx.forget(); resize(); render(); });
  reduceMq.addEventListener?.('change', () => { fx.reduce = reduceMq.matches; }); fx.reduce = reduceMq.matches;
  input.onAny = () => { if (G.mode === 'cine' && cine && cine.skippable && cine.elapsed > .8) finishCine(); };
}
function setSound(v) { audio.set(v); ui.sound(v); savePref(); if (v) audio.sfx('ui'); }
function savePref() { store.set(R.PREF_KEY, JSON.stringify({ quality: G.quality })); }
function setQuality(q, auto) {
  if (q === G.quality) return; G.quality = q; gfx.setQuality(q); atmo.setShadowQuality(q === 'high'); world.setQuality(q); resize(); ui.quality(q); if (!auto) { savePref(); G.perf.done = true; } render();
}
function resize() {
  const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.fov = w / h < .8 ? 70 : w / h < 1.2 ? 62 : 55; camera.updateProjectionMatrix();
  gfx.resize(w, h); fx.setPixelScale(h * gfx.state.ratio / (2 * Math.tan(camera.fov * Math.PI / 360)));
}
function begin(fresh) {
  if (fresh) { store.del(R.SAVE_KEY); G.run = R.createRun(); applyRun(); }
  ui.el['title-screen'].classList.add('out'); setTimeout(() => ui.show('title-screen', false), 950);
  ui.show('hud', true); input.clear(); G.playT = 0; ui.el.keys.classList.remove('dim');
  if (!R.hasProgress(G.run)) opening(); else { G.mode = 'play'; input.enabled = true; const o = R.objective(G.run); ui.card('CONTINUE', o.title, `봉화 ${o.count}`, 3); }
  canvas.focus();
}
function newRun() { audio.resume(); last = performance.now(); timers.length = 0; store.del(R.SAVE_KEY); G.run = R.createRun(); G.hints = {}; applyRun(); ui.show('hud', true); input.clear(); G.playT = 0; ui.el.keys.classList.remove('dim'); opening(); }
function pause(note = '') {
  if (G.mode === 'paused' || G.mode === 'title' || G.mode === 'boot' || G.mode === 'end') return;
  G.prev = G.mode; G.mode = 'paused'; input.enabled = false; input.clear(); ui.el['pause-note'].textContent = note; ui.show('pause-screen', true); audio.suspend(); ui.el.resume.focus();
}
function resume() {
  if (G.mode !== 'paused' || G.lost) return; ui.show('pause-screen', false); ui.show('help-screen', false); G.mode = G.prev; input.enabled = G.mode === 'play'; input.clear(); audio.resume(); last = performance.now(); canvas.focus();
}

// ───────── 연출
function playCine(shots, onEnd, skippable = true) { cine = { shots, i: 0, t: 0, onEnd, skippable, elapsed: 0 }; G.mode = 'cine'; ui.cine(true); input.enabled = false; input.clear(); ui.interact(null); P.vel.x = P.vel.z = 0; P.attack = null; P.dodge = null; P.gliding = false; }
function updateCine(dt) {
  const s = cine.shots[cine.i]; if (!s.on) { s.on = true; s.enter?.(); }
  cine.t += dt; cine.elapsed += dt; const k = Math.min(1, cine.t / s.dur), e = ease(k);
  cam.pos.lerpVectors(s.p0, s.p1, e); cam.look.lerpVectors(s.l0, s.l1, e); cam.pos.y = Math.max(cam.pos.y, surface(cam.pos.x, cam.pos.z) + 1);
  if (s.at && !s.fired && cine.t >= s.at[0]) { s.fired = true; s.at[1](); }
  if (cine.t >= s.dur) { cine.i++; cine.t = 0; if (cine.i >= cine.shots.length) endCine(); }
}
function endCine() { const c = cine; cine = null; ui.cine(false); G.mode = 'play'; input.enabled = true; input.clear(); cam.idle = 9; c.onEnd?.(); }
function finishCine() { if (!cine) return; for (let i = cine.i; i < cine.shots.length; i++) { const s = cine.shots[i]; if (!s.on) { s.on = true; s.enter?.(); } if (s.at && !s.fired) { s.fired = true; s.at[1](); } } const l = cine.shots[cine.shots.length - 1]; cam.pos.copy(l.p1); cam.look.copy(l.l1); ui.hideCard(); endCine(); }
const off = (p, x, y, z) => V(p.x + x, p.y + y, p.z + z);
function opening() {
  const p = P.pos;
  playCine([{ dur: 5.2, p0: off(p, 4, 20, 30), l0: off(p, 0, 8, -70), p1: off(p, -2.6, 2.7, 7.8), l1: off(p, 0, 1.6, -8), enter: () => ui.card('PROLOGUE', '불 꺼진 계곡', '잠든 세 봉화를 깨워 새벽을 부르세요', 4.2) }],
    () => { hint('start', '금빛 표식이 잠든 봉화를 가리킵니다', 4); });
}
function ignite(i) {
  const run = G.run, b = world.beacons[i]; if (!R.lightBeacon(run, i, foes.guardsLeft(i))) return;
  save(); const n = R.litCount(run), bp = V(b.x, b.y, b.z);
  let dx = P.pos.x - b.x, dz = P.pos.z - b.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const sx = -dz, sz = dx;
  P.yaw = Math.atan2(-dx, -dz);
  playCine([
    { dur: 1.9, p0: off(bp, dx * 9 + sx * 3, 2.6, dz * 9 + sz * 3), l0: off(bp, 0, 4.4, 0), p1: off(bp, dx * 7 + sx * 1.5, 3.4, dz * 7 + sz * 1.5), l1: off(bp, 0, 5.6, 0),
      at: [.75, () => { b.set(true); atmo.ignite(R.dawnStage(run), b.x, b.z); G.flash = .55; fx.shake(.7); audio.sfx('beacon'); audio.setStage(n); fx.burst(off(bp, 0, 5.6, 0), { n: 120, color: 'gold', speed: 10, size: .24, life: 1.8, grav: -1.5, up: 5 }); }] },
    { dur: 5.2, p0: off(bp, dx * 10 + sx * 2, 6, dz * 10 + sz * 2), l0: off(bp, 0, 6, 0), p1: off(bp, dx * 34 + sx * 18, 27, dz * 34 + sz * 18), l1: off(bp, 0, 4, 0),
      enter: () => ui.card(['FIRST LIGHT', 'SECOND LIGHT', 'LAST LIGHT'][n - 1], BEACONS[i].name, n === 3 ? '새벽이 옵니다' : `${n} / 3`, 4.4) },
  ], () => { ui.quest(run); foes.heal(); if (n === 3) { G.arena = 'open'; ui.toast('북쪽 장막이 걷혔습니다. 성채 앞으로 가세요', 4.5); } else ui.toast('체력이 가득 찼습니다. 다음 봉화로', 3.2); });
}
function bossIntro() {
  const b = foes.boss; G.arena = 'fight'; audio.setDanger(true);
  if (G.bossSeen) { b.state = 'wake'; b.t = .8; b.begin(); ui.toast('수호자가 다시 일어섭니다', 2.4); return; }
  G.bossSeen = true; b.state = 'wake'; b.t = 3;
  let dx = P.pos.x - b.x, dz = P.pos.z - b.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const bp = V(b.x, height(b.x, b.z), b.z);
  P.yaw = Math.atan2(-dx, -dz);
  playCine([{ dur: 3.6, p0: off(bp, dx * 12 - dz * 4, 1.4, dz * 12 + dx * 4), l0: off(bp, 0, 1.5, 0), p1: off(bp, dx * 8 - dz * 1.5, 1, dz * 8 + dx * 1.5), l1: off(bp, 0, 4.2, 0), enter: () => { ui.card('THE GUARDIAN', '유적의 수호자', '성채로 가는 길을 막아선 어둠', 3.2); audio.sfx('charge'); }, at: [2.2, () => { fx.shake(.6); audio.sfx('slam'); }] }],
    () => { b.begin(); hint('boss', '바닥 표시를 피하고, 고리는 뛰어넘으세요', 4); });
}
const timers = [];
function later(sec, fn) { timers.push({ t: sec, fn }); }
function onBossDying() { G.slow = 2.2; fx.shake(.8); audio.setDanger(false); audio.sfx('heavy'); }
function onBossDown() {
  const run = G.run; run.bossDown = true; save(); G.arena = 'done'; G.flash = .8; audio.sfx('beacon'); ui.quest(run);
  later(.9, () => { if (G.mode !== 'play') return; playCine([{ dur: 4.4, p0: V(6, 15, -50), l0: V(0, 22, -101), p1: V(0, 15, -72), l1: V(0, 26, -104), enter: () => ui.card('THE WAY HOME', '길이 열렸습니다', '성채에 빛을 올리세요', 3.6) }], null); });
}
function finale() {
  const run = G.run; run.finished = true; store.del(R.SAVE_KEY); const ct = world.citadel;
  P.yaw = Math.PI;
  playCine([
    { dur: 3.6, p0: off(P.pos, 3.5, 1.6, 8), l0: V(0, ct.y + 5, -101), p1: off(P.pos, 1.5, 3, 13), l1: V(0, ct.y + 40, -112),
      at: [.8, () => { ct.target = 1; ct.great.set(true); atmo.ignite(4, 0, -101); G.flash = .7; fx.shake(.6); audio.sfx('dawn'); audio.setStage(4); fx.burst(V(0, ct.y + 5, -99), { n: 80, color: 'gold', speed: 10, size: .5, life: 1.8, grav: -2, up: 5 }); }] },
    { dur: 8, p0: V(8, 24, -34), l0: V(0, 30, -104), p1: V(30, 44, 30), l1: V(0, 24, -100), enter: () => ui.card('THE LAST LIGHT', '성채의 빛', '', 4.6) },
  ], () => { G.mode = 'end'; input.enabled = false; ui.show('hud', false); ui.end(run); G.endA = Math.atan2(cam.pos.x, cam.pos.z + 60); G.endR = Math.hypot(cam.pos.x, cam.pos.z + 60); ui.el.again.focus(); }, false);
}

// ───────── 주인공
function hurtHero(dmg, fx0, fz0) {
  if (G.mode !== 'play' || !P.alive || P.inv > 0) return false;
  const r = R.damage(G.run, dmg, false); if (r === 'none') return false;
  ui.hurt(); hero.flash = 1; fx.shake(.55); G.hitstop = .09; P.attack = null; P.gliding = false;
  let dx = P.pos.x - fx0, dz = P.pos.z - fz0; const l = Math.hypot(dx, dz) || 1; P.vel.x = dx / l * 8; P.vel.z = dz / l * 8; if (P.onGround) { P.vel.y = 5; P.onGround = false; P.airT = .3; }
  fx.burst(off(P.pos, 0, 1, 0), { n: 12, color: 'coral', speed: 5, life: .4 });
  if (r === 'down') { P.alive = false; P.deadT = .001; G.mode = 'dead'; input.enabled = false; ui.interact(null); audio.sfx('down'); G.slow = .6; }
  else { P.inv = 1.15; P.hurtT = 1; P.flick = 1.1; audio.sfx('hurt'); }
  return true;
}
function updateDead(dt) {
  P.deadT += dt; P.vel.x *= Math.max(0, 1 - dt * 4); P.vel.z *= Math.max(0, 1 - dt * 4);
  const g = groundAt(layout, P.pos.x, P.pos.z, P.pos.y); if (!P.onGround) { P.vel.y -= 28 * dt; P.pos.y += P.vel.y * dt; if (P.pos.y <= g) { P.pos.y = g; P.onGround = true; } }
  P.pos.x += P.vel.x * dt; P.pos.z += P.vel.z * dt; followCamera(dt, 0);
  if (P.deadT > 1.6) ui.fade(true);
  if (P.deadT > 2.4) {
    R.respawn(G.run); foes.heal(); if (G.arena === 'fight') { G.arena = 'open'; foes.clearAdds(); foes.boss.reset(G.run); audio.setDanger(false); }
    placeAtSpawn(); G.mode = 'play'; input.enabled = true; input.clear(); ui.fade(false); ui.toast('빛 곁에서 다시 일어났습니다', 2.8);
  }
}
function startAttack(mx, mz, ml) {
  const step = R.comboNext(P.combo, P.sinceAtk), cfg = R.COMBO[step]; let lunge = cfg.lunge;
  let tg = foes.nearest(P.pos.x, P.pos.z, 6.5), tr = tg ? tg.spec.r : 0;
  if (!tg) { let bd = 4.2; for (const l of world.lanterns) { const d = Math.hypot(l.x - P.pos.x, l.z - P.pos.z); if (d < bd && !G.run.puzzle) { bd = d; tg = l; tr = .7; } } }
  if (tg) { const d = Math.hypot(tg.x - P.pos.x, tg.z - P.pos.z); P.yaw = Math.atan2(tg.x - P.pos.x, tg.z - P.pos.z); if (d < 1.7 + tr) lunge = .6; else lunge = Math.min(lunge * 1.4, (d - tr - 1.2) / (cfg.dur * .3)); }
  else if (ml > .2) P.yaw = Math.atan2(mx, mz);
  P.attack = { step, t: 0, cfg, swing: new Set(), hit: false, lunge }; P.combo = step; P.queued = false; fx.trailClear(); audio.sfx(step === 2 ? 'heavy' : 'swing');
}
function strikeLanterns(a) {
  if (G.run.puzzle) return;
  for (const l of world.lanterns) {
    if (a.swing.has(l) || Math.hypot(l.x - P.pos.x, l.z - P.pos.z) > a.cfg.range + .7 || Math.abs(l.y - P.pos.y) > 3) continue; a.swing.add(l);
    const r = R.strikeLantern(G.run, l.order); l.pulse = 1; fx.burst(V(l.x, l.y + 2.2, l.z), { n: 14, color: r === 'reset' ? 'water' : 'gold', speed: 5, life: .6 }); G.hitstop = .05;
    if (r === 'lit') { l.set(true); audio.sfx('lantern'); ui.toast(`등불 ${G.run.lanterns.length} / 3`, 2); }
    else if (r === 'reset') { world.lanterns.forEach(o => o.set(false)); audio.sfx('wrong'); ui.toast('순서가 달랐습니다. 등불 위 불빛의 수를 세어 보세요', 3.6); }
    else if (r === 'solved') { l.set(true); layout.stones.forEach(s => { s.active = true; }); foes.openGate(); audio.sfx('stones'); fx.shake(.4); save(); ui.toast('징검돌이 떠올랐습니다. 섬에 어둠이 모여듭니다', 4); }
  }
}
function returnToSafe(msg) { P.pos.copy(P.safe); P.vel.set(0, 0, 0); P.onGround = true; P.gliding = false; P.attack = null; P.dodge = null; P.inv = Math.max(P.inv, 1); G.blink = 1; hero.resetTails(); cam.look.copy(P.pos).y += 1.5; cam.pos.copy(followPos()); ui.toast(msg, 2.6); }
function followPos() {
  const aspect = camera ? camera.aspect : 1.6, d = (aspect < .8 ? 11.2 : 9.4) + (P.gliding ? 2.2 : 0) + (G.arena === 'fight' ? 3.2 : 0), pitch = G.arena === 'fight' ? Math.max(cam.pitch, .36) : cam.pitch;
  const p = V(cam.look.x - Math.sin(cam.yaw) * Math.cos(pitch) * d, cam.look.y + Math.sin(pitch) * d, cam.look.z - Math.cos(cam.yaw) * Math.cos(pitch) * d);
  pushOut(layout, p, .9, p.y - .5); p.y = Math.max(p.y, surface(p.x, p.z) + .8); return p;
}
function followCamera(dt, lead) {
  const t = V(P.pos.x, P.pos.y + 1.55, P.pos.z); cam.look.lerp(t, 1 - Math.exp(-dt * 12)); cam.pos.lerp(followPos(), 1 - Math.exp(-dt * 9));
}
function updatePlay(dt, rdt) {
  const run = G.run; run.time += rdt; G.playT += rdt; G.toastCd -= rdt;
  input.read();
  const [lx, ly] = input.takeLook(); cam.yaw -= lx * .0052; cam.pitch = clamp(cam.pitch + ly * .004, -.3, 1.2); if (lx || ly) cam.idle = 0; else cam.idle += dt;
  const fX = Math.sin(cam.yaw), fZ = Math.cos(cam.yaw), mx = fX * input.y - fZ * input.x, mz = fZ * input.y + fX * input.x, ml = Math.hypot(mx, mz);
  P.inv = Math.max(0, P.inv - dt); P.hurtT = Math.max(0, P.hurtT - dt * 2.4); P.landT = Math.max(0, P.landT - dt * 5); P.sinceAtk += dt; P.jumpBuf -= dt; P.dodgeCd -= dt; P.safeT += dt;
  if (input.take('jump')) P.jumpBuf = .14;
  if (input.take('dodge') && !P.dodge && P.dodgeCd <= 0) {
    if (R.spendStamina(run, R.COST.dodge)) {
      let dx = Math.sin(P.yaw), dz = Math.cos(P.yaw); if (ml > .2) { dx = mx / ml; dz = mz / ml; }
      P.dodge = { t: 0, dur: .42, dx, dz }; P.yaw = Math.atan2(dx, dz); P.inv = Math.max(P.inv, .38); P.attack = null; P.queued = false; audio.sfx('dodge'); fx.puff(P.pos, { n: 5 });
    } else if (G.toastCd < 0) { ui.toast('기력이 모자랍니다', 1.4); G.toastCd = 2; }
  }
  if (input.take('attack')) { if (P.attack) P.queued = P.attack.t > P.attack.cfg.dur * .3; else if (!P.dodge) startAttack(mx, mz, ml); }
  // 베기
  if (P.attack) {
    const a = P.attack, c = a.cfg; a.t += dt;
    { const k = a.t / c.dur, w = (x, p, q) => { const v = clamp((x - p) / (q - p), 0, 1); return v * v * (3 - 2 * v); };
      if (a.step < 2) { const dir = a.step === 0 ? 1 : -1, sw = 3.9 * w(k, .12, .52); if (sw > .05 && k < .8) fx.arc(P.pos.x, P.pos.y + (a.step ? 1.05 : .9), P.pos.z, P.yaw, -2.1 * dir, sw, dir, 2.55, a.step ? .16 : -.1, false); }
      else { const sw = w(k, .16, .62) * 6.2832; if (sw > .05 && k < .85) fx.arc(P.pos.x, P.pos.y + 1.05 + Math.sin(clamp((k - .1) / .55, 0, 1) * Math.PI) * .5, P.pos.z, P.yaw, -1.31, sw, 1, 3.3, 0, true); } }
    if (a.t >= c.from && a.t <= c.to) {
      const hits = foes.strike(P.pos.x, P.pos.y, P.pos.z, P.yaw, c, a.swing); strikeLanterns(a);
      if (hits) { if (!a.hit) { a.hit = true; G.hitstop = c.stop; } fx.shake(a.step === 2 ? .45 : .22); audio.sfx('hit'); }
    }
    if (a.t >= c.dur) { P.attack = null; P.sinceAtk = 0; if (P.queued) startAttack(mx, mz, ml); }
  }
  // 속도
  if (P.dodge) { const d = P.dodge; d.t += dt; const sp = 15.5 * (1 - d.t / d.dur * .6); P.vel.x = d.dx * sp; P.vel.z = d.dz * sp; if (d.t >= d.dur) { P.dodge = null; P.dodgeCd = .14; } }
  else if (P.attack) { const a = P.attack, k = Math.max(0, 1 - a.t / (a.cfg.dur * .45)), l = a.lunge * k; P.vel.x = Math.sin(P.yaw) * l + mx * 1.4; P.vel.z = Math.cos(P.yaw) * l + mz * 1.4; }
  else {
    const top = P.gliding ? 9.6 : 7.2, acc = (P.onGround ? 58 : P.gliding ? 18 : 22) * dt, tx = mx * top, tz = mz * top;
    P.vel.x += clamp(tx - P.vel.x, -acc, acc); P.vel.z += clamp(tz - P.vel.z, -acc, acc);
    if (ml > .15) P.yaw = R.approachAngle(P.yaw, Math.atan2(mx, mz), 14 * dt);
  }
  if (P.jumpBuf > 0 && (P.onGround || P.coyote > 0) && !P.dodge) { P.vel.y = 10.8; P.onGround = false; P.coyote = 0; P.jumpBuf = 0; P.airT = 0; audio.sfx('jump'); fx.puff(P.pos, { n: 3, size: .5 }); }
  // 공중: 중력·활공·상승기류
  P.lifted = false;
  if (!P.onGround) {
    P.airT += dt; P.coyote -= dt; const hold = input.held('jump');
    const draft = updraftAt(layout, P.pos.x, P.pos.y, P.pos.z);
    const want = hold && P.airT > .2 && (P.vel.y < 3 || draft) && run.stamina > 0 && !P.attack && !P.dodge;
    if (want && !P.gliding) audio.sfx('glide'); P.gliding = !!want;
    if (P.gliding) {
      if (draft) { P.lifted = true; P.vel.y += (9.5 - P.vel.y) * Math.min(1, dt * 3.5); if (P.pos.y > draft.top - 2) P.vel.y = Math.min(P.vel.y, (draft.top - P.pos.y) * 2 + .6); }
      else P.vel.y += (-1.9 - P.vel.y) * Math.min(1, dt * 5);
    } else P.vel.y = Math.max(-32, P.vel.y - (P.vel.y > 0 && hold ? 22 : 30) * dt);
  } else P.gliding = false;
  R.tickStamina(run, dt, { gliding: P.gliding, lifted: P.lifted });
  // 이동과 막힘
  const sl = Math.hypot(P.vel.x, P.vel.z) * dt;
  if (sl > 1e-5) {
    const ref = Math.max(P.pos.y, height(P.pos.x, P.pos.z)), ok = (x, z) => height(x, z) - ref <= 1.3 * sl + .01;
    const nx = P.pos.x + P.vel.x * dt, nz = P.pos.z + P.vel.z * dt;
    if (ok(nx, nz)) { P.pos.x = nx; P.pos.z = nz; } else if (ok(nx, P.pos.z)) P.pos.x = nx; else if (ok(P.pos.x, nz)) P.pos.z = nz;
  }
  pushOut(layout, P.pos, .45, P.pos.y);
  const wr = Math.hypot(P.pos.x, P.pos.z); if (wr > WORLD_LIMIT) { P.pos.x *= WORLD_LIMIT / wr; P.pos.z *= WORLD_LIMIT / wr; }
  const A = SPOTS.arena, ad = Math.hypot(P.pos.x - A.x, P.pos.z - A.z);
  if (G.arena === 'closed' && ad < A.r + 3.7) { const k = (A.r + 3.7) / (ad || 1); P.pos.x = A.x + (P.pos.x - A.x) * k; P.pos.z = A.z + (P.pos.z - A.z) * k; hint('veil', '세 봉화의 빛이 모여야 장막이 걷힙니다', 3.6); }
  if (G.arena === 'fight' && ad > A.r - .6) { const k = (A.r - .6) / ad; P.pos.x = A.x + (P.pos.x - A.x) * k; P.pos.z = A.z + (P.pos.z - A.z) * k; }
  if (G.arena === 'open' && ad < 12.5) bossIntro();
  // 바닥
  const g = groundAt(layout, P.pos.x, P.pos.z, P.pos.y); P.ground = g;
  if (P.onGround) { if (g < P.pos.y - .5) { P.onGround = false; P.coyote = .12; P.airT = 0; } else { P.pos.y += (g - P.pos.y) * Math.min(1, dt * 26); P.vel.y = 0; } }
  else {
    P.pos.y += P.vel.y * dt;
    if (P.pos.y <= g && P.vel.y <= 0) {
      const vy = P.vel.y; P.pos.y = g; P.onGround = true; P.gliding = false; P.vel.y = 0; P.landT = Math.min(1, -vy / 14);
      if (vy < -6) { fx.puff(P.pos, { n: 6 }); audio.sfx('land'); }
      if (vy < -23 && P.safeIsland && !run.lit[1] && Math.abs(g - height(P.pos.x, P.pos.z)) < .1 && G.mode === 'play') returnToSafe('바람이 가까운 섬으로 데려다주었습니다');
    }
  }
  if (P.pos.y < -.9 && height(P.pos.x, P.pos.z) < -.9 && G.mode === 'play') { fx.burst(off(P.pos, 0, .9, 0), { n: 26, color: 'water', speed: 5, up: 4, life: .7 }); audio.sfx('land'); returnToSafe('물이 깊습니다. 가까운 땅으로 돌아왔습니다'); }
  if (P.onGround && P.safeT > .35 && !P.dodge && g > .6) {
    let isl = false, okp = Math.abs(g - height(P.pos.x, P.pos.z)) < .05;
    if (!okp) for (const p of layout.platforms) if (p.kind === 'island' && p.r >= 5 && Math.abs(p.top - g) < .05 && Math.hypot(P.pos.x - p.x, P.pos.z - p.z) < p.r - 1) { okp = true; isl = true; }
    if (okp) { P.safe.copy(P.pos); P.safeIsland = isl; P.safeT = 0; }
  }
  // 빛의 조각
  for (const s of world.shards) {
    if (s.taken || Math.abs(s.x - P.pos.x) > 1.7 || Math.abs(s.z - P.pos.z) > 1.7 || Math.abs(s.y - P.pos.y - .9) > 2.2) continue;
    const r = R.addShard(run, s.id); if (!r.added) continue; s.taken = true; s.g.visible = false; save();
    fx.burst(V(s.x, s.g.position.y, s.z), { n: 16, color: 'gold', speed: 4, life: .8, grav: -3 }); audio.sfx(r.healed ? 'heal' : 'shard');
    if (r.healed) ui.toast('빛의 조각 셋 — 체력이 하나 돌아왔습니다', 2.4); else hint('shard', '빛의 조각을 셋 모을 때마다 체력이 돌아옵니다', 3);
  }
  // 상호작용
  let act = null;
  for (let i = 0; i < 3; i++) { const b = world.beacons[i]; if (run.lit[i] || Math.hypot(b.x - P.pos.x, b.z - P.pos.z) > 5 || Math.abs(b.y - P.pos.y) > 4) continue; const left = foes.guardsLeft(i); act = left ? { label: `어둠 ${left} 남음`, short: `${left} 남음`, ok: false, no: '봉화를 지키는 어둠이 남아 있습니다' } : { label: '봉화 깨우기', short: '깨우기', ok: true, go: () => ignite(i) }; }
  if (R.canFinish(run) && Math.hypot(P.pos.x - world.citadel.x, P.pos.z - world.citadel.z) < 6.5) act = { label: '성채에 빛 올리기', short: '빛 올리기', ok: true, go: finale };
  ui.interact(act && act.label, act && act.ok, act && act.short);
  if (input.take('interact') && act && P.onGround) { if (act.ok) act.go(); else if (G.toastCd < 0) { ui.toast(act.no, 2); G.toastCd = 1.5; } }
  // 안내
  if (G.playT > 1) for (const u of layout.updrafts) if (Math.hypot(u.x - P.pos.x, u.z - P.pos.z) < u.r + 2.5 && Math.abs(u.base - P.pos.y) < 3) hint('draft', input.touch ? '상승기류 안에서 점프를 길게 누르세요' : '상승기류 안에서 Space 를 길게 누르세요', 4.2);
  if (!run.puzzle) for (const l of world.lanterns) if (Math.hypot(l.x - P.pos.x, l.z - P.pos.z) < 7) hint('lantern', '등불을 검으로 깨우세요. 위에 뜬 불빛의 수가 순서입니다', 4.6);
  const near = foes.nearest(P.pos.x, P.pos.z, 11); if (near && near !== foes.boss) hint('foe', '바닥에 붉은 표시가 차오르면 굴러 피하세요', 3.6);
  if (G.playT > 24) ui.el.keys.classList.add('dim');
  if (P.onGround && ml > .5 && !P.attack && Math.random() < dt * 5) fx.puff(P.pos, { n: 1, size: .45, alpha: .22 });
  for (const u of layout.updrafts) if (Math.random() < dt * 14) fx.rise(u.x, u.base + Math.random() * (u.top - u.base) * .5, u.z, u.r * .9);
  foes.update(dt, G.time);
  if (G.mode !== 'play') return;
  // 카메라: 달릴 때 살짝 뒤를 따라 돎
  if (cam.idle > 1.4 && ml > .3 && !P.attack) { const diff = R.wrapAngle(Math.atan2(mx, mz) - cam.yaw); if (Math.abs(diff) < 2.5) cam.yaw += diff * dt * .5; }
  followCamera(dt);
}

// ───────── 한 걸음·그리기
function stepSim(rdt) {
  let dt = rdt;
  if (G.hitstop > 0) { G.hitstop -= rdt; dt *= .03; } else if (G.slow > 0) { G.slow -= rdt; dt *= .3; }
  G.time += dt;
  for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= rdt) <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); }
  if (input.take('pause')) { if (G.mode === 'play') return pause(); if (G.mode === 'cine' && cine?.skippable) finishCine(); }
  if (G.mode === 'play') updatePlay(dt, rdt);
  else if (G.mode === 'cine') { updateCine(dt); if (foes.boss.state === 'wake') foes.updateBoss(dt, G.time); }
  else if (G.mode === 'dead') { updateDead(dt); foes.update(dt, G.time); }
  else if (G.mode === 'title') {
    const p = P.pos, a = camera.aspect, t = G.time;
    if (a < .8) { cam.pos.set(p.x - .9 + Math.sin(t * .13) * .7, p.y + 2.1 + Math.sin(t * .1) * .15, p.z + 6.6); cam.look.set(p.x - .5, p.y - .9, p.z); }
    else { cam.pos.set(p.x - 2.3 + Math.sin(t * .13) * .9, p.y + 1.8 + Math.sin(t * .1) * .2, p.z + 7.2); cam.look.set(p.x - 8, p.y + 4.8, p.z - 40); }
  } else if (G.mode === 'end') { G.endA += dt * .035; cam.pos.set(Math.sin(G.endA) * G.endR, cam.pos.y, Math.cos(G.endA) * G.endR - 60); cam.look.set(0, 24, -100); }
  // 주인공 자세
  const a = P.attack;
  P.flick = Math.max(0, (P.flick || 0) - dt); hero.root.position.copy(P.pos); hero.root.visible = !(P.flick > 0 && P.alive && Math.floor(G.time * 16) % 2 === 0);
  hero.update({ dt, time: G.time, speed: clamp(Math.hypot(P.vel.x, P.vel.z) / 7.2, 0, 1.2) * (P.onGround ? 1 : 0), onGround: P.onGround, vy: P.vel.y, gliding: P.gliding, attack: a ? { step: a.step, t: a.t / a.cfg.dur } : null, dodge: P.dodge ? P.dodge.t / P.dodge.dur : null, hurt: P.hurtT, dead: P.alive ? 0 : P.deadT / .7, land: P.landT, yaw: P.yaw, dawn: Math.min(1, atmo.state.stage / 3) });
  // 장막
  const vu = world.veil.material.uniforms, va = G.arena === 'closed' ? 1 : G.arena === 'fight' ? .3 : 0; vu.uAmt.value += (va - vu.uAmt.value) * Math.min(1, dt * 1.6); vu.uGold.value += ((G.arena === 'fight' ? 1 : 0) - vu.uGold.value) * Math.min(1, dt * 2); world.veil.visible = vu.uAmt.value > .01;
  const focus = V(cam.look.x, 0, cam.look.z); if (G.mode === 'play' || G.mode === 'dead') { focus.x += Math.sin(cam.yaw) * 16; focus.z += Math.cos(cam.yaw) * 16; } else { const d = V(cam.look.x - cam.pos.x, 0, cam.look.z - cam.pos.z).normalize(); focus.set(cam.pos.x + d.x * 22, 0, cam.pos.z + d.z * 22); }
  world.update(dt, G.time, focus, P.pos); atmo.update(dt, G.time, P.pos); fx.update(dt, rdt); ui.tick(rdt); audio.tick();
  for (const b of world.beacons) if (b.lit > .5 && Math.random() < dt * 9) fx.ember(b.x, b.y + 5.6, b.z); if (world.citadel.great.lit > .5 && Math.random() < dt * 14) fx.ember(world.citadel.great.x, world.citadel.great.y + 10, world.citadel.great.z, 2.2);
  G.blink = Math.max(0, G.blink - rdt * 2.4); G.flash = Math.max(0, G.flash - rdt * 1.1); gfx.post.uFade.value = G.blink; gfx.post.uFlash.value = G.flash * (fx.reduce ? .4 : 1);
}
const pv = new T.Vector3();
function render() {
  if (G.lost) return;
  camera.position.copy(cam.pos).add(fx.shakeOffset(G.time)); camera.lookAt(cam.look);
  gfx.render(scene, camera, G.time);
  if (G.mode === 'play' || G.mode === 'dead') {
    const run = G.run; ui.hud(run, foes.boss);
    const w = innerWidth, h = innerHeight, list = [];
    const add = (x, y, z, goal) => { const d = Math.hypot(x - P.pos.x, z - P.pos.z); if (d > 16) list.push({ x, y, z, d, goal }); };
    if (run.bossDown) add(world.citadel.x, world.citadel.y + 4, world.citadel.z, true); else if (R.allLit(run)) { if (G.arena !== 'fight') add(SPOTS.arena.x, 12, SPOTS.arena.z, true); } else world.beacons.forEach((b, i) => { if (!run.lit[i]) add(b.x, b.y + 7, b.z, false); });
    ui.marks(list, (x, y, z) => { pv.set(x, y, z).project(camera); return { x: (pv.x * .5 + .5) * w, y: (-pv.y * .5 + .5) * h, behind: pv.z > 1 }; }, w, h);
    const near = []; for (const e of foes.list) if (e.alive && e.active && Math.hypot(e.x - P.pos.x, e.z - P.pos.z) < 60) near.push({ x: e.x, z: e.z, big: e.type === 'brute' }); if (foes.boss.fighting) near.push({ x: foes.boss.x, z: foes.boss.z, big: true });
    ui.map(world.mapCanvas, { x: P.pos.x, z: P.pos.z, yaw: P.yaw, run, foes: near, dawn: Math.min(1, atmo.state.stage / 3) });
  }
}
function frame() {
  requestAnimationFrame(frame);
  const now = performance.now(), raw = Math.max(0, now - last), rdt = Math.min(.05, raw / 1000); last = now;
  if (G.mode === 'paused' || G.mode === 'boot' || G.lost) return;
  if (G.auto) stepSim(rdt);
  if (G.mode !== 'paused') render();
  // 느리면 가벼운 그래픽으로 한 번 자동 전환
  const pf = G.perf; if (!E2E && !pf.done && G.quality === 'high' && G.mode === 'play' && raw < 400) { pf.acc += raw; pf.n++; if (pf.n >= 90) { if (pf.acc / pf.n > 30) pf.bad++; else pf.bad = 0; pf.acc = pf.n = 0; if (pf.bad >= 2) { pf.done = true; setQuality('low', true); ui.toast('화면이 버거워 가벼운 그래픽으로 바꿨습니다', 3.4); } } }
}
function onKill(e) { audio.sfx('kill'); G.hitstop = Math.max(G.hitstop, .07); if (e.group >= 0 && e.group < 3 && foes.guardsLeft(e.group) === 0) ui.toast('어둠이 걷혔습니다. 봉화를 깨우세요', 3.2); }

// ───────── 자동 검사 전용 (브라우저 자동화에서만 열림, 일반 방문자에게는 없음)
function hook() {
  window.__enamel2 = {
    state: () => ({ mode: G.mode, arena: G.arena, time: G.time, x: P.pos.x, y: P.pos.y, z: P.pos.z, yaw: P.yaw, camYaw: cam.yaw, onGround: P.onGround, gliding: P.gliding, hp: G.run.hp, stamina: G.run.stamina, shards: G.run.shards, lit: [...G.run.lit], puzzle: G.run.puzzle, lanterns: [...G.run.lanterns], bossDown: G.run.bossDown, finished: G.run.finished, deaths: G.run.deaths, stage: atmo.state.stage, quality: G.quality, attack: P.attack ? P.attack.step : -1, dodge: !!P.dodge, inv: P.inv, cine: !!cine,
      foes: foes.list.filter(e => e.alive).map(e => ({ type: e.type, group: e.group, x: e.x, y: e.y, z: e.z, hp: e.hp, active: e.active, state: e.state })), boss: { hp: foes.boss.hp, state: foes.boss.state, x: foes.boss.x, z: foes.boss.z, fighting: foes.boss.fighting },
      lanternsPos: world.lanterns.map(l => ({ x: l.x, z: l.z, order: l.order, lit: l.lit })), stones: layout.stones.map(s => ({ x: s.x, z: s.z, top: s.top })), draws: gfx.renderer.info.render.calls, tris: gfx.renderer.info.render.triangles }),
    auto: v => { G.auto = v; }, advance: (sec, draw = true) => { const n = Math.round(sec * 60); for (let i = 0; i < n && G.mode !== 'paused'; i++) stepSim(1 / 60); if (draw) render(); },
    teleport: (x, z, y) => { P.pos.set(x, y ?? groundAt(layout, x, z, 200), z); P.vel.set(0, 0, 0); P.onGround = true; P.safe.copy(P.pos); cam.look.copy(P.pos).y += 1.5; cam.pos.copy(followPos()); hero.resetTails(); },
    look: (yaw, pitch) => { cam.yaw = yaw; if (pitch != null) cam.pitch = pitch; cam.pos.copy(followPos()); }, face: yaw => { P.yaw = yaw; },
    clearGuards: g => foes.purge(g),
    setRun: (o) => { Object.assign(G.run, o); if (o.lit) G.run.litOrder = o.lit.map((v, i) => v ? i : -1).filter(i => i >= 0); applyRun(); if (G.mode === 'title') return; G.mode = 'play'; input.enabled = true; },
    photo: (c, sec = .4) => { const m = G.mode; G.mode = 'photo'; cam.pos.set(c[0], c[1], c[2]); cam.look.set(c[3], c[4], c[5]); const n = Math.round(sec * 60); for (let i = 0; i < n; i++) stepSim(1 / 60); render(); G.mode = m; },
    skipCine: () => finishCine(), bossHp: v => { foes.boss.hp = v; }, setHp: v => { G.run.hp = v; }, hurt: n => hurtHero(n, P.pos.x, P.pos.z + 1), setQuality: q => setQuality(q), render, cam, P, G,
    camera: (px, py, pz, lx, ly, lz) => { cam.pos.set(px, py, pz); cam.look.set(lx, ly, lz); render(); }, heroVisible: v => hero.setVisible(v),
  };
}
