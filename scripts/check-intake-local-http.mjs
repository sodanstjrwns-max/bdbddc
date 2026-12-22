// 로컬 격리 서버 실제 HTTP 확인 — BD-WEB-20261222-05·06
// dist/_worker.js(빌드 결과)를 wrangler 의 로컬 엔진(miniflare·workerd)으로 127.0.0.1 에 띄우고, 임시 폴더의 로컬 D1·R2 로만 확인한다.
// 운영 D1·R2·원격(--remote)·비밀값 등록·외부 전송 없음. 원격 바인딩을 쓰지 않도록 설정 파일(wrangler.jsonc)은 읽지 않는다.
// 실행: npm run build:fast && node scripts/check-intake-local-http.mjs
import assert from 'node:assert/strict'
import { Miniflare } from 'miniflare'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const WORKER = resolve('dist/_worker.js')
await stat(WORKER).catch(() => { throw new Error('dist/_worker.js 없음 — 먼저 npm run build:fast') })
const MIGRATION = await readFile('migrations/0019_intake_history.sql', 'utf8')
const persist = await mkdtemp(join(tmpdir(), 'bd-intake-http-'))
const ADMIN_SECRET = 'local-admin-secret-' + 'a'.repeat(32)
const CRON = 'local-cron-secret-' + 'c'.repeat(32)
const TOKEN = 'local-feed-token-' + 'f'.repeat(40)
const FEED = '/internal/booking-changes/v1'
const outbound = []
let passed = 0
const ok = l => { passed++; console.log('  ✓ ' + l) }

function options(vars) {
  return {
    host: '127.0.0.1', port: 0, modules: [{ type: 'ESModule', path: WORKER }], scriptPath: WORKER, modulesRoot: resolve('dist'),
    compatibilityDate: '2025-12-17', compatibilityFlags: ['nodejs_compat'],
    d1Databases: { DB: 'local-intake-db', BD_JOURNEY_DB: 'local-journey-db' }, r2Buckets: { R2: 'local-intake-r2' },
    d1Persist: join(persist, 'd1'), r2Persist: join(persist, 'r2'),
    bindings: { ADMIN_SESSION_SECRET: ADMIN_SECRET, CRON_SECRET: CRON, ...vars },
    serviceBindings: { ASSETS: () => new Response('local-asset-404', { status: 404 }) },
    outboundService: req => { outbound.push(new URL(req.url).host); return new Response('{"id":"local"}', { status: 200 }) }, // 바깥으로 나가는 요청은 여기서 막고 기록만
  }
}

