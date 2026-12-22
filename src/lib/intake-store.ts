// ============================================================
// 예약 변경 이력 + 원내 변경분 경로 (BD-WEB-20261222 결정 1~4, -05·-06)
// ------------------------------------------------------------
// · 스위치 BD_INTAKE_ON === '1' 이고 DB 바인딩이 있을 때만 쓴다. 꺼져 있으면 기존 처리기 그대로(이 파일을 부르지 않는다).
// · 켜진 뒤 새로 들어온 신청부터만 다룬다. 켜기 전 예약(판 없음)은 이력·변경분에 올리지 않고 기존 방식으로 수정·삭제한다.
// · 저장: ① D1 intake_intent 의도(pending) → ② R2 예약 파일을 직전 판일 때만 조건부로(onlyIf etag)
//   → ③ D1 batch 로 의도 커밋 + intake_events 한 행(+ 삭제·철회면 intake_tomb).
//   같은 요청번호(Idempotency-Key)로 다시 오면 남은 단계만 하고 같은 응답(알림 재발송 없음).
// · 이력 한 행 = 순번(seq, 1부터 빈틈없이) · 예약번호 · 판(rev, 예약마다 1부터 빈틈없이) · 상태(5가지) · 내부 상태 · 시각.
//   이름·연락처·신청 내용·메모·희망일·광고 매체는 D1 로 오지 않는다(R2 예약 파일에만 있음).
// · 원내 경로 GET /internal/booking-changes/v1?after=N — 스위치 BD_INTAKE_FEED_ON 기본 꺼짐, 전용 읽기 토큰
//   BD_INTAKE_FEED_TOKEN(Authorization: Bearer) 만 통과. 토큰 미설정이면 늘 거부. 관리자 세션으로는 못 읽는다.
// · 주기 조회(기존 만료 정리 흐름에 붙음)는 보정용: 버려진 의도 마무리, D1 장애 때 표시만 해 둔 신청 올리기,
//   스위치를 껐던 동안 바뀐 상태·지워진 예약 반영. 오래된 기록 삭제는 BD_INTAKE_RETENTION_DAYS 를 줄 때만(기본 없음, 개발안).
// ============================================================
import type { Hono } from 'hono'

export const INTAKE_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'noshow'] as const
export const FEED_STATUSES = ['requested', 'changed', 'cancelled', 'deleted', 'withdrawn'] as const
const RSV_ID = /^rsv-\d{10,16}-[a-z0-9]{1,12}$/
const IDEM = /^[A-Za-z0-9_-]{8,64}$/
const NO_STORE = 'no-store, private'
const PENDING_GRACE_MS = 10 * 60 * 1000
const rKey = (id: string) => `data/reservations/${id}.json`
const FALLBACK_META = { intake: 'pending' } // D1 장애 때 예전 방식으로 저장한 신청 표시(주기 조회가 이력에 올린다)

type Stmt = { bind(...a: any[]): Stmt, run(): Promise<any>, all(): Promise<{ results: any[] }>, first(): Promise<any> }
export type IntakeDb = { prepare(sql: string): Stmt, batch(s: Stmt[]): Promise<any> }
type Kind = 'create' | 'update' | 'delete' | 'withdraw'

export function intakeDb(env: any): IntakeDb | null {
  if (env?.BD_INTAKE_ON !== '1') return null
  const db = env?.DB
  return db && typeof db.prepare === 'function' && typeof db.batch === 'function' ? db : null
}
export const isIntakeStatus = (s: unknown) => (INTAKE_STATUSES as readonly string[]).includes(String(s))
export function idemKeyOf(c: any): string | null {
  const h = c?.req?.header?.('Idempotency-Key')
  return typeof h === 'string' && IDEM.test(h) ? h : null
}
function feedStatus(kind: string, internal: string): typeof FEED_STATUSES[number] {
  if (kind === 'create') return 'requested'
  if (kind === 'delete') return 'deleted'
  if (kind === 'withdraw') return 'withdrawn'
  return internal === 'cancelled' ? 'cancelled' : 'changed'
}

