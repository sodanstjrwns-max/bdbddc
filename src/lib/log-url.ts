// 조회 로그에 남길 주소 정리 (BD-WEB-20261221-02-A02 4번, 2026-12-21)
// · 쿼리(utm·검색어·클릭 ID 등)와 해시는 남기지 않는다. 광고 판별은 로그가 아니라 광고 유입 기록(journey)에서만 한다.
// · 경로에 식별값처럼 보이는 조각(웹 예약번호, 긴 숫자, UUID, 긴 16진수·임의 문자열, 이메일·전화 모양)은 ':id' 로 바꾼다.
// · 새로 쌓이는 로그에만 적용한다. 과거 행은 고치지 않는다.
const ID_SEGMENT = /^(rsv-\d+-[a-z0-9]+|\d{6,}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{16,}|[A-Za-z0-9_-]{24,}|[^/@]+@[^/@]+|0\d{1,2}-?\d{3,4}-?\d{4})$/i

export function sanitizeLoggedUrl(raw: string | null | undefined, max = 200): string | null {
  if (!raw) return null
  let u: URL
  try { u = new URL(raw) } catch { return null }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
  const path = u.pathname.split('/').map(seg => {
    let d = seg
    try { d = decodeURIComponent(seg) } catch { /* 그대로 */ }
    return d && ID_SEGMENT.test(d) ? ':id' : seg
  }).join('/')
  return (u.origin + path).slice(0, max) || null
}
