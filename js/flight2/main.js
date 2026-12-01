/* ============================================================
 * 치석 플라이트 2 — 진입점: 화면 흐름 · 입력 · 한 프레임
 * 규칙은 sim.js, 그림은 scene.js, 글자·단추는 ui.js.
 * ============================================================ */
import { Stage } from './scene.js';
import { createSim } from './sim.js';
import * as UI from './ui.js';
import { loadSave, save, loadPrefs, savePrefs, track, postResult, shareKakao, shareLink } from './store.js';
import { sfx, music, setMuted, isMuted } from './audio.js';
import { SECTORS, ITEMS, gradeOf } from './data.js';

const $ = UI.$;
const qs = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const stageEl = $('fl-stage'), gl = $('fl-gl');

let prefs = loadPrefs(), sv = loadSave();
let scene = null, sim = null;
let mode = 'loading';            // loading | start | play | dying | result
let paused = false, lost = false, inView = true, raf = 0, prev = 0;
let timeScale = 1, slowT = 0, endToken = 0, lastResult = null, seedN = (Date.now() % 100000) | 0;
const input = { tx: null, ty: null, kx: 0, ky: 0 };
const keys = {};
const perf = { n: 0, sum: 0, done: false };
let auto = null, god = false;    // 개발 확인용 자동 조종·무적

const isMobile = () => coarse || window.innerWidth < 768;      // 옛 게임과 같은 기준(폭 768 미만) + 터치 기기
const qualityFixed = () => !!qs.get('q') || prefs.quality === 'high' || prefs.quality === 'low';
function initialQuality() {
  const q = qs.get('q'); if (q === 'high' || q === 'low') return q;
  if (prefs.quality === 'high' || prefs.quality === 'low') return prefs.quality;
  return (navigator.hardwareConcurrency || 8) <= 4 && coarse ? 'low' : 'high';
}
function paintQuality() { $('fl-quality-label').textContent = scene && scene.quality === 'high' ? '높음' : '낮음'; }

// ---------- 시작 ----------
function boot() {
  UI.init();
  setMuted(prefs.sound !== true); UI.paintSound(!isMuted());
  UI.paintBest(sv);
  try {
    // 먼저 조용히 확인한다(three.js 가 콘솔에 오류를 쏟지 않게)
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) throw new Error('no webgl2');
    const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    scene = new Stage({ canvas: gl, quality: initialQuality(), reduced });
  } catch (e) {
    $('fl-loading').hidden = true; $('fl-start').hidden = true; $('fl-nogl').hidden = false; mode = 'nogl';
    return;
  }
  paintQuality();
  scene.resize(); scene.update(null, 0.016); scene.render(0.016);
  bind();
  mode = 'start';
  $('fl-go').disabled = false;
  $('fl-start').classList.add('is-in');
  const ld = $('fl-loading'); ld.classList.add('is-out'); setTimeout(() => { ld.hidden = true; }, 750);
  prev = performance.now(); raf = requestAnimationFrame(frame);
  devHook();
}

function lock(on) {
  document.documentElement.classList.toggle('fl-lock', on);
  if (on) window.scrollTo(0, 0);
  requestAnimationFrame(onResize);
}
function show(id) { ['fl-start', 'fl-play', 'fl-result'].forEach((k) => { $(k).hidden = k !== id; }); }

function startGame() {
  endToken++;
  const again = !!lastResult;
  lock(true);
  const b = scene.resize();
  sim = createSim({ seed: ++seedN * 7919 + 13, mobile: isMobile(), ax: b.ax, ay: b.ay });
  input.tx = null; input.ty = null; input.kx = 0; input.ky = 0;
  scene.reset(); scene.setSector(0, true); scene.setMode('play');
  UI.resetHud(); UI.hud(sim.state);
  show('fl-play'); stageEl.className = 'is-play';
  mode = 'play'; paused = false; timeScale = 1; slowT = 0; prev = performance.now();
  UI.tip(coarse ? '화면을 누른 채 끌어서 이동 · 탄은 자동 발사' : '마우스 또는 WASD 로 이동 · E 충격파');
  sfx('go'); music(true);
  if (navigator.vibrate) navigator.vibrate(50);
  // 분석: 옛 게임과 같은 시점(시작 / 다시 시작)
  track.start();
  if (again) track.restart(lastResult.score);
  save({ plays: (sv.plays || 0) + 1 }); sv = loadSave();
}

