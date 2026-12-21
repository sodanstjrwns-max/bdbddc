// ============================================================
// 광고 매체 비공개 연결 시범 (병원 요청 BD-WEB-20261221-01, 2026-12-21)
// ------------------------------------------------------------
// 한국어 자체 예약 신청이 서버에 저장된 뒤에만, 그 예약번호에 광고 매체 구분 하나를
// 병원 전용 저장소(BD_JOURNEY_DB, 표 journey_links)에 한 번 연결한다.
//
// · 기본 꺼짐: BD_JOURNEY_ON === '1' 이고 BD_JOURNEY_SECRET(32자 이상, 관리자 세션 서명값과 다름)과
//   BD_JOURNEY_DB 바인딩이 모두 있어야 켜진다. 하나라도 없으면 설정 API 가 {on:false} 를 돌려주고
//   화면 스크립트(public/static/bd-journey.js)는 아무것도 저장하지 않는다.
// · 동의 방식: 가안 확정(BD-WEB-20261221-01-A01) — 첫 방문 화면의 선택 동의 띠에서 동의한 뒤에만
//   화면이 매체·방문번호를 만든다. 동의 전에는 sessionStorage 포함 아무것도 저장하지 않는다.
// · 동의 증거는 서버가 발급한 서명 영수증 쿠키(__Host-bd-journey-consent)뿐이다.
//   요청 본문·마케팅 동의 칸은 증거로 보지 않는다.
// · 수집 항목: 매체 구분, 임의 방문번호(crypto.randomUUID), 유입 시각, 저장 시각. 검색어·클릭 ID·주소 없음.
// · 외부 전송 없음: 이 파일은 fetch·console 을 쓰지 않는다(예약번호·방문번호가 로그에 남지 않게).
// ============================================================
import type { Hono } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'

export const JOURNEY_COOKIE = '__Host-bd-journey-consent'
export const JOURNEY_CONSENT_VERSION = '2026-12-21'
export const JOURNEY_CHANNELS = ['naver', 'google', 'meta', 'daangn', 'kakao', 'unknown'] as const
export const JOURNEY_TOUCH_TTL_MS = 30 * 60 * 1000
// 동의 효력(새 유입을 연결할 수 있는 기간): 발급 뒤 24시간. 쿠키 수명은 보존기간(180일)과 같게 두어 그동안 철회가 된다.
export const JOURNEY_RECEIPT_TTL_S = 24 * 60 * 60
export const JOURNEY_RETENTION_DAYS = 180
export const JOURNEY_COOKIE_MAX_AGE_S = JOURNEY_RETENTION_DAYS * 86400
const CLOCK_SKEW_MS = 2 * 60 * 1000
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const RSV_RE = /^rsv-\d{10,16}-[a-z0-9]{1,12}$/
const NO_STORE = 'private, no-store'

type JourneyEnv = {
  BD_JOURNEY_ON?: string
  BD_JOURNEY_SECRET?: string
  BD_JOURNEY_DB?: D1Database
  ADMIN_SESSION_SECRET?: string
}
/** 켜짐 조건을 한곳에서 판단한다. 하나라도 빠지면 null(꺼짐). */
export function journeyConfig(env: any): { secret: string, db: D1Database } | null {
  const e = (env || {}) as JourneyEnv
  if (e.BD_JOURNEY_ON !== '1') return null
  const secret = typeof e.BD_JOURNEY_SECRET === 'string' ? e.BD_JOURNEY_SECRET : ''
  if (secret.length < 32 || secret === e.ADMIN_SESSION_SECRET) return null
  const db = e.BD_JOURNEY_DB
  if (!db || typeof (db as any).prepare !== 'function') return null
  return { secret, db }
}

// ---------- 서명 영수증 ----------
const enc = new TextEncoder()
function b64url(buf: ArrayBuffer): string {
  let s = ''
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
async function hmac(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)))
}
function receiptMessage(version: string, issued: number, expires: number, nonce: string) {
  return `bd-journey-consent|v1|${version}|${issued}|${expires}|${nonce}`
}
/** v1.<동의문구판>.<발급초>.<만료초>.<nonce>.<서명> */
export async function issueReceipt(secret: string, nowMs: number): Promise<string> {
  const issued = Math.floor(nowMs / 1000), expires = issued + JOURNEY_RECEIPT_TTL_S
  const nonce = crypto.randomUUID().replace(/-/g, '')
  const sig = await hmac(secret, receiptMessage(JOURNEY_CONSENT_VERSION, issued, expires, nonce))
  return ['v1', JOURNEY_CONSENT_VERSION, issued, expires, nonce, sig].join('.')
}
/** 서명이 맞으면 영수증의 nonce(철회 때 연결 기록을 찾는 열쇠)를, 아니면 null.
 *  allowExpired 는 철회 전용: 동의 효력(24시간)이 지나도 발급 뒤 180일까지는 nonce 를 돌려준다. */
