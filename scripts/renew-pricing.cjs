// RN-PRX-1201: 비용 안내(/pricing) 새 배치. 원본 HTML 은 고치지 않고 dist 에서만 넣는다(scripts/post-build.cjs 가 호출).
// 하는 일: <html> 에 rn-prx, 「치료별 비용」 표 구역을 첫 화면 바로 아래로 올림(가격 정책 구역과 자리 바꿈). 문구·금액은 건드리지 않는다.
function block(html, label) {
  const m = html.match(new RegExp('<section\\b[^>]*aria-label="' + label + '"[^>]*>'));
  if (!m) return null;
  const st = m.index, en = html.indexOf('</section>', st);
  if (en === -1 || html.slice(st + 8, en).indexOf('<section') !== -1) return null;
  return [st, en + 10];
}
function apply(html, ver) {
  if (html.indexOf('rn-prx') !== -1) return html;
  const a = block(html, '가격 정책'), b = block(html, '치료별 비용');
  if (!a || !b || a[1] > b[0]) return html;
  // a(정책) … b(표) → b … a
  html = html.slice(0, a[0]) + html.slice(b[0], b[1]) + html.slice(a[1], b[0]) + html.slice(a[0], a[1]) + html.slice(b[1]);
  const t = html.match(/<html\b[^>]*>/i);
  if (!t) return html;
  html = html.replace(t[0], /\bclass="/.test(t[0]) ? t[0].replace(/\bclass="/, 'class="rn-prx ') : t[0].replace(/<html\b/i, '<html class="rn-prx"'));
  return html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/renew-prx.css?v=' + ver + '"></head>');
}
module.exports = { apply };
