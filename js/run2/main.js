/* ============================================================
 * TOOTH RUN 2 — 진입점
 * 규칙(sim) · 3D 무대(scene) · 화면(ui) · 소리(audio) · 저장/기록/분석(store)을 잇는다.
 * ============================================================ */
import { Stage } from './scene.js';
import { createSim, botStep, C } from './sim.js';
import * as UI from './ui.js';
import { loadUnlocks, saveUnlocks, loadPrefs, savePrefs, postResult, track, shareKakao, shareLink } from './store.js';
import { sfx, setMuted, isMuted, suspend, resume as resumeAudio } from './audio.js';
import { CHARACTERS, SECTIONS, ITEM_NAMES, gradeOf, applyRun, isUnlocked } from './data.js';

const $ = UI.$;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const qs = new URLSearchParams(location.search);
const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const debug = local && qs.has('debug');

let prefs = loadPrefs();
let save = loadUnlocks();              // { bestTime, selectedChar }
let scene = null, sim = null;
let mode = 'boot';                     // boot · menu · intro · play · ending · result
let paused = false, lost = false, prev = 0, intro = 0, timeScale = 1, slowT = 0, endT = 0, countT = 0, countN = 0;
let lastResult = null, pendingStart = false, bot = debug && qs.has('bot'), godmode = debug && qs.has('god');
const portraits = {};
let perf = { n: 0, sum: 0, done: false };

/* ---------- 그래픽 품질 ---------- */
function initialQuality() {
  const q = qs.get('q');
  if (q === 'high' || q === 'low') return q;
  if (prefs.quality === 'high' || prefs.quality === 'low') return prefs.quality;
  const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  return weak ? 'low' : 'high';
}
const qualityFixed = () => !!qs.get('q') || prefs.quality === 'high' || prefs.quality === 'low';
const paintQuality = () => { $('r2-quality-label').textContent = scene && scene.quality === 'high' ? '높음' : '낮음'; };

/* ---------- 시작 ---------- */
function boot() {
  UI.initIcons(); UI.renderHowto(touch); setMuted(prefs.sound !== true); UI.paintSound(isMuted());
  try {
    const probe = document.createElement('canvas');
    if (qs.get('nogl') === '1' && local) throw new Error('forced');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no webgl');
    scene = new Stage({ canvas: $('r2-gl'), quality: initialQuality(), reduced });
    CHARACTERS.forEach((c) => { portraits[c.id] = scene.portrait(c.id); });
  } catch (err) {
    console.warn('[run2] WebGL 을 쓸 수 없습니다:', err && err.message);
    $('r2-loading').hidden = true; $('r2-nogl').hidden = false; $('r2-nogl').classList.add('is-on');
    return;
  }
  bind();
  toMenu();
  paintQuality();
  $('r2-go').disabled = false;
  requestAnimationFrame((t) => { prev = t; requestAnimationFrame(frame); });
  setTimeout(() => { $('r2-loading').classList.add('is-out'); setTimeout(() => { $('r2-loading').hidden = true; }, 600); }, 250);
  if (debug) window.__run2 = {
    C, get state() { return sim && sim.state; }, get mode() { return mode; }, get paused() { return paused; }, scene,
    input: (a) => act(a), bot: (on) => { bot = !!on; }, god: (on) => { godmode = !!on; },
    setTime: (t) => { if (sim) sim.state.t = t; }, give: (k) => { if (!sim) return; if (k === 'shield') sim.state.shieldT = C.SHIELD_T; else if (k === 'magnet') sim.state.magnetT = C.MAGNET_T; },
    kill: () => { if (sim && !sim.state.dead) { sim.state.hp = 0; sim.state.dead = true; sim.state.events.push({ type: 'dead', time: sim.state.t }); } },
    info: () => scene.info(), lose: () => { const e = scene.renderer.getContext().getExtension('WEBGL_lose_context'); if (e) { e.loseContext(); return e; } return null; }
  };
}

function toMenu() {
  mode = 'menu'; paused = false; sim = null; timeScale = 1; lastResult = null;
  save = loadUnlocks();
  scene.setCharacter(CHARACTERS[save.selectedChar].id);
  scene.setMode('menu');
  $('r2-stage').classList.remove('is-over');
  UI.resetHud();
  UI.renderChars(save.bestTime, save.selectedChar, portraits, pickChar);
  UI.paintBest(save.bestTime);
  UI.show('start');
}
function pickChar(i, open, ch) {
  if (!open) { sfx('bump'); UI.toast(ch.req + '초 달성 시 해제!'); return; }
  if (i === save.selectedChar) return;
  save.selectedChar = i; saveUnlocks(save.bestTime, i);
  sfx('click');
  scene.setCharacter(ch.id); scene.runner.kick('land');
  UI.renderChars(save.bestTime, save.selectedChar, portraits, pickChar);
}

