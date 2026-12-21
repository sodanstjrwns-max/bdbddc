/* bd-journey.js — 광고 유입 경로 기록 (병원 요청 BD-WEB-20261221-01, 방식 A04 2026-12-21: 동의 창 없이 처리방침에 기재)
 * · 화면에 아무것도 그리지 않는다(환자 화면 변화 없음).
 * · 광고 흔적(utm 유료 매체·gclid)이 있는 첫 화면에서만 서버(/api/journey/config)에 켜짐 여부를 묻는다.
 *   서버 기본값은 꺼짐이며, 꺼져 있으면 아무것도 저장하지 않고 남은 값도 지운다.
 * · 켜져 있으면 매체 이름과 유입 시각 두 값만 같은 탭 sessionStorage 에 30분 둔다. 방문번호는 만들지 않는다.
 *   검색어·클릭 ID·주소는 저장하지 않는다. GA4·메타·네이버·카카오·Clarity·console 로 아무것도 보내지 않는다.
 * · 예약 화면은 window.bdJourney.attach() 로 두 값을 받아 예약 신청에 함께 보낸다. 서버는 예약 저장 성공 뒤에만 연결한다.
 * · 익명 유입 횟수(A02, 미승인·꺼짐)는 서버가 count:true 일 때만 매체 이름 하나를 쿠키 없이 보낸다.
 */
(function () {
  'use strict';
  var KEY = 'bd_journey_v1', TTL = 1800000, WAIT_MS = 1500;
  var CHANNELS = ['naver', 'google', 'meta', 'daangn', 'kakao', 'unknown'];
  var SOURCE = { naver: 'naver', google: 'google', meta: 'meta', facebook: 'meta', fb: 'meta', instagram: 'meta', ig: 'meta',
    daangn: 'daangn', karrot: 'daangn', danggeun: 'daangn', kakao: 'kakao', kakaomoment: 'kakao', kakaotalk: 'kakao' };
  var PAID = { cpc: 1, ppc: 1, paid: 1, paid_search: 1, paid_social: 1, paidsocial: 1, cpm: 1, display: 1, ad: 1, ads: 1, sa: 1, da: 1, keyword: 1, banner: 1 };
  var landedAt = Date.now(), config = null, ready = null;

  function store() { try { return window.sessionStorage || null; } catch (e) { return null; } }
  function purge() { try { var s = store(); if (s) s.removeItem(KEY); } catch (e) { /* 저장소 차단 */ } }
  // 'naver' 등 | 'unknown'(유료 표시는 있으나 매체 불명) | null(광고 흔적 없음). fbclid 만으로는 광고로 보지 않는다.
  function signal(search) {
    var q; try { q = new URLSearchParams(search || ''); } catch (e) { return null; }
    var src = String(q.get('utm_source') || '').toLowerCase().trim(), med = String(q.get('utm_medium') || '').toLowerCase().trim(), g = q.has('gclid');
    if (!src && g) return 'google';
    if (PAID[med] && SOURCE[src]) return SOURCE[src];
    if (PAID[med] || g) return 'unknown';
    return null;
  }
  function read() {
    var s = store(); if (!s) return null;
    try {
      var o = JSON.parse(s.getItem(KEY) || 'null');
      if (o && CHANNELS.indexOf(o.channel) !== -1 && typeof o.at === 'number' && Date.now() - o.at >= 0 && Date.now() - o.at < TTL) return { channel: o.channel, at: o.at };
    } catch (e) { /* 깨진 값 */ }
    purge(); return null;
  }
  function write(channel) {
    var s = store();
    if (!s || Date.now() - landedAt >= TTL) return;
    try { s.setItem(KEY, JSON.stringify({ channel: CHANNELS.indexOf(channel) !== -1 ? channel : 'unknown', at: landedAt })); } catch (e) { /* 저장소 차단 */ }
  }
  function navType() {
    try { var n = performance.getEntriesByType('navigation')[0]; return n ? n.type : ''; } catch (e) { return ''; }
  }
  function hit(channel) {
    try {
      fetch('/api/journey/hit', { method: 'POST', credentials: 'omit', keepalive: true, cache: 'no-store',
        headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ channel: channel }) }).catch(function () {});
    } catch (e) { /* 측정은 화면을 막지 않는다 */ }
  }

  function start() {
    var first = signal(location.search), had = read();
    if (!first && !had) return Promise.resolve(); // 광고 흔적·남은 값 없음: 서버에도 묻지 않는다
    return fetch('/api/journey/config', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (cfg) {
        var repeat = navType() === 'reload' || navType() === 'back_forward';
        if (first && cfg && cfg.count === true && !repeat) hit(first);
        config = cfg && cfg.on === true ? cfg : null;
        if (!config) { purge(); return; }               // 꺼짐: 남은 값도 지운다
        if (first && !(had && repeat)) write(first);     // 새로고침·뒤로가기는 처음 유입 시각 유지
      })
      .catch(function () { config = null; });          // 설정 확인 실패: 아무것도 저장하지 않는다
  }

  window.bdJourney = {
    // 예약 신청 직전에 부른다. 켜짐·30분 이내일 때만 {channel, at}, 아니면 null. 늦어도 1.5초 안에 끝난다.
    attach: function () {
      var timer;
      var wait = new Promise(function (resolve) { timer = setTimeout(resolve, WAIT_MS); });
      var work = Promise.resolve(ready).then(function () { return config ? read() : null; }).catch(function () { return null; });
      return Promise.race([work, wait.then(function () { return null; })]).then(function (v) { clearTimeout(timer); return v || null; });
    },
    // 예약 저장 성공 뒤: 같은 탭에서 다시 보내지 않도록 지운다.
    done: function () { purge(); }
  };
  try { ready = start(); } catch (e) { ready = Promise.resolve(); }
})();