function goHome() {
  endToken++;
  mode = 'start'; paused = false; sim = null;
  scene.reset(); scene.setSector(0, false); scene.setMode('attract');
  show('fl-start'); stageEl.className = ''; lock(false); music(false);
  UI.paintBest(sv);
  ['fl-pause', 'fl-howto'].forEach((k) => { $(k).hidden = true; });
}

// ---------- 일시정지 ----------
function setPaused(p, msg) {
  if (mode !== 'play') return;
  paused = p; $('fl-pause').hidden = !p;
  if (p) { $('fl-pause-msg').textContent = msg || '숨 고르고 다시 날아오르세요.'; music(false); for (const k in keys) keys[k] = false; }
  else { prev = performance.now(); if (!lost) music(true); }
}

// ---------- 끝 ----------
function onOver() {
  const s = sim.state, token = ++endToken;
  mode = 'dying'; music(false); sfx('over');
  scene.setMode('over'); scene.crash();
  if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]);
  UI.bars(false);
  const score = Math.floor(s.score), grade = gradeOf(score), sec = Math.floor(s.t);
  const isBest = score > (sv.best || 0);
  if (isBest) { save({ best: score, bestGrade: grade.name }); sv = loadSave(); }
  lastResult = { score, grade: grade.name };
  window._flightResult = lastResult;      // 옛 페이지가 두던 자리(다른 스크립트가 읽을 수 있게 유지)
  const r = { score, grade, sec, maxCombo: s.maxCombo, dodge: s.dodge, items: s.itemCount, kills: s.kills, bosses: s.bossCount, sector: s.sector, loop: s.loop, isBest, best: sv.best || score };
  // 분석·점수 저장: 옛 게임과 같은 시점(게임 오버 직후)·같은 형식
  track.over(score, grade.name, sec, { max_combo: s.maxCombo, dodge_count: s.dodge, item_count: s.itemCount, kill_count: s.kills, missile_level: s.power > 0 ? 3 : 1 });
  const posted = postResult(score, grade.name).catch(() => null);
  setTimeout(() => {
    if (token !== endToken) return;
    mode = 'result'; show('fl-result'); stageEl.className = 'is-result'; lock(true);
    UI.result(r, reduced);
    posted.then((data) => { if (token === endToken) UI.ranking(data); });
  }, reduced ? 900 : 2100);
}

// ---------- 규칙 사건 → 소리·글자 ----------
function onEvents(evs) {
  const s = sim.state;
  for (const e of evs) {
    switch (e.type) {
      case 'fire': sfx('shot', 0.1); break;
      case 'hit': sfx('hit', 0.06); break;
      case 'kill': {
        sfx(e.kind === 'soda' ? 'big' : 'kill', 0.05);
        const p = scene.project(e.x, e.y, e.z); if (p.ok) UI.pop(p.x, p.y, '+' + e.score, e.score >= 150 ? 'is-gold' : '');
        break;
      }
      case 'shieldKill': { const p = scene.project(e.x, e.y, 0); UI.pop(p.x, p.y - 30, '+' + e.score, 'is-mint'); sfx('kill'); break; }
      case 'near': { const p = scene.project(e.x, e.y, 0); UI.pop(p.x, p.y - 56, '+' + e.score + '<small>아슬아슬!</small>', 'is-gold'); sfx('near'); break; }
      case 'mult': if (e.fresh) { UI.toast('콤보 ' + e.combo + ' — 점수 ×1.5 배율!', 'is-good'); sfx('mult'); } break;
      case 'hurt': {
        const el = $('fl-hurt'); el.classList.remove('is-on'); void el.offsetWidth; el.classList.add('is-on');
        sfx('hurt'); if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        slow(0.35, 0.16);
        break;
      }
      case 'item': {
        const p = scene.project(e.x, e.y, 0); UI.pop(p.x, p.y - 40, '+' + e.score, 'is-mint');
        UI.toast(ITEMS[e.kind].name + ' — ' + ITEMS[e.kind].desc + '!', 'is-mint');
        sfx(e.kind === 'fluoride' ? 'heal' : e.kind === 'floss' ? 'wipe' : 'item');
        if (e.kind === 'floss') UI.flash('fl-flash', '', p.x, p.y);
        if (navigator.vibrate) navigator.vibrate(30);
        break;
      }
      case 'pulse': {
        const p = scene.project(e.x, e.y, 0); UI.flash('fl-flash', '', p.x, p.y);
        sfx('pulse'); slow(0.2, 0.14); if (navigator.vibrate) navigator.vibrate(60);
        break;
      }
      case 'pulseReady': sfx('ready'); break;
      case 'warn': UI.bars(true); UI.card('WARNING', e.name, SECTORS[s.sector].boss.en, true, 2.7); sfx('warn'); break;
      case 'bossIn': sfx('boss'); break;
      case 'bossReady': UI.bars(false); break;
      case 'bossHit': sfx('bossHit', 0.07); break;
      case 'bossDown': {
        UI.flash('fl-flash', 'is-gold'); sfx('bossDown'); slow(0.18, 0.55);
        const p = scene.project(e.x, e.y, e.z); UI.pop(p.x, p.y, '+' + e.score, 'is-gold is-big');
        UI.toast(e.name + ' 격파!', 'is-good', 2400);
        if (navigator.vibrate) navigator.vibrate([60, 40, 160]);
        break;
      }
      case 'sector': {
        const d = SECTORS[e.index];
        scene.setSector(e.index, e.first && e.loop === 0);
        UI.card('SECTOR 0' + d.id + (e.loop ? ' · LOOP ' + (e.loop + 1) : ''), d.name, d.en, false, e.first ? 2.2 : 2.8);
        if (!e.first) sfx('sector');
        break;
      }
      case 'over': onOver(); break;
      default: break;
    }
  }
}
function slow(scale, sec) { if (reduced) return; timeScale = scale; slowT = sec; }

