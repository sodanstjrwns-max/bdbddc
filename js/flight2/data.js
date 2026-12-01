/* ============================================================
 * 치석 플라이트 2 — 수치와 문구
 * 적 6종·아이템 3종·등급 4단계의 이름과 점수는 옛 게임(flight.html v4)과 같다.
 * 길이 단위는 「칸」(주인공 키 ≈ 1.9칸), 시간은 초.
 * ============================================================ */

export const RULES = {
  maxHp: 3,
  playerR: 0.72,          // 주인공 충돌 반지름
  nearR: 1.7,             // 이만큼 더 가까이 스치면 「아슬아슬」
  invincible: 1.5,        // 피격 뒤 무적(옛 1500ms)
  timeScore: 10,          // 초당 점수(옛 규칙 그대로)
  nearScore: 50,          // 아슬아슬 보너스(옛 50)
  itemScore: 100,         // 아이템 획득(옛 100)
  shieldScore: 50,        // 보호막으로 밀어낸 적(옛 50)
  flossScore: 30,         // 치실로 지운 적 하나당(옛 30)
  comboStep: 5,           // 콤보 5마다 배율 켜짐(옛 규칙)
  multiplier: 1.5,
  fireInterval: 0.14,     // 자동 연사 간격
  shotDamage: 0.5,        // 탄 한 발의 피해(치석은 8발)
  powerInterval: 0.11,    // 칫솔 파워샷 동안
  powerTime: 5,           // 옛 5000ms
  powerShield: 2,         // 옛 2000ms
  bulletSpeed: 150,
  bulletLife: 1.0,
  aimBase: 1.7,           // 조준 보정 반경(가까운 곳)
  aimGrow: 0.014,         // 멀수록 넓어지는 정도
  aimTurn: 30,            // 탄이 옆으로 꺾을 수 있는 최대 속도
  pulseTime: 25,          // 충격파 완충 시간(옛 dt*0.004 → 25초)
  pulseKill: 6,           // 일반 격파 한 번에 충전 +6(옛 규칙)
  pulseDamage: 4,         // 옛 4
  pulseBossDamage: 12,
  pulseShield: 1.2,       // 옛 1200ms
  pulseR: 9.5,            // 옆 반경
  pulseZ: 52,             // 앞 거리
  spawnZ: 135,
  bossZ: 46,
  leadIn: 1.6,            // 시작 직후 적이 없는 시간
  warnTime: 2.8,          // 보스 예고
  clearTime: 3.4          // 보스 격파 뒤 다음 구간까지
};

// 속도는 옛 수치(3.5·4.5·6.5·3.0·5.5·4.0)의 8배
export const ENEMIES = {
  tartar: { name: '치석',     hp: 4,  score: 80,  speed: 28, r: 1.05, dmg: 1 },
  cavity: { name: '충치균',   hp: 3,  score: 60,  speed: 36, r: 0.9,  dmg: 1, zigzag: true },
  sugar:  { name: '당분',     hp: 1,  score: 100, speed: 52, r: 0.62, dmg: 1 },
  soda:   { name: '산성음료', hp: 12, score: 250, speed: 24, r: 1.4,  dmg: 2 },
  plaque: { name: '치태',     hp: 2,  score: 70,  speed: 44, r: 0.82, dmg: 1, zigzag: true, homing: true },
  coffee: { name: '커피',     hp: 3,  score: 90,  speed: 32, r: 0.98, dmg: 1, split: true }
};
export const ENEMY_ORDER = ['tartar', 'cavity', 'sugar', 'soda', 'plaque', 'coffee'];

export const ITEMS = {
  toothbrush: { name: '칫솔', desc: '3연발 파워샷' },
  floss:      { name: '치실', desc: '전체 클리어' },
  fluoride:   { name: '불소', desc: 'HP 회복' }
};
export const ITEM_ORDER = ['toothbrush', 'floss', 'fluoride'];

// 구간 — 끝에 보스. 세 구간을 지나면 한 바퀴 더 빠르게 되풀이된다.
export const SECTORS = [
  { id: 1, key: 'night', name: '밤 협곡',   en: 'NIGHT CANYON', dur: 34,
    pool: ['tartar', 'tartar', 'cavity', 'cavity', 'sugar'], late: ['plaque', 'plaque'],
    boss: { key: 'tartarKing', name: '대왕 치석', en: 'TARTAR KING', hp: 70, score: 600, r: 4.2 } },
  { id: 2, key: 'storm', name: '탄산 폭풍', en: 'SODA STORM', dur: 38,
    pool: ['tartar', 'cavity', 'sugar', 'sugar', 'plaque', 'plaque', 'soda'], late: ['soda', 'sugar', 'coffee'],
    boss: { key: 'sodaTyrant', name: '산성음료 폭군', en: 'SODA TYRANT', hp: 105, score: 900, r: 4.4 } },
  { id: 3, key: 'dawn', name: '새벽 능선',  en: 'DAWN RIDGE', dur: 42,
    pool: ['tartar', 'cavity', 'sugar', 'sugar', 'plaque', 'coffee', 'coffee', 'soda'], late: ['soda', 'coffee', 'plaque', 'sugar'],
    boss: { key: 'coffeeKing', name: '커피 대왕', en: 'COFFEE KING', hp: 140, score: 1200, r: 4.6 } }
];

// 등급 — 이름·기준 점수·한마디·예약 문구는 옛 게임 그대로
export const GRADES = [
  { min: 8000, key: 'diamond', name: '다이아몬드 치아',
    comment: '최고의 비행! 다음 웨이브에서도 이 집중력을 보여주세요.', cta: '정기검진 예약하기' },
  { min: 4000, key: 'ace', name: '에이스 파일럿',
    comment: '깔끔한 회피와 연속 격파. 에이스다운 비행이었어요.', cta: '정기검진 예약하기' },
  { min: 1500, key: 'explorer', name: '궤도 탐험가',
    comment: '회피 타이밍이 좋아지고 있어요. 충격파를 아껴서 다음 웨이브에 도전하세요.', cta: '편하게 상담 예약하기' },
  { min: 0, key: 'rookie', name: '신입 파일럿',
    comment: '첫 비행 완료! 적의 움직임을 익혔다면 다시 도전해 보세요.', cta: '편하게 상담 예약하기' }
];
export function gradeOf(score) {
  for (const g of GRADES) if (score >= g.min) return g;
  return GRADES[GRADES.length - 1];
}
export function nextGrade(score) {
  let next = null;
  for (const g of GRADES) if (score < g.min) next = g;
  return next;
}

export const COPY = {
  // 지금 페이지에 있던 문장(그대로)
  kicker: 'BD PLAY / 01 · ORBIT',
  disclaimer: '게임 속 능력과 점수는 실제 구강 건강·치료 효과를 나타내지 않습니다.',
  resultNote: '본 게임은 서울비디치과에서 제공하는 흥미·교육 목적의 콘텐츠입니다.',
  shareSub: '너는 몇 점이야?'
};
