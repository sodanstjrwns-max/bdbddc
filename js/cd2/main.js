/* ============================================================
 * 충치 디펜스 2 — 진입점
 * 규칙(sim) · 3D 전장(scene) · 화면(ui) · 소리(audio) · 저장/점수/분석(store)을 잇는다.
 * ============================================================ */
import { Stage3D } from './scene.js';
import { createSim } from './sim.js';
import * as UI from './ui.js';
import { loadSave, save, isUnlocked, loadPrefs, savePrefs, track, fetchBoard, submitScore } from './store.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { STAGES, TOWERS, TOWER_ORDER, COPY, rankOf } from './data.js';

const $ = UI.$;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const qs = new URLSearchParams(location.search);
const pad2 = (n) => String(n).padStart(2, '0');

let prefs = loadPrefs();
let scene = null, sim = null;
let mode = 'boot';              // boot · menu · play · ending · result
let paused = false, speed = 1, focusT = 0, dirty = true, lost = false;
let selStage = 1, selSpot = -1, selTower = null, lastType = null;
let lastResult = null, submitted = false, myScoreId = null, endToken = 0, pendingStart = false;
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
function paintQuality() { $('cd2-quality-label').textContent = scene && scene.quality === 'high' ? '높음' : '낮음'; }

/* ---------- 시작 ---------- */
function boot() {
  UI.initIcons(); UI.renderHowto(); UI.paintSound(true);
  try {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('no webgl');
    scene = new Stage3D({ gl: $('cd2-gl'), fx2d: $('cd2-fx2d'), quality: initialQuality(), reduced });
  } catch (err) {
    console.warn('[cd2] WebGL 을 쓸 수 없습니다:', err && err.message);
    $('cd2-loading').hidden = true; $('cd2-nogl').hidden = false; $('cd2-nogl').classList.add('is-on');
    return;
  }
  const sv = loadSave();
  for (let i = STAGES.length; i >= 1; i--) if (isUnlocked(sv, i)) { selStage = i; break; }
  if (sv.clear3) selStage = 1;
  buildStage(selStage);
  bind();
  toMenu(true);
  paintQuality();
  requestAnimationFrame((t) => { prev = t; requestAnimationFrame(frame); });
  setTimeout(() => { $('cd2-loading').classList.add('is-out'); setTimeout(() => { $('cd2-loading').hidden = true; }, 600); }, 250);
}

function buildStage(id) {
  const s = createSim(id);          // 길·자리 좌표만 빌려 쓴다
  scene.setStage(STAGES[id - 1], s.state.paths, s.state.spots, s.state.base);
}

function toMenu(first) {
  mode = 'menu'; paused = false; sim = null; endToken++;
  scene.clearUnits(); scene.setLift(0); scene.setMode('attract', 1.3);
  if (first) scene.snapCamera();
  $('cd2-stage').classList.remove('is-lost');
  UI.clearCard(); UI.dock.close();
  UI.renderStages(loadSave(), selStage, pickStage);
  UI.show('start');
}
function pickStage(id) {
  if (id === selStage) return;
  selStage = id; sfx('click');
  const st = $('cd2-stage'); st.classList.add('is-swap');
  setTimeout(() => { buildStage(id); scene.setMode('attract'); scene.snapCamera(); st.classList.remove('is-swap'); }, 220);
  UI.renderStages(loadSave(), selStage, pickStage);
}

function start(stageId) {
  endToken++;
  selStage = stageId; speed = 1; paused = false; focusT = 0; selSpot = -1; selTower = null; lastResult = null; submitted = false; myScoreId = null;
  perf = { n: 0, sum: 0, done: false };
  if (!scene.stageDef || scene.stageDef.id !== stageId) buildStage(stageId);
  scene.clearUnits(); scene.setLift(0);
  $('cd2-stage').classList.remove('is-lost');
  sim = createSim(stageId, { seed: (Date.now() ^ (Math.random() * 1e9)) | 0 });
  mode = 'play';
  UI.resetHud(); UI.dock.close(); UI.show('play');
  measureSafe();
  scene.setMode('play', 1.25); scene.setHint(true);
  const st = STAGES[stageId - 1];
  UI.card({ k: `STAGE ${pad2(stageId)} · ${st.en}`, t: st.name, s: st.clearTip, kind: 'stage', dur: 2600 });
  track('game_start', { stage: stageId });
  sfx('wave');
}

