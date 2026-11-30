/* 서울비디치과 홈 리뉴얼 시안 — 연출 (바닐라 + GSAP ScrollTrigger + Lenis)
   html.mx 가 있을 때만 숨김 초기 상태를 쓴다. GSAP이 없으면 mx를 떼고 정적 화면으로 둔다. */
(function () {
  'use strict'
  var d = document, html = d.documentElement, body = d.body
  var $ = function (s, c) { return (c || d).querySelector(s) }
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)) }
  var gsap = window.gsap, ST = window.ScrollTrigger
  var MX = html.classList.contains('bx') && !!gsap && !!ST
  var FINE = html.classList.contains('fine')
  if (!MX) { html.classList.remove('bx', 'intro-on') } else { window.__mxReady = true; gsap.registerPlugin(ST) }
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n }

  /* RN-HOMEI18N-1130: 영어·일본어 홈도 같은 스크립트를 쓴다. 화면에 써 넣는 문구만 <html lang> 으로 고른다 */
  var LG = (document.documentElement.lang || 'ko').slice(0, 2).toLowerCase()
  var TX = ({
    en: { closed: 'Closed for today', before: function (t) { return 'Opens at ' + t }, lunch: function (t) { return 'Lunch break · reopens at ' + t }, open: function (t) { return 'Open now · until ' + t },
      mOpen: 'Open menu', mClose: 'Close menu', dept: 'SNU-trained dentists', one: 'Meet them one by one', all: '14 dentists diagnose together', dr: function (n) { return 'Dr. ' + n } },
    ja: { closed: '本日の診療は終了しました', before: function (t) { return '診療前 · ' + t + ' 開始' }, lunch: function (t) { return '昼休み · ' + t + ' 再開' }, open: function (t) { return '診療中 · ' + t + ' まで' },
      mOpen: 'メニューを開く', mClose: 'メニューを閉じる', dept: 'ソウル大学出身の院長', one: 'お一人ずつご紹介します', all: '14名がともに診断します', dr: function (n) { return n + ' 院長' } }
  })[LG] || { closed: '오늘 진료 종료', before: function (t) { return '진료 전 · ' + t + ' 시작' }, lunch: function (t) { return '점심시간 · ' + t + ' 재개' }, open: function (t) { return '진료 중 · ' + t + '까지' },
    mOpen: '메뉴 열기', mClose: '메뉴 닫기', dept: '서울대 출신 원장', one: '한 분씩 소개합니다', all: '14인이 함께 진단합니다', dr: function (n) { return n + ' 원장' } }

  /* ── 진료 시간 · 오늘 · 진료 중 ── */
  var kst = {}
  try { new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).forEach(function (x) { kst[x.type] = x.value }) } catch (e) {}
  ;(function () {
    var H = window.__HOURS || []
    if (!kst.weekday) return
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(kst.weekday)
    var now = (parseInt(kst.hour, 10) % 24) * 60 + parseInt(kst.minute, 10)
    var m = function (t) { return parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3), 10) }
    var h = H.filter(function (x) { return x.d === day })[0]
    var cls = '', txt = TX.closed
    if (h && h.open) {
      if (now < m(h.open)) txt = TX.before(h.open)
      else if (now >= m(h.close)) txt = TX.closed
      else if (h.lunch && now >= m(h.lunch[0]) && now < m(h.lunch[1])) { cls = 'lunch'; txt = TX.lunch(h.lunch[1]) }
      else { cls = 'open'; txt = TX.open(h.close) }
    }
    $$('[data-live]').forEach(function (el) { if (cls) el.classList.add(cls); $('b', el).textContent = txt })
    $$('.hours tr[data-day="' + day + '"]').forEach(function (tr) { tr.classList.add('today') })
  })()

  /* ── 메뉴 ── */
  var lenis = null
  var drawer = $('#drawer'), menuBtn = $('.hd-menu')
  function setDrawer(open) {
    drawer.classList.toggle('open', open)
    drawer.setAttribute('aria-hidden', String(!open))
    menuBtn.setAttribute('aria-expanded', String(open))
    menuBtn.setAttribute('aria-label', open ? TX.mClose : TX.mOpen)
    body.style.overflow = open ? 'hidden' : ''
    if (lenis) open ? lenis.stop() : lenis.start()
  }
  /* 메뉴는 운영 헤더가 맡는다 */

  /* ── 헤더 · 진행선 · 하단 바 ── */
  var hd = $('#hd'), bar = $('.progress i'), mbar = $('.mbar'), lastY = 0
  var darks = $$('main [data-theme="ink"], .ft')
  function onScroll() {
    var y = window.scrollY || 0
    var max = d.documentElement.scrollHeight - window.innerHeight
    hd.classList.toggle('solid', y > 30)
    var night = false
    for (var i = 0; i < darks.length; i++) { var r = darks[i].getBoundingClientRect(); if (r.top <= 38 && r.bottom > 38) { night = true; break } }
    hd.classList.toggle('on-night', night)
    hd.classList.toggle('hide', y > 400 && y > lastY + 4 && !drawer.classList.contains('open'))
    if (y < lastY - 4) hd.classList.remove('hide')
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')'
    lastY = y
  }
  /* 헤더·진행선은 운영 헤더와 공통 테마(renew.js)가 맡는다 */

  if (!MX) return

  /* ── 관성 스크롤 ── */
  if (FINE && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true })
    window.__lenis = lenis
    lenis.on('scroll', ST.update)
    gsap.ticker.add(function (t) { lenis.raf(t * 1000) })
    gsap.ticker.lagSmoothing(0)
  }

  /* ── 등장 ── */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return
      var el = e.target
      if (el.__kids) el.__kids.forEach(function (k) { k.classList.add('in') })
      else el.classList.add('in')
      io.unobserve(el)
    })
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' })
  // 줄 마스크 제목은 잘려 있어 교차가 안 잡히므로 부모(제목)를 관찰한다
  $$('h1,h2').forEach(function (h) {
    var lines = $$('.ln', h)
    if (!lines.length) return
    h.__kids = lines; io.observe(h)
  })
  $$('[data-rv]').forEach(function (el) {
    var sibs = $$(':scope > [data-rv]', el.parentElement)
    var i = sibs.indexOf(el)
    if (i > 0) el.style.setProperty('--d', Math.min(i * 0.08, 0.5) + 's')
    io.observe(el)
  })
  $$('.rec-row,.tx-list li,.col-list li,.xhero-media').forEach(function (el) { io.observe(el) })

  /* ── 숫자 ── */
  var ioCount = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return
      ioCount.unobserve(e.target)
      var el = e.target, to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', o = { v: 0 }
      gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString('ko-KR') + suf } })
    })
  }, { threshold: 0.4 })
  $$('[data-count]').forEach(function (el) { ioCount.observe(el) })

  /* ── 인트로 → 히어로 ── */
  var openLines = $$('.rm-title .ln')
  function heroIn() { openLines.forEach(function (l) { l.classList.add('in') }) }
  var intro = $('.intro')
  if (html.classList.contains('intro-on')) {
    try { sessionStorage.setItem('bdIntro', '1') } catch (e) {}
    var nEl = $('[data-intro-n]', intro), o = { v: 1 }
    if (lenis) lenis.stop()
    gsap.timeline({ onComplete: function () { html.classList.remove('intro-on'); if (lenis) lenis.start() } })
      .from('.intro img', { scale: 0.6, opacity: 0, duration: 0.4, ease: 'power3.out' })
      .to(o, { v: 14, duration: 0.85, ease: 'power2.inOut', onUpdate: function () { nEl.textContent = pad2(Math.round(o.v)) } }, 0.1)
      .to('.intro-in', { yPercent: -30, opacity: 0, duration: 0.35, ease: 'power2.in' }, '+=0.1')
      .to(intro, { yPercent: -100, duration: 0.85, ease: 'expo.inOut' }, '-=0.2')
      .add(heroIn, '-=0.75')
  } else {
    requestAnimationFrame(heroIn)
  }

  var pinLen = function (sec) { return '+=' + Math.max(1, sec.offsetHeight - window.innerHeight) }


  /* ── 소개 지도: 불빛 하나가 도시 전체로 퍼진다 (84프레임 스크럽, 타이밍은 운영 홈 기준) ── */
  var rm = $('.rm')
  if (rm) {
    var rp = { p: 0 }
    /* RN-CITY-1129: 불 꺼진 도시 사진 위로, 병원 자리에서 시작한 불빛이 길처럼 번지며 불 켜진 도시 사진이 드러난다(사진 2장 + 실시간 그리기, 예전 84장 프레임 대체) */
    var cv = $('[data-rm-cv]', rm), ctx = cv.getContext('2d'), small = window.innerWidth < 760
    var sfx = small ? '-1280.webp' : '-2560.webp', imD = new Image(), imL = new Image(), okD = false, okL = false
    /* RN-AERIAL-1130: 불당동 실제 길 배치 그림 + 실제 도로를 따라 번지는 불빛이 기본(2026-11-30 대표 선택). 주소에 ?city=old 를 붙이면 예전 그림 */
    var aer = !/[?&]city=old/.test(location.search), cdir = aer ? '/images/renew/city-aerial/' : '/images/renew/city/'
    var OX = aer ? 0.45 : 0.5, OY = aer ? 0.52 : 0.665, AR = 16 / 9, rmT = 0, rmP = 0
    var sd = 20180614, rnd = function () { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296 }
    var BR = [], SPD = 0.19
    var grow = function (gx, gy, ang, len, t0, lv) {
      var X = [], Y = [], T = [], D = [], dist = 0, st = 0.03, kids = []
      while (dist <= len) {
        var dp = Math.max(0.42, 1 + gy * 1.25), ix = OX + gx / dp / AR, iy = OY - gy * 0.42 / dp
        if (ix < -0.04 || ix > 1.04 || iy > 1.03 || gy > 4.2) break
        X.push(ix); Y.push(iy); T.push(t0 + dist * SPD); D.push(dp)
        ang += (rnd() - 0.5) * 0.42; gx += Math.cos(ang) * st * (1 + Math.max(0, gy) * 0.35); gy += Math.sin(ang) * st * (1 + Math.max(0, gy) * 0.35); dist += st
        if (lv < 3 && dist > 0.14 && rnd() < (lv ? 0.05 : 0.1)) kids.push([gx, gy, ang + (rnd() < 0.5 ? -1 : 1) * (0.45 + rnd() * 0.8), (len - dist) * (0.45 + rnd() * 0.5) + 0.12, t0 + dist * SPD, lv + 1])
      }
      if (X.length > 2) BR.push({ x: X, y: Y, t: T, d: D[D.length >> 1], t0: t0, t1: T[T.length - 1], ph: rnd() * 6.28 })
      kids.forEach(function (k) { grow(k[0], k[1], k[2], k[3], k[4], k[5]) })
    }
    var R0 = [0.02, 0.11, 0.19, 0.24, 0.28, 0.32, 0.35, 0.38, 0.41]
    if (!aer) R0.forEach(function (t0, i) { var an = (i * 2.399963 + 0.5) % 6.2832; grow(0, 0, an, 1.5 + rnd() * 1.3 + Math.max(0, Math.sin(an)) * 2.2, t0, 0) })
    if (aer) fetch(cdir + 'roads.json').then(function (r) { return r.json() }).then(function (j) {
      var nl = 0
      j.c.forEach(function (c) { var f = c[2], X = [], Y = [], T = [], q; for (q = 0; q < f.length; q += 3) { X.push(f[q] / 10000); Y.push(f[q + 1] / 10000); T.push(f[q + 2] / 10000) } BR.push({ x: X, y: Y, t: T, d: 1, t0: T[0], t1: T[T.length - 1], ph: rnd() * 6.28, end: !!c[1] && (nl++ % 3 === 0) }) })
      BR.unshift({ x: [OX, j.s[0]], y: [OY, j.s[1]], t: [0.005, 0.025], d: 1, t0: 0.005, t1: 0.025, ph: 0, end: false })
      paint(performance.now())
    })
    var mc = d.createElement('canvas'), mx = mc.getContext('2d'); mc.width = 256; mc.height = 144
    var lc = d.createElement('canvas'), lx = lc.getContext('2d')
    var rmSp = d.createElement('canvas'), sx = rmSp.getContext('2d'); rmSp.width = rmSp.height = 64
    ;(function () { var g = sx.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,244,214,1)'); g.addColorStop(0.18, 'rgba(255,205,120,.75)'); g.addColorStop(0.5, 'rgba(255,150,50,.2)'); g.addColorStop(1, 'rgba(255,120,20,0)'); sx.fillStyle = g; sx.fillRect(0, 0, 64, 64) })()
    var sm = function (v, a, b) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v) }
    var star = function (c, x, y, r) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.09, y - r * 0.09, x + r * 0.86, y); c.quadraticCurveTo(x + r * 0.09, y + r * 0.09, x, y + r); c.quadraticCurveTo(x - r * 0.09, y + r * 0.09, x - r * 0.86, y); c.quadraticCurveTo(x - r * 0.09, y - r * 0.09, x, y - r); c.fill() }
    var paint = function (now) {
      if (!okD) return
      var cw = cv.width, ch = cv.height, dpr = cw / Math.max(1, cv.clientWidth), t = rmT, tm = (now || 0) / 1000
      var land = cw >= ch * 0.9, s0 = land || aer ? Math.max(cw, ch * AR) : Math.max(cw, ch * 0.74 * AR), z = 1 + (aer ? (land ? 0.55 : 0.2) : land ? 0.42 : 0.3) * (1 - sm(rmP, 0.02, 0.8))
      var w = s0 * z, h = w / AR, ix = cw / 2 - OX * w, iy
      ix = Math.min(0, Math.max(cw - w, ix))
      var oyS = aer ? 0.62 - 0.08 * sm(rmP, 0, 0.1) : land ? 0.8 - 0.2 * sm(rmP, 0, 0.1) : 0.7 - 0.14 * sm(rmP, 0, 0.1)
      if (h >= ch) { iy = ch * oyS - OY * h; iy = Math.min(0, Math.max(ch - h, iy)) } else iy = (ch - h) / 2 - ch * 0.02
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#0A0D13'; ctx.fillRect(0, 0, cw, ch)
      ctx.drawImage(imD, ix, iy, w, h)
      // 번짐 마스크: 가지마다 나이에 따라 굵어지는 선 → 작은 캔버스를 키워 쓰므로 가장자리가 저절로 번진다
      var MW = mc.width, MH = mc.height, i, k, b, n
      mx.globalCompositeOperation = 'source-over'; mx.clearRect(0, 0, MW, MH); mx.lineCap = 'round'; mx.lineJoin = 'round'
      var path = new Path2D(), tips = [], ends = []
      for (i = 0; i < BR.length; i++) {
        b = BR[i]; if (t <= b.t0) continue
        var age = t - b.t0, X = b.x, Y = b.y, T = b.t; n = X.length
        var hs = t - 0.07, on = !aer
        mx.beginPath(); mx.moveTo(X[0] * MW, Y[0] * MH); if (on) path.moveTo(ix + X[0] * w, iy + Y[0] * h)
        for (k = 1; k < n && T[k] <= t; k++) { mx.lineTo(X[k] * MW, Y[k] * MH); if (!on && T[k] > hs) { on = true; path.moveTo(ix + X[k - 1] * w, iy + Y[k - 1] * h) } if (on) path.lineTo(ix + X[k] * w, iy + Y[k] * h) }
        var tx = X[k - 1], ty = Y[k - 1]
        if (k < n) { var f = (t - T[k - 1]) / (T[k] - T[k - 1]); tx += (X[k] - X[k - 1]) * f; ty += (Y[k] - Y[k - 1]) * f; mx.lineTo(tx * MW, ty * MH); if (!on) path.moveTo(ix + X[k - 1] * w, iy + Y[k - 1] * h); path.lineTo(ix + tx * w, iy + ty * h); tips.push(tx, ty, b.d) } else if (!aer || b.end) ends.push(tx, ty, b.d, b.ph)
        var lw = aer ? MH * (0.012 + 0.3 * Math.pow(age, 1.7)) : MH * (0.02 + 0.5 * Math.pow(age, 1.55)) / b.d
        mx.strokeStyle = 'rgba(255,255,255,.34)'; mx.lineWidth = lw * 1.9; mx.stroke(); mx.strokeStyle = 'rgba(255,255,255,.9)'; mx.lineWidth = lw; mx.stroke()
      }
      var rr = MH * (0.02 + 0.55 * t * t), g = mx.createRadialGradient(OX * MW, OY * MH, 0, OX * MW, OY * MH, rr)
      g.addColorStop(0, 'rgba(255,255,255,' + Math.min(1, t * 9) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); mx.fillStyle = g; mx.fillRect(0, 0, MW, MH)
      var full = sm(t, 0.8, 0.97); if (full > 0) { mx.fillStyle = 'rgba(255,255,255,' + full + ')'; mx.fillRect(0, 0, MW, MH) }
      if (okL && t > 0) {
        if (lc.width !== cw || lc.height !== ch) { lc.width = cw; lc.height = ch }
        lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, cw, ch); lx.drawImage(imL, ix, iy, w, h)
        lx.globalCompositeOperation = 'destination-in'; lx.imageSmoothingEnabled = true; lx.imageSmoothingQuality = 'high'; lx.drawImage(mc, ix, iy, w, h)
        ctx.drawImage(lc, 0, 0)
      }
      // 빛줄기
      ctx.save(); ctx.beginPath(); ctx.rect(ix, Math.max(0, iy), w, Math.min(ch, h)); ctx.clip()
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      var va = aer ? 1 - sm(t, 0.8, 0.95) : 1 - 0.86 * sm(t, 0.52, 0.94), u = dpr * (small ? 0.8 : 1) * z
      ctx.globalAlpha = va; ctx.strokeStyle = 'rgba(255,140,30,.10)'; ctx.lineWidth = 9 * u; ctx.stroke(path)
      ctx.strokeStyle = 'rgba(255,176,74,.30)'; ctx.lineWidth = 3.2 * u; ctx.stroke(path)
      ctx.strokeStyle = 'rgba(255,238,200,.92)'; ctx.lineWidth = 1.05 * u; ctx.stroke(path)
      for (i = 0; i < ends.length; i += 4) { var tw = 0.45 + 0.55 * Math.sin(tm * 2.2 + ends[i + 3]), es = (9 + 7 * tw) * u / Math.sqrt(ends[i + 2]); ctx.globalAlpha = va * (0.5 + 0.5 * tw); ctx.drawImage(rmSp, ix + ends[i] * w - es / 2, iy + ends[i + 1] * h - es / 2, es, es) }
      ctx.globalAlpha = 1
      for (i = 0; i < tips.length; i += 3) { var ts = (aer ? 24 : 34) * u / Math.sqrt(tips[i + 2]); ctx.drawImage(rmSp, ix + tips[i] * w - ts / 2, iy + tips[i + 1] * h - ts / 2, ts, ts) }
      // 첫 불빛: 로고의 별 모양으로 숨쉰다
      var ox = ix + OX * w, oy = iy + OY * h, pu = 0.5 + 0.5 * Math.sin(tm * 2.1), oa = (1 - 0.8 * sm(t, 0.5, 0.95)) * (0.55 + 0.45 * sm(rmP, 0.01, 0.07)), os = (70 + 46 * pu + 120 * sm(t, 0, 0.12) * (1 - sm(t, 0.12, 0.4))) * u
      ctx.globalAlpha = oa; ctx.drawImage(rmSp, ox - os / 2, oy - os / 2, os, os)
      ctx.fillStyle = 'rgba(255,240,205,' + (0.75 + 0.25 * pu) + ')'; star(ctx, ox, oy, (13 + 5 * pu + 16 * sm(t, 0, 0.1) * (1 - sm(t, 0.1, 0.35))) * u)
      ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      if (h < ch) { var fg = ctx.createLinearGradient(0, iy, 0, iy + h); fg.addColorStop(0, '#0A0D13'); fg.addColorStop(0.16, 'rgba(10,13,19,0)'); fg.addColorStop(0.84, 'rgba(10,13,19,0)'); fg.addColorStop(1, '#0A0D13'); ctx.fillStyle = fg; ctx.fillRect(0, iy - 1, cw, h + 2) }
    }
    var sizeCv = function () { var cwc = cv.clientWidth, chc = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2); dpr = Math.min(dpr, Math.sqrt(2600000 / Math.max(1, cwc * chc))); cv.width = Math.round(cwc * dpr); cv.height = Math.round(chc * dpr); paint(performance.now()) }
    imD.onload = function () { okD = true; rm.classList.add('ready'); sizeCv(); imL.src = cdir + 'lit' + sfx }
    imL.onload = function () { okL = true; paint(performance.now()) }
    imD.src = cdir + 'dark' + sfx
    window.addEventListener('resize', sizeCv)
    var rmVis = true, rmRaf = 0, rmLast = 0, rmDone = -1, rmLoop = function (now) { rmRaf = 0; if (!rmVis || d.hidden) return; if (rmP !== rmDone || now - rmLast > 40) { rmLast = now; rmDone = rmP; paint(now) } rmRaf = requestAnimationFrame(rmLoop) }
    new IntersectionObserver(function (es) { rmVis = es[0].isIntersecting; if (rmVis && !rmRaf) rmRaf = requestAnimationFrame(rmLoop) }).observe(rm)
    d.addEventListener('visibilitychange', function () { if (!d.hidden && rmVis && !rmRaf) rmRaf = requestAnimationFrame(rmLoop) })
    var seg = function (p, a, b, f) { return p <= a || p >= b ? 0 : p < a + f ? (p - a) / f : p > b - f ? (b - p) / f : 1 }
    var rHead = $('[data-rm-head]', rm), rHint = $('[data-rm-hint]', rm), rYear = $('[data-rm-year]', rm), rYearN = $('[data-rm-year-n]', rm)
    var rCount = $('[data-rm-count]', rm), rCountN = $('[data-rm-count-n]', rm), rCaps = $$('[data-rm-cap]', rm), rFin = $('[data-rm-fin]', rm)
    var DAYS = Math.floor((Date.now() - new Date(2018, 5, 14).getTime()) / 86400000)
    var CAPS = [[0.09, 0.17], [0.20, 0.32], [0.36, 0.50], [0.54, 0.68]]
    var rmApply = function (p) {
      rmP = p; rmT = Math.max(0, Math.min(1, (p - 0.06) / 0.78))
      var ho = p < 0.02 ? 1 : Math.max(0, 1 - (p - 0.02) / 0.06)
      rHead.style.opacity = ho; rHead.style.transform = 'translateY(' + (-(1 - ho) * 40) + 'px)'
      rHint.style.opacity = p < 0.02 ? 1 : Math.max(0, 1 - (p - 0.02) / 0.04)
      rYear.style.opacity = seg(p, 0.08, 0.82, 0.04)
      rYearN.textContent = Math.round(2018 + Math.max(0, Math.min(1, (p - 0.10) / 0.68)) * 8)
      rCount.style.opacity = seg(p, 0.30, 0.82, 0.04)
      var cp = Math.max(0, Math.min(1, (p - 0.30) / 0.50)); rCountN.textContent = Math.round(cp * cp * DAYS).toLocaleString('ko-KR')
      rCaps.forEach(function (c, i) { var o = seg(p, CAPS[i][0], CAPS[i][1], 0.03); c.style.opacity = o; c.style.transform = 'translateY(' + ((1 - o) * 24) + 'px)' })
      var fo = p < 0.87 ? 0 : Math.min(1, (p - 0.87) / 0.07)
      rFin.style.opacity = fo; rFin.style.transform = 'scale(' + (0.94 + fo * 0.06) + ')'
    }
    gsap.to(rp, { p: 1, ease: 'none', onUpdate: function () { rmApply(rp.p) }, scrollTrigger: { trigger: rm, start: 'top top', end: function () { return pinLen(rm) }, scrub: 0.5, invalidateOnRefresh: true } })
    rmApply(0)
  }

  /* ── 영상: 가운데 카드가 화면 전체로 열린다 ── */
  var vd = $('.vd')
  if (vd) {
    var vf = $('[data-vd]', vd), vv = $('[data-vd-video]', vd), words = $$('.vd-words p', vd)
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { if (!vv.src) vv.src = vv.getAttribute('data-src'); var pr = vv.play(); if (pr && pr.catch) pr.catch(function () {}) } else vv.pause() }) }, { rootMargin: '60% 0px' }).observe(vd)
    gsap.set('.vd-cap > *', { y: 50, opacity: 0 })
    var vtl = gsap.timeline({ scrollTrigger: { trigger: vd, start: 'top top', end: function () { return pinLen(vd) }, scrub: 0.6, invalidateOnRefresh: true } })
    vtl.to(vf, { '--vp': 1, duration: 0.6, ease: 'power2.inOut' }, 0)
      .to('.vd-play', { scale: 0, duration: 0.2 }, 0.05)
      .to('.vd-shade', { opacity: 1, duration: 0.3 }, 0.45)
      .to('.vd-cap > *', { y: 0, opacity: 1, duration: 0.25, stagger: 0.06, ease: 'power2.out' }, 0.58)
      .to({}, { duration: 0.12 })
    words.forEach(function (w, i) { gsap.fromTo(w, { xPercent: i % 2 ? -22 : 2 }, { xPercent: i % 2 ? 2 : -22, ease: 'none', scrollTrigger: { trigger: vd, start: 'top bottom', end: 'bottom top', scrub: true } }) })
  }

  /* ── 첫 화면 사진: 의료진 여러 명이 번갈아 나온다 ── */
  ;[].forEach.call(document.querySelectorAll('[data-hero-rot]'), function (box, bi) {
    var ims = box.querySelectorAll('img'); if (ims.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    var i = 0
    if (!bi) ims[1].loading = 'eager'
    setTimeout(function () { setInterval(function () {
      var r = box.getBoundingClientRect()
      if (document.hidden || r.bottom < 0 || r.top > window.innerHeight) return
      var n = ims[(i + 1) % ims.length]
      if (!n.complete || !n.naturalWidth) { n.loading = 'eager'; return }
      ims[i].classList.remove('on'); n.classList.add('on'); i = (i + 1) % ims.length
      ims[(i + 1) % ims.length].loading = 'eager'
    }, 3600) }, bi * 1300)
  })

  /* ── 사례: 세로 스크롤이 가로 이동으로 바뀐다 ── */
  var cs = $('.cs')
  if (cs) {
    gsap.matchMedia().add('(min-width: 900px)', function () {
      var track = $('[data-cs-track]', cs)
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth) }
      var tw = gsap.to(track, { x: function () { return -dist() }, ease: 'none', scrollTrigger: { trigger: cs, start: 'top top', end: function () { return pinLen(cs) }, scrub: 0.5, invalidateOnRefresh: true } })
      $$('.cs-ph img', cs).forEach(function (n) { gsap.fromTo(n, { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: n.closest('.cs-card'), containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }) })
    })
  }

  /* ── 큰 글자: 한 자씩 올라온다 ── */
  $$('[data-chars]').forEach(function (el) {
    var t = el.textContent; el.setAttribute('aria-label', t)
    el.innerHTML = t.split('').map(function (c) { return '<span class="ch" aria-hidden="true"><i>' + c + '</i></span>' }).join('')
  })
  $$('.bt-big,.cta-tel').forEach(function (el) {
    gsap.fromTo($$('.ch i', el), { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } })
  })
  var btm = $('.bt-marq-t')
  if (btm) gsap.fromTo(btm, { xPercent: 0 }, { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '.bt', start: 'top bottom', end: 'bottom top', scrub: true } })

  /* ── 히어로: 상담 사진 카드가 열리며 병원 전체 화면으로 바뀐다 ── */
  var hero = $('.xhero'), media = $('.xhero-media', hero)
  gsap.set('.xhero-cap > *', { y: 60, opacity: 0 })
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: function () { return pinLen(hero) }, scrub: 0.6, invalidateOnRefresh: true } })
    .to(media, { '--hp': 1, duration: 0.6, ease: 'power2.inOut' }, 0)
    .to('.xhero-copy', { yPercent: -110, duration: 0.42, ease: 'power1.in' }, 0)
    .to('.xhero-badge', { rotate: 200, scale: 0, duration: 0.3, ease: 'power1.in' }, 0)
    .to('.xhero-scroll', { y: 80, duration: 0.2 }, 0)
    .to(media, { '--h2': 1, duration: 0.3, ease: 'power1.inOut' }, 0.22)
    .to(media, { '--sh': 1, duration: 0.3 }, 0.4)
    .to('.xhero-cap > *', { y: 0, opacity: 1, duration: 0.3, stagger: 0.06, ease: 'power2.out' }, 0.58)
    .to({}, { duration: 0.1 })

  /* ── 열네 명: 한 명씩 벽에 걸리고, 숫자와 이름이 따라 바뀐다 ── */
  var team = $('.team')
  if (team) {
    var tms = $$('[data-tm]', team), end = $('[data-tm-end]', team)
    var nB = $('[data-team-n]', team), dept = $('[data-team-dept]', team), nm = $('[data-team-name]', team)
    var shown = -1
    var setNow = function (n) {
      if (n === shown) return
      shown = n
      tms.forEach(function (t, i) { t.classList.toggle('now', i === n - 1 && n < tms.length + 1) })
      if (n <= 0) { nB.textContent = '00'; dept.textContent = TX.dept; nm.textContent = TX.one; return }
      if (n > tms.length) { nB.textContent = '14'; dept.textContent = TX.dept; nm.textContent = TX.all; return }
      var t = tms[n - 1]
      nB.textContent = pad2(n); dept.textContent = t.getAttribute('data-dept'); nm.textContent = TX.dr(t.getAttribute('data-name'))
    }
    var STEP = 0.058, HOLD = 0.06
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: team, start: 'top top', end: function () { return pinLen(team) }, scrub: 0.5, invalidateOnRefresh: true
      },
      // 숫자·이름은 화면에 실제로 걸린 사진 수를 따라간다 (스크럽 지연 포함)
      onUpdate: function () {
        var t = tl.time() - STEP * 0.5
        setNow(t < HOLD ? 0 : t >= HOLD + STEP * tms.length ? tms.length + 1 : Math.min(tms.length, Math.floor((t - HOLD) / STEP) + 1))
      }
    })
    tms.forEach(function (t, i) {
      var at = HOLD + i * STEP
      tl.fromTo(t, { clipPath: 'inset(100% 0% 0% 0% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: STEP * 1.5, ease: 'power2.out', immediateRender: true }, at)
        .fromTo($('img', t), { scale: 1.35 }, { scale: 1, duration: STEP * 2.2, ease: 'power2.out' }, at)
    })
    tl.fromTo(end, { clipPath: 'inset(100% 0% 0% 0% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: STEP * 1.5, ease: 'power2.out', immediateRender: true }, HOLD + tms.length * STEP)
      .to({}, { duration: 0.1 })
    setNow(0)
  }

  /* ── 다섯 개 층: 전관 → 5F → … → 1F ── */
  var fl = $('.fl')
  if (fl) {
    var imgs = $$('[data-fl-img]', fl), rows = $$('[data-fl]', fl), big = $('[data-fl-big]', fl), curFl = -1
    var LABEL = ['', '5F', '4F', '3F', '2F', '1F']
    var setFl = function (n) {
      if (n === curFl) return
      curFl = n
      imgs.forEach(function (im, i) { im.classList.toggle('on', i === n); im.classList.toggle('past', i < n) })
      rows.forEach(function (r) { r.classList.toggle('on', +r.getAttribute('data-fl') === n) })
      big.textContent = LABEL[n]
    }
    setFl(0)
    ST.create({ trigger: fl, start: 'top top', end: function () { return pinLen(fl) }, onUpdate: function (s) { setFl(Math.min(5, Math.floor(s.progress * 6.4))) } })
    rows.forEach(function (r) {
      r.addEventListener('click', function () {
        var st = ST.getAll().filter(function (x) { return x.trigger === fl })[0]; if (!st) return
        var y = st.start + (st.end - st.start) * ((+r.getAttribute('data-fl') + 0.3) / 6.4)
        if (lenis) lenis.scrollTo(y, { duration: 0.9 }); else window.scrollTo({ top: y, behavior: 'smooth' })
      })
    })
  }

  /* ── 철학: 읽는 만큼 글자가 켜진다 ── */
  $$('[data-words]').forEach(function (el) {
    // 줄(.pl)은 그대로 두고 그 안에서만 낱말을 나눈다 — 줄바꿈은 의미 단위로만
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim())
    $$('.pl', el).forEach(function (pl) {
      pl.innerHTML = pl.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>' }).join(' ')
    })
    var ws = $$('.w', el)
    ST.create({ trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true, onUpdate: function (s) { var n = Math.ceil(s.progress * ws.length); ws.forEach(function (w, i) { w.classList.toggle('lit', i < n) }) } })
  })

  /* ── 시차 ── */
  $$('.ph-fig .ph-rot').forEach(function (im) {
    gsap.fromTo(im, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
  })
  var marq = $('.marq-t')
  if (marq) ST.create({ trigger: '.marq', start: 'top bottom', end: 'bottom top', onUpdate: function (s) { marq.style.marginLeft = (-s.progress * 12) + 'vw' } })
  var tel = $('.cta-tel')
  if (tel) gsap.fromTo(tel, { xPercent: 6 }, { xPercent: -3, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } })

  /* ── 공간: 가로로 흐르는 사진 ── */
  var sp = $('.sp')
  if (sp) {
    gsap.fromTo('.sp-big', { xPercent: 4 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: sp, start: 'top bottom', end: 'bottom top', scrub: true } })
    if (FINE) {
      var st = $('.sp-track', sp)
      gsap.fromTo(st, { x: function () { return window.innerWidth * 0.18 } }, { x: function () { return -(st.scrollWidth - window.innerWidth * 0.86) }, ease: 'none', scrollTrigger: { trigger: sp, start: 'top 85%', end: 'bottom 15%', scrub: 0.6, invalidateOnRefresh: true } })
    }
  }

  /* ── 커서 · 자석 버튼 · 따라다니는 사진 ── */
  if (FINE && $('.cur')) {
    var cur = $('.cur'), lbl = $('b', cur)
    var cx = gsap.quickTo(cur, 'x', { duration: 0.28, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.28, ease: 'power3' })
    window.addEventListener('pointermove', function (e) { cx(e.clientX); cy(e.clientY) }, { passive: true })
    d.addEventListener('pointerover', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cur],a,button,[data-fl]') : null
      var l = t && t.getAttribute('data-cur')
      cur.classList.toggle('lbl', !!l); if (l) lbl.textContent = l
      cur.classList.toggle('hov', !!t && !l)
      cur.classList.toggle('night', !!(e.target.closest && e.target.closest('[data-theme="ink"],.marq,.drawer,.vd-frame,.ft')))
    })
    $$('.mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.28, y: (e.clientY - r.top - r.height / 2) * 0.36, duration: 0.4, ease: 'power3' }) })
      b.addEventListener('pointerleave', function () { gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,.4)' }) })
    })
    var flt = $('.tx-float')
    if (flt) {
      gsap.set(flt, { xPercent: -50, yPercent: -50, scale: 0.6, rotate: -6 })
      var fi = $('img', flt), fx = gsap.quickTo(flt, 'x', { duration: 0.5, ease: 'power3' }), fy = gsap.quickTo(flt, 'y', { duration: 0.5, ease: 'power3' })
      $$('.tx-row').forEach(function (row) {
        var src = row.getAttribute('data-img'); new Image().src = src
        row.addEventListener('pointerenter', function () { fi.src = src; flt.classList.add('on'); gsap.to(flt, { scale: 1, rotate: 0, duration: 0.5, ease: 'power3' }) })
        row.addEventListener('pointerleave', function () { flt.classList.remove('on'); gsap.to(flt, { scale: 0.6, rotate: -6, duration: 0.4 }) })
        row.addEventListener('pointermove', function (e) { fx(e.clientX + 210); fy(e.clientY) })
      })
    }
  }

  window.addEventListener('load', function () { ST.refresh() })
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ST.refresh() })
})()