export async function readReceipt(secret: string, value: string | undefined, nowMs: number, allowExpired = false): Promise<string | null> {
  if (typeof value !== 'string' || value.length > 200) return null
  const p = value.split('.')
  if (p.length !== 6 || p[0] !== 'v1' || p[1] !== JOURNEY_CONSENT_VERSION) return null
  if (!/^\d{10}$/.test(p[2]) || !/^\d{10}$/.test(p[3]) || !/^[0-9a-f]{32}$/.test(p[4])) return null
  const issued = Number(p[2]), expires = Number(p[3]), now = Math.floor(nowMs / 1000)
  if (expires - issued !== JOURNEY_RECEIPT_TTL_S || issued > now + CLOCK_SKEW_MS / 1000) return null
  if (!allowExpired && now >= expires) return null
  if (allowExpired && now >= issued + JOURNEY_COOKIE_MAX_AGE_S) return null
  const expected = await hmac(secret, receiptMessage(p[1], issued, expires, p[4]))
  if (expected.length !== p[5].length) return null
  let diff = 0
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ p[5].charCodeAt(i)
  return diff === 0 ? p[4] : null
}
export async function verifyReceipt(secret: string, value: string | undefined, nowMs: number): Promise<boolean> {
  return (await readReceipt(secret, value, nowMs)) !== null
}

// ---------- 저장 ----------
export function kstDay(ms: number): string {
  return new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10)
}
export function parseTouch(raw: any, nowMs: number): { id: string, channel: string, at: number } | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const keys = Object.keys(raw).sort().join(',')
  if (keys !== 'at,channel,id') return null // 정해진 세 항목 말고는 받지 않는다
  const { id, channel, at } = raw
  if (typeof id !== 'string' || !UUID_RE.test(id)) return null
  if (typeof channel !== 'string' || !(JOURNEY_CHANNELS as readonly string[]).includes(channel)) return null
  if (!Number.isSafeInteger(at) || at > nowMs + CLOCK_SKEW_MS || nowMs - at >= JOURNEY_TOUCH_TTL_MS) return null
  return { id, channel, at }
}
export async function purgeExpired(db: D1Database, nowMs: number) {
  await db.prepare('DELETE FROM journey_links WHERE saved_at < ?').bind(nowMs - JOURNEY_RETENTION_DAYS * 86400000).run()
}

/**
 * 예약 저장 성공 뒤에만 부른다. 꺼짐·동의 없음·형식 오류면 null(아무 일 없음).
 * 돌려주는 Promise 는 절대 거부되지 않는다(실패해도 예약 응답·알림에 영향 없음).
 */