// ---------- 한 프레임 ----------
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000)); prev = now;
  if (lost || document.hidden) return;
  if (mode === 'play' && paused) return;
  if ((mode === 'start' || mode === 'result') && !inView) return;
  if (mode === 'play') {
    if (slowT > 0) { slowT -= dt; if (slowT <= 0) timeScale = 1; }
    input.kx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0); input.ky = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
    if (auto) auto(sim, input);
    if (god) sim.state.hp = sim.state.maxHp;
    sim.step(dt * timeScale, input);
    const evs = sim.state.events.splice(0);
    scene.handle(evs);
    if (mode === 'play') UI.hud(sim.state);
    onEvents(evs);
    // 느린 기기면 한 번 화면을 가볍게 바꾼다
    if (!perf.done && !qualityFixed()) {
      perf.n++; if (perf.n > 60) perf.sum += dt;
      if (perf.n === 240) { perf.done = true; if (perf.sum / 180 > 0.036 && scene.quality === 'high') { scene.setQuality('low'); paintQuality(); UI.toast('기기에 맞춰 화면을 가볍게 바꿨습니다.'); } }
    }
  }
  scene.update(sim ? sim.state : null, dt);
  scene.render(dt);
}

function onResize() {
  if (!scene) return;
  const b = scene.resize();
  if (sim) sim.setBounds(b.ax, b.ay);
}

