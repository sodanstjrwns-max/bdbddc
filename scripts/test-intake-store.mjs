// 예약 변경 이력(의도 먼저·조건부 쓰기·멱등 재시도·보정) + 원내 변경분 경로 통합 시험 — BD-WEB-20261222 결정·-05·-06
// 가짜 R2(메모리)·로컬 가상 D1(메모리 sqlite, migrations/0019 적용)·가상 자료만. 운영 저장소·외부 연결 없음.
// 실행: node scripts/test-intake-store.mjs
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const BASE = '7d403f04' // 이 작업 직전(처리기 변경 전)
const RealDate = Date, realRandom = Math.random, realFetch = globalThis.fetch
let NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0)
class FakeDate extends RealDate { constructor(...a) { if (a.length === 0) super(NOW); else super(...a) } static now() { return NOW } }
let seed = 1
const seedRandom = s => { seed = s }
const lcg = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
const ADMIN_SECRET = 'admin-test-secret-' + 'q'.repeat(32)
const CRON = 'cron-test-secret-' + 'r'.repeat(32)
const MIGRATION = await readFile('migrations/0019_intake_history.sql', 'utf8')
const FAKE = { name: '가상환자', phone: '010-0000-0009', treatment: 'implant', message: '가상 메모', date: '2027-01-05', time: '10:00' }

await mkdir(resolve('.wrangler'), { recursive: true })
const temp = await mkdtemp(join(resolve('.wrangler'), 'intake-store-test-'))
const realConsole = { log: console.log, warn: console.warn, error: console.error, info: console.info }
const outbound = []
let passed = 0
const ok = l => { passed++; realConsole.log('  ✓ ' + l) }

