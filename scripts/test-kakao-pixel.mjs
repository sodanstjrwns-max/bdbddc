import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { build } from 'esbuild'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const collector = await readFile('public/static/bd-conversions.js', 'utf8')
function browser(path = '/concerns/example', host = 'bdbddc.com', storage = new Map()) {
  const events = [], listeners = {}, elements = [], callbacks = [], timers = new Map()
  const location = new URL('https://' + host + path)
  const document = { visibilityState: 'visible', readyState: 'loading', documentElement: { scrollHeight: 2000 },
    addEventListener: (name, fn) => (listeners[name] ||= []).push(fn), querySelectorAll: () => elements }
  const window = { dataLayer: [], innerHeight: 500, scrollY: 0, addEventListener: (name, fn) => (listeners[name] ||= []).push(fn), setInterval: fn => callbacks.push(fn), setTimeout: (fn, ms) => { timers.set(fn, ms); return fn }, clearTimeout: id => timers.delete(id), gtag: (...args) => events.push(args) }
  const sessionStorage = { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) }
  const context = vm.createContext({ window, document, location, sessionStorage, URL, Date, console })
  vm.runInContext(collector, context)
  return { context, window, events, listeners, elements, storage, timers, click: href => {
    const a = { getAttribute: k => k === 'href' ? href : null, closest: selector => selector === 'a[href]' ? a : null }
    listeners.click?.forEach(fn => fn({ target: a }))
  } }
}
// Kakao pixel: fixed tags only, once per action, queued until the pixel is ready, nothing off the live host.
const kakaoPixel = log => ({ participation: t => log.push(['participation', t]), signUp: t => log.push(['signUp', t]) })
for (const [href, name, tag] of [['tel:0414152892', 'phone_call_click', 'phone_call'], ['https://pf.kakao.com/_Cxivlxb', 'kakao_click', 'kakao_talk'], ['https://naver.me/5yPnKmqQ', 'naver_booking_click', 'naver_booking'], ['/reservation', 'reservation_click', null]]) {
  const k = browser(), log = []; k.window.bdKakao = kakaoPixel(log)
  k.click(href); k.window.bdConversions.intent(name, 'legacy_inline')
  assert.deepEqual(log, tag ? [['participation', tag]] : [], href + ': Kakao intent')
}
{
  const k = browser('/reservation'), log = []
  k.window.bdConversions.reservationAccepted('rsv-223456-abc123'); k.window.bdConversions.reservationAccepted('rsv-223456-abc123')
  assert.equal(k.window.bdKakaoQueue.length, 1, 'Waits for the pixel, once per reservation')
  k.window.bdKakaoQueue.forEach(f => f(kakaoPixel(log))); assert.deepEqual(log, [['signUp', 'reservation_saved']])
  const broken = browser(); broken.window.bdKakao = { participation: () => { throw Error('blocked') } }
  broken.click('tel:0414152892'); assert.equal(broken.events.length, 1, 'Kakao failure does not affect GA')
  const off = browser('/concerns/example', 'localhost'); off.click('tel:0414152892'); assert.equal(off.window.bdKakaoQueue, undefined)
}
// Every inline script in both shared heads must parse (the server copy lives in a template literal, where \\/ is easy to lose).
{
  const dir = await mkdtemp(join(tmpdir(), 'bd-head-')), out = join(dir, 'layout.mjs')
  await build({ entryPoints: ['src/lib/layout.ts'], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent' })
  const { TRACKING_HEAD } = await import(pathToFileURL(out))
  for (const [label, html] of [['layout.ts', TRACKING_HEAD], ['tracking-head.html', await readFile('scripts/tracking-head.html', 'utf8')]]) {
    for (const m of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) new vm.Script(m[1], { filename: label })
    assert.match(html, /7858388668442131526/, label + ': Kakao pixel present')
  }
  await rm(dir, { recursive: true })
}
console.log('kakao pixel: ok')