type Cur = { rev: number, etag: string | null, body: any | null, fallback: boolean }
async function readR2(r2: any, id: string): Promise<Cur> {
  const o = await r2.get(rKey(id))
  if (!o) return { rev: 0, etag: null, body: null, fallback: false }
  const body = JSON.parse(await o.text())
  const rev = Number.isSafeInteger(body?.rev) && body.rev > 0 ? body.rev : 0
  return { rev, etag: typeof o.etag === 'string' ? o.etag : null, body, fallback: o.customMetadata?.intake === 'pending' }
}
async function putR2(r2: any, id: string, body: any, etag: string | null, meta?: Record<string, string>) {
  const opts: any = { httpMetadata: { contentType: 'application/json' } }
  if (etag) opts.onlyIf = { etagMatches: etag }
  if (meta) opts.customMetadata = meta
  return r2.put(rKey(id), JSON.stringify(body, null, 2), opts)
}
const isTomb = async (db: IntakeDb, id: string) => !!(await db.prepare('SELECT 1 AS t FROM intake_tomb WHERE reservation_id = ?').bind(id).first())
async function lastEvent(db: IntakeDb, id: string) {
  const r = await db.prepare('SELECT rev, internal_status, previous_id, at FROM intake_events WHERE reservation_id = ? ORDER BY rev DESC LIMIT 1').bind(id).first()
  return r ? { rev: Number(r.rev), internal: String(r.internal_status), previousId: r.previous_id ?? null, at: Number(r.at) } : null
}
/** 순번은 같은 batch 안에서 MAX(seq)+1 → 빈틈 없음. 같은 (번호, 판)이 이미 있으면 아무것도 안 한다. */
function insertEvent(db: IntakeDb, id: string, rev: number, kind: string, internal: string, previousId: string | null, nowMs: number) {
  return db.prepare(`INSERT INTO intake_events (seq, reservation_id, rev, status, internal_status, previous_id, at)
    SELECT COALESCE((SELECT MAX(seq) FROM intake_events), 0) + 1, ?, ?, ?, ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM intake_events WHERE reservation_id = ? AND rev = ?)`)
    .bind(id, rev, feedStatus(kind, internal), internal, previousId, nowMs, id, rev)
}
const tombStmt = (db: IntakeDb, id: string, rev: number, nowMs: number) =>
  db.prepare('INSERT INTO intake_tomb (reservation_id, rev, at) VALUES (?, ?, ?) ON CONFLICT(reservation_id) DO NOTHING').bind(id, rev, nowMs)

/** 이 예약이 이력 대상인가: 켜진 뒤 생긴 것(판 있음·이력 있음·D1 장애 표시). 켜기 전 예약은 아니다. */
async function tracked(db: IntakeDb, id: string, cur: Cur) {
  return cur.rev > 0 || cur.fallback || !!(await lastEvent(db, id)) || await isTomb(db, id)
}

/** 의도 없이 바뀐 상태를 한 행으로 맞춘다(D1 장애 표시 신청 → requested, 스위치 꺼진 동안 바뀐 상태 → changed/cancelled, 사라짐 → deleted). */
async function reconcileOne(db: IntakeDb, id: string, cur: Cur, nowMs: number): Promise<boolean> {
  if (await isTomb(db, id)) return false
  const ev = await lastEvent(db, id)
  if (cur.body) {
    const internal = isIntakeStatus(cur.body.status) ? cur.body.status : 'pending'
    const prev = typeof cur.body.previousId === 'string' && RSV_ID.test(cur.body.previousId) ? cur.body.previousId : null
    if (!ev) {
      if (!cur.fallback && cur.rev === 0) return false // 켜기 전 예약은 올리지 않는다
      await insertEvent(db, id, 1, 'create', internal, prev, nowMs).run()
      return true
    }
    if (ev.internal === internal && ev.previousId === prev) return false
    await insertEvent(db, id, ev.rev + 1, 'update', internal, prev, nowMs).run()
    return true
  }
  if (!ev) return false
  await db.batch([insertEvent(db, id, ev.rev + 1, 'delete', 'deleted', null, nowMs), tombStmt(db, id, ev.rev + 1, nowMs)])
  return true
}

