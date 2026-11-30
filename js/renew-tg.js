/* 서울비디치과 리뉴얼 — 진료 페이지(tg 틀) 동작. 의존성 없음.
   제목·카드 등장, 정의 문장 글자 켜기, 과정 진행선, 목차 현재 위치. 원고는 건드리지 않는다. */
(function () {
  var d = document, html = d.documentElement
  function boot() {
    var main = d.querySelector('main.tg, main.rn-tgm'); if (!main) return
    var H2 = '.tg-section h2, .tg-hero h2, .tg-provider h2'
    var $$ = function (s, c) { return Array.prototype.slice.call((c || main).querySelectorAll(s)) }
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // TG-MAIN-1122 — 첫 화면 진료 사진(장식, 번갈아)과 구역 사이 사진 띠. 원고·링크는 건드리지 않는다.
    var PH = [['explain', '90% 35%'], ['focus', '62% 40%'], ['team', '42% 40%'], ['chair', '70% 45%'], ['kids', '72% 40%'], ['care', '64% 45%'], ['treat', '62% 40%'], ['surgery', '58% 40%']]
    var ST = [['listen', '70% 40%'], ['bedside', '56% 38%'], ['scan', '40% 45%'], ['huddle', '50% 55%']]
    var pth = location.pathname, hsh = 0; for (var ci = 0; ci < pth.length; ci++) hsh = (hsh * 31 + pth.charCodeAt(ci)) % 997
    /* RN-HOLD-1130: hold 이면 주소를 보류(data-rn-*)한다. js/renew.js 가 페이지가 다 뜬 뒤에 채운다(첫 장이 먼저 그려지게) */
    var src = function (n, sizes, hold) { return (hold ? ' data-rn-src' : ' src') + '="/images/renew/hr/' + n + '-1800.webp" ' + (hold ? 'data-rn-srcset' : 'srcset') + '="/images/renew/hr/' + n + '-900.webp 900w, /images/renew/hr/' + n + '-1800.webp 1800w" sizes="' + sizes + '" alt="" decoding="async"' }
    var hgrid = main.querySelector('.tg-hero-grid'), hcopy = main.querySelector('.tg-hero-copy'), band = null
    if (hgrid && hcopy && !hgrid.querySelector('.rn-hph')) {
      var GEN = [0, 1, 2, 3, 5, 6], pool = /pediatric/.test(pth) ? [4, 2, 5] : /implant|wisdom|apico|gum-surgery|sedation/.test(pth) ? [7, 6, 1] : [GEN[hsh % 6], GEN[(hsh + 2) % 6], GEN[(hsh + 4) % 6]]
      var fig = d.createElement('div'), hs = ''; fig.className = 'rn-hph'; fig.setAttribute('aria-hidden', 'true')
      for (var k = 0; k < 3; k++) { var ph = PH[pool[k]]; hs += '<img' + (k ? ' loading="lazy"' : ' class="on" fetchpriority="high"') + src(ph[0], '(max-width:899px) 60vw, 70vw', k) + ' style="object-position:' + ph[1] + '">' }
      fig.innerHTML = hs + '<i class="rn-hph-seal">365</i><span class="rn-hph-tag">SEOUL BD DENTAL · CHEONAN</span>'
      hcopy.insertAdjacentElement('afterend', fig)
      if (!reduce) { var him = fig.querySelectorAll('img'), hi = 0; setInterval(function () { var r = fig.getBoundingClientRect(); if (d.hidden || r.bottom < 0 || r.top > window.innerHeight) return; var n = him[(hi + 1) % him.length]; if (n.hasAttribute('data-rn-srcset')) return; if (!n.complete || !n.naturalWidth) { n.loading = 'eager'; return } him[hi].classList.remove('on'); n.classList.add('on'); hi = (hi + 1) % him.length }, 3800) }
    }

    // TG-COMPACT-1122 — 종류 카드: 가로로 넘기는 줄(끌기·화살표), 자주 묻는 질문: 6개까지만 펼쳐 두고 나머지는 버튼으로
    $$('.type-grid').forEach(function (tr) {
      if (tr.children.length < 5 || tr.dataset.rnTrack) return; tr.dataset.rnTrack = '1'
      var nav = d.createElement('div'); nav.className = 'rn-track-nav'
      nav.innerHTML = '<span>01 / ' + ('0' + tr.children.length).slice(-2) + '</span><i></i><button type="button" aria-label="이전">←</button><button type="button" aria-label="다음">→</button>'
      tr.insertAdjacentElement('afterend', nav)
      var lab = nav.querySelector('span'), bar = nav.querySelector('i'), bs = nav.querySelectorAll('button'), step = function () { return (tr.children[0].getBoundingClientRect().width + 16) }
      bs[0].addEventListener('click', function () { tr.scrollBy({ left: -step() * 2, behavior: 'smooth' }) }); bs[1].addEventListener('click', function () { tr.scrollBy({ left: step() * 2, behavior: 'smooth' }) })
      tr.addEventListener('scroll', function () { var mx = tr.scrollWidth - tr.clientWidth, q = mx > 0 ? tr.scrollLeft / mx : 0; bar.style.setProperty('--tp', q.toFixed(3)); lab.textContent = ('0' + Math.min(tr.children.length, Math.round(tr.scrollLeft / step()) + 1)).slice(-2) + ' / ' + ('0' + tr.children.length).slice(-2) }, { passive: true })
      var down = false, sx = 0, sl = 0, moved = 0
      tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = tr.scrollLeft; moved = 0 })
      window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) tr.classList.add('rn-drag'); tr.scrollLeft = sl - dx })
      window.addEventListener('pointerup', function () { if (!down) return; down = false; setTimeout(function () { tr.classList.remove('rn-drag') }, 0) })
      tr.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation() } }, true)
      tr.addEventListener('dragstart', function (e) { e.preventDefault() })
    })
    $$('.faq-inline-section .faq-list').forEach(function (fl) {
      var n = fl.querySelectorAll(':scope > .faq-item').length; if (n < 9 || fl.classList.contains('rn-fold')) return
      if (location.hash && fl.querySelector(location.hash.replace(/[^#\w-]/g, ''))) return
      fl.classList.add('rn-fold')
      var bt = d.createElement('button'); bt.type = 'button'; bt.className = 'rn-fold-btn'; bt.textContent = '질문 ' + (n - 6) + '개 더 보기 ↓'
      bt.addEventListener('click', function () { fl.classList.add('rn-open') }); fl.insertAdjacentElement('afterend', bt)
    })
    var bal = main.querySelector('.tg-balance')
    if (bal && !main.querySelector('.rn-band')) {
      var sp = ST[hsh % 4]; band = d.createElement('div'); band.className = 'rn-band'; band.setAttribute('aria-hidden', 'true')
      band.innerHTML = '<img loading="lazy"' + src(sp[0], '100vw') + ' style="object-position:' + sp[1] + '"><span>SEOUL BD DENTAL — 설명 하나가 진료 경험을 바꿉니다</span>'
      bal.insertAdjacentElement('afterend', band)
      if (!reduce) window.addEventListener('scroll', function () { var r = band.getBoundingClientRect(), vh = window.innerHeight; if (r.bottom < 0 || r.top > vh) return; band.style.setProperty('--bp', (((vh - r.top) / (vh + r.height)) * 2 - 1).toFixed(3)) }, { passive: true })
    }

    // 목차: 지금 보는 구역 표시
    var toc = $$('.tg-toc a'), pairs = []
    toc.forEach(function (a) { var id = (a.getAttribute('href') || '').split('#')[1], el = id && d.getElementById(id); if (el) pairs.push([a, el]) })

    // 과정 진행선
    var steps = main.querySelector('.tg-steps'), stepLis = steps ? $$(':scope > li', steps) : []
    // 정의 문장: 낱말 단위로 켠다 (첫 문단만, 글자는 그대로 두고 감싸기만 한다)
    var defP = main.querySelector('#tg-definition .tg-copy p'), words = []
    if (defP && !reduce && !defP.children.length) {
      var t = defP.textContent; defP.setAttribute('aria-label', t)
      defP.innerHTML = t.trim().split(/\s+/).map(function (w) { return '<span class="rn-w" aria-hidden="true">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>' }).join(' ')
      words = $$('.rn-w', defP)
    }
    var tick = false
    function onScroll() {
      if (tick) return; tick = true
      requestAnimationFrame(function () {
        tick = false
        var vh = window.innerHeight
        if (pairs.length) { var hit = null; pairs.forEach(function (p) { if (p[1].getBoundingClientRect().top <= vh * 0.4) hit = p[0] }); toc.forEach(function (a) { a.classList.toggle('rn-on', a === hit) }) }
        if (steps) {
          var r = steps.getBoundingClientRect(), p = Math.max(0, Math.min(1, (vh * 0.62 - r.top) / r.height))
          steps.style.setProperty('--jp', p.toFixed(3))
          stepLis.forEach(function (li) { li.classList.toggle('rn-on', li.getBoundingClientRect().top < vh * 0.62) })
        }
        if (words.length) {
          var rr = defP.getBoundingClientRect(), q = Math.max(0, Math.min(1, (vh * 0.8 - rr.top) / (rr.height + vh * 0.35))), n = Math.ceil(q * words.length)
          words.forEach(function (w, i) { w.classList.toggle('lit', i < n) })
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); onScroll()

    if (reduce || !('IntersectionObserver' in window)) return
    html.classList.add('rn-tg')
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rn-in'); io.unobserve(e.target) } }) }, { rootMargin: '0px 0px -8% 0px' })
    var groups = ['.tg-answer', '.tg-balance-card', '.tg-chapter', '.tg-card', '.tg-steps > li', '.tg-links a', '.tg-options li', '#tg-questions details']
    groups.forEach(function (g) { $$(g).forEach(function (el) { var sibs = Array.prototype.slice.call(el.parentElement.children), i = sibs.indexOf(el); el.classList.add('rn-rv'); if (i > 0) el.style.setProperty('--d', Math.min(i * 0.08, 0.4) + 's'); io.observe(el) }) })
    $$(H2 + ', .tg-title-question, .tg-question-panel, .tg-story, .tg-actions, .tg-decision-line').forEach(function (el) { if (!el.matches('h2, .tg-title-question, .tg-question-panel')) el.classList.add('rn-rv'); io.observe(el) })
    // 안전망: 화면 안에 있는데 3초 뒤에도 안 보이면 그냥 보여 준다
    setTimeout(function () { $$(H2 + ', .rn-rv, .tg-title-question, .tg-question-panel').forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('rn-in') }) }, 3000)
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot()
})()
