// 백과 용어 → 최종 주소(병합·가이드 통합·GSC 옛 주소 301 을 한 번에 반영). 2026-12-06 index.tsx 에서 옮김:
// 서버 화면들이 용어 이름으로 링크를 만들 때 301 을 거치지 않게 하려고 공용으로 쓴다.
import { gscLegacyRedirects } from '../data/gsc-legacy-redirects'

export const ENC_MERGE_301: Record<string, string> = {
  '치아 번호 체계': '치아 번호',
  '치식': '치아 번호',
  'GBR (골유도재생술)': 'GBR',
  '골유도 재생술(GBR)': 'GBR',
  'e.max (이맥스)': 'e.max',
  '복합 레진': '복합레진',
  '글라스 아이오노머': '글래스 아이오노머',
  'PRF (혈소판 풍부 섬유소)': 'PRF',
  '치주낭': '치주 포켓',
  '에어 샤워': '에어샤워',
  '정기 검진': '정기검진',
  '노인 구강 관리': '노인 구강관리',
  '전달 마취': '전달마취',
  '침윤 마취': '침윤마취',
  '소아 진정치료': '소아 진정 치료',
  '점액낭종': '점액 낭종',
  '치주 판막 수술': '치주판막수술',
  '행동 조절': '행동조절',
}

export const ENC_TO_GUIDE_301: Record<string, string> = {
  '실비보험 치과 적용': '/guide/insurance',
  '실손 보험 치과': '/guide/insurance',
  '실비보험 청구': '/guide/insurance',
}

// 슬래시가 든 용어(CAD/CAM 등)는 주소에서 '-' 로 바꾼다(2026-12-06). 옛 %2F 주소는 라우트에서 301.
export function encSlug(term: string): string {
  return encodeURIComponent(term.replace(/\//g, '-'))
}

export function encFinalPath(term: string): string {
  if (ENC_TO_GUIDE_301[term]) return ENC_TO_GUIDE_301[term]
  const merged = ENC_MERGE_301[term] || term
  if (ENC_TO_GUIDE_301[merged]) return ENC_TO_GUIDE_301[merged]
  const legacy = gscLegacyRedirects[`/encyclopedia/${merged}`]
  if (legacy) return legacy.startsWith('/encyclopedia/') ? `/encyclopedia/${encSlug(legacy.slice(14))}` : legacy
  return `/encyclopedia/${encSlug(merged)}`
}
