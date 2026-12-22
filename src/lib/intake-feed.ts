// ============================================================
// 홈페이지 신청 → 원내 증분 피드 bd-intake-feed-v1 (BD-WEB-20261222-02, 가상 시험 전용)
// ------------------------------------------------------------
// · 이 파일은 어떤 경로(app.get/post)에도 등록되지 않는다. 내보내기는 계속 차단 상태다.
//   시험(scripts/test-intake-feed.mjs)이 로컬 sqlite 와 가짜 R2 로만 부른다.
// · 생산(홈페이지): 기존 예약 처리기는 바꾸지 않는다. 주기적으로 R2 예약 목록을 훑어(scanReservations)
//   새 신청·상태/내용 변경·취소·삭제를 감지해 피드 행을 붙인다. 피드 저장소에는 환자 정보를 두지 않는다
//   (예약번호·판(rev)·상태·시각만). 바뀜 판정도 상태 + updatedAt/createdAt 만으로 한다.
// · 소비(원내): 커서(seq)만 들고 와서 그 뒤 변경분만 가져간다(readFeed). 원내 → 홈페이지 방향으로는
//   커서·개수 외에 아무것도 보내지 않는다(환자 정보·수납·덴트웹 결과를 돌려보내지 않는다).
// · 순서 보장: 원내는 예약번호별 rev 가 더 큰 것만 반영(applyFeed) → 중복·역순·재전송에도 결과가 같다.
//   삭제는 묘비(kind=deleted, 신청 내용 없음)로 남겨 옛 기록이 다시 와도 되살아나지 않는다.
// · 광고 유입 매체(channel)는 피드에 넣지 않는다(BD_JOURNEY 원내 내보내기 차단 유지).
// · 테이블 정의는 가상이다 — migrations/ 에 넣지 않았다(운영 D1 에 적용되지 않게).
// ============================================================

export const FEED_FORMAT = 'bd-intake-feed-v1'
export const FEED_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'noshow'] as const
export type FeedStatus = typeof FEED_STATUSES[number] | 'unknown'
export type FeedKind = 'created' | 'changed' | 'cancelled' | 'deleted'
const RSV_ID = /^rsv-\d{10,16}-[a-z0-9]{1,12}$/

export const FEED_SCHEMA = `
CREATE TABLE IF NOT EXISTS intake_state (
  reservation_id TEXT PRIMARY KEY,
  rev INTEGER NOT NULL,
  status TEXT NOT NULL,
  marker TEXT NOT NULL,
  deleted_at INTEGER,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS intake_feed (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id TEXT NOT NULL,
  rev INTEGER NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS intake_feed_rid ON intake_feed(reservation_id, rev);
CREATE TABLE IF NOT EXISTS intake_meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL);
`

type D1Like = { prepare(sql: string): { bind(...a: any[]): any, run(): Promise<any>, all(): Promise<{ results: any[] }>, first(): Promise<any> } }

export function feedStatus(s: unknown): FeedStatus {
  return (FEED_STATUSES as readonly string[]).includes(String(s)) ? (s as FeedStatus) : 'unknown'
}
/** 바뀜 표지: 상태 + 마지막 수정 시각(관리자 수정 시 updatedAt 이 찍힌다). 환자 정보는 쓰지 않는다. */
function markerOf(r: any): string {
  return `${feedStatus(r?.status)}|${String(r?.updatedAt || r?.createdAt || '')}`
}

/**
 * 생산: 현재 예약 목록(R2 개별 파일에서 읽은 것)과 피드 상태를 비교해 변경분을 붙인다.
 * 여러 번 불려도(같은 목록이면) 새 행이 생기지 않는다(멱등).
 * complete=true(목록을 끝까지 다 읽었을 때)에만 「목록에 없음 = 삭제」로 본다 — 목록 읽기가 중간에 실패하면
 * 묘비를 만들지 않는다(멀쩡한 예약이 원내에서 지워지는 사고 방지).
 */
