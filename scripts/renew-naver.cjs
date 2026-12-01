// RN-NAVER-1201: 네이버 예약을 한 번에 누를 수 있게 한다(한국어 공통 틀 페이지).
// 원본 HTML 은 고치지 않고 dist 에서만 넣는다(scripts/post-build.cjs 가 호출). 서버 생성 페이지는 src/index.tsx 의 같은 함수(rnNaver)가 넣는다 — 고칠 때 두 곳을 같이.
// 하는 일: ① 휴대폰 하단 탭바에 「네이버 예약」 칸(예약 칸 앞) ② PC 머리줄 예약 버튼 앞에 「네이버 예약」 ③ 모바일 메뉴의 예약하기 아래에 한 줄.
// 주소는 기존 네이버 예약 링크(naver.me/5yPnKmqQ)라 클릭 측정(naver_booking_click)은 그대로 잡힌다.
const URL = 'https://naver.me/5yPnKmqQ';
const N = '<svg class="rn-nv-n" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" rx="4.5" fill="#03C75A"/><path fill="#fff" d="M11.4 10.3 8.5 6H6v8h2.6V9.7l2.9 4.3H14V6h-2.6z"/></svg>';
const A = ' href="' + URL + '" target="_blank" rel="noopener"';
function apply(html) {
  if (!/<html\b[^>]*\blang="ko/i.test(html) || html.indexOf('rn-nv') !== -1) return html;
  // ① 하단 탭바
  html = html.replace(/(<div class="mobile-bottom-cta)((?:(?!<\/div>)[\s\S])*?)(<a\b[^>]*\bclass="mobile-cta-btn reserve)/, (m, a, b, c) =>
    b.indexOf('naver.me') !== -1 ? m : a + ' rn-nv5' + b + '<a' + A + ' class="mobile-cta-btn rn-nv">' + N + '<span>네이버 예약</span></a>' + c);
  // ② PC 머리줄
  html = html.replace(/(<a\b[^>]*\bclass="btn-reserve[^"]*")/, '<a' + A + ' class="btn-naver rn-nv" data-cta-location="header">' + N + '네이버 예약</a>$1');
  // ③ 모바일 메뉴
  html = html.replace(/(<li>\s*<a\b[^>]*\bclass="highlight"[^>]*>(?:(?!<\/li>)[\s\S])*?<\/li>)/, '$1<li><a' + A + ' class="highlight rn-nv">' + N + ' 네이버 예약</a></li>');
  // ④ RN-INCTA-1201: 진료 페이지 본문 중간 예약 띠 — 치료 과정 뒤, 비용 안내 뒤 (새 의료 문구 없음, 버튼만)
  for (const id of ['tg-journey', 'tg-cost']) {
    const st = html.search(new RegExp('<section\\b[^>]*\\bid="' + id + '"'));
    if (st === -1) continue;
    const en = html.indexOf('</section>', st);
    if (en === -1 || html.slice(st + 8, en).indexOf('<section') !== -1) continue;
    const at = en + '</section>'.length;
    html = html.slice(0, at) + '<aside class="rn-incta" aria-label="예약 안내" data-cta-location="inline-' + id + '"><div class="rn-incta-in"><p>' + (id === 'tg-cost' ? '내 경우의 비용과 일정은 상담에서 확인하세요' : '궁금한 점은 상담에서 직접 물어보세요') + '</p><div class="rn-incta-b"><a' + A + ' class="rn-incta-nv rn-nv">' + N + '네이버 예약</a><a href="/reservation" class="rn-incta-rs">상담 예약</a><a href="tel:041-415-2892" class="rn-incta-tel">041-415-2892</a></div></div></aside>' + html.slice(at);
  }
  return html;
}
module.exports = { apply };
