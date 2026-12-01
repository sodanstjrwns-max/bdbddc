/* ============================================================
 * 충치 디펜스 2 — 데이터·밸런스 (순수 모듈, 화면과 무관)
 * 출발점은 js/cavity-defense/cd-data.js. 좌표는 옛 게임과 같은
 * 논리 단위(가로 420 × 세로 780)를 쓰고, 3D 화면이 이를 축소해 그린다.
 * 안내 문구(eduTip·COPY)는 옛 파일의 문장을 그대로 옮겼다.
 * ============================================================ */

export const LW = 420;
export const LH = 780;

// ---------- 타워 5종 × 3단계 ----------
// dmg 공격력 · rate 공격 간격(초) · range 사거리(논리 단위) · cost 골드
export const TOWERS = {
  brush: {
    id: 'brush', name: '칫솔 타워', role: '근접 광역',
    desc: '근접 회전 스윙. 빠른 공속으로 물량을 갈아낸다.',
    eduTip: '칫솔질과 치아 사이 청소, 꾸준한 관리가 중요합니다.',
    hitsAir: false, type: 'melee',
    levels: [
      { name: '일반 칫솔', cost: 100, dmg: 14, rate: 0.55, range: 105 },
      { name: '미세모 칫솔', cost: 90, dmg: 22, rate: 0.45, range: 118 },
      { name: '전동 칫솔', cost: 160, dmg: 30, rate: 0.24, range: 132 }
    ]
  },
  floss: {
    id: 'floss', name: '치실 타워', role: '단일 저격',
    desc: '단일 저격 레이저. 치간 은신 세균을 유일하게 감지·저격.',
    eduTip: '치아 사이 청소 방법은 공간과 잇몸 상태에 맞춰 안내받으세요.',
    hitsAir: true, type: 'snipe', detects: true,
    levels: [
      { name: '왁스 치실', cost: 140, dmg: 42, rate: 1.15, range: 190 },
      { name: '치실 고리', cost: 130, dmg: 74, rate: 1.0, range: 215 },
      { name: '워터픽', cost: 220, dmg: 105, rate: 0.85, range: 245, pierce: 2 }
    ]
  },
  fluoride: {
    id: 'fluoride', name: '불소 타워', role: '감속 장판',
    desc: '장판 버프. 범위 내 적 슬로우 + 성채 방어 강화.',
    eduTip: '불소는 에나멜을 단단하게. 정기 불소도포의 힘.',
    hitsAir: true, type: 'aura',
    levels: [
      { name: '불소 도포', cost: 120, dmg: 4, rate: 0.5, range: 120, slow: 0.30 },
      { name: '불소 바니시', cost: 110, dmg: 7, rate: 0.5, range: 140, slow: 0.42 },
      { name: '고농도 불소', cost: 190, dmg: 11, rate: 0.5, range: 162, slow: 0.55, regen: true }
    ]
  },
  rinse: {
    id: 'rinse', name: '가글 타워', role: '광역 파도',
    desc: '쿨타임 광역 파도. 경로의 적을 쓸어내리고 치석을 부순다.',
    eduTip: '치석은 칫솔로 못 뺍니다. 스케일링(전문 관리)이 답.',
    hitsAir: true, type: 'nova',
    levels: [
      { name: '가글', cost: 180, dmg: 55, rate: 3.6, range: 150, vsArmor: 3 },
      { name: '항균 가글', cost: 170, dmg: 90, rate: 3.3, range: 172, vsArmor: 4 },
      { name: '클로르헥시딘', cost: 260, dmg: 150, rate: 3.0, range: 196, vsArmor: 6 }
    ]
  },
  checkup: {
    id: 'checkup', name: '검진 타워', role: '감지 · 수급',
    desc: '서포트. 맵 전체 은신 감지 + 주기적 골드 수급.',
    eduTip: '6개월마다 정기검진. 초기 충치는 보여야 잡습니다.',
    hitsAir: true, type: 'support', detectsGlobal: true,
    levels: [
      { name: '정기 검진', cost: 160, dmg: 0, rate: 6.0, range: 999, income: 28 },
      { name: '파노라마 촬영', cost: 150, dmg: 0, rate: 5.0, range: 999, income: 46 },
      { name: '3D CT 정밀검진', cost: 230, dmg: 0, rate: 4.0, range: 999, income: 70 }
    ]
  }
};
export const TOWER_ORDER = ['brush', 'floss', 'fluoride', 'rinse', 'checkup'];

