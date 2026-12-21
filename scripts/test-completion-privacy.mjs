// 예약 완료 화면 보호 시험 (BD-WEB-20261221-02-A02 1번). 가상 자료만, 네트워크 없음.
// 실행: node scripts/test-completion-privacy.mjs
// 확인: ① 접수번호·신청자 이름 칸은 서버가 내려주는 HTML 에 처음부터 Clarity 가림 표시가 있다
//       ② 완료 화면은 Clarity 를 싣지 않는다(원본에 없음 + 공통 머리글 두 곳이 이 경로를 건너뜀)
//       ③ 화면 표시는 그대로, 측정 호출·dataLayer·문서 제목·주소(쿼리·해시)에 번호·이름이 없다
//       ④ 예약 화면은 완료 뒤 쿼리·해시 없는 주소로만 이동한다
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { parse } from 'node-html-parser'

const FAKE = { id: 'rsv-1766278800000-zz9fake', name: '가상환자', treatment: 'implant', date: '2026-12-22', time: '10:00' }
const html = await readFile('reservation/thank-you.html', 'utf8')
const dom = parse(html)

// ① 처음부터 가림(스크립트가 값을 채우기 전에 이미 가림 상태)
for (const id of ['rcId', 'rcName', 'rcTx', 'rcDate']) {
  const el = dom.querySelector('#' + id)
  assert.ok(el, id)
  assert.ok(el.closest('[data-clarity-mask="true"]'), id + ': 원본 HTML 에서 가림 영역 안')
  assert.equal(el.text.trim(), '—', id + ': 원본에는 값 없음')
}
// ② 완료 화면 원본에 Clarity 없음
assert.ok(!/clarity\.ms|wb39d7gn5x/.test(html), '완료 화면 원본에 Clarity 태그 없음')

// ②-2 공통 머리글의 Clarity 조각: 완료 화면에서는 아무것도 싣지 않고, 다른 화면에서는 싣는다
const dir = await mkdtemp(join(tmpdir(), 'bd-completion-'))
try {
  await build({ entryPoints: ['src/lib/layout.ts'], bundle: true, format: 'esm', platform: 'node', outfile: join(dir, 'layout.mjs'), logLevel: 'silent' })
  const { TRACKING_HEAD } = await import(pathToFileURL(join(dir, 'layout.mjs')))
  for (const [label, head] of [['tracking-head.html', await readFile('scripts/tracking-head.html', 'utf8')], ['layout.ts', TRACKING_HEAD]]) {
    const snippet = [...head.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('clarity.ms'))
    assert.ok(snippet, label + ': Clarity 조각')
    for (const [path, expectLoad] of [['/reservation/thank-you', false], ['/reservation/thank-you.html', false], ['/reservation/thank-you/', false], ['/admin/x', false], ['/implant', true], ['/reservation', true]]) {
      const inserted = []
      const doc = { createElement: () => ({}), getElementsByTagName: () => [{ parentNode: { insertBefore: el => inserted.push(el) } }] }
      vm.runInNewContext(snippet, { window: {}, document: doc, location: { pathname: path } })
      assert.equal(inserted.length, expectLoad ? 1 : 0, `${label} ${path}`)
    }
  }
} finally { await rm(dir, { recursive: true, force: true }) }

// ③ 완료 화면 스크립트를 가짜 브라우저에서 실행: 화면 표시는 되고, 밖으로는 안 나감
{
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1])
  const els = {}, calls = [], listeners = {}
  const el = id => (els[id] ||= { id, textContent: '—', style: {}, classList: { add() {}, remove() {} }, innerHTML: '', setAttribute() {}, appendChild() {}, querySelector: () => el(id + '_child'), querySelectorAll: () => [] })
  const storage = new Map([['bd_reservation', JSON.stringify(FAKE)]])
  const location = { href: 'https://bdbddc.com/reservation/thank-you', pathname: '/reservation/thank-you', search: '', hash: '', hostname: 'bdbddc.com' }
  const startHref = location.href
  const document = {
    title: dom.querySelector('title').text, cookie: '',
    getElementById: el, querySelector: () => null, querySelectorAll: () => [],
    createElement: () => ({ setAttribute() {}, appendChild() {}, style: {} }), getElementsByTagName: () => [{ parentNode: { insertBefore() {} } }],
    addEventListener: (n, f) => (listeners[n] ||= []).push(f), head: { appendChild() {} }, body: { appendChild() {} }, documentElement: {}
  }
  const titleBefore = document.title
  const window = { dataLayer: [], addEventListener: (n, f) => (listeners[n] ||= []).push(f), location, document, setTimeout: () => 0, setInterval: () => 0 }
  const ctx = vm.createContext({ window, document, location, navigator: { userAgent: 'test' }, sessionStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) },
    Date, JSON, Math, console: { log() {}, warn() {}, error() {} }, setTimeout: () => 0, setInterval: () => 0, requestIdleCallback: () => 0,
    gtag: (...a) => calls.push(['gtag', a]), fbq: (...a) => calls.push(['fbq', a]), clarity: (...a) => calls.push(['clarity', a]), dataLayer: window.dataLayer })
  window.gtag = ctx.gtag; window.fbq = ctx.fbq
  for (const s of scripts) { try { vm.runInContext(s, ctx) } catch (_) { /* 외부 로더 조각은 가짜 환경에서 실패해도 무관 */ } }
  for (const f of listeners.DOMContentLoaded || []) { try { f() } catch (e) { if (!els.rcName || els.rcName.textContent === "—") throw e } }
  assert.equal(els.rcId.textContent, FAKE.id, '환자 본인 화면에는 접수번호 표시(유지)')
  assert.equal(els.rcName.textContent, FAKE.name, '환자 본인 화면에는 이름 표시(유지)')
  const out = JSON.stringify(calls) + JSON.stringify(window.dataLayer, (k, v) => typeof v === 'function' ? undefined : v)
  for (const v of [FAKE.id, FAKE.name, '010']) assert.ok(!out.includes(v), '측정 호출·dataLayer 에 없음: ' + v)
  assert.ok(!calls.some(c => c[0] === 'clarity'), 'Clarity 호출 없음')
  assert.equal(document.title, titleBefore); assert.ok(!document.title.includes(FAKE.id) && !document.title.includes(FAKE.name), '문서 제목에 없음')
  assert.equal(location.href, startHref); assert.equal(location.search + location.hash, '', '주소(쿼리·해시)에 없음')
  assert.equal(storage.has('bd_reservation'), false, '표시 뒤 저장값 삭제(기존 동작)')
  for (const m of dom.querySelectorAll('meta')) assert.ok(!/rsv-|\{\{|\$\{/.test(m.getAttribute('content') || ''), 'OG·메타는 고정 문구')
}

// ④ 예약 화면: 완료 뒤 이동 주소에 번호·쿼리·해시 없음, 화면 안 완료 칸도 처음부터 가림
{
  const rsv = await readFile('reservation.html', 'utf8'), rdom = parse(rsv)
  assert.ok(rdom.querySelector('#rcId').closest('[data-clarity-mask="true"]') && rdom.querySelector('#rcName').closest('[data-clarity-mask="true"]'))
  assert.ok(rdom.querySelector('#rsvForm').getAttribute('data-clarity-mask') === 'true')
  const moves = [...rsv.matchAll(/location\.href\s*=\s*([^;\n]+)/g)].map(m => m[1].trim())
  assert.deepEqual(moves, ["'/reservation/thank-you'"], '완료 뒤 고정 주소로만 이동')
}
console.log('completion privacy: ok')
