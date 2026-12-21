// 광고 유입 경로 기록(BD-WEB-20261221-01, 방식 A04: 동의 창 없이 처리방침 기재) 가상 시험.
// 실제 서버 처리기(src/index.tsx 전체 묶음)와 실제 화면 스크립트(bd-journey.js·bd-conversions.js·reservation.html 제출 코드)를
// vm 으로 격리 실행한다. R2 는 메모리, D1 은 node:sqlite 메모리 DB(migrations/0014 적용), 외부 전송은 전부 가짜.
// 실제 예약·메일·SMS·운영 저장소 접근 없음. 실행: node scripts/test-journey-pilot.mjs
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const RealDate = Date
let NOW = RealDate.UTC(2026, 11, 21, 1, 0, 0) // 2026-12-21 10:00 KST
class FakeDate extends RealDate {
  constructor(...a) { if (a.length === 0) super(NOW); else super(...a) }
  static now() { return NOW }
}
const ADMIN_SECRET = 'admin-test-secret-' + 'y'.repeat(32)
const MIGRATION = await readFile('migrations/0014_journey_links.sql', 'utf8')
const MIGRATION_OPTOUT = await readFile('migrations/0016_journey_optout.sql', 'utf8')
const MIGRATION_COUNT = await readFile('migrations/0015_journey_daily_counts.sql', 'utf8')
const JOURNEY_JS = await readFile('public/static/bd-journey.js', 'utf8')
const CONVERSIONS_JS = await readFile('public/static/bd-conversions.js', 'utf8')
const RSV_HTML = await readFile('reservation.html', 'utf8')
const SUBMIT_CODE = RSV_HTML.slice(RSV_HTML.indexOf("document.getElementById('rsvForm').addEventListener('submit'"), RSV_HTML.indexOf('// FAQ toggle'))
assert.ok(SUBMIT_CODE.length > 500, 'reservation.html 제출 코드를 찾음')

await mkdir(resolve('.wrangler'), { recursive: true })
const temp = await mkdtemp(join(resolve('.wrangler'), 'journey-pilot-test-'))
const consoleLog = []
const realConsole = { log: console.log, warn: console.warn, error: console.error, info: console.info }
const realFetch = globalThis.fetch
const outbound = [] // 서버가 밖으로 보낸 요청(Resend 등)
let passed = 0
const ok = (label) => { passed++; realConsole.log('  ✓ ' + label) }