// ---------- 적 7종 ----------
export const ENEMIES = {
  mutans: { id: 'mutans', name: '뮤탄스 졸병', hp: 46, speed: 62, gold: 8, dmgToBase: 1, size: 15,
    desc: '충치균 대표주자. 물량으로 밀어붙인다.' },
  sugar: { id: 'sugar', name: '당분 러너', hp: 30, speed: 118, gold: 10, dmgToBase: 1, size: 13,
    desc: '설탕가루를 흩날리며 질주. 빠르다!' },
  plaqueTank: { id: 'plaqueTank', name: '플라그 탱커', hp: 210, speed: 34, gold: 22, dmgToBase: 2, size: 22, armor: 3,
    corrodeOnDeath: true, desc: '느리지만 단단. 죽으면 부식 장판을 남긴다.' },
  ninja: { id: 'ninja', name: '치간 닌자', hp: 58, speed: 84, gold: 16, dmgToBase: 1, size: 14, stealth: true,
    desc: '치아 사이에 숨는다. 치실·검진 타워만 감지 가능.' },
  acid: { id: 'acid', name: '산성 슈터', hp: 88, speed: 46, gold: 18, dmgToBase: 1, size: 16,
    shooter: true, shootRange: 170, shootRate: 2.2, desc: '원거리에서 타워를 산성 공격으로 마비시킨다.' },
  calculus: { id: 'calculus', name: '치석 골렘', hp: 480, speed: 24, gold: 40, dmgToBase: 3, size: 26, armor: 9, weakToNova: true,
    desc: '플라그가 굳었다. 방어 극강 — 게임 속 가글 포탑의 광역 공격에 약하다.' },
  bat: { id: 'bat', name: '야식 박쥐', hp: 64, speed: 96, gold: 15, dmgToBase: 1, size: 15, flying: true,
    desc: '밤에만 난다. 칫솔 근접 공격이 닿지 않는다.' }
};

// ---------- 보스 3종 ----------
export const BOSSES = {
  kraken: { id: 'kraken', name: '콜라 크라켄', en: 'COLA KRAKEN', hp: 2600, speed: 20, gold: 250, dmgToBase: 10, size: 44, armor: 4, boss: true,
    skill: 'acidRain', skillRate: 7,
    intro: '탄산의 심연에서 콜라 크라켄이 떠올랐다!', desc: '산성비를 소환해 타워를 침식시킨다.' },
  sugarlord: { id: 'sugarlord', name: '미드나잇 슈가로드', en: 'MIDNIGHT SUGARLORD', hp: 4200, speed: 18, gold: 400, dmgToBase: 10, size: 48, armor: 5, boss: true,
    skill: 'summon', skillRate: 6.5,
    intro: '밤 12시. 야식왕이 강림했다. 지휘관님, 양치 타임을 아껴두셨습니까?', desc: '밤을 부르고 졸병을 무한 소환한다.' },
  lich: { id: 'lich', name: '치주염 리치', en: 'PERIO LICH', hp: 6400, speed: 16, gold: 600, dmgToBase: 10, size: 50, armor: 7, boss: true,
    skill: 'corrupt', skillRate: 9,
    intro: '잇몸 깊은 곳의 지배자, 치주염 리치가 깨어났다.', desc: '잇몸 지형 자체를 잠식한다. 타워 설치 타일이 침식된다.' }
};

export function unitDef(type) { return ENEMIES[type] || BOSSES[type] || null; }