function measureSafe() {
  if (!scene || mode === 'menu') return;
  const top = $('cd2-hud-top').getBoundingClientRect(), bot = $('cd2-hud-bottom').getBoundingClientRect(), H = window.innerHeight;
  // 가로로 돌린 휴대폰: 아래 단추들이 양 구석에 있으니 전장을 화면 가득 쓴다. 패널이 열리면 오른쪽을 비운다.
  if (H <= 520) { scene.setSafe({ t: Math.round(top.bottom + 4), b: 14, l: 6, r: UI.dock.mode ? Math.round($('cd2-dock').getBoundingClientRect().width + 16) : 6 }); return; }
  scene.setSafe({ t: Math.round(top.bottom + 14), b: Math.round(Math.max(0, H - bot.top) + 10), l: 6, r: 6 });
}

/* ---------- 매 프레임 ---------- */
let prev = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0, (now - prev) / 1000)); prev = now;
  if (lost || mode === 'boot') return;
  if (mode === 'play' && paused) { if (dirty) { dirty = false; scene.render(0, sim.state); } return; }
  let sdt = dt;
  if (mode === 'play') {
    if (focusT > 0) { focusT -= dt; if (focusT <= 0) scene.setMode('play', 2.2); }
    sdt = dt * speed;
    let left = sdt;
    while (left > 1e-6 && mode === 'play') { const h = Math.min(1 / 45, left); sim.step(h, h / speed); left -= h; drain(); }
    if (mode === 'play') {
      UI.updateHud(sim, speed, false);
      refreshDock();
      if (!perf.done && !qualityFixed()) {
        perf.n++; if (perf.n > 60) perf.sum += dt;
        if (perf.n === 240) { perf.done = true; if (perf.sum / 180 > 0.036 && scene.quality === 'high') { scene.setQuality('low'); paintQuality(); UI.toast('기기에 맞춰 화면을 가볍게 바꿨습니다.', 'info'); } }
      }
    }
  }
  if (sim) scene.sync(sim.state, mode === 'play' ? sdt : dt);
  scene.render(dt, sim ? sim.state : null);
}

function drain() {
  const S = sim.state, evs = S.events.splice(0);
  for (const ev of evs) {
    scene.handle(ev, S);
    switch (ev.t) {
      case 'toast': UI.toast(ev.msg, ev.cls); break;
      case 'waveStart':
        track('wave_start', { stage: S.stage, wave: ev.wave });
        scene.setHint(false);
        if (ev.boss) {
          UI.card({ k: 'BOSS · ' + ev.boss.en, t: ev.boss.name, s: ev.boss.intro, kind: 'boss', dur: 3200 });
          const p = scene.portals[0];
          if (p && !reduced) { scene.focusOn(p.x, p.z + 2.5, { zoom: scene.portrait ? 0.62 : 0.55 }); focusT = 3.0; closeDock(); }
          sfx('boss');
        } else {
          UI.card({ k: ev.weakened ? 'WAVE · 양치 효과로 세균 약화' : 'WAVE', t: pad2(ev.wave), s: '', kind: 'wave', dur: 1300 });
          sfx('wave');
        }
        if (ev.bonus) UI.toast(`일찍 불렀습니다 · 보너스 +${ev.bonus}`, 'good');
        break;
      case 'waveClear':
        track('wave_clear', { stage: S.stage, wave: ev.wave, gold: Math.floor(S.gold) });
        if (!ev.last) UI.toast(`웨이브 ${ev.wave}/${S.totalWaves} 방어 · +${ev.gold}` + (ev.healed ? ' · 성채 HP +1' : ''), 'good');
        if (ev.charged) UI.toast('양치 타임 충전 완료', 'good');
        sfx('clearWave');
        break;
      case 'kill': sfx(ev.e.boss ? 'bossDown' : 'kill', ev.e.boss ? 0 : 0.05); break;
      case 'leak': sfx('leak'); hurtFlash(); break;
      case 'fire': if (ev.kind !== 'aura') sfx(ev.kind, 0.07); break;
      case 'income': sfx('coin', 0.2); break;
      case 'build': sfx('build'); break;
      case 'upgrade': sfx('upgrade'); break;
      case 'sell': sfx('sell'); break;
      case 'acidShot': sfx('acid', 0.15); break;
      case 'brush':
        track('brush_time', { stage: S.stage, wave: S.waveIdx + 1, full: ev.full ? 1 : 0 });
        UI.card({ k: 'ULTIMATE', t: '양치 타임', s: ev.full ? '다음 웨이브의 세균이 약해집니다' + (ev.cleansed ? ' · 잠식된 자리 정화' : '') : '전장을 쓸어냅니다', kind: 'ult', dur: 1700 });
        sfx('brush');
        break;
      case 'over': finish(false); break;
      case 'clear': finish(true); break;
    }
  }
}

