// ============================================================
// 광고 유입 경로 기록 (병원 요청 BD-WEB-20261221-01, 방식 A04 — 2026-12-21 원장 결정)
// ------------------------------------------------------------
// 동의 창 없이, 개인정보 처리방침(privacy.html 제8조 「광고 유입 경로 기록」)에 적는 방식.
// 한국어 자체 예약 신청이 서버에 저장된 뒤에만, 그 예약번호에 광고 매체 구분과 유입·저장 시각을
// 병원 전용 저장소(BD_JOURNEY_DB, 표 journey_links)에 한 번 연결한다.
//
// · 기본 꺼짐: BD_JOURNEY_ON === '1' 이고 BD_JOURNEY_DB 바인딩이 있어야 켜진다.
//   꺼져 있으면 설정 API 가 {on:false} 만 돌려주고 화면 스크립트(public/static/bd-journey.js)는 아무것도 저장하지 않는다.
// · 수집: 매체 구분(naver·google·meta·daangn·kakao·unknown), 유입 시각, 저장 시각. 방문번호·쿠키 없음.
//   검색어·광고 클릭 ID·주소·IP·기기 정보 없음.
// · 외부 전송 없음: 이 파일은 fetch·console 을 쓰지 않는다(예약번호가 로그에 남지 않게).
// · 삭제: 저장 후 180일 지나면 삭제, 관리자가 예약을 지우면 연결도 삭제. 환자 요청은 병원 전화로 받아 관리자가 예약 삭제.
// ============================================================
import type { Hono } from 'hono'

export const JOURNEY_CHANNELS = ['naver', 'google', 'meta', 'daangn', 'kakao', 'unknown'] as const
export const JOURNEY_TOUCH_TTL_MS = 30 * 60 * 1000
export const JOURNEY_RETENTION_DAYS = 180
const CLOCK_SKEW_MS = 2 * 60 * 1000
export const RSV_RE = /^rsv-\d{10,16}-[a-z0-9]{1,12}$/
export const NO_STORE = 'private, no-store'

export type JourneyEnv = {
  BD_JOURNEY_ON?: string
  BD_JOURNEY_COUNT_ON?: string
  BD_JOURNEY_DB?: D1Database
  CRON_SECRET?: string  // 정기 만료 정리(크론 워커) 인증 — src/lib/journey-maintenance.ts
}

/** 켜짐 조건을 한곳에서 판단한다. 하나라도 빠지면 null(꺼짐). */
export function journeyConfig(env: any): { db: D1Database } | null {
  const e = (env || {}) as JourneyEnv
  if (e.BD_JOURNEY_ON !== '1') return null
  const db = e.BD_JOURNEY_DB
  if (!db || typeof (db as any).prepare !== 'function') return null
  return { db }
}

export function kstDay(ms: number): string {
  return new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10)
}
/** 예약 본문의 bdJourney: 정확히 {channel, at} 두 항목만 받는다. */
export function parseTouch(raw: any, nowMs: number): { channel: string, at: number } | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  if (Object.keys(raw).sort().join(',') !== 'at,channel') return null
  const { channel, at } = raw
  if (typeof channel !== 'string' || !(JOURNEY_CHANNELS as readonly string[]).includes(channel)) return null
  if (!Number.isSafeInteger(at) || at > nowMs + CLOCK_SKEW_MS || nowMs - at >= JOURNEY_TOUCH_TTL_MS) return null
  return { channel, at }
}
export async function purgeExpired(db: D1Database, nowMs: number) {
  const cutoff = nowMs - JOURNEY_RETENTION_DAYS * 86400000
  await db.prepare('DELETE FROM journey_links WHERE saved_at < ?').bind(cutoff).run()
  try { await db.prepare('DELETE FROM journey_optout WHERE requested_at < ?').bind(cutoff).run() } catch { /* 0016 미적용 */ }
}

/**
 * 예약 저장 성공 뒤에만 부른다. 꺼짐·형식 오류면 null(아무 일 없음).
 * 돌려주는 Promise 는 절대 거부되지 않는다(실패해도 예약 응답·알림에 영향 없음).
 */
