/* ============================================================
 * 충치 디펜스 2 — 화면(DOM): 시작 · HUD · 패널 · 결과 · 순위
 * 규칙·3D 를 모른다. main.js 가 값을 넘겨 주면 그린다.
 * ============================================================ */
import { ICON } from './icons.js';
import { TOWERS, TOWER_ORDER, STAGES, RULES, BRUSH_TIME, COPY, rankOf, unitDef } from './data.js';
import { escapeHtml, isUnlocked } from './store.js';

export const $ = (id) => document.getElementById(id);
const fmt = (n) => Number(n).toLocaleString('ko-KR');
const ico = (name) => `<span class="cd2-ico">${ICON[name] || ''}</span>`;
const pad2 = (n) => String(n).padStart(2, '0');

export function initIcons(root = document) {
  root.querySelectorAll('[data-ico]').forEach((el) => { el.innerHTML = ICON[el.dataset.ico] || ''; });
}

/* ---------- 화면 전환 ---------- */
const SCREENS = ['start', 'play', 'result'];
export function show(name) {
  SCREENS.forEach((s) => { const el = $('cd2-' + s); el.hidden = s !== name; el.classList.toggle('is-on', s === name); });
  document.body.dataset.screen = name;
}
export function openModal(id) { const m = $(id); m.hidden = false; requestAnimationFrame(() => m.classList.add('is-on')); const f = m.querySelector('.cd2-pill, button'); if (f) f.focus({ preventScroll: true }); }
export function closeModal(id) { const m = $(id); m.classList.remove('is-on'); m.hidden = true; }
export const isOpen = (id) => !$(id).hidden;

/* ---------- 소리 버튼(여러 곳) ---------- */
export function paintSound(muted) {
  document.querySelectorAll('[data-act="sound"]').forEach((b) => {
    b.setAttribute('aria-pressed', String(!muted)); b.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
    const lab = b.querySelector('[data-sound-label]');
    if (lab) lab.textContent = muted ? '꺼짐' : '켜짐'; else b.innerHTML = ICON[muted ? 'soundOff' : 'soundOn'];
  });
}

/* ---------- 시작: 스테이지 고르기 ---------- */
export function renderStages(sv, selected, onSelect) {
  const wrap = $('cd2-stages');
  wrap.innerHTML = STAGES.map((st) => {
    const open = isUnlocked(sv, st.id), best = sv['best' + st.id] || 0, done = sv['clear' + st.id] === true;
    return `<button type="button" class="cd2-stage${st.id === selected ? ' is-sel' : ''}${open ? '' : ' is-locked'}" data-stage="${st.id}" aria-pressed="${st.id === selected}">
      <span class="cd2-stage-no">${pad2(st.id)}</span>
      <span class="cd2-stage-txt"><b>${st.name}</b><small>${st.sub}</small></span>
      <span class="cd2-stage-meta">${open ? (best ? `<i class="cd2-mono">${done ? 'CLEAR · BEST' : 'BEST'}</i><em>${fmt(best)}</em>` : '<i class="cd2-mono">NEW</i>') : ico('lock')}</span>
    </button>`;
  }).join('');
  wrap.querySelectorAll('.cd2-stage').forEach((b) => b.addEventListener('click', () => onSelect(Number(b.dataset.stage))));
  const st = STAGES[selected - 1], open = isUnlocked(sv, selected), go = $('cd2-go');
  go.disabled = !open;
  $('cd2-go-label').textContent = open ? `스테이지 ${selected} 출격` : '이전 스테이지를 지키면 열립니다';
  go.classList.toggle('is-locked', !open);
  return st;
}

