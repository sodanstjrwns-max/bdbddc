// ============================================================
// 원내 대조표(가상) — 홈페이지 신청 피드 × 원내(덴트웹 쪽) 처리 결과 대조 (BD-WEB-20261222-04, 가상 시험 전용)
// ------------------------------------------------------------
// · 원내 쪽에서만 돈다. 결과(분류)는 원내 표에만 두고 홈페이지로 보내지 않는다. 경로에 등록하지 않는다.
// · 입력 1: 홈페이지 피드에서 받은 번호·판(rev)·상태(삭제 여부). 이름·연락처 없음.
// · 입력 2: 원내 대조표 한 줄 = 실장이 덴트웹에 입력할 때 적는 「웹 예약번호 ↔ 원내 가상 키」와
//          원내 쪽 상태(booked·cancelled)·원내 판(clinicVer, 덴트웹에서 바꿀 때마다 +1)과 연결 당시 두 판.
//   덴트웹 안에 웹 번호를 적을 칸이 있는지, 원내 상태를 덴트웹에서 자동으로 뽑을 수 있는지는 미확인이다.
// · 홈페이지 상태(confirmed·completed·noshow)는 예약·내원의 근거로 쓰지 않는다. 분류에 「확정」「내원」은 없다.
// · 대조는 웹 예약번호 정확 일치로만 한다(전화번호·시간으로 자동 연결하지 않는다).
// ============================================================
const RSV_ID = /^rsv-\d{10,16}-[a-z0-9]{1,12}$/

export type WebEntry = { rev: number, status: string, deleted: boolean }
export type ClinicRow = {
  clinicKey: string,            // 원내 가상 키(덴트웹 예약을 가리키는 원내 쪽 표지, 형식 미확인)
  webReservationId: string,     // 실장이 적은 웹 예약번호(정확 일치)
  clinicState: 'booked' | 'cancelled',
  clinicVer: number,            // 원내 쪽 변경 횟수(덴트웹에서 바꿀 때 +1, 기록 방법 미확인)
  linkedWebRev: number,         // 연결할 때 본 웹 판
  linkedClinicVer: number,      // 연결할 때 원내 판
}
export const MATCH_CLASSES = [
  'matched',            // 대조됨: 양쪽에 살아 있는 기록이 있고 연결 뒤 변화 없음
  'unhandled',          // 미처리: 웹 신청은 살아 있는데 원내 연결 없음
  'web-cancelled-only', // 홈페이지만 취소·삭제: 원내는 예약 유지
  'clinic-cancelled-only', // 덴트웹만 취소: 홈페이지는 모름(웹은 대기·확인 그대로)
  'clinic-changed-only',   // 덴트웹만 변경: 연결 뒤 원내 판만 증가
  'web-changed-only',      // 홈페이지만 변경: 연결 뒤 웹 판만 증가
  'both-changed',          // 양쪽 다 변경: 사람이 봐야 함
  'both-closed',           // 양쪽 취소·삭제: 종결
  'web-closed-unlinked',   // 웹에서 취소·삭제, 원내 연결 없음: 종결
  'unknown-web-id',        // 원내 표의 웹 번호가 피드에 없음(오기·피드 미수신)
  'duplicate-link',        // 같은 웹 번호에 원내 행이 둘 이상
] as const
export type MatchClass = typeof MATCH_CLASSES[number]
export const MATCH_LABELS: Record<MatchClass, string> = {
  'matched': '대조됨', 'unhandled': '미처리', 'web-cancelled-only': '홈페이지만 취소', 'clinic-cancelled-only': '덴트웹만 취소',
  'clinic-changed-only': '덴트웹만 변경', 'web-changed-only': '홈페이지만 변경', 'both-changed': '양쪽 변경(확인 필요)',
  'both-closed': '양쪽 종결', 'web-closed-unlinked': '홈페이지 종결(원내 없음)', 'unknown-web-id': '웹 번호 불일치', 'duplicate-link': '중복 연결',
}

const webClosed = (w: WebEntry) => w.deleted || w.status === 'cancelled' || w.status === 'deleted' || w.status === 'refused'

/** 원내 쪽에서만 쓰는 분류 결과. 홈페이지 피드 상태(web)는 읽기만 한다. */
export function reconcile(web: ReadonlyMap<string, Readonly<WebEntry>>, rows: readonly ClinicRow[]): Map<string, { cls: MatchClass, clinicKeys: string[] }> {
  const out = new Map<string, { cls: MatchClass, clinicKeys: string[] }>()
  const byWeb = new Map<string, ClinicRow[]>()
  for (const r of rows) {
    if (!r || typeof r.webReservationId !== 'string' || !RSV_ID.test(r.webReservationId)) continue
    const list = byWeb.get(r.webReservationId) || []; list.push(r); byWeb.set(r.webReservationId, list)
  }
  for (const [id, list] of byWeb) {
    const w = web.get(id)
    const keys = list.map(r => r.clinicKey)
    if (!w) { out.set(id, { cls: 'unknown-web-id', clinicKeys: keys }); continue }
    if (list.length > 1) { out.set(id, { cls: 'duplicate-link', clinicKeys: keys }); continue }
    const r = list[0]
    const wc = webClosed(w), cc = r.clinicState === 'cancelled'
    let cls: MatchClass
    if (wc && cc) cls = 'both-closed'
    else if (wc) cls = 'web-cancelled-only'
    else if (cc) cls = 'clinic-cancelled-only'
    else {
      const webMoved = w.rev > r.linkedWebRev, clinicMoved = r.clinicVer > r.linkedClinicVer
      cls = webMoved && clinicMoved ? 'both-changed' : webMoved ? 'web-changed-only' : clinicMoved ? 'clinic-changed-only' : 'matched'
    }
    out.set(id, { cls, clinicKeys: keys })
  }
  for (const [id, w] of web) {
    if (byWeb.has(id)) continue
    out.set(id, { cls: webClosed(w) ? 'web-closed-unlinked' : 'unhandled', clinicKeys: [] })
  }
  return out
}

/** 분류별 개수(원내 화면용). */
export function summarize(result: Map<string, { cls: MatchClass }>): Record<MatchClass, number> {
  const s = Object.fromEntries(MATCH_CLASSES.map(c => [c, 0])) as Record<MatchClass, number>
  for (const v of result.values()) s[v.cls]++
  return s
}
