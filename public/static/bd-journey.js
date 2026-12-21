/* bd-journey.js — 광고 매체 비공개 연결 시범 (병원 요청 BD-WEB-20261221-01, 가안 확정 A01, 2026-12-21)
 * · 서버(/api/journey/config)가 켜졌다고 알려주기 전에는 아무것도 저장하지 않는다. 서버 기본값은 꺼짐.
 * · 광고 흔적(utm 유료 매체·gclid)이 있는 첫 화면에서만 선택 동의 띠를 보여 준다.
 *   동의 전에는 sessionStorage 를 포함해 임시 저장을 일절 하지 않는다. 유입 시각은 화면 메모리에만 있다.
 * · 동의하면 서버가 서명 영수증 쿠키를 발급하고, 그때 주소로 매체를 판별한다(확인할 수 없으면 미확인).
 *   매체 구분·임의 방문번호(crypto.randomUUID)·유입 시각만 같은 탭 sessionStorage 에 30분 둔다.
 * · 검색어·클릭 ID·주소는 저장하지 않는다. GA4·메타·네이버·카카오·Clarity·console 로 아무것도 보내지 않는다.
 * · 익명 횟수 집계(A02)는 서버가 count:true 일 때만, 매체 이름 하나를 쿠키 없이 보낸다(동의와 무관, 저장 없음).
 * · 예약 화면은 window.bdJourney.attach() 로 값을 받아 예약 신청에 함께 보낸다. 서버는 예약 저장 성공 뒤에만 연결한다.
 */
