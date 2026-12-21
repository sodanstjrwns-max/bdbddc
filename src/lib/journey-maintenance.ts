// ============================================================
// 광고 유입 기록 — 정기 파기·재시도·거부·삭제 (BD-WEB-20261221-02, 배포 후보 「유지관리」)
// ------------------------------------------------------------
// · 광고 기록만 삭제(번호 하나·기간·전체): 예약(R2 예약 파일·상태)은 건드리지 않는다.
// · 거부: 그 예약번호의 기록을 지우고 거부 목록(journey_optout, 마이그레이션 0016)에 올려 다시 남기지 않는다.
// · 180일 만료 정리: Pages 에는 Cron Trigger 가 없다. 운영은 배포된 컬럼 크론 워커가 매일 부르는
//   POST /api/cron/publish-column 에 얹어 돌린다(routes/column-auto-api.ts, 워커 재배포 불필요).
//   POST /api/cron/journey-purge 는 워커 배포를 확인한 뒤 쓸 예비 경로(멱등이라 겹쳐도 무해).
// · 결과·알림에는 예약번호·개인정보를 넣지 않는다. 이 파일은 console·fetch 를 쓰지 않는다.
// ============================================================
import type { Hono } from 'hono'
import { JOURNEY_RETENTION_DAYS, NO_STORE, RSV_RE, sameOrigin, safeEqual, deleteJourneyLinkForReservation, type JourneyAdminCheck, type JourneyEnv } from './journey-pilot'

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
export const PURGE_ALL_CONFIRM = '광고 기록 전체 삭제'

/** 180일 만료 정리를 최대 attempts 번 시도. 식별자 없이 결과만. */
export async function purgeWithRetry(env: any, nowMs: number, attempts = 3): Promise<{ ok: boolean, state: 'done' | 'unbound' | 'failed', removed: number, tries: number }> {
  const db = (env as JourneyEnv)?.BD_JOURNEY_DB
  if (!db || typeof (db as any).prepare !== 'function') return { ok: true, state: 'unbound', removed: 0, tries: 0 }
  const cutoff = nowMs - JOURNEY_RETENTION_DAYS * 86400000
  for (let i = 1; i <= attempts; i++) {
    try {
      const r: any = await db.prepare('DELETE FROM journey_links WHERE saved_at < ?').bind(cutoff).run()
      try { await db.prepare('DELETE FROM journey_optout WHERE requested_at < ?').bind(cutoff).run() } catch { /* 0016 미적용 */ }
      return { ok: true, state: 'done', removed: Number(r?.meta?.changes || 0), tries: i }
    } catch { /* 다음 시도 */ }
  }
  return { ok: false, state: 'failed', removed: 0, tries: attempts }
}

export function registerJourneyMaintenance(app: Hono<any>, isAdmin: JourneyAdminCheck) {
  const bodyOf = async (c: any) => { try { return await c.req.json() } catch { return null } }

  // 광고 기록만 삭제(예약은 그대로). 관리자 + 같은 사이트 요청.
  app.delete('/api/admin/journey/links/:id', async (c) => {
    c.header('Cache-Control', NO_STORE)
    if (!(await isAdmin(c))) return c.json({ error: '인증이 필요합니다' }, 401)
    if (!sameOrigin(c)) return c.json({ error: 'origin' }, 403)
    const id = c.req.param('id')
    if (!RSV_RE.test(id)) return c.json({ error: '형식' }, 400)
    const removed = await deleteJourneyLinkForReservation(c.env, id)
    return c.json({ ok: true, removed })
  })

  // 「거부」: 그 예약번호의 광고 기록을 지우고 앞으로도 남기지 않는다. 예약(R2 파일·상태)은 건드리지 않는다.
  app.post('/api/admin/journey/optout/:id', async (c) => {
    c.header('Cache-Control', NO_STORE)
    if (!(await isAdmin(c))) return c.json({ error: '인증이 필요합니다' }, 401)
    if (!sameOrigin(c)) return c.json({ error: 'origin' }, 403)
    const id = c.req.param('id')
    if (!RSV_RE.test(id)) return c.json({ error: '형식' }, 400)
    const db = (c.env as JourneyEnv)?.BD_JOURNEY_DB
    if (!db) return c.json({ ok: false, state: 'unbound' }, 409)
    try {
      await db.prepare('INSERT OR IGNORE INTO journey_optout (reservation_id, requested_at) VALUES (?, ?)').bind(id, Date.now()).run()
      const r: any = await db.prepare('DELETE FROM journey_links WHERE reservation_id = ?').bind(id).run()
      return c.json({ ok: true, removed: Number(r?.meta?.changes || 0), optedOut: true })
    } catch {
      return c.json({ ok: false, state: 'error' }, 503)
    }
  })

  // 기간·전체 삭제(광고 기록만).
  app.post('/api/admin/journey/purge', async (c) => {
    c.header('Cache-Control', NO_STORE)
    if (!(await isAdmin(c))) return c.json({ error: '인증이 필요합니다' }, 401)
    if (!sameOrigin(c)) return c.json({ error: 'origin' }, 403)
    const db = (c.env as JourneyEnv)?.BD_JOURNEY_DB
    if (!db) return c.json({ ok: false, state: 'unbound' }, 409)
    const b = await bodyOf(c)
    try {
      let r: any
      if (b?.scope === 'range' && DAY_RE.test(b.from || '') && DAY_RE.test(b.to || '') && b.from <= b.to) {
        r = await db.prepare('DELETE FROM journey_links WHERE kst_day >= ? AND kst_day <= ?').bind(b.from, b.to).run()
      } else if (b?.scope === 'all' && b.confirm === PURGE_ALL_CONFIRM) {
        r = await db.prepare('DELETE FROM journey_links').run()
      } else return c.json({ error: '범위(scope=range, from, to) 또는 전체(scope=all, confirm) 지정 필요' }, 400)
      return c.json({ ok: true, removed: Number(r?.meta?.changes || 0) })
    } catch {
      return c.json({ ok: false, state: 'error' }, 503)
    }
  })

  // 정기 만료 정리: 기존 크론 워커가 X-Cron-Secret 으로 부른다. 식별자 없는 결과만.
  app.post('/api/cron/journey-purge', async (c) => {
    c.header('Cache-Control', NO_STORE)
    const want = (c.env as JourneyEnv)?.CRON_SECRET || ''
    if (!want || !safeEqual(want, c.req.header('X-Cron-Secret') || '')) return c.json({ ok: false, error: 'unauthorized' }, 401)
    const r = await purgeWithRetry(c.env, Date.now(), 3)
    return c.json(r, r.ok ? 200 : 503)
  })
}
