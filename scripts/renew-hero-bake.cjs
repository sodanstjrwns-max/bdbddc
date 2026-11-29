// 리뉴얼 첫 화면 사진 틀을 빌드 때 HTML 에 넣는다 (2026-11-25, post-build.cjs 가 부른다)
// js/renew.js 가 띄운 뒤에 끼우던 것과 같은 구조를 문자열 수준에서 만든다. 원고 바이트는 건드리지 않고 감싸는 태그와 사진 틀만 더한다.
// 구조가 예상과 다르면 null 을 돌려주고, 그 쪽은 예전처럼 renew.js 가 끼운다(본문을 잠깐 가리는 rn-wait 방식).
'use strict';
// html 의 from 이후에서 class 에 word 가 든 첫 요소를 찾는다 -> { s, openEnd, closeStart, e }
function findEl(html, from, word, to) {
  const re = new RegExp('<([a-zA-Z][a-zA-Z0-9]*)\\b[^>]*\\bclass="[^"]*(?:^|[\\s"])?\\b' + word + '\\b[^"]*"[^>]*>', 'g');
  re.lastIndex = from;
  let m;
  while ((m = re.exec(html))) {
    if (to != null && m.index >= to) return null;
    const cls = /\bclass="([^"]*)"/.exec(m[0])[1].split(/\s+/);
    if (cls.indexOf(word) === -1) continue; // hero-text-x 같은 부분 일치 제외
    const tag = m[1], openEnd = m.index + m[0].length;
    const t = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi'); t.lastIndex = openEnd;
    let depth = 1, k;
    while ((k = t.exec(html))) {
      if (k[1]) { depth--; if (depth === 0) return { s: m.index, openEnd, closeStart: k.index, e: k.index + k[0].length, open: m[0] }; }
      else if (!/\/>$/.test(k[0])) depth++;
    }
    return null;
  }
  return null;
}
const onlySpace = (s) => /^\s*$/.test(s);
function bake(html, rec) {
  const P = rec.html, W1 = '<div class="rn-gtx">', W2 = '</div>';
  if (!P || html.indexOf('class="rn-drp') !== -1 || html.indexOf('class="rn-strip') !== -1) return null;
  const mainAt = html.search(/<main\b/);
  if (rec.kind === 'aftertext') {
    const hero = findEl(html, mainAt, 'hero'); if (!hero || !/^<section\b/.test(hero.open)) return null;
    const t = findEl(html, hero.openEnd, 'hero-text', hero.closeStart); if (!t) return null;
    return html.slice(0, t.e) + P + html.slice(t.e);
  }
  if (rec.kind === 'flat') {
    const hero = findEl(html, mainAt, 'hero'); if (!hero) return null;
    const c = findEl(html, hero.openEnd, 'hero-content', hero.closeStart); if (!c || /\brn-flat\b/.test(c.open)) return null;
    const open = c.open.replace(/\bclass="([^"]*)"/, 'class="$1 rn-flat"');
    return html.slice(0, c.s) + open + html.slice(c.openEnd, c.closeStart) + P + html.slice(c.closeStart);
  }
  if (rec.kind === 'wrapall') {
    const hs = findEl(html, mainAt, 'hero-section'); if (!hs) return null;
    const c = findEl(html, hs.openEnd, 'hero-content', hs.closeStart); if (!c) return null;
    return html.slice(0, c.openEnd) + W1 + html.slice(c.openEnd, c.closeStart) + W2 + P + html.slice(c.closeStart);
  }
  if (rec.kind === 'guide' || rec.kind === 'fl') {
    const sec = rec.kind === 'guide' ? (findEl(html, 0, 'guide-hero') || findEl(html, 0, 'guide-hub-hero')) : (findEl(html, mainAt, 'treatment-page-hero') || findEl(html, mainAt, 'faq-sub-hero'));
    if (!sec) return null;
    const c = findEl(html, sec.openEnd, 'container', sec.closeStart); if (!c || !onlySpace(html.slice(sec.openEnd, c.s)) || !onlySpace(html.slice(c.e, sec.closeStart))) return null;
    let a = c.openEnd, z = c.closeStart;
    // 맨 앞의 경로 표시(breadcrumb)는 감싸지 않는다. 맨 앞이 아니면 순서가 달라지므로 포기한다.
    const bc = findEl(html, a, 'breadcrumb', z);
    if (bc) { if (!onlySpace(html.slice(a, bc.s))) return null; a = bc.e; if (findEl(html, a, 'breadcrumb', z)) return null; }
    // FAQ 수치 줄은 맨 끝에 있을 때만(사진 아래 전체 폭으로 남긴다)
    let tail = '';
    if (rec.kind === 'fl') {
      const st = findEl(html, a, 'faq-hero-stats', z);
      if (st) { if (!onlySpace(html.slice(st.e, z))) return null; tail = html.slice(st.s, z); z = st.s; }
    }
    return html.slice(0, a) + W1 + html.slice(a, z) + W2 + P + tail + html.slice(c.closeStart);
  }
  if (rec.kind === 'io') {
    const sec = findEl(html, mainAt, 'io-hero'); if (!sec) return null;
    const c = findEl(html, sec.openEnd, 'io-wrap', sec.closeStart); if (!c) return null;
    return html.slice(0, c.closeStart) + P + html.slice(c.closeStart);
  }
  return null;
}
module.exports = { bake };