// ---------- 웨이브 (스테이지마다 20개) ----------
// [종류, 수, 간격(초), 시작 지연(초)]
export function buildWaves(stage) {
  const W = [];
  const push = (arr) => W.push(arr);
  if (stage === 1) {
    push([['mutans', 6, 1.3]]);
    push([['mutans', 9, 1.1]]);
    push([['mutans', 6, 1.0], ['sugar', 4, 0.9, 4]]);
    push([['sugar', 10, 0.75]]);
    push([['mutans', 10, 0.9], ['sugar', 5, 0.8, 5]]);
    push([['plaqueTank', 2, 3.5], ['mutans', 8, 0.9, 2]]);
    push([['sugar', 8, 0.7], ['plaqueTank', 3, 3.0, 3]]);
    push([['mutans', 14, 0.7], ['sugar', 6, 0.8, 6]]);
    push([['plaqueTank', 4, 2.6], ['sugar', 8, 0.65, 2]]);
    push([['kraken', 1, 1]]);
    push([['mutans', 12, 0.65], ['ninja', 3, 2.0, 4]]);
    push([['ninja', 6, 1.4], ['sugar', 8, 0.7, 3]]);
    push([['mutans', 16, 0.6], ['plaqueTank', 3, 3.0, 5]]);
    push([['sugar', 14, 0.55], ['ninja', 4, 1.8, 4]]);
    push([['plaqueTank', 6, 2.2], ['mutans', 10, 0.7, 3]]);
    push([['mutans', 18, 0.55], ['sugar', 10, 0.6, 5], ['ninja', 4, 2.0, 8]]);
    push([['plaqueTank', 5, 2.4], ['ninja', 6, 1.5, 3]]);
    push([['sugar', 18, 0.5], ['plaqueTank', 4, 2.8, 6]]);
    push([['mutans', 20, 0.5], ['ninja', 8, 1.2, 4], ['plaqueTank', 4, 3.0, 8]]);
    push([['kraken', 1, 1], ['mutans', 10, 1.2, 8]]);
  } else if (stage === 2) {
    push([['mutans', 10, 0.9]]);
    push([['sugar', 10, 0.7], ['mutans', 8, 0.9, 3]]);
    push([['ninja', 5, 1.6], ['sugar', 8, 0.7, 2]]);
    push([['acid', 3, 2.5], ['mutans', 10, 0.8, 2]]);
    push([['plaqueTank', 4, 2.5], ['acid', 3, 2.5, 4]]);
    push([['bat', 6, 1.2]]);
    push([['bat', 8, 1.0], ['sugar', 10, 0.6, 3]]);
    push([['acid', 5, 2.0], ['ninja', 6, 1.4, 3]]);
    push([['plaqueTank', 6, 2.0], ['bat', 6, 1.2, 4]]);
    push([['calculus', 1, 1], ['mutans', 12, 0.7, 3]]);
    push([['mutans', 18, 0.55], ['acid', 4, 2.2, 5]]);
    push([['bat', 10, 0.9], ['ninja', 6, 1.3, 3]]);
    push([['calculus', 2, 5.0], ['sugar', 14, 0.55, 3]]);
    push([['acid', 7, 1.7], ['plaqueTank', 5, 2.2, 4]]);
    push([['bat', 12, 0.8], ['sugar', 12, 0.55, 4]]);
    push([['calculus', 2, 5.0], ['ninja', 8, 1.2, 3], ['mutans', 14, 0.6, 6]]);
    push([['acid', 8, 1.5], ['bat', 10, 0.9, 4]]);
    push([['plaqueTank', 8, 1.8], ['calculus', 2, 6.0, 5]]);
    push([['mutans', 24, 0.45], ['bat', 10, 0.9, 5], ['acid', 6, 1.8, 8]]);
    push([['sugarlord', 1, 1]]);
  } else {
    push([['mutans', 14, 0.7], ['sugar', 8, 0.7, 3]]);
    push([['ninja', 8, 1.2], ['acid', 4, 2.2, 3]]);
    push([['plaqueTank', 6, 2.0], ['bat', 8, 1.0, 3]]);
    push([['calculus', 2, 4.5], ['sugar', 12, 0.55, 3]]);
    push([['acid', 8, 1.5], ['ninja', 8, 1.2, 4]]);
    push([['bat', 14, 0.75], ['mutans', 14, 0.6, 4]]);
    push([['calculus', 3, 4.0], ['acid', 6, 1.8, 4]]);
    push([['plaqueTank', 10, 1.5], ['ninja', 10, 1.0, 4]]);
    push([['sugar', 22, 0.42], ['bat', 12, 0.8, 4]]);
    push([['kraken', 1, 1], ['calculus', 2, 6.0, 8]]);
    push([['mutans', 26, 0.42], ['acid', 8, 1.4, 5]]);
    push([['ninja', 14, 0.85], ['bat', 12, 0.8, 3]]);
    push([['calculus', 4, 3.5], ['plaqueTank', 8, 1.6, 4]]);
    push([['acid', 10, 1.3], ['sugar', 20, 0.42, 4]]);
    push([['bat', 18, 0.6], ['ninja', 12, 0.9, 4]]);
    push([['sugarlord', 1, 1], ['mutans', 14, 0.7, 8]]);
    push([['calculus', 5, 3.2], ['acid', 10, 1.2, 4]]);
    push([['plaqueTank', 12, 1.3], ['bat', 16, 0.65, 5]]);
    push([['mutans', 30, 0.36], ['ninja', 14, 0.8, 5], ['calculus', 4, 4.0, 10]]);
    push([['lich', 1, 1], ['bat', 12, 1.0, 10]]);
  }
  return W;
}