export async function scanReservations(db: D1Like, reservations: any[], nowMs: number, opts: { complete: boolean }): Promise<{ appended: number }> {
  let appended = 0
  const seen = new Set<string>()
  for (const r of reservations) {
    const id = r?.id
    if (typeof id !== 'string' || !RSV_ID.test(id) || seen.has(id)) continue
    seen.add(id)
    const status = feedStatus(r.status)
    const marker = markerOf(r)
    const cur = await db.prepare('SELECT rev, marker, deleted_at FROM intake_state WHERE reservation_id = ?').bind(id).first()
    if (cur && cur.deleted_at == null && cur.marker === marker) continue
    if (cur && cur.deleted_at != null) continue // 묘비 뒤 같은 번호 재등장은 받지 않는다(번호는 재사용되지 않음)
    const rev = cur ? Number(cur.rev) + 1 : 1
    const kind: FeedKind = !cur ? 'created' : status === 'cancelled' ? 'cancelled' : 'changed'
    await db.prepare('INSERT INTO intake_state (reservation_id, rev, status, marker, deleted_at, updated_at) VALUES (?, ?, ?, ?, NULL, ?) ON CONFLICT(reservation_id) DO UPDATE SET rev = excluded.rev, status = excluded.status, marker = excluded.marker, updated_at = excluded.updated_at')
      .bind(id, rev, status, marker, nowMs).run()
    await db.prepare('INSERT INTO intake_feed (reservation_id, rev, kind, status, at) VALUES (?, ?, ?, ?, ?)').bind(id, rev, kind, status, nowMs).run()
    appended++
  }
  // 목록에서 사라진 번호 = 삭제 → 묘비 (목록을 다 읽었을 때만)
  if (opts?.complete !== true) return { appended }
  const live = (await db.prepare('SELECT reservation_id, rev FROM intake_state WHERE deleted_at IS NULL').bind().all()).results
  for (const row of live) {
    if (seen.has(row.reservation_id)) continue
    const rev = Number(row.rev) + 1
    await db.prepare("UPDATE intake_state SET rev = ?, status = 'deleted', marker = 'deleted', deleted_at = ?, updated_at = ? WHERE reservation_id = ?").bind(rev, nowMs, nowMs, row.reservation_id).run()
    await db.prepare("INSERT INTO intake_feed (reservation_id, rev, kind, status, at) VALUES (?, ?, 'deleted', 'deleted', ?)").bind(row.reservation_id, rev, nowMs).run()
    appended++
  }
  return { appended }
}

export type FeedRequest = { treatment: string, date: string, time: string, name: string, phone: string, message: string }
export type FeedItem = {
  seq: number, webReservationId: string, rev: number, kind: FeedKind | 'snapshot', status: string, atMs: number,
  previousId?: string, request?: FeedRequest
}
export type FeedPage = { format: typeof FEED_FORMAT, cursor: number, items: FeedItem[], more: boolean, resync?: true }

/** 원내가 보내는 것은 이것뿐: 커서와 개수. */
export type FeedPull = { cursor: number, limit: number }

function requestOf(r: any): FeedRequest {
  const s = (v: unknown) => (v == null ? '' : String(v))
  return { treatment: s(r.treatment), date: s(r.date), time: s(r.time), name: s(r.name), phone: s(r.phone), message: s(r.message) }
}

/**
 * 소비: cursor 이후 변경분. 신청 내용(request)은 그 번호의 최신 판(rev)이고 삭제되지 않았을 때만 붙인다.
 * 커서가 정리(compactFeed)로 지워진 구간보다 앞이면 resync(전체 현재 목록)로 답한다.
 */
export async function readFeed(db: D1Like, getReservation: (id: string) => Promise<any | null>, pull: FeedPull): Promise<FeedPage> {
  const cursor = Math.max(0, Math.floor(Number(pull?.cursor) || 0))
  const limit = Math.max(1, Math.min(500, Math.floor(Number(pull?.limit) || 100)))
  const floor = Number((await db.prepare("SELECT v FROM intake_meta WHERE k = 'floor'").bind().first())?.v || 0)
  if (cursor < floor) {
    const top = Number((await db.prepare('SELECT MAX(seq) m FROM intake_feed').bind().first())?.m || floor)
    const rows = (await db.prepare('SELECT reservation_id, rev, status, updated_at FROM intake_state WHERE deleted_at IS NULL ORDER BY reservation_id').bind().all()).results
    const items: FeedItem[] = []
    for (const row of rows) {
      const it: FeedItem = { seq: top, webReservationId: row.reservation_id, rev: Number(row.rev), kind: 'snapshot', status: row.status, atMs: Number(row.updated_at) }
      await attach(it, getReservation)
      items.push(it)
    }
    return { format: FEED_FORMAT, cursor: top, items, more: false, resync: true }
  }
  const rows = (await db.prepare('SELECT f.seq, f.reservation_id, f.rev, f.kind, f.status, f.at, s.rev AS cur_rev, s.deleted_at FROM intake_feed f JOIN intake_state s ON s.reservation_id = f.reservation_id WHERE f.seq > ? ORDER BY f.seq LIMIT ?').bind(cursor, limit + 1).all()).results
  const more = rows.length > limit
  const items: FeedItem[] = []
  for (const row of rows.slice(0, limit)) {
    const it: FeedItem = { seq: Number(row.seq), webReservationId: row.reservation_id, rev: Number(row.rev), kind: row.kind, status: row.status, atMs: Number(row.at) }
    if (row.deleted_at == null && Number(row.cur_rev) === it.rev) await attach(it, getReservation)
    items.push(it)
  }
  return { format: FEED_FORMAT, cursor: items.length ? items[items.length - 1].seq : cursor, items, more }
}

