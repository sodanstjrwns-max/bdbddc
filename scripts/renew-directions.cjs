// RN-DIX-1201: 오시는 길(/directions) 새 배치. 원본 HTML 은 고치지 않고 dist 에서만 넣는다(scripts/post-build.cjs 가 호출).
// 하는 일: <html> 에 rn-dix 를 붙이고 전용 스타일을 연결한다. 구역 순서·문구·주소·시간은 건드리지 않는다(배치는 전부 스타일로).
function apply(html, ver) {
  if (html.indexOf('rn-dix') !== -1 || html.indexOf('class="location-grid"') === -1) return html;
  const t = html.match(/<html\b[^>]*>/i);
  if (!t) return html;
  html = html.replace(t[0], /\bclass="/.test(t[0]) ? t[0].replace(/\bclass="/, 'class="rn-dix ') : t[0].replace(/<html\b/i, '<html class="rn-dix"'));
  return html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/renew-dix.css?v=' + ver + '"></head>');
}
module.exports = { apply };
