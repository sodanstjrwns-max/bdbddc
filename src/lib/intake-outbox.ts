// ============================================================
// 본 기록(R2) + 변경 이력(D1) 원자성 모의 — 의도 먼저(outbox) + 멱등 재시도 + 재조정 (BD-WEB-20261222-03, 가상 시험 전용)
// ------------------------------------------------------------
// · 어떤 경로에도 등록하지 않는다. 기존 예약 처리기(R2 JSON 덮어쓰기)는 바꾸지 않는다.
// · 가상 번호·판(rev)·상태·가상 칸(slot)만 다룬다. 이름·연락처·수납은 없다.
// · R2 와 D1 은 트랜잭션을 공유하지 않는다. 그래서 순서를 이렇게 둔다.
//   ① D1: 의도 행(intent, state=pending)을 먼저 쓴다. op_key 는 요청마다 하나(재시도 때 같은 값).
//   ② R2: 직전 판(prev_rev)과 같을 때만 쓴다(조건부 쓰기, 실제 R2 는 onlyIf etag). 이미 rev 로 써져 있으면 건너뛴다.
//   ③ D1 batch(원자): 의도 committed + 피드 행 추가(UNIQUE(reservation_id, rev) 로 중복 불가).
//   어느 단계에서 끊겨도 같은 op_key 재시도나 recoverPending() 이 앞으로 마치거나(②가 됐으면) 취소한다(②가 안 됐으면).
//   피드 seq 는 ③에서 매겨진다 → 원내 커서가 늦게 커밋된 행을 건너뛰지 않는다.
// · 삭제·거부는 묘비. 묘비 뒤에는 같은 번호에 대한 옛 요청 재시도·버려진 의도가 R2 를 되살리거나 피드를 만들지 않는다.
// ============================================================

export const OUTBOX_SCHEMA = `
CREATE TABLE IF NOT EXISTS intake_intent (
  op_key TEXT PRIMARY KEY,
  reservation_id TEXT NOT NULL,
  rev INTEGER NOT NULL,
  prev_rev INTEGER NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  slot TEXT,
  state TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS intake_intent_one_pending ON intake_intent(reservation_id) WHERE state = 'pending';
CREATE TABLE IF NOT EXISTS intake_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id TEXT NOT NULL,
  rev INTEGER NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  slot TEXT,
  at INTEGER NOT NULL,
  UNIQUE(reservation_id, rev)
);
CREATE TABLE IF NOT EXISTS intake_tomb (reservation_id TEXT PRIMARY KEY, rev INTEGER NOT NULL, kind TEXT NOT NULL);
`

export type OpKind = 'create' | 'update' | 'delete' | 'refuse'
export type Op = { opKey: string, id: string, kind: OpKind, status?: string, slot?: string }
export type OpResult = { ok: true, rev: number, replay: boolean } | { ok: false, reason: 'deleted' | 'missing' | 'exists' | 'conflict' | 'pending-other' }

type Stmt = { bind(...a: any[]): Stmt, run(): Promise<any>, all(): Promise<{ results: any[] }>, first(): Promise<any> }
export type DbLike = { prepare(sql: string): Stmt, batch(stmts: Stmt[]): Promise<any> }
export type R2Obj = { etag: string, json(): Promise<any> }
export type R2Like = {
  get(k: string): Promise<R2Obj | null>,
  put(k: string, v: string, o?: { onlyIf?: { etagMatches?: string, absent?: boolean } }): Promise<any | null>,
  delete(k: string): Promise<void>,
}
export const keyOf = (id: string) => `virtual/reservations/${id}.json`

async function readR2(r2: R2Like, id: string): Promise<{ rev: number, etag: string | null, body: any | null }> {
  const o = await r2.get(keyOf(id))
  if (!o) return { rev: 0, etag: null, body: null }
  const body = await o.json()
  return { rev: Number(body?.rev) || 0, etag: o.etag, body }
}