// 스테이지·웨이브가 오를수록 강해진다
export const SWARM = [4, 3, 2.2];   // 마지막 웨이브에서 일반 적 체력이 스테이지별로 5배·4배·3.2배
export function enemyScale(stage, wave) {
  const s = 1 + (stage - 1) * 0.55;
  const w = 1 + (wave - 1) * 0.085;
  // swarm: 보스가 아닌 적에게만 곱하는 후반 가중치(옛 수치로는 후반이 너무 쉬웠다)
  const swarm = 1 + Math.pow((wave - 1) / 19, 2) * SWARM[stage - 1];
  return { hp: s * w, swarm, speed: Math.min(1.35, 1 + (wave - 1) * 0.012), gold: 1 + (stage - 1) * 0.2 };
}

// ---------- 스테이지 3개 ----------
// paths·spots 는 0~1 정규 좌표(세로로 긴 판 기준, 위가 출현 지점·아래가 성채)
// 설치 자리는 옛 좌표에서 길과 겹치던 곳을 길 밖으로 밀어 다시 잡았다(길에서 46 이상).
// 스테이지 3 은 세 갈래 사이가 좁아 길과 자리를 새로 그렸다.
export const STAGES = [
  {
    id: 1, name: '유치 시대', en: 'BABY TEETH', sub: '6살의 입속 — 젖니 성채를 지켜라',
    theme: 'dawn', lives: 10, gold: 320,
    clearTip: '경로 1개. 사탕 군단의 물량전. 칫솔 기본기를 다지세요.',
    paths: [
      [[0.08, -0.05], [0.16, 0.12], [0.42, 0.18], [0.72, 0.14], [0.88, 0.26],
       [0.78, 0.40], [0.42, 0.44], [0.16, 0.50], [0.14, 0.64], [0.38, 0.70],
       [0.70, 0.68], [0.86, 0.78], [0.66, 0.90], [0.50, 0.97]]
    ],
    spots: [
      [0.282, 0.098], [0.580, 0.090], [0.713, 0.208], [0.589, 0.252], [0.300, 0.280],
      [0.902, 0.417], [0.580, 0.360], [0.301, 0.522], [0.140, 0.420], [0.500, 0.560],
      [0.246, 0.746], [0.540, 0.800], [0.780, 0.600], [0.863, 0.881], [0.400, 0.880]
    ]
  },
  {
    id: 2, name: '영구치 전선', en: 'PERMANENT LINE', sub: '20대의 입속 — 커피와 야식이 몰려온다',
    theme: 'dusk', lives: 10, gold: 380,
    clearTip: '경로 2갈래 + 비행 야식 박쥐. 치실·가글 배치가 승부처.',
    paths: [
      [[0.10, -0.05], [0.14, 0.14], [0.36, 0.22], [0.30, 0.40], [0.12, 0.50],
       [0.20, 0.66], [0.46, 0.72], [0.50, 0.85], [0.50, 0.97]],
      [[0.90, -0.05], [0.86, 0.16], [0.64, 0.24], [0.72, 0.42], [0.88, 0.52],
       [0.78, 0.68], [0.54, 0.72], [0.50, 0.85], [0.50, 0.97]]
    ],
    spots: [
      [0.250, 0.100], [0.750, 0.100], [0.500, 0.180], [0.480, 0.320], [0.180, 0.300],
      [0.820, 0.320], [0.500, 0.470], [0.300, 0.560], [0.700, 0.580], [0.081, 0.670],
      [0.919, 0.673], [0.340, 0.800], [0.660, 0.820], [0.500, 0.600], [0.180, 0.800], [0.820, 0.880]
    ]
  },
  {
    id: 3, name: '임플란트 요새', en: 'IMPLANT FORTRESS', sub: '60대의 입속 — 최후의 방어선',
    theme: 'night', lives: 10, gold: 440,
    clearTip: '경로 3갈래. 치주염 리치가 설치 타일을 잠식한다. 최고 난이도.',
    paths: [
      [[0.08, -0.05], [0.10, 0.16], [0.26, 0.28], [0.14, 0.46], [0.22, 0.62], [0.40, 0.74], [0.50, 0.84], [0.50, 0.97]],
      [[0.50, -0.05], [0.56, 0.14], [0.44, 0.30], [0.56, 0.46], [0.46, 0.62], [0.50, 0.76], [0.50, 0.84], [0.50, 0.97]],
      [[0.92, -0.05], [0.90, 0.16], [0.74, 0.28], [0.86, 0.46], [0.78, 0.62], [0.60, 0.74], [0.50, 0.84], [0.50, 0.97]]
    ],
    spots: [
      [0.300, 0.080], [0.720, 0.080], [0.360, 0.200], [0.660, 0.200], [0.081, 0.320], [0.919, 0.320],
      [0.320, 0.400], [0.688, 0.384], [0.300, 0.540], [0.700, 0.540], [0.081, 0.598], [0.919, 0.598],
      [0.350, 0.618], [0.608, 0.645], [0.160, 0.780], [0.840, 0.780], [0.340, 0.880], [0.660, 0.880]
    ]
  }
];

