/* ============================================================
 * TOOTH RUN 2 — 화면(DOM) 다루기
 * ============================================================ */
import { ICONS, paintIcons } from './icons.js';
import { CHARACTERS, GRADES, SECTIONS, OBSTACLE_NAMES, ITEM_NAMES, isUnlocked, nextGrade } from './data.js';

export const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = (sec) => Number(sec || 0).toFixed(1);
export const initIcons = () => paintIcons(document);

/* ---------- 화면 전환 ---------- */
export function show(name) {
  document.body.dataset.mode = name;
  $('r2-start').hidden = name !== 'start'; $('r2-about').hidden = name !== 'start'; $('r2-footer').hidden = name !== 'start';
  $('r2-play').hidden = name !== 'play'; $('r2-result').hidden = name !== 'result';
  if (name !== 'start') window.scrollTo(0, 0);
}

/* ---------- 소리 단추 ---------- */
export function paintSound(muted) {
  document.querySelectorAll('[data-act="sound"]').forEach((b) => {
    b.setAttribute('aria-pressed', muted ? 'false' : 'true');
    const lab = b.querySelector('[data-sound-label]');
    if (lab) lab.textContent = muted ? '꺼짐' : '켜짐';
    else { b.innerHTML = muted ? ICONS.soundOff : ICONS.soundOn; b.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기'); }
  });
}

/* ---------- 캐릭터 선택 ---------- */
export function renderChars(bestTime, selected, portraits, onPick) {
  const box = $('r2-chars'); box.innerHTML = '';
  CHARACTERS.forEach((ch, i) => {
    const open = isUnlocked(i, bestTime), b = document.createElement('button');
    b.type = 'button'; b.className = 'r2-char' + (i === selected ? ' is-sel' : '') + (open ? '' : ' is-locked');
    b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', i === selected ? 'true' : 'false'); b.dataset.char = ch.id;
    b.setAttribute('aria-label', ch.name + (open ? '' : ' — ' + ch.req + '초 달성 시 해제'));
    b.innerHTML = '<span class="r2-char-pic">' + (portraits[ch.id] ? '<img src="' + portraits[ch.id] + '" alt="" width="110" height="110">' : '') + '</span>'
      + '<span class="r2-char-txt"><b>' + esc(ch.name) + '</b><small>' + esc(ch.desc) + '</small></span>'
      + '<span class="r2-char-meta">' + (open ? (i === selected ? '<span class="r2-ico">' + ICONS.check + '</span>' : '<span class="r2-mono">' + ch.en + '</span>') : '<span class="r2-ico">' + ICONS.lock + '</span><em>' + ch.req + '초</em>') + '</span>';
    b.addEventListener('click', () => onPick(i, open, ch));
    box.appendChild(b);
  });
}
export function paintBest(bestTime) { $('r2-best-n').textContent = fmt(bestTime); $('r2-best').classList.toggle('is-zero', !(bestTime > 0)); }

/* ---------- 방법 안내 ---------- */
export function renderHowto(touch) {
  const key = (k) => '<kbd>' + k + '</kbd>';
  const ctl = [
    ['left', '레인 바꾸기', touch ? '좌우로 쓸어 넘기기' : key('←') + key('→') + ' 또는 ' + key('A') + key('D'), touch ? '← → · A D' : '휴대폰: 좌우 스와이프'],
    ['up', '점프 · 2단 점프', touch ? '화면 탭 또는 위로 쓸기 — 공중에서 한 번 더' : key('↑') + key('Space') + ' — 공중에서 한 번 더', touch ? '↑ · Space' : '휴대폰: 탭 · 위 스와이프'],
    ['dn', '슬라이드', touch ? '아래로 쓸기 — 공중에서는 바로 내려옵니다' : key('↓') + key('S') + ' — 공중에서는 바로 내려옵니다', touch ? '↓ · S' : '휴대폰: 아래 스와이프']
  ];
  const obs = [['tartar', '치석', '낮다 — 점프'], ['sugar', '당분', '굴러온다 — 점프'], ['germ', '충치균', '떠 있다 — 슬라이드'], ['soda', '산성음료', '높다 — 피하기 · 체력 2칸'], ['ridge', OBSTACLE_NAMES.ridge, '세 레인 — 점프'], ['beam', OBSTACLE_NAMES.beam, '세 레인 — 슬라이드']];
  const items = [['shield', ITEM_NAMES.shield, '한 번 막아 줍니다'], ['magnet', ITEM_NAMES.magnet, '금빛 조각을 끌어옵니다'], ['heal', ITEM_NAMES.heal, '체력 한 칸']];
  $('r2-howto-body').innerHTML =
    '<div class="r2-ctl">' + ctl.map(([ico, t, d, alt]) => '<div class="r2-ctl-row"><span class="r2-ctl-ico">' + ICONS[ico] + '</span><div><b>' + t + '</b><p>' + d + '</p><small>' + alt + '</small></div></div>').join('') + '</div>'
    + '<p class="r2-mono r2-howto-k">OBSTACLES</p><div class="r2-legend">' + obs.map(([ico, n, d]) => '<div class="r2-leg" data-k="' + ico + '"><span class="r2-ico">' + ICONS[ico] + '</span><b>' + n + '</b><small>' + d + '</small></div>').join('') + '</div>'
    + '<p class="r2-mono r2-howto-k">ITEMS</p><div class="r2-legend r2-legend-3">' + items.map(([ico, n, d]) => '<div class="r2-leg" data-k="' + ico + '"><span class="r2-ico">' + ICONS[ico] + '</span><b>' + n + '</b><small>' + d + '</small></div>').join('') + '</div>'
    + '<p class="r2-howto-goal"><span class="r2-ico">' + ICONS.trophy + '</span><span>기록은 <b>생존 시간</b>입니다. 체력은 3칸, 30초를 넘기면 새벽이 옵니다.</span></p>';
}

/* ---------- 모달 ---------- */
export function openModal(id) { const m = $(id); m.hidden = false; requestAnimationFrame(() => m.classList.add('is-on')); const f = m.querySelector('.r2-pill-gold'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); }
export function closeModal(id) { const m = $(id); if (m.hidden) return; m.classList.remove('is-on'); m.hidden = true; }
export const isOpen = (id) => !$(id).hidden;

/* ---------- HUD ---------- */
const hud = { hp: -1, shards: -1, time: '', speed: -1, sec: -1, near: -1, powers: '' };
export function resetHud() { hud.hp = hud.shards = hud.speed = hud.sec = hud.near = -1; hud.time = ''; hud.powers = ''; $('r2-powers').innerHTML = ''; $('r2-pops').innerHTML = ''; $('r2-near').hidden = true; clearCard(); }
export function paintHud(S, maxHp) {
  if (S.hp !== hud.hp) {
    const el = $('r2-hp'), drop = hud.hp > S.hp && hud.hp !== -1;
    el.querySelectorAll('.r2-ico').forEach((n, i) => n.classList.toggle('is-off', i >= S.hp));
    el.setAttribute('aria-label', '체력 ' + S.hp); el.classList.toggle('is-low', S.hp === 1);
    if (drop) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
    hud.hp = S.hp;
  }
  if (S.shards !== hud.shards) { $('r2-shards-n').textContent = S.shards; if (hud.shards !== -1) { const c = $('r2-shards'); c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump'); } hud.shards = S.shards; }
  const tm = fmt(S.t);
  if (tm !== hud.time) { $('r2-time-n').textContent = tm; hud.time = tm; $('r2-time-bar').style.transform = 'scaleX(' + Math.min(1, S.t / 30).toFixed(4) + ')'; $('r2-time').classList.toggle('is-legend', S.t >= 30); }
  const kmh = Math.round(S.speed * 3.6);
  if (kmh !== hud.speed) { $('r2-speed-n').textContent = kmh; hud.speed = kmh; }
  if (S.section !== hud.sec) { $('r2-sec-name').textContent = SECTIONS[S.section].en; hud.sec = S.section; }
  if (S.near !== hud.near) { $('r2-near-n').textContent = S.near; $('r2-near').hidden = S.near === 0; hud.near = S.near; }
  const pw = (S.shieldT > 0 ? 's' + Math.ceil(S.shieldT) : '') + (S.magnetT > 0 ? 'm' + Math.ceil(S.magnetT) : '');
  if (pw !== hud.powers) {
    hud.powers = pw;
    $('r2-powers').innerHTML = (S.shieldT > 0 ? '<span class="r2-power" data-k="shield"><span class="r2-ico">' + ICONS.shield + '</span>' + ITEM_NAMES.shield + '<b>' + Math.ceil(S.shieldT) + '</b></span>' : '')
      + (S.magnetT > 0 ? '<span class="r2-power" data-k="magnet"><span class="r2-ico">' + ICONS.magnet + '</span>' + ITEM_NAMES.magnet + '<b>' + Math.ceil(S.magnetT) + '</b></span>' : '');
  }
}

/* ---------- 큰 글씨 · 떠오르는 글씨 ---------- */
let cardTimer = 0;
export function card(kind, k, t, s, dur = 1500) {
  const c = $('r2-card');
  clearTimeout(cardTimer);
  c.className = ''; void c.offsetWidth;
  $('r2-card-k').textContent = k || ''; $('r2-card-t').textContent = t || ''; $('r2-card-s').textContent = s || '';
  c.style.setProperty('--dur', dur + 'ms'); c.className = 'is-on is-' + kind;
  $('r2-bars').classList.toggle('is-on', kind === 'section' || kind === 'end');
  cardTimer = setTimeout(() => { c.className = ''; $('r2-bars').classList.remove('is-on'); }, dur + 40);
}
export function clearCard() { clearTimeout(cardTimer); $('r2-card').className = ''; $('r2-bars').classList.remove('is-on'); }
export function pop(text, kind) {
  const box = $('r2-pops'); if (box.children.length > 4) box.firstChild.remove();
  const p = document.createElement('span'); p.className = 'r2-pop' + (kind ? ' is-' + kind : ''); p.textContent = text;
  box.appendChild(p); setTimeout(() => p.remove(), 900);
}
export function hurt(strong) { const h = $('r2-hurt'); h.classList.remove('is-on', 'is-strong'); void h.offsetWidth; h.classList.add('is-on'); if (strong) h.classList.add('is-strong'); }
let toastTimer = 0;
export function toast(msg) { const t = $('r2-toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-on'), 2400); }
export function hint(touch) {
  const h = $('r2-hint');
  h.innerHTML = touch
    ? '<span><i>' + ICONS.left + '</i><i>' + ICONS.right + '</i>쓸어서 레인</span><span><i>' + ICONS.up + '</i>탭 · 위로 점프</span><span><i>' + ICONS.dn + '</i>아래로 슬라이드</span>'
    : '<span><kbd>←</kbd><kbd>→</kbd>레인</span><span><kbd>↑</kbd><kbd>Space</kbd>점프</span><span><kbd>↓</kbd>슬라이드</span>';
  h.hidden = false; h.classList.remove('is-out');
  setTimeout(() => { h.classList.add('is-out'); setTimeout(() => { h.hidden = true; }, 500); }, 4200);
}

/* ---------- 결과 ---------- */
export function renderResult(r, portraits) {
  const g = r.grade;
  $('r2-result').dataset.grade = g.key;
  $('r2-res-k').innerHTML = '<i></i>RUN OVER · ' + SECTIONS[r.section].en;
  $('r2-res-title').textContent = g.name;
  $('r2-res-body').textContent = g.comment;
  $('r2-res-time').textContent = r.time;
  $('r2-res-shards').textContent = r.shards; $('r2-res-near').textContent = r.near; $('r2-res-dodge').textContent = r.dodged; $('r2-res-best').textContent = fmt(r.bestTime);
  $('r2-rank').hidden = true;
  $('r2-unlocks').innerHTML = (r.newBest ? '<div class="r2-newbest"><span class="r2-ico">' + ICONS.crown + '</span><b>새 최고 기록</b></div>' : '')
    + '<div class="r2-unlock-list">' + r.unlocked.map((ch) => '<div class="r2-unlock"><span class="r2-char-pic">' + (portraits[ch.id] ? '<img src="' + portraits[ch.id] + '" alt="" width="110" height="110">' : '') + '</span><div><span class="r2-mono">NEW RUNNER</span><b>새 캐릭터 해제!</b><small>' + esc(ch.name) + ' — ' + esc(ch.desc) + '</small></div></div>').join('') + '</div>';
  $('r2-ladder').innerHTML = GRADES.map((x) => '<li class="' + (x.key === g.key ? 'is-me' : (r.sec >= x.min ? 'is-done' : '')) + '"><span class="r2-mono">' + String(x.min).padStart(2, '0') + 's</span><b>' + x.name + '</b>' + (x.key === g.key ? '<em>' + r.time + '초</em>' : '') + '</li>').join('');
  const n = nextGrade(r.sec);
  $('r2-ladder-next').textContent = n ? '다음 등급 「' + n.name + '」까지 ' + (Math.ceil((n.min - r.sec) * 10) / 10).toFixed(1) + '초' : '가장 높은 등급입니다.';
  $('r2-res-cta-line').textContent = '서울비디치과';
  $('r2-res-cta-label').textContent = g.cta;
}
export function paintRank(d) {
  if (!d || !d.success) return;
  $('r2-rank-t').textContent = d.rank ? '상위 ' + d.top_percent + '%' : '기록 저장 완료';
  $('r2-rank-s').textContent = '총 참여자 ' + Number(d.total_players || 0).toLocaleString() + '명 · 평균 생존 ' + Number(d.avg_time || 0).toFixed(1) + '초';
  $('r2-rank').hidden = false;
}