type Op = { opKey: string, id: string, kind: Kind, internal: string, previousId: string | null, build?: (cur: any | null, rev: number) => any }
type OpOut = { ok: true, rev: number, replay: boolean, committed: boolean, body: any | null } | { ok: false, reason: 'deleted' | 'missing' | 'conflict' | 'd1' | 'r2' }

async function commit(db: IntakeDb, it: any, nowMs: number) {
  const s = [db.prepare("UPDATE intake_intent SET state = 'committed' WHERE op_key = ?").bind(it.op_key),
    insertEvent(db, it.reservation_id, Number(it.rev), it.kind, it.status, it.previous_id ?? null, nowMs)]
  if (it.kind === 'delete' || it.kind === 'withdraw') s.push(tombStmt(db, it.reservation_id, Number(it.rev), nowMs))
  await db.batch(s)
}

async function runOp(r2: any, db: IntakeDb, op: Op, nowMs: number): Promise<OpOut> {
  let it: any, resumed = false, landedBefore = false
  try {
    it = await db.prepare('SELECT * FROM intake_intent WHERE op_key = ?').bind(op.opKey).first()
    if (it?.state === 'committed') return { ok: true, rev: Number(it.rev), replay: true, committed: true, body: (await readR2(r2, it.reservation_id)).body }
    resumed = it?.state === 'pending'
    if (!it || it.state === 'aborted') {
      if (await isTomb(db, op.id)) return { ok: false, reason: 'deleted' }
      const other = await db.prepare("SELECT * FROM intake_intent WHERE reservation_id = ? AND state = 'pending' AND op_key <> ?").bind(op.id, op.opKey).first()
      if (other) await recoverOne(r2, db, other, nowMs)
      if (await isTomb(db, op.id)) return { ok: false, reason: 'deleted' }
      const cur = await readR2(r2, op.id)
      if (op.kind === 'create' && cur.body) return { ok: false, reason: 'conflict' }
      if (op.kind !== 'create' && !cur.body) return { ok: false, reason: 'missing' }
      if (cur.body) await reconcileOne(db, op.id, cur, nowMs)
      const ev = await lastEvent(db, op.id)
      const rev = (ev?.rev ?? 0) + 1
      await db.prepare("INSERT INTO intake_intent (op_key, reservation_id, rev, prev_rev, kind, status, previous_id, state, at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?) ON CONFLICT(op_key) DO UPDATE SET reservation_id = excluded.reservation_id, rev = excluded.rev, prev_rev = excluded.prev_rev, kind = excluded.kind, status = excluded.status, previous_id = excluded.previous_id, state = 'pending', at = excluded.at")
        .bind(op.opKey, op.id, rev, cur.rev, op.kind, op.internal, op.previousId, nowMs).run()
      it = await db.prepare('SELECT * FROM intake_intent WHERE op_key = ?').bind(op.opKey).first()
    }
  } catch { return { ok: false, reason: 'd1' } }

  let body: any = null
  try {
    const cur = await readR2(r2, it.reservation_id)
    if (it.kind === 'delete' || it.kind === 'withdraw') {
      if (cur.body) {
        if (cur.rev !== Number(it.prev_rev)) return await abort(db, it)
        await r2.delete(rKey(it.reservation_id))
      } else landedBefore = true
    } else if (cur.body && cur.rev === Number(it.rev)) {
      body = cur.body; landedBefore = true
    } else {
      if (cur.rev !== Number(it.prev_rev) || (it.kind === 'create' && cur.body)) return await abort(db, it)
      body = op.build!(cur.body, Number(it.rev))
      if ((await putR2(r2, it.reservation_id, body, cur.etag)) === null) return await abort(db, it)
    }
  } catch { return { ok: false, reason: 'r2' } }

  const replay = resumed && landedBefore // 앞선 시도에서 본 기록까지 됐음 = 그때 성공 응답·알림이 이미 나감
  try { await commit(db, it, nowMs); return { ok: true, rev: Number(it.rev), replay, committed: true, body } }
  catch { return { ok: true, rev: Number(it.rev), replay, committed: false, body } }
}
async function abort(db: IntakeDb, it: any): Promise<OpOut> {
  try { await db.prepare("UPDATE intake_intent SET state = 'aborted' WHERE op_key = ?").bind(it.op_key).run() } catch { /* 주기 조회가 취소 */ }
  return { ok: false, reason: 'conflict' }
}
async function recoverOne(r2: any, db: IntakeDb, it: any, nowMs: number): Promise<'committed' | 'aborted'> {
  const cur = await readR2(r2, it.reservation_id)
  const landed = it.kind === 'delete' || it.kind === 'withdraw' ? !cur.body : (!!cur.body && cur.rev === Number(it.rev))
  if (landed) { await commit(db, it, nowMs); return 'committed' }
  await db.prepare("UPDATE intake_intent SET state = 'aborted' WHERE op_key = ? AND state = 'pending'").bind(it.op_key).run()
  return 'aborted'
}