export function journeyLinkJob(env: any, receipt: string | undefined, reservationId: string, raw: any, nowMs: number): Promise<void> | null {
  try {
    const cfg = journeyConfig(env)
    if (!cfg || !receipt || typeof reservationId !== 'string' || !RSV_RE.test(reservationId)) return null
    const touch = parseTouch(raw, nowMs)
    if (!touch) return null
    return (async () => {
      const consentRef = await readReceipt(cfg.secret, receipt, nowMs)
      if (!consentRef) return
      // 같은 예약번호(기본 키)나 같은 방문번호(UNIQUE)가 이미 있으면 덮어쓰지 않고 무시한다.
      await cfg.db.prepare(
        'INSERT OR IGNORE INTO journey_links (reservation_id, visit_id, channel, touch_at, saved_at, kst_day, consent_version, consent_ref) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(reservationId, touch.id, touch.channel, touch.at, nowMs, kstDay(nowMs), JOURNEY_CONSENT_VERSION, consentRef).run()
      await purgeExpired(cfg.db, nowMs)
    })().catch(() => { /* 조용히 무시: 외부 로그에 번호를 남기지 않는다 */ })
  } catch {
    return null
  }
}

/** 예약 처리기에서 한 줄로 부르는 진입점. 어떤 경우에도 throw 하지 않는다. */
export function scheduleJourneyLink(c: any, reservationId: string, body: any) {
  try {
    if (!journeyConfig(c.env)) return // 꺼짐: 쿠키·본문을 읽지도 않는다
    const job = journeyLinkJob(c.env, getCookie(c, JOURNEY_COOKIE), reservationId, body && body.bdJourney, Date.now())
    if (!job) return
    let ctx: any = null
    try { ctx = c.executionCtx } catch { ctx = null }
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(job)
  } catch { /* 측정은 접수된 예약을 바꾸지 않는다 */ }
}

/** 관리자가 예약을 지우면 그 예약번호의 연결 기록도 지운다. 스위치가 꺼져 있어도 바인딩이 있으면 지운다. 절대 throw 하지 않는다. */
export async function deleteJourneyLinkForReservation(env: any, reservationId: string): Promise<number> {
  try {
    const db = (env as JourneyEnv)?.BD_JOURNEY_DB
    if (!db || typeof (db as any).prepare !== 'function' || typeof reservationId !== 'string' || !reservationId) return 0
    const r: any = await db.prepare('DELETE FROM journey_links WHERE reservation_id = ?').bind(reservationId).run()
    return Number(r?.meta?.changes || 0)
  } catch {
    return 0
  }
}

function sameOrigin(c: any): boolean {
  const origin = c.req.header('Origin')
  try { return !!origin && origin === new URL(c.req.url).origin } catch { return false }
}
function receiptCookieOptions(maxAge: number) {
  return { path: '/', secure: true, httpOnly: true, sameSite: 'Lax' as const, maxAge }
}

export type JourneyAdminCheck = (c: any) => Promise<boolean>

export function registerJourneyPilot(app: Hono<any>, isAdmin: JourneyAdminCheck) {
  // 공개 설정: 꺼져 있으면 {on:false} 만. 켜져 있으면 동의 문구판과 이 브라우저의 동의 영수증 유효 여부.
  app.get('/api/journey/config', async (c) => {
    c.header('Cache-Control', NO_STORE)
    c.header('X-Robots-Tag', 'noindex')
    const cfg = journeyConfig(c.env)
    // 익명 횟수 집계(A02, src/lib/journey-count.ts)가 켜져 있을 때만 count:true 를 덧붙인다.
    const count = (c.env as any)?.BD_JOURNEY_COUNT_ON === '1' && !!(c.env as JourneyEnv)?.BD_JOURNEY_DB
    if (!cfg) return c.json(count ? { on: false, count: true } : { on: false })
    let consent = false
    try { consent = await verifyReceipt(cfg.secret, getCookie(c, JOURNEY_COOKIE), Date.now()) } catch { consent = false }
    return c.json(count ? { on: true, version: JOURNEY_CONSENT_VERSION, consent, count: true } : { on: true, version: JOURNEY_CONSENT_VERSION, consent })
  })

  // 동의: 사용자가 동의 띠의 「동의」를 눌렀을 때만 화면이 부른다. 서명 영수증 쿠키 발급.
  app.post('/api/journey/consent', async (c) => {
    c.header('Cache-Control', NO_STORE)
    const cfg = journeyConfig(c.env)
    if (!cfg) return c.json({ on: false }, 404)
    if (!sameOrigin(c)) return c.json({ error: 'origin' }, 403)
    let body: any = null
    try { body = await c.req.json() } catch { body = null }
    if (!body || body.version !== JOURNEY_CONSENT_VERSION) return c.json({ error: 'version' }, 409)
    const receipt = await issueReceipt(cfg.secret, Date.now())
    setCookie(c, JOURNEY_COOKIE, receipt, receiptCookieOptions(JOURNEY_COOKIE_MAX_AGE_S))
    return c.json({ ok: true })
  })

  // 철회: 스위치와 상관없이 늘 동작. 쿠키 삭제 + 이 동의(영수증 nonce)·이 방문번호로 연결된 기록 삭제.
  //  영수증이 만료됐어도 서명이 맞으면 그 동의로 연결된 기록을 지운다. 방문번호는 추측할 수 없는 임의값이다.
  app.post('/api/journey/withdraw', async (c) => {
    c.header('Cache-Control', NO_STORE)
    if (!sameOrigin(c)) return c.json({ error: 'origin' }, 403)
    const receipt = getCookie(c, JOURNEY_COOKIE)
    deleteCookie(c, JOURNEY_COOKIE, { path: '/', secure: true })
    let body: any = null
    try { body = await c.req.json() } catch { body = null }
    const visitId = body && typeof body.visitId === 'string' && UUID_RE.test(body.visitId) ? body.visitId : null
    const env = c.env as JourneyEnv
    const db = env?.BD_JOURNEY_DB
    let removed = 0
    try {
      const secret = typeof env?.BD_JOURNEY_SECRET === 'string' && env.BD_JOURNEY_SECRET.length >= 32 ? env.BD_JOURNEY_SECRET : ''
      const consentRef = secret && receipt ? await readReceipt(secret, receipt, Date.now(), true) : null
      if (db && (visitId || consentRef)) {
        const r: any = await db.prepare('DELETE FROM journey_links WHERE visit_id = ? OR consent_ref = ?').bind(visitId || '', consentRef || '').run()
        removed = Number(r?.meta?.changes || 0)
      }
    } catch { return c.json({ ok: false, cookieCleared: true }, 503) }
    return c.json({ ok: true, removed })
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