const mf = new Miniflare(options({}))
try {
  let base = await mf.ready
  let db = await mf.getD1Database('DB')
  for (const sql of MIGRATION.split(';').map(s => s.replace(/--[^\n]*/g, '').trim()).filter(Boolean)) await db.prepare(sql).run() // 임시 로컬 D1 에만 적용
  let r2 = await mf.getR2Bucket('R2')
  const { createSessionToken } = await import('../src/lib/security.ts').catch(async () => {
    const { build } = await import('esbuild')
    const out = await build({ entryPoints: ['src/lib/security.ts'], bundle: true, format: 'esm', platform: 'neutral', write: false, logLevel: 'error' })
    return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'))
  })
  const cookie = 'bd_admin_session=' + await createSessionToken(ADMIN_SECRET, 'admin')
  const H = { 'Content-Type': 'application/json', Origin: 'https://bdbddc.com' }
  const req = async (method, path, { body, headers = {} } = {}) => {
    const res = await fetch(new URL(path, base), { method, headers: { ...H, ...headers }, body: body === undefined ? undefined : JSON.stringify(body) })
    return { status: res.status, cache: res.headers.get('cache-control'), text: await res.text() }
  }
  const json = r => JSON.parse(r.text)
  const admin = (m, p, b, h = {}) => req(m, p, { body: b, headers: { Cookie: cookie, ...h } })
  const post = (h = {}) => req('POST', '/api/reservation', { body: { name: 'LOCAL TEST', phone: '010-0000-0000', treatment: 'implant', message: 'synthetic', date: '2027-01-05', time: '10:00', privacyConsent: true, sensitiveConsent: true, consentVersion: '2026-09-23' }, headers: h })
  const feed = (after, h = { Authorization: 'Bearer ' + TOKEN }) => req('GET', `${FEED}?after=${after}`, { headers: h })
  const count = async () => (await db.prepare('SELECT COUNT(*) n FROM intake_events').first()).n
  const switchTo = async vars => { await mf.setOptions(options(vars)); base = await mf.ready; db = await mf.getD1Database('DB'); r2 = await mf.getR2Bucket('R2') } // 같은 임시 저장소를 이어 씀

  // 1) 꺼짐(기본): 신청·수정·삭제 정상, 이력 0, 새 경로는 없는 경로처럼(토큰 있어도)
  const a = await post({ 'Idempotency-Key': 'local-key-0001' }); assert.equal(a.status, 200); const idA = json(a).reservation.id
  const a2 = await post({ 'Idempotency-Key': 'local-key-0001' }); assert.equal(a2.status, 200); assert.notEqual(json(a2).reservation.id, idA, '꺼짐이면 서버 동작 불변(같은 번호도 새 신청)')
  assert.equal((await admin('PUT', `/api/admin/reservations/${idA}`, { status: 'confirmed' })).status, 200)
  assert.equal((await admin('DELETE', `/api/admin/reservations/${json(a2).reservation.id}`)).status, 200)
  const offFeed = await feed(0); assert.notEqual(offFeed.status, 200); assert.ok(!offFeed.text.includes('rsv-'))
  assert.equal(await count(), 0)
  ok(`꺼짐: 신청·수정·삭제 정상, 이력 0행, ${FEED} 는 토큰이 있어도 ${offFeed.status}(경로 없음)`)

  // 2) 켜짐 + 토큰 미설정 → 늘 거부
  await switchTo({ BD_INTAKE_ON: '1', BD_INTAKE_FEED_ON: '1' })
  const nt = await feed(0); assert.equal(nt.status, 403); assert.equal(nt.cache, 'no-store, private')
  ok('켜짐·토큰 미설정: 403, no-store·private')

  // 3) 켜짐 + 토큰: 신청(중복 클릭 같은 번호)·수정·메모·철회·삭제 → 변경분
  await switchTo({ BD_INTAKE_ON: '1', BD_INTAKE_FEED_ON: '1', BD_INTAKE_FEED_TOKEN: TOKEN })
  const b1 = await post({ 'Idempotency-Key': 'local-key-0002' }), b2 = await post({ 'Idempotency-Key': 'local-key-0002' })
  assert.equal(b1.status, 200); assert.equal(b2.text, b1.text, '같은 요청번호 = 같은 응답'); const idB = json(b1).reservation.id
  const c1 = json(await post()).reservation.id
  assert.equal((await admin('PUT', `/api/admin/reservations/${idB}`, { status: 'confirmed' }, { 'Idempotency-Key': 'local-key-0003' })).status, 200)
  assert.equal((await admin('PUT', `/api/admin/reservations/${idB}`, { status: 'confirmed' }, { 'Idempotency-Key': 'local-key-0003' })).status, 200)
  assert.equal((await admin('PUT', `/api/admin/reservations/${idB}`, { adminMemo: 'memo only' })).status, 200)
  assert.equal((await admin('PUT', `/api/admin/reservations/${idB}`, { status: 'bogus' })).status, 400)
  assert.equal((await admin('PUT', `/api/admin/reservations/${idB}`, { status: 'cancelled' })).status, 200)
  assert.equal((await admin('DELETE', `/api/admin/reservations/${idB}`)).status, 200)
  assert.equal((await admin('DELETE', `/api/admin/reservations/${c1}?reason=withdrawn`)).status, 200)
  assert.equal((await admin('PUT', `/api/admin/reservations/${idB}`, { status: 'pending' })).status, 404, '삭제 뒤 되살림 없음')
  assert.equal((await admin('PUT', `/api/admin/reservations/${idA}`, { status: 'completed' })).status, 200, '켜기 전 예약은 기존 방식')
  for (const h of [{}, { Authorization: 'Bearer wrong' }, { Authorization: 'Bearer ' + TOKEN + 'x' }, { Cookie: cookie }]) {
    const r = await feed(0, h); assert.equal(r.status, 401); assert.equal(r.cache, 'no-store, private'); assert.ok(!r.text.includes('rsv-'))
  }
  const f = await feed(0); assert.equal(f.status, 200); assert.equal(f.cache, 'no-store, private')
  const p = json(f); assert.deepEqual(Object.keys(p), ['events', 'next', 'hasMore'])
  assert.deepEqual(p.events.map(e => [e.seq, e.webReservationId, e.rev, e.status]), [[1, idB, 1, 'requested'], [2, c1, 1, 'requested'], [3, idB, 2, 'changed'], [4, idB, 3, 'cancelled'], [5, idB, 4, 'deleted'], [6, c1, 2, 'withdrawn']])
  assert.ok(!f.text.includes(idA) && !/LOCAL TEST|010-|synthetic|implant|memo/.test(f.text), '켜기 전 예약·환자 정보 없음')
  assert.deepEqual(json(await feed(6)), { events: [], next: 6, hasMore: false })
  const list = json(await admin('GET', '/api/admin/reservations')); assert.ok(list.every(r => r.id !== idB))
  ok('켜짐·토큰: 같은 요청번호 재시도 1건, 메모만·거절은 이력 없음, 철회·삭제·되살림 없음, 토큰 없음·틀림·관리자 세션 401, 응답 6행(순번·판 1부터)·환자 정보 없음')

  // 4) 복구: 끔 → 기존 동작 → 다시 켬 → 보정(칼럼 크론 흐름)이 이어 붙임
  const d = json(await post()).reservation.id
  await switchTo({})
  assert.equal((await admin('PUT', `/api/admin/reservations/${d}`, { status: 'noshow' })).status, 200)
  const before = await count()
  await switchTo({ BD_INTAKE_ON: '1', BD_INTAKE_FEED_ON: '1', BD_INTAKE_FEED_TOKEN: TOKEN })
  await r2.put('data/columns.json', JSON.stringify([{ slug: 'local', status: 'published', createdAt: new Date().toISOString() }]))
  await new Promise(r => setTimeout(r, 1100)) // 업로드 시각이 이력 시각보다 뒤
  assert.equal((await req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } })).status, 200)
  let tail = []; for (let i = 0; i < 50 && !tail.length; i++) { await new Promise(r => setTimeout(r, 100)); tail = json(await feed(7)).events }
  assert.equal(before, 7); assert.deepEqual(tail.map(e => [e.seq, e.webReservationId, e.rev, e.status]), [[8, d, 2, 'changed']], '꺼진 동안의 변경이 순번 이어서')
  ok('복구: 끈 동안 기존 동작(이력 안 씀), 다시 켜면 칼럼 크론 흐름의 보정이 꺼진 동안 변경을 순번 8로 이어 붙임')

  assert.ok(outbound.every(h => !/cloudflare|bdbddc/.test(h)), '운영 쪽으로 나간 요청 없음')
  console.log(`intake local http: ok (${passed} checks) — 바깥 요청은 가로채 기록만: ${[...new Set(outbound)].join(', ') || '없음'}`)
} finally {
  await mf.dispose()
  await rm(persist, { recursive: true, force: true })
}