function requestStart() {
  if (mode !== 'menu' && mode !== 'result') return;
  if (!prefs.seenHowto) { pendingStart = true; $('r2-howto-ok').textContent = '달리기 시작하기'; UI.openModal('r2-howto'); return; }
  start();
}
function start() {
  UI.closeModal('r2-howto'); UI.closeModal('r2-pause');
  const fromResult = mode === 'result';
  mode = 'intro'; intro = fromResult || reduced ? 0.7 : 0; paused = false; timeScale = 1; slowT = 0; sim = null; lastResult = null;
  scene.setCharacter(CHARACTERS[save.selectedChar].id);
  if (fromResult) { scene.setMode('menu'); }
  scene.setMode('intro'); scene.setSection(0, true);
  $('r2-stage').classList.remove('is-over');
  UI.resetHud(); UI.show('play');
  UI.paintHud({ hp: C.HP, shards: 0, t: 0, speed: 16, section: 0, near: 0, shieldT: 0, magnetT: 0 });
  UI.card('ready', 'TOOTH RUN', 'READY', '', 900);
  sfx('count');
  perf = { n: 0, sum: 0, done: perf.done };
  track.start();
  if (navigator.vibrate) try { navigator.vibrate(50); } catch (e) { /* 무시 */ }
}
function beginRun() {
  const seed = qs.get('seed');
  sim = createSim({ seed: debug && seed ? Number(seed) : undefined });
  mode = 'play'; scene.setMode('play');
  UI.card('section', 'SECTION 01 · ' + SECTIONS[0].en, SECTIONS[0].name, '', 1500);
  UI.hint(touch);
  sfx('go');
}

/* ---------- 입력 ---------- */
function act(a) {
  if (mode !== 'play' || paused || !sim || countN > 0) return false;
  const ok = sim.input(a);
  if (a === 'jump' && ok) sfx(sim.state.jumps === 2 ? 'jump2' : 'jump');
  else if (a === 'slide' && ok) sfx('slide');
  else if ((a === 'left' || a === 'right')) sfx(ok ? 'lane' : 'bump');
  return ok;
}
const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', 'ㅁ': 'left', ArrowRight: 'right', d: 'right', D: 'right', 'ㅇ': 'right', ArrowUp: 'jump', w: 'jump', W: 'jump', 'ㅈ': 'jump', ' ': 'jump', ArrowDown: 'slide', s: 'slide', S: 'slide', 'ㄴ': 'slide' };