// ---------------- 처리기에서 부르는 함수 ----------------

/** 신청 저장. ok=false 면 처리기는 기존과 같은 503. replay=true 면 같은 요청번호의 앞선 성공(알림 다시 안 보냄). */
export async function intakeCreate(env: any, db: IntakeDb, reservation: any, idem: string | null, nowMs: number): Promise<{ ok: true, replay: boolean, body: any } | { ok: false }> {
  const r2 = env?.R2
  if (!r2) return { ok: false }
  const opKey = 'c:' + (idem ?? reservation.id)
  try { const ex = await db.prepare('SELECT reservation_id FROM intake_intent WHERE op_key = ?').bind(opKey).first(); if (ex?.reservation_id) reservation.id = ex.reservation_id } catch { /* 아래 d1 실패 */ }
  let out = await runOp(r2, db, { opKey, id: reservation.id, kind: 'create', internal: 'pending', previousId: null, build: (_c, rev) => ({ ...reservation, rev }) }, nowMs)
  if (!out.ok && out.reason === 'd1') {
    // D1 장애: 신청을 잃지 않도록 R2 에 저장하고 표시만 남긴다. 주기 조회가 판 1(requested)로 올린다.
    try { await putR2(r2, reservation.id, reservation, null, FALLBACK_META); out = { ok: true, rev: 0, replay: false, committed: false, body: reservation } }
    catch { return { ok: false } }
  }
  if (!out.ok) return { ok: false }
  if (!out.replay) {
    try { // 관리자 목록 파일(best-effort) — 기존과 같다
      let list: any[] = []
      const existing = await r2.get('data/reservations.json')
      if (existing) { const t = await existing.text(); if (t) list = JSON.parse(t) }
      if (!list.some((x: any) => x?.id === reservation.id)) list.push(out.body || reservation)
      await r2.put('data/reservations.json', JSON.stringify(list, null, 2), { httpMetadata: { contentType: 'application/json' } })
    } catch { /* 개별 파일은 이미 저장됨 */ }
  }
  return { ok: true, replay: out.replay, body: out.body || reservation }
}