function hurtFlash() { const h = $('cd2-hurt'); h.classList.remove('is-on'); void h.offsetWidth; h.classList.add('is-on'); }

/* ---------- 승패 ---------- */
function finish(win) {
  if (mode !== 'play') return;
  mode = 'ending';
  const r = sim.result(), st = STAGES[r.stage - 1], token = ++endToken;
  lastResult = r;
  closeDock(); UI.updateHud(sim, speed, true);
  const sv = loadSave(), patch = {};
  if (win) patch['clear' + r.stage] = true;
  if (r.score > (sv['best' + r.stage] || 0)) patch['best' + r.stage] = r.score;
  if (Object.keys(patch).length) save(patch);
  scene.setMode(win ? 'win' : 'lose', 1.1);
  if (!win) $('cd2-stage').classList.add('is-lost');
  UI.card({ k: `STAGE ${pad2(r.stage)} · ${st.en}`, t: win ? '사수 완료' : '충치 발생', s: win ? COPY.clear.title : COPY.gameOver.title, kind: 'end', dur: win ? 3000 : 2600 });
  sfx(win ? 'win' : 'lose');
  setTimeout(() => { if (token === endToken) showResult(); }, reduced ? 1400 : (win ? 3000 : 2600));
}
function showResult() {
  const r = lastResult; if (!r) return;
  mode = 'result';
  const sv = loadSave();
  UI.clearCard();
  UI.renderResult(r, sv, r.stage < STAGES.length && isUnlocked(sv, r.stage + 1));
  UI.show('result');
  loadBoard($('cd2-res-lb'), 10);
  track(r.cleared ? 'stage_clear' : 'game_over', { stage: r.stage, wave: r.wave, score: r.score, play_seconds: r.playSeconds });
}

/* ---------- 순위 ---------- */
async function loadBoard(listEl, limit) {
  UI.renderBoard(listEl, 'loading');
  try {
    const data = await fetchBoard();
    UI.renderBoard(listEl, data, myScoreId, limit);
    return data;
  } catch (e) { UI.renderBoard(listEl, null); return null; }
}
async function openBoard() {
  UI.openModal('cd2-board');
  const data = await loadBoard($('cd2-board-list'), 50);
  if (data && data.week) $('cd2-board-k').textContent = `WEEKLY RANKING · ${data.week} · ${Number(data.total_players || 0).toLocaleString('ko-KR')}명`;
}
async function onSubmitScore(e) {
  e.preventDefault();
  const r = lastResult; if (!r || submitted) return;
  const nick = $('cd2-nick').value.trim().slice(0, 10) || '익명의 수호자';
  const btn = $('cd2-nick-submit'), msg = $('cd2-nick-msg');
  save({ nick });
  btn.disabled = true; btn.textContent = '등록 중';
  try {
    const data = await submitScore({ nickname: nick, score: r.score, stage: r.stage, wave: r.wave, cleared: r.cleared, rank_name: rankOf(r.score).name });
    if (!data || !data.success) throw new Error('fail');
    submitted = true; myScoreId = data.id;
    btn.textContent = '등록 완료'; $('cd2-nick').disabled = true;
    msg.textContent = `전체 ${Number(data.total_players).toLocaleString('ko-KR')}명 중 상위 ${data.top_percent}%`; msg.classList.add('is-done');
    loadBoard($('cd2-res-lb'), 10);
  } catch (err) {
    btn.disabled = false; btn.textContent = '다시 시도';
    msg.textContent = '등록하지 못했습니다. 잠시 뒤 다시 눌러 주세요.';
  }
}

