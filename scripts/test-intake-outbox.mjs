// BD-WEB-20261222-03 가상 시험: 목록 스냅샷(a) vs 변경 시점 이력(b), 본 기록(R2)·이력(D1) 원자성
// 가상 번호·판·상태·가상 칸만. 실자료·운영 D1/R2·외부 연결 없음. 실행: node scripts/test-intake-outbox.mjs
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

await mkdir(resolve('.wrangler'), { recursive: true })
const temp = await mkdtemp(join(resolve('.wrangler'), 'intake-outbox-test-'))
const realFetch = globalThis.fetch
const outbound = []
let passed = 0
const ok = l => { passed++; console.log('  ✓ ' + l) }
let NOW = Date.UTC(2026, 11, 22, 3, 0, 0)
const tick = () => (NOW += 1000)

try {
  await build({ stdin: { contents: "export * as O from './src/lib/intake-outbox'; export * as F from './src/lib/intake-feed'", resolveDir: process.cwd(), loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'b.mjs'), logLevel: 'error' })
  const { O, F } = await import(pathToFileURL(join(temp, 'b.mjs')))
  globalThis.fetch = async u => { outbound.push(String(u)); throw new Error('blocked') }

  // ---------- 가짜 R2(etag·조건부 쓰기·장애 주입) / 로컬 D1(batch=트랜잭션·장애 주입) ----------
  function world() {
    const faults = { r2Put: 0, r2Delete: 0, dbBatch: 0, dbIntent: 0 }
    const m = new Map(); let etagN = 0
    const r2 = { m,
      async get(k) { const v = m.get(k); return v ? { etag: v.etag, json: async () => JSON.parse(v.body) } : null },
      async put(k, body, o = {}) {
        if (faults.r2Put > 0) { faults.r2Put--; throw new Error('r2 put fail') }
        const cur = m.get(k)
        if (o.onlyIf?.absent && cur) return null
        if (o.onlyIf?.etagMatches && (!cur || cur.etag !== o.onlyIf.etagMatches)) return null
        m.set(k, { body, etag: 'e' + (++etagN) }); return {}
      },
      async delete(k) { if (faults.r2Delete > 0) { faults.r2Delete--; throw new Error('r2 delete fail') } m.delete(k) } }
    const sq = new DatabaseSync(':memory:'); sq.exec(O.OUTBOX_SCHEMA)
    const stmt = sql => { let a = []; const s = { sql, bind(...x) { a = x; return s }, args: () => a,
      async run() { if (faults.dbIntent > 0 && /^INSERT INTO intake_intent/.test(sql)) { faults.dbIntent--; throw new Error('d1 fail') } const r = sq.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } } },
      async all() { return { results: sq.prepare(sql).all(...a).map(r => ({ ...r })) } },
      async first() { const r = sq.prepare(sql).get(...a); return r ? { ...r } : null } }; return s }
    const db = { sq, prepare: stmt,
      async batch(list) {
        if (faults.dbBatch > 0) { faults.dbBatch--; throw new Error('d1 batch fail') }
        sq.exec('BEGIN'); try { for (const s of list) sq.prepare(s.sql).run(...s.args()); sq.exec('COMMIT') } catch (e) { sq.exec('ROLLBACK'); throw e }
      } }
    return { r2, db, faults, env: { r2, db } }
  }
  const ID = n => `rsv-17000000000${String(n).padStart(2, '0')}-v${String(n).padStart(4, '0')}`
  const events = (w, id) => w.db.sq.prepare('SELECT rev, kind, status, slot FROM intake_events WHERE reservation_id = ? ORDER BY seq').all(id).map(r => ({ ...r }))
  const r2State = async (w, id) => { const o = await w.r2.get(O.keyOf(id)); return o ? await o.json() : null }
  const op = (w, o) => { tick(); return O.recordOp(w.env, o, NOW) }
  const call = async (w, o) => { try { return await op(w, o) } catch (e) { return { thrown: String(e.message) } } }

  // (a) 스냅샷 방식: 주기마다 목록 전체를 읽어 직전 목록과 비교
  function poller() {
    let last = new Map(); const seen = []
    return { seen, async poll(w) {
      const now = new Map()
      for (const [k, v] of w.r2.m) { const b = JSON.parse(v.body); now.set(b.id, b) }
      for (const [id, b] of now) { const p = last.get(id); if (!p) seen.push({ id, what: 'new', status: b.status, slot: b.slot }); else if (p.rev !== b.rev) seen.push({ id, what: 'changed', from: p.status, to: b.status, slotFrom: p.slot, slotTo: b.slot, revGap: b.rev - p.rev }) }
      for (const id of last.keys()) if (!now.has(id)) seen.push({ id, what: 'gone' })
      last = now } }
  }

  // 1. 세 경우를 두 방식으로: 폴링 사이에 일어난 일
  {
    const w = world(), P = poller()
    const [s1, s2, s3] = [ID(1), ID(2), ID(3)]
    await op(w, { opKey: 'k2a', id: s2, kind: 'create', status: 'pending', slot: 'A' })
    await op(w, { opKey: 'k3a', id: s3, kind: 'create', status: 'pending', slot: 'A' })
    await P.poll(w) // 폴링 1
    await op(w, { opKey: 'k1a', id: s1, kind: 'create', status: 'pending', slot: 'A' }); await op(w, { opKey: 'k1b', id: s1, kind: 'delete' }) // 신청 뒤 완전 삭제
    await op(w, { opKey: 'k2b', id: s2, kind: 'update', status: 'confirmed' }); await op(w, { opKey: 'k2c', id: s2, kind: 'update', status: 'cancelled' }) // 확정 뒤 취소
    await op(w, { opKey: 'k3b', id: s3, kind: 'update', slot: 'B' }); await op(w, { opKey: 'k3c', id: s3, kind: 'update', slot: 'A' }) // 변경 뒤 원상 복귀
    await P.poll(w) // 폴링 2
    const seenOf = id => P.seen.filter(x => x.id === id && x.what !== 'new' || (x.id === id && x.what === 'new' && id === s1))
    assert.deepEqual(seenOf(s1), [], '(a) 신청 뒤 삭제: 아예 모름')
    const c2 = P.seen.find(x => x.id === s2 && x.what === 'changed'); assert.equal(c2.from, 'pending'); assert.equal(c2.to, 'cancelled'); assert.equal(c2.revGap, 2, '(a) 확정을 거쳤는지는 모름(판 차이로 「중간에 뭔가 있었다」만)')
    const c3 = P.seen.find(x => x.id === s3 && x.what === 'changed'); assert.equal(c3.slotFrom, c3.slotTo, '(a) 변경 뒤 복귀: 내용은 같아 보임')
    assert.deepEqual(events(w, s1).map(e => e.kind), ['create', 'delete'], '(b) 신청·삭제 둘 다')
    assert.deepEqual(events(w, s2).map(e => e.status), ['pending', 'confirmed', 'cancelled'], '(b) 확정을 거쳐 취소')
    assert.deepEqual(events(w, s3).map(e => e.slot), ['A', 'B', 'A'], '(b) 변경과 복귀 모두')
    // 원내 수신(판 기준 반영)은 최종 상태가 같다
    ok('세 경우: (a) 스냅샷은 삭제된 신청을 못 보고 확정·변경을 놓침(판 차이로 「뭔가 있었다」만), (b) 이력은 중간까지 전부')
  }

  // 2. 원자성: 단계마다 끊긴 뒤 같은 opKey 재시도 → R2·이력 한 번씩만
  {
    const cases = [['의도 쓰기 실패', 'dbIntent'], ['R2 쓰기 실패', 'r2Put'], ['R2 됐고 커밋 실패', 'dbBatch']]
    for (const [label, f] of cases) {
      const w = world(), id = ID(10)
      w.faults[f] = 1
      const r1 = await call(w, { opKey: 'c1', id, kind: 'create', status: 'pending', slot: 'A' })
      assert.ok(r1.thrown, label + ': 요청자는 실패를 받음')
      const half = { r2: !!(await r2State(w, id)), ev: events(w, id).length }
      if (f === 'dbBatch') assert.deepEqual(half, { r2: true, ev: 0 }, '본 기록만 써진 순간이 있음')
      else assert.equal(half.ev, 0)
      const r2nd = await op(w, { opKey: 'c1', id, kind: 'create', status: 'pending', slot: 'A' }); assert.ok(r2nd.ok)
      const r3rd = await op(w, { opKey: 'c1', id, kind: 'create', status: 'pending', slot: 'A' }); assert.equal(r3rd.replay, true)
      assert.equal((await r2State(w, id)).rev, 1); assert.equal(events(w, id).length, 1, label + ': 이력 1건')
      assert.equal(w.db.sq.prepare("SELECT COUNT(*) n FROM intake_intent WHERE state = 'pending'").get().n, 0)
    }
    ok('원자성(재시도): 의도·R2·커밋 어느 단계에서 끊겨도 같은 요청 번호로 다시 하면 본 기록·이력 각 1번(중복·한쪽만 없음)')
  }

  // 3. 재시도가 안 오는 경우: 주기 정리(recoverPending)가 마무리
  {
    const w = world(), a = ID(20), b = ID(21)
    await op(w, { opKey: 'a1', id: a, kind: 'create', status: 'pending' }); await op(w, { opKey: 'b1', id: b, kind: 'create', status: 'pending' })
    w.faults.dbBatch = 1; await call(w, { opKey: 'a2', id: a, kind: 'update', status: 'confirmed' }) // R2 됨, 커밋 안 됨
    w.faults.r2Put = 1; await call(w, { opKey: 'b2', id: b, kind: 'update', status: 'confirmed' })   // R2 안 됨
    tick(); const r = await O.recoverPending(w.env, NOW)
    assert.deepEqual(r, { committed: 1, aborted: 1 })
    assert.deepEqual(events(w, a).map(e => e.status), ['pending', 'confirmed'], 'R2 가 바뀐 쪽은 이력도 채움')
    assert.deepEqual(events(w, b).map(e => e.status), ['pending'], 'R2 가 안 바뀐 쪽은 이력도 없음(유령 이력 없음)')
    assert.equal((await r2State(w, b)).status, 'pending')
    // 그 뒤 새 변경은 정상 판으로 이어짐
    assert.equal((await op(w, { opKey: 'b3', id: b, kind: 'update', status: 'confirmed' })).rev, 2)
    ok('버려진 요청: 주기 정리가 R2 에 반영된 것은 이력 커밋, 반영 안 된 것은 취소 → 양쪽 일치')
  }

  // 4. 비교용 단순 방식의 실패 모습(본 기록 먼저 / 이력 먼저, 의도 상태 없음)
  {
    const w = world(), id = ID(30)
    await op(w, { opKey: 'n1', id, kind: 'create', status: 'pending' })
    // 본 기록 먼저 쓰고 이력에서 끊김: R2 만 확정
    const cur = await r2State(w, id); w.r2.m.set(O.keyOf(id), { body: JSON.stringify({ ...cur, rev: 2, status: 'confirmed' }), etag: 'x1' })
    assert.equal(events(w, id).length, 1, '이력 빠짐')
    // 재조정으로 최종 상태만 맞춤(중간 판 내용·시점은 모름)
    tick(); assert.equal(await O.reconcileOne(w.env, id, NOW), true)
    assert.deepEqual(events(w, id).map(e => [e.rev, e.kind, e.status]), [[1, 'create', 'pending'], [2, 'reconciled', 'confirmed']])
    assert.equal(await O.reconcileOne(w.env, id, NOW), false, '재조정 멱등')
    // 이력 먼저(의도 상태 없이) 쓰고 R2 에서 끊김: 유령 이력 → 원내가 틀린 상태를 봄
    const ghost = { rev: 3, status: 'cancelled' }
    const st = F.newClinicStore(); F.applyFeed(st, [{ seq: 9, webReservationId: id, rev: ghost.rev, kind: 'cancelled', status: ghost.status, atMs: NOW }])
    assert.notEqual(st.entries.get(id).status, (await r2State(w, id)).status, '이력만 먼저 쓰면 실제와 다른 상태가 퍼짐')
    // 의도 방식은 같은 실패에서 유령을 만들지 않음(2·3번)
    ok('단순 방식 비교: 본 기록 먼저 → 이력 빠짐(재조정으로 최종만 복구), 이력 먼저 → 유령 상태 전파; 의도 방식은 둘 다 없음')
  }

  // 5. 삭제·거부 뒤 과거 기록으로 되살아나지 않음
  {
    const w = world(), id = ID(40), id2 = ID(41)
    const links = new Map([[id, 'virtual-link'], [id2, 'virtual-link']]) // 가상 광고 연결(거부 시 지움)
    await op(w, { opKey: 'd1', id, kind: 'create', status: 'pending' })
    await op(w, { opKey: 'd2', id, kind: 'update', status: 'confirmed' })
    w.faults.dbBatch = 1; await call(w, { opKey: 'd3', id, kind: 'update', status: 'cancelled' }) // 버려진 옛 요청(R2 는 반영)
    const del = await op(w, { opKey: 'd4', id, kind: 'refuse' }); assert.ok(del.ok); links.delete(id)
    assert.deepEqual(events(w, id).map(e => e.kind), ['create', 'update', 'update', 'refuse'], '버려진 요청은 거부 전에 먼저 정리됨')
    for (const k of ['d1', 'd2', 'd3']) { const r = await op(w, { opKey: k, id, kind: k === 'd1' ? 'create' : 'update', status: 'pending' }); assert.ok(r.ok && r.replay, '옛 요청 재시도는 기존 결과만 돌려줌') }
    assert.deepEqual(await op(w, { opKey: 'd5', id, kind: 'create', status: 'pending' }), { ok: false, reason: 'deleted' }, '같은 번호 새 신청 거절')
    assert.deepEqual(await op(w, { opKey: 'd6', id, kind: 'update', status: 'confirmed' }), { ok: false, reason: 'deleted' })
    w.r2.m.set(O.keyOf(id), { body: JSON.stringify({ id, rev: 2, status: 'confirmed' }), etag: 'old' }) // 옛 파일이 복구돼 나타남
    tick(); assert.equal(await O.reconcileOne(w.env, id, NOW), false, '재조정도 묘비 뒤엔 안 함')
    assert.equal(events(w, id).length, 4); assert.ok(!links.has(id), '연결 복원 없음')
    // 원내: 옛 이력 재수신해도 되살아나지 않음
    const st = F.newClinicStore()
    const feed = events(w, id).map((e, i) => ({ seq: i + 1, webReservationId: id, rev: e.rev, kind: e.kind === 'refuse' ? 'deleted' : 'changed', status: e.status, atMs: NOW }))
    F.applyFeed(st, feed); F.applyFeed(st, feed.slice(0, 3).reverse())
    assert.equal(st.entries.get(id).deleted, true)
    // 삭제 요청이 R2 에서 끊김 → 재시도로 마무리, 이력 1건
    await op(w, { opKey: 'e1', id: id2, kind: 'create', status: 'pending' })
    w.faults.r2Delete = 1; assert.ok((await call(w, { opKey: 'e2', id: id2, kind: 'delete' })).thrown)
    assert.ok(await r2State(w, id2), '아직 안 지워짐'); assert.ok((await op(w, { opKey: 'e2', id: id2, kind: 'delete' })).ok)
    assert.equal(await r2State(w, id2), null); assert.equal(events(w, id2).filter(e => e.kind === 'delete').length, 1)
    ok('삭제·거부 뒤: 옛 요청 재시도·버려진 의도·복구된 옛 파일·옛 이력 재수신 어느 것도 기록·연결을 되살리지 않음')
  }

  // 6. 동시 변경 충돌: 조건부 쓰기로 덮어쓰기 대신 실패 → 다시 계산
  {
    const w = world(), id = ID(50)
    await op(w, { opKey: 'x1', id, kind: 'create', status: 'pending' })
    const realPut = w.r2.put.bind(w.r2); let once = true
    w.r2.put = async (k, b, o) => { if (once) { once = false; w.r2.m.set(k, { body: JSON.stringify({ id, rev: 2, status: 'confirmed' }), etag: 'z' }) } return realPut(k, b, o) } // 사이에 다른 쓰기
    assert.deepEqual(await op(w, { opKey: 'x2', id, kind: 'update', status: 'cancelled' }), { ok: false, reason: 'conflict' })
    w.r2.put = realPut
    const again = await op(w, { opKey: 'x2', id, kind: 'update', status: 'cancelled' }); assert.equal(again.rev, 3)
    assert.deepEqual(events(w, id).map(e => [e.rev, e.kind]), [[1, 'create'], [2, 'reconciled'], [3, 'update']])
    ok('동시 변경: 조건부 쓰기로 남의 변경을 덮지 않고 실패 → 재시도 때 끼어든 변경은 재조정 1행, 이어서 정상 판')
  }

  assert.deepEqual(outbound, [], '외부 연결 0')
  console.log(`intake outbox: ok (${passed} groups)`)
} finally {
  globalThis.fetch = realFetch
  await rm(temp, { recursive: true, force: true })
}