// ---------- 입력 ----------
const KEYMAP = { ArrowLeft: 'left', a: 'left', A: 'left', 'ㅁ': 'left', ArrowRight: 'right', d: 'right', D: 'right', 'ㅇ': 'right', ArrowUp: 'up', w: 'up', W: 'up', 'ㅈ': 'up', ArrowDown: 'down', s: 'down', S: 'down', 'ㄴ': 'down' };
function pulse() { if (mode === 'play' && !paused && sim) sim.firePulse(); }
function aim(e) {
  const touch = e.pointerType === 'touch';
  const p = scene.screenToPlane(e.clientX, e.clientY - (touch ? 64 : 0));     // 손가락에 가리지 않게 위로
  input.tx = p.x; input.ty = p.y;
}
function bind() {
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 250));
  new IntersectionObserver((en) => { inView = en[0].isIntersecting; prev = performance.now(); }, { threshold: 0.02 }).observe(stageEl);

  // 화면 끌기·마우스
  stageEl.addEventListener('pointerdown', (e) => {
    if (mode !== 'play' || paused || e.target.closest('button,a')) return;
    if (e.pointerType === 'touch') e.preventDefault();
    aim(e);
  });
  stageEl.addEventListener('pointermove', (e) => {
    if (mode !== 'play' || paused) return;
    if (e.pointerType === 'touch' && e.target.closest('button,a')) return;
    aim(e);
  });
  gl.addEventListener('touchstart', (e) => { if (mode === 'play') e.preventDefault(); }, { passive: false });
  gl.addEventListener('touchmove', (e) => { if (mode === 'play') e.preventDefault(); }, { passive: false });
  stageEl.addEventListener('contextmenu', (e) => { if (mode === 'play') e.preventDefault(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('fl-howto').hidden) { closeHowto(); return; }
      if (mode === 'play') setPaused(!paused);
      return;
    }
    if (e.target.closest && e.target.closest('input,textarea')) return;
    if (mode !== 'play') return;
    if (e.key === 'p' || e.key === 'P' || e.key === 'ㅔ') { setPaused(!paused); return; }
    if (paused) return;
    const k = KEYMAP[e.key];
    if (k) { keys[k] = true; input.tx = null; e.preventDefault(); return; }
    if (e.key === ' ' || e.code === 'Space' || e.key === 'e' || e.key === 'E' || e.key === 'ㄷ') { e.preventDefault(); if (!e.repeat) pulse(); }
  });
  document.addEventListener('keyup', (e) => { const k = KEYMAP[e.key]; if (k) keys[k] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  // 탭이 가려지면 멈춘다
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play' && !paused) setPaused(true, '화면이 가려져 잠시 멈췄습니다.'); } else prev = performance.now(); });

  // 그래픽 연결이 끊겼을 때
  gl.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); lost = true; stageEl.classList.add('is-lost');
    if (mode === 'play') { paused = false; setPaused(true, '그래픽 연결이 끊겨 잠시 멈췄습니다. 잠시 뒤 계속하기를 눌러 주세요.'); }
  });
  gl.addEventListener('webglcontextrestored', () => {
    try { scene._buildEnvMap(); scene.setQuality(scene.quality); scene.applyEnv(); } catch (err) { /* 다음 프레임에 다시 시도된다 */ }
    lost = false; stageEl.classList.remove('is-lost'); prev = performance.now();
    if (mode === 'play') $('fl-pause-msg').textContent = '그래픽이 돌아왔습니다. 계속하기를 눌러 주세요.';
  });

  // 단추
  $('fl-go').addEventListener('click', () => { sfx('click'); if (!sv.howto) openHowto(true); else startGame(); });
  $('fl-howto-ok').addEventListener('click', () => { const start = howtoStart; closeHowto(); if (start) startGame(); });
  $('fl-pause-btn').addEventListener('click', () => { sfx('click'); setPaused(true); });
  $('fl-resume').addEventListener('click', () => { if (lost) return; sfx('click'); setPaused(false); });
  $('fl-restart').addEventListener('click', () => { $('fl-pause').hidden = true; startGame(); });
  $('fl-quit').addEventListener('click', goHome);
  $('fl-retry').addEventListener('click', startGame);
  $('fl-home').addEventListener('click', goHome);
  $('fl-pulse').addEventListener('click', pulse);
  $('fl-pulse').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('fl-quality').addEventListener('click', () => {
    const q = scene.quality === 'high' ? 'low' : 'high';
    prefs = savePrefs({ quality: q }); scene.setQuality(q); paintQuality(); onResize(); scene.render(0); sfx('click');
  });
  $('fl-share-kakao').addEventListener('click', async () => { if (!lastResult) return; const how = await shareKakao(lastResult); if (how === 'copied') resToast('fl-share-kakao', '공유 글을 복사했어요'); });
  $('fl-share-link').addEventListener('click', async () => { if (!lastResult) return; const how = await shareLink(lastResult); if (how === 'copied') resToast('fl-share-link', '링크를 복사했어요'); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act],[data-close]'); if (!b) return;
    if (b.hasAttribute('data-close')) { closeHowto(); return; }
    const act = b.getAttribute('data-act');
    if (act === 'sound') {
      const on = isMuted(); setMuted(!on); prefs = savePrefs({ sound: on }); UI.paintSound(on);
      if (on) { sfx('click'); if (mode === 'play' && !paused) music(true); }
    } else if (act === 'howto') openHowto(false);
  });
  document.querySelector('.fl-foot a').addEventListener('click', (e) => { e.preventDefault(); $('fl-about').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); });
}
function resToast(id, text) {
  const b = $(id), old = b.lastChild.textContent; b.lastChild.textContent = text; b.disabled = true;
  setTimeout(() => { b.lastChild.textContent = old; b.disabled = false; }, 1800);
}
let howtoStart = false;
function openHowto(thenStart) {
  howtoStart = thenStart;
  $('fl-howto-ok').firstChild.textContent = thenStart ? '비행 시작하기' : '확인';
  $('fl-howto-ok').lastElementChild.hidden = !thenStart;
  $('fl-howto').hidden = false; $('fl-howto-ok').focus({ preventScroll: true });
  if (!sv.howto) { save({ howto: 1 }); sv = loadSave(); }
}
function closeHowto() { $('fl-howto').hidden = true; howtoStart = false; if (mode === 'play' && paused) prev = performance.now(); }