/* ---------- 방법 안내 ---------- */
export function renderHowto() {
  const row = (icon, title, body) => `<div class="cd2-howto-row">${ico(icon)}<div><b>${title}</b><p>${body}</p></div></div>`;
  const tw = TOWER_ORDER.map((id) => {
    const t = TOWERS[id];
    const extra = id === 'brush' ? ' 비행하는 적에게는 닿지 않습니다.' : '';
    return row(id, `${t.name} <i class="cd2-mono">${t.levels[0].cost}</i>`, t.desc + extra);
  }).join('');
  $('cd2-howto-list').innerHTML =
    row('target', '목표', '세균 군단이 어금니 성채에 도달하지 못하게 막으세요. 성채 HP 10 이 다 깎이면 충치 발생, 게임오버.') +
    row('hand', '설치', '빛나는 + 자리를 누르고 타워를 골라 설치합니다. 세운 타워를 누르면 업그레이드·판매.') +
    tw +
    row('tooth', '양치 타임', `웨이브 ${BRUSH_TIME.chargeWaves}개를 막을 때마다 충전(최대 ${BRUSH_TIME.maxCharges}). 전투 중에 쓰면 전장의 세균을 쓸어내고 잠깐 멈춰 세웁니다. 웨이브 사이에 쓰면 다음 웨이브의 세균이 약해진 채로 등장하고 잠식된 자리가 정화됩니다.`) +
    row('coin', '골드', `세균을 물리치거나 웨이브를 막으면 골드를 얻습니다. 다음 웨이브를 일찍 부르면 남은 1초마다 +${RULES.earlyBonusPerSec}. 판매하면 쓴 골드의 ${Math.round(RULES.sellRate * 100)}% 를 돌려받습니다.`) +
    `<div class="cd2-howto-row cd2-only-pc">${ico('key')}<div><b>단축키</b><p>Space 웨이브 시작 · Q 양치 타임 · F 배속 · P 일시정지 · 1~5 타워 고르기 · Enter 설치</p></div></div>`;
}

/* ---------- HUD ---------- */
const last = {};
function setText(id, v) { if (last[id] !== v) { last[id] = v; $(id).textContent = v; return true; } return false; }
function bump(el) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
export function resetHud() { Object.keys(last).forEach((k) => delete last[k]); $('cd2-boss').hidden = true; $('cd2-toasts').innerHTML = ''; $('cd2-next').innerHTML = ''; }

export function updateHud(sim, speed, ended) {
  const S = sim.state;
  if (setText('cd2-lives-n', String(S.lives))) { bump($('cd2-lives')); $('cd2-lives').classList.toggle('is-low', S.lives <= 3); }
  if (setText('cd2-gold-n', fmt(Math.floor(S.gold)))) bump($('cd2-gold'));
  setText('cd2-wave-n', pad2(sim.displayWave()));
  setText('cd2-wave-t', '/' + S.totalWaves);
  const prog = Math.round((S.waveIdx / S.totalWaves) * 100) + '%';
  if (last.bar !== prog) { last.bar = prog; $('cd2-wave-bar').style.width = prog; }
  setText('cd2-speed-n', speed + '×');
  $('cd2-speed').classList.toggle('is-fast', speed > 1);

  // 웨이브 버튼
  const btn = $('cd2-wavebtn'), can = !ended && (S.phase === 'ready' || S.phase === 'between');
  if (btn.disabled === can) btn.disabled = !can;
  if (S.phase === 'ready') { setText('cd2-wavebtn-label', '웨이브 1 시작'); setText('cd2-wavebtn-sub', '자리를 잡았으면 눌러 주세요'); }
  else if (S.phase === 'between') {
    const sec = Math.ceil(S.autoNext);
    setText('cd2-wavebtn-label', `웨이브 ${S.waveIdx + 1} 시작`);
    setText('cd2-wavebtn-sub', `${sec}초 뒤 자동 시작 · 지금 부르면 +${sec * RULES.earlyBonusPerSec}`);
  } else if (S.phase === 'wave') { setText('cd2-wavebtn-label', '전투 중'); setText('cd2-wavebtn-sub', `남은 세균 ${sim.remaining()}`); }
  else { setText('cd2-wavebtn-label', S.phase === 'clear' ? '사수 완료' : '방어선 붕괴'); setText('cd2-wavebtn-sub', ''); }
  btn.classList.toggle('is-count', S.phase === 'between');

  // 양치 타임
  const br = $('cd2-brush'), off = ended || S.brushCharges <= 0 || !!S.brush;
  if (br.disabled !== off) br.disabled = off;
  const key = S.brushCharges + ':' + S.brushProgress;
  if (last.brush !== key) {
    last.brush = key;
    $('cd2-brush-pips').querySelectorAll('i').forEach((p, i) => p.classList.toggle('is-on', i < S.brushCharges));
    br.style.setProperty('--p', S.brushCharges >= BRUSH_TIME.maxCharges ? 1 : S.brushProgress / BRUSH_TIME.chargeWaves);
    br.classList.toggle('is-ready', S.brushCharges > 0);
  }
  // 보스 체력
  const boss = S.enemies.find((e) => e.boss && e.alive), bb = $('cd2-boss');
  if (boss) {
    if (bb.hidden) bb.hidden = false;
    setText('cd2-boss-name', boss.def.en + ' · ' + boss.def.name);
    const w = Math.max(0, Math.round((boss.hp / boss.maxHp) * 1000) / 10) + '%';
    if (last.bossw !== w) { last.bossw = w; $('cd2-boss-bar').style.width = w; }
  } else if (!bb.hidden) bb.hidden = true;

  // 다음 웨이브 미리보기
  const idx = S.waveIdx + (S.phase === 'wave' ? 1 : 0);
  if (last.next !== idx) {
    last.next = idx;
    const info = sim.nextWaveInfo(), el = $('cd2-next');
    if (!info.length) el.innerHTML = '<span class="cd2-mono cd2-next-k">FINAL</span><span class="cd2-next-last">마지막 전투 — 성채를 지키세요</span>';
    else el.innerHTML = `<span class="cd2-mono cd2-next-k">${S.phase === 'wave' ? 'NEXT' : 'WAVE ' + pad2(idx + 1)}</span>` +
      info.map((e) => `<button type="button" class="cd2-foe${e.boss ? ' is-boss' : ''}" data-foe="${e.type}" aria-label="${e.name} ${e.count}">${ico(e.boss ? 'boss' : e.type)}<span class="cd2-foe-name">${e.name}</span><b>${e.boss ? 'BOSS' : '×' + e.count}</b></button>`).join('');
  }
}