function bind() {
  window.addEventListener('resize', () => scene.resize());
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => scene.resize());
  window.addEventListener('orientationchange', () => setTimeout(() => scene.resize(), 200));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (UI.isOpen('r2-howto')) { closeHowto(); return; }
      if (mode === 'play') { if (paused) resume(); else pause(); }
      return;
    }
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (mode === 'play' && !paused) {
      if (e.key === 'p' || e.key === 'P') { pause(); return; }
      const a = KEYS[e.key];
      if (a) { e.preventDefault(); if (!e.repeat) act(a); }
      return;
    }
    if (e.target.closest && e.target.closest('button,a')) return;
    if ((e.key === 'Enter' || e.key === ' ') && (mode === 'menu' || mode === 'result') && !UI.isOpen('r2-howto') && window.scrollY < 40) { e.preventDefault(); requestStart(); }
  });

  // 터치·마우스: 쓸면 레인/점프/슬라이드, 톡 치면 점프
  const pad = $('r2-play'); let g = null;
  pad.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,a')) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, fired: false, last: '' };
    try { pad.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  });
  pad.addEventListener('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y, th = 22;
    if (Math.abs(dx) < th && Math.abs(dy) < th) return;
    const a = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy < 0 ? 'jump' : 'slide');
    if (a !== g.last) act(a);                              // 한 번 쓸면 한 번만. 손을 떼지 않고 방향을 바꾸면 다음 동작
    g.fired = true; g.last = a; g.x = e.clientX; g.y = e.clientY;
  });
  const up = (e) => {
    if (!g || e.pointerId !== g.id) return;
    if (!g.fired && e.timeStamp - g.t < 450 && e.type === 'pointerup') act('jump');   // 입력 시각 기준(화면이 느려도 탭으로 인식)
    g = null;
  };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  pad.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'sound') { const m = !isMuted(); setMuted(m); prefs = savePrefs({ sound: !m }); UI.paintSound(m); if (!m) sfx('click'); }
    else if (a === 'howto') { pendingStart = false; $('r2-howto-ok').textContent = '확인'; UI.openModal('r2-howto'); sfx('click'); }
  });
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeHowto));
  $('r2-howto').addEventListener('click', (e) => { if (e.target === $('r2-howto')) closeHowto(); });
  $('r2-howto-ok').addEventListener('click', () => { const go = pendingStart; closeHowto(true); if (go) start(); });
  $('r2-go').addEventListener('click', () => { sfx('click'); requestStart(); });
  $('r2-about-go').addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); setTimeout(() => $('r2-go').focus({ preventScroll: true }), 400); });
  $('r2-pause-btn').addEventListener('click', () => pause());
  $('r2-resume').addEventListener('click', () => resume());
  $('r2-restart').addEventListener('click', () => { UI.closeModal('r2-pause'); paused = false; mode = 'result'; start(); });
  $('r2-quit').addEventListener('click', () => { UI.closeModal('r2-pause'); toMenu(); });
  $('r2-retry').addEventListener('click', () => { sfx('click'); start(); });
  $('r2-home').addEventListener('click', () => { sfx('click'); toMenu(); });
  $('r2-quality').addEventListener('click', () => { const q = scene.quality === 'high' ? 'low' : 'high'; scene.setQuality(q); prefs = savePrefs({ quality: q }); paintQuality(); });
  $('r2-share-kakao').addEventListener('click', () => { if (lastResult) shareKakao(lastResult).then((r) => { if (r === 'copied') UI.toast('복사 완료!'); }); });
  $('r2-share-etc').addEventListener('click', () => { if (lastResult) shareLink(lastResult).then((r) => { if (r === 'copied') UI.toast('링크 복사 완료!'); else if (r === 'fail') UI.toast('공유를 지원하지 않는 브라우저입니다'); }); });

  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play' || mode === 'intro') pause('auto'); suspend(); } else resumeAudio(); });
  window.addEventListener('blur', () => { if (mode === 'play' && !paused && !debug) pause('auto'); });

  const cv = $('r2-gl');
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; if (mode === 'play' || mode === 'intro') pause('lost'); else if (mode === 'menu') UI.toast('그래픽 연결이 잠시 끊겼습니다'); });
  cv.addEventListener('webglcontextrestored', () => { lost = false; scene.resize(); if (paused) { $('r2-pause-msg').textContent = '그래픽이 다시 연결됐습니다. 계속할 수 있습니다.'; $('r2-resume').disabled = false; } });
}
function closeHowto(seen) {
  if (!UI.isOpen('r2-howto')) return;
  UI.closeModal('r2-howto');
  if (seen === true || pendingStart) prefs = savePrefs({ seenHowto: true });
  pendingStart = false;
}

/* ---------- 일시정지 ---------- */
function pause(why) {
  if (paused || (mode !== 'play' && mode !== 'intro')) return;
  paused = true; countN = 0;
  $('r2-pause-msg').textContent = why === 'auto' ? '화면을 벗어나서 잠시 멈췄습니다.' : why === 'lost' ? '그래픽 연결이 잠시 끊겼습니다. 다시 연결되면 계속할 수 있습니다.' : '';
  $('r2-resume').disabled = why === 'lost';
  UI.openModal('r2-pause');
}
function resume() {
  if (!paused || lost) return;
  UI.closeModal('r2-pause'); UI.closeModal('r2-howto');
  if (mode === 'play' && !reduced) { countN = 3; countT = 0; UI.card('count', '', '3', '', 520); sfx('count'); }   // 셋을 세고 이어 달린다
  else paused = false;
  resumeAudio();
}