// ---------- 개발 확인용 훅 — 로컬 주소에서만, 주소에 fl2debug=1 이 있을 때만 생긴다 ----------
function devHook() {
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || qs.get('fl2debug') !== '1') return;
  const bot = (m, inp) => {
    const s = m.state; let fx = 0, fy = 0, gx = s.px, gy = s.py;
    for (const e of s.enemies) {
      const eta = e.z / e.vz; if (eta > 0.9 || e.z < -1) continue;
      const dx = s.px - (e.x + e.vx * eta), dy = s.py - (e.y + e.vy * eta), d = Math.hypot(dx, dy) || 0.01, safe = e.r + 2.2;
      if (d < safe + 2) { const w = (safe + 2 - d) / (eta + 0.15); fx += dx / d * w; fy += dy / d * w; }
    }
    const it = s.items.find((x) => x.z < 70);
    if (it) { gx = it.x; gy = it.y; } else if (s.boss && !s.boss.entering) { gx = s.boss.x; gy = s.boss.y; }
    else { let best = null; for (const e of s.enemies) if (e.z > 30 && (!best || e.z < best.z)) best = e; if (best) { gx = best.x; gy = best.y; } }
    inp.tx = gx + fx * 2.4; inp.ty = gy + fy * 2.4;
  };
  window.__fl2 = {
    get sim() { return sim; }, get scene() { return scene; }, get mode() { return mode; }, get paused() { return paused; },
    state() { const s = sim && sim.state; return s ? { t: s.t, score: Math.floor(s.score), hp: s.hp, combo: s.combo, mult: s.mult, phase: s.phase, sector: s.sector, loop: s.loop, pulse: s.pulse, enemies: s.enemies.length, shots: s.shots.length, items: s.items.length, boss: s.boss ? { hp: s.boss.hp, max: s.boss.maxHp, entering: s.boss.entering } : null, px: s.px, py: s.py, ax: s.ax, ay: s.ay, kills: s.kills, dodge: s.dodge, itemCount: s.itemCount, power: s.power, shield: s.shield, over: s.over } : null; },
    start: startGame, home: goHome,
    auto(on) { auto = on ? bot : null; },
    god(on) { god = !!on; },
    toBoss() { sim._toBoss(); },
    jump(sector, loop = 0) { const s = sim.state; s.sector = sector; s.loop = loop; s.sectorT = 0; s.phase = 'cruise'; s.boss = null; s.enemies.length = 0; scene.setSector(sector, true); },
    spawn(type, x, y, z) { return sim._spawn(type, x, y, z, 1); },
    give(type) { sim._item(type, sim.state.px, sim.state.py, 6); },
    hurt(n) { sim._hurt(n); },
    // 화면 없이 규칙만 n초 돌린다(느린 환경에서 장면을 빨리 만들 때)
    skip(sec) { for (let t = 0; t < sec && !sim.state.over; t += 1 / 30) { if (auto) auto(sim, input); if (god) sim.state.hp = 3; sim.step(1 / 30, input); const ev = sim.state.events.splice(0); scene.handle(ev); onEvents(ev.filter((e) => e.type === 'sector' || e.type === 'over' || e.type === 'warn' || e.type === 'bossReady')); } UI.hud(sim.state); },
    lose() { const x = gl.getContext('webgl2').getExtension('WEBGL_lose_context'); x.loseContext(); return x; }
  };
}

boot();
