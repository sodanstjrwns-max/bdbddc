/* 서울비디치과 리뉴얼 — 전 페이지 공통 동작 (진행선 · 구역 제목 등장). 의존성 없음 */
(function () {
  var d = document, html = d.documentElement
  /* RN-HOLD-1130: 넘겨 보여 주는 사진은 첫 장만 바로 받고, 나머지는 주소를 보류(data-rn-src·data-rn-srcset)했다가 페이지가 다 뜬 뒤에 받는다.
     세 장을 한꺼번에 받으면 느린 휴대폰에서 첫 장이 늦게 그려진다. 빌드 때 넣는 사진 틀(scripts/post-build.cjs)도 같은 규칙. */
  function rnWake(i) { var ss = i.getAttribute('data-rn-srcset'), sr = i.getAttribute('data-rn-src'); i.removeAttribute('data-rn-srcset'); i.removeAttribute('data-rn-src'); if (ss) i.srcset = ss; if (sr) i.src = sr }
  function rnWakeAll() { setTimeout(function () { [].forEach.call(d.querySelectorAll('img[data-rn-srcset]'), rnWake) }, 600) }
  if (d.readyState === 'complete') rnWakeAll(); else window.addEventListener('load', rnWakeAll)
  function boot() {
    if (d.querySelector('.rn-progress')) return
    var p = d.createElement('div'); p.className = 'rn-progress'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = '<i></i>'
    d.body.appendChild(p)
    var bar = p.firstChild
    var onScroll = function () { var max = html.scrollHeight - window.innerHeight; bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')' }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    var titles = Array.prototype.slice.call(d.querySelectorAll('.section-title, .hero .hero-headline, main:not(.tg):not(.rn-tgm):not(#main-content.bdx) > section h2:not(.section-title)')).filter(function (el) { return !document.querySelector('.rm') })
    // 카드류는 차례로 떠오른다 (기존 .reveal 연출이 맡고 있는 요소는 건드리지 않는다)
    var cards = Array.prototype.slice.call(d.querySelectorAll('.why-card, .treatment-card, .why-hero-card, .cta-box')).filter(function (el) { return !el.classList.contains('reveal') && !el.classList.contains('mi-reveal') })
    cards.forEach(function (el) { var sibs = Array.prototype.slice.call(el.parentElement.children), i = sibs.indexOf(el); el.classList.add('rn-rv'); if (i > 0) el.style.setProperty('--d', Math.min(i * 0.08, 0.4) + 's') })
    titles = titles.concat(cards)
    if (!titles.length) return
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rn-in'); io.unobserve(e.target) } }) }, { rootMargin: '0px 0px -8% 0px' })
    html.classList.add('rn')
    titles.forEach(function (t) { if (t.tagName === 'H2' && !t.classList.contains('section-title')) t.classList.add('rn-watch'); io.observe(t) })
    // 안전망: 3초 뒤에도 안 보이는 제목이 화면 안에 있으면 그냥 보여 준다
    setTimeout(function () { titles.forEach(function (t) { var r = t.getBoundingClientRect(); if (r.top < window.innerHeight) t.classList.add('rn-in') }) }, 3000)
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot()
})()

/* RN-WAIT-1125 사진을 다 끼운 뒤 본문을 보인다 */
;(function () { var d = document; function show() { setTimeout(function () { d.documentElement.classList.remove('rn-wait') }, 0) } if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', show); else show() })()

/* RN-BAKE-1125 빌드 때 HTML 에 넣어 둔 첫 화면 사진 틀: 번갈이·시차만 켠다 (틀은 scripts/renew-hero-bake.cjs 가 넣는다) */
;(function () {
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches
  function go() {
    if (still) return
    ;[].forEach.call(d.querySelectorAll('.rn-drp'), function (box) {
      var im = box.querySelectorAll('img'), i = 0; if (im.length < 2) return
      setInterval(function () { var r = box.getBoundingClientRect(); if (d.hidden || r.bottom < 0 || r.top > innerHeight) return; var n = im[(i + 1) % im.length]; if (n.hasAttribute('data-rn-srcset')) { rnWake(n); return } if (!n.complete || !n.naturalWidth) { n.loading = 'eager'; return } im[i].classList.remove('on'); n.classList.add('on'); i = (i + 1) % im.length }, 3800)
    })
    ;[].forEach.call(d.querySelectorAll('.rn-strip'), function (st) {
      var si = st.querySelector('img'), tick = false; if (!si) return
      addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; var r = st.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; si.style.transform = 'translate3d(0,' + (((r.top + r.height / 2) / innerHeight - .5) * -7).toFixed(2) + '%,0)' }) }, { passive: true })
    })
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go()
})()