/** 관리자 상태·메모·재예약 연결 변경. 응답 모양은 기존과 같고, 상태값·연결 번호가 틀리면 400 이 추가된다. */
export async function intakeAdminUpdate(c: any, db: IntakeDb): Promise<Response> {
  const r2 = c.env?.R2
  const id = c.req.param('id')
  let body: any
  try { body = await c.req.json() } catch { return c.json({ error: '예약 상태 업데이트 실패' }, 500) }
  if (body?.status && !isIntakeStatus(body.status)) return c.json({ error: '허용되지 않는 상태값입니다' }, 400)
  const hasPrev = body && Object.prototype.hasOwnProperty.call(body, 'previousId')
  try {
    if (RSV_ID.test(id) && await isTomb(db, id)) return c.json({ error: '예약을 찾을 수 없습니다' }, 404)
    let prevId: string | null | undefined = undefined
    if (hasPrev) {
      if (body.previousId === null || body.previousId === '') prevId = null
      else if (typeof body.previousId !== 'string' || !RSV_ID.test(body.previousId) || body.previousId === id
        || await isTomb(db, body.previousId) || !(await r2.get(rKey(body.previousId)))) return c.json({ error: '연결할 수 없는 예약번호입니다' }, 400)
      else prevId = body.previousId
    }
    const idem = idemKeyOf(c)
    for (let attempt = 0; attempt < 2; attempt++) {
      const cur = await readR2(r2, id)
      if (!cur.body) {
        // 앞선 같은 요청이 이미 끝났으면 그 결과(삭제됐으면 404)
        return c.json({ error: '예약을 찾을 수 없습니다' }, 404)
      }
      const nowMs = Date.now()
      const apply = (curBody: any, rev?: number) => {
        const next: any = { ...curBody }
        if (body.status) next.status = body.status
        if (body.adminMemo !== undefined) next.adminMemo = body.adminMemo
        if (prevId === null) delete next.previousId
        else if (prevId) next.previousId = prevId
        next.updatedAt = new Date(nowMs).toISOString()
        if (rev) next.rev = rev
        return next
      }
      const internal = body.status || (isIntakeStatus(cur.body.status) ? cur.body.status : 'pending')
      const previousId = prevId === undefined ? (typeof cur.body.previousId === 'string' ? cur.body.previousId : null) : prevId
      const isTracked = RSV_ID.test(id) && await tracked(db, id, cur)
      if (isTracked) await reconcileOne(db, id, cur, nowMs) // 스위치가 꺼졌던 동안 바뀐 상태를 먼저 맞춘다
      const ev = isTracked ? await lastEvent(db, id) : null
      const meaningful = !ev || ev.internal !== internal || ev.previousId !== previousId
      if (!isTracked || !meaningful) {
        // 켜기 전 예약, 또는 상태·연결이 그대로인 메모 수정: 이력 없이 조건부로만 쓴다(판 그대로).
        const r = await putR2(r2, id, apply(cur.body), cur.etag, cur.fallback ? FALLBACK_META : undefined)
        if (r === null) continue
        return c.json({ success: true, reservation: apply(cur.body) })
      }
      const out = await runOp(r2, db, { opKey: `u:${id}:${idem ?? crypto.randomUUID()}`, id, kind: 'update', internal, previousId, build: (b, rev) => apply(b, rev) }, nowMs)
      if (out.ok) return out.body ? c.json({ success: true, reservation: out.body }) : c.json({ error: '예약을 찾을 수 없습니다' }, 404)
      if (out.reason === 'missing' || out.reason === 'deleted') return c.json({ error: '예약을 찾을 수 없습니다' }, 404)
      if (out.reason !== 'conflict') break
    }
  } catch { /* 아래 500 */ }
  return c.json({ error: '예약 상태 업데이트 실패' }, 500)
}

/** 관리자 삭제(reason=withdrawn 이면 철회). 본 기록을 지우고 삭제 표시를 남긴다. 이미 없으면 기존처럼 성공. false 면 처리기는 500. */
export async function intakeDelete(env: any, db: IntakeDb, id: string, idem: string | null, nowMs: number, reason?: string | null): Promise<boolean> {
  const r2 = env?.R2
  try {
    const cur = RSV_ID.test(id) ? await readR2(r2, id) : null
    if (!cur || !cur.body || !(await tracked(db, id, cur))) { await r2.delete(rKey(id)); return true } // 켜기 전 예약·이미 없음: 기존과 같다
  } catch { return false }
  const kind: Kind = reason === 'withdrawn' ? 'withdraw' : 'delete'
  const out = await runOp(r2, db, { opKey: `d:${id}:${idem ?? crypto.randomUUID()}`, id, kind, internal: kind === 'withdraw' ? 'withdrawn' : 'deleted', previousId: null }, nowMs)
  if (out.ok) return true
  return out.reason === 'missing' || out.reason === 'deleted'
}