/** ② 단계: R2 를 intent 대로 만든다. 이미 되어 있으면 아무것도 안 한다(멱등). 됐는지 여부를 돌려준다. */
async function applyToR2(r2: R2Like, it: any): Promise<'done' | 'conflict'> {
  const cur = await readR2(r2, it.reservation_id)
  const isRemove = it.kind === 'delete' || it.kind === 'refuse'
  if (isRemove) {
    if (!cur.body) return 'done' // 이미 지워짐
    if (cur.rev !== it.prev_rev) return 'conflict'
    await r2.delete(keyOf(it.reservation_id))
    return 'done'
  }
  if (cur.rev === it.rev) return 'done' // 이미 써짐(끊긴 뒤 재시도)
  if (cur.rev !== it.prev_rev) return 'conflict'
  const body = JSON.stringify({ id: it.reservation_id, rev: it.rev, status: it.status, slot: it.slot ?? null })
  const r = await r2.put(keyOf(it.reservation_id), body, cur.etag ? { onlyIf: { etagMatches: cur.etag } } : { onlyIf: { absent: true } })
  return r === null ? 'conflict' : 'done'
}

/** ③ 단계: 의도 커밋 + 피드 행(+ 묘비)을 한 batch 로. 여러 번 불려도 결과가 같다. */
async function commit(db: DbLike, it: any, nowMs: number) {
  const s = [
    db.prepare("UPDATE intake_intent SET state = 'committed' WHERE op_key = ?").bind(it.op_key),
    db.prepare('INSERT INTO intake_events (reservation_id, rev, kind, status, slot, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(reservation_id, rev) DO NOTHING')
      .bind(it.reservation_id, it.rev, it.kind, it.status, it.slot ?? null, nowMs),
  ]
  if (it.kind === 'delete' || it.kind === 'refuse')
    s.push(db.prepare('INSERT INTO intake_tomb (reservation_id, rev, kind) VALUES (?, ?, ?) ON CONFLICT(reservation_id) DO NOTHING').bind(it.reservation_id, it.rev, it.kind))
  await db.batch(s)
}

/** 한 번의 변경 요청. 같은 opKey 로 몇 번을 다시 불러도 R2·피드에 한 번만 반영된다. */
export async function recordOp(env: { r2: R2Like, db: DbLike }, op: Op, nowMs: number): Promise<OpResult> {
  const { r2, db } = env
  let it = await db.prepare('SELECT * FROM intake_intent WHERE op_key = ?').bind(op.opKey).first()
  if (it?.state === 'committed') return { ok: true, rev: Number(it.rev), replay: true }
  if (it?.state === 'aborted') it = null // 취소된 시도는 새로 계산
  if (!it) {
    if (await db.prepare('SELECT 1 FROM intake_tomb WHERE reservation_id = ?').bind(op.id).first()) return { ok: false, reason: 'deleted' }
    const other = await db.prepare("SELECT op_key FROM intake_intent WHERE reservation_id = ? AND state = 'pending'").bind(op.id).first()
    if (other) { await recoverOne(env, other.op_key, nowMs); return recordOp(env, op, nowMs) }
    const cur = await readR2(r2, op.id)
    if (op.kind === 'create' && cur.body) return { ok: false, reason: 'exists' }
    if (op.kind !== 'create' && !cur.body) return { ok: false, reason: 'missing' }
    const lastEv = Number((await db.prepare('SELECT MAX(rev) m FROM intake_events WHERE reservation_id = ?').bind(op.id).first())?.m || 0)
    if (cur.rev !== lastEv) await reconcileOne(env, op.id, nowMs) // 이력이 본 기록보다 뒤처졌으면 먼저 맞춘다
    const status = op.kind === 'delete' ? 'deleted' : op.kind === 'refuse' ? 'refused' : String(op.status || cur.body?.status || 'pending')
    const slot = op.kind === 'delete' || op.kind === 'refuse' ? null : (op.slot ?? cur.body?.slot ?? null)
    const ins = await db.prepare("INSERT INTO intake_intent (op_key, reservation_id, rev, prev_rev, kind, status, slot, state, at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?) ON CONFLICT(op_key) DO UPDATE SET reservation_id = excluded.reservation_id, rev = excluded.rev, prev_rev = excluded.prev_rev, kind = excluded.kind, status = excluded.status, slot = excluded.slot, state = 'pending', at = excluded.at")
      .bind(op.opKey, op.id, cur.rev + 1, cur.rev, op.kind, status, slot, nowMs).run()
    void ins
    it = await db.prepare('SELECT * FROM intake_intent WHERE op_key = ?').bind(op.opKey).first()
  }
  const r = await applyToR2(r2, it)
  if (r === 'conflict') {
    await db.prepare("UPDATE intake_intent SET state = 'aborted' WHERE op_key = ?").bind(it.op_key).run()
    return { ok: false, reason: 'conflict' }
  }
  await commit(db, it, nowMs)
  return { ok: true, rev: Number(it.rev), replay: false }
}