(function () {
  'use strict';
  var KEY = 'bd_journey_v1', TTL = 1800000, VERSION = '2026-12-21', WAIT_MS = 1500;
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  var CHANNELS = ['naver', 'google', 'meta', 'daangn', 'kakao', 'unknown'];
  var SOURCE = { naver: 'naver', google: 'google', meta: 'meta', facebook: 'meta', fb: 'meta', instagram: 'meta', ig: 'meta',
    daangn: 'daangn', karrot: 'daangn', danggeun: 'daangn', kakao: 'kakao', kakaomoment: 'kakao', kakaotalk: 'kakao' };
  var PAID = { cpc: 1, ppc: 1, paid: 1, paid_search: 1, paid_social: 1, paidsocial: 1, cpm: 1, display: 1, ad: 1, ads: 1, sa: 1, da: 1, keyword: 1, banner: 1 };
  var landedAt = Date.now(), config = null, ready = null, banner = null, note = null;

  function store() { try { return window.sessionStorage || null; } catch (e) { return null; } }
  function purge() { try { var s = store(); if (s) s.removeItem(KEY); } catch (e) { /* 저장소 차단 */ } }
  // 'naver' 등 | 'unknown'(광고 흔적은 있으나 매체 불명) | null(광고 흔적 없음)
  function signal(search) {
    var q; try { q = new URLSearchParams(search || ''); } catch (e) { return null; }
    var src = String(q.get('utm_source') || '').toLowerCase().trim(), med = String(q.get('utm_medium') || '').toLowerCase().trim(), g = q.has('gclid');
    if (!src && g) return 'google';
    if (PAID[med] && SOURCE[src]) return SOURCE[src];
    if (PAID[med] || g) return 'unknown';
    return null; // 유료 표시가 없는 utm(블로그·게임 등)은 광고 유입으로 보지 않는다
  }
  function read() {
    var s = store(); if (!s) return null;
    try {
      var o = JSON.parse(s.getItem(KEY) || 'null');
      if (o && typeof o.id === 'string' && UUID.test(o.id) && CHANNELS.indexOf(o.channel) !== -1 &&
          typeof o.at === 'number' && Date.now() - o.at >= 0 && Date.now() - o.at < TTL) return { id: o.id, channel: o.channel, at: o.at };
    } catch (e) { /* 깨진 값 */ }
    purge(); return null;
  }
  function write(channel) {
    var s = store();
    if (!s || !window.crypto || typeof window.crypto.randomUUID !== 'function' || Date.now() - landedAt >= TTL) return null;
    var o = { id: window.crypto.randomUUID(), channel: CHANNELS.indexOf(channel) !== -1 ? channel : 'unknown', at: landedAt };
    try { s.setItem(KEY, JSON.stringify(o)); return o; } catch (e) { return null; }
  }
  function post(path, body) {
    return fetch(path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  }
  function hit(channel) {
    try {
      fetch('/api/journey/hit', { method: 'POST', credentials: 'omit', keepalive: true, cache: 'no-store',
        headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ channel: channel }) }).catch(function () {});
    } catch (e) { /* 측정은 화면을 막지 않는다 */ }
  }
  function navType() {
    try { var n = performance.getEntriesByType('navigation')[0]; return n ? n.type : ''; } catch (e) { return ''; }
  }
  function el(tag, text, attrs) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    return e;
  }
  function removeBanner() { if (banner && banner.parentNode) banner.parentNode.removeChild(banner); banner = null; try { window.removeEventListener('resize', place); } catch (e) { /* 없음 */ } }

  // 화면 아래에 가로로 길게 고정된 탭바·예약 단추 줄이 있으면 그 위로 띄운다(가리지 않게). 모서리의 작은 단추는 대상 아님.
  function bottomOffset() {
    var off = 12;
    try {
      var h = window.innerHeight || 0, list = document.querySelectorAll('.mobile-bottom-cta,.floating-cta,.bd-scta-bar,[class*="tabbar"],[class*="bottom-cta"],[class*="bottom-bar"]');
      for (var i = 0; i < list.length; i++) {
        var st = window.getComputedStyle(list[i]), r = list[i].getBoundingClientRect();
        if (st.position === 'fixed' && st.display !== 'none' && st.visibility !== 'hidden' && r.height > 0 && r.width >= (window.innerWidth || 0) * 0.6 && r.top > h / 2 && r.top < h) off = Math.max(off, Math.ceil(h - r.top) + 8);
      }
    } catch (e) { /* 측정 실패: 기본 위치 */ }
    return off;
  }
  function place() { if (banner) banner.style.bottom = bottomOffset() + 'px'; }

  function showBanner() {
    if (banner || !document.body) return;
    banner = el('div', '', { id: 'bdJourneyBanner', role: 'region', 'aria-label': '광고 유입 확인 선택 동의',
      style: 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;padding:14px 40px 14px 16px;background:#fff;border:1px solid #e8e0d6;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.14);font-size:13px;line-height:1.6;color:#3f3a36;word-break:keep-all;box-sizing:border-box' });
    banner.appendChild(el('strong', '(선택) 광고 유입 확인에 동의하시겠어요?', { style: 'display:block;font-size:14px;line-height:1.45;color:#1f1b18' }));
    var p = el('p', '어떤 광고가 예약에 도움이 됐는지 병원 안에서만 확인하려고 합니다. 이 창에서 광고 매체 구분, 임의 방문번호, 유입 시각만 30분 동안 두었다가, 예약 신청이 저장되면 예약번호, 저장 시각과 함께 병원 전용 저장소에 180일 보관한 뒤 삭제합니다. 동의하지 않아도 예약에 아무 불이익이 없으며, 언제든 철회할 수 있습니다. ', { style: 'margin:6px 0 10px' });
    p.appendChild(el('a', '자세히·철회', { href: '/privacy#journey-consent', style: 'color:#6b4226;text-decoration:underline;white-space:nowrap' }));
    banner.appendChild(p);
    var yes = el('button', '동의', { type: 'button', 'data-journey': 'accept', style: 'margin-right:8px;padding:8px 18px;border-radius:999px;border:0;background:#6b4226;color:#fff;font-weight:700;font-size:13px;cursor:pointer' });
    var no = el('button', '동의 안 함', { type: 'button', 'data-journey': 'decline', style: 'padding:8px 18px;border-radius:999px;border:1px solid #cfc6bb;background:#fff;color:#3f3a36;font-size:13px;cursor:pointer' });
    var close = el('button', '×', { type: 'button', 'data-journey': 'close', 'aria-label': '닫기', style: 'position:absolute;top:6px;right:8px;width:32px;height:32px;border:0;background:none;font-size:20px;line-height:1;color:#8a817a;cursor:pointer' });
    yes.addEventListener('click', accept);
    no.addEventListener('click', removeBanner);   // 거절·닫기: 아무것도 저장하지 않는다
    close.addEventListener('click', removeBanner);
    banner.appendChild(yes); banner.appendChild(no); banner.appendChild(close);
    document.body.appendChild(banner);
    place();
    try { window.addEventListener('resize', place); } catch (e) { /* 없음 */ }
  }

  var pendingConsent = null;
  function accept() {
    removeBanner();
    pendingConsent = post('/api/journey/consent', { version: VERSION }).then(function (r) {
      if (!r || !r.ok) return null;
      // 동의하는 지금 주소로 판별한다. utm·gclid 가 사라졌으면 「미확인」.
      var o = write(signal(location.search) || 'unknown');
      if (o) showNote();
      return o;
    }).catch(function () { return null; });
    return pendingConsent;
  }

  function withdraw() {
    var o = read(); purge();
    if (config) config.consent = false;
    if (note && note.parentNode) note.parentNode.removeChild(note); note = null;
    return post('/api/journey/withdraw', o ? { visitId: o.id } : {}).then(function (r) { return !!(r && r.ok); }).catch(function () { return false; })
      .then(function (done) {
        try {
          var out = document.querySelectorAll ? document.querySelectorAll('[data-bd-journey-withdraw-result]') : [];
          for (var i = 0; i < out.length; i++) out[i].textContent = done ? '철회되었습니다. 이 브라우저의 동의 표시와 그 동의로 연결된 기록을 지웠습니다.' : '철회를 처리하지 못했습니다. 전화(041-415-2892)로 요청해 주세요.';
        } catch (e) { /* 안내 자리 없음 */ }
        return done;
      });
  }

  // 예약 화면에서만: 동의 중임을 알리고 철회 단추를 둔다(환자 입력란 아님).
  function showNote() {
    var form = document.getElementById && document.getElementById('rsvForm');
    var submit = document.getElementById && document.getElementById('rsvSubmit');
    if (note || !form || !submit || !read()) return;
    note = el('p', '광고 유입 확인에 동의하셨습니다(선택). ', { id: 'bdJourneyNote', style: 'margin:10px 0 0;font-size:12px;color:#78716c' });
    var b = el('button', '동의 철회', { type: 'button', 'data-journey': 'withdraw', style: 'border:0;background:none;padding:0;color:#6b4226;text-decoration:underline;font-size:12px' });
    b.addEventListener('click', withdraw);
    note.appendChild(b);
    form.insertBefore(note, submit);
  }

  function start() {
    // 처리방침 등에 둔 [data-bd-journey-withdraw] 단추: 이 브라우저의 동의 영수증으로 연결된 기록까지 철회한다.
    try {
      var ws = document.querySelectorAll ? document.querySelectorAll('[data-bd-journey-withdraw]') : [];
      for (var i = 0; i < ws.length; i++) ws[i].addEventListener('click', withdraw);
    } catch (e) { /* 단추 없음 */ }
    // 처리방침의 시범 안내 문단: 서버가 켜졌다고 알려 준 뒤에만 보인다(기본 hidden).
    var section = null;
    try { section = document.querySelector ? document.querySelector('[data-bd-journey-section]') : null; } catch (e) { section = null; }
    var first = signal(location.search), had = read();
    if (!first && !had && !section) return Promise.resolve(); // 광고 흔적·동의 기록·안내 문단 없음: 서버에도 묻지 않는다
    return fetch('/api/journey/config', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (cfg) {
        // 익명 횟수 집계(A02, 서버가 count:true 일 때만): 광고 흔적 있는 첫 화면 열림 1회, 새로고침·뒤로가기 제외.
        // 매체 이름 하나만, 쿠키 없이 보낸다. 저장소·방문번호는 쓰지 않는다. 동의 띠와 무관.
        if (first && cfg && cfg.count === true && navType() !== 'reload' && navType() !== 'back_forward') hit(first);
        config = cfg && cfg.on === true && cfg.version === VERSION ? cfg : null;
        if (!config) { purge(); return; }                 // 꺼짐: 남은 값도 지운다
        if (!config.consent) { purge(); had = null; }      // 영수증 만료·철회: 이 탭 값도 지운다
        if (first) {
          if (config.consent) {
            var keep = had && (navType() === 'reload' || navType() === 'back_forward');
            if (!keep) write(first);                       // 이미 동의(영수증 유효)한 브라우저의 새 광고 유입
          } else showBanner();
        }
        if (section) section.removeAttribute('hidden');
        showNote();
      })
      .catch(function () { config = null; });            // 설정 확인 실패: 아무것도 저장하지 않는다
  }

  window.bdJourney = {
    // 예약 신청 직전에 부른다. 켜짐·동의·30분 이내일 때만 {id, channel, at}, 아니면 null. 늦어도 1.5초 안에 끝난다.
    attach: function () {
      var timer;
      var wait = new Promise(function (resolve) { timer = setTimeout(resolve, WAIT_MS); });
      var work = Promise.resolve(ready).then(function () { return pendingConsent; }).then(function () {
        return config ? read() : null;
      }).catch(function () { return null; });
      return Promise.race([work, wait.then(function () { return null; })]).then(function (v) { clearTimeout(timer); return v || null; });
    },
    // 예약 저장 성공 뒤: 같은 탭에서 다시 연결하지 않도록 지운다.
    done: function () { purge(); },
    withdraw: withdraw
  };
  try { ready = start(); } catch (e) { ready = Promise.resolve(); }
})();
