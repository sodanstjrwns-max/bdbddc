/**
 * 진료 페이지 Before/After 케이스 카드 자동 삽입
 * 각 treatments/*.html 페이지에서 로드되며,
 * 페이지 URL에서 카테고리를 추출하여 해당 케이스를 표시합니다.
 */
(function() {
  'use strict';

  // 로케일 감지 (/jp/ = 일본어, /en/ = 영어 페이지)
  var IS_JP = /^\/jp(\/|$)/.test(window.location.pathname);
  var IS_EN = /^\/en(\/|$)/.test(window.location.pathname);

  // URL → 카테고리 매핑
  const path = window.location.pathname.replace(/\/$/, '');
  const slug = path.split('/').pop();
  if (!slug) return;

  // 카테고리 한글 매핑
  const CATS = {
    implant:'임플란트', invisalign:'인비절라인', orthodontics:'치아교정',
    'front-crown':'앞니크라운', pediatric:'소아치과',
    aesthetic:'심미레진', glownate:'글로우네이트', cavity:'충치치료',
    resin:'레진치료', crown:'크라운', inlay:'인레이/온레이',
    'root-canal':'신경치료', 're-root-canal':'재신경치료',
    whitening:'미백', bridge:'브릿지', denture:'틀니',
    scaling:'스케일링', gum:'잇몸치료', periodontitis:'치주염',
    'gum-surgery':'잇몸수술', 'wisdom-tooth':'사랑니발치',
    apicoectomy:'치근단절제술', sedation:'수면치료', prevention:'예방치료',
    tmj:'턱관절(TMJ)', bruxism:'이갈이/브럭시즘', emergency:'응급치료'
  };

  // 카테고리 일본어 표시명 (표시 전용 — API 키는 CATS 한글 그대로)
  const CATS_JA = {
    implant:'インプラント', invisalign:'インビザライン', orthodontics:'歯列矯正',
    'front-crown':'前歯クラウン', pediatric:'小児歯科',
    aesthetic:'審美レジン', glownate:'グロウネイト', cavity:'むし歯治療',
    resin:'レジン治療', crown:'クラウン', inlay:'インレー/オンレー',
    'root-canal':'神経治療（根管治療）', 're-root-canal':'再根管治療',
    whitening:'ホワイトニング', bridge:'ブリッジ', denture:'入れ歯',
    scaling:'スケーリング', gum:'歯周治療', periodontitis:'歯周炎',
    'gum-surgery':'歯肉手術', 'wisdom-tooth':'親知らず抜歯',
    apicoectomy:'歯根端切除術', sedation:'静脈内鎮静治療', prevention:'予防歯科',
    tmj:'顎関節（TMJ）', bruxism:'歯ぎしり', emergency:'救急治療'
  };

  // 카테고리 영어 표시명 (표시 전용 — API 키는 CATS 한글 그대로)
  const CATS_EN = {
    implant:'Dental Implant', invisalign:'Invisalign', orthodontics:'Orthodontics',
    'front-crown':'Front Tooth Crown', pediatric:'Pediatric Dentistry',
    aesthetic:'Cosmetic Bonding', glownate:'Glownate', cavity:'Cavity Treatment',
    resin:'Composite Resin', crown:'Crown', inlay:'Inlay/Onlay',
    'root-canal':'Root Canal', 're-root-canal':'Root Canal Retreatment',
    whitening:'Whitening', bridge:'Dental Bridge', denture:'Denture',
    scaling:'Scaling', gum:'Gum Treatment', periodontitis:'Periodontitis',
    'gum-surgery':'Gum Surgery', 'wisdom-tooth':'Wisdom Tooth Extraction',
    apicoectomy:'Apicoectomy', sedation:'Sedation Dentistry', prevention:'Preventive Care',
    tmj:'TMJ Disorder', bruxism:'Bruxism', emergency:'Emergency Care'
  };

  const catName = CATS[slug];
  if (!catName) return; // 매핑 안 되면 무시
  const catLabel = IS_JP ? (CATS_JA[slug] || catName) : IS_EN ? (CATS_EN[slug] || catName) : catName; // 표시용 라벨
  const rsvPath = IS_JP ? '/jp/reservation' : IS_EN ? '/en/reservation' : '/reservation';

  // ═══ v5.18d: 중간 배치 (Clarity 스크롤맵 분석 — B/A·예약 CTA 하단 도달률 거의 0 → 중간으로 이동) ═══
  function getMidAnchor() {
    // v5.48: 정적 케이스 섹션이 있으면 그 직후(케이스 → 예약) 흐름으로 배치
    var st = document.getElementById('gn-static-cases');
    if (st) return st;
    var sections = document.querySelectorAll('section');
    if (sections.length >= 4) return sections[2];      // 히어로 + 본문 2개 섹션 뒤 = 페이지 중상단
    if (sections.length >= 2) return sections[sections.length - 2];
    return null;
  }

  function insertMidCta() {
    var anchor = getMidAnchor();
    if (!anchor || document.getElementById('midReserveCta')) return null;
    var wrap = document.createElement('section');
    wrap.id = 'midReserveCta';
    wrap.setAttribute('aria-label', IS_JP ? (catLabel + ' 相談予約') : IS_EN ? (catLabel + ' consultation booking') : (catName + ' 상담 예약'));
    wrap.style.cssText = 'padding:0;';
    wrap.innerHTML = '<div class="container" style="max-width:1100px;margin:0 auto;padding:36px 20px;">' +
      '<div style="background:linear-gradient(135deg,#6B4226,#8B5E3C);border-radius:20px;padding:32px 28px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;box-shadow:0 8px 32px rgba(107,66,38,.25);">' +
        '<div>' +
          '<p style="font-size:1.15rem;font-weight:800;color:#fff;margin:0 0 4px;">' + (IS_JP ? catLabel + '、私の場合はどうでしょう？' : IS_EN ? catLabel + ' — what would it look like for me?' : catName + ', 내 경우엔 어떨까요?') + '</p>' +
          '<p style="font-size:.88rem;color:rgba(255,255,255,.85);margin:0;">' + (IS_JP ? 'ソウル大学出身の専門医が直接確認します · 過剰診療のない誠実なカウンセリング' : IS_EN ? 'Reviewed directly by SNU-trained specialists · Honest consultations, no overtreatment' : '서울대 출신 전문의가 직접 확인해드립니다 · 과잉진료 없는 정직한 상담') + '</p>' +
        '</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
          '<a href="' + rsvPath + '?ref_category=' + encodeURIComponent(catName) + '" rel="nofollow" style="display:inline-flex;align-items:center;gap:8px;padding:13px 26px;background:#fff;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:700;font-size:.95rem;white-space:nowrap;"><i class="fas fa-calendar-check"></i> ' + (IS_JP ? '相談を予約する' : IS_EN ? 'Book a Consultation' : '상담 예약하기') + '</a>' +
          '<a href="tel:041-415-2892" style="display:inline-flex;align-items:center;gap:8px;padding:13px 22px;background:rgba(255,255,255,.15);color:#fff;border:1.5px solid rgba(255,255,255,.5);border-radius:50px;text-decoration:none;font-weight:600;font-size:.95rem;white-space:nowrap;"><i class="fas fa-phone"></i> 041-415-2892</a>' +
        '</div>' +
      '</div>' +
    '</div>';
    anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    return wrap;
  }

  // 케이스 유무와 무관하게 중간 CTA 먼저 삽입 (B/A는 로드되면 CTA 바로 위에 붙음)
  insertMidCta();

  // API에서 해당 카테고리 케이스 가져오기
  fetch('/api/cases?category=' + encodeURIComponent(slug))
    .then(function(res) { return res.json(); })
    .then(function(cases) {
      if (!cases || !cases.length) return;
      // v5.48: 정적 SSR 케이스 섹션이 있는 페이지는 동적 삽입 생략 (중복 방지)
      if (document.getElementById('gn-static-cases')) return;
      insertCaseSection(cases, catName, slug);
    })
    .catch(function(e) { console.warn('케이스 로드 실패:', e); });

  function insertCaseSection(cases, catName, slug) {
    // v5.18d: 중간 예약 CTA 바로 앞에 삽입 (B/A를 보고 → 바로 예약하는 흐름)
    var ctaSection = document.getElementById('midReserveCta');
    if (!ctaSection) {
      // 폴백 1: 기존 하단 CTA 섹션 앞
      ctaSection = document.querySelector('.cta-section');
    }
    if (!ctaSection) {
      // 폴백 2: 마지막 section 앞
      var allSections = document.querySelectorAll('main > section');
      if (allSections.length > 1) {
        ctaSection = allSections[allSections.length - 3]; // CTA 앞
      }
    }
    if (!ctaSection) return;

    var section = document.createElement('section');
    section.className = 'content-section';
    section.style.cssText = 'padding:48px 0 40px;background:#faf7f3;';
    
    var maxShow = Math.min(cases.length, 6);
    var cardHtml = '';
    
    for (var i = 0; i < maxShow; i++) {
      var cs = cases[i];
      var hasImg = cs.hasAnyImage || !!cs.beforeImage;
      var imgContent;
      if (cs.beforeImage) {
        imgContent = '<img src="' + cs.beforeImage + '" alt="' + (cs.title || 'Before/After') + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display=\'none\'">';
      } else {
        imgContent = '<div style="width:100%;height:100%;background:linear-gradient(135deg,#e8dfd6,#d4c5b5);display:flex;align-items:center;justify-content:center"><i class="fas fa-teeth" style="font-size:2rem;color:rgba(107,66,38,0.2)"></i></div>';
      }
      
      cardHtml += '<div class="ba-case-card" data-case-href="/cases/' + cs.id + '" style="display:block;background:#fff;border:1px solid #e8e0d8;border-radius:16px;overflow:hidden;text-decoration:none;color:#333;transition:all .3s;box-shadow:0 2px 8px rgba(107,66,38,0.06);cursor:pointer;">' +
        '<div style="position:relative;aspect-ratio:4/3;overflow:hidden;background:#f0ebe4;">' +
          imgContent +
          '<div style="position:absolute;bottom:0;left:0;right:0;background:linear-gradient(transparent,rgba(0,0,0,.6));padding:12px 14px;">' +
            '<span style="font-size:.7rem;background:rgba(255,255,255,.2);backdrop-filter:blur(4px);padding:3px 8px;border-radius:20px;color:#fff;"><i class="fas fa-images" style="margin-right:3px;"></i> Before/After</span>' +
          '</div>' +

        '</div>' +
        '<div style="padding:14px 16px;">' +
          '<div style="font-size:.95rem;font-weight:700;color:#333;margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (cs.title || (IS_JP ? 'ケース' : IS_EN ? 'Case' : '케이스')) + '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;font-size:.78rem;color:#888;">' +
            '<span><i class="fas fa-user-md" style="color:#c9a96e;margin-right:3px;"></i>' + (cs.doctorName || '') + '</span>' +
            (cs.treatmentPeriod ? '<span><i class="fas fa-clock" style="margin-right:3px;"></i>' + cs.treatmentPeriod + '</span>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
    }

    section.innerHTML = '<div class="container" style="max-width:1100px;margin:0 auto;padding:0 20px;">' +
      '<div style="text-align:center;margin-bottom:28px;">' +
        '<span style="display:inline-block;font-size:.75rem;font-weight:600;color:#c9a96e;background:rgba(201,169,110,.1);padding:4px 14px;border-radius:50px;margin-bottom:10px;"><i class="fas fa-images" style="margin-right:4px;"></i> REAL CASES</span>' +
        '<h2 style="font-size:1.6rem;font-weight:800;color:#333;margin:0;">' + catLabel + ' <span style="color:#6B4226;">Before/After</span></h2>' +
        '<p style="font-size:.9rem;color:#888;margin-top:6px;">' + (IS_JP ? '実際の患者様の治療前後の写真です' : IS_EN ? 'Real before & after photos from our patients' : '실제 환자분들의 치료 전후 사진입니다') + '</p>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-bottom:24px;">' +
        cardHtml +
      '</div>' +
      (cases.length > maxShow ? '<div style="text-align:center;"><a href="/cases/" style="display:inline-flex;align-items:center;gap:6px;padding:12px 28px;background:#6B4226;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:.9rem;"><i class="fas fa-th"></i> ' + (IS_JP ? '全' + cases.length + '件を見る' : IS_EN ? 'View all ' + cases.length + ' cases' : '전체 ' + cases.length + '건 보기') + '</a></div>' : '') +

    '</div>';

    ctaSection.parentNode.insertBefore(section, ctaSection);

    // 로그인 상태 확인
    var isLoggedIn = false;
    if (window.__bdAuth && window.__bdAuth.loggedIn) {
      isLoggedIn = true;
    } else {
      fetch('/api/auth/me').then(function(r) { return r.json(); }).then(function(d) {
        isLoggedIn = d.loggedIn || false;
      }).catch(function() {});
    }

    // 로그인 모달 생성 (갤러리 페이지와 동일한 디자인)
    function createLoginModal() {
      if (document.getElementById('loginPromptModal')) return;
      var modal = document.createElement('div');
      modal.id = 'loginPromptModal';
      modal.style.cssText = 'display:none;position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;align-items:center;justify-content:center;';
      modal.innerHTML =
        '<div style="position:absolute;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);" id="loginModalBg"></div>' +
        '<div style="position:relative;background:#fff;border-radius:24px;padding:40px 36px 32px;max-width:420px;width:90%;box-shadow:0 24px 80px rgba(0,0,0,0.2);text-align:center;animation:loginModalIn .35s cubic-bezier(.22,.68,0,1.15);">' +
          '<button id="loginModalClose" style="position:absolute;top:16px;right:16px;width:36px;height:36px;border:none;background:#f5f5f4;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#78716c;font-size:0.9rem;"><i class="fas fa-times"></i></button>' +
          '<div style="margin-bottom:20px;"><div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#faf7f4,#f0e9e0);display:inline-flex;align-items:center;justify-content:center;color:#6B4226;font-size:1.4rem;border:2px solid rgba(107,66,38,0.1);"><i class="fas fa-lock"></i></div></div>' +
          '<h3 style="font-size:1.25rem;font-weight:800;color:#1c1917;margin:0 0 8px;">' + (IS_JP ? 'ログインが必要です' : IS_EN ? 'Login required' : '로그인이 필요합니다') + '</h3>' +
          '<p style="font-size:0.88rem;color:#78716c;line-height:1.6;margin:0 0 20px;">' + (IS_JP ? '治療前後の写真と詳細ケース情報は<br>ログイン後にご確認いただけます。' : IS_EN ? 'Before & after photos and case details<br>are available after logging in.' : '치료 전/후 사진과 상세 케이스 정보는<br>로그인 후 확인하실 수 있습니다.') + '</p>' +
          '<div style="background:#faf7f4;border-radius:14px;padding:16px 20px;margin-bottom:24px;text-align:left;">' +
            '<div style="font-size:0.82rem;color:#44403c;padding:5px 0;display:flex;align-items:center;gap:10px;"><i class="fas fa-check-circle" style="color:#6B4226;font-size:0.78rem;"></i> ' + (IS_JP ? 'ビフォー/アフター写真を全公開' : IS_EN ? 'Full access to before/after photos' : '비포/애프터 사진 전체 공개') + '</div>' +
            '<div style="font-size:0.82rem;color:#44403c;padding:5px 0;display:flex;align-items:center;gap:10px;"><i class="fas fa-check-circle" style="color:#6B4226;font-size:0.78rem;"></i> ' + (IS_JP ? 'パノラマ・口腔内写真の確認' : IS_EN ? 'Panoramic & intraoral X-ray views' : '파노라마·구내 사진 확인') + '</div>' +
            '<div style="font-size:0.82rem;color:#44403c;padding:5px 0;display:flex;align-items:center;gap:10px;"><i class="fas fa-check-circle" style="color:#6B4226;font-size:0.78rem;"></i> ' + (IS_JP ? '詳しい治療過程の閲覧' : IS_EN ? 'Detailed treatment timelines' : '상세 치료 과정 열람') + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;">' +
            '<a href="/auth/login" id="loginModalLoginBtn" style="display:flex;align-items:center;justify-content:center;gap:8px;padding:14px 24px;border-radius:14px;font-size:0.92rem;font-weight:700;text-decoration:none;background:linear-gradient(135deg,#6B4226,#8B5E3C);color:#fff;box-shadow:0 4px 16px rgba(107,66,38,0.25);"><i class="fas fa-sign-in-alt"></i> ' + (IS_JP ? 'ログインする' : IS_EN ? 'Log in' : '로그인하기') + '</a>' +
            '<a href="/auth/register" style="display:flex;align-items:center;justify-content:center;gap:8px;padding:14px 24px;border-radius:14px;font-size:0.92rem;font-weight:700;text-decoration:none;background:#faf7f4;color:#6B4226;border:1px solid rgba(107,66,38,0.12);"><i class="fas fa-user-plus"></i> ' + (IS_JP ? '会員登録（10秒）' : IS_EN ? 'Sign up (10 sec)' : '회원가입 (10초)') + '</a>' +
          '</div>' +
          '<p style="font-size:0.72rem;color:#a8a29e;margin:0;display:flex;align-items:center;justify-content:center;gap:5px;"><i class="fas fa-shield-alt" style="font-size:0.6rem;"></i> ' + (IS_JP ? '個人情報は安全に保護されます' : IS_EN ? 'Your personal information is kept secure' : '개인정보는 안전하게 보호됩니다') + '</p>' +
        '</div>';
      document.body.appendChild(modal);
      // 스타일 주입
      if (!document.getElementById('loginModalKeyframes')) {
        var st = document.createElement('style');
        st.id = 'loginModalKeyframes';
        st.textContent = '@keyframes loginModalIn{from{opacity:0;transform:scale(0.9) translateY(20px)}to{opacity:1;transform:scale(1) translateY(0)}}';
        document.head.appendChild(st);
      }
      // 이벤트
      document.getElementById('loginModalBg').addEventListener('click', closeLoginModal);
      document.getElementById('loginModalClose').addEventListener('click', closeLoginModal);
      document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeLoginModal(); });
    }

    function showLoginModal(redirectPath) {
      createLoginModal();
      var modal = document.getElementById('loginPromptModal');
      var loginBtn = document.getElementById('loginModalLoginBtn');
      if (loginBtn && redirectPath) {
        loginBtn.href = '/auth/login?redirect=' + encodeURIComponent(redirectPath); loginBtn.rel = 'nofollow';
      }
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }

    function closeLoginModal() {
      var modal = document.getElementById('loginPromptModal');
      if (modal) { modal.style.display = 'none'; document.body.style.overflow = ''; }
    }

    // 카드 클릭 + Hover
    var cards = section.querySelectorAll('.ba-case-card');
    cards.forEach(function(card) {
      card.addEventListener('mouseenter', function() { this.style.transform = 'translateY(-4px)'; this.style.boxShadow = '0 8px 24px rgba(107,66,38,.12)'; });
      card.addEventListener('mouseleave', function() { this.style.transform = ''; this.style.boxShadow = '0 2px 8px rgba(107,66,38,.06)'; });
      card.addEventListener('click', function(e) {
        e.preventDefault();
        var href = card.getAttribute('data-case-href');
        if (!isLoggedIn) {
          showLoginModal(href);
          return;
        }
        if (href) window.location.href = href;
      });
    });
  }
})();