// ---------- 궁극기 「양치 타임」 ----------
export const BRUSH_TIME = {
  chargeWaves: 3,      // 웨이브 3개를 막을 때마다 1회 충전
  maxCharges: 2,
  startCharges: 1,
  duration: 3.33,      // 파도가 전장을 훑는 시간
  dmgFlat: 130,        // 전투 중: 고정 피해 +
  dmgPct: 0.10,        //          최대 체력 비율(보스는 dmgPctBoss)
  dmgPctBoss: 0.04,
  stun: 1.6, stunBoss: 0.6,
  weaken: 0.75,        // 웨이브 사이: 다음 웨이브 세균 체력 배율
  label: '양치 타임'
};

// ---------- 그 밖의 규칙 수치 ----------
export const RULES = {
  sellRate: 0.6,
  autoNext: 12,          // 웨이브 사이 자동 시작까지(초)
  earlyBonusPerSec: 2,   // 일찍 부르면 남은 1초당 골드
  waveGold: (cleared) => 55 + cleared * 7,
  waveScore: (cleared) => 120 + cleared * 22,
  lifeScore: 300,
  killScoreMul: 6, bossScore: 1500,
  corrodeRadius: 62, corrodeLife: 8, corrodeSlow: 0.3,
  knockback: 26,
  spotRadius: 24
};

// ---------- 등급 ----------
export const RANKS = [
  { min: 0, name: '플라그 견습생' },
  { min: 3000, name: '치실 기사' },
  { min: 8000, name: '불소 마법사' },
  { min: 16000, name: '에나멜 수호자' },
  { min: 28000, name: 'BD 그랜드마스터' }
];
export function rankOf(score) {
  let r = RANKS[0], idx = 0;
  RANKS.forEach((x, i) => { if (score >= x.min) { r = x; idx = i; } });
  return { name: r.name, index: idx, next: RANKS[idx + 1] || null };
}

// ---------- 문구 ----------
export const COPY = {
  waveWarn: [
    '세균 군단이 접근 중입니다. 방어선을 점검하십시오.',
    '당분 냄새가 납니다... 러너들이 옵니다.',
    '플라그가 뭉치고 있습니다. 단단히 준비하십시오.',
    '치아 사이가 수상합니다. 치실은 준비되셨습니까?',
    '야식 군단이 접근 중입니다. 지휘관님, 양치 타임을 아껴두셨습니까?'
  ],
  calculusWarn: '플라그가 굳었습니다. 이제 칫솔로는 늦었습니다. — 가글 포탑을 배치하십시오.',
  ninjaWarn: '치간 닌자 출현! 치실·검진 타워만 감지할 수 있습니다.',
  batWarn: '야식 박쥐가 날아옵니다! 칫솔 근접 공격이 닿지 않습니다.',
  bossClear: ['밤 12시를 사수했습니다. 내일 아침도 부탁합니다.', '전선은 지켜졌다. 하지만 세균은 매일 돌아온다.'],
  gameOver: {
    title: '충치가 발생했습니다.',
    body: '게임은 다시 시작할 수 있지만,\n실제 치아는 리셋이 없습니다.',
    cta: '내 치아 상태 확인하기'
  },
  clear: {
    title: '입속 전장을 사수했습니다!',
    body: '현실에서도 이 방어력, 유지하고 계신가요?'
  }
};
