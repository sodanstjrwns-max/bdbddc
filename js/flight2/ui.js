/* 치석 플라이트 2 — 화면 글자·단추(DOM). 규칙도 3D 도 모른다. */
import { ICON, paintIcons } from './icons.js';
import { SECTORS, GRADES, gradeOf, nextGrade } from './data.js';

export const $ = (id) => document.getElementById(id);
const num = (n) => Math.floor(n || 0).toLocaleString('ko-KR');
const pad2 = (n) => String(n).padStart(2, '0');
export function init() { paintIcons(); }

// ---------- 소리 단추 ----------
export function paintSound(on) {
  document.querySelectorAll('[data-act="sound"]').forEach((b) => {
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (b.classList.contains('fl-iconbtn')) { b.innerHTML = on ? ICON.soundOn : ICON.soundOff; b.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기'); }
    const l = b.querySelector('[data-sound-label]'); if (l) l.textContent = on ? '켜짐' : '꺼짐';
  });
}

// ---------- 시작 화면: 최고 기록 ----------
export function paintBest(sv) {
  const box = $('fl-best'), has = sv && sv.best > 0;
  box.classList.toggle('is-empty', !has);
  $('fl-best-n').textContent = has ? num(sv.best) : '첫 비행을 기다리는 중';
  $('fl-best-k').textContent = has ? '내 최고 기록' : '';
  $('fl-best-g').textContent = has ? gradeOf(sv.best).name : '';
}

// ---------- HUD ----------
const last = {};
export function resetHud() {
  for (const k in last) delete last[k];
  $('fl-status').innerHTML = ''; $('fl-toasts').innerHTML = ''; $('fl-float').innerHTML = ''; pops.length = 0;
  $('fl-combo').className = ''; $('fl-bars').className = ''; $('fl-card').className = ''; $('fl-mult').hidden = true;
}
function buff(id, ico, label) {
  let el = $('fl-buff-' + id);
  if (!el) { el = document.createElement('div'); el.className = 'fl-buff'; el.id = 'fl-buff-' + id; el.innerHTML = `<span class="fl-ico">${ICON[ico]}</span>${label}<i></i>`; $('fl-status').appendChild(el); }
  return el.lastChild;
}
function dropBuff(id) { const el = $('fl-buff-' + id); if (el) el.remove(); }
export function hud(s) {
  const sc = Math.floor(s.score);
  if (sc !== last.sc) {
    $('fl-score-n').textContent = num(sc);
    if (last.sc != null && sc - last.sc >= 50) { const el = $('fl-score'); el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
    last.sc = sc;
  }
  if (s.hp !== last.hp) {
    const box = $('fl-hp'); box.querySelectorAll('.fl-ico').forEach((el, i) => el.classList.toggle('is-lost', i >= s.hp));
    box.setAttribute('aria-label', '생명 ' + s.hp); box.classList.toggle('is-low', s.hp === 1);
    if (last.hp != null && s.hp < last.hp) { box.classList.remove('is-hit'); void box.offsetWidth; box.classList.add('is-hit'); }
    last.hp = s.hp;
  }
  // 구간·보스 띠
  const def = SECTORS[s.sector], boss = s.boss, key = (boss ? 'b' : 's') + s.sector + '_' + s.loop;
  if (key !== last.sk) {
    last.sk = key;
    $('fl-sector').classList.toggle('is-boss', !!boss);
    $('fl-sector-k').innerHTML = boss ? `BOSS<b>${boss.name}</b>` : `SECTOR ${pad2(def.id)}${s.loop ? ' · LOOP ' + (s.loop + 1) : ''}<b>${def.name}</b>`;
  }
  const p = boss ? Math.max(0, boss.hp / boss.maxHp) : s.phase === 'warn' ? 1 : s.phase === 'clear' ? 1 : Math.min(1, s.sectorT / def.dur);
  const pw = Math.round(p * 200) / 2;
  if (pw !== last.pw) { $('fl-sector-bar').style.width = pw + '%'; last.pw = pw; }
  // 콤보
  if (s.combo !== last.combo) {
    const el = $('fl-combo');
    el.classList.toggle('is-on', s.combo >= 3); el.classList.toggle('is-hot', s.mult > 1);
    if (s.combo >= 3) { $('fl-combo-n').textContent = s.combo; if (s.combo > (last.combo || 0)) { el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop'); } }
    last.combo = s.combo;
  }
  if (s.mult !== last.mult) { $('fl-mult').hidden = s.mult <= 1; last.mult = s.mult; }
  // 충격파 단추
  const pp = Math.floor(s.pulse);
  if (pp !== last.pp) {
    const b = $('fl-pulse'), ready = pp >= 100;
    b.style.setProperty('--p', (pp / 100).toFixed(2)); b.classList.toggle('is-ready', ready); b.disabled = !ready;
    if (ready !== last.ready) { $('fl-pulse-label').textContent = ready ? '충격파' : '충전 중'; b.setAttribute('aria-label', ready ? '충격파 준비 완료' : '충격파 충전 중'); last.ready = ready; }
    last.pp = pp;
  }
  // 지속 효과
  const pow = Math.ceil(s.power * 10), sh = Math.ceil(s.shield * 10);
  if (pow !== last.pow) { if (pow > 0) buff('power', 'brush', '파워샷').textContent = (pow / 10).toFixed(1); else dropBuff('power'); last.pow = pow; }
  if (sh !== last.sh) { if (sh > 0) buff('shield', 'shield', '보호막').textContent = (sh / 10).toFixed(1); else dropBuff('shield'); last.sh = sh; }
}

export function toast(text, cls = '', ms = 1700) {
  const box = $('fl-toasts'); while (box.children.length >= 2) box.firstChild.remove();
  const el = document.createElement('div'); el.className = 'fl-toast ' + cls; el.textContent = text; box.appendChild(el);
  setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 320); }, ms);
}
// 떠오르는 점수 글자
const pops = [];
export function pop(x, y, html, cls = '') {
  const box = $('fl-float');
  let el = pops.length >= 14 ? pops.shift() : document.createElement('span');
  if (!el.parentNode) box.appendChild(el);
  pops.push(el);
  el.className = 'fl-popt ' + cls; el.innerHTML = html;
  el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%)`;
  void el.offsetWidth; el.classList.add('is-go');
}
let cardT = 0;
export function card(k, t, sub, warn, sec = 2.6) {
  const el = $('fl-card');
  $('fl-card-k').textContent = k; $('fl-card-t').textContent = t; $('fl-card-s').textContent = sub;
  el.style.setProperty('--card-d', sec + 's');
  el.className = ''; void el.offsetWidth; el.className = 'is-on' + (warn ? ' is-warn' : '');
  clearTimeout(cardT); cardT = setTimeout(() => { el.className = ''; }, sec * 1000 + 60);
}
export const bars = (on) => $('fl-bars').classList.toggle('is-on', on);
export function flash(id, cls, x, y) {
  const el = $(id);
  if (x != null) { el.style.setProperty('--fx', x + 'px'); el.style.setProperty('--fy', y + 'px'); }
  el.className = ''; void el.offsetWidth; el.className = 'is-on' + (cls ? ' ' + cls : '');
}
export function tip(text) {
  const el = $('fl-tip'); $('fl-tip-t').textContent = text; el.classList.remove('is-out'); el.hidden = false;
  setTimeout(() => el.classList.add('is-out'), 4200);
}

// ---------- 결과 ----------
const timeText = (sec) => (sec >= 60 ? Math.floor(sec / 60) + '<small>분</small> ' + (sec % 60) + '<small>초</small>' : sec + '<small>초</small>');
export function result(r, reduced) {
  const g = r.grade, def = SECTORS[r.sector];
  $('fl-res-k').lastChild.textContent = `FLIGHT REPORT · SECTOR ${pad2(def.id)}${r.loop ? ' · LOOP ' + (r.loop + 1) : ''}`;
  $('fl-res-title').textContent = g.name; $('fl-res-body').textContent = g.comment;
  $('fl-res-new').hidden = !r.isBest;
  $('fl-res-time').innerHTML = timeText(r.sec); $('fl-res-combo').textContent = r.maxCombo; $('fl-res-dodge').textContent = r.dodge; $('fl-res-item').textContent = r.items;
  const nx = nextGrade(r.score);
  $('fl-res-rank').textContent = nx ? `다음 등급 「${nx.name}」까지 ${num(nx.min - r.score)}점` : '최고 등급 달성';
  $('fl-res-rank-sub').textContent = `${def.name}에서 착륙 · 격파 ${num(r.kills)} · 보스 ${r.bosses}`;
  $('fl-res-cta-label').textContent = g.cta;
  $('fl-rows').hidden = true; $('fl-rows-msg').hidden = false; $('fl-rows-msg').textContent = '순위를 불러오는 중';
  $('fl-row-best').innerHTML = num(r.best) + '<small>점</small>';
  // 점수는 굴러 올라간다
  const el = $('fl-res-score'), t0 = performance.now(), dur = reduced ? 0 : 1100;
  const roll = (now) => { const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 4); el.textContent = num(r.score * e); if (k < 1) requestAnimationFrame(roll); };
  roll(t0);
  $('fl-result').scrollTop = 0;
}
export function ranking(data) {
  if (!data || !data.success) { $('fl-rows-msg').textContent = '순위를 불러오지 못했습니다. 최고 기록은 이 기기에 남습니다.'; $('fl-rows').hidden = false; $('fl-rows').querySelectorAll('div').forEach((d, i) => { d.hidden = i < 3; }); return; }
  $('fl-rows').querySelectorAll('div').forEach((d) => { d.hidden = false; });
  $('fl-row-top').innerHTML = data.rank ? '<small>상위</small> ' + data.top_percent + '<small>%</small>' : '-';
  $('fl-row-total').innerHTML = num(data.total_players) + '<small>명</small>';
  $('fl-row-avg').innerHTML = num(data.avg_score) + '<small>점</small>';
  $('fl-rows').hidden = false; $('fl-rows-msg').hidden = true;
}
export { GRADES };