try {
  // ---------- 묶음: 새 코드 / 기준(처리기 변경 전) ----------
  await build({ stdin: { contents: "export { default as app } from './src/index.tsx'; export { createSessionToken } from './src/lib/security'; export * as S from './src/lib/intake-store'", resolveDir: process.cwd(), loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'new.mjs'), logLevel: 'error' })
  const baseDir = join(temp, 'base'); await mkdir(baseDir)
  execFileSync('sh', ['-c', `git archive ${BASE} src data scripts/i18n | tar -x -C "${baseDir}"`])
  await build({ stdin: { contents: "export { default as app } from './src/index.tsx'; export { createSessionToken } from './src/lib/security'", resolveDir: baseDir, loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'base.mjs'), logLevel: 'error', nodePaths: [resolve('node_modules')] })
  const NEW = await import(pathToFileURL(join(temp, 'new.mjs')))
  const OLD = await import(pathToFileURL(join(temp, 'base.mjs')))
  const { S } = NEW
  globalThis.Date = FakeDate; Math.random = lcg
  for (const k of Object.keys(realConsole)) console[k] = () => {}
  globalThis.fetch = async (url, init = {}) => { outbound.push({ url: String(url), body: String(init.body || '') }); return new Response('{"id":"fake"}', { status: 200 }) }

  // ---------- 가짜 R2 · 로컬 가상 D1 ----------
  function fakeR2() {
    const m = new Map(); let n = 0
    const faults = { put: 0, del: 0, beforePut: null }
    const r2 = { m, faults,
      async get(k) { const v = m.get(k); return v ? { etag: v.etag, uploaded: new RealDate(v.uploaded), customMetadata: v.meta || {}, text: async () => v.body, json: async () => JSON.parse(v.body) } : null },
      async put(k, body, o = {}) {
        if (faults.beforePut) { const f = faults.beforePut; faults.beforePut = null; await f(k) }
        if (faults.put > 0 && k.startsWith('data/reservations/')) { faults.put--; throw new Error('r2 put fail') }
        const cur = m.get(k)
        if (o.onlyIf?.etagMatches && (!cur || cur.etag !== o.onlyIf.etagMatches)) return null
        m.set(k, { body: String(body), etag: 'e' + (++n), uploaded: NOW, ...(o.customMetadata ? { meta: o.customMetadata } : {}) }); return { key: k }
      },
      async delete(k) { if (faults.del > 0) { faults.del--; throw new Error('r2 del fail') } m.delete(k) },
      async list({ prefix = '', include = [] } = {}) { return { objects: [...m.keys()].filter(k => k.startsWith(prefix)).sort().map(key => ({ key, uploaded: new RealDate(m.get(key).uploaded), ...(include.includes('customMetadata') ? { customMetadata: m.get(key).meta || {} } : {}) })), truncated: false } } }
    return r2
  }
  function fakeD1() {
    const sq = new DatabaseSync(':memory:'); sq.exec(MIGRATION) // 마이그레이션은 로컬 가상 D1 에만 적용
    const faults = { intent: 0, batch: 0, all: false }
    const calls = []
    const stmt = sql => { let a = []; const s = { sql, args: () => a, bind(...x) { a = x; return s },
      async run() { calls.push(sql); if (faults.all) throw Error('d1 down'); if (faults.intent > 0 && /^INSERT INTO intake_intent/.test(sql)) { faults.intent--; throw Error('d1 fail') } const r = sq.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } } },
      async all() { calls.push(sql); if (faults.all) throw Error('d1 down'); return { results: sq.prepare(sql).all(...a).map(r => ({ ...r })) } },
      async first() { calls.push(sql); if (faults.all) throw Error('d1 down'); const r = sq.prepare(sql).get(...a); return r ? { ...r } : null } }; return s }
    return { sq, faults, calls, prepare: stmt,
      async batch(list) { calls.push('BATCH'); if (faults.all) throw Error('d1 down'); if (faults.batch > 0) { faults.batch--; throw Error('batch fail') }
        sq.exec('BEGIN'); try { for (const s of list) sq.prepare(s.sql).run(...s.args()); sq.exec('COMMIT') } catch (e) { sq.exec('ROLLBACK'); throw e } } }
  }
  function server({ on = false, feed = false, mail = false, token, extra = {} } = {}) {
    const r2 = fakeR2(), db = fakeD1(), pending = []
    const env = { R2: r2, DB: db, ADMIN_SESSION_SECRET: ADMIN_SECRET, CRON_SECRET: CRON, ...(on ? { BD_INTAKE_ON: '1' } : {}), ...(feed ? { BD_INTAKE_FEED_ON: '1' } : {}), ...(token ? { BD_INTAKE_FEED_TOKEN: token } : {}), ...(mail ? { RESEND_API_KEY: 'test-key', NOTIFICATION_EMAIL: 'owner@example.test' } : {}), ...extra }
    return { r2, db, env, pending, ctx: { waitUntil: p => pending.push(p), passThroughOnException() {} }, async settle() { while (pending.length) await Promise.allSettled(pending.splice(0)) } }
  }
  const tick = (ms = 1000) => { NOW += ms }
  const BODY = (x = {}) => JSON.stringify({ ...FAKE, privacyConsent: true, sensitiveConsent: true, consentVersion: '2026-09-23', ...x })
  const ids = s => [...s.r2.m.keys()].filter(k => /^data\/reservations\/rsv-/.test(k)).map(k => k.slice(18, -5))
  const r2Body = (s, id) => { const v = s.r2.m.get(`data/reservations/${id}.json`); return v ? JSON.parse(v.body) : null }
  const events = (s, id) => s.db.sq.prepare('SELECT rev, status, internal_status AS st, previous_id FROM intake_events WHERE reservation_id = ? ORDER BY seq').all(id).map(r => ({ ...r }))
  const ev3 = (s, id) => events(s, id).map(e => [e.rev, e.status, e.st])
  const seqs = s => s.db.sq.prepare('SELECT seq FROM intake_events ORDER BY seq').all().map(r => r.seq)
  const contiguous = s => assert.deepEqual(seqs(s), seqs(s).map((_, i) => i + 1), '순번 1부터 빈틈없음')
  const cron = async (c, s) => { s.r2.m.set('data/columns.json', { body: JSON.stringify([{ slug: 'v', status: 'published', createdAt: new Date(NOW).toISOString() }]), etag: 'c', uploaded: NOW }); const r = await c.req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } }); await s.settle(); return r }
  const TOKEN = 'feed-test-token-' + 't'.repeat(40)
  const FEED = '/internal/booking-changes/v1'
  function client(mod, s) {
    let cookie
    const req = async (method, path, { body, headers = {} } = {}) => {
      tick()
      const res = await mod.app.request('https://bdbddc.com' + path, { method, headers: { 'Content-Type': 'application/json', Origin: 'https://bdbddc.com', ...headers }, body }, s.env, s.ctx)
      return { status: res.status, type: res.headers.get('content-type'), cache: res.headers.get('cache-control'), text: await res.text() }
    }
    return { req,
      async admin(method, path, body, headers = {}) { cookie ||= 'bd_admin_session=' + await mod.createSessionToken(ADMIN_SECRET, 'admin'); return req(method, path, { body: body === undefined ? undefined : JSON.stringify(body), headers: { Cookie: cookie, ...headers } }) },
      post: (x, headers) => req('POST', '/api/reservation', { body: BODY(x), headers }) }
  }
  const json = r => JSON.parse(r.text)

  // 1. 스위치 꺼짐: 기준 코드(처리기 변경 전)와 응답·저장 내용·외부 요청이 완전히 같다 — 새 경로·Idempotency-Key 머리글 포함
  {
    async function script(mod, opts) {
      NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(7); outbound.length = 0
      const s = server(opts), c = client(mod, s), out = []
      const a = await c.post({}, { 'Idempotency-Key': 'key-off-same-01' }); out.push(a); const id = json(a).reservation.id
      out.push(await c.post({}, { 'Idempotency-Key': 'key-off-same-01' })) // 꺼짐이면 기존처럼 새 신청(서버 동작 불변)
      out.push(await c.post({ phone: '123' }))
      const b = await c.post(); out.push(b); const id2 = json(b).reservation.id
      out.push(await c.admin('GET', '/api/admin/reservations'))
      out.push(await c.admin('PUT', `/api/admin/reservations/${id}`, { status: 'confirmed', adminMemo: '가상' }, { 'Idempotency-Key': 'key-off-put-01' }))
      out.push(await c.admin('PUT', `/api/admin/reservations/${id}`, { status: 'weird' }))
      out.push(await c.admin('PUT', `/api/admin/reservations/${id2}`, { previousId: id }))
      out.push(await c.admin('DELETE', `/api/admin/reservations/${id}?reason=withdrawn`, undefined, { 'Idempotency-Key': 'key-off-del-01' }))
      out.push(await c.admin('PUT', `/api/admin/reservations/${id}`, { status: 'confirmed' }))
      for (const h of [{}, { Authorization: 'Bearer ' + TOKEN }]) out.push(await c.req('GET', FEED + '?after=0', { headers: h }))
      out.push(await c.admin('GET', FEED + '?after=0'))
      out.push(await c.req('GET', '/api/intake/feed?cursor=0'))
      out.push(await cron(c, s))
      return { out, r2: [...s.r2.m].map(([k, v]) => [k, v.body, v.meta]), outbound: [...outbound], d1: s.db.calls.filter(q => /intake/.test(q)).length }
    }
    const before = await script(OLD, {}), after = await script(NEW, {})
    assert.deepEqual(after.out, before.out, '응답(상태·형식·캐시·본문) 동일'); assert.deepEqual(after.r2, before.r2, 'R2 저장 내용 동일'); assert.deepEqual(after.outbound, before.outbound)
    assert.equal(after.d1, 0, '꺼짐이면 이력 테이블을 건드리지 않음')
    // 원내 경로 스위치만 켜고 토큰을 넣어도 이력 스위치(BD_INTAKE_ON)가 꺼져 있으면 자료 없음
    const onlyFeed = await script(NEW, { feed: true, token: TOKEN })
    assert.equal(onlyFeed.out[10].status, 401); const f = onlyFeed.out[11]; assert.equal(f.status, 503); assert.equal(f.cache, 'no-store, private')
    ok(`스위치 꺼짐 동일성: 신청(같은 요청번호 두 번 포함)·잘못된 신청·목록·수정·이상한 상태·연결·철회 삭제·삭제 뒤 수정·새 경로(토큰 有無·관리자)·옛 경로·칼럼 크론 ${before.out.length}개 응답과 R2·외부 요청이 처리기 변경 전과 똑같음`)
  }

  // 2. 켜짐 기본: 신청·수정·메모·삭제, 응답 모양 그대로, 이력은 순번·판 1부터, D1 에 환자 정보·광고 매체 없음
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(11)
    const s = server({ on: true }), c = client(NEW, s)
    const a = await c.post({ bdJourney: { channel: 'naver', at: NOW } }); assert.equal(a.status, 200)
    const ra = json(a).reservation; assert.deepEqual(Object.keys(ra).sort(), ['date', 'id', 'name', 'time', 'treatment'])
    assert.equal(r2Body(s, ra.id).rev, 1); assert.deepEqual(ev3(s, ra.id), [[1, 'requested', 'pending']])
    assert.equal(json(await c.admin('GET', '/api/admin/reservations')).length, 1)
    const u = await c.admin('PUT', `/api/admin/reservations/${ra.id}`, { status: 'confirmed', adminMemo: '가상 메모 수정' }); assert.equal(u.status, 200)
    assert.equal(json(u).success, true); assert.equal(json(u).reservation.rev, 2)
    const memo = await c.admin('PUT', `/api/admin/reservations/${ra.id}`, { adminMemo: '메모만 바꿈' }); assert.equal(memo.status, 200); assert.equal(json(memo).reservation.rev, 2, '메모만 바꾸면 판 그대로')
    assert.equal(events(s, ra.id).length, 2, '메모만 바꾸면 이력 없음')
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${ra.id}`, { status: 'cancelled' })).status, 200)
    const d = await c.admin('DELETE', `/api/admin/reservations/${ra.id}`); assert.deepEqual(json(d), { success: true })
    assert.equal(r2Body(s, ra.id), null); assert.deepEqual(ev3(s, ra.id), [[1, 'requested', 'pending'], [2, 'changed', 'confirmed'], [3, 'cancelled', 'cancelled'], [4, 'deleted', 'deleted']])
    const b = json(await c.post()).reservation.id
    assert.deepEqual(json(await c.admin('DELETE', `/api/admin/reservations/${b}?reason=withdrawn`)), { success: true })
    assert.deepEqual(ev3(s, b), [[1, 'requested', 'pending'], [2, 'withdrawn', 'withdrawn']])
    contiguous(s); assert.equal(s.db.sq.prepare("SELECT COUNT(*) n FROM intake_intent WHERE state <> 'committed'").get().n, 0)
    const dump = JSON.stringify(['intake_intent', 'intake_events', 'intake_tomb'].map(t => s.db.sq.prepare(`SELECT * FROM ${t}`).all()))
    for (const v of [FAKE.name, FAKE.phone, FAKE.message, '임플란트', 'implant', 'naver', '가상 메모 수정', '메모만', FAKE.date]) assert.ok(!dump.includes(v), 'D1 이력에 없음: ' + v)
    ok('켜짐: 요청→변경→취소→삭제·철회가 5가지 상태로 1행씩(순번·판 1부터 빈틈없음), 메모만 바꾸면 이력 없음, 응답 모양 그대로, D1 에 이름·연락처·내용·메모·진료·희망일·매체 없음')
  }

  // 3. 저장 실패·재시도: 단계마다 끊긴 뒤 같은 요청번호 재시도 → 본 기록·이력 각 1번, 알림은 처음 성공 때만
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(21)
    const s = server({ on: true, mail: true }), c = client(NEW, s)
    const mails = () => outbound.filter(o => o.url.includes('resend')).length
    s.r2.faults.put = 1; const m0 = mails()
    const f1 = await c.post({}, { 'Idempotency-Key': 'key-r2-fail-01' }); assert.equal(f1.status, 503); assert.equal(ids(s).length, 0); assert.equal(mails(), m0, '실패엔 알림 없음')
    const f2 = await c.post({}, { 'Idempotency-Key': 'key-r2-fail-01' }); assert.equal(f2.status, 200); const idA = json(f2).reservation.id
    assert.equal(mails(), m0 + 1, '성공 때 알림 1번')
    const f3 = await c.post({}, { 'Idempotency-Key': 'key-r2-fail-01' }); assert.equal(f3.text, f2.text, '중복 클릭·재요청은 같은 응답'); assert.equal(mails(), m0 + 1, '재요청엔 알림 다시 안 보냄')
    assert.equal(ids(s).length, 1); assert.equal(events(s, idA).length, 1)
    s.db.faults.batch = 1; const m1 = mails()
    const g1 = await c.post({}, { 'Idempotency-Key': 'key-commit-fail' }); assert.equal(g1.status, 200); const idB = json(g1).reservation.id
    assert.equal(events(s, idB).length, 0); assert.equal(r2Body(s, idB).rev, 1); assert.equal(mails(), m1 + 1)
    const g2 = await c.post({}, { 'Idempotency-Key': 'key-commit-fail' }); assert.equal(g2.text, g1.text); assert.equal(mails(), m1 + 1, '재요청엔 알림 다시 안 보냄')
    assert.equal(events(s, idB).length, 1); assert.equal(ids(s).length, 2)
    // 의도 쓰기(D1) 실패 → 신청은 예전 방식으로 저장(잃지 않음) + 표시, 보정이 판 1(requested)로 올림
    s.db.faults.intent = 1
    const h1 = await c.post(); assert.equal(h1.status, 200); const idC = json(h1).reservation.id
    assert.equal(r2Body(s, idC).rev, undefined); assert.equal(events(s, idC).length, 0); assert.equal(s.r2.m.get(`data/reservations/${idC}.json`).meta.intake, 'pending')
    s.db.faults.intent = 1
    const p1 = await c.admin('PUT', `/api/admin/reservations/${idA}`, { status: 'confirmed' }); assert.equal(p1.status, 500); assert.deepEqual(json(p1), { error: '예약 상태 업데이트 실패' })
    assert.equal(r2Body(s, idA).status, 'pending')
    s.db.faults.batch = 1
    const p2 = await c.admin('PUT', `/api/admin/reservations/${idA}`, { status: 'confirmed' }, { 'Idempotency-Key': 'key-put-commit' }); assert.equal(p2.status, 200)
    assert.equal(r2Body(s, idA).status, 'confirmed'); assert.equal(events(s, idA).length, 1)
    const p3 = await c.admin('PUT', `/api/admin/reservations/${idA}`, { status: 'confirmed' }, { 'Idempotency-Key': 'key-put-commit' }); assert.equal(p3.status, 200)
    assert.deepEqual(events(s, idA).map(e => e.st), ['pending', 'confirmed']); assert.equal(r2Body(s, idA).rev, 2)
    // 동시 변경: 쓰는 순간 다른 쓰기가 끼어들면 덮지 않고 다시 계산(끼어든 변경은 보정 1행)
    s.r2.faults.beforePut = async k => { const b = JSON.parse(s.r2.m.get(k).body); s.r2.m.set(k, { body: JSON.stringify({ ...b, status: 'noshow' }), etag: 'other', uploaded: NOW }) }
    const p4 = await c.admin('PUT', `/api/admin/reservations/${idA}`, { status: 'completed' }); assert.equal(p4.status, 200)
    assert.deepEqual(ev3(s, idA), [[1, 'requested', 'pending'], [2, 'changed', 'confirmed'], [3, 'changed', 'noshow'], [4, 'changed', 'completed']])
    // 버려진 요청: 10분 뒤 보정(칼럼 크론 흐름)이 R2 를 보고 마무리
    s.db.faults.batch = 1; const q1 = await c.admin('PUT', `/api/admin/reservations/${idB}`, { status: 'cancelled' }); assert.equal(q1.status, 200)
    s.r2.faults.put = 1; const q2 = await c.admin('PUT', `/api/admin/reservations/${idC}`, { status: 'cancelled' }); assert.equal(q2.status, 500)
    assert.equal(s.db.sq.prepare("SELECT COUNT(*) n FROM intake_intent WHERE state = 'pending'").get().n, 2)
    tick(11 * 60 * 1000); assert.equal((await cron(c, s)).status, 200)
    assert.equal(s.db.sq.prepare("SELECT COUNT(*) n FROM intake_intent WHERE state = 'pending'").get().n, 0)
    assert.deepEqual(ev3(s, idB), [[1, 'requested', 'pending'], [2, 'cancelled', 'cancelled']], 'R2 반영된 요청은 커밋')
    assert.deepEqual(ev3(s, idC), [[1, 'requested', 'pending']], 'R2 안 바뀐 요청은 취소, D1 장애 때 저장된 신청은 판 1로')
    // 표시만 된 신청을 보정이 먼저 못 봤어도 첫 수정 때 판 1 → 2
    s.db.faults.intent = 1; const idD = json(await c.post()).reservation.id
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${idD}`, { status: 'confirmed' })).status, 200)
    assert.deepEqual(ev3(s, idD), [[1, 'requested', 'pending'], [2, 'changed', 'confirmed']])
    contiguous(s)
    ok('저장 실패·재시도: R2·커밋·의도 실패, 동시 변경, 버려진 요청 모두 본 기록과 이력이 맞고 중복 없음, 재요청엔 알림 재발송 없음, D1 장애에도 신청은 저장 후 보정')
  }

  // 4. 상태값 검증 + 재예약 연결(previousId)
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(31)
    const s = server({ on: true }), c = client(NEW, s)
    const [a, b, d] = [json(await c.post()).reservation.id, json(await c.post()).reservation.id, json(await c.post()).reservation.id]
    for (const bad of ['weird', 'DELETED', 'confirmed ', 'deleted', 'withdrawn', 'requested', 1]) {
      const r = await c.admin('PUT', `/api/admin/reservations/${a}`, { status: bad }); assert.equal(r.status, 400, String(bad)); assert.deepEqual(json(r), { error: '허용되지 않는 상태값입니다' })
    }
    assert.equal(r2Body(s, a).rev, 1); assert.equal(events(s, a).length, 1, '거절된 요청은 기록 없음')
    for (const st of ['confirmed', 'completed', 'noshow', 'cancelled', 'pending']) assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: st })).status, 200)
    assert.deepEqual(events(s, a).map(e => e.status), ['requested', 'changed', 'changed', 'changed', 'cancelled', 'changed'])
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: '', adminMemo: '메모만' })).status, 200, '빈 상태는 상태 변경 없음(기존과 같음)')
    await c.admin('DELETE', `/api/admin/reservations/${d}`)
    const link = (id, prev) => c.admin('PUT', `/api/admin/reservations/${id}`, { previousId: prev })
    for (const [prev, why] of [[b, '자기 자신'], [d, '삭제된 번호'], ['rsv-1700000000000-nope01', '없는 번호'], ['abc', '형식'], [123, '형식']]) {
      const r = await link(b, prev); assert.equal(r.status, 400, why); assert.deepEqual(json(r), { error: '연결할 수 없는 예약번호입니다' })
    }
    const ok1 = await link(b, a); assert.equal(ok1.status, 200); assert.equal(r2Body(s, b).previousId, a); assert.equal(events(s, b).at(-1).previous_id, a)
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${b}`, { status: 'confirmed' })).status, 200); assert.equal(events(s, b).at(-1).previous_id, a, '연결은 유지')
    assert.equal((await link(b, null)).status, 200); assert.equal(r2Body(s, b).previousId, undefined); assert.equal(events(s, b).at(-1).previous_id, null)
    contiguous(s)
    ok('상태값: 허용 5가지만(그 밖 400, 기록 없음), 빈 값은 기존처럼 무시 / 재예약 연결: 선택, 자기·삭제된·없는·형식 틀린 번호는 400, 해제 가능')
  }

  // 5. 삭제 뒤: 되살아남 없음(수정·재삭제·옛 요청 재시도·옛 신청 재요청·복구된 옛 파일·보정), 우회 삭제는 보정이 deleted
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(41)
    const s = server({ on: true }), c = client(NEW, s)
    const a = json(await c.post({}, { 'Idempotency-Key': 'key-create-del' })).reservation.id
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'confirmed' }, { 'Idempotency-Key': 'key-put-old-1' })).status, 200)
    assert.equal((await c.admin('DELETE', `/api/admin/reservations/${a}`, undefined, { 'Idempotency-Key': 'key-del-a-001' })).status, 200)
    assert.equal((await c.admin('DELETE', `/api/admin/reservations/${a}`, undefined, { 'Idempotency-Key': 'key-del-a-001' })).status, 200, '같은 삭제 재시도는 성공')
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'pending' })).status, 404)
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'confirmed' }, { 'Idempotency-Key': 'key-put-old-1' })).status, 404, '옛 요청 재시도도 되살리지 않음')
    assert.deepEqual(json(await c.admin('DELETE', `/api/admin/reservations/${a}?reason=withdrawn`)), { success: true }, '다시 지워도 기존처럼 성공')
    const re = await c.post({}, { 'Idempotency-Key': 'key-create-del' }); assert.equal(re.status, 200); assert.equal(r2Body(s, a), null, '옛 신청 재요청이 파일을 다시 만들지 않음')
    s.r2.m.set(`data/reservations/${a}.json`, { body: JSON.stringify({ id: a, status: 'pending', rev: 2 }), etag: 'old', uploaded: NOW + 5000 }) // 옛 파일이 복구돼 나타남
    tick(10000); await cron(c, s)
    assert.deepEqual(events(s, a).map(e => e.status), ['requested', 'changed', 'deleted'], '보정도 삭제 표시 뒤엔 안 함(철회 재요청도 기록 없음)')
    assert.equal(s.db.sq.prepare('SELECT COUNT(*) n FROM intake_tomb').get().n, 1)
    const b = json(await c.post()).reservation.id; s.r2.m.delete(`data/reservations/${b}.json`)
    await cron(c, s)
    assert.deepEqual(ev3(s, b), [[1, 'requested', 'pending'], [2, 'deleted', 'deleted']])
    contiguous(s)
    ok('삭제: 지우고 삭제 표시, 같은 삭제 재시도·뒤이은 수정·옛 요청 재시도·재삭제·옛 신청 재요청·복구된 옛 파일 어느 것도 되살리지 않음, 우회 삭제도 보정 때 deleted')
  }

  // 6. 신규분부터만·보관 삭제 기본 꺼짐: 켜기 전 예약은 이력·변경분에 안 올라감(일괄 소급 없음), 181일 지나도 지우지 않음
  {
    NOW = RealDate.UTC(2026, 5, 1, 2, 0, 0); seedRandom(51)
    const s = server({ on: true }), c = client(NEW, s)
    const legacy = server(), cl = client(NEW, legacy)
    const L = []; for (let i = 0; i < 3; i++) { const id = json(await cl.post()).reservation.id; L.push(id); s.r2.m.set(`data/reservations/${id}.json`, legacy.r2.m.get(`data/reservations/${id}.json`)) }
    await legacy.settle()
    tick(60000); await cron(c, s)
    assert.equal(seqs(s).length, 0, '켠 직후 보정이 기존 예약을 올리지 않음')
    const before = r2Body(s, L[0])
    const t0 = NOW; const lu = await c.admin('PUT', `/api/admin/reservations/${L[0]}`, { status: 'confirmed' }); assert.equal(lu.status, 200)
    NOW = t0; const lo = await client(NEW, (() => { const o = server(); o.r2.m.set(`data/reservations/${L[0]}.json`, { body: JSON.stringify(before, null, 2), etag: 'x', uploaded: NOW }); return o })()).admin('PUT', `/api/admin/reservations/${L[0]}`, { status: 'confirmed' })
    assert.deepEqual(lu, lo, '켜기 전 예약 수정 응답은 꺼짐 때와 같음'); assert.equal(r2Body(s, L[0]).rev, undefined, '켜기 전 예약엔 판을 붙이지 않음')
    assert.deepEqual(json(await c.admin('DELETE', `/api/admin/reservations/${L[1]}`)), { success: true })
    tick(60000); await cron(c, s)
    assert.equal(seqs(s).length, 0, '켜기 전 예약의 수정·삭제는 변경분에 없음'); assert.equal(s.db.sq.prepare('SELECT COUNT(*) n FROM intake_tomb').get().n, 0)
    const fresh = json(await c.post()).reservation.id
    NOW += 181 * 86400000; await cron(c, s)
    assert.equal(events(s, fresh).length, 1, '보관 기간 미정: 181일 지나도 이력 그대로(기본 꺼짐)')
    // 개발안: BD_INTAKE_RETENTION_DAYS 를 줄 때만 지우고, 마지막 순번 행·삭제 표시는 남김
    const p = server({ on: true, extra: { BD_INTAKE_RETENTION_DAYS: '180' } }), cp = client(NEW, p)
    NOW = RealDate.UTC(2026, 5, 1, 2, 0, 0)
    const o1 = json(await cp.post()).reservation.id, o2 = json(await cp.post()).reservation.id; await cp.admin('DELETE', `/api/admin/reservations/${o2}`)
    NOW += 181 * 86400000; await cron(cp, p)
    assert.deepEqual(seqs(p), [3], '마지막 순번 한 행만 남음'); assert.equal(p.db.sq.prepare('SELECT COUNT(*) n FROM intake_tomb').get().n, 1)
    const n1 = json(await cp.post()).reservation.id; assert.deepEqual(seqs(p), [3, 4], '순번이 1로 돌아가지 않음')
    assert.ok(o1 && n1)
    // 보정 실패 → 비식별 메일 1통(칼럼 응답은 그대로)
    const bad = server({ on: true, mail: true }), cb = client(NEW, bad); bad.db.faults.all = true
    const off = server(), co = client(NEW, off)
    const sent = outbound.length
    const t1 = NOW; const rb = await cron(cb, bad); NOW = t1; const ro = await cron(co, off); assert.deepEqual(rb, ro, '보정 실패에도 칼럼 응답 동일'); assert.equal(off.db.calls.length, 0, '꺼짐이면 D1 안 건드림')
    const mails = outbound.slice(sent).filter(o => o.url.includes('resend')); assert.equal(mails.length, 1)
    const m = JSON.parse(mails[0].body); assert.match(m.subject, /예약 변경 이력/); assert.ok(!/rsv-|가상환자|010-/.test(m.html + m.subject))
    ok('신규분부터만: 켜기 전 예약은 소급·이력·삭제 표시 없음(수정 응답도 꺼짐 때와 같음) / 보관 삭제 기본 꺼짐, 개발안 켜도 순번 유지·삭제 표시 유지 / 보정 실패 메일 비식별')
  }

  // 7. 원내 경로 인증·응답: 토큰 미설정·없음·틀림·관리자 세션 모두 거부, 캐시 금지, 응답 모양·순번·이어받기
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(61)
    const noTok = server({ on: true, feed: true }), cn = client(NEW, noTok)
    const r0 = await cn.req('GET', FEED + '?after=0', { headers: { Authorization: 'Bearer ' + TOKEN } }); assert.equal(r0.status, 403, '토큰 미설정이면 늘 거부'); assert.equal(r0.cache, 'no-store, private')
    const shortTok = server({ on: true, feed: true, token: 'short' }); assert.equal((await client(NEW, shortTok).req('GET', FEED + '?after=0', { headers: { Authorization: 'Bearer short' } })).status, 403, '짧은 토큰은 미설정으로 봄')
    const s = server({ on: true, feed: true, token: TOKEN }), c = client(NEW, s)
    const a = json(await c.post()).reservation.id, b = json(await c.post()).reservation.id
    await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'confirmed' }); await c.admin('DELETE', `/api/admin/reservations/${b}?reason=withdrawn`)
    const deny = [{}, { Authorization: 'Bearer ' + TOKEN.slice(0, -1) + 'x' }, { Authorization: 'Bearer ' + TOKEN + 'x' }, { Authorization: TOKEN }, { Authorization: 'Basic ' + TOKEN }, { 'X-Cron-Secret': CRON }]
    for (const h of deny) { const r = await c.req('GET', FEED + '?after=0', { headers: h }); assert.equal(r.status, 401, JSON.stringify(Object.keys(h))); assert.equal(r.cache, 'no-store, private'); assert.ok(!r.text.includes('rsv-')) }
    const adm = await c.admin('GET', FEED + '?after=0'); assert.equal(adm.status, 401, '관리자 세션으로는 못 읽음'); assert.ok(!adm.text.includes('rsv-'))
    const auth = { Authorization: 'Bearer ' + TOKEN }
    assert.equal((await c.req('POST', FEED, { headers: auth })).status, 405)
    for (const q of ['?after=-1', '?after=abc', '?after=1.5']) assert.equal((await c.req('GET', FEED + q, { headers: auth })).status, 400, q)
    const r1 = await c.req('GET', FEED + '?after=0', { headers: auth }); assert.equal(r1.status, 200); assert.equal(r1.cache, 'no-store, private')
    const p1 = json(r1); assert.deepEqual(Object.keys(p1), ['events', 'next', 'hasMore'])
    assert.deepEqual(p1.events, [{ seq: 1, webReservationId: a, rev: 1, status: 'requested' }, { seq: 2, webReservationId: b, rev: 1, status: 'requested' }, { seq: 3, webReservationId: a, rev: 2, status: 'changed' }, { seq: 4, webReservationId: b, rev: 2, status: 'withdrawn' }])
    assert.equal(p1.next, 4); assert.equal(p1.hasMore, false)
    assert.deepEqual(json(await c.req('GET', FEED, { headers: auth })).events.length, 4, 'after 생략 = 0')
    const pg = json(await c.req('GET', FEED + '?after=1&limit=2', { headers: auth })); assert.deepEqual(pg.events.map(e => e.seq), [2, 3]); assert.equal(pg.next, 3); assert.equal(pg.hasMore, true)
    const end = json(await c.req('GET', FEED + '?after=4', { headers: auth })); assert.deepEqual(end, { events: [], next: 4, hasMore: false }, '새 것 없으면 next 그대로')
    for (const e of p1.events) for (const v of [FAKE.name, FAKE.phone, FAKE.message, 'implant', FAKE.date]) assert.ok(!JSON.stringify(e).includes(v))
    // 경로 응답은 기록(console)을 남기지 않음
    const logs = []; for (const k of Object.keys(realConsole)) console[k] = (...x) => logs.push(x.join(' '))
    await c.req('GET', FEED + '?after=0', { headers: auth }); await c.req('GET', FEED + '?after=0', { headers: { Authorization: 'Bearer wrong' } })
    for (const k of Object.keys(realConsole)) console[k] = () => {}
    assert.equal(logs.length, 0, '경로는 기록 없음')
    const src = await readFile('src/lib/intake-store.ts', 'utf8'); assert.ok(!/console\./.test(src), '이력 코드에 console 기록 없음')
    assert.ok(!/BD_INTAKE_ON|BD_INTAKE_FEED_ON|BD_INTAKE_FEED_TOKEN|BD_INTAKE_RETENTION_DAYS/.test(await readFile('wrangler.jsonc', 'utf8')), '설정 파일에 스위치·토큰 없음(기본 꺼짐)')
    ok('원내 경로: 토큰 미설정·짧음 403, 없음·틀림·형식·크론 비밀값·관리자 세션 401, 모두 no-store·private·자료 없음 / 응답 {events,next,hasMore}·순번 1부터·이어받기·쪽 나눔, 환자 정보 없음, 기록 없음')
  }

  // 8. 복구 절차: 켬 → 끔(기존 동작, 이력 안 씀) → 다시 켬(꺼진 동안 바뀐 상태·삭제를 보정으로 이어 붙임, 순번 이어짐)
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(71)
    const s = server({ on: true, feed: true, token: TOKEN }), c = client(NEW, s), auth = { Authorization: 'Bearer ' + TOKEN }
    const a = json(await c.post()).reservation.id, b = json(await c.post()).reservation.id
    const cur1 = json(await c.req('GET', FEED + '?after=0', { headers: auth })).next; assert.equal(cur1, 2)
    delete s.env.BD_INTAKE_ON; delete s.env.BD_INTAKE_FEED_ON; const calls0 = s.db.calls.length
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'confirmed', adminMemo: '꺼짐' })).status, 200)
    assert.equal((await c.admin('DELETE', `/api/admin/reservations/${b}`)).status, 200)
    const mid = json(await c.post()).reservation.id
    await cron(c, s)
    assert.equal(s.db.calls.length, calls0, '꺼진 동안 이력 D1 무접촉'); assert.notEqual((await c.req('GET', FEED + '?after=0', { headers: auth })).status, 200, '꺼진 동안 경로 없음')
    s.env.BD_INTAKE_ON = '1'; s.env.BD_INTAKE_FEED_ON = '1'
    tick(60000); await cron(c, s)
    const p = json(await c.req('GET', FEED + `?after=${cur1}`, { headers: auth }))
    assert.deepEqual(p.events.map(e => [e.seq, e.webReservationId, e.rev, e.status]), [[3, a, 2, 'changed'], [4, b, 2, 'deleted']], '꺼진 동안 바뀐 상태·삭제가 이어짐, 꺼진 동안 들어온 신청은 신규분 아님')
    assert.equal(events(s, mid).length, 0)
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'completed' })).status, 200)
    assert.deepEqual(ev3(s, a).at(-1), [3, 'changed', 'completed'], '다시 켠 뒤 수정은 판 3')
    await cron(c, s); contiguous(s); assert.equal(seqs(s).length, 5, '보정 반복해도 중복 없음')
    ok('복구: 끄면 기존 동작(이력·경로 무접촉), 다시 켜면 보정이 꺼진 동안의 변경·삭제를 순번 이어서 붙이고 판도 이어짐, 반복 보정에도 중복 없음')
  }

  assert.ok(outbound.every(o => o.url === 'https://api.resend.com/emails'), '외부 요청은 가짜 메일 기록뿐')
  realConsole.log(`intake store: ok (${passed} groups)`)
} finally {
  globalThis.Date = RealDate; Math.random = realRandom; globalThis.fetch = realFetch
  for (const k of Object.keys(realConsole)) console[k] = realConsole[k]
  await rm(temp, { recursive: true, force: true })
}
