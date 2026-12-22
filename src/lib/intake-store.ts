// ============================================================
// 예약 변경 이력 — 의도 먼저 → 조건부 쓰기 → 같은 요청번호 멱등 재시도 → 주기 정리 (BD-WEB-20261222 결정 1·4)
// ------------------------------------------------------------
// · 스위치 BD_INTAKE_ON === '1' 이고 DB 바인딩이 있을 때만 쓴다. 꺼져 있으면 기존 처리기 그대로(이 파일을 부르지 않는다).
// · 신청(POST /api/reservation)·관리자 상태 변경(PUT)·삭제(DELETE)가 모두 이 경로를 지난다.
//   ① D1 intake_intent 에 의도(pending) → ② R2 예약 파일을 직전 판일 때만 조건부로 씀(onlyIf etag)
//   → ③ D1 batch 로 의도 커밋 + intake_events 한 행(+ 삭제면 intake_tomb). 같은 요청번호(Idempotency-Key)로 다시 오면
//   이미 된 단계는 건너뛰고 나머지만 한다. 버려진 의도는 주기 정리(intakeMaintenance)가 R2 를 보고 커밋 또는 취소한다.
// · D1 에는 예약번호·판·상태·재예약 연결 번호·시각만 둔다. 이름·연락처·내용·광고 매체는 R2 예약 파일에만 있고 D1 로 오지 않는다.
// · 상태값은 허용 목록만(그 밖은 400). 재예약 연결(previousId)은 선택, 자기 자신·없는 번호·삭제된 번호에는 못 건다.
// · 보관 180일: 이력·의도·삭제 표시 모두. 정리는 기존 만료 정리 흐름(칼럼 크론 호출의 waitUntil)에 붙는다.
// · 원내 피드 경로 /api/intake/feed 는 스위치 BD_INTAKE_FEED_ON 기본 꺼짐. 꺼지면 이 경로가 없던 때와 같다.
//   인증은 원내와 정한 뒤 붙인다 — 그 전에는 켜도 403(자료 없음).
// ============================================================
import type { Hono } from 'hono'

export const INTAKE_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'noshow'] as const
export const INTAKE_RETENTION_DAYS = 180
export const INTAKE_EVENTS_FORMAT = 'bd-intake-events-v1'
const RSV_ID = /^rsv-\d{10,16}-[a-z0-9]{1,12}$/
const IDEM = /^[A-Za-z0-9_-]{8,64}$/
const NO_STORE = 'no-store, private'
const PENDING_GRACE_MS = 10 * 60 * 1000
const rKey = (id: string) => `data/reservations/${id}.json`

type Stmt = { bind(...a: any[]): Stmt, run(): Promise<any>, all(): Promise<{ results: any[] }>, first(): Promise<any> }
export type IntakeDb = { prepare(sql: string): Stmt, batch(s: Stmt[]): Promise<any> }

export function intakeDb(env: any): IntakeDb | null {
  if (env?.BD_INTAKE_ON !== '1') return null
  const db = env?.DB
  return db && typeof db.prepare === 'function' && typeof db.batch === 'function' ? db : null
}
export const isIntakeStatus = (s: unknown) => (INTAKE_STATUSES as readonly string[]).includes(String(s))
/** 요청번호: Idempotency-Key 헤더(형식이 맞을 때만). 없으면 null. */
export function idemKeyOf(c: any): string | null {
  const h = c?.req?.header?.('Idempotency-Key')
  return typeof h === 'string' && IDEM.test(h) ? h : null
}

