// 예약 변경 이력(의도 먼저·조건부 쓰기·멱등 재시도·주기 정리) 처리기 통합 시험 — BD-WEB-20261222 결정 반영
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
      async get(k) { const v = m.get(k); return v ? { etag: v.etag, uploaded: new RealDate(v.uploaded), text: async () => v.body, json: async () => JSON.parse(v.body) } : null },
      async put(k, body, o = {}) {
        if (faults.beforePut) { const f = faults.beforePut; faults.beforePut = null; await f(k) }
        if (faults.put > 0 && k.startsWith('data/reservations/')) { faults.put--; throw new Error('r2 put fail') }
        const cur = m.get(k)
        if (o.onlyIf?.etagMatches && (!cur || cur.etag !== o.onlyIf.etagMatches)) return null
        m.set(k, { body: String(body), etag: 'e' + (++n), uploaded: NOW }); return { key: k }
      },
      async delete(k) { if (faults.del > 0) { faults.del--; throw new Error('r2 del fail') } m.delete(k) },
      async list({ prefix = '', cursor } = {}) { return { objects: [...m.keys()].filter(k => k.startsWith(prefix)).sort().map(key => ({ key, uploaded: new RealDate(m.get(key).uploaded) })), truncated: false } } }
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
  function server({ on = false, feed = false, mail = false } = {}) {
    const r2 = fakeR2(), db = fakeD1(), pending = []
    const env = { R2: r2, DB: db, ADMIN_SESSION_SECRET: ADMIN_SECRET, CRON_SECRET: CRON, ...(on ? { BD_INTAKE_ON: '1' } : {}), ...(feed ? { BD_INTAKE_FEED_ON: '1' } : {}), ...(mail ? { RESEND_API_KEY: 'test-key', NOTIFICATION_EMAIL: 'owner@example.test' } : {}) }
    return { r2, db, env, pending, ctx: { waitUntil: p => pending.push(p), passThroughOnException() {} }, async settle() { while (pending.length) await Promise.allSettled(pending.splice(0)) } }
  }
  const tick = (ms = 1000) => { NOW += ms }
  const BODY = (x = {}) => JSON.stringify({ ...FAKE, privacyConsent: true, sensitiveConsent: true, consentVersion: '2026-09-23', ...x })
  const ids = s => [...s.r2.m.keys()].filter(k => /^data\/reservations\/rsv-/.test(k)).map(k => k.slice(18, -5))
  const r2Body = (s, id) => { const v = s.r2.m.get(`data/reservations/${id}.json`); return v ? JSON.parse(v.body) : null }
  const events = (s, id) => s.db.sq.prepare('SELECT rev, kind, status, previous_id FROM intake_events WHERE reservation_id = ? ORDER BY seq').all(id).map(r => ({ ...r }))
  function client(mod, s) {
    let cookie
    const req = async (method, path, { body, headers = {} } = {}) => {
      tick()
      const res = await mod.app.request('https://bdbddc.com' + path, { method, headers: { 'Content-Type': 'application/json', Origin: 'https://bdbddc.com', ...headers }, body }, s.env, s.ctx)
      return { status: res.status, type: res.headers.get('content-type'), text: await res.text() }
    }
    return { req,
      async admin(method, path, body, headers = {}) { cookie ||= 'bd_admin_session=' + await mod.createSessionToken(ADMIN_SECRET, 'admin'); return req(method, path, { body: body === undefined ? undefined : JSON.stringify(body), headers: { Cookie: cookie, ...headers } }) },
      post: (x, headers) => req('POST', '/api/reservation', { body: BODY(x), headers }) }
  }
  const json = r => JSON.parse(r.text)

  // 1. 스위치 꺼짐: 기준 코드와 응답·저장 내용·외부 요청이 완전히 같다
  {
    async function script(mod, opts) {
      NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(7); outbound.length = 0
      const s = server(opts), c = client(mod, s), out = []
      s.r2.m.set('data/columns.json', { body: JSON.stringify([{ slug: 'v', status: 'published', createdAt: new Date(NOW).toISOString() }]), etag: 'c', uploaded: NOW })
      const a = await c.post(); out.push(a); const id = json(a).reservation.id
      out.push(await c.post({ phone: '123' }))
      const b = await c.post(); out.push(b); const id2 = json(b).reservation.id
      out.push(await c.admin('GET', '/api/admin/reservations'))
      out.push(await c.admin('PUT', `/api/admin/reservations/${id}`, { status: 'confirmed', adminMemo: '가상' }))
      out.push(await c.admin('PUT', `/api/admin/reservations/${id}`, { status: 'weird' }))
      out.push(await c.admin('PUT', `/api/admin/reservations/${id2}`, { previousId: id }))
      out.push(await c.admin('DELETE', `/api/admin/reservations/${id}`))
      out.push(await c.admin('PUT', `/api/admin/reservations/${id}`, { status: 'confirmed' }))
      out.push(await c.req('GET', '/api/intake/feed?cursor=0')); out.push(await c.req('POST', '/api/intake/feed'))
      out.push(await c.req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } })); await s.settle()
      return { out, r2: [...s.r2.m].map(([k, v]) => [k, v.body]), outbound: [...outbound], d1: s.db.calls.filter(q => /intake/.test(q)).length }
    }
    const before = await script(OLD, {}), after = await script(NEW, {})
    assert.deepEqual(after.out, before.out, '응답(상태·형식·본문) 동일'); assert.deepEqual(after.r2, before.r2, 'R2 저장 내용 동일'); assert.deepEqual(after.outbound, before.outbound)
    assert.equal(after.d1, 0, '꺼짐이면 이력 테이블을 건드리지 않음')
    ok(`스위치 꺼짐 동일성: 신청·잘못된 신청·목록·수정·이상한 상태·연결·삭제·삭제 뒤 수정·피드 경로·칼럼 크론 ${before.out.length}개 응답과 R2·외부 요청이 처리기 변경 전과 똑같음`)
  }

  // 2. 켜짐 기본: 신청·수정·삭제가 의도→조건부 쓰기→커밋, 응답 모양은 그대로, D1 에 환자 정보·광고 매체 없음
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(11)
    const s = server({ on: true }), c = client(NEW, s)
    const a = await c.post({ bdJourney: { channel: 'naver', at: NOW } }); assert.equal(a.status, 200)
    const ra = json(a).reservation; assert.deepEqual(Object.keys(ra).sort(), ['date', 'id', 'name', 'time', 'treatment'])
    assert.equal(r2Body(s, ra.id).rev, 1); assert.deepEqual(events(s, ra.id), [{ rev: 1, kind: 'create', status: 'pending', previous_id: null }])
    assert.equal(json(await c.admin('GET', '/api/admin/reservations')).length, 1)
    const u = await c.admin('PUT', `/api/admin/reservations/${ra.id}`, { status: 'confirmed', adminMemo: '가상 메모 수정' }); assert.equal(u.status, 200)
    assert.equal(json(u).success, true); assert.equal(json(u).reservation.rev, 2)
    const d = await c.admin('DELETE', `/api/admin/reservations/${ra.id}`); assert.deepEqual(json(d), { success: true })
    assert.equal(r2Body(s, ra.id), null); assert.deepEqual(events(s, ra.id).map(e => e.kind), ['create', 'update', 'delete'])
    assert.equal(s.db.sq.prepare("SELECT COUNT(*) n FROM intake_intent WHERE state <> 'committed'").get().n, 0)
    const dump = JSON.stringify(['intake_intent', 'intake_events', 'intake_tomb', 'intake_meta'].map(t => s.db.sq.prepare(`SELECT * FROM ${t}`).all()))
    for (const v of [FAKE.name, FAKE.phone, FAKE.message, '임플란트', 'naver', '가상 메모 수정', FAKE.date]) assert.ok(!dump.includes(v), 'D1 이력에 없음: ' + v)
    ok('켜짐: 신청·수정·삭제가 이력 1행씩(판 1→2→3), 응답 모양 그대로, D1 이력에 이름·연락처·내용·메모·희망일·광고 매체 없음')
  }

  // 3. 실패·재시도: 단계마다 끊긴 뒤 같은 요청번호 재시도 → 본 기록·이력 각 1번, 알림은 처음 성공 때만
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(21)
    const s = server({ on: true, mail: true }), c = client(NEW, s)
    const mails = () => outbound.filter(o => o.url.includes('resend')).length
    // R2 쓰기 실패 → 503(기존과 같은 문구), 같은 키로 재시도 → 같은 번호로 1건
    s.r2.faults.put = 1; const m0 = mails()
    const f1 = await c.post({}, { 'Idempotency-Key': 'key-r2-fail-01' }); assert.equal(f1.status, 503); assert.equal(ids(s).length, 0); assert.equal(mails(), m0, '실패엔 알림 없음')
    const f2 = await c.post({}, { 'Idempotency-Key': 'key-r2-fail-01' }); assert.equal(f2.status, 200); const idA = json(f2).reservation.id
    assert.equal(mails(), m0 + 1, '성공 때 알림 1번')
    const f3 = await c.post({}, { 'Idempotency-Key': 'key-r2-fail-01' }); assert.equal(f3.text, f2.text, '재요청은 같은 응답'); assert.equal(mails(), m0 + 1, '재요청엔 알림 다시 안 보냄')
    assert.equal(ids(s).length, 1); assert.equal(events(s, idA).length, 1)
    // 커밋 실패 → 본 기록은 저장돼 200, 같은 키 재요청으로 이력 커밋(중복 없음)
    s.db.faults.batch = 1; const m1 = mails()
    const g1 = await c.post({}, { 'Idempotency-Key': 'key-commit-fail' }); assert.equal(g1.status, 200); const idB = json(g1).reservation.id
    assert.equal(events(s, idB).length, 0); assert.equal(r2Body(s, idB).rev, 1); assert.equal(mails(), m1 + 1)
    const g2 = await c.post({}, { 'Idempotency-Key': 'key-commit-fail' }); assert.equal(g2.text, g1.text); assert.equal(mails(), m1 + 1, '재요청엔 알림 다시 안 보냄')
    assert.equal(events(s, idB).length, 1); assert.equal(ids(s).length, 2)
    // 의도 쓰기(D1) 실패 → 신청은 예전 방식으로 저장(잃지 않음), 이력은 주기 정리의 재조정이 채움
    s.db.faults.intent = 1
    const h1 = await c.post(); assert.equal(h1.status, 200); const idC = json(h1).reservation.id
    assert.equal(r2Body(s, idC).rev, undefined); assert.equal(events(s, idC).length, 0)
    // 관리자 수정: 의도 실패 → 기존 500 문구, R2 그대로 / 커밋 실패 → 200(본 기록 반영), 같은 키 재시도로 이력 1번
    s.db.faults.intent = 1
    const p1 = await c.admin('PUT', `/api/admin/reservations/${idA}`, { status: 'confirmed' }); assert.equal(p1.status, 500); assert.deepEqual(json(p1), { error: '예약 상태 업데이트 실패' })
    assert.equal(r2Body(s, idA).status, 'pending')
    s.db.faults.batch = 1
    const p2 = await c.admin('PUT', `/api/admin/reservations/${idA}`, { status: 'confirmed' }, { 'Idempotency-Key': 'key-put-commit' }); assert.equal(p2.status, 200)
    assert.equal(r2Body(s, idA).status, 'confirmed'); assert.equal(events(s, idA).length, 1)
    const p3 = await c.admin('PUT', `/api/admin/reservations/${idA}`, { status: 'confirmed' }, { 'Idempotency-Key': 'key-put-commit' }); assert.equal(p3.status, 200)
    assert.deepEqual(events(s, idA).map(e => e.status), ['pending', 'confirmed']); assert.equal(r2Body(s, idA).rev, 2)
    // 동시 변경: 쓰는 순간 다른 쓰기가 끼어들면 덮지 않고 다시 계산(끼어든 변경은 재조정 1행)
    s.r2.faults.beforePut = async k => { const b = JSON.parse(s.r2.m.get(k).body); s.r2.m.set(k, { body: JSON.stringify({ ...b, rev: 3, status: 'noshow' }), etag: 'other', uploaded: NOW }) }
    const p4 = await c.admin('PUT', `/api/admin/reservations/${idA}`, { status: 'completed' }); assert.equal(p4.status, 200)
    assert.deepEqual(events(s, idA).map(e => [e.rev, e.kind, e.status]), [[1, 'create', 'pending'], [2, 'update', 'confirmed'], [3, 'reconciled', 'noshow'], [4, 'update', 'completed']])
    // 버려진 요청(재시도 없음): 10분 뒤 주기 정리가 R2 를 보고 마무리 — 칼럼 크론 흐름에서
    s.db.faults.batch = 1; const q1 = await c.admin('PUT', `/api/admin/reservations/${idB}`, { status: 'cancelled' }); assert.equal(q1.status, 200)
    s.r2.faults.put = 1; const q2 = await c.admin('PUT', `/api/admin/reservations/${idC}`, { status: 'cancelled' }); assert.equal(q2.status, 500)
    assert.equal(s.db.sq.prepare("SELECT COUNT(*) n FROM intake_intent WHERE state = 'pending'").get().n, 2)
    s.r2.m.set('data/columns.json', { body: JSON.stringify([{ slug: 'v', status: 'published', createdAt: new Date(NOW).toISOString() }]), etag: 'c', uploaded: NOW })
    tick(11 * 60 * 1000); const cr = await c.req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } }); assert.equal(cr.status, 200); await s.settle()
    assert.equal(s.db.sq.prepare("SELECT COUNT(*) n FROM intake_intent WHERE state = 'pending'").get().n, 0)
    assert.deepEqual(events(s, idB).map(e => e.status), ['pending', 'cancelled'], 'R2 반영된 요청은 커밋')
    assert.deepEqual(events(s, idC).map(e => [e.rev, e.kind, e.status]), [[0, 'reconciled', 'pending']], 'R2 안 바뀐 요청은 취소, D1 장애 때 저장된 신청은 재조정 1행')
    ok('실패·재시도: R2·커밋·의도 실패, 동시 변경, 버려진 요청 모두 본 기록과 이력이 맞고 중복 없음, 재요청엔 알림 재발송 없음, D1 장애에도 신청은 저장')
  }

  // 4. 상태값 검증 + 재예약 연결(previousId)
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(31)
    const s = server({ on: true }), c = client(NEW, s)
    const [a, b, d] = [json(await c.post()).reservation.id, json(await c.post()).reservation.id, json(await c.post()).reservation.id]
    for (const bad of ['weird', 'DELETED', 'confirmed ', 'deleted', 1]) {
      const r = await c.admin('PUT', `/api/admin/reservations/${a}`, { status: bad }); assert.equal(r.status, 400, String(bad)); assert.deepEqual(json(r), { error: '허용되지 않는 상태값입니다' })
    }
    assert.equal(r2Body(s, a).rev, 1); assert.equal(events(s, a).length, 1, '거절된 요청은 기록 없음')
    for (const st of ['confirmed', 'completed', 'noshow', 'cancelled', 'pending']) assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: st })).status, 200)
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: '', adminMemo: '메모만' })).status, 200, '빈 상태는 상태 변경 없음(기존과 같음)')
    await c.admin('DELETE', `/api/admin/reservations/${d}`)
    const link = (id, prev) => c.admin('PUT', `/api/admin/reservations/${id}`, { previousId: prev })
    for (const [prev, why] of [[b, '자기 자신'], [d, '삭제된 번호'], ['rsv-1700000000000-nope01', '없는 번호'], ['abc', '형식'], [123, '형식']]) {
      const r = await link(b, prev); assert.equal(r.status, 400, why); assert.deepEqual(json(r), { error: '연결할 수 없는 예약번호입니다' })
    }
    const ok1 = await link(b, a); assert.equal(ok1.status, 200); assert.equal(r2Body(s, b).previousId, a); assert.equal(events(s, b).at(-1).previous_id, a)
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${b}`, { status: 'confirmed' })).status, 200); assert.equal(events(s, b).at(-1).previous_id, a, '연결은 유지')
    assert.equal((await link(b, null)).status, 200); assert.equal(r2Body(s, b).previousId, undefined); assert.equal(events(s, b).at(-1).previous_id, null)
    ok('상태값: 허용 5가지만(그 밖 400, 기록 없음), 빈 값은 기존처럼 무시 / 재예약 연결: 선택, 자기·삭제된·없는·형식 틀린 번호는 400, 해제 가능')
  }

  // 5. 삭제 뒤: 되살아남 없음(수정·재삭제·옛 요청 재시도·복구된 옛 파일·재조정)
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(41)
    const s = server({ on: true }), c = client(NEW, s)
    const a = json(await c.post({}, { 'Idempotency-Key': 'key-create-del' })).reservation.id
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'confirmed' }, { 'Idempotency-Key': 'key-put-old-1' })).status, 200)
    assert.equal((await c.admin('DELETE', `/api/admin/reservations/${a}`)).status, 200)
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'pending' })).status, 404)
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${a}`, { status: 'confirmed' }, { 'Idempotency-Key': 'key-put-old-1' })).status, 404, '옛 요청 재시도도 되살리지 않음')
    assert.deepEqual(json(await c.admin('DELETE', `/api/admin/reservations/${a}`)), { success: true }, '다시 지워도 기존처럼 성공')
    const re = await c.post({}, { 'Idempotency-Key': 'key-create-del' }); assert.equal(re.status, 200); assert.equal(r2Body(s, a), null, '옛 신청 재요청이 파일을 다시 만들지 않음')
    s.r2.m.set(`data/reservations/${a}.json`, { body: JSON.stringify({ id: a, status: 'pending', rev: 2 }), etag: 'old', uploaded: NOW }) // 옛 파일이 복구돼 나타남
    s.r2.m.set('data/columns.json', { body: JSON.stringify([{ slug: 'v', status: 'published', createdAt: new Date(NOW).toISOString() }]), etag: 'c', uploaded: NOW })
    await c.req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } }); await s.settle()
    assert.deepEqual(events(s, a).map(e => e.kind), ['create', 'update', 'delete'], '재조정도 삭제 표시 뒤엔 안 함')
    assert.equal(s.db.sq.prepare('SELECT COUNT(*) n FROM intake_tomb').get().n, 1)
    // 이력 없이 R2 에서 사라진 예약(우회 삭제) → 정리 때 삭제 표시
    const b = json(await c.post()).reservation.id; s.r2.m.delete(`data/reservations/${b}.json`)
    await c.req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } }); await s.settle()
    assert.deepEqual(events(s, b).map(e => e.kind), ['create', 'delete'])
    ok('삭제: 지우고 삭제 표시, 뒤이은 수정·옛 요청 재시도·재삭제·옛 신청 재요청·복구된 옛 파일 어느 것도 되살리지 않음, 우회 삭제도 정리 때 표시')
  }

  // 6. 180일 정리: 기존 만료 정리 흐름(칼럼 크론 waitUntil)에서, 칼럼 응답은 그대로. 원내 피드 커서는 resync
  {
    NOW = RealDate.UTC(2026, 5, 1, 2, 0, 0); seedRandom(51)
    const s = server({ on: true }), c = client(NEW, s)
    const old1 = json(await c.post()).reservation.id, old2 = json(await c.post()).reservation.id
    await c.admin('PUT', `/api/admin/reservations/${old1}`, { status: 'confirmed' }); await c.admin('DELETE', `/api/admin/reservations/${old2}`)
    const early = await S.readIntakeEvents(s.db, 0, 2); assert.equal(early.items.length, 2); assert.equal(early.more, true)
    NOW += 181 * 86400000
    const fresh = json(await c.post()).reservation.id
    s.r2.m.set('data/columns.json', { body: JSON.stringify([{ slug: 'v', status: 'published', createdAt: new Date(NOW).toISOString() }]), etag: 'c', uploaded: NOW })
    const off = server(); off.r2.m.set('data/columns.json', s.r2.m.get('data/columns.json'))
    await s.settle()
    const resOn = await c.req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } })
    const resOff = await client(NEW, off).req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } })
    assert.deepEqual(resOn, resOff, '칼럼 응답 동일'); assert.equal(s.pending.length, 1, '정리는 waitUntil 하나로'); await s.settle(); await off.settle()
    assert.equal(off.db.calls.length, 0, '꺼짐이면 D1 안 건드림')
    assert.deepEqual(events(s, old1), [], '180일 지난 이력 삭제'); assert.equal(s.db.sq.prepare('SELECT COUNT(*) n FROM intake_tomb').get().n, 0, '180일 지난 삭제 표시 삭제')
    assert.equal(s.db.sq.prepare('SELECT COUNT(*) n FROM intake_intent WHERE at < ?').get(NOW - 180 * 86400000).n, 0, '180일 지난 요청 기록 삭제')
    assert.equal(events(s, fresh).length, 1, '최근 것은 남음')
    assert.equal(events(s, old1).length, 0, '180일 넘게 손대지 않은 예약은 재조정으로 다시 올리지 않음')
    const page = await S.readIntakeEvents(s.db, early.cursor, 50); assert.equal(page.resync, true, '정리된 구간보다 앞 커서는 resync')
    assert.deepEqual(page.items.map(i => i.webReservationId), [fresh])
    assert.deepEqual(Object.keys(page.items[0]).sort(), ['atMs', 'kind', 'rev', 'seq', 'status', 'webReservationId'], '피드 항목에 환자 정보·매체 없음')
    const next = await S.readIntakeEvents(s.db, page.cursor, 50); assert.equal(next.items.length, 0); assert.ok(!next.resync)
    // 정리 실패 → 비식별 메일 1통
    const bad = server({ on: true, mail: true }); bad.r2.m.set('data/columns.json', s.r2.m.get('data/columns.json')); bad.db.faults.all = true
    const before = outbound.length
    const rb = await client(NEW, bad).req('POST', '/api/cron/publish-column', { headers: { 'X-Cron-Secret': CRON } }); await bad.settle()
    assert.deepEqual(rb, resOff, '정리 실패에도 칼럼 응답 동일')
    const mails = outbound.slice(before).filter(o => o.url.includes('resend')); assert.equal(mails.length, 1)
    const m = JSON.parse(mails[0].body); assert.match(m.subject, /예약 변경 이력 정리 실패/); assert.ok(!/rsv-|가상환자|010-/.test(m.html + m.subject))
    ok('180일 정리: 이력·요청 기록·삭제 표시를 칼럼 크론 흐름에서 지움(응답 불변·꺼짐이면 D1 무접촉), 오래된 커서는 resync, 실패 시 비식별 메일 1통')
  }

  // 7. 원내 피드 경로: 스위치 꺼짐(기본) = 경로 없던 때와 같음, 켜도 인증 미정이라 403(자료 없음). 기존 예약(스위치 전) 첫 수정
  {
    NOW = RealDate.UTC(2026, 11, 22, 2, 0, 0); seedRandom(61)
    const sOn = server({ on: true, feed: true }), c = client(NEW, sOn)
    const legacy = server(), cl = client(NEW, legacy)
    const id = json(await cl.post()).reservation.id // 스위치 꺼짐 때 만든 예약(판 없음)
    sOn.r2.m.set(`data/reservations/${id}.json`, legacy.r2.m.get(`data/reservations/${id}.json`))
    for (const [m, p] of [['GET', '/api/intake/feed?cursor=0'], ['POST', '/api/intake/feed']]) {
      const r = await c.req(m, p); assert.equal(r.status, 403); assert.deepEqual(json(r), { ok: false, error: 'auth-not-configured' }); assert.ok(!r.text.includes('rsv-'))
    }
    assert.equal((await c.admin('PUT', `/api/admin/reservations/${id}`, { status: 'confirmed' })).status, 200)
    assert.deepEqual(events(sOn, id).map(e => [e.rev, e.kind, e.status]), [[0, 'reconciled', 'pending'], [1, 'update', 'confirmed']], '기존 예약은 첫 수정 때 기준 1행 + 변경')
    const index = await readFile('src/index.tsx', 'utf8')
    assert.ok(!/BD_INTAKE_ON\s*[:=]|BD_INTAKE_FEED_ON\s*[:=]/.test(await readFile('wrangler.jsonc', 'utf8')), '설정 파일에 스위치 없음(기본 꺼짐)')
    assert.ok(index.includes('registerIntakeFeed(app)'))
    ok('피드 경로: 꺼짐이면 이전과 같음(1번 시험), 켜도 인증 미정이라 403·자료 없음 / 스위치 전 예약은 첫 수정 때 기준 1행 뒤 이어짐')
  }

  assert.ok(outbound.every(o => o.url === 'https://api.resend.com/emails'), '외부 요청은 가짜 메일 기록뿐')
  realConsole.log(`intake store: ok (${passed} groups)`)
} finally {
  globalThis.Date = RealDate; Math.random = realRandom; globalThis.fetch = realFetch
  for (const k of Object.keys(realConsole)) console[k] = realConsole[k]
  await rm(temp, { recursive: true, force: true })
}