export function journeyLinkJob(env: any, reservationId: string, raw: any, nowMs: number): Promise<void> | null {
  try {
    const cfg = journeyConfig(env)
    if (!cfg || typeof reservationId !== 'string' || !RSV_RE.test(reservationId)) return null
    const touch = parseTouch(raw, nowMs)
    if (!touch) return null
    return (async () => {
      // 같은 예약번호(기본 키)가 이미 있으면 덮어쓰지 않고 무시한다.
      // 거부 목록(journey_optout, 0016)에 있는 예약번호는 남기지 않는다. 표가 없으면 오류 → 저장 안 함(안전 쪽 실패).
      await cfg.db.prepare(
        'INSERT OR IGNORE INTO journey_links (reservation_id, channel, touch_at, saved_at, kst_day) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM journey_optout WHERE reservation_id = ?)'
      ).bind(reservationId, touch.channel, touch.at, nowMs, kstDay(nowMs), reservationId).run()
      await purgeExpired(cfg.db, nowMs)
    })().catch(() => { /* 조용히 무시: 외부 로그에 번호를 남기지 않는다 */ })
  } catch {
    return null
  }
}

export function sameOrigin(c: any): boolean {
  const origin = c.req.header('Origin')
  try { return !!origin && origin === new URL(c.req.url).origin } catch { return false }
}

/** 예약 처리기에서 한 줄로 부르는 진입점. 어떤 경우에도 throw 하지 않는다. */
export function scheduleJourneyLink(c: any, reservationId: string, body: any) {
  try {
    if (!journeyConfig(c.env)) return // 꺼짐: 본문을 보지도 않는다
    if (!sameOrigin(c)) return        // 같은 사이트의 예약 화면에서 온 신청만
    const job = journeyLinkJob(c.env, reservationId, body && body.bdJourney, Date.now())
    if (!job) return
    let ctx: any = null
    try { ctx = c.executionCtx } catch { ctx = null }
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(job)
  } catch { /* 측정은 접수된 예약을 바꾸지 않는다 */ }
}

/** 관리자가 예약을 지우면 그 예약번호의 연결 기록도 지운다. 스위치가 꺼져 있어도 바인딩이 있으면 지운다. 절대 throw 하지 않는다. */
export async function deleteJourneyLinkForReservation(env: any, reservationId: string, alsoOptout = false): Promise<number> {
  try {
    const db = (env as JourneyEnv)?.BD_JOURNEY_DB
    if (!db || typeof (db as any).prepare !== 'function' || typeof reservationId !== 'string' || !reservationId) return 0
    const r: any = await db.prepare('DELETE FROM journey_links WHERE reservation_id = ?').bind(reservationId).run()
    if (alsoOptout) { try { await db.prepare('DELETE FROM journey_optout WHERE reservation_id = ?').bind(reservationId).run() } catch { /* 0016 미적용 */ } }
    return Number(r?.meta?.changes || 0)
  } catch {
    return 0
  }
}

export function safeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

export type JourneyAdminCheck = (c: any) => Promise<boolean>

export function registerJourneyPilot(app: Hono<any>, isAdmin: JourneyAdminCheck) {
  // 공개 설정: 켜짐 여부만. 익명 횟수 집계(A02, src/lib/journey-count.ts)가 켜져 있을 때만 count:true.
  app.get('/api/journey/config', (c) => {
    c.header('Cache-Control', NO_STORE)
    c.header('X-Robots-Tag', 'noindex')
    const env = c.env as JourneyEnv
    const out: Record<string, boolean> = { on: !!journeyConfig(env) }
    if (env?.BD_JOURNEY_COUNT_ON === '1' && env?.BD_JOURNEY_DB) out.count = true
    return c.json(out)
  })

  // 관리자 일별 집계: 한국시간 저장 일자 × 매체. 3건 미만은 숫자 대신 「3 미만」.
  app.get('/api/admin/journey/daily', async (c) => {
    c.header('Cache-Control', NO_STORE)
    if (!(await isAdmin(c))) return c.json({ error: '인증이 필요합니다' }, 401)
    const db = (c.env as JourneyEnv)?.BD_JOURNEY_DB
    const on = !!journeyConfig(c.env)
    if (!db) return c.json({ on, rows: [] })
    const days = Math.min(JOURNEY_RETENTION_DAYS, Math.max(1, parseInt(c.req.query('days') || '30', 10) || 30))
    const now = Date.now()
    try {
      await purgeExpired(db, now)
      const since = kstDay(now - (days - 1) * 86400000)
      const res: any = await db.prepare(
        'SELECT kst_day AS day, channel, COUNT(*) AS n FROM journey_links WHERE kst_day >= ? GROUP BY kst_day, channel ORDER BY kst_day DESC, channel'
      ).bind(since).all()
      const rows = (res?.results || []).map((r: any) => ({ day: r.day, channel: r.channel, count: Number(r.n) < 3 ? '3 미만' : Number(r.n) }))
      return c.json({ on, days, retentionDays: JOURNEY_RETENTION_DAYS, rows })
    } catch {
      return c.json({ error: '집계를 불러오지 못했습니다' }, 503)
    }
  })
}