// ---------------- 주기 조회(보정용, 기존 만료 정리 흐름에서) ----------------

export async function intakeMaintenance(env: any, nowMs: number, opts: { attempts?: number, maxGets?: number } = {}): Promise<{ ok: boolean, state: 'off' | 'done' | 'failed' }> {
  const db = intakeDb(env)
  if (!db || !env?.R2) return { ok: true, state: 'off' }
  for (let i = 0; i < (opts.attempts ?? 3); i++) {
    try {
      const pend = (await db.prepare("SELECT * FROM intake_intent WHERE state = 'pending' AND at <= ?").bind(nowMs - PENDING_GRACE_MS).all()).results
      for (const it of pend) await recoverOne(env.R2, db, it, nowMs)
      await reconcileAll(env.R2, db, nowMs, opts.maxGets ?? 100)
      const days = Number(env?.BD_INTAKE_RETENTION_DAYS)
      if (Number.isInteger(days) && days > 0) await purgeIntake(db, nowMs, days) // 개발안 — 운영 기준 아님, 기본 없음
      return { ok: true, state: 'done' }
    } catch { /* 다음 시도 */ }
  }
  return { ok: false, state: 'failed' }
}

async function reconcileAll(r2: any, db: IntakeDb, nowMs: number, maxGets: number) {
  const inR2 = new Map<string, { uploaded: number, fallback: boolean }>()
  let cursor: string | undefined, complete = false
  for (let page = 0; page < 100; page++) {
    const l = await r2.list({ prefix: 'data/reservations/', cursor, include: ['customMetadata'] })
    for (const o of l?.objects || []) {
      const m = /^data\/reservations\/(rsv-[^/]+)\.json$/.exec(o.key)
      if (m && RSV_ID.test(m[1])) inR2.set(m[1], { uploaded: o.uploaded ? new Date(o.uploaded).getTime() : nowMs, fallback: o.customMetadata?.intake === 'pending' })
    }
    if (!l?.truncated) { complete = true; break }
    cursor = l.cursor
  }
  const last = new Map<string, number>((await db.prepare('SELECT reservation_id AS id, MAX(at) AS at FROM intake_events GROUP BY reservation_id').bind().all()).results.map((r: any) => [r.id, Number(r.at)]))
  const tombs = new Set((await db.prepare('SELECT reservation_id AS id FROM intake_tomb').bind().all()).results.map((r: any) => r.id))
  const pend = new Set((await db.prepare("SELECT reservation_id AS id FROM intake_intent WHERE state = 'pending'").bind().all()).results.map((r: any) => r.id))
  let gets = 0
  for (const [id, o] of inR2) {
    if (tombs.has(id) || pend.has(id)) continue
    const lastAt = last.get(id)
    const want = lastAt === undefined ? o.fallback : o.uploaded > lastAt // 이력 없는 것은 D1 장애 표시만(켜기 전 예약 제외)
    if (!want) continue
    if (gets++ >= maxGets) break
    await reconcileOne(db, id, await readR2(r2, id), nowMs)
  }
  if (!complete) return // 목록을 끝까지 못 읽으면 「없음 = 삭제」로 보지 않는다
  for (const id of last.keys()) if (!inR2.has(id) && !tombs.has(id) && !pend.has(id)) await reconcileOne(db, id, { rev: 0, etag: null, body: null, fallback: false }, nowMs)
}

/** 개발안(운영 기준 아님): 보관 기간이 정해지면 그때 켠다. 마지막 순번 한 행은 남겨 순번이 1로 되돌아가지 않게 하고,
 *  삭제 표시(환자 정보 없음)는 지운 예약이 되살아나지 않도록 남긴다. */
