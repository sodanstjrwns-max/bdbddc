// RN-ALONE-1130: 공통 틀(site-v5.css)을 쓰지 않는 독립 페이지에 리뉴얼 테마 층(css/renew-alone.css)을 붙인다.
// 원본 HTML 은 고치지 않고 dist 에서만 넣는다(scripts/post-build.cjs 가 호출). 본문·메타·링크는 건드리지 않는다.
// 하는 일: <html> 에 rn-al + 유형 표식 클래스, </head> 앞에 서체·테마 스타일 연결.
const TYPES = [
  ['iv2', (h) => h.indexOf('/css/intl-v2.css') !== -1],
  ['guide', (h) => h.indexOf('/css/intl-guide.css') !== -1],
  ['gn', (h) => h.indexOf('class="gn-topnav"') !== -1],
  ['auth', (h) => h.indexOf('class="auth-page"') !== -1],
  ['taxi', (h) => h.indexOf('class="taxi-note"') !== -1],
  ['tour', (h) => h.indexOf('id="stage"') !== -1 && h.indexOf('class="plate"') !== -1],
  // RN-GAME-1130: 게임 2쪽 — 시작 화면·메뉴의 색과 글씨만(3D 장면·조작은 그대로)
  ['enamel', (h) => h.indexOf('/css/enamel.css') !== -1 && h.indexOf('id="title-screen"') !== -1],
  ['cavity', (h) => h.indexOf('data-arcade="defense"') !== -1],
];
// 외국어 페이지 첫 화면 사진(장식): 파일 이름으로 고른다
const PHOTO = [[/implant/, 'surgery'], [/invisalign/, 'scan'], [/laminate/, 'focus'], [/pricing/, 'explain'], [/directions|travel/, 'care'], [/faq/, 'listen']];
const MARK = '<!-- BD-RENEW-ALONE -->';

function apply(html, rel, ver) {
  if (html.indexOf(MARK) !== -1 || html.indexOf('<!-- BD-RENEW -->') !== -1 || html.indexOf('site-v5.css') !== -1) return null;
  const t = TYPES.find((x) => x[1](html));
  if (!t) return null;
  const i = html.search(/<\/head>/i);
  if (i === -1) return null;
  let cls = 'rn-al rn-al-' + t[0];
  let pre = '';
  if (t[0] === 'iv2') {
    const name = rel.split('/').pop();
    const ph = (PHOTO.find((p) => p[0].test(name)) || [0, 'team'])[1];
    cls += ' rn-ph-' + ph;
    pre = '<link rel="preload" as="image" href="/images/renew/hr/' + ph + '-1800.webp" media="(min-width:1000px)">';
  }
  const head = MARK
    + '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500&family=DM+Mono:wght@400;500&display=swap" media="print" onload="this.media=\'all\'">'
    + '<link rel="stylesheet" href="/css/renew-alone.css?v=' + ver + '">' + pre
    // 게임 쪽은 Pretendard 를 안 싣고 있어 제목 서체를 맞추려면 따로 받는다(첫 표시를 막지 않게 뒤에서)
    + (t[0] === 'enamel' || t[0] === 'cavity' ? '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" media="print" onload="this.media=\'all\'">' : '');
  let out = html.slice(0, i) + head + '\n' + html.slice(i);
  // <html ...> 에 클래스 추가
  const m = out.match(/<html\b[^>]*>/i);
  if (!m) return null;
  const tag = /\bclass="/.test(m[0]) ? m[0].replace(/\bclass="/, 'class="' + cls + ' ') : m[0].replace(/<html\b/i, '<html class="' + cls + '"');
  out = out.replace(m[0], tag);
  // 옛 주소창 색(금색)을 홈과 같은 갈색으로
  out = out.replace(/<meta name="theme-color" content="#C9A042">/, '<meta name="theme-color" content="#6B4226">');
  return out;
}
module.exports = { apply, MARK };