/* ---------- 알림 ---------- */
export function toast(msg, cls = 'info') {
  const wrap = $('cd2-toasts');
  while (wrap.children.length >= 2) wrap.firstChild.remove();
  const t = document.createElement('div');
  t.className = 'cd2-toast is-' + cls; t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => { t.classList.add('is-out'); setTimeout(() => t.remove(), 320); }, cls === 'edu' ? 3600 : 2800);
}

/* ---------- 큰 글씨 연출 ---------- */
let cardTimer = 0;
export function card({ k = '', t = '', s = '', kind = 'wave', dur = 1500 }) {
  const el = $('cd2-card'), bars = $('cd2-bars');
  $('cd2-card-k').textContent = k; $('cd2-card-t').textContent = t; $('cd2-card-s').textContent = s;
  el.className = ''; bars.className = ''; void el.offsetWidth;
  el.className = 'is-on is-' + kind; el.style.setProperty('--dur', dur + 'ms');
  if (kind === 'boss' || kind === 'end') bars.className = 'is-on';
  clearTimeout(cardTimer);
  cardTimer = setTimeout(() => { el.className = ''; bars.className = ''; }, dur);
}
export function clearCard() { clearTimeout(cardTimer); $('cd2-card').className = ''; $('cd2-bars').className = ''; }

