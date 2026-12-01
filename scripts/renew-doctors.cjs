// RN-DRX-1201: 의료진 목록(/doctors/) 새 배치. 원본 HTML 은 고치지 않고 dist 에서만 넣는다(scripts/post-build.cjs 가 호출).
// 하는 일: <html> 에 rn-drx, 첫 화면 아래 14인 얼굴 띠(카드에서 이름·사진·주소를 그대로 가져옴), 대표원장 3인 카드에 rn-lead. 문구는 새로 쓰지 않는다.
function apply(html, ver) {
  if (html.indexOf('rn-drx') !== -1 || html.indexOf('class="doctors-grid"') === -1) return html;
  const cards = [];
  const re = /<a href="(\/doctors\/[a-z0-9-]+)" class="doctor-card-v2"[\s\S]*?<img src="([^"]+)" alt="([^"]*)"[\s\S]*?<h3>([^<]+)<\/h3>/g;
  let m; while ((m = re.exec(html))) cards.push({ href: m[1], src: m[2], alt: m[3], name: m[4].trim() });
  if (cards.length < 3) return html;
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const wall = '<section class="rn-drw" aria-label="의료진 ' + cards.length + '인"><div class="rn-drw-in"><p class="rn-drw-h"><b>' + cards.length + '</b><span>DOCTORS</span></p><ul>'
    + cards.map((c) => '<li><a href="' + c.href + '"><img src="' + esc(c.src) + '" alt="' + esc(c.alt) + '" width="300" height="400" loading="lazy" decoding="async"><span>' + esc(c.name) + '</span></a></li>').join('')
    + '</ul></div></section>';
  const hs = html.indexOf('<section class="hero"');
  const he = hs === -1 ? -1 : html.indexOf('</section>', hs);
  if (he === -1) return html;
  html = html.slice(0, he + 10) + wall + html.slice(he + 10);
  let n = 0;
  html = html.replace(/<a href="\/doctors\/[a-z0-9-]+" class="doctor-card-v2"/g, (x) => (n++ < 3 ? x.replace('class="doctor-card-v2"', 'class="doctor-card-v2 rn-lead"') : x));
  const t = html.match(/<html\b[^>]*>/i);
  if (!t) return html;
  html = html.replace(t[0], /\bclass="/.test(t[0]) ? t[0].replace(/\bclass="/, 'class="rn-drx ') : t[0].replace(/<html\b/i, '<html class="rn-drx"'));
  return html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/renew-drx.css?v=' + ver + '"></head>');
}
module.exports = { apply };
