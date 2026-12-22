// 홈페이지 신청 → 원내 증분 피드 가상 시험 (BD-WEB-20261222-02)
// 실제 예약·운영 D1/R2·외부 연결 없음. 가짜 R2(메모리)·로컬 sqlite(메모리)·가짜 자료만 쓴다.
// 실행: node scripts/test-intake-feed.mjs
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const RealDate = Date
let NOW = RealDate.UTC(2026, 11, 22, 1, 0, 0)
class FakeDate extends RealDate {
  constructor(...a) { if (a.length === 0) super(NOW); else super(...a) }
  static now() { return NOW }
}
const tick = (ms = 1000) => { NOW += ms }
const ADMIN_SECRET = 'admin-test-secret-' + 'z'.repeat(32)

await mkdir(resolve('.wrangler'), { recursive: true })
const temp = await mkdtemp(join(resolve('.wrangler'), 'intake-feed-test-'))
const realConsole = { log: console.log, warn: console.warn, error: console.error, info: console.info }
const realFetch = globalThis.fetch
const outbound = []
let passed = 0
const ok = (label) => { passed++; realConsole.log('  ✓ ' + label) }

try {
  await build({ stdin: { contents: "export { default as app } from './src/index.tsx'; export { createSessionToken } from './src/lib/security'; export * as F from './src/lib/intake-feed'", resolveDir: process.cwd(), loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'bundle.mjs'), logLevel: 'error' })
  const { app, createSessionToken, F } = await import(pathToFileURL(join(temp, 'bundle.mjs')))
  globalThis.Date = FakeDate
  for (const k of Object.keys(realConsole)) console[k] = () => {}
  // 외부 연결 금지: 어떤 요청이든 기록하고 실패시킨다(메일·덴탈톡 비밀값이 없어 원래 부르지 않아야 한다).
  globalThis.fetch = async (url) => { outbound.push(String(url)); throw new Error('external blocked in test') }

  // ---------- 가짜 R2 · 로컬 D1 ----------
  function fakeR2() {
    const m = new Map()
    return { m,
      async put(k, v) { m.set(k, String(v)) },
      async get(k) { return m.has(k) ? { text: async () => m.get(k), json: async () => JSON.parse(m.get(k)) } : null },
      async delete(k) { m.delete(k) },
      async list({ prefix = '' } = {}) { return { objects: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })), truncated: false } } }
  }
  function localD1() {
    const db = new DatabaseSync(':memory:'); db.exec(F.FEED_SCHEMA)
    return { db, prepare(sql) { let args = []; return { bind(...a) { args = a; return this },
      async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } } },
      async all() { return { results: db.prepare(sql).all(...args).map(r => ({ ...r })) } },
      async first() { const r = db.prepare(sql).get(...args); return r ? { ...r } : null } } } }
  }
  const r2 = fakeR2(), feedDb = localD1()
  const env = { R2: r2, ADMIN_SESSION_SECRET: ADMIN_SECRET } // 메일·덴탈톡·광고 기록 비밀값·바인딩 없음
  const ctx = { waitUntil() {}, passThroughOnException() {} }
  const admin = 'bd_admin_session=' + await createSessionToken(ADMIN_SECRET, 'admin')

  // ---------- 기존 처리기 그대로 호출(가짜 자료) ----------
  const FAKE = [
    { name: '가상환자일', phone: '010-0000-0001', treatment: 'implant', message: '가상 메모 하나' },
    { name: '가상환자이', phone: '010-0000-0002', treatment: 'checkup', message: '' },
    { name: '가상환자삼', phone: '010-0000-0003', treatment: 'other', message: '가상 메모 셋' },
  ]
  async function apply(f, extra = {}) {
    tick()
    const res = await app.request('https://bdbddc.com/api/reservation', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://bdbddc.com' },
      body: JSON.stringify({ ...f, date: '2027-01-05', time: '10:00', privacyConsent: true, sensitiveConsent: true, consentVersion: '2026-09-23', ...extra }) }, env, ctx)
    assert.equal(res.status, 200); return (await res.json()).reservation.id
  }
  async function adminPut(id, body) {
    tick()
    const res = await app.request(`https://bdbddc.com/api/admin/reservations/${id}`, { method: 'PUT', headers: { Cookie: admin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, env, ctx)
    assert.equal(res.status, 200)
  }
  async function adminDelete(id) {
    tick()
    const res = await app.request(`https://bdbddc.com/api/admin/reservations/${id}`, { method: 'DELETE', headers: { Cookie: admin } }, env, ctx)
    assert.equal(res.status, 200)
  }
  // 생산 쪽 훑기: R2 개별 예약 파일 전부 읽기(목록 파일 data/reservations.json 은 제외)
  async function listAll() {
    const out = []
    for (const o of (await r2.list({ prefix: 'data/reservations/' })).objects) if (o.key.endsWith('.json')) out.push(JSON.parse(r2.m.get(o.key)))
    return out
  }
  const scan = async () => { tick(); return F.scanReservations(feedDb, await listAll(), NOW, { complete: true }) }
  const getRes = async id => { const t = r2.m.get(`data/reservations/${id}.json`); return t ? JSON.parse(t) : null }
  const pulls = []
  const pull = async (cursor, limit) => { const req = { cursor, limit }; pulls.push(req); return F.readFeed(feedDb, getRes, req) }
  async function syncClinic(store, limit = 2, { crashBeforeCursorAt = -1 } = {}) {
    let n = 0
    for (;;) {
      const page = await pull(store.cursor, limit)
      if (page.resync) { F.applyResync(store, page); store.cursor = page.cursor; continue }
      F.applyFeed(store, page.items)
      if (n++ === crashBeforeCursorAt) return 'crashed' // 반영 뒤 커서 저장 전에 연결이 끊김
      store.cursor = page.cursor
      if (!page.more) return 'done'
    }
  }
  const view = store => Object.fromEntries([...store.entries].sort().map(([k, v]) => [k, { rev: v.rev, status: v.status, deleted: v.deleted, name: v.request?.name ?? null, previousId: v.previousId ?? null }]))

  // 0. 판정: 기존 { webReservationId, channel, savedAtMs } 만으로는 상태 변화를 구분할 수 없다
  {
    const triple = r => ({ webReservationId: r.id, channel: 'naver', savedAtMs: RealDate.parse(r.createdAt) })
    const base = { id: 'rsv-1766300000000-abc123', createdAt: '2026-12-22T01:00:00.000Z', status: 'pending' }
    const states = [base, { ...base, status: 'confirmed', updatedAt: '2026-12-22T02:00:00.000Z' }, { ...base, status: 'cancelled', updatedAt: '2026-12-22T03:00:00.000Z' }, { ...base, status: 'completed', updatedAt: '2026-12-22T04:00:00.000Z' }]
    const t = states.map(triple)
    for (const x of t.slice(1)) assert.deepEqual(x, t[0], '확정·취소·내원 완료가 모두 같은 세 값')
    // 삭제는 행이 사라질 뿐 → 「삭제됨」과 「아직 안 받음」을 구분할 값이 없다
    const reb = triple({ id: 'rsv-1766300009999-def456', createdAt: '2026-12-22T05:00:00.000Z' })
    assert.ok(!Object.keys(reb).some(k => /prev|status|rev|deleted/i.test(k)), '재예약을 앞 예약과 잇는 값 없음')
    ok('판정: 기존 세 값(webReservationId·channel·savedAtMs)으로는 변경·취소·내원·삭제·재예약을 구분 못 함')
  }

  // 1. 기본 흐름: 기존 처리기로 신청·확정·취소·삭제 → 훑기 → 원내가 커서로 나눠 가져감
  const ids = []
  for (const f of FAKE) ids.push(await apply(f))
  const [A, B, C] = ids
  assert.equal((await scan()).appended, 3)
  const early = F.newClinicStore(); await syncClinic(early) // 삭제 전 상태까지 받은 원내(7번에서 씀)
  const createdOfC = (await F.readFeed(feedDb, getRes, { cursor: 0, limit: 10 })).items.find(i => i.webReservationId === C)
  assert.equal(createdOfC.request.name, '가상환자삼')
  await adminPut(A, { status: 'confirmed' }); await adminPut(B, { status: 'cancelled' }); await adminDelete(C)
  assert.equal((await scan()).appended, 3)
  await adminPut(A, { adminMemo: '가상 메모 수정' }) // 상태는 같고 내용만 바뀜 → changed
  await adminPut(A, { adminMemo: '가상 메모 재수정' }) // 훑기 사이 여러 번 바뀌면 최신 1건으로 합쳐짐
  assert.equal((await scan()).appended, 1)
  assert.equal((await scan()).appended, 0, '같은 목록 다시 훑으면 새 행 없음(멱등)')
  const store = F.newClinicStore(); assert.equal(await syncClinic(store, 2), 'done')
  const final = view(store)
  assert.deepEqual(final[A], { rev: 3, status: 'confirmed', deleted: false, name: '가상환자일', previousId: null })
  assert.deepEqual(final[B], { rev: 2, status: 'cancelled', deleted: false, name: '가상환자이', previousId: null })
  assert.deepEqual(final[C], { rev: 2, status: 'deleted', deleted: true, name: null, previousId: null })
  const all = (await F.readFeed(feedDb, getRes, { cursor: 0, limit: 100 })).items
  assert.deepEqual(all.map(i => i.kind), ['created', 'created', 'created', 'changed', 'cancelled', 'deleted', 'changed'])
  assert.ok(!all.find(i => i.kind === 'deleted').request, '묘비에는 신청 내용 없음')
  ok('기본: 기존 처리기 그대로 두고 훑기로 신청·확정·취소·삭제·내용 수정을 피드로, 원내는 커서로 나눠 가져감(멱등 훑기)')

  // 2. 중복 수신
  {
    const before = JSON.stringify(view(store))
    const r = F.applyFeed(store, all); F.applyFeed(store, all)
    assert.equal(r.applied, 0); assert.equal(r.ignored, all.length)
    assert.equal(JSON.stringify(view(store)), before)
    ok(`중복 수신: 같은 ${all.length}건을 두 번 더 받아도 반영 0건, 결과 동일`)
  }

  // 3. 역순 도착(전체 뒤집기 + 새 묶음 뒤에 옛 묶음)
  {
    const rev = F.newClinicStore(); F.applyFeed(rev, [...all].reverse())
    assert.deepEqual(view(rev), final)
    const late = F.newClinicStore(); F.applyFeed(late, all.slice(3)); F.applyFeed(late, all.slice(0, 3))
    assert.deepEqual(view(late), final, '옛 묶음이 늦게 와도 최신 판 유지')
    ok('역순 도착: 뒤집어 받거나 옛 묶음이 늦게 와도 예약번호별 판(rev)으로 같은 결과')
  }

  // 4. 연결 중단 후 재개(반영 뒤 커서 저장 전에 끊김 → 저장된 커서부터 다시)
  {
    const s = F.newClinicStore()
    assert.equal(await syncClinic(s, 2, { crashBeforeCursorAt: 1 }), 'crashed')
    const saved = s.cursor; assert.ok(saved > 0 && saved < all[all.length - 1].seq)
    assert.equal(await syncClinic(s, 2), 'done')
    assert.deepEqual(view(s), final)
    const s2 = F.newClinicStore(); F.applyFeed(s2, all.slice(0, 1)) // 묶음 일부만 반영하고 끊김(커서 0 그대로)
    await syncClinic(s2, 3); assert.deepEqual(view(s2), final)
    ok('연결 중단 후 재개: 커서 저장 전·묶음 중간에 끊겨도 저장된 커서부터 다시 받아 같은 결과(겹친 건 무시)')
  }

  // 5. 삭제·취소 뒤 과거 기록 재수신 → 되살아나지 않음
  {
    F.applyFeed(store, [createdOfC]) // 삭제된 예약의 첫 기록(신청 내용 포함)이 다시 옴
    assert.deepEqual(view(store)[C], final[C], '삭제 예약 되살아남 없음')
    const oldB = all.find(i => i.webReservationId === B && i.kind === 'created')
    F.applyFeed(store, [{ ...oldB, status: 'pending' }]); assert.equal(store.entries.get(B).status, 'cancelled', '취소가 대기로 돌아가지 않음')
    // 홈페이지 쪽: 지워진 번호의 파일이 다시 나타나도(복구 등) 피드는 새로 만들지 않는다
    r2.m.set(`data/reservations/${C}.json`, JSON.stringify({ id: C, status: 'pending', createdAt: new Date().toISOString(), name: '가상환자삼' }))
    assert.equal((await scan()).appended, 0); r2.m.delete(`data/reservations/${C}.json`)
    assert.equal((await scan()).appended, 0)
    ok('삭제·취소 뒤 옛 기록 재수신: 원내에서 되살아남·되돌아감 없음, 홈페이지에서 같은 번호 재등장도 무시')
  }

  // 6. 목록 읽기 실패(일부만 읽음) → 묘비를 만들지 않는다
  {
    const before = feedDb.db.prepare('SELECT COUNT(*) n FROM intake_feed').get().n
    tick(); await F.scanReservations(feedDb, (await listAll()).filter(r => r.id !== A), NOW, { complete: false })
    assert.equal(feedDb.db.prepare('SELECT COUNT(*) n FROM intake_feed').get().n, before, '불완전 목록으로는 삭제 판정 안 함')
    ok('목록을 끝까지 못 읽었을 때는 「없음 = 삭제」로 보지 않음(멀쩡한 예약이 원내에서 지워지지 않음)')
  }

  // 7. 재예약: 새 번호로 따로 들어옴. 전화번호로 자동 연결하지 않음. 앞 번호 연결은 previousId 가 있을 때만
  {
    const D = await apply({ ...FAKE[1], message: '가상 재신청' }) // B(취소)와 같은 가상 전화번호
    const E = await apply(FAKE[0])
    const eFile = JSON.parse(r2.m.get(`data/reservations/${E}.json`)); eFile.previousId = A; eFile.updatedAt = new Date().toISOString()
    r2.m.set(`data/reservations/${E}.json`, JSON.stringify(eFile)) // 관리자가 앞 예약을 지정했다고 가정(지금 화면엔 이 기능 없음)
    await scan(); await syncClinic(store)
    assert.equal(store.entries.get(D).previousId, undefined, '같은 전화번호여도 자동 연결 없음')
    assert.equal(store.entries.get(D).status, 'pending'); assert.equal(store.entries.get(B).status, 'cancelled', '앞 예약은 그대로')
    assert.equal(store.entries.get(E).previousId, A)
    ok('재예약: 새 번호로 별도 신청, 전화번호 자동 연결 없음, previousId 가 있을 때만 앞 예약과 이어짐')
  }

  // 8. 시각이 아닌 판(rev)으로 순서: 서버 시계가 뒤로 가도 최신 변경이 이김
  {
    await adminPut(A, { status: 'completed' }); await scan()
    NOW -= 60_000; await adminPut(A, { status: 'noshow' }); await scan(); NOW += 120_000
    const items = (await F.readFeed(feedDb, getRes, { cursor: 0, limit: 500 })).items.filter(i => i.webReservationId === A)
    const last2 = items.slice(-2)
    assert.ok(last2[1].atMs < last2[0].atMs && last2[1].rev > last2[0].rev, '시각은 거꾸로, 판은 증가')
    const s = F.newClinicStore(); F.applyFeed(s, [...items].reverse()); assert.equal(s.entries.get(A).status, 'noshow')
    ok('순서는 판(rev)으로: 시계가 뒤로 가 수정 시각이 역전돼도 마지막 변경(노쇼)이 반영됨 — 시각만으로는 틀림')
  }

  // 9. 정리(compact) 뒤 오래된 커서 → resync(현재 목록)로 복구, 삭제 반영·되살아남 없음
  {
    tick(); const c = await F.compactFeed(feedDb, NOW, 0)
    assert.ok(c.floor > 0 && c.removed > 0)
    assert.equal(early.cursor, 3); assert.equal(early.entries.get(C).deleted, false, '정리 전 삭제를 못 받은 원내')
    await syncClinic(early)
    assert.equal(early.entries.get(C).deleted, true, 'resync 로 삭제 반영')
    await syncClinic(store); assert.deepEqual(view(early), Object.fromEntries(Object.entries(view(store)).filter(([k]) => k !== C).concat([[C, view(early)[C]]])), '정리 뒤에도 꾸준히 받은 원내와 같은 상태')
    F.applyFeed(early, [createdOfC]); assert.equal(early.entries.get(C).deleted, true, 'resync 뒤 옛 기록 재수신도 무시')
    const fresh = F.newClinicStore(); await syncClinic(fresh)
    assert.ok(!fresh.entries.has(C), '새 원내는 지워진 예약을 아예 받지 않음')
    const up = F.newClinicStore(); await syncClinic(up, 2); assert.equal(up.cursor, early.cursor)
    ok(`정리: 옛 판 ${c.removed}건 삭제·보존 지난 묘비 제거, 그보다 앞 커서는 resync 로 복구(삭제 반영, 되살아남 없음)`)
  }

  // 10. 방향·저장 내용 점검
  {
    assert.ok(pulls.length > 0 && pulls.every(p => Object.keys(p).sort().join() === 'cursor,limit'), '원내 → 홈페이지: 커서·개수만')
    const dump = JSON.stringify([feedDb.db.prepare('SELECT * FROM intake_state').all(), feedDb.db.prepare('SELECT * FROM intake_feed').all()])
    for (const f of FAKE) for (const v of [f.name, f.phone, f.message].filter(Boolean)) assert.ok(!dump.includes(v), '피드 저장소에 환자 정보 없음')
    const items = (await F.readFeed(feedDb, getRes, { cursor: 0, limit: 500 })).items
    assert.ok(items.every(i => !('channel' in i)), '광고 매체 없음(내보내기 차단 유지)')
    assert.ok(items.every(i => !i.request || Object.keys(i.request).sort().join() === 'date,message,name,phone,time,treatment'), '신청 내용은 지금 메일·덴탈톡이 받는 항목 범위')
    for (const p of ['/api/intake/feed', '/api/admin/intake/feed', '/api/admin/journey/export-preview'])
      assert.equal((await app.request('https://bdbddc.com' + p, { method: 'POST' }, env, ctx)).status, 404, p + ' 경로 없음')
    const index = await readFile('src/index.tsx', 'utf8'); assert.ok(!index.includes('intake-feed'), '앱에 연결 안 됨')
    assert.deepEqual(outbound, [], '외부 연결 0건')
    ok('방향·저장: 원내는 커서·개수만 보냄, 피드 저장소에 환자 정보 없음, 매체 없음, 피드·내보내기 경로 없음, 외부 연결 0')
  }
  realConsole.log(`intake feed: ok (${passed} groups)`)
} finally {
  globalThis.Date = RealDate; globalThis.fetch = realFetch
  for (const k of Object.keys(realConsole)) console[k] = realConsole[k]
  await rm(temp, { recursive: true, force: true })
}
