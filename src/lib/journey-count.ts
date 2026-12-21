// ============================================================
// 광고 유입 익명 횟수 집계 후보 (병원 요청 BD-WEB-20261221-01-A02, 2026-12-21) — 기본 꺼짐
// ------------------------------------------------------------
// 「한국시간 날짜 × 매체」별 유입 횟수(방문자 수 아님)만 센다. 개인을 구분하지 않는다.
// · 켜짐 조건: BD_JOURNEY_COUNT_ON === '1' 과 BD_JOURNEY_DB 바인딩. 예약 연결(BD_JOURNEY_ON)과 따로 켜고 끈다.
//   운영 승인은 없다(미승인). 별도 검토 전에는 꺼진 채로 둔다. docs/journey-pilot.md
// · 화면(bd-journey.js)은 광고 흔적이 있는 첫 화면을 열 때(새로고침·뒤로가기 제외) 매체 이름 하나만
//   쿠키 없이(credentials:'omit') 보낸다. 이 요청을 위해 저장소·식별값을 쓰지 않는다.
// · 서버는 매체 이름과 한국시간 날짜로 카운터 1만 올린다. 쿠키·IP·Referer·주소·검색어·클릭 ID·예약번호를
//   읽지 않고 저장하지 않는다. User-Agent 는 봇 여부 판정에만 이 요청 안에서 쓰고 저장·기록하지 않는다
//   (이 판정 자체가 익명 조건에 맞는지는 별도 검토 항목).
// · 응답은 늘 204(무엇이 세어졌는지 알려 주지 않음). 이 파일은 console·fetch·쿠키를 쓰지 않는다.
// · 예약 연결 표(journey_links)와 다른 표(journey_daily_counts)이며 서로 결합하지 않는다.
// ============================================================
import type { Hono } from 'hono'

export const COUNT_CHANNELS = ['naver', 'google', 'meta', 'daangn', 'kakao', 'unknown'] as const
export const COUNT_RETENTION_DAYS = 180
export const SMALL_COUNT = 3
const NO_STORE = 'private, no-store'
// 크롤러·미리보기·검수 봇·자동화 도구로 흔히 쓰는 표시. 판정에만 쓰고 저장하지 않는다.
const BOT_UA = /bot\b|bot\/|crawl|spider|slurp|scrap|preview|facebookexternalhit|meta-externalagent|kakaotalk-scrap|yeti|daum|adsbot|mediapartners|google-inspectiontool|lighthouse|pagespeed|headless|phantom|puppeteer|playwright|selenium|python|curl|wget|httpclient|okhttp|go-http|java\//i

export function countDb(env: any): D1Database | null {
  if (!env || env.BD_JOURNEY_COUNT_ON !== '1') return null
  const db = env.BD_JOURNEY_DB
  return db && typeof db.prepare === 'function' ? db : null
}
export function isLikelyBot(ua: string | undefined): boolean {
  return !ua || ua.length > 512 || BOT_UA.test(ua)
}
export function kstDayOf(ms: number): string {
  return new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10)
}
/** 한국시간 날짜가 속한 주의 월요일(YYYY-MM-DD) */
export function kstWeekOf(day: string): string {
  const d = new Date(day + 'T00:00:00Z'), dow = (d.getUTCDay() + 6) % 7
  return new Date(d.getTime() - dow * 86400000).toISOString().slice(0, 10)
}
export function parseHit(text: string): string | null {
  if (typeof text !== 'string' || text.length > 40) return null
  let o: any
  try { o = JSON.parse(text) } catch { return null }
  if (!o || typeof o !== 'object' || Array.isArray(o) || Object.keys(o).join(',') !== 'channel') return null
  return (COUNT_CHANNELS as readonly string[]).includes(o.channel) ? o.channel : null
}
export function protect(rows: { period: string, channel: string, hits: number }[]) {
  return rows.map(r => ({ period: r.period, channel: r.channel, hits: r.hits < SMALL_COUNT ? `${SMALL_COUNT} 미만` : r.hits }))
}

export function registerJourneyCount(app: Hono<any>, isAdmin: (c: any) => Promise<boolean>) {
  app.post('/api/journey/hit', async (c) => {
    c.header('Cache-Control', NO_STORE)
    const db = countDb(c.env)
    if (!db) return c.body(null, 204)
    let origin = ''
    try { origin = new URL(c.req.url).origin } catch { origin = '' }
    if (c.req.header('Origin') !== origin) return c.body(null, 204)
    if (isLikelyBot(c.req.header('User-Agent'))) return c.body(null, 204)
    let text = ''
    try { text = await c.req.text() } catch { text = '' }
    const channel = parseHit(text)
    if (!channel) return c.body(null, 204)
    const job = db.prepare(
      'INSERT INTO journey_daily_counts (kst_day, channel, hits) VALUES (?, ?, 1) ON CONFLICT(kst_day, channel) DO UPDATE SET hits = hits + 1'
    ).bind(kstDayOf(Date.now()), channel).run().then(() => undefined, () => undefined)
    let ctx: any = null
    try { ctx = c.executionCtx } catch { ctx = null }
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(job)
    else await job
    return c.body(null, 204)
  })

  // 관리자 조회: group=day(기본) | week. 묶은 뒤 3 미만은 「3 미만」.
  app.get('/api/admin/journey/counts', async (c) => {
    c.header('Cache-Control', NO_STORE)
    if (!(await isAdmin(c))) return c.json({ error: '인증이 필요합니다' }, 401)
    const db = (c.env as any)?.BD_JOURNEY_DB as D1Database | undefined
    const on = !!countDb(c.env)
    if (!db) return c.json({ on, rows: [] })
    const group = c.req.query('group') === 'week' ? 'week' : 'day'
    const days = Math.min(COUNT_RETENTION_DAYS, Math.max(1, parseInt(c.req.query('days') || '30', 10) || 30))
    const now = Date.now()
    try {
      await db.prepare('DELETE FROM journey_daily_counts WHERE kst_day < ?').bind(kstDayOf(now - COUNT_RETENTION_DAYS * 86400000)).run()
      const res: any = await db.prepare('SELECT kst_day, channel, hits FROM journey_daily_counts WHERE kst_day >= ? ORDER BY kst_day DESC, channel')
        .bind(kstDayOf(now - (days - 1) * 86400000)).all()
      const sums = new Map<string, { period: string, channel: string, hits: number }>()
      for (const r of res?.results || []) {
        const period = group === 'week' ? kstWeekOf(r.kst_day) : r.kst_day
        const k = period + '|' + r.channel
        const cur = sums.get(k) || { period, channel: r.channel, hits: 0 }
        cur.hits += Number(r.hits) || 0
        sums.set(k, cur)
      }
      return c.json({ on, group, days, unit: '유입 횟수(방문자 수 아님)', rows: protect([...sums.values()]) })
    } catch {
      return c.json({ error: '집계를 불러오지 못했습니다' }, 503)
    }
  })
}