/* ---------- 설치·업그레이드 패널 ---------- */
const shortName = (t) => t.name.replace(' 타워', '');
function statChips(def, lv, next) {
  const out = [], ar = (a, b, f = (v) => v) => (next && b != null && b !== a ? `${f(a)}<i>→ ${f(b)}</i>` : f(a));
  const n = next || {};
  if (def.type === 'support') { out.push(['수급', ar(lv.income, n.income, (v) => '+' + v)], ['주기', ar(lv.rate, n.rate, (v) => v + '초')], ['감지', '전장 전체']); }
  else {
    out.push(['공격력', ar(lv.dmg, n.dmg)], ['간격', ar(lv.rate, n.rate, (v) => v + '초')], ['사거리', ar(lv.range, n.range)]);
    if (lv.slow || n.slow) out.push(['감속', ar(Math.round((lv.slow || 0) * 100), n.slow == null ? null : Math.round(n.slow * 100), (v) => v + '%')]);
    if (lv.vsArmor || n.vsArmor) out.push(['치석 배율', ar(lv.vsArmor, n.vsArmor, (v) => '×' + v)]);
    if (lv.pierce || n.pierce) out.push(['관통', ar(lv.pierce || 0, n.pierce)]);
    if (lv.regen || n.regen) out.push(['성채 회복', lv.regen ? '웨이브마다 +1' : '<i>→ 웨이브마다 +1</i>']);
  }
  return `<dl class="cd2-stats">${out.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}

export const dock = {
  el: null, mode: null, sel: null, cb: null,
  open(html, mode) { const el = $('cd2-dock'); el.innerHTML = html; el.hidden = false; el.dataset.mode = mode; this.mode = mode; $('cd2-play').classList.add('is-dock'); },
  close() { const el = $('cd2-dock'); if (el.hidden) return false; el.hidden = true; el.innerHTML = ''; this.mode = null; this.sel = null; $('cd2-play').classList.remove('is-dock'); return true; },
  get height() { const el = $('cd2-dock'); return el.hidden ? 0 : el.getBoundingClientRect().height; },

  /* 빈 자리: 타워 고르기 */
  build(gold, preset, cb) {
    this.cb = cb; this.sel = null;
    const html = `<div class="cd2-dock-head"><div><span class="cd2-mono">BUILD</span><b>타워 설치</b></div><button type="button" class="cd2-iconbtn" data-dock="close" aria-label="닫기">${ico('close')}</button></div>
      <div class="cd2-tw-grid">${TOWER_ORDER.map((id, i) => { const t = TOWERS[id], c = t.levels[0].cost; return `<button type="button" class="cd2-tw${gold < c ? ' is-poor' : ''}" data-tw="${id}" aria-label="${t.name} ${c}골드"><kbd>${i + 1}</kbd>${ico(id)}<b>${shortName(t)}</b><em>${c}</em></button>`; }).join('')}</div>
      <div class="cd2-dock-info" id="cd2-dock-info"><p class="cd2-dock-hint">타워를 고르면 사거리가 보입니다.</p></div>
      <button type="button" class="cd2-pill cd2-pill-gold cd2-pill-wide" data-dock="ok" disabled>타워를 고르세요</button>`;
    this.open(html, 'build');
    const el = $('cd2-dock');
    el.querySelectorAll('.cd2-tw').forEach((b) => b.addEventListener('click', () => this.pick(b.dataset.tw, gold)));
    el.querySelector('[data-dock="close"]').addEventListener('click', () => cb.close());
    el.querySelector('[data-dock="ok"]').addEventListener('click', () => { if (this.sel) cb.build(this.sel); });
    if (preset && gold >= TOWERS[preset].levels[0].cost) this.pick(preset, gold);
  },
  pick(id, gold) {
    if (this.mode !== 'build') return;
    const t = TOWERS[id], lv = t.levels[0], el = $('cd2-dock'), poor = gold < lv.cost;
    this.sel = id;
    el.querySelectorAll('.cd2-tw').forEach((b) => b.classList.toggle('is-sel', b.dataset.tw === id));
    $('cd2-dock-info').innerHTML = `<div class="cd2-dock-name"><b>${t.name}</b><span class="cd2-mono">${t.role}</span></div><p>${t.desc}</p>${statChips(t, lv)}`;
    const ok = el.querySelector('[data-dock="ok"]');
    ok.disabled = poor; ok.innerHTML = poor ? `골드가 ${fmt(lv.cost - gold)} 모자랍니다` : `${lv.name} 설치 <i>${ICON.coin}${lv.cost}</i>`;
    this.cb.preview(id);
  },
  refreshGold(gold) {
    if (this.mode !== 'build') return;
    $('cd2-dock').querySelectorAll('.cd2-tw').forEach((b) => b.classList.toggle('is-poor', gold < TOWERS[b.dataset.tw].levels[0].cost));
    if (this.sel) { const lv = TOWERS[this.sel].levels[0], ok = $('cd2-dock').querySelector('[data-dock="ok"]'), poor = gold < lv.cost; if (ok.disabled !== poor) this.pick(this.sel, gold); }
  },

  /* 세운 타워: 업그레이드·판매 */
  tower(tw, gold, sellValue, cb) {
    this.cb = cb;
    const t = tw.def, lv = t.levels[tw.level], next = t.levels[tw.level + 1], poor = next && gold < next.cost;
    const html = `<div class="cd2-dock-head"><div class="cd2-dock-tw">${ico(tw.type)}<div><b>${t.name}</b><small><span class="cd2-lv">${[0, 1, 2].map((i) => `<i class="${i <= tw.level ? 'is-on' : ''}"></i>`).join('')}</span>${lv.name} · 격퇴 ${fmt(tw.kills)}</small></div></div><button type="button" class="cd2-iconbtn" data-dock="close" aria-label="닫기">${ico('close')}</button></div>
      ${statChips(t, lv, next)}
      <div class="cd2-dock-actions">
        <button type="button" class="cd2-pill cd2-pill-line" data-dock="sell">${ico('sell')}판매 <i>+${fmt(sellValue)}</i></button>
        <button type="button" class="cd2-pill cd2-pill-gold" data-dock="up" ${!next || poor ? 'disabled' : ''}>${next ? (poor ? `골드 ${fmt(next.cost - gold)} 부족` : `${ico('up')}${next.name} <i>${ICON.coin}${next.cost}</i>`) : '최고 단계'}</button>
      </div>`;
    this.open(html, 'tower');
    this.towerId = tw.id; this.towerKey = tw.level + ':' + (poor ? 1 : 0);
    const el = $('cd2-dock');
    el.querySelector('[data-dock="close"]').addEventListener('click', () => cb.close());
    el.querySelector('[data-dock="sell"]').addEventListener('click', () => cb.sell());
    el.querySelector('[data-dock="up"]').addEventListener('click', () => cb.upgrade());
  }
};

/* ---------- 결과 ---------- */
let countRaf = 0;
function countUp(el, to, ms = 1100) {
  cancelAnimationFrame(countRaf);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const tick = (now) => { const f = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - f, 4); el.textContent = fmt(Math.round(to * e)); if (f < 1) countRaf = requestAnimationFrame(tick); };
  countRaf = requestAnimationFrame(tick);
}
export function renderResult(r, sv, nextOpen) {
  const st = STAGES[r.stage - 1], win = r.cleared, rk = rankOf(r.score);
  $('cd2-result').classList.toggle('is-win', win); $('cd2-result').classList.toggle('is-lose', !win);
  $('cd2-res-k').innerHTML = `<i></i>STAGE ${pad2(r.stage)} · ${st.en} — ${win ? 'CLEAR' : 'DEFEAT'}`;
  $('cd2-res-title').textContent = win ? COPY.clear.title : COPY.gameOver.title;
  $('cd2-res-body').textContent = win ? `스테이지 ${r.stage} 「${st.name}」 완전 방어 성공.` : `웨이브 ${r.wave}에서 방어선이 무너졌습니다.`;
  countUp($('cd2-res-score'), r.score);
  $('cd2-res-wave').textContent = r.wave + '/' + r.totalWaves;
  $('cd2-res-kill').textContent = fmt(r.kills);
  $('cd2-res-time').textContent = Math.floor(r.playSeconds / 60) + ':' + pad2(r.playSeconds % 60);
  $('cd2-res-lives').textContent = r.lives + '/' + st.lives;
  $('cd2-res-rank').textContent = rk.name;
  $('cd2-res-rank-sub').textContent = rk.next ? `다음 등급 「${rk.next.name}」까지 ${fmt(rk.next.min - r.score)}점` : '최고 등급';
  const ns = $('cd2-next-stage');
  ns.hidden = !(win && nextOpen);
  if (!ns.hidden) $('cd2-next-stage-label').textContent = `스테이지 ${r.stage + 1} 「${STAGES[r.stage].name}」`;
  $('cd2-retry').classList.toggle('cd2-pill-gold', ns.hidden); $('cd2-retry').classList.toggle('cd2-pill-line', !ns.hidden);
  $('cd2-res-cta-line').textContent = win ? COPY.clear.body : COPY.gameOver.body;
  $('cd2-res-cta-label').textContent = win ? '서울비디치과 예약' : COPY.gameOver.cta;
  $('cd2-res-cta').href = '/reservation?utm_source=cavity_defense&utm_medium=game&utm_campaign=' + (win ? 'clear' : 'gameover');
  $('cd2-nick').value = sv.nick || '';
  const sub = $('cd2-nick-submit'); sub.disabled = false; sub.textContent = '등록';
  $('cd2-nick').disabled = false;
  $('cd2-nick-msg').textContent = '등록하면 상위 몇 % 인지 알려드립니다. 등록은 선택입니다.';
  $('cd2-nick-msg').classList.remove('is-done');
  $('cd2-result').scrollTop = 0;
}

export function renderBoard(listEl, data, myId, limit) {
  if (data === 'loading') { listEl.innerHTML = '<li class="cd2-lb-empty">불러오는 중</li>'; return; }
  if (!data || !Array.isArray(data.scores)) { listEl.innerHTML = '<li class="cd2-lb-empty">순위를 불러오지 못했습니다.</li>'; return; }
  if (!data.scores.length) { listEl.innerHTML = '<li class="cd2-lb-empty">아직 기록이 없습니다. 첫 수호자가 되어 보세요.</li>'; return; }
  listEl.innerHTML = data.scores.slice(0, limit).map((s, i) =>
    `<li class="${myId && s.id === myId ? 'is-me' : ''}${i < 3 ? ' is-top' : ''}"><span class="cd2-lb-no">${pad2(i + 1)}</span><span class="cd2-lb-nick">${escapeHtml(s.nickname)}</span><span class="cd2-mono cd2-lb-st">S${Number(s.stage) || 1}${s.cleared ? ' CLEAR' : ' W' + (Number(s.wave) || 0)}</span><b>${fmt(Number(s.score) || 0)}</b></li>`).join('');
}

export function foeInfo(type) { const d = unitDef(type); return d ? d.name + ' — ' + d.desc : ''; }