async function attach(it: FeedItem, getReservation: (id: string) => Promise<any | null>) {
  const r = await getReservation(it.webReservationId)
  if (!r) return
  it.request = requestOf(r)
  if (typeof r.previousId === 'string' && RSV_ID.test(r.previousId) && r.previousId !== r.id) it.previousId = r.previousId
}

/**
 * 정리: 같은 번호의 더 새 판이 있는 옛 행은 지운다(증분 소비자는 최신 판만 있으면 된다).
 * 보존 기간이 지난 묘비는 행·상태를 지우고 floor 를 올린다 → 그보다 앞 커서는 resync.
 */
export async function compactFeed(db: D1Like, nowMs: number, tombstoneKeepMs: number): Promise<{ removed: number, floor: number }> {
  let removed = 0
  const sup = await db.prepare('DELETE FROM intake_feed WHERE seq < (SELECT MAX(seq) FROM intake_feed g WHERE g.reservation_id = intake_feed.reservation_id)').bind().run()
  removed += Number(sup?.meta?.changes || 0)
  const old = (await db.prepare('SELECT f.seq, f.reservation_id FROM intake_feed f JOIN intake_state s ON s.reservation_id = f.reservation_id WHERE s.deleted_at IS NOT NULL AND s.deleted_at < ?').bind(nowMs - tombstoneKeepMs).all()).results
  let floor = Number((await db.prepare("SELECT v FROM intake_meta WHERE k = 'floor'").bind().first())?.v || 0)
  for (const row of old) {
    await db.prepare('DELETE FROM intake_feed WHERE seq = ?').bind(row.seq).run()
    await db.prepare('DELETE FROM intake_state WHERE reservation_id = ?').bind(row.reservation_id).run()
    floor = Math.max(floor, Number(row.seq)); removed++
  }
  await db.prepare("INSERT INTO intake_meta (k, v) VALUES ('floor', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(floor).run()
  return { removed, floor }
}

// ---------------- 원내 쪽(가상 수신기) ----------------
export type ClinicEntry = { rev: number, status: string, deleted: boolean, request?: FeedRequest, previousId?: string }
export type ClinicStore = { cursor: number, entries: Map<string, ClinicEntry> }
export function newClinicStore(): ClinicStore { return { cursor: 0, entries: new Map() } }

/** 예약번호별로 더 큰 rev 만 반영. 같은·낮은 rev(중복·역순·재전송)는 버린다. 묘비는 신청 내용을 지운다. */
export function applyFeed(store: ClinicStore, items: FeedItem[]): { applied: number, ignored: number } {
  let applied = 0, ignored = 0
  for (const it of items) {
    if (!it || typeof it.webReservationId !== 'string' || !RSV_ID.test(it.webReservationId) || !Number.isSafeInteger(it.rev)) { ignored++; continue }
    const cur = store.entries.get(it.webReservationId)
    if (cur && cur.rev >= it.rev) { ignored++; continue }
    if (it.kind === 'deleted') store.entries.set(it.webReservationId, { rev: it.rev, status: 'deleted', deleted: true })
    else store.entries.set(it.webReservationId, { rev: it.rev, status: it.status, deleted: false, request: it.request ?? cur?.request, previousId: it.previousId ?? cur?.previousId })
    applied++
  }
  return { applied, ignored }
}

/** resync: 받은 현재 목록에 없는 번호는 묘비 처리(rev 는 유지해 옛 기록이 다시 와도 무시). */
export function applyResync(store: ClinicStore, page: FeedPage) {
  const ids = new Set(page.items.map(i => i.webReservationId))
  for (const [id, e] of store.entries) if (!ids.has(id) && !e.deleted) store.entries.set(id, { rev: e.rev, status: 'deleted', deleted: true })
  applyFeed(store, page.items)
}
