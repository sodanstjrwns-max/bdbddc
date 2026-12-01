/**
 * bd-smart-cta.js v1.1 (2026-11-10: 모바일 하단 바를 사이트 공통 4버튼 구성으로 통일)
 * 콘텐츠 페이지(가이드·칼럼·블로그) 전용 스마트 CTA
 *
 * ── 배경 ──────────────────────────────────────────────────────────
 * 월 4.4만 세션 중 다수가 /guide·/column·/blog 정보성 콘텐츠로 유입되지만,
 * 이 페이지들에는 예약으로 이어지는 다리(CTA)가 없었다.
 * 끝까지 읽은 독자(content_read_complete 75%+)가 그대로 이탈하는 구조.
 *
 * ── 동작 ──────────────────────────────────────────────────────────
 * · pageType 판별은 js/analytics.js 의 규칙을 그대로 따른다
 *   (/guide → guide, /blog·/column → content). 단 이 파일은
 *   analytics.js 가 로드되지 않는 페이지(가이드 정적 HTML, 칼럼 SSR)에서도
 *   돌아야 하므로 판별 로직을 자체 내장한다.
 * · 한국어 페이지에서만 동작 (/jp /en /cn /vi /th /ru 제외 — CTA 문구가 한국어).
 * · 본문(main) 하단에 CTA 카드 + 모바일 하단 고정 바를 삽입.
 * · /api/geo 가 local:true 면 "천안·아산에서 보고 계시다면" 배너 추가 노출.
 *   (IP·개인정보 저장 없음 — 워커가 CF 지역 필드만 읽어 boolean으로 반환)
 * · 클릭 시 gtag('event','cta_click',{page_type, area, target}) 전송.
 *
 * 로드 경로: scripts/tracking-head.html (정적 HTML, 빌드 주입)
 *          + src/lib/layout.ts TRACKING_HEAD (SSR)
 */
