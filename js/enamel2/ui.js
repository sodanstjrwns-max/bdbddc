// 화면 글자와 계기: 시작·HUD·미니맵·큰 타이포·일시정지·엔딩
import { MAX_HP, objective, formatTime, litCount } from './rules.js';
import { BEACONS, SPOTS } from './terrain.js';

const $ = id => document.getElementById(id);
export function createUI() {
  const el = {};
  for (const id of ['title-screen', 'hud', 'help-screen', 'pause-screen', 'end-screen', 'nogl-screen', 'start', 'fresh', 'title-help', 'load-label', 'load-bar', 'load-detail', 'hearts', 'stamina', 'shards', 'quest-tag', 'quest-title', 'quest-count', 'sound', 'pause', 'map', 'boss-bar', 'marks', 'interact', 'interact-label', 't-interact', 'toast', 'keys', 'hurt', 'card', 'card-tag', 'card-title', 'card-sub', 'fade', 'close-help', 'close-help-label', 'resume', 'help', 'q-high', 'q-low', 's-on', 's-off', 'restart', 'again', 'pause-note', 'end-time', 'end-shards', 'end-deaths', 'touch']) el[id] = $(id);
  const ui = { el };
  el.hearts.innerHTML = '<i></i>'.repeat(MAX_HP);
  const hearts = [...el.hearts.children], pips = [...el['quest-count'].children], shardsBox = el.shards.parentElement, bossFill = el['boss-bar'].querySelector('i');
  let lastHp = -1, lastSh = -1, toastT = 0, cardT = 0;
  ui.show = (id, v) => { el[id].hidden = !v; };
  ui.loading = (p, text) => { el['load-bar'].style.width = Math.round(p * 100) + '%'; if (text) el['load-detail'].textContent = String(Math.round(p * 100)).padStart(2, '0') + ' — ' + text; };
  ui.ready = (hasSave, info) => {
    el.start.disabled = false; el['load-label'].textContent = hasSave ? '이어 하기' : '모험 시작'; el.fresh.hidden = !hasSave;
    el['load-detail'].textContent = hasSave ? info : '준비됐습니다'; el['load-bar'].style.width = '100%';
    setTimeout(() => { if (!hasSave) el['load-bar'].parentElement.parentElement.classList.add('done'); }, 900);
  };
  ui.hud = (run, boss) => {
    if (run.hp !== lastHp) { hearts.forEach((h, i) => { h.classList.toggle('off', i >= run.hp); if (i < run.hp && i >= lastHp && lastHp >= 0) { h.classList.add('pop'); setTimeout(() => h.classList.remove('pop'), 350); } }); el.hearts.setAttribute('aria-label', '체력 ' + run.hp); el.hurt.classList.toggle('low', run.hp === 1); lastHp = run.hp; }
    el.stamina.style.transform = `scaleX(${run.stamina / 100})`; el.stamina.classList.toggle('low', run.stamina < 26);
    if (run.shards !== lastSh) { el.shards.textContent = run.shards; if (lastSh >= 0) { shardsBox.classList.remove('pop'); void shardsBox.offsetWidth; shardsBox.classList.add('pop'); } lastSh = run.shards; }
    const b = boss && (boss.fighting || boss.state === 'dying'); el['boss-bar'].hidden = !b; document.body.classList.toggle('boss', !!b);
    if (b) { bossFill.style.transform = `scaleX(${boss.hp / boss.maxHp})`; el['boss-bar'].classList.toggle('tired', boss.state === 'tired'); }
  };
  ui.quest = run => { const o = objective(run), n = litCount(run); el['quest-tag'].textContent = o.tag; el['quest-title'].textContent = o.title; pips.forEach((p, i) => p.classList.toggle('on', i < n)); el['quest-count'].setAttribute('aria-label', '켠 봉화 ' + o.count); };
  ui.toast = (text, sec = 2.6) => { el.toast.textContent = text; el.toast.classList.add('on'); toastT = sec; };
  ui.card = (tag, title, sub, sec = 3.6) => { el.card.hidden = true; void el.card.offsetWidth; el['card-tag'].textContent = tag; el['card-title'].textContent = title; el['card-sub'].textContent = sub || ''; el.card.classList.remove('out'); el.card.hidden = false; cardT = sec; };
  ui.hideCard = () => { cardT = 0; el.card.hidden = true; };
  ui.hurt = () => { el.hurt.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => el.hurt.classList.remove('on'))); };
  ui.fade = v => el.fade.classList.toggle('on', v);
  ui.cine = v => document.body.classList.toggle('cine', v);
  ui.interact = (label, ok = true, short = '') => {
    const show = !!label; el.interact.hidden = !show; el['t-interact'].hidden = !show;
    if (show) { el['interact-label'].textContent = label; el.interact.classList.toggle('no', !ok); el['t-interact'].classList.toggle('no', !ok); el['t-interact'].textContent = short || label; }
  };
  ui.tick = dt => {
    if (toastT > 0 && (toastT -= dt) <= 0) el.toast.classList.remove('on');
    if (cardT > 0 && (cardT -= dt) <= 0) { el.card.classList.add('out'); setTimeout(() => { if (cardT <= 0) el.card.hidden = true; }, 700); }
  };
  ui.sound = on => { el.sound.setAttribute('aria-pressed', on); el.sound.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기'); el['s-on'].setAttribute('aria-pressed', on); el['s-off'].setAttribute('aria-pressed', !on); };
  ui.quality = q => { el['q-high'].setAttribute('aria-pressed', q === 'high'); el['q-low'].setAttribute('aria-pressed', q === 'low'); };
  ui.end = run => { el['end-time'].textContent = formatTime(run.time); el['end-shards'].textContent = run.shards; el['end-deaths'].textContent = run.deaths; el['end-screen'].hidden = false; };

  // 화면 밖 목표를 가리키는 표식
  const marks = [0, 1, 2, 3].map(() => { const m = document.createElement('div'); m.className = 'mk'; m.hidden = true; el.marks.append(m); return m; });
  ui.marks = (targets, project, w, h) => {
    marks.forEach((m, i) => {
      const t = targets[i]; if (!t) { m.hidden = true; return; }
      const p = project(t.x, t.y, t.z); let x = p.x, y = p.y;
      const padX = 34, top = 150, bot = h - (document.body.classList.contains('touch') ? 230 : 110);
      if (p.behind) { x = w - x; y = bot; }
      x = Math.max(padX, Math.min(w - padX, x)); y = Math.max(top, Math.min(bot, y));
      m.hidden = false; m.classList.toggle('goal', !!t.goal); m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      const txt = Math.round(t.d) + 'm'; if (m.textContent !== txt) m.textContent = txt;
    });
  };

  // 미니맵 (북쪽이 위)
  const mc = el.map.getContext('2d'), MS = 176, MR = 125;
  ui.map = (base, s) => {
    const k = MS / (MR * 2), px = x => (x + MR) * k, pz = z => (z + MR) * k;
    mc.clearRect(0, 0, MS, MS); mc.save(); mc.beginPath(); mc.arc(MS / 2, MS / 2, MS / 2, 0, 6.3); mc.clip();
    mc.globalAlpha = .8 + .2 * s.dawn; mc.drawImage(base, 0, 0, MS, MS); mc.globalAlpha = 1;
    mc.fillStyle = `rgba(16,12,8,${.22 * (1 - s.dawn)})`; mc.fillRect(0, 0, MS, MS);
    const c = SPOTS.citadel; mc.fillStyle = s.run.finished ? '#FFE9B8' : '#B5A896'; mc.fillRect(px(c.x) - 6, pz(c.z) - 3, 12, 6); mc.fillRect(px(c.x) - 2, pz(c.z) - 8, 4, 6);
    BEACONS.forEach((b, i) => {
      const x = px(b.x), y = pz(b.z), lit = s.run.lit[i];
      if (lit) { const g = mc.createRadialGradient(x, y, 0, x, y, 20); g.addColorStop(0, 'rgba(255,214,140,.75)'); g.addColorStop(1, 'rgba(255,214,140,0)'); mc.fillStyle = g; mc.beginPath(); mc.arc(x, y, 20, 0, 6.3); mc.fill(); }
      mc.save(); mc.translate(x, y); mc.rotate(Math.PI / 4); mc.lineWidth = 1.6; mc.strokeStyle = '#E3C898'; mc.fillStyle = lit ? '#FFE9B8' : '#100C08'; mc.fillRect(-4, -4, 8, 8); mc.strokeRect(-4, -4, 8, 8); mc.restore();
    });
    mc.fillStyle = '#FF6A4A'; for (const e of s.foes) { mc.beginPath(); mc.arc(px(e.x), pz(e.z), e.big ? 3.4 : 2, 0, 6.3); mc.fill(); }
    mc.translate(px(s.x), pz(s.z)); mc.rotate(-s.yaw + Math.PI); mc.fillStyle = '#FFF9EE'; mc.strokeStyle = '#100C08'; mc.lineWidth = 1.5; mc.beginPath(); mc.moveTo(0, -8); mc.lineTo(5.5, 6); mc.lineTo(0, 3); mc.lineTo(-5.5, 6); mc.closePath(); mc.stroke(); mc.fill();
    mc.restore();
  };
  ui.resetHud = () => { lastHp = -1; lastSh = -1; };
  return ui;
}