async function readR2(r2: any, id: string): Promise<{ rev: number, etag: string | null, body: any | null }> {
  const o = await r2.get(rKey(id))
  if (!o) return { rev: 0, etag: null, body: null }
  const body = JSON.parse(await o.text())
  const rev = Number.isSafeInteger(body?.rev) && body.rev > 0 ? body.rev : 0
  return { rev, etag: typeof o.etag === 'string' ? o.etag : null, body }
}
async function putR2(r2: any, id: string, body: any, etag: string | null) {
  const opts: any = { httpMetadata: { contentType: 'application/json' } }
  if (etag) opts.onlyIf = { etagMatches: etag }
  return r2.put(rKey(id), JSON.stringify(body, null, 2), opts)
}
const isTomb = async (db: IntakeDb, id: string) => !!(await db.prepare('SELECT 1 AS t FROM intake_tomb WHERE reservation_id = ?').bind(id).first())
const lastRev = async (db: IntakeDb, id: string) => {
  const r = await db.prepare('SELECT MAX(rev) AS m, COUNT(*) AS n FROM intake_events WHERE reservation_id = ?').bind(id).first()
  return { rev: Number(r?.m ?? 0) || 0, n: Number(r?.n || 0) }
}

type Op = { opKey: string, id: string, kind: 'create' | 'update' | 'delete', status: string, previousId: string | null, build?: (cur: any | null, rev: number) => any }
type OpOut = { ok: true, rev: number, replay: boolean, committed: boolean, body: any | null }
  | { ok: false, reason: 'deleted' | 'missing' | 'conflict' | 'd1' | 'r2' }

async function commit(db: IntakeDb, it: any, nowMs: number) {
  const s = [
    db.prepare("UPDATE intake_intent SET state = 'committed' WHERE op_key = ?").bind(it.op_key),
    db.prepare('INSERT INTO intake_events (reservation_id, rev, kind, status, previous_id, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(reservation_id, rev) DO NOTHING')
      .bind(it.reservation_id, it.rev, it.kind, it.status, it.previous_id ?? null, nowMs),
  ]
  if (it.kind === 'delete') s.push(db.prepare('INSERT INTO intake_tomb (reservation_id, rev, at) VALUES (?, ?, ?) ON CONFLICT(reservation_id) DO NOTHING').bind(it.reservation_id, it.rev, nowMs))
  await db.batch(s)
}

async function runOp(r2: any, db: IntakeDb, op: Op, nowMs: number): Promise<OpOut> {
  let it: any, resumed = false, landedBefore = false
  try {
    it = await db.prepare('SELECT * FROM intake_intent WHERE op_key = ?').bind(op.opKey).first()
    resumed = it?.state === 'pending' // 같은 요청번호의 앞선 시도가 끊긴 채 남아 있음
    if (it?.state === 'committed') return { ok: true, rev: Number(it.rev), replay: true, committed: true, body: (await readR2(r2, it.reservation_id)).body }
    if (!it || it.state === 'aborted') {
      if (await isTomb(db, op.id)) return { ok: false, reason: 'deleted' }
      const other = await db.prepare("SELECT * FROM intake_intent WHERE reservation_id = ? AND state = 'pending' AND op_key <> ?").bind(op.id, op.opKey).first()
      if (other) await recoverOne(r2, db, other, nowMs)
      const cur = await readR2(r2, op.id)
      if (op.kind === 'create' && cur.body) return { ok: false, reason: 'conflict' }
      if (op.kind !== 'create' && !cur.body) return { ok: false, reason: 'missing' }
      let ev = await lastRev(db, op.id)
      if (cur.body && (cur.rev > ev.rev || ev.n === 0)) { await reconcileOne(db, op.id, cur, nowMs); ev = await lastRev(db, op.id) }
      const rev = Math.max(cur.rev, ev.rev) + 1
      await db.prepare("INSERT INTO intake_intent (op_key, reservation_id, rev, prev_rev, kind, status, previous_id, state, at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?) ON CONFLICT(op_key) DO UPDATE SET reservation_id = excluded.reservation_id, rev = excluded.rev, prev_rev = excluded.prev_rev, kind = excluded.kind, status = excluded.status, previous_id = excluded.previous_id, state = 'pending', at = excluded.at")
        .bind(op.opKey, op.id, rev, cur.rev, op.kind, op.status, op.previousId, nowMs).run()
      it = await db.prepare('SELECT * FROM intake_intent WHERE op_key = ?').bind(op.opKey).first()
    }
  } catch { return { ok: false, reason: 'd1' } }

  // ② R2 — 이미 그 판이면 건너뛴다(끊긴 뒤 재시도)
  let body: any = null
  try {
    const cur = await readR2(r2, it.reservation_id)
    if (it.kind === 'delete') {
      if (cur.body) {
        if (cur.rev !== Number(it.prev_rev)) return await abort(db, it)
        await r2.delete(rKey(it.reservation_id))
      } else landedBefore = true
    } else if (cur.body && cur.rev === Number(it.rev)) {
      body = cur.body; landedBefore = true
    } else {
      if (cur.rev !== Number(it.prev_rev) || (Number(it.prev_rev) === 0 && cur.body && it.kind === 'create')) return await abort(db, it)
      body = op.build!(cur.body, Number(it.rev))
      const res = await putR2(r2, it.reservation_id, body, cur.etag)
      if (res === null) return await abort(db, it)
    }
  } catch { return { ok: false, reason: 'r2' } }

  // ③ 커밋 — 실패해도 본 기록은 이미 맞다. 의도가 pending 으로 남아 재시도·주기 정리가 마친다.
  //   앞선 시도에서 본 기록까지 됐던 재요청은 replay(그때 이미 성공 응답·알림이 나갔다).
  const replay = resumed && landedBefore
  try { await commit(db, it, nowMs); return { ok: true, rev: Number(it.rev), replay, committed: true, body } }
  catch { return { ok: true, rev: Number(it.rev), replay, committed: false, body } }
}
async function abort(db: IntakeDb, it: any): Promise<OpOut> {
  try { await db.prepare("UPDATE intake_intent SET state = 'aborted' WHERE op_key = ?").bind(it.op_key).run() } catch { /* 주기 정리가 취소 */ }
  return { ok: false, reason: 'conflict' }
}