async function purgeIntake(db: IntakeDb, nowMs: number, days: number) {
  const cutoff = nowMs - days * 86400000
  await db.batch([
    db.prepare("DELETE FROM intake_intent WHERE at < ? AND state <> 'pending'").bind(cutoff),
    db.prepare('DELETE FROM intake_events WHERE at < ? AND seq < (SELECT MAX(seq) FROM intake_events)').bind(cutoff),
  ])
}

// ---------------- 원내 변경분 경로 ----------------
export type BookingChange = { seq: number, webReservationId: string, rev: number, status: typeof FEED_STATUSES[number] }

/** after = 마지막으로 처리한 순번(시작 0). 신청 내용·연락처·매체 없음. */
export async function readBookingChanges(db: IntakeDb, afterIn: unknown, limitIn: unknown = 100): Promise<{ events: BookingChange[], next: number, hasMore: boolean }> {
  const after = Math.max(0, Math.floor(Number(afterIn) || 0))
  const limit = Math.max(1, Math.min(500, Math.floor(Number(limitIn) || 100)))
  const rows = (await db.prepare('SELECT seq, reservation_id, rev, status FROM intake_events WHERE seq > ? ORDER BY seq LIMIT ?').bind(after, limit + 1).all()).results
  const events = rows.slice(0, limit).map((r: any) => ({ seq: Number(r.seq), webReservationId: String(r.reservation_id), rev: Number(r.rev), status: r.status }))
  return { events, next: events.length ? events[events.length - 1].seq : after, hasMore: rows.length > limit }
}

/** 걸리는 시간이 받은 값이 아니라 설정된 토큰 길이에만 달린 비교. */
function safeEqual(got: string, want: string): boolean {
  const a = new TextEncoder().encode(got), b = new TextEncoder().encode(want)
  let diff = a.length ^ b.length
  for (let i = 0; i < b.length; i++) diff |= (a[i] ?? 0) ^ b[i]
  return diff === 0 && b.length > 0
}

/**
 * GET /internal/booking-changes/v1?after=N
 * 스위치 BD_INTAKE_FEED_ON 이 꺼지면(기본) 다음 처리로 넘겨 이 경로가 없던 때와 같다.
 * 켜지면: 전용 읽기 토큰(Authorization: Bearer, BD_INTAKE_FEED_TOKEN 32자 이상)만 통과. 미설정·없음·틀림 → 거부.
 * 관리자 세션 쿠키는 보지 않는다. 응답은 캐시하지 않고, 기록(console)을 남기지 않는다.
 */
export function registerBookingChanges(app: Hono<any>) {
  app.use('/internal/booking-changes/v1', async (c, next) => {
    const env: any = c.env
    if (env?.BD_INTAKE_FEED_ON !== '1') return next()
    c.header('Cache-Control', NO_STORE)
    c.header('X-Robots-Tag', 'noindex')
    if (c.req.method !== 'GET') return c.json({ error: 'method' }, 405)
    const want = typeof env.BD_INTAKE_FEED_TOKEN === 'string' ? env.BD_INTAKE_FEED_TOKEN : ''
    if (want.length < 32) return c.json({ error: 'forbidden' }, 403)
    const m = /^Bearer ([A-Za-z0-9._~+/=-]{1,256})$/.exec(c.req.header('Authorization') || '')
    if (!m || !safeEqual(m[1], want)) return c.json({ error: 'unauthorized' }, 401)
    const db = intakeDb(env)
    if (!db) return c.json({ error: 'unavailable' }, 503)
    const afterRaw = c.req.query('after') ?? '0'
    if (!/^\d{1,15}$/.test(afterRaw)) return c.json({ error: 'after' }, 400)
    try { return c.json(await readBookingChanges(db, Number(afterRaw), c.req.query('limit'))) }
    catch { return c.json({ error: 'unavailable' }, 503) }
  })
}
