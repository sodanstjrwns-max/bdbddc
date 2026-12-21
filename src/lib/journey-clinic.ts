// ============================================================
// 원내 공통 가상 규격 bd-clinic-journey-v1 (BD-WEB-20261221-02, 가상만) — 내보내기 기본 차단
// ------------------------------------------------------------
// 형태: { webReservationId, channel, savedAtMs }  (channel: naver·google·meta·kakao·daangn·unknown, savedAtMs: UTC ms)
// · 덴트웹 등 원내 프로그램의 공식 전용 칸이 확인되기 전에는 「별도 원내 대응표」(웹 예약번호 → 매체)로만 쓴다.
//   환자 메모·진료기록·문자에는 적지 않는다.
// · 대조는 웹 예약번호 정확 일치로만 한다. 전화번호·시간 같은 값으로 자동 연결하는 기능은 만들지 않는다.
// · 이 배포 묶음(release/bd-journey-2)에는 함수만 있고 경로는 없다. 원장 재인증에 의존하는 내보내기 미리보기는
//   원장 전용 보기(가지 dev/bd-journey-02)와 함께만 들어간다. 다른 곳으로 보내는 기능은 없다.
// ============================================================
import { JOURNEY_CHANNELS, RSV_RE } from './journey-pilot'

export const CLINIC_FORMAT = 'bd-clinic-journey-v1'
export type ClinicJourneyRecord = { webReservationId: string, channel: typeof JOURNEY_CHANNELS[number], savedAtMs: number }

export function toClinicRecord(row: any): ClinicJourneyRecord | null {
  if (!row || typeof row.reservation_id !== 'string' || !RSV_RE.test(row.reservation_id)) return null
  if (!(JOURNEY_CHANNELS as readonly string[]).includes(row.channel)) return null
  const savedAtMs = Number(row.saved_at)
  if (!Number.isSafeInteger(savedAtMs) || savedAtMs <= 0) return null
  return { webReservationId: row.reservation_id, channel: row.channel, savedAtMs }
}

/** 원내 대응표(가상): 웹 예약번호 → 기록. 접수 담당자가 관리자 예약 상세의 「웹 예약번호」로만 찾는다. */
export function buildReceptionTable(records: ClinicJourneyRecord[]): Map<string, ClinicJourneyRecord> {
  const m = new Map<string, ClinicJourneyRecord>()
  for (const r of records) if (r && RSV_RE.test(r.webReservationId) && !m.has(r.webReservationId)) m.set(r.webReservationId, r)
  return m
}
/** 정확한 웹 예약번호로만 찾는다(부분·전화번호·시간 대조 없음). */
export function lookupReception(table: Map<string, ClinicJourneyRecord>, webReservationId: unknown): ClinicJourneyRecord | null {
  return typeof webReservationId === 'string' && RSV_RE.test(webReservationId) ? table.get(webReservationId) || null : null
}
