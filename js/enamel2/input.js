// 입력: 키보드+마우스, 터치(조이스틱·시점 드래그·버튼)
export function createInput(canvas, touchRoot) {
  const keys = new Set(), pressed = new Set(), held = new Set();
  const st = { x: 0, y: 0, lookX: 0, lookY: 0, touch: matchMedia('(pointer:coarse)').matches, enabled: false, onTouchMode: null, onAny: null };
  const MAP = { Space: 'jump', KeyJ: 'attack', KeyK: 'attack', ShiftLeft: 'dodge', ShiftRight: 'dodge', KeyE: 'interact', Enter: 'interact', Escape: 'pause', KeyP: 'pause' };
  const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  addEventListener('keydown', e => {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const a = MAP[e.code];
    if (a === 'pause') { if (!e.repeat) pressed.add('pause'); return; }
    if (!st.enabled) return;
    if (a || MOVE.includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code); if (a) { pressed.add(a); held.add(a); } st.onAny?.();
  });
  addEventListener('keyup', e => { keys.delete(e.code); const a = MAP[e.code]; if (a) held.delete(a); });
  addEventListener('blur', () => { keys.clear(); held.clear(); joy.id = null; stick(0, 0); });

  // 마우스: 드래그는 시점, 짧은 클릭은 공격
  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    if (!st.enabled) return;
    if (e.pointerType === 'touch') { setTouch(true); if (!look.id) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; } return; }
    setTouch(false); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, t: performance.now(), button: e.button }; canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') { if (look.id === e.pointerId) { st.lookX += (e.clientX - look.x) * 1.5; st.lookY += (e.clientY - look.y) * 1.5; look.x = e.clientX; look.y = e.clientY; } return; }
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    if (drag.moved > 6) { st.lookX += dx; st.lookY += dy; }
  });
  const up = e => {
    if (e.pointerType === 'touch') { if (look.id === e.pointerId) look.id = null; return; }
    if (drag && drag.id === e.pointerId) { if (st.enabled && drag.button === 0 && drag.moved <= 6 && performance.now() - drag.t < 350) pressed.add('attack'); drag = null; }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // 터치
  const look = { id: null, x: 0, y: 0 }, joy = { id: null, ox: 0, oy: 0 };
  const zone = touchRoot.querySelector('#joy-zone'), base = touchRoot.querySelector('#joy'), knob = base.querySelector('i');
  function setTouch(v) { if (st.touch !== v) { st.touch = v; st.onTouchMode?.(v); } }
  function stick(x, y) { st.jx = x; st.jy = y; knob.style.transform = `translate(${x * 34}px,${-y * 34}px)`; }
  st.jx = st.jy = 0;
  zone.addEventListener('pointerdown', e => {
    if (!st.enabled || joy.id != null) return; e.preventDefault(); setTouch(true);
    const r = base.getBoundingClientRect(); joy.id = e.pointerId; joy.ox = r.left + r.width / 2; joy.oy = r.top + r.height / 2; zone.setPointerCapture?.(e.pointerId); moveJoy(e);
  });
  function moveJoy(e) { let dx = (e.clientX - joy.ox) / 46, dy = (e.clientY - joy.oy) / 46; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } stick(dx, -dy); }
  zone.addEventListener('pointermove', e => { if (joy.id === e.pointerId) moveJoy(e); });
  const joyUp = e => { if (joy.id === e.pointerId) { joy.id = null; stick(0, 0); } };
  zone.addEventListener('pointerup', joyUp); zone.addEventListener('pointercancel', joyUp);
  for (const b of touchRoot.querySelectorAll('[data-act]')) {
    const a = b.dataset.act;
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (!st.enabled) return; setTouch(true); pressed.add(a); held.add(a); b.classList.add('on'); b.setPointerCapture?.(e.pointerId); st.onAny?.(); });
    const off = () => { held.delete(a); b.classList.remove('on'); };
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('contextmenu', e => e.preventDefault());
  }

  st.read = () => {
    let x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0), y = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    if (!x && !y) { x = st.jx; y = st.jy; }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } st.x = x; st.y = y;
  };
  st.take = a => pressed.delete(a);
  st.held = a => held.has(a);
  st.press = a => pressed.add(a);
  st.takeLook = () => { const r = [st.lookX, st.lookY]; st.lookX = st.lookY = 0; return r; };
  st.clear = () => { pressed.clear(); held.clear(); keys.clear(); st.lookX = st.lookY = 0; joy.id = null; stick(0, 0); };
  return st;
}