/* ---------- 규칙에서 온 사건 ---------- */
function onEvent(e, S) {
  scene.handle(e, S);
  switch (e.type) {
    case 'land': if (e.impact > 9) sfx('land'); break;
    case 'slide': if (e.dive) sfx('slide'); break;
    case 'shard': sfx('shard'); break;
    case 'item': sfx('item'); UI.pop(e.item === 'heal' ? '불소 회복 +1' : ITEM_NAMES[e.item], 'item'); break;
    case 'near': sfx('near'); UI.pop('아슬아슬!', 'near'); break;
    case 'shieldBreak': sfx('shieldBreak'); UI.pop('보호막이 막았습니다', 'item'); if (!reduced) { timeScale = 0.35; slowT = 0.16; } break;
    case 'powerEnd': break;
    case 'section': {
      const s = SECTIONS[e.index]; scene.setSection(e.index); sfx('section');
      UI.card('section', 'SECTION ' + String(e.index + 1).padStart(2, '0') + ' · ' + s.en, s.name, e.index === 3 ? '30초 돌파 — 치아 전설' : '', 1700);
      break;
    }
    case 'hit':
      sfx('hit'); UI.hurt(e.dmg > 1);
      if (!reduced && !S.dead) { timeScale = 0.28; slowT = 0.24; }
      if (navigator.vibrate) try { navigator.vibrate(e.dmg > 1 ? [60, 40, 60] : 60); } catch (err) { /* 무시 */ }
      break;
    case 'dead': finish(S); break;
  }
}

function finish(S) {
  mode = 'ending'; endT = 0; timeScale = reduced ? 1 : 0.22;
  scene.setMode('over'); $('r2-stage').classList.add('is-over');
  sfx('over');
  if (navigator.vibrate) try { navigator.vibrate([200, 100, 200, 100, 200]); } catch (err) { /* 무시 */ }
  const fixed = S.t.toFixed(1), sec = parseFloat(fixed), grade = gradeOf(sec);   // 화면에 보이는 0.1초 단위 값으로 등급·해금·전송을 맞춘다
  const before = save.bestTime, run = applyRun(before, sec);
  save.bestTime = run.bestTime; saveUnlocks(save.bestTime, save.selectedChar);
  lastResult = { time: fixed, sec, grade: grade.name, emoji: grade.emoji, gradeObj: grade };
  const view = { time: fixed, sec, grade, section: S.section, shards: S.shards, near: S.near, dodged: S.dodged, bestTime: save.bestTime, newBest: sec > before && before > 0, unlocked: run.unlocked };
  UI.renderResult(view, portraits);
  UI.card('end', 'RUN OVER', fixed, '초 생존', 1500);
  postResult(parseFloat(fixed), grade.name).then((d) => { UI.paintRank(d); }).catch((err) => { console.log('Score save failed:', err && err.message); });
  track.over(parseFloat(fixed), grade.name, { dodge_count: S.dodged, item_count: S.items, best_time: save.bestTime });
  if (run.unlocked.length) setTimeout(() => sfx('unlock'), 1700);
}

/* ---------- 매 장면 ---------- */
function frame(now) {
  requestAnimationFrame(frame);
  let real = Math.min(0.1, (now - prev) / 1000); prev = now;
  if (real <= 0) return;
  if (lost) return;
  if (paused) {
    if (countN > 0) {                                           // 다시 시작 전 셋 세기
      countT += real;
      if (countT >= 0.52) { countT = 0; countN--; if (countN > 0) { UI.card('count', '', String(countN), '', 520); sfx('count'); } else { paused = false; sfx('go'); } }
    }
    scene.render();
    return;
  }
  if (mode === 'menu' && window.scrollY > window.innerHeight * 0.92) return;   // 읽을 거리를 보는 동안에는 3D 를 쉬게 한다
  if (slowT > 0) { slowT -= real; if (slowT <= 0) timeScale = 1; }
  let dt = real * timeScale;
  if (mode === 'intro') {
    intro += real / 1.15;
    if (intro >= 1) { intro = 1; beginRun(); }
  }
  if (mode === 'play' && sim) {
    if (bot) botStep(sim, 1);
    if (godmode) { sim.state.hp = C.HP; }
    sim.step(dt);
    const S = sim.state, evs = S.events.splice(0);
    for (let i = 0; i < evs.length; i++) onEvent(evs[i], S);
    UI.paintHud(S);
    if (!perf.done && S.t > 1.5) {                              // 느린 기기는 낮은 품질로 한 번 내린다
      perf.n++; perf.sum += real;
      if (perf.n >= 100) { perf.done = true; if (perf.sum / perf.n > 0.03 && scene.quality === 'high' && !qualityFixed()) { scene.setQuality('low'); paintQuality(); } }
    }
  } else if (mode === 'ending') {
    endT += real; timeScale = Math.min(1, timeScale + real * 0.5);
    if (endT > (reduced ? 0.9 : 1.6)) { mode = 'result'; UI.clearCard(); UI.show('result'); $('r2-result').scrollTop = 0; const f = $('r2-retry'); if (f) f.focus({ preventScroll: true }); }
  }
  scene.update(real, dt, sim ? sim.state : null, intro);
  scene.render();
}

boot();