async function recoverOne(r2: any, db: IntakeDb, it: any, nowMs: number): Promise<'committed' | 'aborted'> {
  const cur = await readR2(r2, it.reservation_id)
  const landed = it.kind === 'delete' ? !cur.body : (!!cur.body && cur.rev === Number(it.rev))
  if (landed) { await commit(db, it, nowMs); return 'committed' }
  await db.prepare("UPDATE intake_intent SET state = 'aborted' WHERE op_key = ? AND state = 'pending'").bind(it.op_key).run()
  return 'aborted'
}

/** 의도 없이 바뀐 본 기록(스위치 켜기 전 예약·D1 장애 때 예전 방식 저장)을 최종 상태 한 행으로 맞춘다. 묘비 뒤에는 하지 않는다. */
async function reconcileOne(db: IntakeDb, id: string, cur: { rev: number, body: any | null }, nowMs: number): Promise<boolean> {
  if (await isTomb(db, id)) return false
  const ev = await lastRev(db, id)
  if (cur.body) {
    if (ev.n > 0 && cur.rev <= ev.rev) return false
    const st = isIntakeStatus(cur.body.status) ? cur.body.status : 'pending'
    const prev = typeof cur.body.previousId === 'string' && RSV_ID.test(cur.body.previousId) ? cur.body.previousId : null
    await db.prepare("INSERT INTO intake_events (reservation_id, rev, kind, status, previous_id, at) VALUES (?, ?, 'reconciled', ?, ?, ?) ON CONFLICT(reservation_id, rev) DO NOTHING").bind(id, cur.rev, st, prev, nowMs).run()
    return true
  }
  if (ev.n === 0) return false
  const rev = ev.rev + 1
  await db.batch([
    db.prepare("INSERT INTO intake_events (reservation_id, rev, kind, status, previous_id, at) VALUES (?, ?, 'delete', 'deleted', NULL, ?) ON CONFLICT(reservation_id, rev) DO NOTHING").bind(id, rev, nowMs),
    db.prepare('INSERT INTO intake_tomb (reservation_id, rev, at) VALUES (?, ?, ?) ON CONFLICT(reservation_id) DO NOTHING').bind(id, rev, nowMs),
  ])
  return true
}