/** 버려진 의도 하나 정리: R2 가 이미 그 판이면 커밋, 아니면 취소(R2 는 건드리지 않는다 — 요청자가 성공을 못 받았으므로). */
async function recoverOne(env: { r2: R2Like, db: DbLike }, opKey: string, nowMs: number): Promise<'committed' | 'aborted' | 'none'> {
  const it = await env.db.prepare("SELECT * FROM intake_intent WHERE op_key = ? AND state = 'pending'").bind(opKey).first()
  if (!it) return 'none'
  const cur = await readR2(env.r2, it.reservation_id)
  const isRemove = it.kind === 'delete' || it.kind === 'refuse'
  const landed = isRemove ? (!cur.body && it.prev_rev > 0) : cur.rev === Number(it.rev)
  if (landed) { await commit(env.db, it, nowMs); return 'committed' }
  await env.db.prepare("UPDATE intake_intent SET state = 'aborted' WHERE op_key = ?").bind(opKey).run()
  return 'aborted'
}

/** 주기 정리: 오래된 pending 의도 전부. */
export async function recoverPending(env: { r2: R2Like, db: DbLike }, nowMs: number, olderThanMs = 0): Promise<{ committed: number, aborted: number }> {
  const rows = (await env.db.prepare("SELECT op_key FROM intake_intent WHERE state = 'pending' AND at <= ?").bind(nowMs - olderThanMs).all()).results
  let committed = 0, aborted = 0
  for (const r of rows) { const x = await recoverOne(env, r.op_key, nowMs); if (x === 'committed') committed++; else if (x === 'aborted') aborted++ }
  return { committed, aborted }
}

/**
 * 재조정: 의도 없이 R2 만 바뀐 경우(이 방식을 우회한 옛 처리기·수동 수정) 최종 상태만 맞춘다.
 * 중간 판은 알 수 없으므로 kind=reconciled 한 행으로 남긴다(묘비가 있으면 아무것도 안 한다).
 */
export async function reconcileOne(env: { r2: R2Like, db: DbLike }, id: string, nowMs: number): Promise<boolean> {
  if (await env.db.prepare('SELECT 1 FROM intake_tomb WHERE reservation_id = ?').bind(id).first()) return false
  const cur = await readR2(env.r2, id)
  const last = Number((await env.db.prepare('SELECT MAX(rev) m FROM intake_events WHERE reservation_id = ?').bind(id).first())?.m || 0)
  if (cur.body && cur.rev > last) {
    await env.db.prepare("INSERT INTO intake_events (reservation_id, rev, kind, status, slot, at) VALUES (?, ?, 'reconciled', ?, ?, ?) ON CONFLICT(reservation_id, rev) DO NOTHING").bind(id, cur.rev, cur.body.status, cur.body.slot ?? null, nowMs).run()
    return true
  }
  if (!cur.body && last > 0) {
    const rev = last + 1
    await env.db.batch([
      env.db.prepare("INSERT INTO intake_events (reservation_id, rev, kind, status, slot, at) VALUES (?, ?, 'delete', 'deleted', NULL, ?) ON CONFLICT(reservation_id, rev) DO NOTHING").bind(id, rev, nowMs),
      env.db.prepare("INSERT INTO intake_tomb (reservation_id, rev, kind) VALUES (?, ?, 'delete') ON CONFLICT(reservation_id) DO NOTHING").bind(id, rev),
    ])
    return true
  }
  return false
}
