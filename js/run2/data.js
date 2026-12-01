/* ============================================================
 * TOOTH RUN 2 — 데이터 (화면·3D 와 무관한 순수 모듈)
 * 캐릭터 id·이름·해금 기준, 등급 이름·기준은 옛 게임과 같다(기록이 섞이므로).
 * ============================================================ */

// 옛 게임과 같은 순서 — 저장값 selectedChar 가 이 배열의 번호다.
export const CHARACTERS = [
  { id: 'basic', name: '기본 치아', desc: '귀여운 기본 캐릭터', req: 0, en: 'ORIGINAL' },
  { id: 'glownate', name: '글로우네이트', desc: '반짝반짝 라미네이트', req: 15, en: 'GLOW' },
  { id: 'ortho', name: '교정 치아', desc: '브라켓 달린 진지한 치아', req: 20, en: 'BRACES' },
  { id: 'sleep', name: '수면 치아', desc: '전설 캐릭터', req: 30, en: 'LEGEND' }
];

// 등급: 이름·기준(초)·한마디·예약 단추 글은 옛 게임 그대로. emoji 는 공유 문구에만 쓴다(화면에는 그리지 않는다).
export const GRADES = [
  { min: 30, key: 'legend', name: '치아 전설', emoji: '👑', comment: '30초 돌파! 멋진 집중력으로 협곡을 달렸어요.', cta: '정기검진 예약하기' },
  { min: 25, key: 'almost', name: '거의 전설', emoji: '🔥', comment: '30초가 눈앞이에요. 다음 점프에서 기록을 넘겨보세요.', cta: '편하게 상담 예약하기' },
  { min: 15, key: 'decent', name: '제법인데요', emoji: '😏', comment: '좋은 출발이에요. 한 번 더 도전해 볼까요?', cta: '편하게 상담 예약하기' },
  { min: 5, key: 'explorer', name: '협곡 탐험가', emoji: '😬', comment: '조금 더 하면 될 것 같죠? 그게 함정입니다 ㅋㅋ', cta: '편하게 상담 예약하기' },
  { min: 0, key: 'first', name: '첫 번째 모험', emoji: '💀', comment: '첫 점프부터 차근차근. 다음 모험에서 다시 만나요.', cta: '편하게 상담 예약하기' }
];
export function gradeOf(sec) {
  for (let i = 0; i < GRADES.length; i++) if (sec >= GRADES[i].min) return GRADES[i];
  return GRADES[GRADES.length - 1];
}
export function nextGrade(sec) {
  let n = null;
  for (let i = 0; i < GRADES.length; i++) if (sec < GRADES[i].min) n = GRADES[i];
  return n;
}

// 구간: 달린 시간에 따라 무대가 바뀐다. 30초(전설 기준)를 넘기면 새벽이 온다.
export const SECTIONS = [
  { id: 'night', at: 0, name: '밤의 치열', en: 'NIGHT ARCADE' },
  { id: 'soda', at: 10, name: '탄산 폭풍', en: 'SODA STORM' },
  { id: 'tartar', at: 20, name: '치석 협곡', en: 'TARTAR CANYON' },
  { id: 'dawn', at: 30, name: '새벽', en: 'DAWN BREAK' }
];
export function sectionAt(t) {
  let s = 0;
  for (let i = 0; i < SECTIONS.length; i++) if (t >= SECTIONS[i].at) s = i;
  return s;
}

export const OBSTACLE_NAMES = { tartar: '치석', sugar: '당분', soda: '산성음료', germ: '충치균', ridge: '치석 턱', beam: '치실 줄' };
export const ITEM_NAMES = { shield: '칫솔 보호막', magnet: '자석', heal: '불소 회복' };

/* ---------- 저장(옛 키 toothrun_unlocks 와 같은 구조) ----------
 * { bestTime: number(초), selectedChar: number(CHARACTERS 번호) }
 * 해금은 저장하지 않고 bestTime 으로 매번 계산한다(옛 게임과 같다). */
export function parseUnlocks(raw) {
  let saved = {};
  try { saved = JSON.parse(raw || '{}') || {}; } catch (e) { saved = {}; }
  const bestTime = typeof saved.bestTime === 'number' && isFinite(saved.bestTime) && saved.bestTime > 0 ? saved.bestTime : 0;
  let selectedChar = Number.isInteger(saved.selectedChar) ? saved.selectedChar : 0;
  if (!CHARACTERS[selectedChar] || !isUnlocked(selectedChar, bestTime)) selectedChar = 0;
  return { bestTime, selectedChar };
}
export const isUnlocked = (index, bestTime) => CHARACTERS[index].req === 0 || bestTime >= CHARACTERS[index].req;
// 이번 기록으로 새로 열린 캐릭터 목록과 새 최고 기록
export function applyRun(bestTime, survivalSec) {
  const next = Math.max(bestTime, survivalSec);
  const unlocked = CHARACTERS.filter((c, i) => !isUnlocked(i, bestTime) && isUnlocked(i, next));
  return { bestTime: next, unlocked };
}
export const serializeUnlocks = (bestTime, selectedChar) => JSON.stringify({ bestTime, selectedChar });