// ---------------- 처리기에서 부르는 함수 ----------------

/** 신청 저장. ok=false 면 처리기는 기존과 같은 503. replay=true 면 같은 요청번호의 이전 성공(알림 다시 안 보냄). */
export async function intakeCreate(env: any, db: IntakeDb, reservation: any, idem: string | null, nowMs: number): Promise<{ ok: true, replay: boolean, body: any } | { ok: false }> {
  const r2 = env?.R2
  if (!r2) return { ok: false }
  const opKey = 'c:' + (idem ?? reservation.id)
  try { const ex = await db.prepare('SELECT reservation_id FROM intake_intent WHERE op_key = ?').bind(opKey).first(); if (ex?.reservation_id) reservation.id = ex.reservation_id } catch { /* 아래에서 d1 실패로 처리 */ }
  let out = await runOp(r2, db, { opKey, id: reservation.id, kind: 'create', status: 'pending', previousId: null, build: (_c, rev) => ({ ...reservation, rev }) }, nowMs)
  if (!out.ok && out.reason === 'd1') {
    // D1 장애: 신청을 잃지 않도록 예전 방식으로 저장(판 없음). 주기 정리의 재조정이 나중에 이력 한 행으로 맞춘다.
    try {
      await r2.put(rKey(reservation.id), JSON.stringify(reservation, null, 2), { httpMetadata: { contentType: 'application/json' } })
      out = { ok: true, rev: 0, replay: false, committed: false, body: reservation }
    } catch { return { ok: false } }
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

/** 관리자 상태·메모·재예약 연결 변경. 응답 모양은 기존 처리기와 같고, 상태값·연결 번호가 틀리면 400 이 추가된다. */
export async function intakeAdminUpdate(c: any, db: IntakeDb): Promise<Response> {
  const r2 = c.env?.R2
  const id = c.req.param('id')
  let body: any
  try { body = await c.req.json() } catch { return c.json({ error: '예약 상태 업데이트 실패' }, 500) }
  if (body?.status && !isIntakeStatus(body.status)) return c.json({ error: '허용되지 않는 상태값입니다' }, 400)
  const hasPrev = body && Object.prototype.hasOwnProperty.call(body, 'previousId')
  let prevId: string | null | undefined = undefined
  try {
    if (!RSV_ID.test(id) || await isTomb(db, id)) return c.json({ error: '예약을 찾을 수 없습니다' }, 404)
    if (hasPrev) {
      if (body.previousId === null || body.previousId === '') prevId = null
      else if (typeof body.previousId !== 'string' || !RSV_ID.test(body.previousId) || body.previousId === id
        || await isTomb(db, body.previousId) || !(await r2.get(rKey(body.previousId)))) return c.json({ error: '연결할 수 없는 예약번호입니다' }, 400)
      else prevId = body.previousId
    }
    const idem = idemKeyOf(c)
    for (let attempt = 0; attempt < 2; attempt++) {
      const cur = await readR2(r2, id)
      if (!cur.body) return c.json({ error: '예약을 찾을 수 없습니다' }, 404)
      const status = body.status || (isIntakeStatus(cur.body.status) ? cur.body.status : 'pending')
      const previousId = prevId === undefined ? (typeof cur.body.previousId === 'string' ? cur.body.previousId : null) : prevId
      const nowMs = Date.now()
      const out = await runOp(r2, db, {
        opKey: `u:${id}:${idem ?? crypto.randomUUID()}`, id, kind: 'update', status, previousId,
        build: (curBody, rev) => {
          const next: any = { ...curBody }
          if (body.status) next.status = body.status
          if (body.adminMemo !== undefined) next.adminMemo = body.adminMemo
          if (prevId === null) delete next.previousId
          else if (prevId) next.previousId = prevId
          next.updatedAt = new Date(nowMs).toISOString()
          next.rev = rev
          return next
        },
      }, nowMs)
      if (out.ok) return out.body ? c.json({ success: true, reservation: out.body }) : c.json({ error: '예약을 찾을 수 없습니다' }, 404)
      if (out.reason === 'missing' || out.reason === 'deleted') return c.json({ error: '예약을 찾을 수 없습니다' }, 404)
      if (out.reason !== 'conflict') break
    }
  } catch { /* 아래 500 */ }
  return c.json({ error: '예약 상태 업데이트 실패' }, 500)
}

/** 관리자 삭제: 본 기록을 지우고 삭제 표시를 남긴다. 이미 없으면 기존처럼 성공. false 면 처리기는 500. */
export async function intakeDelete(env: any, db: IntakeDb, id: string, idem: string | null, nowMs: number): Promise<boolean> {
  const r2 = env?.R2
  if (!RSV_ID.test(id)) { await r2.delete(rKey(id)); return true }
  const out = await runOp(r2, db, { opKey: `d:${id}:${idem ?? crypto.randomUUID()}`, id, kind: 'delete', status: 'deleted', previousId: null }, nowMs)
  if (out.ok) return true
  if (out.reason === 'missing' || out.reason === 'deleted') return true
  return false
}

// ---------------- 주기 정리(기존 만료 정리 흐름에서) ----------------

/** 버려진 의도 마무리 → 의도 없이 바뀐 본 기록 재조정 → 180일 지난 이력·의도·삭제 표시 삭제. 스위치 꺼짐이면 아무것도 안 한다. */
export async function intakeMaintenance(env: any, nowMs: number, opts: { attempts?: number, maxGets?: number } = {}): Promise<{ ok: boolean, state: 'off' | 'done' | 'failed' }> {
  const db = intakeDb(env)
  if (!db || !env?.R2) return { ok: true, state: 'off' }
  const attempts = opts.attempts ?? 3
  for (let i = 0; i < attempts; i++) {
    try {
      const pend = (await db.prepare("SELECT * FROM intake_intent WHERE state = 'pending' AND at <= ?").bind(nowMs - PENDING_GRACE_MS).all()).results
      for (const it of pend) await recoverOne(env.R2, db, it, nowMs)
      await reconcileAll(env.R2, db, nowMs, opts.maxGets ?? 100)
      await purgeIntake(db, nowMs)
      return { ok: true, state: 'done' }
    } catch { /* 다음 시도 */ }
  }
  return { ok: false, state: 'failed' }
}

async function reconcileAll(r2: any, db: IntakeDb, nowMs: number, maxGets: number) {
  const cutoff = nowMs - INTAKE_RETENTION_DAYS * 86400000
  const inR2 = new Map<string, number>()
  let cursor: string | undefined, complete = false
  for (let page = 0; page < 100; page++) {
    const l = await r2.list({ prefix: 'data/reservations/', cursor })
    for (const o of l?.objects || []) {
      const m = /^data\/reservations\/(rsv-[^/]+)\.json$/.exec(o.key)
      if (m && RSV_ID.test(m[1])) inR2.set(m[1], o.uploaded ? new Date(o.uploaded).getTime() : nowMs)
    }
    if (!l?.truncated) { complete = true; break }
    cursor = l.cursor
  }
  const known = new Set((await db.prepare('SELECT DISTINCT reservation_id AS id FROM intake_events').bind().all()).results.map((r: any) => r.id))
  const tombs = new Set((await db.prepare('SELECT reservation_id AS id FROM intake_tomb').bind().all()).results.map((r: any) => r.id))
  const pend = new Set((await db.prepare("SELECT reservation_id AS id FROM intake_intent WHERE state = 'pending'").bind().all()).results.map((r: any) => r.id))
  let gets = 0
  for (const [id, uploaded] of inR2) {
    if (known.has(id) || tombs.has(id) || pend.has(id) || uploaded < cutoff) continue
    if (gets++ >= maxGets) break
    await reconcileOne(db, id, await readR2(r2, id), nowMs)
  }
  if (!complete) return // 목록을 끝까지 못 읽으면 「없음 = 삭제」로 보지 않는다
  for (const id of known) if (!inR2.has(id) && !tombs.has(id) && !pend.has(id)) await reconcileOne(db, id, { rev: 0, body: null }, nowMs)
}

async function purgeIntake(db: IntakeDb, nowMs: number) {
  const cutoff = nowMs - INTAKE_RETENTION_DAYS * 86400000
  const top = Number((await db.prepare('SELECT MAX(seq) AS m FROM intake_events WHERE at < ?').bind(cutoff).first())?.m || 0)
  await db.batch([
    db.prepare('DELETE FROM intake_events WHERE at < ?').bind(cutoff),
    db.prepare('DELETE FROM intake_intent WHERE at < ?').bind(cutoff),
    db.prepare('DELETE FROM intake_tomb WHERE at < ?').bind(cutoff),
    db.prepare("INSERT INTO intake_meta (k, v) VALUES ('floor', ?) ON CONFLICT(k) DO UPDATE SET v = MAX(v, excluded.v)").bind(top),
  ])
}

// ---------------- 원내 피드(읽기) ----------------
export type IntakeEvent = { seq: number, webReservationId: string, rev: number, kind: string, status: string, previousId?: string, atMs: number }

/** 원내가 커서 뒤 변경분만 가져간다. 커서가 180일 정리 구간보다 앞이면 resync(남아 있는 번호별 최신 판). 환자 정보 없음. */
export async function readIntakeEvents(db: IntakeDb, cursorIn: unknown, limitIn: unknown) {
  const cursor = Math.max(0, Math.floor(Number(cursorIn) || 0))
  const limit = Math.max(1, Math.min(500, Math.floor(Number(limitIn) || 100)))
  const map = (r: any): IntakeEvent => ({ seq: Number(r.seq), webReservationId: r.reservation_id, rev: Number(r.rev), kind: r.kind, status: r.status, ...(r.previous_id ? { previousId: r.previous_id } : {}), atMs: Number(r.at) })
  const floor = Number((await db.prepare("SELECT v FROM intake_meta WHERE k = 'floor'").bind().first())?.v || 0)
  if (cursor < floor) {
    const rows = (await db.prepare('SELECT e.* FROM intake_events e JOIN (SELECT reservation_id, MAX(rev) AS r FROM intake_events GROUP BY reservation_id) m ON m.reservation_id = e.reservation_id AND m.r = e.rev WHERE e.reservation_id NOT IN (SELECT reservation_id FROM intake_tomb) ORDER BY e.seq').bind().all()).results
    const top = Number((await db.prepare('SELECT MAX(seq) AS m FROM intake_events').bind().first())?.m || floor)
    return { format: INTAKE_EVENTS_FORMAT, cursor: Math.max(top, floor), items: rows.map(map), more: false, resync: true as const }
  }
  const rows = (await db.prepare('SELECT * FROM intake_events WHERE seq > ? ORDER BY seq LIMIT ?').bind(cursor, limit + 1).all()).results
  const items = rows.slice(0, limit).map(map)
  return { format: INTAKE_EVENTS_FORMAT, cursor: items.length ? items[items.length - 1].seq : cursor, items, more: rows.length > limit }
}

/** 원내 피드 경로 자리. 스위치 꺼짐(기본)이면 다음 처리로 넘겨 이 경로가 없던 때와 같다. 인증은 원내와 정한 뒤. */
export function registerIntakeFeed(app: Hono<any>) {
  app.use('/api/intake/feed', async (c, next) => {
    if ((c.env as any)?.BD_INTAKE_FEED_ON !== '1') return next()
    c.header('Cache-Control', NO_STORE)
    return c.json({ ok: false, error: 'auth-not-configured' }, 403)
  })
}
