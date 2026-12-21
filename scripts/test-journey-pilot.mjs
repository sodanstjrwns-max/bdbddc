// 광고 매체 비공개 연결 시범(BD-WEB-20261221-01, 가안 A01) 가상 시험.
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
const SECRET = 'journey-test-secret-' + 'x'.repeat(32)
const ADMIN_SECRET = 'admin-test-secret-' + 'y'.repeat(32)
const MIGRATION = await readFile('migrations/0014_journey_links.sql', 'utf8')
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
  // ---------- 묶음: 새 코드 / origin/main 기준 코드 ----------
  await build({ stdin: { contents: "export { default as app } from './src/index.tsx'; export { createSessionToken } from './src/lib/security'; export * as J from './src/lib/journey-pilot'", resolveDir: process.cwd(), loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'new.mjs'), logLevel: 'error' })
  const baseSource = execFileSync('git', ['show', 'origin/main:src/index.tsx'], { encoding: 'utf8', maxBuffer: 64 << 20 })
  assert.ok(!baseSource.includes('journey-pilot'), '기준 코드는 시범 이전 origin/main')
  await build({ stdin: { contents: baseSource, resolveDir: resolve('src'), sourcefile: 'index.tsx', loader: 'tsx' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'base.mjs'), logLevel: 'error' })
  const { app, createSessionToken, J } = await import(pathToFileURL(join(temp, 'new.mjs')))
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
    const db = new DatabaseSync(':memory:'); db.exec(MIGRATION); db.exec(MIGRATION_COUNT)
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
    const env = { R2: r2, BD_JOURNEY_DB: d1, ADMIN_SESSION_SECRET: ADMIN_SECRET, RESEND_API_KEY: 'test-key', NOTIFICATION_EMAIL: 'owner@example.test', ...(on ? { BD_JOURNEY_ON: '1', BD_JOURNEY_SECRET: SECRET } : {}), ...extra }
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

  async function openPage(tab, path, { navType = 'navigate', reservation = false, journey = true, storageThrows = false, configHangs = false, journeyNetworkFails = false, withdrawButton = false, privacySection = false } = {}) {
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
    const document = { readyState: 'loading', body, head: makeEl('head'), documentElement: { scrollHeight: 2000 }, visibilityState: 'visible',
      createElement: makeEl, addEventListener() {},
      getElementById: id => registry[id] || walk(body, e => e.attrs.id === id)[0] || null,
      querySelector: sel => sel === 'input[name="treatment"]:checked' ? { value: 'implant' } : sel === '[data-bd-journey-section]' ? (walk(body, e => 'data-bd-journey-section' in e.attrs)[0] || null) : null,
      querySelectorAll: sel => sel === '[data-bd-journey-withdraw]' ? walk(body, e => 'data-bd-journey-withdraw' in e.attrs) : sel === '[data-bd-journey-withdraw-result]' ? walk(body, e => 'data-bd-journey-withdraw-result' in e.attrs) : [] }
    if (withdrawButton) { const w = makeEl('button'); w.setAttribute('data-bd-journey-withdraw', ''); body.appendChild(w) }
    if (privacySection) { const sec = makeEl('div'); sec.setAttribute('data-bd-journey-section', ''); sec.setAttribute('hidden', ''); const w = makeEl('button'); w.setAttribute('data-bd-journey-withdraw', ''); const out = makeEl('p'); out.setAttribute('data-bd-journey-withdraw-result', ''); sec.appendChild(w); sec.appendChild(out); body.appendChild(sec) }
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
      setTimeout, clearTimeout, setInterval: () => 0, console: { log: (...a) => consoleLog.push(a.join(' ')), warn: (...a) => consoleLog.push(a.join(' ')), error: (...a) => consoleLog.push(a.join(' ')) },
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
      banner: () => document.getElementById('bdJourneyBanner'),
      note: () => document.getElementById('bdJourneyNote'),
      button: name => walk(body, e => e.attrs['data-journey'] === name)[0],
      async press(name) { const el = page.button(name); assert.ok(el, name + ' 단추'); await el.click(); await idle() },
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

  realConsole.log('광고 매체 비공개 연결 시범 시험')

  // 1. 스위치 꺼짐: 아무것도 저장 안 함, 동의 띠 없음, 예약 본문·저장 본문이 기존과 바이트 수준 동일
  {
    const srv = server({ on: false }), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING)
    assert.equal(land.banner(), null); assert.equal(t.storage.size, 0); assert.equal(b.jar.size, 0)
    assert.deepEqual(land.requests.map(r => r.path), ['/api/journey/config'])
    assert.deepEqual(land.requests[0].json, { on: false })
    const r = await openPage(t, '/reservation', { reservation: true })
    await r.submit()
    const offBody = r.requests.find(x => x.path === '/api/reservation').body
    // 화면 스크립트가 없을 때(기존)와 같은 본문
    const plainTab = newTab(browser(server({ on: false })))
    const plain = await openPage(plainTab, '/reservation', { reservation: true, journey: false })
    await plain.submit()
    assert.equal(offBody, plain.requests.find(x => x.path === '/api/reservation').body, '꺼짐: 예약 요청 본문 바이트 동일')
    assert.ok(!('bdJourney' in JSON.parse(offBody)))
    assert.equal(srv.d1.calls.length, 0, '꺼짐: 연결 저장소를 건드리지 않음')
    assert.equal(strip(r.external), strip(plain.external), '꺼짐: 기존 측정 이벤트 그대로')
    // 서버: 같은 시계·난수에서 origin/main 과 저장 본문·응답·메일이 바이트 동일
    const runSaved = async (impl, srvOpts, reqBody, cookie) => {
      const s = server({ appImpl: impl, ...srvOpts }); let seed = 0.123456
      const realRandom = Math.random; Math.random = () => (seed = (seed * 9301 + 0.49297) % 1)
      const before = outbound.length
      try {
        const res = await impl.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://bdbddc.com', ...(cookie ? { Cookie: cookie } : {}) }, body: reqBody }, s.env, s.ctx)
        const text = await res.text(); await s.settle()
        return { status: res.status, text, r2: [...s.r2.m], mail: outbound.slice(before).map(o => o.body), d1: s.d1 }
      } finally { Math.random = realRandom }
    }
    const base = await runSaved(baseApp, { on: false }, offBody)
    const mine = await runSaved(app, { on: false }, offBody)
    assert.equal(base.status, 200); assert.deepEqual(mine.r2, base.r2, '꺼짐: R2 예약 저장 본문 바이트 동일'); assert.equal(mine.text, base.text); assert.deepEqual(mine.mail, base.mail)
    const mineC = await runSaved(app, { on: true, extra: { BD_JOURNEY_COUNT_ON: '1' } }, offBody)
    assert.deepEqual(mineC.r2, base.r2, '횟수 집계·동의 연결 켜짐: 예약 저장 본문 동일'); assert.equal(mineC.text, base.text); assert.deepEqual(mineC.mail, base.mail)
    // 켜짐 + 동의 + 매체 값이 붙어도 예약 저장 본문 자체는 기존과 동일(매체는 별도 저장소에만)
    const receipt = await J.issueReceipt(SECRET, NOW)
    const withTouch = JSON.stringify({ ...JSON.parse(offBody), bdJourney: { id: crypto.randomUUID(), channel: 'naver', at: NOW - 60000 } })
    const baseT = await runSaved(baseApp, { on: false }, withTouch)
    const mineT = await runSaved(app, { on: true }, withTouch, '__Host-bd-journey-consent=' + receipt)
    assert.deepEqual(mineT.r2, baseT.r2, '켜짐: 예약 저장 본문은 여전히 동일'); assert.equal(mineT.text, baseT.text)
    assert.equal(mineT.d1.rows().length, 1)
    // 꺼짐이면 설정 API 는 on:false 만, 동의 API 는 404
    const cfg = await app.request('https://bdbddc.com/api/journey/config', {}, srv.env, srv.ctx)
    assert.deepEqual(await cfg.json(), { on: false }); assert.match(cfg.headers.get('cache-control'), /no-store/)
    const cs = await app.request('https://bdbddc.com/api/journey/consent', { method: 'POST', headers: { Origin: 'https://bdbddc.com', 'Content-Type': 'application/json' }, body: '{"version":"2026-12-21"}' }, srv.env, srv.ctx)
    assert.equal(cs.status, 404); assert.equal(cs.headers.getSetCookie().length, 0)
    // 비밀값이 짧거나 관리자 세션 서명값과 같으면 꺼짐
    for (const extra of [{ BD_JOURNEY_SECRET: 'short' }, { BD_JOURNEY_SECRET: ADMIN_SECRET }, { BD_JOURNEY_DB: undefined }, { BD_JOURNEY_ON: 'true' }])
      assert.equal(J.journeyConfig({ ...server().env, ...extra }), null, JSON.stringify(Object.keys(extra)))
    ok('스위치 꺼짐: 저장·동의 띠 없음, 예약 요청·R2 저장 본문·응답·메일이 origin/main 과 바이트 동일, 켜져도 예약 본문 불변')
  }

  // 2. 동의 → 예약: 한 번 연결, 기존 이벤트 1회, 외부 전송에 번호 없음
  let consentedRow
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    const landedAt = NOW
    const land = await openPage(t, LANDING)
    assert.ok(land.banner(), '광고 흔적 있는 첫 화면에 동의 띠')
    assert.equal(t.storage.size, 0, '동의 전 sessionStorage 비어 있음'); assert.equal(b.jar.size, 0)
    const text = walk(land.banner(), () => true).map(e => e.textContent).join(' ')
    for (const w of ['선택', '광고 매체 구분', '임의 방문번호', '유입', '180일', '불이익', '철회']) assert.ok(text.includes(w), '동의 문구: ' + w)
    NOW += 60000
    await land.press('accept')
    assert.equal(land.banner(), null)
    const e = stored(t)
    assert.deepEqual(Object.keys(e).sort(), ['at', 'channel', 'id']); assert.equal(e.channel, 'naver'); assert.equal(e.at, landedAt)
    assert.ok(!JSON.stringify(e).includes('임플란트') && !t.storage.get('bd_journey_v1').includes('NaPm') && !t.storage.get('bd_journey_v1').includes('utm'), '검색어·클릭 ID·주소 저장 안 함')
    const cookie = land.requests.find(r => r.path === '/api/journey/consent').setCookie
    assert.match(cookie, /^__Host-bd-journey-consent=v1\.2026-12-21\.\d{10}\.\d{10}\.[0-9a-f]{32}\.[A-Za-z0-9_-]+;/)
    for (const a of ['Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax', 'Max-Age=15552000']) assert.ok(cookie.includes(a), '쿠키 속성 ' + a)
    assert.ok(!/Domain=/i.test(cookie))
    NOW += 5 * 60000
    const r = await openPage(t, '/reservation', { reservation: true })
    assert.ok(r.note(), '예약 화면에 동의 중 안내와 철회 단추(입력란 아님)')
    const posts = await r.submit()
    assert.equal(posts.length, 1); assert.equal(posts[0].status, 200)
    const sent = JSON.parse(posts[0].body), rid = posts[0].json.reservation.id
    assert.deepEqual(sent.bdJourney, e, '예약 신청에 매체·방문번호·유입 시각만')
    const rows = srv.d1.rows()
    assert.equal(rows.length, 1)
    assert.deepEqual({ ...rows[0], consent_ref: '-' }, { reservation_id: rid, visit_id: e.id, channel: 'naver', touch_at: landedAt, saved_at: NOW, kst_day: '2026-12-21', consent_version: '2026-12-21', consent_ref: '-' })
    assert.equal(stored(t), null, '저장 뒤 같은 탭 값 삭제')
    assert.equal(r.ctx.location.href, '/reservation/thank-you')
    // 기존 전환: generate_lead(두 속성)·메타 Lead·네이버 lead·카카오 signUp 각 1회 — 시범 없는 화면과 같다
    const names = r.external.filter(x => x[0] !== 'rsv_gtag').map(x => x[0] === 'gtag' ? x[2] : x[0] + ':' + (x[2] && x[2].type || x[2] || x[1]))
    assert.equal(names.filter(n => n === 'generate_lead').length, 2); assert.equal(names.filter(n => n === 'fbq:Lead').length, 1)
    assert.equal(names.filter(n => n === 'wcs:lead').length, 1); assert.equal(names.filter(n => n === 'kakao:reservation_saved').length, 1)
    const plain = await openPage(newTab(browser(server({ on: false }))), '/reservation', { reservation: true, journey: false }); await plain.submit()
    assert.equal(strip(r.external), strip(plain.external), '기존 측정 이벤트와 동일(추가 호출 없음)')
    assertNoIds(r, [rid, e.id, rows[0].consent_ref], '동의 흐름'); assertNoIds(land, [e.id], '첫 화면')
    consentedRow = rows[0]
    ok('동의 → 예약: 저장 성공 뒤 한 번 연결, reservationAccepted 1회 보존, 외부 전송·console 에 번호 없음')
  }

  // 3. 동의 거절·띠 닫기: 아무것도 저장하지 않고 예약은 그대로
  for (const action of ['decline', 'close']) {
    const srv = server(), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING)
    await land.press(action)
    assert.equal(land.banner(), null); assert.equal(t.storage.size, 0); assert.equal(b.jar.size, 0)
    assert.ok(!land.requests.some(r => r.path === '/api/journey/consent'))
    const r = await openPage(t, '/reservation', { reservation: true })
    const posts = await r.submit()
    assert.equal(posts[0].status, 200); assert.ok(!('bdJourney' in JSON.parse(posts[0].body)))
    assert.equal(srv.d1.rows().length, 0); assert.equal(r.ctx.location.href, '/reservation/thank-you')
    // 본문을 위조해도 동의 영수증이 없으면 연결 안 함(마케팅 동의 칸도 증거 아님)
    const forged = await app.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...JSON.parse(posts[0].body), marketing: true, bdJourney: { id: crypto.randomUUID(), channel: 'naver', at: NOW } }) }, srv.env, srv.ctx)
    assert.equal(forged.status, 200); await srv.settle(); assert.equal(srv.d1.rows().length, 0)
    for (const bad of ['v1.2026-12-21.1766278800.1766365200.' + 'a'.repeat(32) + '.forged', await J.issueReceipt(ADMIN_SECRET, NOW)]) {
      const f = await app.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: '__Host-bd-journey-consent=' + bad },
        body: JSON.stringify({ ...JSON.parse(posts[0].body), bdJourney: { id: crypto.randomUUID(), channel: 'naver', at: NOW } }) }, srv.env, srv.ctx)
      assert.equal(f.status, 200); await srv.settle(); assert.equal(srv.d1.rows().length, 0, '위조 영수증')
    }
  }
  // 다른 사이트에서 동의 요청을 보내면 영수증을 주지 않는다
  {
    const srv = server()
    const x = await app.request('https://bdbddc.com/api/journey/consent', { method: 'POST', headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' }, body: '{"version":"2026-12-21"}' }, srv.env, srv.ctx)
    assert.equal(x.status, 403); assert.equal(x.headers.getSetCookie().length, 0)
    const y = await app.request('https://bdbddc.com/api/journey/consent', { method: 'POST', headers: { Origin: 'https://bdbddc.com', 'Content-Type': 'application/json' }, body: '{"version":"old"}' }, srv.env, srv.ctx)
    assert.equal(y.status, 409, '옛 동의 문구판은 거절')
  }
  ok('동의 거절·닫기: 저장·쿠키 없음, 예약 정상, 본문 위조·위조 영수증·다른 사이트 요청으로는 연결 안 됨')

  // 4. 동의 철회: 쿠키 삭제 + 이미 연결된 기록 삭제
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING); await land.press('accept')
    const r = await openPage(t, '/reservation', { reservation: true }); await r.submit()
    assert.equal(srv.d1.rows().length, 1)
    // 예약 뒤 처리방침 등의 철회 단추(같은 탭 값은 이미 지워짐 → 영수증으로 찾는다)
    const p = await openPage(t, '/privacy', { withdrawButton: true })
    await walk(p.document.body, e => 'data-bd-journey-withdraw' in e.attrs)[0].click(); await p.idle()
    const w = p.requests.find(x => x.path === '/api/journey/withdraw')
    assert.equal(w.status, 200); assert.equal(w.json.removed, 1); assert.equal(srv.d1.rows().length, 0, '연결 기록 삭제')
    assert.equal(b.jar.size, 0, '동의 쿠키 삭제'); assert.match(w.setCookie, /Max-Age=0/)
    // 예약 화면에서 신청 전에 철회 → 같은 탭 값 삭제, 신청에 매체 안 붙음
    const t2 = newTab(b)
    const l2 = await openPage(t2, LANDING); await l2.press('accept'); assert.ok(stored(t2))
    const r2 = await openPage(t2, '/reservation', { reservation: true })
    await r2.press('withdraw')
    assert.equal(stored(t2), null); assert.equal(r2.note(), null); assert.equal(b.jar.size, 0)
    const posts = await r2.submit()
    assert.equal(posts[0].status, 200); assert.ok(!('bdJourney' in JSON.parse(posts[0].body))); assert.equal(srv.d1.rows().length, 0)
    // 스위치를 끈 뒤에도 철회는 동작
    const srv3 = server(); const rc = await J.issueReceipt(SECRET, NOW)
    await J.journeyLinkJob(srv3.env, rc, 'rsv-1766278800000-abc123', { id: crypto.randomUUID(), channel: 'kakao', at: NOW }, NOW)
    assert.equal(srv3.d1.rows().length, 1); delete srv3.env.BD_JOURNEY_ON
    const off = await app.request('https://bdbddc.com/api/journey/withdraw', { method: 'POST', headers: { Origin: 'https://bdbddc.com', Cookie: '__Host-bd-journey-consent=' + rc }, body: '{}' }, srv3.env, srv3.ctx)
    assert.equal((await off.json()).removed, 1); assert.equal(srv3.d1.rows().length, 0)
    ok('동의 철회: 쿠키 삭제, 영수증·방문번호로 이미 연결된 기록 삭제, 예약 전 철회 시 연결 없음, 스위치 꺼져도 철회 가능')
  }

  // 5. 출처 미확인: 동의 시점에 utm 이 사라짐 / 유료 표시는 있으나 매체 불명
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING)
    land.location.search = ''; land.location.href = 'https://bdbddc.com/implant' // 다른 스크립트가 주소의 utm 을 지운 경우
    await land.press('accept')
    assert.equal(stored(t).channel, 'unknown')
    const r = await openPage(t, '/reservation', { reservation: true }); await r.submit()
    assert.equal(srv.d1.rows()[0].channel, 'unknown')
    const t2 = newTab(browser(server()))
    const l2 = await openPage(t2, '/implant?utm_source=somewhere&utm_medium=cpc'); await l2.press('accept')
    assert.equal(stored(t2).channel, 'unknown')
    // 이미 동의한 브라우저(영수증 유효)의 다른 탭 새 광고 유입은 띠 없이 새 방문번호로 기록
    const t3 = newTab(b); const l3 = await openPage(t3, '/a?utm_source=kakao&utm_medium=keyword')
    assert.equal(l3.banner(), null); assert.equal(stored(t3).channel, 'kakao'); assert.notEqual(stored(t3).id, srv.d1.rows()[0].visit_id)
    const map = { '/a?gclid=x': 'google', '/a?utm_source=google&utm_medium=cpc&gclid=x': 'google', '/a?utm_source=facebook&utm_medium=paid_social': 'meta',
      '/a?utm_source=daangn&utm_medium=display': 'daangn', '/a?utm_source=kakao&utm_medium=keyword': 'kakao', '/a?utm_source=naver&utm_medium=cpc': 'naver' }
    for (const [p, ch] of Object.entries(map)) { const tt = newTab(browser(server())); const pg = await openPage(tt, p); assert.ok(pg.button("accept"), "띠: " + p + JSON.stringify(pg.requests)); await pg.press('accept'); assert.equal(stored(tt).channel, ch, p) }
    ok('출처 미확인: 동의 때 utm 이 없으면·매체 불명이면 「미확인」(unknown), 매체 판별표 확인')
  }

  // 6. 유입 없음: 광고 흔적이 없으면 서버에도 묻지 않고 띠·저장 없음
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    for (const p of ['/implant', '/blog/x?utm_source=naver&utm_medium=blog', '/game?utm_source=cavity_defense&utm_medium=game']) {
      const pg = await openPage(t, p)
      assert.equal(pg.requests.length, 0, p + ': 네트워크 없음'); assert.equal(pg.banner(), null)
    }
    const r = await openPage(t, '/reservation', { reservation: true }); const posts = await r.submit()
    assert.ok(!('bdJourney' in JSON.parse(posts[0].body))); assert.deepEqual([...t.storage.keys()].sort(), [`bd_lead_sent:${posts[0].json.reservation.id}`, 'bd_reservation'].sort(), '기존 완료 화면·전환 중복 방지 값만')
    assert.equal(srv.d1.rows().length, 0)
    ok('유입 없음: 광고 흔적 없는 방문은 서버 확인·동의 띠·저장 없음')
  }

  // 7. 30분 초과: 같은 탭 값 만료 → 연결 안 함. 서버도 30분 지난 값은 거절
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING); await land.press('accept')
    NOW += 30 * 60000
    const r = await openPage(t, '/reservation', { reservation: true }); const posts = await r.submit()
    assert.ok(!('bdJourney' in JSON.parse(posts[0].body))); assert.equal(stored(t), null); assert.equal(srv.d1.rows().length, 0)
    const rc = await J.issueReceipt(SECRET, NOW)
    assert.equal(J.journeyLinkJob(srv.env, rc, 'rsv-1766278800000-abc123', { id: crypto.randomUUID(), channel: 'naver', at: NOW - 30 * 60000 }, NOW), null)
    assert.equal(J.journeyLinkJob(srv.env, rc, 'rsv-1766278800000-abc123', { id: crypto.randomUUID(), channel: 'naver', at: NOW + 10 * 60000 }, NOW), null, '미래 시각')
    assert.equal(J.journeyLinkJob(srv.env, rc, 'rsv-1766278800000-abc123', { id: crypto.randomUUID(), channel: 'naver', at: NOW, q: 'x' }, NOW), null, '정해진 항목 외 거절')
    // 동의 띠를 30분 넘게 두었다가 동의하면 아무것도 저장하지 않는다
    const t2 = newTab(browser(server())); const l2 = await openPage(t2, LANDING); NOW += 31 * 60000; await l2.press('accept'); assert.equal(stored(t2), null)
    // 영수증(24시간) 만료
    assert.equal(await J.verifyReceipt(SECRET, rc, NOW + 86400000), false)
    ok('30분 초과: 화면·서버 모두 연결 안 함, 영수증 만료 확인')
  }

  // 8. 중복 신청: 같은 탭 재신청·새로고침·같은 예약번호/방문번호 재요청은 한 번만, 덮어쓰지 않음
  {
    const srv = server(), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING); await land.press('accept')
    const first = stored(t)
    const reload = await openPage(t, LANDING, { navType: 'reload' })
    assert.equal(reload.banner(), null, '이미 동의한 브라우저는 띠 없음'); assert.deepEqual(stored(t), first, '새로고침은 같은 방문번호 유지')
    const r = await openPage(t, '/reservation', { reservation: true }); await r.submit()
    const again = await openPage(t, '/reservation', { reservation: true }); const p2 = await again.submit()
    assert.ok(!('bdJourney' in JSON.parse(p2[0].body))); assert.equal(srv.d1.rows().length, 1)
    // 같은 본문을 두 번 보냄(이중 클릭·재전송): 예약은 둘이지만 같은 방문번호라 연결은 하나
    const rc = await J.issueReceipt(SECRET, NOW), touch = { id: crypto.randomUUID(), channel: 'google', at: NOW - 1000 }
    const body = JSON.stringify({ name: 'LOCAL TEST', phone: '01000000000', message: 'synthetic', privacyConsent: true, sensitiveConsent: true, consentVersion: '2026-09-23', bdJourney: touch })
    for (let i = 0; i < 2; i++) {
      const res = await app.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: '__Host-bd-journey-consent=' + rc }, body }, srv.env, srv.ctx)
      assert.equal(res.status, 200)
    }
    await srv.settle()
    assert.equal(srv.d1.rows().filter(x => x.visit_id === touch.id).length, 1)
    // 같은 예약번호 재요청(다른 방문번호): 처음 값을 덮어쓰지 않음
    const rid = srv.d1.rows()[0].reservation_id, keep = { ...srv.d1.rows()[0] }
    await J.journeyLinkJob(srv.env, rc, rid, { id: crypto.randomUUID(), channel: 'meta', at: NOW }, NOW)
    assert.deepEqual({ ...srv.d1.rows().find(x => x.reservation_id === rid) }, keep)
    assert.equal(srv.d1.rows().length, 2)
    ok('중복 신청: 새로고침 같은 번호 유지, 재신청·이중 전송·같은 예약번호 재요청은 덮어쓰지 않고 무시')
  }

  // 9. 저장 실패: 예약 저장 실패면 연결 안 함 / 연결 저장소 실패여도 예약·알림 정상
  {
    const srv = server({ r2: fakeR2({ failReservation: true }) }), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING); await land.press('accept')
    const r = await openPage(t, '/reservation', { reservation: true }); const posts = await r.submit()
    assert.equal(posts[0].status, 503); assert.equal(srv.d1.rows().length, 0); assert.ok(!srv.d1.calls.some(s => s.startsWith('INSERT')))
    assert.ok(stored(t), '실패하면 같은 탭 값 유지(다시 신청 가능)')
    assert.ok(!r.external.some(x => x[2] === 'generate_lead'), '저장 실패 시 전환 없음(기존 그대로)')
    const bad = server({ d1: fakeD1({ fail: true }) }), bb = browser(bad), bt = newTab(bb)
    // 동의 영수증은 정상 서버에서 받아 둔다
    const good = server(); bb.srv = good; const l2 = await openPage(bt, LANDING); await l2.press('accept'); bb.srv = bad
    const before = outbound.length
    const r2 = await openPage(bt, '/reservation', { reservation: true }); const p2 = await r2.submit()
    assert.equal(p2[0].status, 200); assert.equal(p2[0].json.success, true); assert.ok('bdJourney' in JSON.parse(p2[0].body))
    assert.ok(outbound.slice(before).some(o => o.url === 'https://api.resend.com/emails'), '알림 메일 그대로')
    assert.equal(r2.ctx.location.href, '/reservation/thank-you')
    assertNoIds(r2, [p2[0].json.reservation.id, JSON.parse(p2[0].body).bdJourney.id], '저장소 실패')
    ok('저장 실패: 예약 저장 실패면 연결 안 함, 연결 저장소가 실패해도 예약 성공·알림 발송·번호 기록 없음')
  }

  // 10. 추적 스크립트 장애: 설정 확인 실패·지연, attach 예외, 저장소 차단 → 예약은 그대로
  {
    const srv = server(), b = browser(srv)
    const t1 = newTab(b); const p1 = await openPage(t1, LANDING, { journeyNetworkFails: true })
    assert.equal(p1.banner(), null); assert.equal(t1.storage.size, 0)
    const t2 = newTab(b); const p2 = await openPage(t2, LANDING, { storageThrows: true })
    await p2.press('accept') // 저장소가 막혀도 오류 없이 지나감
    const t3 = newTab(browser(srv)); const land = await openPage(t3, LANDING); await land.press('accept')
    const hang = await openPage(t3, '/reservation', { reservation: true, configHangs: true })
    const started = RealDate.now(); const ph = await hang.submit()
    assert.ok(RealDate.now() - started < 3000, '설정 확인이 멈춰도 1.5초 안에 신청'); assert.equal(ph[0].status, 200)
    const t4 = newTab(b); const r4 = await openPage(t4, '/reservation', { reservation: true })
    r4.ctx.bdJourney.attach = () => { throw Error('broken') }
    const p4 = await r4.submit(); assert.equal(p4[0].status, 200); assert.ok(!('bdJourney' in JSON.parse(p4[0].body)))
    const t5 = newTab(b); const r5 = await openPage(t5, '/reservation', { reservation: true, journeyNetworkFails: true }); const p5 = await r5.submit()
    assert.equal(p5[0].status, 200)
    const t6 = newTab(b); const r6 = await openPage(t6, '/reservation', { reservation: true, storageThrows: true }); const p6 = await r6.submit()
    assert.equal(p6[0].status, 200); assert.equal(r6.errors.length, 0)
    ok('추적 스크립트 장애: 설정 확인 실패·멈춤·attach 예외·저장소 차단에도 예약 정상')
  }

  // 11. 관리자 일별 집계(한국시간 × 매체, 3건 미만 보호)와 180일 보존 정리
  {
    const srv = server()
    const day1 = NOW, day0 = NOW - 86400000
    for (const [ch, at, n] of [['naver', day1, 3], ['google', day1, 1], ['meta', day0, 4]]) for (let i = 0; i < n; i++) await J.journeyLinkJob(srv.env, await J.issueReceipt(SECRET, at), `rsv-${at + i}-${ch}${i}`, { id: crypto.randomUUID(), channel: ch, at: at - 1000 }, at)
    srv.d1.db.prepare("INSERT INTO journey_links VALUES ('rsv-1-old','" + crypto.randomUUID() + "','kakao',1,?, '2026-06-01','2026-12-21','x')").run(NOW - 181 * 86400000)
    assert.equal((await app.request('https://bdbddc.com/api/admin/journey/daily', {}, srv.env, srv.ctx)).status, 401)
    const staff = 'bd_admin_session=' + await createSessionToken(ADMIN_SECRET, 'staff')
    assert.equal((await app.request('https://bdbddc.com/api/admin/journey/daily', { headers: { Cookie: staff } }, srv.env, srv.ctx)).status, 401, '직원 계정 불가')
    const res = await app.request('https://bdbddc.com/api/admin/journey/daily?days=7', { headers: { Cookie: await adminCookie() } }, srv.env, srv.ctx)
    assert.equal(res.status, 200); assert.match(res.headers.get('cache-control'), /no-store/)
    const j = await res.json()
    assert.deepEqual(j.rows, [{ day: '2026-12-21', channel: 'google', count: '3 미만' }, { day: '2026-12-21', channel: 'naver', count: 3 }, { day: '2026-12-20', channel: 'meta', count: 4 }])
    assert.ok(!JSON.stringify(j).includes('rsv-') && !/[0-9a-f]{8}-[0-9a-f]{4}-/.test(JSON.stringify(j)), '집계에 번호 없음')
    assert.ok(!srv.d1.rows().some(r => r.reservation_id === 'rsv-1-old'), '180일 지난 기록 삭제')
    assert.equal(J.kstDay(RealDate.UTC(2026, 11, 20, 15, 0, 0)), '2026-12-21', '한국시간 자정 경계')
    ok('관리자 일별 집계: 관리자만, 한국시간×매체, 3건 미만 「3 미만」, 조회 때 180일 지난 기록 정리')
  }

  // 12. 정적 점검: 시범 코드가 외부 측정·로그로 아무것도 보내지 않고, 두 공통 머리글에 같은 스크립트가 있다
  {
    const server = await readFile('src/lib/journey-pilot.ts', 'utf8')
    const counter = await readFile('src/lib/journey-count.ts', 'utf8')
    const counterCode = counter.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    for (const bad of ['getCookie', 'Cookie', 'cf-connecting-ip', 'x-forwarded-for', 'CF-IPCountry', 'Referer', 'referer', 'c.req.url)', 'fetch(', 'console.', 'journey_links', 'reservation'])
      assert.ok(!counterCode.includes(bad) || (bad === 'c.req.url)' && /new URL\(c\.req\.url\)\.origin/.test(counterCode)), 'journey-count.ts: ' + bad + ' 없음')
    assert.equal((counterCode.match(/User-Agent/g) || []).length, 1, 'User-Agent 는 봇 판정 한 곳에서만')
    for (const [label, src] of [['bd-journey.js', JOURNEY_JS], ['journey-pilot.ts', server], ['journey-count.ts', counter]]) {
      const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
      for (const bad of ['console.', 'gtag', 'dataLayer', 'fbq', 'clarity', 'wcs', 'bdKakao', 'reservationAccepted', 'generate_lead', 'localStorage', 'document.cookie', 'innerHTML', 'sendBeacon'])
        assert.ok(!code.includes(bad), label + ': ' + bad + ' 없음')
    }
    assert.ok(!/fetch\(/.test(server.replace(/\/\/.*$/gm, '')), '서버 시범 코드는 외부 요청 없음')
    assert.ok(!/BD_JOURNEY_MODE|form 모드/.test(server + JOURNEY_JS), '나안(form 모드) 없음')
    for (const f of ['scripts/tracking-head.html', 'src/lib/layout.ts']) assert.match(await readFile(f, 'utf8'), /<script src="\/static\/bd-journey\.js\?v=20261221a" defer><\/script>/, f)
    assert.ok(!(await readFile('reservation.html', 'utf8')).includes('bdJourneyBanner'), '정적 HTML 에 동의 띠 게시 없음(서버가 켜졌을 때만 화면 스크립트가 만든다)')
    const wr = await readFile('wrangler.jsonc', 'utf8'); assert.ok(!/BD_JOURNEY/.test(wr), '운영 설정에 시범 스위치·바인딩 없음(기본 꺼짐)')
    ok('정적 점검: 외부 측정·console·쿠키 직접 접근 없음, form 모드 없음, 두 머리글 일치, 운영 설정 미변경')
  }
  // 13. 익명 유입 횟수 집계 후보(A02): 기본 꺼짐, 켜면 날짜×매체 카운터만, 저장·쿠키·결합 없음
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
    // 켜짐(동의 연결은 꺼짐): 동의 띠 없이도 센다. 매체 이름 하나만, 쿠키 없이, 저장소 없음
    NOW = RealDate.UTC(2026, 11, 21, 14, 58, 0) // 23:58 KST
    const srv = server({ on: false, extra: { BD_JOURNEY_COUNT_ON: '1' } }), b = browser(srv)
    b.jar.set('bd_session', 'member-cookie-should-not-be-sent')
    const before = { console: consoleLog.length, outbound: outbound.length }
    const t = newTab(b)
    const pg = await openPage(t, LANDING)
    const hits = pg.requests.filter(r => r.path === '/api/journey/hit')
    assert.equal(hits.length, 1); assert.equal(hits[0].body, '{"channel":"naver"}', '본문은 매체 이름 하나')
    assert.equal(hits[0].credentials, 'omit'); assert.equal(hits[0].sentCookie, null, '쿠키 안 보냄'); assert.equal(hits[0].status, 204)
    assert.equal(pg.banner(), null, '동의 연결 꺼짐: 띠 없음'); assert.equal(t.storage.size, 0, 'sessionStorage 비어 있음')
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
    // 동의 연결과 함께 켜도 서로 섞이지 않음(동의 거절해도 횟수는 세고, 예약 연결은 없음)
    const both = server({ extra: { BD_JOURNEY_COUNT_ON: '1' } }), bb = browser(both), bt = newTab(bb)
    const bl = await openPage(bt, LANDING); assert.ok(bl.banner()); await bl.press('decline'); assert.equal(bt.storage.size, 0)
    const br = await openPage(bt, '/reservation', { reservation: true }); await br.submit()
    assert.deepEqual(both.d1.rows(), []); assert.deepEqual(counts(both.d1), [{ kst_day: '2026-12-22', channel: 'naver', hits: 1 }])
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
  // 14. 확정안(A03): 동의 효력 24시간·쿠키 180일, 24시간 뒤 재동의, 철회 180일 유지, 예약 삭제 시 연결 삭제, 처리방침 문단 표시 조건
  {
    NOW = RealDate.UTC(2026, 11, 21, 1, 0, 0)
    const srv = server(), b = browser(srv), t = newTab(b)
    const land = await openPage(t, LANDING); await land.press('accept')
    const r = await openPage(t, '/reservation', { reservation: true }); const posts = await r.submit()
    const rid = posts[0].json.reservation.id
    assert.equal(srv.d1.rows().length, 1)
    // 24시간 뒤: 쿠키는 남아 있지만 새 연결은 못 만들고, 광고로 다시 오면 동의 띠를 다시 보여 준다
    NOW += 24 * 3600000 + 1000
    assert.ok(b.jar.has('__Host-bd-journey-consent'), '쿠키는 180일 유지')
    const t2 = newTab(b); const l2 = await openPage(t2, LANDING)
    assert.ok(l2.banner(), '24시간 지나면 띠 다시'); assert.equal(t2.storage.size, 0); assert.equal(l2.requests[0].json.consent, false)
    const forged = await app.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: '__Host-bd-journey-consent=' + b.jar.get('__Host-bd-journey-consent') },
      body: JSON.stringify({ ...JSON.parse(posts[0].body), bdJourney: { id: crypto.randomUUID(), channel: 'naver', at: NOW } }) }, srv.env, srv.ctx)
    assert.equal(forged.status, 200); await srv.settle(); assert.equal(srv.d1.rows().length, 1, '24시간 지난 영수증으로 새 연결 없음')
    // 재동의하면 새 영수증으로 다시 연결 가능
    const oldReceipt = b.jar.get('__Host-bd-journey-consent')
    await l2.press('accept'); assert.notEqual(b.jar.get('__Host-bd-journey-consent'), oldReceipt); assert.ok(stored(t2))
    const r2 = await openPage(t2, '/reservation', { reservation: true }); await r2.submit(); assert.equal(srv.d1.rows().length, 2)
    // 철회는 영수증 발급 뒤 180일까지: 옛 영수증(25시간 전 발급)으로도 그 동의의 기록을 지운다
    const wd = (cookie) => app.request('https://bdbddc.com/api/journey/withdraw', { method: 'POST', headers: { Origin: 'https://bdbddc.com', Cookie: '__Host-bd-journey-consent=' + cookie }, body: '{}' }, srv.env, srv.ctx)
    NOW += 100 * 86400000
    assert.equal((await (await wd(oldReceipt)).json()).removed, 1, '24시간 지난 옛 영수증으로 철회')
    assert.equal(srv.d1.rows().length, 1)
    NOW += 81 * 86400000
    assert.equal(await J.readReceipt(SECRET, oldReceipt, NOW, true), null, '발급 180일 뒤에는 영수증으로 찾지 않음(기록도 이미 보존기간 만료)')
    // 처리방침 문단: 꺼져 있으면 숨김 그대로, 켜져 있으면 보이고 철회 결과 안내
    const offPage = await openPage(newTab(browser(server({ on: false }))), '/privacy', { privacySection: true })
    assert.ok('hidden' in offPage.document.querySelector('[data-bd-journey-section]').attrs, '꺼짐: 처리방침 문단 숨김')
    const onB = browser(server()), onT = newTab(onB)
    const ol = await openPage(onT, LANDING); await ol.press('accept')
    const pp = await openPage(onT, '/privacy', { privacySection: true })
    const sec = pp.document.querySelector('[data-bd-journey-section]')
    assert.ok(!('hidden' in sec.attrs), '켜짐: 처리방침 문단 보임')
    await walk(sec, e => 'data-bd-journey-withdraw' in e.attrs)[0].click(); await pp.idle()
    assert.match(walk(sec, e => 'data-bd-journey-withdraw-result' in e.attrs)[0].textContent, /철회되었습니다/); assert.equal(onB.jar.size, 0); assert.equal(stored(onT), null)
    // 관리자 예약 삭제 → 연결 기록 삭제(스위치 꺼져도), 연결 저장소 실패해도 예약 삭제 성공
    NOW = RealDate.UTC(2026, 11, 21, 1, 0, 0)
    const s3 = server(); const rc = await J.issueReceipt(SECRET, NOW), rid3 = 'rsv-1766278800000-del001'
    await s3.r2.put(`data/reservations/${rid3}.json`, '{}'); s3.r2.delete = async k => s3.r2.m.delete(k)
    await J.journeyLinkJob(s3.env, rc, rid3, { id: crypto.randomUUID(), channel: 'naver', at: NOW }, NOW)
    await J.journeyLinkJob(s3.env, rc, 'rsv-1766278800000-keep01', { id: crypto.randomUUID(), channel: 'kakao', at: NOW }, NOW)
    delete s3.env.BD_JOURNEY_ON
    const del = await app.request(`https://bdbddc.com/api/admin/reservations/${rid3}`, { method: 'DELETE', headers: { Cookie: await adminCookie() } }, s3.env, s3.ctx)
    assert.equal(del.status, 200); assert.ok(!s3.r2.m.has(`data/reservations/${rid3}.json`))
    assert.deepEqual(s3.d1.rows().map(x => x.reservation_id), ['rsv-1766278800000-keep01'], '그 예약번호 연결만 삭제')
    const s4 = server({ d1: fakeD1({ fail: true }) }); s4.r2.delete = async () => {}
    const del4 = await app.request(`https://bdbddc.com/api/admin/reservations/${rid3}`, { method: 'DELETE', headers: { Cookie: await adminCookie() } }, s4.env, s4.ctx)
    assert.equal(del4.status, 200, '연결 저장소 실패해도 예약 삭제 성공')
    const s5 = server({ extra: { BD_JOURNEY_DB: undefined } }); s5.r2.delete = async () => {}
    assert.equal((await app.request(`https://bdbddc.com/api/admin/reservations/${rid3}`, { method: 'DELETE', headers: { Cookie: await adminCookie() } }, s5.env, s5.ctx)).status, 200, '바인딩 없어도 그대로')
    // 처리방침 원본: 숨김 문단·철회 단추, 최종 수정일 불변
    const privacy = await readFile('privacy.html', 'utf8')
    assert.match(privacy, /<div id="journey-consent" data-bd-journey-section hidden[ >]/)
    assert.ok(privacy.includes('data-bd-journey-withdraw ') && privacy.includes('data-bd-journey-withdraw-result'))
    assert.ok(privacy.includes('최종 수정: 2026년 12월 18일'), '최종 수정일 그대로')
    for (const w of ['목적', '광고 매체 구분', '임의 방문번호', '유입 시각·저장 시각', '웹 예약번호와의 연결', '180일', '불이익이 없습니다', '철회']) assert.ok(privacy.includes(w), '처리방침: ' + w)
    assert.ok(!/fbclid/.test(JOURNEY_JS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), 'fbclid 는 판별에 안 씀')
    const fb = newTab(browser(server())); const fp = await openPage(fb, '/a?fbclid=IwAR0test'); assert.equal(fp.requests.length, 0); assert.equal(fp.banner(), null)
    ok('확정안: 동의 효력 24시간·쿠키 180일, 24시간 뒤 띠 다시·재동의, 옛 영수증 철회, 처리방침 문단은 켜짐에서만 보임, 예약 삭제 시 연결 삭제(실패해도 삭제 성공), fbclid 만으론 광고 아님')
  }
  realConsole.log(`journey pilot: ok (${passed} groups)`)
} finally {
  globalThis.Date = RealDate
  Object.assign(console, realConsole)
  globalThis.fetch = realFetch
  await rm(temp, { recursive: true, force: true })
}