(function () {
  'use strict';
  if (window._bdSmartCtaDone) return;
  window._bdSmartCtaDone = 1;

  var path = location.pathname;

  // 다국어 페이지 제외 (CTA 문구가 한국어)
  if (/^\/(jp|en|cn|vi|th|ru)(\/|$)/.test(path)) return;

  // pageType 판별 — js/analytics.js 와 동일 규칙의 부분집합
  var pageType = '';
  if (path.indexOf('/guide') === 0) pageType = 'guide';
  else if (path.indexOf('/blog') === 0 || path.indexOf('/column') === 0) pageType = 'content';
  if (!pageType) return;

  // 기존 대표번호·네이버예약 링크 재사용 (전 사이트 공통)
  var TEL = 'tel:041-415-2892';
  var NAVER = 'https://naver.me/5yPnKmqQ';
  var KAKAO = 'https://pf.kakao.com/_Cxivlxb';

  var geoArea = ''; // 'cheonan' | 'asan' | ''
  var geoLocal = false;

  function buildButtons(cls) {
    var telBtn = document.createElement('a');
    telBtn.href = TEL;
    telBtn.className = cls + '__btn ' + cls + '__btn--tel';
    telBtn.innerHTML = '📞 전화하기';
    telBtn.setAttribute('data-cta-location', cls === 'bd-scta-bar' ? 'floating' : 'article_end');

    var nvBtn = document.createElement('a');
    nvBtn.href = NAVER;
    nvBtn.target = '_blank';
    nvBtn.rel = 'noopener';
    nvBtn.className = cls + '__btn ' + cls + '__btn--naver';
    nvBtn.textContent = '네이버 예약';
    nvBtn.setAttribute('data-cta-location', cls === 'bd-scta-bar' ? 'floating' : 'article_end');

    return [telBtn, nvBtn];
  }

  // 모바일 하단 고정 바 — 사이트 공통 하단 버튼(전화·카카오톡·예약·오시는 길)과 같은 구성 (2026-11-10)
  function buildBar() {
    var items = [
      ['전화', TEL, 'tel', false],
      ['카카오톡', KAKAO, 'kakao', true],
      ['예약', '/reservation', 'reserve', false],
      ['오시는 길', '/directions', 'location', false]
    ];
    return items.map(function (it) {
      var a = document.createElement('a');
      a.href = it[1];
      a.className = 'bd-scta-bar__btn bd-scta-bar__btn--' + it[2];
      a.textContent = it[0];
      a.setAttribute('data-cta-location', 'floating');
      if (it[3]) { a.target = '_blank'; a.rel = 'noopener'; }
      return a;
    });
  }

  // 공통 스타일(site-v5.css)과 아이콘 글꼴이 있는 페이지에서는 다른 페이지와 똑같은 하단 버튼을 그대로 쓴다.
  function buildSharedBar() {
    if (!document.querySelector('link[href*="site-v5.css"]') || !document.querySelector('link[href*="fontawesome"]')) return null;
    var bar = document.createElement('div');
    bar.className = 'mobile-bottom-cta mobile-only rn-nv5';
    bar.setAttribute('aria-label', '빠른 연락');
    bar.setAttribute('data-cta-location', 'floating');
    bar.innerHTML = '<a href="' + TEL + '" class="mobile-cta-btn phone"><i class="fas fa-phone-alt"></i><span>전화</span></a>'
      + '<a href="' + KAKAO + '" target="_blank" rel="noopener" class="mobile-cta-btn kakao"><i class="fas fa-comment"></i><span>카카오톡</span></a>'
      + '<a href="https://naver.me/5yPnKmqQ" target="_blank" rel="noopener" class="mobile-cta-btn rn-nv"><svg class="rn-nv-n" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" rx="4.5" fill="#03C75A"/><path fill="#fff" d="M11.4 10.3 8.5 6H6v8h2.6V9.7l2.9 4.3H14V6h-2.6z"/></svg><span>네이버 예약</span></a>'
      + '<a href="/reservation" class="mobile-cta-btn reserve primary"><i class="fas fa-calendar-check"></i><span>예약</span></a>'
      + '<a href="/directions" class="mobile-cta-btn location"><i class="fas fa-map-marker-alt"></i><span>오시는 길</span></a>';
    return bar;
  }

  var BLOG_TREATMENTS = [
    [/임플란트/, 'implant', '임플란트'], [/틀니/, 'denture', '틀니'], [/인비절라인|투명교정/, 'invisalign', '인비절라인'],
    [/교정|유지장치/, 'orthodontics', '치아교정'], [/라미네이트/, 'glownate', '라미네이트(글로우네이트)'], [/미백/, 'whitening', '치아미백'],
    [/사랑니/, 'wisdom-tooth', '사랑니 발치'], [/신경치료/, 'root-canal', '신경치료'], [/크라운/, 'crown', '크라운'], [/레진/, 'resin', '레진치료'],
    [/충치/, 'cavity', '충치치료'], [/스케일링|치석/, 'scaling', '스케일링'], [/잇몸|치주/, 'gum', '잇몸치료'],
    [/턱관절/, 'tmj', '턱관절장애'], [/이갈이/, 'bruxism', '이갈이·이악물기'], [/소아|어린이|아이 /, 'pediatric', '소아치과'],
    [/치실|칫솔|치간|구강세정기|혀클리너|가글|치약|양치/, 'prevention', '예방 진료']
  ];
  function relatedTreatment() {
    if (!/^\/blog\/[^/]+/.test(path)) return null;
    var h1 = document.querySelector('main h1') || document.querySelector('h1');
    var title = h1 ? h1.textContent : document.title;
    for (var i = 0; i < BLOG_TREATMENTS.length; i++) {
      if (BLOG_TREATMENTS[i][0].test(title)) return ['/treatments/' + BLOG_TREATMENTS[i][1], BLOG_TREATMENTS[i][2]];
    }
    return null;
  }

  function injectStyles() {
    var css = ''
      + '.bd-scta{max-width:900px;margin:48px auto 32px;padding:0 24px}'
      + '.bd-scta__card{background:#f8f6f3;border:1px solid #e8e0d6;border-radius:16px;padding:28px 24px;text-align:center}'
      + '.bd-scta__geo{display:none;background:linear-gradient(135deg,#6B4226,#8B5E3C);color:#fff;border-radius:12px;padding:12px 16px;margin-bottom:16px;font-size:.95rem;font-weight:600;line-height:1.5}'
      + '.bd-scta__geo.show{display:block}'
      + '.bd-scta__title{font-size:1.15rem;font-weight:800;color:#1a1917;margin:0 0 6px}'
      + '.bd-scta__sub{font-size:.9rem;color:#78716C;margin:0 0 18px}'
      + '.bd-scta__btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}'
      + '.bd-scta__btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:12px 28px;border-radius:50px;font-size:1rem;font-weight:700;text-decoration:none;transition:all .2s}'
      + '.bd-scta__btn--tel{background:#6B4226;color:#fff}'
      + '.bd-scta__btn--tel:hover{background:#5a3720;color:#fff}'
      + '.bd-scta__btn--naver{background:#fff;color:#6B4226;border:2px solid #C8A97E}'
      + '.bd-scta__btn--naver:hover{background:#C8A97E;color:#fff}'
      + '.bd-scta-bar{display:none}'
      + '@media(max-width:768px){'
      +   '.bd-scta-bar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:9990;background:#fff;border-top:1px solid #e8e0d6;box-shadow:0 -4px 16px rgba(0,0,0,.08);padding:10px 10px calc(10px + env(safe-area-inset-bottom));gap:6px}'
      +   '.bd-scta-bar__btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:48px;border-radius:12px;font-size:.95rem;font-weight:700;text-decoration:none}'
      +   '.bd-scta-bar__btn{background:#fff;color:#44403C;border:1px solid #e8e0d6;white-space:nowrap;padding:0 4px}'
      +   '.bd-scta-bar__btn--reserve{background:#6B4226;color:#fff;border-color:#6B4226}'
      +   'body.bd-scta-pad{padding-bottom:76px}'
      + '}';
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    return st;
  }

  function render() {
    var styleEl = injectStyles();

    // 1) 본문 하단 CTA 카드 — <main> 끝, 없으면 footer 앞, 그것도 없으면 body 끝
    var wrap = document.createElement('div');
    wrap.className = 'bd-scta';
    var card = document.createElement('div');
    card.className = 'bd-scta__card';

    var geo = document.createElement('div');
    geo.className = 'bd-scta__geo';
    geo.id = 'bdSctaGeo';
    geo.textContent = '천안·아산에서 첫 상담을 준비한다면, 방문 자료와 일정을 먼저 확인해 주세요.';
    card.appendChild(geo);

    var title = document.createElement('p');
    title.className = 'bd-scta__title';
    title.textContent = '읽고도 마음에 남는 걱정이 있으신가요?';
    card.appendChild(title);

    var sub = document.createElement('p');
    sub.className = 'bd-scta__sub';
    sub.textContent = '치료를 미리 결정하지 않아도 괜찮습니다. 지금 불편한 점부터 말씀해 주세요. 서울비디치과 · 천안 불당동';
    card.appendChild(sub);

    var btns = document.createElement('div');
    btns.className = 'bd-scta__btns';
    buildButtons('bd-scta').forEach(function (b) { btns.appendChild(b); });
    card.appendChild(btns);
    var prep = document.createElement('a');
    prep.href = '/reservation#visit-preparation';
    prep.textContent = '첫 상담 준비 · 지역별 방문 안내 →';
    prep.style.cssText = 'display:inline-block;margin-top:16px;color:#6B4226;text-decoration:underline;font-size:.9rem';
    card.appendChild(prep);
    // 블로그 글: 제목의 주제어에 맞는 진료 안내를 카드 안에서 바로 연결한다 (2026-11-10).
    var related = relatedTreatment();
    if (related) {
      var rel = document.createElement('a');
      rel.href = related[0];
      rel.textContent = '관련 진료 안내 · ' + related[1] + ' →';
      rel.setAttribute('data-cta-location', 'article_related');
      rel.style.cssText = 'display:block;margin-top:12px;color:#6B4226;font-weight:700;text-decoration:underline;font-size:.95rem';
      card.appendChild(rel);
    }
    wrap.appendChild(card);

    function placeCard() {
      var main = document.querySelector('main');
      var footer = document.querySelector('footer');
      if (main) main.appendChild(wrap);
      else if (footer && footer.parentNode) footer.parentNode.insertBefore(wrap, footer);
      else document.body.appendChild(wrap);
    }
    placeCard();

    // 2) 모바일 하단 고정 바 (CSS 미디어쿼리로 모바일에서만 표시)
    // 페이지에 공통 하단 버튼이 이미 있으면 겹쳐 넣지 않는다.
    if (!document.querySelector('.mobile-bottom-cta')) {
      var bar = buildSharedBar();
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'bd-scta-bar';
        bar.setAttribute('aria-label', '빠른 연락');
        buildBar().forEach(function (b) { bar.appendChild(b); });
      }
      document.body.appendChild(bar);
      document.body.classList.add('bd-scta-pad');
    }

    // 블로그(외부 서비스 화면)는 화면을 다시 그리면서 우리가 넣은 카드·버튼·스타일을 지운다.
    // 지워지면 다시 붙인다. 다른 페이지에서는 감시하지 않는다.
    if (path.indexOf('/blog') === 0 && window.MutationObserver) {
      var pending = false;
      var barEl = document.querySelector('.bd-scta-bar, .mobile-bottom-cta');
      var restore = function () {
        pending = false;
        if (!styleEl.isConnected) document.head.appendChild(styleEl);
        if (!wrap.isConnected) placeCard();
        if (barEl && !barEl.isConnected) document.body.appendChild(barEl);
      };
      var watcher = new MutationObserver(function () {
        if (pending || (styleEl.isConnected && wrap.isConnected && (!barEl || barEl.isConnected))) return;
        pending = true;
        setTimeout(restore, 50);
      });
      watcher.observe(document.documentElement, { childList: true, subtree: true });
      window.addEventListener('pagehide', function () { watcher.disconnect(); }, { once: true });
    }

    // 3) 지역 감지 — 실패해도 CTA는 그대로 (배너만 생략)
    try {
      fetch('/api/geo', { credentials: 'omit' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (d && d.local) {
            geoLocal = true;
            geoArea = d.area || '';
            geo.classList.add('show');
          }
        })
        .catch(function () { /* silent */ });
    } catch (e) { /* silent */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