/* ---------- 공유 ---------- */
const URL_SHARE = 'https://bdbddc.com/game/cavity-defense';
function shareText() {
  const r = lastResult || { score: 0 };
  return `충치 디펜스 — ${r.score.toLocaleString('ko-KR')}점 · ${rankOf(r.score).name} 달성!\n입속 전장, 너도 지켜볼래?`;
}
function shareNative() {
  const text = shareText();
  if (navigator.share) navigator.share({ title: '충치 디펜스', text, url: URL_SHARE }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(text + '\n' + URL_SHARE).then(() => alert('결과가 복사되었습니다. 붙여넣기로 공유하세요.')).catch(() => {});
}
function shareKakao() {
  track('share_click', { channel: 'kakao' });
  try {
    const K = window.Kakao;
    if (!K.isInitialized()) K.init('c5e7b6f82aaa722b63b2fb6e42cec872');
    const r = lastResult || { score: 0 }, link = { mobileWebUrl: URL_SHARE, webUrl: URL_SHARE };
    K.Share.sendDefault({
      objectType: 'feed',
      content: { title: `충치 디펜스 — ${r.score.toLocaleString('ko-KR')}점!`, description: `${rankOf(r.score).name} 달성! 입속은 전장이다. 너도 어금니 고지를 지켜봐.`, imageUrl: 'https://bdbddc.com/images/og/reservation.jpg?v=cd1', link },
      buttons: [{ title: '나도 방어하기', link }]
    });
  } catch (e) { shareNative(); }
}

/* ---------- 패널(설치·업그레이드) ---------- */
function closeDock() {
  selSpot = -1; selTower = null;
  if (scene) { scene.select(-1); scene.setLift(0); }
  const was = UI.dock.close();
  if (was && window.innerHeight <= 520) measureSafe();
  return was;
}
function liftFor(spot) {
  // 패널이 고른 자리를 가리면 전장을 위로 민다
  requestAnimationFrame(() => {
    if (UI.dock.mode == null || !scene) return;
    scene.setLift(0);
    if (window.innerHeight <= 520) { measureSafe(); return; }
    const p = scene.playPose, c = scene.cam;
    const far = Math.abs(c.dist - p.dist) > 1 || Math.abs(c.tz - p.tz) > 1 || Math.abs(c.tx - p.tx) > 1;
    const y = scene.project(spot.x, spot.y, 0.2).y, top = window.innerHeight - UI.dock.height - 12;
    if (!far && y > top - 80) scene.setLift(y - (top - 120));
  });
}
function openBuild(spot) {
  selSpot = spot.id; selTower = null;
  const S = sim.state;
  UI.dock.build(Math.floor(S.gold), lastType, {
    close: () => { sfx('click'); closeDock(); },
    preview: (type) => { sfx('click'); scene.select(spot.id, null, TOWERS[type].levels[0].range); },
    build: (type) => { const r = sim.build(spot.id, type); if (r.ok) { lastType = type; closeDock(); } }
  });
  if (!UI.dock.sel) scene.select(spot.id, null, 0);
  liftFor(spot);
}
function openTower(tw) {
  selTower = tw; selSpot = tw.spot.id;
  const S = sim.state;
  UI.dock.tower(tw, Math.floor(S.gold), sim.sellValue(tw), {
    close: () => { sfx('click'); closeDock(); },
    sell: () => { sim.sell(tw.id); closeDock(); },
    upgrade: () => { if (sim.upgrade(tw.id).ok) openTower(tw); }
  });
  scene.select(tw.spot.id, tw, tw.def.levels[tw.level].range);
  liftFor(tw.spot);
}
function refreshDock() {
  if (UI.dock.mode === 'build') UI.dock.refreshGold(Math.floor(sim.state.gold));
  else if (UI.dock.mode === 'tower' && selTower) {
    const next = selTower.def.levels[selTower.level + 1], key = selTower.level + ':' + (next && sim.state.gold < next.cost ? 1 : 0);
    if (key !== UI.dock.towerKey) openTower(selTower);
  }
}

/* 화면 좌표로 가장 가까운 자리 찾기(타워는 몸통 높이까지 쳐 준다) */
function spotAt(cx, cy) {
  if (!sim || !scene) return null;
  let best = null, bd = 1e9;
  for (const sp of sim.state.spots) {
    const a = scene.project(sp.x, sp.y, 0.15), e = scene.project(sp.x + 22, sp.y, 0.15);
    const thr = Math.max(24, Math.min(46, Math.hypot(e.x - a.x, e.y - a.y) * 1.5));
    let d = Math.hypot(a.x - cx, a.y - cy);
    if (sp.tower) { const b = scene.project(sp.x, sp.y, 1.1); d = Math.min(d, Math.hypot(b.x - cx, b.y - cy)); }
    if (d < thr && d < bd) { bd = d; best = sp; }
  }
  return best;
}
function onTap(cx, cy) {
  if (mode !== 'play' || paused || focusT > 0) return;
  const sp = spotAt(cx, cy);
  if (!sp) { if (UI.dock.mode) { sfx('click'); closeDock(); } return; }
  sfx('click');
  if (sp.tower) { if (selTower === sp.tower) closeDock(); else openTower(sp.tower); }
  else if (sp.corrupted) UI.toast('치주염에 잠식된 타일입니다! 웨이브 사이의 양치 타임으로 정화할 수 있습니다.', 'warn');
  else if (selSpot === sp.id && UI.dock.mode === 'build') closeDock();
  else openBuild(sp);
}

/* ---------- 일시정지 ---------- */
function setPaused(p, msg) {
  if (mode !== 'play') return;
  paused = p; dirty = true;
  $('cd2-pause-msg').textContent = msg || '';
  if (p) UI.openModal('cd2-pause'); else { UI.closeModal('cd2-pause'); prev = performance.now(); }
}

/* ---------- 입력 잇기 ---------- */
function bind() {
  const gl = $('cd2-gl');
  let down = null;
  gl.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  gl.addEventListener('pointerup', (e) => { if (down && down.id === e.pointerId && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12) onTap(e.clientX, e.clientY); down = null; });
  gl.addEventListener('pointercancel', () => { down = null; });
  gl.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || mode !== 'play' || paused) return;
    const sp = spotAt(e.clientX, e.clientY);
    scene.setHover(sp ? sp.id : -1); gl.style.cursor = sp ? 'pointer' : '';
  });
  gl.addEventListener('pointerleave', () => { if (scene) scene.setHover(-1); });
  gl.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); lost = true;
    if (mode === 'play') { paused = true; $('cd2-pause-msg').textContent = '그래픽 연결이 잠시 끊겼습니다. 복구되면 이어서 할 수 있습니다.'; UI.openModal('cd2-pause'); }
  });
  gl.addEventListener('webglcontextrestored', () => {
    try { buildStage(scene.stageDef ? scene.stageDef.id : selStage); scene.setQuality(scene.quality); lost = false; dirty = true; prev = performance.now(); if (mode === 'play') $('cd2-pause-msg').textContent = '그래픽 연결이 복구되었습니다.'; }
    catch (err) { $('cd2-nogl').hidden = false; $('cd2-nogl').classList.add('is-on'); }
  });

  // 시작 화면
  $('cd2-go').addEventListener('click', () => {
    if (!isUnlocked(loadSave(), selStage)) return;
    sfx('click');
    if (!prefs.howtoSeen) { pendingStart = true; $('cd2-howto-ok').textContent = '출격 준비 완료'; UI.openModal('cd2-howto'); }
    else start(selStage);
  });
  document.querySelectorAll('[data-act="howto"]').forEach((b) => b.addEventListener('click', () => { sfx('click'); pendingStart = false; $('cd2-howto-ok').textContent = '확인'; UI.openModal('cd2-howto'); }));
  document.querySelectorAll('[data-act="board"]').forEach((b) => b.addEventListener('click', () => { sfx('click'); openBoard(); }));
  document.querySelectorAll('[data-act="sound"]').forEach((b) => b.addEventListener('click', () => { setMuted(!isMuted()); UI.paintSound(isMuted()); }));
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { sfx('click'); const m = b.closest('.cd2-modal'); UI.closeModal(m.id); if (m.id === 'cd2-howto') pendingStart = false; }));
  document.querySelectorAll('.cd2-modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m && m.id !== 'cd2-pause' && m.id !== 'cd2-nogl') { UI.closeModal(m.id); if (m.id === 'cd2-howto') pendingStart = false; } }));
  $('cd2-howto-ok').addEventListener('click', () => {
    sfx('click'); UI.closeModal('cd2-howto');
    if (!prefs.howtoSeen) prefs = savePrefs({ howtoSeen: true });
    if (pendingStart) { pendingStart = false; start(selStage); }
  });

  // 플레이
  $('cd2-wavebtn').addEventListener('click', () => { if (mode === 'play' && !paused) sim.startWave(); });
  $('cd2-brush').addEventListener('click', () => { if (mode === 'play' && !paused) sim.useBrush(); });
  $('cd2-speed').addEventListener('click', () => { speed = speed === 1 ? 2 : 1; sfx('click'); if (sim) UI.updateHud(sim, speed, mode !== 'play'); });
  $('cd2-pause-btn').addEventListener('click', () => { sfx('click'); setPaused(true); });
  $('cd2-resume').addEventListener('click', () => { sfx('click'); if (!lost) setPaused(false); });
  $('cd2-restart').addEventListener('click', () => { sfx('click'); UI.closeModal('cd2-pause'); start(selStage); });
  $('cd2-quit').addEventListener('click', () => { sfx('click'); UI.closeModal('cd2-pause'); toMenu(); });
  $('cd2-quality').addEventListener('click', () => {
    const q = scene.quality === 'high' ? 'low' : 'high';
    prefs = savePrefs({ quality: q }); scene.setQuality(q); paintQuality(); dirty = true; sfx('click');
  });
  $('cd2-next').addEventListener('click', (e) => { const b = e.target.closest('[data-foe]'); if (b) UI.toast(UI.foeInfo(b.dataset.foe), 'info'); });

  // 결과
  $('cd2-nick-form').addEventListener('submit', onSubmitScore);
  $('cd2-retry').addEventListener('click', () => { sfx('click'); start(selStage); });
  $('cd2-next-stage').addEventListener('click', () => { sfx('click'); if (lastResult && lastResult.stage < STAGES.length) start(lastResult.stage + 1); });
  $('cd2-home').addEventListener('click', () => { sfx('click'); toMenu(); });
  $('cd2-share-kakao').addEventListener('click', shareKakao);
  $('cd2-share-etc').addEventListener('click', () => { track('share_click', { channel: 'native' }); shareNative(); });
  $('cd2-res-cta').addEventListener('click', () => { track('cta_reservation_click', { from: lastResult && lastResult.cleared ? 'clear' : 'gameover' }); });

  // 창·탭
  let rz = 0;
  const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (!scene) return; scene.resize(); measureSafe(); if (UI.dock.mode) closeDock(); dirty = true; }); };
  window.addEventListener('resize', onResize); window.addEventListener('orientationchange', onResize);
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play' && !paused) setPaused(true, '다른 화면을 보는 동안 멈춰 두었습니다.'); prev = performance.now(); });

  // 키보드
  window.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key;
    if (k === 'Escape') {
      for (const id of ['cd2-howto', 'cd2-board']) if (UI.isOpen(id)) { UI.closeModal(id); pendingStart = false; return; }
      if (mode === 'play') { if (paused) { if (!lost) setPaused(false); } else if (!closeDock()) setPaused(true); }
      return;
    }
    if (mode !== 'play' || UI.isOpen('cd2-howto')) return;
    if (k === 'p' || k === 'P') { setPaused(!paused); return; }
    if (paused) return;
    if ((k === ' ' || k === 'Enter') && e.target && e.target.tagName === 'BUTTON') return;   // 단추 위에서는 단추가 처리한다
    if (k === ' ') { e.preventDefault(); sim.startWave(); }
    else if (k === 'q' || k === 'Q') sim.useBrush();
    else if (k === 'f' || k === 'F') $('cd2-speed').click();
    else if (UI.dock.mode === 'build' && k >= '1' && k <= '5') UI.dock.pick(TOWER_ORDER[Number(k) - 1], Math.floor(sim.state.gold));
    else if (UI.dock.mode === 'build' && k === 'Enter') { const ok = $('cd2-dock').querySelector('[data-dock="ok"]'); if (ok && !ok.disabled) ok.click(); }
  });

  // 개발 확인용 훅 — 로컬 주소에서만, 주소에 cd2debug=1 이 있을 때만 생긴다
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && qs.get('cd2debug') === '1') {
    window.__cd2 = {
      get sim() { return sim; }, get scene() { return scene; }, get mode() { return mode; }, get paused() { return paused; }, get speed() { return speed; },
      spot: (i) => { const s = sim.state.spots[i]; return scene.project(s.x, s.y, 0.15); },
      gold: (n) => { sim.state.gold = n; },
      win: () => { const S = sim.state; S.enemies.forEach((e) => { e.alive = false; }); S.phase = 'wave'; S.spawning = false; S.waveIdx = S.totalWaves - 1; },
      lose: () => { const S = sim.state; S.phase = 'wave'; S.lives = 1; const e = sim.spawnEnemy('mutans', 0); e.dist = e.path.total - 30; },
      start
    };
  }
}

boot();