/* 의료진 목록·개인 페이지: 첫 화면에 큰 사진(장식)을 세운다 — 2026-11-22 */
;(function () {
  var d = document
  function go() {
    var hero = d.querySelector('main > .hero'), content = hero && hero.querySelector('.hero-content'), text = content && content.querySelector('.hero-text')
    if (!text || content.querySelector('.rn-drp')) return
    var prof = d.querySelector('.profile-header .profile-photo-frame img'), list = d.querySelector('.doctors-grid')
    if (!prof && !list) return
    var box = d.createElement('div'); box.className = 'rn-drp'; box.setAttribute('aria-hidden', 'true')
    if (prof) {
      d.documentElement.classList.add('rn-dr'); box.className += ' is-portrait'
      box.innerHTML = '<img src="' + prof.getAttribute('src') + '" alt="" decoding="async" fetchpriority="high"><i class="rn-drp-seal">365</i><span class="rn-drp-tag">SEOUL BD DENTAL · CHEONAN</span>'
    } else {
      var P = [['team', '42% 40%'], ['explain', '90% 35%'], ['care', '64% 45%'], ['focus', '62% 40%']], h = ''
      P.forEach(function (p, k) { h += '<img' + (k ? ' loading="lazy"' : ' class="on" fetchpriority="high"') + (k ? ' data-rn-src' : ' src') + '="/images/renew/hr/' + p[0] + '-1800.webp" ' + (k ? 'data-rn-srcset' : 'srcset') + '="/images/renew/hr/' + p[0] + '-900.webp 900w, /images/renew/hr/' + p[0] + '-1800.webp 1800w" sizes="(max-width:899px) 60vw, 70vw" alt="" decoding="async" style="object-position:' + p[1] + '">' })
      box.innerHTML = h + '<i class="rn-drp-seal">14</i><span class="rn-drp-tag">SEOUL BD DENTAL · 14 DOCTORS</span>'
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { var im = box.querySelectorAll('img'), i = 0; setInterval(function () { var r = box.getBoundingClientRect(); if (d.hidden || r.bottom < 0 || r.top > innerHeight) return; var n = im[(i + 1) % im.length]; if (n.hasAttribute('data-rn-srcset')) { rnWake(n); return } if (!n.complete || !n.naturalWidth) { n.loading = 'eager'; return } im[i].classList.remove('on'); n.classList.add('on'); i = (i + 1) % im.length }, 3800) }
    }
    text.insertAdjacentElement('afterend', box)
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go()
})()

/* 사례·칼럼 목록: 첫 화면 큰 사진(장식), 대표 글 한 장 크게, 24개씩 펼치기 — 2026-11-22 */
;(function () {
  var d = document
  function photo(pool, seal, tag) {
    var box = d.createElement('div'), h = ''; box.className = 'rn-drp'; box.setAttribute('aria-hidden', 'true')
    pool.forEach(function (p, k) { h += '<img' + (k ? ' loading="lazy"' : ' class="on" fetchpriority="high"') + (k ? ' data-rn-src' : ' src') + '="/images/renew/hr/' + p[0] + '-1800.webp" ' + (k ? 'data-rn-srcset' : 'srcset') + '="/images/renew/hr/' + p[0] + '-900.webp 900w, /images/renew/hr/' + p[0] + '-1800.webp 1800w" sizes="(max-width:899px) 60vw, 70vw" alt="" decoding="async" style="object-position:' + p[1] + '">' })
    box.innerHTML = h + '<i class="rn-drp-seal">' + seal + '</i><span class="rn-drp-tag">' + tag + '</span>'
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { var im = box.querySelectorAll('img'), i = 0; setInterval(function () { var r = box.getBoundingClientRect(); if (d.hidden || r.bottom < 0 || r.top > innerHeight) return; var n = im[(i + 1) % im.length]; if (n.hasAttribute('data-rn-srcset')) { rnWake(n); return } if (!n.complete || !n.naturalWidth) { n.loading = 'eager'; return } im[i].classList.remove('on'); n.classList.add('on'); i = (i + 1) % im.length }, 3800) }
    return box
  }
  function fold(grid, n, word) {
    var shown = n, btn = d.createElement('button'); btn.type = 'button'; btn.className = 'rn-more'
    function apply() { var vis = [].filter.call(grid.children, function (c) { return c.style.display !== 'none' }), left = vis.length - shown; vis.forEach(function (c, i) { c.classList.toggle('rn-hid', i >= shown && !c.classList.contains('rn-feat')) }); btn.hidden = left <= 0; if (left > 0) { var m = Math.min(n, left), lg = (d.documentElement.lang || 'ko').slice(0, 2); /* RN-I18N-1130: 일본어·영어 쪽에서는 그 언어로 */ btn.textContent = lg === 'ja' ? 'さらに' + m + '件を表示（残り' + left + '件）↓' : lg === 'en' ? 'Show ' + m + ' more (' + left + ' left) ↓' : word + ' ' + m + '개 더 보기 (남은 ' + left + '개) ↓' } }
    btn.addEventListener('click', function () { shown += n; apply() }); grid.insertAdjacentElement('afterend', btn); apply()
    return { apply: apply, reset: function () { shown = n; apply() } }
  }
  function go() {
    var gal = d.getElementById('galleryGrid'), cols = d.querySelector('.col-page .col-list-grid')
    if (gal) {
      var hero = d.querySelector('main > .hero'), text = hero && hero.querySelector('.hero-content .hero-text')
      if (text && !hero.querySelector('.rn-drp')) text.insertAdjacentElement('afterend', photo([['explain', '90% 35%'], ['listen', '72% 40%'], ['scan', '38% 45%']], 'B/A', 'SEOUL BD DENTAL · CASES'))
      var f = fold(gal, 24, '사례'), busy = false
      new MutationObserver(function (ms) { if (busy) return; var kids = ms.some(function (m) { return m.type === 'childList' }); busy = true; if (kids) f.reset(); else f.apply(); setTimeout(function () { busy = false }, 0) }).observe(gal, { childList: true, subtree: false, attributes: true, attributeFilter: ['style'] })
      gal.addEventListener('transitionend', function () {}, { passive: true })
    }
    // 그 밖의 안내 페이지(비용·오시는 길·병원 안내·자주 묻는 질문 등): 글만 있던 첫 화면에 큰 사진을 세운다
    var gh = d.querySelector('main > .hero'), gt = gh && gh.querySelector('.hero-content .hero-text'), pth = location.pathname.replace(/\/+$/, '').replace(/^\/(en|jp|th|vi)(?=\/|$)/, '') || '/'
    if (gt && !gh.querySelector('.rn-drp') && !/^\/(privacy|terms)$/.test(pth) && !d.querySelector('.profile-header, .doctors-grid')) {
      var E = ['explain', '90% 35%'], L = ['listen', '72% 40%'], Bd = ['bedside', '56% 38%'], Hd = ['huddle', '52% 55%'], T = ['team', '42% 40%'], Sc = ['scan', '38% 45%'], F = ['focus', '62% 40%'], C = ['care', '64% 45%'], Ch = ['chair', '70% 45%']
      var MAP = { '/pricing': [[E, L, Bd], 'FEE', 'TRANSPARENT PRICING'], '/directions': [[Hd, Ch, L], '365', 'CHEONAN BULDANG'], '/about': [[Hd, T, E], '14', 'SINCE 2018'], '/faq': [[Bd, E, L], 'FAQ', 'ASK US ANYTHING'], '/floor-guide': [[Hd, Sc, Ch], '5F', 'FLOOR GUIDE'], '/notice': [[Hd, L, C], 'NEWS', 'NOTICE'], '/video': [[E, F, T], 'TV', 'BD TUBE'], '/encyclopedia': [[Sc, E, F], 'A–Z', 'DENTAL DICTIONARY'] }
      var m = MAP[pth] || [[T, E, C], '365', 'CHEONAN']
      gt.insertAdjacentElement('afterend', photo(m[0], m[1], 'SEOUL BD DENTAL · ' + m[2]))
    }
    // 첫 화면이 가운데 정렬 한 덩어리인 허브(병원 안내): 같은 틀로 맞춘다
    var fc = gh && !gt && gh.querySelector('.hero-content'), fp = location.pathname.replace(/\/+$/, '')
    if (fc && fc.querySelector('h1') && !fc.querySelector('.rn-drp') && fp === '/about') { fc.classList.add('rn-flat'); fc.appendChild(photo([['huddle', '52% 55%'], ['team', '42% 40%'], ['explain', '90% 35%']], '14', 'SEOUL BD DENTAL · SINCE 2018')) }
    if (cols) {
      var ch = d.querySelector('.col-page .col-hero')
      if (ch && !ch.querySelector('.rn-drp')) ch.appendChild(photo([['explain', '90% 35%'], ['focus', '62% 40%'], ['bedside', '56% 38%']], 'Q&A', 'SEOUL BD DENTAL · COLUMN'))
      var feat = [].filter.call(cols.children, function (c) { return c.querySelector('.cc-thumb img') })[0]; if (feat) feat.classList.add('rn-feat')
      if (cols.children.length > 30) fold(cols, 24, '칼럼')
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go()
})()

/* RN-AG-1122 지역·가이드: 첫 화면 큰 사진(장식) — 2026-11-22 */
;(function () {
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches
  var E = ['explain', '90% 35%'], L = ['listen', '72% 40%'], Bd = ['bedside', '56% 38%'], Hd = ['huddle', '52% 55%'], T = ['team', '42% 40%'], Sc = ['scan', '38% 45%'], F = ['focus', '62% 40%'], C = ['care', '64% 45%'], Ch = ['chair', '70% 45%'], Su = ['surgery', '58% 40%'], Tr = ['treat', '62% 40%']
  var GEN = [[E, T, C], [Hd, L, F], [Bd, Sc, Ch], [T, E, L]]
  function pool(p) {
    if (/implant|bone|sinus|wisdom|extraction|surgery|apico|denture|bridge|all-on/.test(p)) return [Su, Sc, E]
    if (/invisalign|ortho|braces|aligner|bracket|clippy|lingual/.test(p)) return [Sc, E, L]
    if (/laminate|glownate|whitening|resin|inlay|crown|veneer/.test(p)) return [F, E, C]
    if (/tmj|oral-medicine|bruxism|nightguard|root-canal|scaling|gum|emergency/.test(p)) return [Tr, L, Bd]
    var h = 0; for (var i = 0; i < p.length; i++) h = (h * 31 + p.charCodeAt(i)) >>> 0
    return GEN[h % GEN.length]
  }
  function imgs(pl, first) {
    var h = ''
    pl.forEach(function (p, k) { h += '<img' + (k || !first ? ' loading="lazy"' : ' class="on" fetchpriority="high"') + (k ? ' data-rn-src' : ' src') + '="/images/renew/hr/' + p[0] + '-1800.webp" ' + (k ? 'data-rn-srcset' : 'srcset') + '="/images/renew/hr/' + p[0] + '-900.webp 900w, /images/renew/hr/' + p[0] + '-1800.webp 1800w" sizes="(max-width:899px) 60vw, 70vw" alt="" decoding="async" style="object-position:' + p[1] + '">' })
    return h
  }
  function spin(box, withBase) {
    if (still) return
    var im = box.querySelectorAll('img'), i = withBase ? -1 : 0
    setInterval(function () {
      var r = box.getBoundingClientRect(); if (d.hidden || r.bottom < 0 || r.top > innerHeight) return
      var ni = i + 1 >= im.length ? (withBase ? -1 : 0) : i + 1
      if (ni >= 0 && im[ni].hasAttribute('data-rn-srcset')) { rnWake(im[ni]); return }
      if (ni >= 0 && (!im[ni].complete || !im[ni].naturalWidth)) { im[ni].loading = 'eager'; return }
      if (i >= 0) im[i].classList.remove('on'); if (ni >= 0) im[ni].classList.add('on'); i = ni
    }, 3800)
  }
  function photo(pl, seal, tag) {
    var box = d.createElement('div'); box.className = 'rn-drp'; box.setAttribute('aria-hidden', 'true')
    box.innerHTML = imgs(pl, true) + '<i class="rn-drp-seal">' + seal + '</i><span class="rn-drp-tag">' + tag + '</span>'
    spin(box, false); return box
  }
  function wrap(box, skip) {
    var w = d.createElement('div'); w.className = 'rn-gtx'
    ;[].slice.call(box.childNodes).forEach(function (n) { if (!(n.nodeType === 1 && skip && n.matches(skip))) w.appendChild(n) })
    box.appendChild(w); return w
  }
  function go() {
    var p = location.pathname.replace(/\/+$/, '').replace(/^\/(en|jp|th|vi)(?=\/|$)/, ''), pl = pool(p)
    // 지역(신형): 작은 사진 카드를 큰 틀로, 고화질 사진이 번갈아 겹친다(원래 사진·설명은 그대로)
    var fig = d.querySelector('.ag-hero > figure.ai-hero-media'), base = fig && fig.querySelector(':scope > img')
    if (base && !fig.querySelector('.rn-agrot')) {
      if (/^\/images\/(ortho-gallery|implant-gallery)\//.test(base.getAttribute('src') || '')) { fig.classList.add('rn-agbig'); var lay = d.createElement('div'); lay.className = 'rn-agrot'; lay.setAttribute('aria-hidden', 'true'); lay.innerHTML = imgs(pl, false); base.insertAdjacentElement('afterend', lay); spin(lay, true) }
    }
    var ag = d.querySelector('.ag-shell > .ag-hero')
    if (ag && !fig && ag.children.length === 1 && !ag.querySelector('.ag-hero-grid, .rn-drp')) { ag.classList.add('rn-agx'); ag.appendChild(photo(pl, '365', 'SEOUL BD DENTAL · CHEONAN')) }
    // 지역(구형)
    var oc = d.querySelector('main > .hero-section > .hero-content')
    if (oc && !oc.querySelector('.rn-drp')) { wrap(oc); oc.appendChild(photo(pl, '365', 'SEOUL BD DENTAL · CHEONAN')) }
    // 가이드 글·가이드 허브
    var gc = d.querySelector('header.guide-hero > .container, header.guide-hub-hero > .container')
    if (gc && !gc.querySelector('.rn-drp')) { wrap(gc, '.breadcrumb'); gc.appendChild(photo(pl, /compare/.test(p) ? 'VS' : 'A–Z', 'SEOUL BD DENTAL · GUIDE')) }
    // 안과 밖·후회 없는 선택: 첫 화면 아래 넓은 사진 띠
    var io = d.querySelector('main.io-page .io-hero > .io-wrap')
    if (io && !io.querySelector('.rn-strip')) {
      var st = d.createElement('div'); st.className = 'rn-strip'; st.setAttribute('aria-hidden', 'true')
      st.innerHTML = '<img src="/images/renew/hr/' + pl[0][0] + '-1800.webp" srcset="/images/renew/hr/' + pl[0][0] + '-900.webp 900w, /images/renew/hr/' + pl[0][0] + '-1800.webp 1800w" sizes="100vw" alt="" decoding="async" style="object-position:' + pl[0][1] + '"><span class="rn-drp-tag">SEOUL BD DENTAL · INSIDE OUT</span>'
      io.appendChild(st)
      if (!still) { var si = st.querySelector('img'), tick = false; addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; var r = st.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; si.style.transform = 'translate3d(0,' + (((r.top + r.height / 2) / innerHeight - .5) * -7).toFixed(2) + '%,0)' }) }, { passive: true }) }
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go()
})()

/* RN-FL-1122 진료과 소개·FAQ 하위: 첫 화면 큰 사진(장식) — 2026-11-24 */
;(function () {
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches
  var L = ['listen', '72% 40%'], Bd = ['bedside', '56% 38%'], Hd = ['huddle', '52% 55%'], T = ['team', '42% 40%'], Sc = ['scan', '38% 45%'], F = ['focus', '62% 40%'], C = ['care', '64% 45%'], Ch = ['chair', '70% 45%'], Su = ['surgery', '58% 40%'], Tr = ['treat', '62% 40%']
  function pool(p) {
    if (/pediatric|kids|child/.test(p)) return [C, Ch, L]
    if (/implant|wisdom|surgery|bone/.test(p)) return [Su, Tr, Sc]
    if (/ortho|invisalign|aligner/.test(p)) return [Sc, L, F]
    if (/conservative|root|cavity|laminate|whitening|aesthetic/.test(p)) return [F, Tr, Ch]
    if (/oral-medicine|tmj|gum|perio|scaling/.test(p)) return [L, Bd, Ch]
    if (/representative|integrated|general/.test(p)) return [Hd, T, Bd]
    var h = 0; for (var i = 0; i < p.length; i++) h = (h * 31 + p.charCodeAt(i)) >>> 0
    return [[Bd, Sc, Ch], [L, F, T], [Ch, Hd, Tr]][h % 3]
  }
  function photo(pl, seal, tag) {
    var box = d.createElement('div'), h = ''; box.className = 'rn-drp'; box.setAttribute('aria-hidden', 'true')
    pl.forEach(function (p, k) { h += '<img' + (k ? ' loading="lazy"' : ' class="on" fetchpriority="high"') + (k ? ' data-rn-src' : ' src') + '="/images/renew/hr/' + p[0] + '-1800.webp" ' + (k ? 'data-rn-srcset' : 'srcset') + '="/images/renew/hr/' + p[0] + '-900.webp 900w, /images/renew/hr/' + p[0] + '-1800.webp 1800w" sizes="(max-width:899px) 60vw, 70vw" alt="" decoding="async" style="object-position:' + p[1] + '">' })
    box.innerHTML = h + '<i class="rn-drp-seal">' + seal + '</i><span class="rn-drp-tag">' + tag + '</span>'
    if (!still) { var im = box.querySelectorAll('img'), i = 0; setInterval(function () { var r = box.getBoundingClientRect(); if (d.hidden || r.bottom < 0 || r.top > innerHeight) return; var n = im[(i + 1) % im.length]; if (n.hasAttribute('data-rn-srcset')) { rnWake(n); return } if (!n.complete || !n.naturalWidth) { n.loading = 'eager'; return } im[i].classList.remove('on'); n.classList.add('on'); i = (i + 1) % im.length }, 3800) }
    return box
  }
  function go() {
    var p = location.pathname.replace(/\/+$/, '').replace(/^\/(en|jp|th|vi)(?=\/|$)/, '')
    var box = d.querySelector('.treatment-page-hero > .container'), faq = !box && d.querySelector('.faq-sub-hero > .container'), c = box || faq
    if (!c || c.querySelector('.rn-drp')) return
    var w = d.createElement('div'); w.className = 'rn-gtx'
    ;[].slice.call(c.childNodes).forEach(function (n) { if (!(n.nodeType === 1 && n.matches('.breadcrumb, .faq-hero-stats'))) w.appendChild(n) })
    var stt = c.querySelector(':scope > .faq-hero-stats'); c.insertBefore(w, stt); c.insertBefore(photo(pool(p), faq ? 'FAQ' : '14', 'SEOUL BD DENTAL · ' + (faq ? 'ASK US ANYTHING' : 'SPECIALISTS')), stt)
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go()
})()
