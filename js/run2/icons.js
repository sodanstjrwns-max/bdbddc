/* ============================================================
 * TOOTH RUN 2 — 아이콘(직접 그린 선 그림, 24 격자)
 * ============================================================ */
const S = (d, o = '') => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + o + '>' + d + '</svg>';
export const ICONS = {
  back: S('<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>'),
  arrow: S('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
  down: S('<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>'),
  soundOn: S('<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a7.8 7.8 0 0 1 0 11"/>'),
  soundOff: S('<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z"/><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/>'),
  pause: S('<path d="M8.5 5.5v13"/><path d="M15.5 5.5v13"/>', ' stroke-width="2.6"'),
  play: S('<path d="M8 5.2v13.6L19 12z" fill="currentColor"/>'),
  retry: S('<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5v4.2h4.2"/>'),
  book: S('<path d="M12 6.5c-2-1.4-4.6-1.7-7.5-1.2v12.2c2.9-.5 5.5-.2 7.5 1.2 2-1.4 4.6-1.7 7.5-1.2V5.3c-2.9-.5-5.5-.2-7.5 1.2z"/><path d="M12 6.5v12.2"/>'),
  share: S('<circle cx="6.5" cy="12" r="2.3"/><circle cx="17" cy="6" r="2.3"/><circle cx="17" cy="18" r="2.3"/><path d="m8.6 10.9 6.3-3.7"/><path d="m8.6 13.1 6.3 3.7"/>'),
  talk: S('<path d="M12 4.5c-4.7 0-8.5 3-8.5 6.7 0 2.4 1.6 4.5 4 5.7l-.8 3.1 3.5-2.3c.6.1 1.2.1 1.8.1 4.7 0 8.5-3 8.5-6.6S16.7 4.5 12 4.500z" fill="currentColor" stroke="none"/>'),
  close: S('<path d="m6 6 12 12"/><path d="M18 6 6 18"/>'),
  lock: S('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  check: S('<path d="m5 12.5 4.5 4.500L19 7.5"/>', ' stroke-width="2.2"'),
  tooth: S('<path d="M7.6 3.800c-2.3 0-4.1 1.7-4.1 4.3 0 1.7.6 2.8 1 4.3.5 1.8.6 4 1.2 6 .3 1.1.8 1.8 1.6 1.8 1 0 1.3-1.1 1.6-2.5.4-1.8.9-3.2 3.1-3.200s2.7 1.4 3.1 3.200c.3 1.4.6 2.5 1.6 2.5.8 0 1.3-.7 1.6-1.8.6-2 .7-4.2 1.2-6 .4-1.5 1-2.6 1-4.3 0-2.6-1.8-4.3-4.1-4.3-1.7 0-2.7.9-4.4.9s-2.7-.9-4.4-.9z"/>'),
  toothFill: S('<path d="M7.6 3.800c-2.3 0-4.1 1.7-4.1 4.3 0 1.7.6 2.8 1 4.3.5 1.8.6 4 1.2 6 .3 1.1.8 1.8 1.6 1.8 1 0 1.3-1.1 1.6-2.5.4-1.8.9-3.2 3.1-3.200s2.7 1.4 3.1 3.200c.3 1.4.6 2.5 1.6 2.5.8 0 1.3-.7 1.6-1.8.6-2 .7-4.2 1.2-6 .4-1.5 1-2.6 1-4.3 0-2.6-1.8-4.3-4.1-4.3-1.7 0-2.7.9-4.4.9s-2.7-.9-4.4-.9z" fill="currentColor"/>'),
  shard: S('<path d="M12 2.8 18.5 12 12 21.2 5.5 12z"/><path d="M5.5 12h13"/><path d="M12 2.8 9.5 12l2.5 9.2 2.5-9.200z"/>', ' stroke-width="1.4"'),
  bolt: S('<path d="M13.5 2.8 5.5 13.500h5.300l-1.3 7.7 8-10.700h-5.300z"/>'),
  shield: S('<path d="M12 3.2 5 5.800v5.700c0 4.3 2.9 7.6 7 9.3 4.1-1.7 7-5 7-9.300V5.800z"/><path d="m9 12 2.2 2.200L15.2 10"/>'),
  magnet: S('<path d="M6 4.500v7.300a6 6 0 0 0 12 0V4.500h-4v7.300a2 2 0 0 1-4 0V4.500z"/><path d="M6 8h4"/><path d="M14 8h4"/>'),
  heal: S('<path d="M12 3.200c3 3.9 5.5 6.9 5.5 10.300a5.5 5.5 0 0 1-11 0c0-3.4 2.5-6.4 5.5-10.300z"/><path d="M12 11v5"/><path d="M9.5 13.500h5"/>'),
  trophy: S('<path d="M8 4.500h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.200c0 2.6 1.1 4 3 4.3"/><path d="M16 6h2.800c0 2.6-1.1 4-3 4.3"/><path d="M12 13.500V17"/><path d="M8.5 19.500h7"/><path d="M10 17h4v2.500h-4z"/>'),
  grid: S('<rect x="4.5" y="4.5" width="6" height="6" rx="1.5"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.5"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.5"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.5"/>'),
  crown: S('<path d="M4 17.5 5.5 8l4 4L12 6l2.5 6 4-4 1.5 9.500z"/><path d="M4.5 20h15"/>'),
  near: S('<path d="M4 16c3-6 6.5-9 12-10"/><path d="m12.5 4.5 4 1.3-1.8 3.8"/><path d="M5 20h3"/><path d="M11 20h3"/><path d="M17 20h2"/>'),
  swipe: S('<path d="M9.5 11V5.800a1.5 1.5 0 0 1 3 0V10"/><path d="M12.5 10V8.800a1.5 1.5 0 0 1 3 0v1.7"/><path d="M15.5 10.500a1.5 1.5 0 0 1 3 0V14c0 3.5-2.3 6.5-5.8 6.5-2.4 0-3.7-.9-4.9-2.800L5.3 14c-.6-1 .7-2.2 1.8-1.400l2.4 1.900V11"/>'),
  left: S('<path d="m14 6-6 6 6 6"/>', ' stroke-width="2.2"'),
  right: S('<path d="m10 6 6 6-6 6"/>', ' stroke-width="2.2"'),
  up: S('<path d="m6 14 6-6 6 6"/>', ' stroke-width="2.2"'),
  dn: S('<path d="m6 10 6 6 6-6"/>', ' stroke-width="2.2"'),
  // 장애물
  tartar: S('<path d="M3.5 18.5 6 11l4-2.5 3.5 2 2-3.5 3 3 2 8.500z"/><path d="m10 8.5 1.5 5-3 2"/><path d="m15.5 7 .5 5.5 3 2"/>'),
  sugar: S('<circle cx="12" cy="12" r="4.3"/><path d="M8 10.5 3.5 8v8L8 13.5"/><path d="M16 10.5 20.5 8v8L16 13.5"/><path d="M10 8.300c1.5 2.2 1.5 5.2 0 7.4"/>'),
  soda: S('<path d="M7.5 6.500h9l-.6 13a1.5 1.5 0 0 1-1.5 1.400H9.600a1.5 1.5 0 0 1-1.5-1.400z"/><path d="M8.5 6.5 9.3 4h5.400l.8 2.5"/><path d="M8 11h8"/><path d="M8.2 15h7.6"/>'),
  germ: S('<circle cx="12" cy="12" r="4.6"/><path d="M12 4v3.4"/><path d="M12 16.600V20"/><path d="M4 12h3.4"/><path d="M16.6 12H20"/><path d="m6.3 6.3 2.4 2.4"/><path d="m15.3 15.3 2.4 2.4"/><path d="m17.7 6.3-2.4 2.4"/><path d="m8.7 15.3-2.4 2.4"/><path d="M10.3 11.200h.01"/><path d="M13.7 11.200h.01"/>'),
  ridge: S('<path d="M2.5 18.5 4 13l3-1.5 2.5 1.5 2.5-2.5 3 2 2.5-1.5 2.5 2 1.5 5.500z"/><path d="M12 4v3"/><path d="m9.5 6 2.5-2.500L14.5 6"/>'),
  beam: S('<path d="M4.5 5v15"/><path d="M19.5 5v15"/><path d="M4.5 9.500c5 1.5 10 1.5 15 0"/><path d="M12 14v4.5"/><path d="m9.5 16.5 2.5 2.5 2.5-2.5"/>'),
  key: S('<rect x="3.5" y="5.5" width="17" height="13" rx="3"/>')
};
export function paintIcons(root = document) {
  root.querySelectorAll('[data-ico]').forEach((el) => { const k = el.dataset.ico; if (ICONS[k] && el.dataset.painted !== k) { el.innerHTML = ICONS[k]; el.dataset.painted = k; } });
}