try {
  // ---------- 묶음: 새 코드 / 시범 이전 기준 코드(PRE_PILOT = 시범 시작 때 origin/main) ----------
  const PRE_PILOT = '3a877742'
  await build({ stdin: { contents: "export { default as app } from './src/index.tsx'; export { createSessionToken } from './src/lib/security'; export * as J from './src/lib/journey-pilot'; export * as M from './src/lib/journey-maintenance'; export * as Cl from './src/lib/journey-clinic'", resolveDir: process.cwd(), loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'new.mjs'), logLevel: 'error' })
  const baseSource = execFileSync('git', ['show', PRE_PILOT + ':src/index.tsx'], { encoding: 'utf8', maxBuffer: 64 << 20 })
  assert.ok(!baseSource.includes('journey-pilot'), '기준 코드는 시범 이전 main')
  await build({ stdin: { contents: baseSource, resolveDir: resolve('src'), sourcefile: 'index.tsx', loader: 'tsx' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'base.mjs'), logLevel: 'error' })
  const { app, createSessionToken, J, M, Cl } = await import(pathToFileURL(join(temp, 'new.mjs')))
  const { default: baseApp } = await import(pathToFileURL(join(temp, 'base.mjs')))

  globalThis.Date = FakeDate
  for (const k of Object.keys(realConsole)) console[k] = (...a) => consoleLog.push(a.map(String).join(' '))
  globalThis.fetch = async (url, init = {}) => { outbound.push({ url: String(url), body: String(init.body || '') }); return new Response('{"id":"fake"}', { status: 200 }) }

  // ---------- 가짜 저장소 ----------
  function fakeR2({ failReservation = false } = {}) {
    const m = new Map()
    return { m, async put(k, v) { if (failReservation && k.startsWith('data/reservations/')) throw Error('r2 down'); m.set(k, String(v)) },
      async get(k) { return m.has(k) ? { text: async () => m.get(k), json: async () => JSON.parse(m.get(k)) } : null } }
  }
  function fakeD1({ fail = false } = {}) {
    const db = new DatabaseSync(':memory:'); db.exec(MIGRATION); db.exec(MIGRATION_COUNT); db.exec(MIGRATION_OPTOUT)
    const calls = []
    return { db, calls, rows: () => db.prepare('SELECT * FROM journey_links ORDER BY saved_at, reservation_id').all().map(r => ({ ...r })),
      prepare(sql) {
        calls.push(sql); let args = []
        if (fail) throw Error('d1 down')
        return { bind(...a) { args = a; return this },
          async run() { const r = db.prepare(sql).run(...args); return { success: true, meta: { changes: Number(r.changes) } } },
          async all() { return { results: db.prepare(sql).all(...args) } },
          async first() { return db.prepare(sql).get(...args) } }
      } }
  }
  function server({ on = true, appImpl = app, d1 = fakeD1(), r2 = fakeR2(), extra = {} } = {}) {
    const pending = []
    const env = { R2: r2, BD_JOURNEY_DB: d1, ADMIN_SESSION_SECRET: ADMIN_SECRET, RESEND_API_KEY: 'test-key', NOTIFICATION_EMAIL: 'owner@example.test', ...(on ? { BD_JOURNEY_ON: '1' } : {}), ...extra }
    return { app: appImpl, env, d1, r2, pending, ctx: { waitUntil: p => pending.push(p), passThroughOnException() {} },
      async settle() { while (pending.length) await Promise.allSettled(pending.splice(0)) } }
  }

  // ---------- 가짜 브라우저 ----------
  function makeEl(tag) {
    const e = { tagName: tag, children: [], attrs: {}, textContent: '', parentNode: null, listeners: {}, value: '', checked: false, disabled: false,
      classList: { add() {}, remove() {} }, style: {},
      setAttribute(k, v) { this.attrs[k] = String(v) }, removeAttribute(k) { delete this.attrs[k] }, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null },
      appendChild(c) { c.parentNode = this; this.children.push(c); return c },
      insertBefore(c, ref) { c.parentNode = this; const i = this.children.indexOf(ref); this.children.splice(i < 0 ? this.children.length : i, 0, c); return c },
      removeChild(c) { this.children = this.children.filter(x => x !== c); c.parentNode = null; return c },
      addEventListener(n, f) { (this.listeners[n] ||= []).push(f) },
      click() { return Promise.all((this.listeners.click || []).map(f => f({ preventDefault() {} }))) } }
    return e
  }
  const walk = (el, fn, out = []) => { if (fn(el)) out.push(el); for (const c of el.children) walk(c, fn, out); return out }
  function browser(srv) { return { srv, jar: new Map() } }
  function newTab(b) { return { b, storage: new Map() } }

  async function openPage(tab, path, { navType = 'navigate', reservation = false, journey = true, storageThrows = false, configHangs = false, journeyNetworkFails = false } = {}) {
    const { b } = tab, url = new URL('https://bdbddc.com' + path)
    const external = [], requests = []
    let inflight = 0
    const location = { href: url.href, pathname: url.pathname, search: url.search, hostname: url.hostname, host: url.host, origin: url.origin, protocol: url.protocol }
    async function pageFetch(p, init = {}) {
      const method = (init.method || 'GET').toUpperCase()
      const entry = { path: p, method, body: init.body === undefined ? undefined : String(init.body), credentials: init.credentials }
      requests.push(entry)
      if (configHangs && p === '/api/journey/config') return new Promise(() => {})
      inflight++
      try {
        if (journeyNetworkFails && p.startsWith('/api/journey/')) throw new TypeError('Failed to fetch')
        const headers = new Headers(init.headers || {})
        if (b.jar.size && init.credentials !== 'omit') headers.set('Cookie', [...b.jar].map(([k, v]) => k + '=' + v).join('; '))
        headers.set('User-Agent', b.ua || 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
        entry.sentCookie = headers.get('Cookie')
        if (method !== 'GET') headers.set('Origin', 'https://bdbddc.com')
        const res = await b.srv.app.request(url.origin + p, { method, headers, body: init.body }, b.srv.env, b.srv.ctx)
        for (const sc of res.headers.getSetCookie()) {
          const [nv, ...attrs] = sc.split(';'), i = nv.indexOf('='), k = nv.slice(0, i).trim(), v = nv.slice(i + 1).trim()
          entry.setCookie = sc
          if (v === '' || attrs.some(a => /^max-age=0$/i.test(a.trim()))) b.jar.delete(k); else b.jar.set(k, v)
        }
        entry.status = res.status
        entry.json = await res.clone().json().catch(() => null)
        return res
      } finally { inflight-- }
    }
    const body = makeEl('body'), registry = {}
    let created = 0
    const longTimers = [] // 1분 넘는 타이머는 실제로 기다리지 않고 시험에서 직접 실행한다
    const document = { readyState: 'loading', body, head: makeEl('head'), documentElement: { scrollHeight: 2000 }, visibilityState: 'visible',
      createElement: tag => { created++; return makeEl(tag) }, addEventListener() {},
      getElementById: id => registry[id] || walk(body, e => e.attrs.id === id)[0] || null,
      querySelector: sel => sel === 'input[name="treatment"]:checked' ? { value: 'implant' } : sel === '[data-bd-journey-section]' ? (walk(body, e => 'data-bd-journey-section' in e.attrs)[0] || null) : null,
      querySelectorAll: () => [] }
    let submit = null, errors = []
    if (reservation) {
      const form = makeEl('form'); form.attrs.id = 'rsvForm'; registry.rsvForm = form
      form.addEventListener = (n, f) => { if (n === 'submit') submit = f }
      for (const id of ['rsvName', 'rsvPhone', 'rsvMsg', 'rsvPrivacy', 'rsvSensitive', 'rsvDate', 'rsvTime', 'rsvMarketing', 'rsvLoader']) { registry[id] = makeEl('input'); registry[id].attrs.id = id }
      const btn = makeEl('button'); btn.attrs.id = 'rsvSubmit'; registry.rsvSubmit = btn; form.appendChild(btn); body.appendChild(form)
      Object.assign(registry.rsvName, { value: 'LOCAL TEST' }); Object.assign(registry.rsvPhone, { value: '01000000000' })
      Object.assign(registry.rsvMsg, { value: 'synthetic test message' }); registry.rsvPrivacy.checked = true; registry.rsvSensitive.checked = true
    }
    const sessionStorage = { getItem: k => tab.storage.has(k) ? tab.storage.get(k) : null, setItem: (k, v) => tab.storage.set(k, String(v)), removeItem: k => tab.storage.delete(k) }
    const ctx = { document, location, fetch: pageFetch, crypto: globalThis.crypto, URL, URLSearchParams, Headers, Promise, JSON, Object, Array, Date: FakeDate,
      setTimeout: (fn, ms) => ms > 60000 ? (longTimers.push({ fn, ms }), -1) : setTimeout(fn, ms), clearTimeout: id => { if (id !== -1) clearTimeout(id) }, setInterval: () => 0, console: { log: (...a) => consoleLog.push(a.join(' ')), warn: (...a) => consoleLog.push(a.join(' ')), error: (...a) => consoleLog.push(a.join(' ')) },
      performance: { getEntriesByType: () => [{ type: navType }] }, innerHeight: 800, scrollY: 0, dataLayer: [],
      gtag: (...a) => { external.push(['gtag', ...a]); const p = a[2]; if (p && typeof p.event_callback === 'function') setTimeout(p.event_callback, 0) },
      fbq: (...a) => external.push(['fbq', ...a]), clarity: (...a) => external.push(['clarity', ...a]),
      wcs: { trans: o => external.push(['wcs', 'trans', o]), inflow() {} }, wcs_do() {},
      bdKakao: { signUp: t => external.push(['kakao', 'signUp', t]), participation: t => external.push(['kakao', 'participation', t]) },
      _bdRsvGtag: (n, p) => external.push(['rsv_gtag', n, p]),
      hideMsg() {}, showErr: m => errors.push(m) }
    if (storageThrows) Object.defineProperty(ctx, 'sessionStorage', { get() { throw new Error('SecurityError') } })
    else ctx.sessionStorage = sessionStorage
    ctx.window = ctx
    vm.createContext(ctx)
    if (reservation) vm.runInContext(CONVERSIONS_JS, ctx)
    if (journey) vm.runInContext(JOURNEY_JS, ctx)
    if (reservation) vm.runInContext(SUBMIT_CODE, ctx)
    const idle = async () => { for (let quiet = 0; quiet < 5;) { await new Promise(r => setImmediate(r)); quiet = inflight === 0 ? quiet + 1 : 0 } await b.srv.settle() }
    await idle()
    const page = { ctx, document, location, external, requests, errors, idle,
      domSize: () => walk(body, () => true).length, created: () => created, longTimers,
      async submit() { assert.ok(submit, '제출 처리기'); await submit({ preventDefault() {} }); await idle(); return requests.filter(r => r.path === '/api/reservation') },
      reservationBody() { const r = requests.filter(x => x.path === '/api/reservation'); return r.length ? JSON.parse(r[r.length - 1].body) : null } }
    return page
  }
  const stored = tab => tab.storage.has('bd_journey_v1') ? JSON.parse(tab.storage.get('bd_journey_v1')) : null
  const strip = list => JSON.stringify(list, (k, v) => typeof v === 'function' ? undefined : v)
  const adminCookie = async () => 'bd_admin_session=' + await createSessionToken(ADMIN_SECRET, 'admin')
  const LANDING = '/implant?utm_source=naver&utm_medium=cpc&utm_campaign=naver_sa&utm_term=%EC%9E%84%ED%94%8C%EB%9E%80%ED%8A%B8&n_keyword=%EC%9E%84%ED%94%8C%EB%9E%80%ED%8A%B8&NaPm=ct%3Dabc%7Ctr%3Dsa'
  function assertNoIds(page, ids, label) {
    const ext = strip(page.external) + strip(page.ctx.dataLayer)
    for (const id of ids.filter(Boolean)) {
      assert.ok(!ext.includes(id), label + ': 외부 전송(GA·메타·네이버·카카오·Clarity)에 번호 없음')
      assert.ok(!consoleLog.join('\n').includes(id), label + ': console 에 번호 없음')
      assert.ok(!outbound.map(o => o.url + o.body).join('\n').includes(id), label + ': 서버 외부 요청(메일)에 번호 없음')
    }
  }


  realConsole.log('광고 유입 경로 기록 시험(A04)')
  const KEYS = t => [...t.storage.keys()].sort()
  const rsvPost = (srv, body, headers = {}) => app.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://bdbddc.com', ...headers }, body: JSON.stringify(body) }, srv.env, srv.ctx)
  const BASE_BODY = { treatment: 'implant', date: '', time: '', name: 'LOCAL TEST', phone: '01000000000', message: 'synthetic', privacyConsent: true, sensitiveConsent: true, consentVersion: '2026-09-23', marketing: false }

  // 1. 스위치 꺼짐: 저장 없음, 예약 요청·저장 본문·응답·메일이 시범 이전 main 과 바이트 동일
  {
    const srv = server({ on: false }), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING)
    assert.equal(t.storage.size, 0); assert.equal(b.jar.size, 0); assert.equal(land.created(), 0)
    assert.deepEqual(land.requests.map(r => r.path), ['/api/journey/config']); assert.deepEqual(land.requests[0].json, { on: false })
    const r = await openPage(t, '/reservation', { reservation: true }); await r.submit()
    const offBody = r.requests.find(x => x.path === '/api/reservation').body
    const plain = await openPage(newTab(browser(server({ on: false }))), '/reservation', { reservation: true, journey: false }); await plain.submit()
    assert.equal(offBody, plain.requests.find(x => x.path === '/api/reservation').body, '꺼짐: 예약 요청 본문 바이트 동일')
    assert.equal(srv.d1.calls.length, 0, '꺼짐: 기록 저장소를 건드리지 않음')
    assert.equal(strip(r.external), strip(plain.external), '꺼짐: 기존 측정 이벤트 그대로')
    const runSaved = async (impl, srvOpts, reqBody, headers = {}) => {
      const s = server({ appImpl: impl, ...srvOpts }); let seed = 0.123456
      const realRandom = Math.random; Math.random = () => (seed = (seed * 9301 + 0.49297) % 1)
      const before = outbound.length
      try {
        const res = await impl.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://bdbddc.com', ...headers }, body: reqBody }, s.env, s.ctx)
        const text = await res.text(); await s.settle()
        return { status: res.status, text, r2: [...s.r2.m], mail: outbound.slice(before).map(o => o.body), d1: s.d1 }
      } finally { Math.random = realRandom }
    }
    const base = await runSaved(baseApp, { on: false }, offBody)
    const mine = await runSaved(app, { on: false }, offBody)
    assert.equal(base.status, 200); assert.deepEqual(mine.r2, base.r2, '꺼짐: R2 예약 저장 본문 바이트 동일'); assert.equal(mine.text, base.text); assert.deepEqual(mine.mail, base.mail)
    const withTouch = JSON.stringify({ ...JSON.parse(offBody), bdJourney: { channel: 'naver', at: NOW - 60000 } })
    const baseT = await runSaved(baseApp, { on: false }, withTouch)
    const mineT = await runSaved(app, { on: true, extra: { BD_JOURNEY_COUNT_ON: '1' } }, withTouch)
    assert.deepEqual(mineT.r2, baseT.r2, '켜짐: 예약 저장 본문은 여전히 동일(매체는 별도 저장소에만)'); assert.equal(mineT.text, baseT.text); assert.deepEqual(mineT.mail, baseT.mail)
    assert.equal(mineT.d1.rows().length, 1)
    for (const extra of [{ BD_JOURNEY_DB: undefined }, { BD_JOURNEY_ON: 'true' }, { BD_JOURNEY_ON: undefined }])
      assert.equal(J.journeyConfig({ ...server().env, ...extra }), null, JSON.stringify(Object.keys(extra)))
    assert.ok(J.journeyConfig({ BD_JOURNEY_ON: '1', BD_JOURNEY_DB: fakeD1() }), '비밀값 없이 스위치+바인딩으로 켜짐')
    // 동의 API·철회 API 는 없다
    for (const p of ['/api/journey/consent', '/api/journey/withdraw']) {
      const x = await app.request('https://bdbddc.com' + p, { method: 'POST', headers: { Origin: 'https://bdbddc.com' }, body: '{}' }, srv.env, srv.ctx)
      assert.notEqual(x.status, 200, p + ' 없음'); assert.equal(x.headers.getSetCookie().filter(c => c.includes('journey')).length, 0)
    }
    ok('스위치 꺼짐: 저장 없음, 예약 요청·R2 저장 본문·응답·메일이 시범 이전 main 과 바이트 동일, 켜져도 예약 본문 불변, 동의·철회 API 없음')
  }

  // 2. 켜짐: 광고 첫 화면에서 매체·유입 시각 두 값만, 화면 변화 없음, 예약 저장 뒤 한 번 연결
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    const landedAt = NOW
    const land = await openPage(t, LANDING)
    assert.equal(land.created(), 0, '화면 요소를 만들지 않음'); assert.equal(land.domSize(), 1)
    assert.deepEqual(KEYS(t), ['bd_journey_v1']); assert.deepEqual(JSON.parse(t.storage.get('bd_journey_v1')), { channel: 'naver', at: landedAt })
    assert.ok(!/임플란트|%EC|NaPm|utm|n_keyword|implant/.test(t.storage.get('bd_journey_v1')), '검색어·클릭 ID·주소 저장 안 함')
    assert.equal(b.jar.size, 0, '쿠키 없음')
    NOW += 5 * 60000
    const r = await openPage(t, '/reservation', { reservation: true })
    const formSize = r.domSize()
    const posts = await r.submit()
    assert.equal(r.domSize(), formSize); assert.equal(r.created(), 0, '예약 화면에도 새 요소 없음')
    assert.equal(posts.length, 1); assert.equal(posts[0].status, 200)
    const sent = JSON.parse(posts[0].body), rid = posts[0].json.reservation.id
    assert.deepEqual(sent.bdJourney, { channel: 'naver', at: landedAt }, '예약 신청에 두 값만')
    assert.deepEqual(srv.d1.rows(), [{ reservation_id: rid, channel: 'naver', touch_at: landedAt, saved_at: NOW, kst_day: '2026-12-21' }])
    assert.equal(t.storage.has('bd_journey_v1'), false, '저장 뒤 같은 탭 값 삭제')
    assert.equal(r.ctx.location.href, '/reservation/thank-you')
    const names = r.external.filter(x => x[0] !== 'rsv_gtag').map(x => x[0] === 'gtag' ? x[2] : x[0] + ':' + (x[2] && x[2].type || x[2] || x[1]))
    assert.equal(names.filter(n => n === 'generate_lead').length, 2); assert.equal(names.filter(n => n === 'fbq:Lead').length, 1)
    assert.equal(names.filter(n => n === 'wcs:lead').length, 1); assert.equal(names.filter(n => n === 'kakao:reservation_saved').length, 1)
    const plain = await openPage(newTab(browser(server({ on: false }))), '/reservation', { reservation: true, journey: false }); await plain.submit()
    assert.equal(strip(r.external), strip(plain.external), '기존 측정 이벤트와 동일(reservationAccepted 1회, 추가 호출 없음)')
    assertNoIds(r, [rid], '예약 흐름')
    assert.ok(!strip(r.external).includes('bdJourney') && !strip(land.external).includes('naver","at'), '외부 측정에 매체 기록 없음')
    ok('켜짐: 화면 변화 0, sessionStorage 에 매체·유입 시각 두 값만, 예약 저장 뒤 한 번 연결, reservationAccepted 1회 보존, 외부 전송·console 에 번호 없음')
  }

  // 3. 광고 흔적 없음·fbclid 만: 서버에도 묻지 않고 아무것도 저장하지 않음
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    for (const p of ['/implant', '/blog/x?utm_source=naver&utm_medium=blog', '/game?utm_source=cavity_defense&utm_medium=game', '/a?fbclid=IwAR0test']) {
      const pg = await openPage(t, p); assert.equal(pg.requests.length, 0, p + ': 네트워크 없음'); assert.equal(t.storage.size, 0)
    }
    const r = await openPage(t, '/reservation', { reservation: true }); const posts = await r.submit()
    assert.ok(!('bdJourney' in JSON.parse(posts[0].body))); assert.deepEqual(KEYS(t), [`bd_lead_sent:${posts[0].json.reservation.id}`, 'bd_reservation'].sort())
    assert.equal(srv.d1.rows().length, 0)
    ok('광고 흔적 없음·fbclid 만: 서버 확인·저장 없음')
  }

  // 4. 매체 판별표·미확인
  {
    const map = { '/a?gclid=x': 'google', '/a?utm_source=google&utm_medium=cpc&gclid=x': 'google', '/a?utm_source=meta&utm_medium=paid_social': 'meta', '/a?utm_source=facebook&utm_medium=paid_social': 'meta',
      '/a?utm_source=daangn&utm_medium=display': 'daangn', '/a?utm_source=kakao&utm_medium=keyword': 'kakao', '/a?utm_source=naver&utm_medium=cpc': 'naver', '/a?utm_source=somewhere&utm_medium=cpc': 'unknown', '/a?utm_source=x&utm_medium=cpc&fbclid=1': 'unknown' }
    for (const [p, ch] of Object.entries(map)) { const tt = newTab(browser(server())); await openPage(tt, p); assert.equal(JSON.parse(tt.storage.get('bd_journey_v1')).channel, ch, p) }
    ok('매체 판별: 네이버·구글(gclid)·메타·카카오·당근, 유료 표시만 있고 매체 불명이면 미확인')
  }

  // 5. 30분 초과·형식: 화면·서버 모두 연결 안 함
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    await openPage(t, LANDING); NOW += 30 * 60000
    const r = await openPage(t, '/reservation', { reservation: true }); const posts = await r.submit()
    assert.ok(!('bdJourney' in JSON.parse(posts[0].body))); assert.equal(t.storage.has('bd_journey_v1'), false); assert.equal(srv.d1.rows().length, 0)
    const rid = 'rsv-1766278800000-abc123'
    for (const raw of [{ channel: 'naver', at: NOW - 30 * 60000 }, { channel: 'naver', at: NOW + 10 * 60000 }, { channel: 'naver', at: NOW, id: crypto.randomUUID() }, { channel: 'tiktok', at: NOW }, { channel: 'naver', at: String(NOW) }, { channel: 'naver' }, null])
      assert.equal(J.journeyLinkJob(srv.env, rid, raw, NOW), null, JSON.stringify(raw))
    assert.equal(J.journeyLinkJob(srv.env, 'not-a-reservation', { channel: 'naver', at: NOW }, NOW), null)
    ok('30분 초과·미래 시각·정해진 두 항목 외·없는 매체는 연결 안 함')
  }

  // 6. 중복: 새로고침은 처음 유입 시각 유지, 재신청은 값 없음, 같은 예약번호 재요청 무시
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    const at0 = NOW; await openPage(t, LANDING)
    NOW += 60000; await openPage(t, LANDING, { navType: 'reload' }); await openPage(t, LANDING, { navType: 'back_forward' })
    assert.equal(JSON.parse(t.storage.get('bd_journey_v1')).at, at0, '새로고침·뒤로가기는 처음 시각 유지')
    NOW += 60000; const at2 = NOW; await openPage(t, '/b?utm_source=kakao&utm_medium=keyword')
    assert.deepEqual(JSON.parse(t.storage.get('bd_journey_v1')), { channel: 'kakao', at: at2 }, '새 광고 유입은 새 값')
    const r = await openPage(t, '/reservation', { reservation: true }); await r.submit()
    const again = await openPage(t, '/reservation', { reservation: true }); const p2 = await again.submit()
    assert.ok(!('bdJourney' in JSON.parse(p2[0].body))); assert.equal(srv.d1.rows().length, 1)
    const keep = { ...srv.d1.rows()[0] }
    await J.journeyLinkJob(srv.env, keep.reservation_id, { channel: 'meta', at: NOW }, NOW + 1000)
    assert.deepEqual({ ...srv.d1.rows()[0] }, keep, '같은 예약번호 재요청은 덮어쓰지 않음'); assert.equal(srv.d1.rows().length, 1)
    ok('중복: 새로고침·뒤로가기 시각 유지, 같은 탭 재신청에는 값 없음, 같은 예약번호 재요청 무시')
  }

  // 7. 다른 사이트·Origin 없음: 예약은 그대로, 연결 안 함
  {
    const srv = server()
    for (const headers of [{ Origin: 'https://evil.example' }, { Origin: '' }]) {
      const res = await rsvPost(srv, { ...BASE_BODY, bdJourney: { channel: 'naver', at: NOW } }, headers)
      assert.equal(res.status, 200); await srv.settle()
    }
    const noOrigin = await app.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...BASE_BODY, bdJourney: { channel: 'naver', at: NOW } }) }, srv.env, srv.ctx)
    assert.equal(noOrigin.status, 200); await srv.settle()
    assert.equal(srv.d1.rows().length, 0)
    assert.equal((await rsvPost(srv, { ...BASE_BODY, bdJourney: { channel: 'naver', at: NOW } })).status, 200); await srv.settle(); assert.equal(srv.d1.rows().length, 1, '같은 사이트면 연결')
    ok('다른 사이트·Origin 없는 신청은 예약만 되고 연결 안 함')
  }

  // 8. 저장 실패: 예약 저장 실패면 연결 안 함 / 기록 저장소 실패여도 예약·알림 정상
  {
    const srv = server({ r2: fakeR2({ failReservation: true }) }), b = browser(srv), t = newTab(b)
    await openPage(t, LANDING)
    const r = await openPage(t, '/reservation', { reservation: true }); const posts = await r.submit()
    assert.equal(posts[0].status, 503); assert.equal(srv.d1.rows().length, 0); assert.ok(!srv.d1.calls.some(s => s.startsWith('INSERT')))
    assert.ok(t.storage.has('bd_journey_v1'), '실패하면 같은 탭 값 유지(다시 신청 가능)')
    assert.ok(!r.external.some(x => x[2] === 'generate_lead'), '저장 실패 시 전환 없음(기존 그대로)')
    const bad = server({ d1: fakeD1({ fail: true }) }), bb = browser(bad), bt = newTab(bb)
    bb.srv = server(); await openPage(bt, LANDING); bb.srv = bad
    const before = outbound.length
    const r2 = await openPage(bt, '/reservation', { reservation: true }); const p2 = await r2.submit()
    assert.equal(p2[0].status, 200); assert.equal(p2[0].json.success, true); assert.ok('bdJourney' in JSON.parse(p2[0].body))
    assert.ok(outbound.slice(before).some(o => o.url === 'https://api.resend.com/emails'), '알림 메일 그대로')
    assertNoIds(r2, [p2[0].json.reservation.id], '저장소 실패')
    ok('저장 실패: 예약 저장 실패면 연결 안 함, 기록 저장소가 실패해도 예약 성공·알림 발송·번호 기록 없음')
  }

  // 9. 추적 스크립트 장애: 설정 확인 실패·멈춤, attach 예외, 저장소 차단 → 예약 그대로
  {
    const srv = server(), b = browser(srv)
    const t1 = newTab(b); await openPage(t1, LANDING, { journeyNetworkFails: true }); assert.equal(t1.storage.size, 0)
    const t2 = newTab(b); const p2 = await openPage(t2, LANDING, { storageThrows: true }); assert.equal(p2.created(), 0)
    const t3 = newTab(b); await openPage(t3, LANDING)
    const hang = await openPage(t3, '/reservation', { reservation: true, configHangs: true })
    const started = RealDate.now(); const ph = await hang.submit()
    assert.ok(RealDate.now() - started < 3000, '설정 확인이 멈춰도 1.5초 안에 신청'); assert.equal(ph[0].status, 200)
    const t4 = newTab(b); const r4 = await openPage(t4, '/reservation', { reservation: true })
    r4.ctx.bdJourney.attach = () => { throw Error('broken') }
    const p4 = await r4.submit(); assert.equal(p4[0].status, 200); assert.ok(!('bdJourney' in JSON.parse(p4[0].body)))
    const t5 = newTab(b); const r5 = await openPage(t5, '/reservation', { reservation: true, journeyNetworkFails: true }); assert.equal((await r5.submit())[0].status, 200)
    const t6 = newTab(b); const r6 = await openPage(t6, '/reservation', { reservation: true, storageThrows: true }); const p6 = await r6.submit()
    assert.equal(p6[0].status, 200); assert.equal(r6.errors.length, 0)
    // 켜졌다 꺼지면 남은 값도 지움
    const t7 = newTab(b); await openPage(t7, LANDING); assert.ok(t7.storage.has('bd_journey_v1'))
    delete srv.env.BD_JOURNEY_ON; await openPage(t7, '/implant'); assert.equal(t7.storage.has('bd_journey_v1'), false)
    ok('추적 스크립트 장애·스위치 끔: 설정 확인 실패·멈춤·attach 예외·저장소 차단에도 예약 정상, 꺼지면 남은 값 삭제')
  }

  // 10. 관리자 예약 삭제 → 연결 삭제(스위치 꺼져도), 실패해도 예약 삭제 성공
  {
    const s3 = server(), rid3 = 'rsv-1766278800000-del001'
    await s3.r2.put(`data/reservations/${rid3}.json`, '{}'); s3.r2.delete = async k => s3.r2.m.delete(k)
    await J.journeyLinkJob(s3.env, rid3, { channel: 'naver', at: NOW }, NOW)
    await J.journeyLinkJob(s3.env, 'rsv-1766278800000-keep01', { channel: 'kakao', at: NOW }, NOW)
    delete s3.env.BD_JOURNEY_ON
    assert.equal((await app.request(`https://bdbddc.com/api/admin/reservations/${rid3}`, { method: 'DELETE' }, s3.env, s3.ctx)).status, 401)
    const del = await app.request(`https://bdbddc.com/api/admin/reservations/${rid3}`, { method: 'DELETE', headers: { Cookie: await adminCookie() } }, s3.env, s3.ctx)
    assert.equal(del.status, 200); assert.ok(!s3.r2.m.has(`data/reservations/${rid3}.json`))
    assert.deepEqual(s3.d1.rows().map(x => x.reservation_id), ['rsv-1766278800000-keep01'], '그 예약번호 연결만 삭제')
    const s4 = server({ d1: fakeD1({ fail: true }) }); s4.r2.delete = async () => {}
    assert.equal((await app.request(`https://bdbddc.com/api/admin/reservations/${rid3}`, { method: 'DELETE', headers: { Cookie: await adminCookie() } }, s4.env, s4.ctx)).status, 200, '기록 저장소 실패해도 예약 삭제 성공')
    const s5 = server({ extra: { BD_JOURNEY_DB: undefined } }); s5.r2.delete = async () => {}
    assert.equal((await app.request(`https://bdbddc.com/api/admin/reservations/${rid3}`, { method: 'DELETE', headers: { Cookie: await adminCookie() } }, s5.env, s5.ctx)).status, 200, '바인딩 없어도 그대로')
    ok('관리자 예약 삭제: 그 예약번호 연결 삭제(스위치 무관), 기록 저장소 실패·바인딩 없음에도 삭제 성공')
  }

  // 11. 관리자 일별 집계(한국시간 × 매체, 3건 미만 보호)와 180일 보존 정리
  {
    const srv = server(), day1 = NOW, day0 = NOW - 86400000
    for (const [ch, at, n] of [['naver', day1, 3], ['google', day1, 1], ['meta', day0, 4]]) for (let i = 0; i < n; i++) await J.journeyLinkJob(srv.env, `rsv-${at + i}-${ch}${i}`, { channel: ch, at: at - 1000 }, at)
    srv.d1.db.prepare("INSERT INTO journey_links VALUES ('rsv-1-old','kakao',1,?,'2026-06-01')").run(NOW - 181 * 86400000)
    assert.equal((await app.request('https://bdbddc.com/api/admin/journey/daily', {}, srv.env, srv.ctx)).status, 401)
    const staff = 'bd_admin_session=' + await createSessionToken(ADMIN_SECRET, 'staff')
    assert.equal((await app.request('https://bdbddc.com/api/admin/journey/daily', { headers: { Cookie: staff } }, srv.env, srv.ctx)).status, 401, '직원 계정 불가')
    const res = await app.request('https://bdbddc.com/api/admin/journey/daily?days=7', { headers: { Cookie: await adminCookie() } }, srv.env, srv.ctx)
    assert.equal(res.status, 200); assert.match(res.headers.get('cache-control'), /no-store/)
    const j = await res.json()
    assert.deepEqual(j.rows, [{ day: J.kstDay(day1), channel: 'google', count: '3 미만' }, { day: J.kstDay(day1), channel: 'naver', count: 3 }, { day: J.kstDay(day0), channel: 'meta', count: 4 }])
    assert.ok(!JSON.stringify(j).includes('rsv-'), '집계에 예약번호 없음')
    assert.ok(!srv.d1.rows().some(r => r.reservation_id === 'rsv-1-old'), '180일 지난 기록 삭제')
    assert.equal(J.kstDay(RealDate.UTC(2026, 11, 20, 15, 0, 0)), '2026-12-21', '한국시간 자정 경계')
    ok('관리자 일별 집계: 관리자만, 한국시간×매체, 3건 미만 「3 미만」, 180일 지난 기록 정리')
  }

  // 12. 정적 점검: 외부 전송·화면 요소·동의/철회 흔적 없음, 머리글·바인딩·처리방침
  {
    const pilot = await readFile('src/lib/journey-pilot.ts', 'utf8'), counter = await readFile('src/lib/journey-count.ts', 'utf8')
    const code = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    for (const [label, src] of [['bd-journey.js', JOURNEY_JS], ['journey-pilot.ts', pilot], ['journey-count.ts', counter]])
      for (const bad of ['console.', 'gtag', 'dataLayer', 'fbq', 'clarity', 'wcs', 'bdKakao', 'reservationAccepted', 'generate_lead', 'localStorage', 'document.cookie', 'innerHTML', 'sendBeacon', 'randomUUID', 'setCookie', 'getCookie'])
        assert.ok(!code(src).includes(bad), label + ': ' + bad + ' 없음')
    for (const bad of ['createElement', 'appendChild', 'insertBefore', 'getElementById', 'querySelector', 'bdJourneyBanner', 'consent', 'withdraw'])
      assert.ok(!code(JOURNEY_JS).includes(bad), 'bd-journey.js: 화면·동의 흔적 없음 ' + bad)
    assert.ok(!/fetch\(/.test(code(pilot)) && !/fetch\(/.test(code(counter)), '서버 코드는 외부 요청 없음')
    assert.ok(!/BD_JOURNEY_SECRET|__Host-bd-journey|visit_id|consent_ref/.test(pilot + JOURNEY_JS + MIGRATION), '영수증·방문번호 흔적 없음')
    assert.ok(!/fbclid/.test(code(JOURNEY_JS)), 'fbclid 는 판별에 안 씀')
    for (const f of ['scripts/tracking-head.html', 'src/lib/layout.ts']) assert.match(await readFile(f, 'utf8'), /<script src="\/static\/bd-journey\.js\?v=20261221b" defer><\/script>/, f)
    const wr = await readFile('wrangler.jsonc', 'utf8')
    assert.match(wr, /"binding": "BD_JOURNEY_DB",\s*"database_name": "bdbddc-journey",\s*"database_id": "a7dca612-8b83-4a43-bedb-43f4c02a6fb6"/, '전용 D1 바인딩')
    assert.ok(!/BD_JOURNEY_ON|BD_JOURNEY_COUNT_ON/.test(wr.replace(/\/\/.*$/gm, '')), '스위치는 설정 파일에 없음(기본 꺼짐)')
    assert.deepEqual(MIGRATION.match(/^\s+(\w+)\s+(TEXT|INTEGER)/gm).map(x => x.trim().split(/\s+/)[0]), ['reservation_id', 'channel', 'touch_at', 'saved_at', 'kst_day'])
    // 처리방침: 항상 보이는 문단, 최종 수정일, 나머지 내용 불변
    const privacy = await readFile('privacy.html', 'utf8'), basePrivacy = execFileSync('git', ['show', PRE_PILOT + ':privacy.html'], { encoding: 'utf8' })
    const sec = privacy.slice(privacy.indexOf('<div id="journey-record"'), privacy.indexOf('</div>', privacy.indexOf('<div id="journey-record"')))
    assert.ok(sec.length > 100 && !/hidden|data-bd-journey|button/.test(sec), '문단은 항상 보이고 단추 없음')
    for (const w of ['광고 유입 경로 기록', '네이버·구글·메타·카카오·당근', '유입 시각·저장 시각', '병원 내부에서만', '광고 효과 확인', '검색어, 광고 클릭 식별값, 방문 기록', '외부(광고사·분석 도구)에 제공하지 않습니다', '180일', '041-415-2892', '요청해 주세요']) assert.ok(sec.includes(w), '처리방침: ' + w)
    assert.ok(privacy.includes('최종 수정: 2026년 12월 21일'))
    const strip8 = h => h.replace(/\n\s*<!-- 광고 유입 경로 기록[\s\S]*?<div id="journey-record"[\s\S]*?<\/div>\n/, '\n').replace('최종 수정: 2026년 12월 21일', '최종 수정: 2026년 12월 18일')
    assert.equal(strip8(privacy), basePrivacy, '처리방침의 다른 내용(제8조 표 포함)은 시범 이전 main 과 동일')
    ok('정적 점검: 외부 측정·console·쿠키·방문번호·화면 요소·동의/철회 흔적 없음, 두 머리글 일치, 전용 D1 바인딩, 처리방침 새 문단만 추가')
  }

  // 13. 익명 유입 횟수 집계 후보(A02, 미승인·꺼짐 유지): 코드만 시험. 켜면 날짜×매체 카운터만, 저장·쿠키·결합 없음
  {
    const counts = d1 => d1.db.prepare('SELECT kst_day, channel, hits FROM journey_daily_counts ORDER BY kst_day, channel').all().map(r => ({ ...r }))
    // 기본 꺼짐: 동의 연결이 켜져 있어도 횟수 요청 없음
    {
      const srv = server(), b = browser(srv), t = newTab(b)
      const pg = await openPage(t, LANDING)
      assert.ok(!pg.requests.some(r => r.path === '/api/journey/hit')); assert.deepEqual(counts(srv.d1), [])
      const off = await app.request('https://bdbddc.com/api/journey/hit', { method: 'POST', headers: { Origin: 'https://bdbddc.com', 'User-Agent': 'Mozilla/5.0 Safari' }, body: '{"channel":"naver"}' }, srv.env, srv.ctx)
      assert.equal(off.status, 204); await srv.settle(); assert.deepEqual(counts(srv.d1), [])
    }
    // 횟수만 켬(예약 연결은 꺼짐): 매체 이름 하나만, 쿠키 없이, 저장소 없음
    NOW = RealDate.UTC(2026, 11, 21, 14, 58, 0) // 23:58 KST
    const srv = server({ on: false, extra: { BD_JOURNEY_COUNT_ON: '1' } }), b = browser(srv)
    b.jar.set('bd_session', 'member-cookie-should-not-be-sent')
    const before = { console: consoleLog.length, outbound: outbound.length }
    const t = newTab(b)
    const pg = await openPage(t, LANDING)
    const hits = pg.requests.filter(r => r.path === '/api/journey/hit')
    assert.equal(hits.length, 1); assert.equal(hits[0].body, '{"channel":"naver"}', '본문은 매체 이름 하나')
    assert.equal(hits[0].credentials, 'omit'); assert.equal(hits[0].sentCookie, null, '쿠키 안 보냄'); assert.equal(hits[0].status, 204)
    assert.equal(pg.created(), 0, '화면 요소 없음'); assert.equal(t.storage.size, 0, '예약 연결 꺼짐: sessionStorage 비어 있음')
    assert.deepEqual(pg.requests.find(r => r.path === '/api/journey/config').json, { on: false, count: true })
    // 새로고침·뒤로가기는 세지 않음, 광고 흔적 없는 화면도 세지 않음
    await openPage(newTab(b), LANDING, { navType: 'reload' }); await openPage(newTab(b), LANDING, { navType: 'back_forward' }); await openPage(newTab(b), '/implant')
    // 같은 사람의 두 번째 광고 유입(새 탭)은 한 번 더 셈 = 횟수
    await openPage(newTab(b), '/a?utm_source=naver&utm_medium=cpc')
    await openPage(newTab(b), '/a?gclid=TEST'); await openPage(newTab(b), '/a?utm_source=else&utm_medium=cpc')
    NOW += 3 * 60000 // 00:01 KST 다음 날
    await openPage(newTab(b), '/a?utm_source=naver&utm_medium=cpc')
    assert.deepEqual(counts(srv.d1), [
      { kst_day: '2026-12-21', channel: 'google', hits: 1 }, { kst_day: '2026-12-21', channel: 'naver', hits: 2 }, { kst_day: '2026-12-21', channel: 'unknown', hits: 1 },
      { kst_day: '2026-12-22', channel: 'naver', hits: 1 }])
    // 서버 거름: 봇·미리보기 UA, 빈 UA, 다른 사이트, 정해진 항목 외·긴 본문·없는 매체
    const hitReq = (headers, body = '{"channel":"meta"}') => app.request('https://bdbddc.com/api/journey/hit', { method: 'POST', headers: { Origin: 'https://bdbddc.com', 'User-Agent': 'Mozilla/5.0 Safari/604.1', ...headers }, body }, srv.env, srv.ctx)
    for (const ua of ['Mozilla/5.0 (compatible; Googlebot/2.1)', 'AdsBot-Google (+http://www.google.com/adsbot.html)', 'facebookexternalhit/1.1', 'kakaotalk-scrap/1.0', 'Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)', 'Mozilla/5.0 HeadlessChrome/120', 'curl/8.0', ''])
      assert.equal((await hitReq({ 'User-Agent': ua })).status, 204)
    assert.equal((await hitReq({ Origin: 'https://evil.example' })).status, 204)
    for (const body of ['{"channel":"meta","q":"x"}', '{"channel":"tiktok"}', 'x'.repeat(100), '[]', '{"channel":"meta","id":"rsv-1"}'])
      assert.equal((await hitReq({}, body)).status, 204)
    await srv.settle()
    assert.ok(!counts(srv.d1).some(r => r.channel === 'meta'), '거른 요청은 세지 않음(응답은 늘 204)')
    assert.equal((await hitReq({})).status, 204); await srv.settle(); assert.ok(counts(srv.d1).some(r => r.channel === 'meta' && r.hits === 1), '정상 요청은 셈')
    // 표에는 날짜·매체·횟수 열만, 예약 연결 표와 결합 없음
    assert.deepEqual(srv.d1.db.prepare('PRAGMA table_info(journey_daily_counts)').all().map(r => r.name), ['kst_day', 'channel', 'hits'])
    const r = await openPage(newTab(b), '/reservation', { reservation: true }); const posts = await r.submit()
    assert.equal(posts[0].status, 200); assert.ok(!('bdJourney' in JSON.parse(posts[0].body))); assert.deepEqual(srv.d1.rows(), [])
    const dump = JSON.stringify(counts(srv.d1))
    for (const bad of [posts[0].json.reservation.id, 'TEST', '임플란트', 'NaPm', 'utm', 'Mozilla', 'member-cookie']) assert.ok(!dump.includes(bad), '집계에 없음: ' + bad)
    // 외부 전송·console·서버 외부 요청 없음
    const newLogs = consoleLog.slice(before.console)
    assert.ok(newLogs.every(l => l.startsWith('📧 Reservation notification sent to')), '새 console 기록은 기존 예약 메일 안내뿐: ' + newLogs.join(' | '))
    assert.ok(!newLogs.join('\n').match(/journey|naver|google|channel|rsv-/), 'console 에 집계·번호 없음')
    assert.ok(!outbound.slice(before.outbound).some(o => /journey|naver"|channel/.test(o.body)), '서버 외부 요청에 집계 없음')
    assert.ok(!strip(pg.external).includes('journey') && !strip(pg.ctx.dataLayer).includes('channel'), '외부 측정 도구로 안 보냄')
    // 예약 연결과 함께 켜도 서로 섞이지 않음(횟수 표에는 예약번호 없음, 연결 표에는 횟수 없음)
    const both = server({ extra: { BD_JOURNEY_COUNT_ON: '1' } }), bb = browser(both), bt = newTab(bb)
    await openPage(bt, LANDING); assert.deepEqual(KEYS(bt), ['bd_journey_v1'])
    const br = await openPage(bt, '/reservation', { reservation: true }); const bp = await br.submit()
    assert.deepEqual(both.d1.rows().map(x => x.reservation_id), [bp[0].json.reservation.id]); assert.deepEqual(counts(both.d1), [{ kst_day: '2026-12-22', channel: 'naver', hits: 1 }])
    // 관리자 조회: 날짜별은 3 미만 보호, 주 묶음은 합친 뒤 보호, 180일 지난 날짜 삭제
    srv.d1.db.exec("INSERT INTO journey_daily_counts VALUES ('2026-12-23','kakao',1),('2026-12-24','kakao',1),('2026-12-25','kakao',1),('2026-12-26','kakao',5),('2026-05-01','kakao',9)")
    NOW = RealDate.UTC(2026, 11, 27, 3, 0, 0)
    assert.equal((await app.request('https://bdbddc.com/api/admin/journey/counts', {}, srv.env, srv.ctx)).status, 401)
    const day = await (await app.request('https://bdbddc.com/api/admin/journey/counts?days=7', { headers: { Cookie: await adminCookie() } }, srv.env, srv.ctx)).json()
    assert.equal(day.unit, '유입 횟수(방문자 수 아님)')
    assert.deepEqual(day.rows.filter(x => x.channel === 'kakao'), [{ period: '2026-12-26', channel: 'kakao', hits: 5 }, { period: '2026-12-25', channel: 'kakao', hits: '3 미만' }, { period: '2026-12-24', channel: 'kakao', hits: '3 미만' }, { period: '2026-12-23', channel: 'kakao', hits: '3 미만' }])
    assert.ok(day.rows.filter(x => x.channel !== 'kakao').every(x => x.hits === '3 미만'))
    const week = await (await app.request('https://bdbddc.com/api/admin/journey/counts?days=14&group=week', { headers: { Cookie: await adminCookie() } }, srv.env, srv.ctx)).json()
    assert.deepEqual(week.rows.find(x => x.channel === 'kakao' && x.period === '2026-12-21'), { period: '2026-12-21', channel: 'kakao', hits: 8 }, '주 묶음(월요일 시작)')
    assert.deepEqual(week.rows.find(x => x.channel === 'naver'), { period: '2026-12-21', channel: 'naver', hits: 3 })
    assert.ok(!counts(srv.d1).some(x => x.kst_day === '2026-05-01'), '180일 지난 날짜 삭제')
    ok('익명 유입 횟수(A02): 기본 꺼짐, 켜면 날짜×매체 카운터만(쿠키·저장소·번호 없음), 새로고침·뒤로가기·봇·다른 사이트 제외, 예약과 결합 없음, 3 미만·주 묶음 보호')
  }
  // ================= BD-WEB-20261221-02 공통 =================
  const seed = async (srv, list) => { for (const [ch, at, n] of list) for (let i = 0; i < n; i++) await J.journeyLinkJob(srv.env, `rsv-${at + i}-${ch.slice(0, 4)}${i}`, { channel: ch, at: at - 1000 }, at) }
  // 15. 광고 기록만 삭제·거부: 예약 파일·상태는 그대로
  {
    NOW = RealDate.UTC(2026, 11, 21, 3, 0, 0)
    const admin = await adminCookie(), srv = server(), rid = 'rsv-1766278800000-keep77'
    const rsvJson = JSON.stringify({ id: rid, status: 'confirmed', name: 'LOCAL TEST' }, null, 2)
    await srv.r2.put(`data/reservations/${rid}.json`, rsvJson)
    const call = (method, path, body, origin = 'https://bdbddc.com') => app.request('https://bdbddc.com' + path, { method, headers: { Cookie: admin, Origin: origin, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }, srv.env, srv.ctx)
    await J.journeyLinkJob(srv.env, rid, { channel: 'naver', at: NOW }, NOW); await seed(srv, [['kakao', NOW, 2]])
    assert.equal((await call('DELETE', `/api/admin/journey/links/${rid}`, null, 'https://evil.example')).status, 403, '다른 사이트 요청 거절')
    assert.equal((await (await call('DELETE', `/api/admin/journey/links/${rid}`)).json()).removed, 1)
    assert.equal(srv.r2.m.get(`data/reservations/${rid}.json`), rsvJson, '예약 파일 바이트 그대로(취소되지 않음)')
    // 거부: 기록 삭제 + 이후 같은 번호로 다시 남기지 않음
    await J.journeyLinkJob(srv.env, rid, { channel: 'naver', at: NOW }, NOW); assert.ok(srv.d1.rows().some(r => r.reservation_id === rid), '거부 전에는 다시 연결 가능')
    const oo = await (await call('POST', `/api/admin/journey/optout/${rid}`)).json(); assert.deepEqual(oo, { ok: true, removed: 1, optedOut: true })
    await J.journeyLinkJob(srv.env, rid, { channel: 'google', at: NOW }, NOW + 1000)
    assert.ok(!srv.d1.rows().some(r => r.reservation_id === rid), '거부 뒤 같은 번호 재연결 없음')
    assert.equal(srv.r2.m.get(`data/reservations/${rid}.json`), rsvJson, '거부해도 예약 그대로')
    assert.deepEqual(srv.d1.db.prepare('SELECT * FROM journey_optout').all().map(r => Object.keys(r)), [['reservation_id', 'requested_at']], '거부 목록은 번호·시각뿐')
    // 기간·전체 삭제
    assert.equal((await call('POST', '/api/admin/journey/purge', { scope: 'all' })).status, 400, '전체 삭제는 확인 문구 필요')
    assert.equal((await (await call('POST', '/api/admin/journey/purge', { scope: 'range', from: '2026-12-21', to: '2026-12-21' })).json()).removed, 2)
    await seed(srv, [['meta', NOW, 3]])
    assert.equal((await (await call('POST', '/api/admin/journey/purge', { scope: 'all', confirm: '광고 기록 전체 삭제' })).json()).removed, 3)
    assert.equal(srv.r2.m.get(`data/reservations/${rid}.json`), rsvJson)
    // 0016 미적용이면 안전 쪽: 연결 저장 안 함
    const noOpt = new DatabaseSync(':memory:'); noOpt.exec(MIGRATION)
    const d1NoOpt = { prepare: sql => { let a = []; return { bind(...x) { a = x; return this }, async run() { const r = noOpt.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } } }, async all() { return { results: noOpt.prepare(sql).all(...a) } } } } }
    await J.journeyLinkJob({ BD_JOURNEY_ON: '1', BD_JOURNEY_DB: d1NoOpt }, 'rsv-1766278800000-nopt01', { channel: 'naver', at: NOW }, NOW)
    assert.equal(noOpt.prepare('SELECT COUNT(*) n FROM journey_links').get().n, 0, '거부 표가 없으면 저장하지 않음')
    // 관리자 예약 삭제는 거부 행도 정리
    srv.r2.delete = async k => srv.r2.m.delete(k)
    assert.equal((await call('DELETE', `/api/admin/reservations/${rid}`)).status, 200)
    assert.equal(srv.d1.db.prepare('SELECT COUNT(*) n FROM journey_optout').get().n, 0)
    ok('광고 기록만 삭제(번호 하나·기간·전체)와 거부(삭제+재연결 차단)는 예약 파일을 바꾸지 않음, 거부 표 없으면 저장 안 함, 예약 삭제 시 거부 행도 정리')
  }

  // 16. 180일 자동 삭제: 새 예약·관리자 조회 없이 기존 크론 워커가 정리, 실패 시 재시도·비식별 알림
  {
    await build({ entryPoints: ['scripts/cron-worker/index.ts'], bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'cron.mjs'), logLevel: 'error' })
    const cron = await import(pathToFileURL(join(temp, 'cron.mjs')))
    const CRON = 'cron-test-secret-' + 'c'.repeat(32)
    const wire = (srv, other = async () => new Response('fail', { status: 500 })) => async (url, init = {}) => {
      const u = new URL(String(url))
      if (u.pathname === '/api/cron/journey-purge' || u.pathname === '/api/cron/notify') return app.request(u.href, { method: init.method, headers: init.headers, body: init.body }, srv.env, srv.ctx)
      if (u.hostname === 'api.resend.com') { outbound.push({ url: String(url), body: String(init.body || '') }); return new Response('{}', { status: 200 }) }
      return other(u, init)
    }
    const srv = server({ extra: { CRON_SECRET: CRON } })
    await seed(srv, [['naver', NOW - 181 * 86400000, 2], ['kakao', NOW - 10 * 86400000, 1]])
    srv.d1.db.prepare('INSERT INTO journey_optout VALUES (?, ?)').run('rsv-1750000000000-oldopt', NOW - 200 * 86400000)
    srv.d1.calls.length = 0
    const env = { TARGET_URL: 'https://bdbddc.com', CRON_SECRET: CRON }
    const saved = globalThis.fetch; globalThis.fetch = wire(srv)
    try {
      assert.equal(await cron.journeyPurge(env, { waitMs: 0 }), 'journey-purge done')
      assert.deepEqual(srv.d1.rows().map(r => r.channel), ['kakao'], '180일 지난 기록만 삭제')
      assert.equal(srv.d1.db.prepare('SELECT COUNT(*) n FROM journey_optout').get().n, 0, '오래된 거부 행도 정리')
      assert.ok(srv.d1.calls.every(s => s.startsWith('DELETE')), '예약·조회 없이 정리만')
      assert.equal((await app.request('https://bdbddc.com/api/cron/journey-purge', { method: 'POST', headers: { 'X-Cron-Secret': 'wrong' } }, srv.env, srv.ctx)).status, 401)
      // scheduled: 컬럼 발행이 모두 실패해도 정리는 돈다
      await seed(srv, [['meta', NOW - 190 * 86400000, 1]])
      await cron.default.scheduled({}, env, {}); assert.ok(!srv.d1.rows().some(r => r.channel === 'meta'), '컬럼 실패와 무관하게 정리')
      // 저장소 장애: 3회×3라운드 실패 → 비식별 알림 1통
      const bad = server({ d1: fakeD1({ fail: true }), extra: { CRON_SECRET: CRON } }); globalThis.fetch = wire(bad)
      const before = outbound.length
      assert.equal(await cron.journeyPurge(env, { waitMs: 0 }), 'journey-purge failed x3')
      const mails = outbound.slice(before); assert.equal(mails.length, 1)
      const mail = JSON.parse(mails[0].body)
      assert.match(mail.subject, /광고 유입 기록 만료 정리 실패/); assert.match(mail.html, /정리 실패 3회/); assert.ok(!/rsv-|칼럼 자동발행/.test(mail.html), '예약번호 없음·칼럼 문구 아님')
      // 바인딩 없음: 정상 종료, 알림 없음
      const unb = server({ extra: { CRON_SECRET: CRON, BD_JOURNEY_DB: undefined } }); globalThis.fetch = wire(unb)
      assert.equal(await cron.journeyPurge(env, { waitMs: 0 }), 'journey-purge unbound')
    } finally { globalThis.fetch = saved }
    ok('180일 자동 삭제: 새 예약·관리자 조회 없이 크론 워커 정리(컬럼 실패와 무관), 장애 시 재시도 뒤 비식별 실패 알림 1통')
  }

  // 23. 칼럼 크론(publish-column)에 얹은 180일 만료 정리: 워커 재배포 없이 매일 돈다, 칼럼 응답은 그대로
  {
    const CRON = 'cron-test-secret-' + 'p'.repeat(32)
    const todayCol = JSON.stringify([{ slug: 'test-column', status: 'published', createdAt: new Date(NOW).toISOString() }])
    const mk = (opts = {}) => { const s = server({ ...opts, extra: { CRON_SECRET: CRON, ...(opts.extra || {}) } }); s.r2.m.set('data/columns.json', todayCol); return s }
    const pub = async (s, q = '', secret = CRON, ctx = s.ctx) => {
      const res = await app.request('https://bdbddc.com/api/cron/publish-column' + q, { method: 'POST', headers: { 'X-Cron-Secret': secret } }, s.env, ctx)
      return { status: res.status, ct: res.headers.get('content-type'), text: await res.text() }
    }
    // ① 칼럼 크론 1회 → 오래된 기록 정리(새 예약·관리자 조회 없음), 칼럼은 하루 1건 잠금으로 바로 skipped(LLM 안 부름)
    const srv = mk()
    await seed(srv, [['naver', NOW - 181 * 86400000, 2], ['kakao', NOW - 10 * 86400000, 1]])
    srv.d1.db.prepare('INSERT INTO journey_optout VALUES (?, ?)').run('rsv-1750000000000-oldopt', NOW - 200 * 86400000)
    srv.d1.calls.length = 0
    const okRes = await pub(srv)
    assert.equal(okRes.status, 200); assert.equal(JSON.parse(okRes.text).skipped, 'already-published-today')
    assert.equal(srv.pending.length, 1, '정리는 waitUntil 로만'); await srv.settle()
    assert.deepEqual(srv.d1.rows().map(r => r.channel), ['kakao'], '180일 지난 기록만 삭제')
    assert.equal(srv.d1.db.prepare('SELECT COUNT(*) n FROM journey_optout').get().n, 0, '오래된 거부 행도 정리')
    assert.ok(srv.d1.calls.length > 0 && srv.d1.calls.every(q => q.startsWith('DELETE')), '예약·조회 없이 정리만')
    // ② dry=1 리허설 → 정리 안 함(발행 경로는 기존대로, 이 시험 환경엔 DB 가 없어 오류 JSON 으로 끝남)
    const dry = mk(); await seed(dry, [['naver', NOW - 181 * 86400000, 1]]); dry.d1.calls.length = 0
    const dr = await pub(dry, '?dry=1'); await dry.settle()
    assert.equal(dr.status, 200); assert.equal(dry.d1.calls.length, 0, 'dry=1 은 정리 안 함'); assert.equal(dry.d1.rows().length, 1)
    // ③ 인증 실패 → 정리 안 함
    const bad = mk(); await seed(bad, [['naver', NOW - 181 * 86400000, 1]]); bad.d1.calls.length = 0
    const br = await pub(bad, '', 'wrong-secret'); await bad.settle()
    assert.equal(br.status, 401); assert.equal(bad.pending.length, 0); assert.equal(bad.d1.calls.length, 0, '인증 실패는 정리 안 함'); assert.equal(bad.d1.rows().length, 1)
    // ④ 저장소 장애·바인딩 없음·정리 지연에도 칼럼 응답(상태·본문·형식)은 같다, 응답이 정리를 기다리지 않는다
    const before = outbound.length
    const fail = mk({ d1: fakeD1({ fail: true }) })
    const fr = await pub(fail); await fail.settle()
    const unb = mk({ extra: { BD_JOURNEY_DB: undefined } }); const ur = await pub(unb); await unb.settle()
    const hang = mk({ d1: { prepare: () => ({ bind() { return this }, run: () => new Promise(() => {}) }) } })
    const hr = await pub(hang)
    for (const r of [fr, ur, hr]) assert.deepEqual(r, okRes, '칼럼 응답 동일')
    const noCtx = mk({ d1: fakeD1({ fail: true }) })
    assert.deepEqual(await pub(noCtx, '', CRON, undefined), okRes, 'executionCtx 없어도 예외 없이 같은 응답')
    await new Promise(r => setImmediate(r))
    // ⑤ 실패 메일: 1통(같은 날 반복 실패는 같은 인스턴스에서 억제), 비식별 문구
    const mails = outbound.slice(before).filter(o => o.url === 'https://api.resend.com/emails')
    assert.equal(mails.length, 1, '실패 메일 하루 1통')
    const mail = JSON.parse(mails[0].body)
    assert.equal(mail.subject, '[서울비디치과] 광고 유입 기록 만료 정리 실패'); assert.match(mail.html, /광고 유입 기록 180일 만료 정리 실패 3회/)
    assert.ok(!/rsv-|칼럼 자동발행|owner@|naver|kakao/.test(mail.html + mail.subject), '예약번호·개인정보·칼럼 문구 없음')
    ok('칼럼 크론에 얹은 180일 정리: 1회 호출로 정리(dry·인증 실패는 안 함), 저장소 장애·지연·ctx 없음에도 칼럼 응답 동일, 실패 메일 비식별 1통')
  }

  // 21. 조회 로그(page_view_logs): 새 행에는 쿼리·해시·경로 식별값을 남기지 않는다(과거 행은 그대로)
  {
    const sql = (await readFile('migrations/0004_page_views.sql', 'utf8')) + (await readFile('migrations/0006_page_view_logs.sql', 'utf8'))
    const db = new DatabaseSync(':memory:'); db.exec(sql)
    db.prepare("INSERT INTO page_view_logs (page_type, page_id, referer) VALUES ('case','old','https://bdbddc.com/x?utm_source=naver&utm_medium=cpc')").run()
    const DB = { prepare: q => { let a = []; return { bind(...x) { a = x; return this }, async run() { const r = db.prepare(q).run(...a); return { meta: { changes: Number(r.changes) } } }, async all() { return { results: db.prepare(q).all(...a) } }, async first() { return db.prepare(q).get(...a) ?? null } } } }
    const view = referer => app.request('https://bdbddc.com/api/views', { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 Safari/604.1', Referer: referer, 'cf-connecting-ip': '192.0.2.10' }, body: JSON.stringify({ page_type: 'case', page_id: 'p1' }) }, { DB }, { waitUntil() {} })
    for (const ref of ['https://bdbddc.com/cases/rsv-1766278800000-abc123?utm_source=naver&utm_medium=cpc&n_query=%EA%B0%80%EC%83%81#top', 'https://bdbddc.com/column/implant-care?gclid=TEST#x', 'https://bdbddc.com/u/0123456789/a@b.example'])
      assert.equal((await view(ref)).status, 200)
    const rows = db.prepare('SELECT referer FROM page_view_logs ORDER BY id').all().map(r => r.referer)
    assert.equal(rows[0], 'https://bdbddc.com/x?utm_source=naver&utm_medium=cpc', '과거 행은 수정하지 않음')
    assert.deepEqual(rows.slice(1), ['https://bdbddc.com/cases/:id', 'https://bdbddc.com/column/implant-care', 'https://bdbddc.com/u/:id/:id'], '새 행: 쿼리·해시 없음, 경로 식별값 제거')
    assert.ok(!rows.slice(1).join(' ').match(/utm|gclid|n_query|#|rsv-/))
    ok('조회 로그: 새 행은 주소의 쿼리·해시·경로 식별값을 남기지 않음, 과거 행 불변(광고 판별은 로그와 분리)')
  }
  // 17. 탭 저장값 30분 만료: 페이지를 옮기지 않아도 지우고, 다음 페이지 로드 때도 지움
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING); assert.ok(t.storage.has('bd_journey_v1'))
    assert.equal(land.longTimers.length, 1); assert.ok(Math.abs(land.longTimers[0].ms - 1800050) < 100)
    NOW += 30 * 60000 + 100; land.longTimers[0].fn()
    assert.equal(t.storage.has('bd_journey_v1'), false, '탭을 열어 두기만 해도 30분 뒤 삭제')
    const t2 = newTab(b); await openPage(t2, LANDING); NOW += 31 * 60000
    const p2 = await openPage(t2, '/implant'); assert.equal(t2.storage.has('bd_journey_v1'), false, '다음 페이지 로드 때 만료값 삭제'); assert.equal(p2.requests.length, 0)
    ok('탭 저장값 30분 만료: 머무르기만 해도 타이머로 삭제, 다음 로드 때도 삭제(네트워크 없음)')
  }

  // 18. 유출 경로: 광고 기록 값은 화면·주소·쿠키·기존 로그로 나가지 않고, 기존 측정 스크립트는 저장값을 읽지 않는다
  {
    const js = JOURNEY_JS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    for (const bad of ['/api/views', 'textContent', 'innerText', 'setAttribute', 'createElement', 'title', 'history.', 'location.href', 'cookie', 'dataLayer', 'gtag', 'fbq', 'clarity', 'sendBeacon', 'console.']) assert.ok(!js.includes(bad), 'bd-journey.js: ' + bad + ' 없음')
    const conv = CONVERSIONS_JS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    assert.ok(!/bd_journey|bdJourney|bd_reservation/.test(conv), 'bd-conversions 는 기록·예약 저장값을 읽지 않음')
    const index = await readFile('src/index.tsx', 'utf8'), views = index.slice(index.indexOf("app.post('/api/views'"), index.indexOf("app.post('/api/views'") + 4000)
    assert.ok(!/journey|bdJourney/.test(views), 'page_view_logs 경로는 광고 기록과 무관')
    ok('유출 점검: 기록 값은 DOM·주소·쿠키·page_view_logs·측정 호출로 안 나감, 기존 측정 스크립트는 저장값을 읽지 않음')
  }
  // 19. 원내 공통 가상 규격·대응표·번호 수명주기·직원 권한
  {
    const OWNER_KEY = 'owner-test-key-' + 'z'.repeat(40)
    NOW = RealDate.UTC(2026, 11, 21, 3, 0, 0)
    const C = Cl
    assert.deepEqual(C.toClinicRecord({ reservation_id: 'rsv-1766278800000-abc123', channel: 'kakao', saved_at: 1766278800123, touch_at: 1, kst_day: 'x' }), { webReservationId: 'rsv-1766278800000-abc123', channel: 'kakao', savedAtMs: 1766278800123 })
    for (const bad of [{ reservation_id: 'x', channel: 'naver', saved_at: 1 }, { reservation_id: 'rsv-1766278800000-abc123', channel: 'tiktok', saved_at: 1 }, { reservation_id: 'rsv-1766278800000-abc123', channel: 'naver', saved_at: 'x' }]) assert.equal(C.toClinicRecord(bad), null)
    // 대응표: 정확한 웹 예약번호로만, 전화번호·시간·부분 번호로는 찾지 않음
    const table = C.buildReceptionTable([{ webReservationId: 'rsv-1766278800000-abc123', channel: 'meta', savedAtMs: NOW }])
    assert.equal(C.lookupReception(table, 'rsv-1766278800000-abc123').channel, 'meta')
    for (const q of ['rsv-1766278800000', '01000000000', '2026-12-21 10:00', NOW, null]) assert.equal(C.lookupReception(table, q), null, String(q))
    const src = (await readFile('src/lib/journey-clinic.ts', 'utf8')).replace(/\/\/.*$/gm, '')
    assert.ok(!/phone|tel|createdAt|date|time\b/i.test(src.replace(/savedAtMs|saved_at|Date\.now|kstDay|toClinicRecord/g, '')), '대응 코드에 전화번호·시간 대조 없음')
    // 이 배포 묶음에는 원장 재인증에 의존하는 내보내기 미리보기 경로가 없다(열리는 경로 없음)
    const admin = await adminCookie()
    for (const extra of [{}, { BD_JOURNEY_EXPORT_ON: '1', BD_JOURNEY_OWNER_KEY: 'owner-test-key-' + 'z'.repeat(40) }]) {
      const s2 = server({ extra })
      const r = await app.request('https://bdbddc.com/api/admin/journey/export-preview', { method: 'POST', headers: { Cookie: admin, 'Content-Type': 'application/json', Origin: 'https://bdbddc.com' }, body: '{}' }, s2.env, s2.ctx)
      assert.notEqual(r.status, 200, '내보내기 미리보기 경로 없음'); const body = await r.text(); assert.ok(!/bd-clinic-journey|webReservationId/.test(body))
    }
    for (const path of ['/api/admin/journey/owner-daily', '/admin/journey-owner']) {
      const r = await app.request('https://bdbddc.com' + path, { headers: { Cookie: admin } }, server().env, server().ctx)
      assert.notEqual(r.status, 200, path + ' 없음(원장 전용 보기는 이 묶음에 없음)')
    }
    // 번호 수명주기: 상태·메모 변경은 번호·기록 유지, 삭제는 파일·기록 삭제, 재예약은 새 번호
    const life = server(), b = browser(life), t = newTab(b)
    await openPage(t, LANDING); const rp = await openPage(t, '/reservation', { reservation: true }); const p1 = await rp.submit(); const rid = p1[0].json.reservation.id
    const put = await app.request(`https://bdbddc.com/api/admin/reservations/${rid}`, { method: 'PUT', headers: { Cookie: admin, 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'cancelled', adminMemo: '가상 메모' }) }, life.env, life.ctx)
    assert.equal(put.status, 200); const after = JSON.parse(life.r2.m.get(`data/reservations/${rid}.json`))
    assert.equal(after.id, rid); assert.equal(after.status, 'cancelled'); assert.ok(life.d1.rows().some(x => x.reservation_id === rid), '상태(취소 포함)·메모 변경 뒤에도 같은 번호·기록 유지')
    await openPage(t, LANDING); const rp2 = await openPage(t, '/reservation', { reservation: true }); const p2 = await rp2.submit()
    assert.notEqual(p2[0].json.reservation.id, rid, '취소 뒤 재예약은 새 번호'); assert.equal(life.d1.rows().length, 2)
    life.r2.delete = async k2 => life.r2.m.delete(k2)
    await app.request(`https://bdbddc.com/api/admin/reservations/${rid}`, { method: 'DELETE', headers: { Cookie: admin } }, life.env, life.ctx)
    assert.ok(!life.r2.m.has(`data/reservations/${rid}.json`)); assert.ok(!life.d1.rows().some(x => x.reservation_id === rid), '삭제는 파일·기록 함께')
    // 관리자 상세의 「웹 예약번호」: 관리자만(직원은 예약 화면·목록 API 접근 불가)
    const adminHtml = await readFile('admin/reservations.html', 'utf8')
    assert.match(adminHtml, /웹 예약번호<\/div><div class="detail-value"[^>]*>' \+ escHtml\(r\.id\)/, '관리자 상세에 웹 예약번호 표시(대조용)')
    const staff = 'bd_admin_session=' + await createSessionToken(ADMIN_SECRET, 'staff')
    assert.equal((await app.request('https://bdbddc.com/api/admin/reservations', { headers: { Cookie: staff } }, life.env, life.ctx)).status, 401, '직원은 예약 목록 API 불가')
    const pageRes = await app.request('https://bdbddc.com/admin/reservations', { headers: { Cookie: staff } }, life.env, life.ctx)
    assert.equal(pageRes.status, 302); assert.match(pageRes.headers.get('location'), /\/admin\/cases/, '직원은 예약 관리 화면으로 못 들어감')
    ok('원내 가상 규격·대응표: 정확한 웹 예약번호로만 대조, 내보내기·원장 보기 경로 없음, 번호는 상태·메모 변경에 유지·삭제 시 기록 삭제·재예약 새 번호, 웹 예약번호 줄은 관리자만')
  }
  // 20. 매체 호환: 네이버 n_media 자동 변환, gclid, 비유료 utm
  {
    const head = await readFile('scripts/tracking-head.html', 'utf8')
    const naverBlock = head.slice(head.indexOf('<!--BD-BLOCK naver-utm'), head.indexOf('<!--BD-BLOCK gtm')).replace(/^[\s\S]*?<script>/, '').replace(/<\/script>[\s\S]*$/, '')
    const converted = p => { const loc = { href: 'https://bdbddc.com' + p }; const ctx = vm.createContext({ URL, location: loc, history: { state: null, replaceState: (_s, _t, u) => { loc.href = 'https://bdbddc.com' + u } } }); vm.runInContext(naverBlock, ctx); return new URL(loc.href) }
    const nv = converted('/implant?n_media=27758&n_query=%EA%B0%80%EC%83%81&n_rank=1&NaPm=ct%3Dtest%7Ctr%3Dsa')
    assert.equal(nv.searchParams.get('utm_source'), 'naver'); assert.equal(nv.searchParams.get('utm_medium'), 'cpc')
    const cases = { [nv.pathname + nv.search]: 'naver', '/a?gclid=TEST': 'google', '/a?utm_source=meta&utm_medium=paid_social': 'meta', '/a?utm_source=kakao&utm_medium=keyword': 'kakao', '/a?utm_source=daangn&utm_medium=display': 'daangn',
      '/a?kclid=KTEST&k_campaign=1&k_keyword=%EA%B0%80%EC%83%81': 'kakao', '/a?utm_source=kakao&utm_medium=keyword&utm_campaign=PREMIUM_LINK&k_media=1&kclid=KTEST': 'kakao', '/a?utm_source=daum&utm_medium=keyword&k_campaign=1': 'kakao',
      '/a?utm_source=blog': null, '/a?utm_source=kakao&utm_medium=channel': null, '/a?utm_source=naver&utm_medium=place': null, '/a?utm_source=naver_place&utm_medium=referral': null, '/a?utm_source=blog&utm_medium=referral': null, '/a?utm_source=naver&utm_medium=blog': null, '/a?utm_source=instagram&utm_medium=social': null, '/a?utm_source=kakao&utm_medium=message': null, '/a?fbclid=X': null }
    for (const [p, ch] of Object.entries(cases)) {
      const tt = newTab(browser(server())); const pg = await openPage(tt, p)
      if (ch) assert.equal(JSON.parse(tt.storage.get('bd_journey_v1')).channel, ch, p)
      else { assert.equal(tt.storage.size, 0, p + ': 광고 아님'); assert.equal(pg.requests.length, 0) }
    }
    // 비즈프로필(카카오 채널·네이버 플레이스·네이버 예약) 이동은 예약 실적으로 세지 않음: 클릭은 기존 의향 이벤트뿐, 기록·예약 요청 없음
    {
      const srv = server(), tb = newTab(browser(srv)); await openPage(tb, LANDING)
      const r = await openPage(tb, '/reservation', { reservation: true })
      const storedBefore = tb.storage.get('bd_journey_v1')
      for (const name of ['naver_booking_click', 'kakao_click', 'phone_call_click']) r.ctx.bdConversions.intent(name, 'content')
      await r.idle()
      assert.ok(r.external.some(x => x[0] === 'kakao' && x[1] === 'participation'), '비즈프로필 이동은 기존처럼 클릭(의향)으로만')
      assert.ok(!r.external.some(x => x[2] === 'generate_lead' || (x[0] === 'kakao' && x[1] === 'signUp')), '예약 전환으로 세지 않음')
      assert.equal(tb.storage.get('bd_journey_v1'), storedBefore, '광고 기록 값도 그대로')
      assert.ok(!r.requests.some(x => x.path === '/api/reservation'), '이동만으로 예약 요청 없음'); assert.equal(srv.d1.rows().length, 0, '이동만으로 기록 없음')
      const jsrc = JOURNEY_JS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
      assert.ok(!/click|naver\.me|pf\.kakao|place\.naver/.test(jsrc), 'bd-journey 는 비즈프로필 이동을 다루지 않음')
    }
    ok('매체 호환: 네이버 n_media→naver/cpc 자동 변환, gclid=구글, 메타 paid_social·당근 display, 카카오는 추적URL 자동 표식(kclid·k_*)·utm keyword, 비유료 utm·fbclid·비즈프로필 이동은 광고 실적 아님')
  }
  // 22. 광고 기록만 일시 중단(예약 유지)과 재개: 스위치 BD_JOURNEY_ON 만 끄고 켠다
  {
    NOW = RealDate.UTC(2026, 11, 21, 3, 0, 0)
    const srv = server({ extra: { CRON_SECRET: 'cron-test-secret-' + 'c'.repeat(32) } }), b = browser(srv)
    let t = newTab(b); await openPage(t, LANDING); let r = await openPage(t, '/reservation', { reservation: true }); await r.submit()
    assert.equal(srv.d1.rows().length, 1)
    delete srv.env.BD_JOURNEY_ON // 일시 중단
    t = newTab(b); const land = await openPage(t, LANDING); assert.equal(t.storage.size, 0, '중단 중 화면은 저장 안 함'); assert.equal(land.created(), 0)
    const before = outbound.length
    r = await openPage(t, '/reservation', { reservation: true }); const p = await r.submit()
    assert.equal(p[0].status, 200, '예약은 그대로'); assert.ok(outbound.slice(before).some(o => o.url === 'https://api.resend.com/emails'), '알림도 그대로')
    assert.equal(srv.d1.rows().length, 1, '새 기록 없음, 기존 기록은 보존(지우지 않음)')
    const forged = await app.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://bdbddc.com' }, body: JSON.stringify({ name: 'LOCAL TEST', phone: '01000000000', message: 'x', privacyConsent: true, sensitiveConsent: true, consentVersion: '2026-09-23', bdJourney: { channel: 'naver', at: NOW } }) }, srv.env, srv.ctx)
    assert.equal(forged.status, 200); await srv.settle(); assert.equal(srv.d1.rows().length, 1, '중단 중에는 본문에 값이 있어도 남기지 않음')
    assert.equal((await app.request('https://bdbddc.com/api/cron/journey-purge', { method: 'POST', headers: { 'X-Cron-Secret': srv.env.CRON_SECRET } }, srv.env, srv.ctx)).status, 200, '중단 중에도 만료 정리는 동작')
    srv.env.BD_JOURNEY_ON = '1' // 재개
    t = newTab(b); await openPage(t, LANDING); r = await openPage(t, '/reservation', { reservation: true }); await r.submit()
    assert.equal(srv.d1.rows().length, 2, '재개 뒤 다시 기록')
    ok('일시 중단: 스위치만 끄면 예약·알림은 그대로, 새 기록 없음·기존 기록 보존·만료 정리 계속, 다시 켜면 재개')
  }

  realConsole.log(`journey pilot: ok (${passed} groups)`)
} finally {
  globalThis.Date = RealDate
  Object.assign(console, realConsole)
  globalThis.fetch = realFetch
  await rm(temp, { recursive: true, force: true })
}
