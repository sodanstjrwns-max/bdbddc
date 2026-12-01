/* BD PLAY 2 — 게임 모음(/games) 본문 연출: 등장 · 시차 · 마우스 따라 그림 움직임. 의존성 없음.
   움직임 줄이기 설정이면 아무것도 하지 않는다(본문은 그대로 보인다). */
(function () {
  var d = document, root = d.documentElement, main = d.querySelector('main.p2')
  if (!main) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
  root.classList.add('p2-js')

  var hero = main.querySelector('.p2-hero')
  var cards = [].slice.call(main.querySelectorAll('.p2-card'))
  var arts = [].slice.call(main.querySelectorAll('.p2-art'))
  var watch = [].slice.call(main.querySelectorAll('.p2-rv')).concat(cards)

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } })
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 })
  watch.forEach(function (el) { io.observe(el) })
  // 안전망: 화면 안에 있는데 2.5초 뒤에도 안 떴으면 그냥 보여 준다
  setTimeout(function () { watch.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in') }) }, 2500)

  if (hero) {
    requestAnimationFrame(function () { hero.classList.add('is-in') })
    setTimeout(function () { hero.classList.add('is-done') }, 1700)
  }

  // 스크롤 시차
  var tick = false
  function frame() {
    tick = false
    var vh = window.innerHeight
    if (hero) {
      var hr = hero.getBoundingClientRect()
      if (hr.bottom > 0) hero.style.setProperty('--sy', Math.max(0, Math.min(1, -hr.top / Math.max(1, hr.height))).toFixed(3))
    }
    for (var i = 0; i < arts.length; i++) {
      var r = arts[i].getBoundingClientRect()
      if (r.bottom < -80 || r.top > vh + 80) continue
      var p = ((r.top + r.height / 2) / vh - 0.5) * 2
      arts[i].style.setProperty('--py', Math.max(-1, Math.min(1, p)).toFixed(3))
    }
  }
  function onScroll() { if (!tick) { tick = true; requestAnimationFrame(frame) } }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  frame()

  // 마우스가 있는 기기: 올린 자리 쪽으로 그림이 살짝 따라온다
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  function follow(el, target) {
    var raf = 0, x = 0, y = 0
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect()
      x = ((e.clientX - r.left) / r.width - 0.5) * 2; y = ((e.clientY - r.top) / r.height - 0.5) * 2
      if (raf) return
      raf = requestAnimationFrame(function () { raf = 0; target.style.setProperty('--mx', x.toFixed(3)); target.style.setProperty('--my', y.toFixed(3)) })
    })
    el.addEventListener('pointerleave', function () { target.style.setProperty('--mx', 0); target.style.setProperty('--my', 0) })
  }
  cards.forEach(function (c) { var a = c.querySelector('.p2-art'); if (a) follow(c, a) })
  var screen = main.querySelector('.p2-screen')
  if (hero && screen) follow(hero, screen)
})()
