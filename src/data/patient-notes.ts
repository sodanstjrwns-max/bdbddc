export type NoteLink = { title: string; href: string }
export type PatientNote = {
  slug: string
  title: string
  region: string
  areaPath: string
  topic: string
  concern: string
  description: string
  situation: string
  answer: string
  checks: string[]
  choices: { condition: string; option: string; limit: string }[]
  unknown: string
  prepare: string[]
  localHeading: string
  localAdvice: string
  related: NoteLink[]
  sources: NoteLink[]
  updated: string
  publishedAt?: string
}

const fda = { title: 'FDA · 임플란트 구조, 기록 보관 및 불편 시 상담', href: 'https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know' }
const screw = { title: '캐나다치과의사협회 JCDA · 임플란트 연결 나사 풀림의 평가와 치료', href: 'https://jcda.ca/article/e22' }
const retreat = { title: '미국근관치료학회 AAE · 신경치료 후 재치료', href: 'https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/' }
const crack = { title: '미국근관치료학회 AAE · 치아 균열의 증상과 치료', href: 'https://www.aae.org/patients/dental-symptoms/cracked-teeth/' }
const efp = { title: '유럽치주학회 EFP · 임플란트 주위질환 치료', href: 'https://www.efp.org/for-patients/dental-implants/peri-implant-disease-treatment/' }

// 지역은 글에서 설명하는 방문 맥락이다. 병원의 소재지나 환자의 실제 거주지를 의미하지 않는다.
// 초기 여섯 질문은 2026-09-16 사용자 제공, 이후는 승인된 편집 후보에서 선정한다.
// 모두 가상 상담 상황이며 환자 후기나 실제 의료진 감수 사례가 아니다.
// updated는 실제 본문 수정일만 기록한다. 자동 일일 갱신 금지.
export const patientNotes: PatientNote[] = [
  {
    slug: 'implant-clinic-closed',
    publishedAt: '2026-09-17T00:00:00+09:00',
    title: '임플란트를 심었던 치과가 폐업했어요. 다른 곳에서 상담받을 수 있나요?',
    region: '천안', areaPath: '/area/cheonan', topic: '임플란트', concern: '예전 치과에 갈 수 없어요',
    description: '천안에서 기존 치과 폐업 후 임플란트 상담을 준비할 때 확인할 기록, 제품 정보와 치료 가능 범위를 정리합니다.',
    situation: '예전에 심은 임플란트가 불편해 천안에서 상담할 치과를 찾고 있습니다. 원래 치과는 문을 닫았고 제품 이름도 정확히 기억나지 않습니다.',
    answer: '기존 치과를 방문할 수 없어도 현재 상태를 평가하는 상담은 가능합니다. 다만 수리 가능 여부와 필요한 부품은 기록과 검사로 확인해야 하므로, 전화나 사진만으로 당일 수리까지 약속할 수는 없습니다.',
    checks: ['어느 치아를 언제 치료했고, 불편은 언제부터 시작됐는지 정리합니다.', '보증서나 제품 카드에서 제조사·모델을 확인할 수 있는지 살펴봅니다.', '흔들리는 곳이 보철·연결부인지, 뼈에 고정된 부분까지 문제인지 진료실에서 구분합니다.'],
    choices: [
      { condition: '연결부 문제로 확인되고 부품을 확인할 수 있다면', option: '보철·나사 수리 또는 교체 가능성을 검토합니다.', limit: '부품 수급과 보철 상태에 따라 방문 횟수가 달라집니다.' },
      { condition: '임플란트 주변 조직에 문제가 있다면', option: '잇몸과 뼈 상태를 평가한 뒤 필요한 치료를 계획합니다.', limit: '폐업 여부만으로 재수술 필요성을 판단하지 않습니다.' }
    ],
    unknown: '제품 호환성, 기존 치료 보증의 적용 여부, 수리 비용과 완료 시점은 개별 확인 사항입니다. 다른 병원에서 기존 보증이 그대로 적용된다고 가정하지 마세요.',
    prepare: ['보유 중인 임플란트 보증서·제품 카드·진료내역', '기존 영상이나 치료계획서가 있다면 사본', '불편한 위치와 시작 시점, 최근 수리 여부'],
    localHeading: '천안에서 임플란트 상담을 예약하기 전',
    localAdvice: '예약할 때 “기존 치과가 폐업했고 임플란트 제품 정보를 모른다”는 점부터 알려주세요. 자료가 없다는 이유로 불편한 상태를 방치하지 말고 상담 가능한 일정을 확인하세요. 서울비디치과의 진료 장소는 천안 불당동입니다.',
    related: [{ title: '임플란트 치료 가이드', href: '/guide/implant' }, { title: '임플란트가 또 흔들릴 때', href: '/concerns/repeated-implant-screw-loosening' }],
    sources: [fda, screw], updated: '2026-09-16'
  },
  {
    slug: 'repeated-implant-screw-loosening',
    publishedAt: '2026-09-17T00:00:00+09:00',
    title: '임플란트 나사를 두 번 조였는데 또 흔들려요.',
    region: '아산', areaPath: '/area/asan', topic: '임플란트', concern: '다시 불편해졌어요',
    description: '아산에서 반복되는 임플란트 흔들림으로 상담을 준비할 때, 이전 수리 내용과 이번에 확인할 부분을 정리합니다.',
    situation: '아산에 살며 임플란트 나사를 두 차례 조였습니다. 며칠 또는 몇 주 뒤 다시 움직이는 느낌이 나서 같은 수리를 반복해도 되는지 궁금합니다.',
    answer: '반복되는 흔들림은 다시 조이는 것에 앞서 어느 부분이 왜 움직이는지 확인할 이유가 됩니다. 나사와 보철의 상태, 맞물림, 임플란트 자체의 고정을 함께 평가한 뒤 수리 범위를 정합니다.',
    checks: ['이전 두 번의 처치가 단순 조임인지, 나사 교체나 보철 수리까지 포함했는지 확인합니다.', '치료 후 얼마 동안 괜찮았고 어떤 상황에서 다시 불편해졌는지 비교합니다.', '진료실에서 연결 부품의 손상·보철의 맞음새·씹는 접촉을 살펴봅니다.'],
    choices: [
      { condition: '나사 또는 연결부 문제로 확인되면', option: '상태에 따라 나사 교체, 적절한 조임과 맞물림 조정을 검토합니다.', limit: '같은 처치를 반복해도 원인이 남으면 다시 불편할 수 있습니다.' },
      { condition: '보철 손상이나 맞음새 문제가 있다면', option: '보철 수리 또는 재제작 가능성을 비교합니다.', limit: '기존 보철을 그대로 사용할 수 있는지는 확인이 필요합니다.' },
      { condition: '임플란트 자체나 주변 조직 문제라면', option: '보철 수리와 구분해 추가 치료 계획을 세웁니다.', limit: '흔들리는 느낌만으로 제거·재식립을 결정하지 않습니다.' }
    ],
    unknown: '“더 세게 조이면 해결된다”거나 “세 번째이니 무조건 다시 심어야 한다”고 단정할 수 없습니다. 직접 도구로 조이거나 반복해서 흔들어 확인하지 말고 진료를 요청하세요.',
    prepare: ['두 차례 조임을 받은 날짜와 처치 내역', '임플란트 제조사·모델 정보가 있다면 함께 준비', '씹을 때, 가만히 있을 때 등 불편이 나타나는 조건'],
    localHeading: '아산에서 임플란트 흔들림 상담을 준비한다면',
    localAdvice: '천안으로 방문하기 전 반복 수리 이력과 제품 정보 유무를 전달하세요. 부품 확인이나 보철 제작이 필요하면 추가 방문이 생길 수 있으므로, 첫 방문에서 가능한 평가와 이후 일정은 나누어 확인하는 것이 좋습니다.',
    related: [{ title: '임플란트 흔들림의 원인과 검사', href: '/column/implant-loosening-symptoms-causes-diagnosis-treatment' }, { title: '수리와 재식립 설명이 다를 때', href: '/concerns/implant-repair-or-replace' }],
    sources: [screw, fda], updated: '2026-09-16'
  },
  {
    slug: 'root-canal-pain-years-later',
    publishedAt: '2026-09-18T09:00:00+09:00',
    title: '신경치료한 지 몇 년 지났는데 씹을 때만 아파요.',
    region: '홍성', areaPath: '/area/hongseong', topic: '신경치료', concern: '다시 불편해졌어요',
    description: '홍성에서 오래된 신경치료 부위의 씹을 때 통증을 상담하려는 분을 위한 증상 기록과 재치료 선택의 확인 사항입니다.',
    situation: '몇 년 동안 문제없이 사용한 신경치료 치아가 최근 씹을 때만 아픕니다. 홍성에서 다른 병원 의견을 듣기 전에 무엇을 준비할지 알고 싶습니다.',
    answer: '신경치료를 마친 치아도 시간이 지난 뒤 새로운 문제가 생길 수 있습니다. 씹을 때 아프다는 증상만으로 재신경치료나 발치를 정하지 않고, 해당 치아와 보철·주변 상태를 함께 확인합니다.',
    checks: ['예전 신경치료와 크라운 치료 시기, 최근 충격이나 수리 여부를 전달합니다.', '누를 때와 힘을 뺄 때 중 언제 아픈지, 특정 음식에서만 느끼는지 적습니다.', '현재 검사와 이전 영상이 있다면 비교해 재감염·보철 문제·균열 등의 가능성을 평가합니다.'],
    choices: [
      { condition: '치아 내부의 재감염이 확인되고 보존 가능하다면', option: '재신경치료 등 치아를 유지하는 방법을 검토합니다.', limit: '기존 보철과 치아 상태에 따라 접근 방법과 예후가 달라집니다.' },
      { condition: '크라운이나 치아 구조의 문제가 확인되면', option: '수복 치료로 해결 가능한 범위를 확인합니다.', limit: '균열 범위 등에 따라 보존이 어려운 경우도 있어 개별 평가가 필요합니다.' }
    ],
    unknown: '통증이 약하거나 씹을 때만 있다는 사실은 상태가 가볍다는 보장이 아닙니다. 사진 한 장으로 원인이나 필요한 치료 횟수를 확정하기 어렵습니다.',
    prepare: ['신경치료·크라운을 받은 대략적인 연도', '이전 영상과 최근 상담 내용이 있다면 준비', '아픈 위치, 시작일, 씹는 동작과 통증의 관계'],
    localHeading: '홍성에서 신경치료 후 통증 상담을 준비한다면',
    localAdvice: '천안 방문 일정을 잡을 때 “새로 생긴 치통”과 “오래된 신경치료 치아의 통증”을 구분해 알려주세요. 기존 영상 자료를 가져갈 수 있는지 확인하고, 재치료가 필요할 경우 여러 번 방문할 가능성까지 상담하세요.',
    related: [{ title: '신경치료 가이드', href: '/guide/root-canal' }, { title: '재신경치료와 임플란트 비교', href: '/guide/compare/re-root-canal-vs-implant' }, { title: '검사는 괜찮다는데 계속 불편할 때', href: '/concerns/molar-discomfort-normal-xray' }],
    sources: [retreat, crack], updated: '2026-09-16'
  },
  {
    slug: 'molar-discomfort-normal-xray',
    publishedAt: '2026-09-18T09:00:00+09:00',
    title: '엑스레이는 괜찮다는데 어금니가 계속 불편해요.',
    region: '예산', areaPath: '/area/yesan', topic: '어금니 불편', concern: '검사 설명과 느낌이 달라요',
    description: '예산에서 지속되는 어금니 불편으로 상담을 고민할 때, 정상이라는 영상 설명과 실제 증상을 함께 전달하는 방법을 정리합니다.',
    situation: '예산에서 검사를 받고 엑스레이에 큰 이상이 없다는 설명을 들었습니다. 그런데 어떤 음식을 씹을 때는 어금니가 계속 불편해 다시 물어보고 싶습니다.',
    answer: '영상에서 뚜렷한 이상이 보이지 않는다는 설명과 불편감이 지속된다는 사실을 함께 평가해야 합니다. 검사 종류와 당시 확인한 범위를 살피고, 증상이 생기는 조건을 진료실에서 다시 설명하는 것이 출발점입니다.',
    checks: ['어떤 영상을 언제 촬영했고 무엇을 확인했다는 설명을 들었는지 정리합니다.', '차거나 뜨거운 것, 씹기, 힘을 빼는 순간 등 증상 조건을 구분합니다.', '치아 균열처럼 증상이 일정하지 않거나 위치를 찾기 어려운 문제도 있어, 영상 외 임상 검사를 함께 고려합니다.'],
    choices: [
      { condition: '추가 검사로 원인이 확인되면', option: '확인된 문제에 맞춰 보존·수복 등 치료 범위를 설명받습니다.', limit: '어금니 불편을 모두 균열이나 충치로 간주하지 않습니다.' },
      { condition: '원인이 아직 분명하지 않다면', option: '필요한 추가 평가나 경과 확인 계획을 상의합니다.', limit: '재평가 시점과 증상이 변할 때 연락할 기준을 확인하세요.' }
    ],
    unknown: '이 글만으로 치아에 금이 갔다고 진단하거나 특정 검사를 반드시 받아야 한다고 결정할 수 없습니다. 원인을 찾기 위해 아픈 치아를 일부러 강하게 물어 시험하지 마세요.',
    prepare: ['기존 영상 또는 촬영 날짜·검사 종류', '불편한 위치와 유발 조건을 적은 짧은 메모', '최근 충전·크라운 치료나 외상 여부'],
    localHeading: '예산에서 어금니 불편으로 다시 상담받는다면',
    localAdvice: '천안 방문 전 “영상은 괜찮다고 들었지만 특정 동작에서 불편이 반복된다”고 설명해 주세요. 이전 검사 자료를 비교할 수 있는지 먼저 확인하면, 같은 설명을 처음부터 되풀이하는 부담을 줄이는 데 도움이 됩니다.',
    related: [{ title: '치아 균열에 관한 가이드', href: '/guide/regret/tooth-crack' }, { title: '신경치료한 치아가 다시 아플 때', href: '/concerns/root-canal-pain-years-later' }],
    sources: [crack], updated: '2026-09-16'
  },
  {
    slug: 'implant-repair-or-replace',
    publishedAt: '2026-09-19T09:00:00+09:00',
    title: '한 병원은 임플란트를 수리하자고, 다른 병원은 다시 심자고 해요.',
    region: '당진', areaPath: '/area/dangjin', topic: '임플란트', concern: '병원마다 설명이 달라요',
    description: '당진에서 임플란트 수리와 재수술 사이에서 고민할 때, 두 치료계획의 근거와 범위를 비교하는 질문을 정리합니다.',
    situation: '당진에서 임플란트 불편으로 서로 다른 치료계획을 들었습니다. 비용도 다르고 설명도 달라 어느 쪽을 선택할지 막막합니다.',
    answer: '먼저 두 병원이 같은 부분의 문제를 설명하고 있는지 확인해야 합니다. “수리”와 “재수술”이라는 이름만 비교하기보다 무엇을 남기고 무엇을 바꾸는지, 그 판단 근거가 무엇인지 설명받으세요.',
    checks: ['수리 대상이 보철·나사인지, 재수술 대상이 임플란트 자체인지 구분합니다.', '고정 상태, 주변 조직 상태와 영상에서 확인한 내용을 각각 물어봅니다.', '현재 임플란트를 유지할 때의 한계와 제거할 때의 이유를 같은 기준으로 비교합니다.'],
    choices: [
      { condition: '보철·연결부에 국한된 문제로 평가되면', option: '현재 임플란트를 유지하며 수리할 가능성을 검토합니다.', limit: '부품 상태와 재발 원인에 따라 유지 가능 범위가 달라집니다.' },
      { condition: '주위 조직에 질환이 있다면', option: '상태에 따른 치료와 재평가, 필요한 경우 수술을 논의합니다.', limit: '주위염이라는 진단만으로 모든 임플란트를 제거하는 것은 아닙니다.' },
      { condition: '현재 임플란트를 유지하기 어렵다고 판단되면', option: '제거 이유와 이후 보철 회복 계획을 설명받습니다.', limit: '다시 심는 시점·뼈이식·임시 치아 필요성은 별도로 확인합니다.' }
    ],
    unknown: '온라인에서 두 병원 중 누가 옳은지 판정할 수 없습니다. 검사 시점이나 확보한 정보가 달랐을 수도 있으므로 두 치료계획과 진단 근거를 함께 가져오세요.',
    prepare: ['두 곳에서 받은 치료계획서와 영상 자료', '각 견적에 포함된 치료·부품·방문 단계', '가장 중요한 조건: 치아 유지, 비용, 방문 횟수 등'],
    localHeading: '당진에서 임플란트 재수술 의견을 더 듣고 싶다면',
    localAdvice: '천안에 예약할 때 “수리와 재식립 두 의견을 비교하려는 상담”임을 알려주세요. 비용 총액뿐 아니라 단계별 방문, 임시 보철, 경과 확인이 포함되는지 같은 항목으로 질문하면 이동 일정을 세우기 수월합니다.',
    related: [{ title: '임플란트 재수술 진료 안내', href: '/treatments/implant-revision' }, { title: '임플란트 치료 전후 고민 가이드', href: '/guide/regret/implant' }],
    sources: [efp, fda, screw], updated: '2026-09-16'
  },
  {
    slug: 'implant-consultation-records-seosan',
    publishedAt: '2026-09-19T09:00:00+09:00',
    title: '서산에서 임플란트 상담을 가려는데, 어떤 자료를 가져가야 하나요?',
    region: '서산', areaPath: '/area/seosan', topic: '임플란트', concern: '방문 준비가 막막해요',
    description: '서산에서 천안으로 임플란트 불편 상담을 방문하기 전 준비할 기록, 자료가 없을 때 전달할 내용과 일정 확인 질문입니다.',
    situation: '서산에서 천안으로 임플란트 상담을 갈 예정입니다. 예전에 받은 자료가 흩어져 있고 여러 번 이동하기 어려워 첫 방문 준비를 정리하고 싶습니다.',
    answer: '가지고 있는 자료를 모으되, 자료를 완벽히 갖추는 것보다 어떤 불편으로 상담받는지 먼저 전달하는 것이 좋습니다. 기록이 있더라도 현재 검사가 필요할 수 있고 첫날 상담과 치료 완료는 별개의 일정입니다.',
    checks: ['상담 목적이 새 임플란트, 기존 임플란트 불편, 다른 치료계획 확인 중 무엇인지 정합니다.', '제품 카드·진료내역·영상 자료 중 보유한 것과 없는 것을 구분합니다.', '첫 방문 평가 범위와 이후 치료에 필요한 방문을 나누어 문의합니다.'],
    choices: [
      { condition: '임플란트 제품 정보와 기존 영상이 있다면', option: '예약할 때 보유 사실을 알리고 가져갈 자료 형식을 확인합니다.', limit: '기록이 있어도 현재 상태에 대한 검사를 생략할 수 있다고 단정하지 않습니다.' },
      { condition: '자료가 없거나 기존 치과에 연락하기 어렵다면', option: '치료 시기·부위·현재 불편부터 정리해 상담을 요청합니다.', limit: '제품 식별이나 부품 확인에 추가 시간이 필요할 수 있습니다.' }
    ],
    unknown: '사전 자료만으로 최종 치료비, 필요한 모든 방문 횟수, 당일 치료 가능 여부를 확정할 수 없습니다. 예약은 내원 시간을 상의하는 과정이며 치료 완료 약속은 아닙니다.',
    prepare: ['보유 중인 보증서·제품 카드·치료계획서', '기존 영상 파일이나 출력물: 병원에서 확인 가능한 형식 문의', '복용 중인 약과 주요 질환을 정리한 목록', '현재 불편, 상담 목적, 이동 가능한 날짜를 적은 메모'],
    localHeading: '서산에서 천안으로 방문하기 전 확인할 세 가지',
    localAdvice: '자료를 어떤 형식으로 가져갈지, 첫 상담에 어느 정도 시간을 잡을지, 추가 방문이 필요하면 어떤 간격으로 진행할지 문의하세요. 실제 이동 시간은 출발지와 교통 상황에 따라 달라지므로 오시는 길에서 경로를 확인하세요. 서울비디치과는 서산 지점이 아닌 천안 불당동에서 진료합니다.',
    related: [{ title: '기존 치과가 폐업한 경우', href: '/concerns/implant-clinic-closed' }, { title: '임플란트 치료 가이드', href: '/guide/implant' }, { title: '오시는 길', href: '/directions' }],
    sources: [fda, { title: 'NHS · 치과 감염에서 신속한 진료가 필요한 증상', href: 'https://www.nhs.uk/conditions/dental-abscess/' }], updated: '2026-09-16'
  },
  {
    "slug": "crown-fell-out-with-tooth-piece",
    "title": "크라운이 빠졌는데, 안쪽에 치아 조각 같은 게 붙어 있어요.",
    "region": "천안",
    "areaPath": "/area/cheonan",
    "topic": "크라운",
    "concern": "치아까지 부러진 건지 무서워요",
    "description": "천안에서 빠진 크라운 안쪽의 조각 때문에 걱정된다면, 보철 재사용과 남은 치아 보존을 어떻게 구분해 상담할지 정리해 보세요.",
    "situation": "천안에 살며 예전에 씌운 크라운이 식사 중 빠졌습니다. 안쪽이 비어 있지 않고 단단한 덩어리가 붙어 있어, 내 치아까지 부러져 나온 건지 걱정됩니다.",
    "answer": "빠진 크라운 안쪽의 덩어리는 접착 재료나 치아를 보강했던 재료, 실제 치아 일부 등 여러 가능성이 있습니다. 겉모습만으로 구분하거나 다시 붙일 수 있다고 판단하지 않고, 빠진 보철과 입안에 남은 치아를 함께 확인해야 합니다.",
    "checks": [
      "빠진 시점과 직전의 흔들림·씹을 때 불편, 이전 신경치료나 기둥 치료 여부를 전달합니다.",
      "크라운 자체의 손상과 안쪽에 붙은 구조, 입안에 남은 치아의 충치·파절·지지 상태를 구분해 평가합니다.",
      "기존 크라운을 사용할 수 있는지와 치아를 남길 수 있는지는 별도로 설명받습니다. 필요한 경우 영상 검사와 추가 평가를 함께 진행합니다."
    ],
    "choices": [
      {
        "condition": "남은 치아와 기존 크라운 상태가 재부착에 적합하다면",
        "option": "기존 보철을 다시 사용하는 방안을 검토합니다.",
        "limit": "밖에서 보기에 멀쩡하다는 이유만으로 재사용을 확정하지 않습니다."
      },
      {
        "condition": "치아를 보존할 수 있지만 지지 구조나 크라운의 회복이 필요하다면",
        "option": "남은 치아를 보강하고 보철을 다시 만드는 등 수복 범위를 상의합니다.",
        "limit": "신경치료나 추가 처치의 필요성은 현재 검사 결과에 따라 달라집니다."
      },
      {
        "condition": "깊은 파절 등으로 치아를 유지하기 어렵다고 판단되면",
        "option": "보존이 어려운 근거와 다른 치료 선택을 설명받습니다.",
        "limit": "안쪽에 조각이 붙어 있다는 사실만으로 발치를 결정하지 않습니다."
      }
    ],
    "unknown": "사진에 보이는 색이나 모양만으로 충치, 치근 파절, 재사용 가능성을 확정할 수 없습니다. 가정용 접착제로 붙이거나, 맞는지 보려고 반복해서 끼우거나, 안쪽 재료를 긁어내지 마세요.",
    "prepare": [
      "빠진 크라운을 잃어버리지 않게 보관해 가져오기. 붙어 있는 부분은 임의로 분리하지 않기",
      "신경치료·기둥·크라운을 받은 대략적인 시기와 보유한 이전 영상",
      "빠지기 전후의 통증·부기·출혈·씹기 어려움과 시작 시점",
      "첫날 가장 필요한 도움: 통증 확인, 치아 보호, 보철 재사용 가능성 등"
    ],
    "localHeading": "천안에서 크라운 탈락 상담을 준비한다면",
    "localAdvice": "예약할 때 “크라운이 빠졌고 안쪽에 단단한 조각이 붙어 있다”고 알려주세요. 다시 붙이기만 원하는지보다 치아까지 손상됐는지가 걱정된다고 말씀하셔도 됩니다. 서울비디치과는 천안 불당동에서 진료하며, 첫날 가능한 평가·보호 처치와 최종 보철 완료 일정은 나누어 확인하세요.",
    "related": [
      {
        "title": "크라운 치료 안내",
        "href": "/treatments/crown"
      },
      {
        "title": "치아 균열에 관한 가이드",
        "href": "/guide/regret/tooth-crack"
      },
      {
        "title": "신경치료한 치아가 다시 아플 때",
        "href": "/concerns/root-canal-pain-years-later"
      }
    ],
    "sources": [
      {
        "title": "NHS Wales · 빠진 크라운의 보관, 진료 및 치료 선택",
        "href": "https://111.wales.nhs.uk/LostFillingorCrown/"
      },
      {
        "title": "NHS Health Education England · 크라운 탈락 시 치아 파절 여부 확인",
        "href": "https://london.wtepharmacy.nhs.uk/dyn/_assets/_folder4/community-pharmacy/dental-fact-sheets/PharmacyDentalFactSheetsFinal.pdf"
      },
      {
        "title": "미국근관치료학회 AAE · 치아 균열의 범위와 치료",
        "href": "https://www.aae.org/patients/dental-symptoms/cracked-teeth/"
      },
      {
        "title": "미국근관치료학회 AAE · 신경치료 후 보철과 기둥의 역할",
        "href": "https://www.aae.org/patients/root-canal-treatment/what-is-a-root-canal/root-canal-explained/"
      },
      {
        "title": "NHS · 치과 감염에서 신속한 진료가 필요한 증상",
        "href": "https://www.nhs.uk/conditions/dental-abscess/"
      }
    ],
    "updated": "2026-09-20",
    "publishedAt": "2026-09-20T14:24:51+09:00"
  },
  {
    "slug": "unfinished-root-canal-after-moving",
    "title": "신경치료를 중간에 멈추고 이사했어요. 다른 치과에서 이어서 받을 수 있나요?",
    "region": "아산",
    "areaPath": "/area/asan",
    "topic": "신경치료",
    "concern": "중단한 치료를 다시 시작하고 싶어요",
    "description": "아산으로 이사한 뒤 중단된 신경치료를 다시 시작하려는 분을 위해, 이전 치료 단계와 현재 상태, 기록·비용·방문 일정을 확인할 질문을 정리합니다.",
    "situation": "아산으로 이사하면서 신경치료 예약을 놓쳤습니다. 마지막에 임시로 막았다는 기억은 있지만 어디까지 치료했는지 모르고, 예전 치과에 다시 다니기는 어렵습니다.",
    "answer": "다른 치과에서 중단된 신경치료의 현재 상태를 평가받을 수 있습니다. 다만 방문 횟수나 통증이 줄었다는 기억만으로 남은 단계를 정할 수는 없습니다. 이전 기록과 현재 검사로 어느 단계였는지, 치아를 어떻게 보호하고 있었는지 확인한 뒤 이어갈 치료를 계획합니다.",
    "checks": [
      "마지막 진료 날짜, 치료한 부위, 다음에 무엇을 하자고 들었는지를 기억나는 범위에서 정리합니다.",
      "치아 내부 치료가 진행 중인지, 내부 치료를 마치고 최종 수복만 남았는지 기록과 검사로 구분합니다.",
      "임시 재료의 유지 상태, 통증·부기·씹을 때 변화와 남은 치아 구조를 함께 평가합니다."
    ],
    "choices": [
      {
        "condition": "치아 내부 치료가 미완료이고 보존 치료가 가능하다면",
        "option": "현재 상태에 필요한 세척·소독·충전 등 남은 근관치료 단계를 계획합니다.",
        "limit": "이전 처치 일부를 다시 확인하거나 시행할 수 있어 예전 일정표를 그대로 옮기지는 않습니다."
      },
      {
        "condition": "내부 치료는 마쳤고 최종 수복이 남았다면",
        "option": "치아 상태에 맞는 충전·크라운 등 보호와 기능 회복 계획을 세웁니다.",
        "limit": "임시 재료가 보인다는 사실만으로 내부 치료의 완료 여부를 구분할 수 없습니다."
      },
      {
        "condition": "새 감염이나 구조적 손상 등 추가 문제가 확인되면",
        "option": "추가 근관치료나 수복의 가능성과 한계, 다른 선택지를 함께 검토합니다.",
        "limit": "중단 기간만으로 재치료나 발치를 자동 결정하지 않습니다."
      }
    ],
    "unknown": "며칠 또는 몇 달 중단했다는 사실만으로 치아 상태나 남은 방문 횟수를 예측할 수 없습니다. 임시 재료가 빠졌거나 불편이 새로 생겼다면 스스로 안쪽을 청소하거나 채우지 말고 치과에 알려 진료 시점을 안내받으세요.",
    "prepare": [
      "가능하다면 이전 진료기록과 영상 사본, 치료계획서",
      "마지막 방문일과 다음 예약을 놓친 뒤의 증상 변화",
      "임시로 막은 부분이 빠졌거나 깨진 기억, 최종 크라운을 했는지 여부",
      "복용 약과 주요 질환, 앞으로 방문 가능한 요일·시간과 이동 제약"
    ],
    "localHeading": "아산에서 중단된 신경치료를 이어가려면",
    "localAdvice": "아산에서 천안 불당동 서울비디치과로 상담을 고려한다면 “이사 후 신경치료를 이어가지 못했고 마지막 단계는 모른다”고 먼저 알려주세요. 첫 평가와 치료·최종 보철·경과 확인의 방문을 나누어 문의하고, 아산에서 반복 이동할 수 있는 요일과 시간도 함께 상의하세요.",
    "related": [
      {
        "title": "신경치료의 단계와 관리 가이드",
        "href": "/guide/root-canal"
      },
      {
        "title": "치아를 남기는 치료와 발치 후 치료 비교",
        "href": "/guide/compare/root-canal-vs-implant"
      },
      {
        "title": "아산에서 오시는 길 안내",
        "href": "/area/asan"
      }
    ],
    "sources": [
      {
        "title": "미국근관치료학회 AAE · 근관치료의 단계와 최종 수복",
        "href": "https://www.aae.org/patients/root-canal-treatment/what-is-a-root-canal/root-canal-explained/"
      },
      {
        "title": "미국근관치료학회 AAE · 보철 지연·오염과 재치료 평가",
        "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/"
      },
      {
        "title": "NHS · 신경치료의 여러 방문과 임시 충전",
        "href": "https://www.nhs.uk/tests-and-treatments/root-canal-treatment/"
      },
      {
        "title": "NHS · 치과 감염의 신속한 평가와 응급 증상",
        "href": "https://www.nhs.uk/conditions/dental-abscess/"
      }
    ],
    "updated": "2026-09-20",
    "publishedAt": "2026-09-20T14:24:51+09:00"
  },
  {
    "slug": "chipped-filling-repair-or-replace",
    "title": "레진 가장자리만 조금 깨졌는데, 전부 뜯어내고 다시 해야 하나요?",
    "region": "홍성",
    "areaPath": "/area/hongseong",
    "topic": "레진",
    "concern": "치아를 더 깎게 될까 봐 걱정돼요",
    "description": "홍성에서 레진의 작은 깨짐으로 재치료를 고민한다면, 부분 수리와 전체 교체의 판단 근거, 남은 치아와 방문 부담을 함께 확인해 보세요.",
    "situation": "홍성에 살며 어금니에 때운 레진의 끝부분이 조금 깨진 것을 알게 됐습니다. 크게 아프지는 않은데 전체를 제거하고 다시 치료하자는 설명을 들어, 멀쩡한 치아까지 더 깎게 될까 걱정됩니다.",
    "answer": "겉으로 보이는 깨짐의 크기만으로 부분 수리와 전체 교체를 정하지 않습니다. 손상이 국소적인지, 남은 충전물과 치아가 어떤 상태인지, 충치나 균열 등 다른 문제가 있는지 평가한 뒤 보존 가능한 범위를 설명받는 것이 먼저입니다.",
    "checks": [
      "깨진 부위가 충전물인지 치아 일부인지, 언제 알게 됐고 무엇이 달라졌는지 전달합니다.",
      "충전물의 나머지 부분과 경계, 주변 치아의 상태를 진찰하고 필요한 검사를 확인합니다.",
      "이번에 부분만 다룰 수 있는 조건과 전체를 바꿔야 한다는 판단 근거를 각각 물어봅니다."
    ],
    "choices": [
      {
        "condition": "문제가 표면이나 국소적인 손상에 한정되고 나머지 상태가 적절하다면",
        "option": "표면 정리나 부분 수리 등 보존적인 방법을 검토합니다.",
        "limit": "모든 작은 깨짐이 수리 대상인 것은 아니며 경과 확인이 필요할 수 있습니다."
      },
      {
        "condition": "충전물의 넓은 범위나 아래쪽 치아에 문제가 있다면",
        "option": "제거·재수복 범위와 적합한 재료를 현재 상태에 맞춰 계획합니다.",
        "limit": "겉에서 작게 보였다는 사실만으로 내부 손상까지 작다고 정할 수 없습니다."
      },
      {
        "condition": "치아 구조의 손상 등 단순 충전 이상의 문제가 확인된다면",
        "option": "치아를 보호할 수복 범위와 필요한 추가 평가를 상의합니다.",
        "limit": "깨졌다는 이유만으로 인레이·크라운·신경치료가 자동으로 정해지지는 않습니다."
      }
    ],
    "unknown": "사진이나 혀에 닿는 느낌만으로 남은 충전물 아래 상태까지 알 수 없습니다. 날카로운 도구로 경계를 긁거나 손상 부위를 직접 다듬지 말고, 집에서 접착제나 충전 재료로 메우려 하지 마세요.",
    "prepare": [
      "레진 치료와 이후 수리의 대략적인 시기",
      "깨짐을 발견한 때와 그전부터 있던 시림·씹을 때 불편·음식물 끼임",
      "가지고 있다면 이전 영상이나 치료계획, 이번 상담에서 받은 설명",
      "가장 걱정되는 점: 치아 삭제, 재발, 비용, 방문 횟수 등"
    ],
    "localHeading": "홍성에서 레진 수리·교체 상담을 준비한다면",
    "localAdvice": "홍성에서 천안 불당동 서울비디치과로 방문을 고려한다면 “레진 일부가 깨졌고 부분 수리와 전체 교체를 비교하고 싶다”고 알려주세요. 첫 평가와 실제 수복을 같은 날 할 수 있는지는 미리 확인하고, 추가 방문이 생길 경우 이동 가능한 일정도 함께 전달하세요.",
    "related": [
      {
        "title": "레진 치료 안내",
        "href": "/treatments/resin"
      },
      {
        "title": "레진과 인레이 선택 가이드",
        "href": "/guide/compare/resin-vs-inlay"
      },
      {
        "title": "치아 균열에 관한 가이드",
        "href": "/guide/regret/tooth-crack"
      }
    ],
    "sources": [
      {
        "title": "세계치과의사연맹 FDI · 수복물의 수리와 교체 판단",
        "href": "https://www.fdiworlddental.org/repair-restorations"
      },
      {
        "title": "미국치과의사협회 ADA · 복합레진 충전의 적용과 한계",
        "href": "https://www.mouthhealthy.org/all-topics-a-z/fillings-tooth-colored"
      },
      {
        "title": "미국 국립치과두개안면연구소 NIDCR · 충전과 치아 손상 치료",
        "href": "https://www.nidcr.nih.gov/health-info/dental-fillings"
      },
      {
        "title": "NHS · 깨지거나 금이 간 치아의 평가와 치료",
        "href": "https://www.nhs.uk/conditions/chipped-broken-or-cracked-tooth/"
      }
    ],
    "updated": "2026-09-21",
    "publishedAt": "2026-09-21T09:03:39+09:00"
  },
  {
    "slug": "front-gap-with-fixed-retainer",
    "title": "고정식 유지장치가 붙어 있는데, 앞니 틈이 다시 보이는 것 같아요.",
    "region": "예산",
    "areaPath": "/area/yesan",
    "topic": "교정 유지장치",
    "concern": "열심히 관리했는데 다시 벌어지는 것 같아요",
    "description": "예산에서 교정 후 앞니 틈과 고정식 유지장치 상태가 걱정된다면, 장치 점검과 치아 위치 평가를 구분하고 재상담을 준비해 보세요.",
    "situation": "예산에 살며 교정을 마친 뒤 앞니 안쪽에 고정식 유지장치를 붙이고 지냈습니다. 철사는 그대로인 것 같은데 최근 앞니 사이가 전보다 벌어져 보여, 다시 교정해야 할까 걱정됩니다.",
    "answer": "철사가 보인다는 사실만으로 모든 접착 부위와 치아 위치가 안정적이라고 판단할 수는 없습니다. 유지장치의 부착·변형 여부와 실제 치아의 변화를 함께 확인하고, 장치를 관리하는 일과 이미 생긴 위치 변화를 다루는 일을 구분해 상담합니다.",
    "checks": [
      "교정을 마친 시기, 틈을 처음 알게 된 때, 이전 유지장치 수리 여부를 전달합니다.",
      "고정식 장치가 연결된 치아의 접착과 철사 상태, 치아 배열과 맞물림을 진료실에서 확인합니다.",
      "함께 쓰던 착탈식 장치가 있다면 현재 맞음새와 안내받았던 착용 계획을 설명합니다."
    ],
    "choices": [
      {
        "condition": "장치의 일부 접착이나 상태에 문제가 확인되면",
        "option": "재부착·수리·교체 등 유지 관리 방법을 검토합니다.",
        "limit": "장치 수리만으로 이미 생긴 모든 틈이 닫히는 것은 아닙니다."
      },
      {
        "condition": "치아 위치 변화가 확인돼 교정적 조정이 필요하다면",
        "option": "변화의 범위와 맞물림을 평가해 가능한 재치료 범위를 상의합니다.",
        "limit": "작은 틈이라는 이유만으로 짧은 부분교정이나 특정 장치를 확정할 수 없습니다."
      },
      {
        "condition": "변화 여부나 원인을 더 확인해야 한다면",
        "option": "이전 기록과 비교하고 필요한 검사·관찰 계획을 설명받습니다.",
        "limit": "확인되지 않은 상태에서 집에서 철사를 조정하거나 오래된 장치를 강제로 끼우지 않습니다."
      }
    ],
    "unknown": "거울이나 휴대전화 사진만으로 틈의 원인과 재교정 필요성을 확정할 수 없습니다. 접착이 떨어졌는지 보려고 철사를 잡아당기거나, 치아를 밀어 틈을 닫거나, 직접 접착·절단하지 마세요.",
    "prepare": [
      "교정 종료와 유지장치 제작·수리의 대략적인 시기",
      "보관 중인 이전 사진·교정 기록과 변화가 처음 보인 시점",
      "현재 사용하는 착탈식 유지장치가 있다면 보관함에 넣어 가져오기",
      "느슨함·찌름·통증·맞물림 변화와 다시 치료할 때 부담되는 일정"
    ],
    "localHeading": "예산에서 교정 유지장치 상담을 준비한다면",
    "localAdvice": "예산에서 천안 불당동 서울비디치과 방문을 고려한다면 “고정식 유지장치는 보이지만 앞니 틈이 달라진 것 같다”고 설명하세요. 기존 교정 치과에 계속 다니기 어려운 사정과 기록 유무, 반복 방문 가능한 요일을 함께 알려 첫 점검과 이후 치료 일정을 나누어 상의하세요.",
    "related": [
      {
        "title": "유지장치 관리와 교정 후 고민 가이드",
        "href": "/guide/regret/retainer"
      },
      {
        "title": "앞니 틈의 레진·교정 비교 가이드",
        "href": "/guide/compare/resin-vs-ortho-gap"
      },
      {
        "title": "예산에서 오시는 길 안내",
        "href": "/area/yesan"
      }
    ],
    "sources": [
      {
        "title": "영국교정학회 BOS · 고정식 유지장치 접착 점검과 치아 이동",
        "href": "https://bos.org.uk/patients/treatments/orthodontics-for-adults/everything-you-need-to-know-before-having-your-teeth-straightened/"
      },
      {
        "title": "미국교정학회 AAO · 교정 후 치아 변화와 재평가",
        "href": "https://aaoinfo.org/whats-trending/will-my-teeth-stay-where-my-orthodontist-moved-them/"
      },
      {
        "title": "미국교정학회 AAO · 잘 맞지 않거나 아픈 유지장치",
        "href": "https://aaoinfo.org/whats-trending/my-retainer-feels-tight-can-i-still-wear-it/"
      },
      {
        "title": "NHS Nottingham University Hospitals · 유지장치 관리와 점검",
        "href": "https://www.nuh.nhs.uk/orthodontics-retainers"
      }
    ],
    "updated": "2026-09-21",
    "publishedAt": "2026-09-21T09:03:39+09:00"
  },
  {
    "slug": "extraction-pain-worse-on-day-four",
    "title": "이를 뺀 지 나흘째인데 처음보다 더 아파요. 실밥 풀 때까지 기다려도 될까요?",
    "region": "당진",
    "areaPath": "/area/dangjin",
    "topic": "발치 후 통증",
    "concern": "예정된 진료일까지 참아도 될까요",
    "description": "당진에서 발치 나흘째 심해진 통증 때문에 재방문을 고민한다면, 예약일 전에 연락할 기준과 드라이소켓·감염 평가, 이동 전 전달할 내용을 확인해 보세요.",
    "situation": "당진에 살며 며칠 전 이를 뺐습니다. 처음 이틀은 버틸 만했는데 나흘째 더 아프고 잠도 설칩니다. 실밥을 빼는 날은 아직 남아 있어, 정상적으로 낫는 중인지 먼저 가 봐야 하는지 망설여집니다.",
    "answer": "발치 후 며칠이 지나 통증이 더 심해지거나 처방받은 진통제로도 조절되지 않는다면, 실밥 제거일까지 기다리지 말고 발치한 치과에 당일 연락해 진료 시점을 안내받으세요. 드라이소켓과 감염 등은 증상만으로 구분하기 어려워 발치 부위를 직접 확인해야 합니다.",
    "checks": [
      "발치한 날짜와 부위, 처음보다 더 아파진 시점, 잠이나 식사에 미치는 영향을 전달합니다.",
      "붓기가 커지는지, 열·불쾌한 맛·계속되는 출혈·입 벌리기 어려움이 함께 있는지 알립니다.",
      "복용한 약의 이름과 마지막 복용 시각, 진통 효과가 어느 정도였는지 준비합니다."
    ],
    "choices": [
      {
        "condition": "진찰에서 드라이소켓으로 판단되면",
        "option": "치과에서 발치 부위를 세척하고 필요에 따라 드레싱 등 통증을 줄이는 처치를 검토합니다.",
        "limit": "집에서 상처를 씻어내거나 재료를 채우는 방법이 아니며, 추가 경과 확인이 필요할 수 있습니다."
      },
      {
        "condition": "감염이 의심되거나 다른 이상이 확인되면",
        "option": "감염 범위와 전신 상태에 맞춰 필요한 처치와 약물 치료 여부를 결정합니다.",
        "limit": "아프다는 이유만으로 항생제를 추가하거나 남은 약을 임의로 먹지 않습니다."
      },
      {
        "condition": "호흡·삼킴이 어렵거나 입안과 목 주변이 크게 붓는다면",
        "option": "일반 예약을 기다리지 말고 119 또는 가까운 응급실을 통해 즉시 평가받습니다.",
        "limit": "먼 치과까지 이동하는 계획보다 현재 위치에서 안전하게 도움받는 것이 먼저입니다."
      }
    ],
    "unknown": "통증이 생긴 날짜나 상처 사진만으로 드라이소켓이라고 확정할 수 없습니다. 발치 구멍을 면봉·이쑤시개로 만지거나 직접 약을 넣지 말고, 안내받은 용량을 넘겨 진통제를 복용하지 마세요.",
    "prepare": [
      "발치 날짜·부위와 받은 주의사항 안내문",
      "복용 중인 약 봉투 또는 약 이름을 확인할 수 있는 자료",
      "언제부터 더 아팠는지, 발열·붓기·출혈 등 함께 달라진 점",
      "원래 잡힌 재진 날짜와 오늘 이동 가능한 범위"
    ],
    "localHeading": "당진에서 발치 후 통증으로 연락하거나 방문한다면",
    "localAdvice": "당진에서 천안으로 출발하기 전에 발치했던 치과에 증상 변화를 먼저 알리세요. 그곳과 연락이 어렵다면 가까운 진료 가능한 치과에 평가를 문의할 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 응급 신호가 있으면 장거리 방문을 기다리지 마세요.",
    "related": [
      {
        "title": "사랑니 발치 과정과 관리 가이드",
        "href": "/guide/wisdom-tooth"
      },
      {
        "title": "당진에서 오시는 길과 방문 준비",
        "href": "/area/dangjin"
      }
    ],
    "sources": [
      {
        "title": "NHS Wirral · 발치 3일 이후 악화되는 통증의 연락 기준",
        "href": "https://www.wchc.nhs.uk/resources/advice-after-tooth-extractions/"
      },
      {
        "title": "NHS Guy’s and St Thomas’ · 발치 후 회복과 드라이소켓 처치",
        "href": "https://www.guysandstthomas.nhs.uk/health-information/dental-surgery-and-recovery"
      },
      {
        "title": "NHS · 사랑니 발치 후 통증·출혈·발열의 신속한 진료 기준",
        "href": "https://www.nhs.uk/tests-and-treatments/wisdom-tooth-removal/"
      },
      {
        "title": "NHS · 치과 감염과 호흡·삼킴 곤란 등 응급 신호",
        "href": "https://www.nhs.uk/conditions/dental-abscess/"
      }
    ],
    "updated": "2026-09-22",
    "publishedAt": "2026-09-22T09:00:00+09:00"
  },
  {
    "slug": "denture-sore-same-spot",
    "title": "틀니를 끼면 같은 자리만 헐어요. 적응할 때까지 참아야 하나요?",
    "region": "서산",
    "areaPath": "/area/seosan",
    "topic": "틀니",
    "concern": "잘 적응하지 못하는 제 탓 같아요",
    "description": "서산에서 틀니의 반복되는 잇몸 상처로 상담을 고민한다면, 적응 과정과 점검이 필요한 통증을 구분하고 조정·수리·재제작 전에 물어볼 내용을 정리해 보세요.",
    "situation": "서산에 살며 틀니를 쓰고 있는데 끼울 때마다 같은 잇몸이 쓸리고 헙니다. 빼면 조금 편하지만 사람을 만나거나 식사할 때는 다시 끼워야 해서, 아파도 적응 연습을 계속해야 하는지 고민됩니다.",
    "answer": "틀니에 익숙해지는 시간이 필요할 수 있지만, 같은 부위가 반복해서 헐거나 식사를 못 할 정도의 통증을 계속 참는 것이 적응의 목표는 아닙니다. 틀니가 닿는 부분과 입안의 상처를 함께 점검하고, 조정이 필요한지 다른 원인을 확인해야 하는지 상담하세요.",
    "checks": [
      "틀니를 끼우는 순간, 씹을 때, 오래 착용한 뒤 중 언제 아픈지 구분해 전달합니다.",
      "같은 위치의 상처가 언제부터 있었는지, 틀니를 빼고 있어도 남는지 알립니다.",
      "새 틀니인지 오래 쓴 틀니인지, 최근 발치·조정·헐거워짐이 있었는지 함께 확인합니다."
    ],
    "choices": [
      {
        "condition": "틀니가 국소적으로 누르거나 마찰을 일으키는 부분이 확인되면",
        "option": "치과에서 해당 부위의 조정과 이후 경과 확인을 계획합니다.",
        "limit": "어디를 얼마나 조정할지는 틀니와 입안을 같이 확인해야 하며 직접 갈아내지 않습니다."
      },
      {
        "condition": "잇몸 형태의 변화나 틀니의 손상·맞음새 문제가 있다면",
        "option": "현재 틀니를 조정·수리할 수 있는지, 안쪽 면 보완이나 재제작이 필요한지 비교합니다.",
        "limit": "불편하다는 이유만으로 새 틀니나 임플란트 치료가 자동으로 정해지지는 않습니다."
      },
      {
        "condition": "상처가 오래 낫지 않거나 양상이 달라졌다면",
        "option": "틀니 조정만으로 설명되는지 구강 점막 자체의 추가 평가가 필요한지 확인합니다.",
        "limit": "3주 이상 지속되는 궤양은 반드시 진료받고, 통증·출혈이 악화되면 그 전에도 연락하세요."
      }
    ],
    "unknown": "상처의 모양이나 틀니를 뺐을 때 편해지는 느낌만으로 원인을 확정할 수 없습니다. 틀니를 사포로 갈거나 철사를 구부리고, 접착제·수리 재료로 임의로 모양을 바꾸지 마세요.",
    "prepare": [
      "현재 틀니를 보관함에 담아 준비하기",
      "제작과 최근 조정·발치의 대략적인 시기",
      "상처가 처음 생긴 날, 아픈 위치와 식사·착용에 미치는 영향",
      "사용 중인 세정제나 고정제 이름, 야간 착용 여부와 가장 부담되는 방문 일정"
    ],
    "localHeading": "서산에서 틀니 통증 상담을 준비한다면",
    "localAdvice": "서산에서 천안 불당동 서울비디치과 방문을 고려한다면, 틀니 조정 상담과 입안 상처 확인을 함께 받고 싶다고 알려주세요. 출발 전에 진료 전 착용 방법을 문의하고 틀니를 가져오세요. 반복 방문이 어렵다면 가능한 요일을 말하되, 상처가 오래 남는 경우 점검을 미루지는 마세요.",
    "related": [
      {
        "title": "틀니 사용과 관리의 기본 가이드",
        "href": "/guide/denture"
      },
      {
        "title": "틀니 치료 뒤 불편과 후회 가이드",
        "href": "/guide/regret/denture"
      },
      {
        "title": "서산에서 오시는 길과 방문 준비",
        "href": "/area/seosan"
      }
    ],
    "sources": [
      {
        "title": "NHS · 틀니 적응·통증·맞음새와 정기 점검",
        "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
      },
      {
        "title": "NHS Leeds · 부분틀니의 통증과 전문적인 조정",
        "href": "https://www.leedsth.nhs.uk/patients/resources/removable-partial-dentures/"
      },
      {
        "title": "NHS Leeds · 발치 직후 틀니의 착용과 잇몸 변화",
        "href": "https://www.leedsth.nhs.uk/patients/resources/immediate-dentures/"
      },
      {
        "title": "NHS · 지속되는 구강 궤양과 진료가 필요한 변화",
        "href": "https://www.nhs.uk/conditions/mouth-ulcers/"
      }
    ],
    "updated": "2026-09-22",
    "publishedAt": "2026-09-22T09:00:00+09:00"
  },
  {
    "slug": "gaps-between-teeth-after-scaling",
    "title": "스케일링 뒤 앞니 사이가 비어 보여요. 치아가 깎인 건가요?",
    "region": "천안",
    "areaPath": "/area/cheonan",
    "topic": "스케일링",
    "concern": "치료 뒤 모습이 달라 보여요",
    "description": "천안에서 스케일링 뒤 앞니 사이의 검은 틈과 시림이 걱정될 때, 잇몸 변화와 치아 손상을 구분하고 다음 상담에서 확인할 내용을 정리합니다.",
    "situation": "천안에서 스케일링을 받고 집에 왔는데 아래 앞니 사이가 전보다 휑해 보입니다. 혀로 만지면 낯설고 찬물도 시려, 치석이 아니라 치아까지 깎인 것은 아닌지 걱정됩니다.",
    "answer": "스케일링 뒤 틈이 눈에 띈다는 이유만으로 치아가 깎였다고 판단할 수는 없습니다. 특히 염증이 있던 잇몸을 치료하면 부기가 줄고 잇몸선이 달라지면서 사이가 더 드러날 수 있습니다. 다만 새로 느껴지는 결손이나 계속되는 통증까지 모두 정상 반응으로 넘기지는 말고, 치료 전 기록과 현재 잇몸·치아 상태를 확인해야 합니다.",
    "checks": [
      "언제 스케일링을 했고, 틈·시림·출혈 중 무엇이 언제부터 눈에 띄었는지 나누어 적습니다.",
      "일반적인 치석 제거만 받았는지, 잇몸 아래쪽 치료도 받았는지 확인합니다.",
      "치료 전 사진이나 잇몸 검사 기록이 있다면 현재 모습과 함께 설명을 요청합니다."
    ],
    "choices": [
      {
        "condition": "염증이 줄어드는 과정과 기존 잇몸 퇴축이 주된 원인이라면",
        "option": "잇몸 관리와 시림 대처를 안내받고 정한 시점에 경과를 확인합니다.",
        "limit": "기다리면 모든 틈이 원래대로 채워진다고 약속할 수는 없습니다."
      },
      {
        "condition": "치아 결손·수복물 문제나 남아 있는 잇몸질환이 확인된다면",
        "option": "확인된 원인에 맞춰 필요한 치료와 범위를 따로 상의합니다.",
        "limit": "빈틈 사진만으로 수복이나 수술의 필요성을 정하지 않습니다."
      }
    ],
    "unknown": "사진만으로 변화의 원인, 손상 여부, 틈이 줄어들 정도와 기간을 알 수는 없습니다. 모양을 개선하는 치료가 가능한지와 비용은 잇몸 건강·치아 형태를 확인한 뒤 별도로 설명받으세요.",
    "prepare": [
      "치료 날짜와 기억나는 치료 내용, 기존 잇몸 진단",
      "가지고 있다면 이전 구강 사진과 현재 같은 부위의 사진",
      "시림이 생기는 상황, 지속 시간, 식사·양치에서 불편한 점"
    ],
    "localHeading": "천안에서 스케일링 뒤 변화를 다시 확인받으려면",
    "localAdvice": "예약할 때 단순 검진이라고만 말하기보다 ‘스케일링 뒤 앞니 틈과 시림이 신경 쓰인다’고 알려주세요. 원래 치료한 곳에 기록 설명을 요청하거나, 다른 곳에서 현재 상태를 평가받을 수 있습니다. 서울비디치과의 진료 장소는 천안 불당동이며, 첫 방문에서 확인할 범위와 이후 점검 일정을 따로 상의하세요.",
    "related": [
      {
        "title": "스케일링의 목적과 관리 가이드",
        "href": "/guide/scaling"
      },
      {
        "title": "교정 유지장치가 있는데 앞니 사이가 벌어졌다면",
        "href": "/concerns/front-gap-with-fixed-retainer"
      },
      {
        "title": "천안에서 첫 상담 준비하기",
        "href": "/area/cheonan#visit-preparation"
      }
    ],
    "sources": [
      {
        "title": "NHS Guy’s and St Thomas’ · 잇몸 치료 후 시림·잇몸 퇴축과 치아 사이 변화",
        "href": "https://www.guysandstthomas.nhs.uk/health-information/managing-advanced-gum-disease-undergraduate-students"
      },
      {
        "title": "유럽치주학회 EFP · 잇몸 퇴축의 원인과 치주 검사",
        "href": "https://www.efp.org/for-patients/gum-diseases/faqs/"
      },
      {
        "title": "NHS · 치아 사이 청소 도구와 올바른 사용",
        "href": "https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/"
      },
      {
        "title": "NHS · 잇몸질환의 증상과 진료가 필요한 변화",
        "href": "https://www.nhs.uk/conditions/gum-disease/"
      }
    ],
    "updated": "2026-09-23",
    "publishedAt": "2026-09-23T09:00:00+09:00"
  },
  {
    "slug": "toothache-early-pregnancy-xray-worry",
    "title": "임신 초기인데 어금니가 아파요. 엑스레이가 무서워 출산까지 미뤄야 할까요?",
    "region": "아산",
    "areaPath": "/area/asan",
    "topic": "임신 중 치과진료",
    "concern": "아기에게 영향이 갈까 두려워요",
    "description": "아산에서 임신 초기 치통으로 치과 방문을 망설일 때, 필요한 검사·국소마취와 치료 시기, 산부인과와 확인할 사항을 차분히 정리합니다.",
    "situation": "아산에서 임신 초기 진료를 받고 있는데 어금니가 아프기 시작했습니다. 치과에 가면 엑스레이와 마취부터 할까 봐 무섭고, 참고 버티자니 잠과 식사가 불편해집니다.",
    "answer": "임신 초기라는 이유만으로 치통 평가와 필요한 치료를 출산 뒤까지 미뤄야 하는 것은 아닙니다. 미국치과의사협회는 필요한 치과 영상검사와 국소마취, 응급 치과치료가 임신 중 시행될 수 있다고 안내합니다. 실제 검사·약제·일정은 증상과 임신 경과를 확인해 정하며, 고위험 임신이나 약물·진정 관련 판단은 산부인과와 필요한 내용을 조율합니다.",
    "checks": [
      "임신 주수와 출산 예정일, 산부인과에서 받은 주의 사항을 치과에 먼저 알립니다.",
      "통증의 시작·변화와 붓기·발열 여부, 먹거나 잠드는 데 지장이 있는지 설명합니다.",
      "현재 복용하는 약과 알레르기, 가지고 있는 기존 치과 영상의 날짜를 확인합니다."
    ],
    "choices": [
      {
        "condition": "통증 원인 확인이나 감염에 대한 처치가 지금 필요하다면",
        "option": "임신 상태를 고려해 필요한 검사와 치료를 계획합니다.",
        "limit": "안정기나 출산까지 일괄적으로 기다리는 것으로 정하지 않습니다."
      },
      {
        "condition": "급하지 않은 치료로 판단되고 일정을 조정할 수 있다면",
        "option": "몸 상태와 산과적 주의 사항에 맞춰 방문 시기와 진료 시간을 상의합니다.",
        "limit": "진단 없이 통증의 정도만으로 미뤄도 된다고 판단하지 않습니다."
      }
    ],
    "unknown": "어떤 촬영이 필요한지, 치아를 어떻게 치료할지, 사용할 약제와 방문 횟수는 이 글만으로 결정할 수 없습니다. 임신 중 필요한 진료가 가능하다는 안내가 모든 검사·약·진정 방법에 대한 일괄 허용을 뜻하지는 않습니다.",
    "prepare": [
      "임신 주수·예정일과 산부인과의 개별 주의 사항",
      "복용 약의 정확한 이름, 알레르기와 최근 복용 내역",
      "치통의 위치·시작일·경과, 기존 검사 자료가 있다면 해당 기록"
    ],
    "localHeading": "아산에서 임신 중 치과진료를 준비한다면",
    "localAdvice": "아산에서 천안 불당동으로 방문하기 전 임신 주수와 치통을 함께 알려주세요. 입덧이 심한 시간대, 이동과 누운 자세에서의 불편, 산부인과와 확인할 내용도 미리 상의할 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 붓기나 발열이 동반되면 먼 곳의 예약만 기다리지 말고 가까운 치과에서 먼저 진료 필요성을 확인하세요.",
    "related": [
      {
        "title": "치아를 남기는 치료와 발치의 판단 기준",
        "href": "/guide/compare/root-canal-vs-implant"
      },
      {
        "title": "검사상 괜찮다는데 어금니 불편이 계속된다면",
        "href": "/concerns/molar-discomfort-normal-xray"
      },
      {
        "title": "아산에서 첫 상담 준비하기",
        "href": "/area/asan#visit-preparation"
      }
    ],
    "sources": [
      {
        "title": "미국치과의사협회 ADA · 임신 중 영상검사·국소마취·필요한 치과치료",
        "href": "https://www.ada.org/resources/ada-library/oral-health-topics/pregnancy"
      },
      {
        "title": "미국 보건자원서비스청 HRSA · 임신 중 구강 관리와 의료진에게 알릴 내용",
        "href": "https://www.hrsa.gov/oral-health/pregnancy"
      },
      {
        "title": "미국치과의사협회 ADA · 진단에 필요한 치과 영상검사의 선택",
        "href": "https://www.ada.org/resources/practice/practice-management/radiographic-imaging"
      },
      {
        "title": "NHS · 치성 농양과 즉시 진료가 필요한 증상",
        "href": "https://www.nhs.uk/conditions/dental-abscess/"
      }
    ],
    "updated": "2026-09-23",
    "publishedAt": "2026-09-23T09:00:00+09:00"
  },
{
  "slug": "food-stuck-between-crown-and-tooth",
  "title": "크라운 옆에 매번 음식이 껴요. 치실만 쓰면서 지내도 될까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "크라운",
  "concern": "식사할 때마다 같은 자리가 불편해요",
  "description": "홍성에서 크라운 옆 음식물 끼임과 잇몸 불편으로 고민할 때, 청소 방법만 바꾸면 되는지 보철과 치아 사이를 다시 확인해야 하는지 상담 준비를 돕습니다.",
  "situation": "홍성에 살고 있는데 크라운을 씌운 어금니 옆에 식사할 때마다 음식이 낍니다. 치실로 빼면 잠깐 괜찮지만 다음 끼니에 반복되고, 다시 만들자고 할까 봐 치과에 말을 꺼내기 어렵습니다.",
  "answer": "같은 자리에 음식이 반복해서 끼면 청소 습관만의 문제로 넘기지 말고 확인받는 것이 좋습니다. 치아 사이의 닿는 부분, 크라운의 형태와 가장자리, 잇몸 상태, 충치와 씹는 관계 등을 함께 평가합니다. 음식이 낀다는 사실만으로 크라운 전체 교체를 결정하거나, 반대로 치실만 쓰면 된다고 단정하지는 않습니다.",
  "checks": [
    "크라운을 씌운 직후부터인지, 한동안 괜찮다가 시작됐는지 구분합니다.",
    "음식을 뺀 뒤에도 아픈지, 출혈·시림·씹을 때 통증이 함께 있는지 알립니다.",
    "치실이 걸리거나 찢어지는 곳, 음식이 끼는 위치를 진료실에서 함께 확인합니다."
  ],
  "choices": [
    {
      "condition": "치아 사이 관리와 잇몸 상태를 먼저 살필 필요가 있다면",
      "option": "해당 부위에 맞는 청소 방법과 필요한 잇몸 관리를 안내받습니다.",
      "limit": "청소 방법을 바꾸었다는 이유로 반복되는 원인 평가를 생략하지 않습니다."
    },
    {
      "condition": "음식물 끼임에 관여하는 수복물 문제가 확인된다면",
      "option": "문제가 있는 부위와 개선할 방법, 보철 교체 필요성을 구체적으로 상의합니다.",
      "limit": "크라운을 다시 만들기만 하면 모든 끼임이 사라진다고 보장할 수는 없습니다."
    }
  ],
  "unknown": "음식물 끼임의 정확한 원인, 기존 보철을 유지할 수 있는지, 교체 범위와 비용·보증 적용은 검사와 기존 기록 없이는 알 수 없습니다. 치료 시점과 불편의 시작만으로 이전 진료의 잘못을 확정하지 않습니다.",
  "prepare": [
    "크라운 치료 시기와 처음 불편해진 때",
    "음식 종류별 불편, 출혈·통증과 치실 사용 시 느낌",
    "보유한 진료내역·영상과 평소 쓰는 치간 청소 도구의 이름 또는 사진"
  ],
  "localHeading": "홍성에서 크라운 주변 불편을 상담하러 온다면",
  "localAdvice": "홍성에서 천안 불당동으로 이동하기 전 ‘크라운 옆에 매번 음식이 끼고 빼도 반복된다’고 알려주세요. 첫날 원인을 확인하는 상담과 보철 제작·교체 일정은 다를 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 방문 횟수와 비용은 검사 후 설명받고 결정하세요.",
  "related": [
    {
      "title": "크라운 치료 뒤 후회와 불편을 정리하는 가이드",
      "href": "/guide/regret/crown"
    },
    {
      "title": "치실과 치간칫솔 선택 가이드",
      "href": "/guide/compare/floss-vs-interdental-brush"
    },
    {
      "title": "홍성에서 첫 상담 준비하기",
      "href": "/area/hongseong#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "캐나다치과의사협회 JCDA · 음식물 끼임의 원인·검사·치료 원칙(2014)",
      "href": "https://jcda.ca/article/e5"
    },
    {
      "title": "미국치과의사협회 ADA · 치아 사이 청소와 치실 사용",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/flossing"
    },
    {
      "title": "NHS · 치간 청소 도구와 잇몸 손상을 피하는 관리",
      "href": "https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/"
    },
    {
      "title": "NHS · 잇몸 출혈·부기와 진료가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/gum-disease/"
    }
  ],
  "updated": "2026-09-23",
  "publishedAt": "2026-09-23T10:11:47+09:00"
},
{
  "slug": "jaw-clicking-without-pain",
  "title": "아프지는 않은데 턱에서 딱 소리가 나요. 장치를 꼭 해야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "턱관절",
  "concern": "지켜보다가 치료 시기를 놓칠까 걱정돼요",
  "description": "예산에서 통증 없는 턱관절 소리로 걱정할 때, 소리만 있는 상태와 통증·입 벌림 제한을 구분하고 장치·영상검사 제안에서 확인할 질문을 정리합니다.",
  "situation": "예산에 살고 있고 입을 벌리면 한쪽 턱에서 딱 소리가 납니다. 먹거나 말할 때 아프지는 않지만 검색에서 턱이 잠길 수 있다는 글을 보고, 비싼 장치를 지금 해야 하는지 고민됩니다.",
  "answer": "통증 없이 턱에서 소리만 나는 경우는 흔하며, 미국 국립치과두개안면연구소는 이런 소리 자체에 치료가 필요하지 않다고 안내합니다. 다만 통증이나 입 벌림 제한·잠김·씹는 불편이 동반되면 평가가 달라집니다. 소리의 크기만으로 장치나 수술 필요성을 결정하지 말고, 현재 기능과 제안된 치료의 목적부터 확인하세요.",
  "checks": [
    "소리 외에 통증, 턱이 걸리는 느낌, 식사·말하기의 제한이 있는지 구분합니다.",
    "시작 시점과 다친 적, 변화가 있는 시간대, 이전 치료·장치 사용을 알립니다.",
    "검사나 장치를 제안받으면 무엇을 확인하고 어떤 불편을 개선하려는 것인지 묻습니다."
  ],
  "choices": [
    {
      "condition": "통증이나 기능 제한 없이 소리만 확인된다면",
      "option": "소리 자체를 없애는 치료보다 설명과 필요에 따른 경과 확인을 상의합니다.",
      "limit": "개인의 향후 경과를 소리만으로 예측할 수는 없습니다."
    },
    {
      "condition": "통증·입 벌림 제한이나 잠김이 동반된다면",
      "option": "원인을 평가하고 상태에 맞는 보존적인 관리·치료부터 논의합니다.",
      "limit": "장치 하나로 모든 턱관절 증상을 해결한다고 보장하지 않습니다."
    }
  ],
  "unknown": "녹음한 소리나 거울 속 움직임만으로 관절 내부 상태, 검사 필요성, 치료 기간을 알 수 없습니다. 이 글은 특정 장치를 권하거나 처방하는 자료가 아닙니다.",
  "prepare": [
    "소리가 시작된 때와 통증·잠김이 있었던 상황",
    "먹기·하품·말하기에서 실제로 어려운 점",
    "기존 영상·장치가 있다면 해당 자료와 사용 경험"
  ],
  "localHeading": "예산에서 턱관절 소리 상담을 준비한다면",
  "localAdvice": "예산에서 천안 불당동으로 방문하기 전 소리만 있는지, 통증이나 입 벌림 문제가 있는지 함께 알려주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 장치 제작을 먼저 정하기보다 첫 상담에서 평가할 항목과 필요한 방문 일정을 확인하세요. 먹고 마시기 어렵거나 턱이 잠긴 상태라면 먼 곳의 예약만 기다리지 말고 가까운 의료기관에 신속히 문의하세요.",
  "related": [
    {
      "title": "턱관절 진료 안내",
      "href": "/treatments/tmj"
    },
    {
      "title": "이갈이 장치를 고민할 때의 확인 가이드",
      "href": "/guide/regret/bruxism"
    },
    {
      "title": "예산에서 첫 상담 준비하기",
      "href": "/area/yesan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국 NIDCR · 통증 없는 턱관절 소리와 검사·치료 원칙",
      "href": "https://www.nidcr.nih.gov/health-info/tmd"
    },
    {
      "title": "NHS UCLH · 턱관절 증상과 단계적인 관리(2026년 갱신)",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/temporomandibular-disorder"
    },
    {
      "title": "NHS · 턱관절 증상과 신속한 평가가 필요한 변화",
      "href": "https://www.nhs.uk/conditions/temporomandibular-disorder-tmd/"
    },
    {
      "title": "미국 NIDCR · 턱관절 치료 선택과 주의할 치료",
      "href": "https://www.nidcr.nih.gov/health-info/tmd/summary-treatment-temporomandibular-disorders-tmds-text-alternative"
    }
  ],
  "updated": "2026-09-23",
  "publishedAt": "2026-09-23T10:11:47+09:00"
},
{
  "slug": "tooth-extraction-while-taking-blood-thinners",
  "title": "피 묽게 하는 약을 먹는데 이를 빼야 한대요. 약부터 끊어야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "발치",
  "concern": "먹는 약 때문에 치료가 걱정돼요",
  "description": "당진에서 항응고제·항혈소판제를 복용하며 발치 상담을 준비할 때, 임의 중단 대신 확인할 약 정보와 출혈 관리·방문 계획을 정리합니다.",
  "situation": "당진에서 치아를 빼야 한다는 설명을 들었습니다. 심장이나 혈관 문제로 약을 먹고 있어 피가 멎지 않을까 걱정되고, 약을 쉬었다 가야 하는지도 모르겠습니다.",
  "answer": "발치를 앞두었다고 항응고제나 항혈소판제를 먼저 끊지 마세요. 약의 종류·복용 이유·다른 질환과 발치 범위를 확인해 계획합니다. 약을 유지하며 국소 지혈로 치료하는 경우도 많지만, 개인별 복용 지시는 진료진이 확인해 알려드려야 합니다.",
  "checks": [
    "처방전에서 정확한 약 이름·용량·복용 시간과 처방 목적을 확인합니다.",
    "이전에 피가 오래 났던 경험, 함께 먹는 약·건강기능식품과 주요 질환을 전달합니다.",
    "발치 범위와 지혈 방법, 필요한 의과 협의나 검사, 귀가 후 연락 방법을 확인합니다."
  ],
  "choices": [
    {
      "condition": "현재 약을 유지하며 치료할 수 있다고 평가되면",
      "option": "국소 지혈과 경과 확인 계획에 따라 발치를 진행합니다.",
      "limit": "약을 먹어도 괜찮다는 말이 출혈 위험이 전혀 없다는 뜻은 아닙니다."
    },
    {
      "condition": "추가 정보나 처방 의료진과의 조율이 필요하면",
      "option": "진료진이 확인할 내용을 정리하고 발치 일정과 복용 지침을 조율합니다.",
      "limit": "환자분이 인터넷의 중단 일수나 타인의 처방을 그대로 적용하지 않습니다."
    }
  ],
  "unknown": "이 글은 어떤 약을 며칠 쉬거나 언제 다시 먹을지 정하는 처방이 아닙니다. 이미 복용을 거르셨다면 숨기지 말고 약 이름과 마지막 복용 시각을 알려 즉시 개별 지침을 받으세요.",
  "prepare": [
    "현재 처방전 또는 약 이름·용량이 보이는 약 봉투",
    "복용 이유와 처방 병원, 최근 검사 결과가 있다면 해당 기록",
    "이전 발치·수술 후 출혈 경험과 이동 가능한 일정"
  ],
  "localHeading": "당진에서 발치 상담을 오기 전 약 정보를 먼저 알려주세요",
  "localAdvice": "당진에서 천안 불당동으로 방문하실 때는 “피 묽게 하는 약을 복용 중이며 발치 상담이 필요하다”고 예약 단계에서 전하세요. 필요한 자료를 먼저 확인하고, 상담과 발치가 같은 날 가능한지는 따로 문의하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 출혈이 심하고 멎지 않거나 어지럼·의식 변화가 있으면 먼 예약을 기다리지 말고 가까운 응급의료기관의 도움을 받으세요.",
  "related": [
    {
      "title": "사랑니 발치와 준비 과정",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "발치 후 불편과 확인할 사항",
      "href": "/guide/regret/wisdom-tooth"
    },
    {
      "title": "당진에서 첫 상담 준비하기",
      "href": "/area/dangjin#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 항응고·항혈소판 약과 치과 치료",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/oral-anticoagulant-and-antiplatelet-medications-and-dental-procedures"
    },
    {
      "title": "NHS Scotland SDCEP · 약을 복용하는 환자분의 치과 치료 안내",
      "href": "https://www.sdcep.org.uk/media/202dy54j/sdcep-anticoagulant-or-antiplatelet-medication-and-your-dental-treatment.pdf"
    },
    {
      "title": "SDCEP · 항응고·항혈소판제 복용 환자의 진료 지침과 개별 안내 자료",
      "href": "https://www.sdcep.org.uk/published-guidance/anticoagulants-and-antiplatelets/"
    }
  ],
  "updated": "2026-09-24",
  "publishedAt": "2026-09-24T09:00:00+09:00"
},
{
  "slug": "wisdom-tooth-swelling-keeps-returning",
  "title": "사랑니 잇몸이 부었다 가라앉기를 반복해요. 안 아픈 날에는 안 빼도 되나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "사랑니",
  "concern": "괜찮아졌다가 다시 불편해져요",
  "description": "서산에서 반복되는 사랑니 잇몸 붓기로 발치를 고민할 때, 증상이 없는 날의 상담과 재발 기록·발치와 경과 관찰의 판단 근거를 정리합니다.",
  "situation": "서산에서 지내며 몇 달 사이 사랑니 주변이 여러 번 부었습니다. 예약하려고 하면 가라앉아 다시 미루게 되고, 지금 안 아픈데 발치까지 해야 하는지 망설여집니다.",
  "answer": "오늘 통증이 없더라도 같은 부위의 붓기가 반복됐다면 그 이력을 함께 평가해야 합니다. 사랑니 주위 잇몸 염증인지, 다른 치아의 문제인지 확인하고 재발 양상·주변 치아 상태·발치 위험을 비교해 결정합니다. 모든 사랑니를 예방적으로 빼거나 붓기 횟수만으로 발치를 확정하지 않습니다.",
  "checks": [
    "붓기가 생긴 날짜와 지속 기간, 식사·입 벌리기에 미친 영향을 정리합니다.",
    "음식 끼임, 좋지 않은 맛, 열감·발열과 이전 처방 또는 처치 경험을 전달합니다.",
    "사랑니 위치와 주변 치아·잇몸, 필요한 영상과 발치 위험을 함께 확인합니다."
  ],
  "choices": [
    {
      "condition": "반복되는 사랑니 주위 염증 등 치료가 필요한 문제가 확인되면",
      "option": "현재 염증에 대한 처치와 발치 필요성·시기를 함께 검토합니다.",
      "limit": "그날 바로 뺄 수 있는지, 어느 진료기관이 적합한지는 검사 후 판단합니다."
    },
    {
      "condition": "현재 질환이 없고 관리·관찰이 적합하다면",
      "option": "점검 시점과 다시 연락할 증상, 관리 방법을 정합니다.",
      "limit": "오늘 안 아프다는 사실만으로 앞으로도 문제가 없다고 보장하지 않습니다."
    }
  ],
  "unknown": "사진만으로 치아와 신경의 거리, 발치 난이도나 회복 기간을 확정할 수 없습니다. 남은 항생제를 임의로 다시 복용하거나 잇몸 아래를 날카로운 도구로 찌르지 마세요.",
  "prepare": [
    "최근 붓기·통증이 반복된 시점과 이전 처방 내역",
    "기존 사랑니 영상과 과거 상담 내용이 있다면 준비",
    "식사·입 벌림의 어려움과 발치 후 쉬기 어려운 일정"
  ],
  "localHeading": "서산에서 사랑니 상담을 준비할 때는 괜찮아진 날도 이력을 알려주세요",
  "localAdvice": "서산에서 천안 불당동으로 방문하기 전 “현재는 덜 아프지만 같은 부위가 반복해서 부었다”고 설명하세요. 첫 상담과 실제 발치 일정을 나누어 확인하고, 귀가 뒤 연락할 곳과 경과 확인 방법을 문의하세요. 서울비디치과는 천안 불당동에서 진료합니다. 붓기가 빠르게 퍼지거나 열·심한 입 벌림 제한이 생기면 신속히 진료받고, 숨쉬기·삼키기가 어렵다면 가까운 응급실 또는 119 도움을 받으세요.",
  "related": [
    {
      "title": "사랑니 발치와 지켜보기 비교",
      "href": "/guide/compare/wisdom-extraction-vs-wait"
    },
    {
      "title": "사랑니 치료 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "서산에서 첫 상담 준비하기",
      "href": "/area/seosan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "NICE · 사랑니 발치 적응증과 반복 치관주위염 권고",
      "href": "https://www.nice.org.uk/guidance/ta1/chapter/1-Recommendations"
    },
    {
      "title": "NHS · 사랑니 문제의 평가와 발치",
      "href": "https://www.nhs.uk/tests-and-treatments/wisdom-tooth-removal/"
    },
    {
      "title": "NHS Gloucestershire · 사랑니 발치 전 확인과 위험 설명",
      "href": "https://www.gloshospitals.nhs.uk/your-visit/patient-information-leaflets/advice-patients-having-wisdom-teeth-removed/"
    },
    {
      "title": "NHS · 치성 감염과 긴급 평가가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-09-24",
  "publishedAt": "2026-09-24T09:00:00+09:00"
},
{
  "slug": "implant-gums-bleed-without-pain",
  "title": "임플란트 옆 잇몸에서 피가 나는데 아프지는 않아요. 양치를 멈춰야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "임플란트",
  "concern": "아프지 않아도 확인해야 하나요",
  "description": "천안에서 임플란트 주변 잇몸 출혈을 발견했을 때, 관리에 대한 자책보다 먼저 확인할 잇몸·뼈 상태와 세정 방법, 다음 점검의 질문을 정리합니다.",
  "situation": "천안에서 생활하며 오래 사용한 임플란트 옆을 닦다가 피를 봤습니다. 통증은 없어 칫솔이 센 것인지 염증인지 모르겠고, 더 건드리면 임플란트가 잘못될까 걱정됩니다.",
  "answer": "통증이 없더라도 반복되는 임플란트 주변 출혈은 상태를 확인할 이유가 됩니다. 잇몸에 국한된 염증인지 뼈 지지에도 변화가 있는지 진찰과 필요한 영상으로 구분합니다. 출혈 하나만으로 임플란트 실패나 제거를 결정하지 않으며, 청소를 전부 중단하거나 세게 문지르기보다 본인에게 맞는 방법을 안내받으세요.",
  "checks": [
    "어느 임플란트에서 언제부터 피가 났고 어떤 도구를 사용할 때 보이는지 전달합니다.",
    "붓기·좋지 않은 맛·고름·흔들림이 함께 있는지 확인하되 일부러 눌러 재현하지 않습니다.",
    "주변 잇몸 검사와 필요한 영상, 이전 기록을 비교해 치료 범위를 설명받습니다."
  ],
  "choices": [
    {
      "condition": "염증이 임플란트 주변 연조직에 국한된 경우",
      "option": "전문적인 세정과 일상 관리 방법을 조정하고 반응을 확인합니다.",
      "limit": "몇 번 닦으면 낫는지나 모든 분께 같은 점검 간격을 약속할 수는 없습니다."
    },
    {
      "condition": "뼈 지지의 변화까지 확인된 경우",
      "option": "임플란트 주위염의 범위와 접근 가능한 치료를 검토합니다.",
      "limit": "수술 또는 제거 필요성은 출혈 여부만으로 결정하지 않습니다."
    }
  ],
  "unknown": "출혈 사진이나 통증 유무만으로 뼈 상태를 알 수 없습니다. 임플란트를 직접 흔들거나 날카로운 도구로 주변을 긁지 말고, 가글만으로 문제가 해결됐다고 판단하지 마세요.",
  "prepare": [
    "임플란트 치료 시점과 마지막 점검 시점",
    "현재 사용하는 칫솔·치간도구의 종류와 사용 중 어려운 점",
    "보유 중인 제품 정보·이전 영상과 최근 수리 이력"
  ],
  "localHeading": "천안에서 임플란트 잇몸 출혈 상담을 준비한다면",
  "localAdvice": "천안 불당동으로 예약할 때 “통증은 없지만 임플란트 옆에서 피가 반복된다”고 알려주세요. 임플란트를 심은 곳이 달라도 보유 자료와 현재 불편부터 전달할 수 있습니다. 출혈이 멎지 않거나 붓기·고름·흔들림이 생기면 더 빠른 평가가 필요한지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "임플란트 치료와 유지관리 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 치료 후 걱정되는 문제",
      "href": "/guide/regret/implant"
    },
    {
      "title": "천안 방문 전 상담 준비",
      "href": "/area/cheonan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "EFP · 임플란트 주위질환과 출혈 등의 신호",
      "href": "https://www.efp.org/for-patients/dental-implants/peri-implant-diseases/"
    },
    {
      "title": "EFP · 임플란트 주위질환의 치료와 관리",
      "href": "https://www.efp.org/for-patients/dental-implants/peri-implant-disease-treatment/"
    },
    {
      "title": "EFP · 임플란트 주위질환 예방·치료 임상진료지침",
      "href": "https://www.efp.org/education/continuing-education/clinical-guidelines/guideline-on-treatment-of-peri-implant-diseases/"
    },
    {
      "title": "FDA · 임플란트의 관리와 문제 발생 시 상담",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    }
  ],
  "updated": "2026-09-24",
  "publishedAt": "2026-09-24T09:00:00+09:00"
},
{
  "slug": "dry-mouth-after-medication-new-cavities",
  "title": "약을 먹은 뒤 입이 마르고 충치가 자꾸 생겨요. 약을 끊어야 할까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "입마름",
  "concern": "관리하는데도 문제가 반복돼요",
  "description": "아산에서 약 복용 뒤 시작된 입마름과 반복 충치로 고민할 때, 임의 중단 대신 원인 평가·처방기관 상담·불편 완화와 충치 예방을 함께 준비하는 방법입니다.",
  "situation": "아산에서 생활하며 평소처럼 양치하는데 입이 끈적하고 밤에 물을 찾게 됩니다. 최근 충치도 더 발견돼 새로 먹는 약 때문인지, 치아를 지키려면 약부터 끊어야 하는지 걱정됩니다.",
  "answer": "일부 약은 입마름에 영향을 줄 수 있고 침의 보호 기능이 줄면 충치 위험이 커질 수 있습니다. 다만 복용 뒤 시작됐다는 이유만으로 원인을 확정하거나 처방약을 끊지 마세요. 약 목록과 시작 시점, 입안 상태를 확인하고 처방 의료진과 조정 가능성을 상의하면서 불편 완화와 충치 예방을 함께 계획합니다.",
  "checks": [
    "복용 중인 처방약·일반약과 시작 또는 변경 시점을 정리합니다.",
    "낮과 밤의 차이, 말하기·식사·수면의 불편, 눈마름 등 동반 변화를 전달합니다.",
    "현재 충치와 잇몸·점막 상태, 필요한 추가 평가와 예방 계획을 확인합니다."
  ],
  "choices": [
    {
      "condition": "약과의 관련성을 검토할 필요가 있다면",
      "option": "처방 의료진과 약의 조정 가능성을 상의합니다.",
      "limit": "치과 방문 전 스스로 복용을 중단하거나 용량·시간을 바꾸지 않습니다."
    },
    {
      "condition": "입마름과 충치 위험 관리가 필요하다면",
      "option": "불편 완화 방법과 불소 사용·개별 점검 계획을 함께 정합니다.",
      "limit": "입안이 촉촉해지는 느낌이 충치 예방이나 원인 해결을 보장하지는 않습니다."
    }
  ],
  "unknown": "입마름의 원인은 약 외에도 다양합니다. 느끼는 건조감과 실제 침 분비량이 항상 일치하지 않으며, 온라인 질문만으로 특정 질환이나 약의 부작용을 확정할 수 없습니다.",
  "prepare": [
    "복용약 이름과 최근 변경 날짜를 확인할 자료",
    "불편한 시간대와 식사·수면에 미치는 영향 메모",
    "현재 사용하는 치약·가글·입마름 제품과 최근 충치 치료 이력"
  ],
  "localHeading": "아산에서 입마름과 반복 충치 상담을 준비한다면",
  "localAdvice": "아산에서 천안 불당동으로 방문하기 전 입마름과 충치가 함께 걱정된다고 알려주세요. 약 목록은 진료진이 확인할 수 있게 준비하되 공개 게시판에 올릴 필요는 없습니다. 처방기관과 치과에 각각 확인할 내용을 정리하면 반복 방문 부담을 계획하는 데 도움이 됩니다. 서울비디치과는 천안 불당동에서 진료합니다.",
  "related": [
    {
      "title": "충치 치료 후 반복되는 걱정 살펴보기",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "아산에서 상담 전 준비할 자료",
      "href": "/area/asan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · 구강건조의 원인과 관리",
      "href": "https://www.nidcr.nih.gov/health-info/dry-mouth"
    },
    {
      "title": "미국치과의사협회 ADA · 입마름 평가와 합병증 예방",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/xerostomia"
    },
    {
      "title": "NHS · 입마름의 생활 관리와 처방약 상담",
      "href": "https://www.nhs.uk/symptoms/dry-mouth/"
    },
    {
      "title": "NIDCR · 충치의 과정과 불소를 포함한 예방",
      "href": "https://www.nidcr.nih.gov/health-info/tooth-decay"
    }
  ],
  "updated": "2026-09-24",
  "publishedAt": "2026-09-24T09:00:00+09:00"
},
{
  "slug": "gum-pimple-keeps-coming-back-without-pain",
  "title": "잇몸에 뾰루지가 생겼다 없어져요. 아프지 않으면 그냥 둬도 되나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "잇몸 염증",
  "concern": "아프지 않은데 자꾸 반복돼요",
  "description": "홍성에서 통증 없이 반복되는 잇몸 뾰루지로 상담을 고민할 때, 사라진 날에도 확인할 이유와 치아·잇몸 원인에 따라 달라지는 치료 질문을 정리합니다.",
  "situation": "홍성에서 생활하며 양치할 때마다 같은 치아 위 잇몸을 살펴보게 됩니다. 작은 뾰루지가 생겼다가 가라앉기를 반복하는데 아프지는 않아, 예약을 해야 할지 망설여집니다.",
  "answer": "같은 자리의 잇몸 뾰루지가 반복되면 통증이 없어도 치과에 연락해 빠른 확인을 받으세요. 치아 뿌리나 잇몸의 감염 등 여러 원인이 가능하며, 겉으로 가라앉았다는 이유만으로 원인이 해결됐다고 볼 수는 없습니다. 모양만 보고 신경치료나 발치를 확정하지 않습니다.",
  "checks": [
    "처음 발견한 때와 반복 횟수, 같은 자리인지 다른 자리인지 전달합니다.",
    "해당 치아의 충치·크라운·신경치료·외상 이력과 잇몸 상태를 함께 확인합니다.",
    "진찰과 필요한 영상으로 원인을 평가하고 치료 후 다시 확인할 항목을 설명받습니다."
  ],
  "choices": [
    {
      "condition": "치아 내부나 뿌리 주변의 감염으로 확인되면",
      "option": "치아를 보존할 수 있는지 평가해 신경치료 또는 기존 치료의 재평가 등을 상의합니다.",
      "limit": "뾰루지가 있다는 사실 하나로 재신경치료·수술·발치 중 하나를 정하지 않습니다."
    },
    {
      "condition": "잇몸에서 시작한 문제나 다른 병변이 의심되면",
      "option": "잇몸 검사와 원인에 맞는 처치, 필요한 추가 검사나 의뢰를 계획합니다.",
      "limit": "겉으로 보이는 부위만 없애는 것이 원인 치료와 같은 것은 아닙니다."
    }
  ],
  "unknown": "온라인 사진이나 통증 유무만으로 농양인지, 어느 치아에서 시작됐는지, 치아를 살릴 수 있는지 판단할 수 없습니다. 직접 짜거나 바늘로 찌르지 말고, 남은 항생제를 임의로 복용하지 마세요.",
  "prepare": [
    "뾰루지가 보였던 날의 사진이 있다면 날짜와 함께 준비",
    "해당 부위의 과거 치료 시점·치과와 보유 중인 영상 자료",
    "붓기·좋지 않은 맛·열 등 함께 있었던 변화의 메모"
  ],
  "localHeading": "홍성에서 잇몸 뾰루지 상담을 준비하신다면",
  "localAdvice": "홍성에서 천안 불당동으로 방문을 계획할 때는 “아프지 않지만 같은 잇몸에 뾰루지가 반복된다”고 먼저 알려 진료 시점을 문의하세요. 사진이 없어도 상담할 수 있으며, 검사와 치료가 같은 날 끝나는지는 개별 확인이 필요합니다. 서울비디치과의 진료 장소는 천안 불당동입니다. 얼굴 붓기가 커지거나 열이 나면 빠르게 진료받고, 숨쉬기·삼키기가 어렵거나 입안이 심하게 붓는다면 먼 예약을 기다리지 말고 119 또는 가까운 응급의료기관의 도움을 받으세요.",
  "related": [
    {
      "title": "신경치료에서 확인하는 치아 내부의 문제",
      "href": "/guide/root-canal"
    },
    {
      "title": "잇몸 치료 뒤 남는 걱정과 점검",
      "href": "/guide/regret/gum"
    },
    {
      "title": "홍성에서 방문 전 준비할 사항",
      "href": "/area/hongseong#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 AAE · 통증이 없을 수도 있는 치아 농양",
      "href": "https://www.aae.org/patients/dental-symptoms/abscessed-teeth/"
    },
    {
      "title": "미국치과의사협회 ADA · 치아·잇몸 농양의 원인과 치료",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/abscess"
    },
    {
      "title": "NHS · 치아 농양과 긴급하게 도움을 받을 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-09-25",
  "publishedAt": "2026-09-25T09:00:00+09:00"
},
{
  "slug": "cold-sensitivity-after-new-crown",
  "title": "크라운을 씌운 뒤 찬물에 시려요. 결국 신경치료를 해야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "크라운",
  "concern": "치료가 끝났는데 새로운 불편이 생겼어요",
  "description": "예산에서 신경치료 없이 크라운을 씌운 뒤 찬물에 시릴 때, 경과 확인과 추가 치료를 구분하고 기존 치료 기록·비용·재방문을 상담하는 질문을 정리합니다.",
  "situation": "예산에서 생활하며 충치 치료 후 신경치료 없이 어금니에 크라운을 씌웠습니다. 이제 끝났다고 생각했는데 찬물을 마실 때 시려서, 새 크라운을 버리고 다시 치료해야 할까 걱정됩니다.",
  "answer": "신경치료를 하지 않은 치아는 크라운을 씌운 뒤 온도에 민감할 수 있습니다. 다만 시림이 오래 남거나 심해지거나 가만히 있어도 아프면 빨리 재평가해야 합니다. 짧게 시리다는 이유만으로 안전하다고 단정하거나, 시린 증상 하나로 신경치료를 확정하지 않습니다.",
  "checks": [
    "크라운을 씌운 날짜와 그 전부터 있던 증상, 이전 신경치료 여부를 확인합니다.",
    "찬 자극이 사라진 뒤 불편이 얼마나 남는지, 자발통·야간통·씹는 통증이 있는지 말합니다.",
    "치아 내부 상태뿐 아니라 물리는 느낌과 주변 치아·잇몸을 살펴 필요한 검사를 정합니다."
  ],
  "choices": [
    {
      "condition": "진찰 후 경과 관찰이 적절하다고 판단되면",
      "option": "민감함을 줄일 관리와 재확인 날짜, 먼저 연락할 증상을 안내받습니다.",
      "limit": "관찰은 무조건 참으라는 뜻이 아니며, 악화하면 예정일 전에 다시 확인합니다."
    },
    {
      "condition": "물림 등 조정할 문제가 확인되면",
      "option": "확인된 원인에 맞게 조정 또는 보철 상태 점검을 진행합니다.",
      "limit": "조정 한 번으로 모든 시림이 없어질 것이라고 약속할 수는 없습니다."
    },
    {
      "condition": "치아 내부의 치료가 필요한 상태로 확인되면",
      "option": "신경치료 필요성과 기존 크라운을 어떻게 처리할지 함께 상의합니다.",
      "limit": "새 크라운의 유지·교체 여부와 비용은 실제 상태와 치료 계획에 따라 달라집니다."
    }
  ],
  "unknown": "이 글은 신경치료 없이 씌운 치아의 새 시림을 다룹니다. 이미 신경치료한 치아나 임플란트의 불편에는 같은 설명을 그대로 적용하지 마세요. 반복해서 찬물이나 얼음을 대며 스스로 검사하지 않습니다.",
  "prepare": [
    "크라운을 씌운 시점, 임시 치아 때부터 시렸는지에 대한 메모",
    "기존 치료 설명과 보유한 영상·치료계획서",
    "자극·지속 시간·수면과 식사 영향, 이전보다 좋아졌는지의 간단한 기록"
  ],
  "localHeading": "예산에서 크라운 시림을 상담하러 오기 전",
  "localAdvice": "예산에서 천안 불당동으로 방문하실 때는 새 크라운을 씌운 날짜와 신경치료 여부를 먼저 알려주세요. 기존 치과의 경과 확인을 받거나 자료를 준비해 다른 의견을 상담할 수 있습니다. 검사와 조정·신경치료가 같은 날 가능한지는 따로 확인하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 붓기나 심해지는 통증이 있으면 먼 예약일까지 참지 말고 가까운 치과에 먼저 연락하세요.",
  "related": [
    {
      "title": "크라운 뒤 불편과 치료 전후 확인할 사항",
      "href": "/guide/regret/crown"
    },
    {
      "title": "신경치료가 필요한지 확인하는 과정",
      "href": "/guide/root-canal"
    },
    {
      "title": "예산에서 방문 전 준비할 사항",
      "href": "/area/yesan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국 국립의학도서관 MedlinePlus · 크라운 후 민감함과 재진 신호",
      "href": "https://medlineplus.gov/ency/article/007631.htm"
    },
    {
      "title": "미국근관치료학회 AAE · 온도 자극·치료 후 치통의 평가",
      "href": "https://www.aae.org/patients/dental-symptoms/tooth-pain/"
    }
  ],
  "updated": "2026-09-25",
  "publishedAt": "2026-09-25T09:00:00+09:00"
},
{
  "slug": "child-permanent-tooth-behind-baby-tooth",
  "title": "아이 아랫니 뒤로 새 이가 나왔는데 유치는 단단해요. 당장 뽑아야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "어린이 치아 교환",
  "concern": "아이 치료 시기를 놓칠까 걱정돼요",
  "description": "당진에서 아이의 아래 앞니 뒤로 영구치가 올라왔을 때, 유치를 바로 뽑아야 하는지의 불안과 관찰·발치·교정 상담을 나누어 준비하는 방법을 설명합니다.",
  "situation": "당진에서 아이 양치를 도와주다가 아래 앞니 뒤에 새 이가 올라온 것을 발견했습니다. 앞쪽 유치는 거의 안 흔들리고 아이는 아프지 않다는데, 늦게 뽑으면 평생 덧니가 될까 걱정됩니다.",
  "answer": "아래 앞니 뒤로 영구치가 보인다는 이유만으로 유치를 당장 뽑거나 교정을 시작하는 것은 아닙니다. 유치의 흔들림과 상태, 새 이가 나오는 정도와 공간·물림을 함께 확인해 관찰 또는 처치를 결정합니다. 단단한 치아를 집에서 억지로 뽑지 말고 치과에 상황을 알려 확인 시점을 잡으세요.",
  "checks": [
    "아이 나이와 새 이를 처음 발견한 때, 앞쪽 치아가 흔들리는지 전달합니다.",
    "어느 치아가 유치·영구치인지 확인하고 공간과 나오는 방향, 물림을 살펴봅니다.",
    "앞니 외상이나 과거 신경치료 이력, 통증·붓기·씹기 불편 여부를 알려줍니다."
  ],
  "choices": [
    {
      "condition": "진찰 후 자연스러운 교환 경과를 볼 수 있다면",
      "option": "위생 관리와 재확인 시점을 정하고 유치·영구치의 변화를 관찰합니다.",
      "limit": "관찰한다는 말이 이후 치열까지 반드시 가지런해진다는 보장은 아닙니다."
    },
    {
      "condition": "남은 유치의 상태나 맹출 방해 등 처치 이유가 확인되면",
      "option": "발치 등 권고하는 처치의 목적·시점과 아이의 진료 준비를 설명받습니다.",
      "limit": "유치 하나를 빼는 것만으로 공간 부족이나 전체 치열 문제가 모두 해결되지는 않습니다."
    },
    {
      "condition": "공간이나 물림을 더 평가할 필요가 있으면",
      "option": "성장 단계에 맞춘 추가 진단이나 소아치과·교정 상담을 계획합니다.",
      "limit": "상담을 받는 것과 곧바로 장치를 시작하는 것은 별개의 결정입니다."
    }
  ],
  "unknown": "이 글은 주로 아래 앞니가 교환되는 상황을 다룹니다. 윗니·송곳니·어금니, 다친 치아나 통증이 있는 경우에는 같은 기준을 그대로 적용하지 마세요. 사진만으로 발치 시기나 미래의 교정 필요성을 확정할 수 없습니다.",
  "prepare": [
    "새 이를 처음 알아차린 시점과 아이 나이",
    "자연스럽게 찍어둔 치아 사진과 과거 검진·외상 기록이 있다면 해당 자료",
    "아이의 진료 경험·두려워하는 부분과 보호자가 가능한 재방문 일정"
  ],
  "localHeading": "당진에서 아이의 치아 교환 상담을 준비하신다면",
  "localAdvice": "당진에서 천안 불당동으로 오기 전 아이 나이와 “아랫니 뒤로 새 이가 나왔는데 유치는 단단하다”는 점을 전하세요. 첫 방문에서 평가할 범위와 소아 진료 가능 일정, 필요한 자료를 확인하면 준비에 도움이 됩니다. 당일 발치나 교정 시작을 약속하는 안내는 아닙니다. 서울비디치과의 진료 장소는 천안 불당동입니다. 아이에게 통증·붓기·열이 있거나 먹기 어려워지면 먼 일정까지 기다리지 말고 가까운 치과에 먼저 연락하세요.",
  "related": [
    {
      "title": "치아 배열과 물림을 살피는 교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "아이와 보호자가 상담에서 확인할 치과 선택 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "당진에서 첫 방문 준비하기",
      "href": "/area/dangjin#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 발육 중 치열과 교합 관리 지침",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/management-of-the-developing-dentition-and-occlusion-in-pediatric-dentistry/"
    },
    {
      "title": "Nationwide Children’s Hospital · 유치 뒤로 나오는 영구치 안내",
      "href": "https://www.nationwidechildrens.org/family-resources-education/700childrens/2024/11/shark-teeth"
    }
  ],
  "updated": "2026-09-25",
  "publishedAt": "2026-09-25T09:00:00+09:00"
},
{
  "slug": "mouth-ulcer-same-spot-over-three-weeks",
  "title": "입안이 같은 자리에서 3주째 헐어 있어요. 구내염 약만 계속 발라도 되나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "입안 상처",
  "concern": "늘 있던 구내염인 줄 알았는데 낫지 않아요",
  "description": "서산에서 같은 입안 상처가 3주 가까이 낫지 않아 걱정될 때, 반복되는 구내염과 지속되는 병변을 구분해 말하고 검사·의뢰·약 사용을 상담하는 질문을 정리합니다.",
  "situation": "서산에서 생활하며 혀 옆이나 볼 안쪽이 헐어 구내염 약을 발랐습니다. 덜 아픈 날은 있지만 같은 자리가 3주째 남아 있어, 더 센 약을 사야 할지 치과에 가야 할지 고민입니다.",
  "answer": "같은 입안 상처가 낫지 않고 3주 가까이 지속되거나 3주를 넘겼다면 약만 바꾸며 기다리지 말고 치과나 의료기관에서 확인받으세요. 오래 남는 상처가 모두 암이라는 뜻은 아닙니다. 반복 자극 등 가능한 원인과 병변 상태를 살피고 필요하면 전문 진료나 조직검사를 안내받습니다.",
  "checks": [
    "같은 상처가 계속 남았는지, 완전히 나은 뒤 새 상처가 생겼는지 구분해 전달합니다.",
    "처음 발견한 날짜와 위치·크기 변화, 출혈·덩이·삼킴 불편 등 동반 변화를 말합니다.",
    "사용한 구내염 약과 복용약, 치아·보철 접촉, 입 밖의 증상과 전신 건강을 확인합니다."
  ],
  "choices": [
    {
      "condition": "국소 자극 등 평가 가능한 원인이 확인되면",
      "option": "원인에 맞는 처치와 증상 관리를 하고 정해진 시점에 회복을 확인합니다.",
      "limit": "자극으로 보인다는 설명만으로 이후 낫지 않는 상처를 계속 방치하지 않습니다."
    },
    {
      "condition": "병변 성격이 불분명하거나 추가 확인이 필요하면",
      "option": "구강내과·구강악안면외과 등 적절한 전문 진료와 필요한 검사를 상의합니다.",
      "limit": "의뢰나 조직검사 권유는 진단을 확인하는 과정이며 암 확정과 같은 말이 아닙니다."
    }
  ],
  "unknown": "이 글로 구내염 종류나 암 여부를 판별할 수 없습니다. 오래 지속된 부위에 임의로 약을 계속 덧바르거나 자극을 가하지 말고 현재 제품의 적정 사용 여부를 의료진·약사에게 확인하세요. 처방약을 임의로 끊지도 마세요.",
  "prepare": [
    "최초 발견 시점과 가능하다면 날짜별 사진",
    "바르거나 가글한 약의 제품명·사용 기간 및 복용약 목록",
    "기존 진찰·처치 내용, 보유한 검사나 의뢰 자료"
  ],
  "localHeading": "서산에서 오래 낫지 않는 입안 상처를 상담하신다면",
  "localAdvice": "서산에서 진료를 알아보실 때는 “구내염 같다”는 표현에 더해 “같은 자리가 3주 가까이 낫지 않는다”고 전하세요. 천안 불당동 방문을 원하면 해당 증상의 평가 범위와 필요한 진료과를 먼저 문의하세요. 서울비디치과의 진료 장소는 천안 불당동이며 조직검사나 전문 진료의 당일 가능 여부를 약속하지 않습니다. 먼 예약을 기다리느라 평가를 미루지 말고 가까운 의료기관을 이용할 수 있습니다. 삼키기 어렵거나 빠르게 붓는 등 변화가 있으면 신속히 도움을 받고, 호흡이 어렵다면 119 등 응급 도움을 받으세요.",
  "related": [
    {
      "title": "내 증상에 맞는 진료와 상담을 고르는 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "틀니가 닿는 같은 자리가 아플 때",
      "href": "/concerns/denture-sore-same-spot"
    },
    {
      "title": "서산에서 상담 전에 준비할 사항",
      "href": "/area/seosan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "NHS · 입안 궤양이 오래 남을 때 진료받을 기준",
      "href": "https://www.nhs.uk/conditions/mouth-ulcers/"
    },
    {
      "title": "Cambridge University Hospitals NHS · 반복되는 구강 궤양과 지속 병변",
      "href": "https://www.cuh.nhs.uk/patient-information/recurrent-oral-ulceration/"
    },
    {
      "title": "NHS · 구강 증상 평가와 전문 진료 의뢰의 의미",
      "href": "https://www.nhs.uk/conditions/mouth-cancer/symptoms/"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 구강 조직검사의 목적",
      "href": "https://www.guysandstthomas.nhs.uk/oral-biopsy"
    }
  ],
  "updated": "2026-09-25",
  "publishedAt": "2026-09-25T09:00:00+09:00"
},
{
  "slug": "chipped-front-tooth-without-pain",
  "title": "앞니가 부러졌는데 아프지 않아요. 조각을 다시 붙일 수 있나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "앞니 파절",
  "concern": "다시 웃을 때 티가 날까 걱정돼요",
  "description": "천안에서 앞니 끝이 부러졌지만 통증은 없을 때, 조각 보관과 진료 시점, 접착·충전·크라운을 결정하기 전 확인할 내용과 외상 후 경과 관찰을 정리합니다.",
  "situation": "천안에서 생활하다 앞니를 부딪혔습니다. 거울을 보니 끝이 떨어져 나갔는데 아프지는 않습니다. 내일 사람을 만나야 해서 모양이 신경 쓰이고, 조각만 붙이면 끝날지 이를 크게 깎아야 할지 걱정됩니다.",
  "answer": "아프지 않아도 다친 앞니는 치과에 신속히 연락해 확인받으세요. 떨어진 치아 조각은 우유나 본인의 침을 담은 용기에 넣어 가져가면 재부착 가능성을 평가하는 데 도움이 됩니다. 조각을 다시 붙이거나 치아색 재료로 수복할 수 있는 경우가 있지만, 손상 범위에 따라 다른 치료가 필요합니다. 치아 전체가 빠진 경우는 더 긴급한 별도의 외상입니다.",
  "checks": [
    "언제 무엇에 부딪혔는지, 조각만 떨어졌는지 치아 위치도 달라졌는지 알립니다.",
    "손상된 치아와 주변 치아, 잇몸·입술을 함께 진찰하고 필요한 검사를 정합니다.",
    "오늘 할 처치와 이후 모양·기능을 완성할 과정, 다시 확인할 시점을 구분합니다."
  ],
  "choices": [
    {
      "condition": "남은 치아와 조각 상태가 재부착에 적합하다면",
      "option": "조각 재부착의 가능성과 한계, 이후 확인할 사항을 상의합니다.",
      "limit": "조각을 잘 보관했더라도 반드시 붙일 수 있거나 영구적으로 유지된다고 보장할 수는 없습니다."
    },
    {
      "condition": "조각이 없거나 손상 범위가 더 넓다면",
      "option": "치아색 충전, 크라운 또는 치수 상태에 따른 추가 치료를 평가합니다.",
      "limit": "통증 유무나 빠진 조각의 크기만으로 신경치료·발치 여부를 확정하지 않습니다."
    }
  ],
  "unknown": "겉으로 보이는 부러진 면만으로 치아 내부와 뿌리, 주변 치아의 상태를 알 수 없습니다. 조각을 접착제로 붙이거나 날카로운 치아를 직접 갈지 마세요. 큰 얼굴 외상·멎지 않는 출혈·호흡 곤란이 있으면 119 또는 가까운 응급의료기관의 도움이 우선입니다.",
  "prepare": [
    "치아 조각이 있다면 우유 또는 본인의 침을 담은 용기에 보관해 지참",
    "부딪힌 시각·물체·방향과 이후 달라진 느낌",
    "이전 앞니 치료 이력, 보유한 치료 전 사진과 영상"
  ],
  "localHeading": "천안에서 앞니 파절 상담을 준비하신다면",
  "localAdvice": "천안에서 앞니 파절로 연락할 때는 “아프지는 않지만 부딪힌 뒤 일부가 부러졌다”고 설명하고 진료 시점을 안내받으세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 조각 유무와 치아의 흔들림·위치 변화를 함께 알리면 좋습니다. 가까운 곳에서 먼저 외상을 평가받아야 하는 상황이라면 특정 병원의 예약을 기다리지 마세요. 당일 모양까지 완성할 수 있는지는 진찰 후 확인합니다.",
  "related": [
    {
      "title": "앞니 치료를 결정하기 전 남는 걱정",
      "href": "/guide/regret/front-teeth"
    },
    {
      "title": "치아색 재료와 라미네이트의 차이를 상담할 때",
      "href": "/guide/compare/laminate-vs-resin"
    },
    {
      "title": "천안에서 첫 방문 준비",
      "href": "/area/cheonan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "NHS · 부러진 치아 조각의 보관과 치료 선택",
      "href": "https://www.nhs.uk/conditions/chipped-broken-or-cracked-tooth/"
    },
    {
      "title": "미국근관치료학회 AAE · 치아 외상 평가와 추적 진료",
      "href": "https://www.aae.org/patients/dental-symptoms/traumatic-dental-injuries/"
    },
    {
      "title": "NHS · 얼굴 외상·출혈 등 응급 진료가 필요한 상황",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    }
  ],
  "updated": "2026-09-26",
  "publishedAt": "2026-09-26T09:17:17+09:00"
},
{
  "slug": "sensitive-teeth-after-whitening",
  "title": "미백 뒤 앞니가 찌릿해요. 더 하얘질 때까지 계속해도 될까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "치아 미백",
  "concern": "시린 것을 참아야 효과가 나는 건가요",
  "description": "아산에서 치아 미백 후 시림으로 고민할 때, 사용을 더 늘리지 말아야 할 이유와 제품·증상 기록, 일정 조정 및 재개 전에 치과에 물을 질문을 정리합니다.",
  "situation": "아산에서 생활하며 중요한 촬영을 앞두고 치아 미백을 시작했습니다. 앞니가 찌릿하지만 아직 기대한 만큼 하얗지 않아, 중단하면 돈과 시간을 낭비하는 것 같고 계속하면 치아가 상할까 걱정됩니다.",
  "answer": "미백 후 시림이나 잇몸 자극이 생길 수 있지만, 아픈 것을 참아야 효과가 나는 것은 아닙니다. 불편이 생겼다면 추가 미백을 멈추고 담당 치과에 연락해 사용 제품과 증상, 재개 가능 시점을 확인하세요. 사용량·시간·횟수를 임의로 늘리거나 다른 미백 제품을 겹쳐 쓰지 않습니다. 한 치아의 지속 통증 등은 미백 탓이라고만 여기지 말고 평가받으세요.",
  "checks": [
    "제품 이름·성분 표시·사용 시간·횟수와 마지막 사용 시점을 전달합니다.",
    "여러 치아가 시린지 특정 치아만 아픈지, 자극이 없을 때도 불편한지 구분합니다.",
    "기존 충전·크라운과 치아·잇몸 상태를 확인하고 목표 색과 안전한 계획을 상의합니다."
  ],
  "choices": [
    {
      "condition": "미백 관련 일시적 시림이나 자극으로 평가되면",
      "option": "쉬는 기간과 관리, 방법 조정 또는 중단 여부를 담당 치과와 상의합니다.",
      "limit": "모든 분에게 같은 휴식 일수나 재개 횟수를 적용할 수는 없습니다."
    },
    {
      "condition": "특정 치아의 통증이나 다른 치아·잇몸 문제가 의심되면",
      "option": "원인을 확인하고 필요한 치료를 우선한 뒤 미백 계획을 다시 논의합니다.",
      "limit": "온라인 증상 설명만으로 충치·균열·치수 문제를 확정하거나 배제하지 않습니다."
    }
  ],
  "unknown": "치아가 시리다는 느낌만으로 영구 손상 여부나 미백 효과를 판단할 수 없습니다. 제품 농도와 적정 사용법도 개인별 확인이 필요합니다. 진통제나 마취 성분으로 감각을 가린 채 미백을 계속하지 말고 불편을 알리세요.",
  "prepare": [
    "제품·설명서·트레이가 있다면 준비",
    "사용한 날짜와 한 번 사용한 시간, 함께 쓴 제품 메모",
    "시림이 생기는 상황과 기존 치과 치료 이력"
  ],
  "localHeading": "아산에서 치아 미백 후 시림을 상담하신다면",
  "localAdvice": "아산에서 미백 후 불편으로 천안 불당동 방문을 계획한다면, 예약 전에 사용 제품과 마지막 사용 시각을 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 곳에서 미백을 받았거나 집에서 제품을 사용한 경우도 그대로 설명하면 됩니다. 원인 확인과 미백 재개를 같은 날 할 수 있다고 가정하지 마세요. 심한 통증이나 붓기는 신속히 진료받고, 호흡·삼킴 곤란이 있으면 가까운 응급의료기관의 도움을 받으세요.",
  "related": [
    {
      "title": "치아 미백 방법과 상담 준비",
      "href": "/guide/whitening"
    },
    {
      "title": "미백 뒤 남는 걱정과 확인할 사항",
      "href": "/guide/regret/whitening"
    },
    {
      "title": "자가 미백과 치과 미백을 비교할 때",
      "href": "/guide/compare/self-vs-office-whitening"
    },
    {
      "title": "아산에서 방문 준비",
      "href": "/area/asan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 미백의 시림·잇몸 자극과 치료 고려사항",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/whitening"
    },
    {
      "title": "NHS · 미백 전 구강 확인과 부작용 상담",
      "href": "https://www.nhs.uk/tests-and-treatments/teeth-whitening/"
    },
    {
      "title": "미국치과의사협회 ADA MouthHealthy · 치아 미백의 범위와 사용 상담",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/teeth-whitening"
    }
  ],
  "updated": "2026-09-26",
  "publishedAt": "2026-09-26T09:17:17+09:00"
},
{
  "slug": "temporary-crown-fell-out-before-next-visit",
  "title": "임시 크라운이 빠졌는데 안 아파요. 다음 예약까지 그냥 둬도 되나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "임시 크라운",
  "concern": "완성까지 며칠 안 남았는데 또 가야 하나요",
  "description": "홍성에서 최종 보철을 기다리다 임시 크라운이 빠졌을 때, 통증이 없어도 치과에 연락할 이유와 부품 보관, 임시 처치와 최종 장착 일정을 나누어 물을 내용을 정리합니다.",
  "situation": "홍성에서 시간을 내어 치아를 다듬고 임시 크라운을 씌웠습니다. 최종 보철 예약은 며칠 뒤인데 식사 중 임시 것이 빠졌습니다. 아프지 않으니 그냥 기다리고 싶지만, 안쪽 치아가 그대로 드러난 것이 마음에 걸립니다.",
  "answer": "임시 크라운이 빠지면 아프지 않아도 치료한 치과에 연락해 진료 시점을 안내받으세요. 임시 크라운은 최종 보철을 기다리는 동안 치아를 보호하는 역할이 있습니다. 빠진 것은 보관해 가져가고, 생활용 접착제로 붙이거나 헐거운 상태로 끼운 채 지내지 마세요. 예정된 장착일까지 기다려도 되는지는 치아 상태와 남은 일정에 따라 확인해야 합니다.",
  "checks": [
    "임시 크라운을 씌운 날과 빠진 시각, 최종 보철 예약일을 알립니다.",
    "빠진 보철과 남은 치아를 확인하고 통증·붓기·물릴 때 변화가 있는지 전달합니다.",
    "임시 보철 재부착·재제작 또는 최종 장착 계획 중 현재 가능한 일을 구분합니다."
  ],
  "choices": [
    {
      "condition": "치아와 임시 보철 상태가 재사용에 적합하다면",
      "option": "진찰 후 다시 부착할 수 있는지 평가하고 이후 관리법을 안내받습니다.",
      "limit": "눈으로 멀쩡해 보인다는 이유만으로 집에서 부착하거나 재사용을 확정하지 않습니다."
    },
    {
      "condition": "임시 보철이 깨졌거나 치아에 추가 확인이 필요하다면",
      "option": "새로운 임시 보호나 필요한 처치 후 최종 장착 일정을 조정할 수 있습니다.",
      "limit": "임시 크라운 탈락만으로 최종 크라운을 반드시 다시 만들어야 한다고 단정하지 않습니다."
    }
  ],
  "unknown": "빠진 보철의 안쪽 사진만으로 접착재인지 치아 일부인지, 재부착만으로 충분한지 판단할 수 없습니다. 직접 긁거나 갈지 마세요. 심해지는 통증·붓기는 신속히 알리고, 호흡·삼킴 곤란이나 멎지 않는 심한 출혈이 있으면 가까운 응급의료기관의 도움을 받으세요.",
  "prepare": [
    "빠진 임시 보철을 분실하지 않도록 용기에 보관",
    "현재 치료 단계와 다음 예약 날짜",
    "신경치료 여부, 빠지기 전후 느낀 불편과 씹는 변화"
  ],
  "localHeading": "홍성에서 임시 크라운 탈락으로 연락하신다면",
  "localAdvice": "홍성에서 천안 불당동까지 다시 이동해야 한다면 출발 전에 “최종 보철을 기다리는 중 임시 크라운이 빠졌다”고 알려주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 가까운 곳에서 먼저 임시 처치가 필요한지, 기존 치과에 어떤 기록을 전달할지 상담할 수 있습니다. 당일 최종 보철 장착을 약속받은 것으로 이해하지 말고, 방문 목적과 가능한 처치 범위를 확인하세요.",
  "related": [
    {
      "title": "크라운 치료 뒤 불편과 재평가를 상의할 때",
      "href": "/guide/regret/crown"
    },
    {
      "title": "인레이와 크라운의 치료 범위 비교",
      "href": "/guide/compare/inlay-vs-crown"
    },
    {
      "title": "홍성에서 방문 준비",
      "href": "/area/hongseong#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "Leeds Teaching Hospitals NHS · 임시 크라운의 보호 역할과 제작 과정",
      "href": "https://www.leedsth.nhs.uk/patients/resources/crowns/"
    },
    {
      "title": "미국 국립의학도서관 MedlinePlus · 임시 크라운 관리와 탈락 시 연락",
      "href": "https://medlineplus.gov/ency/article/007631.htm"
    },
    {
      "title": "Oral Health Foundation · 최종 크라운의 적합도 확인",
      "href": "https://www.dentalhealth.org/crowns"
    },
    {
      "title": "NHS · 보철 탈락·통증에 대한 긴급 진료 안내",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    }
  ],
  "updated": "2026-09-26",
  "publishedAt": "2026-09-26T09:17:17+09:00"
},
{
  "slug": "jaw-stuck-open-after-yawning",
  "title": "하품한 뒤 입이 다물어지지 않아요. 턱을 직접 맞춰도 되나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "턱관절 잠김",
  "concern": "갑자기 말도 제대로 못 해서 무서워요",
  "description": "예산에서 하품 뒤 입이 열린 채 다물어지지 않을 때, 즉시 진료가 필요한 이유와 피해야 할 자가 처치, 도움을 요청하는 문장과 응급 처치 후 확인할 계획을 정리합니다.",
  "situation": "예산에서 크게 하품한 뒤 입이 열린 상태로 다물어지지 않습니다. 말하기도 어색하고 침을 다루기 어려워 당황스럽습니다. 인터넷에는 손으로 턱을 맞추는 영상이 있지만 따라 해도 될지 무섭습니다.",
  "answer": "지금 입이 열린 채 다물어지지 않는다면 턱을 직접 맞추려 하지 말고 즉시 가까운 응급실 등 의료기관의 평가를 받으세요. 턱관절 탈구 등이 가능하지만 온라인으로 확정할 수 없습니다. 호흡 곤란·심한 출혈·큰 얼굴 외상이 있으면 119에 도움을 요청하세요. 먼 병원의 예약이나 이 글을 끝까지 읽는 것보다 현재 상태 확인이 우선입니다.",
  "checks": [
    "입이 안 벌어지는 것인지, 벌어진 입이 안 다물어지는 것인지 먼저 알립니다.",
    "시작 시각·하품이나 충격 같은 계기·이전 반복 여부를 전달합니다.",
    "의료진이 관절 상태와 동반 손상을 평가하고 필요한 검사·처치를 결정합니다."
  ],
  "choices": [
    {
      "condition": "진찰에서 턱관절 탈구로 확인된다면",
      "option": "의료진이 통증 조절과 관절 위치를 되돌리는 처치 등 필요한 치료를 시행합니다.",
      "limit": "손으로 맞추는 절차를 혼자 또는 가족이 영상만 보고 따라 하지 않습니다."
    },
    {
      "condition": "외상이나 다른 잠김 원인이 의심된다면",
      "option": "필요한 검사와 적절한 진료과 평가를 통해 치료 방향을 정합니다.",
      "limit": "모든 잠김을 같은 탈구로 보거나 장치·수술 중 하나로 미리 결정하지 않습니다."
    }
  ],
  "unknown": "거울에 보이는 턱 위치나 통증 정도만으로 탈구·골절·관절 내부 문제를 구별할 수 없습니다. 강제로 다물거나 손가락·도구를 넣어 맞추지 마세요. 과거에 저절로 돌아온 적이 있어도 이번 상태가 안전하게 풀릴 것이라고 가정하지 않습니다.",
  "prepare": [
    "먼저 진료 도움 요청: 자료 준비 때문에 출발을 늦추지 않기",
    "말하기 어려우면 시작 시각·외상 유무를 휴대전화 메모로 전달",
    "이전 탈구·턱관절 치료 및 복용 약 정보는 아는 만큼만 준비"
  ],
  "localHeading": "예산에서 턱관절 잠김이 생겼다면 가까운 평가가 우선입니다",
  "localAdvice": "예산에서 지금 입을 다물지 못하는 상황이라면 천안까지의 예약 진료를 기다리기보다 가까운 응급의료기관에 즉시 도움을 요청하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 이 글은 응급실 운영이나 당일 탈구 처치를 보장하는 안내가 아닙니다. 급한 처치 후 지속 불편이나 재발 상담을 계획할 때 받은 진료 내용과 주의사항을 준비해 상담 범위를 문의하세요.",
  "related": [
    {
      "title": "급한 처치 후 턱관절 상담을 이어갈 때",
      "href": "/treatments/tmj"
    },
    {
      "title": "후속 치과 상담에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "통증 없는 소리만 나는 상황과 구분하기",
      "href": "/concerns/jaw-clicking-without-pain"
    },
    {
      "title": "예산에서 후속 방문 준비",
      "href": "/area/yesan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "호주 공공보건정보 healthdirect · 턱 탈구와 즉시 진료·자가 정복 금지",
      "href": "https://www.healthdirect.gov.au/jaw-dislocation"
    },
    {
      "title": "미국 국립의학도서관 MedlinePlus · 턱 탈구·골절의 응급 평가와 치료",
      "href": "https://medlineplus.gov/ency/article/000019.htm"
    },
    {
      "title": "미국 NIDCR · 턱관절 질환의 진단과 치료 상담",
      "href": "https://www.nidcr.nih.gov/health-info/tmd"
    }
  ],
  "updated": "2026-09-26",
  "publishedAt": "2026-09-26T09:17:17+09:00"
},
{
  "slug": "osteoporosis-medication-before-tooth-extraction",
  "title": "골다공증 약을 먹는데 이를 빼야 한대요. 약부터 끊어야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "발치와 복용약",
  "concern": "이를 빼는 것도 약을 끊는 것도 무서워요",
  "description": "당진에서 골다공증 치료 중 발치를 권유받았을 때, 약 이름·주사 일정 확인과 처방 의료진 협의, 치아 보존 가능성 및 발치 후 경과 확인을 준비하는 안내입니다.",
  "situation": "당진에서 골다공증 약을 복용하며 지내는데 어금니를 빼야 한다는 말을 들었습니다. 검색하다 턱뼈 괴사라는 단어를 보고 겁이 났습니다. 약을 계속 먹어도 걱정이고, 끊었다가 뼈가 약해질까 봐 무엇부터 해야 할지 모르겠습니다.",
  "answer": "약부터 임의로 중단하지 마세요. 골다공증 치료 중이라는 사실만으로 발치가 금지되는 것은 아니며, 정확한 약·투여 목적과 기간·치아 상태에 따라 계획을 세웁니다. 발치의 필요성과 치아 보존 가능성을 확인하고, 약 조정이 필요한지는 치과와 처방 의료진이 협의하도록 요청하세요. 특히 데노수맙 주사 일정을 스스로 미루지 않습니다.",
  "checks": [
    "약 이름, 먹는 약인지 주사인지, 시작 시점과 마지막·다음 투여 날짜를 확인합니다.",
    "이를 빼야 하는 이유와 보존 가능한 범위, 감염의 정도를 설명받습니다.",
    "처방 의료진과의 협의 필요 여부 및 발치 후 확인 일정을 나누어 정합니다."
  ],
  "choices": [
    {
      "condition": "검사 결과 치아를 보존할 여지가 있다면",
      "option": "현재 치아에서 가능한 보존 치료와 그 한계를 상담합니다.",
      "limit": "약을 복용한다는 이유만으로 이미 회복하기 어려운 치아를 무조건 남기는 것은 아닙니다."
    },
    {
      "condition": "발치가 필요하다고 판단되면",
      "option": "약 이력과 전신 상태를 함께 검토해 발치·경과 확인 계획을 세우고 필요한 협진을 요청합니다.",
      "limit": "누구에게나 같은 휴약 기간이나 안전을 보장하는 검사 수치를 적용할 수는 없습니다."
    }
  ],
  "unknown": "인터넷의 턱뼈 괴사 사진이나 약 이름 하나로 개인의 위험과 수술 가능 여부를 정할 수 없습니다. 처방 약을 임의로 끊거나 다음 주사를 취소하지 마세요. 통증·부기·고름, 낫지 않는 상처나 뼈 노출이 의심되면 치과에 알려 평가받습니다.",
  "prepare": [
    "현재와 과거 골다공증 약의 이름이 보이는 처방전·투약 목록",
    "주사 날짜와 다음 예약일, 처방받는 의료기관 정보",
    "발치 권유 이유·기존 영상 유무·최근 통증과 부기 변화"
  ],
  "localHeading": "당진에서 발치 상담을 위해 이동하시기 전에",
  "localAdvice": "당진에서 서울비디치과로 방문할 때 실제 진료 장소는 천안 불당동입니다. 출발 전에 골다공증 치료 사실과 약 정보를 알리고, 첫날 검사·설명이 가능한 범위와 처방기관의 회신이 필요한지 문의하세요. 내과 방문과 발치를 같은 날 모두 끝낸다고 가정하지 않고, 발치 후 확인을 어디서 어떻게 받을지도 상의하면 이동 부담을 줄이는 데 도움이 됩니다.",
  "related": [
    {
      "title": "치아 보존과 임플란트를 비교하기 전",
      "href": "/guide/compare/root-canal-vs-implant"
    },
    {
      "title": "임플란트 상담에서 확인할 조건",
      "href": "/guide/implant"
    },
    {
      "title": "당진에서 방문 전 준비",
      "href": "/area/dangjin#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 골다공증 약과 치과 치료 계획",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/osteoporosis-medications"
    },
    {
      "title": "영국 의약품안전청 MHRA · 데노수맙 중단·지연 시 주의",
      "href": "https://www.gov.uk/drug-safety-update/denosumab-60mg-prolia-increased-risk-of-multiple-vertebral-fractures-after-stopping-or-delaying-ongoing-treatment"
    },
    {
      "title": "SDCEP · 약물 관련 턱뼈 괴사 위험 환자의 구강 관리",
      "href": "https://companion.sdcep.org.uk/prevention-of-medication-related-osteonecrosis-of-the-jaw/initial-management/recommendations/"
    }
  ],
  "updated": "2026-09-27",
  "publishedAt": "2026-09-27T09:00:00+09:00"
},
{
  "slug": "burning-tongue-with-normal-appearance",
  "title": "혀가 계속 화끈거리는데 겉으로는 멀쩡하대요. 어디서 확인해야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "혀 화끈거림",
  "concern": "보이지 않는 불편을 어떻게 설명할지 모르겠어요",
  "description": "서산에서 혀가 화끈거리지만 눈에 띄는 상처가 없을 때, 불편을 기록하는 방법과 구강작열감의 평가, 필요한 진료 연결 및 상담에서 확인할 질문을 안내합니다.",
  "situation": "서산에서 지내며 혀끝이 데인 것처럼 화끈거리는 날이 이어집니다. 뜨거운 것을 먹은 것도 아니고 거울에는 상처가 보이지 않습니다. 괜찮아 보인다는 말을 들었지만 식사와 대화가 신경 쓰여 다시 어디를 찾아가야 할지 막막합니다.",
  "answer": "겉으로 정상처럼 보여도 혀의 화끈거림은 평가가 필요한 불편입니다. 바로 구강작열감증후군이라고 단정하지 않고 구강 상태·약 이력·동반 증상을 살펴 다른 원인이 있는지 확인합니다. 먼저 치과에서 상담하고 필요하면 구강내과 등 적절한 진료과로 연결받으세요. 검사 결과와 증상 경과를 함께 가져가면 다음 평가에 도움이 됩니다.",
  "checks": [
    "불편이 시작된 때, 위치, 하루 중 달라지는 양상과 식사·말하기의 영향을 적습니다.",
    "입마름·맛 변화·새 상처 여부와 현재 약·사용 중인 구강 제품을 알립니다.",
    "이미 확인한 항목과 추가로 평가할 항목, 다음 진료과·재진 시점을 구분합니다."
  ],
  "choices": [
    {
      "condition": "화끈거림을 설명할 구강·전신 문제가 확인된다면",
      "option": "그 문제에 맞는 치료와 필요한 진료과 협의를 진행합니다.",
      "limit": "증상 하나로 영양 부족·감염·약 부작용 중 하나를 미리 정하지 않습니다."
    },
    {
      "condition": "다른 원인을 평가한 뒤 구강작열감증후군을 고려한다면",
      "option": "통증 관리와 생활의 불편을 줄이는 목표를 세우고 경과를 확인합니다.",
      "limit": "한 가지 약이나 한 번의 진료로 모두 해결된다고 약속할 수는 없습니다."
    }
  ],
  "unknown": "혀 사진 한 장이나 정상이라는 검사 결과 하나로 화끈거림의 원인을 확정할 수 없습니다. 처방약 중단, 고용량 영양제 복용, 보철 제거를 스스로 결정하지 마세요. 새 상처·출혈 등 눈에 보이는 변화가 생기면 이전에 정상이라고 들었어도 다시 의료진에게 알립니다.",
  "prepare": [
    "시작 시점·위치·강해지는 시간·식사와 대화에 미치는 영향 메모",
    "이전 검사 결과와 받은 설명, 시도한 치료 및 변화",
    "처방약·영양제·치약·가글 등 현재 사용하는 제품 목록"
  ],
  "localHeading": "서산에서 혀의 불편으로 상담을 준비하신다면",
  "localAdvice": "서산에서 방문을 계획할 때는 “혀가 화끈거리지만 뚜렷한 상처가 보이지 않는다”고 먼저 알려 진료 범위와 필요한 자료를 문의하세요. 서울비디치과는 천안 불당동에 있으며, 구강내과 등 다른 진료과 평가가 필요한지는 상담에서 확인합니다. 여러 기관을 같은 날 무조건 방문하기보다 기존 검사 자료를 연결하고 다음 진료 목적을 정리해 이동 일정을 잡으세요.",
  "related": [
    {
      "title": "첫 치과 상담에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "가글과 칫솔질의 역할을 구분하기",
      "href": "/guide/compare/mouthwash-vs-brushing"
    },
    {
      "title": "약 복용 뒤 입마름이 생겼을 때",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    },
    {
      "title": "서산에서 첫 방문 자료 준비",
      "href": "/area/seosan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · 구강작열감증후군 평가와 관리",
      "href": "https://www.nidcr.nih.gov/health-info/burning-mouth"
    },
    {
      "title": "Ashford and St Peter’s NHS · 구강작열감의 진단과 추적 관리",
      "href": "https://www.ashfordstpeters.nhs.uk/leaflets/3553-oral-surgery-leaflet-burning-mouth-syndrome-bms"
    },
    {
      "title": "영국·아일랜드 구강내과학회 BISOM · 구강작열감 환자 안내",
      "href": "https://www.qvh.nhs.uk/wp-content/uploads/2022/07/Burning-mouth-syndrome-PIL-leaflet.pdf"
    }
  ],
  "updated": "2026-09-27",
  "publishedAt": "2026-09-27T09:00:00+09:00"
},
{
  "slug": "removable-retainer-no-longer-fits",
  "title": "유지장치를 한동안 안 꼈더니 안 들어가요. 세게 눌러 끼워도 되나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "교정 유지장치",
  "concern": "다시 교정해야 할까 봐 연락을 망설여요",
  "description": "천안에서 탈착식 교정 유지장치가 끝까지 들어가지 않을 때, 억지로 끼우지 말아야 할 상황과 장치·치열 평가, 재제작과 재교정을 구분해 상담하는 방법을 안내합니다.",
  "situation": "천안에서 지내며 바쁜 일정 때문에 유지장치를 한동안 빼두었습니다. 다시 끼워 보니 한쪽이 뜨고 눌러도 끝까지 들어가지 않습니다. 교정에 들인 시간과 비용을 내가 망친 것 같아 예전 치과에 연락하기도 겁이 납니다.",
  "answer": "끝까지 들어가지 않거나 통증을 주는 유지장치는 힘으로 밀어 넣지 말고 교정 담당 치과에 연락하세요. 치아 위치의 변화와 장치의 변형·손상을 함께 확인해야 합니다. 새 유지장치가 필요한지, 치아 위치를 다시 조정할지 여부는 진찰 후 판단하며, 맞지 않는다는 사실만으로 전체 재교정이 확정되는 것은 아닙니다.",
  "checks": [
    "마지막으로 편하게 착용한 때와 착용하지 못한 기간을 대략 정리합니다.",
    "장치가 어디서 뜨는지, 통증·갈라짐·변형이 있는지 알리고 실제 장치를 가져갑니다.",
    "현재 치열을 유지하는 계획인지 위치를 다시 조정하는 계획인지 구분해 설명받습니다."
  ],
  "choices": [
    {
      "condition": "현재 치아 위치를 유지하는 방향으로 결정된다면",
      "option": "장치 상태를 확인하고 적합한 유지장치 조정·재제작 가능성을 평가합니다.",
      "limit": "현재 치열에 맞게 새로 만든 유지장치가 예전 치열로 되돌리는 치료와 같은 것은 아닙니다."
    },
    {
      "condition": "치아 위치의 추가 조정이 필요하고 환자분도 원한다면",
      "option": "이동 범위와 교합을 확인해 재치료의 방법·기간·이후 유지 계획을 상담합니다.",
      "limit": "한 장의 사진이나 장치가 뜨는 정도만으로 부분교정 가능 여부를 확정할 수 없습니다."
    }
  ],
  "unknown": "처음 장치를 받았을 때의 밀착감과 지금 끝까지 들어가지 않는 상태를 혼자 같은 것으로 판단하지 마세요. 꽉 깨물어 넣거나 뜨거운 물로 모양을 바꾸거나 철사를 직접 구부리지 않습니다. 착용을 못 하는 상태를 그대로 알리고 다음 진료 전까지의 사용 여부를 안내받으세요.",
  "prepare": [
    "현재 유지장치와 보관 케이스, 보유한 예전 장치",
    "교정 종료 시기·마지막 착용 시점·장치 수리 및 재제작 이력",
    "교정 완료 당시 사진·자료와 지금 특히 신경 쓰이는 치아 위치"
  ],
  "localHeading": "천안에서 유지장치가 맞지 않아 상담하신다면",
  "localAdvice": "천안에서 유지장치 상담을 예약할 때 “탈착식 장치가 한쪽에서 뜨고 끝까지 들어가지 않는다”고 설명하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 기존 교정 자료가 있는지 알리고 장치를 꼭 가져오세요. 첫날 확인할 범위와 재제작·치아 위치 조정의 가능성은 나누어 상담하며, 그날 새 장치를 받아갈 수 있다고 미리 가정하지 않습니다.",
  "related": [
    {
      "title": "유지장치 때문에 남는 걱정",
      "href": "/guide/regret/retainer"
    },
    {
      "title": "교정 치료와 유지 과정 이해하기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "고정 유지장치가 있는데 앞니가 벌어졌을 때",
      "href": "/concerns/front-gap-with-fixed-retainer"
    },
    {
      "title": "천안에서 첫 방문 준비",
      "href": "/area/cheonan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국교정학회 AAO · 맞지 않거나 아픈 유지장치 상담",
      "href": "https://aaoinfo.org/resources/faqs/page/13/"
    },
    {
      "title": "미국교정학회 AAO · 유지장치 변형·균열과 관리",
      "href": "https://aaoinfo.org/whats-trending/how-to-clean-your-retainer/"
    },
    {
      "title": "University Hospitals Plymouth NHS · 유지장치 착용과 문제 발생 시 연락",
      "href": "https://www.plymouthhospitals.nhs.uk/display-pil/pil-retainer-instructions-5949"
    }
  ],
  "updated": "2026-09-27",
  "publishedAt": "2026-09-27T09:00:00+09:00"
},
{
  "slug": "gag-reflex-keeps-delaying-dental-care",
  "title": "입안에 기구만 들어와도 구역질이 나요. 치과 치료를 계속 미루게 됩니다.",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "구역반사와 진료 불안",
  "concern": "또 진료를 못 끝내고 나올까 봐 두려워요",
  "description": "아산에서 심한 구역반사로 치과 검사와 치료를 미루고 있을 때, 첫 연락에서 알릴 내용과 단계별 진료 계획, 진정치료 상담 및 이동 준비를 정리합니다.",
  "situation": "아산에서 치과에 가야 한다고 생각하지만 입안에 기구가 닿으면 구역질이 올라옵니다. 예전에 본을 뜨다가 중단한 기억 때문에 예약부터 겁이 납니다. 또 직원들에게 미안한 상황이 생길까 봐 아픈 곳을 참고 지냅니다.",
  "answer": "구역반사 때문에 진료가 어려웠던 경험을 예약 때부터 알려주세요. 유발 상황과 과거 경험, 필요한 치료와 건강 상태를 확인해 진료 방식과 속도를 상의할 수 있습니다. 진정치료가 도움이 될 가능성도 평가하지만 누구에게나 필요하거나 구역반사를 반드시 없애는 방법은 아닙니다. 첫날 할 수 있는 평가와 다음 단계를 구분해 상담하세요.",
  "checks": [
    "어떤 기구·자세·검사에서 힘들었는지와 이전에 중단했던 경험을 알립니다.",
    "먼저 설명받기, 중단 신호, 쉬는 시점과 첫 방문의 범위를 상의합니다.",
    "진정치료를 검토한다면 건강 상태·복용약·동행 및 귀가 계획을 함께 확인합니다."
  ],
  "choices": [
    {
      "condition": "진료 방식과 속도를 조정하며 평가를 시도할 수 있다면",
      "option": "사전에 합의한 신호와 단계에 따라 가능한 범위를 확인합니다.",
      "limit": "첫 방문에 모든 검사와 치료를 마칠 수 있다고 약속하지 않습니다."
    },
    {
      "condition": "구역반사와 불안으로 필요한 진료가 계속 어려우면",
      "option": "진정치료의 적합성이나 추가 지원·적절한 진료기관 연결을 상담합니다.",
      "limit": "진정치료와 전신마취는 다르며 적합성·효과·제공 가능 여부는 개별 확인이 필요합니다."
    }
  ],
  "unknown": "구역반사만으로 필요한 검사나 치료 방법을 온라인에서 정할 수는 없습니다. 진료를 버티려고 술이나 수면제·진정제를 임의로 사용하지 마세요. 식사·금식·복용약·보호자·운전 관련 안내는 실제로 정한 진료 방식에 맞춰 해당 의료기관에서 받습니다.",
  "prepare": [
    "검사·본뜨기·양치 등 구역질이 생기는 구체적인 상황",
    "도움이 됐거나 더 힘들었던 과거 진료 경험과 현재 필요한 치료",
    "복용약·건강 상태·진정 및 마취 경험, 동행과 이동 가능 일정"
  ],
  "localHeading": "아산에서 구역반사 때문에 치과 방문을 망설이신다면",
  "localAdvice": "아산에서 서울비디치과로 오실 때 진료 장소는 천안 불당동입니다. 예약 전에 구역반사로 검사를 중단한 경험과 첫날 상담부터 받고 싶은지 알려주세요. 진정치료 여부와 제공 가능한 방법은 미리 확인해야 하며, 운전해 왔다가 즉시 진정치료를 받고 혼자 귀가하는 일정으로 가정하지 않습니다. 출퇴근 시간과 동행 가능 여부까지 포함해 계획을 상의하세요.",
  "related": [
    {
      "title": "진정치료와 일반 진료를 상담할 때",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "진정치료 전에 남는 걱정",
      "href": "/guide/regret/sedation"
    },
    {
      "title": "처음 방문할 치과에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "아산에서 방문 전 준비",
      "href": "/area/asan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "Guy’s and St Thomas’ NHS · 진료를 어렵게 하는 구역반사의 지원",
      "href": "https://www.guysandstthomas.nhs.uk/our-services/dental-psychology/appointments"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 치과 불안의 단계별 평가와 지원",
      "href": "https://www.guysandstthomas.nhs.uk/our-services/dental-psychology/dental-anxiety-support"
    },
    {
      "title": "Ashford and St Peter’s NHS · 의식하 진정의 목적·위험·준비",
      "href": "https://www.ashfordstpeters.nhs.uk/leaflets/3554-oral-surgery-leaflet-conscious-sedation"
    }
  ],
  "updated": "2026-09-27",
  "publishedAt": "2026-09-27T09:00:00+09:00"
},
{
  "slug": "front-tooth-turning-dark-after-injury",
  "title": "앞니를 부딪힌 뒤 색이 어두워져요. 안 아파도 신경치료를 해야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "앞니 외상",
  "concern": "겉모습이 달라져 걱정돼요",
  "description": "홍성에서 앞니 외상 후 변색을 상담하려는 분을 위해 통증이 없을 때의 검사, 신경치료 판단과 색을 개선하는 치료의 순서를 설명합니다.",
  "situation": "홍성에 살고 있습니다. 예전에 앞니를 부딪혔지만 크게 깨지지 않아 지냈는데, 최근 사진에서 그 치아만 어둡게 보입니다. 아프지 않은 치아를 신경치료해야 하는지 걱정됩니다.",
  "answer": "외상 뒤 변색은 치아 내부 상태를 확인할 이유가 되지만, 색만으로 신경치료를 결정하지는 않습니다. 다친 과정과 시점, 치아의 반응, 주변 조직과 영상 소견을 함께 평가합니다. 통증이 없다는 이유로 확인을 계속 미루거나 미백부터 시작하지 마세요.",
  "checks": [
    "부딪힌 시점과 당시 흔들림·위치 변화·응급처치 여부를 확인합니다.",
    "치아 반응 검사와 두드림·주변 조직 검사, 필요한 영상을 종합합니다.",
    "이전 사진·검사와 비교하고 관찰이 가능하다면 재검 시점과 치료로 바꿀 기준을 정합니다."
  ],
  "choices": [
    {
      "condition": "검사상 당장 근관치료가 필요하다는 근거가 부족하면",
      "option": "외상 종류에 맞춰 경과를 관찰하고 재검을 계획합니다.",
      "limit": "관찰은 확인 없이 통증이 생길 때까지 기다린다는 뜻이 아닙니다."
    },
    {
      "condition": "치수 괴사·감염 등 근관치료 적응증이 확인되면",
      "option": "치아를 보존할 수 있는지 평가하고 필요한 치료를 상담합니다.",
      "limit": "통증 유무나 색 한 가지로 치료 범위·예후를 확정하지 않습니다."
    },
    {
      "condition": "치아 건강 상태와 필요한 치료가 정리된 뒤 색이 고민이면",
      "option": "현재 치아에 적합한 심미적 개선 방법을 별도로 비교합니다.",
      "limit": "신경치료를 하면 색도 저절로 해결된다고 보장하지 않습니다."
    }
  ],
  "unknown": "이 글은 외상 후 영구치 변색에 대한 상담 준비입니다. 유치는 판단과 치료가 다르므로 아이의 유치에 그대로 적용하지 마세요. 새로 다친 치아가 흔들리거나 위치가 달라졌다면 색이 변하는지 기다리지 말고 신속히 진료받으세요. 부기·고름·심해지는 통증도 예약 때 바로 알립니다.",
  "prepare": [
    "외상 날짜 또는 대략적인 시기와 응급처치·기존 치료 기록",
    "색 변화가 보이는 이전 사진과 최근 사진, 새 증상 발생일",
    "이전 영상이 있다면 사본과 첫 상담에서 묻고 싶은 내용"
  ],
  "localHeading": "홍성에서 앞니 외상과 변색 상담을 준비한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 홍성에서 방문하기 전 외상 시기와 색이 달라진 시점, 통증·부기 유무를 알려주세요. 첫 검사와 이후 관찰·치료가 여러 방문으로 나뉠 수 있어 이동 가능한 일정을 함께 상의하세요. 막 다친 치아의 위치 변화나 심한 증상은 장거리 예약일까지 기다리지 말고 가까운 곳에서 먼저 평가받습니다.",
  "related": [
    {
      "title": "신경치료의 검사와 치료 과정",
      "href": "/guide/root-canal"
    },
    {
      "title": "앞니 치료를 결정하기 전의 고민",
      "href": "/guide/regret/front-teeth"
    },
    {
      "title": "앞니가 깨졌지만 아프지 않을 때",
      "href": "/concerns/chipped-front-tooth-without-pain"
    },
    {
      "title": "홍성에서 방문 전 준비",
      "href": "/area/hongseong#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "유럽근관치료학회 ESE · 외상 영구치의 검사와 근관치료 판단",
      "href": "https://onlinelibrary.wiley.com/doi/10.1111/iej.13543"
    },
    {
      "title": "미국근관치료학회 AAE · 외상 치아의 치료와 추적 관찰",
      "href": "https://www.aae.org/patients/dental-symptoms/traumatic-dental-injuries/"
    }
  ],
  "updated": "2026-09-28",
  "publishedAt": "2026-09-28T09:00:00+09:00"
},
{
  "slug": "numb-lip-after-lower-wisdom-tooth-removal",
  "title": "아래 사랑니를 뺀 뒤 입술 감각이 둔해요. 마취가 덜 풀린 걸까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "사랑니 발치",
  "concern": "치료 뒤 새로운 불편이 생겼어요",
  "description": "예산에서 아래 사랑니 발치 후 입술·턱끝·혀의 감각 변화를 겪는 분을 위해 수술한 곳에 알릴 내용과 재평가, 일상에서 조심할 점을 정리합니다.",
  "situation": "예산에서 아래 사랑니를 뺀 뒤 시간이 지났는데 입술 한쪽과 턱끝이 아직 남의 살처럼 느껴집니다. 마취가 오래가는 것인지, 다시 연락하면 유난스럽게 보일지 걱정됩니다.",
  "answer": "마취가 풀릴 것으로 안내받은 시간이 지났는데도 감각이 계속 둔하거나 양상이 걱정된다면 수술한 치과·구강악안면외과에 연락해 평가 시점을 안내받으세요. 아래 사랑니 주변 신경에 영향이 생기면 감각 변화가 나타날 수 있지만, 집에서 원인·회복 시기·영구 손상 여부를 정할 수는 없습니다.",
  "checks": [
    "수술 날짜·부위와 마취 뒤부터 계속인지, 감각이 돌아왔다가 다시 달라졌는지 확인합니다.",
    "입술·턱끝·혀 중 어느 범위인지, 둔함·저림·화끈거림과 일상 불편을 기록합니다.",
    "의료진이 수술 전 영상과 수술 내용, 현재 감각 검사를 바탕으로 재평가·추적·의뢰 필요성을 판단합니다."
  ],
  "choices": [
    {
      "condition": "안내받은 마취 지속 시간 안이며 감각이 돌아오는 중이면",
      "option": "받은 수술 후 지침을 따르며 상태를 살핍니다.",
      "limit": "예상 시간을 모르거나 걱정되는 변화가 있으면 수술한 곳에 문의합니다."
    },
    {
      "condition": "예상 시간을 넘어 감각 변화가 남거나 악화되면",
      "option": "수술한 곳에 연락해 감각 범위와 경과를 평가받습니다.",
      "limit": "실밥 제거일까지 무조건 기다리거나 온라인 회복 기간을 자신의 경과로 적용하지 않습니다."
    },
    {
      "condition": "검사 결과 추가 평가가 필요하면",
      "option": "구강악안면외과 등 적절한 진료 연결과 추적 계획을 상담합니다.",
      "limit": "누구나 수술이나 약물치료가 필요한 것은 아니며 방법과 시기는 개별 판단입니다."
    }
  ],
  "unknown": "감각 저하가 있다고 모두 영구 손상은 아니지만, 저절로 반드시 회복된다고 약속할 수도 없습니다. 바늘·뜨거운 물·강한 마사지로 감각을 시험하거나 처방 없이 약을 추가하지 마세요. 빠르게 커지는 부기와 호흡·삼킴 곤란, 멎지 않는 심한 출혈은 즉시 응급 진료가 필요한 신호입니다.",
  "prepare": [
    "수술 일시와 좌우 위치, 받은 안내문·처방 및 연락처",
    "감각이 달라진 부위와 시작 시점·변화, 씹기·말하기의 불편",
    "수술 전 영상과 의뢰서가 있다면 사본, 복용 중인 약 목록"
  ],
  "localHeading": "예산에서 사랑니 발치 후 감각 변화로 상담하신다면",
  "localAdvice": "예산에서 불편이 시작되면 우선 수술한 의료기관에 연락해 현재 증상과 평가 시점을 확인하세요. 서울비디치과로 상담을 계획하실 경우 실제 진료 장소는 천안 불당동이며, 기존 수술 기록·영상의 준비 방법과 해당 증상의 진료 가능 범위를 미리 문의합니다. 감각 변화나 응급 증상을 장거리 방문 일정 때문에 오래 기다리지 마세요.",
  "related": [
    {
      "title": "사랑니 발치 전후 확인할 내용",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "사랑니 치료 뒤 남는 걱정",
      "href": "/guide/regret/wisdom-tooth"
    },
    {
      "title": "발치 나흘째 통증이 더 심해질 때",
      "href": "/concerns/extraction-pain-worse-on-day-four"
    },
    {
      "title": "예산에서 방문 전 준비",
      "href": "/area/yesan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "영국구강악안면외과학회 BAOMS · 아래 사랑니와 감각 신경",
      "href": "https://www.baoms.org.uk/patients/procedures/23/removal_of_impacted_wisdom_teeth"
    },
    {
      "title": "NHS · 사랑니 발치 후 회복·감각 변화·진료가 필요한 신호",
      "href": "https://www.nhs.uk/tests-and-treatments/wisdom-tooth-removal/"
    },
    {
      "title": "Hull University Teaching Hospitals NHS · 사랑니 발치 후 합병증 평가",
      "href": "https://www.hey.nhs.uk/patient-leaflet/removal-wisdom-teeth/"
    }
  ],
  "updated": "2026-09-28",
  "publishedAt": "2026-09-28T09:00:00+09:00"
},
{
  "slug": "child-new-molar-yellow-and-crumbling",
  "title": "아이 새 어금니가 누렇고 조금씩 부서져요. 양치를 못 시킨 탓인가요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "어린이 영구치",
  "concern": "제가 관리를 잘못한 걸까요",
  "description": "당진에서 아이의 새 영구치 어금니 변색·시림·부서짐으로 고민하는 보호자를 위해 MIH를 포함한 검사와 보존·발치 상담의 순서를 설명합니다.",
  "situation": "당진에서 초등학생 아이의 양치를 도와주다 새로 난 뒤쪽 어금니가 누렇고 가장자리가 부서진 것을 봤습니다. 아이는 닦을 때 아프다고 하는데 관리를 잘못한 탓인지, 영구치를 벌써 뽑아야 하는지 걱정됩니다.",
  "answer": "새 영구치의 변색과 부서짐은 충치뿐 아니라 치아가 만들어질 때 법랑질의 질이 달라지는 MIH 같은 문제도 확인해야 합니다. 사진이나 색만으로 진단할 수는 없습니다. 아이가 아프다는 반응을 먼저 듣고, 어떤 치아가 얼마나 영향을 받았는지 검사해 보호·수복·필요시 발치와 장기 계획을 나누어 상담하세요.",
  "checks": [
    "새로 난 영구치인지 확인하고 다른 첫 어금니와 앞니도 함께 살핍니다.",
    "얼룩·깨짐·충치의 범위와 시림, 식사·양치·기존 치료 때의 어려움을 확인합니다.",
    "나이뿐 아니라 치아 발육과 맞물림, 보존 가능성에 따라 필요한 검사와 치료를 정합니다."
  ],
  "choices": [
    {
      "condition": "상태가 비교적 가볍고 치아 보호가 가능하면",
      "option": "불소 도포나 적합한 치면열구전색 등 예방·시림 관리와 관찰을 상담합니다.",
      "limit": "이미 소실된 치아가 양치나 불소만으로 원래 모양으로 자라는 것은 아닙니다."
    },
    {
      "condition": "부분적인 손상이나 충치가 있어 수복이 필요하면",
      "option": "충전 또는 치아를 덮어 보호하는 방법 등 현재 치아에 맞는 계획을 세웁니다.",
      "limit": "치아가 나온 정도·남은 구조·아이의 협조와 통증 조절을 함께 고려합니다."
    },
    {
      "condition": "손상과 증상이 심해 유지가 어렵다면",
      "option": "소아치과·교정 평가를 포함해 발치 필요성과 시기, 이후 치열을 상담합니다.",
      "limit": "나이 하나로 발치 날짜를 정하거나 다음 어금니가 반드시 빈자리를 채운다고 보장하지 않습니다."
    }
  ],
  "unknown": "누런 치아가 모두 MIH는 아니며 충치와 함께 있을 수도 있습니다. 원인이 완전히 밝혀지지 않은 발달 문제를 특정 음식·약 복용이나 보호자의 잘못으로 단정하지 않습니다. 심한 통증·부기·고름·열이 있거나 먹고 마시기 어렵다면 정기검진일까지 기다리지 말고 진료 시점을 문의하세요.",
  "prepare": [
    "처음 발견한 시기와 시림·씹기·양치 때의 반응",
    "사용하는 치약과 기존 치료·검진 자료, 아이의 건강 이력",
    "보호자가 궁금한 보존 가능성·통증 조절·학교와 방문 일정"
  ],
  "localHeading": "당진에서 어린이 영구치 상담을 준비한다면",
  "localAdvice": "당진에서 서울비디치과 방문을 준비하실 때 실제 진료 장소는 천안 불당동입니다. 아이 나이, 새 어금니의 부서짐과 통증, 이전 진료에서 힘들었던 점을 예약 때 전달하고 해당 진료의 가능 범위를 확인하세요. 장기적으로 소아치과·교정과 평가가 필요할 수 있어 첫날 모든 치료가 끝난다고 계획하지 않습니다. 통증이 심하면 이동 일정보다 가까운 진료를 먼저 상의하세요.",
  "related": [
    {
      "title": "충치 치료를 결정할 때의 고민",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "아이 유치 뒤로 영구치가 보일 때",
      "href": "/concerns/child-permanent-tooth-behind-baby-tooth"
    },
    {
      "title": "처음 방문할 치과에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "당진에서 방문 전 준비",
      "href": "/area/dangjin#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "Guy’s and St Thomas’ NHS · 어린이 MIH의 검사와 치료",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/molar-incisor-hypomineralisation-children"
    },
    {
      "title": "Wirral Community NHS · MIH의 원인·시림·치아 보호",
      "href": "https://www.wchc.nhs.uk/resources/molar-incisor-hypomineralisationmih-in-children/"
    },
    {
      "title": "King’s College Hospital NHS · MIH와 발치·교정 계획",
      "href": "https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-1074.1-molar-incisor-hypomineralisation-mih-in-children.pdf"
    }
  ],
  "updated": "2026-09-28",
  "publishedAt": "2026-09-28T09:00:00+09:00"
},
{
  "slug": "teeth-grinding-with-loud-snoring",
  "title": "이갈이도 하고 코골이도 심하대요. 마우스피스부터 맞추면 될까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "이갈이",
  "concern": "어디서 먼저 확인해야 할까요",
  "description": "서산에서 이갈이와 심한 코골이로 고민하는 분을 위해 치아 보호장치와 수면호흡 평가의 목적, 치과와 수면 진료에서 확인할 질문을 구분합니다.",
  "situation": "서산에 살며 가족에게 자는 동안 이를 갈고 코도 심하게 곤다는 말을 들었습니다. 아침에는 턱이 뻐근하고 낮에는 졸린데, 치과에서 마우스피스를 만들면 모두 해결되는지 궁금합니다.",
  "answer": "이갈이로 인한 치아·턱의 문제와 자는 동안의 호흡 문제는 함께 이야기하되 각각 평가해야 합니다. 특히 숨이 멎는 모습을 들었거나 헐떡이며 깨고 낮 졸림이 심하면 수면 진료를 상담하세요. 치아 보호용 장치를 수면무호흡 치료장치로 간주하거나, 코골이만으로 수면무호흡을 확정하지는 않습니다.",
  "checks": [
    "치아 마모·파절·시림과 아침 턱의 불편, 낮 동안 이를 악무는지 확인합니다.",
    "가족이 본 코골이·호흡 멈춤, 자다 깨는 양상과 낮 졸림을 전달합니다.",
    "기존 수면검사·양압기·구강장치 사용과 복용약, 실제 진료기관의 검사·의뢰 범위를 확인합니다."
  ],
  "choices": [
    {
      "condition": "치아 손상과 이갈이에 대한 보호가 필요하다면",
      "option": "치아·턱 검사 후 적절한 보호장치와 관리 방법을 상담합니다.",
      "limit": "장치를 낀다고 이갈이 자체나 코골이의 모든 원인이 없어지는 것은 아닙니다."
    },
    {
      "condition": "수면 중 호흡 이상이 의심되는 증상이 함께 있다면",
      "option": "수면 진료와 필요시 수면검사로 확인합니다.",
      "limit": "스마트폰 녹음·시계 측정·치아 마모만으로 확진하지 않습니다."
    },
    {
      "condition": "수면무호흡이 확인되어 치료가 필요하다면",
      "option": "의료진과 양압기나 적합한 구강장치 등 개인에게 맞는 방법을 논의합니다.",
      "limit": "일반 이갈이 장치로 처방된 호흡 치료를 임의로 대체하지 않습니다."
    }
  ],
  "unknown": "이갈이와 코골이가 함께 있다고 한쪽이 다른 쪽의 원인이라고 단정할 수 없습니다. 수면제·진정제나 술로 잠을 해결하려 하지 말고, 처방약 변경은 담당 의료진과 상의하세요. 운전 중 졸음이 심하거나 깜빡 잠드는 일이 있으면 직접 운전을 피하고 진료를 서두릅니다.",
  "prepare": [
    "아침 턱·치아 불편과 낮 졸림이 생활에 미치는 영향",
    "동거인이 관찰한 호흡 멈춤·헐떡임·코골이와 대략적인 빈도",
    "기존 검사 결과·사용 중인 장치·복용약, 안전한 이동 방법"
  ],
  "localHeading": "서산에서 이갈이와 코골이 상담을 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에서 진료합니다. 서산에서 방문 전 치아 불편과 함께 코골이·낮 졸림을 알리고, 치과에서 평가할 범위와 별도 수면 진료가 필요한지 문의하세요. 수면검사나 호흡 치료를 이곳에서 모두 제공한다고 가정하지 않습니다. 졸음이 심하다면 장거리 직접 운전 대신 동행이나 다른 교통편을 준비하세요.",
  "related": [
    {
      "title": "이갈이 장치를 고민할 때 확인할 내용",
      "href": "/guide/regret/bruxism"
    },
    {
      "title": "턱에서 소리만 날 때의 고민",
      "href": "/concerns/jaw-clicking-without-pain"
    },
    {
      "title": "처음 방문할 치과에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "서산에서 방문 전 준비",
      "href": "/area/seosan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국 국립치의학연구소 NIDCR · 이갈이의 검사와 치아 보호",
      "href": "https://www.nidcr.nih.gov/health-info/bruxism"
    },
    {
      "title": "미국 국립심장폐혈액연구소 NHLBI · 수면무호흡 증상",
      "href": "https://www.nhlbi.nih.gov/health/sleep-apnea/symptoms"
    },
    {
      "title": "미국 국립심장폐혈액연구소 NHLBI · 수면무호흡의 호흡·구강장치 치료",
      "href": "https://www.nhlbi.nih.gov/health/sleep-apnea/treatment"
    },
    {
      "title": "NHS · 수면무호흡의 진료와 졸림 안전 안내",
      "href": "https://www.nhs.uk/conditions/sleep-apnoea/"
    }
  ],
  "updated": "2026-09-28",
  "publishedAt": "2026-09-28T09:00:00+09:00"
},
{
  "slug": "bad-breath-despite-brushing-afraid-to-talk",
  "title": "양치를 해도 입냄새가 신경 쓰여서, 가까이서 말하기가 두려워요.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "입냄새",
  "concern": "사람을 만날 때 자꾸 입을 가려요",
  "description": "천안에서 양치 후에도 계속되는 입냄새 때문에 대화가 부담스러운 분을 위한 구취 상담 준비, 구강 원인 확인과 다른 진료가 필요한 경우의 안내입니다.",
  "situation": "양치와 가글을 반복하는데도 입냄새가 나는 것 같아 말할 때 거리를 둡니다. 천안에서 구취 상담을 받아보고 싶지만, 냄새 이야기를 꺼내는 것부터 부끄럽습니다.",
  "answer": "입냄새가 지속되면 치아·잇몸·혀와 입마름 등을 먼저 살펴보고, 확인된 원인에 맞춰 관리합니다. 냄새가 걱정된다는 느낌만으로 원인이나 강도를 확정할 수 없고, 구강 상태에 따라 다른 진료가 필요할 수도 있습니다. 양치 횟수를 무작정 늘리는 것보다 무엇을 확인했는지 설명받는 것이 좋습니다.",
  "checks": [
    "언제부터 신경 쓰였고 아침·공복·식후 등 특정 시간과 관계있는지 정리합니다.",
    "잇몸 출혈, 음식 끼임, 입마름, 코·목 불편과 역류 증상이 있는지 전달합니다.",
    "복용약과 사용 중인 치약·가글을 알려주고, 진료 전 준비 방법은 예약한 기관에 확인합니다."
  ],
  "choices": [
    {
      "condition": "잇몸·치아 문제나 관리가 어려운 부위가 확인되면",
      "option": "해당 부위 치료와 일상 관리 방법을 함께 정합니다.",
      "limit": "스케일링 한 번으로 모든 구취가 없어지는 것은 아닙니다."
    },
    {
      "condition": "입마름이나 보철·틀니 관리 문제가 함께 있다면",
      "option": "복용약과 구강 상태를 살펴 개인에게 맞는 관리 방법을 상담합니다.",
      "limit": "약을 임의로 끊거나 세정제를 더 강하게 쓰지 않습니다."
    },
    {
      "condition": "구강 검사만으로 설명되지 않거나 코·목·소화기 증상이 동반되면",
      "option": "필요한 진료과와 추가 확인 순서를 상의합니다.",
      "limit": "냄새만으로 위장병이나 특정 전신질환을 진단하지 않습니다."
    }
  ],
  "unknown": "냄새의 느낌, 주변 사람의 반응, 손이나 마스크에 남은 냄새만으로 질환을 판정할 수 없습니다. 잇몸이 붓거나 피가 나고 치통이 있다면 구취 제품만 바꾸며 진료를 미루지 마세요.",
  "prepare": [
    "냄새가 신경 쓰이는 시간과 함께 느끼는 증상",
    "복용약·가글·치약 이름과 최근 치과 치료 이력",
    "다른 사람이 직접 말한 적이 있는지와 일상에서 가장 힘든 상황"
  ],
  "localHeading": "천안에서 입냄새 상담을 준비한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 예약할 때 구취와 함께 잇몸·혀·입마름을 확인하고 싶다고 알려주세요. 특수 구취 측정 장비가 있거나 한 번에 원인을 확정할 수 있다고 가정하지 말고, 첫 방문에서 가능한 평가와 준비 사항을 확인하세요.",
  "related": [
    {
      "title": "스케일링과 잇몸 관리 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "잇몸 치료를 고민할 때 확인할 내용",
      "href": "/guide/regret/gum"
    },
    {
      "title": "약을 먹은 뒤 입이 마르고 충치가 늘었을 때",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    },
    {
      "title": "천안에서 방문 준비",
      "href": "/area/cheonan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "NHS · 입냄새의 원인과 치과 진료가 필요한 경우",
      "href": "https://www.nhs.uk/symptoms/bad-breath/"
    },
    {
      "title": "미국치과의사협회 ADA · 구취와 입마름·잇몸·가글의 역할",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/bad-breath"
    }
  ],
  "updated": "2026-09-29",
  "publishedAt": "2026-09-29T09:00:00+09:00"
},
{
  "slug": "implant-delayed-because-of-high-blood-sugar",
  "title": "혈당이 높아 임플란트를 미루자는데, 그동안 어떻게 먹고 지내야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "당뇨와 임플란트",
  "concern": "치료가 미뤄져 식사도 더 어려워졌어요",
  "description": "아산에서 당뇨와 높은 혈당 때문에 임플란트 시기를 고민하는 분을 위한 내과·치과 협의, 기다리는 동안의 씹기 불편과 재평가 준비 안내입니다.",
  "situation": "아산에서 임플란트 상담을 받았는데 혈당을 먼저 관리하자는 설명을 들었습니다. 치아가 없어 식사도 불편한데 언제 다시 치료를 시작할 수 있을지 막막합니다.",
  "answer": "당뇨라는 진단명만으로 임플란트를 영구히 포기한다고 정하지는 않습니다. 혈당 조절 상태와 잇몸·전신 상태를 함께 평가하고, 위험을 낮춘 뒤 수술 시기를 다시 정할 수 있습니다. 수술을 미루는 동안에도 통증·감염 평가와 씹기 불편을 줄일 방법을 별도로 상의해야 합니다.",
  "checks": [
    "최근 당화혈색소 검사 날짜와 결과, 평소 혈당 변화와 저혈당 경험을 전달합니다.",
    "당뇨약·인슐린을 포함한 복용약과 다른 질환, 흡연·잇몸 치료 이력을 알립니다.",
    "수술을 미루는 이유와 다시 평가할 조건, 치과와 당뇨 진료 담당자 사이에 필요한 자료를 확인합니다."
  ],
  "choices": [
    {
      "condition": "혈당 조절이나 활동성 잇몸 문제의 개선이 먼저 필요하다면",
      "option": "담당 의료진과 관리 계획을 세우고 수술 재평가 시점을 정합니다.",
      "limit": "정해진 기간만 기다리면 자동으로 수술할 수 있는 것은 아닙니다."
    },
    {
      "condition": "치아가 없어 식사·말하기 불편이 크다면",
      "option": "치아가 빠진 위치와 주변 상태에 맞는 임시 보철 등 가능한 대안을 상담합니다.",
      "limit": "모든 위치에 같은 임시 방법을 적용하거나 당일 제작할 수 있다고 약속하지 않습니다."
    },
    {
      "condition": "검사와 협의 후 수술을 고려할 수 있는 상태라면",
      "option": "수술 전후 식사·약·경과 관리 계획까지 포함해 진행 여부를 정합니다.",
      "limit": "혈당 수치가 좋아져도 임플란트 결과를 보장하는 것은 아닙니다."
    }
  ],
  "unknown": "모든 환자분에게 적용되는 수술 허용 혈당 숫자를 이 글로 정할 수 없습니다. 임플란트를 빨리 받으려고 굶거나 약·인슐린 용량을 임의로 바꾸지 마세요. 치통·고름·부기가 생기면 혈당 관리가 끝날 때까지 기다리지 말고 의료진에게 알리세요.",
  "prepare": [
    "최근 검사 결과와 검사 날짜, 당뇨 진료 기관",
    "약 이름·복용 방법과 저혈당 경험",
    "현재 먹기 힘든 음식·체중이나 식사량 변화, 기존 임시 보철 여부"
  ],
  "localHeading": "아산에서 당뇨와 임플란트 상담을 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에서 진료합니다. 아산에서 방문 전 최근 혈당 검사 자료를 준비할 수 있는지 확인하고, 첫 방문은 수술 가능 여부 평가인지 실제 수술 일정인지 구분해 문의하세요. 당뇨 진료와 치과 일정을 함께 계획하되 자료가 부족하다고 통증·부기 상담을 미루지는 마세요.",
  "related": [
    {
      "title": "임플란트 치료 과정 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "잇몸질환 치료를 고민할 때",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "틀니와 식사 기능 회복 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "아산에서 방문 준비",
      "href": "/area/asan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국 국립치의학연구소 NIDCR · 당뇨와 잇몸·회복의 관계",
      "href": "https://www.nidcr.nih.gov/health-info/diabetes"
    },
    {
      "title": "유럽치주학회 EFP · 임플란트 전 혈당·잇몸 위험 평가 권고",
      "href": "https://www.efp.org/fileadmin/uploads/efp/Documents/Other_publications/Clinical_guidelines/peri-implantitis-guideline-01-prevention.pdf"
    },
    {
      "title": "미국치과의사협회 ADA · 당뇨와 치과 관리 협력",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/diabetes"
    },
    {
      "title": "EFP·국제당뇨병연맹 · 구강 수술 전 협력과 씹기 기능 회복 권고",
      "href": "https://www.efp.org/fileadmin/uploads/efp/Documents/Campaigns/Perio_and_Diabetes/Recommendations/recommendations_03-medical.pdf"
    }
  ],
  "updated": "2026-09-29",
  "publishedAt": "2026-09-29T09:00:00+09:00"
},
{
  "slug": "acid-reflux-with-thinning-sensitive-teeth",
  "title": "신물이 자주 올라오는데 앞니가 얇아지고 시려요. 치아부터 씌워야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "역류와 치아 마모",
  "concern": "속도 불편한데 치아까지 상한 것 같아요",
  "description": "홍성에서 신물·속쓰림과 함께 치아가 얇아지고 시린 느낌을 상담하려는 분을 위한 산 부식·마모 평가, 생활 기록과 수복 치료 전 확인 사항입니다.",
  "situation": "홍성에서 지내며 신물이 올라오는 일이 반복됐고, 최근 앞니 끝이 얇아 보이고 찬물도 시립니다. 위장 문제로 치아가 상한 건지, 크라운부터 해야 하는지 걱정됩니다.",
  "answer": "입안으로 올라오는 위산은 치아의 산 부식에 관여할 수 있지만, 시림이나 앞니 모양만으로 역류가 원인이라고 확정하지는 않습니다. 치아 표면의 손상과 진행 여부, 식음료·역류·마모 관련 요인을 함께 평가하고 원인 관리와 필요한 수복의 순서를 정합니다.",
  "checks": [
    "시림과 모양 변화를 언제 처음 느꼈는지, 이전 사진이나 검사 기록이 있는지 살펴봅니다.",
    "신물·속쓰림·구토, 산성 음료를 자주 마시는 습관, 복용약과 입마름을 알립니다.",
    "치아에서 확인되는 손상 범위와 아직 추정인 원인, 관찰·보호·수복의 목적을 구분해 설명받습니다."
  ],
  "choices": [
    {
      "condition": "초기 손상으로 원인 관리와 관찰을 우선할 수 있다면",
      "option": "산 노출을 줄이는 방법과 구강 관리, 재평가 계획을 정합니다.",
      "limit": "없어진 치아 모양이 양치나 영양제로 저절로 되돌아오는 것은 아닙니다."
    },
    {
      "condition": "시림이나 구조·기능 문제로 치아 보호가 필요하다면",
      "option": "상태에 맞는 민감도 관리나 수복 범위를 상담합니다.",
      "limit": "모든 치아를 한꺼번에 씌우는 계획이 자동으로 필요한 것은 아닙니다."
    },
    {
      "condition": "역류 증상이 반복되거나 생활에 영향을 준다면",
      "option": "소화기 증상은 담당 의사에게 평가받고 치과 계획과 함께 조정합니다.",
      "limit": "치과 수복만으로 역류 질환 자체를 치료하지는 않습니다."
    }
  ],
  "unknown": "치아 사진만으로 역류 질환이나 부식 원인을 진단할 수 없습니다. 음식을 삼키기 어렵거나 이유 없이 체중이 줄고 구토가 반복되는 등 다른 증상이 있으면 의과 진료를 미루지 마세요. 처방약은 스스로 끊거나 바꾸지 않습니다.",
  "prepare": [
    "기존 치아 사진·검사 기록과 시림의 시작 시점",
    "신물·속쓰림의 빈도와 현재 치료·약 정보",
    "음료를 마시는 방식과 구강 관리, 수복 치료에서 가장 걱정되는 점"
  ],
  "localHeading": "홍성에서 역류와 치아 마모 상담을 준비한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 홍성에서 방문 전 신물·속쓰림과 치아 시림을 함께 알리고, 이전 치과 기록과 현재 의과 치료 정보를 준비하세요. 치과 평가와 별도 소화기 진료가 필요한 범위를 구분해 이동 일정을 계획하며, 첫날 보철 치료가 확정된다고 생각하지 않습니다.",
  "related": [
    {
      "title": "크라운을 결정하기 전 확인할 내용",
      "href": "/guide/regret/crown"
    },
    {
      "title": "레진 수복을 고민할 때",
      "href": "/guide/regret/resin"
    },
    {
      "title": "입마름과 새 충치가 함께 걱정될 때",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    },
    {
      "title": "홍성에서 방문 준비",
      "href": "/area/hongseong#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 치아 산 부식의 평가와 예방·관리",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/dental-erosion"
    },
    {
      "title": "NHS · 위산 역류의 증상과 진료가 필요한 경우",
      "href": "https://www.nhs.uk/conditions/heartburn-and-acid-reflux/"
    },
    {
      "title": "미국치과의사협회 ADA · 산성 식음료와 치아 표면 보호",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/dietary-acids-and-your-teeth"
    }
  ],
  "updated": "2026-09-29",
  "publishedAt": "2026-09-29T09:00:00+09:00"
},
{
  "slug": "swelling-under-jaw-during-meals",
  "title": "밥을 먹으면 턱밑이 붓다가 가라앉아요. 치아 문제인지 모르겠어요.",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "식사 때 턱밑 부기",
  "concern": "예약하려고 하면 가라앉아서 또 미뤘어요",
  "description": "예산에서 식사할 때 반복되는 턱밑·입안 부기로 고민하는 분을 위한 침샘과 치아 원인의 구분, 진료 준비와 신속한 평가가 필요한 증상 안내입니다.",
  "situation": "예산에서 지내며 식사할 때 한쪽 턱밑이 뻐근하게 붓고 시간이 지나면 줄어듭니다. 어금니 때문인지 침샘 때문인지 몰라 치과와 이비인후과 중 어디에 문의할지 망설입니다.",
  "answer": "식사와 함께 반복되는 부기는 침이 나오는 통로의 막힘 등 침샘 문제에서 나타날 수 있지만, 그 양상만으로 침샘돌이라고 확정할 수 없습니다. 위치와 경과, 치아·구강 상태를 확인한 뒤 침샘 진료나 필요한 검사를 안내받습니다. 진료 당일 가라앉았더라도 반복된 사실을 전달하세요.",
  "checks": [
    "붓는 위치와 좌우, 식사 시작과의 관계, 가라앉는 데 걸린 대략적인 시간을 기록합니다.",
    "열·붉어짐·고름 같은 느낌, 치통, 입마름, 삼킴이나 호흡의 어려움을 함께 알립니다.",
    "치과의 구강 평가 범위와 이비인후과·구강악안면외과 등 별도 침샘 진료가 필요한지 확인합니다."
  ],
  "choices": [
    {
      "condition": "치아·잇몸에서 부기의 원인이 확인되면",
      "option": "해당 부위에 필요한 치과 치료를 계획합니다.",
      "limit": "턱밑이 붓는다는 말만으로 치아를 발치하거나 신경치료하지 않습니다."
    },
    {
      "condition": "침샘 통로의 막힘이나 돌이 의심되면",
      "option": "전문 진료에서 검사와 적합한 제거·통로 치료 가능성을 검토합니다.",
      "limit": "모든 경우가 내시경 대상은 아니며 특정 시술의 제공 여부를 별도로 확인합니다."
    },
    {
      "condition": "감염 징후나 지속되는 덩이가 있다면",
      "option": "가라앉기를 기다리기보다 의료진에게 상태를 알려 평가 시점을 앞당깁니다.",
      "limit": "반복되는 부기를 단순 침샘돌로 간주하고 항생제를 스스로 먹지 않습니다."
    }
  ],
  "unknown": "부기가 줄어드는 것만으로 원인이 해결됐다고 볼 수 없습니다. 입·목의 부기로 숨쉬기, 침 삼키기, 말하기가 어려우면 일반 예약을 기다리지 말고 119 또는 가까운 응급실의 도움을 받으세요. 열·고름·심해지는 통증은 당일 의료진에게 알립니다.",
  "prepare": [
    "자연스럽게 부었을 때의 사진과 발생 날짜·식사와의 관계",
    "통증·열·치아 증상·삼킴 상태, 이전 검사나 치료 기록",
    "복용약과 다른 질환, 현재 먹고 마시는 데 어려운 정도"
  ],
  "localHeading": "예산에서 식사 때 턱밑 부기 상담을 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 예산에서 출발하기 전 ‘식사 때 턱밑이 반복해서 붓는다’고 설명하고 구강 평가가 가능한지, 침샘 진료를 위해 다른 기관에 먼저 문의할지 확인하세요. 이곳에서 침샘내시경이나 모든 관련 검사를 제공한다고 가정하지 않습니다. 호흡·삼킴 문제가 있다면 장거리 이동보다 가까운 응급 진료가 우선입니다.",
  "related": [
    {
      "title": "첫 치과 상담에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "영상은 괜찮다는데 어금니가 계속 불편할 때",
      "href": "/concerns/molar-discomfort-normal-xray"
    },
    {
      "title": "약 복용 뒤 입마름이 생겼을 때",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    },
    {
      "title": "예산에서 방문 준비",
      "href": "/area/yesan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "NHS · 침샘돌의 식사 관련 부기·감염·치료 안내",
      "href": "https://www.nhs.uk/conditions/salivary-gland-stones/"
    },
    {
      "title": "Oxford University Hospitals NHS · 침샘내시경 환자 안내, 2025년 12월",
      "href": "https://www.ouh.nhs.uk/media/3x2hic10/118337sialendoscopy.pdf"
    },
    {
      "title": "NHS · 구강·목 부기와 호흡·삼킴의 응급 기준",
      "href": "https://www.nhs.uk/symptoms/toothache/"
    }
  ],
  "updated": "2026-09-29",
  "publishedAt": "2026-09-29T09:00:00+09:00"
},
{
  "slug": "receding-gums-exposed-roots-brushing-blame",
  "title": "잇몸이 내려가 뿌리가 보여요. 세게 닦은 제 잘못인가요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "잇몸 퇴축",
  "concern": "관리를 열심히 했는데 달라졌어요",
  "description": "당진에서 잇몸 퇴축과 드러난 치아 뿌리, 시린 증상으로 상담을 준비할 때 확인할 원인과 관리·이식 치료의 차이를 정리합니다.",
  "situation": "당진에서 지내며 양치질을 빠뜨리지 않았는데 앞니 잇몸이 내려가고 뿌리가 길게 보입니다. 찬물도 시려서 세게 닦은 탓인지, 잇몸을 다시 덮어야 하는지 걱정됩니다.",
  "answer": "잇몸 퇴축은 칫솔질만의 결과라고 단정할 수 없습니다. 잇몸 염증과 뼈 지지, 조직 두께, 치아 위치와 닦는 습관을 함께 살펴본 뒤 진행을 줄이는 관리와 시림 완화, 필요한 경우 잇몸 이식의 목표를 나누어 정합니다.",
  "checks": [
    "한 치아인지 여러 치아인지, 예전 사진과 비교해 언제부터 달라졌는지 확인합니다.",
    "시림·출혈·흔들림과 잇몸 염증, 치아를 지지하는 조직의 상태를 함께 평가합니다.",
    "평소 칫솔과 닦는 힘·방향을 보여주고, 뿌리 표면의 마모나 충치가 있는지 확인합니다."
  ],
  "choices": [
    {
      "condition": "활동성 염증이나 닦는 습관의 문제가 확인된다면",
      "option": "원인에 맞는 잇몸 치료와 위생 관리를 먼저 조정합니다.",
      "limit": "진행을 관리하는 것과 내려간 잇몸을 원래 높이로 되돌리는 것은 다릅니다."
    },
    {
      "condition": "노출된 뿌리가 시리거나 표면 손상이 함께 있다면",
      "option": "시림 관리와 필요한 수복 치료를 구분해 검토합니다.",
      "limit": "시림의 원인을 확인해야 하며 치약이나 충전만으로 잇몸 자체가 자라지는 않습니다."
    },
    {
      "condition": "조직 보강이나 뿌리 덮기가 필요한 상태라면",
      "option": "잇몸 이식의 기대 범위와 다른 선택을 비교합니다.",
      "limit": "치아 사이 조직과 뼈 상태 등에 따라 덮을 수 있는 범위가 달라집니다."
    }
  ],
  "unknown": "사진만으로 퇴축 원인이나 진행 속도, 이식 필요성을 확정할 수 없습니다. 뿌리가 보인다는 사실만으로 발치가 정해지는 것도 아닙니다.",
  "prepare": [
    "평소 사용하는 칫솔과 치약 이름",
    "잇몸 높이를 비교할 수 있는 과거 사진이나 검진 기록",
    "시림이 생기는 조건과 출혈·흔들림 여부"
  ],
  "localHeading": "당진에서 잇몸 퇴축 상담을 준비한다면",
  "localAdvice": "당진에서 천안으로 이동하기 전 잇몸 퇴축의 위치와 시림 여부를 전달하세요. 첫 진찰과 이식 수술을 같은 일정으로 가정하지 말고, 검사 뒤 필요한 치료와 재점검을 나누어 확인하면 좋습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "잇몸 치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/gum"
    },
    {
      "title": "치주염 치료와 관리에 대한 고민",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "당진에서 방문을 준비하는 분께",
      "href": "/area/dangjin"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP · 잇몸 퇴축과 치주질환에 관한 질문",
      "href": "https://www.efp.org/for-patients/gum-diseases/faqs/"
    },
    {
      "title": "케임브리지대학병원 NHS · 잇몸 이식의 원인 평가·효과와 한계 (2025)",
      "href": "https://www.cuh.nhs.uk/patient-information/gum-grafting-procedure/"
    },
    {
      "title": "미국치주학회 AAP · 잇몸 이식 등 치주 수술 안내",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/surgical-procedures/"
    },
    {
      "title": "영국치주학회 BSP · 시린 치아의 원인 감별과 관리 (2023)",
      "href": "https://www.bsperio.org.uk/assets/downloads/Hypersensitivity_leaflet_v3-Final_Vanessa.pdf"
    }
  ],
  "updated": "2026-09-30",
  "publishedAt": "2026-09-30T09:00:00+09:00"
},
{
  "slug": "root-canal-recommended-without-toothache",
  "title": "아프지 않은 어금니를 신경치료하자는데, 꼭 해야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "신경치료",
  "concern": "증상이 없는데 치료를 권유받았어요",
  "description": "서산에서 통증 없는 어금니의 신경치료 권유를 받은 분을 위해 진단 근거, 치수 보존 가능성, 다른 의견을 들을 때 필요한 질문을 정리합니다.",
  "situation": "서산에서 검진을 받다가 아프지 않은 어금니에 깊은 충치가 있어 신경치료가 필요하다는 설명을 들었습니다. 멀쩡하게 쓰던 치아를 치료해야 하는 이유와 다른 선택이 있는지 알고 싶습니다.",
  "answer": "통증 유무만으로 신경치료의 필요성을 정하지 않습니다. 치아 내부 조직인 치수와 뿌리 주변의 상태, 충치 범위와 수복 가능성을 함께 확인해야 합니다. 치수가 살아 있다면 일부 경우 보존 치료를 검토할 수 있으나 모든 치아에 적용되는 것은 아닙니다.",
  "checks": [
    "치수와 뿌리 주변에 각각 어떤 진단이 내려졌고, 그 근거가 무엇인지 묻습니다.",
    "방사선사진 외에 온도 반응·두드림 검사 등 어떤 결과를 함께 판단했는지 확인합니다.",
    "치수를 보존할 가능성과 신경치료가 필요한 이유, 치료 후 남은 치아를 보호할 계획을 나누어 듣습니다."
  ],
  "choices": [
    {
      "condition": "치수가 살아 있고 보존 치료에 적합한 조건이라면",
      "option": "충치 치료와 치수 보존 방법을 검토합니다.",
      "limit": "치료 중 확인되는 조직 상태와 이후 경과에 따라 계획이 달라질 수 있습니다."
    },
    {
      "condition": "치수 괴사나 감염 등으로 근관치료가 필요하고 치아를 살릴 수 있다면",
      "option": "치아 내부를 치료한 뒤 수복하는 계획을 세웁니다.",
      "limit": "통증이 없더라도 치료가 필요할 수 있으며 방문 횟수는 개별 확인 사항입니다."
    },
    {
      "condition": "검사 결과가 분명하지 않거나 설명을 더 확인해야 한다면",
      "option": "재평가나 추가 의견을 통해 진단 근거를 정리합니다.",
      "limit": "기다려도 되는 상태인지와 재진 시점을 먼저 확인해야 합니다."
    }
  ],
  "unknown": "엑스레이 한 장이나 현재 아프지 않다는 사실만으로 신경치료가 꼭 필요하다거나 불필요하다고 단정할 수 없습니다. 치수 보존과 근관치료 모두 개별 진단과 경과 확인이 필요합니다.",
  "prepare": [
    "권유받은 치아의 위치와 진단·치료계획 메모",
    "기존 영상과 큰 충전·치아 손상 이력이 있다면 자료",
    "예전에 아팠던 시점과 현재 반응, 복용약 정보"
  ],
  "localHeading": "서산에서 신경치료의 다른 의견을 구한다면",
  "localAdvice": "서산에서 천안으로 이동하기 전 ‘통증 없는 어금니에 신경치료를 권유받아 진단 설명을 듣고 싶다’고 알려주세요. 평가와 치료 시작을 같은 날로 단정하지 말고, 기존 영상을 가져오는 방법과 방문 계획을 확인하세요. 서울비디치과는 천안 불당동에서 진료합니다.",
  "related": [
    {
      "title": "신경치료의 과정과 확인 사항",
      "href": "/guide/root-canal"
    },
    {
      "title": "신경치료와 임플란트를 비교할 때",
      "href": "/guide/compare/root-canal-vs-implant"
    },
    {
      "title": "서산에서 방문 준비하기",
      "href": "/area/seosan"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 AAE · 치수·치근단 진단의 종합 평가",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2023/12/Fall2013-EndoDiagnosis.pdf"
    },
    {
      "title": "미국근관치료학회 AAE · 생활치수치료 입장문 (2021)",
      "href": "https://www.aae.org/wp-content/uploads/2021/05/VitalPulpTherapy_PositionStatement_v2.pdf"
    },
    {
      "title": "NHS · 신경치료의 필요성과 치료 과정",
      "href": "https://www.nhs.uk/tests-and-treatments/root-canal-treatment/"
    },
    {
      "title": "미국근관치료학회 AAE · 환자를 위한 신경치료 안내",
      "href": "https://www.aae.org/patients/root-canal-treatment/what-is-a-root-canal/"
    }
  ],
  "updated": "2026-09-30",
  "publishedAt": "2026-09-30T09:00:00+09:00"
},
{
  "slug": "permanent-front-tooth-not-coming-after-baby-tooth",
  "title": "아이 위앞니가 빠진 뒤 새 이가 몇 달째 안 나와요. 더 기다려도 되나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "영구치 맹출 지연",
  "concern": "기다려도 되는지 모르겠어요",
  "description": "천안에서 아이의 위앞니 영구치 맹출 지연을 걱정하는 보호자를 위해 좌우 차이와 발달 순서, 검사와 관찰·치료 계획을 설명합니다.",
  "situation": "천안에서 초등학생 아이를 키우고 있습니다. 위쪽 유치 앞니가 빠진 뒤 몇 달이 지났는데 새 이가 보이지 않습니다. 반대쪽은 올라와 있어 계속 기다려도 되는지, 유치를 너무 일찍 뺀 탓인지 걱정됩니다.",
  "answer": "유치가 빠진 뒤 지난 기간만으로 정상이나 이상을 정하지 않습니다. 반대편 앞니가 나온 시점과 다른 치아의 발달 순서, 영구치의 존재·위치·나올 공간을 함께 확인한 뒤 관찰할지, 방해 요소나 공간 문제를 치료할지 판단합니다.",
  "checks": [
    "어느 위앞니가 언제 빠졌고 반대편 영구치는 언제 보이기 시작했는지 정리합니다.",
    "예전에 앞니를 부딪친 일과 유치를 뺀 이유, 이전 치과 영상을 확인합니다.",
    "입안 검사와 필요한 영상으로 새 치아의 위치와 방향, 공간과 방해 요소를 평가합니다."
  ],
  "choices": [
    {
      "condition": "발달 상태와 나올 경로가 관찰에 적합하다면",
      "option": "재진 날짜와 비교할 항목을 정해 경과를 봅니다.",
      "limit": "정확히 어느 날 나올지 보장할 수 없으며 변화가 없으면 계획을 다시 평가합니다."
    },
    {
      "condition": "나올 공간이 부족하거나 경로를 막는 요소가 있다면",
      "option": "공간을 마련하거나 확인된 방해 요소를 다루는 치료를 검토합니다.",
      "limit": "원인을 해결해도 자연스럽게 나올지와 추가 치료 필요성은 경과를 봐야 합니다."
    },
    {
      "condition": "치아 위치나 방향 때문에 스스로 나오기 어렵다면",
      "option": "필요한 진료과와 수술적 노출·교정적 유도 등을 논의합니다.",
      "limit": "모든 맹출 지연에 수술이나 전체 교정이 필요한 것은 아닙니다."
    }
  ],
  "unknown": "이 글은 위쪽 영구치 앞니가 늦게 보이는 상황을 다룹니다. 유치가 빠진 뒤 일정 개월이 지났다는 이유만으로 과잉치·매복·치아 결손을 확정하거나 치료 시기를 획일적으로 정할 수 없습니다.",
  "prepare": [
    "유치가 빠진 시기와 반대편 앞니가 나온 시기의 메모",
    "앞니 외상·발치·치료 이력과 기존 영상이 있다면 사본",
    "아이의 학교 일정과 진료에서 특히 두려워하는 부분"
  ],
  "localHeading": "천안에서 영구치 맹출 지연 상담을 준비한다면",
  "localAdvice": "천안에서 영구치 맹출 지연 상담을 예약할 때 아이 나이와 어느 위앞니가 안 나오는지 알려주세요. 첫 방문은 발달 상태를 확인하는 과정으로 준비하고, 필요한 영상이나 추가 진료는 검사 뒤 상의하세요. 서울비디치과의 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "교정 상담에서 확인할 치료 범위",
      "href": "/guide/orthodontics"
    },
    {
      "title": "천안에서 치과를 선택할 때 확인할 점",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "천안 지역 방문 안내",
      "href": "/area/cheonan"
    }
  ],
  "sources": [
    {
      "title": "영국왕립외과학회 RCS · 맹출하지 않은 위앞니의 평가와 관리 (2022 갱신본)",
      "href": "https://www.rcseng.ac.uk/-/media/Files/RCS/FDS/Management-of-Unerupted-Maxillary-Incisors-2022-update.pdf"
    },
    {
      "title": "미국치과의사협회 ADA · 유치·영구치의 맹출 시기 안내",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/eruption-charts"
    },
    {
      "title": "미국치과의사협회 ADA · 어린이 치아의 공간 유지",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/space-maintainers"
    }
  ],
  "updated": "2026-09-30",
  "publishedAt": "2026-09-30T09:00:00+09:00"
},
{
  "slug": "missing-tooth-bridge-or-implant-healthy-neighbors",
  "title": "치아 하나가 없는데, 브리지를 하려면 멀쩡한 옆 치아도 깎아야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "브리지·임플란트",
  "concern": "빈자리를 채우려다 다른 치아까지 손댈까 두려워요",
  "description": "아산에서 치아 한 개의 빈자리를 브리지·임플란트로 치료하려는 분을 위해 옆 치아 삭제, 접착성 브리지, 수술과 유지 관리의 차이를 설명합니다.",
  "situation": "아산에서 지내며 빠진 치아 하나를 치료하려 합니다. 브리지는 옆 치아를 깎을 수 있다고 하고 임플란트는 수술이 부담됩니다. 멀쩡한 치아를 지키면서 선택하려면 무엇을 비교해야 할지 궁금합니다.",
  "answer": "전통적인 브리지는 지지할 옆 치아를 다듬어 씌우는 경우가 많지만, 적합한 조건에서는 삭제를 줄이는 접착성 브리지도 검토할 수 있습니다. 옆 치아 상태와 맞물림, 빈자리 위치, 수술 가능성 및 관리 부담을 확인한 뒤 임플란트 등과 비교합니다.",
  "checks": [
    "양옆 치아가 실제로 건강한지, 이미 큰 충전이나 크라운이 있는지 확인합니다.",
    "제안받은 브리지가 어떤 종류이고 어느 치아를 얼마나 치료하는지 설명받습니다.",
    "임플란트의 뼈·잇몸과 전신 상태 평가, 각 방법의 유지 관리와 추가 치료 가능성을 비교합니다."
  ],
  "choices": [
    {
      "condition": "지지할 치아가 이미 크라운이나 큰 수복을 필요로 한다면",
      "option": "전통적인 브리지가 적합한지 검토합니다.",
      "limit": "지지 치아의 충치·치수·잇몸 상태와 장기 관리 부담을 함께 봐야 합니다."
    },
    {
      "condition": "삭제를 줄이는 접착성 브리지에 적합한 조건이라면",
      "option": "옆 치아에 붙이는 방식의 장점과 한계를 비교합니다.",
      "limit": "위치와 맞물림 등에 따라 적용이 어렵거나 탈락이 생길 수 있습니다."
    },
    {
      "condition": "옆 치아를 보존하며 임플란트를 고려한다면",
      "option": "수술 가능성과 필요한 준비, 회복 및 보철 계획을 평가합니다.",
      "limit": "수술·주변 조직의 위험과 지속적인 관리가 있으며 누구에게나 적합하지는 않습니다."
    }
  ],
  "unknown": "브리지와 임플란트의 이름만으로 어느 쪽이 항상 더 보존적이거나 오래 간다고 정할 수 없습니다. 검사 없이 삭제량, 뼈 이식 여부, 총비용과 완료 시점을 확정할 수는 없습니다.",
  "prepare": [
    "치아가 빠진 시기와 이유, 기존 영상이 있다면 사본",
    "옆 치아의 충전·크라운·신경치료 이력",
    "수술·비용·방문 일정·관리 중 가장 부담되는 부분"
  ],
  "localHeading": "아산에서 브리지·임플란트를 비교하려면",
  "localAdvice": "아산에서 브리지·임플란트 상담을 준비할 때 빈자리 위치와 옆 치아 치료 이력을 알려주세요. 첫 방문에서 선택지별 치료 범위와 이후 일정을 설명받고 이동 계획을 세우면 좋습니다. 서울비디치과의 진료 장소는 천안 불당동이며, 특정 방법의 당일 완료를 보장하지 않습니다.",
  "related": [
    {
      "title": "브리지와 임플란트 선택 기준",
      "href": "/guide/compare/bridge-vs-implant"
    },
    {
      "title": "브리지 치료 전 다시 확인할 점",
      "href": "/guide/regret/bridge"
    },
    {
      "title": "임플란트 치료 가이드",
      "href": "/guide/implant"
    }
  ],
  "sources": [
    {
      "title": "리즈교육병원 NHS · 일반·접착성 브리지와 대안 (2025)",
      "href": "https://www.leedsth.nhs.uk/patients/resources/bridges/"
    },
    {
      "title": "미국치과의사협회 ADA · 브리지와 지지 치아 관리",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/bridges"
    },
    {
      "title": "미국 FDA · 임플란트의 적합성·위험·유지 관리",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    }
  ],
  "updated": "2026-09-30",
  "publishedAt": "2026-09-30T09:00:00+09:00"
},
{
  "slug": "loose-front-tooth-can-it-be-saved",
  "title": "앞니가 흔들려요. 잇몸 치료로 살릴 수 있을까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "잇몸 치료",
  "concern": "이를 빼야 할까 봐 두려워요",
  "description": "홍성에서 앞니 흔들림과 발치 걱정으로 상담을 준비할 때, 잇몸·뼈 검사와 보존 가능성, 치료 후 재평가와 방문 계획을 정리합니다.",
  "situation": "앞니가 움직이는 것 같아 혀로 자꾸 확인하게 됩니다. 홍성에서 잇몸 치료 상담을 알아보지만 바로 발치를 권할까 봐 예약을 망설입니다.",
  "answer": "앞니가 흔들린다는 사실만으로 발치를 결정하지는 않습니다. 치아를 지지하는 잇몸·뼈, 맞물림과 다른 손상 여부를 검사하고 보존을 시도할 조건과 한계를 함께 판단합니다.",
  "checks": [
    "흔들림을 처음 느낀 시기, 부딪힘과 통증·출혈 여부를 알립니다.",
    "잇몸 주머니·출혈·치아 움직임·맞물림·영상에서 보이는 뼈 상태를 함께 확인합니다.",
    "보존 치료의 목표와 다시 평가할 시점, 발치 판단을 바꿀 조건을 묻습니다."
  ],
  "choices": [
    {
      "condition": "보존 치료를 시도할 조건이 있으면",
      "option": "상태에 맞는 치주 치료와 관리 후 반응을 다시 평가합니다.",
      "limit": "치료 후 움직임이 완전히 사라지거나 소실된 지지가 모두 회복된다고 보장하지 않습니다."
    },
    {
      "condition": "치아를 유지하기 어렵다고 판단되면",
      "option": "그 판단의 근거와 다른 평가 가능성, 빈자리의 중간 대책을 상담합니다.",
      "limit": "흔들림 정도 하나나 온라인 사진만으로 발치를 확정할 수 없습니다."
    }
  ],
  "unknown": "이 글은 서서히 느낀 성인 자연치 앞니의 흔들림 상담을 위한 안내입니다. 충격 직후 치아가 움직이거나 위치가 변한 상황은 외상 평가가 우선입니다.",
  "prepare": [
    "증상 시작 시점과 외상·교정·치주 치료 이력",
    "복용약과 전신질환 정보, 이전 영상이 있다면 사본",
    "발치·외형·식사·이동 중 가장 걱정되는 점"
  ],
  "localHeading": "홍성에서 앞니 흔들림 상담을 준비한다면",
  "localAdvice": "홍성에서 천안 불당동으로 방문하기 전 앞니 위치, 시작 시점, 붓기와 외상 여부를 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫 평가와 이후 치주 치료·재평가 일정은 나누어 확인하세요.",
  "related": [
    {
      "title": "치주염 치료를 고민할 때",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "잇몸 치료 가이드",
      "href": "/guide/regret/gum"
    },
    {
      "title": "잇몸이 내려가 뿌리가 보일 때",
      "href": "/concerns/receding-gums-exposed-roots-brushing-blame"
    }
  ],
  "sources": [
    {
      "title": "미국 NIH NIDCR · 치주질환의 증상·검사·치료",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    },
    {
      "title": "미국치주학회 AAP · 치주 진료에서 확인하는 항목",
      "href": "https://www.perio.org/for-patients/what-is-a-periodontist/"
    },
    {
      "title": "미국치주학회 AAP · 비수술 치주 치료와 유지 관리",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/non-surgical-treatments/"
    }
  ],
  "updated": "2026-10-01",
  "publishedAt": "2026-10-01T09:00:00+09:00"
},
{
  "slug": "root-canal-finished-crown-cost-delay",
  "title": "신경치료는 끝났는데 크라운 비용이 부담돼요. 씌우는 치료를 미뤄도 될까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "신경치료",
  "concern": "마무리 치료의 비용과 일정이 부담돼요",
  "description": "예산에서 신경치료 후 크라운 비용 때문에 마무리를 망설일 때, 내부 치료와 최종 수복의 차이, 지연 상담과 임시 상태의 주의점을 정리합니다.",
  "situation": "신경치료를 받고 통증은 줄었지만 씌우는 치료 비용이 걱정됩니다. 예산에서 여러 차례 방문한 뒤라 일정을 더 내기도 어려워 몇 달 뒤로 미뤄도 되는지 궁금합니다.",
  "answer": "신경치료가 끝나도 치아를 밀폐하고 씹는 힘에서 보호하는 최종 수복이 남을 수 있습니다. 미뤄도 되는 기간을 일괄 정할 수 없으므로 현재 임시 재료와 남은 치아 상태를 확인하고, 비용·일정 제약을 알린 뒤 마무리 계획을 잡으세요.",
  "checks": [
    "신경치료가 실제로 끝났는지, 현재 위쪽을 막은 재료가 무엇인지 확인합니다.",
    "남은 치아 양과 위치에 맞는 수복 범위, 크라운을 권하는 이유를 묻습니다.",
    "지연이 불가피하면 임시 관리와 재점검 시점, 연락해야 할 증상을 구체적으로 정합니다."
  ],
  "choices": [
    {
      "condition": "최종 수복을 바로 계획할 수 있으면",
      "option": "치아 상태에 맞는 보호 방법과 일정을 정합니다.",
      "limit": "모든 신경치료 치아에 똑같은 수복 방식이 필요한 것은 아닙니다."
    },
    {
      "condition": "비용이나 방문 제약으로 지연이 불가피하면",
      "option": "치료한 치과에 먼저 알리고 현재 상태의 점검과 단계별 계획을 상담합니다.",
      "limit": "임시 상태를 장기간 안전하게 유지할 수 있다고 약속할 수는 없습니다."
    }
  ],
  "unknown": "며칠 또는 몇 달이라는 공통 안전기간, 비용·분납·보험 적용이나 당일 제작 가능 여부는 이 글에서 확정할 수 없습니다.",
  "prepare": [
    "치료한 치아 위치와 마지막 신경치료 날짜",
    "현재 임시 재료·코어·크라운 설명 및 견적서가 있다면 준비",
    "방문 가능한 일정과 가장 부담되는 비용 단계"
  ],
  "localHeading": "예산에서 신경치료 마무리를 준비한다면",
  "localAdvice": "예산에서 천안 불당동으로 방문하기 전 마지막 치료 날짜와 임시 재료의 이상 여부를 전달하세요. 서울비디치과의 진료 장소는 천안 불당동이며, 첫 확인과 보철 제작·장착 일정을 각각 문의할 수 있습니다.",
  "related": [
    {
      "title": "신경치료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "크라운 치료를 결정하기 전",
      "href": "/guide/regret/crown"
    },
    {
      "title": "임시 크라운이 빠졌을 때",
      "href": "/concerns/temporary-crown-fell-out-before-next-visit"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 AAE · 치료 후 관리와 최종 수복",
      "href": "https://www.aae.org/patients/your-office-visit/post-treatment-care/"
    },
    {
      "title": "미국근관치료학회 AAE · 신경치료와 치아 수복 과정",
      "href": "https://www.aae.org/patients/root-canal-treatment/what-is-a-root-canal/root-canal-explained/"
    },
    {
      "title": "미국근관치료학회 AAE · 수복 지연·누출과 재치료",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/"
    },
    {
      "title": "영국 NHS · 신경치료와 충전·크라운",
      "href": "https://www.nhs.uk/tests-and-treatments/root-canal-treatment/"
    }
  ],
  "updated": "2026-10-01",
  "publishedAt": "2026-10-01T09:00:00+09:00"
},
{
  "slug": "baby-molar-cavity-treat-before-falling-out",
  "title": "어차피 빠질 유치인데, 충치를 꼭 치료해야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "소아 충치",
  "concern": "아이에게 필요한 치료인지 모르겠어요",
  "description": "당진에서 아이 유치 어금니 충치 상담을 준비할 때, 교환 시기·충치 진행·통증과 치료 부담을 함께 비교하고 관찰과 수복의 조건을 정리합니다.",
  "situation": "아이 유치 어금니에 충치가 있다는 말을 들었습니다. 당진에서 치료를 위해 이동해야 하고 아이도 치과를 무서워해 빠질 때까지 기다려도 되는지 고민합니다.",
  "answer": "유치는 빠질 치아라도 그때까지 씹고 말하며 영구치가 나올 길을 유지하는 역할이 있습니다. 모든 충치를 같은 방법으로 치료하지는 않으며, 교환까지 남은 시간과 충치의 깊이·진행, 증상과 아이의 진료 적응을 함께 평가합니다.",
  "checks": [
    "해당 치아가 유치인지와 교환까지의 예상 경과를 확인합니다.",
    "충치의 깊이·구멍·진행 여부와 통증·감염 징후를 구분합니다.",
    "관찰한다면 관리 방법과 재검 시점을, 치료한다면 방식과 방문 단계를 묻습니다."
  ],
  "choices": [
    {
      "condition": "예방 관리와 관찰이 적합하다고 판단되면",
      "option": "진행 위험에 맞는 관리와 계획된 재검을 이어갑니다.",
      "limit": "빠질 때까지 아무 확인 없이 기다린다는 뜻은 아닙니다."
    },
    {
      "condition": "치아를 수복할 필요가 있으면",
      "option": "남은 구조와 병변 범위에 맞춰 충전이나 크라운 등을 검토합니다.",
      "limit": "치아마다 필요한 범위가 다르며 모든 유치에 크라운이 필요한 것은 아닙니다."
    }
  ],
  "unknown": "유치라는 이유만으로 치료가 불필요하지도, 충치라는 말만으로 모두 크게 깎아야 하지도 않습니다. 보호자가 보이는 색이나 아이의 통증 표현만으로 치료 범위를 확정할 수 없습니다.",
  "prepare": [
    "아이 나이와 불편이 시작된 때, 식사·수면의 변화",
    "이전 영상·치료 계획·복용약과 알레르기 정보",
    "아이의 두려움과 방문 가능한 일정"
  ],
  "localHeading": "당진에서 유치 충치 상담을 준비한다면",
  "localAdvice": "당진에서 천안 불당동으로 오기 전 아이 나이, 아픈 위치, 붓기와 밤에 깨는 증상 여부를 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 검사와 실제 치료의 범위, 추가 방문 가능성을 먼저 확인하세요.",
  "related": [
    {
      "title": "충치 치료를 결정하기 전",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "아이 영구치 어금니가 누렇고 부서질 때",
      "href": "/concerns/child-new-molar-yellow-and-crumbling"
    },
    {
      "title": "당진에서 방문 준비",
      "href": "/area/dangjin"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 유치의 역할과 보호자 질문",
      "href": "https://www.aapd.org/resources/parent/faq/"
    },
    {
      "title": "미국소아치과학회 AAPD · 소아 수복 치료 권고",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/pediatric-restorative-dentistry/"
    },
    {
      "title": "미국소아치과학회 AAPD · 충치 위험 평가와 개별 관리",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/caries-risk-assessment-and-management-for-infants-children-and-adolescents/"
    },
    {
      "title": "미국소아치과학회 AAPD · 어린이 충치 치료 정책 자료",
      "href": "https://www.aapd.org/globalassets/media/policy-center/treatingtoothdecay.pdf"
    }
  ],
  "updated": "2026-10-01",
  "publishedAt": "2026-10-01T09:00:00+09:00"
},
{
  "slug": "sharp-pain-when-releasing-bite-cracked-tooth",
  "title": "씹었다가 힘을 뺄 때 찌릿해요. 금이 갔다면 무조건 뽑아야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "치아 균열",
  "concern": "금이 갔다는 말에 발치부터 떠올라요",
  "description": "서산에서 씹고 힘을 뺄 때 찌릿한 통증과 치아 균열을 걱정한다면, 검사로 확인할 범위와 보존·발치 판단, 단계별 치료 계획을 정리해 보세요.",
  "situation": "평소에는 괜찮다가 음식을 씹고 힘을 뺄 때 한 번씩 찌릿합니다. 서산에서 치아 균열 검사를 알아보지만 금이 갔다는 말을 들으면 바로 뽑아야 할까 봐 두렵습니다.",
  "answer": "씹거나 힘을 뺄 때의 통증은 균열에서 나타날 수 있지만 그 느낌만으로 확진하지 않습니다. 균열의 형태·범위, 치수와 잇몸 상태, 남은 구조를 함께 평가해 보존 치료 가능성과 한계를 설명받아야 합니다.",
  "checks": [
    "통증이 물 때인지 힘을 뺄 때인지, 차갑거나 뜨거운 것에도 반응하는지 알립니다.",
    "증상·씹기 검사·잇몸 검사·치수 반응·영상 등을 종합해 확인한 점과 불확실한 점을 나눠 듣습니다.",
    "보호 수복·신경치료·발치가 각각 어떤 조건에서 필요한지와 재평가 시점을 묻습니다."
  ],
  "choices": [
    {
      "condition": "수복하여 유지할 조건이 있으면",
      "option": "균열과 남은 치아 상태에 맞는 보호 치료를 상담합니다.",
      "limit": "크라운으로 금이 사라지거나 장기 결과가 보장되는 것은 아닙니다."
    },
    {
      "condition": "치수의 상태가 치료를 필요로 하면",
      "option": "신경치료와 이후 치아 보호를 함께 검토할 수 있습니다.",
      "limit": "통증이나 균열이 있다는 이유만으로 모든 치아에 신경치료를 적용하지는 않습니다."
    },
    {
      "condition": "유지하기 어렵다고 평가되면",
      "option": "발치 판단의 근거와 대안·일정에 대한 설명을 듣습니다.",
      "limit": "집에서 보이는 선이나 통증 양상만으로 이 단계라고 확정할 수 없습니다."
    }
  ],
  "unknown": "이 글은 자연치의 균열 의심 증상에 대한 상담 안내입니다. 실제 균열의 깊이와 치료 가능성, 비용·방문 횟수는 온라인으로 확정할 수 없습니다.",
  "prepare": [
    "어느 쪽에서 어떤 음식·동작 때 아픈지 적은 메모",
    "오래된 충전·크라운·신경치료 여부와 보유한 영상",
    "서산에서 가능한 방문 일정과 치료 선택에서 가장 두려운 점"
  ],
  "localHeading": "서산에서 치아 균열 상담을 준비한다면",
  "localAdvice": "서산에서 천안 불당동으로 방문하기 전 씹을 때와 힘을 뺄 때의 통증, 기존 보철 여부를 알려주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 첫 평가와 치료·재평가 일정을 나누어 문의하세요.",
  "related": [
    {
      "title": "신경치료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "신경치료와 임플란트를 비교하기 전",
      "href": "/guide/compare/root-canal-vs-implant"
    },
    {
      "title": "어금니가 불편한데 엑스레이는 괜찮다고 할 때",
      "href": "/concerns/molar-discomfort-normal-xray"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 AAE · 치아 균열의 증상과 유형",
      "href": "https://www.aae.org/patients/dental-symptoms/cracked-teeth/"
    },
    {
      "title": "미국근관치료학회 AAE · 균열 검사와 예후 판단의 한계",
      "href": "https://www.aae.org/specialty/cracking-the-cracked-tooth-code-from-unpredictability-to-predictability/"
    },
    {
      "title": "미국근관치료학회 AAE · 균열 치아의 보존 여부를 판단할 때",
      "href": "https://www.aae.org/specialty/cracked-teeth-to-treat-or-not-to-treat/"
    }
  ],
  "updated": "2026-10-01",
  "publishedAt": "2026-10-01T09:00:00+09:00"
},
{
  "slug": "root-canal-fear-after-pain-despite-anesthesia",
  "title": "전에 마취를 해도 아팠어요. 신경치료를 다시 받을 용기가 안 납니다.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "신경치료",
  "concern": "마취 후에도 아팠던 기억",
  "description": "천안에서 이전 마취 중 통증 때문에 신경치료를 미루고 있다면, 당시 경험을 전달하고 마취 확인·중단 신호·진료 단계를 상의하는 방법을 살펴봅니다.",
  "situation": "천안에서 어금니 신경치료를 권유받았지만 예전에 입술은 얼얼한데 치아는 아팠던 기억 때문에 예약을 망설입니다. 아프다고 말해도 치료를 계속할까 봐 걱정됩니다.",
  "answer": "마취 후 통증을 겪었다는 사실만으로 앞으로도 모든 마취가 안 듣는다고 결론 내리지는 않습니다. 입술의 얼얼함과 치료할 치아의 마취 상태는 같지 않을 수 있습니다. 이전 경험을 미리 알리고, 시작 전 확인 방법과 통증이 생겼을 때 멈추고 재평가하는 계획을 상의하세요.",
  "checks": [
    "어떤 치아의 어느 치료 단계에서 아팠는지, 마취 추가 뒤 변화가 있었는지 확인합니다.",
    "현재 치아의 염증과 통증, 이전 마취 반응 및 복용약을 함께 평가합니다.",
    "치료 시작 전 마취 확인과 중단 신호, 불편 시 다음 조치를 합의합니다."
  ],
  "choices": [
    {
      "condition": "통증이 두려워 진료 자체를 미룬 경우",
      "option": "검사와 설명부터 시작하는 진료 범위를 상의합니다.",
      "limit": "현재 상태에 따라 먼저 필요한 처치가 있을 수 있습니다."
    },
    {
      "condition": "마취 뒤에도 치료 부위에 통증이 있는 경우",
      "option": "진료 중 알리고 마취 상태 및 추가 방법을 재평가합니다.",
      "limit": "환자분이 약 종류나 주사 횟수를 직접 정하지 않습니다."
    },
    {
      "condition": "불안 조절을 위한 진정을 고려하는 경우",
      "option": "적합성·가능한 방법·귀가와 동행 조건을 별도로 상담합니다.",
      "limit": "진정과 국소마취는 목적이 다르며 당일 시행을 보장할 수 없습니다."
    }
  ],
  "unknown": "지난 치료 기록과 현재 검사가 없으면 당시 통증의 원인이나 이번에 필요한 마취 방법을 확정할 수 없습니다.",
  "prepare": [
    "이전 치료 부위와 아팠던 순간을 적은 메모",
    "복용약과 확인된 알레르기·마취 후 이상 반응 기록",
    "검사만 먼저 받고 싶은지, 가장 두려운 단계가 무엇인지"
  ],
  "localHeading": "천안에서 신경치료 상담을 다시 시작한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 천안에서 신경치료 상담을 예약할 때 과거 마취 후 통증 경험과 설명에 필요한 시간을 알려주세요. 검사·처치 범위와 다음 방문을 구분해 문의할 수 있습니다.",
  "related": [
    {
      "title": "신경치료 과정 이해하기",
      "href": "/guide/root-canal"
    },
    {
      "title": "진정치료와 일반 진료를 비교할 때",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "중간에 멈춘 신경치료를 다시 이어갈 때",
      "href": "/concerns/unfinished-root-canal-after-moving"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 AAE · 치료 중 불편과 마취 조절",
      "href": "https://www.aae.org/patients/root-canal-treatment/myths-root-canals/"
    },
    {
      "title": "미국근관치료학회 AAE · 입술 감각과 치아 마취 확인",
      "href": "https://www.aae.org/specialty/pain-control/"
    },
    {
      "title": "NHS · 국소마취의 목적과 반응 확인",
      "href": "https://www.nhs.uk/tests-and-treatments/local-anaesthesia/"
    },
    {
      "title": "NHS · 치성 농양과 응급 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-10-02",
  "publishedAt": "2026-10-02T09:00:00+09:00"
},
{
  "slug": "gums-bleed-only-when-flossing",
  "title": "양치할 때는 괜찮은데 치실만 쓰면 피가 나요. 치실을 끊어야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "잇몸 관리",
  "concern": "치실 때문에 잇몸을 망친 것 같아요",
  "description": "아산에서 치실 사용 때만 잇몸 출혈이 생겨 청소를 중단할지 고민한다면, 자극과 잇몸 염증을 구분하기 위한 상담과 자신에게 맞는 치간 관리 방법을 살펴봅니다.",
  "situation": "아산에서 잇몸 관리를 시작하려고 치실을 샀는데 사용할 때마다 피가 묻습니다. 양치할 때는 괜찮아 치실로 잇몸에 상처를 낸 것 같고, 더 비싼 세정기를 사야 하는지도 고민됩니다.",
  "answer": "치실 사용 때 피가 난다는 사실만으로 치실이 해롭거나 잇몸 질환이 심하다고 단정하지 않습니다. 사용 방법에 따른 자극과 잇몸 염증 등 여러 가능성을 확인해야 합니다. 반복되거나 걱정될 정도의 출혈은 치과에 알리고, 무리하게 자극하지 않는 치아 사이 청소 방법을 안내받으세요.",
  "checks": [
    "출혈이 한 곳인지 여러 곳인지, 언제부터 반복됐는지 확인합니다.",
    "치실이 잇몸을 세게 때리는지, 치아 사이에서 걸리거나 아픈지 살펴봅니다.",
    "잇몸 상태·치석·보철과 치아 사이 형태, 복용약을 함께 평가합니다."
  ],
  "choices": [
    {
      "condition": "치실이 갑자기 잇몸으로 튀어 들어가는 경우",
      "option": "치아 면을 따라 부드럽게 사용하는 방법을 진료실에서 확인합니다.",
      "limit": "출혈이 모두 사용법 때문이라는 뜻은 아닙니다."
    },
    {
      "condition": "같은 부위 출혈이 반복되는 경우",
      "option": "잇몸과 주변 치아를 검사하고 필요한 관리를 정합니다.",
      "limit": "통증이 없어도 검사 결과 없이 괜찮다고 단정하지 않습니다."
    },
    {
      "condition": "손 조작이 어려워 치실을 계속 포기하는 경우",
      "option": "손잡이형 도구·치간칫솔·구강세정기 등 적합한 방법을 상담합니다.",
      "limit": "공간과 보철 상태에 맞게 선택하며 기기 구입만으로 출혈 원인을 해결하지는 못합니다."
    }
  ],
  "unknown": "사진이나 출혈 여부만으로 잇몸 질환의 단계, 치실 자극의 정도, 필요한 치료 범위를 정할 수 없습니다.",
  "prepare": [
    "평소 쓰는 치실·치간칫솔 또는 제품 사진",
    "피가 나는 위치와 사용 시작 시점, 멎는 양상 메모",
    "복용약과 최근 잇몸 검사·스케일링 시기"
  ],
  "localHeading": "아산에서 잇몸 관리 상담을 준비한다면",
  "localAdvice": "아산에서 천안 불당동으로 방문하기 전 치실 사용 때 출혈이 나는 위치와 빈도를 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 잇몸 관리 도구를 가져와 사용법을 확인받고 검사와 치료 일정을 구분해 상의할 수 있습니다.",
  "related": [
    {
      "title": "스케일링과 이후 관리",
      "href": "/guide/scaling"
    },
    {
      "title": "치실과 치간칫솔을 선택할 때",
      "href": "/guide/compare/floss-vs-interdental-brush"
    },
    {
      "title": "크라운 옆에 음식이 반복해서 낄 때",
      "href": "/concerns/food-stuck-between-crown-and-tooth"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 잇몸 출혈의 원인과 상담 시점",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/bleeding-gums"
    },
    {
      "title": "미국치과의사협회 ADA · 부드러운 치실 사용과 치간 청소",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/flossing"
    },
    {
      "title": "미국치과의사협회 ADA · 잇몸 질환과 검사",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/gum-disease"
    },
    {
      "title": "미국치과의사협회 ADA · 구강세정기의 역할",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/water-flossers"
    }
  ],
  "updated": "2026-10-02",
  "publishedAt": "2026-10-02T09:00:00+09:00"
},
{
  "slug": "child-dental-sealant-came-off",
  "title": "아이 어금니에 해 준 실란트가 떨어진 것 같아요. 다시 하면 치아가 상하지 않나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "소아 충치 예방",
  "concern": "예방했는데 다시 치료해야 하나요",
  "description": "홍성에서 아이 어금니 실란트가 떨어진 듯해 걱정된다면, 재료 탈락과 치아 손상을 구분하고 보완·재적용 또는 충치 치료가 필요한 조건을 살펴봅니다.",
  "situation": "홍성에서 아이 어금니 홈 메우기를 했는데 하얗던 부분이 줄고 홈이 다시 보입니다. 예방하려고 한 치료가 오히려 치아를 약하게 한 건지, 다시 비용을 들여야 하는지 걱정됩니다.",
  "answer": "실란트는 어금니 씹는 면의 홈을 보호하는 재료로, 시간이 지나 상태를 확인하고 필요하면 보완하거나 다시 적용할 수 있습니다. 하얀 부분이 줄었다는 것만으로 치아가 상했다고 단정하지 않습니다. 재료가 남은 범위와 치아 표면·충치 여부를 확인한 뒤 다음 관리를 정합니다.",
  "checks": [
    "실란트를 한 날짜와 치아 위치, 보이는 변화와 통증 유무를 확인합니다.",
    "재료 탈락인지 치아 자체의 손상인지, 씹는 면에 충치가 있는지 평가합니다.",
    "아이의 충치 위험과 관리 상황, 다음 점검 시기를 함께 살펴봅니다."
  ],
  "choices": [
    {
      "condition": "재료 일부가 소실되고 치아 상태가 예방 관리에 적합한 경우",
      "option": "필요한 부분의 보완이나 재적용을 상의합니다.",
      "limit": "사진만 보고 모든 치아를 다시 해야 한다고 정하지 않습니다."
    },
    {
      "condition": "초기 충치 변화가 있지만 뚜렷한 구멍이 없는 경우",
      "option": "검사 결과에 따라 실란트 등 비수복적 관리를 검토합니다.",
      "limit": "초기 변화와 진행된 충치의 구분은 진료실에서 해야 합니다."
    },
    {
      "condition": "치아 손상이나 진행된 충치가 확인된 경우",
      "option": "단순 홈 메우기를 넘어 필요한 치료를 설명받습니다.",
      "limit": "실란트를 덧바르는 것만으로 모든 충치를 치료할 수는 없습니다."
    }
  ],
  "unknown": "집에서 보이는 색이나 홈의 모양만으로 재료가 얼마나 남았는지, 충치 깊이와 치료 범위를 결정할 수 없습니다.",
  "prepare": [
    "실란트 시기와 대상 치아를 알 수 있는 기록",
    "변화를 처음 본 시점과 아이가 말한 시림·씹기 불편",
    "기존 충치 치료와 평소 양치·간식 습관"
  ],
  "localHeading": "홍성에서 소아 충치 예방 상담을 준비한다면",
  "localAdvice": "홍성에서 천안 불당동으로 이동하기 전 아이 실란트 시기와 불편 유무를 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 소아 충치 예방 검사와 필요한 처치, 다음 점검을 나누어 문의하면 이동 계획을 세우기 좋습니다.",
  "related": [
    {
      "title": "충치 치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "새 어금니가 누렇고 부서지는 경우",
      "href": "/concerns/child-new-molar-yellow-and-crumbling"
    },
    {
      "title": "유치 충치를 치료해야 하는지 고민할 때",
      "href": "/concerns/baby-molar-cavity-treat-before-falling-out"
    }
  ],
  "sources": [
    {
      "title": "미국 CDC · 실란트의 예방 역할과 적용 부위",
      "href": "https://www.cdc.gov/oral-health/prevention/about-dental-sealants.html"
    },
    {
      "title": "미국치과의사협회 ADA · 실란트 점검과 재적용",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/sealants"
    },
    {
      "title": "미국소아치과학회 AAPD · 건전한 면과 비와동성 충치의 실란트 지침",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/pit_and_fissure_sealants/"
    }
  ],
  "updated": "2026-10-02",
  "publishedAt": "2026-10-02T09:00:00+09:00"
},
{
  "slug": "sleeping-with-dentures-afraid-to-remove",
  "title": "틀니를 빼면 입이 꺼져 보여요. 잘 때도 끼고 있으면 안 되나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "틀니 관리",
  "concern": "틀니를 빼는 모습이 신경 쓰여요",
  "description": "예산에서 틀니를 빼고 자는 것이 어색하고 불안하다면, 야간 분리의 이유와 발치 직후 예외, 세척·보관·탈착의 어려움을 상담하는 방법을 살펴봅니다.",
  "situation": "예산에서 틀니를 사용하고 있는데 빼면 입 주위가 꺼져 보여 가족 앞에서도 신경이 쓰입니다. 밤새 끼면 안 좋다는 말을 들었지만 없으면 허전하고, 아침에 다시 끼우기 어려울까 걱정됩니다.",
  "answer": "일반적인 탈착식 틀니는 담당 치과의 별도 지시가 없다면 잘 때 빼고 관리하는 것이 권장됩니다. 밤에도 계속 착용하면 잇몸 감염 등 문제가 생길 수 있습니다. 발치 직후 틀니처럼 일정 시간 착용하도록 지시받은 경우는 예외가 있으므로, 내 틀니의 종류와 현재 단계에 맞춰 안내받으세요.",
  "checks": [
    "스스로 빼는 틀니인지 고정 보철인지, 최근 발치나 새 장착이 있었는지 확인합니다.",
    "밤에 빼기 어려운 이유가 외모·불안인지 통증·손 조작 문제인지 나누어 듣습니다.",
    "잇몸과 남은 치아, 틀니의 맞음새 및 세척·보관 방법을 점검합니다."
  ],
  "choices": [
    {
      "condition": "일반 탈착식 틀니를 오래 착용 중인 경우",
      "option": "야간 분리와 세척·보관을 일상에 맞게 계획합니다.",
      "limit": "개별 지시가 있다면 적용 이유와 기간을 확인합니다."
    },
    {
      "condition": "발치 직후 즉시 틀니를 받은 경우",
      "option": "담당 치과가 지시한 초기 착용·분리 시점을 따릅니다.",
      "limit": "첫날 지시를 평생 밤마다 끼라는 의미로 확대하지 않습니다."
    },
    {
      "condition": "빼거나 다시 끼울 때 아프고 잘 안 되는 경우",
      "option": "탈착 방법과 틀니 상태를 진료실에서 확인합니다.",
      "limit": "집에서 갈거나 고리를 구부리고 억지로 당기지 않습니다."
    }
  ],
  "unknown": "입이 꺼져 보인다는 느낌만으로 틀니의 적합성, 잇몸 변화의 원인, 재제작 필요성을 판단할 수 없습니다.",
  "prepare": [
    "현재 틀니와 평소 쓰는 보관통·세정 제품 정보",
    "발치·장착 시기와 기존 야간 착용 지시",
    "빼고 끼울 때의 통증, 손 조작과 생활상의 어려움"
  ],
  "localHeading": "예산에서 틀니 관리 상담을 준비한다면",
  "localAdvice": "예산에서 천안 불당동으로 방문하기 전 밤에 틀니를 빼기 어려운 이유와 탈착 시 통증을 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 틀니 관리 안내와 적합성 검사, 필요한 조정 일정을 구분해 문의할 수 있습니다.",
  "related": [
    {
      "title": "틀니의 종류와 사용 관리",
      "href": "/guide/denture"
    },
    {
      "title": "틀니 치료 후 고민을 상담할 때",
      "href": "/guide/regret/denture"
    },
    {
      "title": "틀니를 끼면 같은 자리가 헐 때",
      "href": "/concerns/denture-sore-same-spot"
    }
  ],
  "sources": [
    {
      "title": "NHS · 틀니 야간 분리와 구강 관리",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 발치 직후 착용 예외와 틀니 세척·보관",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/dentures"
    }
  ],
  "updated": "2026-10-02",
  "publishedAt": "2026-10-02T09:00:00+09:00"
},
  {
    "slug": "deep-gum-treatment-after-recent-scaling",
    "title": "스케일링을 했는데 잇몸 속 치료를 또 하자고 해요. 같은 치료를 반복하는 건가요?",
    "region": "당진",
    "areaPath": "/area/dangjin",
    "topic": "잇몸 치료",
    "concern": "이미 치료했는데 또 해야 하나요",
    "description": "당진에서 최근 스케일링 후 추가 잇몸 치료를 권유받았다면, 이전 처치 범위와 치주 검사 결과를 비교하고 방문·비용·마취 계획을 확인하는 방법을 살펴봅니다.",
    "situation": "당진에서 시간을 내 스케일링을 받았는데 잇몸 안쪽을 몇 번 더 치료하자고 합니다. 깨끗하게 했다는 느낌인데 왜 다시 해야 하는지, 치료가 끝없이 이어질지 걱정됩니다.",
    "answer": "일상에서 스케일링이라고 부르는 처치와 잇몸 아래 치주질환을 치료하는 범위는 다를 수 있습니다. 최근 받았다는 사실만으로 추가 치료가 불필요하거나 반드시 필요하다고 정하지 않습니다. 이전에 어느 부위를 치료했는지와 현재 잇몸 주머니·출혈·뼈 상태를 함께 확인하세요.",
    "checks": [
      "이전 스케일링 날짜와 치료한 부위·범위를 확인합니다.",
      "잇몸 주머니 깊이, 출혈과 치아를 지지하는 뼈 상태를 설명받습니다.",
      "이번 처치의 목적과 부위, 마취 여부 및 재평가 계획을 구분합니다."
    ],
    "choices": [
      {
        "condition": "염증이 잇몸 표면에 머물고 기본 관리에 반응하는 경우",
        "option": "전문적인 청소와 일상 관리를 조정하며 확인합니다.",
        "limit": "검사 없이 깊은 치료가 필요 없다고 단정하지 않습니다."
      },
      {
        "condition": "잇몸 아래 치근면과 주머니에 치료할 문제가 있는 경우",
        "option": "비수술적 치주 치료의 범위와 순서를 상의합니다.",
        "limit": "방문 수나 치료비는 진단과 계획을 확인해야 합니다."
      },
      {
        "condition": "초기 치료 뒤에도 깊은 주머니와 염증이 남는 경우",
        "option": "재평가 결과에 따라 추가 치료나 전문 진료를 검토합니다.",
        "limit": "처음부터 모든 분에게 잇몸 수술을 정하는 것은 아닙니다."
      }
    ],
    "unknown": "스케일링이라는 이름과 영수증 금액만으로 이전 처치가 충분했는지, 이번 치료가 중복인지 판단할 수 없습니다.",
    "prepare": [
      "최근 스케일링 날짜와 가지고 있는 진료내역",
      "출혈·시림·음식 끼임의 위치와 변화",
      "복용약·당뇨 등 건강 상태와 방문 가능한 일정"
    ],
    "localHeading": "당진에서 잇몸 치료 상담을 준비한다면",
    "localAdvice": "당진에서 천안 불당동으로 이동하기 전에 최근 스케일링을 받은 날짜와 추가 치료 설명 중 궁금한 점을 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫 검사와 치료 범위, 이후 방문 및 재평가 일정을 나누어 상의할 수 있습니다.",
    "related": [
      {
        "title": "스케일링과 잇몸 관리",
        "href": "/guide/scaling"
      },
      {
        "title": "스케일링 뒤 치아 사이가 비어 보일 때",
        "href": "/concerns/gaps-between-teeth-after-scaling"
      },
      {
        "title": "앞니가 흔들려 잇몸 치료를 고민할 때",
        "href": "/concerns/loose-front-tooth-can-it-be-saved"
      }
    ],
    "sources": [
      {
        "title": "미국 국립치의학연구소 NIDCR · 치주질환 검사와 치료",
        "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
      },
      {
        "title": "미국치과의사협회 ADA · 잇몸 아래 청소와 치근면 치료",
        "href": "https://www.mouthhealthy.org/all-topics-a-z/scaling-and-root-planing"
      },
      {
        "title": "유럽치주학회 EFP · 단계별 잇몸 치료와 재평가",
        "href": "https://www.efp.org/for-patients/gum-diseases/gum-disease-treatment/"
      }
    ],
    "updated": "2026-10-03",
    "publishedAt": "2026-10-03T09:00:00+09:00"
  },
  {
    "slug": "toothache-returns-after-antibiotics",
    "title": "항생제를 먹으면 치통이 가라앉아요. 치료 없이 약으로 버틸 수는 없나요?",
    "region": "서산",
    "areaPath": "/area/seosan",
    "topic": "치통",
    "concern": "약이 들으면 치료를 미뤄도 될까요",
    "description": "서산에서 약을 먹는 동안 치통이 줄어 진료를 미루고 있다면, 증상 완화와 원인 치료의 차이, 항생제가 필요한 조건과 빠른 평가가 필요한 변화를 살펴봅니다.",
    "situation": "서산에서 어금니 통증 때문에 약을 처방받았습니다. 약을 먹으면 덜 아프지만 치료를 시작하자니 비용과 방문 일정이 부담돼, 다시 아플 때 약만 받아도 되는지 고민합니다.",
    "answer": "약을 먹고 덜 아프다는 사실만으로 치아의 원인이 해결됐다고 판단하지 않습니다. 치통은 모두 항생제가 필요한 것도 아니며, 감염 원인에 대한 치과 처치가 필요한 경우 약만 반복해서 대신할 수 없습니다. 처방받은 약은 지시에 따라 사용하고 재발·부기·발열을 알려 다음 진료를 정하세요.",
    "checks": [
      "처방약 이름과 복용 시점, 통증이 줄었다 다시 생긴 시점을 확인합니다.",
      "치아·잇몸 원인과 부기, 발열 등 감염 확산 징후를 평가합니다.",
      "약의 목적과 원인 치료, 재평가 및 빠른 연락 기준을 나눠 설명받습니다."
    ],
    "choices": [
      {
        "condition": "치아 내부나 뿌리 주변 원인에 대한 처치가 필요한 경우",
        "option": "검사에 따라 신경치료·배농 등 적절한 치과 치료를 계획합니다.",
        "limit": "약에 대한 반응만으로 치료 종류나 발치를 정하지 않습니다."
      },
      {
        "condition": "전신 증상이나 건강 상태 때문에 항생제가 필요한 경우",
        "option": "진료자가 약과 처치 및 재평가 시점을 함께 정합니다.",
        "limit": "항생제를 모든 치통에 쓰거나 필요할 때도 피하라는 뜻은 아닙니다."
      },
      {
        "condition": "호흡·삼킴 어려움 등 위험 신호가 있는 경우",
        "option": "119 또는 가까운 응급실을 통해 즉시 평가받습니다.",
        "limit": "원래 치과 예약이나 약 효과를 기다리지 않습니다."
      }
    ],
    "unknown": "약을 먹고 좋아졌는지 여부만으로 원인 치아, 감염 범위, 치료 없이 기다릴 수 있는 기간을 확정할 수 없습니다.",
    "prepare": [
      "처방전·약 봉투 또는 복용약 이름을 알 수 있는 사진",
      "복용 전후 통증과 부기·발열 변화 기록",
      "알레르기·기저질환·임신 여부와 다른 복용약 정보"
    ],
    "localHeading": "서산에서 반복되는 치통 상담을 준비한다면",
    "localAdvice": "서산에서 천안 불당동 방문을 계획할 때 약 복용 뒤 다시 아픈지와 얼굴 부기·발열 유무를 먼저 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 호흡·삼킴 어려움 등 응급 증상은 먼 이동이나 예약을 기다리지 말고 가까운 응급의료를 이용하세요.",
    "related": [
      {
        "title": "신경치료 과정과 확인할 점",
        "href": "/guide/root-canal"
      },
      {
        "title": "아프지 않아도 신경치료를 권유받았을 때",
        "href": "/concerns/root-canal-recommended-without-toothache"
      },
      {
        "title": "잇몸 뾰루지가 반복될 때",
        "href": "/concerns/gum-pimple-keeps-coming-back-without-pain"
      }
    ],
    "sources": [
      {
        "title": "미국치과의사협회 ADA · 치성 통증·감염과 항생제 적정 사용",
        "href": "https://www.ada.org/resources/ada-library/oral-health-topics/antibiotic-stewardship"
      },
      {
        "title": "미국 CDC · 항생제 복용 원칙과 부작용 상담",
        "href": "https://www.cdc.gov/antibiotic-use/about/"
      },
      {
        "title": "NHS · 치성 농양의 치료와 응급 증상",
        "href": "https://www.nhs.uk/conditions/dental-abscess/"
      },
      {
        "title": "NHS · 약물 관련 심한 알레르기와 응급 증상",
        "href": "https://www.nhs.uk/conditions/anaphylaxis/"
      }
    ],
    "updated": "2026-10-03",
    "publishedAt": "2026-10-03T09:00:00+09:00"
  },
  {
    "slug": "white-marks-around-orthodontic-brackets",
    "title": "교정장치 주변에 하얀 자국이 보여요. 가지런해져도 얼룩이 남는 건가요?",
    "region": "천안",
    "areaPath": "/area/cheonan",
    "topic": "교정",
    "concern": "교정이 끝나도 웃기 어려울까 봐 걱정돼요",
    "description": "천안에서 교정 브라켓 주변의 흰 자국 때문에 걱정된다면, 치아 표면 변화와 초기 충치를 확인하고 교정·예방 관리 계획을 함께 상의하는 방법을 살펴봅니다.",
    "situation": "천안에서 고정식 교정장치를 사용 중인데 앞니 브라켓 주변에 하얀 테두리 같은 자국이 보입니다. 양치가 부족했던 탓인지 자책되고, 교정이 끝난 뒤 앞니를 깎아야 할까 걱정됩니다.",
    "answer": "교정장치 주변의 흰 자국은 치아 표면의 무기질이 빠져나간 초기 충치 변화일 수 있지만 사진이나 색만으로 단정할 수 없습니다. 담당 치과에서 이전 사진과 현재 표면 상태를 확인하세요. 진행을 막는 관리와 남은 색 차이를 다루는 계획은 구분하며, 모든 자국을 곧바로 깎거나 덮는 것은 아닙니다.",
    "checks": [
      "흰 자국을 처음 본 시점과 교정 전 사진을 비교합니다.",
      "치아 표면 손상·충치 진행 여부와 장치 주변 청소 상태를 살핍니다.",
      "불소 사용·식사 간격·장치 관리와 확인 시점을 함께 정합니다."
    ],
    "choices": [
      {
        "condition": "표면이 유지된 초기 충치 변화로 평가되는 경우",
        "option": "불소와 구강위생·식습관 등 비수복적 관리 가능성을 상의합니다.",
        "limit": "진행 억제와 흰색의 완전한 소실은 같은 결과가 아닙니다."
      },
      {
        "condition": "구멍이나 진행된 손상이 확인되는 경우",
        "option": "치아 상태에 맞는 치료와 교정 일정 조정을 검토합니다.",
        "limit": "장치를 임의로 떼거나 글만 보고 치료법을 선택하지 않습니다."
      },
      {
        "condition": "건강 상태를 안정시킨 뒤 색 차이가 고민으로 남는 경우",
        "option": "표면 상태에 맞는 외관 개선의 선택과 한계를 설명받습니다.",
        "limit": "곧바로 미백·삭제·크라운을 정하거나 얼룩 제거를 보장하지 않습니다."
      }
    ],
    "unknown": "집에서 찍은 사진만으로 초기 충치인지, 진행이 멈췄는지, 자국이 얼마나 남을지 판단할 수 없습니다.",
    "prepare": [
      "교정 시작 전 또는 변화 전 사진이 있다면 준비",
      "평소 칫솔·치간칫솔·치약 정보와 관리가 어려운 부위",
      "간식·음료를 먹는 시간과 최근 시림·통증 여부"
    ],
    "localHeading": "천안에서 교정 중 치아 표면 상담을 준비한다면",
    "localAdvice": "천안에서 상담을 예약할 때 현재 교정 중이라는 점과 흰 자국이 보이는 위치를 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 기존 교정 담당 치과의 계획과 자료를 함께 확인하고, 장치 조정과 치아 표면 평가의 역할을 구분해 상의하세요.",
    "related": [
      {
        "title": "교정 치료와 관리 가이드",
        "href": "/guide/orthodontics"
      },
      {
        "title": "충치 치료를 결정하기 전",
        "href": "/guide/regret/cavity"
      },
      {
        "title": "미백 뒤 시림이 생겼을 때",
        "href": "/concerns/sensitive-teeth-after-whitening"
      }
    ],
    "sources": [
      {
        "title": "미국 국립치의학연구소 NIDCR · 흰 자국과 초기 충치의 진행",
        "href": "https://www.nidcr.nih.gov/health-info/tooth-decay/more-info/tooth-decay-process"
      },
      {
        "title": "NHS · 고정식 교정장치 관리와 정기 검사",
        "href": "https://www.nhs.uk/tests-and-treatments/braces/"
      },
      {
        "title": "South Tees Hospitals NHS · 교정 중 백색 변화와 충치 위험",
        "href": "https://www.southtees.nhs.uk/services/orthodontics/frequently-asked-questions/"
      }
    ],
    "updated": "2026-10-03",
    "publishedAt": "2026-10-03T09:00:00+09:00"
  },
  {
    "slug": "old-amalgam-filling-mercury-removal-worry",
    "title": "오래된 아말감에 수은이 있다는데, 안 아파도 전부 바꿔야 하나요?",
    "region": "아산",
    "areaPath": "/area/asan",
    "topic": "충전물",
    "concern": "그동안 몸에 해로운 것을 두고 산 건가요",
    "description": "아산에서 오래된 은색 충전물의 수은 때문에 불안하다면, 아말감 상태와 교체 이유를 확인하고 새 재료 선택과 정상 충전물 제거를 구분하는 상담 방법을 살펴봅니다.",
    "situation": "아산에서 오래전 어금니를 은색 재료로 메운 뒤 잘 지냈는데 수은 관련 영상을 보고 불안해졌습니다. 여러 개를 한꺼번에 바꾸면 비용도 크고 멀쩡한 치아를 더 깎을까 걱정됩니다.",
    "answer": "FDA는 충전물이 온전하고 아래에 충치가 없다면 질병 예방만을 이유로 아말감을 제거하는 것을 권하지 않습니다. 제거할 때 건강한 치아가 더 손실되거나 일시적으로 수은 증기 노출이 늘 수 있기 때문입니다. 파손·충치·확인된 알레르기 등 개별 사유와 건강 상태를 살펴 교체 필요성을 상담하세요.",
    "checks": [
      "은색 충전물이 아말감인지와 현재 파손·충치 여부를 확인합니다.",
      "교체 이유가 치아 문제, 재료에 대한 우려, 외관 중 무엇인지 나눕니다.",
      "임신·수유·신장/신경 질환·확인된 재료 알레르기 등 건강 이력을 전달합니다."
    ],
    "choices": [
      {
        "condition": "기존 충전물이 온전하고 추가 충치가 확인되지 않는 경우",
        "option": "일률적 제거보다 상태를 기록하고 정기적으로 점검합니다.",
        "limit": "아프지 않다는 느낌만으로 온전하다고 판단하지 않습니다."
      },
      {
        "condition": "충전물 파손이나 충치 등 치과적 문제가 확인된 경우",
        "option": "보존할 치아와 필요한 수복 범위에 맞춰 치료를 비교합니다.",
        "limit": "모든 은색 충전물을 같은 방법으로 한꺼번에 교체하지 않습니다."
      },
      {
        "condition": "특정 건강 상태나 재료 알레르기가 우려되는 경우",
        "option": "치과 및 필요한 경우 담당 의사와 개별 위험·이점을 상의합니다.",
        "limit": "새 아말감 사용을 피하라는 권고와 정상 충전물 제거 권고는 다릅니다."
      }
    ],
    "unknown": "색이나 사용 기간, 막연한 피로감만으로 충전물 상태 또는 수은으로 인한 건강 문제를 진단할 수 없습니다.",
    "prepare": [
      "기존 충전 시기나 진료 기록을 알고 있다면 준비",
      "치아 불편의 위치와 파손·음식 끼임 변화",
      "알레르기 검사 또는 관련 질환·복용약 자료"
    ],
    "localHeading": "아산에서 오래된 충전물 상담을 준비한다면",
    "localAdvice": "아산에서 천안 불당동으로 방문하기 전 충전물의 불편과 수은에 대한 걱정 중 무엇이 상담 이유인지 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 치아별 점검과 치료 필요성, 재료 선택 및 방문 계획을 구분해 상의할 수 있습니다.",
    "related": [
      {
        "title": "충치 치료 전 확인할 점",
        "href": "/guide/regret/cavity"
      },
      {
        "title": "레진과 인레이 치료 범위 비교",
        "href": "/guide/compare/resin-vs-inlay"
      },
      {
        "title": "충전물 가장자리만 깨졌을 때",
        "href": "/concerns/chipped-filling-repair-or-replace"
      }
    ],
    "sources": [
      {
        "title": "미국 FDA · 아말감의 위험 평가와 기존 충전물 제거 안내",
        "href": "https://www.fda.gov/medical-devices/dental-amalgam-fillings/information-patients-about-dental-amalgam-fillings"
      },
      {
        "title": "미국 FDA · 새 아말감 선택과 기존 충전물에 대한 권고 구분",
        "href": "https://www.fda.gov/medical-devices/dental-amalgam-fillings/dental-amalgam-fillings-recommendations-graphics"
      },
      {
        "title": "미국 FDA · 충치 수복 재료의 선택",
        "href": "https://www.fda.gov/medical-devices/dental-amalgam-fillings/treatment-options-dental-caries"
      }
    ],
    "updated": "2026-10-03",
    "publishedAt": "2026-10-03T09:00:00+09:00"
  },
{
  "slug": "dental-anesthesia-while-breastfeeding",
  "title": "수유 중인데 치통이 심해요. 마취하면 모유를 버려야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "치과 마취",
  "concern": "아이에게 영향이 갈까 두려워요",
  "description": "홍성에서 수유 중 치통으로 치과 방문을 망설일 때, 국소마취와 다른 약을 구분하고 수유·돌봄 일정을 상담하는 방법을 정리합니다.",
  "situation": "홍성에서 아기를 돌보며 모유 수유를 하고 있습니다. 치통으로 잠을 못 자지만 마취약이 아기에게 갈까 걱정되고, 유축해 둔 모유도 넉넉하지 않아 치료를 미루고 있습니다.",
  "answer": "수유 중이라는 이유만으로 필요한 치과 치료와 국소마취를 모두 미룰 필요는 없습니다. 리도카인에 대한 LactMed 안내는 일반적으로 수유를 중단하거나 모유를 버리는 특별한 조치가 필요하지 않다고 설명합니다. 다만 실제 마취제·함께 쓰는 약·진정 여부와 아기 상태를 확인해 개별 안내를 받으세요.",
  "checks": [
    "수유 중임을 예약과 진료 때 알리고 아기 나이, 미숙아 출생이나 황달 이력을 전달합니다.",
    "국소마취만 하는지, 진정제와 치료 후 약도 쓰는지 구분합니다.",
    "통증 시작 시점과 부기, 복용 중인 약 및 알레르기 정보를 정리합니다."
  ],
  "choices": [
    {
      "condition": "일반적인 치과 국소마취가 필요한 경우",
      "option": "사용할 약을 확인하고 수유를 이어 가면서 치료할 수 있는지 상담합니다.",
      "limit": "리도카인의 안내를 모든 약이나 진정치료에 그대로 적용하지 않습니다."
    },
    {
      "condition": "진정치료나 추가 약이 필요한 경우",
      "option": "약별 수유 안내와 치료 당일 아기 돌봄·귀가 계획을 함께 확인합니다.",
      "limit": "진료 내용이 정해지기 전에 수유 재개 시각을 일괄 약속할 수 없습니다."
    }
  ],
  "unknown": "수유 중이라고 임의로 처방약을 끊거나, 통증을 참으려고 마취를 거부하지 마세요. 특정 약에 대한 설명을 받았다면 약 이름과 권고 이유를 확인하세요.",
  "prepare": [
    "아기 나이·출생 관련 의료 정보 중 약 선택에 필요한 내용",
    "현재 복용약과 이미 먹은 진통제 이름 또는 약 봉투",
    "치통 경과와 치료 당일 돌봄을 도와줄 수 있는 시간"
  ],
  "localHeading": "홍성에서 수유 중 치과 마취 상담을 준비한다면",
  "localAdvice": "홍성에서 이동하면서 수유 간격과 돌봄까지 맞춰야 한다면 예약 시 가능한 체류 시간과 동행 여부를 알려주세요. 첫 방문 평가와 실제 치료 시간이 같은지는 확인이 필요합니다. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 이동 준비 때문에 심해지는 통증의 평가를 미루지 마세요.",
  "related": [
    {
      "title": "치과 상담을 준비하는 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "마취를 해도 아팠던 기억이 무서울 때",
      "href": "/concerns/root-canal-fear-after-pain-despite-anesthesia"
    }
  ],
  "sources": [
    {
      "title": "미국 NIH LactMed · 리도카인과 수유",
      "href": "https://www.ncbi.nlm.nih.gov/sites/books/NBK501230/"
    },
    {
      "title": "영국 NHS · 수유 중 약과 치과 국소마취",
      "href": "https://www.nhs.uk/baby/breastfeeding-and-bottle-feeding/breastfeeding-and-lifestyle/medicines/"
    },
    {
      "title": "영국 NHS · 치과 응급 진료와 전신·얼굴 손상 시 도움",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    }
  ],
  "updated": "2026-10-04",
  "publishedAt": "2026-10-04T09:00:00+09:00"
},
{
  "slug": "permanent-tooth-knocked-out-in-accident",
  "title": "넘어져 영구치가 통째로 빠졌어요. 다시 살릴 수 있나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "치아 외상",
  "concern": "갑자기 앞니를 잃을까 두려워요",
  "description": "예산에서 사고로 영구치가 통째로 빠졌을 때, 즉시 진료를 연결하고 치아를 다루는 방법과 유치와의 차이, 이후 확인할 과정을 안내합니다.",
  "situation": "예산에서 넘어지거나 운동하다가 앞니가 통째로 빠졌습니다. 손에 든 치아를 씻어야 할지, 다시 넣어야 할지 모르겠고 앞니가 영영 없어질까 두렵습니다.",
  "answer": "영구치가 통째로 빠진 경우에는 기다리지 말고 즉시 가까운 치과에 연락해 응급 평가를 받으세요. 치아는 뿌리가 아닌 머리 부분을 잡고 마르지 않게 보관합니다. 다시 넣기 어렵다면 우유나 전용 치아 보존액에 담아 함께 가져가세요. 유치는 다시 넣지 않습니다. 의식 저하·호흡 문제·심한 얼굴 손상이 있으면 119 등 응급의료가 먼저입니다.",
  "checks": [
    "영구치인지 유치인지, 빠진 시각과 이후 건조했던 시간을 알립니다.",
    "뿌리를 만지거나 문질러 닦지 말고 현재 보관한 방법을 전달합니다.",
    "머리·얼굴 손상과 의식·호흡 문제를 먼저 확인해 응급의료 연결이 필요한지 판단합니다."
  ],
  "choices": [
    {
      "condition": "영구치가 빠졌고 의식이 명료한 경우",
      "option": "즉시 응급 치과와 연결하고 치아를 마르지 않게 보호합니다.",
      "limit": "아이이거나 삼킬 위험이 있으면 입안에 보관하지 마세요. 억지로 밀어 넣지 않습니다."
    },
    {
      "condition": "유치가 빠졌거나 구분이 안 되는 경우",
      "option": "유치는 재삽입하지 않고, 구분이 안 되면 치아를 보관해 즉시 진료자에게 문의합니다.",
      "limit": "크기나 아이 나이만으로 영구치라고 확신하지 마세요."
    }
  ],
  "unknown": "빠진 시간, 치아 뿌리의 발달과 손상, 보관 상태 등을 평가해야 합니다. 시간이 지났다는 이유로 버리지 말고, 다시 심는 처치가 가능해도 장기 유지가 보장되는 것은 아닙니다.",
  "prepare": [
    "빠진 치아와 담아 둔 용기",
    "사고 시각·건조 시간·보관액을 아는 범위에서 기록",
    "다친 상황과 현재 복용약·알레르기 정보"
  ],
  "localHeading": "예산에서 치아 외상 직후 진료를 찾는다면",
  "localAdvice": "예산에서 영구치가 빠졌다면 특정 병원의 예약이나 장거리 이동을 기다리지 말고 가장 빨리 응급 평가를 받을 수 있는 가까운 치과에 먼저 연락하세요. 서울비디치과의 진료 장소는 천안 불당동이며 즉시 처치 가능 여부는 확인해야 합니다. 심한 전신·얼굴 손상은 119 등 응급의료 안내를 우선하세요.",
  "related": [
    {
      "title": "치료 결정을 앞두고 확인할 질문",
      "href": "/guide/regret"
    },
    {
      "title": "앞니 조각이 깨졌지만 통증이 없을 때",
      "href": "/concerns/chipped-front-tooth-without-pain"
    }
  ],
  "sources": [
    {
      "title": "영국 NHS · 빠진 치아의 응급 대처와 유치 주의",
      "href": "https://www.nhs.uk/conditions/knocked-out-tooth/"
    },
    {
      "title": "미국근관치료학회 AAE · 빠진 영구치의 보존과 즉시 진료",
      "href": "https://www.aae.org/patients/dental-symptoms/knocked-out-teeth/"
    },
    {
      "title": "미국근관치료학회 AAE · 치아 외상 평가와 경과 확인",
      "href": "https://www.aae.org/patients/dental-symptoms/traumatic-dental-injuries/"
    },
    {
      "title": "영국 NHS · 치과 응급 진료와 전신·얼굴 손상 시 도움",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    }
  ],
  "updated": "2026-10-04",
  "publishedAt": "2026-10-04T09:00:00+09:00"
},
{
  "slug": "adult-repeat-cavities-fluoride-treatment",
  "title": "충치가 자꾸 생기는데, 어른도 불소를 발라야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "충치 예방",
  "concern": "열심히 관리해도 또 치료하게 돼요",
  "description": "당진에서 성인의 반복 충치로 불소 도포를 권유받았을 때, 개인 위험 평가와 치약·전문가 도포의 차이, 치료가 필요한 충치와의 구분을 안내합니다.",
  "situation": "당진에서 정기검진을 받을 때마다 다른 치아에 충치가 있다고 듣습니다. 양치도 열심히 하는데 어른에게 불소를 바르자는 설명을 들으니 필요한 예방인지 추가 치료인지 헷갈립니다.",
  "answer": "불소를 이용한 충치 예방은 어린이에게만 해당하지 않습니다. 성인도 충치 위험이 높다면 전문가 도포나 처방 불소 제품을 검토할 수 있습니다. 최근 충치, 입마름, 뿌리 노출과 생활습관을 평가해 방법을 정하며, 이미 구멍이 생긴 충치를 불소만으로 모두 메우거나 해결할 수는 없습니다.",
  "checks": [
    "새 충치가 생긴 시기와 위치, 과거 치료 주변인지 확인합니다.",
    "입마름·복용약·노출된 뿌리와 간식·음료를 먹는 빈도를 함께 상담합니다.",
    "현재 치약과 구강세정제, 도포를 권유한 이유를 기록합니다."
  ],
  "choices": [
    {
      "condition": "충치 위험이 높고 추가 예방이 필요한 경우",
      "option": "치과에서 불소 도포 또는 개인에게 맞는 처방 제품을 검토합니다.",
      "limit": "제품과 사용 간격을 모든 성인에게 같은 방식으로 정하지 않습니다."
    },
    {
      "condition": "구멍이 생기기 전 초기 변화로 평가된 경우",
      "option": "불소와 일상 관리, 경과 확인으로 관리할 수 있는지 살펴봅니다.",
      "limit": "색깔만 보고 초기 충치라고 자가 판단하지 않습니다."
    },
    {
      "condition": "구멍이나 수복이 필요한 손상이 확인된 경우",
      "option": "필요한 치료와 이후 새 충치를 줄이는 예방 계획을 나눠 설명받습니다.",
      "limit": "예방 도포가 이미 손상된 치아의 수복을 모두 대신하지 않습니다."
    }
  ],
  "unknown": "충치가 생겼다는 사실만으로 양치를 게을리했다고 단정할 수 없습니다. 어떤 치아가 치료 대상이고 어느 곳을 예방·관찰할지 구분해 설명받으세요.",
  "prepare": [
    "최근 충치 치료 시기와 기존 검사 자료가 있다면 사본",
    "평소 치약·구강세정제 제품 정보",
    "입마름과 약 복용, 업무 중 간식·음료 습관"
  ],
  "localHeading": "당진에서 충치 예방 상담을 준비한다면",
  "localAdvice": "당진에서 방문할 때 최근 치료 내역과 사용 제품을 알려 예방 상담 범위를 확인하세요. 매번 도포만 받으러 오기 부담스럽다면 평소 집에서 할 관리와 재평가 일정을 함께 상의할 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 도포 여부와 간격은 검사 결과에 따라 정합니다.",
  "related": [
    {
      "title": "치과 선택과 상담 준비",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "입이 마른 뒤 충치가 늘었다면",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    },
    {
      "title": "잇몸이 내려가 치아 뿌리가 보인다면",
      "href": "/concerns/receding-gums-exposed-roots-brushing-blame"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 국소 불소와 충치 위험별 적용",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/fluoride-topical-and-systemic-supplements"
    },
    {
      "title": "미국 NIDCR · 충치의 진행·예방과 초기 병소 관리",
      "href": "https://www.nidcr.nih.gov/health-info/tooth-decay"
    },
    {
      "title": "미국치과의사협회 MouthHealthy · 성인의 불소 치약과 전문가 도포",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/fluoride/"
    }
  ],
  "updated": "2026-10-04",
  "publishedAt": "2026-10-04T09:00:00+09:00"
},
{
  "slug": "dental-ct-after-recent-panoramic-xray",
  "title": "얼마 전에 엑스레이를 찍었는데 CT를 또 찍자고 해요. 꼭 필요한가요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "치과 CT",
  "concern": "검사가 겹치고 방사선이 걱정돼요",
  "description": "서산에서 최근 치과 엑스레이 이후 CBCT 촬영을 권유받았을 때, 검사 목적과 기존 영상 활용, 촬영 범위 및 설명받을 질문을 정리합니다.",
  "situation": "서산에서 치과 상담을 받고 파노라마 사진을 찍었습니다. 다른 진료 계획을 상담하는 중 CT가 더 필요하다는 설명을 들어, 같은 검사를 반복하는 것인지 방사선과 비용이 걱정됩니다.",
  "answer": "일반 치과 엑스레이와 치과용 콘빔 CT는 제공하는 정보가 다르지만, CT가 항상 필요한 것은 아닙니다. 기존 영상으로 답하기 어려운 구체적인 진료 질문이 있는지, CT 결과가 치료 계획을 어떻게 바꾸는지 설명받으세요. 최근 영상을 전달해 중복을 줄이고, 필요한 범위와 촬영 조건을 확인할 수 있습니다.",
  "checks": [
    "기존 검사 종류·촬영 날짜·부위를 정리하고 원본 영상 전달 방법을 문의합니다.",
    "이번 CT로 추가 확인하려는 구조와 치료 결정에 미치는 영향을 묻습니다.",
    "임신 가능성이나 어린이 검사 여부, 촬영 중 자세 유지의 어려움을 미리 알립니다."
  ],
  "choices": [
    {
      "condition": "기존 영상으로 필요한 판단을 할 수 있는 경우",
      "option": "추가 CT 없이 평가할 수 있는지 확인합니다.",
      "limit": "영상의 날짜뿐 아니라 촬영 범위와 질도 확인해야 합니다."
    },
    {
      "condition": "일반 영상만으로 필요한 정보를 얻기 어려운 경우",
      "option": "진료 목적에 맞춘 CT의 이점과 위험을 비교합니다.",
      "limit": "CT를 찍는다고 모든 통증 원인이나 치료 결과를 확정하는 것은 아닙니다."
    }
  ],
  "unknown": "촬영 횟수 하나나 “정밀검사”라는 말만으로 필요 여부를 결정할 수 없습니다. 다른 병원에서 촬영했다는 사실만으로 재촬영이 당연한 것도 아니며, 최근 사진이 있다는 이유로 언제나 추가 검사가 불필요한 것도 아닙니다.",
  "prepare": [
    "최근 치과 영상의 날짜·검사 종류·판독 또는 설명 내용",
    "영상 원본을 받을 수 있는지와 전달 방법",
    "현재 증상, 이전 치료계획, 검사에서 가장 걱정되는 점"
  ],
  "localHeading": "서산에서 치과 CT 상담을 위해 이동하기 전",
  "localAdvice": "서산에서 천안으로 방문하기 전에 보유 영상을 어떤 형식으로 전달할지 문의하세요. 자료를 가져와도 필요한 정보가 부족하면 추가 검사가 논의될 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫 상담과 촬영 가능 범위·비용은 예약과 진찰 과정에서 개별 확인하세요.",
  "related": [
    {
      "title": "치과 선택 전 설명받을 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "임플란트 진료 과정 알아보기",
      "href": "/guide/implant"
    },
    {
      "title": "엑스레이는 괜찮은데 어금니가 불편할 때",
      "href": "/concerns/molar-discomfort-normal-xray"
    }
  ],
  "sources": [
    {
      "title": "미국 FDA · 치과용 콘빔 CT의 필요성·방사선 최적화·중복 촬영 검토",
      "href": "https://www.fda.gov/radiation-emitting-products/medical-x-ray-imaging/dental-cone-beam-computed-tomography"
    },
    {
      "title": "ACR·RSNA RadiologyInfo · 치과용 콘빔 CT의 용도와 한계",
      "href": "https://www.radiologyinfo.org/en/info/dentalconect"
    }
  ],
  "updated": "2026-10-04",
  "publishedAt": "2026-10-04T09:00:00+09:00"
},
{
  "slug": "apicoectomy-after-root-canal-save-tooth",
  "title": "신경치료한 치아의 뿌리 끝을 수술하자는데, 그냥 다시 치료하면 안 되나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "신경치료",
  "concern": "다시 치료받아도 치아를 잃을까 봐 두려울 때",
  "description": "신경치료 뒤 치근단 수술을 제안받아 망설이는 천안 환자분을 위한 안내. 재신경치료와 뿌리 끝 수술의 차이, 치아 보존 조건과 수술 후 확인할 일을 정리합니다.",
  "situation": "천안에서 신경치료와 크라운까지 마쳤는데 뿌리 끝을 수술하자는 설명을 들은 상황입니다. 이미 시간과 비용을 들였는데 다시 잇몸을 열어야 한다니, 치아를 살리는 시도인지 발치를 미루는 것뿐인지 판단하기 어렵습니다.",
  "answer": "치근단 수술은 잇몸 쪽에서 뿌리 끝과 주변 병소에 접근하는 치료입니다. 치아 안으로 다시 들어가는 재신경치료가 가능한지, 치아 자체를 유지할 조건이 남아 있는지부터 함께 평가해야 합니다. 수술 권유만으로 발치가 확정된 것도, 수술하면 반드시 보존되는 것도 아닙니다.",
  "checks": [
    "처음 신경치료와 보철을 마친 시점, 이후 통증·붓기·고름의 경과",
    "기존 영상과 현재 소견을 비교한 이유, 치아 안쪽으로 다시 접근하기 어려운 부분",
    "치아 균열 가능성, 남은 치질과 잇몸·지지뼈 상태, 수술 부위 주변 구조",
    "재신경치료·수술·발치 각각의 목표와 한계, 치료 뒤 다시 평가할 일정"
  ],
  "choices": [
    {
      "condition": "치아 안쪽에 다시 접근해 원인을 다룰 수 있다면",
      "option": "비수술적 재신경치료의 가능성과 필요한 보철 처치를 상담합니다.",
      "limit": "크라운이나 기둥을 다뤄야 할 수 있어 치아 손상 위험과 재수복 범위를 함께 확인해야 합니다."
    },
    {
      "condition": "일반적인 재접근이 어렵거나 치료 뒤 뿌리 끝 문제가 지속된다면",
      "option": "치근단 수술로 접근할 이유와 기대하는 이득을 검토합니다.",
      "limit": "모든 치아에 적용되는 방법은 아니며 위치와 주변 구조에 따라 수술 부담이 달라집니다."
    },
    {
      "condition": "치아를 지탱하거나 복원할 조건이 좋지 않다면",
      "option": "보존 시도의 한계와 발치 후 대안을 비교해 설명받습니다.",
      "limit": "뿌리 끝만 치료해도 해결되지 않는 문제가 있는지 확인해야 하며 사진 한 장으로 확정할 수 없습니다."
    }
  ],
  "unknown": "이 글로 수술 적합성, 성공 가능성, 크라운 유지 여부나 정확한 치료비를 판단할 수 없습니다. 같은 이름의 수술이라도 원인과 치아 상태가 달라 진찰과 영상, 이전 치료 기록을 함께 봐야 합니다.",
  "prepare": [
    "이전 치과의 영상·신경치료·보철 기록과 수술 권유 내용을 요청하기",
    "복용약·알레르기·전신질환 및 이전 마취 경험을 정리하기",
    "남기고 싶은 치아의 이유와 비용·휴가·식사에서 가장 부담되는 점을 적기"
  ],
  "localHeading": "천안에서 신경치료 다음 단계를 결정하기 전에",
  "localAdvice": "천안 안에서도 직장과 돌봄 일정 때문에 여러 번 내원하기 어려울 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예약할 때 뿌리 끝 수술을 권유받았다고 알리고 기존 자료 전달과 보존 가능성 상담 범위를 확인하세요. 첫날 검사와 설명, 이후 치료·경과 확인을 나누어 계획하며 당일 수술 가능 여부를 미리 단정하지 않습니다.",
  "related": [
    {
      "title": "신경치료 진료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "신경치료와 임플란트 선택을 비교할 때",
      "href": "/guide/compare/root-canal-vs-implant"
    },
    {
      "title": "오래전 신경치료한 치아가 다시 아플 때",
      "href": "/concerns/root-canal-pain-years-later"
    }
  ],
  "sources": [
    {
      "title": "AAE · 치근단 수술의 목적과 접근",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-surgery/"
    },
    {
      "title": "AAE · 재신경치료를 검토하는 이유와 과정",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/"
    },
    {
      "title": "Leeds Teaching Hospitals NHS · 치근단 수술과 대안",
      "href": "https://www.leedsth.nhs.uk/patients/resources/apical-surgery/"
    }
  ],
  "updated": "2026-10-05",
  "publishedAt": "2026-10-05T09:00:00+09:00"
},
{
  "slug": "wisdom-tooth-coronectomy-leaving-roots",
  "title": "사랑니 뿌리를 남겨 두자는데, 덜 빼는 치료여도 괜찮나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "사랑니",
  "concern": "뿌리를 남기면 나중에 더 큰 문제가 생길까 걱정될 때",
  "description": "아래 사랑니의 뿌리를 남기는 치관절제술을 제안받은 아산 환자분을 위한 안내. 신경과 뿌리의 관계, 적용 조건, 추적 확인과 추가 수술 가능성을 차근히 살펴봅니다.",
  "situation": "아산에서 아래 사랑니를 상담하다가 신경과 가깝다며 뿌리는 두고 머리 부분만 제거하자는 설명을 들었습니다. 덜 빼면 위험이 줄어든다는데, 남아 있는 뿌리가 나중에 곪거나 다시 수술해야 할까 봐 마음이 놓이지 않습니다.",
  "answer": "치관절제술은 일부 아래 사랑니에서 신경 손상 위험을 줄이기 위해 치관을 제거하고 뿌리를 의도적으로 남기는 선택입니다. 모든 사랑니에 맞는 방법은 아니며 뿌리의 건강 상태와 신경의 위치 등을 평가합니다. 남긴 뿌리의 변화와 추후 처치 가능성까지 설명받아야 합니다.",
  "checks": [
    "사랑니 치료가 필요한 이유와 지금까지 통증·붓기가 반복된 양상",
    "아래턱 감각신경과 뿌리의 관계, 기존 영상으로 확인되는 부분과 추가 검사 목적",
    "충치·뿌리 주변 감염·치아 움직임 등 뿌리를 남길 수 있는 조건",
    "수술 중 계획이 바뀔 가능성, 수술 후 감각 확인과 추적 진찰 계획"
  ],
  "choices": [
    {
      "condition": "치료가 필요하고 뿌리가 감각신경에 매우 가까우며 남길 조건에 맞는다면",
      "option": "치관절제술과 완전 발치의 이득·위험을 비교합니다.",
      "limit": "신경 손상 위험을 줄이는 목적이지 통증이나 합병증을 없애는 보장은 아닙니다."
    },
    {
      "condition": "뿌리 자체의 감염이나 움직임 등 남기기 어려운 소견이 있다면",
      "option": "완전 발치 등 다른 접근이 필요한 이유를 설명받습니다.",
      "limit": "신경과 가깝다는 한 가지 정보만으로 치관절제술을 선택할 수는 없습니다."
    },
    {
      "condition": "현재 수술이 꼭 필요한지부터 불확실하다면",
      "option": "증상·병변과 주변 치아 상태를 확인하고 관찰 가능성을 상담합니다.",
      "limit": "관찰을 택하더라도 확인 일정과 상태가 달라졌을 때의 대응이 필요합니다."
    }
  ],
  "unknown": "입안 사진이나 파노라마 설명 한 문장만으로 어떤 수술이 더 적절한지 결정할 수 없습니다. 신경과의 관계, 뿌리 상태, 수술 접근과 전신 상태를 종합해 판단하며 이후 추가 수술 여부도 미리 확정할 수 없습니다.",
  "prepare": [
    "기존 파노라마·CT 촬영 날짜와 전달 가능한 파일 확인하기",
    "붓기·고름·통증이 있었던 시점과 치료·약 복용 기록 정리하기",
    "입술·턱끝 감각이 원래 어땠는지와 현재 느끼는 변화 적기",
    "추적 내원이 가능한 일정과 이동·휴가·식사 부담 미리 전달하기"
  ],
  "localHeading": "아산에서 사랑니 수술과 이후 확인을 함께 준비한다면",
  "localAdvice": "아산에서 천안 불당동 서울비디치과로 방문을 생각한다면 치관절제술을 제안받았다는 점과 촬영 자료가 있는지 먼저 알려주세요. 실제 진료 장소는 천안 불당동이며 아산 분원을 뜻하지 않습니다. 해당 치료의 적용·시행 가능성은 진찰 후 확인해야 합니다. 첫 상담뿐 아니라 상처와 감각, 남긴 뿌리를 확인할 계획까지 이동 일정과 함께 상의하세요.",
  "related": [
    {
      "title": "사랑니 진료 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "사랑니 발치와 관찰을 비교할 때",
      "href": "/guide/compare/wisdom-extraction-vs-wait"
    },
    {
      "title": "아래 사랑니 발치 후 감각이 낯설 때",
      "href": "/concerns/numb-lip-after-lower-wisdom-tooth-removal"
    }
  ],
  "sources": [
    {
      "title": "BAOMS · 사랑니 치관절제술의 목적·조건·한계",
      "href": "https://www.baoms.org.uk/patients/procedures/44/coronectomy"
    },
    {
      "title": "UCLH NHS · 치관절제술을 고려하는 환자 안내",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/wisdom-tooth-surgery-advice-patients-considering-coronectomy"
    }
  ],
  "updated": "2026-10-05",
  "publishedAt": "2026-10-05T09:00:00+09:00"
},
{
  "slug": "clear-aligner-not-fitting-next-tray",
  "title": "투명교정 장치가 끝까지 안 들어가요. 다음 장치로 넘어가도 되나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "투명교정",
  "concern": "장치가 뜨는데 내가 교정을 망친 건 아닐까 불안할 때",
  "description": "투명교정 중 새 장치가 끝까지 맞지 않아 다음 단계가 걱정되는 홍성 환자분을 위한 안내. 착용 순서와 간격, 장치 손상·부착물 상태를 확인하고 치과에 전달할 내용을 정리합니다.",
  "situation": "홍성에서 투명교정을 진행하며 안내받은 날짜에 새 장치를 꺼냈는데 한쪽이 뜨고 끝까지 들어가지 않습니다. 지난주에 착용 시간이 부족했던 날이 떠올라 자책도 되고, 다음 장치로 넘어가지 못하면 치료비와 기간이 늘어날까 걱정됩니다.",
  "answer": "새 장치가 맞지 않으면 달력의 교체 날짜만 보고 다음 단계로 밀어붙이지 말고 치료 중인 치과에 연락하세요. 현재·직전 장치의 번호와 착용 기록, 맞지 않는 위치를 알려 어떤 장치를 어떻게 착용할지 확인해야 합니다. 사진만으로 원인을 확정하거나 모든 환자분에게 같은 교체 간격을 적용할 수는 없습니다.",
  "checks": [
    "장치 번호와 위·아래 구분, 교체한 날짜와 실제 착용 양상",
    "직전 장치는 맞는지, 전체가 안 맞는지 특정 치아만 뜨는지",
    "장치의 균열·변형과 치아에 붙인 부착물의 변화 여부",
    "통증·상처·붓기 등 동반 불편, 다음 내원 전 착용 지침을 받았는지"
  ],
  "choices": [
    {
      "condition": "현재 장치가 잘 맞지 않거나 다음 단계 착용이 어렵다면",
      "option": "진행 중인 치과에 상태를 알리고 사용할 장치와 교체 시점을 확인합니다.",
      "limit": "임의로 여러 단계를 건너뛰거나 인터넷의 공통 일수에 맞추지 않습니다."
    },
    {
      "condition": "장치가 깨졌거나 없어졌다면",
      "option": "직전·현재·다음 장치의 보유 상태를 전달하고 대체 방법을 안내받습니다.",
      "limit": "분실했다고 새 장치를 억지로 끼우거나 장치 없이 오래 지내기로 스스로 결정하지 않습니다."
    },
    {
      "condition": "부착물이 떨어지거나 특정 부위가 계속 뜬다면",
      "option": "치아 이동과 장치 적합을 확인하고 계획 조정이 필요한지 평가받습니다.",
      "limit": "어떤 부착물인지와 치료 단계가 달라 사진만으로 다음 단계 진행을 일괄 판단할 수 없습니다."
    }
  ],
  "unknown": "장치가 뜨는 이유와 추가 장치·검사가 필요한지는 진찰과 치료 계획을 함께 봐야 알 수 있습니다. 이 글은 치료 중인 치과의 개별 착용 지침을 대신하지 않으며 며칠 더 끼면 반드시 맞는다고 약속하지 않습니다.",
  "prepare": [
    "현재·직전 장치와 포장 번호를 버리지 않고 상담 때 가져가기",
    "치과가 요청하는 방식으로 착용 상태를 촬영하고 어느 쪽이 뜨는지 표시하기",
    "착용하지 못한 시간과 이유를 숨기지 않고 가능한 범위에서 적기",
    "분실·파손 시 연락 경로와 다음 방문 전 지침을 확인하기"
  ],
  "localHeading": "홍성에서 투명교정 중 이동 일정까지 고민된다면",
  "localAdvice": "홍성에서 통원한다면 장치가 맞지 않는다는 사실을 예약일 직전까지 참기보다 진행 중인 치과에 먼저 알려주세요. 필요한 내원 시기와 가져올 장치를 확인하면 방문 준비에 도움이 됩니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 곳에서 시작한 치료에 대한 상담이라면 기록 검토와 진료 범위를 사전 문의하고, 첫 방문에 기존 계획을 그대로 이어갈 수 있다고 가정하지 마세요.",
  "related": [
    {
      "title": "교정치료 진료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 후 유지장치가 맞지 않는 경우",
      "href": "/concerns/removable-retainer-no-longer-fits"
    },
    {
      "title": "교정 중 치아 표면의 하얀 흔적이 걱정될 때",
      "href": "/concerns/white-marks-around-orthodontic-brackets"
    }
  ],
  "sources": [
    {
      "title": "BOS · 투명교정의 원리와 치료 계획",
      "href": "https://bos.org.uk/clear-aligners/"
    },
    {
      "title": "AAO · 교정 중 장치 파손·분실과 착용 순서 안내",
      "href": "https://aaoinfo.org/whats-trending/life-during-treatment/"
    },
    {
      "title": "BOS · 대면 진료가 어려울 때의 투명교정 안내, 코로나 시기 자료",
      "href": "https://www.bos.org.uk/wp-content/uploads/2022/02/Clear-Aligner-Fact-Sheet-FINAL.pdf"
    }
  ],
  "updated": "2026-10-05",
  "publishedAt": "2026-10-05T09:00:00+09:00"
},
{
  "slug": "denture-cracked-cannot-eat-repair",
  "title": "틀니가 금 가고 갈라졌어요. 붙여서 쓰면 안 될까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "틀니",
  "concern": "당장 밥을 먹고 사람을 만나야 하는데 틀니가 깨졌을 때",
  "description": "틀니가 금 가거나 갈라져 식사와 외출이 걱정되는 예산 환자분을 위한 안내. 조각 보관과 자가 접착을 피할 이유, 수리와 재제작을 구분해 상담할 내용을 정리합니다.",
  "situation": "예산에서 쓰던 틀니를 씻다가 떨어뜨렸거나 식사 중 갈라진 것을 발견했습니다. 새로 맞출 비용도 걱정이지만 당장 점심을 어떻게 먹고 사람을 만날지가 더 급합니다. 조금만 붙이면 쓸 수 있을 것 같아 집에 있는 접착제를 떠올리게 됩니다.",
  "answer": "깨진 틀니는 조각을 보관해 치과에서 수리 가능성과 입안 상태를 함께 확인받으세요. 가정용 접착제로 붙이거나 금속 부분을 직접 구부리지 마세요. 파절 위치와 재료, 기존 적합 상태에 따라 수리·조정·재제작의 선택이 달라지며, 깨졌다는 이유만으로 새 틀니나 임플란트가 자동으로 필요한 것은 아닙니다.",
  "checks": [
    "떨어뜨린 뒤인지, 쓰던 중 갈라졌는지와 파손 시점",
    "틀니 바닥·인공치아·고리 중 손상된 곳과 보관 중인 조각",
    "파손 전부터 들뜸·통증·씹기 어려움이 있었는지",
    "입안 상처·남은 치아의 불편과 현재 식사·수분 섭취가 가능한 정도"
  ],
  "choices": [
    {
      "condition": "부분 손상이며 기존 틀니의 다른 조건이 유지될 수 있다면",
      "option": "수리가 가능한 범위와 수리 뒤 맞물림·적합 확인을 상담합니다.",
      "limit": "조각만 보고 수리 여부와 내구성을 확정할 수 없고 입안에서의 확인이 필요할 수 있습니다."
    },
    {
      "condition": "기존부터 잘 맞지 않거나 파절이 반복됐다면",
      "option": "틀니와 잇몸·남은 치아 상태를 함께 평가하고 조정 또는 재제작을 비교합니다.",
      "limit": "깨진 선만 붙여도 같은 불편이 해결되는지 확인해야 하며 새 제작을 바로 전제로 삼지는 않습니다."
    },
    {
      "condition": "날카롭거나 느슨한 조각 때문에 착용이 어렵다면",
      "option": "무리한 착용을 멈추고 진료 전 식사·생활 대응을 먼저 문의합니다.",
      "limit": "급한 약속이 있어도 안전하지 않은 틀니를 접착제로 붙여 계속 사용하는 방법을 권하지 않습니다."
    }
  ],
  "unknown": "이 글로 수리 가능성, 당일 반환 여부, 수리비나 보험 적용을 확정할 수 없습니다. 파손 재료와 범위, 현재 입안 상태를 확인하고 필요한 진료와 제작 과정을 나누어 설명받아야 합니다.",
  "prepare": [
    "깨진 조각을 빠뜨리지 않도록 전용 보관통 등 보호되는 용기에 담기",
    "파손 전 불편과 과거 수리 횟수·제작 시점을 아는 범위에서 적기",
    "기존 틀니와 반대편 틀니, 있으면 제작·수리 관련 자료 가져가기",
    "현재 먹을 수 있는 음식과 중요한 일정, 틀니 없이 지내기 어려운 사정 알리기"
  ],
  "localHeading": "예산에서 틀니 수리 상담을 준비한다면",
  "localAdvice": "예산에서 천안 불당동 서울비디치과로 이동을 준비한다면 깨진 위치와 조각 보유 여부, 식사 가능한 정도를 먼저 알려주세요. 실제 진료 장소는 천안 불당동입니다. 첫 방문에 입안 확인이 필요한지, 틀니를 맡겨야 하는지, 이후 착용 확인은 언제인지 문의하세요. 먼 길을 한 번 움직였다는 이유로 수리와 조정이 모두 당일 끝난다고 약속할 수는 없습니다.",
  "related": [
    {
      "title": "틀니 진료 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "틀니를 다시 결정하기 전에 살필 것",
      "href": "/guide/regret/denture"
    },
    {
      "title": "틀니가 같은 자리에 계속 상처를 낼 때",
      "href": "/concerns/denture-sore-same-spot"
    }
  ],
  "sources": [
    {
      "title": "NHS · 손상된 틀니와 조각을 가져가 수리 가능성 확인하기",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    },
    {
      "title": "NHS Health Education England · 깨진 보철의 치과 평가와 자가 접착 주의",
      "href": "https://london.wtepharmacy.nhs.uk/dyn/_assets/_folder4/dental-factsheets-2022/dental_factsheets_final.pdf"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 틀니 적합과 입안 관리",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/dentures"
    }
  ],
  "updated": "2026-10-05",
  "publishedAt": "2026-10-05T09:00:00+09:00"
},
{
  "slug": "bone-graft-at-extraction-before-implant-decision",
  "title": "이를 빼면서 뼈이식도 하자는데, 임플란트는 아직 결정 못 했어요.",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "발치 후 뼈이식",
  "concern": "치아를 잃는 것도 힘든데 다음 치료까지 바로 결정해야 할 때",
  "description": "당진에서 발치와 뼈이식을 함께 권유받았지만 임플란트를 결정하지 못한 환자분을 위한 안내. 발치 부위 보존의 목적, 이식 시기와 재료, 대안과 비용을 나누어 상담할 질문을 정리합니다.",
  "situation": "당진에서 어금니 발치를 상담하다가 같은 날 뼈이식도 하자는 설명을 들었습니다. 이를 빼야 한다는 말도 아직 받아들이기 어려운데, 임플란트 비용과 이후 방문 일정까지 한 번에 정해야 할 것 같아 막막합니다.",
  "answer": "발치 부위 보존을 위한 뼈이식은 이후 치료를 준비하는 선택일 수 있지만, 모든 발치에 자동으로 필요한 것은 아닙니다. 현재 뼈와 잇몸 상태, 이식의 목적, 예정된 보철 방법을 확인하고 지금 시행할 때와 나중에 평가할 때의 차이를 설명받으세요. 뼈이식만으로 임플란트 식립 가능성이나 추가 이식이 필요 없음을 보장할 수 없습니다.",
  "checks": [
    "발치가 필요한 근거와 치아 보존 가능성에 대한 설명",
    "발치 부위 보존인지 이미 부족한 뼈의 재건인지 이번 이식의 목적",
    "임플란트·브리지·틀니 등 이후 계획과 아직 결정하지 못한 부분",
    "이식 재료와 막의 종류, 회복 확인과 추가 처치 가능성"
  ],
  "choices": [
    {
      "condition": "향후 임플란트를 고려하며 발치 부위 보존이 도움이 될 조건이라면",
      "option": "발치 시점의 이식과 회복 후 평가 계획을 상담합니다.",
      "limit": "모든 뼈 변화가 막히거나 나중의 추가 이식이 없어지는 것은 아닙니다."
    },
    {
      "condition": "이후 보철 방법을 정하지 못했거나 바로 이식하기 어려운 사정이 있다면",
      "option": "지금 필요한 처치와 결정을 미룰 수 있는 부분, 재평가 시점을 구분합니다.",
      "limit": "미뤄도 조건이 그대로 유지된다고 약속할 수 없고, 반대로 나중 치료가 불가능하다고 일괄 단정하지 않습니다."
    },
    {
      "condition": "임플란트 외의 방법을 우선 생각한다면",
      "option": "해당 보철 계획에서도 이식이 필요한 이유가 있는지 확인합니다.",
      "limit": "치아를 대체하는 방법마다 고려할 장단점이 달라 가격만으로 동일한 치료처럼 비교하기 어렵습니다."
    }
  ],
  "unknown": "이식 범위와 재료, 발치 당일 시행 여부, 회복 기간 및 향후 보철은 실제 검사 후 정합니다. 특정 재료나 일정, 보험 적용, 전체 비용을 이 글에서 약속하지 않습니다.",
  "prepare": [
    "기존 영상과 발치·보철 치료계획서",
    "복용약·주사 치료 및 흡연 여부",
    "결정 가능한 예산 범위와 통원 가능한 시기",
    "동물 유래 재료 등에 관한 개인적인 선호와 질문"
  ],
  "localHeading": "당진에서 발치 후 뼈이식을 상담하러 오신다면",
  "localAdvice": "당진에서 이동한다면 첫 상담, 발치·이식, 회복 확인, 이후 보철 결정을 각각 나누어 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 여러 번 오기 어렵다는 사정을 전달하되 이동 부담 때문에 충분히 이해하지 못한 치료까지 한 번에 결정할 필요는 없습니다. 필요한 진료 시기는 상태에 맞게 설명받으세요.",
  "related": [
    {
      "title": "임플란트 진료 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "치아 하나가 없을 때 브리지와 임플란트 상담",
      "href": "/concerns/missing-tooth-bridge-or-implant-healthy-neighbors"
    },
    {
      "title": "골다공증 약을 사용하는 분의 발치 상담",
      "href": "/concerns/osteoporosis-medication-before-tooth-extraction"
    }
  ],
  "sources": [
    {
      "title": "AAOMS · 발치 후 뼈 보존과 향후 치료 계획, 2026년 9월 갱신",
      "href": "https://myoms.org/what-we-do/extractions-and-dentoalveolar-surgery/preserving-bone-for-dental-implants-and-oral-health/"
    },
    {
      "title": "AAOMS · 뼈이식 재료와 차폐막, 회복의 개인차",
      "href": "https://myoms.org/what-we-do/extractions-and-dentoalveolar-surgery/bone-grafts/"
    },
    {
      "title": "Cambridge University Hospitals NHS · 임플란트 뼈이식의 목적·위험·대안",
      "href": "https://www.cuh.nhs.uk/patient-information/bone-grafting-for-dental-implants/"
    }
  ],
  "updated": "2026-10-06",
  "publishedAt": "2026-10-06T09:00:00+09:00"
},
{
  "slug": "water-enters-nose-after-upper-molar-extraction",
  "title": "윗어금니를 뺀 뒤 물이 코로 새는 느낌이에요. 상처가 아물 때까지 기다려도 되나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "발치 후 불편",
  "concern": "분명 이를 뺐는데 코에서 이상한 느낌이 나서 겁이 날 때",
  "description": "서산에서 윗어금니 발치 후 물이 코로 새거나 공기가 통하는 느낌을 겪는 환자분을 위한 안내. 입과 상악동 사이 연결 가능성, 빠른 확인이 필요한 이유와 진료 전 주의사항을 설명합니다.",
  "situation": "서산에서 윗어금니를 뺀 뒤 물을 마시다가 같은 쪽 코로 물이 나오는 듯했습니다. 통증이 심하지 않아 괜찮은 건지, 다시 수술해야 하는 건지 알 수 없고 멀리 진료를 받으러 가야 할까 봐 망설여집니다.",
  "answer": "윗어금니 발치 뒤 물이 코로 새거나 발치 자리에 공기가 통하는 느낌이 있다면, 입과 상악동 사이에 연결이 생겼는지 확인이 필요합니다. 통증이 적어도 예정된 재진까지 그냥 기다리지 말고 발치한 치과에 증상을 알리고 빠르게 진료 시기를 안내받으세요. 코를 세게 풀거나 물을 반복해서 마시며 스스로 시험하지 마세요.",
  "checks": [
    "발치한 치아의 위치와 날짜, 증상이 처음 생긴 시각",
    "물이 코로 나온 느낌과 공기 통과 느낌의 양상",
    "한쪽 코막힘·분비물·볼의 압박감 등 함께 생긴 변화",
    "발치 당시 설명과 처치, 이후 복용한 약과 주의사항"
  ],
  "choices": [
    {
      "condition": "물을 마신 뒤 코로 새거나 상처에 공기가 통하는 느낌이 있다면",
      "option": "발치한 치과에 먼저 연락해 진찰과 필요한 평가를 받습니다.",
      "limit": "느낌만으로 연결의 유무나 크기를 집에서 판단할 수 없습니다."
    },
    {
      "condition": "검사 후 작은 연결이며 경과 관찰이 적절하다고 판단된다면",
      "option": "의료진의 보호 지침과 재평가 일정을 따릅니다.",
      "limit": "작아 보인다는 이유로 스스로 기다리는 것과는 다릅니다."
    },
    {
      "condition": "연결이 크거나 지속되거나 다른 문제가 함께 확인된다면",
      "option": "폐쇄 처치 및 필요한 구강악안면외과 진료 등을 상담합니다.",
      "limit": "한 가지 수술법이나 당일 해결 가능 여부를 미리 정할 수 없습니다."
    }
  ],
  "unknown": "상악동과의 연결 여부, 감염 동반 여부와 치료 범위는 진찰 후 판단합니다. 이 글은 발치 과정의 잘못을 판정하거나 특정 처치의 성공을 보장하지 않습니다.",
  "prepare": [
    "발치 날짜와 치아 위치, 기존 영상이 있다면 그 자료",
    "새 증상의 시작 시점과 변화 메모",
    "처방전과 현재 복용약 목록",
    "발치한 치과에서 받은 안내 및 연락처"
  ],
  "localHeading": "서산에서 발치 후 불편을 확인받으신다면",
  "localAdvice": "서산에서 이동을 준비하기 전에 발치한 치과에 코로 물이 새는 듯한 발치 후 불편을 구체적으로 알리세요. 서울비디치과의 진료 장소는 천안 불당동이며 서산 분원이 아닙니다. 이동 거리가 부담스럽다면 현재 위치와 가능한 시간을 말하고 가까운 진료가 필요한지부터 안내받으세요. 먼 예약 날짜에 맞추려고 새 증상을 참지 마세요.",
  "related": [
    {
      "title": "사랑니와 발치 진료 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "발치 나흘 뒤 통증이 더 심해졌을 때",
      "href": "/concerns/extraction-pain-worse-on-day-four"
    },
    {
      "title": "혈액을 묽게 하는 약을 복용 중인 분의 발치 상담",
      "href": "/concerns/tooth-extraction-while-taking-blood-thinners"
    }
  ],
  "sources": [
    {
      "title": "Newcastle Hospitals NHS · 윗어금니 발치 후 상악동 연결과 관리",
      "href": "https://www.newcastle-hospitals.nhs.uk/resources/surgical-removal-of-teeth/"
    },
    {
      "title": "University Hospitals of Leicester NHS · 구강상악동 교통 환자 안내, 2024년 제작·2027년 검토 예정",
      "href": "https://yourhealth.leicestershospitals.nhs.uk/library/musculoskeletal-specialist-surgery-mss/maxillofacial/3373-oro-antral-communication-oac/file"
    }
  ],
  "updated": "2026-10-06",
  "publishedAt": "2026-10-06T09:00:00+09:00"
},
{
  "slug": "heart-racing-after-dental-local-anesthetic",
  "title": "치과 마취 뒤 심장이 두근거렸어요. 마취약 알레르기라면 치료를 어떻게 받죠?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "치과 마취",
  "concern": "지난번 마취 때의 두근거림이 떠올라 치료 예약을 미루고 있을 때",
  "description": "천안에서 치과 마취 뒤 두근거림을 경험한 환자분을 위한 안내. 긴장·약 성분 반응과 알레르기를 구분할 기록, 응급 증상, 다음 진료를 준비하는 상담 질문을 정리합니다.",
  "situation": "천안에서 충치 치료 중 마취 주사를 맞은 뒤 심장이 빠르게 뛰고 손이 떨렸습니다. 잠시 쉬자 나아졌지만 또 같은 일이 생길까 두려워 치료를 미루고 있습니다. 마취 알레르기라면 앞으로 치과 치료를 못 받는 건 아닐까 걱정됩니다.",
  "answer": "두근거림만으로 치과 마취약 알레르기를 확정하지는 않습니다. 긴장이나 마취액에 포함되는 혈관수축제 반응 등 여러 가능성을 당시 기록과 함께 살펴야 합니다. 다음 예약 전에 증상의 시작·지속 시간과 동반 증상을 알리세요. 현재 두근거림이 가라앉지 않거나 가슴 통증·숨참·실신, 혀나 목의 부종이 있으면 119 등 응급 도움을 받으세요.",
  "checks": [
    "주사 전부터인지 맞은 직후인지 등 증상의 시작 시점",
    "두근거림의 지속 시간과 당시 받은 관찰·처치 기록",
    "발진·부종·숨참·가슴 통증·의식 변화 등 동반 증상",
    "사용한 마취제와 복용약, 기존 심장 질환 및 평소 두근거림"
  ],
  "choices": [
    {
      "condition": "이전 두근거림이 가라앉았고 현재 응급 증상이 없다면",
      "option": "다음 치료 전에 당시 경과와 기록을 검토하고 마취 계획을 상담합니다.",
      "limit": "오래전 기억만으로 원인을 하나로 확정하기 어렵습니다."
    },
    {
      "condition": "알레르기가 의심되는 동반 증상이나 기록이 있다면",
      "option": "의료진 판단에 따라 관련 전문 평가와 사용할 약에 대한 확인을 받습니다.",
      "limit": "마취 주사를 임의로 다시 맞아 반응을 시험하지 않습니다."
    },
    {
      "condition": "현재 지속되는 두근거림이나 가슴 통증·호흡 곤란·실신이 있다면",
      "option": "일반 치과 예약을 기다리지 말고 응급 도움을 받습니다.",
      "limit": "과거에도 긴장한 적이 있다는 이유로 현재 증상을 단순 불안으로 넘기지 않습니다."
    }
  ],
  "unknown": "이 글만으로 알레르기·부정맥·불안 반응을 진단하거나 특정 마취제가 안전하다고 보장할 수 없습니다. 개인 상태와 당시 기록을 확인한 뒤 진료 환경과 약제 선택을 정합니다.",
  "prepare": [
    "당시 치료 날짜와 치과, 가능한 경우 마취 및 처치 기록",
    "증상의 순서와 지속 시간, 피부·호흡 증상 메모",
    "복용약과 건강보조제 목록, 확인된 알레르기 정보",
    "가장 두려운 순간과 진료 중 멈춤 신호에 대한 요청"
  ],
  "localHeading": "천안에서 치과 마취가 걱정되어 상담하신다면",
  "localAdvice": "천안에서 치과 마취 경험 때문에 치료를 미뤘다면 예약 때 미리 알려 설명을 위한 시간을 문의하세요. 서울비디치과는 천안 불당동에서 진료합니다. 첫 상담에서 기록 확인과 치료 계획을 나누어 듣고, 진료 중 불편을 알릴 방법도 정할 수 있습니다. 응급 증상이 현재 있다면 치과 상담 예약보다 응급 평가가 먼저입니다.",
  "related": [
    {
      "title": "신경치료 진료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "마취했는데 아팠던 기억 때문에 신경치료가 두려울 때",
      "href": "/concerns/root-canal-fear-after-pain-despite-anesthesia"
    },
    {
      "title": "구역질 때문에 치과 치료를 미루고 있을 때",
      "href": "/concerns/gag-reflex-keeps-delaying-dental-care"
    }
  ],
  "sources": [
    {
      "title": "NHS Specialist Pharmacy Service · 치과 국소마취 주사 후 반응의 구분과 기록",
      "href": "https://sps.nhs.uk/articles/managing-reactions-to-dental-local-anaesthetic-injections/"
    },
    {
      "title": "NHS · 국소마취의 역할과 이상 반응, 2025년 12월 검토",
      "href": "https://www.nhs.uk/tests-and-treatments/local-anaesthesia/"
    },
    {
      "title": "NHS · 두근거림과 응급 평가 신호, 2026년 3월 검토",
      "href": "https://www.nhs.uk/symptoms/heart-palpitations/"
    }
  ],
  "updated": "2026-10-06",
  "publishedAt": "2026-10-06T09:00:00+09:00"
},
{
  "slug": "child-early-baby-molar-loss-space-maintainer",
  "title": "아이 유치를 일찍 뽑았는데 공간유지장치를 하자고 해요. 꼭 필요한가요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "공간유지장치",
  "concern": "아이 이를 지켜주지 못했다는 미안함에 추가 장치 설명까지 어렵게 들릴 때",
  "description": "아산에서 아이의 유치 조기 발치 뒤 공간유지장치를 권유받은 보호자를 위한 안내. 장치의 목적과 관찰할 수 있는 조건, 관리와 재진, 이후 교정과의 차이를 설명합니다.",
  "situation": "아산에서 아이의 썩은 유치 어금니를 일찍 뽑았습니다. 아픈 치료가 끝나 한숨 돌렸는데 빈자리에 공간유지장치를 해야 한다고 합니다. 젖니 하나 때문에 치료가 커지는 것 같고, 늦게 데려온 제 탓인가 싶어 설명을 차분히 듣기 어렵습니다.",
  "answer": "공간유지장치는 일찍 없어진 유치의 빈자리를 관리하기 위한 선택이며, 유치를 뺐다고 모든 아이에게 자동으로 필요하지는 않습니다. 빠진 치아의 위치와 시기, 남은 공간, 후속 영구치의 발육과 맹출 상태, 관리 가능성을 함께 평가합니다. 장치를 해도 이후 교정이 필요 없다고 보장할 수 없으며, 장착 후 확인과 적절한 제거 시점까지 계획해야 합니다.",
  "checks": [
    "빠진 유치가 어느 치아인지와 발치 시기",
    "뒤이어 날 영구치의 유무·발육·위치와 남은 공간",
    "주변 치아와 전체 치열, 이미 생긴 공간 변화",
    "아이의 협조와 위생 관리, 정기 확인이 가능한 일정"
  ],
  "choices": [
    {
      "condition": "남은 공간을 유지할 필요가 있다고 판단된다면",
      "option": "맞는 장치 종류와 관리 방법, 점검·제거 계획을 설명받습니다.",
      "limit": "장치가 모든 치열 문제나 향후 교정 치료를 예방하지는 않습니다."
    },
    {
      "condition": "현재 상태에서 장치 없이 관찰할 수 있다면",
      "option": "무엇을 언제 다시 확인할지 정하고 경과를 살핍니다.",
      "limit": "아무런 확인 없이 영구치가 나올 때까지 기다리는 계획은 아닙니다."
    },
    {
      "condition": "이미 공간이 줄었거나 다른 맹출 문제가 있다면",
      "option": "단순 유지와 공간 회복 등 필요한 평가를 구분해 상담합니다.",
      "limit": "수동적으로 공간을 지키는 장치만으로 모든 변화를 되돌릴 수는 없습니다."
    }
  ],
  "unknown": "장치의 필요성·종류와 사용 기간은 아이의 발육과 실제 검사를 보고 정합니다. 나이만으로 시작·제거 날짜를 정하거나 특정 장치의 비용, 교정 회피 가능성을 약속하지 않습니다.",
  "prepare": [
    "발치 날짜와 치아 위치, 기존 영상과 진료 내용",
    "현재 불편과 아이가 걱정하는 점",
    "양치·식사 습관과 보호자가 도울 수 있는 부분",
    "학교 일정과 통원 가능 시기, 비용 문의 항목"
  ],
  "localHeading": "아산에서 공간유지장치 상담을 준비하신다면",
  "localAdvice": "아산에서 공간유지장치 진료를 위해 이동한다면 장착일뿐 아니라 점검과 제거를 위한 방문도 함께 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 학교와 보호자 근무 일정에 맞출 수 있는 범위를 말하되, 장치 불편이나 흔들림이 생겼을 때 연락할 경로도 정해 두세요.",
  "related": [
    {
      "title": "교정 진료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "곧 빠질 유치의 충치도 치료해야 할까요?",
      "href": "/concerns/baby-molar-cavity-treat-before-falling-out"
    },
    {
      "title": "유치가 빠졌는데 앞니 영구치가 늦게 나올 때",
      "href": "/concerns/permanent-front-tooth-not-coming-after-baby-tooth"
    }
  ],
  "sources": [
    {
      "title": "AAPD · 발육 중 치열과 교합 관리, 2024년 개정·2026–2027 참고 매뉴얼",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/management-of-the-developing-dentition-and-occlusion-in-pediatric-dentistry/"
    },
    {
      "title": "NHS · 유치의 역할과 어린이 치아 관리",
      "href": "https://www.nhs.uk/best-start-in-life/how-to-take-care-of-your-baby-or-toddlers-teeth/"
    },
    {
      "title": "East Sussex Healthcare NHS · 가철식 장치의 용도와 한계",
      "href": "https://www.esht.nhs.uk/leaflet/removable-appliances/"
    }
  ],
  "updated": "2026-10-06",
  "publishedAt": "2026-10-06T09:00:00+09:00"
},
{
  "slug": "smoked-after-implant-surgery-worried-about-failure",
  "title": "임플란트 수술 뒤 담배를 다시 피웠어요. 이미 실패한 건가요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "임플란트와 흡연",
  "concern": "금연 약속을 지키지 못한 미안함 때문에 수술한 치과에 연락하기 어려울 때",
  "description": "홍성에서 임플란트 수술 뒤 다시 흡연해 실패가 걱정될 때, 자책보다 먼저 확인할 증상과 금연 지원, 수술 후 점검을 정리합니다.",
  "situation": "홍성에서 임플란트 수술을 받고 금연하겠다고 했는데 며칠 뒤 다시 담배를 피웠습니다. 아직 크게 아프지는 않지만 뼈가 붙지 않으면 어쩌나 걱정되고, 혼날 것 같아 치과에 전화하기도 망설여집니다.",
  "answer": "흡연은 임플란트 주변의 치유와 장기 유지에 불리한 위험요인이지만, 다시 피웠다는 사실만으로 이미 실패했다고 판정할 수는 없습니다. 수술한 곳에 흡연 시점과 현재 증상을 알리고 예정된 점검을 이어가세요. 지금부터 중단을 다시 시도하고, 혼자 어렵다면 의료진과 금연 지원을 상의하는 것이 다음 행동입니다.",
  "checks": [
    "수술 날짜와 부위, 뼈이식 등 함께 받은 처치",
    "흡연을 다시 시작한 시점과 평소 사용량, 전자담배 등 다른 제품",
    "통증·붓기·출혈이 처음보다 어떻게 변했는지",
    "복용약, 잇몸 관리 방법과 다음 점검 일정"
  ],
  "choices": [
    {
      "condition": "특별한 이상 없이 치유 상태를 확인하는 단계라면",
      "option": "수술 부위를 점검하고 개인별 관리·금연 계획을 다시 정합니다.",
      "limit": "통증이 적다는 이유만으로 뼈와의 결합이 끝났다고 판단하지 않습니다."
    },
    {
      "condition": "통증이나 붓기가 심해지거나 움직임이 느껴진다면",
      "option": "예약일을 기다리지 말고 치료한 치과에 증상을 알려 진료 시점을 안내받습니다.",
      "limit": "흡연 때문이라고 스스로 원인을 정하거나 항생제만 추가하지 않습니다."
    },
    {
      "condition": "중단을 반복해서 시도하지만 유지하기 어렵다면",
      "option": "흡연 습관과 수술 상태에 맞는 금연 상담·치료 지원을 문의합니다.",
      "limit": "니코틴 대체제나 약의 종류는 임의로 정하지 않고 의료진과 확인합니다."
    }
  ],
  "unknown": "흡연 횟수나 잇몸 사진만으로 개인의 실패 확률·재수술 필요성을 계산할 수 없습니다. 나사를 만지거나 단단한 것을 씹어 고정을 시험하지 마세요. 숨쉬기나 삼키기가 어렵거나 출혈이 멎지 않는 상황은 응급 평가가 필요합니다.",
  "prepare": [
    "수술 후 안내문과 처방 목록",
    "증상이 달라진 날짜를 적은 짧은 메모",
    "사용하는 담배·전자담배 및 금연 보조제 이름",
    "다음 방문이 가능한 날짜와 이동 계획"
  ],
  "localHeading": "홍성에서 다시 방문하기 전, 걱정과 증상을 먼저 알려주세요.",
  "localAdvice": "홍성에서 천안 불당동으로 임플란트와 흡연 상담을 오신다면 수술 기록과 안내문이 있는지 알려주세요. 수술 직후 불편은 먼저 수술한 치과에 연락해 현재 상태를 설명하는 것이 좋습니다. 이동이 어렵다는 이유로 점검을 생략하기보다 어떤 증상일 때 더 일찍 확인해야 하는지 함께 정하세요.",
  "related": [
    {
      "title": "임플란트 치료와 관리 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 옆 잇몸에서 피가 날 때",
      "href": "/concerns/implant-gums-bleed-without-pain"
    },
    {
      "title": "재수술을 고민할 때 확인할 것",
      "href": "/treatments/implant-revision"
    }
  ],
  "sources": [
    {
      "title": "FDA · 임플란트 치료의 위험요인과 수술 후 관리",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    },
    {
      "title": "FDA · 담배와 전자담배의 구강 건강 영향",
      "href": "https://www.fda.gov/tobacco-products/health-effects-tobacco-use/how-tobacco-use-affects-oral-health"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 임플란트 수술 후 관리와 금연",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/dental-implants/after-having-dental-implant"
    }
  ],
  "updated": "2026-10-07",
  "publishedAt": "2026-10-07T09:00:00+09:00"
},
{
  "slug": "loose-dentures-afraid-to-speak-adhesive",
  "title": "틀니가 자꾸 들떠 말하기가 겁나요. 접착제를 더 쓰면 괜찮을까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "들뜨는 틀니",
  "concern": "사람들 앞에서 틀니가 빠질까 말을 아끼고 식사 약속을 피하게 될 때",
  "description": "예산에서 틀니가 들떠 대화와 식사가 불안할 때, 적응과 맞음새 문제를 구분하고 틀니 접착제·조정·내면 보완·재제작을 상담하는 방법입니다.",
  "situation": "예산에서 쓰는 틀니가 말하거나 식사할 때 살짝 들립니다. 밖에서 빠질까 봐 입을 작게 벌리고 웃는 것도 조심합니다. 새로 만들 비용이 부담돼 접착제를 더 바르면 버틸 수 있을지 궁금합니다.",
  "answer": "틀니가 들뜨면 잇몸과 틀니의 맞음새, 씹을 때의 접촉과 틀니 상태를 확인해야 합니다. 전용 접착제는 적절하게 사용할 때 보조가 될 수 있지만 맞지 않는 틀니를 계속 버티게 하는 해결책은 아닙니다. 필요한 경우 조정·내면 보완·재제작을 구분해 설명받고, 사용량을 늘리기 전에 치과에 문의하세요.",
  "checks": [
    "새 틀니인지, 잘 쓰다가 언제부터 들뜨기 시작했는지",
    "대화·기침·씹기 중 어느 상황에서 어느 쪽이 움직이는지",
    "통증·헐음·식사 곤란과 틀니 치아의 마모·파절 여부",
    "접착제 제품과 사용 빈도·양, 잇몸과 남은 치아의 상태"
  ],
  "choices": [
    {
      "condition": "초기 적응과 부분적인 조정이 필요한 경우",
      "option": "착용·발음 연습과 필요한 조정, 재확인 일정을 상담합니다.",
      "limit": "아픈 곳을 계속 눌러가며 참는 것을 적응이라고 보지 않습니다."
    },
    {
      "condition": "틀니 안쪽과 잇몸 사이가 맞지 않는 경우",
      "option": "기존 틀니를 활용한 내면 보완이 가능한지 확인합니다.",
      "limit": "치아 배열·맞물림 등 다른 문제가 함께 있으면 보완만으로 충분하지 않을 수 있습니다."
    },
    {
      "condition": "마모나 손상·전체 맞음새 문제로 재제작이 필요한 경우",
      "option": "당장 쓸 수 있는 대책과 새 틀니 제작 과정·비용을 나누어 설명받습니다.",
      "limit": "들뜬다는 이유만으로 임플란트나 새 틀니가 무조건 필요한 것은 아닙니다."
    }
  ],
  "unknown": "접착제의 권장량은 제품과 사용 조건에 따라 다릅니다. 설명서를 넘겨 바르거나 가정용 접착제를 사용하지 마세요. 틀니나 고리를 스스로 갈거나 구부려 맞추지 말고, 계속 헐거나 먹기 어려우면 진료를 요청하세요.",
  "prepare": [
    "현재 쓰는 틀니와 이전 틀니가 있다면 함께 준비",
    "접착제 포장·설명서와 대략적인 사용량",
    "발치·틀니 제작·조정 시기",
    "먹기 어려운 음식과 불편한 상황, 가능한 방문 일정"
  ],
  "localHeading": "예산에서 오는 길이 부담돼도, 일상의 불편을 작게 말하지 않으셔도 됩니다.",
  "localAdvice": "예산에서 천안 불당동으로 들뜨는 틀니 상담을 오신다면 틀니를 가져오고 접착제 사용 여부를 알려주세요. 이동 전에 상담·조정 가능한 범위와 준비를 문의하되 한 번에 모든 적응과 수리가 끝날 것으로 가정하지 마세요. 수술 직후 틀니는 평소 관리와 다를 수 있어 받은 안내를 먼저 확인합니다.",
  "related": [
    {
      "title": "틀니 치료와 적응 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "틀니와 임플란트 선택 비교",
      "href": "/guide/compare/denture-vs-implant"
    },
    {
      "title": "틀니가 같은 자리만 헐게 할 때",
      "href": "/concerns/denture-sore-same-spot"
    }
  ],
  "sources": [
    {
      "title": "FDA · 틀니 접착제의 역할과 과량 사용 주의",
      "href": "https://www.fda.gov/medical-devices/dental-devices/denture-adhesives"
    },
    {
      "title": "Cambridge University Hospitals NHS · 틀니 적응·관리와 내면 보완",
      "href": "https://www.cuh.nhs.uk/patient-information/denture-care-looking-after-your-dentures/"
    }
  ],
  "updated": "2026-10-07",
  "publishedAt": "2026-10-07T09:00:00+09:00"
},
{
  "slug": "recurrent-blister-inside-lower-lip",
  "title": "입술 안쪽 물집이 터졌다 다시 생겨요. 직접 짜도 되나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "입술 안쪽 물집",
  "concern": "사라졌다고 생각할 때마다 같은 곳이 다시 볼록해져 신경 쓰일 때",
  "description": "당진에서 입술 안쪽 물집이 반복돼 걱정될 때, 점액낭종 등 가능한 원인과 진찰 후 관찰·제거를 나누는 기준, 조직검사와 방문 준비를 정리합니다.",
  "situation": "당진에서 생활하며 아랫입술 안쪽에 말랑한 물집이 생겼습니다. 식사하다 터지면 나은 것 같은데 며칠 지나 다시 올라옵니다. 아프지는 않아 미루다가 계속 씹히니 직접 짜고 싶고, 검색한 사진과 비슷한지 비교할수록 걱정됩니다.",
  "answer": "터졌다 다시 차는 입술 안쪽 물집은 작은 침샘과 관련된 점액낭종에서 볼 수 있지만, 모습만으로 확정할 수는 없습니다. 바늘로 찌르거나 짜지 말고 반복된 기간과 변화를 정리해 진찰받으세요. 진찰로 성격을 확인한 작은 병변은 관찰할 수 있고, 계속 씹히거나 생활에 불편을 주면 제거 등 처치를 검토합니다.",
  "checks": [
    "처음 생긴 날짜와 터졌다 다시 부풀기까지의 경과",
    "크기·색·단단함이 달라지는지와 통증·출혈 여부",
    "식사나 말할 때 씹히는 위치, 입술을 무는 습관",
    "같은 부위에 이전 처치가 있었는지와 복용약"
  ],
  "choices": [
    {
      "condition": "진찰에서 작은 점액낭종으로 판단되고 별다른 불편이 없다면",
      "option": "관찰 가능 여부와 다시 확인할 시점을 정합니다.",
      "limit": "진단받지 않은 모든 입안 혹을 그대로 두어도 된다는 뜻은 아닙니다."
    },
    {
      "condition": "반복해서 씹히거나 먹고 말하는 데 방해가 된다면",
      "option": "병변과 관련된 작은 침샘을 함께 평가해 제거 등 처치 범위를 상의합니다.",
      "limit": "스스로 물만 빼는 것과 원인을 평가해 처치하는 것은 다릅니다."
    },
    {
      "condition": "모양이 불분명하거나 계속 커지고 다른 변화가 있다면",
      "option": "조직검사 또는 적절한 진료과 평가가 필요한지 확인합니다.",
      "limit": "검사를 권했다는 사실만으로 악성 질환을 의미하지는 않습니다."
    }
  ],
  "unknown": "입안 사진이나 물집의 색만으로 점액낭종·염증·다른 병변을 구분할 수 없습니다. 빠르게 커지는 부종, 호흡·삼킴 곤란은 즉시 진료가 필요합니다. 잘 낫지 않는 상처나 지속되는 덩어리도 통증이 없다는 이유로 미루지 마세요.",
  "prepare": [
    "부풀었을 때 이미 찍어 둔 사진과 촬영 날짜",
    "반복 횟수와 불편한 식사·말하기 상황",
    "복용약 목록과 출혈·알레르기 관련 병력",
    "이전에 처치했다면 해당 기록이나 검사 결과"
  ],
  "localHeading": "당진에서 입술 안쪽 물집을 확인하러 오신다면",
  "localAdvice": "당진에서 천안 불당동으로 입술 안쪽 물집 상담을 계획한다면 반복된 기간과 크기 변화, 씹혀서 불편한 정도를 예약 시 알려주세요. 진찰만 하는 날과 처치·결과 설명을 받는 날이 나뉠 수 있으므로 이동 일정을 함께 상의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 필요한 진료 범위나 다른 진료과 의뢰 여부는 상태를 확인한 뒤 안내합니다.",
  "related": [
    {
      "title": "증상에 맞는 진료와 상담을 고르는 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "입안이 같은 자리에서 오래 헐어 있을 때",
      "href": "/concerns/mouth-ulcer-same-spot-over-three-weeks"
    },
    {
      "title": "구강내과 진료 안내",
      "href": "/treatments/oral-medicine"
    }
  ],
  "sources": [
    {
      "title": "Royal Berkshire NHS · 침샘 점액낭종의 경과와 치료 선택, 2026년 5월",
      "href": "https://www.royalberkshire.nhs.uk/media/5mpbcsud/salivary-mucoceles_may26.pdf"
    },
    {
      "title": "UCLH NHS · 구강 점막 조직검사의 목적과 과정",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/oral-mucosal-biopsy"
    },
    {
      "title": "NHS · 입안의 지속되는 덩어리·상처와 진료가 필요한 변화",
      "href": "https://www.nhs.uk/conditions/mouth-cancer/symptoms/"
    }
  ],
  "updated": "2026-10-07",
  "publishedAt": "2026-10-07T09:00:00+09:00"
},
{
  "slug": "iv-dental-sedation-awake-memory-worry",
  "title": "진정치료를 하면 완전히 자나요? 치료 중 기억이 남을까 봐 걱정돼요.",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "치과 진정치료",
  "concern": "무섭지 않게 치료받고 싶지만 의식을 잃거나 중간에 깨어날까 걱정될 때",
  "description": "서산에서 치과 정맥 진정치료를 고민할 때, 의식과 기억·국소마취의 차이, 불안 전달 방법과 사전 평가, 보호자 동행 및 귀가 준비를 설명합니다.",
  "situation": "서산에서 치과 치료를 알아보다 수면치료라는 말을 들었습니다. 아무것도 모르고 끝나면 좋겠는데 완전히 의식을 잃는 것도 무섭습니다. 중간에 깨어나 아프다고 말하지 못하거나 무서운 장면이 기억에 남을까 봐 결정을 미루고 있습니다.",
  "answer": "수면치료라는 표현만으로 의식 상태를 알 수는 없습니다. 정맥 의식하 진정은 긴장을 낮추면서 말이나 지시에 반응할 수 있는 상태를 목표로 하며 전신마취와 다릅니다. 기억이 적게 남는 분도 있지만 기억이 전혀 없다고 보장하지 않습니다. 통증 조절에는 별도의 국소마취가 쓰일 수 있으므로 예정된 진정 방법과 마취·안전 관찰·귀가 계획을 각각 확인하세요.",
  "checks": [
    "예정된 치료와 진정 방법, 목표로 하는 의식 수준",
    "이전 마취·진정 경험에서 힘들었던 점과 원하는 설명 방식",
    "질환·복용약·수면무호흡 등 사전 평가에 필요한 정보",
    "보호자 동행과 귀가 후 돌봄, 운전·업무 일정"
  ],
  "choices": [
    {
      "condition": "설명과 중간 휴식, 국소마취로 치료를 시도할 수 있다면",
      "option": "멈춤 신호와 짧은 치료 계획을 먼저 상의합니다.",
      "limit": "진정치료를 받지 않는 선택이 무조건 참아야 한다는 뜻은 아닙니다."
    },
    {
      "condition": "불안이 커서 정맥 의식하 진정을 고려한다면",
      "option": "적합성을 평가하고 통증 조절·관찰·회복 계획을 함께 정합니다.",
      "limit": "완전한 수면이나 기억 소실, 모든 치료의 당일 완료를 보장하지 않습니다."
    },
    {
      "condition": "건강 상태나 필요한 처치가 현재 진료 환경과 맞지 않는다면",
      "option": "다른 방법이나 적절한 진료기관 평가를 논의합니다.",
      "limit": "불안이 크다는 이유만으로 약을 더 쓰거나 전신마취를 바로 결정하지 않습니다."
    }
  ],
  "unknown": "진정 약의 종류·용량·식사와 복약 안내는 개인 상태 및 치료기관의 계획에 따라 달라집니다. 인터넷의 금식 시간을 그대로 적용하거나 평소 약을 임의로 끊지 마세요. 현재 글은 일반적인 정맥 의식하 진정 설명이며 특정 환자분에게 가능한 방법을 확정하지 않습니다.",
  "prepare": [
    "복용 중인 약·보조제 목록과 주요 질환",
    "이전 진정·마취 기록이 있다면 준비",
    "가장 무서운 장면과 도움이 되는 대처 방식 메모",
    "동행 가능한 성인 보호자와 귀가 후 일정"
  ],
  "localHeading": "서산에서 치과 진정치료를 준비하신다면",
  "localAdvice": "서산에서 천안 불당동으로 치과 진정치료 상담을 오신다면 치료 당일 본인이 운전해서 돌아가는 계획은 세우지 마세요. 진정 시행 여부를 정하기 전 보호자 동행·귀가 방법과 회복 후 주의 시간을 확인해야 합니다. 상담일과 실제 치료일이 다를 수 있고 첫 방문에서 가능한 범위도 달라집니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "진정치료와 일반 치료를 비교할 때",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "진정치료 전 놓치기 쉬운 질문",
      "href": "/guide/regret/sedation"
    },
    {
      "title": "진정치료 진료 안내",
      "href": "/treatments/sedation"
    },
    {
      "title": "입안 기구에 구역질이 나서 치료를 미룰 때",
      "href": "/concerns/gag-reflex-keeps-delaying-dental-care"
    }
  ],
  "sources": [
    {
      "title": "Guy’s and St Thomas’ NHS · 치과 진정 방법과 전신마취의 차이, 2026년 5월",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/sedation-options-dental-treatment"
    },
    {
      "title": "Wirral Community NHS · 정맥 의식하 진정의 의식·기억·국소마취와 안전 관찰",
      "href": "https://www.wchc.nhs.uk/resources/having-dental-treatment-under-intravenous-conscious-sedation/"
    },
    {
      "title": "Rotherham NHS · 치과 정맥 진정 후 보호자와 귀가 준비",
      "href": "https://www.therotherhamft.nhs.uk/patients-and-visitors/patient-information/dental-iv-sedation-escort-information"
    }
  ],
  "updated": "2026-10-07",
  "publishedAt": "2026-10-07T09:00:00+09:00"
},
{
  "slug": "deep-cavity-can-the-nerve-be-preserved",
  "title": "충치가 깊다는데 신경을 살려 볼 수 있대요. 치료를 미루는 건 아닐까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "충치 치료",
  "concern": "설명이 달라 결정하기 어려워요",
  "description": "천안에서 깊은 충치의 신경 보존을 제안받았을 때 선택적 충치 제거·치수 치료와 신경치료의 차이, 치료 중 계획 변경과 이후 관찰을 준비합니다.",
  "situation": "천안에서 어금니 충치 치료를 상담받았습니다. 신경치료가 필요할 수 있다는 말과 신경을 살려 보자는 말을 함께 들으니, 덜 치료했다가 나중에 더 아파지는 것은 아닌지 걱정됩니다.",
  "answer": "깊은 충치라도 치아 안쪽 치수의 상태와 남은 치아 구조에 따라 보존을 고려할 수 있습니다. 선택적으로 충치를 제거하고 밀폐하는 방법과 노출된 치수를 치료하는 방법은 다르며, 치료 중 확인한 소견에 따라 신경치료로 계획이 바뀔 수 있습니다. 시도할 조건과 바꿀 기준, 재검 계획을 함께 확인하세요.",
  "checks": [
    "찬 자극이 사라진 뒤에도 통증이 이어지는지, 가만히 있거나 밤에도 아픈지",
    "충치 깊이와 치수 사이의 구조, 치아를 다시 수복할 수 있는지",
    "노출된 치수가 있다면 실제 조직 상태와 출혈 조절 가능 여부",
    "치료 뒤 밀폐·최종 수복·재검까지의 계획"
  ],
  "choices": [
    {
      "condition": "치수가 정상 또는 회복 가능한 염증으로 평가되고 깊은 충치가 있다면",
      "option": "치수 노출을 줄이는 선택적 충치 제거와 밀폐 수복 등을 검토합니다.",
      "limit": "충치를 무조건 남겨도 된다는 뜻은 아니며 적절한 대상 선정이 필요합니다."
    },
    {
      "condition": "치수가 노출됐어도 보존 조건이 맞는다면",
      "option": "치수복조나 부분·전체 치수절단술 등 생활치수 치료를 고려합니다.",
      "limit": "남길 조직의 상태를 확인해야 하며 모든 깊은 충치에 적용하지 않습니다."
    },
    {
      "condition": "치수 보존이 적절하지 않은 상태로 확인된다면",
      "option": "신경치료 등 다른 치료로 전환할 이유와 치아 유지 가능성을 설명받습니다.",
      "limit": "처음의 희망과 치료 도중 확인된 사실을 구분해야 합니다."
    }
  ],
  "unknown": "통증의 유무나 엑스레이 한 장만으로 신경을 반드시 살릴 수 있다고 약속할 수 없습니다. 얼굴이 붓거나 열이 나고 통증이 커지면 예정일보다 빨리 진료를 요청하세요. 호흡·삼킴 곤란이 동반되면 즉시 응급 평가가 필요합니다.",
  "prepare": [
    "통증이 시작된 시점과 자극 후 지속 양상",
    "기존 영상·견적·설명 중 이해되지 않았던 부분",
    "복용약과 치료받을 수 있는 날짜",
    "보존 시도 후 추가 치료가 필요한 경우의 비용 질문"
  ],
  "localHeading": "천안에서 충치 치료 상담을 준비하신다면",
  "localAdvice": "천안에서 깊은 충치 치료를 고민하신다면 신경 보존을 원하는 마음과 다시 아플까 걱정되는 부분을 함께 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫 검사에서 알 수 있는 범위와 치료 도중 판단할 부분, 추후 재검 일정을 나누어 상의하세요.",
  "related": [
    {
      "title": "신경치료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "신경치료와 임플란트를 비교하기 전",
      "href": "/guide/compare/root-canal-vs-implant"
    },
    {
      "title": "통증이 없는데 신경치료를 권유받았을 때",
      "href": "/concerns/root-canal-recommended-without-toothache"
    }
  ],
  "sources": [
    {
      "title": "AAPD · 영구치 생활치수 치료 지침, 2025",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/silver-diamine-fluoride-for-dental-caries-management-in-children-and-adolescents-including-those-with-special-health-care-needs2/"
    },
    {
      "title": "AAE · 생활치수 치료 입장문, 2021",
      "href": "https://www.aae.org/wp-content/uploads/2021/05/VitalPulpTherapy_PositionStatement_v2.pdf"
    },
    {
      "title": "ADA · 보존적인 충치 제거와 수복 치료 지침 안내, 2023",
      "href": "https://www.ada.org/about/press-releases/american-dental-association-releases-new-tooth-decay-treatment-guideline"
    },
    {
      "title": "NHS · 치아 감염에서 신속한 평가가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-10-08",
  "publishedAt": "2026-10-08T09:00:00+09:00"
},
{
  "slug": "orthodontic-wire-poking-cheek-before-visit",
  "title": "교정 철사가 볼을 찔러요. 다음 예약일까지 참아야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "치아교정",
  "concern": "다음 예약까지 버티기 힘들어요",
  "description": "아산에서 교정 철사가 볼을 찌르거나 장치가 느슨해졌을 때 임시 보호와 치과 연락, 조기 점검이 필요한 불편을 나누어 정리합니다.",
  "situation": "아산에서 치아교정을 받고 있는데 뒤쪽 철사가 볼 안쪽을 긁어 식사와 대화가 불편합니다. 다음 예약은 아직 남았고, 사소한 일로 연락하는 것 같아 망설여집니다.",
  "answer": "교정 장치가 볼을 찌르거나 상처를 내면 정기 예약일까지 무조건 참지 말고 치료 중인 치과에 연락하세요. 교정용 왁스는 마찰을 잠시 줄이는 데 쓰지만 수리를 대신하지 않습니다. 철사 파손·이탈·브래킷 흔들림과 식사·수면에 미치는 영향을 알려 점검 시점을 정해야 합니다.",
  "checks": [
    "위아래·좌우 어느 부위가 언제부터 찌르는지",
    "철사 끝인지, 붙인 장치나 어금니 고리가 흔들리는지",
    "왁스로 보호해도 계속 아픈지, 식사·수면이 어려운지",
    "부품이 떨어진 뒤 기침·호흡 곤란 등 다른 문제가 생겼는지"
  ],
  "choices": [
    {
      "condition": "장치가 문지르는 불편이 있고 임시 보호가 가능하다면",
      "option": "안내받은 교정용 왁스로 마찰을 줄이고 치과에 점검 시점을 문의합니다.",
      "limit": "왁스를 붙였다고 장치가 정상으로 돌아온 것은 아닙니다."
    },
    {
      "condition": "철사가 찌르거나 장치가 느슨해 통증이 계속된다면",
      "option": "정기 예약보다 빠른 장치 점검·조정이 필요한지 안내받습니다.",
      "limit": "직접 잡아당기거나 자르기보다 상태에 맞는 지시를 먼저 받으세요."
    },
    {
      "condition": "부품 이탈 뒤 숨쉬기 어렵거나 질식 증상이 있다면",
      "option": "즉시 119 등 응급 도움을 요청합니다.",
      "limit": "일반적인 장치 수리 예약을 기다리는 상황과 다릅니다."
    }
  ],
  "unknown": "사진만으로 철사의 위치와 상처 깊이, 부품 상태를 모두 알 수 없습니다. 입을 다물기 어렵거나 출혈이 멎지 않는 경우, 부종·발열이 동반되는 경우에도 빠른 평가가 필요합니다. 삼킨 것 같다는 추측만으로 안전하다고 판단하지 마세요.",
  "prepare": [
    "불편한 위치가 보이는 사진은 치과가 안내한 경로로 전달",
    "최근 장치를 조정한 날짜와 다음 예약일",
    "씹기·말하기·잠자기 중 특히 힘든 상황",
    "떨어진 부품이 이미 입 밖에 있다면 깨끗한 용기에 보관"
  ],
  "localHeading": "아산에서 치아교정 상담을 준비하신다면",
  "localAdvice": "아산에서 천안 불당동으로 치아교정 장치 점검을 계획한다면 먼저 치료 중인 치과에 연락해 불편한 부위와 장치 종류를 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 치과에서 치료 중이라면 임시 불편 완화와 전체 교정 계획의 변경을 구분해 가능한 진료 범위부터 확인하세요.",
  "related": [
    {
      "title": "치아교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "투명교정 장치가 잘 맞지 않을 때",
      "href": "/concerns/clear-aligner-not-fitting-next-tray"
    },
    {
      "title": "유지장치가 맞지 않을 때",
      "href": "/concerns/removable-retainer-no-longer-fits"
    }
  ],
  "sources": [
    {
      "title": "Royal Devon NHS · 교정 장치의 통증·파손·철사 자극, 2025년 4월",
      "href": "https://www.royaldevon.nhs.uk/media/hzsiu5vu/what-to-do-if-you-have-a-problem-with-your-brace-rd-18-236-003.pdf"
    },
    {
      "title": "Plymouth NHS · 고정식 교정 장치가 손상됐을 때",
      "href": "https://www.plymouthhospitals.nhs.uk/display-pil/pil-what-to-do-if-your-fixed-brace-breaks-5549"
    },
    {
      "title": "NHS · 호흡 곤란과 질식 증상의 응급 평가",
      "href": "https://www.nhs.uk/symptoms/shortness-of-breath/"
    },
    {
      "title": "NHS · 긴급 치과 평가가 필요한 출혈·부종·통증",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    }
  ],
  "updated": "2026-10-08",
  "publishedAt": "2026-10-08T09:00:00+09:00"
},
{
  "slug": "heart-valve-antibiotics-before-dental-scaling",
  "title": "심장 판막 수술을 했는데 스케일링 전에 항생제를 먹어야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "스케일링",
  "concern": "기존 질환 때문에 치료가 걱정돼요",
  "description": "홍성에서 심장 판막 수술 후 스케일링을 준비할 때 예방 항생제의 대상, 심장 진료 기록과 복용약 확인, 처방과 방문 일정을 나누어 정리합니다.",
  "situation": "홍성에서 잇몸 출혈 때문에 스케일링을 예약하려는데 예전 심장 판막 수술이 마음에 걸립니다. 항생제를 미리 먹으라는 말을 들은 것 같지만 약 이름과 복용 시점이 기억나지 않습니다.",
  "answer": "인공 심장 판막이나 판막 수리에 사용한 인공 재료가 있는 경우 등 일부 고위험 심장 상태에서는 잇몸을 조작하는 치과 처치 전 예방 항생제가 권고됩니다. 모든 심장병이나 모든 치과 방문에 필요한 것은 아닙니다. 수술 종류와 예정된 처치를 확인한 뒤 담당 의료진이 필요 여부와 처방·복용 시점을 정해야 합니다.",
  "checks": [
    "판막 교체인지 수리인지, 인공 판막·재료의 종류와 수술 기록",
    "과거 감염성 심내막염 여부와 심장 주치의의 안내",
    "약물 알레르기와 현재 항생제·항응고제 등 복용약",
    "이번 방문이 검사만인지 스케일링 등 잇몸 처치를 포함하는지"
  ],
  "choices": [
    {
      "condition": "예방이 권고되는 심장 상태이며 해당 치과 처치를 한다면",
      "option": "심장 병력과 알레르기를 확인한 뒤 예방 항생제 처방·복용 안내를 받습니다.",
      "limit": "남은 약이나 예전 처방을 스스로 재사용하지 마세요."
    },
    {
      "condition": "수술 종류나 예방 필요 여부가 명확하지 않다면",
      "option": "수술 요약·판막 카드·주치의 의견 등을 치과와 공유해 확인합니다.",
      "limit": "환자분 혼자 병명을 추측하거나 약을 선택할 필요는 없습니다."
    },
    {
      "condition": "해당 고위험 심장 상태가 아니라면",
      "option": "현재 지침과 개인 상태에 맞게 예방 약이 필요한지 설명받습니다.",
      "limit": "불안하다는 이유만으로 모든 방문에 항생제를 추가하지 않습니다."
    }
  ],
  "unknown": "예방 항생제와 항응고제 조절은 서로 다른 문제입니다. 평소 심장약을 스스로 끊지 마세요. 원인 모를 발열이나 오한, 새로 심해진 전신 증상이 있으면 스케일링 준비보다 의료진 평가가 먼저일 수 있으므로 심장 병력을 알리고 신속히 상담하세요.",
  "prepare": [
    "심장 수술 요약·판막 카드 또는 주치의 진료 안내",
    "현재 약 목록과 과거 항생제 이상 반응",
    "스케일링 예정일과 처방 받을 수 있는 기관",
    "이미 항생제를 복용했다면 약 이름·시각·양"
  ],
  "localHeading": "홍성에서 스케일링 상담을 준비하신다면",
  "localAdvice": "홍성에서 천안 불당동으로 스케일링 상담을 오신다면 예약할 때 심장 판막 수술 이력을 먼저 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 필요한 심장 진료 자료와 예방 처방 확인이 방문 전에 가능한지 상의하면, 긴 이동 후 준비가 부족해 다시 방문하는 일을 줄이는 데 도움이 됩니다.",
  "related": [
    {
      "title": "스케일링 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "혈액을 묽게 하는 약을 먹고 발치가 필요할 때",
      "href": "/concerns/tooth-extraction-while-taking-blood-thinners"
    },
    {
      "title": "최근 스케일링 후 잇몸 치료를 권유받았을 때",
      "href": "/concerns/deep-gum-treatment-after-recent-scaling"
    }
  ],
  "sources": [
    {
      "title": "미국심장협회 AHA · 감염성 심내막염과 치과 처치, 2026년 7월 검토",
      "href": "https://www.heart.org/en/health-topics/infective-endocarditis"
    },
    {
      "title": "ADA · 치과 처치 전 예방 항생제의 대상과 적용",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/antibiotic-prophylaxis"
    },
    {
      "title": "AHA · 감염성 심내막염 예방 환자 카드",
      "href": "https://professional.heart.org/-/media/files/health-topics/infective-endocarditis/infective-endocarditis-wallet-card.pdf?la=en"
    },
    {
      "title": "ADA · 치과 처치와 항응고제·항혈소판제 복용 조정",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/oral-anticoagulant-and-antiplatelet-medications-and-dental-procedures"
    }
  ],
  "updated": "2026-10-08",
  "publishedAt": "2026-10-08T09:00:00+09:00"
},
{
  "slug": "child-cavity-silver-fluoride-black-stain",
  "title": "아이 충치에 약을 바르면 검게 변한대요. 그냥 썩게 두는 건 아닌가요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "소아 충치",
  "concern": "아이에게 맞는 치료인지 걱정돼요",
  "description": "예산에서 아이 충치에 SDF를 제안받았을 때 검은 착색과 충치 진행 억제의 차이, 적용 조건·다른 치료·재검 계획을 살펴봅니다.",
  "situation": "예산에서 아이 소아 충치 상담을 받았는데 약을 바르면 충치 부분이 검게 변할 수 있다고 합니다. 아이가 기계 소리를 무서워해 반가운 방법 같다가도 검은 치아로 지내게 하는 것이 미안합니다.",
  "answer": "SDF는 적절한 충치 병소에 발라 진행을 억제하는 데 쓰는 약제이며, 치료한 충치 부위가 검게 착색될 수 있습니다. 구멍을 채우거나 모든 치아 감염을 치료하는 방법은 아닙니다. 적용할 치아의 상태와 색 변화, 다른 선택지, 효과 확인과 추가 치료 계획을 설명받고 결정해야 합니다.",
  "checks": [
    "아이가 가만히 있거나 밤에도 아픈지, 잇몸 부종이나 고름은 없는지",
    "충치의 깊이·위치와 약을 바를 수 있는지",
    "앞니 등 웃을 때 보이는 부위에 남을 착색 범위",
    "치료 협조 정도, 다른 수복 방법과 재검 가능 일정"
  ],
  "choices": [
    {
      "condition": "치수 문제가 없는 적절한 충치로 평가된다면",
      "option": "SDF를 충치 관리 계획의 일부로 사용할지 상의할 수 있습니다.",
      "limit": "검게 변하는 점과 효과가 지속되는지 확인할 재검을 이해해야 합니다."
    },
    {
      "condition": "구멍의 모양이나 씹는 기능을 회복해야 한다면",
      "option": "충치 진행 억제와 별도로 수복 등 후속 치료를 검토합니다.",
      "limit": "약을 발랐다고 손상된 치아 모양이 돌아오는 것은 아닙니다."
    },
    {
      "condition": "자발통·지속 통증·붓기 등 다른 문제가 있다면",
      "option": "치수 상태를 평가하고 필요한 다른 치료를 계획합니다.",
      "limit": "아이에게 치료가 어렵다는 이유로 SDF만으로 해결된다고 가정하지 않습니다."
    }
  ],
  "unknown": "검은색이 됐다는 사실만으로 충치가 멈췄다고 확정할 수 없습니다. 치과에서 병소 상태를 확인해야 합니다. 제품 성분 알레르기 등 병력을 알리고, 국내에서 사용하는 제품과 실제 시행 가능 여부·비용은 진료 기관에 별도로 확인하세요.",
  "prepare": [
    "아이 나이와 통증·식사·잠의 변화",
    "알레르기와 복용약, 이전 치과 치료 경험",
    "색 변화에 관해 가족과 아이가 걱정하는 점",
    "재검을 받을 수 있는 일정과 궁금한 다른 치료 방법"
  ],
  "localHeading": "예산에서 소아 충치 상담을 준비하신다면",
  "localAdvice": "예산에서 천안 불당동으로 소아 충치 상담을 오신다면 아이가 힘들어하는 상황과 현재 통증 여부를 먼저 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. SDF 시행 여부나 당일 처치를 전제로 예약하지 말고, 검사 후 가능한 선택과 후속 방문 계획을 확인하세요.",
  "related": [
    {
      "title": "아이 진료를 상담할 때 살필 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "곧 빠질 젖니의 충치도 치료해야 할까요?",
      "href": "/concerns/baby-molar-cavity-treat-before-falling-out"
    },
    {
      "title": "새로 난 어금니가 누렇고 부서질 때",
      "href": "/concerns/child-new-molar-yellow-and-crumbling"
    }
  ],
  "sources": [
    {
      "title": "AAPD · SDF 충치 관리 진료 지침, 2025 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/r_chairside--guide25.pdf"
    },
    {
      "title": "ADA · SDF의 역할·착색·추가 수복과 추적 관찰",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/silver-diamine-fluoride"
    },
    {
      "title": "미국소아과학회 AAP · SDF 설명과 보호자의 동의",
      "href": "https://www.aap.org/en/patient-care/silver-diamine-fluoride-application-in-the-pediatric-medical-setting/silver-diamine-fluoride-discussing-indications-and-obtaining-informed-consent/"
    },
    {
      "title": "AAP · SDF 이후 관리와 치아 착색",
      "href": "https://www.aap.org/en/patient-care/silver-diamine-fluoride-application-in-the-pediatric-medical-setting/silver-diamine-fluoride-aftercare/"
    }
  ],
  "updated": "2026-10-08",
  "publishedAt": "2026-10-08T09:00:00+09:00"
},
{
  "slug": "dental-check-before-chemotherapy-extraction-worry",
  "title": "항암치료 전에 치과부터 가라는데, 안 아픈 이도 빼야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "항암 전 치과검사",
  "concern": "큰 치료를 앞두고 더 막막해요",
  "description": "당진에서 항암치료 전 치과검사를 준비할 때 발치가 필요한 근거, 치아를 남길 가능성, 항암 일정과 회복 기간을 의료진 사이에서 조율하는 방법을 정리합니다.",
  "situation": "당진에서 항암치료를 앞두고 치과검사를 권유받았습니다. 지금은 이가 아프지 않은데 발치까지 필요할까 봐 걱정되고, 치과 치료 때문에 항암 시작이 늦어질까 마음이 급합니다.",
  "answer": "항암 전 치과검사는 앞으로 감염이나 통증을 일으킬 수 있는 문제를 찾아 관리 계획을 세우는 과정입니다. 모든 치아를 예방적으로 빼는 것은 아닙니다. 치아를 남길 수 있는지와 치료할 시간, 항암치료 종류·일정·혈액검사 등을 함께 검토하고 치과와 종양내과가 필요한 처치와 시점을 조율해야 합니다.",
  "checks": [
    "항암치료 시작 예정일과 약제·치료 계획",
    "현재 충치·잇몸병·뿌리 주변 감염과 치아를 유지할 가능성",
    "최근 혈액검사, 복용약과 뼈에 영향을 주는 주사 치료 여부",
    "처치 후 회복 확인과 항암 중 연락할 진료팀"
  ],
  "choices": [
    {
      "condition": "치아를 보존할 수 있고 치료·확인 시간이 확보된다면",
      "option": "충치·신경·잇몸 치료 등으로 문제를 안정시키는 방법을 검토합니다.",
      "limit": "남길 수 있다는 판단과 항암 전 필요한 범위는 치아마다 다릅니다."
    },
    {
      "condition": "보존이 어렵거나 감염 위험이 큰 치아가 있다면",
      "option": "발치 필요성과 상처 회복을 확인할 일정을 항암 진료팀과 협의합니다.",
      "limit": "통증 유무나 인터넷 기준만으로 발치를 결정하지 않습니다."
    },
    {
      "condition": "항암 시작이 임박해 모든 처치를 마치기 어렵다면",
      "option": "지금 필요한 처치와 나중에 할 수 있는 치료의 우선순위를 정합니다.",
      "limit": "환자분이 항암 날짜를 임의로 미루거나 치과 처치를 서둘러 확정하지 않습니다."
    }
  ],
  "unknown": "치과검사를 받았다고 항암 중 구강 합병증이 전혀 생기지 않는 것은 아닙니다. 항암 중 발열·오한, 갑자기 커지는 부종, 지속 출혈이나 물을 마시기 어려운 통증이 생기면 정기 치과 예약을 기다리지 말고 항암 진료팀에 즉시 연락하세요. 숨쉬기·삼키기가 어렵다면 응급 평가가 우선입니다.",
  "prepare": [
    "항암 계획서·시작 예정일과 담당 진료팀 연락 방법",
    "치과에 제공 가능한 최근 혈액검사와 약 목록",
    "기존 영상·치료계획, 흔들리거나 반복해서 붓는 위치",
    "발치 두려움·식사 문제·함께 이동할 보호자 일정"
  ],
  "localHeading": "당진에서 항암 전 치과검사를 준비하신다면",
  "localAdvice": "당진에서 천안 불당동으로 항암 전 치과검사를 오신다면 예약 단계에서 항암 시작 예정일을 먼저 알려주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 검사, 필요한 처치, 회복 확인을 나누어 상의하고 항암 진료기관과 자료를 어떻게 주고받을지 확인하세요. 당일 발치나 치료 완료를 전제로 이동하지 않는 것이 좋습니다.",
  "related": [
    {
      "title": "치과 상담을 준비할 때 살필 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "신경치료의 과정과 판단",
      "href": "/guide/root-canal"
    },
    {
      "title": "골다공증 약을 먹고 발치를 권유받았을 때",
      "href": "/concerns/osteoporosis-medication-before-tooth-extraction"
    }
  ],
  "sources": [
    {
      "title": "NCI · 항암치료 전 구강 평가와 치료 우선순위",
      "href": "https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat/oral-complications-hp-pdq"
    },
    {
      "title": "NCI · 환자를 위한 암 치료의 구강 합병증 안내",
      "href": "https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat/oral-complications-pdq"
    },
    {
      "title": "NIDCR · 암 치료 전 치과검사와 진료팀 간 협력",
      "href": "https://www.nidcr.nih.gov/health-info/cancer-treatments"
    }
  ],
  "updated": "2026-10-10",
  "publishedAt": "2026-10-10T22:27:06+09:00"
},
{
  "slug": "dark-root-canal-tooth-internal-bleaching-or-crown",
  "title": "신경치료한 앞니 하나만 어두워요. 색 때문에 크라운을 해야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "치아미백",
  "concern": "웃을 때마다 한 치아가 신경 쓰여요",
  "description": "서산에서 신경치료한 앞니의 변색을 상담할 때 내부 미백과 레진·라미네이트·크라운의 차이, 치아 구조와 재치료 여부, 색의 한계와 후속 관리를 정리합니다.",
  "situation": "서산에서 예전에 신경치료한 앞니 하나가 어두워져 웃을 때 신경 쓰입니다. 색을 맞추려면 멀쩡해 보이는 치아를 많이 깎거나 옆 치아까지 함께 씌워야 할까 걱정됩니다.",
  "answer": "색이 어두워졌다는 이유만으로 바로 크라운이 필요한 것은 아닙니다. 기존 신경치료와 충전 상태, 남은 치아 구조, 변색 원인을 먼저 확인합니다. 조건에 따라 내부 미백을 검토할 수 있고 수복 치료가 필요할 수도 있습니다. 색을 밝히는 목적과 치아를 보호·회복하는 목적을 나누어 설명받으세요.",
  "checks": [
    "신경치료 시기와 과거 외상, 변색의 변화",
    "통증·잇몸 부기와 기존 뿌리 치료·충전의 상태",
    "남은 치아 양, 균열과 큰 충전물·보철 여부",
    "원하는 색과 인접 치아 색, 감수할 치료 범위"
  ],
  "choices": [
    {
      "condition": "기존 치료와 구조를 확인한 뒤 미백을 시도할 수 있다면",
      "option": "내부 미백의 적합성, 경과 확인과 최종 충전 계획을 상담합니다.",
      "limit": "옆 치아와 완벽한 색 일치나 영구적인 결과를 보장하지 않습니다."
    },
    {
      "condition": "색뿐 아니라 치아 손상·큰 충전 등 수복할 이유가 있다면",
      "option": "레진·라미네이트·크라운 등 가능한 방법의 범위를 비교합니다.",
      "limit": "각 방법의 삭제량과 관리·재치료 부담이 다릅니다."
    },
    {
      "condition": "기존 신경치료나 뿌리 주변에 해결할 문제가 있다면",
      "option": "문제의 평가와 필요한 치료를 먼저 계획합니다.",
      "limit": "겉을 밝게 만드는 것만으로 내부의 문제가 해결되지는 않습니다."
    }
  ],
  "unknown": "미백 반응, 필요한 횟수와 최종 색은 검사 전에 확정할 수 없습니다. 미백에는 잇몸 자극 등 부작용과 드물게 치근 흡수 같은 합병증이 있어 적합성 평가와 추적 확인이 필요합니다. 부기·씹을 때 통증·잇몸 뾰루지가 생기면 미용 상담만 기다리지 말고 먼저 알려주세요.",
  "prepare": [
    "예전 신경치료·외상 시기와 영상이 있다면 사본",
    "평소 빛에서 찍은 색 변화 사진",
    "중요한 일정과 원하는 개선 정도",
    "치아를 깎는 범위·비용·추가 방문에 대한 걱정"
  ],
  "localHeading": "서산에서 앞니 치아미백 상담을 준비하신다면",
  "localAdvice": "서산에서 천안 불당동으로 치아미백 상담을 오신다면 앞니 하나의 신경치료 이력과 기존 보철 유무를 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 내부 미백 시행 여부와 본인에게 맞는 방법은 검사 후 확인하며, 색 확인이나 최종 충전을 위한 추가 방문도 함께 상의하세요.",
  "related": [
    {
      "title": "치아미백 가이드",
      "href": "/guide/whitening"
    },
    {
      "title": "미백 전에 생각할 기대와 한계",
      "href": "/guide/regret/whitening"
    },
    {
      "title": "신경치료 후 시간이 지나 아플 때",
      "href": "/concerns/root-canal-pain-years-later"
    }
  ],
  "sources": [
    {
      "title": "Leeds NHS · 신경치료 치아의 미백, 한계와 대안",
      "href": "https://www.leedsth.nhs.uk/patients/resources/tooth-whitening-information-for-adult-patients/"
    },
    {
      "title": "ADA · 치아 변색의 평가와 미백의 역할",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/whitening"
    },
    {
      "title": "AAE · 내부 미백을 통한 보존적 색 개선",
      "href": "https://endoondemand.aae.org/products/sp-19-internal-micro-bleaching-lessons-from-private-endodontic-practice"
    },
    {
      "title": "AAE · 신경치료 후 재치료가 필요한 상황",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/"
    }
  ],
  "updated": "2026-10-10",
  "publishedAt": "2026-10-10T22:27:06+09:00"
},
{
  "slug": "blood-pressure-high-only-at-dentist",
  "title": "치과에만 가면 혈압이 올라 치료를 못 받아요. 또 돌려보내질까 겁납니다.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "치과 치료와 혈압",
  "concern": "검사 숫자부터 무서워요",
  "description": "천안에서 치과 방문 때 혈압이 높아져 치료가 미뤄진 경우, 가정혈압 기록과 재측정, 약물 확인, 치과·내과 협의와 불안 조절을 준비하는 방법을 정리합니다.",
  "situation": "천안에서 치과 치료를 받으려는데 진료실 혈압이 높아 일정이 미뤄졌습니다. 집에서는 덜 높은 것 같은데 다음 방문에도 같은 일이 생길까 두렵고, 아픈 치아를 계속 방치하게 될까 걱정됩니다.",
  "answer": "치과에서의 통증이나 불안 때문에 혈압이 일시적으로 높아질 수 있지만, 한 번의 높은 수치를 단순한 긴장으로 단정해서도 안 됩니다. 안정 후 재측정, 평소 혈압·약·동반 질환과 치과 치료의 긴급도를 함께 평가합니다. 반복된다면 내과와 치과가 정보를 공유해 안전한 다음 단계를 정하는 것이 필요합니다.",
  "checks": [
    "치과에서 측정한 혈압과 재측정 결과·당시 증상",
    "올바른 방법으로 잰 가정혈압 기록과 기기",
    "평소 약 이름·복용 시각·최근 변경과 다른 약",
    "치통·부종의 정도, 필요한 처치의 긴급도와 불안 경험"
  ],
  "choices": [
    {
      "condition": "안정 후 재측정과 평소 기록을 함께 볼 수 있다면",
      "option": "진료실과 일상에서의 차이를 확인하고 치료 계획을 상담합니다.",
      "limit": "집에서 한 번 낮게 나왔다는 사실만으로 당일 처치를 확정하지 않습니다."
    },
    {
      "condition": "높은 혈압이 반복되거나 조절 상태가 불분명하다면",
      "option": "내과 평가와 치과 치료 시점·방법의 협의를 진행합니다.",
      "limit": "진료실 수치를 낮추려고 혈압약을 추가 복용하지 않습니다."
    },
    {
      "condition": "치통·감염 때문에 신속한 처치가 필요한 상황이라면",
      "option": "혈압과 전신 상태를 고려한 응급 처치·진료기관을 상의합니다.",
      "limit": "혈압이 높다는 이유로 모든 증상을 계속 집에서 참는 계획은 적절하지 않습니다."
    }
  ],
  "unknown": "가슴 통증, 숨참, 갑작스러운 시야 변화, 한쪽 힘 빠짐이나 말이 어눌해지는 증상은 혈압 숫자가 낮아지기를 기다리지 말고 119 등 응급 평가를 요청하세요. 증상이 없더라도 수축기 혈압이 180mmHg를 초과하거나 이완기 혈압이 120mmHg를 초과하면 최소 1분 뒤 다시 재고, 여전히 매우 높으면 즉시 의료진에게 연락하세요. 이는 치과 치료 가능 여부를 정하는 기준은 아닙니다. 이 글의 설명은 개인의 치료 허용 수치를 정하지 않습니다.",
  "prepare": [
    "최근 가정혈압의 날짜·시각·수치 기록",
    "혈압약과 감기약·진통제·보충제를 포함한 목록",
    "이전 치과에서 치료가 미뤄진 이유와 기록",
    "무서운 순간과 도움이 됐던 대응 방법"
  ],
  "localHeading": "천안에서 치과 치료와 혈압을 함께 상담하신다면",
  "localAdvice": "천안에서 치과 치료와 혈압 때문에 고민한다면 예약할 때 이전에 치료가 미뤄졌다는 점부터 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 당일 처치 가능 여부를 미리 단정하기보다 필요한 내과 자료와 상담 범위를 확인하고, 급히 도착해 바로 혈압을 재지 않도록 일정에 여유를 두세요.",
  "related": [
    {
      "title": "진료를 선택하고 상담하는 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "진정치료의 기대와 주의점",
      "href": "/guide/regret/sedation"
    },
    {
      "title": "마취 후 두근거린 경험이 있을 때",
      "href": "/concerns/heart-racing-after-dental-local-anesthetic"
    }
  ],
  "sources": [
    {
      "title": "ADA · 고혈압 환자의 치과 평가와 진료 고려사항",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/hypertension"
    },
    {
      "title": "AHA · 가정혈압 측정과 높은 수치의 대응",
      "href": "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home"
    },
    {
      "title": "AHA · 혈압약과 다른 약의 복용 관리",
      "href": "https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/managing-high-blood-pressure-medications"
    }
  ],
  "updated": "2026-10-10",
  "publishedAt": "2026-10-10T22:27:06+09:00"
},
{
  "slug": "child-bit-lip-after-dental-anesthesia",
  "title": "아이가 마취 후 입술을 씹었어요. 하얗게 붓고 헐었는데 감염인가요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "소아 치과 마취",
  "concern": "제가 잘 못 봐준 것 같아요",
  "description": "아산에서 아이가 치과 마취 후 입술을 씹어 붓고 헐었을 때 확인할 변화, 추가 손상 예방, 재진료와 응급 평가가 필요한 신호를 정리합니다.",
  "situation": "아산에서 아이가 치과 치료를 마치고 돌아오는 동안 입술을 씹었습니다. 처음엔 아프지 않다고 하더니 입술이 붓고 안쪽이 하얗게 헐어 보호자가 감염이나 마취 알레르기를 걱정하고 있습니다.",
  "answer": "마취로 감각이 둔한 동안 입술·볼·혀를 씹어 상처가 생길 수 있습니다. 이런 손상은 대개 회복되지만 출혈이나 감염이 동반될 수 있으므로 색만으로 정상 또는 감염을 단정하지 마세요. 치료한 치과에 상황을 알리고, 붓기·통증·열·식사와 수분 섭취 상태를 함께 전달해 필요한 평가를 받으세요.",
  "checks": [
    "치료와 마취를 받은 시각, 씹은 위치와 시점",
    "입술에 국한된 상처인지 얼굴·혀·목으로 번지는 부종인지",
    "발열·통증 악화·지속 출혈과 감각 회복 여부",
    "물을 마실 수 있는지, 아이의 활동과 전신 상태"
  ],
  "choices": [
    {
      "condition": "씹은 부위의 국소 상처로 평가되고 전신 상태가 괜찮다면",
      "option": "추가로 씹거나 뜯지 않도록 살피고 안내받은 통증·위생 관리를 합니다.",
      "limit": "하얗게 보인다는 이유로 상처 표면을 벗기지 않습니다."
    },
    {
      "condition": "부기·통증이 악화되거나 열·분비물·섭취 곤란이 있다면",
      "option": "치료한 치과 또는 소아 진료기관에 신속히 연락해 재평가를 받습니다.",
      "limit": "며칠 기다리면 낫는다고 정해 두고 악화를 참지 않습니다."
    },
    {
      "condition": "혀·목이 갑자기 붓거나 호흡·삼킴에 문제가 있다면",
      "option": "119 등 즉각적인 응급 평가를 요청합니다.",
      "limit": "씹어서 생긴 상처라고 가정하고 치과 연락만 기다리지 않습니다."
    }
  ],
  "unknown": "입술 부종의 원인과 상처 깊이, 약의 필요성은 직접 확인해야 합니다. 항생제나 성인용 구내염 약을 임의로 사용하지 마세요. 마취 감각이 안내받은 시간보다 오래 남거나 이상 증상이 지속되는 경우에도 치과에 알려 확인받으세요.",
  "prepare": [
    "처치 내용과 마취 시각, 귀가 후 관찰한 행동",
    "상처의 변화를 비교할 수 있는 사진",
    "아이 나이·체중, 약과 알레르기 정보",
    "통증·체온·물 마시는 양·소변 감소 여부"
  ],
  "localHeading": "아산에서 소아 치과 마취 뒤 입술 손상을 상담하신다면",
  "localAdvice": "아산에서 아이의 소아 치과 마취 후 상처 때문에 문의하신다면 먼저 치료한 치과에 마취 시각과 증상을 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 재방문 필요 여부와 현재 가능한 관리를 확인한 뒤 이동하고, 호흡 곤란이나 급격한 부종이 있다면 가까운 응급 진료가 우선입니다.",
  "related": [
    {
      "title": "아이 치과 진료를 상담하는 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "곧 빠질 유치의 충치 치료",
      "href": "/concerns/baby-molar-cavity-treat-before-falling-out"
    },
    {
      "title": "마취 뒤 두근거림과 알레르기가 걱정될 때",
      "href": "/concerns/heart-racing-after-dental-local-anesthetic"
    }
  ],
  "sources": [
    {
      "title": "AAPD · 소아 국소마취와 치료 후 입술·볼 손상",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_localanesthesia25.pdf"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 아이의 국소마취 후 입안 관리, 2026년 7월 검토",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/caring-your-childs-mouth-after-tooth-removal-under-local-anaesthetic"
    },
    {
      "title": "NHS SPS · 치과 국소마취 후 반응과 응급 알레르기 평가",
      "href": "https://sps.nhs.uk/articles/managing-reactions-to-dental-local-anaesthetic-injections/"
    },
    {
      "title": "Cambridge NHS · 소아 치과 수술 뒤 악화·감염 신호",
      "href": "https://www.cuh.nhs.uk/patient-information/post-operative-mouth-care-for-children-following-dental-extractions/"
    }
  ],
  "updated": "2026-10-10",
  "publishedAt": "2026-10-10T22:27:06+09:00"
},
{
  "slug": "black-triangles-after-gum-treatment-composite-bonding",
  "title": "잇몸 치료 뒤 앞니 사이가 검은 삼각형처럼 보여요. 레진으로 메우면 되나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "잇몸 치료 후 심미 수복",
  "concern": "빈틈을 메웠다가 관리가 어려워질까 걱정돼요",
  "description": "홍성에서 잇몸 치료 뒤 앞니 사이 검은 공간을 레진으로 줄일지 고민하는 환자분을 위해 치아 형태, 청소 가능성, 잇몸 재평가와 치료 선택의 한계를 정리합니다.",
  "situation": "홍성에 살며 잇몸 치료를 받은 뒤 앞니 사이의 검은 삼각형 공간이 신경 쓰입니다. 출혈은 줄었지만 웃는 모습이 어색해, 레진을 조금 붙여 바로 메울 수 있는지 알고 싶습니다.",
  "answer": "잇몸 상태가 안정되고 치아 형태와 청소 조건이 맞으면 레진으로 검은 공간을 줄이는 방법을 검토할 수 있습니다. 다만 치아에 재료를 더하는 치료가 잃어버린 잇몸과 뼈를 재생하는 것은 아닙니다. 빈틈을 얼마나 줄일지와 치료 뒤에도 관리할 수 있을지를 함께 판단해야 합니다.",
  "checks": [
    "치료 뒤 잇몸 출혈과 부기가 줄었는지, 추가 잇몸 치료가 필요한지 확인합니다.",
    "검은 공간의 크기뿐 아니라 치아 폭·접촉 위치·배열과 주변 조직을 평가합니다.",
    "레진을 더한 뒤 치아 사이를 어떤 도구로 청소할 수 있을지 설명받습니다."
  ],
  "choices": [
    {
      "condition": "잇몸 상태가 안정되고 무리한 형태 변화 없이 공간을 줄일 수 있다면",
      "option": "레진 수복으로 기대할 모양과 관리 방법을 비교합니다.",
      "limit": "공간의 완전한 폐쇄나 일정한 수명을 보장할 수는 없습니다."
    },
    {
      "condition": "빈틈을 막으려면 치아가 지나치게 넓어지거나 청소가 어려워진다면",
      "option": "일부 공간을 남기는 방법, 경과 관찰 또는 다른 치료의 평가를 상의합니다.",
      "limit": "교정이나 잇몸 수술이 누구에게나 필요한 대안은 아닙니다."
    },
    {
      "condition": "출혈·부기 등 잇몸 문제가 남아 있다면",
      "option": "필요한 잇몸 치료와 재평가 순서를 먼저 정합니다.",
      "limit": "레진으로 보이는 틈을 가려도 잇몸질환 자체가 치료되지는 않습니다."
    }
  ],
  "unknown": "사진만으로 레진의 적합성, 필요한 치아 수, 삭제 범위와 비용을 정할 수 없습니다. 이 글은 치료 선택을 위한 일반 정보이며 개인의 진단이나 결과를 대신하지 않습니다.",
  "prepare": [
    "잇몸 치료 날짜와 받은 치료 내용, 보유한 검사·사진 기록",
    "가장 신경 쓰이는 위치와 음식 끼임·발음·외관 중 우선순위",
    "현재 쓰는 치실·치간칫솔과 사용하기 어려운 부분"
  ],
  "localHeading": "홍성에서 앞니 사이 공간 상담을 준비한다면",
  "localAdvice": "예약할 때 ‘잇몸 치료 뒤 남은 검은 공간의 레진 수복 가능성을 상담하고 싶다’고 알려주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 첫 방문 평가와 실제 수복, 이후 점검이 각각 필요한지 확인해 이동 일정을 계획하세요.",
  "related": [
    {
      "title": "스케일링 뒤 틈과 시림이 생겼을 때",
      "href": "/concerns/gaps-between-teeth-after-scaling"
    },
    {
      "title": "스케일링과 잇몸 관리 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "홍성에서 방문 상담 준비하기",
      "href": "/area/hongseong"
    }
  ],
  "sources": [
    {
      "title": "스코틀랜드 치과 임상효과 프로그램 SDCEP · 치주치료 단계, 치간 퇴축과 돌출 수복물 관리",
      "href": "https://www.periodontalcare.sdcep.org.uk/guidance/managing-disease/periodontitis/"
    },
    {
      "title": "BMC Oral Health · 앞니 검은 공간의 레진 수복에 관한 무작위 임상연구",
      "href": "https://link.springer.com/article/10.1186/s12903-023-03102-y"
    },
    {
      "title": "미국치과의사협회 ADA · 심미 수복 전 질환 치료와 레진 수복물 관리",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/veneers"
    }
  ],
  "updated": "2026-10-11",
  "publishedAt": "2026-10-11T18:09:30+09:00"
},
{
  "slug": "upper-molars-hurt-after-cold-sinus-or-tooth",
  "title": "감기 뒤 윗어금니 여러 개가 아파요. 신경치료를 받아야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "감기 뒤 윗어금니 통증",
  "concern": "여러 이를 치료해야 할까 겁나요",
  "description": "예산에서 감기 뒤 여러 윗어금니가 아플 때 코·상악동 증상과 치아 원인을 함께 확인하고, 검사와 진료 의뢰, 치료 순서를 상담하는 방법을 정리합니다.",
  "situation": "감기를 앓은 뒤 코가 막히고 윗어금니 여러 개가 묵직하게 아픕니다. 예산에서 치과와 이비인후과 중 어디부터 가야 할지, 한꺼번에 신경치료를 받아야 하는지 걱정됩니다.",
  "answer": "감기 뒤 부비동염으로 치통을 느낄 수 있지만 치아 감염이 상악동에 영향을 주는 경우도 있습니다. 아픈 치아 수나 코 증상만으로 원인을 정하지 않고, 치아 검사와 필요한 의과 평가를 함께 고려합니다. 신경치료는 치료할 치아와 근거를 확인한 뒤 결정합니다.",
  "checks": [
    "감기·코막힘과 치통이 각각 시작된 시점",
    "한쪽인지 양쪽인지, 특정 치아에서 더 뚜렷한지",
    "씹기·온도 자극과의 관계, 잇몸·얼굴의 부기와 열",
    "이전 신경치료·발치 등의 기록과 현재 복용약"
  ],
  "choices": [
    {
      "condition": "검사에서 치아 내부 감염 등 치료할 원인이 확인되면",
      "option": "해당 치아의 보존 가능성과 필요한 처치를 상담합니다.",
      "limit": "주변 치아까지 아프게 느껴진다는 이유로 여러 치아의 신경치료를 함께 정하지 않습니다."
    },
    {
      "condition": "코·부비동 평가가 필요하거나 치아 검사만으로 설명이 어렵다면",
      "option": "이비인후과 등 필요한 진료를 의뢰받고 결과를 공유합니다.",
      "limit": "치과 검사에 큰 이상이 없다는 설명만으로 상악동염을 확정하지 않습니다."
    },
    {
      "condition": "원인이 아직 명확하지 않고 급한 위험 신호가 없다면",
      "option": "추가 평가와 재확인 시점, 악화 시 연락 방법을 정합니다.",
      "limit": "원인이 불분명한 상태에서 시험 삼아 신경치료를 시작하거나 무기한 기다리지 않습니다."
    }
  ],
  "unknown": "숨쉬거나 삼키기 어렵거나, 입안이 심하게 붓거나 입을 벌리기 어려워지면 즉시 응급 평가를 받으세요. 눈 주위의 부기·통증이나 갑작스러운 시야 문제가 있어도 응급실로 가야 하며, 호흡 곤란 등 위급한 상황에는 119를 요청하세요. 남은 항생제를 임의로 복용하지 마세요.",
  "prepare": [
    "증상 시작일과 좋아졌다 다시 심해진 시점",
    "코 증상·치아 통증·부기·체온을 구분한 메모",
    "기존 치과·이비인후과의 영상과 설명이 있다면 사본",
    "감기약·진통제·항생제 등의 이름과 복용 기간"
  ],
  "localHeading": "예산에서 감기 뒤 윗어금니 통증을 상담하신다면",
  "localAdvice": "예산에서 천안 방문을 준비한다면 예약할 때 감기 뒤 여러 윗어금니가 아프고 코 증상도 있다는 점을 함께 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫 방문에서 어떤 평가가 가능한지 확인하고, 위급한 증상이 있다면 장거리 이동보다 가까운 응급 진료를 우선하세요.",
  "related": [
    {
      "title": "신경치료의 과정과 상담 기준",
      "href": "/guide/root-canal"
    },
    {
      "title": "엑스레이는 괜찮다는데 어금니가 계속 불편할 때",
      "href": "/concerns/molar-discomfort-normal-xray"
    },
    {
      "title": "신경치료한 치아가 몇 년 뒤 다시 아플 때",
      "href": "/concerns/root-canal-pain-years-later"
    }
  ],
  "sources": [
    {
      "title": "NHS · 부비동염의 증상과 진료가 필요한 경우",
      "href": "https://www.nhs.uk/conditions/sinusitis-sinus-infection/"
    },
    {
      "title": "AAE · 치아 내부 감염에서 비롯된 상악동염의 진단과 치료",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2018/04/MaxillarySinusitis_PositionStatement_v1.pdf"
    },
    {
      "title": "NHS · 치성 농양의 치료와 응급 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-10-11",
  "publishedAt": "2026-10-11T18:09:30+09:00"
},
{
  "slug": "painless-impacted-wisdom-tooth-remove-or-monitor",
  "title": "사랑니가 누워 있지만 안 아파요. 예방적으로 뽑아야 할까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "사랑니",
  "concern": "안 아픈 이를 미리 빼야 할까요",
  "description": "당진에서 무증상 매복 사랑니의 예방 발치와 관찰을 고민하는 환자분을 위한 안내. 현재 병변과 앞으로의 위험, 수술 부담과 정기 점검 계획을 나누어 상담할 질문을 정리합니다.",
  "situation": "검진 영상을 보다가 아래 사랑니가 옆으로 누워 있다는 설명을 들었습니다. 당진에서 지내며 지금까지 별다른 통증 없이 식사했는데, 미리 빼자는 말에 괜히 수술을 받는 건지, 그대로 두었다가 앞 어금니까지 상하는 건지 걱정됩니다.",
  "answer": "사랑니가 누워 있다는 모양이나 통증 유무만으로 예방 발치를 결정하지 않습니다. 현재 사랑니와 앞 어금니에 병변이 있는지, 앞으로 문제가 생길 위험과 발치 자체의 위험은 어떤지 함께 평가합니다. 질환이나 상당한 위험이 없다면 정기 관찰을 선택할 수 있지만, 안 아프다는 이유만으로 검사와 점검을 생략하지는 않습니다.",
  "checks": [
    "정말 한 번도 불편하지 않았는지, 과거 붓기·음식 끼임·좋지 않은 맛이 있었는지 구분해 전달합니다.",
    "사랑니와 앞 어금니에 현재 확인된 충치·잇몸 문제·다른 병변이 있는지 설명받습니다.",
    "발치를 권하는 근거가 이미 생긴 손상인지, 앞으로의 위험인지 나누어 묻습니다.",
    "관찰과 수술 각각의 부담, 다음 검사 시점과 계획을 바꿀 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "현재 병변이 확인되고 사랑니와 관련된 치료가 필요하다면",
      "option": "병변의 종류와 앞 어금니 상태를 바탕으로 발치 등 필요한 치료를 검토합니다.",
      "limit": "아프지 않아도 치료가 필요할 수 있지만, 영상에 누워 보인다는 이유만으로 수술을 확정하지 않습니다."
    },
    {
      "condition": "현재 질환이 없고 앞으로의 위험도 크지 않다고 평가된다면",
      "option": "검진에서 확인할 항목과 재평가 시점을 정해 관찰하는 방법을 논의합니다.",
      "limit": "평생 문제가 없다는 보장은 아니며, 변화가 생기면 계획을 다시 판단합니다."
    },
    {
      "condition": "향후 질환 위험과 수술 위험을 비교하기 어렵다면",
      "option": "영상과 설명을 정리해 사랑니 수술 경험이 있는 의료진의 추가 의견을 구합니다.",
      "limit": "추가 상담이 반드시 발치로 이어지는 것은 아니며, 모든 경우에 추가 촬영이 필요한 것도 아닙니다."
    }
  ],
  "unknown": "언제 문제가 생길지, 앞으로 반드시 발치하게 될지, 개인의 수술 후 회복이 어떨지는 현재 증상이나 사진만으로 확정할 수 없습니다. 관찰을 선택할 때도 다음 점검 계획이 필요합니다.",
  "prepare": [
    "기존 사랑니 영상과 촬영 날짜, 이전에 들은 발치 또는 관찰 권고",
    "현재는 괜찮더라도 과거 붓기·통증·음식 끼임이 있었던 기록",
    "복용 중인 약과 질환, 수술 후 휴식이나 재방문이 어려운 일정",
    "가장 걱정되는 점이 수술 후 감각 변화인지, 앞 어금니 손상인지 정리한 질문"
  ],
  "localHeading": "당진에서 사랑니 상담을 준비한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 당진에서 방문하기 전 무증상 매복 사랑니의 발치 필요성을 상담하고 싶다고 알려주세요. 기존 영상이 있으면 가져가는 방법을 확인하고, 첫 평가와 실제 수술 일정을 나누어 문의하세요. 관찰을 선택할 때도 어느 곳에서 정기 점검을 이어갈지 정하면 이동 부담 때문에 확인이 끊기는 일을 줄일 수 있습니다.",
  "related": [
    {
      "title": "사랑니 진료 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "사랑니 발치와 지켜보기 비교",
      "href": "/guide/compare/wisdom-extraction-vs-wait"
    },
    {
      "title": "사랑니 잇몸이 부었다 가라앉기를 반복할 때",
      "href": "/concerns/wisdom-tooth-swelling-keeps-returning"
    },
    {
      "title": "신경과 가까운 사랑니의 뿌리를 남기자고 할 때",
      "href": "/concerns/wisdom-tooth-coronectomy-leaving-roots"
    }
  ],
  "sources": [
    {
      "title": "NHS · 사랑니 발치와 문제없는 사랑니의 정기 관찰",
      "href": "https://www.nhs.uk/tests-and-treatments/wisdom-tooth-removal/"
    },
    {
      "title": "NICE TA1 · 병변 없는 매복 사랑니와 발치 적응증",
      "href": "https://www.nice.org.uk/guidance/ta1/chapter/1-Recommendations"
    },
    {
      "title": "AAOMS · 사랑니의 질환 위험 평가와 적극적 관찰",
      "href": "https://aaoms.org/wp-content/uploads/2024/03/management_third_molar_white_paper.pdf"
    }
  ],
  "updated": "2026-10-11",
  "publishedAt": "2026-10-11T18:09:30+09:00"
},
{
  "slug": "new-dentures-speech-saliva-adaptation",
  "title": "틀니를 새로 했는데 발음이 새고 침이 많아요. 다시 만들어야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "새 틀니 적응",
  "concern": "사람들 앞에서 말을 꺼내기가 망설여져요",
  "description": "서산에서 새 틀니를 사용한 뒤 발음과 침 때문에 당황한 환자분을 위해 적응 과정과 맞음새 점검, 연습 방법, 조정 상담을 구분해 안내합니다.",
  "situation": "서산에서 생활하며 새 틀니를 받은 뒤 말을 할 때 혀가 걸리고 침이 고이는 느낌이 납니다. 가족은 시간이 지나면 괜찮다고 하지만 전화 통화도 조심스럽고, 큰맘 먹고 만든 틀니를 다시 제작해야 할까 걱정됩니다.",
  "answer": "새 틀니를 사용할 때 입안이 꽉 찬 느낌, 발음 변화와 침 증가를 경험할 수 있습니다. 다만 모든 불편을 적응 문제로 돌리지는 않습니다. 틀니가 움직이거나 딸깍거리고 통증이 있으면 맞음새와 입안 상태를 확인받으세요. 발음이 낯설다는 이유만으로 재제작부터 정하지 않고, 연습과 점검이 각각 필요한 부분을 나누어 봅니다.",
  "checks": [
    "처음 착용한 날짜와 발음이 특히 어려운 말이나 상황",
    "말할 때 틀니가 움직이는지, 소리가 나는지, 통증이 동반되는지",
    "침이 고이는 느낌이 언제 심하고 식사나 삼킴도 불편한지",
    "이전 틀니 사용 경험과 새 틀니의 착용·관리 안내"
  ],
  "choices": [
    {
      "condition": "큰 움직임이나 통증 없이 발음이 낯설게 느껴진다면",
      "option": "진료실에서 안내받은 착용법을 지키며 짧은 문장부터 소리 내어 읽고 변화와 어려움을 기록합니다.",
      "limit": "정해진 며칠 안에 모두 적응한다고 보장하지 않으며 불편이 지속되면 재평가합니다."
    },
    {
      "condition": "말할 때 틀니가 들뜨거나 딸깍거리고 아프다면",
      "option": "치과에서 맞음새와 맞물림, 닿는 부분을 점검하고 조정 가능성을 상담합니다.",
      "limit": "집에서 갈거나 구부리거나 접착제로 형태를 바꾸지 않습니다."
    },
    {
      "condition": "조정 후에도 불편이 남거나 제작 형태의 평가가 필요하다면",
      "option": "어떤 문제가 남았는지 확인한 뒤 추가 조정과 재제작 등 가능한 방법을 비교합니다.",
      "limit": "증상만으로 재제작 필요성이나 추가 비용을 확정할 수 없습니다."
    }
  ],
  "unknown": "갑자기 말이 어눌해지거나 얼굴 한쪽이 처지거나 한쪽 팔에 힘이 빠지는 증상은 하나만 나타나도 틀니 적응 문제로 기다리지 말고 즉시 119를 요청하세요. 틀니와 관련된 불편의 원인과 조정 범위는 실제 검사가 필요합니다.",
  "prepare": [
    "새 틀니와 이전 틀니가 있다면 함께 지참",
    "어려운 단어와 문장, 불편한 시간대를 적은 메모",
    "현재 받은 착용·세척 지침과 조정 이력",
    "곧 예정된 모임·업무·이동 일정과 가장 해결하고 싶은 불편"
  ],
  "localHeading": "서산에서 새 틀니 점검을 준비한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 서산에서 방문할 때는 새 틀니 사용 뒤 발음과 침이 불편하고, 움직임이나 통증이 있는지도 예약 시 함께 알려주세요. 첫 평가와 조정 뒤 재점검이 나뉠 수 있으므로 방문 계획을 확인하고, 진료 전에 어느 정도 착용하고 올지는 해당 치과의 안내를 받으세요.",
  "related": [
    {
      "title": "틀니 치료와 관리 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "틀니 선택 뒤 후회를 줄이기 위한 질문",
      "href": "/guide/regret/denture"
    },
    {
      "title": "부분 틀니와 전체 틀니 비교",
      "href": "/guide/compare/partial-vs-complete-denture"
    },
    {
      "title": "틀니가 늘 같은 잇몸을 누르고 아플 때",
      "href": "/concerns/denture-sore-same-spot"
    }
  ],
  "sources": [
    {
      "title": "Cambridge University Hospitals · 새 틀니의 침 증가와 발음 연습, 관리",
      "href": "https://www.cuh.nhs.uk/patient-information/denture-care-looking-after-your-dentures/"
    },
    {
      "title": "NHS · 틀니 적응과 치과에서 점검받을 증상",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    },
    {
      "title": "Leeds Teaching Hospitals · 부분 틀니 적응과 임의 조정 금지",
      "href": "https://www.leedsth.nhs.uk/patients/resources/removable-partial-dentures/"
    },
    {
      "title": "NHS · 갑작스러운 말하기 어려움과 뇌졸중 응급 신호",
      "href": "https://www.nhs.uk/conditions/stroke/symptoms/"
    }
  ],
  "updated": "2026-10-11",
  "publishedAt": "2026-10-11T18:09:30+09:00"
},
{
  "slug": "broken-night-guard-repair-or-replace",
  "title": "이갈이 장치에 금이 갔어요. 안 끼면 치아가 상할까 봐 겁나요.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "턱관절",
  "concern": "장치가 깨져 불안해요",
  "description": "천안에서 깨진 이갈이 장치와 교합안정장치를 점검할 때, 사용 중단과 수리·재제작의 조건 및 치아와 턱 불편 상담을 정리합니다.",
  "situation": "천안에서 밤마다 이갈이 장치를 사용하다가 한쪽에 금이 간 것을 발견했습니다. 장치 없이 자면 치아가 깨질 것 같고, 새로 만드는 비용도 부담돼 계속 끼워도 될지 망설입니다.",
  "answer": "금이 가거나 조각이 떨어진 장치는 사용을 멈추고 제공한 치과에 점검을 요청하세요. 다시 끼워지는 것만으로 안전한 사용을 확인할 수 없습니다. 장치의 손상과 맞음새, 현재 치아와 턱 증상을 함께 살핀 뒤 수리 또는 재제작을 비교합니다.",
  "checks": [
    "장치를 만든 시점, 손상을 처음 발견한 날, 떨어진 조각 유무를 확인합니다.",
    "최근 크라운·충전·교정 등 치아 치료 후 맞음새가 달라졌는지 알립니다.",
    "치아 통증·턱 통증·잠에서 깬 뒤 맞물림 변화가 있는지 따로 정리합니다."
  ],
  "choices": [
    {
      "condition": "손상 부위가 제한적이고 수리 뒤 적합성을 확보할 수 있다면",
      "option": "치과에서 수리 가능성을 평가합니다.",
      "limit": "사진이나 금의 길이만으로 수리 가능 여부를 확정할 수 없습니다."
    },
    {
      "condition": "변형·마모·파절 때문에 안정적인 사용이 어렵다면",
      "option": "재제작과 장치 사용 목적을 다시 상담합니다.",
      "limit": "새 장치의 재료·설계·제작 기간과 비용은 개별 확인 사항입니다."
    },
    {
      "condition": "장치 사용과 별개로 새 치아·턱 증상이 생겼다면",
      "option": "증상의 원인을 먼저 평가하고 관리 계획을 조정합니다.",
      "limit": "장치가 깨졌다는 사실만으로 치아가 이미 손상됐다고 단정하지 않습니다."
    }
  ],
  "unknown": "이 글은 밤에 사용하는 이갈이 장치·교합안정장치에 관한 안내입니다. 교정 유지장치, 수면무호흡 장치, 외상 치아를 고정한 철사는 목적과 대응이 다릅니다. 접착제로 붙이거나 끓는 물로 모양을 바꾸지 말고 장치 종류부터 확인하세요.",
  "prepare": [
    "깨진 장치와 찾을 수 있는 조각, 원래 보관함",
    "제작 병원과 날짜, 장치 사용 지시가 남아 있다면 함께 준비",
    "최근 치과 치료와 사용 전후 통증·맞물림 변화 메모"
  ],
  "localHeading": "천안에서 턱관절 장치 점검을 준비한다면",
  "localAdvice": "천안 불당동 서울비디치과로 방문할 때는 기존 장치의 종류와 제작 병원, 금이 간 위치를 먼저 알리세요. 첫 방문의 장치 평가와 수리·재제작 완료는 구분해 일정을 문의할 수 있습니다. 다른 병원에서 만든 장치의 보증이나 부품·재료 조건이 그대로 적용된다고 가정하지 마세요.",
  "related": [
    {
      "title": "턱관절 진료 가이드",
      "href": "/guide/inside-out/tmj"
    },
    {
      "title": "통증 없는 턱 소리와 장치 고민",
      "href": "/concerns/jaw-clicking-without-pain"
    }
  ],
  "sources": [
    {
      "title": "NHS Wales · 교합 장치의 사용 목적·맞음새·맞물림 변화 시 상담",
      "href": "https://primarycareone.nhs.wales/files/information-for-dental-service/all-wales-oral-surgery-referral-handbook-for-general-dental-practitioners-pdf/"
    },
    {
      "title": "Manchester University NHS · 깨진 구강 장치의 사용 중단과 치과 연락",
      "href": "https://mft.nhs.uk/app/uploads/sites/3/2018/09/UDH-121.pdf"
    },
    {
      "title": "NHS Business Services Authority · 교합 장치의 적합성 및 증상 재평가",
      "href": "https://faq.nhsbsa.nhs.uk/knowledgebase/article/KA-02042/en-us"
    },
    {
      "title": "Royal Berkshire NHS · 교합안정장치 점검과 손상·마모 뒤 상담(2025)",
      "href": "https://www.royalberkshire.nhs.uk/media/qy5b5zl4/caring-for-your-hard-bite-raising-appliance-michigan-splint_may25.pdf"
    }
  ],
  "updated": "2026-10-12",
  "publishedAt": "2026-10-12T09:00:00+09:00"
},
{
  "slug": "child-baby-tooth-knocked-out-do-not-replant",
  "title": "아이가 넘어져 유치가 통째로 빠졌어요. 다시 끼워 넣어야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "소아치과",
  "concern": "아이 앞니가 빠졌어요",
  "description": "아산에서 아이 유치가 외상으로 빠졌을 때, 영구치와 다른 응급 대응과 치아를 찾지 못한 경우의 확인, 이후 관찰을 정리합니다.",
  "situation": "아산에서 어린아이가 넘어져 앞니가 보이지 않습니다. 바닥에서 치아를 찾았지만 다시 끼워야 한다는 영구치 응급 안내가 떠올라 유치도 그렇게 해야 할지 혼란스럽습니다.",
  "answer": "외상으로 통째로 빠진 유치는 다시 심지 않습니다. 영구치 탈락과 대응이 다르므로 치아 종류가 불확실하면 즉시 치과에 문의하세요. 유치가 빠졌더라도 입안과 다른 손상은 확인해야 하며, 치아를 찾지 못했거나 호흡 이상이 있다면 그 사실을 바로 알리세요.",
  "checks": [
    "넘어진 시간과 부딪힌 장소, 빠진 치아를 찾았는지 정리합니다.",
    "치아가 원래 유치였는지, 최근 새로 난 영구치였는지 알립니다. 모르면 추측하지 않습니다.",
    "호흡 이상·의식 변화·반복 구토·멈추지 않는 출혈 등 동반 손상을 확인합니다."
  ],
  "choices": [
    {
      "condition": "통째로 빠진 유치로 확인된다면",
      "option": "재식하지 않고 상처와 주변 치아, 이후 영구치 발육을 관찰하는 계획을 상담합니다.",
      "limit": "빈자리가 생겼다는 이유만으로 모든 아이에게 장치가 필요한 것은 아닙니다."
    },
    {
      "condition": "치아를 찾지 못했거나 잇몸 안으로 들어간 가능성이 있다면",
      "option": "실제 탈락인지 다른 손상인지 진찰과 필요한 검사를 받습니다.",
      "limit": "눈에 안 보인다는 사실만으로 삼켰거나 빠졌다고 단정하지 않습니다."
    },
    {
      "condition": "영구치 탈락이거나 치아 종류가 불확실하다면",
      "option": "시간을 지체하지 말고 치과 응급 안내를 받습니다.",
      "limit": "이 유치 노트의 재식 금지 안내를 영구치에 그대로 적용하지 마세요."
    }
  ],
  "unknown": "유치 외상 뒤 영구치가 정상으로 나올지, 장치나 추가 처치가 필요한지는 손상과 발육 상태를 확인해야 합니다. 보호자가 직접 빈자리를 찌르거나 유치를 끼워 넣지 마세요. 호흡곤란·의식 이상이 있으면 119 등 응급 의료가 우선입니다.",
  "prepare": [
    "찾은 치아는 용기에 담아 가져가되 유치 재식을 시도하지 않기",
    "사고 시각·장소·아이 나이와 동반 증상 메모",
    "가능하면 이전 치아 사진과 이미 시행한 처치 정보"
  ],
  "localHeading": "아산에서 소아치과 외상 상담을 준비한다면",
  "localAdvice": "아산에서 천안 불당동 서울비디치과로 이동하기 전 아이 나이와 사고 시각, 치아를 찾았는지, 호흡이나 의식 변화 여부를 먼저 전달하세요. 응급 의료가 필요한 아이를 특정 치과까지 이동시키느라 지연하지 마세요. 진찰 가능한 일정과 필요한 진료 연결을 확인합니다.",
  "related": [
    {
      "title": "소아치과 진료 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "영구치가 통째로 빠진 경우",
      "href": "/concerns/permanent-tooth-knocked-out-in-accident"
    },
    {
      "title": "유치를 일찍 잃은 뒤 공간유지장치 고민",
      "href": "/concerns/child-early-baby-molar-loss-space-maintainer"
    }
  ],
  "sources": [
    {
      "title": "IADT · 현재 제공되는 치아 외상 지침과 유치·영구치 구분",
      "href": "https://iadt-dentaltrauma.org/guidelines-and-resources/guidelines/"
    },
    {
      "title": "AAPD · IADT 유치 외상 지침",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/guidelines-for-the-management-of-traumatic-dental-injuries-in-the-primary-dentition/"
    },
    {
      "title": "American Academy of Pediatrics · 유치 재식 금지와 찾지 못한 치아 평가",
      "href": "https://publications.aap.org/pediatrics/article/133/2/e466/30896/Management-of-Dental-Trauma-in-a-Primary-Care"
    },
    {
      "title": "IADT·Academy for Sports Dentistry · 2024 응급처치 교육 지침: 유치·영구치 구분",
      "href": "https://doi.org/10.1111/edt.12931"
    }
  ],
  "updated": "2026-10-12",
  "publishedAt": "2026-10-12T09:00:00+09:00"
},
{
  "slug": "white-lacy-mouth-patches-oral-lichen-planus",
  "title": "볼 안쪽에 하얀 그물무늬가 생겼어요. 편평태선이라는데 암인가요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "구강내과",
  "concern": "낯선 진단명이 두려워요",
  "description": "홍성에서 구강 편평태선 설명을 들었을 때, 흰무늬의 확인과 조직검사·증상 치료·정기 관찰을 구분해 상담을 준비합니다.",
  "situation": "홍성에서 볼 안쪽 흰무늬를 발견해 치과에 갔다가 구강 편평태선이라는 설명을 들었습니다. 아프지 않은데 조직검사와 정기 관찰 이야기가 나와 암이라는 뜻인지 걱정됩니다.",
  "answer": "구강 편평태선은 구강 점막의 염증성 질환이며 진단명 자체가 암을 뜻하지 않습니다. 다만 흰무늬만 보고 집에서 진단할 수 없고, 필요하면 조직검사로 확인합니다. 증상이 적으면 약 없이 관찰할 수 있어도 새 궤양·덩어리·변화가 생기면 다시 평가해야 합니다.",
  "checks": [
    "정확한 진단명과 조직검사를 이미 했는지, 결과를 확인할 날짜를 정리합니다.",
    "흰무늬가 시작된 시기와 통증·따가움·식사 불편, 최근 변화 부위를 알립니다.",
    "복용약과 최근 치과 재료 치료, 피부 등 입 밖의 증상이 있는지 함께 전달합니다."
  ],
  "choices": [
    {
      "condition": "진찰과 필요 검사로 확인되고 생활 불편이 적다면",
      "option": "정해진 간격으로 변화를 관찰하며 관리합니다.",
      "limit": "약을 안 쓰는 결정이 이후 검진까지 생략하라는 의미는 아닙니다."
    },
    {
      "condition": "따가움·통증 때문에 식사와 위생 관리가 어렵다면",
      "option": "증상 치료와 사용 방법, 재평가 시점을 상담합니다.",
      "limit": "처방 없이 피부용 스테로이드 등을 입안에 바르지 마세요."
    },
    {
      "condition": "새로운 궤양·덩어리 또는 양상이 다른 부위가 생겼다면",
      "option": "정기 예약을 기다리기보다 평가 시기를 다시 문의합니다.",
      "limit": "기존 진단명이 모든 새 변화를 설명한다고 단정하지 않습니다."
    }
  ],
  "unknown": "개인별 장기 경과나 위험을 사진 한 장으로 예측할 수 없습니다. 암이 아니니 영원히 걱정할 필요 없다는 보장과 반드시 암으로 변한다는 단정 모두 피해야 합니다. 조직검사 이유와 추적 관찰 기준을 설명받고 필요한 전문 진료 연결을 상담하세요.",
  "prepare": [
    "이전 진찰·조직검사 결과가 있다면 사본",
    "복용약 이름과 시작·변경 시점, 관련 치과 치료 기록",
    "평소 식사와 양치에서 불편한 자극, 새 변화 메모"
  ],
  "localHeading": "홍성에서 구강내과 상담을 준비한다면",
  "localAdvice": "홍성에서 천안 불당동 서울비디치과로 방문하려면 처음 들은 진단명과 조직검사 유무를 먼저 전달하세요. 구강내과 평가 또는 전문기관 연결이 필요한지, 첫 진찰과 검사 결과 확인을 어떻게 나눌지 문의합니다. 병원은 천안 불당동에 있으며 홍성 분원이 있다는 의미가 아닙니다.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입안 상처가 오래 낫지 않을 때",
      "href": "/concerns/mouth-ulcer-same-spot-over-three-weeks"
    }
  ],
  "sources": [
    {
      "title": "Cambridge University Hospitals · 구강 편평태선의 진단·증상 치료·관찰",
      "href": "https://www.cuh.nhs.uk/patient-information/lichen-planus-of-the-mouth/"
    },
    {
      "title": "University College London Hospitals · 구강 편평태선과 정기 재평가",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/lichen-planus"
    },
    {
      "title": "NHS · 편평태선과 구강 증상 관리",
      "href": "https://www.nhs.uk/conditions/lichen-planus/"
    }
  ],
  "updated": "2026-10-12",
  "publishedAt": "2026-10-12T09:00:00+09:00"
},
{
  "slug": "diarrhoea-after-dental-antibiotics",
  "title": "치과 항생제를 먹고 설사가 나요. 끝까지 먹어야 한다는데 참아야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "응급진료",
  "concern": "약 부작용이 걱정돼요",
  "description": "예산에서 치과 처방 항생제 복용 뒤 설사가 생겼을 때, 약 이름과 증상으로 상담을 준비하고 심한 설사·혈변·알레르기 응급 신호를 구분합니다.",
  "situation": "예산에서 치과 감염 치료를 받고 항생제를 복용한 뒤 설사가 시작됐습니다. 약을 끝까지 먹으라는 설명과 부작용이 걱정되는 마음 사이에서 다음 복용을 어떻게 해야 할지 망설입니다.",
  "answer": "항생제 복용 중 설사가 생기면 참으면서 계속 먹을지 혼자 정하기보다 처방 의료진이나 약사에게 바로 알리세요. 약 이름·복용 시각·설사 정도가 판단에 필요합니다. 심한 설사나 혈액·점액이 섞인 변, 탈수 등은 신속한 의료 평가가 필요하며 호흡곤란·입술이나 혀 부종은 119 응급 대응이 우선입니다.",
  "checks": [
    "약 봉투에서 항생제 이름과 용량, 복용을 시작한 날을 확인합니다.",
    "설사 시작 시각·횟수·혈액이나 점액·복통·열·소변 감소를 알립니다.",
    "최근 다른 항생제·다른 약 복용과 치과 감염의 붓기·통증 변화도 전달합니다."
  ],
  "choices": [
    {
      "condition": "항생제 복용 중 새 설사가 생겼으나 심한 증상이 없다면",
      "option": "처방 의료진 또는 약사에게 약 이름과 증상을 전하고 다음 복용 지시를 확인합니다.",
      "limit": "가벼워 보인다는 이유만으로 아무 연락 없이 오래 참지 마세요."
    },
    {
      "condition": "심한 설사·혈변·점액변·심한 복통이나 탈수 의심이 있다면",
      "option": "다음 복용 전 신속한 의료 평가를 받으며 해당 약의 중단·변경 지시를 확인합니다.",
      "limit": "지사제를 임의로 추가해 증상을 가리고 버티지 마세요."
    },
    {
      "condition": "숨쉬기 어렵거나 입술·혀·목이 붓는다면",
      "option": "119 등 응급 의료로 연결하며 의심 약을 다시 복용하지 않습니다.",
      "limit": "치과 연락이나 다음 예약을 기다리지 마세요."
    }
  ],
  "unknown": "설사만으로 약 알레르기나 C. difficile 감염을 확진할 수 없습니다. 항생제별 주의사항이 달라 이 글은 특정 용량의 복용·중단 처방을 대신하지 않습니다. 아목시실린 안내에는 심한 설사나 혈액·점액이 섞인 설사 시 중단하고 즉시 의료 도움을 받도록 명시돼 있습니다. 실제 약 이름을 확인하세요.",
  "prepare": [
    "약 봉투·처방전과 복용한 다른 약의 이름",
    "최근 복용 시각과 설사·열·복통·수분 섭취·소변 변화",
    "치과에서 받은 감염 치료와 이후 붓기·통증 경과"
  ],
  "localHeading": "예산에서 응급진료와 처방 상담을 준비한다면",
  "localAdvice": "예산에서 천안 불당동 서울비디치과로 이동하기 전에 처방 약과 설사 증상을 전화로 먼저 전달하세요. 심한 설사나 탈수는 가까운 의료기관 평가가 필요할 수 있어 특정 치과까지 이동하느라 지연하지 않습니다. 치아 감염 치료 일정과 약 부작용 평가를 함께 조정할 방법을 상의합니다.",
  "related": [
    {
      "title": "치과 응급진료 가이드",
      "href": "/guide/inside-out/emergency"
    },
    {
      "title": "항생제로 치통이 가라앉아도 치료가 필요한 이유",
      "href": "/concerns/toothache-returns-after-antibiotics"
    }
  ],
  "sources": [
    {
      "title": "NHS · 항생제의 부작용과 처방별 주의사항",
      "href": "https://www.nhs.uk/medicines/antibiotics/"
    },
    {
      "title": "NHS · 아목시실린의 설사·중대한 부작용 안내",
      "href": "https://www.nhs.uk/medicines/amoxicillin/side-effects-of-amoxicillin/"
    },
    {
      "title": "NHS · C. difficile 감염과 항생제 복용 후 설사 평가",
      "href": "https://www.nhs.uk/conditions/c-difficile/"
    },
    {
      "title": "NHS · 아목시실린 복용과 누락된 용량 안내",
      "href": "https://www.nhs.uk/medicines/amoxicillin/how-and-when-to-take-amoxicillin/"
    }
  ],
  "updated": "2026-10-12",
  "publishedAt": "2026-10-12T09:00:00+09:00"
},
{
  "slug": "full-arch-implant-food-trapped-under-bridge",
  "title": "전체 임플란트 아래에 음식이 껴요. 고정된 치아를 빼서 닦아야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "임플란트",
  "concern": "고정식 풀아치 아래 음식 끼임과 청소의 어려움",
  "description": "전체 임플란트 아래 음식이 끼고 냄새가 걱정될 때, 청소 도구가 닿는지와 잇몸 염증·보철 흔들림을 나누어 확인합니다. 보철을 분리할 조건과 진료 준비를 정리합니다.",
  "situation": "당진에서 생활하며 식사 뒤 고정된 치아 아래에 음식이 남는 느낌이 들고, 다시 큰 치료가 필요할까 봐 청소할 때마다 조심스러운 상황입니다.",
  "answer": "음식이 낀다는 이유만으로 전체 보철을 매번 분리하지는 않습니다. 집에서 닿지 않는 곳, 잇몸 상태와 보철의 안정성을 확인한 뒤 의료진이 전문 청소와 분리 필요성을 결정합니다.",
  "checks": [
    "어느 쪽에 무엇이 끼며 청소 뒤에도 남는지",
    "출혈·붓기·고름·나쁜 맛이나 흔들림이 있는지",
    "도구가 보철 아래를 실제로 통과하는지"
  ],
  "choices": [
    {
      "condition": "보철이 안정적이고 청소할 통로를 사용할 수 있을 때",
      "option": "현재 구조에 맞는 도구와 방법을 배워 관리",
      "limit": "잇몸 염증 여부는 별도로 확인해야 합니다."
    },
    {
      "condition": "도구가 닿지 않거나 같은 곳의 불편이 반복될 때",
      "option": "전문 청소와 보철 형태·청소 접근성 평가",
      "limit": "조정 또는 분리 범위는 진찰 뒤 정합니다."
    },
    {
      "condition": "출혈·붓기·고름 또는 흔들림이 동반될 때",
      "option": "잇몸과 임플란트 주위, 연결 부품을 함께 검사",
      "limit": "증상만으로 재수술이나 단순 나사 문제를 구분할 수 없습니다."
    }
  ],
  "unknown": "사진만으로 청소 공간의 적절함, 뼈 상태, 나사나 보철의 손상 여부를 확정할 수 없습니다.",
  "prepare": [
    "사용 중인 칫솔·치간 도구",
    "보철을 장착한 시기와 최근 점검 기록",
    "불편한 위치·시점과 증상 메모"
  ],
  "localHeading": "당진에서 이동한다면, 청소 교육과 필요한 검사를 함께 확인하세요",
  "localAdvice": "실제 진료 장소는 천안 불당동입니다. 당진에서 방문하기 전 기존 임플란트 보철 정보와 증상을 알려 필요한 자료를 확인하고, 정기 관리 장소와 갑작스러운 불편 때 연락할 곳을 구분해 두세요.",
  "related": [
    {
      "title": "임플란트 치료와 관리 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "전체 임플란트와 올온 방식 비교",
      "href": "/guide/compare/full-implant-vs-all-on"
    }
  ],
  "sources": [
    {
      "title": "ACP · 고정식 풀아치 임플란트 보철의 유지관리 입장문",
      "href": "https://www.prosthodontics.org/about-acp/position-statement-maintenance-of-full-arch-implant-restorations/"
    },
    {
      "title": "EFP · 임플란트 주위 질환 예방·치료 임상지침",
      "href": "https://www.efp.org/education/continuing-education/clinical-guidelines/guideline-on-treatment-of-peri-implant-diseases/"
    },
    {
      "title": "EFP · 임플란트 주위 질환과 경고 증상",
      "href": "https://www.efp.org/for-patients/dental-implants/peri-implant-diseases/"
    },
    {
      "title": "EFP · 임플란트 주위 질환 예방",
      "href": "https://www.efp.org/for-patients/dental-implants/peri-implant-disease-prevention/"
    }
  ],
  "updated": "2026-10-13",
  "publishedAt": "2026-10-13T14:25:59.347Z"
},
{
  "slug": "partial-denture-metal-clasp-visible",
  "title": "부분틀니의 금속 고리가 보여 웃기가 불편해요. 고리를 없앨 수 있나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "틀니",
  "concern": "웃을 때 보이는 부분틀니 고리와 남은 치아에 대한 걱정",
  "description": "부분틀니 금속 고리가 보여 웃음을 숨기게 될 때, 고리의 역할과 남은 치아 상태를 먼저 살핍니다. 덜 보이는 연결 방식과 브리지·임플란트의 조건, 조정 전 확인할 질문을 정리합니다.",
  "situation": "서산에서 생활하며 씹는 것은 나아졌지만 웃을 때마다 금속 고리가 눈에 들어와, 틀니를 했다는 사실이 드러날까 신경 쓰이는 상황입니다.",
  "answer": "금속 고리는 틀니가 제자리에 머물도록 돕는 부품이라 임의로 없애면 안 됩니다. 덜 보이는 방식이 가능한지, 남은 치아와 잇몸이 감당할 수 있는지를 함께 비교해야 합니다.",
  "checks": [
    "어떤 표정에서 어느 고리가 보이는지",
    "씹을 때 들뜸이나 치아 통증이 있는지",
    "고리를 거는 치아와 잇몸의 건강 상태"
  ],
  "choices": [
    {
      "condition": "현재 틀니는 편하고 보이는 부분만 신경 쓰일 때",
      "option": "기존 설계에서 개선 가능한 범위 평가",
      "limit": "부분 조정만으로 고리가 완전히 사라진다고 약속할 수 없습니다."
    },
    {
      "condition": "다른 연결 방식을 고려할 수 있을 때",
      "option": "어태치먼트 등 덜 보이는 방식 비교",
      "limit": "남은 치아의 치료와 비용·관리 부담이 추가될 수 있습니다."
    },
    {
      "condition": "틀니 이외의 방법도 비교하고 싶을 때",
      "option": "브리지 또는 임플란트 적합성 평가",
      "limit": "치아 삭제나 수술 여부 등 새로운 부담을 함께 고려해야 합니다."
    }
  ],
  "unknown": "사진만으로 고리를 옮기거나 없앨 수 있는지, 기존 틀니를 수정할 수 있는지 확정할 수 없습니다.",
  "prepare": [
    "현재 사용하는 부분틀니",
    "고리가 신경 쓰이는 표정의 사진",
    "제작 시기와 아프거나 헐거운 위치 메모"
  ],
  "localHeading": "서산에서 방문한다면, 지금 쓰는 틀니와 원하는 변화를 함께 가져오세요",
  "localAdvice": "실제 진료 장소는 천안 불당동입니다. 서산에서 이동하기 전 부분틀니 조정 상담임을 알리고, 첫 검사와 필요할 수 있는 제작·조정 방문을 나누어 일정과 비용 설명을 받으세요.",
  "related": [
    {
      "title": "틀니 선택과 적응 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "부분틀니와 전체틀니 비교",
      "href": "/guide/compare/partial-vs-complete-denture"
    }
  ],
  "sources": [
    {
      "title": "ADA·ACP · 부분틀니 연결 방식과 관리 안내",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/dentures-partial"
    },
    {
      "title": "Leeds NHS · 가철성 부분틀니 안내",
      "href": "https://www.leedsth.nhs.uk/patients/resources/removable-partial-dentures/"
    },
    {
      "title": "Leeds NHS · 브리지의 종류와 대안",
      "href": "https://www.leedsth.nhs.uk/patients/resources/bridges/"
    },
    {
      "title": "NHS · 틀니의 사용·관리와 점검이 필요한 증상",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    }
  ],
  "updated": "2026-10-13",
  "publishedAt": "2026-10-13T14:25:59.347Z"
},
{
  "slug": "orthodontic-roots-shortened-on-xray",
  "title": "교정 중 치아 뿌리가 짧아졌대요. 교정을 멈춰야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "치아교정",
  "concern": "치근흡수 때문에 치아를 잃을까 두렵고, 계속할지 멈출지 결정하기 어려운 상황",
  "description": "교정 중 엑스레이에서 발견한 치근흡수. 변화의 범위와 진행 여부, 남은 이동의 필요성을 비교하고 치료 조정과 유지계획을 질문하는 순서를 살펴봅니다.",
  "situation": "천안에서 치아교정을 받고 있습니다. 치아는 가지런해지고 있는데 뿌리가 짧아졌다는 말을 들었습니다. 끝까지 치료해도 되는지, 지금 멈추면 들인 시간과 비용이 헛될지 걱정됩니다.",
  "answer": "짧아졌다는 한마디만으로 교정 중단이나 치아의 수명을 결정하지 않습니다. 처음과 현재 영상의 변화, 남은 뿌리와 잇몸 지지, 추가 이동의 이익과 위험을 함께 평가해 계획을 다시 정합니다.",
  "checks": [
    "어느 치아의 어느 부위가 이전 영상과 달라졌는지",
    "촬영 조건을 고려해 실제 변화와 진행 여부를 확인했는지",
    "이전에 부딪힌 치아나 기존에 짧았던 뿌리가 있는지",
    "남은 이동의 목적과 계획을 줄였을 때 생기는 차이"
  ],
  "choices": [
    {
      "condition": "변화가 작고 남은 치료의 이익이 있다고 판단되는 경우",
      "option": "힘과 이동 계획, 확인 간격을 조정하며 진행을 논의합니다.",
      "limit": "작은 변화라는 이유만으로 이후 진행이 없다고 보장하지 않습니다."
    },
    {
      "condition": "진행이 의심되거나 변화가 커서 위험 재평가가 필요한 경우",
      "option": "능동적인 이동의 휴지, 해당 치아 이동 제한, 목표 수정 또는 종료를 검토합니다.",
      "limit": "휴지기간과 재개 여부를 인터넷 기준으로 정하지 않습니다."
    },
    {
      "condition": "교정 관련 변화인지 다른 치근흡수인지 분명하지 않은 경우",
      "option": "필요한 추가 검사와 관련 진료과 평가로 원인을 구분합니다.",
      "limit": "모든 경우에 CT나 신경치료가 필요한 것은 아닙니다."
    }
  ],
  "unknown": "검사 전에는 흡수의 원인과 정도, 앞으로의 진행 여부, 가능한 최종 배열을 확정할 수 없습니다. 현재 사진 한 장으로 치아가 몇 년 남았는지도 계산할 수 없습니다.",
  "prepare": [
    "교정 전·중간 영상과 촬영 날짜",
    "교정 시작 시점과 장치 변경 기록",
    "치아 외상·신경치료 이력 및 새로 생긴 증상",
    "계속 치료할 때와 줄여 마칠 때 각각 가장 걱정되는 점"
  ],
  "localHeading": "천안에서 치아교정 경과를 다시 상담한다면",
  "localAdvice": "천안에서 치아교정 중 치근흡수 설명을 들었다면 기존 병원 기록을 먼저 확보하고 상담 목적을 정리해 보세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 직장·학교 일정과 이동 부담을 고려해 기록 검토에 필요한 자료, 추가 검사 여부와 추적 방문 계획을 예약 전에 확인하면 도움이 됩니다.",
  "related": [
    {
      "title": "치아교정 선택 전에 살펴볼 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 후 후회와 계획 변경을 고민할 때",
      "href": "/guide/regret/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 — 교정치료 위험 설명 지침(2023 검토)",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/RISKS-OF-ORTHODONTIC-TREATMENT-GUIDANCE-ON-INFORMING-PATIENTS-2024.pdf"
    },
    {
      "title": "유럽근관치료학회 — 치근흡수 입장문(2023)",
      "href": "https://www.e-s-e.eu/fileadmin/user_upload/ESE_Position_Statement_-_Root_Resorption_2023_Final.pdf"
    },
    {
      "title": "네덜란드교정학회 승인 치근흡수 진료지침 연구(2019 공개·2020 게재)",
      "href": "https://academic.oup.com/ejo/article/42/2/115/5489277"
    },
    {
      "title": "영국교정학회 — 교정치료 동의와 계획 변경(2025)",
      "href": "https://bos.org.uk/wp-content/uploads/2025/05/CONSENT-IN-ORTHODONTICS-MAY-2025.pdf"
    }
  ],
  "updated": "2026-10-13",
  "publishedAt": "2026-10-13T14:25:59.347Z"
},
{
  "slug": "child-baby-molar-stainless-steel-crown-worry",
  "title": "아이 유치에 은색 크라운을 씌우자는데, 너무 큰 치료 아닌가요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "소아치과",
  "concern": "곧 빠질 유치에 금속관을 씌워야 하는지, 아이가 힘들어하거나 눈에 띄어 속상해하지 않을지 걱정되는 상황",
  "description": "유치 어금니의 은색 크라운을 권유받았을 때 충치 범위, 신경치료 여부, 씹는 기능과 외관, 치료 후 관리까지 비교하며 결정하는 질문을 정리합니다.",
  "situation": "아산에서 아이 충치를 상담했습니다. 작은 충치인 줄 알았는데 치아 전체에 은색 모자를 씌운다고 합니다. 그냥 메울 수는 없는지, 유치인데 꼭 해야 하는지 마음이 복잡합니다.",
  "answer": "은색 크라운이 필요한지는 유치라는 이름보다 충치 범위와 남은 치아, 치수 상태, 앞으로 사용할 기간을 함께 보고 판단합니다. 작은 수복이 가능한 경우와 치아 전체를 보호하는 편이 나은 경우를 구분해 설명받으세요.",
  "checks": [
    "어느 유치의 몇 개 면이 손상되었고 남은 치아가 얼마나 되는지",
    "치수 치료가 필요한지, 크라운만 계획된 것인지",
    "영구치로 교환되기까지 예상되는 기간과 현재 증상",
    "메우기·크라운·다른 대안의 이익과 한계",
    "마취와 치료 방법, 아이가 받아들일 수 있는 진행 방식"
  ],
  "choices": [
    {
      "condition": "손상 범위가 제한되고 적절한 수복이 가능한 경우",
      "option": "부분 수복과 예방·경과 관찰 계획을 비교합니다.",
      "limit": "작은 치료가 모든 큰 충치에서도 오래 유지되는 것은 아닙니다."
    },
    {
      "condition": "여러 면이 손상되거나 남은 치아를 감싸 보호할 필요가 있는 경우",
      "option": "기성 금속관 등 전체를 덮는 수복을 검토합니다.",
      "limit": "금속 색, 초기 물림의 변화, 추후 탈락·마모 가능성과 관리를 함께 설명받습니다."
    },
    {
      "condition": "깊은 충치나 감염, 수복하기 어려운 손상이 의심되는 경우",
      "option": "치수 상태와 치아 보존 가능성을 먼저 평가합니다.",
      "limit": "크라운만 씌우면 모두 해결되는 상황은 아니며 별도 치료 판단이 필요합니다."
    }
  ],
  "unknown": "입안을 보기 전에는 단순 수복이 가능한지, 치수 치료가 필요한지, 어떤 크라운이 적합한지 알 수 없습니다. 나이만으로 유치가 곧 빠질 것이라고 단정할 수도 없습니다.",
  "prepare": [
    "통증·식사 불편·붓기를 처음 느낀 시점",
    "이전 엑스레이와 충치 치료 기록",
    "알려진 금속 등 재료 알레르기와 복용 약 정보",
    "아이의 이전 진료 경험과 특히 두려워하는 과정"
  ],
  "localHeading": "아산에서 아이의 소아치과 상담을 준비한다면",
  "localAdvice": "아산에서 소아치과 진료를 위해 이동한다면 아이의 등하원과 보호자 일정까지 조정해야 할 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 기존 검사 자료를 가져갈 수 있는지, 상담과 치료가 나뉘는지, 치료 후 불편할 때 어떤 절차로 연락하는지 미리 확인해 이동 계획을 세워 보세요.",
  "related": [
    {
      "title": "부모 마음부터 살피는 소아치과 안내",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "아이의 소아치과 진료 안내",
      "href": "/treatments/pediatric"
    },
    {
      "title": "크라운 치료의 선택 기준",
      "href": "/treatments/crown"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 — 소아 수복치료 지침(2022 개정)",
      "href": "https://www.aapd.org/media/Policies_Guidelines/BP_RestorativeDent.pdf"
    },
    {
      "title": "케임브리지대학병원 — 유치 금속관의 일반적인 시술 방법(2023)",
      "href": "https://www.cuh.nhs.uk/patient-information/stainless-steel-crowns-conventional-technique-a-parents-guide/"
    },
    {
      "title": "가이스·세인트토머스 NHS — 어린이 금속관과 이후 관리(2026년 7월 검토)",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/stainless-steel-crowns-children"
    },
    {
      "title": "위럴 NHS — Hall 방식의 금속관 부모 안내(2025 검토)",
      "href": "https://www.wchc.nhs.uk/resources/stainless-steel-crowns-using-the-hall-technique/"
    }
  ],
  "updated": "2026-10-13",
  "publishedAt": "2026-10-13T14:25:59.347Z"
},
{
  "slug": "broken-instrument-left-in-root-canal",
  "title": "신경치료 중 기구가 부러져 안에 남았대요. 빼내지 않으면 위험한가요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "신경치료",
  "concern": "치아 안에 기구가 남았대요",
  "description": "홍성에서 신경치료 중 기구 파절 이야기를 듣고 불안한 분을 위한 안내. 제거·우회·경과 관찰의 판단 기준과 치아를 지키기 위해 확인할 질문을 정리합니다.",
  "situation": "홍성에서 신경치료를 받다가 가느다란 기구 일부가 뿌리 안에 남았다는 설명을 들었습니다. 그대로 두자니 몸에 문제가 생길까 두렵고, 꺼내려다 치아를 잃을 수 있다는 말도 이해하기 어렵습니다.",
  "answer": "기구가 남았다는 사실만으로 신경치료 실패나 발치가 결정되지는 않습니다. 조각의 위치, 그때까지 진행된 세척·소독, 감염과 남은 치아 구조를 함께 평가합니다. 제거의 이득과 치아 손상 위험을 비교해 제거·우회·유지 후 추적 또는 다른 치료를 검토합니다.",
  "checks": [
    "어느 치아의 어느 뿌리에 조각이 있고, 남은 길을 세척할 수 있는지 확인합니다.",
    "기구가 분리된 시점과 이전 감염 상태, 현재 증상·영상 소견을 비교합니다.",
    "제거를 시도할 때 잃을 치아 구조와 의뢰 필요성, 시도를 멈출 기준을 묻습니다."
  ],
  "choices": [
    {
      "condition": "접근할 수 있고 치아 손상을 줄이며 제거할 가능성이 있다면",
      "option": "기구 제거를 고려하고 이후 신경치료를 이어갑니다.",
      "limit": "조각을 꺼냈다고 치아의 장기 유지까지 보장되는 것은 아닙니다."
    },
    {
      "condition": "제거 위험이 크지만 필요한 치료와 추적을 할 수 있다면",
      "option": "조각 옆으로 길을 찾는 우회 또는 조각을 남기는 계획을 비교합니다.",
      "limit": "그대로 두는 결정에도 이유와 추적 일정, 계획을 바꿀 조건이 필요합니다."
    },
    {
      "condition": "감염이 지속되거나 접근·치아 보존에 한계가 있다면",
      "option": "근관치료에 숙련된 치과의사의 평가와 추가 치료 선택지를 상의합니다.",
      "limit": "수술이나 발치는 기구 파절 자체만으로 자동 결정하지 않습니다."
    }
  ],
  "unknown": "제거 가능성, 치아 보존 전망, 추가 비용과 방문 횟수는 조각의 존재만으로 정할 수 없습니다. 현재 평가에서 확인된 것과 아직 확인이 어려운 것을 나누어 설명받으세요.",
  "prepare": [
    "파절 전후 영상과 치료한 날짜·단계를 알 수 있는 기록",
    "통증·부기 등 변화와 설명받은 선택지의 메모",
    "복용약·알레르기 정보와 장거리 방문 때 어려운 일정"
  ],
  "localHeading": "홍성에서 신경치료 상담을 준비한다면",
  "localAdvice": "홍성에서 천안으로 이동하기 전, 신경치료 중 기구 파절을 평가받고 싶다고 알리고 기존 영상 전달 방법을 문의하세요. 첫날 검사와 제거 시도가 같은 날 가능한지는 미리 확정할 수 없습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "신경치료의 과정과 선택 기준",
      "href": "/guide/root-canal"
    },
    {
      "title": "재신경치료와 임플란트를 비교할 때",
      "href": "/guide/compare/re-root-canal-vs-implant"
    },
    {
      "title": "치근단수술의 판단 기준",
      "href": "/guide/inside-out/apicoectomy"
    }
  ],
  "sources": [
    {
      "title": "AAE 임상 해설 · 근관치료 합병증과 기구 파절 시 판단 (2026)",
      "href": "https://www.aae.org/specialty/what-happens-when-everything-goes-wrong-errors-and-complications-in-nonsurgical-root-canal-treatment-and-how-to-make-it-right/"
    },
    {
      "title": "Leeds NHS · 신경치료·재신경치료의 과정과 한계",
      "href": "https://www.leedsth.nhs.uk/patients/resources/understanding-your-endodontic-root-canal-treatment/"
    },
    {
      "title": "Wirral NHS · 신경치료 중 기구 분리와 후속 상담",
      "href": "https://www.wchc.nhs.uk/resources/having-root-canal-treatment/"
    },
    {
      "title": "AAE · 비수술 치료 이후 근관수술 선택",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-surgery/"
    }
  ],
  "updated": "2026-10-14",
  "publishedAt": "2026-10-14T09:00:00+09:00"
},
{
  "slug": "sinus-lift-before-upper-molar-implant",
  "title": "비염이 있는데 상악동 거상술을 해도 되나요? 코 치료부터 해야 할까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "임플란트",
  "concern": "비염 때문에 수술 순서가 걱정돼요",
  "description": "예산에서 비염이 있는 상태로 윗어금니 임플란트와 상악동 거상술을 준비하는 분을 위한 안내. 코 증상·병력 평가, 이비인후과 협진과 치료 순서의 질문을 정리합니다.",
  "situation": "예산에서 윗어금니 임플란트를 상담하다가 상악동을 올려야 한다는 말을 들었습니다. 평소 코가 자주 막히는데, 치아를 하나 채우려다 코 수술까지 받게 되는 건 아닌지 걱정됩니다.",
  "answer": "상악동 거상술은 윗어금니 위쪽 공기 공간의 안쪽 막을 들어 올려 임플란트를 위한 뼈 공간을 확보하는 과정입니다. 코 모양을 바꾸거나 코 안의 질환을 치료하는 수술과 목적이 다릅니다. 다만 코 증상과 과거 부비동 치료 이력에 따라 이비인후과 평가나 선행 치료가 필요한지 따로 확인합니다.",
  "checks": [
    "현재 코막힘·분비물·얼굴 불편과 반복 여부, 과거 부비동염 진단·수술 이력을 알립니다.",
    "임플란트를 놓을 자리의 남은 뼈와 상악동 상태를 영상과 진찰로 평가합니다.",
    "상악동 거상술의 필요성과 코 질환 치료의 필요성을 나누고 각각의 판단 근거를 묻습니다."
  ],
  "choices": [
    {
      "condition": "현재 조건에서 뼈 높이를 늘리는 방법이 적절하다면",
      "option": "상악동 거상술의 접근 방법과 임플란트 동시 식립 또는 단계적 식립을 비교합니다.",
      "limit": "남은 뼈와 초기 고정 조건에 따라 일정이 달라지고 수술 중 계획이 바뀔 수도 있습니다."
    },
    {
      "condition": "코 증상·병력이나 영상에서 추가 확인이 필요하다면",
      "option": "필요한 이비인후과 평가와 치과 치료의 순서를 정합니다.",
      "limit": "비염이라는 이름만으로 수술 가능 여부를 결정하거나 모두 코 수술을 받는 것은 아닙니다."
    },
    {
      "condition": "추가 수술 부담이 크거나 다른 회복 방법도 가능하다면",
      "option": "짧은 임플란트, 브릿지·틀니 등 적용 가능한 대안을 비교합니다.",
      "limit": "대안도 남은 뼈·주변 치아·맞물림에 조건이 있으며 누구에게나 수술을 피할 방법이 있는 것은 아닙니다."
    }
  ],
  "unknown": "코 증상만으로 상악동 상태나 수술 가능 여부를 확정할 수 없습니다. 필요한 검사, 이식재, 수술 범위, 회복 기간과 전체 비용은 개별 평가 후 확인할 사항입니다.",
  "prepare": [
    "기존 치과 영상과 임플란트 치료계획서가 있다면 사본",
    "비염·부비동염 진단과 코 수술 이력, 현재 사용하는 약 정보",
    "쉬기 어려운 날짜와 이동·운전·동행에 관한 현실적인 사정"
  ],
  "localHeading": "예산에서 첫 상담을 준비한다면",
  "localAdvice": "예산에서 천안으로 임플란트 상담을 오기 전 상악동 거상술 권유와 평소 코 증상을 함께 알려주세요. 검사와 이비인후과 평가가 필요한지부터 상의하고 수술 당일 완료를 전제로 일정을 잡지 마세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "임플란트 치료 전체 과정",
      "href": "/guide/implant"
    },
    {
      "title": "브릿지와 임플란트의 조건 비교",
      "href": "/guide/compare/bridge-vs-implant"
    },
    {
      "title": "상악동 거상술 진료 안내",
      "href": "/treatments/implant-sinus-lift"
    }
  ],
  "sources": [
    {
      "title": "Cambridge NHS · 상악동 거상술의 과정·위험·대안",
      "href": "https://www.cuh.nhs.uk/patient-information/sinus-lift-procedures/"
    },
    {
      "title": "ITI 임상 해설 · 상악동 거상술 전 코 증상·병력 평가",
      "href": "https://blog.iti.org/clinical-insights/sinus-floor-elevation-in-implant-dentistry/"
    },
    {
      "title": "ITI 합의문 · 짧은 임플란트의 적응 조건과 비교",
      "href": "https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/survival-rates-of-short-dental-implants-6-mm-compared-with-implants-longer-than-6-mm-in-posterior-jaw-areas/1806"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 임플란트 단계와 준비할 건강 정보",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/dental-implants"
    }
  ],
  "updated": "2026-10-14",
  "publishedAt": "2026-10-14T09:00:00+09:00"
},
{
  "slug": "crown-lengthening-gum-surgery-before-crown",
  "title": "크라운을 씌우려면 잇몸부터 내려야 한대요. 치아가 길어져도 괜찮나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "잇몸치료",
  "concern": "치아를 살리려다 잇몸이 상할까 두려워요",
  "description": "당진에서 크라운 전 치관연장술을 권유받았을 때, 잇몸과 뼈를 조정하는 이유, 치아 보존 가능성과 시림·잇몸선 변화, 회복 및 보철 비용을 나누어 확인합니다.",
  "situation": "당진에서 충치가 깊은 치아를 크라운으로 씌우려는데, 잇몸을 내려 치아를 더 드러내는 수술부터 필요하다는 말을 들었습니다. 치아는 남기고 싶지만 잇몸과 뼈를 건드린 뒤 더 시리거나 웃을 때 길어 보일까 걱정됩니다.",
  "answer": "치관연장술은 잇몸 아래에 있는 치아를 드러내 수복할 여건을 마련하는 방법입니다. 잇몸과 필요한 경우 뼈의 위치를 조정하지만, 모든 크라운에 필요한 것은 아닙니다. 확보할 건강한 치아 구조와 남는 지지 조직, 예상되는 잇몸선 변화를 함께 평가해야 합니다.",
  "checks": [
    "충치나 파절이 잇몸 아래 어디까지 이어졌고, 크라운을 지탱할 건강한 치아가 얼마나 남는지 확인합니다.",
    "잇몸만 다루는지 뼈도 조정하는지, 옆 치아와 웃을 때 보이는 잇몸선에 어떤 영향을 예상하는지 묻습니다.",
    "수술 후 최종 크라운까지의 회복·임시보철·재평가 단계를 나누어 설명받습니다."
  ],
  "choices": [
    {
      "condition": "수복에 필요한 치아 구조를 확보하고 지지 상태도 유지할 수 있다면",
      "option": "치관연장술 뒤 회복을 확인하고 보철 치료를 이어가는 계획을 검토합니다.",
      "limit": "치아를 드러낼 수 있다는 것과 장기간 사용할 수 있다는 것은 같은 약속이 아닙니다."
    },
    {
      "condition": "잇몸선 변화나 지지 조직의 손실 부담이 크다면",
      "option": "치아를 남기는 다른 수복 접근이나 추가 전문 평가가 가능한지 비교합니다.",
      "limit": "모든 대안이 같은 치아에 가능하지 않으며, 추가 단계와 비용도 함께 확인해야 합니다."
    },
    {
      "condition": "남는 치아와 지지 상태로 유지가 어렵다고 판단되면",
      "option": "보존을 더 시도할 이점과 한계, 발치 후 회복을 포함한 선택을 설명받습니다.",
      "limit": "수술이 두렵다는 이유만으로 발치를 서두르거나, 반대로 무조건 보존을 보장할 수는 없습니다."
    }
  ],
  "unknown": "필요한 수술 범위, 신경치료 필요성, 최종 크라운을 만드는 시기, 예상 수명과 비용은 진찰 전 확정할 수 없습니다. 같은 치관연장술이라는 이름이라도 미용 목적과 깊은 충치의 수복 목적은 다를 수 있습니다.",
  "prepare": [
    "기존 영상·치료계획과 충치 또는 파절에 대해 들은 설명",
    "앞니 모양, 찬물 시림, 수술 통증 중 가장 걱정되는 부분",
    "복용약과 건강 상태, 휴가·이동·총비용에서 조정이 필요한 조건"
  ],
  "localHeading": "당진에서 크라운 전 잇몸치료를 상담받는다면",
  "localAdvice": "당진에서 천안으로 이동한다면 크라운 전 잇몸치료 상담이라는 점과 치관연장술 권유 내용을 알려주세요. 첫 검사, 수술, 회복 확인, 보철 제작을 한 번의 방문으로 가정하지 말고 단계별로 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 수술 가능 여부와 일정은 개별 평가 후 안내합니다.",
  "related": [
    {
      "title": "잇몸수술의 장점과 한계",
      "href": "/guide/inside-out/gum-surgery"
    },
    {
      "title": "크라운을 결정하기 전에 확인할 것",
      "href": "/guide/regret/crown"
    },
    {
      "title": "잇몸치료 뒤 남는 관리 부담",
      "href": "/guide/regret/gum"
    }
  ],
  "sources": [
    {
      "title": "미국치주학회 AAP · 치관연장술의 목적과 잇몸·뼈 조정",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/surgical-procedures/"
    },
    {
      "title": "Cambridge University Hospitals NHS · 치관연장술의 과정·위험·회복 (2025)",
      "href": "https://www.cuh.nhs.uk/patient-information/crown-lengthening-surgery/"
    },
    {
      "title": "미국근관치료학회 AAE · 치아 수복 가능성 평가",
      "href": "https://www.aae.org/specialty/fundamentals-of-restorability/"
    },
    {
      "title": "미국근관치료학회 AAE · 손상된 치아의 치료 선택 안내",
      "href": "https://www.aae.org/specialty/clinical-resources/treatment-planning/treatment-options-guide/"
    }
  ],
  "updated": "2026-10-14",
  "publishedAt": "2026-10-14T09:00:00+09:00"
},
{
  "slug": "red-tongue-patches-changing-location",
  "title": "혀의 붉은 반점이 옮겨 다녀요. 지도설이라는데 계속 지켜봐도 되나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "구강점막",
  "concern": "괜찮다는데 모양이 자꾸 달라져 불안해요",
  "description": "서산에서 혀의 옮겨 다니는 붉은 반점과 지도설을 상담할 때, 진단을 확인하는 방법과 식사 불편, 가족에게 전염될 걱정, 다시 진찰받아야 할 변화를 나누어 정리합니다.",
  "situation": "서산에서 혀의 붉은 반점 때문에 진료를 받고 지도설이라는 설명을 들었습니다. 한쪽이 나아지면 다른 쪽이 붉어지고 음식을 먹을 때 따끔한 날도 있어, 계속 기다려도 되는지와 다른 병을 놓친 것은 아닌지 걱정됩니다.",
  "answer": "진찰로 확인된 지도설은 혀 표면의 붉고 매끈한 부위가 위치와 모양을 바꾸며 나타날 수 있는 양성 상태입니다. 전염성 질환이나 암으로 변하는 병으로 보지 않지만, 혀의 모든 붉은 반점이 지도설은 아닙니다. 처음 생긴 변화나 기존 양상과 다른 부위는 다시 평가받아야 합니다.",
  "checks": [
    "처음 생긴 시점과 반점의 위치·크기가 변하는지, 같은 자리에 고정된 부분이 있는지 구분해 전달합니다.",
    "따끔거림을 유발하는 음식이나 제품, 식사에 지장이 있는 정도, 함께 나타난 다른 증상을 설명합니다.",
    "이전 진단이 어떤 관찰에 근거했는지, 어느 변화가 생기면 재평가할지 확인합니다."
  ],
  "choices": [
    {
      "condition": "진찰에서 전형적인 지도설로 확인되고 불편이 적다면",
      "option": "질환의 특성과 관찰 방법을 설명받으며 경과를 확인할 수 있습니다.",
      "limit": "이번 진단이 이후에 생기는 모든 혀 변화를 설명하는 것은 아닙니다."
    },
    {
      "condition": "따끔거림이나 화끈거림 때문에 식사가 불편하다면",
      "option": "본인에게 자극이 되는 조건을 줄이고 필요한 증상 조절을 상담합니다.",
      "limit": "불편을 줄이는 치료와 반점이 다시 생기지 않게 하는 치료는 같은 목표가 아닙니다."
    },
    {
      "condition": "한 부위가 고정되거나 낫지 않는 상처·덩이가 새로 생긴다면",
      "option": "기존 지도설로 넘기지 말고 다른 원인 여부를 진찰받습니다.",
      "limit": "겉모습이나 사진만으로 감염·영양 문제·종양 등을 스스로 구분할 수 없습니다."
    }
  ],
  "unknown": "혀 사진만으로 지도설을 확진하거나, 반복되는 모든 반점을 스트레스·영양 부족 때문이라고 단정할 수 없습니다. 검사나 약물이 필요한지는 병력과 실제 진찰에 따라 달라집니다.",
  "prepare": [
    "날짜가 표시된 변화 사진이 있다면 몇 장과 처음 발견한 때의 기억",
    "특정 음식·치약·가글과 불편의 관계, 복용약·건강 상태",
    "이전 진단명과 처방, 같은 자리에 계속 남는 부위가 있는지에 대한 메모"
  ],
  "localHeading": "서산에서 혀와 구강점막 변화를 상담받는다면",
  "localAdvice": "서산에서 천안으로 이동하기 전 혀의 반점에 대해 지도설 설명을 들었는지, 고정된 상처나 식사 불편이 생겼는지 알려주세요. 구강점막 상담에서 첫날 확인할 범위와 필요 시 추가 평가·의뢰 경로를 문의할 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 사진 상담만으로 진단이나 모든 검사 가능 여부를 약속하지 않습니다.",
  "related": [
    {
      "title": "구강내과 진료에서 확인할 것",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "구강내과 진료 안내",
      "href": "/treatments/oral-medicine"
    },
    {
      "title": "가글과 칫솔질의 역할 비교",
      "href": "/guide/compare/mouthwash-vs-brushing"
    }
  ],
  "sources": [
    {
      "title": "미국구강내과학회 AAOM · 지도설의 특징과 비전염성",
      "href": "https://www.aaom.com/geographic-tongue"
    },
    {
      "title": "University Hospitals of Leicester NHS · 지도설의 평가와 불편 관리 (2025)",
      "href": "https://yourhealth.leicestershospitals.nhs.uk/library/musculoskeletal-specialist-surgery-mss/maxillofacial/2157-managing-geographic-tongue/file"
    },
    {
      "title": "NHS · 혀 통증·색 변화와 진찰 필요성",
      "href": "https://www.nhs.uk/symptoms/sore-or-white-tongue/"
    },
    {
      "title": "NHS · 지속되는 구강 변화의 진료 기준",
      "href": "https://www.nhs.uk/conditions/mouth-cancer/symptoms/"
    }
  ],
  "updated": "2026-10-14",
  "publishedAt": "2026-10-14T09:00:00+09:00"
},
{
  "slug": "orthodontic-premolar-extraction-facial-change",
  "title": "멀쩡한 작은어금니를 빼고 교정하래요. 얼굴이 꺼지면 어떡하죠?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "치아교정",
  "concern": "발치 결정이 두려워요",
  "description": "발치교정을 권유받았을 때 필요한 공간의 이유, 얼굴 변화에 대한 기대와 한계, 비발치 대안의 부담을 비교하고 결정 전에 확인할 질문을 정리합니다.",
  "situation": "천안에서 치아교정 상담을 받다가 충치도 없는 작은어금니를 빼자는 설명을 들었습니다. 배열은 좋아져도 입이 너무 들어가거나 얼굴이 꺼질까 불안합니다.",
  "answer": "발치 개수만으로 교정 후 얼굴을 예측하지 않습니다. 어떤 문제를 해결할 공간인지, 앞니와 입술의 현재 상태와 목표가 무엇인지, 비발치로 가능한 범위와 한계를 검사 자료로 비교해 설명받는 것이 먼저입니다.",
  "checks": [
    "발치로 얻는 공간을 어떤 문제 해결에 사용할 계획인지",
    "현재 입술과 앞니 위치에서 원하는 변화와 원하지 않는 변화",
    "비발치 대안이 가능한지와 그때 남는 배열·교합의 한계",
    "뺄 치아의 정확한 위치와 선택 이유, 발치 시점",
    "계획 변경이 필요할 때 다시 설명하고 결정하는 방식"
  ],
  "choices": [
    {
      "condition": "필요한 이동 공간을 다른 방법으로 충분히 확보하기 어렵다고 판단되는 경우",
      "option": "발치로 얻을 이익과 제거할 치아, 이후 이동 목표를 함께 검토합니다.",
      "limit": "발치 자체가 원하는 얼굴이나 안정적인 결과를 보장하지는 않습니다."
    },
    {
      "condition": "검사상 비발치 접근이 합리적인 대안이 되는 경우",
      "option": "치열 확장이나 치아 사이 공간 확보 등 가능한 방법을 비교합니다.",
      "limit": "만들 수 있는 공간과 치아 이동에는 한계가 있으며 모든 사람에게 적용할 수 없습니다."
    },
    {
      "condition": "발치 필요성이나 예상 변화에 대한 설명이 충분하지 않은 경우",
      "option": "자료와 서면 계획을 확인하고 추가 상담 또는 독립적인 의견을 구합니다.",
      "limit": "치료를 미루는 선택에도 현재 상태에 따른 고려점이 있으므로 확인 없이 방치하지 않습니다."
    }
  ],
  "unknown": "검사 전에는 발치 필요성, 적절한 치아 수, 실제 가능한 입술·교합 변화를 확정할 수 없습니다. 다른 사람의 전후 사진이나 화면 속 예측 이미지가 자신의 결과를 보장하지 않습니다.",
  "prepare": [
    "기존 상담의 영상·사진과 서면 치료계획",
    "발치를 권한 치아 위치와 설명받은 이유",
    "외형에서 바꾸고 싶은 점과 꼭 유지하고 싶은 점",
    "치료 기간·비용·방문 일정 중 가장 부담되는 항목"
  ],
  "localHeading": "천안에서 발치교정 설명을 다시 듣고 싶다면",
  "localAdvice": "천안에서 치아교정의 발치 여부를 고민한다면 이전 검사 자료와 질문을 정리해 상담을 준비해 보세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 직장·학교 일정에 맞춰 필요한 기록과 상담 시간을 미리 확인하고, 발치 결정을 위한 설명과 장기 방문 계획을 구분해 살펴보면 좋습니다.",
  "related": [
    {
      "title": "치아교정 방법과 선택 기준 살펴보기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "발치교정과 비발치교정 비교",
      "href": "/guide/compare/extraction-vs-nonextraction"
    },
    {
      "title": "교정 결정 전에 후회를 줄이는 질문",
      "href": "/guide/regret/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 — 발치와 비발치에 관한 환자 질문",
      "href": "https://bos.org.uk/patients/treatments/faqs/"
    },
    {
      "title": "영국교정학회 — 교정치료에 대한 과장 주장과 개별 평가",
      "href": "https://bos.org.uk/news/claims-about-orthodontics/"
    },
    {
      "title": "영국교정학회 — 교정치료 동의와 대안 설명(2025)",
      "href": "https://bos.org.uk/wp-content/uploads/2025/05/CONSENT-IN-ORTHODONTICS-MAY-2025.pdf"
    },
    {
      "title": "영국교정학회 — 교정 목적 발치의 확인·의뢰 지침",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/ORTHODONTIC-EXTRACTIONS-RISK-MANAGEMENT-GUIDELINES-2024.pdf"
    }
  ],
  "updated": "2026-10-15",
  "publishedAt": "2026-10-15T09:00:00+09:00"
},
{
  "slug": "child-baby-molar-sinking-below-bite",
  "title": "아이 유치 어금니가 옆 치아보다 낮아졌어요. 잇몸 속으로 가라앉는 건가요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "소아치과",
  "concern": "관찰해도 괜찮을까요",
  "description": "옆 치아보다 낮아 보이는 유치 어금니. 저위교합과 유착 가능성을 어떻게 평가하고, 영구치와 주변 치아 상태에 따라 관찰·발치 계획을 비교하는지 살펴봅니다.",
  "situation": "아산에서 아이 양치를 도와주다 한쪽 유치 어금니만 낮아진 모습을 보았습니다. 아프다는 말은 없지만 치아가 묻히는 것 같아 걱정됩니다.",
  "answer": "낮아 보이는 모습만으로 유착을 확정하거나 바로 발치하지 않습니다. 높이 변화와 주변 치아, 뒤따르는 영구치의 유무·위치를 확인하고, 지금 관찰할 수 있는 조건과 치료가 필요한 신호를 구분합니다.",
  "checks": [
    "어느 치아가 낮아졌고 이전 기록과 비교해 변화가 있는지",
    "주변 치아가 기울거나 영구치가 나올 길에 문제가 있는지",
    "해당 유치 뒤에 영구치가 있는지와 발육·위치",
    "씹기 불편, 음식 끼임, 통증 등 생활 변화",
    "관찰 중 확인할 항목과 다음 진료 시점"
  ],
  "choices": [
    {
      "condition": "검사상 관찰이 적절하다고 판단되는 경우",
      "option": "비교할 기록을 남기고 정해진 일정에 경과를 확인합니다.",
      "limit": "관찰은 치아가 저절로 정상 높이로 회복된다는 약속이 아닙니다."
    },
    {
      "condition": "영구치 맹출 방해나 주변 치아 이동 등의 문제가 확인되는 경우",
      "option": "원인과 발치 필요성을 평가하고 이후 공간 관리까지 논의합니다.",
      "limit": "발치만 하면 모든 문제가 해결된다고 보장하지 않으며 추가 진료가 필요할 수 있습니다."
    },
    {
      "condition": "뒤따르는 영구치가 없거나 장기 계획이 복잡한 경우",
      "option": "유치의 상태와 성장, 전체 치열 계획을 함께 검토합니다.",
      "limit": "무조건 오래 남기거나 바로 빼는 한 가지 원칙을 적용하기 어렵습니다."
    }
  ],
  "unknown": "겉모습만으로 유착 여부나 진행 속도, 발치 시점과 방법을 확정할 수 없습니다. 영구치가 있다는 사실만으로 정상 위치에 저절로 나온다고 약속할 수도 없습니다.",
  "prepare": [
    "처음 높이 차이를 알아차린 때와 이전 치과 기록",
    "아이의 씹는 습관 변화와 불편한 위치",
    "과거 외상·치료 이력과 현재 건강 정보",
    "관찰 방문과 치료 일정에서 가족이 어려운 점"
  ],
  "localHeading": "아산에서 아이의 낮아진 유치를 상담한다면",
  "localAdvice": "아산에서 소아치과 진료를 준비한다면 기존 검사 자료를 가져올 수 있는지 먼저 확인해 보세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 등하원과 보호자 근무 시간을 고려해 검사·상담의 목적, 다음 경과 확인 일정과 연락 방법을 정리하면 반복 이동을 계획하는 데 도움이 됩니다.",
  "related": [
    {
      "title": "부모 마음부터 살피는 소아치과 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "아이의 소아치과 진료 안내",
      "href": "/treatments/pediatric"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 — 성장기 치열·교합 관리와 유착(2024 개정)",
      "href": "https://www.aapd.org/media/Policies_Guidelines/BP_DevelopDentition.pdf"
    },
    {
      "title": "미국소아치과학회 — 어린이 치과 영상검사의 선택과 시기(2025)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_radiographs25.pdf"
    },
    {
      "title": "미국소아치과학회 — 소아 구강외과 치료 고려사항(2025)",
      "href": "https://www.aapd.org/media/Policies_Guidelines/BP_OralSurgery.pdf"
    },
    {
      "title": "미국소아치과학회 — 어린이 진료 불안과 행동 안내(2024 개정)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_behavguide25.pdf"
    }
  ],
  "updated": "2026-10-15",
  "publishedAt": "2026-10-15T09:00:00+09:00"
},
{
  "slug": "inhaler-white-mouth-patches-thrush",
  "title": "천식 흡입기를 쓴 뒤 입안에 하얀 막이 생겼어요. 약을 끊어야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "구강질환",
  "concern": "약을 계속 써도 될까요",
  "description": "흡입기 사용 중 입안이 하얗고 따가워졌다면 칸디다증인지 다른 점막 문제인지 확인해야 합니다. 약을 스스로 끊지 않으면서 사용법 점검과 구강 치료를 함께 계획하는 방법을 정리합니다.",
  "situation": "홍성에서 천식 치료를 받는 중 하얀 막과 따가움 같은 구강질환 증상이 생겨, 흡입기를 계속 쓰자니 입안이 걱정되고 끊자니 숨이 찰까 두려운 상황입니다.",
  "answer": "스테로이드 성분 흡입기는 구강 칸디다증과 관련될 수 있지만 하얀 부위가 모두 곰팡이 감염은 아닙니다. 흡입약을 자의로 중단하거나 줄이지 말고 입안 진찰과 처방 의료진의 사용법 점검을 함께 받으세요.",
  "checks": [
    "흡입기 이름·성분과 최근 용량 변경",
    "하얀 부위의 위치·지속 기간과 식사 불편",
    "최근 항생제·틀니 사용 및 다른 복용약"
  ],
  "choices": [
    {
      "condition": "진찰에서 칸디다증으로 판단될 때",
      "option": "적절한 항진균 치료와 흡입기 사용법 점검",
      "limit": "약 선택과 기간은 증상·병력에 따라 달라집니다."
    },
    {
      "condition": "하얀 부위가 계속 남거나 다른 점막 질환이 의심될 때",
      "option": "추가 평가와 필요한 진료 의뢰",
      "limit": "사진이나 닦이는 정도만으로 진단할 수 없습니다."
    },
    {
      "condition": "물이나 음식을 삼키기 어렵거나 통증이 심해질 때",
      "option": "예약을 미루지 말고 의료진에게 신속히 문의",
      "limit": "갑작스러운 호흡곤란·혀나 목의 부종은 응급 평가가 필요합니다."
    }
  ],
  "unknown": "흡입기 사용 이후 생겼다는 사실만으로 원인·진단·처방 변경 필요성을 확정할 수 없습니다.",
  "prepare": [
    "실제 흡입기와 설명서·처방 목록",
    "처음 생긴 날과 악화·호전 메모",
    "최근 찍은 입안 사진과 기존 치료 정보"
  ],
  "localHeading": "홍성에서 이동하기 전, 입안 증상과 천식 치료 정보를 함께 정리하세요",
  "localAdvice": "실제 진료 장소는 천안 불당동입니다. 홍성에서 구강질환 상담을 오기 전 흡입기 이름과 증상을 알려 필요한 자료를 확인하고, 천식 처방 의료진과 연락할 경로도 준비하세요.",
  "related": [
    {
      "title": "구강내과 진료에서 확인할 것",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "치과 상담에서 확인할 진료 선택 기준",
      "href": "/guide/cheonan-dentist-choice"
    }
  ],
  "sources": [
    {
      "title": "NHS · 구강 칸디다증의 증상과 치료",
      "href": "https://www.nhs.uk/conditions/oral-thrush-mouth-thrush/"
    },
    {
      "title": "NHS · 베클로메타손 흡입기의 구강 부작용",
      "href": "https://www.nhs.uk/medicines/beclometasone-inhalers/side-effects-of-beclometasone-inhalers/"
    },
    {
      "title": "NHS · 부데소니드 흡입기 사용법과 중단 주의",
      "href": "https://www.nhs.uk/medicines/budesonide-inhalers/how-and-when-to-use-budesonide-inhalers/"
    },
    {
      "title": "NHS · 아프거나 하얗게 변한 혀의 감별",
      "href": "https://www.nhs.uk/symptoms/sore-or-white-tongue/"
    }
  ],
  "updated": "2026-10-15",
  "publishedAt": "2026-10-15T09:00:00+09:00"
},
{
  "slug": "worn-short-teeth-full-mouth-crowns-worry",
  "title": "이가 짧아져 여러 치아를 씌우자는데, 남은 치아를 더 깎아도 괜찮을까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "보철치료",
  "concern": "더 깎을까 봐 두려워요",
  "description": "치아가 짧아져 여러 개의 크라운을 권유받았다면 마모의 원인과 진행, 치아별 필요성을 먼저 확인하세요. 관찰·접착 수복·크라운의 장단점과 전악 보철치료를 결정할 질문을 정리합니다.",
  "situation": "예산에서 치아 마모로 보철치료 상담을 받은 뒤 여러 치아를 씌워야 한다는 말을 듣고, 이미 짧아진 치아를 더 깎으면 되돌릴 수 없을까 걱정되는 상황입니다.",
  "answer": "치아가 짧다는 이유만으로 모두 같은 크라운을 해야 하는 것은 아닙니다. 마모 원인과 진행 여부, 남은 치아 조직과 씹는 기능을 평가하고 관찰·접착 수복·크라운의 필요성과 범위를 비교해야 합니다.",
  "checks": [
    "예전 기록과 비교한 마모의 변화",
    "이갈이·이 악물기와 산성 음식·역류 병력",
    "치아마다 남은 조직·기존 수복물·통증과 씹는 불편"
  ],
  "choices": [
    {
      "condition": "마모가 경미하고 기능 문제가 크지 않을 때",
      "option": "원인 관리와 기록을 통한 경과 관찰",
      "limit": "변화를 정기적으로 확인해야 하며 이미 닳은 형태가 저절로 복구되지는 않습니다."
    },
    {
      "condition": "덧붙이는 방식으로 회복을 시도할 수 있을 때",
      "option": "접착 수복과 필요한 부분의 치료 비교",
      "limit": "깨짐·탈락·착색과 향후 수리 가능성을 고려합니다."
    },
    {
      "condition": "조직 손상이 크고 보호·회복이 필요한 치아가 있을 때",
      "option": "크라운 등 보철치료를 치아별로 평가",
      "limit": "추가 삭제와 치수 문제, 이후 교체·관리 부담을 설명받아야 합니다."
    }
  ],
  "unknown": "사진 한 장이나 짧아 보인다는 인상만으로 전악 수복 필요성, 삭제량, 치료 수명을 확정할 수 없습니다.",
  "prepare": [
    "이전 치아 사진·검사 자료와 치료계획서",
    "시린 곳·씹기 어려운 음식·깨짐 메모",
    "이갈이·역류와 식음료 습관, 사용 중인 장치 정보"
  ],
  "localHeading": "예산에서 여러 번 방문해야 한다면, 결정 단계와 치료 단계를 나누세요",
  "localAdvice": "실제 진료 장소는 천안 불당동입니다. 예산에서 보철치료를 상담할 때 검사·계획 설명·제작·조정·유지관리에 필요한 방문을 나누고, 원인 관리와 단계별 비용을 함께 확인하세요.",
  "related": [
    {
      "title": "크라운을 결정하기 전에 확인할 것",
      "href": "/guide/regret/crown"
    },
    {
      "title": "인레이와 크라운의 선택 기준 비교",
      "href": "/guide/compare/inlay-vs-crown"
    },
    {
      "title": "레진 치료의 기대와 관리 부담",
      "href": "/guide/regret/resin"
    }
  ],
  "sources": [
    {
      "title": "Leicester NHS · 치아 마모의 평가와 치료 선택",
      "href": "https://yourhealth.leicestershospitals.nhs.uk/library/musculoskeletal-specialist-surgery-mss/restorative-dentistry-orthodontics/348-335-022019-tooth-wear/file"
    },
    {
      "title": "ADA · 산에 의한 치아 침식의 원인과 관리",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/dental-erosion"
    },
    {
      "title": "NIDCR · 이갈이와 이 악물기의 진단·관리",
      "href": "https://www.nidcr.nih.gov/health-info/bruxism"
    },
    {
      "title": "Leeds NHS · 크라운의 적용과 대안",
      "href": "https://www.leedsth.nhs.uk/patients/resources/crowns/"
    }
  ],
  "updated": "2026-10-15",
  "publishedAt": "2026-10-15T09:00:00+09:00"
},
{
  "slug": "orthodontic-interproximal-reduction-healthy-enamel-worry",
  "title": "멀쩡한 치아 사이를 갈아 교정한다는데, 시리거나 충치가 생기면 어떡하죠?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "치아교정",
  "concern": "되돌릴 수 없는 삭제가 두려워요",
  "description": "당진에서 교정 중 치간삭제(IPR)를 제안받고 건강한 치아가 시리거나 약해질까 걱정될 때, 삭제 목적·범위·대안과 관리 계획을 확인하는 질문을 정리합니다.",
  "situation": "당진에서 교정 상담을 받으며 치아 사이를 조금 갈아 공간을 만든다는 설명을 들었습니다. 뽑지 않아도 된다는 말은 반갑지만, 아프지 않은 치아를 건드렸다가 평생 후회할까 망설여집니다.",
  "answer": "치간삭제(IPR)는 치아 사이 법랑질 일부를 줄여 교정에 필요한 공간이나 치아 형태를 조정하는 방법입니다. 적절한 경우의 선택지이지만 삭제량은 되돌릴 수 없으므로, 어느 부위를 왜 줄이는지와 다른 계획을 진찰 후 비교하고 동의하는 과정이 먼저입니다.",
  "checks": [
    "공간이 얼마나 부족하고, 치간삭제로 해결하려는 목표가 무엇인지 확인합니다.",
    "예전 교정의 삭제 기록, 현재 시림·충치·수복물·마모를 진료실에 알립니다.",
    "삭제 예정 위치와 양, 실제 시행 기록, 표면 마무리와 이후 점검 계획을 설명받습니다."
  ],
  "choices": [
    {
      "condition": "필요한 공간이 작고 치아 상태가 적합하다고 평가되면",
      "option": "제한된 부위의 치간삭제를 포함한 계획을 비교합니다.",
      "limit": "모든 치아에 같은 양을 적용하거나 더 많이 삭제해 목표를 맞추는 방식은 적절하지 않습니다."
    },
    {
      "condition": "삭제 자체가 받아들이기 어렵거나 적합성에 의문이 남으면",
      "option": "삭제하지 않는 계획 또는 치료 목표를 조정하는 선택이 가능한지 묻습니다.",
      "limit": "대안이 같은 배열·맞물림을 만들 수 있는지는 별도 평가가 필요합니다."
    },
    {
      "condition": "이미 시림이나 충치 의심 부위가 있거나 과거 삭제 내역이 불분명하면",
      "option": "현재 상태와 기록을 먼저 확인하고 시행 여부·시점을 다시 논의합니다.",
      "limit": "사진이나 온라인 시뮬레이션만으로 가능한 삭제량을 확정하지 않습니다."
    }
  ],
  "unknown": "이 글로 개인에게 필요한 삭제량, 발치를 피할 수 있는지, 시림이나 충치가 생길 확률을 계산할 수 없습니다. “조금만”이라는 말 대신 내 치아의 조건과 계획을 확인하세요.",
  "prepare": [
    "처음 받은 교정 계획서와 삭제 표시가 있는 화면 또는 문서",
    "이전 교정·치간삭제 이력과 갖고 있는 진료기록",
    "평소 시린 위치·자극·지속시간, 충치 치료 및 수복 이력"
  ],
  "localHeading": "당진에서 치아교정·치간삭제 상담을 위해 이동한다면",
  "localAdvice": "천안 방문 전 “교정을 바로 시작하기보다 치간삭제의 필요성과 대안을 먼저 듣고 싶다”고 알려주세요. 상담과 실제 삭제를 같은 날 하는 일정인지 확인하면 이동 때문에 서둘러 결정하는 부담을 줄일 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동이며 당진 분원을 뜻하지 않습니다.",
  "related": [
    {
      "title": "치아교정 계획과 비용을 비교하는 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 후회를 줄이기 위해 먼저 확인할 것",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "치아교정 진료 안내",
      "href": "/treatments/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 치간삭제의 목적·위험·설명과 진찰에 관한 성명",
      "href": "https://bos.org.uk/statements/bos-statement-interproximal-reduction/"
    },
    {
      "title": "영국교정학회 BOS · 치간삭제 환자 안내: 시림·표면 마무리·충치 관련 설명",
      "href": "https://bos.org.uk/wp-content/uploads/2024/01/British-Orthodontic-Society-InterproximalReduction2024.pdf"
    },
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · 법랑질의 재광화와 충치 예방",
      "href": "https://www.nidcr.nih.gov/health-info/tooth-decay"
    }
  ],
  "updated": "2026-10-16",
  "publishedAt": "2026-10-16T09:00:00+09:00"
},
{
  "slug": "implant-crown-chipped-without-loosening",
  "publishedAt": "2026-10-16T09:00:00+09:00",
  "updated": "2026-10-16",
  "title": "임플란트 치아 모서리가 깨졌어요. 안 흔들리는데 다시 심어야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "임플란트",
  "concern": "위쪽 치아가 깨져 재수술이 걱정돼요",
  "description": "서산에서 임플란트 크라운 모서리 파절로 상담을 준비할 때, 보철 치핑과 몸체 문제를 구분하고 다듬기·부분 수리·재제작의 조건과 한계를 확인합니다.",
  "situation": "서산에서 생활하며 오래 사용한 임플란트 치아 모서리가 조금 떨어진 것을 발견했습니다. 크게 아프거나 흔들리지는 않지만 혀에 걸리고, 보철만 고치면 되는지 수술부터 다시 해야 하는지 걱정됩니다.",
  "answer": "임플란트 위쪽 크라운 일부가 깨지는 치핑과 뼈 안 몸체의 문제는 구분해야 합니다. 깨진 범위와 재료, 연결부·맞물림·주변 조직을 확인해 표면 다듬기, 부분 수리, 보철 재제작을 비교합니다. 크라운 파절만으로 재식립이 결정되지는 않지만, 안 흔들린다는 느낌만으로 안쪽 상태가 정상이라고 확정할 수도 없습니다.",
  "checks": [
    "떨어진 부분이 겉 재료의 작은 조각인지, 보철의 큰 파절이나 연결부 문제인지 구분합니다.",
    "씹는 접촉, 이전 수리 이력, 이를 악물거나 가는 습관, 주변 잇몸과 필요한 영상 소견을 함께 확인합니다.",
    "다듬거나 수리한 뒤 씹기·옆 치아와의 접촉·청소가 가능한 형태를 유지할 수 있는지 평가합니다."
  ],
  "choices": [
    {
      "condition": "손상이 작고 기능에 지장이 적다고 확인되면",
      "option": "거친 표면을 전문적으로 다듬고 경과를 보는 방법을 검토합니다.",
      "limit": "없어진 형태를 복원하는 처치는 아니며, 큰 결손까지 다듬기로 해결할 수는 없습니다."
    },
    {
      "condition": "손상이 국한되고 접착 수리 조건이 맞으면",
      "option": "기존 보철을 유지하면서 깨진 부분에 재료를 더하는 수리를 비교합니다.",
      "limit": "재료와 위치에 따라 접착의 유지와 색·형태 회복에 한계가 있어 다시 수리하거나 교체할 수 있습니다."
    },
    {
      "condition": "파절이 크거나 보철의 기능을 회복하기 어렵다면",
      "option": "상부 크라운 재제작과 필요한 연결부 처치를 검토합니다.",
      "limit": "보철 교체와 뼈 안 임플란트 제거는 별개이며, 실제 치료 범위는 검사 후 정합니다."
    }
  ],
  "unknown": "사진만으로 재료·파절 깊이·수리 수명이나 비용을 확정할 수 없습니다. 보증 적용은 기존 약정과 진료 후 확인 사항이며, 다른 치과에 그대로 승계된다고 가정하지 않습니다.",
  "prepare": [
    "치료한 시기와 부위, 제품 카드·보철 재료 기록이 있다면 준비",
    "깨진 것을 발견한 때와 이전 수리 여부, 통증·흔들림·씹는 느낌 변화",
    "자연스럽게 떨어져 나온 조각이 있다면 별도 용기에 보관해 가져오기"
  ],
  "localHeading": "서산에서 임플란트 보철 파절 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 서산에서 이동하기 전 “흔들림은 잘 모르겠고 임플란트 크라운 모서리가 깨졌다”고 알려주세요. 첫날 평가와 수리·제작 일정을 나누어 확인하고, 보철을 맡길 경우 식사와 임시 보철 계획도 문의하세요. 당일 수리 완료는 미리 보장할 수 없습니다.",
  "related": [
    {
      "title": "임플란트 치료 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 수리와 재식립 설명이 다를 때",
      "href": "/concerns/implant-repair-or-replace"
    },
    {
      "title": "서산에서 임플란트 상담에 가져갈 자료",
      "href": "/concerns/implant-consultation-records-seosan"
    }
  ],
  "sources": [
    {
      "title": "FDA · 임플란트 몸체·연결부의 구조와 불편 시 상담",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    },
    {
      "title": "FDI 세계치과의사연맹 · 수복물 다듬기·수리·교체의 판단 원칙",
      "href": "https://www.fdiworlddental.org/repair-restorations"
    },
    {
      "title": "ITI · 임플란트 유지관리에서 보철 손상·맞물림·주변 조직 확인",
      "href": "https://blog.iti.org/clinical-insights/checklist-for-long-term-implant-success/"
    }
  ]
},
{
  "slug": "gum-graft-palate-donor-site-fear",
  "publishedAt": "2026-10-16T09:00:00+09:00",
  "updated": "2026-10-16",
  "title": "잇몸 이식을 하려면 입천장에서 살을 떼야 한대요. 두 군데가 아프면 어떡하죠?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "잇몸 이식",
  "concern": "치료할 곳보다 조직을 떼는 곳이 더 무서워요",
  "description": "천안에서 잇몸 이식을 권유받고 입천장 공여부의 통증이 걱정된다면, 이식 목적과 채취 방법, 대안의 한계, 회복과 상담 준비를 나누어 확인하세요.",
  "situation": "천안에서 내려간 잇몸을 상담하다가 입천장의 조직을 옮기는 방법을 들었습니다. 잇몸은 치료하고 싶지만 멀쩡한 입천장까지 아프게 되는 것 같아 결정하기 어렵습니다.",
  "answer": "입천장 조직을 사용하는 잇몸 이식은 이식 부위와 조직을 얻는 공여부를 함께 돌봐야 하는 치료입니다. 먼저 뿌리를 덮으려는지 잇몸 조직을 보강하려는지 목적을 확인하고, 채취 방법과 대안, 두 부위의 회복 계획까지 비교한 뒤 결정하세요.",
  "checks": [
    "이번 수술의 목표가 뿌리 덮기인지, 잇몸 조직의 보강인지 확인합니다.",
    "입천장에서 어떤 층을 얼마나 채취하고 상처를 어떻게 보호할지 설명받습니다.",
    "이식할 부위의 잇몸 건강, 청소 상태와 복용약·흡연 여부를 함께 전달합니다."
  ],
  "choices": [
    {
      "condition": "노출된 뿌리의 덮기나 조직 보강이 필요하다고 평가되면",
      "option": "자기 조직을 이용하는 이식의 기대 범위와 공여부 부담을 비교합니다.",
      "limit": "뿌리가 전부 덮이거나 이식 조직이 반드시 유지된다고 보장할 수 없습니다."
    },
    {
      "condition": "입천장 채취가 특히 부담스럽다면",
      "option": "다른 조직 공급원이나 대체 방법이 내 상태에 적용 가능한지 상담합니다.",
      "limit": "채취를 피하는 방법도 모든 상태에서 같은 결과를 기대할 수 있는 것은 아닙니다."
    },
    {
      "condition": "잇몸 건강과 관리 상태를 먼저 개선해야 한다면",
      "option": "필요한 잇몸 치료와 관리 교육 후 수술 여부를 다시 평가합니다.",
      "limit": "수술을 미루기로 했다면 재평가 시점과 관찰할 변화를 함께 정합니다."
    }
  ],
  "unknown": "개인의 통증 정도, 채취 범위와 재료, 회복 기간·수술 횟수·비용은 검사 전에 확정할 수 없습니다. 이 글의 방법이 모두 해당 병원에서 제공된다는 뜻도 아닙니다.",
  "prepare": [
    "잇몸 이식을 권유받은 치아와 들었던 수술 이름",
    "현재 시림·양치 불편, 가장 걱정되는 회복 문제",
    "복용약·알레르기·흡연 여부와 업무·식사 일정"
  ],
  "localHeading": "천안에서 잇몸 이식 상담을 준비한다면",
  "localAdvice": "천안 불당동에 예약할 때 잇몸 퇴축 상담뿐 아니라 입천장 조직 채취에 대한 두려움을 함께 알려주세요. 첫 검사가 곧 수술 일정 확정은 아닙니다. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 수술 가능 여부와 필요한 방문은 검사 후 확인합니다.",
  "related": [
    {
      "title": "잇몸 수술의 선택과 한계",
      "href": "/treatments/gum-surgery"
    },
    {
      "title": "치주염 치료와 관리 고민 가이드",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "잇몸이 내려간 원인이 내 칫솔질 때문일까요?",
      "href": "/concerns/receding-gums-exposed-roots-brushing-blame"
    }
  ],
  "sources": [
    {
      "title": "Leeds Teaching Hospitals NHS · 잇몸 이식의 종류·공여부와 회복 관리 (2025 검토)",
      "href": "https://www.leedsth.nhs.uk/patients/resources/periodontal-surgery/"
    },
    {
      "title": "Cambridge University Hospitals NHS · 잇몸 이식의 이익·위험·개인별 대안 (2025)",
      "href": "https://www.cuh.nhs.uk/patient-information/gum-grafting-procedure/"
    },
    {
      "title": "미국치주학회 AAP · 잇몸 이식과 조직 공급원",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/surgical-procedures/"
    }
  ]
},
{
  "slug": "root-canal-rubber-dam-breathing-fear",
  "publishedAt": "2026-10-16T09:00:00+09:00",
  "updated": "2026-10-16",
  "title": "신경치료할 때 입에 고무막을 씌운대요. 숨이 막힐까 봐 무서워요.",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "신경치료",
  "concern": "치료 중 답답하면 어쩌죠",
  "description": "아산에서 신경치료를 앞두고 러버댐의 답답함이 걱정될 때, 보호막의 역할과 코막힘·알레르기 확인, 중단 신호와 상담 준비를 정리합니다.",
  "situation": "아산에서 신경치료를 받을 예정인데 치아만 남기고 고무막을 씌운다는 설명을 들었습니다. 평소 코도 잘 막히고, 입을 벌린 채 말을 못 하면 숨이 막혀도 알릴 수 없을까 두렵습니다.",
  "answer": "러버댐은 치료하는 치아를 입안과 분리해 침에 의한 오염을 줄이고 기구·세척액으로부터 보호하기 위한 장치입니다. 답답함이나 코막힘을 참는 것을 전제로 치료하지 않습니다. 시작 전에 호흡 상태와 알레르기 이력, 멈춤 신호를 확인하고 안전하게 진행 가능한 방법을 상의해야 합니다.",
  "checks": [
    "불안의 중심이 코막힘인지, 입 주변을 덮는 느낌인지, 삼키거나 말하지 못할 걱정인지 구분해 전달합니다.",
    "현재 비염·감기·호흡기 질환, 과거 치료 중 호흡 불편과 라텍스 반응을 미리 알립니다.",
    "러버댐을 적용한 뒤 실제 치료에 들어가기 전 불편을 확인하는 순서와 중단 신호를 정합니다."
  ],
  "choices": [
    {
      "condition": "낯선 느낌이 걱정되지만 설명과 상태 확인 후 진행할 수 있다면",
      "option": "재료와 적용 방법을 먼저 보고, 의료진과 멈춤 신호를 정한 뒤 단계적으로 진행합니다.",
      "limit": "설명만 들으면 누구나 편해진다고 보장할 수 없으며 불편이 생기면 다시 평가합니다."
    },
    {
      "condition": "심한 코막힘이나 조절되지 않는 호흡 불편이 있다면",
      "option": "당일 치료 가능 여부와 의과 평가, 일정·방법 조정이 필요한지 판단받습니다.",
      "limit": "보호막을 빼고 신경치료를 강행하는 것으로 안전 문제를 해결하지 않습니다."
    },
    {
      "condition": "천연고무 라텍스 알레르기가 있거나 의심된다면",
      "option": "미리 반응 이력을 전달해 비라텍스 재료와 진료 환경을 확인합니다.",
      "limit": "답답한 느낌만으로 알레르기를 진단하지 않으며 재료 선택은 진료 전 확인이 필요합니다."
    }
  ],
  "unknown": "전화만으로 사용할 장치, 치료 소요 시간, 진정치료의 적합성을 확정할 수 없습니다. 숨쉬기 힘들거나 입술·혀가 붓는 증상은 단순 긴장으로 넘기지 말고 즉시 의료진에게 알려야 합니다.",
  "prepare": [
    "언제 코가 막히고 누웠을 때 더 불편한지 적은 메모",
    "복용약·흡입제와 라텍스 또는 치과 재료 반응 이력",
    "멈춤 신호와 첫 방문 상담 범위를 물어볼 질문"
  ],
  "localHeading": "아산에서 신경치료 상담을 오기 전, 불안을 먼저 알려주세요",
  "localAdvice": "아산에서 천안 불당동 서울비디치과로 이동한다면 예약할 때 “러버댐을 하면 답답할까 걱정되고 코막힘이 있다”고 먼저 말해주세요. 신경치료 상담과 당일 처치 가능 범위를 나눠 확인하면 일정에 쫓겨 불편을 숨기는 일을 줄일 수 있습니다. 필요한 방문 횟수와 진정 여부는 진찰 뒤 정합니다.",
  "related": [
    {
      "title": "신경치료 과정과 선택을 알아보는 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "입안 기구 때문에 구역질이 걱정될 때",
      "href": "/concerns/gag-reflex-keeps-delaying-dental-care"
    },
    {
      "title": "의식하진정 치료 안내",
      "href": "/treatments/implant-sedation"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 AAE · 러버댐의 역할과 안전 원칙(2024)",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2024/06/DentalDams_PositionStatement_v2.pdf"
    },
    {
      "title": "미국치과의사협회 ADA · 라텍스 알레르기와 재료 확인",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/latex-allergy"
    },
    {
      "title": "미국치과의사협회 MouthHealthy · 치과 불안과 의사소통",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/anxiety"
    },
    {
      "title": "영국 Leeds NHS · 신경치료의 격리·세척·회복 과정",
      "href": "https://www.leedsth.nhs.uk/patients/resources/understanding-your-endodontic-root-canal-treatment/"
    }
  ]
},
{
  "slug": "missed-orthodontic-elastics-double-up-worry",
  "title": "교정 고무줄을 며칠 못 꼈어요. 두 개씩 끼면 따라잡을 수 있나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "교정 고무줄",
  "concern": "착용을 놓친 뒤 치료가 늦어질까 봐 고무줄을 더 걸고 싶은 마음",
  "description": "교정 고무줄을 며칠 못 꼈다고 두 개씩 걸어 보충하지 마세요. 홍성에서 교정 진료를 이어갈 때 놓친 기간과 이유를 알리고 착용 위치·개수·시간을 다시 확인하는 방법을 정리합니다.",
  "situation": "홍성에서 교정 진료를 다니며 식사나 회의 때 뺀 고무줄을 다시 끼지 못한 날이 이어졌습니다. 다음 예약이 가까워지니 치료 기간을 늘린 것 같아 미안하고, 두 개씩 걸면 만회할 수 있을지 고민됩니다.",
  "answer": "놓친 시간을 고무줄 개수나 강도로 보충하지 않습니다. 마지막으로 안내받은 착용 위치·개수·시간을 확인하고, 며칠 동안 어느 정도 못 꼈는지 담당 의료진에게 알려 지금도 같은 지시를 따르면 되는지 확인하세요. 걸 곳이 헷갈리거나 장치가 느슨해졌다면 임의로 다른 치아에 걸지 않습니다.",
  "checks": [
    "마지막 안내가 한쪽 몇 개, 어느 위치, 하루 언제 착용이었는지 확인합니다.",
    "전혀 못 낀 날과 일부 시간만 낀 날을 대략 구분해 알립니다.",
    "새로 생긴 심한 통증, 장치 파손, 평소와 달라진 물림이 있는지 함께 설명합니다.",
    "고무줄 봉투의 규격과 남은 수량을 확인하되, 다른 제품으로 스스로 대체하지 않습니다."
  ],
  "choices": [
    {
      "condition": "착용 지시는 분명하고 단순히 깜빡한 경우",
      "option": "놓친 기간을 알리고 현재 처방에 맞는 착용을 이어갈 방법을 확인합니다.",
      "limit": "누락 일수만으로 치료 종료일이 얼마나 바뀌는지 계산할 수 없습니다."
    },
    {
      "condition": "고리 위치·개수·제품이 기억나지 않는 경우",
      "option": "봉투와 장치 사진 등 의료진이 요청하는 자료로 지시를 다시 확인합니다.",
      "limit": "인터넷의 비슷한 사진은 내 치아의 연결 위치를 정해 주지 못합니다."
    },
    {
      "condition": "통증이나 장치 이상 때문에 못 낀 경우",
      "option": "정기 예약까지 숨기지 말고 증상을 알린 뒤 점검 시점을 안내받습니다.",
      "limit": "더 세게 걸어 버티거나 스스로 고리를 바꾸는 방법으로 해결하지 않습니다."
    }
  ],
  "unknown": "며칠의 누락이 현재 맞물림과 남은 치료에 미친 영향, 지금 필요한 착용 시간, 추가 방문 여부는 치료 기록과 장치를 함께 봐야 판단할 수 있습니다.",
  "prepare": [
    "마지막으로 받은 착용 안내나 연결 위치 사진",
    "현재 사용하는 고무줄 봉투와 남은 수량",
    "못 낀 대략적인 기간과 이유, 불편했던 상황",
    "홍성에서 방문 가능한 날짜와 중간 연락 방법"
  ],
  "localHeading": "홍성에서 오가는 교정 진료, 못 낀 이유부터 공유하세요",
  "localAdvice": "홍성에서 천안 불당동으로 교정 고무줄 점검을 받으러 올 때는 다음 내원일만 기다리기보다 먼저 기존 진료처에 연락해 필요한 준비를 확인하세요. 물량이 부족한지, 연결 위치를 잊었는지, 장치 점검이 필요한지에 따라 안내가 달라집니다. 실제 진료 장소는 천안 불당동이며 홍성에 분원이 있는 것은 아닙니다.",
  "related": [
    {
      "title": "교정 중 후회와 궁금증을 정리하는 가이드",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "치아교정 진료 안내",
      "href": "/treatments/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "미국교정학회(AAO) — 교정 고무줄의 역할과 착용 주의",
      "href": "https://aaoinfo.org/treatments/orthodontic-elastics/"
    },
    {
      "title": "영국 Plymouth NHS — Wearing elastics",
      "href": "https://www.plymouthhospitals.nhs.uk/display-pil/pil-wearing-elastics--5526"
    },
    {
      "title": "영국 NHS — 교정 장치 관리와 연락이 필요한 증상",
      "href": "https://www.nhs.uk/tests-and-treatments/braces/"
    }
  ],
  "updated": "2026-10-17",
  "publishedAt": "2026-10-17T09:00:00+09:00"
},
{
  "slug": "child-front-crossbite-wait-for-permanent-teeth",
  "title": "아이 앞니가 거꾸로 물려요. 영구치가 다 날 때까지 기다려도 되나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "아이 앞니 반대교합",
  "concern": "너무 이른 교정과 치료 시기를 놓치는 일 사이에서 망설이는 보호자의 고민",
  "description": "아이 앞니가 거꾸로 물릴 때 영구치가 모두 날 때까지 무조건 기다려도 되는지, 조기 평가와 실제 치료 시작은 어떻게 다른지 예산 보호자의 통학·내원 부담까지 함께 살펴봅니다.",
  "situation": "예산에서 아이를 키우며 새로 난 앞니가 아래 치아 뒤로 물리는 것을 발견했습니다. 아직 유치가 남았는데 교정을 시작하면 너무 이른 것 같고, 기다렸다가 시기를 놓칠까 봐 걱정됩니다.",
  "answer": "영구치가 모두 날 때까지 일괄적으로 기다리기보다 현재 물림을 먼저 평가받는 것이 좋습니다. 치아의 기울기와 공간 문제인지, 턱의 관계나 다물 때의 움직임이 함께 관련되는지에 따라 관찰과 치료 시점이 달라집니다. 평가를 받는 날 반드시 장치를 시작하는 것은 아닙니다.",
  "checks": [
    "거꾸로 물리는 앞니가 언제 보이기 시작했고 유치인지 새 영구치인지 알립니다.",
    "자연스럽게 입을 다물 때 턱이 앞이나 옆으로 움직여 보이는지 설명합니다.",
    "씹기 불편, 부딪히는 치아의 통증, 이전 앞니 외상 여부를 알려 주세요.",
    "지금 치료한다면 목표가 무엇이며 관찰한다면 언제 다시 확인하는지 묻습니다."
  ],
  "choices": [
    {
      "condition": "앞니 일부의 위치와 공간 문제가 중심인 경우",
      "option": "치아가 난 정도와 공간, 아이의 협조를 살펴 제한적인 조기 교정 가능성을 검토합니다.",
      "limit": "사진만으로 장치 종류나 치료 기간을 정할 수 없습니다."
    },
    {
      "condition": "턱의 관계나 다물 때의 움직임이 함께 관련된 경우",
      "option": "치아와 턱의 성장을 함께 평가하고 지금 필요한 개입과 추적 관찰을 계획합니다.",
      "limit": "조기 치료만으로 이후 성장이나 추가 치료 필요성을 모두 예측할 수 없습니다."
    },
    {
      "condition": "현재는 관찰이 적절하다고 판단된 경우",
      "option": "재평가 시점과 그 전에 연락할 변화를 구체적으로 확인합니다.",
      "limit": "관찰은 영구치가 다 날 때까지 아무 점검 없이 기다린다는 뜻이 아닙니다."
    }
  ],
  "unknown": "반대교합의 원인, 현재 개입의 이익과 부담, 필요한 검사와 장치, 이후 전체 교정 여부는 진찰과 성장 평가 없이 결정할 수 없습니다.",
  "prepare": [
    "앞니가 나기 전후 사진이 있으면 확인 가능한 것만 준비",
    "처음 발견한 시점과 식사 때 아이가 한 말",
    "치아 외상 경험과 기존 검사 자료",
    "예산에서 오갈 수 있는 요일, 등하교와 보호자 동행 일정"
  ],
  "localHeading": "예산에서 아이와 방문할 때, 시작 여부보다 확인할 질문을 준비하세요",
  "localAdvice": "예산에서 천안 불당동으로 아이 앞니 반대교합 상담을 계획한다면 첫 방문에서 필요한 검사와 보호자 동행 여부를 미리 확인하세요. 장치 선택뿐 아니라 조정 방문, 집에서 관리할 일, 관찰 기간의 점검 일정도 함께 설명을 듣는 것이 좋습니다. 실제 진료 장소는 천안 불당동이며 예산 분원으로 안내하지 않습니다.",
  "related": [
    {
      "title": "아이의 입안을 이해하는 소아치과 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "교정 결정 전 궁금증과 후회 가이드",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "소아치과 진료 안내",
      "href": "/treatments/pediatric"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회(AAPD) — 성장기 치열·교합 관리 지침, 2024 개정",
      "href": "https://www.aapd.org/media/Policies_Guidelines/BP_DevelopDentition.pdf"
    },
    {
      "title": "미국교정학회(AAO) — 조기 교정 평가와 치료의 목적, 2026",
      "href": "https://aaoinfo.org/whats-trending/is-there-a-benefit-to-early-treatment/"
    },
    {
      "title": "영국 NHS — 교정 평가와 치아·턱 검사",
      "href": "https://www.nhs.uk/tests-and-treatments/braces/"
    }
  ],
  "updated": "2026-10-17",
  "publishedAt": "2026-10-17T09:00:00+09:00"
},
{
  "slug": "jaw-locked-cannot-open-force-exercise",
  "title": "입이 잘 안 벌어져요. 턱을 세게 벌리는 운동을 하면 풀릴까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "입 벌림 제한",
  "concern": "억지로 움직여도 될까요?",
  "description": "당진에서 갑자기 입이 잘 벌어지지 않아 걱정할 때, 무리한 턱 운동을 피하고 진료를 준비하는 방법, 감염·외상 등 신속한 평가가 필요한 상황을 정리합니다.",
  "situation": "당진에서 생활하고 있습니다. 아침부터 입이 평소만큼 벌어지지 않아 숟가락을 넣기도 불편합니다. 검색에서 턱 스트레칭을 봤지만 세게 벌리면 풀릴지, 오히려 다칠지 모르겠습니다.",
  "answer": "새로 생긴 입 벌림 제한이나 턱 잠김은 원인을 확인하기 전에 힘으로 풀려고 하지 마세요. 턱관절·근육 문제 외에 감염이나 외상 등도 구분해야 합니다. 갑자기 입이 잘 안 벌어지거나 먹고 마시기 어렵다면 미루지 말고 진료를 요청하고, 호흡·삼킴 곤란이나 큰 부기가 동반되면 응급 평가가 우선입니다.",
  "checks": [
    "언제부터 얼마나 벌어지지 않는지, 갑작스러운 변화인지 반복되는 증상인지 확인합니다.",
    "열·얼굴이나 입안의 부기·치통·최근 외상·치과 처치 여부와 먹고 마실 수 있는지를 함께 살핍니다.",
    "턱관절과 씹는 근육, 입안 상태를 진찰하고 필요한 경우 영상검사나 다른 진료과 평가를 결정합니다."
  ],
  "choices": [
    {
      "condition": "감염이나 외상 등 먼저 처리할 원인이 의심된다면",
      "option": "해당 원인과 응급도를 우선 평가하고 필요한 치료·의뢰를 진행합니다.",
      "limit": "턱 운동이나 장치를 시작하는 것만으로 해결할 문제라고 가정하지 않습니다."
    },
    {
      "condition": "턱관절·근육 문제로 평가된다면",
      "option": "현재 기능과 통증에 맞는 보존적 관리, 필요한 약물·물리치료 등을 상의합니다.",
      "limit": "운동 종류와 범위는 진단에 따라 달라지며 모든 스트레칭을 함께 시행하지 않습니다."
    },
    {
      "condition": "초기 관리에도 제한이 계속되거나 악화된다면",
      "option": "재평가 시점과 추가 검사·전문 진료가 필요한 이유를 확인합니다.",
      "limit": "장치나 시술을 바로 결정하기보다 기대 효과·한계·대안을 구체적으로 설명받습니다."
    }
  ],
  "unknown": "입이 벌어지는 정도나 소리의 변화만으로 관절 원판의 위치, 수술 필요성, 회복 기간을 판단할 수 없습니다. 예전 처방 운동이라도 이번 증상이 다르면 계속해도 되는지 확인하세요.",
  "prepare": [
    "증상이 시작된 날짜와 식사·양치에서 가장 불편한 점",
    "최근 외상·치과 치료 및 복용약, 기존 턱관절 검사 자료",
    "이전에 받은 운동 안내나 사용 중인 장치 정보가 있다면 준비"
  ],
  "localHeading": "당진에서 입 벌림 제한으로 방문을 준비한다면",
  "localAdvice": "당진에서 천안으로 이동하기 전에 입 벌림 제한이 갑자기 생겼는지, 식사·수분 섭취가 가능한지와 부기·발열 여부를 먼저 전달해 진료 시급성을 확인하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 호흡이나 삼킴이 어렵거나 부기가 빠르게 커지면 먼 예약 장소로 이동하려고 기다리지 말고 가까운 응급진료를 이용하세요.",
  "related": [
    {
      "title": "턱관절을 이해하는 진료 가이드",
      "href": "/guide/inside-out/tmj"
    },
    {
      "title": "통증 없이 턱에서 소리만 날 때",
      "href": "/concerns/jaw-clicking-without-pain"
    },
    {
      "title": "하품한 뒤 입이 벌어진 채 닫히지 않을 때",
      "href": "/concerns/jaw-stuck-open-after-yawning"
    }
  ],
  "sources": [
    {
      "title": "미국 NIDCR · 턱관절장애의 증상, 진단과 보존적 치료",
      "href": "https://www.nidcr.nih.gov/health-info/tmd"
    },
    {
      "title": "NHS · 턱관절장애와 신속한 진료가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/temporomandibular-disorder-tmd/"
    },
    {
      "title": "East Kent Hospitals NHS · 턱관절 운동별 적용 제한",
      "href": "https://leaflets.ekhuft.nhs.uk/jaw-joint-problems/html/"
    },
    {
      "title": "NHS · 치성 농양의 입 벌림 제한과 응급 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-10-17",
  "publishedAt": "2026-10-17T09:00:00+09:00"
},
{
  "slug": "oral-biopsy-recommended-cancer-fear",
  "title": "입안 조직검사를 받으래요. 암이라는 뜻인가요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "입안 조직검사",
  "concern": "검사 권유가 무서워요",
  "description": "서산에서 입안 조직검사를 권유받고 암일까 두려울 때, 검사 권유와 확진의 차이, 채취·마취·결과 설명과 방문 준비에서 물어볼 내용을 정리합니다.",
  "situation": "서산에서 입안의 변화를 확인받다가 조직검사를 권유받았습니다. 그 말이 암이라는 뜻처럼 들려 다른 설명은 잘 기억나지 않습니다. 검사 자체도 무섭고 결과가 나올 때까지 어떻게 기다려야 할지 막막합니다.",
  "answer": "입안 조직검사를 권유받았다는 사실만으로 암이 확진된 것은 아닙니다. 겉모습만으로 구분하기 어려운 변화를 조직 일부 또는 전체를 채취해 살피는 검사입니다. 다만 괜찮다는 보장으로 받아들여 미루기보다는 무엇을 확인하려는지, 언제 어디서 검사하고 결과를 들을지 구체적인 계획을 확인하세요.",
  "checks": [
    "검사를 권한 부위와 이유, 확인하려는 질환·변화와 필요한 시급성을 설명받습니다.",
    "조직 일부를 채취할지 병변 전체를 제거할지, 마취 방법과 예상 불편·위험을 확인합니다.",
    "검사 뒤 관리법, 결과를 설명할 담당 기관과 연락 방법, 후속 진료 일정을 확인합니다."
  ],
  "choices": [
    {
      "condition": "조직 일부를 채취해 원인을 확인할 필요가 있다면",
      "option": "검사 부위와 범위를 정하고 병리검사 결과에 따라 후속 계획을 세웁니다.",
      "limit": "병변이 남아 보인다는 이유만으로 검사가 실패한 것은 아니며, 채취 목적을 먼저 확인해야 합니다."
    },
    {
      "condition": "작은 병변을 전체 제거하면서 검사하기로 한다면",
      "option": "제거 범위와 회복 중 주의사항을 설명받고 결과 확인까지 이어갑니다.",
      "limit": "겉으로 없어졌다고 병리 결과 확인이나 추적 관찰을 생략하지 않습니다."
    },
    {
      "condition": "검사 또는 결과 해석에 전문 진료가 필요하다면",
      "option": "구강내과·구강악안면외과 등 적절한 진료로 연결할 계획과 준비 자료를 확인합니다.",
      "limit": "의뢰 자체가 암 진단을 뜻하지 않으며, 해당 기관의 검사 가능 일정은 별도로 확인합니다."
    }
  ],
  "unknown": "개인의 진단 가능성, 검사 범위, 결과까지의 기간과 비용은 사진이나 검사 권유라는 말만으로 정할 수 없습니다. 검사를 미뤄도 되는지 역시 권유한 의료진과 확인해야 합니다.",
  "prepare": [
    "검사 권유 내용·진료의뢰서·기존 사진이나 검사 결과가 있다면 준비",
    "처방약·일반약·영양제 목록과 알레르기, 출혈 관련 병력",
    "검사일과 결과 설명일에 가능한 일정, 가장 걱정되는 질문 두세 가지"
  ],
  "localHeading": "서산에서 입안 조직검사 상담을 준비한다면",
  "localAdvice": "서산에서 천안으로 방문할 계획이라면 입안 조직검사를 권유받은 부위와 의뢰 내용을 먼저 전달하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 해당 검사를 어디서 받을지, 첫 방문이 상담인지 검사인지, 결과 설명에 추가 방문이 필요한지 미리 확인하면 이동 계획을 세우는 데 도움이 됩니다. 검사나 당일 처치 가능 여부는 개별 확인 사항입니다.",
  "related": [
    {
      "title": "구강내과 진료를 이해하는 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "같은 자리에 오래 남는 입안 궤양",
      "href": "/concerns/mouth-ulcer-same-spot-over-three-weeks"
    },
    {
      "title": "입안의 흰 그물무늬와 구강편평태선 설명을 들었을 때",
      "href": "/concerns/white-lacy-mouth-patches-oral-lichen-planus"
    }
  ],
  "sources": [
    {
      "title": "Newcastle Hospitals NHS · 입안 조직검사의 목적과 채취 방식",
      "href": "https://www.newcastle-hospitals.nhs.uk/resources/oral-mouth-biopsy-information-leaflet-for-patients/"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 구강 조직검사·국소마취와 위험",
      "href": "https://www.guysandstthomas.nhs.uk/oral-biopsy"
    },
    {
      "title": "NHS · 조직검사 결과와 후속 검사",
      "href": "https://www.nhs.uk/tests-and-treatments/biopsy/"
    },
    {
      "title": "UCLH · 구강점막 조직검사 후 관리와 연락할 증상",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/oral-mucosal-biopsy"
    },
    {
      "title": "미국 국립암연구소 NCI · 조직검사와 암 확산에 관한 오해",
      "href": "https://www.cancer.gov/about-cancer/causes-prevention/risk/myths"
    }
  ],
  "updated": "2026-10-17",
  "publishedAt": "2026-10-17T09:00:00+09:00"
},
{
  "slug": "whitening-existing-crown-filling-color-mismatch",
  "title": "미백했더니 앞니 레진과 크라운만 색이 달라 보여요. 전부 바꿔야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "미백 후 수복물 색 차이",
  "concern": "밝아졌는데 오히려 더 눈에 띄어요.",
  "description": "홍성에서 치아미백 후 기존 레진·크라운의 색 차이를 고민할 때 자연치와 수복물의 차이, 추가 미백의 한계, 교체 필요성과 비용·방문 순서를 정리합니다.",
  "situation": "홍성에서 생활하며 앞니 미백을 받았는데 예전에 메운 레진과 씌운 크라운만 누렇게 남아 보입니다. 웃을 때 경계가 눈에 띄어 미백을 더 해야 할지, 멀쩡한 보철까지 다시 만들어야 할지 걱정됩니다.",
  "answer": "미백은 자연치의 색을 밝히지만 기존 레진·크라운을 같은 방식으로 밝히지는 않습니다. 치료 뒤 색 차이가 더 보일 수 있으므로 현재 수복물 상태와 원하는 변화, 교체 부담을 나누어 평가합니다. 색 차이만으로 모든 수복물을 바꾸지는 않습니다.",
  "checks": [
    "어느 부위가 자연치이고 어느 부위가 레진·크라운인지 구분합니다.",
    "미백 방법과 마지막 사용일, 시림·잇몸 자극, 기존 수복물의 상태를 확인합니다.",
    "색 때문에 원하는 변경과 건강상 필요한 치료를 나누어 설명받습니다."
  ],
  "choices": [
    {
      "condition": "수복물 상태가 양호하고 색 차이를 받아들일 수 있다면",
      "option": "당장 교체하지 않고 상태를 확인하며 유지하는 선택을 상의합니다.",
      "limit": "미백을 반복한다고 수복물이 자연치와 같은 색으로 변하는 것은 아닙니다."
    },
    {
      "condition": "색 차이가 계속 신경 쓰여 변경을 원한다면",
      "option": "영향이 큰 부위부터 조정·교체 가능성과 범위, 예상 색과 비용을 상담합니다.",
      "limit": "가능한 조정은 재료와 상태에 따라 다르고 완벽한 색 일치를 보장하지 않습니다."
    },
    {
      "condition": "수복물 경계 문제나 통증도 확인된다면",
      "option": "필요한 치료를 먼저 정하고 이후 미백·색 선택 순서를 계획합니다.",
      "limit": "겉으로 보이는 색만으로 내부 상태나 치료의 긴급도를 확정할 수 없습니다."
    }
  ],
  "unknown": "사진만으로 교체할 치아 수, 삭제량·비용·치료 시기를 결정할 수 없습니다. 미백 후 시림이나 잇몸 자극이 있으면 더 밝게 만들기 위해 사용량을 늘리지 말고 담당 치과에 알려주세요.",
  "prepare": [
    "미백 제품·방법과 사용 기간, 마지막 사용일",
    "레진·크라운을 치료한 위치와 대략적인 시기",
    "신경 쓰이는 부위와 원하는 변화, 예산·방문 제약"
  ],
  "localHeading": "홍성에서 미백 후 수복물 색 차이 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 홍성에서 이동하기 전 기존 레진·크라운과 미백 이력을 알려 첫날 평가, 색 확인, 수복 치료를 어떻게 나눌지 문의하세요. 멀리서 온다는 이유로 당일 모두 끝난다고 가정하지 않아도 됩니다.",
  "related": [
    {
      "title": "치아미백을 시작하기 전 알아둘 내용",
      "href": "/guide/whitening"
    },
    {
      "title": "미백의 기대와 후회하기 쉬운 부분",
      "href": "/guide/regret/whitening"
    },
    {
      "title": "미백과 라미네이트의 목적과 한계 비교",
      "href": "/guide/compare/whitening-vs-laminate"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 자연치와 수복물의 미백 반응, 시림과 잇몸 자극",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/whitening"
    },
    {
      "title": "NHS · 미백의 적용 범위와 치아·잇몸 확인",
      "href": "https://www.nhs.uk/tests-and-treatments/teeth-whitening/"
    }
  ],
  "updated": "2026-10-18",
  "publishedAt": "2026-10-18T09:00:00+09:00"
},
{
  "slug": "orthodontic-miniscrew-placement-fear",
  "title": "교정 중 잇몸에 미니스크류를 심자는데, 작은 나사라도 너무 무서워요.",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "교정용 미니스크류",
  "concern": "이를 움직이는데 꼭 나사까지 심어야 하나요?",
  "description": "예산에서 교정용 미니스크류를 권유받고 두려울 때, 임시 고정원의 역할, 마취·압박감·불편, 흔들림과 주변 조직 위험, 대안과 관리 계획을 정리합니다.",
  "situation": "예산에서 치아교정을 받고 있는데 잇몸에 작은 나사를 넣어 이를 당기자는 설명을 들었습니다. 장치만 붙이면 될 줄 알았는데 뼈에 나사를 심는다니 치아 뿌리를 다치거나 빼지 못하게 될까 걱정됩니다.",
  "answer": "교정용 미니스크류는 필요한 치아 이동을 돕기 위해 턱뼈에 일시적으로 두는 고정원입니다. 모든 교정에 필요한 것은 아니며, 어떤 치아를 어느 방향으로 움직이려고 쓰는지와 다른 방법의 한계를 함께 설명받아야 합니다. 마취 후에도 압박감이나 이후 불편이 있을 수 있고 흔들림·주변 조직 손상 등의 위험도 확인해야 합니다.",
  "checks": [
    "미니스크류로 얻으려는 치아 이동과 이를 사용하지 않을 때의 차이를 확인합니다.",
    "예정 위치·개수·주변 치아 뿌리와 조직, 필요한 검사를 설명받습니다.",
    "마취와 불편 대처, 사용 기간·제거 계획, 흔들릴 때의 연락 방법을 정합니다."
  ],
  "choices": [
    {
      "condition": "현재 이동 목표에 추가 고정원이 도움이 된다면",
      "option": "미니스크류의 예상 이익과 위치별 위험을 비교하고 사용 여부를 결정합니다.",
      "limit": "치아 이동이나 전체 교정 결과가 보장되는 것은 아닙니다."
    },
    {
      "condition": "나사를 원하지 않거나 적용 조건이 맞지 않는다면",
      "option": "다른 고정 방법 또는 치료 목표 조정 가능성을 상의합니다.",
      "limit": "다른 방법이 같은 결과·기간을 제공한다고 가정할 수 없으며 개별 평가가 필요합니다."
    },
    {
      "condition": "사용 중 흔들림이나 통증 등 문제가 생긴다면",
      "option": "담당 의료진에게 연락해 상태와 유지·제거·재설치 필요성을 평가받습니다.",
      "limit": "스스로 조이거나 당기지 말고 연결된 장치를 임의로 바꾸지 않습니다."
    }
  ],
  "unknown": "필요한 나사 수와 위치, 개인별 통증·안정성·사용 기간을 이 글로 예측할 수 없습니다. 시행 여부와 방식은 교정 진단과 주변 조직 상태, 환자의 선호를 함께 보고 결정합니다.",
  "prepare": [
    "현재 교정 목표와 미니스크류를 권유받은 이유",
    "복용약·알레르기·마취 관련 경험과 과거 교정 기록",
    "가장 두려운 순간과 가능한 방문 일정, 비용 질문"
  ],
  "localHeading": "예산에서 교정용 미니스크류 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예산에서 이동하기 전에 기존 교정 중인지, 미니스크류 설명이나 시술을 위한 방문인지 알려주세요. 첫 평가와 실제 시술, 이후 점검이 각각 필요한지 확인하고 흔들림·통증이 생겼을 때 예약일 전 연락할 방법도 정하세요.",
  "related": [
    {
      "title": "치아교정의 과정과 선택 기준",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 전에 확인할 기대와 부담",
      "href": "/guide/regret/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 교정용 미니임플란트의 역할·마취·관리",
      "href": "https://bos.org.uk/orthodontic-mini-implants-tads/"
    },
    {
      "title": "영국교정학회 BOS · 미니스크류 환자 안내문과 대안",
      "href": "https://bos.org.uk/wp-content/uploads/2022/03/British-Orthodontic-Society-MiniScrewsJuly2019a.pdf"
    },
    {
      "title": "영국 NICE HTG152 · 미니스크류의 효과와 잠재적 합병증",
      "href": "https://www.nice.org.uk/guidance/htg152/resources/minimicro-screw-implantation-for-orthodontic-anchorage-pdf-1809587759731909"
    },
    {
      "title": "NHS Fife · 교정 장치와 미니스크류 문제 발생 시 연락",
      "href": "https://www.nhsfife.org/services/all-services/patient-advice/orthodontic-emergencies/"
    }
  ],
  "updated": "2026-10-18",
  "publishedAt": "2026-10-18T09:00:00+09:00"
},
{
  "slug": "child-between-teeth-cavity-not-visible",
  "title": "아이 치아는 멀쩡해 보이는데, 엑스레이에 치아 사이 충치가 있대요. 바로 깎아야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "아이 치아 사이 충치",
  "concern": "눈에 안 보이는 충치가 걱정돼요",
  "description": "당진에서 아이의 치아 사이 충치를 엑스레이로 확인한 뒤 치료를 고민할 때, 영상 설명과 구멍·진행 여부, 예방 관리와 수복 치료의 선택 기준을 정리합니다.",
  "situation": "당진에서 아이 양치를 도와주고 있는데 검진에서 어금니 사이에 충치가 있다는 설명을 들었습니다. 집에서는 검게 보이는 곳도 없고 아이도 아프지 않다는데, 바로 치료해야 할지 놓친 제 잘못인지 마음이 복잡합니다.",
  "answer": "서로 맞닿은 치아 사이는 겉에서 잘 보이지 않아 필요한 경우 엑스레이로 평가합니다. 다만 영상에 보인다는 사실만으로 모든 부위를 곧바로 깎는 것은 아닙니다. 실제 구멍의 유무, 깊이와 진행 양상, 아이의 충치 위험도와 치아 교환 시기를 함께 살펴 예방·관찰 또는 수복 치료를 결정합니다.",
  "checks": [
    "충치로 설명한 치아와 면을 영상에서 짚어 보고, 유치인지 영구치인지 확인합니다.",
    "표면이 무너진 구멍이 있는지, 어느 깊이까지 영향을 받았는지와 이전 영상에서 변화가 있었는지 설명받습니다.",
    "충치 위험도, 통증 등 증상, 집에서 가능한 관리와 다음 검사 시점을 함께 확인합니다."
  ],
  "choices": [
    {
      "condition": "표면이 무너지지 않은 초기 병변으로 평가되고 관리·추적이 가능하다면",
      "option": "불소와 생활 관리, 필요한 경우 치아를 적게 손대는 처치 등을 상의합니다.",
      "limit": "아무 치료 없이 잊고 지내는 관찰이 아니며, 깊이·진행 위험에 따라 적용 범위가 달라집니다."
    },
    {
      "condition": "구멍이나 진행이 확인돼 치아 구조를 회복할 필요가 있다면",
      "option": "아이 상태와 치아의 남은 수명에 맞는 수복 방법을 비교합니다.",
      "limit": "작아 보인다는 이유로 간단한 처치로 끝난다고 미리 약속할 수 없습니다."
    },
    {
      "condition": "영상 설명이 이해되지 않거나 치료계획이 서로 다르다면",
      "option": "같은 치아의 같은 부위를 비교하고, 확인된 소견과 판단 근거를 다시 설명받습니다.",
      "limit": "치료 개수만으로 과잉·과소 치료를 단정하지 않고 안전한 재평가 시점도 함께 정합니다."
    }
  ],
  "unknown": "영상의 검은 정도나 아이의 통증 유무만으로 부모가 충치 깊이·치료 필요성을 확정할 수 없습니다. 치실이나 뾰족한 도구로 구멍을 시험하지 마세요.",
  "prepare": [
    "이전 엑스레이가 있다면 촬영일과 자료 사본",
    "아이의 불편한 위치, 밤에 깨는 통증이나 씹을 때 불편 여부",
    "평소 양치 도움과 치약 사용, 간식·음료를 먹는 시간에 관한 간단한 메모"
  ],
  "localHeading": "당진에서 아이 치아 사이 충치 상담을 준비한다면",
  "localAdvice": "당진에서 천안으로 이동할 때는 첫 방문이 검사·설명 중심인지 치료까지 계획하는지 미리 확인하세요. 기존 영상을 가져올 수 있는지도 문의하면 도움이 됩니다. 서울비디치과의 진료 장소는 천안 불당동이며, 아이의 협조와 검사 결과에 따라 방문 계획이 달라질 수 있습니다.",
  "related": [
    {
      "title": "아이의 입안을 이해하는 소아치과 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "충치 치료를 결정하기 전 확인할 질문",
      "href": "/guide/regret/cavity"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 어린이 치과 영상검사의 목적·선택 기준(2025 개정)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_radiographs25.pdf"
    },
    {
      "title": "미국소아치과학회 AAPD · 충치 수복 시점과 진행 평가",
      "href": "https://www.aapd.org/media/Policies_Guidelines/BP_RestorativeDent.pdf"
    },
    {
      "title": "미국소아치과학회 AAPD · 최소 침습 충치 관리와 추적 관찰",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_minimallyinvasivedentistry.pdf"
    },
    {
      "title": "미국 NIDCR · 초기 충치·불소와 어린이 생활 관리",
      "href": "https://www.nidcr.nih.gov/health-info/tooth-decay/more-info/tooth-decay-process"
    }
  ],
  "updated": "2026-10-18",
  "publishedAt": "2026-10-18T09:00:00+09:00"
},
{
  "slug": "periodontal-regeneration-surgery-bone-expectations",
  "title": "잇몸뼈 재생수술을 하자는데, 잃은 뼈가 다 돌아오나요? 비용만 들고 결국 뽑을까 봐 걱정돼요.",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "치주 재생수술",
  "concern": "살리는 치료가 헛될까 봐 두려워요",
  "description": "서산에서 치주염으로 잇몸뼈 재생수술을 권유받았을 때, 적용 가능한 뼈 결손과 기대 범위, 비수술 치료 이후의 판단, 비용·회복·유지관리 질문을 정리합니다.",
  "situation": "서산에서 잇몸치료를 받은 뒤 특정 치아 주변의 뼈를 재생하는 수술을 권유받았습니다. 내 치아를 남기고 싶지만 잃은 뼈가 얼마나 회복될지, 수술비를 쓰고도 결국 발치하게 될지 불안합니다.",
  "answer": "치주 재생수술은 조건이 맞는 부위에서 치아를 지지하는 조직의 회복을 돕는 치료입니다. 입안 전체의 잃은 뼈가 모두 원래대로 돌아오는 수술은 아닙니다. 기본적인 염증·위험요인 관리와 비수술 치료 후 남는 문제, 뼈 결손의 형태와 치아 상태를 평가해 적용 여부와 기대 범위를 정합니다.",
  "checks": [
    "비수술 잇몸치료 뒤에도 어느 부위에 깊은 잇몸주머니와 염증이 남아 있는지 확인합니다.",
    "재생을 기대하는 뼈 결손의 형태와 범위, 치아 자체를 유지하기 어려운 다른 문제가 있는지 설명받습니다.",
    "흡연·혈당 등 건강 상태와 집에서의 구강 관리, 수술 후 회복·유지관리 일정을 함께 검토합니다."
  ],
  "choices": [
    {
      "condition": "기본적인 염증 관리와 비수술 치료의 재평가가 아직 필요하다면",
      "option": "현재 관리 방법을 조정하고 남는 부위를 확인한 뒤 다음 단계를 상의합니다.",
      "limit": "재생이라는 이름만으로 초기 치료와 위험요인 관리를 건너뛰지 않습니다."
    },
    {
      "condition": "재생치료에 적합한 결손이 남고 관리 조건이 갖춰진다면",
      "option": "예상되는 이익과 한계, 사용할 재료와 수술 방법을 설명받고 선택합니다.",
      "limit": "모든 손실의 회복이나 치아의 평생 유지를 보장하지 않습니다."
    },
    {
      "condition": "재생수술의 이익이 제한적이거나 치아 보존이 어려운 조건이라면",
      "option": "다른 치주치료와 유지관리, 필요한 경우 발치 등 대안의 근거를 비교합니다.",
      "limit": "뼈가 줄었다는 이유만으로 곧바로 발치를 결정하지 않으며, 반대로 모든 치아를 살릴 수 있다고 가정하지 않습니다."
    }
  ],
  "unknown": "회복되는 양, 유지 가능한 기간, 최종 비용은 뼈 결손·치아 상태·전신 건강과 관리 조건을 확인해야 합니다. 영상에서 보이는 변화만으로 치아를 지지하는 조직이 모두 정상으로 돌아왔다고 판단할 수 없습니다.",
  "prepare": [
    "최근 잇몸검사·영상과 비수술 치료 시기 및 치료계획서",
    "흡연 여부, 당뇨 등 진단받은 질환과 현재 복용약 정보",
    "가장 지키고 싶은 치아와 비용·회복·이동에서 부담되는 점"
  ],
  "localHeading": "서산에서 치주 재생수술 상담을 준비한다면",
  "localAdvice": "서산에서 천안으로 방문하기 전 기존 잇몸치료와 재평가 자료가 있는지 확인하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 첫 검사, 수술, 실밥·상처 확인, 이후 유지관리에 필요한 방문을 나누어 문의하고, 수술 후 예상과 다른 증상이 생겼을 때 연락할 방법까지 확인하세요.",
  "related": [
    {
      "title": "잇몸수술의 목적과 한계를 이해하는 가이드",
      "href": "/guide/inside-out/gum-surgery"
    },
    {
      "title": "스케일링과 잇몸치료의 차이",
      "href": "/guide/compare/scaling-vs-gum-treatment"
    },
    {
      "title": "치주염 치료에서 후회를 줄이는 질문",
      "href": "/guide/regret/periodontitis"
    }
  ],
  "sources": [
    {
      "title": "미국치주학회 AAP · 재생수술의 목적과 뼈·조직 회복 범위",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/surgical-procedures/"
    },
    {
      "title": "유럽치주학회 EFP · 단계별 치주염 치료·재생수술·유지관리 지침 요약",
      "href": "https://www.efp.org/fileadmin/uploads/efp/Photos/Continuing_Education/guidelineStagei-III4stepscombined.pdf"
    },
    {
      "title": "유럽치주학회 EFP · 비수술 치료 후 남은 부위의 치료 선택",
      "href": "https://www.efp.org/publications-hub/what-are-the-choices-for-clinicians-when-moving-to-step-3-of-periodontal-therapy/"
    },
    {
      "title": "미국치주학회 AAP · 비수술 치주치료와 이후 관리",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/non-surgical-treatments/"
    },
    {
      "title": "미국 NIDCR · 치주염 검사·흡연 등 위험요인·지속 관리(2026 검토)",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    }
  ],
  "updated": "2026-10-18",
  "publishedAt": "2026-10-18T09:00:00+09:00"
},
{
  "slug": "adult-baby-tooth-no-successor-keep-or-replace",
  "title": "성인인데 아직 유치가 있어요. 멀쩡해도 뽑고 임플란트를 해야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "성인 잔존 유치",
  "concern": "지금은 잘 쓰는 치아를 미리 빼야 한다니 걱정돼요",
  "description": "성인에게 남은 유치와 뒤따르는 영구치 결손을 확인했을 때, 현재 치아를 유지할 조건과 발치를 검토할 이유, 이후 공간·보철 계획을 함께 살펴봅니다.",
  "situation": "천안에서 검진을 받다가 어금니 하나가 아직 유치이고 뒤에 날 영구치도 없다는 말을 들었습니다. 아프거나 흔들리지 않는데 미리 빼고 임플란트를 해야 하는지, 기다리다 더 큰 치료가 될까 봐 걱정됩니다.",
  "answer": "성인에게 유치가 남아 있고 후속 영구치가 없다는 이유만으로 바로 발치하는 것은 아닙니다. 현재 유치의 치아·뿌리·잇몸 상태와 물림, 주변 치아와의 관계를 평가해 유지와 치료의 조건을 비교합니다. 발치를 검토한다면 빈자리를 어떻게 관리할지까지 먼저 계획해야 합니다.",
  "checks": [
    "영구치가 처음부터 없는지, 잇몸 속에 남아 있는지 기존 영상과 필요한 검사로 확인합니다.",
    "유치의 충치·마모·뿌리 상태, 흔들림과 주변 잇몸을 살펴봅니다.",
    "옆 치아보다 낮아지는 변화와 씹는 접촉, 이후 공간 계획을 확인합니다."
  ],
  "choices": [
    {
      "condition": "유치가 기능하고 주변에 뚜렷한 문제가 없다면",
      "option": "현재 치아를 관리하며 정기적으로 변화 여부를 살피는 계획을 검토합니다.",
      "limit": "앞으로 몇 년을 더 쓸 수 있는지 미리 보장할 수는 없습니다."
    },
    {
      "condition": "치아가 손상됐지만 보존 치료를 검토할 수 있다면",
      "option": "수복 등으로 유지 가능한 범위와 부담을 비교합니다.",
      "limit": "모든 잔존 유치를 같은 방법으로 치료할 수 있는 것은 아닙니다."
    },
    {
      "condition": "보존이 어렵거나 전체 치열 계획상 발치가 필요하다면",
      "option": "발치 시점과 교정·브릿지·임플란트 등 이후 선택을 함께 정합니다.",
      "limit": "빈자리·주변 치아·뼈와 성장 상태에 따라 가능한 방법이 다릅니다."
    }
  ],
  "unknown": "유치라는 이름이나 나이, 통증이 없다는 사실만으로 수명·발치 시점·임플란트 가능 여부를 확정할 수 없습니다. 발치와 즉시 임플란트가 항상 한날에 가능한 것도 아닙니다.",
  "prepare": [
    "이전에 찍은 영상과 유치·영구치 결손에 대해 들은 설명",
    "통증·흔들림·음식 끼임·높이 변화의 시점",
    "발치가 두려운 점, 치료에 쓸 수 있는 시간과 비용의 우선순위"
  ],
  "localHeading": "천안에서 성인 잔존 유치를 상담한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 예약 때 성인에게 남은 유치와 후속 영구치 결손 상담이라고 알려주세요. 보유 영상을 준비하고, 첫 방문에서는 현재 유지 조건과 이후 계획을 나누어 설명받으세요.",
  "related": [
    {
      "title": "치아 배열과 공간을 함께 보는 교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "브릿지와 임플란트의 조건 비교",
      "href": "/guide/compare/bridge-vs-implant"
    },
    {
      "title": "임플란트 상담 전 확인할 점",
      "href": "/guide/implant"
    }
  ],
  "sources": [
    {
      "title": "Guy’s and St Thomas’ NHS · 영구치 결손의 진단과 치료 선택",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/hypodontia"
    },
    {
      "title": "UCLH Eastman · 성인 잔존 유치의 유지·발치와 장기 계획",
      "href": "https://www.uclh.nhs.uk/our-services/find-service/dental-services/hypodontia-clinic"
    },
    {
      "title": "미국 FDA · 임플란트의 적합성·위험과 유지관리",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    }
  ],
  "updated": "2026-10-19",
  "publishedAt": "2026-10-19T09:00:00+09:00"
},
{
  "slug": "orthodontic-retainer-how-long-lifelong-burden",
  "title": "교정 끝난 지 몇 년인데, 유지장치는 언제까지 껴야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "교정 후 장기 유지",
  "concern": "치료는 끝났는데 관리에는 끝이 없는 것 같아요",
  "description": "교정 후 수년이 지나도 유지장치를 계속 써야 하는지 고민할 때, 장기 유지의 이유와 착용 계획·교체·점검·이동 부담을 함께 정리합니다.",
  "situation": "홍성에서 생활하며 교정을 마친 지 여러 해가 지났습니다. 치아는 가지런한 편인데 매일 장치를 씻고 챙기는 일이 지칩니다. 평생 써야 한다면 치료가 아직 끝나지 않은 것 같고, 임의로 줄였다가 다시 틀어질까 봐 걱정됩니다.",
  "answer": "교정이 끝난 뒤에도 치아 위치는 변할 수 있어 장기 유지가 필요할 수 있습니다. 오랜 기간 유지한다는 말이 모든 사람에게 같은 시간표를 뜻하지는 않습니다. 치아 배열과 장치 상태를 확인하고 현재 필요한 착용 빈도, 점검과 교체 방법을 개인별로 정하세요.",
  "checks": [
    "교정 종료 시점과 당시 안내받은 착용 계획, 현재 실제 사용하는 빈도를 비교합니다.",
    "가철식 장치의 맞음새와 손상, 고정식 장치의 접착과 주변 청결을 확인합니다.",
    "지금 착용을 줄일 수 있는지와 줄인 뒤 다시 확인할 시점을 상의합니다."
  ],
  "choices": [
    {
      "condition": "현재 배열과 장치가 안정적이고 불편 없이 사용한다면",
      "option": "기존 처방을 따르며 장기 점검 계획을 확인합니다.",
      "limit": "몇 년이 지났다는 이유만으로 스스로 중단하지 않습니다."
    },
    {
      "condition": "착용과 관리 부담 때문에 오래 지속하기 어렵다면",
      "option": "불편의 원인을 확인하고 착용 계획이나 장치 선택을 상담합니다.",
      "limit": "다른 사람이 쓰는 주당 횟수가 자신에게도 맞는 것은 아닙니다."
    },
    {
      "condition": "장치가 손상됐거나 치아·잇몸에 변화가 생겼다면",
      "option": "유지 계획을 재평가하고 필요한 수리·교체 등을 검토합니다.",
      "limit": "현재 상태를 확인하기 전에는 기존 장치를 계속 써도 되는지 단정하지 않습니다."
    }
  ],
  "unknown": "유지장치의 종료 시점·착용 횟수·교체 주기와 비용은 개인별 확인 사항입니다. 장기 착용 권고가 같은 장치를 평생 교체 없이 쓰거나 치아가 전혀 변하지 않는다는 보장은 아닙니다.",
  "prepare": [
    "교정 종료 연도와 마지막 유지장치 점검일",
    "현재 사용하는 장치 전부와 착용 빈도 메모",
    "수면·출장·육아 등 관리가 어려운 상황과 이후 점검 가능한 일정"
  ],
  "localHeading": "홍성에서 장기 유지장치 관리를 이어간다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 홍성에서 방문한다면 교정 종료 후 장기 관리 상담이라는 목적과 기존 장치 종류를 미리 알려주세요. 정기 점검과 문제가 생겼을 때의 연락·내원 방법을 나누어 계획하세요.",
  "related": [
    {
      "title": "유지장치 관리와 교정 후 고민 가이드",
      "href": "/guide/regret/retainer"
    },
    {
      "title": "교정 치료와 유지 과정",
      "href": "/guide/orthodontics"
    },
    {
      "title": "유지장치가 더 이상 맞지 않는 경우",
      "href": "/concerns/removable-retainer-no-longer-fits"
    }
  ],
  "sources": [
    {
      "title": "미국교정학회 AAO · 교정 후 평생 이어질 수 있는 치아 변화와 유지",
      "href": "https://aaoinfo.org/whats-trending/will-my-teeth-stay-where-my-orthodontist-moved-them/"
    },
    {
      "title": "Nottingham University Hospitals NHS · 장기 착용과 고정식 유지장치 점검",
      "href": "https://www.nuh.nhs.uk/orthodontics-retainers"
    },
    {
      "title": "University Hospitals Plymouth NHS · 장기 유지장치 착용 계획의 개인차",
      "href": "https://www.plymouthhospitals.nhs.uk/display-pil/pil-orthodontic-retention-advice-long-term-5550"
    }
  ],
  "updated": "2026-10-19",
  "publishedAt": "2026-10-19T09:00:00+09:00"
},
{
  "slug": "extraction-bleeding-at-home-when-to-call",
  "title": "이를 빼고 집에 왔는데 침이 계속 빨개요. 거즈를 다시 물어야 할까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "발치 후 출혈",
  "concern": "피가 멎었는지 몰라 자꾸 확인하게 돼요",
  "description": "아산에서 발치 후 붉은 침과 계속되는 출혈 때문에 불안할 때, 거즈 압박 중 반복 확인을 피하는 이유와 치과 연락·응급 도움의 기준을 정리합니다.",
  "situation": "아산 집으로 돌아온 뒤 침에 붉은빛이 보여 거즈를 몇 번이나 꺼내 봤습니다. 다시 피가 나는 것 같고, 병원에서 들은 설명도 잘 기억나지 않아 혼자 있어도 되는지 걱정됩니다.",
  "answer": "소량의 피가 침에 섞이는 현상과 선명한 피가 계속 흐르는 상태는 구별해야 합니다. 받은 지침대로 압박해도 출혈이 이어지면 발치한 치과에 연락하세요. 심한 지속 출혈이나 실신·호흡곤란은 기다리지 말고 119에 도움을 요청할 상황입니다.",
  "checks": [
    "발치 시각과 위치, 출혈이 다시 시작한 시각",
    "침에 붉은빛만 도는지, 피가 계속 고이거나 흐르는지",
    "거즈를 얼마나 연속해서 물었고 중간에 꺼냈는지",
    "복용약 이름과 마지막 복용 시각, 어지러움 등 동반 증상"
  ],
  "choices": [
    {
      "condition": "침에 소량의 피가 섞이고 점차 옅어지는 양상이라면",
      "option": "퇴원 안내를 따르며 변화를 살피고 판단이 어렵다면 전화로 확인합니다.",
      "limit": "침의 색만으로 정상이나 출혈량을 확정할 수 없습니다."
    },
    {
      "condition": "안내받은 압박 뒤에도 선명한 출혈이 지속된다면",
      "option": "발치한 치과에 바로 알려 추가 평가와 방문 시기를 안내받습니다.",
      "limit": "거즈만 계속 교체하며 밤새 기다리는 방식으로 해결하지 마세요."
    },
    {
      "condition": "출혈이 심하거나 의식·호흡에 이상이 있다면",
      "option": "119에 현재 위치와 상태를 알리고 응급 도움을 요청합니다.",
      "limit": "예약한 치과까지 장거리 이동하는 것보다 신속한 도움이 먼저입니다."
    }
  ],
  "unknown": "거즈 사진만으로 출혈 원인과 추가 처치 여부를 판단하기 어렵습니다. 봉합·지혈 처치·약 조정이 필요한지는 진료 후 결정하며 복용약은 임의로 끊지 않습니다.",
  "prepare": [
    "발치 후 받은 안내문과 처방전",
    "현재 복용약 목록 또는 약 봉투",
    "압박 시작·종료 시각과 이후 변화 메모"
  ],
  "localHeading": "아산에서 발치 후 출혈 때문에 연락한다면",
  "localAdvice": "아산 집에서 관찰한 출혈과 압박 시간을 발치한 치과에 먼저 전달하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 이동이 필요한지부터 안내받고, 심한 출혈이나 실신·호흡곤란이 있으면 천안 예약을 기다리지 말고 119에 연락하세요.",
  "related": [
    {
      "title": "사랑니와 발치 진료 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "혈액을 묽게 하는 약을 먹는 중의 발치 상담",
      "href": "/concerns/tooth-extraction-while-taking-blood-thinners"
    },
    {
      "title": "발치 나흘 뒤 통증이 더 심해졌을 때",
      "href": "/concerns/extraction-pain-worse-on-day-four"
    }
  ],
  "sources": [
    {
      "title": "UCLH NHS · 발치 후 붉은 침과 지속 출혈 안내",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/dental-extractions-post-operative-instructions"
    },
    {
      "title": "Royal Devon NHS · 압박 중 반복 확인과 복용약 주의",
      "href": "https://www.royaldevon.nhs.uk/services/community-dental-service/emergency-dental-service/advice-on-managing-post-extraction-bleeding/"
    },
    {
      "title": "SDCEP · 발치 후 출혈과 항응고·항혈소판제 복용자 재연락 기준",
      "href": "https://www.acutedentalproblems.sdcep.org.uk/supporting-tools/dental-practice-guide/providing-self-care-advice-to-patients/"
    },
    {
      "title": "찾기쉬운 생활법령정보 · 응급환자 119 신고",
      "href": "https://www.easylaw.go.kr/CSP/CnpClsMain.laf?ccfNo=1&cciNo=2&cnpClsNo=1&csmSeq=906"
    }
  ],
  "updated": "2026-10-19",
  "publishedAt": "2026-10-19T09:00:00+09:00"
},
{
  "slug": "dental-crown-implant-before-mri-worry",
  "title": "MRI 예약이 있는데 크라운과 임플란트가 있어요. 치과 금속 때문에 못 찍나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "치과 보철과 MRI",
  "concern": "입안의 금속 때문에 검사가 취소될까 걱정돼요",
  "description": "예산에서 MRI를 앞두고 크라운·임플란트·교정장치를 걱정할 때, 영상의학팀에 사전 신고할 정보와 영상 왜곡·안전 확인을 구분하는 방법을 안내합니다.",
  "situation": "예산에서 MRI 검사를 예약했는데 문진표의 금속 질문을 보고 오래된 크라운과 임플란트가 떠올랐습니다. 제품 이름은 모르고 치과부터 가야 하는지, 검사 예약을 취소해야 하는지 걱정됩니다.",
  "answer": "치과 장치가 있다는 사실을 검사할 영상의학팀에 미리 알리세요. 검사 안전 조건과 영상에 주는 영향은 각각 확인합니다. 장치 정보를 모르면 필요한 자료를 안내받으세요. 모든 치과 금속이 안전하다거나 MRI가 불가능하다고 스스로 결정하지 마세요.",
  "checks": [
    "MRI 예약 날짜와 검사할 신체 부위",
    "고정 보철·임플란트·교정장치·탈착 가능한 장치의 종류와 위치",
    "치료 시기, 제조사·모델 또는 제품 카드와 진료기록 유무",
    "기존 MRI 경험 이후 새로 추가되거나 바뀐 장치"
  ],
  "choices": [
    {
      "condition": "장치 정보와 검사 조건을 확인할 수 있다면",
      "option": "영상의학팀이 검사 가능 여부와 필요한 조건을 판단합니다.",
      "limit": "제품 이름만으로 본인이 안전을 확정하지 않습니다."
    },
    {
      "condition": "오래된 보철이라 재료나 제품을 모른다면",
      "option": "검사 기관에 먼저 알리고 필요한 경우 치료한 치과의 기록을 확인합니다.",
      "limit": "자료를 찾는 동안 일정을 임의로 미루지 말고 담당팀과 상의하세요."
    },
    {
      "condition": "장치가 영상에 영향을 줄 가능성이 있다면",
      "option": "검사 목적에 맞는 촬영 방안 또는 대안을 의료진과 상의합니다.",
      "limit": "영상 왜곡 가능성이 곧 장치 제거가 필요하다는 뜻은 아닙니다."
    }
  ],
  "unknown": "장치별 MRI 표시·검사 조건·영상 영향은 개별 확인 사항입니다. 일반 치과 전화 답변이나 이 글이 해당 검사 기관의 사전 안전 확인을 대신하지 않습니다.",
  "prepare": [
    "검사 예약 안내와 의뢰된 신체 부위",
    "보유 중인 제품 카드나 보철 관련 기록",
    "고정·탈착 장치를 구분한 메모와 최근 치료 이력"
  ],
  "localHeading": "예산에서 MRI와 치과 기록 확인을 함께 준비한다면",
  "localAdvice": "예산에서 검사받을 영상의학팀에 먼저 연락해 필요한 치과 자료와 제출 방법을 확인하세요. 서울비디치과는 천안 불당동에 있으며 MRI 검사기관을 대신하지 않습니다. 치과 예약을 새로 잡느라 필요한 검사를 지연시키지 말고 기록 전달로 가능한지부터 상의하세요.",
  "related": [
    {
      "title": "임플란트 치료와 기록 확인 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "크라운 치료 후 궁금한 점을 정리하는 가이드",
      "href": "/guide/regret/crown"
    },
    {
      "title": "교정 치료 가이드",
      "href": "/guide/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "ACR·RSNA RadiologyInfo · MRI 안전과 치과 장치의 영상 영향",
      "href": "https://www.radiologyinfo.org/en/info/safety-mr"
    },
    {
      "title": "FDA · MRI 환경에서 의료기기의 위험과 MR Conditional 조건",
      "href": "https://www.fda.gov/radiation-emitting-products/mri-magnetic-resonance-imaging/benefits-and-risks"
    },
    {
      "title": "NHS · MRI 검사 전 금속·치과 충전물·브리지 신고",
      "href": "https://www.nhs.uk/tests-and-treatments/mri-scan/"
    },
    {
      "title": "FDA · MRI 전 장치 정보 전달과 준비",
      "href": "https://www.fda.gov/radiation-emitting-products/mri-magnetic-resonance-imaging/what-patients-should-know-having-mri-exam"
    }
  ],
  "updated": "2026-10-19",
  "publishedAt": "2026-10-19T09:00:00+09:00"
},
{
  "slug": "child-nitrous-oxide-mask-anxiety",
  "title": "아이 치과에서 웃음가스를 권했어요. 잠드는 건가요? 코 마스크도 무서워해요.",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "소아 진정치료",
  "concern": "아이에게 진정치료가 필요한지 걱정돼요",
  "description": "당진에서 아이의 충치 치료와 웃음가스 사용을 고민할 때, 의식과 통증 조절의 차이, 코 마스크 적응, 코막힘과 당일 준비를 나누어 확인합니다.",
  "situation": "당진에서 아이의 충치 치료를 준비하는데 진료 의자에 앉는 것부터 어렵습니다. 웃음가스를 쓰면 수월할 수 있다는 설명을 들었지만, 잠들게 하는 약인지, 무서워하는 아이에게 억지로 마스크를 씌우는 건 아닌지 걱정됩니다.",
  "answer": "웃음가스라고 부르는 아산화질소·산소 흡입은 불안 완화에 쓰이는 방법입니다. 단독으로 사용하는 일반적인 최소 진정과 다른 약을 함께 쓰는 진정은 구분해야 합니다. 코로 숨을 쉬고 마스크를 받아들일 수 있는지, 필요한 치료와 건강 상태가 무엇인지부터 확인하세요.",
  "checks": [
    "이번 계획이 아산화질소·산소 단독인지, 다른 진정 약물을 함께 쓰는지 확인합니다.",
    "코막힘·감기·호흡기 질환·복용약·과거 진정 경험을 미리 알립니다.",
    "마스크에 적응하는 방법과 중단 신호, 잘 받아들이지 못했을 때의 대안을 묻습니다.",
    "치료 전 식사·복약·보호자 동행과 귀가 후 관찰 지침을 해당 병원에서 받습니다."
  ],
  "choices": [
    {
      "condition": "설명을 듣고 코 마스크를 받아들일 수 있을 때",
      "option": "건강 상태와 치료 범위를 평가해 흡입 진정의 적합성을 상담합니다.",
      "limit": "협조와 불안 완화의 정도는 개인마다 다르며 치료 완료를 보장하지 않습니다."
    },
    {
      "condition": "심하게 울거나 코막힘 때문에 코로 숨쉬기 어려울 때",
      "option": "당일 진행 여부와 적응 방문, 치료 순서 변경을 다시 논의합니다.",
      "limit": "마스크를 오래 씌운다고 모든 아이에게 효과가 생기는 것은 아닙니다."
    },
    {
      "condition": "여러 약을 함께 쓰는 진정을 계획할 때",
      "option": "진정 깊이·감시·회복과 금식 지침을 별도로 설명받습니다.",
      "limit": "웃음가스 단독 설명을 다른 진정 방식에 그대로 적용할 수 없습니다."
    }
  ],
  "unknown": "나이만으로 방법을 정할 수 없습니다. 충치의 깊이와 통증, 아이의 의사소통·호흡·건강 상태, 필요한 치료량을 확인해야 합니다.",
  "prepare": [
    "최근 코막힘·기침·열이 시작된 날",
    "복용 중인 약과 진단받은 질환",
    "지난 진료에서 특히 무서워했던 순간",
    "예약 때 받은 식사·동행 안내"
  ],
  "localHeading": "당진에서 아이와 이동하기 전에 확인할 일",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 당진에서 출발하기 전 소아 진료와 해당 진정 방식의 상담 가능 여부, 당일 평가와 치료 범위를 확인하세요. 감기 증상이나 식사 지침이 불분명하면 먼 길을 출발하기 전에 의료진에게 문의하는 편이 좋습니다.",
  "related": [
    {
      "title": "소아 진료의 상담 흐름",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "진정치료를 결정하기 전",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "소아치과 안내",
      "href": "/treatments/pediatric"
    }
  ],
  "sources": [
    {
      "title": "AAPD · 소아 아산화질소·산소 흡입 진정 권고",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/use-of-nitrous-oxide-for-pediatric-dental-patients/"
    },
    {
      "title": "AAPD · 2025 참고편람 수록 원문(2023 개정)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_useofnitrous25.pdf"
    }
  ],
  "updated": "2026-10-20",
  "publishedAt": "2026-10-20T09:17:22+09:00"
},
{
  "slug": "teeth-shifted-after-missing-molar-space",
  "title": "어금니를 오래 비워뒀더니 맞은편 이가 내려왔대요. 멀쩡한 이까지 치료해야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "상실 치아와 교합",
  "concern": "빈자리 하나를 채우려다 치료가 커질까 두려워요",
  "description": "서산에서 오래된 어금니 빈자리를 치료하려는데 맞은편 치아가 내려왔다는 말을 들었을 때, 보철 공간과 치아 건강, 조정·교정 여부를 확인하는 순서를 정리합니다.",
  "situation": "서산에서 오래 비운 어금니 자리를 치료하려고 상담을 받았는데, 맞은편 이가 내려와 공간이 부족하다는 말을 듣습니다. 아프지도 않은 치아를 손대야 한다니 치료를 미룬 시간과 앞으로 들 비용이 동시에 걱정됩니다.",
  "answer": "치아를 잃은 뒤 주변 치아의 위치나 맞물림이 달라질 수 있지만, 오래 비웠다는 사실만으로 맞은편 이를 깎거나 신경치료해야 하는 것은 아닙니다. 실제 부족한 공간, 치아와 잇몸의 건강, 필요한 보철 형태를 함께 확인한 뒤 가능한 방법과 각 방법의 부담을 비교해야 합니다.",
  "checks": [
    "어느 치아가 어떤 방향으로 움직였는지 사진·영상·모형에서 설명받습니다.",
    "새 치아가 들어갈 공간과 맞물림이 어느 부분에서 부족한지 확인합니다.",
    "맞은편 치아에 충치·균열·잇몸 문제 또는 기존 보철이 있는지 구분합니다.",
    "보존적인 조정, 교정적 이동, 보철 계획 변경을 검토할 수 있는지 묻습니다."
  ],
  "choices": [
    {
      "condition": "현재 공간과 맞물림으로 보철 계획이 가능한 경우",
      "option": "주변 치아를 추가로 치료하지 않는 계획이 가능한지 상담합니다.",
      "limit": "불편이 적다는 느낌만으로 공간이 충분하다고 판단할 수 없습니다."
    },
    {
      "condition": "공간 부족이 확인되지만 치아 자체는 보존할 수 있는 경우",
      "option": "치아 이동이나 제한적인 형태 조정 등 선택지를 비교합니다.",
      "limit": "이동량·기간·치아 삭제 여부는 검사와 치료 설계에 따라 달라집니다."
    },
    {
      "condition": "맞은편 치아에도 별도의 질환이나 큰 수복 문제가 있는 경우",
      "option": "그 치아의 치료 필요성과 빈자리 복원 계획을 함께 설명받습니다.",
      "limit": "빈자리가 있다는 이유와 그 치아의 질환 때문에 필요한 치료를 구분해야 합니다."
    }
  ],
  "unknown": "현재 사진과 교합 검사 없이 ‘얼마나 내려왔는지’, 삭제·교정·신경치료 중 무엇이 필요한지 확정할 수 없습니다.",
  "prepare": [
    "이를 뺀 대략적인 시기와 위치",
    "예전 엑스레이·보철 치료 기록이 있으면 사본",
    "어느 쪽으로 씹는지와 씹을 때의 불편",
    "제안받은 치료별 이유·순서·견적"
  ],
  "localHeading": "서산에서 여러 번 이동해야 할지 걱정된다면",
  "localAdvice": "서울비디치과는 천안 불당동에서 진료합니다. 서산에서 방문한다면 첫날의 검사·상담 범위와 교정 또는 보철 평가를 나누어 받는지 먼저 확인하세요. 거리 때문에 삭제가 필요한 치료를 서둘러 결정하기보다, 단계별 내원 계획과 중간 점검이 필요한 이유를 설명받으세요.",
  "related": [
    {
      "title": "브릿지와 임플란트 비교",
      "href": "/guide/compare/bridge-vs-implant"
    },
    {
      "title": "임플란트 상담 전 확인할 사항",
      "href": "/guide/implant"
    },
    {
      "title": "교정치료 안내",
      "href": "/guide/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "임플란트 수복 계획에서 고려하는 대합치 정출 연구(2020)",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7443384/"
    },
    {
      "title": "미국보철학회 학술지 · 대합치 상실 후 어금니 위치 변화 연구",
      "href": "https://pubmed.ncbi.nlm.nih.gov/17559530/"
    },
    {
      "title": "Leeds Teaching Hospitals NHS · 임플란트 적합성 평가와 대안",
      "href": "https://www.leedsth.nhs.uk/patients/resources/dental-implants/"
    }
  ],
  "updated": "2026-10-20",
  "publishedAt": "2026-10-20T09:17:22+09:00"
},
{
  "slug": "cracked-mouth-corners-keeps-returning",
  "title": "입꼬리가 자꾸 찢어져 웃거나 먹을 때 아파요. 연고만 바르면 될까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "입술과 구강점막",
  "concern": "작은 상처가 계속 돌아와 신경 쓰여요",
  "description": "천안에서 반복되는 입꼬리 갈라짐 때문에 식사와 대화가 불편할 때, 자극·감염·틀니·전신 상태를 구분하고 진료 때 전달할 내용을 정리합니다.",
  "situation": "천안에서 입꼬리 갈라짐이 반복되어 상담할 곳을 찾고 있습니다. 나은 것 같다가 하품하거나 밥을 먹으면 다시 벌어집니다. 남들이 보기에는 작은 상처라 말하기도 애매하지만, 웃는 표정과 식사까지 신경 쓰이기 시작했습니다.",
  "answer": "입꼬리 갈라짐은 구각염 등 여러 원인과 관련될 수 있어 겉모습만으로 약을 정하기 어렵습니다. 반복되는 자극, 침이 고이는 환경, 감염 여부, 틀니의 상태나 전신 요인을 필요에 따라 확인합니다. 낫지 않거나 반복된다면 사용한 제품과 경과를 정리해 진찰받으세요.",
  "checks": [
    "한쪽인지 양쪽인지, 시작된 날과 반복되는 주기를 확인합니다.",
    "최근 바꾼 립 제품·치약·구강관리 제품과 사용한 연고를 기록합니다.",
    "틀니의 흔들림·압박, 입안의 통증이나 다른 변화가 있는지 알립니다.",
    "복용약과 기존 질환, 처방 후 호전·재발 여부를 함께 설명합니다."
  ],
  "choices": [
    {
      "condition": "자극과 습윤 환경이 관련된 것으로 평가된 경우",
      "option": "원인 자극을 줄이고 입술 보호 방법을 안내받습니다.",
      "limit": "건조해 보인다는 이유만으로 모든 갈라짐을 단순 건조로 단정할 수 없습니다."
    },
    {
      "condition": "감염이 의심되거나 확인된 경우",
      "option": "원인에 맞는 치료와 재평가 계획을 설명받습니다.",
      "limit": "남은 항생제·항진균제·스테로이드 연고를 임의로 돌려 쓰지 않습니다."
    },
    {
      "condition": "틀니 문제 또는 전신 요인이 의심되는 경우",
      "option": "구강 상태 평가와 필요한 진료 연계를 상담합니다.",
      "limit": "입꼬리 상처 하나만으로 틀니 교체나 영양 결핍을 확정하지 않습니다."
    }
  ],
  "unknown": "사진만으로 구각염, 접촉 자극, 다른 입술 질환을 구별하거나 특정 약의 필요성을 확정할 수 없습니다.",
  "prepare": [
    "좋을 때와 심할 때 찍어 둔 사진",
    "사용한 연고·립 제품의 이름 또는 포장",
    "증상 지속 기간과 식사·대화에 미치는 영향",
    "복용약·기존 질환·틀니 착용 여부"
  ],
  "localHeading": "천안에서 어디에 상담할지 망설인다면",
  "localAdvice": "입안이나 틀니의 불편이 함께 있으면 치과에서 구강 상태를 평가받을 수 있습니다. 입술 주변 피부 변화가 넓거나 다른 질환이 의심되면 피부과·의과 진료가 필요할 수 있습니다. 서울비디치과는 천안 불당동에 있으며, 예약 전 증상과 해당 상담 가능 범위를 확인하세요.",
  "related": [
    {
      "title": "구강내과 상담에서 확인하는 것",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "틀니 관리와 불편 상담",
      "href": "/guide/denture"
    },
    {
      "title": "구강내과 진료 안내",
      "href": "/treatments/oral-medicine"
    }
  ],
  "sources": [
    {
      "title": "캐나다치과의사협회 JCDA · 구각염의 평가와 관리",
      "href": "https://jcda.ca/node/13649"
    },
    {
      "title": "온타리오 치과위생사 규제기관 CDHO · 구각염 안내",
      "href": "https://cdho.org/factsheets/angular-cheilitis/"
    }
  ],
  "updated": "2026-10-20",
  "publishedAt": "2026-10-20T09:17:22+09:00"
},
{
  "slug": "floss-shreds-after-new-filling",
  "title": "레진 치료 뒤 치실이 걸리고 끊어져요. 충전물을 전부 다시 해야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "레진 치료 후 관리",
  "concern": "치료한 곳을 다시 건드려야 할까 불안해요",
  "description": "아산에서 레진 충전 뒤 같은 곳에 치실이 걸리거나 끊어질 때, 접촉 부위와 충전물 경계를 점검하고 연마·부분 수리·교체를 구별해 상담하는 방법을 안내합니다.",
  "situation": "아산에서 충치 치료를 끝내고 관리하려고 치실을 썼는데, 치료한 치아 사이에서만 실이 찢어지거나 빠지지 않습니다. 겨우 끝난 치료를 처음부터 다시 해야 할까 봐 병원에 연락하기도 망설여집니다.",
  "answer": "치실이 반복해서 걸린다는 사실만으로 충전물 전체가 실패했다고 단정할 수는 없습니다. 치아 사이 접촉과 충전물의 경계·표면, 잇몸 상태를 확인해야 합니다. 거친 부분을 다듬는 것, 국소적인 결함을 수리하는 것, 전체 교체는 범위가 서로 다르므로 진찰 후 이유를 나누어 설명받으세요.",
  "checks": [
    "어느 치아 사이에서 넣을 때 또는 뺄 때 걸리는지 기억해 둡니다.",
    "치료 직후부터인지, 나중에 시작됐는지와 사용하는 치실 종류를 알립니다.",
    "음식 끼임·출혈·시림·씹을 때 통증이 함께 있는지 확인합니다.",
    "조정·수리·교체 중 제안된 범위와 그 근거를 설명받습니다."
  ],
  "choices": [
    {
      "condition": "표면의 거친 부분이나 불규칙한 경계가 확인되는 경우",
      "option": "형태를 다듬고 표면을 매끄럽게 하는 처치가 적절한지 상담합니다.",
      "limit": "모든 걸림이 연마만으로 해결되는 것은 아닙니다."
    },
    {
      "condition": "결함이 일부에 국한되고 나머지는 유지할 수 있는 경우",
      "option": "부분 수리가 가능한지와 이후 점검 계획을 비교합니다.",
      "limit": "결함의 위치·접근성·충치 여부에 따라 적용이 달라집니다."
    },
    {
      "condition": "더 넓은 손상이나 충치 등 문제가 확인되는 경우",
      "option": "교체 또는 다른 수복 계획이 필요한 이유를 설명받습니다.",
      "limit": "치실의 끊김만으로 교체 여부를 미리 확정하지 않습니다."
    }
  ],
  "unknown": "직접 보지 않고 거친 경계, 접촉 문제, 손상 또는 다른 원인을 구별할 수 없습니다. 검사 결과와 증상의 경과를 함께 봐야 합니다.",
  "prepare": [
    "치료한 날짜와 부위",
    "사용하는 치실 제품 또는 종류",
    "넣을 때·뺄 때 중 걸리는 순간",
    "같이 생긴 시림·음식 끼임·출혈 기록"
  ],
  "localHeading": "아산에서 재방문이 부담될 때",
  "localAdvice": "가능하다면 치료받은 치과에 먼저 증상을 알리고 점검 일정을 확인하세요. 다른 치과에서 상담받을 때는 치료 날짜와 부위를 전달하면 도움이 됩니다. 서울비디치과의 진료 장소는 천안 불당동이며, 아산에서 방문하기 전 평가와 당일 처치 가능 범위를 확인하세요.",
  "related": [
    {
      "title": "레진 치료 후 다시 확인할 점",
      "href": "/guide/regret/resin"
    },
    {
      "title": "치실과 치간칫솔의 차이",
      "href": "/guide/compare/floss-vs-interdental-brush"
    },
    {
      "title": "레진과 인레이 비교",
      "href": "/guide/compare/resin-vs-inlay"
    }
  ],
  "sources": [
    {
      "title": "세계치과의사연맹 FDI · 수복물의 다듬기·수리·교체에 관한 정책",
      "href": "https://fdiworlddental.org/repair-restorations"
    },
    {
      "title": "미국 국립치의학연구소 NIDCR · 치과 충전 치료 안내",
      "href": "https://www.nidcr.nih.gov/health-info/dental-fillings"
    },
    {
      "title": "NHS · 치실을 포함한 치아 사이 청결 관리",
      "href": "https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/"
    }
  ],
  "updated": "2026-10-20",
  "publishedAt": "2026-10-20T09:17:22+09:00"
},
{
  "slug": "chlorhexidine-mouthwash-brown-stains",
  "title": "가글을 썼더니 치아와 혀가 갈색으로 변했어요. 충치가 생긴 건가요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "처방 가글 사용 후 착색",
  "concern": "치료하려고 쓴 가글 때문에 치아가 상한 것 같아요",
  "description": "홍성에서 클로르헥시딘 가글 사용 뒤 치아·혀의 갈색 변화가 걱정될 때, 착색과 충치의 구분, 제품 확인과 처방기관에 물어볼 내용을 정리합니다.",
  "situation": "잇몸 치료 뒤 안내받은 가글을 사용했는데 앞니 가장자리와 혀가 갈색으로 보여 당황스럽습니다. 홍성에서 다시 진료받으러 가기 전에 충치가 생긴 것인지, 미백까지 해야 하는지 알고 싶습니다.",
  "answer": "클로르헥시딘 성분의 가글은 치아와 혀 등에 착색을 일으킬 수 있습니다. 하지만 갈색이라는 사실이나 가글을 시작한 시점만으로 충치가 아니라고 확정할 수는 없습니다. 제품 성분과 사용 경과를 확인하고, 치과에서 표면 착색과 치료가 필요한 치아 변화를 구분하는 것이 먼저입니다.",
  "checks": [
    "제품 이름·성분·농도와 안내받은 사용 기간을 확인합니다.",
    "치아 여러 곳의 표면인지 특정 치아 한 곳인지, 혀에도 변화가 있는지 적습니다.",
    "색 변화와 함께 통증·시림·점막 벗겨짐·붓기가 있는지 구분해 전달합니다."
  ],
  "choices": [
    {
      "condition": "클로르헥시딘 사용과 관련된 표면 착색으로 평가되면",
      "option": "원래 치료 목적과 사용 계획을 확인하고 착색 관리·전문적인 세정 필요성을 상의합니다.",
      "limit": "모든 변색이 같은 방법으로 없어지거나 당일 원래 색으로 돌아온다고 보장할 수 없습니다."
    },
    {
      "condition": "충치나 기존 수복물의 문제가 확인되면",
      "option": "그 병변의 깊이와 상태에 맞는 치료를 별도로 설명받습니다.",
      "limit": "착색을 지우는 처치가 충치 치료를 대신하지 않습니다."
    },
    {
      "condition": "입안 통증·자극 또는 다른 이상 반응이 동반되면",
      "option": "입안이 계속 아프거나 자극이 지속되고 점막이 벗겨지는 등 이상 반응이 있다면 사용을 중단하고 처방한 치과나 약사에게 제품과 증상을 알립니다.",
      "limit": "단순 착색과 갑작스러운 부기·호흡곤란은 대응이 다릅니다."
    }
  ],
  "unknown": "제품을 모르는 상태에서 모든 가글의 효과나 부작용을 같게 설명할 수 없습니다. 온라인 글만으로 처방된 사용 기간·횟수를 바꾸거나 남은 약을 장기간 계속 사용하는 결정을 하지 마세요.",
  "prepare": [
    "가글 용기·포장 또는 성분과 사용법이 보이는 사진",
    "사용을 시작한 날과 실제 사용 횟수, 처방받은 이유",
    "색이 달라진 시점과 함께 나타난 증상, 복용 중인 약 목록"
  ],
  "localHeading": "홍성에서 가글 후 변색을 상담하려면",
  "localAdvice": "먼저 처방한 곳에 제품명과 변화를 알려 사용 계획을 확인하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 홍성에서 이동할 경우 첫 방문이 변색 원인 평가인지 세정·치료까지 가능한 일정인지 나누어 문의하면 준비에 도움이 됩니다.",
  "related": [
    {
      "title": "가글과 칫솔질의 역할 비교",
      "href": "/guide/compare/mouthwash-vs-brushing"
    },
    {
      "title": "스케일링과 잇몸 관리 가이드",
      "href": "/guide/scaling"
    }
  ],
  "sources": [
    {
      "title": "NHS · 클로르헥시딘의 치아·혀 착색과 이상 반응",
      "href": "https://www.nhs.uk/medicines/chlorhexidine/side-effects-of-chlorhexidine/"
    },
    {
      "title": "NHS · 클로르헥시딘 제품별 사용법과 처방 기간 확인",
      "href": "https://www.nhs.uk/medicines/chlorhexidine/how-and-when-to-use-chlorhexidine/"
    },
    {
      "title": "미국치과의사협회 ADA · 구강세정제 성분, 착색과 칫솔질의 역할",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/mouthrinse-mouthwash"
    },
    {
      "title": "미국 국립치의학연구소 NIDCR · 충치의 증상과 진단",
      "href": "https://www.nidcr.nih.gov/health-info/tooth-decay"
    }
  ],
  "updated": "2026-10-21",
  "publishedAt": "2026-10-21T09:00:00+09:00"
},
{
  "slug": "partial-denture-support-tooth-cavity",
  "title": "부분틀니를 받치는 치아에 충치가 생겼대요. 틀니까지 전부 바꿔야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "부분틀니 지대치 충치",
  "concern": "남은 치아 하나 때문에 익숙한 틀니까지 잃을까 걱정돼요",
  "description": "예산에서 부분틀니를 받치는 치아의 충치를 진단받았을 때, 치아 보존과 기존 틀니의 조정·수리·재제작을 나누어 상담하는 방법을 정리합니다.",
  "situation": "부분틀니를 잘 사용해 왔는데 고리가 걸리는 치아에 충치가 있다는 말을 들었습니다. 예산에서 치료받으러 이동해야 해, 치아 하나를 치료하다 틀니 전체를 새로 만들고 한동안 식사도 못 하게 될까 걱정됩니다.",
  "answer": "받침 치아에 충치가 생겼다고 기존 부분틀니를 반드시 전부 바꾸는 것은 아닙니다. 먼저 치아를 보존할 수 있는지와 치료 뒤에도 틀니를 안정적으로 받칠 수 있는지를 확인해야 합니다. 기존 틀니의 설계·맞음새·손상 상태에 따라 계속 사용, 조정·수리 또는 재제작의 가능성을 나누어 평가합니다.",
  "checks": [
    "어느 치아의 어느 면에 충치가 있고, 남은 치아 구조와 잇몸 지지는 어떤지 확인합니다.",
    "현재 틀니의 고리·받침이 그 치아의 어느 부분과 맞닿는지 함께 살핍니다.",
    "치아 치료 중과 이후에 기존 틀니를 사용할 수 있는지 단계별로 설명받습니다."
  ],
  "choices": [
    {
      "condition": "충치 치료 후 치아 형태와 지지를 유지할 수 있다면",
      "option": "치아를 수복하고 기존 틀니의 맞음새를 다시 확인하는 계획을 검토합니다.",
      "limit": "충전만 하면 틀니가 그대로 맞을지는 미리 보장할 수 없습니다."
    },
    {
      "condition": "더 넓은 수복이나 신경치료가 필요한 경우라면",
      "option": "치아 보존 가능성과 틀니 연결부의 형태를 함께 고려해 치료 순서를 정합니다.",
      "limit": "치아를 남길 수 있다는 판단과 좋은 받침 역할을 할 수 있다는 판단은 별도로 필요합니다."
    },
    {
      "condition": "치아 보존이 어렵거나 기존 틀니의 지지·맞음새가 부족하다면",
      "option": "치아 처치와 함께 기존 틀니 수리·변경 가능성, 새 설계의 필요성을 비교합니다.",
      "limit": "남은 치아 배열과 틀니 재료·설계에 따라 수리가 어려울 수 있습니다."
    }
  ],
  "unknown": "충치의 크기나 틀니 사진만으로 발치·수리·재제작 여부, 비용과 완료 시점을 확정할 수 없습니다. 치아와 실제 틀니를 함께 검사한 결과가 필요합니다.",
  "prepare": [
    "현재 쓰는 부분틀니와 보유한 이전 틀니·치료기록",
    "충치 진단을 받은 위치, 통증·시림·끼임과 틀니 흔들림의 변화",
    "치료 중 식사와 외출, 이동 일정에서 가장 어려운 점"
  ],
  "localHeading": "예산에서 부분틀니 받침 치아를 상담한다면",
  "localAdvice": "예약할 때 ‘부분틀니를 받치는 치아의 충치와 기존 틀니 재사용을 함께 상담하고 싶다’고 알려주세요. 서울비디치과는 천안 불당동에 있습니다. 틀니를 가져갈 방법과 첫 검사, 필요할 수 있는 기공·조정 방문을 나누어 문의하세요.",
  "related": [
    {
      "title": "틀니 치료와 관리 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "틀니가 깨져 식사가 어려울 때",
      "href": "/concerns/denture-cracked-cannot-eat-repair"
    },
    {
      "title": "부분틀니 금속 고리의 역할이 궁금할 때",
      "href": "/concerns/partial-denture-metal-clasp-visible"
    }
  ],
  "sources": [
    {
      "title": "NHS · 충치 깊이에 따른 불소·수복·신경치료·발치의 구분",
      "href": "https://www.nhs.uk/conditions/tooth-decay/"
    },
    {
      "title": "미국치과의사협회 ADA·미국보철학회 ACP · 부분틀니 연결·조정과 수리",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/dentures-partial"
    },
    {
      "title": "Leeds NHS · 부분틀니와 남은 자연치아의 관리",
      "href": "https://www.leedsth.nhs.uk/patients/resources/removable-partial-dentures/"
    }
  ],
  "updated": "2026-10-21",
  "publishedAt": "2026-10-21T09:00:00+09:00"
},
{
  "slug": "child-sleep-bruxism-night-guard-worry",
  "title": "아이가 잘 때 이를 심하게 갈아요. 어른처럼 이갈이 장치를 맞춰야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "아이 수면 이갈이",
  "concern": "자는 동안 치아가 닳을까 무서워요",
  "description": "당진에서 아이의 수면 이갈이 때문에 장치를 고민할 때, 치아 마모와 통증, 성장·혼합치열, 코골이와 호흡 증상을 함께 확인하고 상담하는 방법을 정리합니다.",
  "situation": "당진에서 아이와 지내며 밤마다 이를 가는 소리를 듣습니다. 아이는 아프지 않다고 하지만 유치와 영구치가 섞여 있어 새로 난 치아까지 닳을까 걱정되고, 어른처럼 장치를 맞춰야 하는지 궁금합니다.",
  "answer": "아이의 이갈이는 소리만으로 치료 필요성을 정하지 않습니다. 치아 손상과 통증, 수면 상태, 치아가 나는 단계와 성장을 함께 살핍니다. 장치가 필요한 경우도 있지만 성인용을 그대로 적용하지 않으며, 코골이나 숨 멎는 모습이 동반되면 수면 호흡에 대한 별도 평가도 상의합니다.",
  "checks": [
    "이갈이를 처음 들은 시기와 관찰한 빈도",
    "치아 마모·깨짐·시림, 아침 턱 통증이나 두통",
    "유치와 영구치의 교환 상태, 기존 장치 사용 여부",
    "코골이·숨 멎음·헐떡임·낮 동안의 졸림 등 수면 변화"
  ],
  "choices": [
    {
      "condition": "뚜렷한 손상이나 통증 없이 이갈이가 관찰된다면",
      "option": "치과 평가 후 관찰할 변화와 재확인 시점을 정합니다.",
      "limit": "당장 장치를 쓰지 않는다는 설명을 앞으로도 검사가 필요 없다는 뜻으로 받아들이지 않습니다."
    },
    {
      "condition": "치아 손상이나 통증이 있거나 보호가 필요하다면",
      "option": "성장과 치열을 고려해 보호 방법과 장치의 필요성을 상담합니다.",
      "limit": "부모의 장치나 성인용 기성품을 아이에게 임의로 끼우지 않습니다."
    },
    {
      "condition": "코골이와 숨 멎는 모습 등 수면 호흡 문제가 함께 보인다면",
      "option": "소아청소년과·이비인후과·수면 진료 등 필요한 의과 평가를 연결합니다.",
      "limit": "이갈이가 곧 수면무호흡이라는 뜻은 아니며, 이갈이 장치로 호흡 문제가 해결된다고 가정하지 않습니다."
    }
  ],
  "unknown": "이갈이의 원인과 장치 사용 여부는 진찰 없이 확정할 수 없습니다. 치아가 깨지거나 통증으로 먹기 어렵다면 치과에 신속히 연락하세요. 아이가 현재 숨쉬기 힘들어하거나 정상적으로 반응하지 않는 등 위급한 상황에서는 이갈이 상담을 기다리지 말고 119를 요청하세요.",
  "prepare": [
    "아이의 나이와 최근 빠지거나 새로 난 치아",
    "짧은 수면 관찰 메모와 이미 확보한 녹음이 있다면 준비",
    "아침 통증·시림·식사 불편과 낮 시간의 변화",
    "복용약·기존 질환·교정 또는 수면 관련 진료 이력"
  ],
  "localHeading": "당진에서 아이 수면 이갈이를 상담하신다면",
  "localAdvice": "당진에서 아이 수면 이갈이 때문에 방문한다면 소리뿐 아니라 통증과 코골이 여부를 예약 시 함께 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 장치 제작을 전제로 일정을 잡기보다 첫 평가 범위와 이후 점검 계획을 확인하고, 수면 호흡 평가가 필요하면 의과 진료와의 연결도 상의하세요.",
  "related": [
    {
      "title": "소아 치과 진료를 준비하는 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "이갈이 치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/bruxism"
    },
    {
      "title": "이갈이와 큰 코골이가 함께 있을 때",
      "href": "/concerns/teeth-grinding-with-loud-snoring"
    }
  ],
  "sources": [
    {
      "title": "AAPD · 발육 중인 치열과 소아 이갈이 평가, 2024 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition.pdf?v=new"
    },
    {
      "title": "NHS · 이갈이 증상과 진료·치료의 판단, 2026 검토",
      "href": "https://www.nhs.uk/symptoms/teeth-grinding/"
    },
    {
      "title": "AAPD · 소아 수면무호흡의 선별과 의과 의뢰, 2026 개정",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/obstructive-sleep-apnea/"
    }
  ],
  "updated": "2026-10-21",
  "publishedAt": "2026-10-21T09:00:00+09:00"
},
{
  "slug": "sports-mouthguard-with-braces",
  "title": "교정 중인데 운동하다 입을 다칠까 걱정돼요. 마우스가드를 껴도 되나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "교정 중 운동용 마우스가드",
  "concern": "좋아하는 운동을 계속해도 될까요",
  "description": "서산에서 교정 중 운동용 마우스가드를 고민할 때, 교정 장치와 치아 이동을 고려한 선택, 착용 점검, 운동 중 손상과 응급 연락 준비를 안내합니다.",
  "situation": "서산에서 교정 치료를 받으며 운동을 이어가고 있습니다. 공이나 다른 사람과 부딪히면 철사가 입안을 찌를까 걱정되고, 마우스가드가 교정 장치에 걸리거나 치아 이동을 방해하지 않을지 궁금합니다.",
  "answer": "교정 중에도 운동 중 충격으로부터 치아와 입안을 보호하는 마우스가드를 상담할 수 있습니다. 고정식 교정 장치와 움직이는 치아를 고려한 제품·맞음새를 확인해야 합니다. 유지장치나 이갈이 장치를 대신 쓰지 말고, 담당 치과와 종목·현재 장치를 함께 살펴 사용 방법을 정하세요.",
  "checks": [
    "운동 종목과 접촉·충돌·공에 맞을 가능성",
    "고정식 교정 장치인지, 뺐다 끼는 장치인지",
    "마우스가드 착탈 시 걸림과 착용 중 호흡·말하기 불편",
    "최근 교정 조정, 치아 이동과 기존 가드의 맞음새 변화"
  ],
  "choices": [
    {
      "condition": "고정식 교정 장치를 끼고 충격 위험이 있는 운동을 한다면",
      "option": "교정 장치 위에 사용할 수 있는 운동용 가드의 형태와 맞음새를 상담합니다.",
      "limit": "일반 제품이나 예전 가드가 현재 교정 장치에도 맞는다고 가정하지 않습니다."
    },
    {
      "condition": "가드가 치아나 장치를 누르거나 빠지지 않고 불편하다면",
      "option": "억지로 사용하지 말고 담당 치과에 제품과 상태를 보여 재평가합니다.",
      "limit": "집에서 임의로 가열하거나 자르고 구부려 해결하지 않습니다."
    },
    {
      "condition": "운동 중 치아가 빠지거나 움직이는 등 손상이 생겼다면",
      "option": "운동을 멈추고 즉시 치과 응급 진료를 요청합니다.",
      "limit": "가드를 꼈다는 이유로 손상을 배제하거나 정기 교정일까지 기다리지 않습니다."
    }
  ],
  "unknown": "마우스가드는 모든 외상을 막는 장치가 아닙니다. 외상으로 치아가 빠졌다면 즉시 치과에 연락하고, 유치는 다시 넣지 마세요. 호흡 곤란이나 의식 저하가 있으면 가드 점검보다 119 등 응급 대응이 우선입니다. 제품 선택과 착용 범위는 개별 확인이 필요합니다.",
  "prepare": [
    "현재 사용하는 가드와 제품 설명서가 있다면 지참",
    "교정 장치 종류와 최근 조정 내용",
    "운동 종목·훈련 일정·지도자가 요구하는 보호장비 기준",
    "착탈 중 걸리는 위치와 기존 외상 이력"
  ],
  "localHeading": "서산에서 교정 중 운동용 마우스가드를 상담하신다면",
  "localAdvice": "서산에서 교정 중 운동용 마우스가드를 상담한다면 운동 종목과 교정 장치 종류를 먼저 알려주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 경기 직전에 당일 준비가 가능하다고 가정하지 말고 평가와 제작·제품 확인에 필요한 일정을 문의하세요. 이미 다쳤다면 가까운 치과 응급 진료를 우선하세요.",
  "related": [
    {
      "title": "교정 치료와 장치 관리 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 철사가 볼을 찌를 때",
      "href": "/concerns/orthodontic-wire-poking-cheek-before-visit"
    },
    {
      "title": "사고로 영구치가 빠졌을 때",
      "href": "/concerns/permanent-tooth-knocked-out-in-accident"
    }
  ],
  "sources": [
    {
      "title": "BOS · 교정 장치별 운동용 마우스가드 안내",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/MOUTHGUARDS-2024.pdf"
    },
    {
      "title": "ADA · 운동용 마우스가드의 보호 역할과 맞음새",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/athletic-mouth-protectors-mouthguards"
    },
    {
      "title": "NHS · 외상으로 치아가 빠졌을 때의 응급 대응",
      "href": "https://www.nhs.uk/conditions/knocked-out-tooth/"
    }
  ],
  "updated": "2026-10-21",
  "publishedAt": "2026-10-21T09:00:00+09:00"
},
{
  "slug": "implant-healing-abutment-fell-out",
  "title": "임플란트 수술 뒤 잇몸 위 작은 뚜껑이 빠졌어요. 심은 임플란트도 빠진 건가요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "임플란트",
  "concern": "수술 후 작은 부품이 빠졌어요",
  "description": "천안에서 임플란트 보철을 기다리는 중 치유 지대주가 빠졌을 때, 뼈 안 몸체와의 차이, 연락할 시점, 부품 보관과 진료 준비를 정리합니다.",
  "situation": "천안에서 임플란트 수술 후 최종 치아를 기다리고 있습니다. 잇몸 위에 보이던 작은 금속 뚜껑이 식사 중 빠져, 수술이 실패한 것인지 다시 심어야 하는지 걱정됩니다.",
  "answer": "치유 지대주는 잇몸이 아물도록 돕는 임시 부품으로, 뼈 안의 임플란트 몸체와 구분됩니다. 작은 부품이 빠졌다는 사실만으로 몸체까지 빠졌다고 단정할 수는 없지만, 정확히 무엇이 빠졌는지와 남은 부위 상태는 진찰이 필요합니다. 직접 끼우지 말고 수술한 치과에 바로 연락해 방문 시점을 안내받으세요.",
  "checks": [
    "수술 날짜와 최근 잇몸을 열어 부품을 연결한 날짜",
    "완전히 빠진 부품을 보관하고 있는지, 아직 일부가 연결되어 있는지",
    "통증·붓기·출혈·열과 삼킴 또는 호흡 불편이 동반되는지"
  ],
  "choices": [
    {
      "condition": "작은 부품을 확보했고 호흡·삼킴 불편이 없는 경우",
      "option": "부품을 작은 용기에 보관하고 치과에 연락해 필요한 확인과 방문 시점을 정합니다.",
      "limit": "사진으로 치유 지대주인지 추정하더라도 몸체의 안정성과 처치 범위를 확정할 수는 없습니다."
    },
    {
      "condition": "통증·붓기가 심해지거나 출혈이 계속되는 경우",
      "option": "변화가 시작된 시점과 정도를 먼저 알려 신속한 평가를 받습니다.",
      "limit": "빠진 부품만 다시 끼우면 되는 상황이라고 가정하지 않습니다."
    },
    {
      "condition": "부품을 삼켰거나 들이마신 가능성이 있는 경우",
      "option": "즉시 의료기관에 알려 평가를 받으며, 호흡곤란이나 질식 증상이 있으면 119에 도움을 요청합니다.",
      "limit": "부품이 작거나 당장 아프지 않다는 이유로 안전하게 넘어갔다고 단정할 수 없습니다."
    }
  ],
  "unknown": "빠진 부품의 종류, 몸체 고정 상태, 주변 잇몸의 회복과 감염 여부, 새 부품 필요성 및 최종 보철 일정 변화는 현재 진찰과 치료기록으로 확인해야 합니다.",
  "prepare": [
    "빠진 부품은 깨끗한 작은 용기에 넣어 가져가기",
    "수술일·부품을 연결한 날·빠진 시각과 동반 증상 메모하기",
    "보유한 임플란트 제품 카드와 현재 복용약 목록 준비하기",
    "기존에 안내받은 수술 후 관리 방법과 다음 예약일 전달하기"
  ],
  "localHeading": "천안에서 임플란트 수술 후 부품이 빠졌다면",
  "localAdvice": "천안 안에서 이동하더라도 예약일을 기다릴지 바로 방문할지는 먼저 수술한 치과에 증상을 알리고 정하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 곳에서 수술받았다면 치료 시기와 제품 정보를 아는 만큼 전달하고, 첫 방문에서 확인할 범위와 부품 준비가 필요한지 문의하세요.",
  "related": [
    {
      "title": "임플란트 치료 단계와 준비 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "최종 보철의 연결 나사가 반복해서 풀릴 때",
      "href": "/concerns/repeated-implant-screw-loosening"
    },
    {
      "title": "천안 치과 방문 안내",
      "href": "/area/cheonan"
    }
  ],
  "sources": [
    {
      "title": "Leeds NHS · 수술 후 치유 캡이 느슨해졌을 때 연락 안내",
      "href": "https://www.leedsth.nhs.uk/patients/resources/restorative-dentistry-before-after-surgery/"
    },
    {
      "title": "Leeds NHS · 임플란트와 치유 캡, 보철 제작 단계",
      "href": "https://www.leedsth.nhs.uk/patients/resources/dental-implants/"
    },
    {
      "title": "FDA · 임플란트 구조와 느슨함·통증 발생 시 상담",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    },
    {
      "title": "Hawaii Pacific Health · 치유 지대주의 역할과 진료가 필요한 증상",
      "href": "https://livinghealthy.hawaiipacifichealth.org/dental-care/treatment/dental-implants-placing-abutments-and-making-your-prosthesis"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 치과 부품의 삼킴·흡입 평가",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/swallowing-or-breathing-object-during-dental-treatment"
    }
  ],
  "updated": "2026-10-22",
  "publishedAt": "2026-10-22T09:00:00+09:00"
},
{
  "slug": "clear-aligner-attachment-fell-off",
  "title": "투명교정 중 치아에 붙인 작은 돌기가 떨어졌어요. 장치는 계속 껴도 되나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "투명교정",
  "concern": "부착물 하나 때문에 치료를 망친 것 같아 걱정될 때",
  "description": "아산에서 투명교정 중 치아의 어태치먼트가 떨어졌을 때 확인할 위치·장치 번호, 다음 단계 진행 여부와 재부착 상담을 정리합니다. 집에서 붙이지 않고 치료 중인 치과의 안내를 받는 방법입니다.",
  "situation": "아산에서 투명교정을 받는 중 장치를 빼다가 치아에 붙어 있던 작은 돌기가 사라진 것을 발견했습니다. 장치는 들어가지만 이대로 끼면 치아가 잘못 움직일까 걱정되고, 다시 붙이러 가려면 업무와 이동 일정을 조정해야 합니다.",
  "answer": "떨어진 것이 어태치먼트인지, 어느 치아의 부착물인지 치료 중인 치과에 알려 재부착과 착용 계획을 확인하세요. 하나가 떨어졌다는 이유만으로 교정 전체가 실패한 것은 아니지만, 장치가 들어간다고 필요한 역할까지 유지된다고 판단할 수도 없습니다. 현재 장치의 착용과 다음 장치로 교체하는 결정은 나누어 안내받는 것이 좋습니다.",
  "checks": [
    "돌기가 없어진 치아의 위·아래와 좌우, 처음 발견한 시점",
    "현재 장치 번호·착용을 시작한 날·다음 교체 예정일",
    "장치가 예전처럼 맞는지, 특정 치아가 뜨거나 상처·통증이 생겼는지",
    "치아색 돌기인지 고무줄을 걸던 버튼인지, 장치 조각도 함께 깨졌는지"
  ],
  "choices": [
    {
      "condition": "부착물만 떨어졌고 현재 장치가 편안하게 맞는다면",
      "option": "기존 착용 지침을 바탕으로 담당 치과에 연락해 유지할 장치와 재부착 시기를 안내받습니다.",
      "limit": "모든 부착물을 같은 시점에 다시 붙이는 것은 아니며 다음 단계 진행을 임의로 정하지 않습니다."
    },
    {
      "condition": "해당 치아에서 장치가 뜨거나 통증·상처가 동반되면",
      "option": "억지로 눌러 맞추지 말고 증상을 알려 진료와 임시 착용 방법을 확인합니다.",
      "limit": "아프거나 날카롭고 심하게 변형된 장치를 계속 착용하지 않습니다."
    },
    {
      "condition": "같은 위치에서 반복해서 떨어지거나 여러 부착물이 없어졌다면",
      "option": "빠진 위치와 반복 횟수를 전달하고 부착 상태와 장치 적합을 함께 확인받습니다.",
      "limit": "재부착만으로 충분한지, 계획 조정이 필요한지는 검사와 기존 치료 계획으로 판단합니다."
    }
  ],
  "unknown": "사진만으로 치아 표면의 손상 여부나 부착물의 역할을 모두 판단할 수 없습니다. 재부착 비용·방문 시점·치료 기간 변화도 개별 확인 사항입니다. 순간접착제나 임의 재료로 돌기를 붙이거나 장치 안의 빈 공간을 채우지 마세요.",
  "prepare": [
    "현재 장치와 번호가 적힌 포장, 보관 중인 직전 장치",
    "빠진 위치를 표시한 사진과 처음 발견한 날짜",
    "고무줄 사용 여부, 통증·상처·장치 들뜸의 변화",
    "다음 교체일 전에 연락할 방법과 방문 가능한 일정"
  ],
  "localHeading": "아산에서 투명교정 어태치먼트 재부착을 문의할 때",
  "localAdvice": "아산에서 천안으로 통원한다면 다음 장치 교체일과 방문 가능한 날을 함께 알려주세요. 부착물이 떨어졌다는 설명만으로 방문을 무조건 미루거나 당일 재부착을 확정하지 말고, 현재 장치 상태에 따른 일정을 상담하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 치과에서 진행 중인 치료라면 원래 담당 치과에 먼저 연락하고, 별도 상담 시에는 기존 계획을 그대로 이어갈 수 있는지와 필요한 기록을 확인하세요.",
  "related": [
    {
      "title": "교정치료 진료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "투명교정 장치가 끝까지 들어가지 않을 때",
      "href": "/concerns/clear-aligner-not-fitting-next-tray"
    },
    {
      "title": "아산에서 방문 전 살펴볼 진료 안내",
      "href": "/area/asan"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 투명교정과 어태치먼트의 역할",
      "href": "https://bos.org.uk/wp-content/uploads/2024/01/Aligners-version-2024.pdf"
    },
    {
      "title": "Invisalign 공식 안내 · 어태치먼트 탈락 시 담당 의료진 상담",
      "href": "https://www.invisalign.co.uk/resources/treatment/invisalign-smartforce-attachments"
    },
    {
      "title": "미국교정학회 AAO · 교정 중 장치 문제와 착용 순서",
      "href": "https://aaoinfo.org/whats-trending/life-during-treatment/"
    },
    {
      "title": "미국교정학회 AAO · 교정 장치 문제와 긴급 진료 구분",
      "href": "https://aaoinfo.org/whats-trending/what-is-an-orthodontic-emergency/"
    }
  ],
  "updated": "2026-10-22",
  "publishedAt": "2026-10-22T09:00:00+09:00"
},
{
  "slug": "child-baby-tooth-pushed-into-gum-after-fall",
  "title": "아이가 넘어진 뒤 앞니가 잇몸 속으로 들어간 것 같아요. 다시 당겨 꺼내야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "치아 외상",
  "concern": "아이 치아가 안으로 들어갔어요",
  "description": "홍성에서 아이 앞니가 넘어지며 잇몸 안으로 들어간 것 같을 때, 유치 함입과 치아 탈락의 구분, 바로 진료받아야 할 상황과 경과 관찰의 의미를 정리합니다.",
  "situation": "홍성에서 어린아이를 돌보고 있습니다. 아이가 넘어져 입을 부딪힌 뒤 앞니가 전보다 짧아 보이고 잇몸에 가려졌습니다. 빠진 이를 찾아도 없어서, 안으로 박힌 치아를 당겨 꺼내야 하는지 걱정됩니다.",
  "answer": "치아를 직접 당기거나 잇몸을 눌러 꺼내지 말고 즉시 치과에 연락해 외상 평가를 받으세요. 유치가 잇몸 안으로 밀린 함입인지, 부러지거나 통째로 빠진 것인지 먼저 구분해야 합니다. 유치 함입은 진찰 후 자연스럽게 다시 나오는 경과를 관찰하기도 하지만, 집에서 판단해 기다리는 것과는 다릅니다.",
  "checks": [
    "넘어진 시각과 부딪힌 곳, 앞니가 짧아진 정도와 찾은 치아 조각이 있는지 알립니다.",
    "원래 유치인지 영구치인지, 최근 이를 갈았는지 전달하고 모르겠으면 그대로 말합니다.",
    "호흡·의식 변화, 계속되는 출혈, 입을 다물거나 물을 마시기 어려운지 확인해 알립니다.",
    "진료에서 치아 위치와 주변 상처를 평가하고 필요한 영상검사·추적 일정을 정합니다."
  ],
  "choices": [
    {
      "condition": "유치가 안으로 밀린 함입으로 확인됐다면",
      "option": "손상 상태를 평가한 뒤 치아가 다시 나오는 과정과 주변 조직을 정기적으로 살펴봅니다.",
      "limit": "모든 치아가 원래대로 돌아오거나 영구치에 영향이 없다고 보장할 수 없습니다."
    },
    {
      "condition": "치아가 통째로 빠졌거나 찾을 수 없다면",
      "option": "함입·탈락·다른 손상을 구분하는 진료를 받습니다. 찾은 유치는 다시 끼우지 않습니다.",
      "limit": "영구치 탈락은 대응이 다르므로 유치 안내를 그대로 적용하지 않습니다."
    },
    {
      "condition": "호흡곤란·의식 소실·멈추지 않는 심한 출혈 중 하나라도 있다면",
      "option": "치과 예약을 기다리지 말고 119 등 응급의료의 도움을 받습니다.",
      "limit": "특정 치과까지 먼 거리를 이동하느라 응급 평가를 늦추지 않습니다."
    }
  ],
  "unknown": "밖에서 보이는 치아 길이나 사진만으로 손상 깊이, 남은 치아 위치, 영구치의 상태를 확정할 수 없습니다. 아이가 울음을 멈췄다는 이유로 외상 평가가 끝난 것은 아닙니다. 유치인지 불확실하면 진료자에게 먼저 확인하세요.",
  "prepare": [
    "사고 시각·장소와 직후 증상 메모",
    "찾은 치아 또는 조각을 보관하되, 유치인지 확실하지 않은 통째 치아는 치관 부분만 잡고 마르지 않게 우유에 담아 즉시 치과에 문의",
    "아이 나이·복용약·알레르기와 이전 앞니 외상 여부",
    "이미 진료받았다면 영상·진단 내용과 다음 점검일"
  ],
  "localHeading": "홍성에서 아이 유치 앞니 외상을 확인해야 한다면",
  "localAdvice": "홍성에서 아이 치아 외상으로 유치 앞니가 잇몸 속으로 들어간 것 같다면 가까운 치과에 즉시 연락해 외상 진료 가능 여부를 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 천안까지 이동하기 위해 초기 평가를 미루지 말고, 첫 진료 후 추가 상담이 필요할 때 기록을 가지고 추적 관리 일정을 상의하세요.",
  "related": [
    {
      "title": "아이 치과 진료를 이해하는 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "넘어져 유치가 통째로 빠졌을 때",
      "href": "/concerns/child-baby-tooth-knocked-out-do-not-replant"
    },
    {
      "title": "사고로 영구치가 빠졌을 때",
      "href": "/concerns/permanent-tooth-knocked-out-in-accident"
    },
    {
      "title": "홍성에서 치과 방문을 준비할 때",
      "href": "/area/hongseong"
    }
  ],
  "sources": [
    {
      "title": "IADT · 유치 외상 진료지침, 함입 손상의 평가와 추적 관찰",
      "href": "https://onlinelibrary.wiley.com/doi/10.1111/edt.12576"
    },
    {
      "title": "Royal Children’s Hospital · 아이 구강 외상과 잇몸 안으로 밀린 치아",
      "href": "https://www.rch.org.au/kidsinfo/fact_sheets/Broken_or_dislodged_tooth/"
    },
    {
      "title": "NHS · 빠진 유치와 영구치의 대응 차이",
      "href": "https://www.nhs.uk/conditions/knocked-out-tooth/"
    },
    {
      "title": "미국 보건복지부 Head Start · 아이 치아가 밀리거나 다쳤을 때 연락과 초기 대응",
      "href": "https://headstart.gov/publication/giving-first-aid-your-childs-oral-injuries"
    }
  ],
  "updated": "2026-10-22",
  "publishedAt": "2026-10-22T09:00:00+09:00"
},
{
  "slug": "new-filling-feels-high-when-biting",
  "title": "충치 치료 뒤 그 치아만 먼저 닿고 씹을 때 아파요. 적응하면 괜찮아질까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "충치 치료",
  "concern": "치료한 뒤 물림이 달라졌어요",
  "description": "예산에서 충치 치료 후 한 치아가 먼저 닿고 씹을 때 아픈 경우, 단순한 낯선 느낌과 재평가가 필요한 증상, 충전물 조정과 추가 검사에 관해 정리합니다.",
  "situation": "예산에서 충치 치료를 받은 뒤 식사할 때마다 그 치아만 먼저 닿는 느낌이 듭니다. 치료실에서는 괜찮다고 말했는데 집에 와 씹으니 아파서, 다시 연락하면 너무 예민한 사람으로 보일까 망설이고 있습니다.",
  "answer": "새 충전물이 물림을 방해하면 씹을 때 아플 수 있어 치과에서 접촉을 확인하고 필요한 부분을 조정합니다. 다만 통증의 원인을 높이 하나로 단정할 수는 없습니다. 마취가 풀린 뒤에도 한 곳이 먼저 닿거나 씹기 아프다면 치료한 치과에 알리고, 지속되는 시림이나 가만히 있어도 아픈 증상도 함께 설명하세요.",
  "checks": [
    "마취가 풀린 뒤에도 같은 치아가 먼저 닿는지, 평소 식사 중 느꼈던 변화를 설명합니다. 확인하려고 반복해서 세게 물지는 않습니다.",
    "씹을 때만 아픈지, 찬물을 마신 뒤 통증이 오래 남는지, 가만히 있어도 욱신거리는지 구분합니다.",
    "치료한 날짜와 치아, 임시 또는 최종 충전인지, 이전에 같은 불편이 있었는지 확인합니다."
  ],
  "choices": [
    {
      "condition": "검사에서 충전물이 물림을 방해하는 것으로 확인되면",
      "option": "필요한 부위를 조정하고 다시 접촉과 불편을 확인합니다.",
      "limit": "느낌만으로 집에서 깎거나 여러 치아를 임의로 갈아 맞추지 않습니다."
    },
    {
      "condition": "물림을 조정해도 통증이 남거나 다른 이상이 의심되면",
      "option": "충전물 상태, 치아의 균열 가능성, 치아 내부 조직 등을 추가로 평가합니다.",
      "limit": "통증만으로 신경치료 또는 충전물 전체 교체가 결정되는 것은 아닙니다."
    }
  ],
  "unknown": "진찰 없이 충전물이 실제로 높은지, 치아 내부 치료가 필요한지, 조정 후 얼마나 빨리 편해질지는 알 수 없습니다. 재방문 때의 검사·처치 비용도 기존 치료 내용과 진료 범위에 따라 확인해야 합니다.",
  "prepare": [
    "치료 날짜와 위치, 받은 치료명이나 보유한 치료내역",
    "어느 상황에서 아팠고 자극이 끝나면 얼마나 남는지 짧은 기록",
    "통증 때문에 식사나 잠에 지장이 있는지, 복용 중인 약과 알레르기"
  ],
  "localHeading": "예산에서 충치 치료 후 재방문을 준비한다면",
  "localAdvice": "예산에서 충치 치료 후 물림이 불편해 다시 이동해야 한다면, 출발 전에 치료한 치과에 증상과 시작 시점을 전달하고 재평가 일정을 상의하세요. 서울비디치과에서 상담받는 경우 실제 진료 장소는 천안 불당동입니다. 이동을 한 번에 끝내려고 통증을 오래 참거나, 전화만으로 당일 조정·치료 완료가 확정된다고 생각하지 마세요.",
  "related": [
    {
      "title": "레진 치료 후 다시 확인할 점",
      "href": "/guide/regret/resin"
    },
    {
      "title": "레진과 인레이의 차이",
      "href": "/guide/compare/resin-vs-inlay"
    },
    {
      "title": "씹었다가 힘을 뺄 때 찌릿한 경우",
      "href": "/concerns/sharp-pain-when-releasing-bite-cracked-tooth"
    },
    {
      "title": "예산에서 방문 준비하기",
      "href": "/area/yesan"
    }
  ],
  "sources": [
    {
      "title": "호주치과의사협회 ADA · 충전 후 시림·씹기 불편과 재평가",
      "href": "https://teeth.org.au/fillings"
    },
    {
      "title": "Cleveland Clinic · 충전물이 물림을 방해할 때의 통증과 조정",
      "href": "https://my.clevelandclinic.org/health/treatments/17002-dental-fillings"
    },
    {
      "title": "미국근관치료학회 AAE · 씹을 때 통증과 오래 남는 온도 통증의 평가",
      "href": "https://www.aae.org/patients/dental-symptoms/tooth-pain/"
    },
    {
      "title": "NHS · 치통의 재진 신호와 신속한 도움이 필요한 부기",
      "href": "https://www.nhs.uk/symptoms/toothache/"
    }
  ],
  "updated": "2026-10-22",
  "publishedAt": "2026-10-22T09:00:00+09:00"
},
{
  "slug": "extraction-socket-white-layer-worry",
  "title": "이를 뺀 자리에 하얀 것이 보여요. 고름이면 긁어내야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "발치",
  "concern": "하얀 표면을 닦아내야 할지 모르겠어요",
  "description": "천안에서 발치 자리에 하얗거나 누런 표면이 보여 걱정될 때, 색만으로 판단하지 않는 이유와 직접 건드리지 말아야 할 점, 증상 변화와 연락할 기준을 정리합니다.",
  "situation": "천안에서 이를 뺀 뒤 거울을 보니 상처 안쪽에 하얀 것이 붙어 있습니다. 음식이 낀 것인지 고름인지 알 수 없어 면봉으로 닦아야 할지, 그냥 두면 곪는 것은 아닌지 걱정됩니다.",
  "answer": "하얗거나 누렇게 보인다는 이유만으로 고름이라고 판단하거나 직접 긁어내지 마세요. 상처 사진만으로 정상 회복인지 감염인지 확정할 수 없습니다. 발치한 날짜와 통증·붓기의 변화, 열이나 분비물 여부를 치과에 전달해 확인받으세요.",
  "checks": [
    "발치 날짜와 부위, 언제부터 밝은 표면을 보았는지 전달합니다.",
    "통증·붓기가 줄어드는지 커지는지, 발열·분비물·출혈이 있는지 구분합니다.",
    "발치 당시 별도 재료나 관리 지시가 있었는지 안내문을 확인합니다."
  ],
  "choices": [
    {
      "condition": "색이 달라 보여 걱정되지만 뚜렷한 악화 증상이 없는 경우",
      "option": "상처를 만지지 않고 발치한 치과에 현재 모습과 경과를 알려 관리 방법을 확인합니다.",
      "limit": "아프지 않다는 사실이나 밝은 색 하나만으로 회복 상태를 판정하지 않습니다."
    },
    {
      "condition": "통증·붓기가 악화되거나 열·분비물 등이 함께 있는 경우",
      "option": "예정된 실밥 제거일을 기다리지 말고 당일 치과에 연락해 평가 시점을 안내받습니다.",
      "limit": "색을 없애는 세척이나 남은 항생제 복용으로 해결하려 하지 않습니다."
    },
    {
      "condition": "숨쉬거나 삼키기 어렵거나 입안이 크게 붓는 경우",
      "option": "119 또는 가까운 응급실을 통해 즉시 도움을 받습니다.",
      "limit": "일반 예약이나 상처 사진에 대한 답변을 기다리는 상황이 아닙니다."
    }
  ],
  "unknown": "상처 위에 보이는 것이 회복 중 표면인지, 음식물인지, 처치 재료인지, 감염에 따른 분비물인지 글이나 사진만으로 확정할 수 없습니다. 면봉·이쑤시개로 긁거나 물줄기를 상처 안으로 쏘아 확인하지 마세요.",
  "prepare": [
    "발치 날짜와 받은 관리 안내문",
    "통증과 붓기가 어떻게 변했는지 짧은 메모",
    "열·분비물·출혈 등 동반 변화와 복용약 목록",
    "직접 만졌거나 헹군 일이 있다면 그 시점과 방법"
  ],
  "localHeading": "천안에서 발치 자리의 색이 걱정된다면",
  "localAdvice": "천안 안에서 재방문하더라도 먼저 발치한 치과에 상태를 알려 방문 필요성과 시점을 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 곳에서 발치했다면 날짜와 처치 내용을 아는 만큼 전달하고, 호흡·삼킴 곤란 같은 응급 신호는 가까운 응급의료기관에서 우선 평가받으세요.",
  "related": [
    {
      "title": "사랑니 발치와 회복 관리 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "발치 나흘째 통증이 더 심해졌을 때",
      "href": "/concerns/extraction-pain-worse-on-day-four"
    },
    {
      "title": "발치 뒤 집에서 출혈이 계속될 때",
      "href": "/concerns/extraction-bleeding-at-home-when-to-call"
    }
  ],
  "sources": [
    {
      "title": "UHNM NHS · 발치 후 통증 변화와 감염 징후의 진료 안내",
      "href": "https://www.uhnm.nhs.uk/hospitals-and-services/oral-and-maxillofacial-surgery/patient-information-leaflets/"
    },
    {
      "title": "UCLH NHS · 발치 상처와 혈병 보호, 관리 및 연락 기준",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/dental-extractions-post-operative-instructions"
    },
    {
      "title": "NHS · 치과 감염 증상과 호흡·삼킴 곤란의 응급 대응",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-10-23",
  "publishedAt": "2026-10-23T09:00:00+09:00"
},
{
  "slug": "root-canal-temporary-filling-fell-out",
  "title": "신경치료 중 임시로 막아 둔 재료가 빠졌어요. 안 아프면 다음 예약까지 기다려도 될까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "신경치료",
  "concern": "치료 중인 치아에 구멍이 난 것 같아요",
  "description": "아산에서 신경치료 중 임시충전재가 빠져 걱정될 때, 표면 마모와 전체 탈락의 차이, 통증 없이도 연락할 이유, 남은 치료 일정과 방문 준비를 정리합니다.",
  "situation": "아산에서 신경치료를 받으며 다음 소독 예약을 기다리고 있습니다. 식사 뒤 치아를 임시로 막아 둔 재료가 빠진 것 같고 구멍이 느껴지지만 아프지는 않아, 다시 시간을 내야 할지 망설여집니다.",
  "answer": "신경치료 중 임시충전재가 빠졌다면 통증이 없어도 치료한 치과에 바로 연락해 진료 시점을 안내받으세요. 얇은 표면층이 조금 닳는 일과 충전재가 빠져 안쪽이 열린 상태는 다릅니다. 어느 상태인지는 직접 확인이 필요하며, 안 아프다는 이유로 다음 예약일까지 그대로 둬도 된다고 판단하지 않습니다.",
  "checks": [
    "마지막 신경치료 날짜와 다음 예약일, 재료가 빠졌다고 느낀 시각을 알립니다.",
    "작은 가루가 떨어진 것인지 덩어리가 빠지고 구멍이 보이는지 관찰한 범위만 설명합니다.",
    "통증·붓기·씹을 때 불편·전과 다른 맛 등 함께 달라진 점을 전달합니다."
  ],
  "choices": [
    {
      "condition": "표면이 조금 닳았는지 전체가 빠졌는지 불분명한 경우",
      "option": "사진이나 설명으로 가능한 안내를 받고 필요하면 진찰로 남은 밀봉 상태를 확인합니다.",
      "limit": "가루가 조금 나왔다는 사실만으로 완전 탈락이나 정상 마모로 확정하지 않습니다."
    },
    {
      "condition": "임시충전재 탈락이 의심되는 경우",
      "option": "치료한 치과에 바로 연락하고, 현재 치료 단계에 맞는 보호와 이후 일정을 정합니다.",
      "limit": "덮기만 하면 되는지 추가 처치가 필요한지는 진찰 전 약속할 수 없습니다."
    },
    {
      "condition": "붓기나 심해지는 통증·열이 함께 있는 경우",
      "option": "증상을 먼저 알려 신속히 평가받고, 호흡·삼킴이 어렵다면 가까운 응급의료기관의 도움을 받습니다.",
      "limit": "정규 신경치료 예약이나 먼 지역 치과까지의 이동을 우선하지 않습니다."
    }
  ],
  "unknown": "떨어진 재료의 색이나 아프지 않다는 느낌만으로 치아 안쪽이 잘 막혀 있는지, 다시 소독해야 하는지, 치료 횟수가 늘어날지 판단할 수 없습니다. 직접 구멍을 찌르거나 솜·껌·접착제 등으로 채우지 마세요.",
  "prepare": [
    "마지막 진료일과 다음 예약 날짜",
    "재료가 빠진 시점과 당시 상황, 현재 증상",
    "현재 복용약과 알레르기 정보",
    "다른 치과에서 임시 처치를 받았다면 그 날짜와 내용"
  ],
  "localHeading": "아산에서 신경치료 중 임시 재료가 빠졌다면",
  "localAdvice": "아산에서 천안으로 이동하기 전 치료한 치과에 임시충전재 탈락과 현재 증상을 먼저 알리세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 기존 치과에 바로 갈 수 없다면 가까운 곳의 임시 평가가 필요한지 문의하고, 이후 치료를 이어갈 수 있도록 처치 내용을 전달하세요. 임시 보호와 신경치료 완료는 서로 다른 일정일 수 있습니다.",
  "related": [
    {
      "title": "신경치료 과정과 마무리 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "치아를 덮은 임시 크라운이 빠진 경우",
      "href": "/concerns/temporary-crown-fell-out-before-next-visit"
    },
    {
      "title": "아산에서 치과 방문을 준비할 때",
      "href": "/area/asan"
    }
  ],
  "sources": [
    {
      "title": "AAE · 임시충전재 탈락과 얇은 층 소실, 연락 및 관리 기준",
      "href": "https://www.aae.org/patients/your-office-visit/post-treatment-care/"
    },
    {
      "title": "NHS · 신경치료 단계와 방문 사이의 임시충전",
      "href": "https://www.nhs.uk/tests-and-treatments/root-canal-treatment/"
    },
    {
      "title": "NHS · 치과 감염의 증상과 응급 진료 기준",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-10-23",
  "publishedAt": "2026-10-23T09:00:00+09:00"
},
{
  "slug": "child-upper-lip-frenulum-front-gap",
  "title": "아이 앞니 사이가 벌어져 있고 윗입술 끈이 두꺼워요. 지금 잘라야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "소아치과",
  "concern": "치료 시기를 놓칠까 걱정돼요",
  "description": "홍성에서 아이의 벌어진 앞니와 두꺼운 윗입술 소대가 걱정될 때, 성장에 따른 틈 변화와 수술·교정의 순서를 확인하는 소아치과 상담 준비입니다.",
  "situation": "아이의 위앞니 사이가 벌어져 있고 입술을 들면 굵은 끈이 보여요. 홍성에서 상담을 준비하며 지금 제거해야 나중에 교정을 피할 수 있는지, 기다리다가 늦는 것은 아닌지 궁금합니다.",
  "answer": "윗입술 소대가 굵어 보이거나 앞니 틈이 있다는 이유만으로 바로 수술을 정하지는 않습니다. 유치와 영구치가 바뀌는 단계, 틈의 원인, 잇몸에 가해지는 당김과 실제 불편을 평가하고 필요하면 소아치과·교정 진료에서 치료 순서를 함께 정합니다.",
  "checks": [
    "아이 나이와 위앞니·옆앞니·송곳니가 나온 상태, 틈이 언제부터 보였는지 확인합니다.",
    "소대의 모양만이 아니라 잇몸 당김이나 손상, 양치 시 불편이 있는지 진찰받습니다.",
    "틈의 원인과 성장에 따른 변화를 살피고 교정 및 소대 수술의 필요성과 시점을 나눠 설명받습니다."
  ],
  "choices": [
    {
      "condition": "치아가 바뀌는 중이고 지금 치료할 문제가 확인되지 않으면",
      "option": "치열 발달과 틈의 변화를 정한 일정에 따라 관찰할 수 있습니다.",
      "limit": "모든 틈이 저절로 닫힌다고 보장할 수 없어 재평가 기준을 확인합니다."
    },
    {
      "condition": "영구치열의 틈에 소대가 영향을 주어 치료가 필요하면",
      "option": "교정으로 틈을 조절하는 계획과 소대 처치 시점을 함께 검토합니다.",
      "limit": "소대를 먼저 자르는 것만으로 틈이나 향후 교정 필요가 해결된다고 약속할 수 없습니다."
    },
    {
      "condition": "현재 잇몸 손상이나 기능상 문제가 의심되면",
      "option": "미용적인 틈의 문제와 구분해 먼저 평가합니다.",
      "limit": "영구 송곳니가 나올 때까지 어떤 증상이든 무조건 기다리라는 의미는 아닙니다."
    }
  ],
  "unknown": "사진만으로 소대가 벌어진 앞니의 유일한 원인인지, 수술이 필요한지 확정하기 어렵습니다. 직접 입술을 세게 당기거나 조직을 끊어 보려 하지 말고 아이의 실제 불편과 치아 발달 상태를 함께 확인하세요.",
  "prepare": [
    "아이 나이와 앞니가 빠지고 새로 난 대략적인 시기",
    "기존 검진 사진·영상과 소대 또는 교정에 관한 설명이 있다면 준비",
    "양치할 때 아픔·피·잇몸 당김 등 실제 불편과 아이가 신경 쓰는 점"
  ],
  "localHeading": "홍성에서 아이 앞니 틈으로 소아치과 상담을 준비한다면",
  "localAdvice": "홍성에서 천안 불당동 서울비디치과로 방문할 때는 소대 제거 예약에 앞서 아이의 치열 발달과 불편을 평가받고 싶다고 전하세요. 첫 검사와 이후 관찰·교정·수술 상담이 각각 필요한지 확인하면 이동과 학교 일정을 계획하는 데 도움이 됩니다.",
  "related": [
    {
      "title": "아이 치아가 자라는 과정과 소아치과 진료",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "치아교정 치료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "아이 영구 앞니가 늦게 나올 때",
      "href": "/concerns/permanent-front-tooth-not-coming-after-baby-tooth"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 소대의 평가와 치료 시기",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_mgmt_frenulum.pdf"
    },
    {
      "title": "미국소아치과학회 AAPD · 성장 중 치열과 교합의 관리",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition.pdf"
    }
  ],
  "updated": "2026-10-23",
  "publishedAt": "2026-10-23T09:00:00+09:00"
},
{
  "slug": "electric-face-pain-when-brushing",
  "title": "양치할 때 얼굴에 전기가 오는 듯 아파요. 치아를 빼면 나아질까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "구강내과",
  "concern": "어디서 생기는 통증인지 모르겠어요",
  "description": "서산에서 양치나 가벼운 접촉으로 짧고 날카로운 얼굴 통증이 반복될 때, 치아 원인과 신경성 통증을 구분하기 위해 준비할 기록과 구강내과 상담 질문입니다.",
  "situation": "서산에서 생활하며 칫솔이 닿거나 세수할 때 한쪽 얼굴에 전기가 오는 듯 아픕니다. 치아가 원인이라면 차라리 빼고 싶지만, 어느 치아인지 분명하지 않아 다음 진료를 어떻게 받아야 할지 모르겠습니다.",
  "answer": "전기가 오는 듯한 얼굴 통증은 치아 문제뿐 아니라 신경성 통증 등 여러 원인을 평가해야 합니다. 아픈 위치만으로 발치를 정하지 말고 치과 검진에서 통증을 설명할 근거를 확인하세요. 치아 원인이 뚜렷하지 않으면 구강내과·신경과 등에서 추가 평가를 연결할 수 있습니다.",
  "checks": [
    "통증이 시작하는 위치, 퍼지는 범위, 한 번의 지속 시간과 하루 반복 횟수를 적습니다.",
    "칫솔질 외에 세수·말하기·가벼운 접촉에서도 생기는지와 통증 사이의 상태를 알려주세요.",
    "치아·잇몸 검사 결과와 증상 양상이 맞는지 확인하고 필요하면 구강내과·신경과 평가를 상의합니다."
  ],
  "choices": [
    {
      "condition": "특정 치아의 질환이 통증의 원인으로 확인되면",
      "option": "치아를 보존할 수 있는 치료를 포함해 상태에 맞는 계획을 설명받습니다.",
      "limit": "통증이 심하다는 이유만으로 발치가 첫 선택이 되는 것은 아닙니다."
    },
    {
      "condition": "치아 원인이 불분명하고 가벼운 자극에 짧은 얼굴 통증이 반복되면",
      "option": "신경성 통증 등을 감별할 구강내과·신경과 평가를 연결합니다.",
      "limit": "증상 설명만으로 삼차신경통이라고 확진하지 않습니다."
    },
    {
      "condition": "갑작스러운 얼굴 처짐·팔 힘 빠짐·말 어눌함 또는 호흡·삼킴 곤란이 생기면",
      "option": "치과 예약을 기다리지 말고 119 또는 가까운 응급실에서 평가받습니다.",
      "limit": "잠깐 나아져도 이러한 응급 신호를 평소 치통으로 판단하지 않습니다."
    }
  ],
  "unknown": "치아를 빼면 통증이 없어질지, 신경성 통증인지, 어떤 검사가 필요한지는 진찰 전 확정할 수 없습니다. 원인을 시험해 보기 위한 발치·신경치료를 서두르거나 남의 처방약을 복용하지 마세요.",
  "prepare": [
    "한 번의 통증 지속 시간과 유발 상황을 적은 짧은 기록",
    "이전 치과 영상·치료 부위·치료 전후 통증 변화",
    "현재 복용약과 최근 치과 치료·외상·발진·감각 변화 정보"
  ],
  "localHeading": "서산에서 반복되는 얼굴 통증으로 구강내과 상담을 준비한다면",
  "localAdvice": "서산에서 천안 불당동 서울비디치과로 방문하기 전 “양치와 가벼운 접촉에 전기 같은 얼굴 통증이 반복된다”고 알려주세요. 치과 평가 범위와 구강내과·신경과 연계 필요성을 확인하고, 응급 신호나 먹고 마시기 어려운 상태라면 먼 거리 예약보다 가까운 의료기관의 평가를 우선하세요.",
  "related": [
    {
      "title": "구강내과에서 살펴보는 입과 얼굴의 불편",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "신경치료가 필요한 상황과 검사",
      "href": "/guide/root-canal"
    },
    {
      "title": "영상 설명은 괜찮은데 어금니 불편이 계속될 때",
      "href": "/concerns/molar-discomfort-normal-xray"
    }
  ],
  "sources": [
    {
      "title": "미국 국립치의학·두개안면연구소 NIDCR · 삼차신경통의 증상과 평가",
      "href": "https://www.nidcr.nih.gov/health-info/trigeminal-neuralgia"
    },
    {
      "title": "영국 NHS · 얼굴 통증과 삼차신경통의 감별 진단",
      "href": "https://www.nhs.uk/conditions/trigeminal-neuralgia/diagnosis/"
    },
    {
      "title": "영국 왕립외과학회 치과분과 · 삼차신경통 관리 지침",
      "href": "https://www.rcseng.ac.uk/-/media/files/rcs/fds/guidelines/trigemina-neuralgia-guidelines_2021_v4.pdf"
    },
    {
      "title": "영국 NHS · 뇌졸중 응급 증상",
      "href": "https://www.nhs.uk/conditions/stroke/symptoms/"
    },
    {
      "title": "스코틀랜드 치과임상효율프로그램 SDCEP · 치성 감염의 응급 신호",
      "href": "https://sdcepdentalprescribing.nhs.scot/guidance/bacterial-infections/dental-abscess/"
    }
  ],
  "updated": "2026-10-23",
  "publishedAt": "2026-10-23T09:00:00+09:00"
},
{
  "slug": "crown-recurrent-decay-under-margin",
  "title": "크라운을 씌운 치아에도 충치가 생겼대요. 크라운을 벗겨야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "크라운",
  "concern": "치료한 치아를 또 치료해야 한대요",
  "description": "예산에서 크라운 아래 재충치 진단을 받고 보철 제거가 걱정될 때, 확인된 충치 범위와 부분 수리·교체의 판단 근거, 방문 전 준비를 정리합니다.",
  "situation": "예산에서 생활하며 크라운을 씌운 어금니는 치료가 끝났다고 생각했습니다. 그런데 검진에서 가장자리 아래에 충치가 생겼다며 크라운을 제거하자고 합니다. 아프지도 않은데 다시 깎다 결국 이를 잃을까 봐 걱정됩니다.",
  "answer": "크라운이 있어도 그 아래의 자연치아에는 충치가 생길 수 있습니다. 다만 재충치라는 말만으로 모든 크라운을 제거하는 것은 아닙니다. 충치 위치·범위와 접근 가능성, 남은 치아와 기존 보철의 상태를 확인해 부분 수리가 가능한지, 제거 후 치료와 재제작이 필요한지 구분합니다.",
  "checks": [
    "검사에서 충치로 판단한 위치와 근거를 사진·영상과 함께 설명받습니다.",
    "겉에서 확인한 범위와 크라운 제거 후에야 확인할 수 있는 부분을 나누어 묻습니다.",
    "기존 신경치료 여부, 남은 치아와 잇몸 상태, 크라운 맞음새를 함께 평가합니다."
  ],
  "choices": [
    {
      "condition": "문제가 국소적이고 접근·수리 후 유지가 가능하다고 평가되면",
      "option": "기존 크라운을 유지하는 부분 수리 가능성을 검토합니다.",
      "limit": "모든 가장자리 충치를 바깥에서 메울 수 있는 것은 아니며 점검 계획이 필요합니다."
    },
    {
      "condition": "크라운 아래로 충치가 퍼졌거나 기존 보철로 치료와 밀폐가 어렵다면",
      "option": "크라운을 제거해 치아를 평가하고 필요한 치료·새 보철을 계획합니다.",
      "limit": "제거 전에는 재사용 가능성이나 최종 치료 범위를 확정하기 어려울 수 있습니다."
    },
    {
      "condition": "치수·뿌리 주변 문제 또는 치아 보존 가능성에 의문이 있다면",
      "option": "보철 교체와 별개로 신경치료·재치료 필요성과 치아를 유지할 조건을 평가합니다.",
      "limit": "재충치가 있다는 이유만으로 신경치료나 발치를 자동 결정하지 않습니다."
    }
  ],
  "unknown": "재충치의 깊이, 크라운 제거 방법과 재사용 여부, 신경치료 필요성, 비용과 방문 횟수는 진찰 뒤 확인합니다. 검은 선이나 통증 유무만으로 집에서 충치를 진단할 수 없습니다.",
  "prepare": [
    "크라운과 신경치료를 받은 대략적인 시기·치아 위치",
    "이전 영상과 최근 충치 설명·치료계획서가 있다면 준비",
    "음식 끼임·시림·통증·흔들림의 변화와 복용약 정보"
  ],
  "localHeading": "예산에서 크라운 재충치 상담을 위해 방문한다면",
  "localAdvice": "예산에서 천안 불당동 서울비디치과로 오기 전 “크라운 아래 충치로 제거를 권유받았다”고 알려주세요. 첫 방문의 검사와 실제 제거·임시 보호·최종 보철 일정을 나누어 확인하고, 이동이 어려운 날짜도 전달하세요. 붓기나 심한 통증이 생기면 먼 거리의 예약일만 기다리지 말고 가까운 치과에 먼저 연락하세요.",
  "related": [
    {
      "title": "크라운 치료 전 다시 확인할 점",
      "href": "/guide/regret/crown"
    },
    {
      "title": "충치 치료 범위를 결정하기 전",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "크라운 옆에 음식이 반복해서 끼일 때",
      "href": "/concerns/food-stuck-between-crown-and-tooth"
    }
  ],
  "sources": [
    {
      "title": "미국 NIDCR · 충치의 증상·진단·치료와 예방",
      "href": "https://www.nidcr.nih.gov/health-info/tooth-decay"
    },
    {
      "title": "세계치과의사연맹 FDI · 기존 수복물의 수리와 교체 판단",
      "href": "https://www.fdiworlddental.org/repair-restorations"
    },
    {
      "title": "미국근관치료학회 AAE · 새 충치와 재감염의 평가",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/"
    },
    {
      "title": "영국 NHS · 긴급 치과 진료가 필요한 증상",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    },
    {
      "title": "미국 국립의학도서관 MedlinePlus · 크라운 아래 치아의 충치와 관리",
      "href": "https://medlineplus.gov/ency/article/007631.htm"
    },
    {
      "title": "Hickel 등 · 개정 FDI 기준: 변연 충치·착색과 간접수복물 재접착 평가",
      "href": "https://link.springer.com/article/10.1007/s00784-022-04814-1"
    }
  ],
  "updated": "2026-10-24",
  "publishedAt": "2026-10-24T11:53:20+09:00"
},
{
  "slug": "inlay-fell-out-can-it-be-recemented",
  "title": "인레이가 빠졌는데 멀쩡해 보여요. 다시 붙이면 안 될까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "인레이",
  "concern": "기존 것을 다시 쓸 수 있는지 궁금해요",
  "description": "천안에서 인레이가 통째로 빠졌을 때, 재접착을 결정하기 전 확인할 치아와 보철의 상태, 재제작·다른 수복 방법의 기준과 방문 준비를 정리합니다.",
  "situation": "천안에서 식사하다 어금니의 인레이가 통째로 빠졌습니다. 조각은 깨지지 않은 것 같고 큰 통증도 없어 다시 붙이면 될 것 같은데, 새 인레이나 크라운을 해야 할까 봐 걱정됩니다.",
  "answer": "빠진 인레이가 온전해 보여도 다시 붙일 수 있는지는 치아와 인레이를 함께 확인해야 합니다. 탈락 원인, 충치·균열·남은 치아, 보철의 손상과 맞음새를 평가해 재접착 가능성을 판단합니다. 문제가 남아 있으면 재제작이나 다른 수복 방법이 필요할 수 있습니다.",
  "checks": [
    "언제 어떤 음식을 먹다가 빠졌는지, 이전에도 느슨하거나 시렸는지 알려주세요.",
    "빠진 보철과 남은 치아에 손상·충치가 있는지, 기존 모양이 맞는지 진료실에서 확인합니다.",
    "재접착이 가능한 이유 또는 어려운 이유와, 재제작 시 치아를 보호할 범위를 설명받습니다."
  ],
  "choices": [
    {
      "condition": "보철과 치아가 재사용에 적합하고 안정적으로 맞는다고 평가되면",
      "option": "치과에서 재접착 가능성을 검토합니다.",
      "limit": "겉모습이나 집에서 끼워 본 느낌만으로 판단할 수 없고 다시 빠지지 않는다고 보장하지 않습니다."
    },
    {
      "condition": "충치·보철 손상·맞음새 문제 등이 확인되면",
      "option": "원인을 치료하고 새로운 수복물을 만드는 방법을 상의합니다.",
      "limit": "기존 인레이를 억지로 붙이는 것이 남은 치아를 지키는 방법은 아닐 수 있습니다."
    },
    {
      "condition": "남은 치아의 약한 부분을 더 보호할 필요가 있다면",
      "option": "직접 충전·인레이·온레이·크라운 중 필요한 범위를 비교합니다.",
      "limit": "인레이가 한 번 빠졌다는 이유만으로 크라운이나 신경치료를 자동 결정하지 않습니다."
    }
  ],
  "unknown": "재접착 가능 여부, 최종 재료, 비용과 완료 시점은 검사 후 정합니다. 순간접착제 등으로 직접 붙이거나 반복해서 끼워 물어보지 마세요. 빠진 보철은 안전하게 보관해 가져오면 됩니다.",
  "prepare": [
    "빠진 인레이를 분실하지 않도록 보관한 작은 용기",
    "치료 시기와 재료를 알고 있다면 해당 정보",
    "빠지기 전후 통증·시림·음식 끼임과 반복 탈락 여부"
  ],
  "localHeading": "천안에서 인레이가 빠져 상담을 예약한다면",
  "localAdvice": "천안 불당동 서울비디치과에 연락할 때 “인레이가 통째로 빠졌고 보관 중이다”라고 알려주세요. 출근·돌봄 때문에 방문 시간이 제한되면 함께 전달하고, 먼저 치아를 평가·보호할 진료와 최종 수복 일정을 나누어 확인하세요. 통증·붓기가 생기면 빨리 연락해 진료 시점을 확인하고, 갑작스러운 호흡곤란이 있으면 119에 도움을 요청하세요.",
  "related": [
    {
      "title": "인레이와 크라운의 치료 범위 비교",
      "href": "/guide/compare/inlay-vs-crown"
    },
    {
      "title": "레진과 인레이를 선택할 때",
      "href": "/guide/compare/resin-vs-inlay"
    },
    {
      "title": "충전물 일부만 깨졌을 때 수리와 교체",
      "href": "/concerns/chipped-filling-repair-or-replace"
    }
  ],
  "sources": [
    {
      "title": "영국 Bristol 치과대학 · 인레이·온레이의 구조와 평가",
      "href": "https://www.bristol.ac.uk/dental/treatment/patient-information/inlays-and-onlays/"
    },
    {
      "title": "세계치과의사연맹 FDI · 수복물 수리 전 원인과 상태 평가",
      "href": "https://www.fdiworlddental.org/repair-restorations"
    },
    {
      "title": "NHS Wales · 충전물·크라운 탈락 후 진료와 주의점",
      "href": "https://111.wales.nhs.uk/LostFillingorCrown/"
    },
    {
      "title": "영국 NHS · 긴급 치과 진료가 필요한 증상",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    },
    {
      "title": "Hickel 등 · 개정 FDI 기준: 변연 충치·착색과 간접수복물 재접착 평가",
      "href": "https://link.springer.com/article/10.1007/s00784-022-04814-1"
    }
  ],
  "updated": "2026-10-24",
  "publishedAt": "2026-10-24T11:53:20+09:00"
},
{
  "slug": "braces-swollen-bleeding-gums-stop-treatment",
  "title": "교정 중 잇몸이 붓고 피가 나요. 교정을 멈춰야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "치아교정과 잇몸 건강",
  "concern": "가지런해지기 전에 잇몸이 망가질까 봐 걱정돼요",
  "description": "아산에서 교정 중 반복되는 잇몸 붓기와 출혈이 걱정된다면, 장치 적응 통증과 잇몸 평가를 구분하고 교정 진행 여부·청소 방법·방문 일정을 상담해 보세요.",
  "situation": "아산에서 생활하며 고정식 교정치료를 받고 있습니다. 최근 앞니 사이 잇몸이 부풀고 양치할 때마다 피가 나서, 교정을 계속하다 치아를 잃는 것은 아닌지 걱정됩니다.",
  "answer": "교정 중 계속되는 잇몸 붓기와 출혈을 치아가 움직이는 정상 과정으로 넘기지는 마세요. 교정 담당팀과 치과에 알려 잇몸 상태와 장치 주변 청소의 어려움을 함께 확인합니다. 증상만으로 모든 교정을 중단하거나, 반대로 예정대로 계속해도 된다고 결정할 수는 없습니다.",
  "checks": [
    "출혈이 양치할 때만인지 가만히 있어도 생기는지, 언제부터 얼마나 반복되는지 적습니다.",
    "일부 장치 주변만 불편한지 잇몸 여러 곳이 붓는지, 통증·흔들림 변화가 있는지 전달합니다.",
    "최근 교정 조정일, 잇몸 진료 이력, 복용약과 건강 상태의 변화를 알립니다.",
    "교정 진행 계획과 별도로 잇몸 검사가 필요한지, 다음 확인 시점을 설명받습니다."
  ],
  "choices": [
    {
      "condition": "장치 주변에 치태가 남아 잇몸에 염증이 생긴 것으로 평가되면",
      "option": "청소 방법을 실제 장치에 맞게 익히고 필요한 전문 세정·경과 확인을 상의합니다.",
      "limit": "집에서 깨끗이 닦겠다는 약속만으로 잇몸 상태를 확인한 것이 되지는 않습니다."
    },
    {
      "condition": "치아를 지지하는 조직의 문제나 지속되는 심한 염증이 의심되면",
      "option": "추가 잇몸 평가와 치료를 계획하고 교정 진행·조정 여부를 담당팀이 함께 판단합니다.",
      "limit": "온라인 사진이나 출혈 횟수만으로 중단 기간과 재개 시점을 정할 수 없습니다."
    },
    {
      "condition": "철사·브래킷이 특정 부위를 반복해서 자극한다면",
      "option": "장치 점검과 필요한 조정을 요청합니다.",
      "limit": "국소 자극과 잇몸 염증이 함께 있을 수 있어 장치만 손보면 해결된다고 단정하지 않습니다."
    }
  ],
  "unknown": "붓기와 출혈만으로 치주염의 범위, 장치 제거 필요성, 최종 교정 기간을 알 수 없습니다. 장치를 직접 떼거나 철사를 자르고, 고무줄·투명장치 착용 계획을 임의로 바꾸지 마세요. 심한 통증·붓기, 새로 뚜렷해진 흔들림이나 많은 출혈은 예약일까지 기다리지 말고 빠른 진료를 문의하세요.",
  "prepare": [
    "현재 사용하는 칫솔·치간칫솔 등 청소 도구와 사용 중 어려운 부분",
    "증상이 시작된 때와 최근 교정 조정 날짜",
    "복용약 목록, 기존 잇몸 검사·치료 기록이 있다면 준비",
    "아산 출발 일정과 교정·잇몸 진료를 함께 조율해야 하는 사정"
  ],
  "localHeading": "아산에서 교정과 잇몸 진료 일정을 함께 잡는다면",
  "localAdvice": "아산에서 천안으로 이동하기 전 교정 담당팀에 “정기 조정 외에 잇몸 출혈을 평가받고 싶다”고 알려주세요. 교정한 병원과 잇몸을 보는 병원이 다르면 기록 전달과 역할을 먼저 확인하면 좋습니다. 서울비디치과의 진료 장소는 천안 불당동이며, 필요한 평가·처치를 한 번에 모두 마칠 수 있는지는 개별 확인 사항입니다.",
  "related": [
    {
      "title": "치아교정 전후 확인할 치료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "치실을 쓸 때 잇몸에서 피가 난다면",
      "href": "/concerns/gums-bleed-only-when-flossing"
    },
    {
      "title": "교정장치 주변 하얀 자국이 걱정될 때",
      "href": "/concerns/white-marks-around-orthodontic-brackets"
    }
  ],
  "sources": [
    {
      "title": "미국교정학회 AAO · 교정 중 잇몸 붓기와 출혈",
      "href": "https://aaoinfo.org/whats-trending/swollen-bleeding-gums-with-braces/"
    },
    {
      "title": "영국교정학회 BOS · 교정 중 구강 건강과 치주 평가",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/THE-ROLE-OF-THE-ORTHODONTIST-IN-MAINTAINING-ORAL-HEALTH-2024.pdf"
    },
    {
      "title": "NHS · 잇몸질환의 증상과 진료가 필요한 경우",
      "href": "https://www.nhs.uk/conditions/gum-disease/"
    }
  ],
  "updated": "2026-10-24",
  "publishedAt": "2026-10-24T11:53:20+09:00"
},
{
  "slug": "morning-jaw-temple-pain-botox-first",
  "title": "아침마다 턱과 관자놀이가 뻐근해요. 보톡스부터 맞으면 될까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "턱 통증과 구강내과",
  "concern": "하루를 시작할 때부터 아파서 빨리 해결하고 싶어요",
  "description": "당진에서 아침마다 턱과 관자놀이가 아파 보톡스를 고민할 때, 이갈이·턱관절장애를 증상만으로 단정하지 않고 검사와 보존적 관리, 치료 목표를 상담하는 방법입니다.",
  "situation": "당진에서 생활하며 아침에 눈을 뜨면 턱 옆과 관자놀이가 뻐근합니다. 주변에서 이를 악물어서 그렇다며 보톡스를 권하지만, 원인을 검사받기 전에 주사부터 맞아도 될지 망설여집니다.",
  "answer": "아침 턱·관자놀이 통증만으로 이갈이나 특정 턱관절장애를 확정할 수 없습니다. 치아·턱 근육·관절 상태와 통증 양상을 평가한 뒤 치료 목표를 정합니다. 보툴리눔 독소의 턱관절장애 증상 개선 효과는 아직 불확실하므로, 주사부터 정하기보다 단순하고 보존적인 접근이 적합한지 먼저 상담하세요.",
  "checks": [
    "통증 시작일, 아침에 지속되는 시간, 씹거나 하품할 때 달라지는 정도",
    "한쪽인지 양쪽인지, 턱 근육·관절 부위와 두통을 어떻게 느끼는지",
    "낮 동안 이를 악무는 순간, 수면 중 이를 가는 소리를 들은 적, 수면 상태",
    "기존 주사·장치·약물 치료의 날짜와 효과, 현재 복용약과 건강 상태"
  ],
  "choices": [
    {
      "condition": "턱 근육·관절 문제로 평가되고 보존적 관리가 적합하다면",
      "option": "턱의 과도한 사용을 줄이는 방법과 개인별 치료·재평가 계획을 상의합니다.",
      "limit": "모든 아침 통증이 같은 습관이나 같은 치료로 해결되는 것은 아닙니다."
    },
    {
      "condition": "이갈이·이악물기와 치아 손상이 함께 의심되면",
      "option": "치아 보호가 필요한지, 장치가 어떤 역할을 할지 별도로 평가합니다.",
      "limit": "치아를 보호하는 목적과 턱 통증을 줄이는 효과는 같은 의미가 아닙니다."
    },
    {
      "condition": "단순한 턱 근육통으로 보기 어려운 증상이나 경과가 있다면",
      "option": "다른 치과·의과적 원인을 확인하고 필요한 진료로 연결합니다.",
      "limit": "주사 후 반응만으로 원래 진단이 맞았는지 판정하지 않습니다."
    }
  ],
  "unknown": "보톡스의 필요 여부, 주사 부위·용량·반복 간격은 이 글이나 얼굴 모양만으로 정할 수 없습니다. 갑작스러운 시야 이상, 평소와 다른 심한 두통이나 두피 통증·압통, 먹거나 마시기 어려울 정도의 턱 증상은 신속한 의료 평가가 필요한 신호입니다.",
  "prepare": [
    "아침과 낮의 증상을 짧게 적은 메모",
    "이전에 받은 주사의 날짜·부위·제품·용량을 알고 있다면 기록",
    "사용 중인 구강장치와 기존 진료 자료가 있다면 준비",
    "복용약 목록과 식사·수면을 방해하는 불편의 정도"
  ],
  "localHeading": "당진에서 아침 턱 통증 상담을 준비한다면",
  "localAdvice": "당진에서 천안으로 방문하기 전 “보톡스 시술 예약”보다 “반복되는 턱과 관자놀이 통증 평가”가 목적이라고 알려주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 증상에 따라 의과 진료가 우선일 수 있으며, 첫 방문에서 시술까지 받는다고 가정하지 말고 평가 범위와 이후 일정을 확인하세요.",
  "related": [
    {
      "title": "턱관절과 턱 근육을 이해하는 가이드",
      "href": "/guide/inside-out/tmj"
    },
    {
      "title": "이갈이 치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/bruxism"
    },
    {
      "title": "턱에서 소리만 나고 아프지 않을 때",
      "href": "/concerns/jaw-clicking-without-pain"
    }
  ],
  "sources": [
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · 턱관절장애 진단과 보툴리눔 독소 근거",
      "href": "https://www.nidcr.nih.gov/health-info/tmd"
    },
    {
      "title": "NIDCR · 이갈이·이악물기의 증상과 평가",
      "href": "https://www.nidcr.nih.gov/health-info/bruxism"
    },
    {
      "title": "NHS · 턱관절장애 증상 관리와 신속한 평가가 필요한 신호",
      "href": "https://www.nhs.uk/conditions/temporomandibular-disorder-tmd/"
    }
  ],
  "updated": "2026-10-24",
  "publishedAt": "2026-10-24T11:53:20+09:00"
},
{
  "slug": "veneer-minimal-prep-irreversible-worry",
  "title": "앞니 모양 때문에 라미네이트를 권해요. 거의 안 깎는다는데 되돌릴 수 있나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "라미네이트",
  "concern": "예뻐지고 싶지만 건강한 앞니를 깎는 일이 두려워요",
  "description": "홍성에서 라미네이트 상담을 준비할 때 최소 삭제와 되돌릴 수 있는 치료의 차이, 색·배열·형태별 대안, 치아별 삭제 범위와 장기 관리 질문을 정리합니다.",
  "situation": "홍성에서 앞니 모양 상담을 알아보며 “거의 안 깎는다”는 설명을 들었습니다. 사진에서 웃는 모습은 바꾸고 싶지만, 아프지 않은 앞니를 건드렸다가 원래대로 돌아갈 수 없을까 봐 결정을 미루는 상황입니다.",
  "answer": "삭제한 법랑질은 원래 상태로 돌아오지 않습니다. 최소 삭제·무삭제라는 이름만으로 가역성을 판단하지 말고, 각 치아에서 실제로 무엇을 바꿀지 확인해야 합니다. 색, 치아 위치, 작은 모양 결함 중 무엇이 고민인지 나눠 미백·교정·부분 레진 수복·관찰과 비교하고, 붙인 뒤의 교합과 수리·교체 가능성까지 설명을 듣고 결정하세요.",
  "checks": [
    "가장 바꾸고 싶은 것이 색인지, 배열인지, 치아 한 부분의 형태인지",
    "치아별 현재 충치·잇몸 상태·법랑질과 기존 수복물 상태",
    "실제로 삭제하거나 조정할 위치와 그 이유",
    "이를 악물거나 가는 습관, 깊게 물리는 앞니와 예상 접촉",
    "예상 모양을 확인하는 방법, 수리·교체와 추후 점검 계획"
  ],
  "choices": [
    {
      "condition": "치아색이 주된 고민이고 치아와 잇몸 상태가 적합한 경우",
      "option": "미백 가능성과 예상되는 색 변화부터 상담합니다.",
      "limit": "미백은 치아 위치나 형태를 바꾸지 않으며 기존 수복물과의 색 차이도 따로 확인해야 합니다."
    },
    {
      "condition": "앞니의 겹침·돌출·맞물림이 핵심인 경우",
      "option": "교정으로 위치를 바꾸는 선택지를 먼저 비교합니다.",
      "limit": "장치 종류, 기간, 유지관리와 함께 필요한 치아 조정 여부를 개별적으로 평가합니다."
    },
    {
      "condition": "작은 형태 결함이나 틈을 보완하려는 경우",
      "option": "부분 레진 수복과 라미네이트의 범위를 비교합니다.",
      "limit": "레진도 마모·변색·파절과 관리가 필요하고, 모든 형태를 재료 추가만으로 해결할 수는 없습니다."
    },
    {
      "condition": "라미네이트가 목표와 구강 상태에 적합하다고 평가된 경우",
      "option": "치아별 준비 범위와 예상 모양, 장기 관리에 동의한 뒤 진행합니다.",
      "limit": "삭제한 법랑질은 복구되지 않으며 수리·교체가 필요할 수 있습니다. 상담만 받고 결정을 보류할 수도 있습니다."
    }
  ],
  "unknown": "사진이나 “최소 삭제”라는 표현만으로 삭제량, 무삭제 적용 가능성, 치아별 예후와 최종 모양을 확정할 수 없습니다. 구강 상태와 맞물림을 함께 평가해야 합니다.",
  "prepare": [
    "마음에 걸리는 앞니 부분을 표시한 평소 사진과 원하는 변화의 우선순위",
    "이전 교정·미백·앞니 레진 치료 이력과 보유한 기록",
    "이갈이·이 악물기·앞니 시림 또는 잇몸 출혈 여부",
    "확인받고 싶은 치아별 삭제 범위, 대안, 수리·교체 질문"
  ],
  "localHeading": "홍성에서 라미네이트 상담을 준비하신다면",
  "localAdvice": "홍성에서 천안 불당동으로 이동하기 전, 첫 방문에 검사와 대안 설명만 받고 결정은 나중에 할 수 있는지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 이동 부담 때문에 첫날 삭제까지 결정할 필요는 없습니다. 예상 모양 확인과 치료·점검에 필요한 방문은 계획에 따라 달라지므로 일정과 구분해 안내받으세요.",
  "related": [
    {
      "title": "라미네이트와 레진을 비교할 때",
      "href": "/guide/compare/laminate-vs-resin"
    },
    {
      "title": "앞니 치료 전 남는 걱정을 정리하는 가이드",
      "href": "/guide/regret/front-teeth"
    },
    {
      "title": "배열 문제를 교정으로 풀어보는 방법",
      "href": "/guide/orthodontics"
    },
    {
      "title": "홍성에서 첫 방문을 준비할 때",
      "href": "/area/hongseong#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 라미네이트의 비가역성, 적합성 및 관리",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/veneers"
    },
    {
      "title": "미국교정학회 AAO · 치아 위치를 바꾸는 교정과 개별 적합성",
      "href": "https://aaoinfo.org/treatments/aligners/"
    },
    {
      "title": "영국 NHS · 미백의 목적, 한계와 사전 평가",
      "href": "https://www.nhs.uk/tests-and-treatments/teeth-whitening/"
    },
    {
      "title": "영국 NHS · 라미네이트의 형태와 치아 준비가 달라지는 점",
      "href": "https://www.nhs.uk/live-well/healthy-teeth-and-gums/dental-treatments/"
    }
  ],
  "updated": "2026-10-25",
  "publishedAt": "2026-10-25T09:00:00+09:00"
},
{
  "slug": "periodontal-maintenance-every-three-months",
  "title": "잇몸 치료가 끝났는데 3개월마다 다시 오라네요. 스케일링을 너무 자주 하는 건 아닌가요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "잇몸치료",
  "concern": "치료가 끝났는데 방문이 계속되니 이유와 끝을 알고 싶어요",
  "description": "서산에서 잇몸 치료 후 3개월 유지관리를 권유받았을 때 확인할 재발 위험, 검사와 처치의 차이, 방문 간격을 조정하는 기준과 장거리 관리 계획을 정리합니다.",
  "situation": "서산에서 잇몸 치료를 마치고 출혈과 불편감도 줄었습니다. 이제 끝났다고 생각했는데 3개월 뒤 또 오라고 하니, 스케일링을 지나치게 자주 받아 치아가 상하거나 계속 비용만 드는 것은 아닐지 걱정되는 상황입니다.",
  "answer": "치주염 치료 뒤의 유지관리는 안정된 상태를 이어 가고 재발을 살피는 과정입니다. 매번 같은 깊이와 범위의 치료를 반복한다는 뜻은 아닙니다. EFP 지침은 적극적인 치료를 마친 뒤 위험과 치주 상태에 따라 3~최대 12개월의 간격을 개별화하도록 권고합니다. 지금 3개월을 권한 근거와 다음에 간격을 재평가할 기준, 검사·청소·필요한 재치료를 구분해 설명받으세요.",
  "checks": [
    "치료 전 진단과 범위, 치료 후 재평가 결과",
    "남은 잇몸 주머니·출혈 부위와 이전 기록 대비 변화",
    "플라크 관리, 흡연·당뇨 등 재발 위험과 최근 건강 변화",
    "이번 방문에서 필요한 검사와 실제 처치 범위",
    "3개월 간격의 이유와 다음 간격을 다시 판단할 기준"
  ],
  "choices": [
    {
      "condition": "적극적인 치료 뒤 안정 상태를 확인하며 유지관리로 전환하는 경우",
      "option": "현재 위험에 맞춘 정기 방문으로 상태를 비교합니다.",
      "limit": "처음 권한 3개월이 모든 사람에게 평생 고정되는 기준은 아닙니다."
    },
    {
      "condition": "상태가 안정적으로 유지되고 위험 요인이 잘 관리되는 경우",
      "option": "기록을 바탕으로 다음 방문 간격을 개별 재평가합니다.",
      "limit": "출혈이 줄었다는 느낌만으로 스스로 간격을 크게 늘리지는 않습니다."
    },
    {
      "condition": "특정 부위에 출혈·깊은 주머니 또는 악화가 확인되는 경우",
      "option": "원인을 평가해 해당 부위의 추가 처치나 재치료를 계획합니다.",
      "limit": "반드시 입안 전체를 처음부터 다시 치료하는 것은 아니며, 진단과 범위 설명이 필요합니다."
    },
    {
      "condition": "이동과 일정 부담으로 권장 방문을 지키기 어려운 경우",
      "option": "다음 평가 시점과 가까운 치과에서의 관리 연계 가능성을 상의합니다.",
      "limit": "정기 관리를 끊기보다 진료기록과 역할을 공유할 계획을 먼저 세웁니다."
    }
  ],
  "unknown": "이 글만으로 특정 환자에게 3개월이 필요한지, 어떤 치아에 추가 치료가 필요한지 정할 수 없습니다. 치료 후 기록과 현재 잇몸 상태, 위험 요인을 함께 평가해야 합니다.",
  "prepare": [
    "이전 잇몸 치료의 대략적인 시기와 치료 후 들은 설명",
    "보유한 치주 검사·영상 기록과 현재 복용약 목록",
    "최근 잇몸 출혈·붓기·시림·씹을 때 불편한 부위 메모",
    "사용 중인 치간 도구와 불편한 점, 서산에서 가능한 방문 일정"
  ],
  "localHeading": "서산에서 잇몸 유지관리 일정을 계획하신다면",
  "localAdvice": "서산에서 천안 불당동으로 정기 방문하는 부담을 처음부터 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 이번 방문의 검사와 처치 범위, 다음 상태 평가 시점, 가까운 치과와 기록을 공유하며 관리할 수 있는지를 상의할 수 있습니다. 새 붓기나 고름·통증이 생기면 정기 날짜만 기다리지 말고 진료를 문의하세요.",
  "related": [
    {
      "title": "스케일링과 잇몸 관리 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "잇몸 치료 뒤의 걱정을 정리하는 가이드",
      "href": "/guide/regret/gum"
    },
    {
      "title": "최근 스케일링 뒤 추가 잇몸 치료를 권유받았다면",
      "href": "/concerns/deep-gum-treatment-after-recent-scaling"
    },
    {
      "title": "서산에서 첫 방문을 준비할 때",
      "href": "/area/seosan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP · 치주염 치료 후 유지관리와 방문 간격",
      "href": "https://www.efp.org/fileadmin/uploads/efp/Photos/Continuing_Education/GUIDELINE_STEP04_071022-2.pdf"
    },
    {
      "title": "스코틀랜드 치과임상효과성프로그램 SDCEP · 위험에 따른 유지관리와 재평가",
      "href": "https://www.periodontalcare.sdcep.org.uk/guidance/long-term-care/periodontitis/supportive-periodontal-care/"
    },
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · 치주질환의 평가와 일상 관리",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    }
  ],
  "updated": "2026-10-25",
  "publishedAt": "2026-10-25T09:00:00+09:00"
},
{
  "slug": "temporary-denture-pressing-implant-surgery-site",
  "title": "임플란트를 심은 뒤 임시 틀니가 수술 부위를 눌러요. 안 끼면 식사와 외출이 막막해요.",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "임플란트",
  "concern": "수술 부위를 지키면서 일상도 이어가고 싶어요",
  "description": "예산에서 임플란트 수술 뒤 임시 틀니가 눌러 아플 때, 수술별 착용 지시와 보철 조정 필요성을 확인하고 식사·외출·재방문을 준비하는 방법입니다.",
  "situation": "예산에서 임플란트 수술을 받고 임시 틀니를 사용하고 있습니다. 끼우면 수술 부위가 눌리는 것 같은데 빼면 먹고 말하기가 불편하고, 사람을 만날 때 치아가 없는 모습이 신경 쓰입니다.",
  "answer": "임플란트가 치유되는 동안 임시 틀니를 언제, 어떻게 사용할지는 수술과 보철 상태에 따라 다릅니다. 눌리는 통증을 참고 적응하려 하지 말고 수술한 치과에 연락해 착용 지시와 조정 필요성을 확인하세요. 통증만으로 임플란트 실패를 판단하거나 틀니를 직접 깎아 맞추지는 않습니다.",
  "checks": [
    "수술 날짜·부위, 함께 받은 발치나 뼈이식 여부를 알립니다.",
    "끼울 때부터 아픈지, 씹거나 말할 때 누르는지, 뺐을 때도 아픈지 구분합니다.",
    "틀니를 착용해도 되는 시점과 식사·취침 중 사용에 대해 받은 안내를 확인합니다.",
    "통증·붓기·출혈의 변화와 식사·수분 섭취가 가능한지를 함께 전달합니다."
  ],
  "choices": [
    {
      "condition": "임시 틀니가 수술 부위에 닿거나 맞음새 점검이 필요하다면",
      "option": "수술 상태와 보철을 함께 확인하고 필요한 조정·안쪽 보강 여부를 상의합니다.",
      "limit": "집에서 아픈 자리만 깎거나 재료를 덧대는 방식으로 해결하지 않습니다."
    },
    {
      "condition": "현재 치유 단계에서 착용을 제한해야 한다면",
      "option": "어떤 상황에서 얼마 동안 제한하는지와 재평가 날짜를 안내받습니다.",
      "limit": "모든 사람에게 같은 중단 기간을 적용하거나 임의로 착용을 재개하지 않습니다."
    },
    {
      "condition": "통증이 심해지거나 출혈·붓기 등 다른 변화가 있다면",
      "option": "정기 예약보다 앞선 평가가 필요한지 수술한 치과에 문의합니다.",
      "limit": "틀니 압박 때문이라고만 생각해 수술 부위의 평가를 미루지 않습니다."
    }
  ],
  "unknown": "임시 틀니의 착용 가능 시간, 조정 범위와 임플란트의 치유 상태는 사진이나 통증 정도만으로 확정할 수 없습니다. 손으로 보철·나사를 흔들거나 단단한 것을 씹어 고정을 시험하지 마세요. 멎지 않는 출혈, 급격히 커지는 얼굴·목 부기, 숨쉬기·삼키기 어려움은 신속한 의료 평가가 필요합니다.",
  "prepare": [
    "사용 중인 임시 틀니와 보관함",
    "수술 후 안내문, 처방 목록과 수술 날짜",
    "통증이 생기는 착용·식사 상황을 적은 메모",
    "예산 출발과 동행 가능 일정, 식사·대면 업무에서 특히 어려운 점"
  ],
  "localHeading": "예산에서 수술 후 틀니 점검을 준비한다면",
  "localAdvice": "예산에서 천안으로 이동하기 전 수술한 치과에 임시 틀니 압박과 현재 식사 상태를 먼저 알리세요. 틀니를 끼고 방문해야 하는지, 보관함에 가져와야 하는지도 개별 안내를 받습니다. 서울비디치과의 진료 장소는 천안 불당동이며, 조정 가능 범위와 추가 방문 여부는 수술·보철 상태를 확인한 뒤 정합니다.",
  "related": [
    {
      "title": "임플란트 치료와 회복 과정 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "틀니 사용과 관리 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "틀니가 같은 자리만 아프게 할 때",
      "href": "/concerns/denture-sore-same-spot"
    }
  ],
  "sources": [
    {
      "title": "Guy’s and St Thomas’ NHS · 임플란트 수술 뒤 틀니 사용과 개인별 안내",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/dental-implants/after-having-dental-implant"
    },
    {
      "title": "Cambridge University Hospitals NHS · 수술 뒤 틀니 조정과 치유",
      "href": "https://www.cuh.nhs.uk/patient-information/dental-implants-in-restorative-dentistry/"
    },
    {
      "title": "미국 보훈부 VA · 임플란트 수술 후 보철 사용·경과 확인",
      "href": "https://veteranshealthlibrary.va.gov/TestsTreatments/DentalHealth/3,89709"
    }
  ],
  "updated": "2026-10-25",
  "publishedAt": "2026-10-25T09:00:00+09:00"
},
{
  "slug": "toddler-fluoride-toothpaste-swallowing-worry",
  "title": "아이가 치약을 자꾸 삼켜요. 불소 없는 치약으로 바꿔야 할까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "소아치과",
  "concern": "충치는 막아 주고 싶은데 아직 뱉지 못하는 아이에게 불소치약을 쓰는 것이 불안한 보호자분",
  "description": "아이가 치약을 삼킬 때 무불소로 바꾸기 전에 확인할 연령별 사용량, 보호자의 양 조절과 뱉기 연습, 일상적인 소량 사용과 튜브 섭취 사고의 차이를 살펴봅니다.",
  "situation": "아산에서 아이를 키우며 아침에는 등원 준비, 저녁에는 졸린 아이 달래기까지 마치고 양치시키다 보면 치약을 꿀꺽 삼키는 순간이 유난히 크게 느껴집니다. 충치를 막아 주려던 일이 오히려 해가 됐을까 봐 무불소치약부터 찾게 될 수 있습니다.",
  "answer": "아직 잘 뱉지 못한다는 이유만으로 불소치약을 모두 중단할 필요는 없습니다. 첫 치아가 난 뒤 만 3세 미만은 쌀알 크기를 넘지 않는 소량, 만 3~6세는 완두콩 크기 이하를 보호자가 덜어 주고 감독하는 것이 기본입니다. 다만 양치 후 소량이 남는 상황과 튜브에서 많은 양을 먹은 사고는 구분해야 합니다. 제품·양이 불명확하거나 증상이 있으면 의료진에게 확인합니다.",
  "checks": [
    "아이의 만 나이와 현재 치아가 난 상태를 확인합니다.",
    "치약 제품명·불소 표시와 실제 칫솔에 올리는 양을 함께 봅니다.",
    "양치 중 남은 소량을 삼킨 것인지 튜브를 직접 먹은 것인지 구분합니다.",
    "집과 어린이집 등에서 누가 치약을 덜어 주는지 확인합니다."
  ],
  "choices": [
    {
      "condition": "보호자가 연령에 맞게 소량을 덜어 주지만 아직 뱉기가 서툰 경우",
      "option": "보호자가 양치를 도와주며 뱉는 모습을 보여 주고 제품과 사용량을 점검합니다.",
      "limit": "온라인 설명만으로 개별 아이의 충치 위험과 필요한 제품을 확정하지는 않습니다."
    },
    {
      "condition": "치약을 매번 많이 짜거나 아이가 튜브를 빨고 있는 경우",
      "option": "튜브를 보호자가 보관하고 사용량을 직접 조절합니다. 실제 섭취가 의심되면 제품·시각·추정량을 확인해 의료기관에 문의합니다.",
      "limit": "보이는 튜브 감소량만으로 실제 삼킨 양이나 안전 여부를 계산하지 않습니다."
    },
    {
      "condition": "많이 먹었거나 양이 불명확하고, 고농도 처방 제품을 먹었거나 구토·복통 등이 생긴 경우",
      "option": "지체하지 말고 의료기관에 상담해 필요한 대응을 안내받습니다. 호흡곤란·경련·의식 변화가 있으면 119에 도움을 요청합니다.",
      "limit": "억지로 토하게 하거나 음식·약으로 해결하려고 기다리지 않습니다."
    }
  ],
  "unknown": "치약을 삼키는 장면만으로 불소 과다 노출이나 중독을 진단할 수는 없습니다. 제품 농도, 실제 섭취량, 아이의 나이와 체중, 증상을 함께 확인해야 하며, 치아의 흰 반점도 사진만으로 원인을 구분하기 어렵습니다.",
  "prepare": [
    "쓰는 치약의 앞면과 불소 성분 표시를 촬영합니다.",
    "평소 칫솔에 덜어 주는 양을 사진으로 남깁니다.",
    "아이의 나이, 하루 양치 횟수, 뱉는 정도를 적습니다.",
    "사고가 의심되면 제품 용기와 섭취 시각·추정량·증상을 의료진에게 전달합니다."
  ],
  "localHeading": "아산에서 방문 전, 치약 이름보다 실제 사용 모습을 준비하세요",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 아산에서 소아치과 상담을 준비한다면 아이가 쓰는 칫솔과 치약, 평소 사용하는 양을 보여 줄 자료를 챙기세요. 급하게 많이 삼킨 사고나 증상이 있는 상황은 예약일을 기다리지 말고 가까운 의료기관에 먼저 문의해야 합니다.",
  "related": [
    {
      "title": "아이의 치아를 지키는 소아치과 진료 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "어차피 빠질 유치인데 충치를 치료해야 할까요?",
      "href": "/concerns/baby-molar-cavity-treat-before-falling-out"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회(AAPD): Fluoride Therapy — 연령별 사용량과 보호자 감독",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_fluoridetherapy25.pdf"
    },
    {
      "title": "미국 보건자원서비스청(HRSA): Oral Health for Young Children",
      "href": "https://www.hrsa.gov/oral-health/young-children"
    },
    {
      "title": "미국 National Capital Poison Center: My child ate toothpaste",
      "href": "https://www.poison.org/articles/toothpaste"
    },
    {
      "title": "미국 국립의학도서관 MedlinePlus: Toothpaste overdose",
      "href": "https://medlineplus.gov/ency/article/002745.htm"
    }
  ],
  "updated": "2026-10-25",
  "publishedAt": "2026-10-25T09:00:00+09:00"
},
{
  "slug": "orthodontic-treatment-after-periodontal-bone-loss",
  "title": "잇몸뼈가 줄었다는데 치아교정을 해도 될까요? 더 흔들릴까 봐 무서워요.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "치아교정",
  "concern": "가지런하게 만들려다 남은 치아를 잃을까 봐 두려워요",
  "description": "천안에서 잇몸뼈 소실 뒤 교정을 고민할 때 현재 염증과 남은 지지조직, 치료 순서, 치아별 이동 목표와 점검·중단 기준을 나누어 확인하는 방법입니다.",
  "situation": "천안에서 성인 교정을 알아보다 잇몸뼈가 줄었다는 말을 들었습니다. 벌어진 앞니와 달라진 배열은 신경 쓰이지만, 치아에 힘을 주면 더 흔들려 결국 빼야 하는 것은 아닐지 걱정되는 상황입니다.",
  "answer": "잇몸뼈가 줄었다는 사실만으로 교정이 모두 불가능한 것도, 염증 치료 없이 바로 시작해도 되는 것도 아닙니다. 현재 치주염이 안정됐는지와 치아별 남은 지지조직·뿌리·맞물림을 먼저 평가합니다. 교정이 필요한 경우에도 이동 목표와 유지관리, 악화 시 계획을 함께 정해야 하며, 교정만으로 잃은 뼈가 모두 회복된다고 기대하지는 않습니다.",
  "checks": [
    "과거 뼈 소실의 범위와 현재 출혈·주머니 등 염증 상태",
    "치아별 흔들림·뿌리 상태·맞물림과 이전 영상의 변화",
    "교정으로 바꾸려는 위치와 기능, 그대로 둘 부분",
    "잇몸 치료 후 교정 시작을 다시 판단하는 기준",
    "교정 중 치주 점검과 악화 시 중단·조정, 이후 유지관리 계획"
  ],
  "choices": [
    {
      "condition": "현재 치주염이 충분히 조절되지 않은 경우",
      "option": "잇몸 치료와 관리 방법을 먼저 정하고 재평가합니다.",
      "limit": "겉보기 배열이 급해도 교정으로 염증 치료를 대신하지 않습니다."
    },
    {
      "condition": "치주 상태가 안정되고 교정의 필요성과 가능성이 확인된 경우",
      "option": "남은 지지조직을 고려한 목표와 방법, 점검 계획을 세웁니다.",
      "limit": "모든 치아를 원하는 위치까지 움직일 수 있거나 흔들림이 사라진다는 보장은 아닙니다."
    },
    {
      "condition": "일부 치아의 예후나 원하는 이동 범위에 제약이 있는 경우",
      "option": "교정 목표를 조정하거나 유지관리·보철 등 다른 선택지를 비교합니다.",
      "limit": "교정 가능 여부와 특정 치아의 보존 가능성을 구분해 설명받아야 합니다."
    },
    {
      "condition": "교정 중 치주염 재발이나 악화가 확인되는 경우",
      "option": "담당팀이 적극적인 치아 이동의 중단·조정과 치주 치료를 판단합니다.",
      "limit": "장치를 스스로 빼거나 힘을 바꾸지 말고 평가와 안정 확인 뒤 다음 단계를 정합니다."
    }
  ],
  "unknown": "사진이나 뼈 소실 비율 하나로 교정의 안전성, 가능한 이동량, 치료 기간을 결정할 수 없습니다. 치아별 상태와 치료 후 반응을 종합해 판단해야 합니다.",
  "prepare": [
    "기존 잇몸 치료 시기와 보유한 치주 검사·영상 자료",
    "최근 앞니 틈·돌출·흔들림이 달라진 시점",
    "흡연 여부, 당뇨 등 건강 변화와 복용약 목록",
    "바꾸고 싶은 기능·모양의 우선순위와 관리 가능한 방문 일정"
  ],
  "localHeading": "천안에서 잇몸 상태와 치아교정을 함께 상담하신다면",
  "localAdvice": "천안에서 교정 상담을 예약할 때 잇몸뼈 소실과 이전 치주 치료 이력을 먼저 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 교정 상담과 치주 평가를 어떤 순서로 받는지, 보유한 기록을 가져오면 되는지 확인하면 좋습니다. 검사와 치료 결정이 첫 방문에 모두 끝나는지는 개별적으로 안내받으세요.",
  "related": [
    {
      "title": "치아교정의 방법과 관리 계획",
      "href": "/guide/orthodontics"
    },
    {
      "title": "치주염 치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "앞니가 흔들릴 때 치아 보존을 상담하는 방법",
      "href": "/concerns/loose-front-tooth-can-it-be-saved"
    },
    {
      "title": "천안에서 첫 방문을 준비할 때",
      "href": "/area/cheonan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP · 진행된 치주염 환자의 교정 전후 관리 지침",
      "href": "https://onlinelibrary.wiley.com/doi/10.1111/jcpe.13639"
    },
    {
      "title": "미국교정학회 AAO · 성인 교정 전 잇몸·뿌리 평가의 필요성",
      "href": "https://aaoinfo.org/press-room/orthodontists-respond-to-frequently-asked-questions-from-adults-considering-treatment/"
    },
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · 치주질환의 검사와 치료",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    }
  ],
  "updated": "2026-10-26",
  "publishedAt": "2026-10-26T09:00:00+09:00"
},
{
  "slug": "dental-sedation-escort-driving-home",
  "title": "치과 진정치료를 받고 혼자 운전해 돌아와도 되나요? 동행할 사람이 없어 고민이에요.",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "진정치료",
  "concern": "치료는 받고 싶은데 함께 갈 사람이 없어 예약부터 막막해요",
  "description": "서산에서 치과 진정치료를 계획할 때 방식별 귀가 제한, 동행인의 역할과 혼자 택시 타기의 한계, 운전·출근·돌봄 일정 및 동행이 어려운 경우의 대안을 확인합니다.",
  "situation": "서산에서 진정치료를 받으러 가려는데 가족은 일을 빼기 어렵고 부탁할 사람이 마땅하지 않습니다. 차로 혼자 갔다가 충분히 쉬고 돌아오거나 택시만 타면 될지, 동행 문제 때문에 치료를 포기해야 하는지 걱정되는 상황입니다.",
  "answer": "정맥 진정 뒤에는 혼자 운전해 귀가하는 계획을 잡지 마세요. 겉으로 깨어 있어도 판단력과 균형에 약의 영향이 남을 수 있으며, 책임 있는 성인의 동행과 귀가 후 돌봄이 필요합니다. 흡입·경구 등 방식에 따라 조건이 달라지므로 실제 약과 방법에 대한 병원의 안내를 먼저 확인해야 합니다. 동행인이 없다면 치료 전에 알리고 일정이나 가능한 다른 치료 방법을 상의하세요.",
  "checks": [
    "예약된 진정 방식과 추가 진정약 사용 가능성",
    "동행인의 자격·도착·대기·귀가 후 함께 있어야 하는 조건",
    "귀가 교통편과 환자 본인의 운전·작업 제한",
    "치료 뒤 아이·가족 돌봄을 대신할 사람과 휴식 장소",
    "동행 취소나 귀가 뒤 이상이 생겼을 때 연락 방법"
  ],
  "choices": [
    {
      "condition": "정맥 진정으로 치료를 받는 경우",
      "option": "병원 기준에 맞는 성인 동행과 귀가 후 돌봄, 운전하지 않는 교통편을 함께 마련합니다.",
      "limit": "눈이 또렷하거나 걸을 수 있다는 느낌만으로 혼자 귀가·운전을 결정하지 않습니다."
    },
    {
      "condition": "흡입 진정이나 다른 방식으로 계획된 경우",
      "option": "실제 투약 방법과 회복 평가에 따른 동행·활동 제한을 확인합니다.",
      "limit": "회복이 빠르다는 일반 설명을 즉시 자가운전 허용으로 받아들이지 않습니다."
    },
    {
      "condition": "가족의 동행이나 귀가 후 돌봄을 구하기 어려운 경우",
      "option": "미리 병원에 알려 인정되는 동행 조건, 일정 조정 및 적합한 대안을 상의합니다.",
      "limit": "택시 예약이나 전화 확인만으로 필요한 보호자 역할을 대체할 수 있다고 가정하지 않습니다."
    },
    {
      "condition": "예정된 동행인이 치료 직전에 오지 못하게 된 경우",
      "option": "약을 받기 전 즉시 알리고 그날 진행 가능한 범위를 확인합니다.",
      "limit": "일단 치료를 받은 뒤 혼자 돌아갈 방법을 찾는 계획은 세우지 않습니다."
    }
  ],
  "unknown": "수면치료라는 명칭만으로 투약 방법과 귀가 조건을 알 수 없습니다. 어떤 방식이 본인에게 적합하고 언제 운전·업무를 재개할지는 건강 상태, 치료와 약, 실제 회복 및 담당팀의 지시에 따라 확인해야 합니다.",
  "prepare": [
    "병원에서 받은 진정 전후 안내문과 예약된 방법",
    "복용약·수면제·음주 등 사전 평가에 알릴 정보",
    "동행 가능한 사람과 귀가 후 돌봄 가능한 시간",
    "차량 이동, 다음 출근·육아·가족 돌봄 일정 및 비상 연락처"
  ],
  "localHeading": "서산에서 진정치료 후 귀가를 준비하신다면",
  "localAdvice": "서산에서 천안 불당동으로 이동하기 전에 동행과 귀가 계획을 치과에 알려 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 정맥 진정 뒤 본인이 운전할 일정은 잡지 않고, 동행인의 왕복 이동과 귀가 후 돌봄까지 준비합니다. 동행이 어렵다면 예약 당일까지 숨기지 말고 가능한 일정·치료 대안을 먼저 상담하세요.",
  "related": [
    {
      "title": "진정치료와 일반 치료를 비교할 때",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "진정치료 전 놓치기 쉬운 질문",
      "href": "/guide/regret/sedation"
    },
    {
      "title": "진정치료의 의식과 기억이 걱정될 때",
      "href": "/concerns/iv-dental-sedation-awake-memory-worry"
    },
    {
      "title": "서산에서 첫 방문을 준비할 때",
      "href": "/area/seosan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "Guy’s and St Thomas’ NHS · 치과 진정 방식과 적합한 대안, 2026년 5월",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/sedation-options-dental-treatment"
    },
    {
      "title": "Rotherham NHS · 정맥 진정 후 동행·운전·귀가 돌봄 안내",
      "href": "https://www.therotherhamft.nhs.uk/patients-and-visitors/patient-information/dental-iv-sedation-escort-information"
    },
    {
      "title": "Wirral NHS · 성인 흡입 진정의 동행과 귀가 후 활동 안내, 2025년 8월",
      "href": "https://www.wchc.nhs.uk/resources/having-dental-treatment-under-inhalation-sedation/"
    }
  ],
  "updated": "2026-10-26",
  "publishedAt": "2026-10-26T09:00:00+09:00"
},
{
  "slug": "black-hairy-tongue-scraping-worry",
  "title": "혀가 검게 변하고 털처럼 보여요. 세게 긁어내야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "구강내과",
  "concern": "갑자기 검어진 혀가 큰 병처럼 보여 계속 긁게 돼요",
  "description": "검고 털처럼 보이는 혀를 발견했을 때 흑모설이라는 이름만으로 단정하지 않고, 부드러운 청결 관리와 약·가글 사용 확인, 진료가 필요한 변화를 구분합니다.",
  "situation": "당진에서 일상을 보내다 양치 중 혀 가운데가 검고 거칠게 보이는 것을 발견했습니다. 사진을 검색하니 여러 병명이 나와 겁이 나고, 깨끗이 닦지 못한 탓 같아 혀클리너로 자꾸 긁게 되는 상황입니다.",
  "answer": "검고 털처럼 보이는 모습은 흑모설에서 나타날 수 있지만 색이나 사진만으로 진단할 수는 없습니다. 혀를 세게 벗겨 내기보다 부드럽게 관리하고, 새로 복용한 약과 가글·입마름 등을 정리해 진료 시 보여 주세요. 지속되는 변화, 통증·상처·덩어리 등이 있으면 직접 확인받아야 하며 약을 임의로 끊거나 항진균제를 먼저 쓰지는 않습니다.",
  "checks": [
    "처음 발견한 시점과 변화가 혀의 어느 부위에 있는지",
    "털 같은 표면 변화인지, 한곳에 남은 반점·상처·덩어리인지",
    "통증·화끈거림·출혈·삼킴 불편과 입마름 여부",
    "최근 시작하거나 바꾼 약·가글·구강 제품과 흡연·음료 습관",
    "혀를 닦는 도구, 힘과 횟수, 닦은 뒤의 불편 변화"
  ],
  "choices": [
    {
      "condition": "넓은 표면 착색이 보이지만 뚜렷한 통증이나 상처가 없는 경우",
      "option": "부드러운 위생 관리를 유지하면서 발생 시점과 약·제품 사용을 정리하고 지속 여부를 확인합니다.",
      "limit": "집에서 모양이 비슷하다는 이유로 흑모설을 확정하거나 모든 검은 변화를 무해하다고 판단하지 않습니다."
    },
    {
      "condition": "세게 긁은 뒤 쓰라림이나 출혈이 생긴 경우",
      "option": "더 벗겨 내려고 자극하지 말고 손상된 부위와 관리 방법을 치과에서 확인합니다.",
      "limit": "색이 남았다는 이유로 힘·횟수를 늘리거나 소독제를 진하게 쓰지 않습니다."
    },
    {
      "condition": "변화가 지속되거나 국소 반점·상처·덩어리, 통증 등이 함께 있는 경우",
      "option": "치과 또는 구강내과 진료로 원인을 구분하고 추가 평가 필요성을 확인합니다.",
      "limit": "색상 하나로 암이나 감염을 판별할 수 없으며, 증상이 심해지면 예정된 예약까지 기다리지 않습니다."
    }
  ],
  "unknown": "사진과 색만으로 흑모설, 착색, 염증이나 다른 점막 질환을 구분할 수 없습니다. 진찰과 병력이 필요하며, 검사와 약물 변경 여부도 원인과 상태에 따라 달라집니다.",
  "prepare": [
    "처음 발견한 날짜와 비슷한 조명에서 촬영한 사진",
    "복용 중인 약과 최근 사용한 가글·치약의 제품명",
    "입마름·통증·냄새·맛 변화가 시작된 시점",
    "혀를 닦던 도구와 하루 사용 횟수, 최근 식사 변화"
  ],
  "localHeading": "당진에서 구강내과 방문 전, 변화 자료를 준비하세요",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 당진에서 구강내과 상담을 위해 방문할 때는 혀를 더 세게 닦아 깨끗하게 만든 뒤 오려 하지 않아도 됩니다. 사진과 약·구강 제품 목록을 챙기고, 급격한 부기나 호흡·삼킴 문제가 있다면 이동 예약을 기다리지 말고 가까운 의료기관에서 도움을 받으세요.",
  "related": [
    {
      "title": "혀와 점막 문제를 보는 구강내과 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "가글과 칫솔질의 역할을 구분하기",
      "href": "/guide/compare/mouthwash-vs-brushing"
    },
    {
      "title": "붉은 혀 반점이 옮겨 다닐 때",
      "href": "/concerns/red-tongue-patches-changing-location"
    }
  ],
  "sources": [
    {
      "title": "미국구강내과학회 AAOM · Hairy Tongue",
      "href": "https://www.aaom.com/hairy-tongue"
    },
    {
      "title": "영국·아일랜드 구강내과학회 BISOM / NHS · Coated Tongue & Hairy Tongue",
      "href": "https://www.qvh.nhs.uk/download/patient-information-leaflets/bisom-coated-tongue-and-hairy-tongue/"
    },
    {
      "title": "영국 NHS · Sore or white tongue — 자극을 피하는 관리와 진료",
      "href": "https://www.nhs.uk/symptoms/sore-or-white-tongue/"
    },
    {
      "title": "영국 NHS · 지속되는 구강 상처·덩어리·삼킴 증상의 진료 기준",
      "href": "https://www.nhs.uk/conditions/mouth-cancer/symptoms/"
    }
  ],
  "updated": "2026-10-26",
  "publishedAt": "2026-10-26T09:00:00+09:00"
},
{
  "slug": "child-thumb-sucking-open-bite-worry",
  "title": "아이가 아직 손가락을 빨아요. 앞니가 안 닿는데 혼내서라도 끊게 해야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "소아치과",
  "concern": "습관을 못 막은 제 잘못 같고, 이제라도 강제로 끊어야 할지 고민돼요",
  "description": "아이의 손가락 빨기와 앞니 사이 변화가 걱정될 때 연령·빈도·기간·강도와 실제 맞물림을 평가하고, 꾸중 대신 함께 시도할 방법과 진료·장치 상담의 기준을 정리합니다.",
  "situation": "당진에서 아이의 등하원과 보호자의 근무 일정을 맞추다 보니 잠들 때 손가락을 빠는 모습을 매번 지켜보기 어렵습니다. 어느 날 위아래 앞니가 닿지 않는 것 같아 보이고 가족에게 빨리 끊게 하라는 말을 들으니, 아이를 달래야 할지 혼내야 할지 마음이 급해지는 상황입니다.",
  "answer": "앞니가 벌어져 보이면 습관과 맞물림을 함께 평가받는 것이 우선이며, 혼내거나 강제로 막는 것이 해결책은 아닙니다. 얼마나 자주·오래·강하게 빠는지, 아이의 연령과 치열, 발달과 협조 정도를 살펴 개별 계획을 세웁니다. 칭찬과 아이의 참여를 바탕으로 작은 목표를 정하고, 장치는 필요한 경우에 적합성과 관리 부담을 설명받아 결정합니다.",
  "checks": [
    "아이의 나이와 유치·영구치가 나고 바뀌는 단계",
    "손가락을 빠는 시간대와 빈도, 한 번에 이어지는 시간, 힘의 정도",
    "앞니 옆 사이의 틈인지 입을 다물어도 위아래가 닿지 않는지",
    "씹기·말하기의 불편, 입으로 숨쉬기나 수면 중 코골이 여부",
    "아이가 습관을 줄이는 설명을 이해하고 함께 시도할 준비가 되어 있는지"
  ],
  "choices": [
    {
      "condition": "아이가 어리고 뚜렷한 치열 변화가 없으며 습관이 간헐적인 경우",
      "option": "정기 진료에서 발달과 치열을 살피며 보호자가 편안한 환경과 긍정적인 습관 지도를 준비합니다.",
      "limit": "나이가 어리다는 이유만으로 실제 변화나 불편을 무시하지 않습니다."
    },
    {
      "condition": "앞니 변화가 보이거나 손가락을 자주·오래·강하게 빠는 경우",
      "option": "소아치과 또는 교정 상담으로 맞물림과 습관을 함께 평가하고 줄이는 방법과 재평가 시점을 정합니다.",
      "limit": "영구치가 다 날 때까지 기다리거나 손가락 빨기 하나를 모든 원인으로 단정하지 않습니다."
    },
    {
      "condition": "생활 속 지원만으로 충분하지 않고 장치 도움이 검토되는 경우",
      "option": "아이의 발달·이해·협조에 맞는지, 목표와 대안·관리 부담을 설명받고 개별적으로 결정합니다.",
      "limit": "장치는 벌을 주는 도구가 아니며 모든 아이에게 즉시 필요한 치료나 얼굴 성장 보장이 아닙니다."
    }
  ],
  "unknown": "앞니 사진이나 손가락을 빠는 모습만으로 개방교합의 원인과 심한 정도, 자연 회복 가능성, 교정 장치 필요성을 확정할 수 없습니다. 치열과 성장 단계, 기능과 습관을 함께 평가해야 합니다.",
  "prepare": [
    "아이의 나이, 습관이 이어진 기간과 주로 나타나는 상황",
    "평소 치아 맞물림이 보이는 사진이 있다면 함께 준비",
    "아이에게 시도했던 방법과 잘되거나 힘들었던 점",
    "씹기·발음·수면 관련 불편과 이전 치과 검사 기록",
    "아이와 상의할 수 있는 작은 목표 및 방문 가능한 일정"
  ],
  "localHeading": "당진에서 아이와 소아치과 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 당진에서 소아치과 상담을 준비하며 아이의 등하원과 보호자 근무 시간을 조정한다면 첫 상담에서 무엇을 확인할지 미리 문의하세요. 진료를 혼나는 날로 설명하기보다 치아가 어떻게 맞물리는지 함께 보는 시간이라고 알려 주세요. 치료·점검 횟수와 시기는 아이 상태에 따라 달라집니다.",
  "related": [
    {
      "title": "아이의 치아를 이해하는 소아치과 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "교정 결정 전 확인하는 질문과 후회 가이드",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "앞니가 거꾸로 물리는 아이의 검사 시점",
      "href": "/concerns/child-front-crossbite-wait-for-permanent-teeth"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 성장기 치열과 교합 관리(2024 개정)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition.pdf"
    },
    {
      "title": "미국치과의사협회 ADA · Thumbsucking",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/thumbsucking"
    },
    {
      "title": "미국소아과학회 AAP · Baby Pacifiers & Thumb Sucking",
      "href": "https://www.healthychildren.org/English/ages-stages/baby/crying-colic/Pages/Pacifiers-and-Thumb-Sucking.aspx"
    }
  ],
  "updated": "2026-10-26",
  "publishedAt": "2026-10-26T09:00:00+09:00"
},
{
  "slug": "implant-immediate-placement-same-day-crown-expectations",
  "title": "이를 빼는 날 바로 임플란트와 치아까지 된다는데, 기다려서 하는 것과 어떻게 다른가요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "임플란트",
  "concern": "이를 비워 두는 건 두렵고, 너무 서둘러 심는 것도 불안해요",
  "description": "아산에서 발치 당일 임플란트와 치아 연결을 고민할 때 즉시 식립·임시 보철·최종 보철의 차이, 가능한 조건과 수술 중 계획 변경, 기다리는 동안의 생활 준비를 살펴봅니다.",
  "situation": "아산에서 임플란트 상담을 준비하며 당일 치아까지 가능하다는 설명을 들었습니다. 빈자리를 보이며 출근하기는 어렵지만, 뼈가 아물기도 전에 심어도 되는지 걱정됩니다.",
  "answer": "이를 빼는 날 임플란트를 심는 것, 그 위에 임시 치아를 연결하는 것, 최종 치아로 편하게 씹는 것은 서로 다른 단계입니다. 조건에 맞으면 일부 단계를 같은 날 진행할 수 있지만, 검사와 수술 당시 뼈·잇몸·초기 고정 상태에 따라 계획을 바꾸기도 합니다.",
  "checks": [
    "문제가 된 자연치아를 보존하기 어려운 이유와 발치 필요성",
    "치아 주변 뼈·잇몸과 염증, 임플란트를 안정적으로 고정할 자리",
    "당일 연결하는 치아가 임시인지 최종인지, 실제 씹는 힘을 허용하는지",
    "즉시 식립이나 임시 치아 연결이 어려워질 때의 대체 계획"
  ],
  "choices": [
    {
      "condition": "발치 후 심을 자리와 초기 고정 등 조건이 적절한 경우",
      "option": "즉시 식립과 조기 임시 보철을 함께 검토할 수 있습니다.",
      "limit": "당일 연결 여부와 식사 범위는 별도 판단이며 최종 보철 완료를 뜻하지 않습니다."
    },
    {
      "condition": "심을 수는 있지만 바로 힘을 받기 어려운 경우",
      "option": "임플란트를 심고 치유를 기다린 뒤 보철을 연결하는 계획을 논의합니다.",
      "limit": "빈자리의 임시 대안도 수술 부위 보호와 함께 설계해야 합니다."
    },
    {
      "condition": "발치 부위의 뼈·연조직이나 다른 위험요인 때문에 기다릴 필요가 있는 경우",
      "option": "발치 후 관리·필요한 재건과 추후 식립 시점을 단계적으로 정합니다.",
      "limit": "기다리는 기간과 추가 처치는 개인별로 달라지며 방문 수를 미리 보장할 수 없습니다."
    }
  ],
  "unknown": "사진이나 당일 가능이라는 문구만으로 식립 날짜, 임시 치아의 형태, 최종 보철 시점과 전체 비용을 결정할 수 없습니다.",
  "prepare": [
    "기존 영상과 발치를 권유받은 이유",
    "복용약·전신질환·흡연·이갈이 관련 정보",
    "앞니 노출, 식사, 출근에서 가장 걱정되는 상황",
    "첫 계획이 바뀔 때 가능한 추가 방문과 임시 보철 질문"
  ],
  "localHeading": "아산에서 당일 임플란트를 알아보고 계신다면",
  "localAdvice": "실제 진료 장소는 천안 불당동입니다. 아산에서 오실 때는 당일 가능한 단계와 검사만 진행하는 경우를 예약 전에 구분해 확인해 주세요. 통원 횟수만 줄이기보다 수술 뒤 점검·임시 치아 조정까지 가능한 일정을 함께 의논하는 편이 좋습니다.",
  "related": [
    {
      "title": "임플란트 치료 과정과 선택 기준",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 치료 전 확인할 고민",
      "href": "/guide/regret/implant"
    },
    {
      "title": "발치하면서 뼈이식을 권유받았다면",
      "href": "/concerns/bone-graft-at-extraction-before-implant-decision"
    },
    {
      "title": "아산에서 방문을 준비할 때",
      "href": "/area/asan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "ITI · 즉시 식립·즉시 보철의 환자 선택과 대체 계획, 2023 합의",
      "href": "https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/selection-criteria-for-immediate-implant-placement-and-immediate-loading-for-single-tooth-replacement-in-the-maxillary-esthetic-zone/2305"
    },
    {
      "title": "ADI · 임플란트에 씹는 힘을 연결하는 시점과 조건",
      "href": "https://www.adi.org.uk/resources/before_surgery_implant_planning_timing_of_loading"
    },
    {
      "title": "FDA · 임플란트 구조·치유·위험요인과 정기 관리",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    }
  ],
  "updated": "2026-10-27",
  "publishedAt": "2026-10-27T09:00:00+09:00"
},
{
  "slug": "orthodontic-braces-nickel-allergy-worry",
  "title": "금속 알레르기가 있는데 교정장치를 해도 될까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "치아교정",
  "concern": "귀걸이에도 피부가 뒤집히는데, 입안에 장치를 붙여도 될지 무서워요",
  "description": "예산에서 금속 알레르기 때문에 치아교정을 망설일 때 병력과 패치 검사, 브라켓·철사별 재료 확인, 대체 장치의 조건과 증상이 생겼을 때의 연락 계획을 살펴봅니다.",
  "situation": "예산에서 치아교정을 알아보는데 귀걸이나 시계에 닿은 피부가 가렵고 붉어졌던 기억이 떠오릅니다. 장치를 붙인 뒤 문제가 생기면 전부 떼고 치료를 포기해야 할까 봐 망설여집니다.",
  "answer": "피부에 금속 알레르기 반응이 있었다고 치아교정을 모두 할 수 없는 것은 아닙니다. 그렇다고 입안에서는 무조건 괜찮다고 보장할 수도 없습니다. 반응했던 물질과 증상을 확인하고, 브라켓뿐 아니라 철사와 부속 장치까지 실제 제품의 성분을 살펴 치료에 맞는 재료를 선택해야 합니다.",
  "checks": [
    "어떤 물건에 닿은 뒤 어디에 어떤 증상이 생겼는지와 지속 시간",
    "니켈 등 원인 물질이 확인된 검사 기록과 과거 치료 내용",
    "브라켓·철사·부속 장치·유지장치에 사용할 실제 제품의 재료",
    "피부과 평가가 필요한지와 장치 부착 후 이상 증상 연락 계획"
  ],
  "choices": [
    {
      "condition": "피부 반응 경험은 있지만 원인 물질이 확인되지 않은 경우",
      "option": "병력과 증상 기록을 바탕으로 상담하고 필요한 검사를 의논합니다.",
      "limit": "금속 알레르기라는 표현만으로 특정 장치의 적합성을 확정하지 않습니다."
    },
    {
      "condition": "니켈 등 특정 성분에 알레르기가 확인된 경우",
      "option": "해당 성분을 고려한 부품별 대안과 교정 목표에 맞는 구성을 검토합니다.",
      "limit": "세라믹이나 투명이라는 이름만으로 전체 구성의 안전을 보장하지 않습니다."
    },
    {
      "condition": "장치 부착 뒤 입술·점막 등의 이상이 지속되거나 번지는 경우",
      "option": "치료팀에 빨리 연락해 자극·염증·재료 반응 등 원인을 확인합니다.",
      "limit": "직접 장치를 떼거나 약으로 반응을 가린 채 참지 말고, 호흡곤란 등 급한 증상은 응급 평가를 받습니다."
    }
  ],
  "unknown": "귀걸이에 반응했다는 사실이나 장치의 색상만으로 원인 성분, 구강 반응 여부, 패치 검사 필요성과 적합한 교정 방식을 판단할 수 없습니다.",
  "prepare": [
    "과거 피부 반응의 사진·시기와 사용했던 물건 정보",
    "이미 받은 패치 검사 결과지나 진료 기록",
    "금속 이외 약물·고무·접착 재료 등에 대한 반응 경험",
    "원하는 교정 목표와 재료 확인·재평가를 위해 가능한 방문 일정"
  ],
  "localHeading": "예산에서 금속 알레르기와 치아교정을 함께 상담하신다면",
  "localAdvice": "실제 진료 장소는 천안 불당동입니다. 예산에서 오시기 전 알레르기 병력이나 검사 결과가 있다는 점을 알려 주세요. 재료 확인이나 피부과 평가가 먼저 필요한지 상담하고, 장치를 붙인 뒤 불편이 생겼을 때 연락 방법과 내원 기준을 미리 정하면 이동 부담을 줄이는 데 도움이 됩니다.",
  "related": [
    {
      "title": "치아교정의 검사와 장치 선택",
      "href": "/guide/orthodontics"
    },
    {
      "title": "치아교정 전후의 고민과 확인사항",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "교정 철사가 볼을 찌르는 경우",
      "href": "/concerns/orthodontic-wire-poking-cheek-before-visit"
    },
    {
      "title": "예산에서 방문 준비하기",
      "href": "/area/yesan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 니켈 알레르기의 평가와 교정 재료 선택",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/NICKEL-ALLERGY-IN-ORTHODONTICS-2024.pdf"
    },
    {
      "title": "영국피부과학회 BAD · 접촉피부염과 패치 검사, 2025년 6월",
      "href": "https://www.bad.org.uk/pils/contact-dermatitis"
    },
    {
      "title": "NHS · 갑작스러운 부종·호흡곤란 등 중증 알레르기 응급 신호",
      "href": "https://www.nhs.uk/conditions/anaphylaxis/"
    }
  ],
  "updated": "2026-10-27",
  "publishedAt": "2026-10-27T09:00:00+09:00"
},
{
  "slug": "oral-piercing-teeth-gums-worry",
  "title": "혀 피어싱 뒤 치아가 닿고 잇몸이 내려가는 것 같아요. 빼야 할까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "잇몸·치아 손상",
  "concern": "내 선택 때문에 치아를 상하게 한 걸까요",
  "description": "홍성에서 혀 피어싱의 반복 접촉과 잇몸 변화를 걱정하는 분을 위해 손상 평가, 장신구 제거 상담과 감염 시 진료의 우선순위를 설명합니다.",
  "situation": "홍성에서 생활하며 혀 피어싱을 유지하고 있습니다. 말할 때 아래 앞니에 닿는 느낌이 잦고 잇몸선도 달라 보입니다. 피어싱을 포기하기는 아쉽지만 치아가 더 상할까 봐 걱정됩니다.",
  "answer": "구강 피어싱의 반복 접촉은 치아와 잇몸을 손상시킬 수 있어 현재 접촉 부위와 시림·깨짐·잇몸 변화를 진찰받는 것이 좋습니다. 제거를 포함한 자극 중단 방법을 상담하되 감염이나 심한 부기가 의심될 때는 혼자 억지로 빼지 말고 의료진에게 먼저 확인하세요.",
  "checks": [
    "피어싱 시술·교체 시기와 치아에 닿는 상황, 새 시림이나 깨짐을 정리합니다.",
    "잇몸선 변화와 치아 표면·수복물, 접촉 부위의 상처·염증을 함께 확인합니다.",
    "감염 의심 증상과 장신구가 조직에 파묻히거나 느슨해진 상황이 있는지 전달합니다."
  ],
  "choices": [
    {
      "condition": "장신구가 치아·잇몸에 반복해서 닿는다면",
      "option": "손상 여부를 진찰하고 제거를 포함한 자극 중단과 필요한 치아·잇몸 관리를 상담합니다.",
      "limit": "재질이나 길이만 바꾼다고 손상 위험이 없어지는 것은 아닙니다."
    },
    {
      "condition": "치아가 깨지거나 잇몸이 내려간 것으로 확인되면",
      "option": "남은 조직의 상태와 불편에 맞춰 치료·관찰 계획을 세웁니다.",
      "limit": "장신구 제거만으로 손상이 모두 원래대로 회복된다고 보장할 수 없습니다."
    },
    {
      "condition": "부기·심한 통증·고름·발열 등 감염이 의심되면",
      "option": "지체하지 말고 의료기관에 연락해 진료와 장신구 처리 방법을 안내받습니다.",
      "limit": "숨쉬기·침 삼키기가 어렵거나 혀·목이 빠르게 붓는다면 119 또는 응급실이 우선입니다."
    }
  ],
  "unknown": "사진이나 피어싱 유무만으로 잇몸 퇴축의 원인을 확정할 수 없습니다. 감염이 의심되거나 장신구가 박힌 상태에서는 집에서 잡아당기거나 도구로 자르지 말고 진료를 받으세요.",
  "prepare": [
    "피어싱과 증상의 시작 시기, 교체한 적이 있는지",
    "평소 찍어 둔 사진·이전 치과 기록이 있다면 준비",
    "복용약·알레르기·건강 이력과 식사·말하기 때의 불편"
  ],
  "localHeading": "홍성에서 피어싱 관련 잇몸·치아 손상을 상담한다면",
  "localAdvice": "홍성에서 잇몸·치아 손상 상담을 위해 서울비디치과에 방문하신다면 실제 진료 장소는 천안 불당동입니다. 예약 때 혀 피어싱, 반복 접촉과 잇몸 변화, 부기 여부를 알려 진료 가능 범위와 준비를 확인하세요. 감염이 의심되거나 빠르게 붓는 상태라면 장거리 방문일까지 기다리지 말고 가까운 의료기관에서 우선 평가받으세요.",
  "related": [
    {
      "title": "잇몸 치료를 결정할 때 확인할 점",
      "href": "/guide/regret/gum"
    },
    {
      "title": "구강내과 진료 과정 알아보기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "홍성에서 방문 전 준비",
      "href": "/area/hongseong#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 구강 피어싱과 장신구의 위험, 2025 정책",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_intraoralpiercing25.pdf"
    },
    {
      "title": "미국치과의사협회 ADA · 구강 피어싱과 치아·잇몸 손상",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/oral-piercings"
    },
    {
      "title": "NHS · 피어싱 감염 신호와 장신구 제거 시 주의",
      "href": "https://www.nhs.uk/conditions/infected-piercings/"
    }
  ],
  "updated": "2026-10-27",
  "publishedAt": "2026-10-27T09:00:00+09:00"
},
{
  "slug": "child-first-permanent-molar-extraction-timing",
  "title": "아이 첫 영구치 어금니를 빼자는데, 평생 쓸 이를 지금 빼도 되나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "어린이 영구치",
  "concern": "돌이킬 수 없는 결정을 너무 빨리 하는 걸까요",
  "description": "천안에서 아이 첫 영구치 어금니의 발치를 권유받은 보호자를 위해 보존 가능성, 반복 치료 부담과 발치 시기, 다음 어금니 발육·교정 평가를 구분합니다.",
  "situation": "천안에서 초등학생 아이의 첫 영구치 어금니 치료를 상담하다 발치 권유를 들었습니다. 채우거나 씌워서 더 쓸 수는 없는지, 지금 빼면 빈자리가 어떻게 되는지, 늦추면 기회를 놓치는지 걱정됩니다.",
  "answer": "첫 영구치 어금니의 발치 여부는 나이만으로 결정하지 않습니다. 현재 치아를 유지할 가능성과 통증·감염·반복 치료 부담, 다음 영구치의 발육과 맞물림을 함께 평가합니다. 급한 증상이 없다면 소아치과 진료와 교정 평가를 연결해 보존·계획 발치의 이유와 시기를 설명받으세요.",
  "checks": [
    "발치 권유를 받은 정확한 치아와 진단, 남은 치아 구조·증상·기존 치료를 확인합니다.",
    "오래 유지하는 치료와 다음 평가까지 치아를 안정시키는 치료를 구분해 설명받습니다.",
    "다음 큰어금니의 발육·방향, 다른 영구치와 전체 맞물림, 교정 평가 필요성을 확인합니다."
  ],
  "choices": [
    {
      "condition": "현재 치아를 보존하며 기능을 유지할 가능성이 있다면",
      "option": "손상에 맞는 수복·보호와 통증 관리, 정기 재평가 계획을 검토합니다.",
      "limit": "유지 기간이나 앞으로 필요한 치료 횟수를 일률적으로 보장할 수는 없습니다."
    },
    {
      "condition": "장기 유지가 어렵지만 급한 증상은 조절할 수 있다면",
      "option": "치아를 안정시키며 소아치과·교정 평가를 통해 계획 발치 여부와 시기를 정합니다.",
      "limit": "단순히 특정 나이가 될 때까지 치료 없이 기다리는 뜻은 아닙니다."
    },
    {
      "condition": "심한 통증·감염 등 즉시 해결할 문제가 있다면",
      "option": "현재 증상을 우선 평가하고 필요한 처치와 이후 치열 계획을 연결합니다.",
      "limit": "이상적인 시기만 기다리느라 아픈 치아를 방치하지 않습니다."
    }
  ],
  "unknown": "색이나 사진만으로 발치 필요성을 정할 수 없으며, 발치 뒤 다음 어금니가 반드시 빈자리를 완전히 채우거나 교정이 필요 없어지는 것은 아닙니다. 건강한 다른 어금니의 추가 발치도 각 치아와 맞물림의 근거를 따로 확인해야 합니다.",
  "prepare": [
    "기존 영상·진료기록과 발치를 권유받은 치아 위치·이유",
    "통증·부기·반복 수복의 시기, 아이가 힘들어했던 치료 과정",
    "발치 전 교정 상담 여부와 보호자 동행·학교 일정에 관한 질문"
  ],
  "localHeading": "천안에서 어린이 영구치 발치 결정을 상담한다면",
  "localAdvice": "천안에서 어린이 영구치 상담을 준비할 때 서울비디치과의 실제 진료 장소는 불당동입니다. 예약 때 일반 충치 상담이 아니라 첫 영구치 어금니의 보존·발치 시기 상담임을 전하고, 기존 자료의 전달 방법과 소아치과·교정 평가의 가능 범위를 확인하세요. 아이 수업과 보호자 일정에 맞추되 첫날 발치가 확정된 일정으로 생각하지 않는 편이 좋습니다.",
  "related": [
    {
      "title": "소아치과 진료 과정 알아보기",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "치아교정 전 확인할 기준",
      "href": "/guide/orthodontics"
    },
    {
      "title": "새 어금니가 누렇고 부서지는 원인을 확인할 때",
      "href": "/concerns/child-new-molar-yellow-and-crumbling"
    },
    {
      "title": "천안에서 방문 전 준비",
      "href": "/area/cheonan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "영국 왕립외과학회 RCS · 어린이 첫 영구치 어금니 발치 지침, 2023",
      "href": "https://www.rcseng.ac.uk/-/media/fds/guidance-for-the-extraction-of-first-permanent-molars-in-children.pdf"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 어린이 어금니의 보호·발치와 장기 관리",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/molar-incisor-hypomineralisation-children"
    },
    {
      "title": "Wirral Community NHS · 손상된 어린이 영구치의 치료 선택",
      "href": "https://www.wchc.nhs.uk/resources/molar-incisor-hypomineralisationmih-in-children/"
    }
  ],
  "updated": "2026-10-27",
  "publishedAt": "2026-10-27T09:00:00+09:00"
},
{
  "slug": "impacted-upper-canine-exposure-orthodontic-traction",
  "title": "아이 송곳니가 잇몸 속에 누워 있다는데, 수술로 꺼내 교정해야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "치아교정",
  "concern": "아이 송곳니를 수술로 드러내고 끌어내자는데, 기다릴 수는 없을까요?",
  "description": "이미 매복된 위 송곳니를 진단받은 아이와 보호자를 위해 노출 수술과 교정 견인의 차이, 관찰·발치 등 대안, 주변 치아 위험과 통원 계획을 설명합니다.",
  "situation": "당진에서 아이의 치아교정 상담을 받다가 위 송곳니가 잇몸 속에 누워 있다는 말을 들었습니다. 작은 사슬을 붙여 끌어낸다니 아이는 겁을 먹고, 부모는 좀 더 일찍 알아봤어야 했나 자책하게 됩니다. 아프지도 않은 이를 수술해야 하는 이유와 오래 다닐 일정이 함께 걱정됩니다.",
  "answer": "매복 송곳니라고 모두 같은 수술을 받는 것은 아닙니다. 치아의 위치·이동 경로·주변 뿌리 상태·공간과 아이의 협조 가능성을 살펴 관찰, 노출 후 견인, 매복치 제거 등 선택지를 비교합니다. 노출 수술은 치아를 한 번에 정상 자리로 빼내는 일이 아니라, 이후 교정으로 움직일 수 있도록 준비하는 단계입니다.",
  "checks": [
    "송곳니가 어느 쪽에 얼마나 깊이 있고 주변 앞니 뿌리와 어떤 관계인지",
    "주변 치아 손상이나 병변이 이미 있는지, 관찰할 경우 무엇을 확인할지",
    "치아가 나올 공간과 이동 경로, 수술·교정의 순서가 어떻게 되는지"
  ],
  "choices": [
    {
      "condition": "견인 가능한 위치와 경로가 있고 공간을 마련할 수 있는 경우",
      "option": "노출 수술과 교정 견인을 연결하는 계획을 상담합니다.",
      "limit": "치아가 뼈와 붙어 움직이지 않거나 장치 문제가 생기면 계획을 바꿀 수 있습니다."
    },
    {
      "condition": "현재 문제를 일으키지 않고 관찰이 가능한 경우",
      "option": "정해진 검사와 재평가를 포함한 관찰을 논의합니다.",
      "limit": "아프지 않다는 사실만으로 주변 뿌리 손상 가능성을 배제하지는 못합니다."
    },
    {
      "condition": "위치가 매우 불리하거나 다른 치아에 문제를 일으키는 경우",
      "option": "매복치 제거 및 이후 빈자리·유치 관리 계획을 함께 비교합니다.",
      "limit": "매복치만 제거하면 모든 치료가 끝나는 것은 아니며 아이의 성장 상태도 고려합니다."
    }
  ],
  "unknown": "사진 한 장이나 나이만으로 견인 성공 여부, 필요한 마취, 전체 치료 기간을 확정할 수 없습니다. 수술을 맡는 진료와 교정 진료가 같은 계획을 공유하는지도 확인해야 합니다.",
  "prepare": [
    "기존 엑스레이·판독 또는 치료계획 자료와 촬영 날짜",
    "유치가 빠진 시기, 이전 발치·교정 여부, 아이가 가장 두려워하는 점",
    "등하교·보호자 근무·당진 출발 통원 일정과 계획 변경 시 연락 방법"
  ],
  "localHeading": "당진에서 매복 송곳니 치아교정을 상담하신다면",
  "localAdvice": "실제 진료 장소는 천안 불당동입니다. 당진에서 오실 때는 기존 영상과 설명받은 치료 순서를 먼저 전달하고, 첫 상담에 필요한 검사·수술 담당 진료와의 연계 여부를 확인해 주세요. 수술 날과 교정 조정 날이 같은 날인지, 긴급한 장치 문제는 어디로 연락하는지도 미리 정하면 보호자 일정에 도움이 됩니다.",
  "related": [
    {
      "title": "치아교정 장치·과정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "치아교정의 장단점과 주의사항",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "치아교정 진료 안내",
      "href": "/treatments/orthodontics"
    },
    {
      "title": "당진에서 방문하는 분을 위한 진료 안내",
      "href": "/area/dangjin"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회(BOS) — 매복 송곳니의 치료 선택지",
      "href": "https://bos.org.uk/wp-content/uploads/2022/03/British-Orthodontic-Society-ImpactedCanninesJune2019.pdf"
    },
    {
      "title": "리버풀 대학병원 NHS — 매복 위 송곳니 노출 수술",
      "href": "https://www.uhliverpool.nhs.uk/patients-and-visitors/patient-leaflets/uncovering-impacted-upper-canine-teeth-pif-9458-v2pdf"
    },
    {
      "title": "글로스터셔 병원 NHS — 매복 송곳니 노출과 후속 교정",
      "href": "https://www.gloshospitals.nhs.uk/your-visit/patient-information-leaflets/exposure-of-impacted-upper-canine-eye-tooth/"
    }
  ],
  "updated": "2026-10-28",
  "publishedAt": "2026-10-29T09:00:00+09:00"
},
{
  "slug": "implant-overdenture-removable-or-fixed-expectations",
  "title": "임플란트 두 개로 틀니를 고정한다는데, 이제 빼지 않고 써도 되나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "임플란트 틀니",
  "concern": "임플란트에 틀니를 고정하면, 매일 빼는 생활도 끝나는 줄 알았어요.",
  "description": "임플란트에 연결하는 탈착식 틀니와 고정성 보철의 차이, 두 개라는 숫자의 적용 범위, 매일의 위생관리와 고정장치 교체·조정 가능성을 살펴봅니다.",
  "situation": "서산에서 쓰던 틀니가 자꾸 들려 임플란트 두 개에 연결하는 치료를 알아보고 있습니다. 고정한다는 설명에 이제 매일 빼지 않아도 되는 줄 알았는데, 청소할 때 분리해야 한다니 다른 치료를 이해한 것은 아닌지 혼란스럽습니다. 수술과 통원 부담을 감수한 뒤 기대가 어긋날까 걱정됩니다.",
  "answer": "임플란트 틀니 중 오버덴처는 임플란트의 연결장치에 틀니가 걸리도록 하면서 환자분이 직접 분리할 수 있게 만든 보철입니다. 빠지지 않게 잡아 주는 것과 환자분이 빼지 않는 고정성 보철은 다릅니다. 두 개라는 숫자만으로 형태·씹는 능력·위생관리 방법이 결정되지는 않으므로 계획서에서 탈착 여부를 먼저 확인해야 합니다.",
  "checks": [
    "제안받은 보철을 환자분이 매일 분리하는지, 진료실에서만 분리하는지",
    "위턱·아래턱 중 어디를 치료하며 임플란트와 잇몸이 각각 어떻게 힘을 받는지",
    "손으로 탈착·청소가 가능한지, 연결 부품 마모와 틀니 조정은 어떻게 관리하는지"
  ],
  "choices": [
    {
      "condition": "탈착식 오버덴처가 구강 상태와 관리 능력에 맞는 경우",
      "option": "임플란트 연결장치로 유지력을 보완하고 직접 분리해 청소하는 계획을 검토합니다.",
      "limit": "야간·일상 관리가 계속 필요하고 연결 부품과 틀니가 마모될 수 있습니다."
    },
    {
      "condition": "환자분이 직접 빼지 않는 보철을 원하는 경우",
      "option": "고정성 보철이 가능한지와 필요한 조건을 별도로 상담합니다.",
      "limit": "수술·보철 구조가 달라질 수 있고 고정성도 아래 공간과 임플란트 주변을 청소해야 합니다."
    },
    {
      "condition": "수술이나 장기 관리 부담이 큰 경우",
      "option": "현재 틀니의 조정·재제작 등 수술 외 대안도 비교합니다.",
      "limit": "어떤 방법이 불편을 얼마나 줄일지는 틀니와 잇몸 상태를 확인해야 알 수 있습니다."
    }
  ],
  "unknown": "“임플란트 두 개”라는 말만으로 모든 분께 적절한 수, 위턱 적용 여부, 당일 사용 가능 여부나 총비용을 판단할 수 없습니다. 검사 결과와 최종 보철 설계, 유지관리 범위를 함께 확인해야 합니다.",
  "prepare": [
    "현재 사용하는 틀니, 이전 치료계획서와 사용 중인 연결 부품 정보가 있다면 그 자료",
    "가장 불편한 음식·말하기 상황, 틀니를 빼고 끼울 때 손 사용의 어려움",
    "서산에서의 방문 가능 일정, 복용약·전신질환 정보와 돌봄을 도울 분의 참여 가능 여부"
  ],
  "localHeading": "서산에서 임플란트 틀니를 비교하신다면",
  "localAdvice": "실제 진료 장소는 천안 불당동입니다. 서산에서 오실 때는 기존 틀니를 가져오고, 상담에서는 수술 횟수뿐 아니라 완성 후 탈착 연습·정기 관리·부품 교체 시 방문 계획까지 확인해 주세요. “빼는 틀니인지”와 “누가 어떤 부위를 청소하는지”를 먼저 맞춰야 이동과 치료 부담을 현실적으로 비교할 수 있습니다.",
  "related": [
    {
      "title": "틀니 종류와 임플란트 틀니 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "틀니와 임플란트 선택 기준 비교",
      "href": "/guide/compare/denture-vs-implant"
    },
    {
      "title": "틀니 진료 안내",
      "href": "/treatments/denture"
    },
    {
      "title": "서산에서 방문하는 분을 위한 진료 안내",
      "href": "/area/seosan"
    }
  ],
  "sources": [
    {
      "title": "리즈 교육병원 NHS — 탈착식 오버덴처와 고정성 보철·유지관리",
      "href": "https://www.leedsth.nhs.uk/patients/resources/dental-implants/"
    },
    {
      "title": "ITI 2023 합의 — 임플란트 틀니의 환자 중심 선택과 아래턱 임플란트 수",
      "href": "https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/treatment-effect-of-implant-supported-fixed-complete-dentures-and-implant-overdentures-on-patient-reported-outcomes/2301"
    },
    {
      "title": "케임브리지 대학병원 NHS — 임플란트 치료 전 평가와 장기 관리",
      "href": "https://www.cuh.nhs.uk/patient-information/dental-implants-in-restorative-dentistry/"
    },
    {
      "title": "NHS — 틀니의 사용·청소·야간 관리",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    }
  ],
  "updated": "2026-10-28",
  "publishedAt": "2026-10-29T09:00:00+09:00"
},
{
  "slug": "blood-pressure-medicine-gum-overgrowth",
  "title": "혈압약을 먹은 뒤 잇몸이 치아를 덮어요. 약을 끊어야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "잇몸 증식",
  "concern": "혈압을 지키려다 잇몸이 상한 걸까요",
  "description": "아산에서 혈압약 복용 뒤 잇몸이 커져 걱정하는 분을 위해 약물 관련 잇몸 증식의 평가, 임의 중단을 피해야 하는 이유, 처방의와 치과의 협력 과정을 설명합니다.",
  "situation": "아산에서 혈압약을 꾸준히 복용하고 있습니다. 어느 순간부터 앞니 사이 잇몸이 두꺼워지고 양치할 때 피도 나서 웃을 때 입을 가리게 됩니다. 약을 계속 먹으면 더 커질까 걱정되지만 끊었다가 혈압이 오를까 봐 이러지도 저러지도 못하겠습니다.",
  "answer": "일부 혈압약은 잇몸이 커지는 데 관여할 수 있지만, 약 이름과 복용 시기만으로 원인을 확정할 수는 없습니다. 혈압약을 스스로 끊거나 줄이지 말고 치과에서 잇몸 상태를 확인한 뒤 처방한 의사와 약 조정 가능성을 상의하세요. 염증 관리와 약물 검토를 함께 진행할 수 있습니다.",
  "checks": [
    "약 이름·용량·복용 시작과 변경 시점, 잇몸 변화의 순서를 정리합니다.",
    "잇몸이 커진 범위, 출혈·통증, 치태·치석과 치아 주변 조직 상태를 평가합니다.",
    "양치·식사에 미치는 영향과 처방의에게 전달할 소견, 재평가 시기를 확인합니다."
  ],
  "choices": [
    {
      "condition": "약물 관련 가능성이 있고 잇몸 염증이 함께 있다면",
      "option": "맞춤 구강 관리와 필요한 치석 제거·잇몸 치료를 하며 약물 관련성을 검토합니다.",
      "limit": "약 탓으로만 보거나 양치 부족만으로 설명하지 않습니다."
    },
    {
      "condition": "잇몸이 양치나 식사를 방해하고 약 조정 검토가 필요하다면",
      "option": "치과 소견을 바탕으로 처방의가 혈압과 다른 질환을 고려해 약 변경 가능성을 판단합니다.",
      "limit": "모든 환자분에게 대체약이 적절한 것은 아니며 임의 중단·감량은 하지 않습니다."
    },
    {
      "condition": "초기 관리 뒤에도 큰 잇몸이 기능을 방해한다면",
      "option": "추가 잇몸 치료나 수술·전문 진료가 필요한지 평가합니다.",
      "limit": "치료 뒤 재발 가능성과 유지 관리를 함께 설명받아야 합니다."
    }
  ],
  "unknown": "일부 칼슘통로차단제는 잇몸 증식과 관련될 수 있지만 모든 혈압약이나 모든 잇몸 부기가 같은 원인은 아닙니다. 복용약 사진만으로 진단하거나 약을 끊어 반응을 시험하지 마세요.",
  "prepare": [
    "처방전·약 봉투 또는 약 이름과 용량이 보이는 사진, 함께 먹는 약 목록",
    "잇몸 변화가 시작된 시기와 이전 사진, 출혈·식사·양치 불편",
    "평소 혈압 기록이 있다면 준비하고 처방 병원과 다음 진료일 확인"
  ],
  "localHeading": "아산에서 잇몸 증식과 혈압약을 함께 상담하려면",
  "localAdvice": "아산에서 잇몸 증식 상담으로 서울비디치과를 방문하신다면 실제 진료 장소는 천안 불당동입니다. 약 봉투와 잇몸 변화 기록을 준비하고 예약 때 처방 병원 진료일을 알려 주세요. 치과 평가와 약물 검토에 필요한 방문을 조율하되 당일 약 변경이나 잇몸 수술을 전제로 일정을 잡지는 마세요.",
  "related": [
    {
      "title": "잇몸 치료를 결정할 때 확인할 점",
      "href": "/guide/regret/gum"
    },
    {
      "title": "잇몸 수술의 과정과 확인할 점",
      "href": "/treatments/gum-surgery"
    },
    {
      "title": "아산에서 방문 전 준비",
      "href": "/area/asan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "SDCEP · 약물 관련 잇몸 증식의 평가와 관리",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/managing-disease/other-periodontal-conditions/drug-influenced-gingival-enlargement/"
    },
    {
      "title": "NHS · 암로디핀 복용과 임의 중단 주의, 2026년 검토",
      "href": "https://www.nhs.uk/medicines/amlodipine/"
    },
    {
      "title": "영국 공공 구강건강 지침 · 치주질환과 약물 관리, 2025년 개정",
      "href": "https://www.gov.uk/government/publications/delivering-better-oral-health-an-evidence-based-toolkit-for-prevention/chapter-5-periodontal-diseases"
    }
  ],
  "updated": "2026-10-28",
  "publishedAt": "2026-10-29T09:00:00+09:00"
},
{
  "slug": "retained-root-tip-after-tooth-extraction",
  "title": "이를 뺐는데 뿌리 끝이 조금 남았대요. 다시 수술해 모두 빼야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "발치 후 잔존 치근",
  "concern": "힘들게 뽑았는데 치료가 덜 끝난 걸까요",
  "description": "천안에서 발치 후 뿌리 끝이 남았다는 설명을 듣고 걱정하는 분을 위해 잔존 치근의 위치·증상·제거 위험을 확인하고 추가 제거와 관찰을 논의하는 순서를 설명합니다.",
  "situation": "천안에서 어금니를 뺀 뒤 뿌리 끝이 조금 남았다는 말을 들었습니다. 당장은 지켜보자는데 치료가 덜 된 것 같아 마음이 놓이지 않습니다. 다시 잇몸을 열어야 할까 겁나고, 나중에 더 큰 수술이 되기 전에 지금 없애야 하는지도 고민됩니다.",
  "answer": "뿌리가 남았다는 사실만으로 즉시 재수술 여부를 정하지는 않습니다. 어떤 뿌리가 어디에 얼마나 남았는지, 감염이나 다른 병변이 있는지, 제거할 때 신경·상악동 등 주변 구조에 줄 위험은 어떤지 확인해야 합니다. 관찰을 선택하더라도 이유와 추적 계획, 조기 진료 신호를 설명받으세요.",
  "checks": [
    "발치한 치아와 날짜, 남은 조각의 위치·범위 및 현재 통증·부기의 경과를 확인합니다.",
    "발치 전후 영상과 진료 기록을 바탕으로 남긴 이유와 주변 구조의 관계를 살핍니다.",
    "추가 제거·전문 진료·관찰의 이득과 위험, 추후 보철 계획을 함께 검토합니다."
  ],
  "choices": [
    {
      "condition": "남은 뿌리 주변의 감염이나 병변 등 제거 필요성이 확인되면",
      "option": "현재 문제를 다루면서 추가 제거의 방법·시기와 적절한 진료 기관을 정합니다.",
      "limit": "통증의 원인이 반드시 남은 뿌리라고 단정하지 않고 발치 부위 전체를 평가합니다."
    },
    {
      "condition": "제거 위험이 크고 관찰이 적절하다고 평가되면",
      "option": "남은 부위와 판단 이유를 기록하고 재평가 시점·변화 시 연락 방법을 확인합니다.",
      "limit": "아프지 않다는 이유만으로 모든 잔존 치근을 계속 두어도 된다고 보장할 수는 없습니다."
    },
    {
      "condition": "이후 임플란트나 다른 보철 치료를 계획한다면",
      "option": "해당 부위의 상태와 보철 계획을 연결해 치근을 언제 어떻게 다룰지 평가합니다.",
      "limit": "뿌리가 있다는 사실만으로 임플란트 불가능이나 당일 제거·식립을 확정하지 않습니다."
    }
  ],
  "unknown": "이 안내는 일반 발치 뒤 남은 치근 조각에 관한 것입니다. 신경 손상 위험을 줄이려고 미리 계획하는 사랑니 치관절제술과 같은 상황으로 보지 않습니다. 사진이나 혀끝에 느껴지는 감촉만으로 뿌리 잔존과 제거 필요성을 판단하지 마세요.",
  "prepare": [
    "발치 날짜·치아 위치와 발치 전후 영상, 진료 기록이나 의뢰서가 있다면 준비",
    "통증·부기·출혈의 변화와 복용약, 알레르기 및 건강 이력",
    "추후 임플란트·틀니 등 계획과 다시 진료받을 수 있는 일정"
  ],
  "localHeading": "천안에서 발치 후 잔존 치근을 상담한다면",
  "localAdvice": "천안에서 발치 후 잔존 치근 상담으로 서울비디치과를 방문하신다면 진료 장소는 불당동입니다. 예약할 때 발치 날짜와 남은 뿌리 설명, 현재 통증·부기를 알려 주세요. 기존 영상의 전달 방법과 필요한 진료 범위를 확인하되 심해지는 통증·부기·고름 등은 기록 준비가 끝날 때까지 기다리지 말고 먼저 진료를 요청하세요.",
  "related": [
    {
      "title": "치과에서 진단과 치료 계획을 비교할 때",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "치과 치료가 두려울 때 진정 치료 상담",
      "href": "/treatments/sedation"
    },
    {
      "title": "계획된 사랑니 치관절제술은 어떤 경우인가요",
      "href": "/concerns/wisdom-tooth-coronectomy-leaving-roots"
    },
    {
      "title": "천안 불당동 방문 전 준비",
      "href": "/area/cheonan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "AAOMS · 사랑니 발치 중 남은 치근 조각의 위험 평가와 관찰 (2026년 9월 갱신)",
      "href": "https://myoms.org/what-we-do/wisdom-teeth-management/potential-complications-of-wisdom-teeth-extractions/"
    },
    {
      "title": "Newcastle Hospitals NHS · 일반 치아의 외과적 제거와 합병증",
      "href": "https://www.newcastle-hospitals.nhs.uk/resources/surgical-removal-of-teeth/"
    },
    {
      "title": "University Hospitals of Liverpool NHS · 치아와 치근의 외과적 제거 안내",
      "href": "https://www.uhliverpool.nhs.uk/patients-and-visitors/patient-leaflets/surgical-removal-teeth-or-roots-pif-833pdf"
    },
    {
      "title": "NCBI Bookshelf 수록 임상 종설 · 잔존 치근의 제거 적응증과 위험 평가",
      "href": "https://www.ncbi.nlm.nih.gov/books/NBK589696/"
    }
  ],
  "updated": "2026-10-28",
  "publishedAt": "2026-10-29T09:00:00+09:00"
},
{
  "slug": "calcified-root-canal-referral-worry",
  "title": "신경관이 너무 좁아 치료가 어렵대요. 뚫다가 치아가 망가질까 봐 무서워요.",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "석회화된 신경관 치료",
  "concern": "더 찾아보는 것과 멈추는 것 중 무엇이 치아를 지키는 길일까요",
  "description": "홍성에서 신경관이 좁거나 잘 보이지 않아 의뢰를 권유받은 분을 위해 치료가 필요한 이유, 석회화된 신경관을 찾을 때의 위험 평가와 전문 진료 준비를 설명합니다.",
  "situation": "홍성에서 신경치료를 받으려는데 신경관이 너무 좁아 찾기 어렵다는 말을 들었습니다. 다른 곳으로 가 보라니 치아가 심하게 망가진 것 같고, 계속 뚫다가 뿌리에 구멍이 나지 않을지 걱정됩니다. 멀리 다시 다녀야 하는 시간과 비용도 부담됩니다.",
  "answer": "신경관이 좁다는 것은 치료의 난도를 높일 수 있지만, 그 사실만으로 발치나 치료 실패가 정해지는 것은 아닙니다. 먼저 신경치료가 필요한 진단과 치아를 보존할 조건을 확인하고, 기존 영상·시도한 범위·남은 치아를 바탕으로 접근 방법과 의뢰 시점을 정합니다. 위험이 커질 때 멈추고 재평가하는 것도 치료 계획의 일부입니다.",
  "checks": [
    "어느 치아의 어떤 신경관이 좁은지와 신경치료를 권한 진단을 확인합니다.",
    "과거 외상·치료 기록, 기존 영상과 이미 접근한 위치·범위를 함께 검토합니다.",
    "추가 영상이나 전문 진료의 목적, 기다리는 동안의 치아 보호와 연락 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "신경관은 좁지만 현재 신경치료가 필요한 질환이 확인되지 않았다면",
      "option": "치아 상태에 맞는 관찰과 추적 진료 계획을 논의합니다.",
      "limit": "안 아프다는 이유만으로 치료가 필요 없다고 스스로 판단하지 않습니다."
    },
    {
      "condition": "치료가 필요하고 신경관의 위치와 안전한 접근 가능성을 평가할 수 있다면",
      "option": "확대·조명과 필요한 영상 등을 활용한 치료 또는 전문 진료 의뢰를 계획합니다.",
      "limit": "장비가 있다는 사실만으로 모든 신경관을 찾거나 치아를 보존한다고 보장할 수 없습니다."
    },
    {
      "condition": "이미 시도했지만 계속 진행할 때 손상 위험이 커진다면",
      "option": "현재 접근 범위를 기록하고 추가 시도와 의뢰, 다른 치료의 이득·위험을 다시 비교합니다.",
      "limit": "이 글로 수술이나 발치 여부를 결정하지 않고 치아 전체의 상태를 확인합니다."
    }
  ],
  "unknown": "엑스레이에서 신경관이 잘 보이지 않는 것과 실제로 통로가 전혀 없는 것은 같지 않을 수 있습니다. 반대로 희미한 통로가 보인다고 안전하게 치료할 수 있다는 보장도 아닙니다. 석회화라는 설명만으로 감염 여부나 원인을 정하지 않습니다.",
  "prepare": [
    "치아 위치, 치료를 시작한 날짜와 중단·의뢰를 권한 이유",
    "기존 엑스레이·CT 원본, 의뢰서와 치료 진행 기록의 전달 가능 여부",
    "통증·부기 경과, 복용약·건강 이력과 다시 방문할 수 있는 일정"
  ],
  "localHeading": "홍성에서 석회화된 신경관 치료 상담을 준비한다면",
  "localAdvice": "홍성에서 석회화된 신경관 치료 때문에 서울비디치과 상담을 계획하신다면 실제 진료 장소는 천안 불당동입니다. 예약할 때 치료한 치아와 진행 범위를 알려 기존 영상 전달과 평가 일정을 확인하세요. 방문 당일 치료 가능 여부나 횟수는 미리 확정하지 않으며, 통증·부기가 심해지면 먼 예약일까지 참지 말고 먼저 진료 가능한 치과에 연락하세요.",
  "related": [
    {
      "title": "신경치료 과정과 치아 보존 상담",
      "href": "/guide/root-canal"
    },
    {
      "title": "진단과 치료 계획을 비교할 때",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "최근 엑스레이를 찍었는데 CT를 다시 권할 때",
      "href": "/concerns/dental-ct-after-recent-panoramic-xray"
    },
    {
      "title": "홍성에서 천안 불당동 방문 준비",
      "href": "/area/hongseong#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "AAE · 신경치료 난도 평가와 의뢰 기준",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2022/01/CaseDifficultyAssessmentFormFINAL2022.pdf"
    },
    {
      "title": "AAE·AAOMR · CBCT 사용 공동 입장문 2025 개정 (2026년 게재)",
      "href": "https://www.sciencedirect.com/science/article/pii/S0099239925005849"
    },
    {
      "title": "AAE · 현미경과 확대 장비의 역할",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2020/04/UseOfMicroscopes_PositionStatement_v2.pdf"
    },
    {
      "title": "ESE · 외상 후 신경관 폐쇄와 근관치료 판단",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/iej.13543"
    },
    {
      "title": "AAE · 신경치료의 목적과 치료 뒤 치아 보호",
      "href": "https://www.aae.org/patients/root-canal-treatment/what-is-a-root-canal/"
    },
    {
      "title": "NHS · 치성 농양과 긴급 진료가 필요한 변화",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-10-30",
  "publishedAt": "2026-10-30T09:00:00+09:00"
},
{
  "slug": "onlay-or-full-crown-for-damaged-molar",
  "title": "크라운 대신 일부만 덮는 온레이를 권해요. 덜 씌워도 버틸까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "온레이와 크라운 선택",
  "concern": "치아를 덜 깎고 싶은데 나중에 다시 깨질까 봐 걱정돼요",
  "description": "예산에서 손상된 어금니에 온레이 또는 크라운을 권유받은 분을 위해 덮는 범위의 차이, 남은 치아와 씹는 힘의 평가, 치료 후 관리와 계획 변경 질문을 설명합니다.",
  "situation": "예산에서 오래된 어금니 충전물을 교체하려는데 크라운 대신 씹는 면을 덮는 온레이를 권합니다. 치아를 덜 깎는다는 말은 좋지만, 일부만 붙였다가 깨져 결국 크라운을 또 하게 될까 걱정됩니다. 다른 곳에서는 전체를 씌우자고 해 더 헷갈립니다.",
  "answer": "온레이는 손상된 부분을 채우면서 약해진 씹는 면을 덮는 수복물이며, 치아 전체를 둘러싸는 크라운과 범위가 다릅니다. 부분적으로 덮는다는 사실만으로 부족한 치료는 아닙니다. 남은 치아의 양과 상태, 균열·충치 범위, 맞물림과 수복 조건에 맞게 어느 부위를 보호할지 판단해야 합니다.",
  "checks": [
    "기존 충전물과 충치를 평가한 뒤 남길 수 있는 치아 벽과 보호할 씹는 면을 확인합니다.",
    "균열 의심 소견, 치수 상태와 신경치료 여부, 씹을 때 힘이 걸리는 관계를 살핍니다.",
    "온레이·직접 충전·크라운을 비교한 이유와 치료 중 계획 변경 조건을 확인합니다."
  ],
  "choices": [
    {
      "condition": "충전만으로 기능을 회복하기에 적절한 손상이라면",
      "option": "직접 충전 등 더 단순한 수복 방법이 가능한지 검토합니다.",
      "limit": "작은 치료가 가능하다는 것은 크기만 보고 결정하지 않으며 남은 치아 상태를 함께 봅니다."
    },
    {
      "condition": "일부 치아 벽을 보존하면서 약한 씹는 면의 보호가 필요하다면",
      "option": "온레이 등 부분 덮개 수복을 검토합니다.",
      "limit": "온레이가 모든 어금니에 적합하거나 깨짐·탈락·충치를 막는다고 보장하지 않습니다."
    },
    {
      "condition": "손상 범위가 커 다른 설계가 더 적절하다고 판단되면",
      "option": "크라운 등을 포함한 수복 계획과 남길 수 있는 치아를 비교합니다.",
      "limit": "전체를 씌운다고 치수·충치·파절 문제가 모두 해결되는 것은 아닙니다."
    }
  ],
  "unknown": "온레이·오버레이 같은 명칭만으로 실제로 어느 면을 덮는지 알기는 어렵습니다. 사진과 진찰·영상에서 확인한 치아 상태를 바탕으로 본인의 설계를 설명받으세요. 온라인 사진만으로 특정 재료나 형태를 선택할 수는 없습니다.",
  "prepare": [
    "현재 불편이 생기는 음식·상황과 기존 충전물·신경치료 이력",
    "받은 치료 계획과 영상이 있다면 전달 가능 여부",
    "이갈이·이악물기 설명을 들은 적이 있는지, 비용과 재방문 일정의 부담"
  ],
  "localHeading": "예산에서 온레이와 크라운 선택을 상담한다면",
  "localAdvice": "예산에서 온레이와 크라운 선택을 상담하려 서울비디치과를 방문하신다면 실제 진료 장소는 천안 불당동입니다. 기존 치료 계획과 씹을 때 불편을 알려 평가 일정을 확인하세요. 제작 방식에 따라 방문이 나뉠 수 있으므로 당일 완성이나 정해진 횟수를 전제하지 말고, 임시 수복 중 문제가 생겼을 때 연락할 방법도 함께 정하세요.",
  "related": [
    {
      "title": "인레이와 크라운의 차이 비교",
      "href": "/guide/compare/inlay-vs-crown"
    },
    {
      "title": "레진 충전과 인레이를 비교할 때",
      "href": "/guide/compare/resin-vs-inlay"
    },
    {
      "title": "크라운을 결정하기 전 확인할 질문",
      "href": "/guide/regret/crown"
    },
    {
      "title": "예산에서 천안 불당동 방문 준비",
      "href": "/area/yesan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "University of Bristol · 인레이·온레이의 구조와 치료 과정",
      "href": "https://www.bristol.ac.uk/dental/treatment/patient-information/inlays-and-onlays/"
    },
    {
      "title": "Leeds Teaching Hospitals NHS · 크라운의 적응과 대안 (2025년 검토)",
      "href": "https://www.leedsth.nhs.uk/patients/resources/crowns/"
    },
    {
      "title": "NHSBSA · 인레이·온레이의 정의와 대안 설명",
      "href": "https://www.nhsbsa.nhs.uk/sites/default/files/2021-04/Article_2_Inlays_And_Onlays_Guidance_Final_V4.pdf"
    },
    {
      "title": "British Endodontic Society · 신경치료 치아의 수복과 교두 보호",
      "href": "https://britishendodonticsociety.org.uk/_userfiles/pages/files/a4_bes_guidelines_2022_hyperlinked_final.pdf"
    },
    {
      "title": "NHS · 깨지거나 금 간 치아의 평가",
      "href": "https://www.nhs.uk/conditions/chipped-broken-or-cracked-tooth/"
    }
  ],
  "updated": "2026-10-30",
  "publishedAt": "2026-10-30T09:00:00+09:00"
},
{
  "slug": "child-supernumerary-tooth-removal-timing",
  "title": "아이 앞니 사이에 과잉치가 숨어 있대요. 안 아파도 지금 빼야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "아이 과잉치 제거 시기",
  "concern": "가만히 있는 치아를 건드렸다 영구치까지 다치면 어떡하죠",
  "description": "당진에서 아이의 앞니 사이 과잉치 제거를 고민하는 보호자를 위해 통증 유무보다 중요한 위치·영구치 발육·제거 위험, 관찰과 수술 시기를 비교하는 질문을 정리합니다.",
  "situation": "당진에서 아이 치과 검진을 받다가 앞니 사이 잇몸 속에 치아가 하나 더 있다는 말을 들었습니다. 아이는 아프다고 하지 않는데 수술 이야기가 나와 겁이 납니다. 지금 빼야 한다는 설명과 조금 기다리자는 설명 사이에서, 어느 쪽을 택해도 아이에게 미안할 것 같습니다.",
  "answer": "과잉치는 정상 치아 수보다 더 생긴 치아이며, 앞니 사이의 정중과잉치는 영구치가 나오는 길과 위치에 영향을 줄 수 있습니다. 통증이 없다는 이유만으로 방치하거나 발견 즉시 모두 제거하지는 않습니다. 과잉치의 위치·방향, 주변 영구치의 발육, 현재 생긴 문제와 수술 위험을 함께 보고 제거 시기 또는 관찰 계획을 정해야 합니다.",
  "checks": [
    "영상에서 과잉치와 정상 영구치를 구분하고 위치·방향·개수, 가까운 치아와의 관계를 확인합니다.",
    "영구치가 나오는 길에 실제 방해가 되는지, 주변 치아 손상이나 병변이 있는지 살핍니다.",
    "지금 제거할 이득과 위험, 기다린다면 재평가할 시점과 계획을 바꿀 기준을 설명받습니다."
  ],
  "choices": [
    {
      "condition": "영구치 맹출 방해나 주변 치아 영향 등 치료 필요성이 확인되면",
      "option": "소아치과·구강외과·교정 진료를 연결해 제거 시기와 이후 맹출 관찰을 계획합니다.",
      "limit": "제거 뒤 영구치가 저절로 나올지와 추가 교정 필요성을 모두 보장할 수는 없습니다."
    },
    {
      "condition": "당장 제거할 이득보다 주변 발육 치아 손상 위험 등 고려할 점이 크다면",
      "option": "개별 상태에 맞춰 관찰의 이유, 다음 검사 시점과 확인할 변화를 정합니다.",
      "limit": "통증이 생길 때까지 기다리는 방식으로 관찰을 대신하지 않습니다."
    },
    {
      "condition": "아이의 불안이나 협조 어려움 때문에 치료 환경이 고민이라면",
      "option": "치료 범위와 건강 상태를 바탕으로 행동 조절·마취 방법·진료 기관을 함께 검토합니다.",
      "limit": "과잉치가 있다는 이유만으로 전신마취가 필수이거나 간단한 당일 발치가 가능하다고 단정하지 않습니다."
    }
  ],
  "unknown": "이 글은 검사를 통해 과잉치가 확인된 뒤 제거 시기를 상담하는 상황을 다룹니다. 영구치가 늦게 나온다는 사실만으로 과잉치를 진단할 수 없으며, 유치 단계의 과잉치와 영구치 단계의 정중과잉치는 같은 기준으로 판단하지 않습니다.",
  "prepare": [
    "기존 영상과 판독·의뢰 내용, 유치가 빠진 시기 및 앞니가 나오는 순서",
    "아이의 복용약·질환·알레르기, 이전 치과 치료와 마취 경험",
    "학교 일정, 보호자 동행 가능일, 수술 뒤 연락 및 가까운 진료 기관 확인"
  ],
  "localHeading": "당진에서 아이 과잉치 제거 시기를 상담한다면",
  "localAdvice": "당진에서 서울비디치과의 과잉치 상담을 계획한다면 실제 진료 장소는 천안 불당동입니다. 예약할 때 아이 나이와 발견 위치, 기존 영상 및 의뢰 내용을 알려 필요한 진료 범위를 먼저 확인해 주세요. 상담·검사와 제거가 같은 날 가능한지는 미리 확정할 수 없으며, 이동과 학교 일정뿐 아니라 이후 관찰 방문까지 함께 계획하는 편이 좋습니다.",
  "related": [
    {
      "title": "아이 치과 진료를 준비할 때",
      "href": "/treatments/pediatric"
    },
    {
      "title": "아이 교정의 목적과 시기 살펴보기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "유치가 빠졌는데 영구치가 늦게 나올 때",
      "href": "/concerns/permanent-front-tooth-not-coming-after-baby-tooth"
    },
    {
      "title": "당진에서 천안 불당동 방문 준비",
      "href": "/area/dangjin#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "AAPD · 소아 구강외과 진료와 과잉치 제거 시기 (2025 개정)",
      "href": "https://www.aapd.org/media/Policies_Guidelines/BP_OralSurgery.pdf"
    },
    {
      "title": "AAPD · 발육 중인 치열과 과잉치의 평가 (2024 개정)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition25.pdf"
    },
    {
      "title": "University College Cork 치과대학 · 과잉치와 제거 위험 안내",
      "href": "https://www.ucc.ie/en/media/academic/dentalschool/patientinfoleaflets/SupernumeraryTeeth.pdf"
    },
    {
      "title": "AAP·AAPD · 소아 진정치료 전 평가와 안전 관리 (2025 재확인)",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/monitoring-and-management-of-pediatric-patients-before-during-and-after-sedation-for-diagnostic-and-therapeutic-procedures/"
    }
  ],
  "updated": "2026-10-30",
  "publishedAt": "2026-10-30T09:00:00+09:00"
},
{
  "slug": "child-palatal-expander-turning-anxiety",
  "title": "아이 입천장을 넓히는 장치를 하자는데, 나사를 돌려도 괜찮나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "아이 구개 확장장치 관리",
  "concern": "매일 제 손으로 아이를 아프게 하는 것 같아 겁나요",
  "description": "서산에서 아이의 구개 확장장치를 준비하는 보호자를 위해 치료 목적, 처방된 활성화 일정 확인, 불편감과 문제 신호, 기록·위생·유지 기간에 관한 질문을 정리합니다.",
  "situation": "서산에서 아이 교정 상담을 받다가 입천장에 장치를 붙이고 집에서 나사를 돌려야 한다는 설명을 들었습니다. 잘못 돌리면 치아나 턱이 다칠까 겁이 납니다. 아이가 아프다고 할 때 계속해야 하는지, 하루 놓치면 더 돌려야 하는지도 걱정입니다.",
  "answer": "구개 확장장치는 윗턱의 폭과 맞물림 등을 평가한 뒤 필요한 경우 사용하는 교정장치입니다. 장치 종류와 활성화 계획은 아이마다 다릅니다. 담당 의료진에게 직접 방법을 배우고 지정된 일정만 따라야 하며, 통증·흔들림·조작 실수나 누락이 있으면 임의로 추가하거나 반대로 돌리지 말고 먼저 연락해 다음 지시를 확인하세요.",
  "checks": [
    "확장하려는 문제가 윗턱 폭인지 치아 배열인지, 이번 단계의 목표와 이후 교정 계획을 확인합니다.",
    "장치 종류, 담당자가 지정한 활성화 일정·종료 기준, 보호자 교육과 기록 방법을 확인합니다.",
    "심한 통증·상처·헐거움이 생길 때의 대응과 연락처, 다음 점검 일정을 준비합니다."
  ],
  "choices": [
    {
      "condition": "진단상 확장이 필요하고 집에서 활성화하는 장치가 계획되었다면",
      "option": "진료실에서 보호자가 방법을 확인한 뒤 개별 처방에 따라 기록하며 진행합니다.",
      "limit": "온라인의 횟수나 다른 아이의 일정을 그대로 적용하지 않습니다."
    },
    {
      "condition": "나사를 잘못 돌렸거나 한 번 돌렸는지 확실하지 않다면",
      "option": "확실히 기록된 마지막 활성화와 현재 상태를 알려 의료진에게 다음 행동을 확인합니다.",
      "limit": "빠진 분량을 만회하려고 더 돌리거나 반대로 돌려 스스로 수정하지 않습니다."
    },
    {
      "condition": "심한 통증·장치 흔들림·상처 또는 먹기 어려움이 생기면",
      "option": "추가 활성화를 멈추고 담당 치과에 연락해 장치와 입안 상태를 평가받습니다.",
      "limit": "불편하다는 사실만으로 치료 실패를 확정하거나 정상 적응이라고 참게 하지 않습니다."
    }
  ],
  "unknown": "여기서는 성장기 아이에게 처방된 구개 확장장치의 보호자 관리 부담을 다룹니다. 성인의 확장 치료, 수술 또는 골격 고정 장치는 같은 방식으로 설명할 수 없습니다. 확장장치가 모든 부정교합이나 코골이의 해답이라는 뜻도 아닙니다.",
  "prepare": [
    "아이의 교정 진단과 장치 이름, 받은 설명서·활성화 기록 및 점검 일정",
    "아이의 통증·발음·식사 변화, 장치 흔들림이나 상처가 생긴 시점",
    "실제 돌볼 보호자와 대체 보호자, 이동 가능일 및 문제 발생 시 연락 방법"
  ],
  "localHeading": "서산에서 아이 구개 확장장치 관리를 상담한다면",
  "localAdvice": "서산에서 서울비디치과의 구개 확장장치 상담을 계획한다면 진료 장소는 천안 불당동입니다. 예약 전에 장치 진단·관리 상담의 범위와 기존 기록 전달 방법을 확인해 주세요. 현재 다른 치과에서 치료 중이라면 활성화 횟수와 일정을 임의로 바꾸지 말고 담당 진료팀의 지시를 우선 확인하세요. 통증이나 파손이 있으면 다음 장거리 방문일만 기다리지 말고 먼저 연락해야 합니다.",
  "related": [
    {
      "title": "교정 계획과 장치 선택을 이해하기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 전 생활 부담과 관리 계획 점검",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "아이 앞니가 거꾸로 물릴 때의 평가",
      "href": "/concerns/child-front-crossbite-wait-for-permanent-teeth"
    },
    {
      "title": "서산에서 천안 불당동 방문 준비",
      "href": "/area/seosan#visit-preparation"
    }
  ],
  "sources": [
    {
      "title": "미국교정학회 AAO · 구개 확장장치의 목적·단계·불편감",
      "href": "https://aaoinfo.org/whats-trending/palatal-expander/"
    },
    {
      "title": "영국교정학회 BOS · 급속 상악 확장장치와 문제 발생 시 연락 안내",
      "href": "https://bos.org.uk/wp-content/uploads/2022/03/British-Orthodontic-Society-RMEJune2019.pdf"
    },
    {
      "title": "Nationwide Children’s Hospital · 확장장치의 위생·음식·기록 관리",
      "href": "https://www.nationwidechildrens.org/family-resources-education/health-wellness-and-safety-resources/helping-hands/dental-wearing-a-palatal-expander"
    },
    {
      "title": "AAPD · 성장기 치열·교차교합의 진단과 치료 계획 (2024 개정)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition25.pdf"
    }
  ],
  "updated": "2026-10-30",
  "publishedAt": "2026-10-30T09:00:00+09:00"
},
{
  "slug": "cold-sore-before-dental-appointment",
  "title": "입술에 물집이 생겼는데 내일 치과 예약이 있어요. 말하지 않고 가도 될까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "입술 물집",
  "concern": "예약을 또 미뤄야 할까요",
  "description": "천안에서 입술 물집이 생긴 채 치과 예약을 앞둔 분을 위해 일반 진료와 긴급 진료의 구분, 미리 알릴 내용과 재예약 기준을 정리합니다.",
  "situation": "천안에서 어렵게 치과 예약 시간을 냈는데 입술 가장자리가 따끔거리며 물집이 생겼습니다. 말하면 진료를 못 받을까 봐 가리고 방문할지 고민합니다.",
  "answer": "입술에 새 물집이 생겼다면 출발 전에 치과에 알리세요. 구순포진이 의심되는 동안 일반 진료는 회복 뒤로 조정할 수 있지만, 심한 치통·부기·외상 등 긴급한 문제까지 혼자 참아서는 안 됩니다. 입술 상태와 치과 증상을 함께 설명해 필요한 진료 방법과 시점을 안내받으세요.",
  "checks": [
    "입술이 따끔거리기 시작한 때, 물집·진물·딱지 등 현재 모습과 과거 비슷한 일이 있었는지 전달합니다.",
    "예약된 치료와 별도로 심한 치통, 커지는 부기, 외상, 출혈이 있는지 구분합니다.",
    "면역을 억제하는 치료, 현재 복용약, 입안 전체의 통증이나 수분 섭취 어려움도 알려주세요."
  ],
  "choices": [
    {
      "condition": "정기 검진이나 미룰 수 있는 치료라면",
      "option": "치과와 상의해 입술 병변이 회복된 뒤로 일정을 조정할 수 있습니다.",
      "limit": "딱지나 패치가 있다는 이유만으로 감염 위험이 없어졌다고 판단하지 않습니다."
    },
    {
      "condition": "치통·부기·외상으로 빠른 진료가 필요하다면",
      "option": "물집을 미리 알린 뒤 긴급도를 평가받고 가능한 진료 경로를 안내받습니다.",
      "limit": "물집이 있다는 이유로 응급 문제를 방치하거나 아무 말 없이 방문하지 않습니다."
    },
    {
      "condition": "처음 생겼거나 평소와 다른 병변이라면",
      "option": "구순포진인지 다른 입술·구강 질환인지 의료진에게 확인합니다.",
      "limit": "사진과 검색 결과만으로 약을 골라 오래 사용하지 않습니다."
    }
  ],
  "unknown": "모든 입술 상처가 구순포진은 아닙니다. 예약 변경 필요성, 치료 재개 시점과 약 사용은 병변·치과 문제·건강 상태에 따라 확인해야 합니다. 심한 호흡·삼킴 곤란이나 빠르게 퍼지는 부기는 예약 조정보다 119 또는 응급실의 도움이 우선입니다.",
  "prepare": [
    "물집이 처음 느껴진 날짜와 현재 변화",
    "예약한 진료 내용과 치통·부기 등 별도 증상",
    "복용약·알레르기·면역 관련 치료와 사용한 연고 이름"
  ],
  "localHeading": "천안에서 입술 물집 때문에 예약이 고민된다면",
  "localAdvice": "천안 불당동의 서울비디치과로 출발하기 전에 입술 물집 상태와 예약된 치료를 함께 알려주세요. 당일 방문 가능 여부를 먼저 확인하면 헛걸음을 줄일 수 있습니다. 응급 증상이 있다면 특정 병원의 예약을 기다리지 말고 즉시 도움받을 수 있는 곳으로 연결받으세요.",
  "related": [
    {
      "title": "구강내과 증상 상담 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "응급 치과 진료를 준비할 때",
      "href": "/guide/inside-out/emergency"
    },
    {
      "title": "오래 낫지 않는 입안 상처",
      "href": "/concerns/mouth-ulcer-same-spot-over-three-weeks"
    }
  ],
  "sources": [
    {
      "title": "NHS · 구순포진의 경과·전파 예방과 진료가 필요한 경우",
      "href": "https://www.nhs.uk/conditions/cold-sores/"
    },
    {
      "title": "Leeds Community Healthcare NHS · 구순포진과 일반·긴급 치과 진료",
      "href": "https://leedscommunityhealthcare.nhs.uk/our-services-a-z/dental/"
    },
    {
      "title": "Oral Health Foundation · 입술 물집 관리와 약 사용 상담",
      "href": "https://www.dentalhealth.org/cold-sores"
    }
  ],
  "updated": "2026-10-31",
  "publishedAt": "2026-10-31T09:00:00+09:00"
},
{
  "slug": "jaw-cyst-found-on-xray-without-pain",
  "title": "엑스레이에서 턱뼈에 물혹이 보인대요. 아프지도 않은데 수술해야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "턱뼈 낭종",
  "concern": "검사 결과가 무서워요",
  "description": "아산에서 통증 없이 발견된 턱뼈 낭종 소견으로 상담을 준비할 때, 영상 소견과 진단의 차이, 치료 선택과 추적 관찰 질문을 정리합니다.",
  "situation": "아산에서 정기 치과 검사를 받다가 턱뼈에 물혹이 의심된다는 설명을 들었습니다. 아프지 않았는데 수술이나 조직검사 이야기가 나와 큰 병일까 두렵습니다.",
  "answer": "통증 없이 영상에서 발견되는 턱뼈 낭종도 있습니다. 다만 물혹이라는 설명만으로 종류와 치료를 확정하지 않고, 위치·크기·주변 치아와의 관계 및 필요한 추가 검사로 판단합니다. 바로 수술할지, 관련 치아 치료나 추가 평가 뒤 경과를 확인할지 그 조건과 조직검사·재진 계획을 확인하세요.",
  "checks": [
    "영상에서 의심하는 병변의 위치와 크기, 이전 영상과 비교한 변화가 있는지 확인합니다.",
    "주변 치아의 상태와 뿌리·신경 등 중요한 구조와의 관계를 평가합니다.",
    "영상상 추정 진단인지, 조직 검사 등으로 확인한 진단인지 구분하고 의뢰가 필요한지 묻습니다."
  ],
  "choices": [
    {
      "condition": "추가 평가나 관련 치아 치료 뒤 경과를 확인한다면",
      "option": "진찰·영상 재검 시점과 수술 등 다른 치료로 전환할 기준을 설명받습니다.",
      "limit": "모든 낭종을 관찰만 해도 된다는 뜻은 아니며, 통증이 없다는 이유로 방치하지 않습니다."
    },
    {
      "condition": "주변 치아의 감염과 관련된 병변으로 판단하면",
      "option": "원인 치아를 보존하는 치료나 다른 처치가 필요한지 함께 평가합니다.",
      "limit": "모든 턱뼈 낭종이 신경치료만으로 해결되는 것은 아닙니다."
    },
    {
      "condition": "제거나 크기 감소를 위한 수술이 필요하면",
      "option": "한 번에 제거할지 단계적으로 치료할지, 조직 검사와 추적 계획을 설명받습니다.",
      "limit": "종류·크기·위치에 따라 방법과 방문 부담이 달라집니다."
    }
  ],
  "unknown": "영상의 검은 부분만으로 인터넷 사진과 진단을 맞출 수는 없습니다. 주변 치아의 발치 여부, 신경 손상 위험, 재발 가능성과 치료 횟수는 개별 소견을 확인해야 합니다. 호흡·삼킴이 어렵거나 부기가 급히 퍼지면 예약일까지 기다리지 말고 응급 도움을 구하세요.",
  "prepare": [
    "검사 날짜가 표시된 영상과 판독·의뢰 자료",
    "예전에 같은 부위를 촬영하거나 치료받은 기록",
    "감각 변화·부기·통증의 시작 시점과 복용약 목록"
  ],
  "localHeading": "아산에서 턱뼈 낭종 상담을 위해 이동한다면",
  "localAdvice": "서울비디치과의 위치는 천안 불당동입니다. 아산에서 방문 전 영상에 턱뼈 낭종이 의심된다는 설명을 들었다고 알리고, 먼저 가능한 검사와 구강악안면외과 의뢰 필요성을 확인하세요. 자료 전달과 여러 차례 재진이 필요한 경우의 동선을 나누어 준비하면 좋습니다.",
  "related": [
    {
      "title": "구강 증상을 평가할 때",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "신경치료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "입안 조직검사가 두려울 때",
      "href": "/concerns/oral-biopsy-recommended-cancer-fear"
    }
  ],
  "sources": [
    {
      "title": "Calderdale and Huddersfield NHS · 턱뼈 낭종의 발견·증상·치료",
      "href": "https://www.cht.nhs.uk/services/clinical-services/oral-and-maxillofacial-surgery/patient-information"
    },
    {
      "title": "Royal Berkshire NHS · 치아 뿌리 끝 낭종의 치아 치료·영상 추적과 수술 판단",
      "href": "https://www.royalberkshire.nhs.uk/media/j2ldmlox/peri-apical-cyst_may26.pdf"
    },
    {
      "title": "Mersey and West Lancashire NHS · 낭종 수술 후 추적과 연락 기준",
      "href": "https://so.merseywestlancs.nhs.uk/leaflets/download/sthk-682ef331a8dce0.69773091"
    }
  ],
  "updated": "2026-10-31",
  "publishedAt": "2026-10-31T09:00:00+09:00"
},
{
  "slug": "missing-upper-lateral-incisors-space-closure-or-implant",
  "title": "아이 위옆앞니가 원래 없대요. 교정으로 틈을 닫을까요, 임플란트 자리를 남길까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "선천성 치아 결손",
  "concern": "서로 다른 계획이 고민이에요",
  "description": "홍성에서 아이의 선천성 위옆앞니 결손을 상담할 때, 교정 공간 폐쇄와 보철 공간 확보의 조건, 성장기 임시 치아와 장기 관리 계획을 정리합니다.",
  "situation": "홍성에서 아이 교정 검사를 받았는데 위옆앞니가 만들어지지 않았다고 합니다. 한 설명은 송곳니를 옮겨 틈을 닫자는 것이고, 다른 설명은 나중에 인공 치아를 넣을 자리를 남기자는 것이어서 혼란스럽습니다.",
  "answer": "선천적으로 없는 위옆앞니는 교정으로 공간을 닫거나, 공간을 정리해 보철로 대체하는 방향을 검토할 수 있습니다. 맞물림·얼굴과 치아의 형태·성장 상태에 따라 적합한 계획이 달라집니다. 임플란트 하나만 먼저 정하기보다 교정과 보철 담당자가 최종 치아 모습, 성장 중 임시 방법, 유지관리까지 연결해 설명하는지 확인하세요.",
  "checks": [
    "영상과 진찰로 치아가 선천적으로 없는지, 잇몸 속에 있는지 등 현재 상태를 확인합니다.",
    "없는 치아의 수, 남은 치아 크기·모양, 치아 중심과 맞물림 및 성장 상태를 함께 봅니다.",
    "공간을 닫거나 남길 때의 최종 목표와 추가 보철·유지장치·추적 계획을 비교합니다."
  ],
  "choices": [
    {
      "condition": "공간을 닫는 교정이 적합하다면",
      "option": "남은 치아를 이동하고 필요한 경우 모양·색 조정을 함께 검토합니다.",
      "limit": "치아를 옮기는 것만으로 모든 외형·맞물림 문제가 자동 해결되는 것은 아닙니다."
    },
    {
      "condition": "대체 치아를 위한 공간이 필요하다면",
      "option": "교정으로 공간과 치아 위치를 정리한 뒤 브리지 등 보철 방법과 시기를 계획합니다.",
      "limit": "성장기에는 임시 방법이 필요할 수 있으며 공간을 유지하는 관리가 중요합니다."
    },
    {
      "condition": "성장이 끝난 뒤 임플란트를 검토한다면",
      "option": "성장 상태와 뼈·잇몸·공간 조건을 다시 평가합니다.",
      "limit": "정해진 생일이 지났다는 이유만으로 모든 분에게 바로 심을 수 있다고 약속하지 않습니다."
    }
  ],
  "unknown": "교정 기간, 치아 모양 조정의 범위, 뼈이식 필요성과 보철 수명은 검사 전 확정할 수 없습니다. 가족 중 같은 결손이 있어도 같은 치료를 받아야 하는 것은 아닙니다. 남아 있는 유치가 있다면 전체 계획을 확인하기 전에 임의로 제거하지 마세요.",
  "prepare": [
    "이전 치과 영상과 교정 진단 자료",
    "결손이 확인된 치아와 현재 남아 있는 유치 정보",
    "아이의 가장 큰 불편과 통학·장거리 방문 일정"
  ],
  "localHeading": "홍성에서 선천성 치아 결손 상담을 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 홍성에서 선천성 치아 결손 상담을 위해 이동한다면 교정과 보철 계획을 함께 논의할 수 있는지 먼저 확인하세요. 검사, 교정 중 점검, 성장 후 보철 재평가의 방문을 나누어 예상하고 가까운 치과의 정기 검진도 이어가세요.",
  "related": [
    {
      "title": "치아교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "브리지와 임플란트 비교",
      "href": "/guide/compare/bridge-vs-implant"
    },
    {
      "title": "성인까지 남은 유치가 걱정될 때",
      "href": "/concerns/adult-baby-tooth-no-successor-keep-or-replace"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 선천성 치아 결손과 치료 선택",
      "href": "https://bos.org.uk/patients/my-missing-teeth/"
    },
    {
      "title": "UCLH Eastman Dental Hospital · 결손 치아의 교정·보철·성장기 관리",
      "href": "https://www.uclh.nhs.uk/our-services/find-service/dental-services/hypodontia-clinic"
    },
    {
      "title": "British Dental Journal · 결손된 위옆앞니의 보철 치료 결정",
      "href": "https://doi.org/10.1038/s41415-023-6330-7"
    }
  ],
  "updated": "2026-10-31",
  "publishedAt": "2026-10-31T09:00:00+09:00"
},
{
  "slug": "missing-crown-swallowed-or-inhaled",
  "title": "크라운이 사라지고 잠깐 사레가 들렸어요. 삼켰다면 그냥 기다려도 되나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "보철물 삼킴·흡인",
  "concern": "지금 어디로 가야 할까요",
  "description": "예산에서 크라운이나 작은 치과 보철물이 사라진 뒤 삼킴·흡인이 걱정되는 분을 위해 응급 신호, 의료진에게 알릴 정보와 평가 이후 관찰 기준을 정리합니다.",
  "situation": "예산에서 식사하던 중 크라운이 없어진 것을 알았고 잠깐 사레가 들렸습니다. 지금 숨은 쉬어지지만 어디로 갔는지 모르겠고, 다시 만드는 비용보다 몸 안에 남았을까 걱정됩니다.",
  "answer": "없어진 보철물이 소화관으로 넘어갔는지 기도로 들어갔는지는 느낌만으로 구분하지 마세요. 사레나 기침이 있었거나 위치가 불명확하다면 증상이 멎었어도 가까운 응급실 등 의료기관에서 신속히 위치 확인과 평가를 받으세요. 치과의 정보 회신을 기다리느라 평가를 늦추지 않습니다. 숨쉬기 어렵거나 말을 하기 힘든 상태는 119가 우선이며, 물이나 음식으로 밀어 넣고 기다려서는 안 됩니다.",
  "checks": [
    "없어진 물체가 크라운·나사·철사 등 무엇인지, 크기·모양·재료와 날카로운 부분 가능성을 전달합니다.",
    "사건 시각과 기침·사레·숨참·가슴 불편·삼킴 곤란 등 당시 및 현재 증상을 설명합니다.",
    "의료기관에서 물체의 위치와 필요한 검사·제거 또는 관찰 계획을 판단받고 귀가 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "호흡이 어렵거나 말하기 힘든 상태라면",
      "option": "즉시 119에 연락하고 응급 안내를 따릅니다.",
      "limit": "치과의 재제작 예약이나 먼 병원 이동보다 호흡 문제가 우선입니다."
    },
    {
      "condition": "사레·기침이 있었거나 위치를 알 수 없다면",
      "option": "증상이 멎었어도 가까운 응급실 등 의료기관에서 신속한 위치 확인과 평가를 받습니다.",
      "limit": "현재 기침이 멎었다고 흡인이 없었다고 확정하지 않습니다."
    },
    {
      "condition": "평가 뒤 소화관 통과를 관찰하기로 했다면",
      "option": "먹고 마시는 방법, 배출 확인, 재검 시점과 다시 진료받을 증상을 안내받습니다.",
      "limit": "관찰은 물체와 위치를 고려한 의료진의 결정이며 모든 보철물에 적용되지 않습니다."
    }
  ],
  "unknown": "물체가 작다는 이유만으로 안전을 보장할 수 없고, 삼킨 것 같다는 기억만으로 흡인을 배제할 수도 없습니다. 억지로 토하거나 완하제를 쓰고 음식으로 밀어내려 하지 마세요. 진료 전 음식·물 섭취는 즉시 연락한 의료진에게 확인하고, 응급 증상이 있으면 상담 답변을 기다리지 않습니다.",
  "prepare": [
    "없어진 보철물의 치료 병원·종류·재료 정보와 사진이 있다면 준비",
    "사건 시각, 기침·호흡·삼킴 상태의 변화",
    "현재 약·알레르기와 이미 받은 검사·의뢰 내용"
  ],
  "localHeading": "예산에서 보철물 삼킴·흡인이 걱정된다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있지만, 보철물 삼킴·흡인이 의심되고 호흡·삼킴 증상이 있다면 예산에서 먼 치과까지 직접 이동하는 것보다 가까운 응급 의료 도움을 먼저 받으세요. 평가 후 치과 처치가 필요한 단계에서 기존 보철 정보와 결과를 전달해 후속 일정을 잡을 수 있습니다.",
  "related": [
    {
      "title": "응급 치과 진료 가이드",
      "href": "/guide/inside-out/emergency"
    },
    {
      "title": "크라운 문제를 상담할 때",
      "href": "/guide/regret/crown"
    },
    {
      "title": "임시 크라운이 빠졌을 때",
      "href": "/concerns/temporary-crown-fell-out-before-next-visit"
    }
  ],
  "sources": [
    {
      "title": "Guy’s and St Thomas’ NHS · 치과 물체의 삼킴·흡인 평가와 귀가 후 경고 증상",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/swallowing-or-breathing-object-during-dental-treatment"
    },
    {
      "title": "NHS England · 치과 진료 중 사라진 물체의 위치 확인과 의뢰",
      "href": "https://www.england.nhs.uk/south/wp-content/uploads/sites/6/2019/11/dental-pag-pieces-issue-3-november2019.pdf"
    },
    {
      "title": "Dudley Group NHS · 이물 삼킴 평가 이후 관찰과 완하제 금지 안내",
      "href": "https://www.dgft.nhs.uk/pil/swallowed-foreign-bodies/"
    }
  ],
  "updated": "2026-10-31",
  "publishedAt": "2026-10-31T09:00:00+09:00"
},
{
  "slug": "hemodialysis-dental-extraction-scheduling",
  "title": "혈액투석을 받는데 이를 빼야 한대요. 투석하는 날에 치과도 가도 될까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "혈액투석 환자의 발치 일정과 약 조율",
  "concern": "이미 정해진 투석 일정 사이에 발치와 회복을 어떻게 배치해야 할지 걱정되는 상황",
  "description": "혈액투석 중 발치가 필요할 때 비투석일 예약, 투석실 약과 전체 복용약 공유, 신장팀 협의, 지혈·사후관리 연락 계획을 확인하는 순서를 정리합니다.",
  "situation": "당진에서 혈액투석을 받으며 일주일 일정을 맞추고 있는데 발치가 필요하다는 말을 들었습니다. 이동을 줄이려고 같은 날 예약해도 되는지 궁금합니다.",
  "answer": "계획된 치과 진료는 비투석일을 우선 고려하되, 발치 범위와 투석 중 사용하는 약, 출혈 이력과 몸 상태를 치과·신장 진료팀이 함께 확인해 일정을 정합니다. 특정 요일이나 ‘투석 다음날’이라는 이유만으로 안전이 보장되는 것은 아닙니다. 치과 예약을 맞추려고 투석이나 약을 스스로 취소하지 말고 필요한 조율을 요청하세요.",
  "checks": [
    "투석 요일·시간·기관과 최근 일정 변경을 치과에 알렸는지",
    "투석실에서 쓰는 주사약까지 포함한 현재 약목록이 있는지",
    "출혈이 오래 갔던 경험, 최근 입원·감염 등 상태 변화가 있는지",
    "필요한 자료와 협의 담당자, 발치 후 연락할 곳이 정해졌는지"
  ],
  "choices": [
    {
      "condition": "예정된 발치이고 급한 증상이 없다면",
      "option": "비투석일을 중심으로 가능한 시간을 찾고 신장팀 정보와 발치 계획을 대조해 날짜를 확정합니다.",
      "limit": "모든 투석 환자에게 같은 간격이나 요일이 맞는 것은 아닙니다. 검토 결과에 따라 일정과 진료 장소가 달라질 수 있습니다."
    },
    {
      "condition": "투석실 약이나 검사 정보가 분명하지 않다면",
      "option": "치과에서 필요한 내용을 적어 투석실에 전달하고, 의료진 간 확인 뒤 처치 범위를 결정하도록 요청합니다.",
      "limit": "약 이름을 추측하거나 ‘피를 묽게 하는 약은 안 먹는다’는 말로 투석 중 주사약까지 없다고 판단하지 않습니다."
    },
    {
      "condition": "붓기·발열·통증이 새로 심해진다면",
      "option": "미리 정한 요일만 기다리지 말고 현재 증상과 투석 상태를 알려 신속한 평가 경로를 안내받습니다.",
      "limit": "호흡이나 삼킴이 어렵거나 심한 출혈·전신 악화가 있으면 즉시 응급 도움을 받아야 합니다. 일정 조율 때문에 평가를 늦추지 않습니다."
    }
  ],
  "unknown": "투석 여부만으로 발치 가능성이나 출혈 정도, 적절한 진통제·항생제와 용량을 정할 수 없습니다. 신장 기능과 함께 복용하는 약, 현재 상태와 처치 범위를 확인해야 하며 이 글은 개인별 처방이나 투석 변경 지시가 아닙니다.",
  "prepare": [
    "투석기관·요일·시간과 담당 팀 연락 방법을 정리합니다.",
    "최근 처방전과 투석실 투여약을 확인할 자료를 가져옵니다.",
    "약 알레르기와 이전 발치 출혈, 최근 몸 상태 변화를 적습니다.",
    "귀가 이동·동행 가능 여부, 다음 투석 일정과 연락 가능한 시간을 공유합니다."
  ],
  "localHeading": "당진에서 투석과 치과 방문을 함께 계획한다면",
  "localAdvice": "당진에서 천안 불당동 서울비디치과로 이동을 고려한다면 투석 일정과 체력 부담을 예약 전에 알려 주세요. 먼저 자료 검토가 가능한지, 첫 방문이 상담·검사인지 발치까지 예정하는지 확인하고 이동 계획을 세우는 편이 좋습니다. 다른 지역에 분원이 있다는 뜻은 아니며, 상태에 따라 신장팀 협의나 다른 진료 환경이 필요할 수 있습니다.",
  "related": [
    {
      "title": "전신 건강과 함께 살펴보는 구강 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "피를 묽게 하는 약을 복용하면서 발치를 앞두었다면",
      "href": "/concerns/tooth-extraction-while-taking-blood-thinners"
    }
  ],
  "sources": [
    {
      "title": "미국신장재단 NKF — 구강건강과 신장질환(2026년 갱신)",
      "href": "https://www.kidney.org/kidney-topics/dental-health-and-kidney-disease-connection"
    },
    {
      "title": "SDCEP — 주사 항응고제와 치과 처치",
      "href": "https://companion.sdcep.org.uk/management-of-dental-patients-taking-anticoagulants-or-antiplatelet-drugs/treatment-recommendations/injectable-anticoagulants/"
    },
    {
      "title": "NHS — 항응고약 복용 중 수술·치과 진료의 주의사항",
      "href": "https://www.nhs.uk/medicines/anticoagulants/considerations/"
    },
    {
      "title": "Royal Devon NHS — 발치 후 출혈과 연락 기준(2026년 갱신)",
      "href": "https://www.royaldevon.nhs.uk/services/community-dental-service/emergency-dental-service/advice-on-managing-post-extraction-bleeding/"
    }
  ],
  "updated": "2026-11-01",
  "publishedAt": "2026-11-01T09:00:00+09:00"
},
{
  "slug": "child-tongue-tie-speech-surgery-decision",
  "title": "아이 혀가 짧아 발음이 안 좋다는데, 혀 밑의 띠를 자르면 좋아질까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "혀짧은띠와 아이의 발음·수술 결정",
  "concern": "발음 때문에 위축되는 아이를 보며 수술을 서둘러야 할지 언어평가를 먼저 받아야 할지 고민하는 상황",
  "description": "아이의 혀짧은띠와 발음 고민. 모양과 기능의 차이, 언어평가, 수술로 기대할 변화와 한계, 마취·회복과 이후 연습 계획을 나누어 확인합니다.",
  "situation": "서산에서 아이의 발음이 또렷하지 않아 상담하다가 혀 밑의 띠가 짧다는 말을 들었습니다. 수술하면 바로 좋아지는지, 더 기다리면 늦는지 걱정됩니다.",
  "answer": "혀 밑의 띠가 짧아 보인다는 사실만으로 발음 문제의 원인이나 수술 필요성을 정하지 않습니다. 실제 혀 움직임과 불편, 연령에 맞는 말소리 평가를 함께 확인하고, 수술을 권하기 전에 관련 경험이 있는 언어치료 전문가의 평가를 논의하는 것이 좋습니다. 움직임이 좋아져도 발음이 저절로 교정된다고 보장할 수는 없습니다.",
  "checks": [
    "어떤 말소리나 일상 동작이 어려운지 구체적으로 관찰됐는지",
    "혀의 모양뿐 아니라 실제 움직임 제한이 평가됐는지",
    "언어평가 결과와 치과·수술 진료의 목표가 연결돼 있는지",
    "수술 없이 가능한 도움과 수술 후에도 필요한 지원을 함께 설명받았는지"
  ],
  "choices": [
    {
      "condition": "발음이 걱정되지만 원인이 분명하지 않다면",
      "option": "아이의 말소리와 의사소통 발달을 평가하고 혀 움직임 제한이 그 어려움에 관련되는지 살펴봅니다.",
      "limit": "사진의 띠 길이만으로 수술을 정하거나, 모든 말·언어 문제를 혀짧은띠 하나로 설명하지 않습니다."
    },
    {
      "condition": "뚜렷한 기능 제한으로 수술을 검토한다면",
      "option": "어떤 동작을 개선하려는지, 기대 효과와 위험, 마취·회복 부담을 구체적으로 비교합니다.",
      "limit": "발음 개선의 정도를 미리 보장하기 어렵고 수술 후에도 언어치료나 연습이 필요할 수 있습니다."
    },
    {
      "condition": "당장 수술하지 않는 계획이라면",
      "option": "필요한 언어 지원과 관찰 목표, 다시 평가할 시점을 정하고 아이의 생활 불편을 살핍니다.",
      "limit": "기다린다는 말이 아무 도움 없이 두라는 뜻은 아닙니다. 새로운 어려움이나 변화가 있으면 계획을 다시 상의합니다."
    }
  ],
  "unknown": "온라인 사진이나 특정 단어를 말하는 모습만으로 혀짧은띠와 발음의 관련성, 수술의 효과를 판단할 수 없습니다. 연령과 발달, 실제 움직임과 다른 원인을 함께 평가해야 하며, 한 기관의 수술 연령·마취 방식을 모든 아이에게 적용하지 않습니다.",
  "prepare": [
    "아이가 어려워하는 말소리와 상황을 짧게 적되 반복 시험하거나 놀리지 않습니다.",
    "기존 언어평가·치료 기록과 수술 상담 내용을 가져옵니다.",
    "식사·혀 움직임의 불편, 아이가 표현하는 걱정을 정리합니다.",
    "수술 목적, 대안, 마취·회복, 이후 지원에 관해 질문을 나누어 준비합니다."
  ],
  "localHeading": "서산에서 아이의 평가와 진료를 함께 준비한다면",
  "localAdvice": "서산에서 천안 불당동 서울비디치과로 상담을 고려한다면 아이의 연령과 발음·기능 고민, 기존 언어평가 여부를 먼저 알려 주세요. 치과에서 확인할 부분과 다른 전문가의 평가가 필요한 부분을 구분하고, 이동·학교 일정에 맞춰 방문을 계획하는 편이 좋습니다. 상담 당일 수술이나 발음 개선을 약속하는 안내는 아닙니다.",
  "related": [
    {
      "title": "아이의 구강 상태를 평가하는 소아치과 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "윗입술 띠와 앞니 사이 공간이 고민이라면",
      "href": "/concerns/child-upper-lip-frenulum-front-gap"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD — 소대 관리 정책(2022 개정·2025 매뉴얼)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_mgmt_frenulum.pdf"
    },
    {
      "title": "Evelina London NHS — 혀짧은띠 수술과 발음 개선의 한계",
      "href": "https://www.evelinalondon.nhs.uk/resources/patient-information/tongue-tie-surgery.pdf"
    },
    {
      "title": "Alder Hey NHS — 혀짧은띠와 발음에 관한 설명",
      "href": "https://www.alderhey.nhs.uk/conditions/patient-information-leaflets/tongue-tie-leaflet/"
    },
    {
      "title": "NHS 아동건강 안내 — 혀짧은띠와 언어평가",
      "href": "https://bedslutonchildrenshealth.nhs.uk/speech-language-and-communication/tongue-tie/"
    }
  ],
  "updated": "2026-11-01",
  "publishedAt": "2026-11-01T09:00:00+09:00"
},
{
  "slug": "root-resorption-found-without-pain",
  "title": "엑스레이에서 치아 뿌리가 흡수되고 있대요. 안 아픈데도 뽑아야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "우연히 발견한 치근흡수와 보존 가능성",
  "concern": "잘 쓰던 치아의 뿌리가 사라진다는 설명을 듣고 발치와 치료 시기를 결정하기 어려운 상황",
  "description": "아프지 않은 치아에서 발견된 치근흡수. 내부·외부 흡수의 구분, 과거 영상과 추가 검사, 신경치료·수복·추적 관찰의 조건을 확인하는 상담 질문을 정리합니다.",
  "situation": "천안에서 검진 중 치아 뿌리 일부가 흡수됐다는 말을 들었지만, 통증이 없어 치료 필요성과 보존 가능성을 이해하기 어렵습니다.",
  "answer": "치근흡수라는 말만으로 발치가 정해지지는 않습니다. 치아 안쪽에서 시작했는지 바깥쪽에서 시작했는지, 결손의 범위와 치아 내부 상태, 수복 가능성을 나누어 평가합니다. 통증이 없다고 진행이 없다는 뜻은 아니므로 설명받은 평가 일정을 지키되, 사진 한 장이나 인터넷의 비슷한 사례로 자신의 결론을 정하지 않는 것이 좋습니다.",
  "checks": [
    "흡수가 발견된 치아와 부위, 의심하는 유형을 그림이나 영상으로 설명받았는지",
    "비교할 과거 영상과 외상·교정·신경치료 기록이 있는지",
    "추가 영상이 필요한 이유와 그 결과에 따라 달라질 치료가 무엇인지",
    "보존 치료 또는 추적 관찰의 목표와 계획을 바꿀 기준이 정해졌는지"
  ],
  "choices": [
    {
      "condition": "유형과 범위가 아직 불분명하다면",
      "option": "기존 자료와 진찰을 확인하고, 필요하면 추가 영상이나 치과보존과 등 관련 진료 평가를 논의합니다.",
      "limit": "검사를 더 한다는 사실만으로 심한 상태라고 단정할 수 없으며, 모든 환자에게 같은 검사가 필요한 것도 아닙니다."
    },
    {
      "condition": "보존 치료를 검토할 수 있다면",
      "option": "신경치료가 필요한 경우와 결손 수복이 중심인 경우를 구분하고, 단계별 기대와 한계를 설명받습니다.",
      "limit": "흡수된 치아가 원래대로 자라는 치료는 아니며, 치료 후에도 남은 치아 구조와 경과를 확인해야 합니다."
    },
    {
      "condition": "관찰이나 발치가 선택지로 제시됐다면",
      "option": "관찰 간격과 변화 기준, 또는 보존이 어려운 구체적인 이유를 확인한 뒤 대안을 비교합니다.",
      "limit": "아프지 않으니 무기한 기다리는 선택과 계획된 관찰은 다릅니다. 발치 후 치료까지 한 번에 서둘러 결정할 필요는 없습니다."
    }
  ],
  "unknown": "증상 설명이나 사진만으로 흡수의 종류, 현재 활동성, 치아를 얼마나 유지할 수 있는지 확정할 수 없습니다. 같은 이름의 병변도 위치와 남은 구조가 달라 치료 선택과 전망이 달라집니다.",
  "prepare": [
    "촬영 시기가 표시된 이전 영상과 최근 진료 설명을 가져옵니다.",
    "기억나는 치아 충격, 교정, 미백, 신경치료 시기를 적되 모르는 내용은 추측하지 않습니다.",
    "통증·붓기·색 변화가 시작된 때와 지속 여부를 정리합니다.",
    "이번 상담에서 알고 싶은 것을 진단 구분, 보존 방법, 관찰 계획으로 나누어 적습니다."
  ],
  "localHeading": "천안에서 검사 결과를 다시 설명받으러 간다면",
  "localAdvice": "천안에서 치근흡수에 대한 두 번째 설명을 듣고 싶다면 이전 영상을 전달할 수 있는지 먼저 확인해 보세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 검진만 원하는지 보존 가능성 평가를 원하는지 예약 때 알리고, 추가 검사나 관련 진료 의뢰가 필요한 경우의 방문 계획도 함께 확인하면 좋습니다.",
  "related": [
    {
      "title": "신경치료가 필요한 이유와 과정 살펴보기",
      "href": "/guide/root-canal"
    },
    {
      "title": "교정 중 뿌리가 짧아졌다는 설명을 들었다면",
      "href": "/concerns/orthodontic-roots-shortened-on-xray"
    }
  ],
  "sources": [
    {
      "title": "유럽근관치료학회 ESE — 치근흡수 입장문(2023)",
      "href": "https://www.e-s-e.eu/fileadmin/user_upload/ESE_Position_Statement_-_Root_Resorption_2023_Final.pdf"
    },
    {
      "title": "미국근관치료학회 AAE — 치근흡수 유형 구분(2021)",
      "href": "https://www.aae.org/specialty/differentiating-resorption/"
    }
  ],
  "updated": "2026-11-01",
  "publishedAt": "2026-11-01T09:00:00+09:00"
},
{
  "slug": "tube-feeding-dysphagia-mouth-care",
  "title": "관으로 영양을 드시는 부모님도 양치를 해야 하나요? 물을 삼키실까 봐 겁나요.",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "관급식·삼킴장애가 있는 성인의 구강관리",
  "concern": "식사를 입으로 하지 않는 가족의 구강관리가 필요하지만 사레와 흡인 위험 때문에 도와주기 어려운 상황",
  "description": "관으로 영양을 공급받거나 삼킴이 어려운 성인도 구강관리가 필요합니다. 개인별 자세·도구·치약·헹굼 계획, 거부와 통증, 보호자가 진료 전 공유할 정보를 정리합니다.",
  "situation": "아산에서 돌보는 부모님이 관으로 영양을 공급받고 계십니다. 입안이 마르고 냄새가 나지만 양치 중 사레가 들까 봐 손을 대기 어렵습니다.",
  "answer": "입으로 식사를 하지 않아도 치아와 잇몸, 혀의 관리는 필요합니다. 다만 물을 머금고 헹구는 일반적인 양치 방법을 그대로 적용하면 안 되는 경우가 있습니다. 현재 삼킴 평가와 금식·수분 지시를 확인하고, 진료팀에게 안전한 자세와 도구, 치약 사용량, 남은 거품을 처리하는 방법을 직접 배운 뒤 개인별 계획으로 이어가세요.",
  "checks": [
    "입으로 물·음식을 드셔도 되는지, 최근 삼킴 평가와 지시가 무엇인지",
    "스스로 뱉기·입 벌리기·자세 유지가 어느 정도 가능한지",
    "틀니, 흔들리는 치아, 통증·출혈·입안 상처가 있는지",
    "현재 쓰는 구강관리 도구와 흡인 장비의 사용 교육을 받은 사람이 있는지"
  ],
  "choices": [
    {
      "condition": "어느 정도 스스로 닦고 뱉을 수 있다면",
      "option": "가능한 동작은 본인이 하도록 돕고, 어려운 부분만 보조하는 관리 계획을 세웁니다.",
      "limit": "스스로 칫솔을 잡는다고 삼킴 위험까지 없는 것은 아닙니다. 물과 치약 사용은 현재 평가에 맞춰야 합니다."
    },
    {
      "condition": "뱉기나 자세 유지가 어렵다면",
      "option": "치과·간호·삼킴 진료팀과 작은 칫솔, 거품이 적은 불소치약, 남은 분비물 처리 방법을 개별적으로 정합니다.",
      "limit": "임의로 물을 붓거나 흡인기를 새로 사용하지 않습니다. 장비와 자세는 직접 교육받은 범위에서 적용합니다."
    },
    {
      "condition": "거부·통증·새로운 사레가 생겼다면",
      "option": "억지로 끝내지 말고 중단해 상태를 확인한 뒤, 원인 평가와 더 편한 방법을 상담합니다.",
      "limit": "일상적인 관리의 어려움과 갑작스러운 호흡곤란은 구분해야 합니다. 숨을 제대로 쉬지 못하면 119 등 응급 도움을 요청합니다."
    }
  ],
  "unknown": "온라인 설명만으로 가장 안전한 자세나 수분량, 흡인 필요성을 정할 수 없습니다. 삼킴 기능과 의식·호흡 상태, 구강 상태, 기존 치료 계획에 따라 방법이 달라지며 과거에 가능했던 방법도 재평가가 필요할 수 있습니다.",
  "prepare": [
    "현재 금식·섭취 허용 범위와 삼킴 평가 안내를 가져옵니다.",
    "관급식 방식, 복용약, 기존 질환과 담당 진료팀 연락처를 정리합니다.",
    "구강관리 때 기침·거부·출혈이 생기는 순간과 사용 도구를 메모합니다.",
    "휠체어 이동, 자세 유지, 보호자 동행 등 진료실에서 필요한 도움을 미리 알립니다."
  ],
  "localHeading": "아산에서 보호자와 함께 진료를 준비한다면",
  "localAdvice": "아산에서 천안 불당동 서울비디치과로 방문을 고려한다면 구강관리 상담과 진료가 필요한 상황, 이동·자세 유지의 어려움을 예약 전에 알려 주세요. 삼킴 평가 자료와 현재 관리 계획을 함께 전달하고, 진료실에서 가능한 지원과 다른 의료기관 협의가 필요한 부분을 확인해 이동 부담을 줄이는 것이 좋습니다.",
  "related": [
    {
      "title": "입안 불편과 전신 상태를 함께 살펴보는 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "가글과 칫솔질의 역할이 다른 이유",
      "href": "/guide/compare/mouthwash-vs-brushing"
    }
  ],
  "sources": [
    {
      "title": "Leeds Community Healthcare NHS — 삼킴장애 구강관리",
      "href": "https://leedscommunityhealthcare.nhs.uk/our-services-a-z/adults-speech-and-language-therapy-2/i-need-more-information-on-swallowing-problems/oral-care-guide-for-people-with-dysphagia/"
    },
    {
      "title": "NSW Health — 도움이 필요한 성인의 구강관리",
      "href": "https://www.health.nsw.gov.au/oralhealth/prevention/Pages/adults-with-disability-alt.aspx"
    },
    {
      "title": "Guy’s and St Thomas’ NHS — 삼킴장애의 평가와 관리",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/dysphagia-or-swallowing-problems"
    },
    {
      "title": "미국언어청각협회 ASHA — 성인 삼킴장애와 흡인 평가",
      "href": "https://www.asha.org/practice-portal/clinical-topics/adult-dysphagia/"
    },
    {
      "title": "스코틀랜드 정부 — 스펀지 구강관리 도구의 분리·질식 위험(2025)",
      "href": "https://hscp.south-ayrshire.gov.uk/media/15762/Letter-from-Scottish-Government-re-Oral-Swabs-with-Foam-Heads-25-July-2025/pdf/Letter_from_Scottish_Government_re_Oral_Swabs_with_Foam_Heads_-_25_July_2025.pdf?m=1754561820377"
    }
  ],
  "updated": "2026-11-01",
  "publishedAt": "2026-11-01T09:00:00+09:00"
},
  {
    "slug": "tooth-extraction-years-after-head-neck-radiotherapy",
    "title": "머리·목 방사선치료가 끝난 지 몇 년인데, 이를 빼도 괜찮을까요?",
    "region": "홍성",
    "areaPath": "/area/hongseong",
    "topic": "방사선치료 이후 발치",
    "concern": "오래된 치료 이력이 발치에 영향을 줄까요",
    "description": "홍성에서 두경부 방사선치료 수년 뒤 발치를 권유받았을 때, 조사 부위·선량 기록과 치아 보존 가능성, 전문팀 협진 및 장기 회복 위험을 확인하는 노트입니다.",
    "situation": "홍성에서 치아 통증으로 진료를 받다가 발치를 권유받았습니다. 머리·목 부위 방사선치료는 몇 년 전에 끝났는데, 예전 치료가 지금의 발치에도 영향을 주는지 걱정됩니다.",
    "answer": "턱뼈가 방사선 조사 범위에 포함됐다면 치료가 끝난 지 오래됐어도 발치 뒤 회복 문제와 방사선 골괴사 위험을 고려해야 합니다. 지났다는 기간만으로 안전 여부를 정하지 않고, 현재 치아를 보존할 수 있는지와 실제 조사 부위·선량을 확인해 종양 치료팀과 치과 전문팀이 필요한 치료를 계획합니다. 모든 방사선치료 이력을 같은 위험으로 묶거나 필요한 발치를 무조건 금지하지는 않습니다.",
    "checks": [
      "방사선치료를 받은 병원과 시기, 조사 부위·선량 기록을 확인할 창구를 정리합니다. 항암치료와 방사선치료 이력을 구분해 전달합니다.",
      "발치를 권하는 치아의 위치와 이유, 신경치료·수복 등 보존 방법을 검토했는지 설명받습니다.",
      "수술이 필요하다면 위험 평가와 처치, 회복 추적을 어느 팀에서 담당하며 기존 종양 치료팀과 어떻게 협의하는지 묻습니다."
    ],
    "choices": [
      {
        "condition": "문제 치아를 보존할 수 있다고 평가되면",
        "option": "현재 감염과 치아 구조에 맞는 보존 치료를 논의하고 경과 확인 계획을 세웁니다.",
        "limit": "발치를 피한다는 이유로 예후가 나쁜 치아나 감염을 치료 없이 계속 두는 계획은 아니어야 합니다."
      },
      {
        "condition": "발치가 필요하다고 평가되면",
        "option": "조사 부위와 현재 상태를 확인한 전문팀에서 발치 방법과 필요한 보조 처치, 회복 관찰을 개별 계획합니다.",
        "limit": "예방약이나 특정 시술 한 가지가 골괴사를 완전히 막아 준다고 보장할 수 없으며, 동의 과정에서 남는 위험을 함께 설명받아야 합니다."
      }
    ],
    "unknown": "몇 년 지났는지와 암의 이름만으로 해당 치아 주변 뼈의 위험을 계산할 수 없습니다. 이 글은 개인별 발치 가능 여부나 예방약 처방을 결정하는 자료가 아니며, 다른 부위의 방사선치료를 두경부 조사와 똑같이 해석해서도 안 됩니다.",
    "prepare": [
      "암 치료 병원·진료과·치료 시기와 보유한 치료 요약서",
      "방사선 조사 범위·선량 자료를 요청할 담당 창구와 현재 복용·주사 약 목록",
      "발치를 권유받은 치아의 영상과 통증·부기·입마름·상처 변화 기록"
    ],
    "localHeading": "홍성에서 오래된 방사선치료 기록과 발치 상담을 연결한다면",
    "localAdvice": "예약 전에 두경부 방사선치료 이력이 있다는 점을 먼저 알리고 기존 종양 치료팀의 자료를 공유할 방법을 문의하세요. 서울비디치과는 천안 불당동에 있으며, 일반 상담과 방사선 조사 부위의 전문 수술·추적 관리 범위는 구분해 확인해야 합니다. 필요한 경우 기존 암 치료 병원이나 구강악안면외과 등 적절한 팀의 평가를 우선 연결합니다.",
    "related": [
      {
        "title": "신경치료와 치아 보존 가이드",
        "href": "/guide/root-canal"
      },
      {
        "title": "치과 응급 증상 가이드",
        "href": "/guide/inside-out/emergency"
      }
    ],
    "sources": [
      {
        "title": "영국 왕립외과학회 RCS · 암 치료 전·중·후 구강·치과 관리 지침, 2026",
        "href": "https://www.rcseng.ac.uk/-/media/Files/RCS/FDS/Publications/The-oral-and-dental-management-of-patients-before-during-and-after-cancer-therapy.pdf"
      },
      {
        "title": "Cambridge University Hospitals NHS · 두경부 방사선치료와 평생의 턱뼈 위험, 2025",
        "href": "https://www.cuh.nhs.uk/patient-information/dental-assessment-for-patients-having-radiotherapy-for-head-and-neck-cancer/"
      },
      {
        "title": "영국 왕립외과학회 RCS · 두경부암 환자의 장기 구강 관리 안내",
        "href": "https://www.rcseng.ac.uk/-/media/Files/RCS/FDS/Guidelines/Oral-health-care-for-head-and-neck-cancer-patients.pdf"
      }
    ],
    "updated": "2026-11-02",
    "publishedAt": "2026-11-02T09:00:00+09:00"
  },
  {
    "slug": "epilepsy-seizure-worry-before-dental-treatment",
    "title": "뇌전증이 있어 치과 진료 중 발작할까 봐 무서워요. 약을 더 먹고 가야 하나요?",
    "region": "예산",
    "areaPath": "/area/yesan",
    "topic": "뇌전증·치과 진료 준비",
    "concern": "진료 중 발작이 걱정돼요",
    "description": "예산에서 뇌전증으로 치과 진료를 망설일 때, 평소 약 복용과 발작 양상·개인 대응 계획을 공유하고 진료 환경을 준비하는 방법을 정리합니다.",
    "situation": "예산에서 치과 치료를 예약하려는데 뇌전증 때문에 진료 중 발작할까 봐 걱정됩니다. 오랫동안 괜찮았지만 긴장되는 날에는 약을 더 먹어야 하는지, 병력을 말하면 치료를 거절당할지 망설이고 있습니다.",
    "answer": "치과 방문을 이유로 뇌전증 약을 임의로 더 먹거나 끊지 말고 기존 처방 계획을 따르세요. 발작의 형태와 최근 변화, 평소 약과 개인 응급 대응 계획을 예약 전에 공유하면 필요한 진료 환경과 일정을 준비하는 데 도움이 됩니다. 뇌전증 진단만으로 모든 치과 치료가 불가능하거나 전신마취가 필요하다고 정하지 않습니다.",
    "checks": [
      "최근 발작 시기·빈도와 평소 지속 시간, 회복 과정, 본인이 아는 전조나 유발 요인을 정리합니다.",
      "복용약 이름·용량·시간, 최근 변경과 빠뜨린 복용 여부, 처방된 응급약과 대응 계획 유무를 전달합니다.",
      "치과에서 예정한 처치와 마취·진정 방식, 식사·약 복용 지시, 동행과 중단 신호를 미리 확인합니다."
    ],
    "choices": [
      {
        "condition": "발작 상태가 안정적이고 진료 준비가 가능하다면",
        "option": "개인별 유발 요인과 불안을 고려해 진료 시간·휴식·중단 신호를 상의하고 필요한 치과 치료를 계획합니다.",
        "limit": "오랫동안 발작이 없었다는 사실만으로 약을 끊거나 준비가 필요 없다고 판단하지 않습니다."
      },
      {
        "condition": "발작이 최근 달라졌거나 조절 상태·진료 여건을 더 확인해야 한다면",
        "option": "담당 신경과와 협의하고 더 적합한 진료 환경이나 의뢰가 필요한지 평가합니다.",
        "limit": "긴급한 치통·감염을 무조건 방치하는 뜻은 아니며 현재 문제를 해결할 평가 경로와 시점을 함께 정합니다."
      }
    ],
    "unknown": "진단명이나 약 이름 하나만으로 마취 방법과 진료 장소를 정할 수 없습니다. 특정 약을 한 번 더 먹으면 발작을 막을 수 있다는 방식으로 준비하지 마세요. 약을 빠뜨리거나 금식 지시와 충돌하면 처방 의료진·약사와 치과에 확인합니다.",
    "prepare": [
      "현재 처방전·약 목록과 최근 발작을 간단히 기록한 메모",
      "개인 응급 대응 계획과 처방된 응급약이 있다면 사용 지침",
      "신경과 연락 창구, 의료정보 카드와 필요한 동행 계획"
    ],
    "localHeading": "예산에서 치과 진료를 예약하기 전 알려둘 내용",
    "localAdvice": "천안으로 이동한다면 예약 단계에서 뇌전증 이력과 현재 조절 상태를 알리고 첫날 가능한 진료 범위를 문의하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 진정·전신마취나 복잡한 응급 대응이 필요한 경우의 제공 가능 범위와 의뢰 경로는 별도로 확인하며, 긴 이동으로 수면·복용 일정이 흐트러지지 않도록 준비합니다.",
    "related": [
      {
        "title": "치과 응급 상황 가이드",
        "href": "/guide/inside-out/emergency"
      },
      {
        "title": "구강내과 진료 가이드",
        "href": "/guide/inside-out/oral-medicine"
      }
    ],
    "sources": [
      {
        "title": "NHS · 뇌전증의 치료·개인 관리 계획과 약 복용, 2025 검토",
        "href": "https://www.nhs.uk/conditions/epilepsy/"
      },
      {
        "title": "미국 CDC · 발작 응급처치와 긴급 도움 기준, 2024",
        "href": "https://www.cdc.gov/epilepsy/first-aid-for-seizures/"
      },
      {
        "title": "온타리오 치과위생사 규제기관 CDHO · 뇌전증 치과 진료 준비, 2014",
        "href": "https://cdho.org/factsheets/epilepsy/"
      },
      {
        "title": "Kent Community Health NHS · 진정치료 전 식사·약·동행 안내",
        "href": "https://www.kentcht.nhs.uk/leaflet/oral-intranasal-and-intravenous-sedation/"
      }
    ],
    "updated": "2026-11-02",
    "publishedAt": "2026-11-02T09:00:00+09:00"
  },
  {
    "slug": "cleft-alveolar-bone-graft-orthodontic-timing",
    "title": "구순구개열 수술을 받은 아이에게 잇몸뼈 이식을 권해요. 교정만 하면 안 될까요?",
    "region": "당진",
    "areaPath": "/area/dangjin",
    "topic": "구순구개열·치조골 이식",
    "concern": "아이의 다음 수술이 걱정돼요",
    "description": "당진에서 구순구개열 치료 중 치조골 이식을 권유받은 보호자가 영구치 발달과 수술·교정의 순서, 회복과 협진 준비를 확인하는 노트입니다.",
    "situation": "당진에서 아이의 구순구개열 진료를 이어가고 있습니다. 어릴 때 입술과 입천장 수술을 받았는데 이제 잇몸뼈 이식을 권해, 이전 수술이 잘못됐는지와 교정만으로 해결할 수 있는지 걱정됩니다.",
    "answer": "입술·입천장을 닫는 수술과 치아를 받치는 잇몸뼈의 틈을 연결하는 치조골 이식은 목적이 다를 수 있습니다. 이식을 권유받았다는 사실만으로 이전 수술의 실패를 뜻하지 않습니다. 아이에게 실제로 남아 있는 뼈의 틈, 인접 영구치의 발달과 맹출 상태를 구순구개열 전문팀과 교정의가 함께 평가해 필요성과 순서를 정합니다.",
    "checks": [
      "이번에 채우려는 부위가 치아를 받치는 치조골인지, 입천장에 남은 구멍이나 다른 수술 목적도 함께 있는지 영상에서 설명받습니다.",
      "인접 영구치의 위치·뿌리 발달과 결손치·과잉치 여부, 수술 전 교정 준비가 필요한 이유를 확인합니다.",
      "현재 교정 담당자와 수술팀이 같은 영상과 계획을 공유하는지, 이식 후 어떤 평가를 거쳐 치아 이동을 시작할지 묻습니다."
    ],
    "choices": [
      {
        "condition": "치조골의 틈을 연결할 필요가 있고 치아 발달에 맞는 시기라면",
        "option": "전문팀에서 이식의 목표와 재료, 수술 전후 교정의 순서를 구체적으로 계획합니다.",
        "limit": "나이 숫자 하나로 정하지 않으며, 이식 후에도 교정이나 결손치 회복 등 다른 단계가 남을 수 있습니다."
      },
      {
        "condition": "추가 평가나 교정 준비가 먼저 필요한 상태라면",
        "option": "어떤 준비를 언제까지 하고 무엇을 확인한 뒤 수술을 결정할지 정합니다.",
        "limit": "단순히 방학까지 기다리는 것과 치아 발달을 관찰하며 계획적으로 기다리는 것은 다르므로 재평가 일정을 확인합니다."
      }
    ],
    "unknown": "아이의 현재 영상과 수술 기록 없이 이식이 꼭 필요한지, 어떤 뼈를 사용할지, 한 번에 끝날지를 판단할 수 없습니다. 입술 모양이나 치열 사진만으로 안쪽 뼈의 연결 상태를 추측하지 마세요.",
    "prepare": [
      "이전 구순구개열 수술명·시기와 현재 전문팀의 진료계획",
      "최근 치과 영상과 사용 중인 교정장치, 치아 발달에 대한 설명",
      "학교·보호자 돌봄 일정과 아이가 가장 두려워하는 점을 적은 질문"
    ],
    "localHeading": "당진에서 전문팀 진료와 지역 치과 관리를 나누어 준비한다면",
    "localAdvice": "장거리 방문을 줄이고 싶다면 구순구개열 전문팀에 수술·교정·일상 충치 관리의 담당 범위를 먼저 확인하세요. 서울비디치과의 진료 장소는 천안 불당동이며, 이 안내가 해당 수술이나 구순구개열 전문팀 진료를 제공한다는 뜻은 아닙니다. 지역에서 받는 치과 치료도 기존 전문팀의 계획과 공유해 이어가세요.",
    "related": [
      {
        "title": "어린이 치과 진료 가이드",
        "href": "/guide/inside-out/pediatric"
      },
      {
        "title": "교정치료 가이드",
        "href": "/guide/orthodontics"
      }
    ],
    "sources": [
      {
        "title": "ACPA · 2024 진료 기준: 치조골 이식 시기와 수술·교정 협력",
        "href": "https://acpacares.org/wp-content/uploads/2025/02/2024-ACPA_ParametersOfCare_Final.pdf"
      },
      {
        "title": "Cambridge University Hospitals NHS · 치조골 이식 환자 안내, 2025",
        "href": "https://www.cuh.nhs.uk/patient-information/alveolar-bone-graft/"
      },
      {
        "title": "Newcastle Hospitals NHS · 치조골 이식 후 회복 안내, 2026",
        "href": "https://www.newcastle-hospitals.nhs.uk/resources/care-after-an-alveolar-bone-graft/"
      }
    ],
    "updated": "2026-11-02",
    "publishedAt": "2026-11-02T09:00:00+09:00"
  },
  {
    "slug": "oral-tori-removal-before-denture",
    "title": "입천장에 단단한 뼈가 튀어나와 있대요. 틀니를 하려면 꼭 깎아야 하나요?",
    "region": "서산",
    "areaPath": "/area/seosan",
    "topic": "골융기·틀니",
    "concern": "틀니 전에 수술을 권해요",
    "description": "서산에서 골융기 때문에 틀니 전 수술을 권유받았을 때, 진단 확인과 틀니 설계, 제거가 필요한 조건 및 회복 순서를 살펴보는 고민노트입니다.",
    "situation": "서산에서 틀니 상담을 받다가 입천장에 돌출된 뼈가 있다는 말을 들었습니다. 오래 만져졌지만 아프지 않아 신경 쓰지 않았는데, 틀니 전에 뼈를 깎아야 할 수 있다니 수술이 꼭 필요한지 걱정됩니다.",
    "answer": "치과에서 골융기로 확인된 돌출은 증상이나 기능 문제가 없으면 제거 없이 지낼 수 있는 경우가 많습니다. 틀니가 들어갈 공간과 닿는 부위에 실제로 방해가 되는지, 보철 설계로 대응할 수 있는지를 먼저 확인합니다. 틀니 상담을 받는 모든 분에게 골융기 제거가 필요한 것은 아니며, 진단이 불확실한 새로운 덩어리는 별도 평가해야 합니다.",
    "checks": [
      "돌출의 위치와 모양, 변화 속도와 점막 상태를 검사해 골융기라는 진단의 근거를 듣습니다.",
      "어떤 틀니 구조가 어느 부분과 부딪히는지, 수술 없이 설계나 조정을 검토할 여지가 있는지 설명받습니다.",
      "제거를 제안했다면 필요한 범위, 주변 구조의 위험, 회복 확인 후 틀니 제작을 이어가는 순서를 확인합니다."
    ],
    "choices": [
      {
        "condition": "골융기로 확인되고 통증이나 보철 방해가 크지 않다면",
        "option": "제거하지 않고 상태를 관찰하며 가능한 틀니 설계를 상담합니다.",
        "limit": "관찰은 진단과 기능 평가를 한 뒤의 선택이며, 새로운 변화나 반복되는 상처를 그냥 참는다는 뜻이 아닙니다."
      },
      {
        "condition": "틀니 사용을 방해하거나 반복 손상 등 문제가 확인되면",
        "option": "보철 담당자와 구강외과 담당자가 제거의 필요성과 범위, 회복 후 계획을 연결해 설명합니다.",
        "limit": "돌출을 없애도 틀니의 유지력과 씹는 기능은 남은 치아·잇몸·보철 설계 등 다른 조건의 영향도 받습니다."
      }
    ],
    "unknown": "사진이나 손으로 만져 본 느낌만으로 골융기를 확진하거나 수술 필요성을 정할 수 없습니다. 양쪽에 비슷한 돌출이 있어도 새로 커지거나 아프고 헐거나 피가 나는 변화가 있으면 진료로 확인해야 합니다.",
    "prepare": [
      "돌출을 처음 알게 된 시기와 크기·통증·상처의 변화",
      "기존 틀니와 최근 조정 내역, 불편한 동작이나 음식",
      "제안받은 틀니 계획서와 복용약·수술 및 출혈 관련 병력"
    ],
    "localHeading": "서산에서 틀니 전 수술 상담을 준비한다면",
    "localAdvice": "천안으로 이동하기 전 틀니 제작 상담과 골융기 진단·수술 상담을 함께 받을 수 있는 범위를 문의하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 수술 필요성이 확인되더라도 당일 처치와 바로 새 틀니 사용을 약속받기보다 평가·회복 확인·제작의 방문 순서를 나누어 상담하세요.",
    "related": [
      {
        "title": "틀니 치료 가이드",
        "href": "/guide/denture"
      },
      {
        "title": "구강내과 진료 가이드",
        "href": "/guide/inside-out/oral-medicine"
      }
    ],
    "sources": [
      {
        "title": "Cleveland Clinic · 입천장 골융기의 증상·진단·치료, 2023",
        "href": "https://my.clevelandclinic.org/health/diseases/24829-torus-palatinus"
      },
      {
        "title": "Cleveland Clinic · 아래턱 골융기의 증상과 관리, 2023",
        "href": "https://my.clevelandclinic.org/health/diseases/24830-mandibular-tori"
      },
      {
        "title": "Cleveland Clinic · 구강 골융기와 보철 방해 시 치료, 2017",
        "href": "https://consultqd.clevelandclinic.org/bony-bumps-in-the-mouth"
      },
      {
        "title": "NHS · 틀니의 적합도와 불편할 때의 진료",
        "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
      }
    ],
    "updated": "2026-11-02",
    "publishedAt": "2026-11-02T09:00:00+09:00"
  },
{
  "slug": "sleep-apnea-cpap-intolerance-oral-appliance",
  "title": "양압기를 쓰면 잠을 못 자겠어요. 수면무호흡을 치과 장치로 치료해도 될까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "수면무호흡·구강장치",
  "concern": "양압기 대신 다른 치료를 찾고 있어요",
  "description": "천안에서 양압기 사용이 어려워 수면무호흡 구강장치를 고려할 때, 수면 진단과 치아·턱 평가, 효과 확인 및 기존 치료를 연결할 질문을 정리합니다.",
  "situation": "천안에서 폐쇄성 수면무호흡을 진단받고 양압기를 사용하고 있습니다. 마스크를 쓰면 답답해 자꾸 벗게 되고, 작은 치과 장치로 바꿀 수 있다는 말을 들어 기존 치료를 그만둬도 되는지 고민됩니다.",
  "answer": "폐쇄성 수면무호흡이 있고 양압기 사용이 어렵거나 다른 치료를 원하는 성인에게 구강장치를 검토할 수 있습니다. 다만 일반 이갈이 장치와 같지 않으며, 수면 진료 담당자와 해당 치료 경험이 있는 치과의사의 평가가 필요합니다. 장치를 편하게 꼈다는 느낌이나 코골이가 줄었다는 말만으로 치료 성공을 정하지 않고 객관적인 효과 확인을 이어갑니다.",
  "checks": [
    "수면검사 결과와 진단, 현재 양압기 사용 기록에서 치료가 필요한 정도와 사용을 방해하는 점을 함께 확인합니다.",
    "장치를 지탱할 치아·잇몸 상태, 보철물, 턱관절과 아래턱 움직임을 검사해 맞춤형 장치의 적합성을 평가합니다.",
    "제작 후 조절과 적응, 수면검사를 통한 효과 확인, 장기적인 치아 맞물림 점검의 담당자와 순서를 정합니다."
  ],
  "choices": [
    {
      "condition": "구강장치가 적합한 대안으로 평가된다면",
      "option": "개인 상태에 맞는 조절 가능한 맞춤형 장치를 계획하고 수면 진료와 연결합니다.",
      "limit": "모든 분에게 같은 효과를 보장할 수 없으며 사용 후에도 효과·부작용 확인이 필요합니다."
    },
    {
      "condition": "구강 상태가 맞지 않거나 기대한 효과가 부족하다면",
      "option": "양압기 사용의 어려움을 다시 조정하거나 다른 치료·병행 가능성을 수면 담당자와 상의합니다.",
      "limit": "장치를 맞췄다는 이유만으로 기존 치료를 임의로 중단하거나 두 치료를 스스로 조합하지 않습니다."
    }
  ],
  "unknown": "온라인 코골이 제품의 모양이나 다른 사람의 성공담으로 본인의 적합성을 판단할 수 없습니다. 잠깐 덜 졸리거나 가족이 소리를 못 들었다는 변화는 중요한 관찰이지만 수면무호흡이 충분히 조절됐다는 증거와는 다릅니다.",
  "prepare": [
    "수면검사 결과지와 처방·사용 중인 양압기 정보",
    "실제 사용 시간, 벗게 되는 이유와 최근 졸림을 적은 메모",
    "치과 치료 내역, 턱 통증·흔들리는 치아·복용약 목록"
  ],
  "localHeading": "천안에서 수면 진료와 치과 상담을 연결하려면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 방문 전 수면무호흡 구강장치 평가·제작을 제공하는지와 수면 진료기관과 자료를 공유할 방법을 확인하세요. 이 노트는 해당 장치 제공이나 당일 제작을 약속하지 않습니다. 이미 다니는 수면 진료기관이 있다면 치료 전환 계획을 함께 조율하는 편이 좋습니다.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "이갈이와 심한 코골이가 함께 있을 때",
      "href": "/concerns/teeth-grinding-with-loud-snoring"
    }
  ],
  "sources": [
    {
      "title": "미국치과수면학회 AADSM · 구강장치 진료 기준, 2025 개정",
      "href": "https://www.aadsm.org/docs/jdsm.4.10.2025.sa1.pdf"
    },
    {
      "title": "미국수면의학회 AASM · 구강장치 치료 임상 가이드라인",
      "href": "https://aasm.org/wp-content/uploads/2017/07/Oral_appliance-OSA.pdf"
    },
    {
      "title": "NHS · 수면무호흡의 검사와 치료",
      "href": "https://www.nhs.uk/conditions/sleep-apnoea/"
    }
  ],
  "updated": "2026-11-03",
  "publishedAt": "2026-11-03T20:49:06+09:00"
},
{
  "slug": "recurrent-mouth-ulcers-vitamins-blood-tests",
  "title": "입안이 여기저기 반복해서 헐어요. 비타민만 먹으면 될까요, 검사를 받아야 할까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "반복성 구강 궤양",
  "concern": "구내염이 너무 자주 생겨요",
  "description": "아산에서 입안 여러 곳에 궤양이 반복될 때, 낫지 않는 한 병변과 재발을 구분하고 영양제·혈액검사·전신 증상 및 진료 시점을 확인하는 노트입니다.",
  "situation": "아산에서 생활하며 입술 안쪽이나 혀, 볼 안쪽이 번갈아 헐어 식사가 불편합니다. 며칠 지나면 나아지지만 얼마 뒤 또 생겨 피곤해서 그런지, 비타민이 부족한지, 검사가 필요한지 고민됩니다.",
  "answer": "입안이 반복해서 허는 원인은 하나가 아닙니다. 진찰로 궤양의 형태와 재발 양상, 자극 요인·약·전신 증상을 확인하고 필요하면 철분이나 비타민 결핍 등을 보는 검사를 선택합니다. 모든 재발이 영양 부족을 뜻하거나 혈액검사에서 이상이 나오는 것은 아닙니다. 한 궤양이 3주 넘게 지속되거나 평소와 다른 변화가 있으면 재발성 구내염으로 넘기지 말고 진료받으세요.",
  "checks": [
    "한 곳이 낫지 않는지, 이전 병변은 낫고 다른 곳에 새로 생기는지 날짜·위치·완전히 편한 기간을 구분합니다.",
    "날카로운 치아·보철·교정장치와의 접촉, 최근 시작한 약, 식사 변화와 실제 복용 중인 영양제를 확인합니다.",
    "복통·설사·체중 감소, 눈의 통증이나 충혈, 피부·생식기 병변 등 동반 변화가 있으면 함께 알리고 필요한 진료를 연결합니다."
  ],
  "choices": [
    {
      "condition": "전형적인 재발 양상이며 진찰에서 다른 위험 신호가 없다면",
      "option": "증상 완화 방법과 자극 줄이기, 재발 관찰 및 재진 기준을 상담합니다.",
      "limit": "당장의 통증이 줄었다고 향후 재발이 없어지는 것은 아니며 새 양상은 다시 평가합니다."
    },
    {
      "condition": "지속·악화하거나 결핍 또는 다른 질환이 의심되는 단서가 있으면",
      "option": "의료진이 혈액검사나 구강내과·다른 진료과 평가의 필요성과 우선순위를 결정합니다.",
      "limit": "많이 검사할수록 원인을 반드시 찾는 것은 아니며 검사 정상도 통증이 없다는 뜻은 아닙니다."
    }
  ],
  "unknown": "사진으로만 아프타성 궤양이라고 확정하거나 영양제의 종류·용량을 정할 수 없습니다. 처방약은 임의로 중단하지 말고, 남은 항생제나 다른 사람의 스테로이드 약을 구내염에 사용하지 마세요.",
  "prepare": [
    "최근 몇 차례의 발생일·위치·회복일과 가능하면 날짜가 있는 사진",
    "식사·수분 섭취가 얼마나 어려운지, 평소와 다른 전신 증상",
    "처방약·일반약·영양제의 제품명과 복용량, 최근 검사 결과"
  ],
  "localHeading": "아산에서 반복되는 입안 통증으로 상담을 준비한다면",
  "localAdvice": "병변이 보이는 때 예약하기 어렵더라도 발생 기록을 가지고 상담할 수 있습니다. 서울비디치과의 진료 장소는 천안 불당동입니다. 구강내과 평가나 혈액검사·다른 진료과 협진이 필요한 경우의 가능한 범위를 방문 전에 문의하세요. 반복된다는 이유만으로 영양제를 계속 늘리며 평가를 미루지 않는 것이 좋습니다.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "같은 자리가 3주 이상 낫지 않을 때",
      "href": "/concerns/mouth-ulcer-same-spot-over-three-weeks"
    }
  ],
  "sources": [
    {
      "title": "Cambridge University Hospitals NHS · 반복성 구강 궤양, 2025 승인",
      "href": "https://www.cuh.nhs.uk/patient-information/recurrent-oral-ulceration/"
    },
    {
      "title": "NHS · 구강 궤양의 원인과 진료가 필요한 변화",
      "href": "https://www.nhs.uk/conditions/mouth-ulcers/"
    },
    {
      "title": "SDCEP · 구강 궤양 평가와 진료 연결",
      "href": "https://www.acutedentalproblems.sdcep.org.uk/guidance/management-of-oral-conditions/common-oral-conditions/oral-ulceration/"
    },
    {
      "title": "East Sussex Healthcare NHS · 반복성 아프타성 궤양 안내, 2026",
      "href": "https://www.esht.nhs.uk/wp-content/uploads/2026/01/1179.pdf"
    }
  ],
  "updated": "2026-11-03",
  "publishedAt": "2026-11-03T20:49:06+09:00"
},
{
  "slug": "autistic-child-dental-sensory-overload",
  "title": "자폐 아이가 치과 소리만 들어도 힘들어해요. 바로 재워서 치료해야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "자폐·소아 치과 진료",
  "concern": "아이가 감각 자극을 견디기 힘들어해요",
  "description": "홍성에서 자폐 아이의 치과 진료를 준비하는 보호자가 감각·의사소통 조정, 짧은 적응 방문, 통증의 시급성과 진정·전신마취 평가를 나누어 상담하는 노트입니다.",
  "situation": "홍성에서 아이와 치과에 갔다가 기구 소리와 밝은 조명 때문에 진료를 마치지 못했습니다. 다시 강한 두려움을 겪게 하고 싶지 않지만 충치를 미루는 것도 걱정돼, 진정치료나 전신마취부터 알아봐야 하는지 고민됩니다.",
  "answer": "자폐라는 진단명이나 한 번 진료를 마치지 못한 경험만으로 모든 아이에게 진정·전신마취가 필요한 것은 아닙니다. 아이가 힘들어하는 감각과 이해·표현 방법, 현재 치과 문제의 시급성을 함께 평가해 환경 조정과 단계적 진료, 약물을 이용한 방법 등을 개별적으로 선택합니다. 통증이나 감염이 시급하다면 적응만 반복하며 치료를 무기한 미루지 않습니다.",
  "checks": [
    "어떤 소리·빛·촉감과 대기 과정이 힘들었는지, 아이가 불편과 중단 의사를 어떻게 표현하는지 보호자와 아이에게 확인합니다.",
    "현재 통증·붓기·식사와 수면 변화, 충치의 범위와 필요한 치료를 가능한 범위에서 평가합니다.",
    "짧은 적응 방문·시각 자료·환경 조정의 가능성과 한계, 필요한 경우 소아치과·특수진료·마취 평가의 의뢰 경로를 정합니다."
  ],
  "choices": [
    {
      "condition": "치과 문제의 시급성과 아이의 반응을 고려해 단계적 진료가 가능하면",
      "option": "예측 가능한 순서와 중단 신호, 감각 조정을 포함한 작은 목표부터 진행합니다.",
      "limit": "몇 번 연습하면 반드시 치료를 마친다는 보장은 없으며 불편을 참고 버티게 하는 훈련이 목적은 아닙니다."
    },
    {
      "condition": "치료를 미루기 어렵거나 안전하게 진행할 조건이 부족하면",
      "option": "적합한 진료 환경에서 진정 또는 전신마취 등을 포함한 다른 방법을 평가합니다.",
      "limit": "진정의 깊이와 전신마취는 같지 않으며 병력·기도·약·회복과 보호자 지원을 포함한 별도 판단이 필요합니다."
    }
  ],
  "unknown": "집에서 입을 벌리는 모습만으로 치과에서 어떤 방법이 성공할지 예측할 수 없습니다. 진료 전 아이를 조용하게 하려고 수면제·진정제나 남은 약을 임의로 먹이지 마세요. 강제로 입을 벌리거나 몸을 누르는 방법을 보호자가 연습해서는 안 됩니다.",
  "prepare": [
    "좋아하거나 힘들어하는 감각, 익숙한 의사소통 방법과 중단 신호를 적은 한 장 메모",
    "이전 치과에서 가능했던 단계와 어려웠던 단계, 현재 치통·식사·수면 변화",
    "복용약·알레르기·동반 질환과 의료정보, 안정에 도움이 되는 물건"
  ],
  "localHeading": "홍성에서 아이와 장거리 진료를 준비한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 방문 전 아이에게 필요한 조정과 첫날의 목표, 해당 진료를 제공할 수 있는 범위를 문의하세요. 자폐 진료·진정·전신마취가 모두 가능하다고 가정하지 말고 필요한 전문 진료와 의뢰 경로를 확인하면 긴 이동 후 다시 일정을 잡는 부담을 줄이는 데 도움이 됩니다.",
  "related": [
    {
      "title": "어린이 치과 진료 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "웃음가스와 코 마스크를 걱정하는 아이",
      "href": "/concerns/child-nitrous-oxide-mask-anxiety"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 소아 환자의 행동 안내, 2024 개정·현행 지침",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/behavior-guidance-for-the-pediatric-dental-patient/"
    },
    {
      "title": "미국 NIDCR · 발달장애와 구강 건강",
      "href": "https://www.nidcr.nih.gov/health-info/developmental-disabilities"
    },
    {
      "title": "미국치과의사협회 ADA · 감각 조정을 포함한 특별 진료 고려사항",
      "href": "https://www.ada.org/resources/practice/practice-management/special-considerations"
    },
    {
      "title": "NHS Autism Central · 자폐 당사자의 의료 이용 지원",
      "href": "https://www.autismcentral.nhs.uk/guidance/healthcare-autistic-people"
    }
  ],
  "updated": "2026-11-03",
  "publishedAt": "2026-11-03T20:49:06+09:00"
},
{
  "slug": "dementia-parent-refusing-dental-care",
  "title": "치매가 있는 부모님이 치과에 안 가겠다고 하세요. 아픈지 몰라 더 걱정됩니다.",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "치매·치과 진료 지원",
  "concern": "거부하시는 부모님의 통증이 걱정돼요",
  "description": "예산에서 치매 가족의 치과 진료를 준비하며 식사·표정·수면 변화로 불편을 전달하고, 의사 표현 지원과 치료 필요성·부담·전문 진료를 조율하는 노트입니다.",
  "situation": "예산에서 치매가 있는 부모님을 돌보고 있습니다. 최근 식사를 남기고 입 주변을 만지지만 어디가 아픈지 설명하지 못하십니다. 치과에 가자는 말에는 싫다고 하셔서 억지로 모시고 가야 할지, 그대로 기다려야 할지 고민됩니다.",
  "answer": "치매가 있다고 통증을 느끼지 않거나 모든 치료 결정을 할 수 없는 것은 아닙니다. 식사·표정·수면과 행동의 변화는 입안 불편의 단서가 될 수 있지만 다른 원인도 있어 진찰이 필요합니다. 익숙한 설명과 환경으로 의사 표현을 돕고, 현재 통증·감염의 시급성과 치료 부담을 평가해 가능한 진료나 전문기관 의뢰를 계획합니다.",
  "checks": [
    "평소와 달라진 식사량·씹는 쪽·얼굴을 만지는 행동·수면·표정의 시작 시점과 상황을 기록합니다.",
    "치아·잇몸·틀니 문제와 함께 삼킴, 전신 상태·복용약·이동 및 자세 유지의 어려움을 의료진에게 알립니다.",
    "본인이 이해하고 표현할 수 있도록 어떤 지원이 필요한지, 필요한 처치의 이득·부담·대안과 의사결정 절차를 담당팀과 확인합니다."
  ],
  "choices": [
    {
      "condition": "익숙한 지원 아래 필요한 진찰·처치를 받아들일 수 있다면",
      "option": "편한 시간대와 짧은 설명, 휴식 등을 활용해 우선순위를 나누어 진료합니다.",
      "limit": "당일 모든 치료를 마치는 것이 목표는 아니며 상태와 반응에 따라 계획을 조정합니다."
    },
    {
      "condition": "고통이 크거나 일반 진료 환경에서 안전하게 진행하기 어렵다면",
      "option": "치과와 기존 의료팀이 함께 전문 진료·진정 또는 마취 평가 등 적합한 경로를 검토합니다.",
      "limit": "보호자 편의를 이유로 일괄 진정하거나 치매라는 이유만으로 필요한 통증 치료를 포기하지 않습니다."
    }
  ],
  "unknown": "식사 거부나 화를 내는 행동만으로 치통을 확진할 수 없습니다. 반대로 아프다는 말을 하지 않는다고 구강 문제가 없다고 단정하지 마세요. 강제로 입을 벌리거나 음식·약에 진정 성분을 몰래 섞는 방법으로 방문을 준비해서는 안 됩니다.",
  "prepare": [
    "평소 모습과 최근 변화의 차이를 적은 메모, 기존 치과 기록과 사용 중인 틀니",
    "처방약·알레르기·전신 질환과 삼킴·이동·의사소통 관련 정보",
    "본인이 편안해하는 시간·설명 방법·익숙한 동행자, 기존 의료팀 연락 창구"
  ],
  "localHeading": "예산에서 부모님과 치과 이동을 준비한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 예약할 때 치매 진단뿐 아니라 현재 불편, 이동·자세·의사소통 지원의 필요를 구체적으로 알리세요. 필요한 진료 환경이나 전문기관 의뢰가 있는지 확인하고, 장거리 이동의 부담과 진찰의 시급성을 함께 고려해 계획합니다. 방문진료나 마취 진료의 제공을 이 글에서 약속하지 않습니다.",
  "related": [
    {
      "title": "틀니 치료 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    }
  ],
  "sources": [
    {
      "title": "King’s College Hospital NHS · 치매 환자의 구강 관리와 통증 단서",
      "href": "https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-1031.1-mouth-care-for-people-with-dementia.pdf"
    },
    {
      "title": "NICE NG48 · 구강 통증·감염, 돌봄과 진료 연결",
      "href": "https://www.nice.org.uk/guidance/ng48/chapter/Recommendations"
    },
    {
      "title": "NHS · 치매 환자 돌봄과 식사·구강 불편",
      "href": "https://www.nhs.uk/conditions/dementia/living-with-dementia/looking-after-someone/"
    },
    {
      "title": "Alzheimer’s Society · 치매와 치과 치료의 의사결정 지원",
      "href": "https://www.alzheimers.org.uk/get-support/living-with-dementia/dental-treatment-dementia"
    }
  ],
  "updated": "2026-11-03",
  "publishedAt": "2026-11-03T20:49:06+09:00"
},
{
  "slug": "dry-mouth-dry-eyes-sjogrens-evaluation",
  "publishedAt": "2026-11-05T09:00:00+09:00",
  "title": "입도 마르고 눈도 뻑뻑해요. 충치 치료만 받을까요, 쇼그렌 검사를 해야 할까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "구강건조",
  "concern": "다른 병원 검사도 필요할까요",
  "description": "당진에서 입과 눈의 건조가 함께 지속될 때, 구강건조 평가와 쇼그렌병 검사 상담을 어떻게 연결할지 정리합니다.",
  "situation": "당진에서 지내며 물을 자주 마셔도 입이 마르고 눈까지 뻑뻑합니다. 충치가 늘어 치과에 가려는데, 검색에서 본 쇼그렌병을 검사해야 하는지 걱정됩니다.",
  "answer": "입과 눈이 함께 마른다고 쇼그렌병으로 확정되는 것은 아닙니다. 약과 생활·질환 이력을 살피고 구강 상태를 확인한 뒤, 필요하면 의과의 눈·혈액·침샘 관련 평가를 연결합니다. 원인 검사가 진행되는 동안에도 충치와 입안 불편을 관리할 수 있습니다.",
  "checks": [
    "입과 눈의 건조가 각각 언제 시작했고 매일 지속되는지 확인합니다.",
    "처방약·감기약·수면 보조제 등 복용 목록과 변경 시점을 정리합니다.",
    "충치·입안 감염·침샘 부기 등 현재 치료할 문제를 구분합니다.",
    "눈 증상이나 관절 불편 등 함께 알릴 변화와 이전 검사 결과를 준비합니다."
  ],
  "choices": [
    {
      "condition": "입마름과 충치가 주된 불편이면",
      "option": "치과에서 침·치아·점막 상태와 충치 위험을 평가하고 보호 계획을 세웁니다.",
      "limit": "치과 검사 하나로 전신 자가면역질환을 확정하거나 배제하지 않습니다."
    },
    {
      "condition": "눈 건조 등 다른 증상이 함께 지속되면",
      "option": "주치의나 관련 진료과와 검사 필요성·의뢰 경로를 상의합니다.",
      "limit": "모든 분에게 같은 혈액검사나 침샘 조직검사를 시행하는 것은 아닙니다."
    },
    {
      "condition": "복용약 변경과 증상이 겹치면",
      "option": "처방한 의료진에게 건조 증상과 일상 영향을 전달합니다.",
      "limit": "스스로 약을 끊거나 양을 줄이지 않습니다."
    }
  ],
  "unknown": "건조의 원인, 검사 종류와 해석, 침 분비를 돕는 처방의 적합성은 개인별로 다릅니다. 자가 체크리스트나 항체 수치 하나만으로 쇼그렌병을 판단하지 마세요.",
  "prepare": [
    "건조 시작 시점과 물 없이 먹기 어려운 음식 등 구체적 불편",
    "현재 모든 약의 이름·용량과 최근 변경 내역",
    "안과·내과 검사 결과가 있다면 사본과 진료기관",
    "충치 치료 이력과 내원 간격·이동 가능한 시간"
  ],
  "localHeading": "당진에서 구강건조 상담을 준비한다면",
  "localAdvice": "당진에서 천안 불당동 서울비디치과로 구강건조 상담을 오신다면 눈 증상과 의과 진료 여부를 함께 알려 주세요. 첫 방문에서 확인할 구강 문제와 다른 과에 전달할 내용을 나누면 반복 이동 부담을 줄이는 데 도움이 됩니다. 필요한 의과 검사나 진료를 이 치과에서 모두 제공한다는 뜻은 아닙니다.",
  "related": [
    {
      "title": "충치 치료 전 고민 가이드",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "약을 먹은 뒤 입이 마를 때",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    },
    {
      "title": "오시는 길",
      "href": "/directions"
    }
  ],
  "sources": [
    {
      "title": "미국 국립치의학연구소 NIDCR — 쇼그렌병",
      "href": "https://www.nidcr.nih.gov/health-info/sjogrens-disease"
    },
    {
      "title": "미국 국립관절염·근골격·피부질환연구소 NIAMS — 쇼그렌병 진단과 치료",
      "href": "https://www.niams.nih.gov/health-topics/sjogrens-disease/diagnosis-treatment-and-steps-to-take"
    },
    {
      "title": "미국 국립치의학연구소 NIDCR — 구강건조의 원인과 관리",
      "href": "https://www.nidcr.nih.gov/health-info/dry-mouth"
    },
    {
      "title": "미국치과의사협회 ADA — 쇼그렌병과 구강 관리",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/sjogren-disease/"
    }
  ],
  "updated": "2026-11-05"
},
{
  "slug": "parkinsons-dental-treatment-movement",
  "publishedAt": "2026-11-05T09:00:00+09:00",
  "title": "파킨슨병 때문에 진료 중 몸이 움직여요. 치과 치료를 받을 수 있을까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "치과 진료",
  "concern": "몸이 뜻대로 움직이지 않아요",
  "description": "서산에서 파킨슨병의 떨림·불수의운동과 삼킴 불편이 있는 분이 치과 진료의 시간·자세·도움과 진료 환경을 상담하는 방법입니다.",
  "situation": "서산에서 생활하며 파킨슨병 치료를 받고 있습니다. 치과 의자에 누우면 몸이 움직이거나 침을 삼키기 힘들어 치료 중 다칠까 걱정됩니다.",
  "answer": "떨림이나 불수의운동이 있다고 치과 치료가 모두 불가능한 것은 아닙니다. 평소 약 복용과 움직임이 편한 시간, 자세·삼킴·이동 문제를 미리 공유해 진료 길이와 방법을 조정합니다. 조정만으로 어렵다면 필요한 진료 환경이나 협진을 검토하되, 스스로 약을 추가하거나 중단하지 않습니다.",
  "checks": [
    "평소 약 복용 시각과 움직임이 비교적 편한 시간을 확인합니다.",
    "의자에 기대거나 일어날 때 어지럼, 삼킴·기침 문제를 알립니다.",
    "통증·충치·틀니 불편 등 우선 해결할 문제를 구분합니다.",
    "동행·이동 보조와 의사소통에 필요한 도움을 확인합니다."
  ],
  "choices": [
    {
      "condition": "짧은 진료와 자세 조정으로 진행할 수 있다면",
      "option": "쉬는 신호와 중단 방법을 정하고 필요한 치료를 나누어 계획합니다.",
      "limit": "진료 중 몸 상태에 따라 그날 범위가 바뀔 수 있습니다."
    },
    {
      "condition": "불수의운동이나 삼킴 문제가 안전한 처치를 어렵게 한다면",
      "option": "파킨슨 진료팀과 정보를 공유하고 적절한 치과 진료 환경·의뢰를 검토합니다.",
      "limit": "진정이나 전신마취가 자동으로 정답이 되지 않습니다."
    },
    {
      "condition": "집에서 양치나 틀니 관리가 어려워졌다면",
      "option": "손잡이·도구·도움 방식과 예방 계획을 현재 능력에 맞춰 조정합니다.",
      "limit": "보호자가 무리하게 입을 벌리거나 본인 의사 없이 진행하지 않습니다."
    }
  ],
  "unknown": "이 글은 개인별 약 복용 시간이나 용량 변경 지시가 아닙니다. 어떤 치료·마취가 가능한지, 필요한 병원과 동행 조건은 현재 상태와 처치 범위를 평가한 뒤 정합니다.",
  "prepare": [
    "전체 약목록과 실제 복용 시간표",
    "움직임이 편한 시간과 최근 변화",
    "사레·삼킴 평가 및 진료 기록이 있다면 사본",
    "이동 보조기 사용 여부와 동행 가능한 일정"
  ],
  "localHeading": "서산에서 치과 진료 상담을 준비한다면",
  "localAdvice": "서산에서 천안 불당동 서울비디치과 방문을 준비한다면 파킨슨병이라는 진단명에 더해 의자 이동과 삼킴·움직임의 실제 어려움을 예약 전에 알려 주세요. 첫 방문의 평가 범위와 필요한 지원을 확인하면 장거리 이동 계획에 도움이 됩니다. 이곳에서 모든 형태의 진정·전신마취나 방문진료를 제공한다고 약속하는 것은 아닙니다.",
  "related": [
    {
      "title": "진정치료를 고민할 때 확인할 가이드",
      "href": "/guide/regret/sedation"
    },
    {
      "title": "틀니 치료와 관리 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "오시는 길",
      "href": "/directions"
    }
  ],
  "sources": [
    {
      "title": "캐나다치과의사협회 JCDA — 파킨슨병 환자의 치과 진료",
      "href": "https://jcda.ca/l10"
    },
    {
      "title": "Parkinson’s UK — 입과 치아의 변화 및 치과 방문",
      "href": "https://www.parkinsons.org.uk/information/symptoms/non-motor/mouth-dental-changes"
    },
    {
      "title": "영국 NHS — 파킨슨병 치료와 삼킴·의사소통 지원",
      "href": "https://www.nhs.uk/conditions/parkinsons-disease/treatment/"
    }
  ],
  "updated": "2026-11-05"
},
{
  "slug": "jaw-asymmetry-braces-or-jaw-surgery",
  "publishedAt": "2026-11-05T09:00:00+09:00",
  "title": "턱이 비뚤어져 양악수술을 권해요. 교정만으로는 안 될까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "치아교정",
  "concern": "치료 선택이 서로 달라요",
  "description": "천안에서 턱 비대칭과 맞물림 문제로 수술교정을 권유받았을 때, 치아교정의 범위와 턱수술의 목표·부담을 비교할 질문입니다.",
  "situation": "천안에서 턱이 한쪽으로 치우치고 씹는 것이 불편해 상담을 받았습니다. 치아교정만 생각했는데 턱수술까지 권유받아 결정을 못 하고 있습니다.",
  "answer": "치아 위치와 턱뼈의 관계는 구분해 평가합니다. 교정만으로 개선할 수 있는 부분과 한계, 수술을 함께 했을 때의 목표와 위험을 같은 자료로 비교해야 합니다. 비대칭이 있다는 이유만으로 모든 분에게 양악수술이 필요한 것은 아니며, 수술을 택하기 전에 교정·구강악안면외과의 평가와 본인의 우선순위를 함께 확인합니다.",
  "checks": [
    "가장 불편한 것이 씹기·입 다물기·외형 중 무엇인지 정리합니다.",
    "치아의 기울기와 턱뼈 위치 중 계획이 바꾸려는 부분을 확인합니다.",
    "수술 없이 얻을 변화와 남을 한계를 설명받습니다.",
    "수술 전후 교정·회복·감각 변화 등 부담과 대안을 비교합니다."
  ],
  "choices": [
    {
      "condition": "치아 이동만으로 원하는 범위의 개선이 가능하다면",
      "option": "교정 계획과 남는 골격·외형의 한계를 검토합니다.",
      "limit": "모든 비대칭이나 턱 관계를 치아 이동만으로 바꿀 수는 없습니다."
    },
    {
      "condition": "턱뼈 위치의 변화가 치료 목표에 필요하다면",
      "option": "교정과 구강악안면외과의 공동 평가로 수술교정 계획을 확인합니다.",
      "limit": "위턱·아래턱·양쪽 수술 중 어떤 범위가 필요한지는 개별 판단입니다."
    },
    {
      "condition": "목표와 부담을 아직 받아들이기 어렵다면",
      "option": "결정 전에 자료를 받아 다른 의견이나 추가 설명을 구합니다.",
      "limit": "장치 부착이나 발치 등 되돌리기 어려운 단계에 앞서 계획의 방향을 확인합니다."
    }
  ],
  "unknown": "사진만으로 수술 필요성이나 결과를 예측할 수 없습니다. 좌우가 완벽히 같아지는 결과, 턱관절 통증의 해소, 회복 기간과 비용은 보장할 수 없으며 수술 시행기관과 지원 체계를 별도로 확인해야 합니다.",
  "prepare": [
    "현재 불편과 치료 후 바라는 변화의 우선순위",
    "이전 교정·발치·외상 기록과 기존 영상·사진",
    "기존 상담의 수술 범위·교정 순서·예상 일정 문서",
    "직장·학업·돌봄·이동에서 조정 가능한 기간"
  ],
  "localHeading": "천안에서 치아교정 상담을 준비한다면",
  "localAdvice": "천안 불당동 서울비디치과에서 치아교정 상담을 준비한다면 턱수술 권유를 받은 사실과 기존 자료를 가져오세요. 이 글은 이 병원에서 양악수술을 시행한다는 안내가 아닙니다. 수술교정의 적합성, 실제 수술기관과 협진·응급 연락 체계는 별도로 확인해야 합니다.",
  "related": [
    {
      "title": "치아교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "부정교합 치료 전후 고민 가이드",
      "href": "/guide/regret/malocclusion"
    },
    {
      "title": "교정 치료 전 고민 가이드",
      "href": "/guide/regret/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "영국 구강악안면외과학회 BAOMS — 턱교정 수술 안내",
      "href": "https://www.baoms.org.uk/patients/procedures/5/jaw_surgery__british_orthodontic_society_website"
    },
    {
      "title": "Dorset County Hospital NHS — 수술교정의 평가와 선택",
      "href": "https://dchft.nhs.uk/leaflets/orthognathic-surgery/"
    },
    {
      "title": "Cambridge University Hospitals NHS — 턱교정 수술의 동의와 위험",
      "href": "https://www.cuh.nhs.uk/patient-information/patient-information-and-consent-to-jaw-or-chin-corrective-surgery-orthognathic-surgery/"
    }
  ],
  "updated": "2026-11-05"
},
{
  "slug": "pregnancy-bleeding-gum-lump",
  "publishedAt": "2026-11-05T09:00:00+09:00",
  "title": "임신 중 잇몸에 빨간 혹이 생겨 피가 나요. 출산할 때까지 기다려도 될까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "잇몸 불편",
  "concern": "임신 중 치료가 걱정돼요",
  "description": "아산에서 임신 중 피가 잘 나는 잇몸 혹을 발견했을 때, 임신성 변화와 다른 병변의 평가·관찰·처치 시점을 상담하는 방법입니다.",
  "situation": "아산에서 임신 중이며 잇몸 한곳에 빨간 혹이 생겼습니다. 양치나 식사 때 피가 나지만 치과 치료가 아기에게 해로울까 봐 출산 뒤까지 기다릴지 고민합니다.",
  "answer": "임신 중에는 잇몸 염증이나 화농성 육아종처럼 피가 잘 나는 병변이 생길 수 있지만, 모든 잇몸 혹을 임신성 변화라고 단정할 수 없습니다. 먼저 치과에서 확인하고 크기 변화·출혈·식사 불편과 임신 상태에 따라 관리·관찰 또는 필요한 처치를 결정합니다. 임신했다는 이유만으로 필요한 진료를 모두 출산 뒤로 미루지는 않습니다.",
  "checks": [
    "혹을 처음 본 시점과 커지는 속도·출혈 양상을 정리합니다.",
    "양치할 때만 피가 나는지, 자극 없이도 지속되는지 구분합니다.",
    "임신 주수·분만 예정일·고위험 임신 여부와 약을 알립니다.",
    "관찰할 근거와 다시 확인할 날짜·먼저 연락할 변화를 묻습니다."
  ],
  "choices": [
    {
      "condition": "진찰 뒤 임신 관련 양성 변화로 판단되고 불편이 크지 않다면",
      "option": "잇몸 관리와 자극 요인을 조정하고 경과 확인을 계획할 수 있습니다.",
      "limit": "출산 후 줄어들 가능성이 있어도 모든 병변이 저절로 없어지는 것은 아닙니다."
    },
    {
      "condition": "출혈이나 식사 방해가 반복되거나 진단 확인이 필요하면",
      "option": "추가 검사 또는 처치의 필요성과 시기를 개별적으로 상의합니다.",
      "limit": "사진·증상만으로 제거 방법과 조직검사 여부를 정하지 않습니다."
    },
    {
      "condition": "출혈이 멎지 않거나 빠른 부기·전신 이상이 동반되면",
      "option": "예약을 앞당겨 신속한 평가가 필요한지 문의합니다.",
      "limit": "임신성 변화라는 추측으로 심한 증상을 참지 않습니다."
    }
  ],
  "unknown": "혹의 성격, 자연 호전 가능성, 처치나 마취·약의 선택은 진찰과 임신 상태에 따라 달라집니다. 임신종이라는 표현을 들었다고 암으로 오해하거나, 반대로 진찰 없이 양성이라고 확신하지 마세요.",
  "prepare": [
    "임신 주수와 산과에서 받은 주의사항",
    "사용 중인 처방약·영양제·연고·가글 목록",
    "자극 없이 찍을 수 있는 이전 사진과 변화 시점",
    "출혈·통증·식사·양치에 미치는 영향"
  ],
  "localHeading": "아산에서 잇몸 불편 상담을 준비한다면",
  "localAdvice": "아산에서 천안 불당동 서울비디치과로 잇몸 불편 상담을 계획한다면 임신 주수와 출혈 양상을 먼저 알려 주세요. 필요한 경우 산과와 어떤 정보를 확인할지, 첫 방문이 진찰·관리인지 처치까지 고려하는지 문의하면 이동과 일정 계획에 도움이 됩니다. 임신 중이라고 일률적으로 같은 치료 시점을 적용하지 않습니다.",
  "related": [
    {
      "title": "잇몸 치료 전 고민 가이드",
      "href": "/guide/regret/gum"
    },
    {
      "title": "스케일링 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "임신 중 치통과 검사 걱정",
      "href": "/concerns/toothache-early-pregnancy-xray-worry"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA — 임신 중 구강 변화와 치과 진료",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/pregnancy"
    },
    {
      "title": "미국치과의사협회 MouthHealthy — 임신성 잇몸 변화와 임신종",
      "href": "https://www.mouthhealthy.org/life-stages/pregnancy/pregnancy-dental-concerns"
    },
    {
      "title": "유럽치주학회 EFP — 임신 중 구강건강과 임신종의 관찰",
      "href": "https://www.efp.org/for-patients/gum-disease-general-health/oral-health-pregnancy/related-materials/reports/womens-oral-health-during-pregnancy/"
    }
  ],
  "updated": "2026-11-05"
},
{
  "slug": "pacemaker-ultrasonic-scaling-dental-care",
  "publishedAt": "2026-11-06T09:00:00+09:00",
  "title": "심장박동기가 있는데 스케일링을 받아도 될까요? 기계가 심장에 영향을 줄까 봐 겁나요.",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "스케일링",
  "concern": "지병 때문에 치료가 걱정돼요",
  "description": "홍성에서 심장박동기나 삽입형 제세동기를 지닌 채 치과 진료를 준비할 때, 장치 정보·심장 상태·사용 기구를 확인하며 상담하는 방법입니다.",
  "situation": "홍성에서 심장박동기를 삽입한 뒤 지내고 있습니다. 잇몸에서 피가 나 스케일링을 받고 싶지만, 치과의 초음파 기구가 심장 장치에 영향을 줄까 봐 예약을 미루고 있습니다.",
  "answer": "심장박동기나 삽입형 제세동기가 있다고 모든 치과 진료가 금지되지는 않습니다. 다만 삽입된 장치와 치과 기구의 종류, 제조사 안내와 현재 심장 상태를 확인해 사용 방법과 필요한 협진을 정해야 합니다. 장치 식별카드와 약 목록을 먼저 알리고, 기계 사용 가능 여부를 환자분이 혼자 판단하지 않는 것이 좋습니다.",
  "checks": [
    "박동기인지 제세동기인지, 제조사·모델·삽입 시기를 확인합니다.",
    "최근 장치 점검 결과와 실신·어지럼·흉통 등 변화가 있었는지 알립니다.",
    "스케일링·충치 치료 등 이번에 필요한 처치와 사용 기구를 구분해 묻습니다.",
    "심장 담당 의료진에게 추가로 확인할 내용과 진료 중 불편을 알릴 방법을 정합니다."
  ],
  "choices": [
    {
      "condition": "장치 정보와 심장 상태를 확인해 예정 진료가 가능하다고 판단되면",
      "option": "적합한 기구와 사용 조건을 정해 필요한 치과 치료를 계획합니다.",
      "limit": "같은 박동기 환자라도 모든 장비·처치에 같은 안내를 적용하지 않습니다."
    },
    {
      "condition": "장치 정보가 불명확하거나 최근 심장 증상이 있다면",
      "option": "심장 담당 의료진과 필요한 정보를 확인한 뒤 진료 순서를 조정합니다.",
      "limit": "서류 확인이 필요하다는 이유로 심한 통증이나 감염 증상까지 방치하지 않습니다."
    }
  ],
  "unknown": "일반적인 장치 안전 안내만으로 개인의 스케일링 가능 여부를 확정할 수 없습니다. 환자분이 자석을 대거나 장치를 끄고 설정을 바꾸는 방식으로 준비해서는 안 됩니다.",
  "prepare": [
    "심장 장치 식별카드 또는 모델 정보",
    "최근 심장 진료·장치 점검 시기와 연락 가능한 진료과",
    "처방약·일반약 목록과 최근 바뀐 약",
    "잇몸 출혈·치통과 심장 증상을 구분한 메모"
  ],
  "localHeading": "홍성에서 스케일링 상담을 준비한다면",
  "localAdvice": "홍성에서 천안 불당동 서울비디치과로 이동하기 전에 심장 장치가 있다는 사실과 원하는 치과 진료를 알려 주세요. 첫 방문에서 필요한 확인과 심장 진료과 자료를 미리 문의하면 이동 계획을 세우는 데 도움이 됩니다. 당일 처치 가능 여부나 모든 기구의 안전성을 전화만으로 보장받으려 하기보다 확인할 순서를 정해 두세요.",
  "related": [
    {
      "title": "스케일링 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "잇몸 치료 전 고민 가이드",
      "href": "/guide/regret/gum"
    },
    {
      "title": "심장 판막과 치과 예방 항생제 상담",
      "href": "/concerns/heart-valve-antibiotics-before-dental-scaling"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA — 심장 삽입장치와 전자 치과 기구",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/cardiac-implanted-devices-and-electronic-dental-instruments"
    },
    {
      "title": "미국심장협회 AHA — 박동기·제세동기와 의료 기기 사용",
      "href": "https://www.heart.org/en/health-topics/arrhythmia/prevention--treatment-of-arrhythmia/devices-that-may-interfere-with-icds-and-pacemakers"
    },
    {
      "title": "미국심장협회 AHA — 박동기 생활 관리와 연락할 증상",
      "href": "https://www.heart.org/en/health-topics/arrhythmia/prevention--treatment-of-arrhythmia/living-with-your-pacemaker"
    },
    {
      "title": "미국심장협회 AHA — 감염성 심내막염과 예방 항생제 대상",
      "href": "https://www.heart.org/en/health-topics/infective-endocarditis"
    }
  ],
  "updated": "2026-11-06"
},
{
  "slug": "child-extensive-cavities-general-anesthesia-decision",
  "publishedAt": "2026-11-06T09:00:00+09:00",
  "title": "아이 충치가 많아 전신마취를 권해요. 어린아이를 재워서 치료해야 할까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "충치",
  "concern": "치료 방법을 결정하기 어려워요",
  "description": "예산에서 여러 유치의 충치로 전신마취 치료를 권유받았을 때, 치료 필요성·다른 방법·마취 평가·돌봄 계획을 나누어 상담하는 방법입니다.",
  "situation": "예산에서 어린아이의 여러 충치를 치료하려고 합니다. 아이가 입을 오래 벌리기 어려워 전신마취를 권유받았지만 마취 위험과 치료를 미뤘을 때의 문제 사이에서 결정을 못 하고 있습니다.",
  "answer": "충치 개수나 나이만으로 전신마취를 결정하지 않습니다. 통증·감염과 치료 범위, 아이의 발달·협조 가능성, 이전 진료 경험, 건강 상태와 다른 방법의 한계를 함께 평가합니다. 전신마취가 필요한 근거와 기다리거나 나누어 치료할 때의 부담, 실제 마취 담당자·시설·회복 관찰 계획을 설명받아야 합니다.",
  "checks": [
    "치아별로 지금 필요한 치료와 미뤘을 때의 변화를 구분해 묻습니다.",
    "적응 진료·국소마취·진정 등 다른 방법의 가능성과 한계를 확인합니다.",
    "알레르기·복용약·코골이·최근 감기·과거 마취 문제를 알립니다.",
    "마취 평가·감시·회복 확인을 누가 맡고 귀가 후 어디로 연락하는지 확인합니다."
  ],
  "choices": [
    {
      "condition": "치료량이 적고 안전하게 협조를 얻을 가능성이 있다면",
      "option": "적응 과정이나 나누어 치료하는 방법 등을 검토할 수 있습니다.",
      "limit": "통증·감염이 있는데 적응만 무기한 기다리는 계획은 피합니다."
    },
    {
      "condition": "치료 범위가 크고 다른 방법으로 필요한 진료를 안전하게 하기 어렵다면",
      "option": "전신마취의 이점·위험과 적합한 진료 환경을 평가합니다.",
      "limit": "부모나 의료진의 편의만으로 선택하거나 무위험이라고 설명할 수 없습니다."
    }
  ],
  "unknown": "아이마다 건강 상태와 필요한 치과 처치가 달라 마취 방법·치료 시간·귀가 시점을 미리 확정할 수 없습니다. 이 글은 서울비디치과의 소아 전신마취 시행이나 당일 치료 가능 여부를 안내하는 문서가 아닙니다.",
  "prepare": [
    "치아별 진단·치료 계획과 기존 영상이 있다면 준비",
    "아이의 질환·약·알레르기·이전 마취 기록",
    "잠잘 때 코골이·호흡 문제와 최근 감기·기침 여부",
    "동행 보호자와 귀가 후 돌봄 가능 시간"
  ],
  "localHeading": "예산에서 아이 충치 상담을 준비한다면",
  "localAdvice": "예산에서 천안 불당동 서울비디치과로 아이 충치 상담을 계획한다면 아이의 나이와 이전 진료 경험, 전신마취 권유 내용을 먼저 알려 주세요. 현재 평가 가능한 범위와 필요한 전문기관 안내 여부를 확인하세요. 실제 마취 진료가 정해진 기관에서는 식사·복약·이동·귀가 후 관찰 지침을 따로 받아야 합니다.",
  "related": [
    {
      "title": "충치 치료 전 고민 가이드",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "유치 충치 치료가 필요한지 고민될 때",
      "href": "/concerns/baby-molar-cavity-treat-before-falling-out"
    },
    {
      "title": "아이 웃음가스 진료가 걱정될 때",
      "href": "/concerns/child-nitrous-oxide-mask-anxiety"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD — 행동 유도와 전신마취의 적응·대안",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/behavior-guidance-for-the-pediatric-dental-patient/"
    },
    {
      "title": "미국소아과학회 AAP — 아이 치과 진정·마취와 담당 인력",
      "href": "https://www.healthychildren.org/English/healthy-living/oral-health/Pages/Anesthesia-or-Sedation-for-Your-Childs-Dental-Work.aspx"
    },
    {
      "title": "미국치과의사협회 ADA — 보호자가 물어볼 마취 안전 질문",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/anesthesia-and-sedation-for-your-child"
    },
    {
      "title": "미국소아과학회 AAP — 소아 전신마취 전 건강 정보와 준비",
      "href": "https://www.healthychildren.org/English/health-issues/conditions/treatments/Pages/Procedures-With-Anesthesia.aspx"
    },
    {
      "title": "NHS — 치과 감염에서 신속한 평가가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-06"
},
{
  "slug": "kidney-transplant-immunosuppressants-dental-treatment",
  "publishedAt": "2026-11-06T09:00:00+09:00",
  "title": "신장이식 후 면역억제제를 먹는데 치과 치료를 받아도 될까요? 감염이 무서워 미루고 있어요.",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "신장이식",
  "concern": "지병 때문에 치료가 걱정돼요",
  "description": "당진에서 신장이식 후 면역억제제를 복용하며 치과 진료를 고민할 때, 이식팀과 확인할 정보·약·감염 증상·치료 시점을 나누어 상담하는 방법입니다.",
  "situation": "당진에서 신장이식 후 면역억제제를 복용하고 있습니다. 충치나 잇몸 불편이 있어도 치료받다 감염될까 두려워 미뤄 왔고, 약을 잠시 쉬어야 하는지까지 고민됩니다.",
  "answer": "신장이식 후에도 필요한 구강 평가와 관리가 중요합니다. 치료 시기와 범위는 이식 후 경과, 최근 거부반응 치료·감염 여부, 현재 신장 기능과 약, 필요한 치과 처치를 함께 확인해 정합니다. 면역억제제를 임의로 중단하지 말고 치과와 이식 담당팀이 필요한 정보를 공유하도록 요청하세요.",
  "checks": [
    "이식 시기와 최근 입원·거부반응 치료·약 변경을 알립니다.",
    "현재 약 이름·용량·복용 시각과 약 알레르기를 준비합니다.",
    "통증·부기·열·입안 상처가 언제부터 어떻게 변했는지 설명합니다.",
    "첫 진찰과 이후 처치에서 필요한 협진·검사·처방 확인을 나눠 묻습니다."
  ],
  "choices": [
    {
      "condition": "전신 상태가 안정적이고 예정된 치과 처치 조건이 확인되면",
      "option": "필요한 치료와 정기 구강 관리를 개별 계획에 따라 진행합니다.",
      "limit": "이식 후 지난 기간만으로 모든 처치의 안전성을 판단하지 않습니다."
    },
    {
      "condition": "최근 이식·거부반응 치료 또는 상태 변화가 있다면",
      "option": "긴급성에 따라 이식팀과 진료 시기·장소·약을 조정합니다.",
      "limit": "정기 치료를 조정하는 것과 감염이 의심되는 증상을 방치하는 것은 다릅니다."
    },
    {
      "condition": "부기·열·전신 불편 등 감염이 의심되면",
      "option": "치과와 이식팀에 신속히 연락해 평가 경로를 정합니다.",
      "limit": "숨쉬거나 삼키기 어려운 심한 부기는 응급 평가가 우선입니다."
    }
  ],
  "unknown": "이식 환자 모두에게 같은 대기 기간이나 항생제 처방을 적용할 수 없습니다. 치과 처방약도 기존 약과의 상호작용 및 현재 상태를 확인해야 하며, 전에 남은 약으로 대신하지 않습니다.",
  "prepare": [
    "이식 담당 진료과·연락처와 최근 외래 요약",
    "최신 복약 목록과 최근 변경 내역",
    "최근 검사 자료 중 의료진이 요청한 항목",
    "현재 치과 증상과 예정된 치료 설명"
  ],
  "localHeading": "당진에서 신장이식 후 치과 상담을 준비한다면",
  "localAdvice": "당진에서 천안 불당동 서울비디치과로 상담을 준비한다면 이식 사실과 면역억제제 복용, 현재 증상을 예약 때 알려 주세요. 이식 병원 자료가 먼저 필요한지와 첫날 평가 범위를 확인하면 불필요한 이동을 줄일 수 있습니다. 필요한 경우 이식팀과 연계되는 진료기관을 안내받을 수 있으며 모든 치료가 현장에서 가능하다고 미리 가정하지 마세요.",
  "related": [
    {
      "title": "충치 치료 전 고민 가이드",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "잇몸 치료 전 고민 가이드",
      "href": "/guide/regret/gum"
    },
    {
      "title": "약 복용 후 구강건조와 충치 상담",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    }
  ],
  "sources": [
    {
      "title": "Cambridge University Hospitals NHS — 신장이식 후 감염·약·치과 관리",
      "href": "https://www.cuh.nhs.uk/patient-information/kidney-transplant-guide-information-for-patients-after-a-kidney-transplant/"
    },
    {
      "title": "Leeds Teaching Hospitals NHS — 신장이식 후 약 변경과 새 약 확인",
      "href": "https://www.leedsth.nhs.uk/patients/resources/medicines-after-your-renal-transplant/"
    },
    {
      "title": "미국신장재단 NKF — 신장이식 후 면역억제제와 장기 관리",
      "href": "https://www.kidney.org/kidney-topics/life-kidney-transplant"
    },
    {
      "title": "NHS SDCEP — 면역저하 환자의 치과 감염과 응급 평가",
      "href": "https://sdcepdentalprescribing.nhs.scot/guidance/bacterial-infections/dental-abscess/"
    }
  ],
  "updated": "2026-11-06"
},
{
  "slug": "hemophilia-tooth-extraction-bleeding-plan",
  "publishedAt": "2026-11-06T09:00:00+09:00",
  "title": "혈우병이 있는데 이를 빼야 한대요. 피가 멎지 않을까 봐 치과 치료가 두렵습니다.",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "발치",
  "concern": "지병 때문에 치료가 걱정돼요",
  "description": "서산에서 혈우병으로 발치나 치과 치료를 준비할 때, 혈액내과 협진·개별 지혈 계획·진료 장소와 귀가 후 연락 기준을 확인하는 방법입니다.",
  "situation": "서산에서 혈우병 치료를 받고 있으며 치아를 빼야 한다는 설명을 들었습니다. 과거 피가 오래 났던 기억 때문에 치료가 무섭고, 작은 충치 진료도 모두 위험할까 걱정됩니다.",
  "answer": "혈우병이 있다고 모든 치과 진료가 불가능한 것은 아닙니다. 다만 발치처럼 출혈 위험이 있는 처치는 혈우병 담당팀과 치과·구강악안면외과가 질환의 유형·중증도·현재 치료·억제인자 여부와 시술 범위를 확인해 개별 지혈 계획을 세워야 합니다. 약·주사 용량이나 일정을 환자분이 스스로 조절하지 않습니다.",
  "checks": [
    "정확한 진단과 현재 혈우병 치료, 억제인자 여부를 확인합니다.",
    "과거 발치·수술 후 출혈과 추가 지혈 치료 경험을 알립니다.",
    "진찰·충전·마취·발치 등 예정된 처치를 구체적으로 구분합니다.",
    "사전 지혈 준비·시술 장소·관찰·귀가 후 연락 계획을 문서로 확인합니다."
  ],
  "choices": [
    {
      "condition": "출혈 위험이 낮은 평가와 일반 진료가 필요하다면",
      "option": "담당팀의 안내와 치과 평가에 따라 가능한 진료 범위를 정합니다.",
      "limit": "모든 처치가 낮은 위험인 것은 아니며 잇몸 상태와 마취 방법도 고려합니다."
    },
    {
      "condition": "발치나 수술 등 출혈 대비가 필요한 처치라면",
      "option": "혈우병 담당팀과 연계해 지혈 치료와 적절한 기관을 계획합니다.",
      "limit": "필요한 약·검사·관찰을 제공할 수 있는지 확인하기 전에 시술 일정을 확정하지 않습니다."
    },
    {
      "condition": "이미 출혈이 지속되거나 부기·호흡 문제가 있다면",
      "option": "기존 응급 계획과 담당팀 안내에 따라 신속히 평가받습니다.",
      "limit": "심한 출혈·실신 느낌·호흡곤란은 정기 예약을 기다리지 말고 응급 도움을 요청합니다."
    }
  ],
  "unknown": "다른 혈우병 환자분의 주사 용량이나 지혈제 복용법을 그대로 적용할 수 없습니다. 평소 예방 치료를 받고 있어도 이번 치과 시술에 추가 준비가 필요한지는 별도로 판단해야 합니다.",
  "prepare": [
    "혈우병 진단·치료 카드와 담당팀 연락처",
    "현재 치료약과 투여 일정, 최근 변경 사항",
    "과거 출혈·억제인자·약 이상 반응 관련 기록",
    "발치할 치아와 예정 시술에 대한 치과 계획"
  ],
  "localHeading": "서산에서 혈우병 치과 상담을 준비한다면",
  "localAdvice": "서산에서 천안 불당동 서울비디치과로 상담을 준비한다면 혈우병 병력과 담당 혈액내과, 발치 권유 내용을 먼저 알려 주세요. 현재 평가 가능한 범위와 협진·의뢰가 필요한 처치를 나누어 확인하세요. 지혈 치료와 관찰이 가능한 전문기관 연계가 필요할 수 있으며, 이동 거리만으로 시술 장소를 정하지 않는 것이 좋습니다.",
  "related": [
    {
      "title": "사랑니 발치 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "신경치료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "발치 뒤 출혈이 걱정될 때",
      "href": "/concerns/extraction-bleeding-at-home-when-to-call"
    }
  ],
  "sources": [
    {
      "title": "Oxford University Hospitals NHS — 출혈질환 환자의 치과 진료와 수술 계획",
      "href": "https://www.ouh.nhs.uk/haematology/services/haemophilia/bleeding-disorders/dental-care/"
    },
    {
      "title": "Nordic Hemophilia Council — 치과 치료·지혈·마취의 협진 지침",
      "href": "https://guidelines.nordhemophilia.org/hemophilia/16DentalCare.html"
    },
    {
      "title": "NHS — 혈우병 치료와 수술·치과 진료 전 상담",
      "href": "https://www.nhs.uk/conditions/haemophilia/"
    },
    {
      "title": "NHS West and North London ICB — 조절되지 않는 출혈과 응급 치과 증상",
      "href": "https://www.westandnorthlondon.icb.nhs.uk/your-health/health-services/dentist"
    }
  ],
  "updated": "2026-11-06"
},
{
  "slug": "long-term-steroids-dental-extraction-medication-plan",
  "publishedAt": "2026-11-07T09:00:00+09:00",
  "title": "스테로이드를 오래 먹는데 이를 빼도 될까요? 약을 끊으라는 말과 늘리라는 말이 달라요.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "발치",
  "concern": "지병과 약 때문에 치료가 걱정돼요",
  "description": "천안에서 장기간 스테로이드를 복용하거나 부신기능저하를 진단받은 분이 발치 전 약 조정·치료 범위·응급 계획을 확인하며 상담하는 방법입니다.",
  "situation": "천안에서 지병 때문에 스테로이드를 꾸준히 먹고 있습니다. 아픈 이를 빼야 한다는 설명을 들었는데, 약을 줄여야 한다는 이야기와 오히려 더 필요하다는 이야기가 섞여 예약을 망설입니다.",
  "answer": "스테로이드 복용 이유와 최근 용량·기간, 부신기능저하 여부, 예정된 발치 범위와 식사 가능 여부를 함께 확인해야 합니다. 치과 치료를 이유로 약을 스스로 끊거나 다른 사람의 증량표를 따라 하지 마세요. 치과와 약을 처방한 의료진이 이번 처치에 맞는 복용·추가 보충·응급 연락 계획을 정하도록 연결하는 것이 먼저입니다.",
  "checks": [
    "약 이름·복용 이유·하루 용량·기간과 최근 감량 또는 중단 시점을 확인합니다.",
    "부신기능저하 진단, 응급 주사 처방·교육, 스테로이드 관련 안내문 여부를 알립니다.",
    "검사·국소마취 발치·진정 또는 전신마취 등 계획된 처치 범위를 구분합니다.",
    "치료 후 약과 물을 삼킬 수 있는지, 구토·발열 때 연락할 곳을 정합니다."
  ],
  "choices": [
    {
      "condition": "현재 약과 몸 상태, 치과 처치 범위가 확인되면",
      "option": "기존 복용과 필요한 추가 조치를 의료진이 정한 계획에 따라 진행합니다.",
      "limit": "추가 약 필요 여부는 모든 스테로이드 복용자에게 같지 않습니다."
    },
    {
      "condition": "최근 감량·부신기능저하·식사 제한 등 확인할 변수가 있다면",
      "option": "처방 의료진과 구체적인 발치·회복 계획을 공유하고 진료 장소와 순서를 조정합니다.",
      "limit": "자료가 부족해도 심한 통증·감염·급격한 전신 악화는 별도로 즉시 평가해야 합니다."
    }
  ],
  "unknown": "이 글은 스테로이드 용량을 정하는 표가 아닙니다. 현재 치료 중인 질환과 약의 종류·용량·기간을 모른 채 중단·증량·예방 항생제 필요성을 확정할 수 없습니다.",
  "prepare": [
    "처방전 또는 약 이름·용량이 보이는 사진",
    "최근 감량·중단 날짜와 처방 진료과 연락처",
    "부신기능 검사·응급 약 안내문이 있다면 해당 자료",
    "발치 부위의 통증·붓기·식사 상태 메모"
  ],
  "localHeading": "천안에서 발치 전 약 계획을 확인한다면",
  "localAdvice": "천안에서 불당동 서울비디치과에 발치 상담을 예약할 때 장기간 스테로이드 복용 또는 부신기능저하 사실을 먼저 알려 주세요. 이동 전 필요한 약 자료와 담당 진료과 확인 항목을 묻고, 첫 방문이 검사·계획 상담인지 처치까지 고려하는 일정인지 구분하면 도움이 됩니다. 특정 발치 방식이나 당일 시행을 전화로 보장하는 의미는 아닙니다.",
  "related": [
    {
      "title": "사랑니·발치 계획 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "신경치료와 치아 보존 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "골다공증 약을 쓰는 분의 발치 상담",
      "href": "/concerns/osteoporosis-medication-before-tooth-extraction"
    }
  ],
  "sources": [
    {
      "title": "유럽내분비학회·미국내분비학회 — 스테로이드 유발 부신기능저하 지침",
      "href": "https://www.endocrine.org/clinical-practice-guidelines/glucocorticoid-induced-adrenal-insufficiency"
    },
    {
      "title": "Cambridge University Hospitals — 부신기능저하의 스테로이드 보충과 응급 계획",
      "href": "https://www.cuh.nhs.uk/patient-information/steroid-replacement-for-adrenal-insufficiency/"
    },
    {
      "title": "NHS Specialist Pharmacy Service — 일차성 부신기능저하와 치과 처치 계획",
      "href": "https://www.sps.nhs.uk/articles/what-steroid-supplementation-is-required-for-a-patient-with-primary-adrenal-insufficiency-undergoing-a-dental-procedure/"
    },
    {
      "title": "NHS — 애디슨병과 부신위기",
      "href": "https://www.nhs.uk/conditions/addisons-disease/"
    }
  ],
  "updated": "2026-11-07"
},
{
  "slug": "stroke-recovery-dental-care-swallowing-mobility",
  "publishedAt": "2026-11-07T09:00:00+09:00",
  "title": "뇌졸중 뒤 양치도 치과 치료도 어려워졌어요. 다시 치료를 받아도 괜찮을까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "뇌졸중",
  "concern": "몸 상태에 맞춰 치료를 받고 싶어요",
  "description": "아산에서 뇌졸중 회복 중 삼킴·이동·의사소통의 어려움 때문에 치과 방문을 망설이는 분과 가족이 진료 시기와 지원 방법을 함께 정하는 고민 노트입니다.",
  "situation": "아산에서 뇌졸중 재활을 이어가는데 한쪽 손으로 양치하기 어렵고 치과 의자에 눕는 것도 걱정됩니다. 보호자는 약 때문에 피가 날까 두렵고, 환자분은 말을 천천히 하게 된 뒤 자신의 의견을 전하기가 더 어려워졌습니다.",
  "answer": "뇌졸중을 겪었다는 이유만으로 치과 치료를 모두 포기하거나, 반대로 퇴원했으니 바로 모든 처치가 가능하다고 판단하지 않습니다. 현재 신경학적 상태와 삼킴·이동·소통 능력, 복용 약, 치과 문제의 긴급도를 나눠 확인하고 재활·진료팀과 방문 계획을 연결해야 합니다. 환자분이 원하는 도움과 중단 신호도 진료 계획의 일부입니다.",
  "checks": [
    "뇌졸중 발생·최근 악화 시점과 담당 진료과의 현재 안내를 정리합니다.",
    "삼킴 평가와 물·음식·약 복용 방법에 대한 기존 지시를 공유합니다.",
    "휠체어 이동·의자 옮겨 앉기·누운 자세·피로에 필요한 지원을 알립니다.",
    "항혈소판제·항응고제를 포함한 약 목록과 환자분의 의사 표현 방법을 확인합니다."
  ],
  "choices": [
    {
      "condition": "현재 상태가 안정적이고 필요한 지원을 준비할 수 있다면",
      "option": "검사와 처치의 우선순위를 정하고, 환자분의 체력과 의사소통 속도에 맞춰 진료를 나눕니다.",
      "limit": "정해진 개월 수 하나로 모든 분의 치료 가능 여부를 결정하지 않습니다."
    },
    {
      "condition": "삼킴·전신 상태·이동 지원에 추가 평가가 필요하다면",
      "option": "재활·의과 진료팀과 정보를 공유하고 적합한 진료 장소와 처치 범위를 조정합니다.",
      "limit": "통증·감염이나 새로운 뇌졸중 의심 증상은 계획 진료와 별개로 신속히 평가해야 합니다."
    }
  ],
  "unknown": "이 글만으로 발치·마취 가능 여부나 약 중단 여부를 정할 수 없습니다. 언어 표현이 느린 것과 판단 능력의 저하도 같은 의미가 아니므로 환자분의 의사를 개별적으로 확인해야 합니다.",
  "prepare": [
    "퇴원·재활 요약과 담당 진료과 연락처",
    "현재 약 목록과 복용 시간",
    "삼킴·자세·식사 형태에 대한 안내문",
    "이동 보조기와 의사소통·중단 신호 메모"
  ],
  "localHeading": "아산에서 뇌졸중 회복 중 치과 방문을 계획한다면",
  "localAdvice": "아산에서 천안 불당동 서울비디치과로 이동하기 전 뇌졸중 후 삼킴과 이동에 필요한 지원을 구체적으로 알려 주세요. 휠체어 이용과 옮겨 앉기, 동행 인원, 편안한 시간대, 기존 진료팀과 확인할 자료를 먼저 문의하면 불필요한 왕복을 줄이는 데 도움이 됩니다. 필요한 장비나 진료 가능 여부는 실제 상태와 시설 확인 후 정합니다.",
  "related": [
    {
      "title": "스케일링·잇몸 관리 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "신경치료와 치아 보존 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "삼키기 어려운 분의 구강 관리 상담",
      "href": "/concerns/tube-feeding-dysphagia-mouth-care"
    }
  ],
  "sources": [
    {
      "title": "NICE — 뇌졸중 재활: 구강 관리·삼킴·의사소통 권고",
      "href": "https://www.nice.org.uk/guidance/ng236/chapter/Recommendations"
    },
    {
      "title": "Canadian Stroke Best Practices — 삼킴·영양·구강 관리",
      "href": "https://www.strokebestpractices.ca/recommendations/stroke-rehabilitation-delivery/6-swallowing-nutrition-and-oral-care"
    },
    {
      "title": "미국치과의사협회 — 항응고제·항혈소판제와 치과 처치",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/oral-anticoagulant-and-antiplatelet-medications-and-dental-procedures"
    },
    {
      "title": "NHS — 뇌졸중의 응급 증상",
      "href": "https://www.nhs.uk/conditions/stroke/symptoms/"
    }
  ],
  "updated": "2026-11-07"
},
{
  "slug": "toddler-front-teeth-white-spots-night-feeding",
  "publishedAt": "2026-11-07T09:00:00+09:00",
  "title": "밤중 수유를 했는데 아이 앞니가 하얗게 변했어요. 제 탓으로 충치가 생긴 걸까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "충치",
  "concern": "아이에게 미안하고 치료가 걱정돼요",
  "description": "홍성에서 어린아이 앞니의 흰 반점과 밤중 수유 때문에 자책하는 보호자가 초기 충치의 평가, 수유·양치 조정, 진료 우선순위를 차분히 확인하는 고민 노트입니다.",
  "situation": "홍성에서 아이를 재우려고 밤중 수유를 이어 왔는데 윗앞니 잇몸 가까이에 하얀 띠가 보입니다. 아직 아파하지 않아 기다려도 될지, 밤마다 먹인 자신 때문에 치아를 상하게 한 것은 아닌지 마음이 무겁습니다.",
  "answer": "어린아이의 윗앞니 잇몸 가까운 흰 변화는 초기 충치의 신호일 수 있지만 모든 흰 반점을 사진만으로 충치라고 판단할 수는 없습니다. 수유 방식 하나로 원인과 책임을 단정하지 말고 치아 표면, 식습관, 불소 사용과 양치 조건을 함께 확인해야 합니다. 연령·성장과 영양에 맞는 수유 상담과 치과 평가를 연결해 지금 바꿀 수 있는 일을 정하세요.",
  "checks": [
    "반점의 위치와 처음 본 시기, 표면이 패이거나 색이 달라지는지를 알립니다.",
    "아이의 연령·첫니 시기·성장 및 필요한 영양 공급을 확인합니다.",
    "밤중 수유와 낮 간식·음료가 반복되는 양상을 하루 단위로 정리합니다.",
    "불소 치약 사용량·닦는 사람·취침 전 양치 여건을 함께 점검합니다."
  ],
  "choices": [
    {
      "condition": "표면 손상이 적은 초기 병변이라면",
      "option": "위험 요인 조정과 불소 관리·경과 관찰 등 진행을 줄이는 계획을 상의합니다.",
      "limit": "이미 없어진 치아 형태를 양치나 불소만으로 원래대로 되돌린다고 보장하지 않습니다."
    },
    {
      "condition": "구멍·통증·붓기 또는 여러 치아의 진행이 확인된다면",
      "option": "아이의 협조와 병변 깊이에 맞춰 치료 범위와 방법을 결정합니다.",
      "limit": "겉모습만으로 발치·전신마취 필요성을 먼저 결론 내리지 않습니다."
    }
  ],
  "unknown": "흰 반점의 원인은 충치 외에도 있을 수 있습니다. 수유의 중단 시기와 방법은 연령·성장·의학적 필요에 따라 다르므로 치아 걱정만으로 필요한 영양 공급을 갑자기 끊지 않습니다.",
  "prepare": [
    "처음 발견했을 때와 최근의 자연스러운 치아 사진",
    "낮·밤의 수유와 간식·음료 기록",
    "쓰는 치약 제품과 실제 덜어 쓰는 양",
    "통증 표현·잠·식사 변화와 기존 건강 정보"
  ],
  "localHeading": "홍성에서 아이 충치 상담을 준비한다면",
  "localAdvice": "홍성에서 천안 불당동 서울비디치과로 아이 충치 상담을 오기 전 연령과 흰 반점 위치, 통증·붓기 유무를 알려 주세요. 이동과 낮잠·식사 시간을 함께 고려하고 첫 방문의 검사 범위와 필요한 자료를 문의할 수 있습니다. 진료 가능한 범위와 추가 의뢰 여부는 아이의 상태와 협조 정도를 확인한 뒤 안내받습니다.",
  "related": [
    {
      "title": "충치 치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "어린아이 불소 치약 삼킴이 걱정될 때",
      "href": "/concerns/toddler-fluoride-toothpaste-swallowing-worry"
    },
    {
      "title": "아이 충치에 은불소를 권유받았을 때",
      "href": "/concerns/child-cavity-silver-fluoride-black-stain"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 — 영유아기 충치의 분류·결과·예방 정책",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/early-childhood-caries-classifications-consequences-and-preventive-strategies/"
    },
    {
      "title": "미국소아과학회 HealthyChildren — 영유아기 충치의 초기 신호와 예방",
      "href": "https://www.healthychildren.org/English/healthy-living/oral-health/Pages/Bottlemouth-Syndrome.aspx"
    },
    {
      "title": "미국치과의사협회 MouthHealthy — 젖병과 영유아기 충치",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/tooth-decay-with-baby-bottles"
    },
    {
      "title": "미국 질병통제예방센터 — 안전한 젖병 수유",
      "href": "https://www.cdc.gov/infant-toddler-nutrition/bottle-feeding/index.html"
    }
  ],
  "updated": "2026-11-07"
},
{
  "slug": "repeated-vomiting-tooth-erosion-dental-visit",
  "publishedAt": "2026-11-07T09:00:00+09:00",
  "title": "반복해서 토한 뒤 앞니가 시리고 얇아졌어요. 이유를 말하기가 부끄러워 치과를 못 가겠어요.",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "치아 산부식",
  "concern": "말하기 어려운 사정 때문에 진료를 미루고 있어요",
  "description": "예산에서 반복 구토 뒤 치아 시림·산부식이 걱정되지만 원인을 말하기 어려운 분이 비난 없이 치과·의과 진료를 연결하고 보존 치료의 순서를 상담하는 고민 노트입니다.",
  "situation": "예산에서 지내며 한동안 구토가 반복된 뒤 앞니 끝이 비쳐 보이고 찬물을 마실 때 시립니다. 치과에 가면 이유를 캐묻거나 혼날 것 같고, 모두 씌워야 한다는 말을 들을까 봐 입안 변화를 숨기고 있습니다.",
  "answer": "반복 구토로 치아가 위산에 노출되면 치아 표면이 닳는 산부식에 영향을 줄 수 있지만, 겉모습만으로 구토의 원인이나 섭식장애를 진단할 수는 없습니다. 치아 상태를 확인하면서 구토의 의학적 원인과 필요한 도움도 별도로 연결해야 합니다. 원인을 완벽히 설명하거나 구토가 완전히 멎은 뒤에야 치과 진료를 받을 수 있는 것은 아닙니다.",
  "checks": [
    "시린 부위·치아 모양 변화·깨짐·씹기 불편이 시작된 시점을 정리합니다.",
    "구토나 역류, 산성 음료 등 산 노출과 기존 치료 정보를 가능한 범위에서 알립니다.",
    "현재 수분·음식 섭취 가능 여부와 급격한 전신 증상을 확인합니다.",
    "치아 보호·통증 관리·회복 지원·추후 수복을 나누어 상담합니다."
  ],
  "choices": [
    {
      "condition": "손상 범위와 원인을 평가하며 보존적으로 관리할 수 있다면",
      "option": "산 노출을 줄이는 지원, 불소·시림 관리와 경과 관찰을 우선 검토합니다.",
      "limit": "이미 닳아 없어진 법랑질이 원래 두께로 다시 자란다는 의미는 아닙니다."
    },
    {
      "condition": "형태·기능 손상이나 통증 때문에 수복이 필요하다면",
      "option": "현재 회복 과정과 치아 상태를 고려해 필요한 부위·시기·재료를 단계적으로 정합니다.",
      "limit": "구토 이력이 있다는 이유만으로 모든 치아에 크라운을 먼저 결정하지 않습니다."
    }
  ],
  "unknown": "치아 변화만으로 구토의 원인, 섭식장애 유무, 앞으로의 손상 속도를 확정할 수 없습니다. 이 글은 구토를 지속해도 안전한 빈도나 방법을 알려 주는 자료가 아니며 원인 평가와 회복을 위한 진료를 권합니다.",
  "prepare": [
    "치아 시림과 모양 변화의 시점",
    "현재 진료 중인 질환·약·구토 관련 평가 자료",
    "말 대신 보여 줄 수 있는 짧은 메모",
    "비용·방문 횟수·설명 방식에서 우선 필요한 도움"
  ],
  "localHeading": "예산에서 치아 산부식 상담을 망설이고 있다면",
  "localAdvice": "예산에서 천안 불당동 서울비디치과로 치아 산부식 상담을 예약할 때 “반복 구토 뒤 치아가 시려 검사받고 싶고, 자세한 사정은 진료실에서 말씀드리고 싶다”고 전할 수 있습니다. 이동 전 현재 먹고 마실 수 있는지와 급한 증상을 먼저 확인하고, 첫 방문의 검사·상담 범위를 문의하세요. 응급 전신 증상은 먼 치과 이동보다 가까운 응급 의료 평가가 우선입니다.",
  "related": [
    {
      "title": "신경치료가 필요한 상황을 확인하는 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "치아 보존을 위한 충치 치료 상담 가이드",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "역류와 시린 치아가 함께 있을 때",
      "href": "/concerns/acid-reflux-with-thinning-sensitive-teeth"
    },
    {
      "title": "짧아진 치아에 전체 크라운을 권유받았을 때",
      "href": "/concerns/worn-short-teeth-full-mouth-crowns-worry"
    }
  ],
  "sources": [
    {
      "title": "영국 보건사회복지부 — 치아 마모와 산부식 예방 지침",
      "href": "https://www.gov.uk/government/publications/delivering-better-oral-health-an-evidence-based-toolkit-for-prevention/chapter-7-tooth-wear"
    },
    {
      "title": "NICE — 섭식장애 진료의 치아 관리·전신 평가 권고",
      "href": "https://www.nice.org.uk/guidance/ng69/chapter/recommendations"
    },
    {
      "title": "NHS — 폭식증의 도움 요청과 치아 보호",
      "href": "https://www.nhs.uk/mental-health/conditions/bulimia/"
    },
    {
      "title": "영국 왕립외과의사학회 — 치아 산부식 진료 지침",
      "href": "https://www.rcseng.ac.uk/-/media/Files/RCS/FDS/Guidelines/Erosion-Guidelines_2021_V4_MJ.pdf"
    }
  ],
  "updated": "2026-11-07"
},
{
  "slug": "joint-replacement-antibiotics-before-dental-treatment",
  "publishedAt": "2026-11-08T09:00:00+09:00",
  "title": "인공무릎 수술 뒤 치과 갈 때마다 항생제를 먹으래요. 꼭 필요한가요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "치과 치료",
  "concern": "지병과 약 때문에 치료가 걱정돼요",
  "description": "당진에서 인공무릎·고관절 수술 뒤 치과 치료 전 예방 항생제와 진료 시기를 고민하는 분을 위한 상담 안내입니다.",
  "situation": "당진에서 인공무릎 수술 후 회복 중입니다. 잇몸 치료를 받으려니 항생제를 꼭 먹으라는 말과 필요 없다는 말을 함께 들어, 어렵게 받은 인공관절이 잘못될까 불안합니다.",
  "answer": "인공관절이 있다는 이유만으로 모든 치과 진료 전에 예방 항생제를 자동으로 복용하는 것이 현재의 일반 원칙은 아닙니다. 관절 수술의 시기와 합병증 이력, 몸 상태, 실제 치과 처치를 확인해 치과·정형외과와 함께 결정해야 합니다. 이미 받은 개인 처방을 혼자 취소하거나 남은 항생제를 미리 먹지 말고, 이번 진료에 적용할 한 가지 계획으로 확인하세요.",
  "checks": [
    "인공관절 수술 부위·날짜와 수술 뒤 감염 또는 재수술 이력을 알립니다.",
    "예정된 치과 처치와 현재 통증·붓기 등 감염 의심 증상을 구분합니다.",
    "면역에 영향을 주는 질환·복용약과 별도의 심장질환 유무를 전달합니다.",
    "항생제를 권한 의료진에게 이번 처치의 이유·처방 담당자·복용 안내를 확인합니다."
  ],
  "choices": [
    {
      "condition": "인공관절 외 별도의 위험 요인이 확인되지 않으면",
      "option": "현재 근거와 예정 처치를 바탕으로 통상적인 구강 진료 계획을 상담합니다.",
      "limit": "예방 항생제를 생략한다는 원칙이 모든 개인의 처방을 취소한다는 뜻은 아닙니다."
    },
    {
      "condition": "수술 합병증·최근 회복 상태·다른 질환을 함께 고려해야 한다면",
      "option": "치과와 정형외과가 처치 시기와 필요한 약을 구체적으로 조율합니다.",
      "limit": "확인 과정에서도 급성 치아 감염과 전신 악화는 별도로 빨리 평가해야 합니다."
    }
  ],
  "unknown": "이 글만으로 예방 항생제의 종류·용량·복용 시점이나 수술 후 대기 기간을 정할 수 없습니다. 인공무릎·고관절 지침을 다른 모든 금속 삽입물과 심장판막에 그대로 적용하지 않습니다.",
  "prepare": [
    "수술 날짜·부위와 정형외과 진료 요약",
    "현재 복용약과 항생제 알레르기·심한 설사 이력",
    "치과에서 계획한 처치 설명",
    "의료진에게 받은 서로 다른 안내문"
  ],
  "localHeading": "당진에서 인공관절 수술 뒤 치과 치료를 준비한다면",
  "localAdvice": "당진에서 천안 불당동 서울비디치과로 치과 치료 상담을 오기 전 인공관절 수술 날짜와 받은 안내문을 알려 주세요. 검사와 처치 일정, 정형외과에 확인할 내용, 이동 중 자세와 동행 필요를 나누어 상의하면 도움이 됩니다. 당진에 별도 분원이 있다는 뜻이나 특정 약 처방·당일 치료를 보장하는 안내는 아닙니다.",
  "related": [
    {
      "title": "스케일링·잇몸 관리 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "사랑니·발치 계획 가이드",
      "href": "/guide/wisdom-tooth"
    },
    {
      "title": "심장판막 때문에 치과 항생제를 고민한다면",
      "href": "/concerns/heart-valve-antibiotics-before-dental-scaling"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 — 치과 진료 전 예방 항생제",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/antibiotic-prophylaxis"
    },
    {
      "title": "미국정형외과학회 — 2024 인공무릎·고관절 치과 진료 지침 발표",
      "href": "https://www.aaos.org/aaos-home/newsroom/press-releases/aaos-updates-clinical-practice-guideline-to-prevent-total-hip-and-knee-arthroplasty-periprosthetic-joint-infection-in-patients-undergoing-dental-procedures/"
    },
    {
      "title": "미국치과의사협회 — 인공관절 예방 항생제 상담 자료",
      "href": "https://www.ada.org/-/media/project/ada-organization/ada/ada-org/files/resources/research/ada_chairside_guide_prosthetics.pdf"
    }
  ],
  "updated": "2026-11-08"
},
{
  "slug": "child-injured-immature-permanent-tooth-root-growth",
  "publishedAt": "2026-11-08T09:00:00+09:00",
  "title": "아이 다친 앞니 뿌리가 아직 덜 자랐대요. 신경치료를 하면 성장이 멈추나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "치아 외상",
  "concern": "아이 치아를 어떻게 지킬지 걱정돼요",
  "description": "서산에서 아이의 다친 미성숙 영구치에 치수 보존·신경치료·재생 근관치료 설명을 들은 보호자가 뿌리 성장과 추적 관찰을 상담하는 방법입니다.",
  "situation": "서산에서 아이가 앞니를 다친 뒤 영구치 뿌리가 아직 덜 자랐다는 설명을 들었습니다. 신경을 살려야 한다는 말과 치료를 서둘러야 한다는 말 사이에서 아이의 평생 치아를 잘못 결정할까 두렵습니다.",
  "answer": "다친 영구치의 뿌리가 덜 자랐다면 치수 상태와 외상 유형, 감염 여부, 치아를 수복할 수 있는지를 함께 살펴야 합니다. 살아 있는 치수를 보존하는 치료와 치수가 괴사했을 때 고려하는 치료는 목표가 다릅니다. 재생 치료도 뿌리 성장과 원래 조직 회복을 보장하지 않으므로 현재 진단·가능한 선택·추적 관찰 기준을 나누어 설명받으세요.",
  "checks": [
    "다친 날짜·상황과 처음 받은 처치·촬영 자료를 준비합니다.",
    "영구치 여부와 뿌리 발달 단계, 치수 상태를 확인합니다.",
    "치수 보존과 감염 치료 중 현재 우선 목표가 무엇인지 묻습니다.",
    "정기 관찰 날짜와 통증·붓기 등 예약 전 연락 기준을 받습니다."
  ],
  "choices": [
    {
      "condition": "살아 있는 치수를 보존할 조건이 있다면",
      "option": "손상 정도와 치수 진단에 맞는 생활치수치료를 상담합니다.",
      "limit": "겉으로 작게 깨졌다는 이유만으로 내부 조직 상태를 확정할 수 없습니다."
    },
    {
      "condition": "치수 괴사·감염 등으로 다른 접근이 필요하면",
      "option": "근단 장벽 형성·재생 근관치료 등 가능한 선택과 의뢰 필요를 비교합니다.",
      "limit": "뿌리 성장과 장기 보존은 치료 이름만으로 보장되지 않으며 반복 관찰이 필요합니다."
    }
  ],
  "unknown": "아이의 나이와 치아 색, 한 번의 반응 검사만으로 치료를 정할 수 없습니다. 이 글은 응급 외상 진료나 진단을 대신하지 않으며 특정 기관에서 모든 재생 치료를 제공한다는 뜻이 아닙니다.",
  "prepare": [
    "외상 발생 시점과 치아가 흔들리거나 위치가 변했는지 메모",
    "기존 방사선 사진·진료 기록과 받은 처치 설명",
    "통증·색·붓기·잇몸 변화의 날짜별 기록",
    "학교·이동 일정과 장기 관찰이 가능한 진료기관 정보"
  ],
  "localHeading": "서산에서 아이 치아 외상 후 치료를 이어 간다면",
  "localAdvice": "서산에서 천안 불당동 서울비디치과에 치아 외상 상담을 계획할 때 다친 시점과 기존 처치 자료를 먼저 알려 주세요. 필요한 평가·의뢰와 장기 관찰을 어디서 이어 갈지 상의하고, 학교 일정과 이동 부담도 전달해 주세요. 서산 분원이 있다는 뜻이나 재생 치료·당일 시행을 보장하는 안내는 아닙니다.",
  "related": [
    {
      "title": "신경치료와 치아 보존 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "다친 앞니가 어두워졌을 때의 고민",
      "href": "/concerns/front-tooth-turning-dark-after-injury"
    },
    {
      "title": "깊은 충치에서 신경 보존을 고민한다면",
      "href": "/concerns/deep-cavity-can-the-nerve-be-preserved"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 — 유치·미성숙 영구치 치수치료",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/pulp-therapy-for-primary-and-immature-permanent-teeth/"
    },
    {
      "title": "미국근관치료학회 — 외상 치아 안내",
      "href": "https://www.aae.org/patients/dental-symptoms/traumatic-dental-injuries/"
    },
    {
      "title": "미국근관치료학회 — 치수가 괴사한 미성숙 영구치의 치료 결정",
      "href": "https://www.aae.org/specialty/decision-making-for-managing-immature-permanent-teeth-with-necrotic-pulp/"
    },
    {
      "title": "국제치아외상학회 — 영구치 파절·탈구 지침",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/edt.12578"
    }
  ],
  "updated": "2026-11-08"
},
{
  "slug": "hearing-loss-dental-treatment-communication",
  "publishedAt": "2026-11-08T09:00:00+09:00",
  "title": "보청기를 껴도 치과 설명을 놓쳐요. 알아들은 척하다 치료를 결정할까 봐 걱정됩니다.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "치과 치료",
  "concern": "진료 과정이 두렵고 막막해요",
  "description": "천안에서 난청·청각장애로 치과 설명과 치료 중 신호가 걱정되는 분이 선호하는 소통 방식과 이해 확인, 보청기·동행·진료 후 안내를 준비하는 방법입니다.",
  "situation": "천안에서 잇몸과 치아 치료를 미루고 있습니다. 보청기를 써도 마스크를 쓴 의료진의 말이 잘 들리지 않고, 여러 번 되묻다가 결국 고개를 끄덕인 경험 때문에 상담이 두렵습니다.",
  "answer": "잘 들리지 않는 상황에서는 더 큰 소리만으로 해결하기보다 조용한 설명 환경, 한 사람씩 말하기, 글·그림·수어 등 본인에게 맞는 방법과 이해 확인이 필요합니다. 치료 전 중단 신호를 정하고 선택·비용·주의사항을 확인 가능한 형태로 받으세요. 청각장애나 보청기 사용이 곧 이해·판단 능력의 문제라는 뜻은 아닙니다.",
  "checks": [
    "본인이 편한 소통 방식과 잘 들리는 방향을 예약 전에 알립니다.",
    "치료 설명과 선택 사항은 입안 처치를 시작하기 전에 확인합니다.",
    "손을 들면 멈춘다는 등 서로 알아볼 신호를 실제로 맞춰 봅니다.",
    "진료 후 약·주의사항·다음 일정과 연락 방법을 글 등 필요한 형태로 받습니다."
  ],
  "choices": [
    {
      "condition": "말소리와 글을 함께 보면 이해하기 편하다면",
      "option": "조용한 곳에서 짧게 나누어 듣고 핵심 내용을 적어 확인합니다.",
      "limit": "글이나 입 모양만으로 모든 사람의 의사소통이 해결되는 것은 아닙니다."
    },
    {
      "condition": "수어 통역·동행·보조 기기 등 지원이 필요하다면",
      "option": "진료 전에 가능한 지원과 준비 주체·시간을 함께 확인합니다.",
      "limit": "특정 통역·장비가 모든 기관에서 즉시 제공된다고 가정하지 않습니다."
    }
  ],
  "unknown": "이 글은 청력검사나 보청기 조정을 대신하지 않습니다. 진료 중 보청기 착용 여부와 보조 장비는 개인 기기·치료 환경에 맞춰 의료진 및 청각 전문가와 확인해야 합니다.",
  "prepare": [
    "편한 소통 방법과 놓치기 쉬운 상황 메모",
    "충전 또는 배터리를 확인한 보청기와 보관함",
    "치료 선택·비용·진료 후 관리에 관한 질문",
    "원하는 동행 범위와 연락 가능한 방법"
  ],
  "localHeading": "천안에서 설명을 충분히 들으며 치과 치료를 받으려면",
  "localAdvice": "천안 불당동 서울비디치과에 치과 치료 상담을 예약할 때 난청·청각장애와 선호하는 소통 방법을 먼저 알려 주세요. 글 설명, 동행, 수어 통역 등 필요한 지원이 가능한지와 준비할 내용을 사전에 확인하면 도움이 됩니다. 특정 장비·통역 제공이나 당일 치료를 보장하는 안내는 아닙니다.",
  "related": [
    {
      "title": "스케일링·잇몸 관리 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "신경치료와 치아 보존 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "치과 마취 뒤 두근거림과 알레르기 걱정",
      "href": "/concerns/heart-racing-after-dental-local-anesthetic"
    }
  ],
  "sources": [
    {
      "title": "미국 국립난청·의사소통장애연구소 — 마스크 착용 상황의 소통",
      "href": "https://www.nidcd.nih.gov/about/nidcd-director-message/cloth-face-coverings-and-distancing-pose-communication-challenges-many/improving-communication-when-wearing-face-covering-text-version"
    },
    {
      "title": "Alberta Health Services — 난청이 있을 때의 의사소통",
      "href": "https://myhealth.alberta.ca/speech-language-hearing/hearing/for-adults/communicating-when-you-have-hearing-loss"
    },
    {
      "title": "영국 치과의료 규제기관 GDC — 환자와의 효과적인 의사소통 원칙",
      "href": "https://standards.gdc-uk.org/pages/principle2/principle2"
    },
    {
      "title": "미국언어청각협회 — 소음 환경에서의 대화 방법",
      "href": "https://www.asha.org/siteassets/ais/ais-tips-for-improving-conversation-in-noisy-environments.pdf"
    }
  ],
  "updated": "2026-11-08"
},
{
  "slug": "latex-allergy-rubber-dam-dental-care",
  "publishedAt": "2026-11-08T09:00:00+09:00",
  "title": "라텍스 알레르기가 있는데 신경치료를 받아도 될까요? 고무막과 장갑이 무서워요.",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "신경치료",
  "concern": "지병과 약 때문에 치료가 걱정돼요",
  "description": "아산에서 라텍스 알레르기 때문에 신경치료의 장갑·러버댐이 두려운 분이 과거 반응과 제품 확인, 대체 재료·응급 계획을 상담하는 방법입니다.",
  "situation": "아산에서 신경치료가 필요하다는 설명을 들었습니다. 예전에 고무장갑이나 의료용품에 접촉한 뒤 반응이 있었고, 입안에 고무막을 씌운다는 말을 듣자 치료를 못 받는 건 아닐지 걱정됩니다.",
  "answer": "천연고무 라텍스 단백질에 대한 알레르기와 피부 자극·첨가물에 대한 접촉 반응은 구분이 필요합니다. 확인된 알레르기나 의심 반응은 예약 전에 알려야 하며, 의료진이 사용 제품과 환경을 확인하고 필요한 대체 재료를 준비해야 합니다. 비라텍스 장갑·러버댐을 사용할 수 있는 경우가 있으므로 알레르기 때문에 보호막을 무조건 생략한다고 생각하지 마세요.",
  "checks": [
    "어떤 제품에 닿은 뒤 몇 분·몇 시간 후 어떤 반응이 생겼는지 알립니다.",
    "진단서·검사 결과와 응급 약·개인 대처 계획이 있으면 준비합니다.",
    "장갑뿐 아니라 러버댐 등 이번 처치에 쓰는 재료 확인을 요청합니다.",
    "제품 확인과 필요한 진료 환경·응급 대응을 마친 뒤 치료 계획을 정합니다."
  ],
  "choices": [
    {
      "condition": "천연고무 라텍스 알레르기가 확인돼 있다면",
      "option": "관련 노출을 피하는 재료·환경과 필요한 의료진 협의를 확인합니다.",
      "limit": "가루 없는 장갑이나 저자극 표시만으로 적합성을 확정하지 않습니다."
    },
    {
      "condition": "반응의 원인과 종류가 아직 분명하지 않다면",
      "option": "기존 반응 기록과 치과의 급한 문제를 나누어 평가하고 필요한 알레르기 진료를 연결합니다.",
      "limit": "집에서 제품을 다시 대어 보거나 예방 약만 믿고 노출을 시도하지 않습니다."
    }
  ],
  "unknown": "이 글은 알레르기를 진단하거나 특정 제품의 안전성을 보장하지 않습니다. 신경치료의 재료·환경은 실제 제품 정보와 개인 반응 이력에 따라 확인해야 하며 심한 반응은 즉시 응급 대응이 필요합니다.",
  "prepare": [
    "알레르기 진단·검사·응급실 진료 기록이 있다면 해당 자료",
    "문제가 됐던 제품 이름과 반응 발생 시간 메모",
    "현재 약과 처방된 응급 약·사용 교육 내용",
    "치과 통증·붓기·식사 상태와 최근 변화"
  ],
  "localHeading": "아산에서 라텍스 알레르기를 알리고 신경치료를 준비한다면",
  "localAdvice": "아산에서 천안 불당동 서울비디치과에 신경치료 상담을 예약할 때 라텍스 알레르기 진단 또는 의심 반응을 먼저 알려 주세요. 이동 전에 확인할 자료와 제품·환경 준비가 필요한지 상의하면 도움이 됩니다. 아산 분원이 있다는 뜻이나 모든 대체 재료의 상시 보유·당일 처치를 보장하는 안내는 아닙니다.",
  "related": [
    {
      "title": "신경치료와 치아 보존 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "러버댐을 쓰면 숨쉬기 어려울까 걱정된다면",
      "href": "/concerns/root-canal-rubber-dam-breathing-fear"
    },
    {
      "title": "치과 마취 뒤 심장이 두근거렸던 고민",
      "href": "/concerns/heart-racing-after-dental-local-anesthetic"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 — 라텍스 알레르기",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/latex-allergy"
    },
    {
      "title": "미국근관치료학회 — 라텍스 알레르기 입장문",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2024/06/LatexAllergy_PositionStatement_v1.pdf"
    },
    {
      "title": "Cambridge University Hospitals — 라텍스 알레르기 환자 안내",
      "href": "https://www.cuh.nhs.uk/patient-information/information-for-patients-with-latex-allergy/"
    },
    {
      "title": "호주·뉴질랜드 임상면역알레르기학회 — 치과 환경의 라텍스 관리",
      "href": "https://www.allergy.org.au/hp/papers/management-of-latex-allergic-patients/the-dental-environment"
    }
  ],
  "updated": "2026-11-08"
},
{
  "slug": "diabetes-low-blood-sugar-dental-appointment",
  "title": "당뇨약을 먹는데, 치과 치료 중 저혈당이 올까 봐 무서워요.",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "당뇨와 치과 진료",
  "concern": "치료 중 몸 상태가 걱정돼요",
  "description": "홍성에서 당뇨약이나 인슐린을 사용하며 치과 진료를 준비할 때, 저혈당 경험과 식사·약·예약 시간을 어떻게 함께 상의할지 정리합니다.",
  "situation": "홍성에서 치과 진료를 준비하고 있습니다. 치아 치료는 필요한데 예전에 식사가 늦어져 식은땀이 났던 기억이 떠오릅니다. 입을 벌리고 있는 동안 이상을 말하지 못하거나, 치료 때문에 식사와 약 시간이 꼬일까 걱정됩니다.",
  "answer": "당뇨가 있다는 이유만으로 진료를 포기하거나 약을 임의로 빼기보다, 치료 종류와 식사 변화에 맞춘 계획을 치과·당뇨 담당 의료진과 미리 정하는 것이 중요합니다. 저혈당 경험, 사용 약, 평소 식사 시간을 함께 전달하세요.",
  "checks": [
    "최근 저혈당이 언제 어떤 상황에서 있었고 다른 사람의 도움이 필요했는지 확인합니다.",
    "치료 전 금식이 필요한지, 치료 후 평소처럼 먹을 수 있는지 구체적으로 묻습니다.",
    "약 조정이 필요하다면 누가 결정하고 어떻게 안내할지 진료 전에 정합니다."
  ],
  "choices": [
    {
      "condition": "평소 식사가 가능하고 특별한 금식 지시가 없다면",
      "option": "평소 식사·약 계획과 치과 예약 시간이 맞는지 확인합니다.",
      "limit": "치과 방문이라는 이유만으로 굶거나 약을 바꾸지 않습니다."
    },
    {
      "condition": "진정 등으로 금식이나 식사 변화가 예상되면",
      "option": "당뇨 담당 의료진과 치과가 식사·약·측정 계획을 조율합니다.",
      "limit": "일률적인 약 중단 또는 감량 지침은 적용할 수 없습니다."
    },
    {
      "condition": "최근 심한 저혈당이 있었거나 당일 몸 상태가 다르면",
      "option": "상태를 먼저 알리고 진료 시점과 안전 계획을 재평가합니다.",
      "limit": "예정한 처치를 그날 반드시 진행하는 것은 아닙니다."
    }
  ],
  "unknown": "이 글은 인슐린 용량이나 당뇨약의 복용 여부를 정하지 않습니다. 의식이 흐리거나 삼키기 어렵고 경련·의식 소실이 있으면 응급 도움을 요청하며, 억지로 음식이나 음료를 먹이지 않습니다.",
  "prepare": [
    "약 이름·용량·복용 시각과 인슐린 사용 여부",
    "최근 저혈당의 상황과 기존 대처 계획",
    "평소 식사 시각, 사용 중인 측정기·연속혈당측정기 정보"
  ],
  "localHeading": "홍성에서 당뇨와 치과 진료 상담을 준비한다면",
  "localAdvice": "홍성에서 천안으로 이동하면 이동·대기 시간이 식사와 겹칠 수 있습니다. 당뇨와 치과 진료 상담 시 출발·식사·귀가 계획을 함께 알리고 필요한 조율을 먼저 확인하세요. 서울비디치과 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "진정 진료와 일반 진료 비교",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "잇몸 치료를 고민할 때",
      "href": "/guide/compare/scaling-vs-gum-treatment"
    },
    {
      "title": "혈당 때문에 임플란트가 미뤄졌다면",
      "href": "/concerns/implant-delayed-because-of-high-blood-sugar"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 — 당뇨 환자의 치과 진료",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/diabetes"
    },
    {
      "title": "미국 NIDDK — 저혈당의 원인과 개인별 관리",
      "href": "https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/low-blood-glucose-hypoglycemia"
    },
    {
      "title": "미국 CDC — 저혈당과 심한 저혈당 대처",
      "href": "https://www.cdc.gov/diabetes/treatment/treatment-low-blood-sugar-hypoglycemia.html"
    }
  ],
  "updated": "2026-11-09",
  "publishedAt": "2026-11-09T09:00:00+09:00"
},
{
  "slug": "child-double-tooth-fusion-permanent-successor",
  "title": "아이 앞니 두 개가 붙어 보이는데, 나중에 영구치도 문제가 생길까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "유치 모양과 영구치",
  "concern": "아이의 다음 치아가 걱정돼요",
  "description": "예산에서 아이의 넓거나 붙어 보이는 유치 때문에 걱정할 때, 융합치·쌍생치의 확인과 충치 예방, 영구치 발육 관찰을 어떻게 나누어 상담할지 안내합니다.",
  "situation": "예산에서 치과 진료를 준비하고 있습니다. 아이 앞니 하나가 유난히 넓고 가운데 홈이 있습니다. 인터넷에서 영구치가 없을 수 있다는 말을 읽고, 지금 유치를 갈라 주거나 뽑아야 하는지 마음이 급해졌습니다.",
  "answer": "겉모양만으로 치아가 만들어진 과정이나 뒤따를 영구치 상태를 확정할 수 없습니다. 현재 유치의 홈·충치·맞물림과 영구치의 수·위치·발육을 구분해 확인하고, 필요한 검사와 관찰 시점을 정합니다.",
  "checks": [
    "처음부터 넓었는지, 한쪽인지 양쪽인지, 홈에 색이나 통증 변화가 있는지 살핍니다.",
    "유치의 모양·개수와 주변 치아를 함께 보고 필요할 때 영상검사를 선택합니다.",
    "현재 유치 처치가 필요한 이유와 영구치 관찰의 목적을 나누어 설명받습니다."
  ],
  "choices": [
    {
      "condition": "건강한 유치이고 당장 기능 문제가 없다면",
      "option": "청결 관리와 충치 위험 평가, 발육 관찰 계획을 세웁니다.",
      "limit": "관찰은 이상이 절대 없다는 보증이 아니라 변화에 맞춰 다시 확인하는 과정입니다."
    },
    {
      "condition": "홈에 충치 등 현재 문제가 확인되면",
      "option": "문제의 위치와 깊이에 맞는 처치를 검토합니다.",
      "limit": "붙어 보인다는 이유만으로 모든 치아를 갈라 주거나 뽑지 않습니다."
    },
    {
      "condition": "영구치의 수·위치나 맹출 과정에 확인할 점이 있으면",
      "option": "소아치과적 평가와 성장 단계에 맞춘 후속 계획을 상의합니다.",
      "limit": "유치 모양 하나로 장래 교정이나 보철 치료를 확정하지 않습니다."
    }
  ],
  "unknown": "사진이나 치아 개수만으로 융합치·쌍생치를 정확히 구별하거나 영구치 결손을 판단하지 않습니다. 아이의 치아를 집에서 흔들거나 홈을 도구로 파보지 마세요.",
  "prepare": [
    "처음 모양을 알게 된 시점과 과거 구강검진 기록",
    "통증·붓기·식사 변화와 홈의 색 변화",
    "기존 치과 영상이 있으면 촬영 날짜와 보유 여부"
  ],
  "localHeading": "예산에서 유치 모양과 영구치 상담을 준비한다면",
  "localAdvice": "예산에서 천안으로 방문한다면 유치 모양과 영구치 상담 목적, 아이의 진료 경험을 미리 알려 주세요. 같은 영상을 반복 촬영하지 않도록 기존 자료 유무를 전달하고 필요한 진료 범위를 확인하세요. 서울비디치과는 천안 불당동에서 진료합니다.",
  "related": [
    {
      "title": "소아치과 진료 안내",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "교정 치료 가이드",
      "href": "/guide/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 — 발육 중인 치열과 교합 관리(2026판, 2024 개정)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition26.pdf"
    },
    {
      "title": "대한소아치과학회 원저 — 유치 융합치가 영구치열에 미치는 영향",
      "href": "https://journal.kci.go.kr/jkapd/archive/articlePdf?artiId=ART002197562"
    }
  ],
  "updated": "2026-11-09",
  "publishedAt": "2026-11-09T09:00:00+09:00"
},
{
  "slug": "mottled-front-teeth-fluorosis-cosmetic-options",
  "title": "어릴 때부터 앞니에 흰 얼룩이 있어요. 미백으로 될까요, 깎아야 할까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "앞니 얼룩과 미백",
  "concern": "보이는 얼룩 때문에 웃기가 조심스러워요",
  "description": "당진에서 오래된 앞니 흰색·갈색 얼룩으로 미백이나 라미네이트를 고민할 때, 불소증을 포함한 원인 확인과 치아 보존, 기대 결과를 나누어 상담하는 방법입니다.",
  "situation": "당진에서 치과 진료를 준비하고 있습니다. 앞니에 어릴 때부터 있던 흰 얼룩이 사진에서 더 도드라져 보입니다. 미백하면 사라질지, 색을 가리려면 건강한 치아까지 깎아야 하는지 고민됩니다.",
  "answer": "앞니의 흰 얼룩이 모두 불소증은 아닙니다. 발생 시기와 치아 표면·분포를 확인한 뒤 전체 색을 밝히는 미백과 얼룩을 가리는 수복의 목표·한계를 비교합니다. 건강과 기능에 문제가 없다면 치료하지 않고 지켜보는 선택도 가능합니다.",
  "checks": [
    "어릴 때부터 있었는지, 최근 생겼거나 커졌는지, 여러 치아에 어떻게 분포하는지 확인합니다.",
    "충치나 다른 발육 이상 등과 구분하고 건강한 표면인지 평가합니다.",
    "전체 밝기와 흰 얼룩의 대비 중 무엇이 가장 불편한지 상담합니다."
  ],
  "choices": [
    {
      "condition": "건강한 치아이고 외관의 불편이 크지 않다면",
      "option": "기록과 관리만 이어가며 치료 여부를 천천히 결정할 수 있습니다.",
      "limit": "외모를 반드시 교정해야 하는 상태로 단정하지 않습니다."
    },
    {
      "condition": "미백을 검토한다면",
      "option": "원인과 색 양상에 맞춰 가능한 변화와 시림 등 위험을 설명받습니다.",
      "limit": "전체가 밝아져도 흰 얼룩이 균일하게 없어지는 것은 아닙니다."
    },
    {
      "condition": "가리는 수복 치료를 검토한다면",
      "option": "치아 삭제 범위, 수리·교체 가능성, 다른 선택과 유지 부담을 비교합니다.",
      "limit": "라미네이트는 원래 치아 상태로 쉽게 되돌릴 수 있는 선택이 아닙니다."
    }
  ],
  "unknown": "사진만으로 불소증이나 충치를 진단하지 않습니다. 산성 재료나 거친 가루로 치아를 문지르거나 미백제를 임의로 더 오래 사용하지 마세요. 결과를 보장하는 한 가지 방법은 없습니다.",
  "prepare": [
    "얼룩이 보이기 시작한 시점과 오래된 사진이 있다면 그 자료",
    "교정·외상·미백·앞니 수복 이력",
    "원하는 변화와 시림·치아 삭제·유지 비용에 대한 우선순위"
  ],
  "localHeading": "당진에서 앞니 얼룩과 미백 상담을 준비한다면",
  "localAdvice": "당진에서 천안으로 앞니 얼룩과 미백 상담을 준비한다면 원하는 결과와 방문 가능한 횟수를 미리 알려 주세요. 첫날 검사만으로 결정할지, 충분히 비교한 뒤 진행할지 상의할 수 있습니다. 서울비디치과 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "미백과 라미네이트 비교",
      "href": "/guide/compare/whitening-vs-laminate"
    },
    {
      "title": "라미네이트와 레진 비교",
      "href": "/guide/compare/laminate-vs-resin"
    },
    {
      "title": "치아 미백 가이드",
      "href": "/guide/whitening"
    }
  ],
  "sources": [
    {
      "title": "미국 CDC — 치아 불소증",
      "href": "https://www.cdc.gov/oral-health/about/about-dental-fluorosis.html"
    },
    {
      "title": "미국치과의사협회 — 치아 미백",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/whitening"
    },
    {
      "title": "미국치과의사협회 MouthHealthy — 비니어의 선택과 유지",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/veneers"
    }
  ],
  "updated": "2026-11-09",
  "publishedAt": "2026-11-09T09:00:00+09:00"
},
{
  "slug": "wheelchair-transfer-dental-chair-access",
  "title": "휠체어에서 치과 의자로 옮기기 어려워요. 진료를 받을 수 있을까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "휠체어 이용자의 치과 진료",
  "concern": "이동과 자세 때문에 방문이 망설여져요",
  "description": "서산에서 휠체어를 이용하며 치아 통증이나 스케일링 진료를 준비할 때, 출입 동선과 치과 의자 이동·자세 유지, 필요한 지원을 사전에 확인하는 질문을 정리합니다.",
  "situation": "서산에서 치과 진료를 준비하고 있습니다. 치아가 불편하지만 치과에 도착해서 의자로 옮기지 못할까 봐 예약을 미루고 있습니다. 가족이 들어 옮기면 되는지, 휠체어에 앉은 채 진료할 수 있는지, 먼 길을 헛걸음하게 될지 걱정됩니다.",
  "answer": "휠체어를 이용한다는 사실만으로 진료 가능 여부를 한마디로 결정하기는 어렵습니다. 필요한 처치, 옮겨 앉기와 자세 유지 능력, 시설·장비·인력의 실제 조건을 함께 확인해 방문과 진료 방식을 계획해야 합니다.",
  "checks": [
    "입구부터 접수·진료 공간까지 실제 이동 경로와 이용 휠체어의 크기를 확인합니다.",
    "도움 없이 가능한 동작, 옮겨 앉을 때 필요한 지원과 피해야 할 자세를 전달합니다.",
    "치아 증상과 필요한 진료를 먼저 알리고 해당 병원에서 가능한 평가·치료 범위를 묻습니다."
  ],
  "choices": [
    {
      "condition": "안전하게 진료 의자로 옮길 수 있는 경우",
      "option": "평소 이동 방식과 필요한 보조, 자세 조정·휴식 계획을 확인합니다.",
      "limit": "방문 당일 즉석에서 무리하게 들어 옮기는 계획은 피합니다."
    },
    {
      "condition": "옮기기 어렵거나 자세 유지 지원이 필요한 경우",
      "option": "휠체어에서의 평가 가능성과 적합한 장비·진료 환경을 문의합니다.",
      "limit": "모든 치과가 휠체어용 진료 장비나 이동 보조 장비를 갖춘 것은 아닙니다."
    },
    {
      "condition": "현재 병원에서 필요한 조건을 맞추기 어려운 경우",
      "option": "어디까지 평가할 수 있고 어떤 지원 진료기관을 알아볼지 안내를 요청합니다.",
      "limit": "시설 부족을 환자분이 치료를 포기해야 한다는 결론으로 받아들이지 않습니다."
    }
  ],
  "unknown": "이 글은 특정 병원의 경사로·리프트·휠체어용 진료 장비 보유를 보증하지 않습니다. 안전한 이동은 개인 상태와 장비·인력 평가가 필요하며 가족이 임의로 힘을 합쳐 들어 옮기는 방법을 안내하지 않습니다.",
  "prepare": [
    "휠체어 종류와 실제 폭·길이, 필요한 회전·이동 조건",
    "평소 옮겨 앉는 방식과 필요한 도움, 피해야 할 자세",
    "치아 통증의 위치·시작 시점, 복용 약과 관련 의료진의 주의사항"
  ],
  "localHeading": "서산에서 휠체어 이용자의 치과 진료 상담을 준비한다면",
  "localAdvice": "서산에서 천안으로 이동하기 전 휠체어 이용자의 치과 진료에 필요한 동선·이동·자세 조건을 병원에 구체적으로 확인하세요. 장비와 지원 가능 여부를 확인하지 않은 채 출발하지 않는 편이 좋습니다. 서울비디치과 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "천안 치과를 선택할 때 확인할 점",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "스케일링 진료 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "치과 응급 상황 안내",
      "href": "/guide/inside-out/emergency"
    }
  ],
  "sources": [
    {
      "title": "영국 NHS Great Western Hospitals — 특별 지원이 필요한 치과 진료",
      "href": "https://www.gwh.nhs.uk/wards-and-departments/d/dental-services/special-care-dental-service/"
    },
    {
      "title": "영국 NHS Barts Health — 특별 돌봄 치과와 진료 장비",
      "href": "https://www.bartshealth.nhs.uk/special-care-dentistry"
    },
    {
      "title": "영국 HSE — 사람 이동 보조 장비와 개별 위험 평가",
      "href": "https://www.hse.gov.uk/healthServices/moving-handling/moving-handling-equipment.htm"
    },
    {
      "title": "영국 NHS — 치성 농양과 응급 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-09",
  "publishedAt": "2026-11-09T09:00:00+09:00"
},
{
  "slug": "asthma-breathlessness-dental-treatment-plan",
  "title": "천식이 있어 치과 의자에 누우면 숨이 찰까 봐 겁나요",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "천식과 치과 진료",
  "concern": "숨이 차도 치료 중에는 말하지 못할까 걱정돼요",
  "description": "천안에서 천식 때문에 치과 치료를 미루고 있다면 최근 호흡 상태, 흡입제와 행동계획, 중단 신호를 나누어 진료 준비를 상담해 보세요.",
  "situation": "천안에서 충치 치료를 준비하고 있습니다. 평소 천식 약을 쓰는데 입을 벌리고 누웠다가 숨이 차면 어떻게 알릴지 걱정됩니다. 치료를 취소하는 일이 반복돼 치아 상태도 마음에 걸립니다.",
  "answer": "천식 진단 자체보다 최근 증상과 조절 상태, 필요한 치과 처치를 함께 확인하는 것이 중요합니다. 흡입제를 임의로 끊거나 추가하지 말고 현재 약과 개인 행동계획을 알리며, 진료 중 멈출 신호와 자세·휴식 방법을 미리 정하세요.",
  "checks": [
    "최근 밤에 깨거나 평소보다 흡입제를 더 자주 썼는지, 악화·응급실 방문이 있었는지 전달합니다.",
    "사용 중인 모든 흡입제와 약의 이름, 처방받은 천식 행동계획을 확인합니다.",
    "호흡이 불편할 때 즉시 멈출 신호와 그날 가능한 진료 범위를 상의합니다."
  ],
  "choices": [
    {
      "condition": "최근 상태가 안정적이고 일상 활동이 가능하다면",
      "option": "평가 후 자세와 휴식, 필요한 처치를 계획합니다.",
      "limit": "안정적이라는 판단만으로 모든 치료·진정을 일괄 허용하지 않습니다."
    },
    {
      "condition": "최근 증상이 늘거나 밤에 자주 깬다면",
      "option": "치과와 천식 담당 의료진에게 미리 알려 조절 상태와 진료 시점을 확인합니다.",
      "limit": "단순히 예약일까지 참고 기다리거나 약을 임의로 늘리지 않습니다."
    },
    {
      "condition": "지금 심한 호흡곤란이나 의식 변화가 있다면",
      "option": "치과 예약보다 119 등 응급 도움을 먼저 받습니다.",
      "limit": "장거리 이동이나 혼자 운전해 치과에 가는 상황이 아닙니다."
    }
  ],
  "unknown": "숨참을 모두 불안 탓으로 돌리거나 흡입제 색만 보고 사용법을 정하지 않습니다. 약 종류와 개인 행동계획에 따라 대응이 다릅니다. 치과 진료 가능 여부는 당일 평가가 필요합니다.",
  "prepare": [
    "흡입제·복용약 이름과 용법이 보이는 처방전 또는 사진",
    "최근 악화 시점과 야간 증상, 응급진료 이력",
    "치아가 아픈 위치와 진료 중 가장 걱정되는 순간"
  ],
  "localHeading": "천안에서 천식과 치과 진료 상담을 준비한다면",
  "localAdvice": "천안에서 천식과 치과 진료 상담을 준비한다면 이전 검사와 현재 증상, 방문 가능한 일정을 함께 알려 주세요. 검사와 치료를 어떻게 나눌지 설명을 듣고 이동 계획을 세울 수 있습니다. 서울비디치과 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "진정 치료와 일반 진료 비교",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "충치 치료를 결정할 때 확인할 점",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "치과 응급 상황 안내",
      "href": "/guide/inside-out/emergency"
    }
  ],
  "sources": [
    {
      "title": "영국 NHS — 천식 증상·치료와 개인 행동계획",
      "href": "https://www.nhs.uk/conditions/asthma/"
    },
    {
      "title": "NHS Scotland SDCEP — 치과 진료 중 천식 응급 상황",
      "href": "https://sdcepdentalprescribing.nhs.scot/guidance/medical-emergencies/asthma/"
    }
  ],
  "updated": "2026-11-10",
  "publishedAt": "2026-11-10T10:20:14+09:00"
},
{
  "slug": "child-first-permanent-molar-ectopic-eruption",
  "title": "아이 첫 영구치 어금니가 유치에 걸렸대요. 기다려도 될까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "첫 영구치 어금니 이소맹출",
  "concern": "아프지 않은데 벌써 장치를 해야 할까 망설여져요",
  "description": "아산에서 아이 첫 영구치 어금니의 이소맹출을 들었을 때, 자연 개선을 관찰할 조건과 유치 손상·공간 문제로 개입을 검토할 조건을 나누어 상담합니다.",
  "situation": "아산에서 아이 치과 검진을 받았습니다. 뒤에서 나오는 영구치 어금니가 앞 유치에 걸려 있다고 합니다. 아이는 아프지 않다는데 기다리면 나올지, 지금 장치를 시작해야 할지 부모 마음이 복잡합니다.",
  "answer": "첫 영구치 어금니의 이소맹출은 나오는 방향 때문에 앞 유치에 걸리는 상황입니다. 자연히 풀리는 경우도 있지만 걸린 정도와 유치 뿌리 손상, 시간에 따른 변화를 평가해 관찰 또는 제한적 개입을 정해야 합니다.",
  "checks": [
    "어느 영구치가 어느 유치에 얼마나 걸렸는지 영상과 구강검사로 설명받습니다.",
    "유치 뿌리 흡수와 통증·염증, 유지할 수 있는 상태인지 확인합니다.",
    "관찰 기간과 재평가 기준, 필요한 경우 장치·공간 관리의 목적을 나누어 묻습니다."
  ],
  "choices": [
    {
      "condition": "걸림이 적고 경과 관찰이 적절하다고 평가되면",
      "option": "재진 날짜와 변화 기준을 정해 자연 개선 여부를 확인합니다.",
      "limit": "통증이 없다는 이유만으로 무기한 기다리지는 않습니다."
    },
    {
      "condition": "걸림이 지속되거나 유치 손상·공간 손실이 우려되면",
      "option": "분리나 영구치 이동 등 필요한 제한적 개입을 상의합니다.",
      "limit": "장치의 종류와 기간은 아이의 실제 상태에 따라 다릅니다."
    },
    {
      "condition": "유치를 유지하기 어렵다면",
      "option": "발치 필요성과 뒤이을 공간 관리까지 함께 계획합니다.",
      "limit": "집에서 유치를 흔들어 빼거나 틈에 도구를 넣지 않습니다."
    }
  ],
  "unknown": "사진 한 장이나 나이만으로 관찰·장치·발치를 결정하지 않습니다. 첫 영구치 어금니는 유치 뒤에 새로 나는 치아이며, 유치를 빼면 모든 문제가 해결되는 것은 아닙니다.",
  "prepare": [
    "양쪽 어금니가 보이기 시작한 시점과 이전 방사선 자료",
    "씹기 불편·음식 끼임·통증이나 잇몸 붓기 여부",
    "아이의 진료 협조 정도와 가능한 재진 일정"
  ],
  "localHeading": "아산에서 첫 영구치 어금니 이소맹출 상담을 준비한다면",
  "localAdvice": "아산에서 첫 영구치 어금니 이소맹출 상담을 준비한다면 이전 검사와 현재 증상, 방문 가능한 일정을 함께 알려 주세요. 검사와 치료를 어떻게 나눌지 설명을 듣고 이동 계획을 세울 수 있습니다. 서울비디치과 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "아이의 치과 진료 준비",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "교정 치료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "유치가 일찍 빠졌을 때의 공간 유지 고민",
      "href": "/concerns/child-early-baby-molar-loss-space-maintainer"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 — 발육 중인 치열과 교합 관리(2026판, 2024 개정)",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition26.pdf"
    },
    {
      "title": "미국소아치과학회 원저 — 첫 영구치 어금니 이소맹출의 지속 예측 인자",
      "href": "https://pubmed.ncbi.nlm.nih.gov/28583246/"
    }
  ],
  "updated": "2026-11-10",
  "publishedAt": "2026-11-10T10:20:14+09:00"
},
{
  "slug": "exposed-root-caries-fluoride-or-filling",
  "title": "드러난 치아 뿌리에 충치가 있대요. 바르는 약으로 지켜봐도 될까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "노출된 뿌리 충치",
  "concern": "깎지 않아도 된다는 말이 반갑지만 더 깊어질까 걱정돼요",
  "description": "홍성에서 노출된 치아 뿌리의 충치를 진단받았을 때, 비수복 관리와 충전의 목적, 재평가 기준, 색 변화와 방문 부담을 나누어 상담하는 방법입니다.",
  "situation": "홍성에서 잇몸 근처 검은 자리를 검사받다가 뿌리 충치라는 말을 들었습니다. 한 곳에서는 약을 바르고 보자고 하고 다른 곳에서는 때우는 이야기를 해서, 기다리다가 신경치료까지 갈까 걱정됩니다.",
  "answer": "뿌리 충치는 위치와 깊이, 활동성, 청결 관리 가능성과 치아의 구조를 함께 평가합니다. 일부에서는 불소 등 비수복 관리로 진행 억제를 시도할 수 있지만 정기 재평가가 필요하며, 씹기·청결·구조 회복이 필요하면 충전을 함께 검토합니다.",
  "checks": [
    "검은 색만이 아니라 표면의 상태와 병소 깊이, 증상과 활동성을 확인합니다.",
    "그 부위를 실제로 닦을 수 있는지, 입마름과 잦은 당 섭취 등 위험 요인을 살핍니다.",
    "비수복 관리 또는 충전의 목표와 재평가 시점, 선택을 바꿀 기준을 설명받습니다."
  ],
  "choices": [
    {
      "condition": "비수복 관리가 적합하다고 평가된다면",
      "option": "개인별 불소 관리와 생활 습관 조정, 정기 재평가를 계획합니다.",
      "limit": "약을 한 번 발랐다는 이유로 진행이 영구히 멈췄다고 보지 않습니다."
    },
    {
      "condition": "구조나 형태 회복, 음식 끼임·청결 문제가 크다면",
      "option": "충전의 필요성과 재료 선택, 유지 관리 방법을 함께 상의합니다.",
      "limit": "때운 뒤에도 충치 위험 요인 관리는 계속 필요합니다."
    },
    {
      "condition": "자발통·지속 통증이나 붓기가 있다면",
      "option": "신경과 주변 조직까지 포함한 평가를 먼저 받습니다.",
      "limit": "바르는 약이나 집에서 하는 관리만으로 버티지 않습니다."
    }
  ],
  "unknown": "검거나 시리다는 증상만으로 뿌리 충치의 깊이나 진행을 판단하지 않습니다. 고농도 불소나 SDF는 제품·적응증·부작용과 사용 가능 여부를 치과에서 확인하며 임의로 구매해 바르지 마세요.",
  "prepare": [
    "증상이 시작된 시점과 이전 사진·충전 이력",
    "입마름, 현재 복용약과 자주 먹는 간식·음료",
    "색 변화 수용 여부와 칫솔질에 어려운 부위, 방문 가능 일정"
  ],
  "localHeading": "홍성에서 노출된 뿌리 충치 상담을 준비한다면",
  "localAdvice": "홍성에서 노출된 뿌리 충치 상담을 준비한다면 이전 검사와 현재 증상, 방문 가능한 일정을 함께 알려 주세요. 검사와 치료를 어떻게 나눌지 설명을 듣고 이동 계획을 세울 수 있습니다. 서울비디치과 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "충치 치료를 결정할 때 확인할 점",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "스케일링과 잇몸 치료의 차이",
      "href": "/guide/compare/scaling-vs-gum-treatment"
    },
    {
      "title": "잇몸이 내려가 뿌리가 보일 때",
      "href": "/concerns/receding-gums-exposed-roots-brushing-blame"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 — 영구치 충치의 비수복 치료 권고",
      "href": "https://www.ada.org/-/media/project/ada-organization/ada/ada-org/files/resources/research/chairside_guide_nonrestorative_treatments_for_carious_lesions_on_permanent_teeth.pdf"
    },
    {
      "title": "미국 국립치과두개안면연구소 — 충치(2025년 검토)",
      "href": "https://www.nidcr.nih.gov/health-info/tooth-decay"
    },
    {
      "title": "캐나다 공중보건청 — 고령자의 구강 관리",
      "href": "https://www.canada.ca/en/public-health/topics/oral-health/caring-your-teeth-mouth/senior.html"
    }
  ],
  "updated": "2026-11-10",
  "publishedAt": "2026-11-10T10:20:14+09:00"
},
{
  "slug": "oral-leukoplakia-biopsy-follow-up-worry",
  "title": "입안 백반증 조직검사는 암이 아니라는데, 왜 계속 검사하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "입안 백반증 추적 관찰",
  "concern": "검사 결과를 듣고도 마음을 놓아도 되는지 모르겠어요",
  "description": "예산에서 입안 백반증 조직검사 후 추적 관찰을 권유받았을 때, 현재 결과와 앞으로 확인할 변화, 재검사 이유와 상담 준비를 나누어 이해하는 고민 노트입니다.",
  "situation": "예산에서 입안 흰 반점의 조직검사를 받았고 암은 아니라는 설명을 들었습니다. 그런데 계속 보자고 하니 아직 나쁜 것을 숨기고 있는 건지, 매번 다시 조직검사를 해야 하는지 불안합니다.",
  "answer": "현재 조직검사에서 암이 아니라는 결과와 이후 변화를 확인하는 추적 관찰은 모순되지 않습니다. 백반증의 위치·모양과 이형성 여부 등 결과를 함께 해석하고, 정기 관찰과 추가 검사가 필요한 조건을 개인별로 정합니다.",
  "checks": [
    "구두 설명뿐 아니라 병리 결과에서 어떤 소견이 있었는지 쉬운 말로 확인합니다.",
    "반점의 위치·범위와 검사 부위, 이형성 여부 및 추가 평가 필요성을 묻습니다.",
    "다음 방문 시점과 그 전에 연락할 변화, 담당 진료기관을 정합니다."
  ],
  "choices": [
    {
      "condition": "현재 평가 후 관찰이 적절하다고 설명받았다면",
      "option": "다음 확인 날짜와 비교 항목을 정해 정기 관찰을 이어갑니다.",
      "limit": "관찰은 평생 변화가 없다는 보장도, 이미 암이라는 뜻도 아닙니다."
    },
    {
      "condition": "모양 변화나 병리 소견에 따라 추가 평가가 필요하다면",
      "option": "추가 조직검사나 전문 진료, 치료의 목적을 설명받습니다.",
      "limit": "눈으로 본 사진만으로 진행을 확정하지 않습니다."
    },
    {
      "condition": "제거 치료를 검토하거나 받았다면",
      "option": "치료 범위와 한계, 이후 추적 계획까지 확인합니다.",
      "limit": "눈에 보이는 반점을 없앤 뒤에도 재평가가 필요할 수 있습니다."
    }
  ],
  "unknown": "입안 흰 반점은 여러 원인이 있어 스스로 백반증으로 진단하지 않습니다. 조직검사 결과 문구 하나만 검색해 암 여부나 미래 위험을 단정하지 말고 담당 의료진에게 전체 의미를 설명받으세요.",
  "prepare": [
    "병리 결과지와 검사 날짜·위치, 이전 사진 또는 진료 기록",
    "반점 크기·색·통증·궤양·출혈 등 새 변화와 시점",
    "흡연·음주와 구강 자극 요인, 재진 가능 일정"
  ],
  "localHeading": "예산에서 입안 백반증 추적 관찰 상담을 준비한다면",
  "localAdvice": "예산에서 입안 백반증 추적 관찰 상담을 준비한다면 이전 검사와 현재 증상, 방문 가능한 일정을 함께 알려 주세요. 검사와 치료를 어떻게 나눌지 설명을 듣고 이동 계획을 세울 수 있습니다. 서울비디치과 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "입안 조직검사를 권유받았을 때",
      "href": "/concerns/oral-biopsy-recommended-cancer-fear"
    },
    {
      "title": "입안 상처가 오래 낫지 않을 때",
      "href": "/concerns/mouth-ulcer-same-spot-over-three-weeks"
    },
    {
      "title": "치과 선택과 상담 준비",
      "href": "/guide/cheonan-dentist-choice"
    }
  ],
  "sources": [
    {
      "title": "영국 NHS — 구강 백반증과 정기 검진",
      "href": "https://www.nhs.uk/conditions/leukoplakia/"
    },
    {
      "title": "영국 일차의료피부과학회 — 백반증의 조직검사와 추적 관찰",
      "href": "https://www.pcds.org.uk/clinical-guidance/leukoplakia"
    },
    {
      "title": "미국 국립암연구소 — 이형성의 의미",
      "href": "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/dysplasia"
    }
  ],
  "updated": "2026-11-10",
  "publishedAt": "2026-11-10T10:20:14+09:00"
},
{
  "slug": "liver-cirrhosis-tooth-extraction-bleeding-plan",
  "title": "간경변이 있는데 이를 빼야 한대요. 피가 안 멎을까 봐 치료를 못 받겠어요.",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "간경변과 발치",
  "concern": "몸 상태 때문에 치료를 시작하기가 두려워요",
  "description": "당진에서 간경변을 치료 중이며 발치를 권유받았을 때, 출혈 불안과 검사 수치의 의미, 간 진료팀과 치과의 확인 사항을 나누어 준비하는 고민 노트입니다.",
  "situation": "당진에서 간경변 진료를 받는 중인데 어금니를 빼야 한다는 말을 들었습니다. 평소 멍이 잘 들고 혈소판 수치가 낮다는 설명도 들어, 치과 의자에 앉는 것부터 걱정됩니다.",
  "answer": "간경변이라는 병명만으로 모든 발치를 금지하거나 안전하다고 단정하지 않습니다. 현재 간질환 상태, 출혈 이력, 검사와 복용 약, 발치 범위 및 지혈 계획을 함께 평가하고 필요한 경우 간 진료팀과 협의해 장소와 시기를 정합니다.",
  "checks": [
    "최근 간 진료 날짜, 혈액검사와 입원 여부, 평소와 달라진 몸 상태를 알립니다.",
    "이전에 이를 뽑거나 수술한 뒤 피가 오래 났던 경험과 복용 약 전체를 확인합니다.",
    "치과에서 제안한 발치 범위, 지혈 방법, 진료 후 연락처와 필요한 협진 내용을 묻습니다."
  ],
  "choices": [
    {
      "condition": "전신 상태가 안정적이고 계획한 발치를 시행할 수 있다고 평가되면",
      "option": "개인별 지혈·약물 계획과 재확인 일정에 따라 치료합니다.",
      "limit": "병명이나 검사 한 가지로 당일 발치를 보장할 수 없습니다."
    },
    {
      "condition": "몸 상태 변화나 출혈 위험 확인이 더 필요하면",
      "option": "간 진료팀과 검사·치료 시기·적절한 진료 장소를 조정합니다.",
      "limit": "협의가 필요하다는 말은 치과 치료를 영구히 못 한다는 뜻이 아닙니다."
    },
    {
      "condition": "치과 감염이나 통증이 빠르게 심해진다면",
      "option": "예약일까지 참지 말고 현재 증상을 전달해 진료 우선순위를 다시 판단받습니다.",
      "limit": "응급 증상이 있는데 서류가 모두 준비될 때까지 기다리지 않습니다."
    }
  ],
  "unknown": "이 글에는 스스로 발치 가능 여부를 정할 혈소판·INR 기준이나 약 용량을 제시하지 않습니다. 간경변에서 INR 하나만으로 출혈 위험을 정확히 예측할 수 없으며, 수치를 바꾸기 위한 약·수혈 여부도 담당 의료진의 판단입니다.",
  "prepare": [
    "최근 검사 결과와 간 진료기관·담당 진료과 정보",
    "처방약, 일반약, 한약·보충제 목록과 이전 출혈 경험",
    "발치를 권유받은 치아와 현재 통증·붓기, 이동·동행 가능 일정"
  ],
  "localHeading": "당진에서 간경변과 발치 상담을 준비한다면",
  "localAdvice": "당진에서 간경변과 발치 상담을 준비한다면 장거리 이동 전에 간 진료 자료를 어떤 방식으로 전달할지 확인하세요. 첫 방문의 평가와 실제 발치 날짜가 나뉠 수 있고, 전신 상태에 맞는 기관으로 연결될 수도 있습니다. 서울비디치과의 진료 장소는 천안 불당동이며 당진 분원을 뜻하지 않습니다.",
  "related": [
    {
      "title": "발치와 치아 보존을 고민할 때",
      "href": "/guide/regret"
    },
    {
      "title": "치과 상담 준비와 선택",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "이를 뺀 뒤 출혈이 걱정될 때",
      "href": "/concerns/extraction-bleeding-at-home-when-to-call"
    }
  ],
  "sources": [
    {
      "title": "미국간학회 AASLD — 간경변 환자의 시술 전후 출혈 위험 평가",
      "href": "https://www.aasld.org/liver-fellow-network/core-series/clinical-pearls/peri-procedural-management-bleeding-risk-cirrhosis"
    },
    {
      "title": "영국 UCLH NHS — 발치 후 출혈과 상처 관리",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/dental-extractions-post-operative-instructions"
    },
    {
      "title": "영국 NHS — 간경변 증상과 약물 확인",
      "href": "https://www.nhs.uk/conditions/cirrhosis/"
    }
  ],
  "updated": "2026-11-14",
  "publishedAt": "2026-11-14T09:00:00+09:00"
},
{
  "slug": "child-baby-molar-pulpotomy-or-pulpectomy",
  "title": "아이 유치 신경치료를 조금만 한다는데, 신경을 남겨도 괜찮을까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "유치 치수 치료",
  "concern": "같은 신경치료라는 말인데 범위가 달라 혼란스러워요",
  "description": "서산에서 아이 유치의 깊은 충치로 부분적인 치수 치료를 권유받았을 때, 치수절단술과 치수절제술의 차이, 치료 중 계획 변경과 관찰 기준을 이해하는 고민 노트입니다.",
  "situation": "서산에서 아이 유치 어금니의 깊은 충치 상담을 받았습니다. 신경을 전부 없애는 대신 위쪽만 치료하고 남은 부분을 지켜보자는 설명이, 덜 치료하는 것은 아닌지 걱정됩니다.",
  "answer": "유치 안의 치수 상태와 치아를 복구할 수 있는 범위에 따라 필요한 치료가 다릅니다. 치수절단술은 보존 가능한 뿌리 쪽 치수를 남기는 치료이며, 치수 전체를 제거하는 치수절제술과 목적·적응 조건이 다릅니다. 범위를 작게 한다는 말만으로 부족한 치료라고 판단하지 않습니다.",
  "checks": [
    "자발통·밤중 통증·붓기·고름 등의 경험과 현재 검사 결과를 전달하고 확인합니다.",
    "남기려는 치수의 상태, 치아 뿌리와 주변 조직의 소견을 설명받습니다.",
    "치료 중 확인 결과에 따라 계획이 바뀌는 조건과 최종 수복·추적 일정을 묻습니다."
  ],
  "choices": [
    {
      "condition": "남아 있는 치수를 보존할 수 있다고 평가하면",
      "option": "간접 치수 치료 또는 치수절단술 등 상태에 맞는 방법을 검토합니다.",
      "limit": "치료 이름만으로 모든 유치에 같은 방법을 적용하지 않습니다."
    },
    {
      "condition": "치수 감염이나 치아·뿌리 상태 때문에 다른 치료가 필요하면",
      "option": "치수절제술이나 발치 등 대안과 이유를 비교합니다.",
      "limit": "현재 증상과 영상, 수복 가능성 및 유치가 할 역할을 함께 평가합니다."
    },
    {
      "condition": "치료 중 처음 예상과 다른 소견을 확인하면",
      "option": "변경이 필요한 이유와 범위를 보호자에게 설명하고 계획을 조정합니다.",
      "limit": "처음 상담에서 모든 내부 상태를 확정할 수는 없습니다."
    }
  ],
  "unknown": "아이의 통증 표현만으로 치수가 살아 있는지, 어느 치료가 필요한지 판정할 수 없습니다. 유치의 치료 원칙과 성인 영구치의 신경치료를 그대로 같은 것으로 보지 마세요.",
  "prepare": [
    "아팠던 시간·밤잠과 식사에 미친 영향, 붓기나 잇몸 뾰루지 여부",
    "이전 영상과 충치 치료 내역, 아이의 협조 어려움",
    "후속 진료 가능 일정과 치료 중 계획 변경에 대한 질문"
  ],
  "localHeading": "서산에서 유치 치수 치료 상담을 준비한다면",
  "localAdvice": "서산에서 유치 치수 치료 상담을 준비한다면 긴 이동 뒤 아이가 지치지 않도록 첫날 평가와 실제 치료 가능 범위를 나누어 문의하세요. 이후 수복과 경과 확인이 필요할 수 있으므로 통원 계획도 함께 세웁니다. 서울비디치과의 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "유치 충치를 치료해야 하는 이유",
      "href": "/concerns/baby-molar-cavity-treat-before-falling-out"
    },
    {
      "title": "아이 유치 크라운이 걱정될 때",
      "href": "/concerns/child-baby-molar-stainless-steel-crown-worry"
    },
    {
      "title": "충치 치료 선택 가이드",
      "href": "/guide/regret/cavity"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD — 유치 생활치수 치료 지침 2024",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/vital_pulp_therapies_in_primary_teeth_with_deep_caries_lesions/"
    },
    {
      "title": "미국소아치과학회 AAPD — 유치·미성숙 영구치 치수 치료, 2026 개정",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/pulp-therapy-for-primary-and-immature-permanent-teeth"
    },
    {
      "title": "국제소아치과학회 IAPD — 유치와 어린 영구치의 치수 치료",
      "href": "https://iapdworld.org/pulp-therapy-for-primary-and-young-permanent-teeth/"
    }
  ],
  "updated": "2026-11-14",
  "publishedAt": "2026-11-14T09:00:00+09:00"
},
{
  "slug": "dental-implants-after-periodontitis-treatment",
  "title": "풍치로 이를 잃었는데 임플란트도 똑같이 빠질까 봐 무서워요.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "치주염 치료 후 임플란트",
  "concern": "다시 큰 치료를 해도 같은 일이 반복될까 봐 두려워요",
  "description": "천안에서 치주염으로 치아를 잃은 뒤 임플란트를 고민할 때, 과거 병력과 현재 잇몸 상태, 치료 순서와 유지관리 부담을 나누어 살피는 고민 노트입니다.",
  "situation": "천안에서 잇몸 치료를 받았지만 결국 어금니를 뺐습니다. 이제 임플란트를 권유받았는데, 잇몸이 약한 사람은 새로 심어도 또 빠지는 것은 아닌지 걱정됩니다.",
  "answer": "치주염 병력이 있으면 임플란트 주위질환의 위험을 더 주의해서 평가해야 하지만, 과거에 풍치로 이를 잃었다는 사실만으로 모두 실패하거나 모두 치료 불가능한 것은 아닙니다. 활동성 치주염을 먼저 관리하고, 남은 치아와 위험 요인·청소 가능성·지속 관리 계획까지 함께 검토합니다.",
  "checks": [
    "치아를 잃은 이유와 기존 잇몸 치료 기록, 현재 남은 치아의 상태를 확인합니다.",
    "활동성 염증이 조절됐는지, 흡연·당뇨 등 확인할 위험 요인이 있는지 설명받습니다.",
    "임플란트 보철을 실제로 닦을 수 있는지와 장기 점검 계획·비용을 상담합니다."
  ],
  "choices": [
    {
      "condition": "활동성 치주염이나 관리가 필요한 위험 요인이 남아 있다면",
      "option": "염증 관리와 재평가를 먼저 진행하고 임플란트 치료 순서를 상의합니다.",
      "limit": "이를 뽑았다는 사실만으로 입안 전체의 치주염이 해결됐다고 보지 않습니다."
    },
    {
      "condition": "현재 상태를 평가한 뒤 임플란트를 검토할 수 있다면",
      "option": "뼈·잇몸과 보철 계획, 유지관리 가능성을 포함해 개인별 장단점을 비교합니다.",
      "limit": "위험이 줄어도 재발이나 임플란트 손상 가능성이 완전히 사라지는 것은 아닙니다."
    },
    {
      "condition": "수술이나 지속 관리의 부담이 크다면",
      "option": "브리지·틀니 등 다른 회복 방법도 현재 치아 상태에 맞게 상담합니다.",
      "limit": "대안에도 관리와 한계가 있으므로 수술 유무만으로 우열을 정하지 않습니다."
    }
  ],
  "unknown": "과거 치주염, 흡연 여부 또는 영상 한 장만으로 개인의 성공률이나 사용할 수 있는 기간을 계산할 수 없습니다. 임플란트는 충치가 생기지 않는다는 설명과 주변 잇몸·뼈에 질환이 생기지 않는다는 말은 다릅니다.",
  "prepare": [
    "발치 이유와 잇몸 치료·정기 점검 이력",
    "흡연·혈당 관리·복용 약과 양치에 어려운 부분",
    "예산, 통원 가능 간격, 선호하는 회복 방법과 걱정"
  ],
  "localHeading": "천안에서 치주염 치료 후 임플란트 상담을 준비한다면",
  "localAdvice": "천안에서 치주염 치료 후 임플란트 상담을 준비한다면 식사 불편을 줄이고 싶은 마음과 다시 잃을까 두려운 마음을 함께 말해 주세요. 수술 일정뿐 아니라 이후 점검을 지속할 수 있는지도 계획에 포함합니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "임플란트 치료 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "잇몸 치료 뒤 계속 관리받는 이유",
      "href": "/concerns/periodontal-maintenance-every-three-months"
    },
    {
      "title": "임플란트 주변 출혈이 있을 때",
      "href": "/concerns/implant-gums-bleed-without-pain"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP — 치주염 병력과 임플란트 상담",
      "href": "https://www.efp.org/for-patients/dental-implants/faqs/"
    },
    {
      "title": "스코틀랜드 치과임상효과프로그램 SDCEP — 임플란트 주위질환 위험 요인, 2025 지침",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/dental-implants/risk-factors-for-peri-implant-disease/"
    },
    {
      "title": "유럽치주학회 EFP — 임플란트 주위질환 예방·치료 S3 지침",
      "href": "https://doi.org/10.1111/jcpe.13823"
    }
  ],
  "updated": "2026-11-14",
  "publishedAt": "2026-11-14T09:00:00+09:00"
},
{
  "slug": "child-loose-permanent-tooth-trauma-splint",
  "title": "아이 영구치가 다쳐 흔들리는데, 고정하고 지켜보자는 말이 불안해요.",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "영구치 외상 후 고정",
  "concern": "시간을 보내다가 살릴 기회를 놓칠까 봐 걱정돼요",
  "description": "아산에서 아이의 다친 영구치를 고정한 뒤 관찰하자는 설명을 들었을 때, 고정의 목적과 신경치료 판단, 후속 검사의 의미를 나누어 이해하는 고민 노트입니다.",
  "situation": "아산에서 아이가 넘어져 영구치 앞니가 흔들렸습니다. 치과에서 옆 치아와 연결해 고정하고 다시 보자고 했는데, 신경치료를 바로 하지 않아도 치아를 살릴 수 있는지 걱정됩니다.",
  "answer": "다친 치아의 흔들림, 위치 변화, 뿌리와 주변 뼈 손상 정도에 따라 고정 여부와 기간, 치수 치료 계획이 달라집니다. 고정은 다친 치아를 지지하는 처치이며 치수 상태를 확정하거나 모든 손상을 해결하는 치료는 아닙니다. 손상 유형에 맞춘 재검사와 관찰이 함께 필요합니다.",
  "checks": [
    "다친 시각과 상황, 영구치 여부, 치아 위치와 맞물림 변화 및 이미 받은 처치를 확인합니다.",
    "정확한 손상 이름, 뿌리 성숙도, 고정의 목적과 제거 계획을 설명받습니다.",
    "치수 반응과 영상 등을 언제 다시 볼지, 계획보다 일찍 연락할 변화를 묻습니다."
  ],
  "choices": [
    {
      "condition": "위치 변화 없이 흔들림만 있는 손상이라면",
      "option": "진찰 결과에 따라 관찰하거나 필요할 때 유연한 고정을 적용합니다.",
      "limit": "흔들리는 영구치 모두에 같은 고정이나 신경치료가 필요한 것은 아닙니다."
    },
    {
      "condition": "치아 위치가 바뀌거나 뿌리·주변 뼈 손상이 있다면",
      "option": "손상 유형에 맞는 처치와 고정·치수 평가 계획을 세웁니다.",
      "limit": "스스로 치아를 밀어 넣거나 집에서 철사·접착제로 고정하지 않습니다."
    },
    {
      "condition": "이후 치수 감염이나 다른 좋지 않은 변화가 확인되면",
      "option": "뿌리 발달과 손상 상태에 맞춰 추가 치료를 검토합니다.",
      "limit": "처음 고정했다는 사실만으로 나중의 치료 필요성이 모두 없어지는 것은 아닙니다."
    }
  ],
  "unknown": "이 노트는 이미 치과에서 평가받은 뒤의 상담을 돕습니다. 아직 진료 전이고 다친 영구치가 흔들리거나 위치가 달라졌다면 빨리 치과에 연락하세요. 두부 손상·의식 변화·심한 출혈 등은 치아 상담보다 응급 평가가 우선입니다.",
  "prepare": [
    "다친 시각·충격 방향·처치받은 기관과 날짜, 이전 사진·영상",
    "현재 통증, 물리는 느낌, 치아 색·잇몸 변화와 고정 상태",
    "학교 급식·체육활동과 재진 가능한 일정"
  ],
  "localHeading": "아산에서 영구치 외상 후 고정 상담을 준비한다면",
  "localAdvice": "아산에서 영구치 외상 후 고정 상담을 준비한다면 처음 처치한 기관의 기록과 고정한 날짜를 함께 알려 주세요. 가까운 곳에서 응급 처치를 받은 뒤 다른 곳에서 관찰한다면 역할과 다음 방문 시점을 연결해야 합니다. 서울비디치과의 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "어린 영구치의 뿌리 성장과 치수 치료",
      "href": "/concerns/child-injured-immature-permanent-tooth-root-growth"
    },
    {
      "title": "다친 앞니가 어두워질 때",
      "href": "/concerns/front-tooth-turning-dark-after-injury"
    },
    {
      "title": "신경치료를 결정하기 전 가이드",
      "href": "/guide/root-canal"
    }
  ],
  "sources": [
    {
      "title": "국제치아외상학회 IADT — 영구치 파절·탈구 지침, AAPD 수록",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/guidelines-for-the-management-of-traumatic-dental-injuries-1-fracture-and-luxations-or-permanent-teeth/"
    },
    {
      "title": "국제치아외상학회 IADT — 2020 원문, 아탈구 고정과 치수 반응 추적",
      "href": "https://onlinelibrary.wiley.com/doi/10.1111/edt.12578"
    },
    {
      "title": "브리스톨대학교 치과 — 치아 외상 치료 후 관리와 고정 장치",
      "href": "https://www.bristol.ac.uk/dental/treatment/patient-information/care-for-your-mouth-after-dental-trauma/"
    }
  ],
  "updated": "2026-11-14",
  "publishedAt": "2026-11-14T09:00:00+09:00"
},
{
  "slug": "oncology-treatment-mouth-sores-care-coordination",
  "title": "항암치료 중 입안이 헐어 먹기도 양치하기도 무서워요. 누구에게 먼저 말해야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "항암치료 중 구강 통증",
  "concern": "치료 중 불편을 혼자 견디고 있어요",
  "description": "홍성에서 항암치료 중 입안 통증과 식사·양치 어려움이 생겼을 때, 치료팀에 먼저 알릴 변화와 치과 협진을 준비하는 질문을 정리합니다.",
  "situation": "홍성에서 항암치료를 받고 있습니다. 입안이 헐어 식사량이 줄고 칫솔이 닿을 때마다 따갑지만, 치료 일정이 미뤄질까 봐 어디에 먼저 말해야 할지 망설입니다.",
  "answer": "입안 통증 때문에 먹거나 마시기 어렵다면 다음 예약까지 참지 말고 항암치료팀에 먼저 알려주세요. 치료 영향과 감염·치아 자극 등을 구분하고, 현재 몸 상태에 맞춰 통증 조절·구강 관리와 치과 진료를 함께 계획합니다. 항암약이나 처방약을 스스로 중단하지 않습니다.",
  "checks": [
    "입안 변화가 시작된 날과 최근 항암치료 날짜, 치료팀에서 받은 연락 기준을 확인합니다.",
    "먹고 마실 수 있는 정도, 체온, 출혈·붓기·흰 반점 등 동반 변화를 전달합니다.",
    "현재 약 목록과 검사 자료를 두 진료팀이 어떤 방식으로 공유할지 확인합니다."
  ],
  "choices": [
    {
      "condition": "통증이나 상처 때문에 식사·수분 섭취가 줄었다면",
      "option": "치료팀에 현재 섭취량과 증상을 알려 통증·영양·수분 관리 평가를 받습니다.",
      "limit": "입안 사진만으로 단순 구내염이나 감염 여부를 확정할 수 없습니다."
    },
    {
      "condition": "치아의 날카로운 부분이나 틀니 자극이 의심되면",
      "option": "항암치료팀과 치과가 현재 치료·검사 정보를 공유해 필요한 평가를 조정합니다.",
      "limit": "항암치료 중이라는 이유로 모든 치과 처치를 일괄 금지하거나 당일 치료를 약속하지 않습니다."
    },
    {
      "condition": "발열이나 급격한 악화, 삼키거나 숨쉬기 어려운 증상이 있다면",
      "option": "기존 치료팀의 긴급 연락 지침을 따르고 호흡곤란 등 응급 증상에는 즉시 응급진료를 받습니다.",
      "limit": "장거리 치과 예약이나 자료 준비를 기다리는 상황이 아닙니다."
    }
  ],
  "unknown": "상처의 원인, 감염 여부, 치과 처치 시기와 항암치료 일정 조정은 진찰과 치료 정보를 함께 보고 판단합니다. 남은 항생제·구내염 연고·진통제·가글을 임의로 추가하거나 처방약을 끊지 마세요.",
  "prepare": [
    "항암치료기관·담당 진료과 연락처와 최근 치료 날짜",
    "복용·주사 약 목록과 치료팀이 공유하도록 안내한 검사 자료",
    "식사·수분 섭취 변화와 통증 양상, 이동·동행 가능한 일정"
  ],
  "localHeading": "홍성에서 항암치료 중 구강 통증 상담을 준비한다면",
  "localAdvice": "홍성에서 항암치료 중 구강 통증으로 천안까지 이동하려면 먼저 항암치료팀에 현재 증상을 알려주세요. 치과 예약 때 치료 중인 상태와 필요한 협진 여부를 전달하고, 신속한 평가가 필요하면 가까운 적절한 기관을 안내받으세요. 서울비디치과의 진료 장소는 천안 불당동이며 홍성 분원을 뜻하지 않습니다.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "항암치료 시작 전 치과 검사가 걱정될 때",
      "href": "/concerns/dental-check-before-chemotherapy-extraction-worry"
    }
  ],
  "sources": [
    {
      "title": "미국 국립암연구소 NCI — 암 치료 중 입·목 불편과 연락할 기준",
      "href": "https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat"
    },
    {
      "title": "미국 국립암연구소 NCI — 암 치료의 구강 합병증 환자 안내",
      "href": "https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat/oral-complications-pdq"
    }
  ],
  "updated": "2026-11-15",
  "publishedAt": "2026-11-15T09:00:00+09:00"
},
{
  "slug": "newborn-natal-neonatal-tooth-feeding-removal",
  "title": "태어난 지 얼마 안 된 아기에게 이가 있어요. 수유하려면 빼야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "신생아 치아",
  "concern": "너무 어린 아기의 치료 결정이 두려워요",
  "description": "예산에서 태어날 때부터 있거나 생후 한 달 안에 나온 치아가 걱정될 때, 수유·혀 상처·흔들림을 기준으로 보존과 발치를 상담할 질문을 정리합니다.",
  "situation": "예산에서 신생아를 돌보고 있습니다. 아래 잇몸에 작은 이가 보이고 수유 때 아기가 보채거나 혀가 쓸리는 것 같아, 아직 너무 어린데 이를 빼야 하는지 두렵습니다.",
  "answer": "태어날 때부터 있거나 생후 첫 한 달에 나온 치아라고 해서 모두 빼지는 않습니다. 치아의 흔들림과 떨어져 기도로 들어갈 위험, 아기와 보호자의 수유 어려움, 혀 상처와 전신 상태를 확인해 보존·전문적인 가장자리 조정·발치 중 필요한 방법을 정합니다.",
  "checks": [
    "언제 처음 보였는지, 수유 중 불편과 혀 상처가 있는지 확인합니다.",
    "손으로 흔들어 시험하지 말고, 눈에 띄는 움직임이 있으면 의료진에게 알려 평가받습니다.",
    "수유량·젖은 기저귀·아기 활력의 변화와 출생·진료 정보를 소아청소년과와 치과에 전달합니다."
  ],
  "choices": [
    {
      "condition": "치아가 안정적이고 수유·입안 기능에 문제가 없다면",
      "option": "보존하며 관리하고 다시 확인할 시점을 정할 수 있습니다.",
      "limit": "관찰은 집에서 아무 확인 없이 기다리라는 뜻이 아닙니다."
    },
    {
      "condition": "날카로운 면이 혀에 상처를 만들거나 수유를 방해한다면",
      "option": "진찰 후 치과에서 자극을 줄이는 방법과 발치 필요성을 비교합니다.",
      "limit": "집에서 치아를 갈거나 연고로 덮어 해결하지 않습니다."
    },
    {
      "condition": "치아가 심하게 흔들려 떨어질 위험 등이 확인되면",
      "option": "아기의 전신 상태와 처치 준비를 확인한 뒤 발치를 고려합니다.",
      "limit": "나이가 어리다는 사실만으로 발치 여부와 진료 장소가 결정되지는 않습니다."
    }
  ],
  "unknown": "사진만으로 정상 유치가 일찍 나온 것인지, 다른 구조인지, 발치가 필요한지를 확정할 수 없습니다. 출혈 위험·통증 관리·처치 장소는 아기의 출생 및 건강 정보를 확인해 결정합니다.",
  "prepare": [
    "출생일과 치아를 처음 본 때, 출산기관·소아청소년과 진료 정보",
    "수유 중 어려움과 혀 상처, 평소와 달라진 수유·기저귀 양상",
    "출생 직후 받은 처치와 복용약 자료, 동행·이동 가능 일정"
  ],
  "localHeading": "예산에서 신생아 치아 상담을 준비한다면",
  "localAdvice": "예산에서 신생아 치아 상담을 위해 천안으로 이동하기 전 아기의 나이, 수유 어려움과 흔들림 여부를 먼저 알려 진료 가능한 기관·시기를 확인하세요. 잘 먹지 못하거나 처지는 등 몸 상태가 걱정되면 소아청소년과 평가를 먼저 조율합니다. 서울비디치과의 진료 장소는 천안 불당동이며 예산 분원을 뜻하지 않습니다.",
  "related": [
    {
      "title": "소아 치과 진료를 이해하는 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "아이 혀 밑의 띠가 걱정될 때",
      "href": "/concerns/child-tongue-tie-speech-surgery-decision"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD — 주산기·영아 구강건강, 2025 개정·2026 매뉴얼",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_perinataloralhealthcare26.pdf"
    },
    {
      "title": "미국 국립의학도서관 MedlinePlus — 선천치의 특징과 진료가 필요한 변화",
      "href": "https://medlineplus.gov/ency/article/003268.htm"
    },
    {
      "title": "미국소아치과학회 AAPD — 소아 구강수술 전 건강·진료 평가",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_oralsurgery.pdf"
    }
  ],
  "updated": "2026-11-15",
  "publishedAt": "2026-11-15T09:00:00+09:00"
},
{
  "slug": "rheumatoid-arthritis-medicines-dental-extraction-plan",
  "publishedAt": "2026-11-15T09:00:00+09:00",
  "updated": "2026-11-15",
  "title": "류마티스 약을 먹는데 이를 빼야 한대요. 약을 끊어도, 그대로 먹어도 걱정돼요.",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "류마티스관절염과 치과 치료",
  "concern": "치과 치료와 관절 치료 중 하나를 포기해야 할까 봐 불안해요",
  "description": "당진에서 류마티스관절염 약을 복용하며 발치나 잇몸감염 치료를 준비할 때, 약 이름·투약 일정·감염 상태를 확인하고 치과와 류마티스내과가 치료 계획을 조율하는 방법을 설명합니다.",
  "situation": "당진에서 류마티스관절염으로 메토트렉세이트나 생물학적제제 치료를 받고 있습니다. 잇몸이 붓거나 치아를 빼야 한다는 말을 들었는데, 약을 쉬면 관절이 다시 아플까 봐 걱정되고 계속 쓰면 상처가 낫지 않을까 두렵습니다.",
  "answer": "류마티스 약을 모두 같은 방식으로 멈추거나 계속하는 원칙을 적용하지 않습니다. 정확한 약과 투여 일정, 현재 감염 여부, 계획된 치과 처치와 전신 상태를 치과·처방 의료진이 함께 확인해야 합니다. 예약을 잡았다는 이유만으로 임의 휴약하지 말고, 감염 증상이 있거나 다음 투약이 임박했다면 처방팀에 신속히 연락해 개별 지시를 받으세요.",
  "checks": [
    "먹는 약·주사·스테로이드·진통제의 정확한 이름과 마지막 및 다음 투약일을 확인합니다.",
    "치아 통증·잇몸 부기·열·입안 헐음의 시작 시점과 최근 변화를 알립니다.",
    "예정된 치료가 검사·잇몸 치료·단순 발치·수술 중 무엇인지 구체적으로 전달합니다.",
    "약 조정이 필요하다면 중단 여부뿐 아니라 재개 판단과 확인할 의료진까지 정합니다."
  ],
  "choices": [
    {
      "condition": "증상이 안정적이고 계획된 치료 일정을 조율할 수 있다면",
      "option": "처치 내용과 현재 약 정보를 교환해 치료 전후 계획을 세웁니다.",
      "limit": "다른 환자의 휴약표나 큰 관절 수술 기준을 자신의 발치에 그대로 적용하지 않습니다."
    },
    {
      "condition": "치아·잇몸 감염이 의심되거나 전신 증상이 함께 있다면",
      "option": "치과와 처방팀에 신속히 연락해 감염 평가와 투약 지시를 함께 받습니다.",
      "limit": "정기 진료일까지 기다리거나 약만 조절해 치과 치료를 대신하지 않습니다."
    },
    {
      "condition": "병원마다 다르게 설명해 혼란스럽다면",
      "option": "같은 약 목록과 처치 계획을 바탕으로 의료진 간 확인을 요청합니다.",
      "limit": "환자분이 어느 한쪽의 말을 선택해 약을 바꿀 문제가 아닙니다."
    }
  ],
  "unknown": "정확한 휴약 기간, 예방적 항생제 필요 여부, 당일 발치 가능 여부는 이 글로 결정할 수 없습니다. 관절약을 먹는다는 사실만으로 치료가 불가능하거나 항생제가 반드시 필요하다고 단정하지 않습니다.",
  "prepare": [
    "처방전·약 봉투·주사 제품명과 최근 투약 날짜",
    "류마티스내과 연락처와 최근 검사 결과가 있다면 사본",
    "기존 치과 영상·치료계획과 현재 통증·부기 경과",
    "과거 감염·수술 뒤 회복 문제와 약 변경 시 힘들었던 경험"
  ],
  "localHeading": "당진에서 천안으로 치료를 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 당진에서 오기 전 약 정보와 예정된 처치를 미리 전달할 수 있는지 문의하세요. 첫날 검사와 실제 치료가 나뉠 수 있으므로, 처방팀 회신·추가 검사·상처 확인을 포함해 방문 일정을 상의하는 편이 좋습니다.",
  "related": [
    {
      "title": "잇몸 치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/gum"
    },
    {
      "title": "스케일링과 잇몸 치료의 차이",
      "href": "/guide/compare/scaling-vs-gum-treatment"
    },
    {
      "title": "오래 스테로이드를 복용하며 발치를 준비할 때",
      "href": "/concerns/long-term-steroids-dental-extraction-medication-plan"
    }
  ],
  "sources": [
    {
      "title": "미국류마티스학회 ACR · 메토트렉세이트의 감염·검사·수술 상담, 2025년 2월",
      "href": "https://rheumatology.org/patients/methotrexate-rheumatrex-trexall-otrexup-rasuvo"
    },
    {
      "title": "미국류마티스학회 ACR · TNF 억제제의 감염 및 수술 전 상담, 2025년 4월",
      "href": "https://rheumatology.org/patients/tumor-necrosis-factor-tnf-inhibitors"
    },
    {
      "title": "NHS SPS · 저용량 메토트렉세이트와 다른 약의 상호작용, 2025년 6월",
      "href": "https://sps.nhs.uk/articles/managing-interactions-with-methotrexate/"
    },
    {
      "title": "NHS · 치성농양의 진료 필요성과 응급 신호, 2026년 3월",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ]
},
{
  "slug": "child-amelogenesis-imperfecta-staged-restoration",
  "publishedAt": "2026-11-15T09:00:00+09:00",
  "updated": "2026-11-15",
  "title": "유치 때부터 이가 약한 아이, 벌써 여러 치아를 씌워야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "법랑질형성부전과 성장기 치아 보호",
  "concern": "아직 어린데 여러 치아를 씌우면 앞으로 다시 치료할 때는 어떡하죠?",
  "description": "서산에서 유치 때부터 여러 치아가 약한 아이의 법랑질형성부전 진단과 수복 치료를 고민할 때, 통증·씹기·성장·재치료 가능성을 나누어 단계별 목표를 정하는 방법을 설명합니다.",
  "situation": "서산에서 아이를 키우며 유치 때부터 치아가 쉽게 닳는 것을 지켜봤습니다. 여러 곳이 시려 치과에 갔는데, 법랑질형성부전일 수 있고 여러 치아를 씌워야 한다는 말을 들으니 관리를 잘못했나 싶고 아직 자라는 아이에게 큰 치료를 시작해도 될지 막막합니다.",
  "answer": "법랑질형성부전은 치아 겉층인 법랑질이 만들어지는 과정의 유전적 이상과 관련된 질환군입니다. 색이나 가족력만으로 진단하지 않으며, 보호할 치아와 지켜볼 치아를 구분해야 합니다. 성장이 끝날 때까지 모든 수복을 미루거나 지금 모든 치아를 같은 방법으로 씌우는 결론 대신, 현재 통증과 손상·씹기·치열 단계에 맞춘 계획을 세웁니다.",
  "checks": [
    "유치 때부터 나타났는지, 어느 치아에서 언제 시림·깨짐·마모가 시작됐는지 살핍니다.",
    "현재 아픈 치아의 보호와 확정 진단을 위한 평가를 구분해 상담합니다.",
    "각 치아의 수복 이유와 다른 방법, 치료를 미룰 때의 변화를 설명받습니다.",
    "성장·맹출에 따른 점검과 수리·교체 가능성까지 함께 계획합니다."
  ],
  "choices": [
    {
      "condition": "시림 때문에 먹거나 닦는 일이 어려운 치아라면",
      "option": "통증을 줄이고 기능을 지키기 위한 보호·수복의 우선순위를 평가합니다.",
      "limit": "진단명이 확정되지 않았다고 불편을 무조건 참게 하지는 않습니다."
    },
    {
      "condition": "현재 기능은 유지되지만 여러 치아의 법랑질 변화가 있다면",
      "option": "임상검사와 필요한 영상, 가족·성장 정보를 모아 진단과 예방 계획을 구체화합니다.",
      "limit": "치아 색이 비슷하다는 이유만으로 모두 같은 병이나 같은 치료로 묶지 않습니다."
    },
    {
      "condition": "여러 치아에 큰 범위의 수복을 권유받았다면",
      "option": "치아별 목표와 치료 순서, 대안, 추후 조정 가능성을 나누어 설명받습니다.",
      "limit": "나이가 어리다는 이유만으로 필요한 치료를 모두 늦추거나, 한 번에 끝난다고 기대하지 않습니다."
    }
  ],
  "unknown": "치아마다 씌울 필요가 있는지, 어떤 재료와 시점이 적절한지, 유전자 검사가 필요한지는 진찰 전 단정할 수 없습니다. 상담만으로 진단이나 비용·횟수·치료 수명을 확정하지 않습니다.",
  "prepare": [
    "어릴 때 치아 모습이 남은 사진과 이전 치료·영상 기록",
    "아이가 피하는 음식, 시림·통증과 수면·식사 변화",
    "가족 중 비슷한 치아 문제가 있는지와 아이의 다른 건강 정보",
    "치료 설명에서 이해되지 않았던 내용과 방문·돌봄 일정"
  ],
  "localHeading": "서산에서 아이와 천안 진료를 계획한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 서산에서 아이와 이동하기 전 현재 증상과 기존 기록을 전달할 수 있는지 문의하고, 해당 평가·치료의 진료 가능 범위를 확인하세요. 여러 분야의 평가나 단계별 방문이 필요할 수 있으므로 검사와 치료를 하루에 모두 마칠 수 있다고 전제하지 않습니다.",
  "related": [
    {
      "title": "소아치과 치료를 결정하기 전 살펴볼 점",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "새로 난 어금니가 노랗고 잘 부서질 때",
      "href": "/concerns/child-new-molar-yellow-and-crumbling"
    }
  ],
  "sources": [
    {
      "title": "독일 S3 희귀 치과질환 진단·관리 지침 요약 · 법랑질형성부전의 치열 단계별 수복, 2026년 9월",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13597538/"
    },
    {
      "title": "대한치과의사협회지 · 치과영역의 희귀질환, 2025년 3월",
      "href": "https://www.jkda.or.kr/journal/view.php?number=7267"
    },
    {
      "title": "AWMF S3 지침 원문 · 유전성 희귀 치과질환 관리, 2024년판·2025년 공개 파일",
      "href": "https://register.awmf.org/assets/guidelines/083-048l_S3_Versorgung_seltener_genetisch_bedingter_Erkrankungen_Zaehne_2025-04.pdf"
    },
    {
      "title": "NHS · 치성농양의 부기·열과 진료 필요성, 2026년 3월",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ]
},
{
  "slug": "peeling-bleeding-gums-desquamative-gingivitis-biopsy",
  "title": "잇몸이 벗겨지고 피가 나는데, 왜 다른 진료과까지 가보라고 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "벗겨지는 잇몸과 점막질환",
  "concern": "잇몸병인 줄 알았는데 진료가 커져서 불안해요",
  "description": "천안에서 잇몸이 벗겨지고 피가 나 점막유천포창 등 점막질환 평가를 권유받았을 때, 조직검사와 안과·구강내과 연계의 이유를 상담할 질문으로 정리합니다.",
  "situation": "천안에서 잇몸이 자꾸 벗겨지고 양치할 때 피가 나 상담을 받았습니다. 잇몸치료만 생각했는데 점막질환 확인과 다른 진료과 평가까지 권유받아, 큰 병을 놓친 건 아닌지 겁이 납니다.",
  "answer": "벗겨지는 잇몸은 하나의 병명으로 단정할 수 없는 모습입니다. 치태에 의한 염증과 함께 점막질환 가능성을 구분하고, 점막유천포창이 의심되거나 확인되면 필요한 조직검사와 다른 부위 평가를 연결합니다. 모든 환자분에게 같은 검사나 진료과가 필요한 것은 아닙니다.",
  "checks": [
    "벗겨짐·물집·출혈이 시작된 때와 식사·양치에 미치는 영향을 전달합니다.",
    "눈의 충혈·통증·이물감, 목소리나 삼킴의 변화가 있다면 입안 증상과 함께 알립니다.",
    "권유받은 검사의 목적, 결과를 설명할 담당자와 다음 연락 시점을 확인합니다."
  ],
  "choices": [
    {
      "condition": "양치할 때 출혈과 함께 잇몸 표면이 반복해 벗겨진다면",
      "option": "치아 주변 염증뿐 아니라 점막의 상태도 진찰받고, 구강내과 등 전문 평가가 필요한지 확인합니다.",
      "limit": "사진이나 출혈 유무만으로 치주염·편평태선·점막유천포창을 구분할 수 없습니다."
    },
    {
      "condition": "점막유천포창 확인을 위한 검사를 권유받았다면",
      "option": "조직검사와 면역 관련 검사가 무엇을 구분하는지 듣고, 다른 진료과 연계 순서를 정합니다.",
      "limit": "검사 권유만으로 확진됐거나 모든 점막에 병이 있다는 뜻은 아닙니다."
    },
    {
      "condition": "눈 통증·충혈·시력 변화 또는 삼킴 불편이 동반된다면",
      "option": "담당팀에 신속히 알리고 해당 부위 평가를 안내받습니다. 숨쉬기 어렵다면 즉시 응급진료를 받습니다.",
      "limit": "입안 예약일까지 기다리거나 남아 있는 안약·구내염약으로만 버티지 않습니다."
    }
  ],
  "unknown": "원인과 침범 부위, 검사 범위와 약의 선택은 진찰 결과에 따라 달라집니다. 처방약을 임의로 끊거나 예전에 쓰던 연고·가글을 늘리지 말고, 사용 중인 제품과 약을 담당자에게 알려주세요.",
  "prepare": [
    "증상 시작과 반복 양상, 불편한 음식·칫솔 사용 상황에 대한 짧은 메모",
    "복용약·바르는 약·안약 목록과 이미 받은 검사 결과",
    "다른 진료과 예약 가능일과 결과 공유를 위한 담당기관 연락처"
  ],
  "localHeading": "천안에서 잇몸 점막질환 평가를 이어가려면",
  "localAdvice": "천안 안에서도 구강내과·안과 등 여러 예약을 맞추는 일은 쉽지 않습니다. 서울비디치과 진료 장소는 천안 불당동입니다. 예약할 때 잇몸 벗겨짐과 이미 받은 의뢰 내용을 알리고, 필요한 검사를 어디서 받을지 먼저 확인하세요. 한 기관에서 모든 검사와 협진이 당일 가능하다고 전제하지 않습니다.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입안의 흰 그물무늬와 편평태선이 걱정될 때",
      "href": "/concerns/white-lacy-mouth-patches-oral-lichen-planus"
    }
  ],
  "sources": [
    {
      "title": "영국피부과학회·구강내과학회 — 점막유천포창 환자 안내",
      "href": "https://www.bad.org.uk/pils/mucous-membrane-pemphigoid"
    },
    {
      "title": "독일 피부과학회 계열 S2k 지침 — 점막유천포창 진단과 협진",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/ddg.14905"
    }
  ],
  "updated": "2026-11-16",
  "publishedAt": "2026-11-16T09:00:00+09:00"
},
{
  "slug": "child-tooth-autotransplantation-donor-growth-follow-up",
  "title": "다친 아이 치아 대신 다른 이를 옮겨 심자는데, 멀쩡한 이까지 잃을까 봐 걱정돼요",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "성장기 자가치아이식 상담",
  "concern": "한 치아를 위해 다른 치아도 위험해질까 두려워요",
  "description": "아산에서 아이의 외상치 치료 중 자가치아이식을 제안받았을 때, 원래 치아와 공여치 자리, 성장·임플란트 시기·장기 추적을 함께 비교하는 상담 질문입니다.",
  "situation": "아산에서 아이가 다친 앞니를 치료하던 중 다른 자기 치아를 옮겨 심는 방법을 들었습니다. 이미 한 번 사고가 난 것도 미안한데, 괜찮던 이까지 뺐다가 두 곳 모두 문제가 생길까 결정하기 어렵습니다.",
  "answer": "자가치아이식은 자신의 다른 치아를 필요한 자리로 옮기는 치료입니다. 먼저 다친 치아를 보존할 수 있는지 확인하고, 옮길 치아의 상태뿐 아니라 그 치아가 빠진 자리의 계획도 함께 비교해야 합니다. 성장 상태와 여러 진료 분야의 평가, 수술 후 추적 가능성이 판단에 포함됩니다.",
  "checks": [
    "다친 치아의 현재 상태와 보존이 어렵다고 판단한 근거를 확인합니다.",
    "어느 치아를 옮기는지, 공여치가 있던 자리를 어떻게 관리할지 묻습니다.",
    "성장 평가·교정·수술·후속 치료를 누가 맡으며 얼마나 자주 확인할지 상담합니다."
  ],
  "choices": [
    {
      "condition": "다친 치아를 더 보존할 가능성이 남아 있다면",
      "option": "현재 치료의 목표와 예상 한계, 관찰하며 결정할 수 있는 범위를 설명받습니다.",
      "limit": "부러졌다는 사실만으로 모든 영구치에 발치나 이식이 필요한 것은 아닙니다."
    },
    {
      "condition": "이식할 치아와 받을 자리의 조건이 맞는다면",
      "option": "공여치 선택·교정 계획·수술과 후속 관리를 함께 검토해 다른 대안과 비교합니다.",
      "limit": "자기 치아라는 이유로 유착·뿌리 흡수 등 합병증이나 추가 치료 가능성이 없어지는 것은 아닙니다."
    },
    {
      "condition": "성장과 치아 상태를 고려할 때 지금 이식이 적합하지 않다면",
      "option": "공간을 관리하는 교정 방법과 임시 대체, 성장 후 보철 등을 담당팀과 상의합니다.",
      "limit": "임플란트나 이식 중 하나만 반드시 선택해야 하는 상황으로 단순화하지 않습니다."
    }
  ],
  "unknown": "공여치의 뿌리 발달과 모양, 이식받을 공간·뼈 상태, 아이의 성장과 치료 협조 가능성을 보지 않고 적합성을 정할 수 없습니다. 성공률·총비용·수명·수술 시기를 온라인 설명만으로 약속하지 않습니다.",
  "prepare": [
    "외상 발생 시기와 그동안 받은 치료 기록·촬영 자료",
    "이미 제안받은 공여치와 교정·임시 치아 계획",
    "학교 일정, 보호자 동행과 아산에서 오갈 수 있는 방문 일정"
  ],
  "localHeading": "아산에서 성장기 자가치아이식 상담을 준비한다면",
  "localAdvice": "아산에서 아이와 함께 여러 번 이동해야 한다면 첫 상담 때 학교와 보호자 동행 일정을 함께 알려주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 자가치아이식의 적합성 평가와 필요한 전문기관 연계 여부를 문의하고, 이곳에서 모든 수술·교정·추적을 한 번에 받을 수 있다고 전제하지 마세요.",
  "related": [
    {
      "title": "소아치과 진료 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "다친 어린 영구치의 뿌리 성장이 걱정될 때",
      "href": "/concerns/child-injured-immature-permanent-tooth-root-growth"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS — 치아 자가이식 안내서",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/TOOTH-AUTOTRANSPLANTATION-2024.pdf"
    },
    {
      "title": "미국치과의사협회 JADA — 치아 자가이식의 발전과 환자 선택",
      "href": "https://doi.org/10.1016/j.adaj.2024.01.006"
    }
  ],
  "updated": "2026-11-16",
  "publishedAt": "2026-11-16T09:00:00+09:00"
},
{
  "slug": "glp1-medicine-dental-deep-sedation-planning",
  "title": "체중감량 주사를 맞는데, 치과 수면치료 전에 약부터 끊어야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "GLP-1 약과 치과 진정 계획",
  "concern": "주사를 계속 맞아도 걱정이고, 혼자 끊었다가 몸 상태가 나빠질까 봐 두려워요.",
  "description": "홍성에서 GLP-1 계열 체중감량·당뇨 약을 사용하며 치과 깊은 진정이나 전신마취를 준비할 때, 약·위장 증상·마취 깊이와 식사 계획을 사전에 조율하는 방법을 설명합니다.",
  "situation": "홍성에서 체중감량이나 당뇨 치료로 GLP-1 계열 약을 쓰고 있습니다. 치과 수면치료를 예약했는데 인터넷에서는 약을 끊으라는 말과 계속 써도 된다는 말이 달라, 다음 주사를 맞아도 되는지부터 막막합니다.",
  "answer": "약을 일률적으로 중단하거나, 평소 금식만 하면 누구나 안전하다고 판단하지 않습니다. GLP-1 계열 약은 위 내용물이 내려가는 속도에 영향을 줄 수 있어 깊은 진정·전신마취 전 평가에 중요한 정보입니다. 정확한 약·투약 일정·최근 증상과 예정된 마취 방법을 치과 및 마취 담당팀에 미리 알리고, 처방 의료진과 조율한 개별 지시를 받으세요.",
  "checks": [
    "치과에서 말한 수면치료가 어느 깊이의 진정 또는 마취인지 확인합니다.",
    "약 이름·용량·마지막 투약일·다음 예정일과 최근 용량 변경을 전달합니다.",
    "구역·구토·복통·심한 더부룩함 등 달라진 위장 증상을 알립니다.",
    "약과 음식·음료의 계획을 누가 확정하고 변경 시 어디에 연락할지 정합니다."
  ],
  "choices": [
    {
      "condition": "예정된 진료까지 준비할 시간이 있다면",
      "option": "사전 평가에서 약 유지·조정과 식사 계획을 함께 안내받습니다.",
      "limit": "인터넷의 중단 일수나 다른 병원의 안내문을 자신의 처방으로 사용하지 않습니다."
    },
    {
      "condition": "최근 약을 시작·증량했거나 위장 증상이 있다면",
      "option": "그 사실을 진료팀에 먼저 알려 일정·마취 방법을 다시 평가받습니다.",
      "limit": "증상을 숨기거나 더 오래 굶는 것으로 위험 평가를 대신하지 않습니다."
    },
    {
      "condition": "이미 투약했거나 기존 지시와 다르게 먹고 마셨다면",
      "option": "무엇을 언제 사용·섭취했는지 그대로 전달해 진행 여부를 확인합니다.",
      "limit": "자동 취소로 단정하거나 스스로 약을 더 건너뛰어 보상하지 않습니다."
    }
  ],
  "unknown": "약을 쉬어야 하는지, 얼마 동안인지, 어떤 음식과 음료를 언제까지 허용하는지는 이 글로 정할 수 없습니다. 일반 국소마취 진료에 깊은 진정·전신마취의 계획을 그대로 적용하지 않으며, 실제 마취 방법부터 확인합니다.",
  "prepare": [
    "약 봉투나 처방 내역, 주사 제품명과 투약 기록",
    "최근 증량 여부와 위장 증상 시작 시점",
    "당뇨 여부, 다른 복용약과 처방 의료기관 연락처",
    "치과에서 받은 진정·금식 안내문과 진료 예정 시각"
  ],
  "localHeading": "홍성에서 이동하기 전에 약 정보를 먼저 전달하세요",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 홍성에서 방문하기 전 GLP-1 약 사용과 진정 상담 목적을 알리고, 예정된 처치 및 진정·마취의 시행 가능 범위를 확인하세요. 약 조율과 사전 평가가 필요한 경우 방문 일정을 나눌 수 있으며, 전화만으로 당일 치료나 특정 마취 방법을 확정하지 않습니다.",
  "related": [
    {
      "title": "진정치료와 일반 진료를 비교할 때",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "진정치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/sedation"
    }
  ],
  "sources": [
    {
      "title": "미국마취과학회 ASA · 당뇨·체중감량 약과 수술 전 상담, 2025년 10월",
      "href": "https://madeforthismoment.asahq.org/preparing-for-surgery/risks/drugs-diabetes-weight-loss/"
    },
    {
      "title": "ASA 등 다학회 · GLP-1 약의 수술 전 개별 위험 평가, 2024년 10월",
      "href": "https://www.asahq.org/about-asa/newsroom/news-releases/2024/10/new-multi-society-glp-1-guidance"
    },
    {
      "title": "영국 의약품규제청 MHRA · 깊은 진정·전신마취와 GLP-1 약의 흡인 위험, 2025년 1월",
      "href": "https://www.gov.uk/drug-safety-update/glp-1-and-dual-gip-slash-glp-1-receptor-agonists-potential-risk-of-pulmonary-aspiration-during-general-anaesthesia-or-deep-sedation"
    },
    {
      "title": "영국 다학회 합의 · GLP-1 약의 수술 전후 위험 평가와 공동 결정, 2025년",
      "href": "https://associationofanaesthetists-publications.onlinelibrary.wiley.com/doi/10.1111/anae.16541"
    }
  ],
  "updated": "2026-11-16",
  "publishedAt": "2026-11-16T09:00:00+09:00"
},
{
  "slug": "painless-front-tooth-dens-invaginatus-sealing",
  "title": "안 아픈 앞니 안쪽의 깊은 홈을 막자는데, 신경치료까지 해야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "치내치와 예방적 봉쇄",
  "concern": "멀쩡해 보이는 앞니를 건드렸다가 오히려 신경이 다칠까 봐 걱정돼요.",
  "description": "예산에서 아이 앞니의 치내치 진단과 예방적 봉쇄를 권유받았을 때, 깊은 함입의 구조와 치수 상태를 확인하고 단순 봉쇄·감염 치료·신경치료의 차이를 질문하는 방법을 안내합니다.",
  "situation": "예산에서 아이의 정기 검진을 받다가 앞니 안쪽에 깊은 홈이 있고 치내치일 수 있다는 말을 들었습니다. 아이는 아프지 않다는데 미리 막아야 한다니, 정상 치아를 괜히 깎거나 신경까지 건드리는 것 아닌가 걱정됩니다.",
  "answer": "치내치는 치아가 만들어질 때 겉쪽 조직이 안으로 접혀 들어간 형태의 이상입니다. 홈을 예방적으로 막는 일과 치수를 제거하는 신경치료는 다른 결정입니다. 통증 유무만이 아니라 함입의 구조·충치나 감염·치수 상태를 확인해 필요한 범위를 정하며, 치내치라는 이름만으로 모든 치아에 신경치료를 하지는 않습니다.",
  "checks": [
    "그냥 깊은 표면 홈인지, 치내치로 진단한 근거가 무엇인지 확인합니다.",
    "현재 충치·감염이 있는지와 치수 상태를 어떻게 평가했는지 묻습니다.",
    "예방적 봉쇄인지 이미 생긴 문제를 치료하는 것인지 구분합니다.",
    "보존하려는 조직과 치료 범위, 이후 점검 계획을 함께 설명받습니다."
  ],
  "choices": [
    {
      "condition": "증상이 없고 치수·주변 조직의 병적 변화가 확인되지 않았다면",
      "option": "구조에 맞춰 세균이 들어갈 입구를 보호하는 예방적 봉쇄 등을 검토합니다.",
      "limit": "안 아프다는 말 하나로 건강을 확정하거나 깊은 곳을 무조건 파내지 않습니다."
    },
    {
      "condition": "함입된 공간에 충치·감염이 있지만 주요 치수가 건강하다면",
      "option": "가능한 경우 문제 공간을 다루면서 건강한 치수를 보존할 방법을 평가합니다.",
      "limit": "실제 연결 구조와 감염 범위에 따라 선택이 달라집니다."
    },
    {
      "condition": "주요 치수까지 손상·감염이 확인됐다면",
      "option": "치근 발달과 감염 범위에 맞춘 근관치료 등 필요한 치료를 상의합니다.",
      "limit": "구조가 복잡하면 전문 평가를 요청하되, 복잡하다는 이유만으로 근관치료를 결정하지 않습니다."
    }
  ],
  "unknown": "사진에 보이는 작은 홈만으로 치내치의 유형이나 신경치료 필요성을 알 수 없습니다. 모든 환자에게 같은 촬영이나 치료가 필요한 것은 아니며, 영상만으로 치수와 연결되는 모든 통로를 확정할 수도 없습니다.",
  "prepare": [
    "검진에서 받은 치아 위치·진단 설명과 기존 영상",
    "통증·시림·색 변화·잇몸 부기의 유무와 시점",
    "예전에 해당 치아를 다치거나 치료한 기록",
    "권유받은 치료명, 궁금한 비용·방문 일정과 아이가 걱정하는 점"
  ],
  "localHeading": "예산에서 아이와 진료를 준비할 때",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예산에서 방문하기 전 치내치 평가와 예방봉쇄 상담 목적을 알리고 기존 검사 자료를 가져갈 수 있는지 문의하세요. 내부 구조나 치수 상태에 따라 추가 평가·전문 진료가 필요할 수 있으므로, 첫날 검사와 치료가 모두 끝난다고 전제하지 않습니다.",
  "related": [
    {
      "title": "아이 치과 치료를 결정하기 전 확인할 점",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "신경치료가 필요한 상황을 이해하기",
      "href": "/guide/root-canal"
    }
  ],
  "sources": [
    {
      "title": "British Dental Journal · 치내치의 진단·예방봉쇄와 구조별 치료, 2026년 6월",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13263135/"
    },
    {
      "title": "International Journal of Oral Science · 치아 발육 이상 진단·관리 전문가 합의, 2026년 1월",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12816143/"
    },
    {
      "title": "British Dental Journal · 치내치의 다양한 임상 양상과 협진, 2026년 10월 공개 초록",
      "href": "https://www.nature.com/articles/s41415-026-0085-x"
    }
  ],
  "updated": "2026-11-16",
  "publishedAt": "2026-11-16T09:00:00+09:00"
},
{
  "slug": "root-canal-front-tooth-post-core-necessity-worry",
  "title": "신경치료한 앞니에 기둥을 넣자는데, 뿌리가 더 약해지는 건 아닐까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "신경치료 후 포스트 선택",
  "concern": "치아를 살리려다 뿌리까지 다칠까 걱정돼요",
  "description": "당진에서 신경치료한 앞니를 복원하며 포스트를 권유받았을 때, 남은 치질과 코어 유지력, 치아 삭제와 재치료 부담을 구분해 상담할 질문입니다.",
  "situation": "당진에서 앞니 신경치료를 마치고 씌울 준비를 하는데, 안에 기둥을 넣어야 한다는 말을 들었습니다. 치료가 끝나는 줄 알았는데 뿌리를 더 손대다가 결국 이를 잃을까 봐 망설여집니다.",
  "answer": "포스트는 필요한 경우 치아 위쪽을 재건하는 코어가 유지되도록 돕습니다. 뿌리 자체를 강하게 만드는 장치로 이해하면 곤란합니다. 신경치료를 했다는 사실만으로 정하지 않고, 크라운을 준비한 뒤 남을 치질과 전체 수복 계획을 보고 필요성과 부담을 비교합니다.",
  "checks": [
    "사진과 진찰에서 남아 있는 자연치아와 기존 충전재를 구분해 설명받습니다.",
    "포스트 없이 코어가 유지되기 어려운 이유와 필요한 치아 삭제 범위를 묻습니다.",
    "최종 크라운의 계획, 이후 문제가 생겼을 때 재평가와 재치료 가능성을 함께 확인합니다."
  ],
  "choices": [
    {
      "condition": "남은 치질로 코어를 안정적으로 유지할 수 있다면",
      "option": "포스트 없이 복원하는 방법을 검토하고, 해당 치아에 필요한 최종 수복 범위를 설명받습니다.",
      "limit": "기둥이 없다는 사실만으로 치료가 불완전하다고 판단하지 않습니다."
    },
    {
      "condition": "치아 위쪽이 많이 손상돼 코어 유지가 부족하다면",
      "option": "포스트로 얻는 유지력과 치질 보존을 함께 고려해 재료·형태와 수복 계획을 상의합니다.",
      "limit": "포스트를 넣는다고 남은 치질의 부족이나 치근 균열이 모두 해결되지는 않습니다."
    },
    {
      "condition": "뿌리 상태나 남은 치질 때문에 장기 전망이 불확실하다면",
      "option": "무엇이 불확실한지와 추가 평가의 목적을 듣고, 보존 치료의 한계와 다른 선택을 비교합니다.",
      "limit": "포스트의 재료나 가격만으로 치아 보존 가능성을 결정할 수 없습니다."
    }
  ],
  "unknown": "포스트 필요성, 크라운 범위와 재치료 가능성은 치아의 구조·뿌리 상태·교합 등을 함께 봐야 합니다. 사진 한 장이나 다른 사람의 치료 경험으로 포스트를 무조건 넣거나 거부할 이유를 정하지 않습니다.",
  "prepare": [
    "신경치료를 받은 치아와 날짜, 기존 촬영·치료 자료",
    "설명받은 포스트·코어·크라운 항목과 아직 이해되지 않은 부분",
    "앞니 사용의 불편, 임시 수복 상태와 당진에서 방문 가능한 일정"
  ],
  "localHeading": "당진에서 앞니 수복 상담을 이어가려면",
  "localAdvice": "당진에서 천안으로 여러 번 오가야 한다면 포스트를 정하는 상담과 최종 수복 과정의 방문을 나누어 문의하세요. 서울비디치과는 천안 불당동에 있으며 당진 분원이 아닙니다. 이전 신경치료 자료와 현재 임시 치아 상태를 알려 필요한 평가와 방문 계획을 먼저 확인할 수 있습니다.",
  "related": [
    {
      "title": "신경치료 진료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "크라운 치료 전 확인할 점",
      "href": "/guide/regret/crown"
    }
  ],
  "sources": [
    {
      "title": "유럽근관치료학회 ESE — 신경치료 치아 수복 공식 입장문",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/iej.13607"
    },
    {
      "title": "미국근관치료학회 AAE — 치료 표준 백서의 포스트 원칙",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2018/04/TreatmentStandards_WhitePaper_v1.pdf"
    },
    {
      "title": "British Dental Journal — 신경치료 치아 수복 원칙, 2025",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11991908/"
    }
  ],
  "updated": "2026-11-17",
  "publishedAt": "2026-11-17T09:00:00+09:00"
},
{
  "slug": "child-small-lower-jaw-functional-appliance-timing",
  "title": "아이 아래턱이 작다며 성장기 장치를 권하는데, 지금 시작하지 않으면 늦나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "성장기 기능성 교정장치",
  "concern": "시기를 놓칠까 걱정되지만 아이가 잘 낄지 자신 없어요",
  "description": "서산에서 성장기 아이의 돌출된 윗앞니와 작은 아래턱 때문에 기능성 교정장치를 권유받았을 때, 시작 시점·착용 부담·턱 성장과 후속 치료의 한계를 함께 묻는 안내입니다.",
  "situation": "서산에서 아이 교정 상담을 받았는데 아래턱이 작아 성장기 장치를 써보자고 합니다. 지금 안 하면 기회를 놓칠까 걱정되지만, 학교에서도 큰 장치를 잘 낄 수 있을지 아이와 부모 모두 자신이 없습니다.",
  "answer": "기능성 장치는 성장 중인 일부 II급 교합 문제에서 검토하는 방법입니다. 시작 시점은 나이 하나가 아니라 교합·성장 상태와 생활 여건을 함께 보고 정합니다. 장치를 잘 사용해도 반응에는 차이가 있으며, 아래턱 크기나 얼굴 모양의 장기 변화를 보장하는 치료로 이해해서는 안 됩니다.",
  "checks": [
    "앞니의 돌출과 턱 관계 중 이번 장치가 개선하려는 문제를 구분해 듣습니다.",
    "지금 시작할 이유와 기다리며 관찰할 경우 다시 평가할 시점을 확인합니다.",
    "하루 착용 계획, 학교·식사·운동에서의 사용법과 불편 시 연락 방법을 묻습니다."
  ],
  "choices": [
    {
      "condition": "성장과 교합 상태가 맞고 착용 계획을 실행할 수 있다면",
      "option": "기능성 장치의 목표와 한계를 설명받고, 적응과 경과 평가를 포함해 시작을 검토합니다.",
      "limit": "장치를 선택했다는 사실만으로 턱 성장이나 완성된 교합을 보장하지 않습니다."
    },
    {
      "condition": "지금 시작하는 이익과 부담을 더 비교해야 한다면",
      "option": "조기 치료가 필요한 구체적인 이유와 관찰하는 계획을 나누어 상담합니다.",
      "limit": "일찍 시작할수록 모든 아이에서 결과가 더 좋다고 단정하지 않습니다."
    },
    {
      "condition": "착용이 어렵거나 예상한 반응이 충분하지 않다면",
      "option": "방해 요인과 치아·교합 변화를 확인해 사용법 조정이나 치료 계획 재평가를 상의합니다.",
      "limit": "아이의 의지 부족만으로 결론내리거나 임의로 장치 강도·착용 지시를 바꾸지 않습니다."
    }
  ],
  "unknown": "아이에게 맞는 장치, 시기와 기간, 이후 고정식 교정의 필요성은 개별 평가가 필요합니다. 사진이나 학년만으로 판단할 수 없으며, 성장기 장치를 쓰면 나중의 발치·수술·추가 교정을 반드시 피한다고 약속할 수 없습니다.",
  "prepare": [
    "앞니가 불편했던 상황과 외모·발음에 대한 아이 자신의 걱정",
    "학교·학원·운동·악기 연습 일정과 실제 착용이 어려울 시간",
    "이전 교정 자료와 서산에서 정기적으로 방문할 수 있는 일정"
  ],
  "localHeading": "서산에서 아이 성장기 교정 상담을 준비한다면",
  "localAdvice": "서산에서 천안까지 다니려면 처음 장치를 맞추는 날뿐 아니라 조절과 적응 확인 방문도 고려해야 합니다. 서울비디치과는 천안 불당동에 있습니다. 예약 때 아이의 교정 상담 목적과 생활 일정을 알려 평가·정기 방문 계획을 상의하고, 집에서 불편해졌을 때 먼저 문의할 연락 방법도 받아두세요.",
  "related": [
    {
      "title": "교정치료 진료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "소아치과 진료 가이드",
      "href": "/guide/inside-out/pediatric"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS — 기능성 교정장치와 성장·치료 반응",
      "href": "https://bos.org.uk/functional-appliances/"
    },
    {
      "title": "East Sussex Healthcare NHS — 트윈블록 장치 안내, 2025",
      "href": "https://www.esht.nhs.uk/wp-content/uploads/2017/06/0243.pdf"
    }
  ],
  "updated": "2026-11-17",
  "publishedAt": "2026-11-17T09:00:00+09:00"
},
{
  "slug": "hiv-treatment-dental-care-disclosure-worry",
  "title": "HIV 치료 중인데 치과에 말하기가 두려워요. 치통도 계속 참게 됩니다.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "HIV 치료 중 치과 진료와 건강정보 상담",
  "concern": "아픈 치아보다 병명을 말한 뒤의 반응이 더 걱정돼 예약을 망설입니다.",
  "description": "천안에서 HIV 치료를 받으며 치통이나 잇몸 문제를 미루고 있는 분을 위해, 건강정보 전달 방법과 일반 치과 진료·개별 검사·약 조율을 차분히 설명합니다.",
  "situation": "천안에서 HIV 치료를 이어가고 있지만 치과 문진표의 복용약 칸 앞에서는 손이 멈춥니다. 어금니가 아파도 병명을 말하면 진료가 달라지거나 다른 사람에게 알려질까 봐, 예약 화면만 열었다 닫게 됩니다.",
  "answer": "HIV 감염 자체만으로 일반 치과 치료를 받을 수 없는 것은 아닙니다. 현재 건강 상태와 복용약, 필요한 치과 처치를 함께 평가해 계획합니다. 공개된 접수 공간에서 자세히 말하기 어렵다면 의료진에게 별도로 건강정보를 전달할 방법부터 문의하세요. 치통을 참거나 HIV 약을 임의로 끊는 방식으로 이 걱정을 해결하지 않아도 됩니다.",
  "checks": [
    "현재 치통·부기·출혈·입안 상처와 언제부터 불편했는지 정리합니다.",
    "정확한 약 이름과 최근 내과 진료·검사 여부를 의료진에게 전달합니다.",
    "민감한 정보를 어디에서 누구에게 전달하면 되는지 먼저 문의합니다.",
    "추가 검사나 협진이 필요하다면 그 이유와 다음 연락 담당을 확인합니다."
  ],
  "choices": [
    {
      "condition": "현재 치료가 안정적이고 일반 치과 처치가 필요하다면",
      "option": "치아·잇몸 상태를 평가하고 필요한 진료 계획을 상의합니다.",
      "limit": "HIV라는 병명만으로 모든 치료를 미루거나 일률적으로 입원 진료를 정하지 않습니다."
    },
    {
      "condition": "최근 건강 변화나 검사 이상이 있다면",
      "option": "치과와 HIV 치료 의료진이 필요한 정보를 확인해 처치 시기·환경을 조율합니다.",
      "limit": "검사 수치 하나를 온라인 기준에 대입해 스스로 치료 가능·불가를 판정하지 않습니다."
    },
    {
      "condition": "통증·부기가 심하거나 먹고 약 먹기가 어렵다면",
      "option": "그 증상을 먼저 알려 신속한 평가와 복약 계획을 연결합니다.",
      "limit": "모든 서류가 준비될 때까지 증상 연락을 미루거나 남은 항생제로 버티지 않습니다."
    }
  ],
  "unknown": "필요한 혈액검사와 진료 환경, 약 선택은 현재 건강 상태와 예정된 치과 처치에 따라 달라집니다. 민감한 건강정보를 의료진에게 별도로 전달할 수 있는 방식은 예약할 기관에 미리 확인하세요.",
  "prepare": [
    "현재 HIV 약과 다른 처방약·영양제 목록",
    "최근 진료기관과 담당 의료진 연락 방법",
    "이미 가지고 있는 검사 결과와 검사 날짜",
    "치통이 일상·식사·약 복용에 미치는 영향과 상담에서 걱정되는 점"
  ],
  "localHeading": "천안에서 가까운 진료를 찾을 때도 전달 방법부터 정할 수 있습니다",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 천안 안에서 이동하더라도 직장 일정이나 아는 사람을 만날 걱정 때문에 예약이 부담스러울 수 있습니다. 방문 전 민감한 건강정보를 의료진에게 별도로 전달할 방법과 현재 필요한 진료의 상담 가능 범위를 문의하세요. 특정 시간·공간의 제공이나 당일 처치는 미리 확약할 수 없습니다.",
  "related": [
    {
      "title": "신경치료가 필요한 상황을 이해하기",
      "href": "/guide/root-canal"
    },
    {
      "title": "잇몸 치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/gum"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · HIV 환자의 일반 치과 진료와 개별 평가",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/hiv"
    },
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · HIV와 구강건강, 2024년 검토",
      "href": "https://www.nidcr.nih.gov/health-info/hiv-aids"
    },
    {
      "title": "미국 CDC · 모든 환자에게 적용하는 치과 표준주의, 2024년",
      "href": "https://www.cdc.gov/dental-infection-control/hcp/summary/standard-precautions.html"
    },
    {
      "title": "미국 NIH · 항레트로바이러스 치료 중단, 2026년 9월 개정",
      "href": "https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-arv/interruption-antiretroviral-therapy"
    },
    {
      "title": "미국 NIH · HIV 치료와 약물 상호작용 환자 안내, 2025년 3월 검토",
      "href": "https://hivinfo.nih.gov/understanding-hiv/fact-sheets/what-drug-interaction"
    },
    {
      "title": "영국 NHS · 치성농양과 신속한 진료가 필요한 증상, 2026년 검토",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-17",
  "publishedAt": "2026-11-17T09:00:00+09:00"
},
{
  "slug": "child-replanted-tooth-ankylosis-decoronation-growth",
  "title": "다시 심은 아이 앞니가 낮아져요. 치아 머리만 없애고 뿌리를 남겨도 되나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "성장기 재식 앞니 유착과 치관 제거 계획",
  "concern": "힘들게 살린 앞니를 다시 없앤다는 말도, 뿌리를 남긴다는 말도 이해하기 어렵습니다.",
  "description": "아산에서 외상 후 재식한 아이 영구앞니의 유착·저위 때문에 치관 제거를 권유받았을 때, 성장 평가와 수복·치근 유지·임시치아·장기 계획을 함께 살펴봅니다.",
  "situation": "아산에서 아이의 빠진 영구앞니를 다시 심은 뒤 정기 검사를 받아왔습니다. 이제 안 아프고 단단한데 옆 치아보다 짧아 보입니다. 뼈에 붙었다며 치아 머리는 없애고 뿌리는 남기자니, 살린 치아를 포기하는 것 같아 마음이 복잡합니다.",
  "answer": "재식한 영구앞니가 뼈와 붙어 성장에 따른 치아 높이 변화를 따라가지 못할 때, 치관 제거술인 데코로네이션을 검토할 수 있습니다. 유착이 있다는 이유만으로 바로 하는 처치는 아닙니다. 저위의 진행, 남은 성장, 단순 수복으로 모양을 보완할 수 있는지와 치근·주변 조직 상태를 살피고, 이후 임시치아와 공간 관리까지 함께 결정합니다.",
  "checks": [
    "재식 뒤의 진찰·영상에서 유착과 높이 변화가 어떻게 확인됐는지 듣습니다.",
    "치아 길이 차이뿐 아니라 성장 단계와 주변 치아·잇몸 변화를 함께 평가합니다.",
    "치근의 감염 여부와 기존 신경치료 상태를 확인합니다.",
    "치관 제거를 할 때와 미룰 때의 목표, 임시치아와 다음 점검 계획을 비교합니다."
  ],
  "choices": [
    {
      "condition": "높이 차이가 작고 현재 수복으로 보완할 수 있다면",
      "option": "모양 보완과 경과 관찰이 적절한지 상의합니다.",
      "limit": "치아가 단단하거나 안 아프다는 사실만으로 재검을 끝내지는 않습니다."
    },
    {
      "condition": "저위가 진행하고 단순 수복으로 해결하기 어렵다면",
      "option": "성장 상태를 고려해 데코로네이션 등 대안을 관련 진료과와 함께 검토합니다.",
      "limit": "나이 한 가지나 다른 아이의 수술 시점만으로 시행 시기를 정하지 않습니다."
    },
    {
      "condition": "감염이나 다른 치근·주변 조직 문제가 있다면",
      "option": "문제의 종류를 먼저 평가하고 치근을 남길 수 있는지부터 다시 논의합니다.",
      "limit": "모든 뿌리를 남기는 것이 유리하다거나 감염을 그대로 두어도 된다는 뜻은 아닙니다."
    }
  ],
  "unknown": "이 안내는 외상 후 다시 심은 성장기 영구앞니가 유착돼 낮아지는 경우의 상담입니다. 유치가 가라앉는 상황이나 신경 보호를 위한 사랑니 치관절제술과 같지 않습니다. 치료 방법과 시점, 향후 보철·임플란트 가능성은 진찰 없이 정할 수 없습니다.",
  "prepare": [
    "사고·재식 시점과 이후 치료·고정·신경치료 기록",
    "시기별 엑스레이와 이미 가지고 있는 입안 사진",
    "최근 느낀 높이·잇몸선·씹기 변화",
    "아이의 성장·교정 평가 자료와 임시치아에 대한 걱정"
  ],
  "localHeading": "아산에서 오는 일정에 성장 확인과 임시치아 관리도 포함하세요",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 아산에서 방문을 고려한다면 재식한 영구앞니의 유착·저위와 치관 제거 상담 목적을 먼저 알리고 관련 평가·의뢰 가능 범위를 문의하세요. 첫 상담 외에 성장과 임시치아를 확인할 방문이 필요할 수 있으므로 통학·보호자 일정을 함께 상의하며, 수술 시행이나 당일 완료를 미리 확정하지 않습니다.",
  "related": [
    {
      "title": "소아치과 진료를 준비할 때",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "성장과 치아 배열을 함께 보는 교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "치근흡수의 유형과 보존 여부가 궁금할 때",
      "href": "/concerns/root-resorption-found-without-pain"
    }
  ],
  "sources": [
    {
      "title": "국제치아외상학회 IADT · 영구치 완전탈구 지침과 성장기 장기 관리, 2020년",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/e_iadt-avulsion.pdf"
    },
    {
      "title": "미국소아치과학회 AAPD · 발육 중 치열과 유착 영구치 관리, 2024년 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition.pdf"
    },
    {
      "title": "Dental Traumatology 원저 · 유착 영구앞니 치관 제거 후 뼈 높이의 장기 관찰, 2015년",
      "href": "https://onlinelibrary.wiley.com/doi/10.1111/edt.12166"
    }
  ],
  "updated": "2026-11-17",
  "publishedAt": "2026-11-17T09:00:00+09:00"
},
{
  "slug": "tmj-arthrocentesis-joint-washout-decision",
  "title": "턱관절을 씻어내자는데, 장치 치료로 안 되면 꼭 해야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "턱관절 관절강세척술 선택",
  "concern": "작은 시술이라는데 관절을 건드리는 것이 무서워요",
  "description": "홍성에서 턱관절 보존치료 후 관절강세척술을 권유받았을 때, 치료 목표와 불확실성, 다른 선택과 마취·통원·추적 계획을 확인하는 상담 노트입니다.",
  "situation": "홍성에서 턱 통증과 입 벌림 불편으로 치료를 이어왔는데, 이제 관절 안을 씻어내자는 설명을 들었습니다. 열심히 장치를 쓰고 조심해서 먹었는데 결국 관절을 건드려야 한다니, 그동안의 노력이 헛된 것 같고 더 큰 치료로 이어질까 두렵습니다.",
  "answer": "관절강세척술은 관절 공간에 액체를 흘려보내는 처치로, 일부 턱관절 문제에서 통증과 입 벌림 개선을 위해 검토합니다. 보존치료 뒤에도 불편하다는 이유만으로 자동 결정하지 않습니다. 지금 문제의 원인과 목표, 계속할 수 있는 보존적 방법, 시술의 위험과 효과의 한계를 함께 설명받으세요.",
  "checks": [
    "현재 불편이 관절 안 문제와 얼마나 관련되는지, 시술을 권한 근거를 확인합니다.",
    "이미 받은 치료의 내용·기간·변화와 남아 있는 식사·말하기의 어려움을 정리합니다.",
    "세척만 하는지, 다른 처치와 마취가 포함되는지, 이후 확인할 일정까지 묻습니다."
  ],
  "choices": [
    {
      "condition": "관절 안 문제를 대상으로 시술을 검토한다면",
      "option": "통증이나 입 벌림 중 무엇을 개선하려는지와 기대할 수 있는 범위, 주요 위험을 같은 자리에서 설명받습니다.",
      "limit": "관절을 씻으면 모든 턱 통증이 사라지거나 디스크가 반드시 원래대로 돌아간다고 보장할 수 없습니다."
    },
    {
      "condition": "진단이나 기존 치료의 반응을 더 확인해야 한다면",
      "option": "재평가의 목적과 보존적 관리의 조정 가능성, 다시 결정할 시점을 상담합니다.",
      "limit": "시술을 미루는 선택에도 현재 불편을 관리하고 변화를 확인할 계획이 필요합니다."
    },
    {
      "condition": "마취나 통원 부담 때문에 결정을 못 하겠다면",
      "option": "치료 담당자에게 전신 상태와 생활 여건을 알리고 마취 방식·귀가 도움·추적 진료를 구체화합니다.",
      "limit": "인터넷에 적힌 당일 퇴원이나 회복 기간을 자신의 일정에 그대로 적용하지 않습니다."
    }
  ],
  "unknown": "관절강세척술의 적합성과 마취 방식, 회복 경과는 개별 평가가 필요합니다. 소리가 나거나 MRI에 디스크 변화가 보인다는 사실 하나만으로 처치를 정하지 않으며, 이 글은 특정 병원에서 해당 시술을 시행한다고 약속하는 안내가 아닙니다.",
  "prepare": [
    "이전 진단과 촬영 자료, 사용한 장치·약·물리치료 및 반응",
    "통증과 입 벌림이 생활에 주는 영향, 가장 원하는 변화",
    "복용약·알레르기·마취 경험, 홍성에서 동행 가능한 사람과 일정"
  ],
  "localHeading": "홍성에서 상담과 시술 후 방문을 준비한다면",
  "localAdvice": "홍성에서 천안까지 오가는 부담이 있다면 상담, 시술 여부 결정, 이후 점검을 나누어 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며 홍성 분원이 아닙니다. 해당 처치의 제공 여부와 의뢰 필요성은 예약 전에 확인하고, 시술기관의 귀가·재진 지시를 기준으로 동행과 교통을 준비합니다.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "갑자기 입이 잘 벌어지지 않을 때",
      "href": "/concerns/jaw-locked-cannot-open-force-exercise"
    }
  ],
  "sources": [
    {
      "title": "미국 NIDCR — 턱관절 장애 치료와 관절강세척술의 한계",
      "href": "https://www.nidcr.nih.gov/health-info/tmd"
    },
    {
      "title": "영국 구강악안면외과학회 BAOMS — 턱관절 세척술 안내",
      "href": "https://www.baoms.org.uk/patients/procedures/32/arthrocentesis_wash_out_of_jaw_joint"
    },
    {
      "title": "Dorset County Hospital NHS — 관절강세척술 후 관리",
      "href": "https://dchft.nhs.uk/leaflets/arthrocentesis/"
    },
    {
      "title": "University Hospitals Sussex NHS — 관절세척과 추적 진료",
      "href": "https://www.uhsussex.nhs.uk/resources/arthrocentesis-wash-out-of-jaw-joint/"
    }
  ],
  "updated": "2026-11-18",
  "publishedAt": "2026-11-18T09:00:00+09:00"
},
{
  "slug": "child-permanent-tooth-intrusion-reeruption-monitoring-worry",
  "title": "아이 영구 앞니가 안으로 들어갔는데, 다시 나오는지 지켜봐도 괜찮나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "영구 앞니 함입 후 관찰 계획",
  "concern": "기다리는 사이 치아를 살릴 때를 놓칠까 두려워요",
  "description": "예산에서 외상으로 영구 앞니 함입을 진단받고 관찰 계획을 들었을 때, 뿌리 발달과 손상 정도, 재위치·치수 관리 및 추적 진료의 의미를 이해하는 상담 노트입니다.",
  "situation": "예산에서 아이가 부딪혀 영구 앞니가 잇몸 안으로 들어간 뒤 진료를 받았습니다. 다시 나오는지 보자는 말을 들었지만, 눈에 보이는 치아가 짧아진 그대로라 아무것도 하지 않는 동안 기회를 놓칠까 불안합니다.",
  "answer": "먼저 외상 진료를 받아 영구치 함입과 동반 손상을 확인했다는 전제에서, 뿌리 발달과 들어간 정도 등에 따라 자연 재맹출을 관찰하거나 재위치를 검토합니다. 관찰도 정해진 재진과 치수·뿌리 상태 확인이 필요한 치료 계획입니다. 아직 진료받지 않았다면 집에서 기다리지 말고 바로 가까운 치과에 연락하세요.",
  "checks": [
    "이 치아가 영구치인지, 뿌리가 아직 자라는 중인지 진료 자료로 확인합니다.",
    "관찰을 선택한 이유와 다음 확인 날짜, 변화가 없을 때 바꿀 계획을 듣습니다.",
    "치아 위치를 보는 일정과 치수의 손상·감염을 관리하는 일정이 어떻게 연결되는지 묻습니다."
  ],
  "choices": [
    {
      "condition": "미성숙 영구치이고 관찰이 적합하다고 평가됐다면",
      "option": "자연 재맹출과 뿌리·치수의 회복을 확인하도록 정해진 추적 진료를 이어갑니다.",
      "limit": "뿌리가 덜 자랐다는 이유만으로 모든 함입을 같은 방식으로 무기한 기다리지는 않습니다."
    },
    {
      "condition": "성숙한 뿌리이거나 재위치가 필요한 손상이라면",
      "option": "들어간 정도와 다른 손상을 고려해 교정적 또는 외과적 재위치, 조기 치수 관리 계획을 상담합니다.",
      "limit": "겉으로 다시 올라오는지와 별개로 치수 치료가 필요할 수 있습니다."
    },
    {
      "condition": "관찰 중 움직임이 없거나 이상 소견이 생긴다면",
      "option": "약속한 재평가 시점 또는 증상 발생 시 담당자에게 연락해 계획을 다시 확인합니다.",
      "limit": "보호자가 치아를 당기거나 사진으로 깊이를 재어 처치 시점을 정하지 않습니다."
    }
  ],
  "unknown": "사진만으로 함입 깊이와 뿌리 발달, 치수의 생존 여부를 결정할 수 없습니다. 유치가 안으로 들어간 경우나 치아가 통째로 빠져 재식한 경우의 안내를 영구치 함입에 그대로 적용하지 않으며, 회복 결과를 미리 보장할 수 없습니다.",
  "prepare": [
    "사고 시간·상황과 처음 진료받은 날짜, 촬영·처치 자료",
    "설명받은 치아 종류·뿌리 발달·관찰 및 재진 일정",
    "통증·식사 불편 등 변화, 예산에서 가능한 방문일과 연락 방법"
  ],
  "localHeading": "예산에서 아이의 외상 추적 진료를 이어가려면",
  "localAdvice": "예산에서 반복 방문이 부담스럽다면 초기 외상 진료 기록과 다음 확인 날짜를 먼저 정리하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며 예산 분원이 아닙니다. 급한 평가를 먼 병원 예약까지 늦추지 말고 가까운 진료기관에 연락하며, 이후 담당기관을 옮길 때는 기록 전달과 진료 인계를 확인합니다.",
  "related": [
    {
      "title": "소아치과 진료 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "신경치료 진료 가이드",
      "href": "/guide/root-canal"
    }
  ],
  "sources": [
    {
      "title": "IADT — 영구치 파절·탈구 지침, 함입 Table13",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/edt.12578"
    },
    {
      "title": "AAE — 외상 치아 진료지침 2026 원문",
      "href": "https://muskokasimcoedentalsociety.com/wp-content/uploads/2026/11/AAE-Trauma-Guidelines-2026.pdf"
    },
    {
      "title": "미국근관치료학회 AAE — 외상 치아의 진료와 관찰",
      "href": "https://www.aae.org/patients/dental-symptoms/traumatic-dental-injuries/"
    }
  ],
  "updated": "2026-11-18",
  "publishedAt": "2026-11-18T09:00:00+09:00"
},
{
  "slug": "penicillin-allergy-label-dental-infection-treatment",
  "title": "어릴 때 페니실린 알레르기라 들었어요. 치과에서 쓸 약이 없을까 걱정됩니다.",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "페니실린 알레르기 기록이 있을 때 치과 감염 치료",
  "concern": "어릴 때 들은 약 알레르기 말밖에 기억나지 않아 치과 치료를 시작하기가 두렵습니다.",
  "description": "당진에서 오래된 페니실린 알레르기 기록 때문에 치통·잇몸 감염 치료를 미루는 분을 위해, 과거 반응 정리와 의료진 평가, 치과 원인 치료의 관계를 설명합니다.",
  "situation": "당진에서 지내며 어금니가 아프고 잇몸도 부었는데, 어릴 때 부모님께 들은 ‘페니실린 알레르기’라는 말이 먼저 떠오릅니다. 어떤 약에 무슨 일이 있었는지 모르니 문진표에 적기도 막막하고, 쓸 수 있는 약이 없다는 말을 들을까 봐 예약을 미루게 됩니다.",
  "answer": "오래된 알레르기 기록이 있다는 사실만으로 치과 감염을 치료할 방법이 없다고 판단하지 않습니다. 기억나는 반응과 현재 건강 상태를 의료진에게 알리고, 지금 필요한 치과 처치와 약 선택을 함께 확인하세요. 기록이 불분명해도 숨기거나 스스로 지우지 않으며, 알레르기 여부를 확인하려고 집에서 약을 시험 삼아 먹어서는 안 됩니다.",
  "checks": [
    "반응 당시의 약 이름·나이·증상·복용 후 나타난 시점 중 기억나는 내용을 적습니다.",
    "입원이나 응급치료, 피부 벗겨짐·입안 상처·호흡곤란이 있었는지 가족과 기존 기록에서 확인합니다.",
    "현재 치통·부기·발열과 식사·입 벌리기·삼키기의 불편을 먼저 알립니다.",
    "이번에 항생제가 필요한 이유와 치아·잇몸의 원인을 치료할 계획을 따로 묻습니다."
  ],
  "choices": [
    {
      "condition": "기록이 오래됐고 반응을 정확히 모른다면",
      "option": "알고 있는 사실과 모르는 부분을 구분해 전달하고, 현재 치료와 알레르기 평가의 순서를 상의합니다.",
      "limit": "기억이 없다는 이유로 알레르기가 없다고 단정하거나, 자료를 찾을 때까지 아픈 치아의 진료를 미루지 않습니다."
    },
    {
      "condition": "과거 심한 반응이나 입원 치료가 있었다면",
      "option": "그 사실을 우선 알리고 필요한 전문 평가와 이번 진료의 약 선택을 조율합니다.",
      "limit": "오래전 일이라는 이유만으로 일반적인 시험 복용 대상이라고 판단하지 않습니다."
    },
    {
      "condition": "통증·부기가 퍼지거나 전신 증상이 있다면",
      "option": "감염의 범위와 긴급도를 먼저 평가받고, 알레르기 정보를 함께 전달합니다.",
      "limit": "남은 약이나 가족의 약으로 버티면서 원인 치료를 늦추지 않습니다."
    }
  ],
  "unknown": "알레르기 여부와 안전한 약 선택은 과거 반응의 양상, 현재 건강 상태, 실제 필요한 처치에 따라 달라집니다. 모든 분에게 같은 검사나 항생제가 필요한 것은 아니며, 필요한 경우 약물 알레르기를 평가하는 의료진과 연결해 확인합니다.",
  "prepare": [
    "알레르기 안내 카드·옛 처방전·의무기록 등 이미 가지고 있는 자료",
    "반응 당시 사진이나 가족에게 확인한 내용과 확실하지 않은 부분",
    "현재 복용약·영양제, 최근에 문제없이 사용한 항생제의 정확한 이름",
    "이번 통증·부기의 시작 시점과 변화, 방문 가능한 일정"
  ],
  "localHeading": "당진에서 오기 전에는 약 이름보다 현재 증상도 먼저 알려주세요",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 당진에서 이동할 때는 알레르기 기록이 불분명하다는 점과 현재 부기·발열 여부를 예약 문의 때 함께 전달하세요. 자료 확인이나 다른 진료과 평가가 필요할 수 있으므로 첫 방문의 목표와 준비물을 확인하면 이동 계획을 세우는 데 도움이 됩니다. 급한 증상은 먼 예약일까지 기다리지 말고 가까운 의료기관에서 먼저 평가받으세요.",
  "related": [
    {
      "title": "치아 속 염증과 신경치료의 역할",
      "href": "/guide/root-canal"
    },
    {
      "title": "잇몸 치료 전 확인할 점",
      "href": "/guide/regret/gum"
    }
  ],
  "sources": [
    {
      "title": "미국 CDC · 페니실린 알레르기 기록과 임상 평가, 2025년",
      "href": "https://www.cdc.gov/antibiotic-use/hcp/clinical-signs/index.html"
    },
    {
      "title": "호주·뉴질랜드 임상면역알레르기학회 ASCIA · 성인 페니실린 알레르기 평가 지침, 2026년",
      "href": "https://www.allergy.org.au/hp/drug-allergy/penicillin-management-guidelines-adult"
    },
    {
      "title": "미국치과의사협회 ADA · 치통·구강 내 부종의 항생제 사용 지침, 2019년",
      "href": "https://www.ada.org/resources/research/science/evidence-based-dental-research/antibiotics-for-dental-pain-and-swelling"
    },
    {
      "title": "영국 NHS SDCEP · 치과 세균감염과 긴급 의뢰 기준, 2026년 개정",
      "href": "https://sdcepdentalprescribing.nhs.scot/guidance/bacterial-infections/"
    }
  ],
  "updated": "2026-11-18",
  "publishedAt": "2026-11-18T09:00:00+09:00"
},
{
  "slug": "immediate-denture-before-extractions-preview-expectations",
  "title": "이를 빼기 전에 틀니를 만든다는데, 모양과 씹는 느낌을 미리 확인할 수 있나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "발치 전 즉시 틀니 제작과 미리 확인할 수 있는 범위",
  "concern": "이를 뺀 뒤 처음 완성된 틀니를 끼워본다니, 마음에 들지 않아도 되돌릴 수 없을까 걱정됩니다.",
  "description": "서산에서 발치와 즉시 틀니를 함께 계획하는 분을 위해, 미리 확인할 수 있는 외형과 확인하기 어려운 실제 적합감, 회복 후 조정·이장·새 틀니 계획을 설명합니다.",
  "situation": "서산에서 여러 치아를 빼야 한다는 설명을 듣고, 빈자리 없이 지내기 위해 즉시 틀니를 제안받았습니다. 그런데 이를 빼기 전에 틀니를 만든다니 모양이 어색하거나 씹기 어려우면 어떡할지 걱정됩니다. 발치를 결정한 뒤에야 완성된 모습을 처음 알게 되는 것 같아 마음이 쉽게 정해지지 않습니다.",
  "answer": "즉시 틀니는 발치 전에 준비해 치아를 뺀 뒤 끼우는 방법입니다. 원하는 치아 색·형태와 기존 모습은 미리 상의할 수 있지만, 아직 치아가 있는 부위까지 완성된 틀니를 입안에서 시험해 보고 실제 씹는 느낌을 확인하기에는 제한이 있습니다. 발치의 필요성, 미리 확인 가능한 범위, 회복 중 조정과 이후 틀니 계획을 각각 설명받고 결정하세요.",
  "checks": [
    "뺄 치아와 남길 치아의 근거를 틀니 제작 일정과 별도로 확인합니다.",
    "미리 정할 수 있는 치아 색·형태와 입안에서 확인하기 어려운 부분을 묻습니다.",
    "회복 중 헐거워짐·아픈 부위를 어떻게 평가하고 조정할지 확인합니다.",
    "첫 틀니 이후 이장이나 새 틀니가 필요한 경우의 일정·비용 항목을 나누어 문의합니다."
  ],
  "choices": [
    {
      "condition": "빈 치아 자리를 최소화하는 것이 중요하다면",
      "option": "발치 전 즉시 틀니를 준비하는 방법과 미리 확인하기 어려운 부분을 함께 상의합니다.",
      "limit": "발치 당일부터 이전 자연치처럼 씹거나 완성된 적합감을 얻는다는 뜻은 아닙니다."
    },
    {
      "condition": "회복된 잇몸 상태를 바탕으로 제작하고 싶다면",
      "option": "발치 후 회복을 기다렸다가 틀니를 만드는 방법과 그동안의 생활 계획을 비교합니다.",
      "limit": "기다리는 기간과 치아가 비어 있는 범위는 발치·회복 상태에 따라 달라집니다."
    },
    {
      "condition": "남길 수 있는 치아와 최종 치료가 아직 정해지지 않았다면",
      "option": "치아별 평가와 남은 치료 계획을 먼저 정리하고 보철의 순서를 논의합니다.",
      "limit": "즉시 틀니를 만들기 편하다는 이유만으로 남길 치아까지 발치하기로 결정하지 않습니다."
    }
  ],
  "unknown": "현재 치아의 위치와 남길 수 있는 정도, 잇몸 상태, 필요한 발치 범위에 따라 제작 과정과 미리 시험할 수 있는 범위가 달라집니다. 회복 후에는 기존 틀니를 조정·이장할지 새로 만들지 다시 평가하므로, 첫 제작만으로 모든 과정과 비용을 확정하기 어려울 수 있습니다.",
  "prepare": [
    "평소 웃는 모습이 잘 보이는 사진과 원하는 점·피하고 싶은 점",
    "치아별 발치 또는 보존 권고 내용과 기존 검사 자료",
    "사람을 만나거나 식사해야 하는 일정과 치아 빈자리를 감당하기 어려운 상황",
    "첫 제작·회복 중 조정·이장·재제작에 관해 따로 묻고 싶은 비용 항목"
  ],
  "localHeading": "서산에서 방문한다면 발치 당일보다 그다음 일정까지 살펴보세요",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 서산에서 이동할 때는 발치와 틀니 장착일뿐 아니라 이후 적합 상태를 확인하고 조정할 방문도 고려하세요. 불편이 생기면 어디로 먼저 연락할지, 예정일보다 빨리 확인해야 할 상황은 무엇인지 문의해 두면 이동 계획을 세우기 좋습니다. 구체적인 제작 가능 여부와 방문 횟수는 검사와 상담 후 확인해야 합니다.",
  "related": [
    {
      "title": "틀니 치료의 종류와 과정 이해하기",
      "href": "/guide/denture"
    },
    {
      "title": "틀니와 임플란트의 선택 기준 비교",
      "href": "/guide/compare/denture-vs-implant"
    }
  ],
  "sources": [
    {
      "title": "영국 Leeds Teaching Hospitals NHS · 즉시 틀니와 회복 중 적합 변화, 2025년 검토",
      "href": "https://www.leedsth.nhs.uk/patients/resources/immediate-dentures/"
    },
    {
      "title": "영국 Bristol Dental School · 즉시 틀니의 발치 전 시적 제한과 대안",
      "href": "https://www.bristol.ac.uk/dental/treatment/patient-information/immediatedentures/"
    },
    {
      "title": "미국보철학회 ACP · 틀니 조정·이장과 즉시 틀니 환자 안내",
      "href": "https://www.gotoapro.org/dentures-faq/"
    }
  ],
  "updated": "2026-11-18",
  "publishedAt": "2026-11-18T09:00:00+09:00"
},
{
  "slug": "traumatic-horizontal-root-fracture-tooth-preservation",
  "title": "다친 앞니 뿌리가 가로로 부러졌대요. 바로 뽑아야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "외상성 수평 치근파절",
  "concern": "겉은 멀쩡한 앞니를 잃게 될까 봐 겁나요",
  "description": "사고 뒤 영구 앞니의 수평 치근파절을 진단받았을 때, 보존을 검토할 조건과 고정·치수 관찰의 의미, 신경치료나 발치를 다시 판단할 상황을 살펴봅니다.",
  "situation": "천안에서 넘어져 앞니를 다친 뒤 치과에서 뿌리에 가로로 파절선이 있다는 말을 들었습니다. 겉으로는 치아가 남아 있는데 뿌리가 끊어졌다면 결국 뽑아야 하는지, 고정하고 기다리는 동안 치료 시기를 놓치는 것은 아닌지 걱정됩니다.",
  "answer": "외상으로 뿌리가 가로나 비스듬한 방향으로 부러진 영구치는 파절이 있다는 이유만으로 모두 발치하지 않습니다. 파절 위치와 치아 조각의 이동·흔들림, 치수와 주변 조직 상태를 평가해 재위치·고정과 추적 관찰을 계획합니다. 진료 전 집에서 회복을 기다리라는 뜻은 아닙니다.",
  "checks": [
    "치아 뿌리의 어느 높이에서 부러졌고, 입안에 보이는 쪽 조각이 얼마나 움직였는지 확인합니다.",
    "부러진 치아뿐 아니라 옆 치아·잇몸·뼈의 동반 손상과 물림을 함께 살핍니다.",
    "처음 치수 검사 결과, 고정 장치의 계획, 다음 진료에서 비교할 기록을 확인합니다."
  ],
  "choices": [
    {
      "condition": "재위치와 안정화를 통해 보존을 시도할 수 있다면",
      "option": "필요한 초기 처치를 받은 뒤 치수와 파절 부위의 경과를 단계적으로 살핍니다.",
      "limit": "고정 장치를 했다는 사실만으로 치아가 회복됐거나 평생 유지된다고 판단하지 않습니다."
    },
    {
      "condition": "경과 중 치수 괴사와 감염이 확인된다면",
      "option": "현재 감염 범위에 맞는 신경치료를 검토하며 보존 가능성을 다시 평가합니다.",
      "limit": "치수 검사 한 번에 반응이 없다는 이유만으로 예방적 신경치료를 정하지 않습니다."
    },
    {
      "condition": "목 부분의 파절 등으로 유지 조건이 불리하다면",
      "option": "남은 치아를 수복할 방법과 그 부담을 살핀 뒤 필요한 경우 발치까지 비교합니다.",
      "limit": "겉모양이나 파절선 하나만 보고 온라인에서 보존 가능 여부를 확정할 수 없습니다."
    }
  ],
  "unknown": "몇 주 뒤 반드시 붙는지, 신경치료가 나중에 필요한지, 언제부터 단단한 음식을 씹을 수 있는지는 첫 사진만으로 약속하기 어렵습니다. 고정 기간과 검진 간격도 손상 위치와 경과에 맞추어 담당 치과가 정합니다.",
  "prepare": [
    "다친 시각과 과정, 첫 진료 기록·영상과 고정 장치를 한 날짜",
    "다친 직후와 현재의 치아 위치·물림·통증·감각 변화",
    "업무·학교·통원 제약과 가장 먼저 해결하고 싶은 생활 불편"
  ],
  "localHeading": "천안에서 다친 앞니의 보존을 상담한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예약 때 사고 후 치근파절을 진단받았고 어떤 초기 처치를 했는지 알려주세요. 기존 영상과 진료 기록을 준비하되, 아직 평가받지 않은 급성 외상이라면 예약 상담을 기다리지 말고 신속한 진료를 먼저 받으세요.",
  "related": [
    {
      "title": "치수 상태와 신경치료를 이해하는 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "부딪힌 뒤 앞니 색이 달라졌을 때의 고민",
      "href": "/concerns/front-tooth-turning-dark-after-injury"
    }
  ],
  "sources": [
    {
      "title": "AAE 2026 · 외상성 치근파절 치료와 추적 관찰 권고",
      "href": "https://muskokasimcoedentalsociety.com/wp-content/uploads/2026/11/AAE-Trauma-Guidelines-2026.pdf"
    },
    {
      "title": "IADT 2020 · 영구치 치근파절의 평가·보존 기준",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/edt.12578"
    },
    {
      "title": "미국근관치료학회 · 치아 외상 후 즉시 평가와 동반 손상",
      "href": "https://www.aae.org/patients/dental-symptoms/traumatic-dental-injuries/"
    }
  ],
  "updated": "2026-11-19",
  "publishedAt": "2026-11-19T09:00:00+09:00"
},
{
  "slug": "lower-jaw-fracture-plates-or-wiring-treatment-worry",
  "title": "턱뼈가 부러져 금속판으로 고정한대요. 입을 묶어야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "아래턱뼈 골절 치료 결정",
  "concern": "수술도 무섭지만 입을 못 벌리고 지낼까 봐 더 걱정돼요",
  "description": "사고 후 아래턱뼈 골절을 진단받고 수술을 권유받았을 때, 고정판과 턱간 고정의 차이·병행 가능성, 회복 중 식사와 구강 관리·전문 진료 연결을 살펴봅니다.",
  "situation": "아산에서 생활하다 사고로 응급 진료를 받았고, 아래턱뼈가 부러져 금속판과 나사로 고정해야 한다는 설명을 들었습니다. 입을 묶으면 숨쉬기나 식사는 어떻게 하는지, 수술을 피할 방법은 없는지 걱정돼 다음 설명이 잘 들어오지 않습니다.",
  "answer": "하악골 골절의 치료는 골절 위치·이동 정도·물림·동반 손상 등을 평가한 구강악안면외과 치료팀이 정합니다. 금속판 고정과 위아래 턱을 연결하는 고정은 항상 양자택일이 아니며 함께 사용할 수도 있습니다. 아직 평가받지 않은 턱 외상이나 호흡곤란·심한 출혈은 예약 상담보다 즉시 응급 진료가 우선입니다.",
  "checks": [
    "어디가 몇 군데 부러졌고 치아 물림이 얼마나 달라졌는지 영상으로 설명받습니다.",
    "고정판·철사·고무줄 각각의 목적과 실제 입 벌림 제한을 확인합니다.",
    "마취·입원·퇴원 뒤 식사와 위생·연락 방법을 본인의 치료 계획에 맞춰 확인합니다."
  ],
  "choices": [
    {
      "condition": "전문의가 비수술 관리로 안정적인 회복을 기대할 수 있다고 판단한다면",
      "option": "식사 제한과 점검 등 지정된 관리 계획으로 경과를 살핍니다.",
      "limit": "아프지 않거나 조금 씹힌다는 느낌만으로 스스로 수술을 생략할 수는 없습니다."
    },
    {
      "condition": "뼈의 위치를 맞추어 내부 고정이 필요하다면",
      "option": "수술로 골절 부위를 맞추고 고정판·나사 등으로 유지하는 계획을 설명받습니다.",
      "limit": "고정판을 넣는다고 곧바로 보통 식사나 운동이 가능해지는 것은 아닙니다."
    },
    {
      "condition": "턱간 고정이나 물림 유도가 필요하다면",
      "option": "위아래 치아 쪽 장치와 철사·고무줄을 쓰는 목적, 기간과 관리 방법을 확인합니다.",
      "limit": "사용 장치에 따라 제한이 달라 다른 환자의 탈착 방법이나 기간을 따라 하면 안 됩니다."
    }
  ],
  "unknown": "수술 여부와 절개 위치, 입원 기간, 금속판 제거 필요성, 감각 회복과 복귀 시점은 골절 상태와 전신 상태에 따라 달라집니다. 병원 안내에 나온 일반적인 일정이 자신의 회복을 보장하지는 않습니다.",
  "prepare": [
    "응급 진료 기록과 영상, 사고 시각·과정 및 함께 다친 부위",
    "사고 전 물림과 현재 다른 느낌, 입술·턱끝 감각이 변한 시점",
    "복용약·기저질환·마취 관련 경험과 귀가 동행·식사 도움의 가능 여부"
  ],
  "localHeading": "아산에서 골절 진료와 치과 관리를 조율한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 하악골 골절 수술과 입원 치료는 필요한 전문 진료 체계를 갖춘 구강악안면외과·응급 진료팀의 계획을 우선 따르세요. 아산에서 이후 치아 관리를 상담할 때는 치료 병원의 자료를 공유하고 어느 곳이 무엇을 점검할지 먼저 확인하세요.",
  "related": [
    {
      "title": "치과 응급 진료의 범위와 확인할 점",
      "href": "/guide/inside-out/emergency"
    },
    {
      "title": "추가 영상 검사가 필요한 이유를 묻는 방법",
      "href": "/concerns/dental-ct-after-recent-panoramic-xray"
    }
  ],
  "sources": [
    {
      "title": "영국구강악안면외과학회 BAOMS · 아래턱뼈 골절 치료",
      "href": "https://www.baoms.org.uk/patients/procedures/15/fractures_of_the_lower_jaw"
    },
    {
      "title": "Cambridge University Hospitals NHS · 아래턱뼈 골절 수술과 회복",
      "href": "https://www.cuh.nhs.uk/patient-information/fracture-of-the-lower-jaw/"
    },
    {
      "title": "Gloucestershire Hospitals NHS · 골절 위치별 치료와 합병증",
      "href": "https://www.gloshospitals.nhs.uk/your-visit/patient-information-leaflets/fractured-lower-jaw/"
    },
    {
      "title": "미국 국립의학도서관 MedlinePlus · 턱 골절의 응급 평가와 치료",
      "href": "https://medlineplus.gov/ency/article/000019.htm"
    }
  ],
  "updated": "2026-11-19",
  "publishedAt": "2026-11-19T09:00:00+09:00"
},
{
  "slug": "recent-heart-attack-coronary-stent-dental-treatment-timing",
  "title": "심근경색으로 스텐트를 넣었는데 이가 아파요. 치과 치료는 언제 받을 수 있나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "최근 심근경색·관상동맥 스텐트 후 치과 진료 시기",
  "concern": "심장은 쉬어야 할 것 같고 치통은 참기 어려워, 언제 어디서 치료받아야 할지 막막합니다.",
  "description": "홍성에서 최근 심근경색과 스텐트 치료 후 치통이 생긴 분을 위해, 급한 증상 평가와 계획된 치과 치료의 구분, 심장내과와의 협의, 항혈소판제 확인을 정리합니다.",
  "situation": "홍성에서 심근경색 치료를 받고 퇴원한 뒤 조심스럽게 일상으로 돌아가고 있습니다. 그런데 오래 불편하던 어금니가 아파 식사가 힘들어졌습니다. 치과에서 긴장하거나 이를 빼다 심장에 무리가 갈까 두렵고, 스텐트 때문에 먹는 약을 어떻게 해야 할지도 몰라 예약부터 망설이게 됩니다.",
  "answer": "최근 심근경색과 스텐트 치료 뒤 치과 진료 시기는 날짜 하나로 정하지 않습니다. 현재 심장 상태와 치아 문제의 긴급도, 필요한 처치와 약을 함께 확인합니다. 통증·감염의 평가는 미루지 말고 최근 치료 사실을 먼저 알리세요. 급하지 않은 처치는 심장내과와 시기를 조율할 수 있으며, 치과에 가려고 항혈소판제를 스스로 끊어서는 안 됩니다.",
  "checks": [
    "심근경색 발생일·스텐트 시술일과 퇴원 후 새로 생긴 가슴 불편·숨참을 알립니다.",
    "치통·부기·발열이 있는지, 먹거나 잠자는 데 어느 정도 지장이 있는지 설명합니다.",
    "현재 처방전과 퇴원 안내, 심장내과 연락 방법을 준비합니다.",
    "지금 필요한 평가·처치와 회복 뒤로 조율할 치료를 나누어 묻습니다."
  ],
  "choices": [
    {
      "condition": "치통이나 부기가 있어 기다리기 어렵다면",
      "option": "최근 심장 치료 사실을 알리고 증상의 긴급도와 평가 가능한 진료 환경을 먼저 확인합니다.",
      "limit": "모든 치과 치료를 당장 끝내야 한다는 뜻도, 심장 회복까지 통증을 참아야 한다는 뜻도 아닙니다."
    },
    {
      "condition": "당장 급하지 않은 발치·보철·수술을 계획한다면",
      "option": "심장 회복 상태와 필요한 처치 범위를 바탕으로 담당 의료진과 시기를 조율합니다.",
      "limit": "인터넷의 몇 개월 기준을 상담·검사부터 모든 치과 처치에 일괄 적용하지 않습니다."
    },
    {
      "condition": "가슴 압박감·숨참·식은땀 같은 새 증상이 있다면",
      "option": "치아 문제로만 생각하지 말고 즉시 응급 의료 도움을 받습니다.",
      "limit": "치과 예약이나 심장 외래 날짜까지 기다리며 원인을 스스로 구분하지 않습니다."
    }
  ],
  "unknown": "스텐트를 넣게 된 상황, 현재 심장 기능·증상, 함께 복용하는 약과 치과 치료 범위에 따라 계획이 달라집니다. 진료 가능 여부를 퇴원일이나 스텐트 개수만으로 판단할 수 없으며, 필요한 경우 치과와 심장내과가 구체적인 처치 계획을 공유해 결정합니다.",
  "prepare": [
    "심근경색·스텐트 시술 날짜가 적힌 퇴원 자료",
    "현재 처방전과 실제 복용 중인 약 목록",
    "담당 심장내과·심장재활팀 연락 방법과 다음 진료일",
    "치통·부기 경과, 최근 가슴 불편·숨참 등 건강 변화"
  ],
  "localHeading": "홍성에서 이동하기 전에 첫 방문의 목표부터 확인하세요",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 홍성에서 방문을 준비한다면 최근 심근경색·스텐트 시술과 현재 치통을 미리 알리고, 첫 방문이 상태 평가인지 실제 처치까지 가능한지 문의하세요. 심장내과 협의나 다른 진료 환경이 필요한 경우의 연결 방법도 확인합니다. 급한 가슴 증상이나 심한 부기·호흡 문제는 장거리 예약을 기다리지 말고 가까운 응급 의료기관의 도움을 받으세요.",
  "related": [
    {
      "title": "치아 속 통증과 신경치료의 역할",
      "href": "/guide/root-canal"
    },
    {
      "title": "항혈전제를 복용하며 발치를 준비할 때",
      "href": "/concerns/tooth-extraction-while-taking-blood-thinners"
    }
  ],
  "sources": [
    {
      "title": "미국심장협회 AHA · 비심장 수술 전 심혈관 평가 지침, 2026년 재확인",
      "href": "https://professional.heart.org/en/science-news/2026-guideline-for-perioperative-cardiovascular-management-for-noncardiac-surgery"
    },
    {
      "title": "미국치과의사협회 ADA · 항혈소판제와 치과 처치, 스텐트 환자의 협의",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/oral-anticoagulant-and-antiplatelet-medications-and-dental-procedures"
    },
    {
      "title": "영국 NHS SDCEP · 항혈소판제 복용 환자의 치과 진료",
      "href": "https://companion.sdcep.org.uk/management-of-dental-patients-taking-anticoagulants-or-antiplatelet-drugs/treatment-recommendations/antiplatelet-drugs/"
    },
    {
      "title": "미국심장협회 AHA · 심근경색의 경고 증상",
      "href": "https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack"
    },
    {
      "title": "영국 NHS · 긴급 치과 진료와 응급 평가가 필요한 증상",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    }
  ],
  "updated": "2026-11-19",
  "publishedAt": "2026-11-19T09:00:00+09:00"
},
{
  "slug": "salivary-stone-sialendoscopy-or-gland-removal",
  "title": "침샘 돌을 내시경으로 빼자는데, 침샘을 아예 떼어내는 것과 어떻게 다른가요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "확인된 침샘돌의 내시경 제거와 침샘 절제 선택",
  "concern": "돌만 빼고 침샘을 남기고 싶지만, 내시경으로 안 되면 수술을 두 번 하는 것 같아 망설입니다.",
  "description": "예산에서 침샘돌을 확인한 뒤 치료 방법을 고민하는 분을 위해, 내시경 단독·복합 제거·침샘 절제의 차이와 돌의 위치·접근성, 실패 시 계획·마취·통원 질문을 정리합니다.",
  "situation": "예산에서 식사 때마다 붓던 턱밑을 검사한 뒤 침샘에 돌이 있다는 설명을 들었습니다. 내시경으로 빼보자는 말에는 안심이 되지만, 잘 안 되면 침샘을 제거할 수도 있다는 말이 마음에 남습니다. 보존을 시도하다 치료가 길어질까 걱정되고, 처음부터 침샘을 떼자니 몸의 일부를 잃는 것 같아 쉽게 결정하기 어렵습니다.",
  "answer": "침샘내시경은 침이 나오는 관 안을 살펴 막힘의 원인을 다루고 침샘을 보존하려는 방법입니다. 돌의 위치·크기와 걸려 있는 정도, 관의 상태에 따라 내시경만으로 가능한 경우와 절개를 함께 쓰는 경우, 침샘 절제를 검토하는 경우가 다릅니다. 내시경과 절제 중 이름만 골라 결정하기보다 본인의 돌에 접근할 수 있는 방법과 첫 치료가 충분하지 않을 때의 다음 단계를 확인하세요.",
  "checks": [
    "어느 침샘의 어느 위치에 돌이 있는지 검사 영상과 설명을 함께 확인합니다.",
    "내시경 단독인지, 돌 제거를 위한 절개를 함께 계획하는지 묻습니다.",
    "예상한 방법으로 제거되지 않을 때 어디까지 진행하고 무엇을 다시 상의할지 확인합니다.",
    "마취·입원·추적 방문과 의뢰기관의 진료 범위를 나누어 문의합니다."
  ],
  "choices": [
    {
      "condition": "관 안의 돌에 내시경으로 접근할 수 있다면",
      "option": "침샘을 남기며 막힘을 해결하려는 내시경 치료의 목표와 한계를 설명받습니다.",
      "limit": "내시경을 선택했다고 돌이 모두 제거되거나 증상이 다시 생기지 않는다고 보장할 수는 없습니다."
    },
    {
      "condition": "돌이 크거나 단단히 걸려 내시경만으로 어렵다면",
      "option": "내시경과 돌을 꺼내는 절개를 함께 쓰는 방법 등 보존적 대안을 비교합니다.",
      "limit": "절개가 포함된다는 말이 곧 침샘 전체를 제거한다는 뜻은 아니므로 실제 수술 범위를 확인합니다."
    },
    {
      "condition": "보존적 접근으로 문제가 해결되기 어렵거나 증상이 계속된다면",
      "option": "다른 접근·재치료의 가능성과 침샘 절제의 이익·위험을 함께 검토합니다.",
      "limit": "첫 치료가 충분하지 않았다는 이유만으로 환자분이 스스로 절제 여부를 결론 내리지 않습니다."
    }
  ],
  "unknown": "돌이 있다는 진단만으로 최적의 방법까지 결정되지는 않습니다. 위치와 관의 구조, 다른 막힘이나 감염, 이전 치료 경과를 함께 살펴야 합니다. 여기서는 확인된 타석 치료의 선택을 다루며, 검사하지 않은 턱밑 덩이나 부기를 침샘돌로 단정하지 않습니다.",
  "prepare": [
    "침샘 검사 영상과 판독·진료 설명 자료",
    "어느 쪽이 얼마나 자주 붓는지와 감염·약 치료의 경과",
    "받은 수술 제안의 이름, 내시경 단독 또는 복합 접근 여부",
    "현재 약 목록, 마취 경험, 동행·휴가·통원 가능 일정"
  ],
  "localHeading": "예산에서 전문 진료를 연결할 때는 검사와 수술 방문을 나누어 확인하세요",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예산에서 상담한다면 이미 침샘돌을 확인한 상태인지와 기존 검사 자료를 먼저 알려주세요. 침샘내시경·절제는 해당 분야를 진료하는 구강악안면외과나 이비인후과 등 전문 기관과의 연결이 필요할 수 있습니다. 검사·수술의 제공 여부와 의뢰 방식은 방문할 기관에 확인하고, 모든 과정을 한 장소에서 받을 수 있다고 가정하지 마세요.",
  "related": [
    {
      "title": "구강내과 진료 범위 이해하기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "아직 원인이 확인되지 않은 식사 때 턱밑 부기",
      "href": "/concerns/swelling-under-jaw-during-meals"
    }
  ],
  "sources": [
    {
      "title": "영국 구강악안면외과학회 BAOMS · 침샘내시경의 목적·복합 접근·대안",
      "href": "https://www.baoms.org.uk/patients/procedures/38/sialendoscopy"
    },
    {
      "title": "Oxford University Hospitals NHS · 침샘내시경 환자 안내, 2025년 12월",
      "href": "https://www.ouh.nhs.uk/media/3x2hic10/118337sialendoscopy.pdf"
    },
    {
      "title": "Cambridge University Hospitals NHS · 턱밑 침샘 절제와 주변 신경, 2025년 승인",
      "href": "https://www.cuh.nhs.uk/patient-information/removal-of-submandibular-salivary-gland/"
    },
    {
      "title": "영국 NHS · 침샘돌과 감염 증상, 의료기관에서의 제거",
      "href": "https://www.nhs.uk/conditions/salivary-gland-stones/"
    },
    {
      "title": "영국 NHS · 심한 입·목 부기와 호흡 문제의 응급 평가",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    }
  ],
  "updated": "2026-11-19",
  "publishedAt": "2026-11-19T09:00:00+09:00"
},
{
  "slug": "resin-bonded-bridge-single-missing-tooth",
  "title": "앞니 하나를 접착식 브리지로 메운다는데, 잘 떨어지지 않을까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "접착식 브리지의 유지와 탈락 불안",
  "concern": "멀쩡한 옆니는 지키고 싶지만 사람들 앞에서 빠질까 두려워요",
  "description": "앞니 한 개를 대체하는 접착식 브리지를 권유받았을 때, 지지 치아와 물림의 조건, 탈락 후 재접착 판단, 외관·관리·통원 부담을 함께 살펴봅니다.",
  "situation": "당진에서 앞니 하나가 없는 자리를 상담하다가 옆 치아 뒷면에 날개를 붙이는 접착식 브리지를 권유받았습니다. 치아를 많이 깎지 않을 수 있다는 설명은 반갑지만, 손님과 이야기하거나 식사하다가 빠지면 어쩌나 걱정됩니다. 한 번 떨어질 때마다 일을 빼고 다시 찾아가야 하는지도 마음에 걸립니다.",
  "answer": "접착식 브리지는 조건에 맞으면 자연치아의 삭제를 줄이며 빈자리를 메울 수 있는 고정성 보철입니다. 다만 접착이 풀릴 가능성이 있어 지지 치아의 상태, 보철을 놓을 공간과 물림을 먼저 평가합니다. 탈락한 보철을 다시 붙일 수 있는 경우도 있지만, 원인과 보철·치아 상태를 확인하기 전에는 재사용을 약속하기 어렵습니다.",
  "checks": [
    "어느 치아의 어느 면에 붙일 예정인지, 그 치아에 큰 충전물·충치나 잇몸 문제가 있는지 확인합니다.",
    "앞니가 맞닿는 위치와 보철이 들어갈 공간을 살피고, 악물기나 이갈이 등 알려야 할 습관을 상담합니다.",
    "흔들리거나 빠졌을 때 연락할 곳과 재접착·수리·재제작을 구분하는 기준을 알아둡니다."
  ],
  "choices": [
    {
      "condition": "지지 치아와 공간·물림 조건이 적합하다면",
      "option": "접착식 브리지의 재료와 설계, 예상되는 치아 표면 조정 범위를 구체적으로 검토합니다.",
      "limit": "치아를 적게 깎는다는 장점이 모든 경우에 삭제가 없거나 절대 떨어지지 않는다는 뜻은 아닙니다."
    },
    {
      "condition": "접착과 유지에 불리한 조건이 있다면",
      "option": "그 조건을 먼저 개선할 수 있는지, 다른 보철 방법을 선택해야 하는지 비교합니다.",
      "limit": "수술을 피하고 싶다는 이유만으로 접착식 브리지를 무리하게 적용하지는 않습니다."
    },
    {
      "condition": "사용 중 보철이 떨어졌다면",
      "option": "빠진 보철을 보관하고 치과에 연락해 재접착 가능 여부와 탈락 원인을 평가받습니다.",
      "limit": "집에서 접착제로 붙이거나 모양을 갈아 맞추지 않습니다. 한 번 빠졌다는 사실만으로 다음 치료를 정하지 않습니다."
    }
  ],
  "unknown": "평균 사용 기간이나 다른 사람의 경험만으로 내 보철의 수명을 정할 수 없습니다. 추가 방문 횟수, 재접착 비용, 치아 색에 미치는 영향도 실제 설계와 현재 상태를 확인한 뒤 상담해야 합니다.",
  "prepare": [
    "앞니를 잃은 이유와 시기, 기존 보철·충전·교정 치료 기록",
    "앞니로 물 때 걸리는 느낌, 악물기·이갈이, 최근 치아나 잇몸의 불편",
    "외관·음식·대화 중 가장 걱정되는 상황과 재방문하기 어려운 업무 일정"
  ],
  "localHeading": "당진에서 앞니 보철 상담을 계획한다면",
  "localAdvice": "당진에서 천안으로 이동한다면 첫 평가와 보철 제작·장착, 이후 점검을 구분해 예상 동선을 물어보세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 접착식 브리지의 적용 가능 여부와 진료 일정은 예약 때 확인해야 하며, 한 번 방문으로 제작이나 수리가 끝난다고 미리 정할 수는 없습니다.",
  "related": [
    {
      "title": "임플란트 치료 조건을 살펴보는 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "멀쩡한 옆 치아가 있을 때 브리지와 임플란트 비교",
      "href": "/concerns/missing-tooth-bridge-or-implant-healthy-neighbors"
    }
  ],
  "sources": [
    {
      "title": "영국보철학회 2025 · 접착식 브리지 임상 지침",
      "href": "https://www.bsspd.org/File.ashx?id=16308"
    },
    {
      "title": "브리스톨대학교 치과대학 · 접착식 브리지 환자 안내",
      "href": "https://www.bristol.ac.uk/dental/treatment/patient-information/resin-bonded-bridges/"
    },
    {
      "title": "코크대학교 치과대학 · 접착식 브리지 설명서",
      "href": "https://www.ucc.ie/en/media/academic/dentalschool/patientinfoleaflets/addedjuly2015/ResinBondedBridge.pdf"
    }
  ],
  "updated": "2026-11-20",
  "publishedAt": "2026-11-20T09:00:00+09:00"
},
{
  "slug": "maxillectomy-obturator-speaking-eating-worry",
  "title": "위턱 수술 뒤 입천장 구멍을 막는 틀니를 권해요. 말하고 먹을 수 있을까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "위턱 절제 후 구개 폐쇄장치와 생활 회복",
  "concern": "수술도 두렵지만 가족과 말하고 밥 먹는 일까지 달라질까 겁나요",
  "description": "위턱 절제 수술 뒤 입천장 결손을 막는 폐쇄장치를 설명받았을 때, 회복 단계별 조정과 말하기·삼킴 평가, 식사와 통원을 도울 진료팀의 역할을 살펴봅니다.",
  "situation": "서산에서 위턱 수술을 준비하거나 수술 뒤 회복하는 동안, 입천장의 빈 부분을 막는 특별한 틀니가 필요하다는 말을 들었습니다. 병을 치료하는 일이 먼저인 줄 알면서도 목소리가 달라지고 물이 코로 새면 어쩌나 걱정됩니다. 가족과 같은 식탁에 앉을 수 있을지, 장치를 혼자 관리할 수 있을지도 막막합니다.",
  "answer": "구개 폐쇄장치, 또는 옵튜레이터는 위턱·입천장 수술로 생긴 결손을 메워 말하기와 씹기·삼킴을 돕는 보철입니다. 일반 틀니와 목적이 다르며, 수술 범위와 회복 상태에 맞춰 조정합니다. 장치만 잘 맞추면 모든 기능이 즉시 돌아온다고 단정하지 않고, 수술팀·보철 진료팀과 언어·삼킴 재활 및 영양 지원을 함께 계획합니다.",
  "checks": [
    "내 수술에서 없어진 부위와 현재 장치의 목적, 고정 상태 및 회복 단계를 확인합니다.",
    "장치 조정·말하기·식사 문제를 각각 누구에게 알리고 어느 팀이 일정을 조율하는지 알아둡니다.",
    "물이 코로 새는 느낌, 반복되는 사레나 기침, 먹는 양 감소가 있을 때 연락할 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "수술 직후 장치를 고정해 사용 중이라면",
      "option": "수술팀이 정한 보호·관리 계획을 따르고 장치를 빼는 시점과 담당자를 확인합니다.",
      "limit": "일반 틀니 관리법을 보고 임의로 빼거나 닦으려고 하지 않습니다. 초기 장치는 의료진이 제거해야 할 수 있습니다."
    },
    {
      "condition": "회복하며 입안 모양과 장치의 맞음새가 달라진다면",
      "option": "보철 진료팀과 점검·조정 계획을 세우고 새롭게 생긴 불편을 알려주세요.",
      "limit": "조정이 반복된다는 사실만으로 치료 실패라 판단하지 않으며, 불편을 모두 정상 적응으로 넘기지도 않습니다."
    },
    {
      "condition": "장기적인 회복 방법을 결정한다면",
      "option": "폐쇄장치와 조직을 이용한 재건 등 내게 검토 가능한 방법의 이유와 부담을 듣습니다.",
      "limit": "수술 범위·전신 상태·추가 치료 계획이 달라 모든 환자분에게 같은 방법을 적용할 수 없습니다."
    }
  ],
  "unknown": "말하기와 식사가 어느 정도, 언제까지 회복될지와 최종 장치를 만드는 시점은 개인별로 다릅니다. 온라인 일정에 맞춰 식사를 시작하거나 음식의 농도·삼키는 자세를 혼자 바꾸지 말고, 현재 삼킴 평가에 맞는 지침을 받아야 합니다.",
  "prepare": [
    "수술 요약·퇴원 안내와 현재 장치에 대해 받은 설명, 수술·보철팀 연락처",
    "방사선치료 등 예정된 추가 치료와 다음 외래 일정",
    "말하기·먹기·장치 관리 중 가장 어려운 일과 서산에서 통원할 때 필요한 도움"
  ],
  "localHeading": "서산에서 수술 뒤 보철 진료를 이어간다면",
  "localAdvice": "서산에서 여러 진료과로 이동해야 한다면 수술받은 병원을 중심으로 보철·재활 일정을 먼저 조율하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 구개 폐쇄장치는 전문적인 협력이 필요한 보철이므로 가까운 일반 치과에서 제작·조정할 수 있다고 가정하지 말고, 기존 진료팀과 필요한 진료기관을 확인해야 합니다.",
  "related": [
    {
      "title": "일반 틀니의 구조와 관리를 이해하는 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "두경부 방사선치료 뒤 치과 치료를 계획할 때",
      "href": "/concerns/tooth-extraction-years-after-head-neck-radiotherapy"
    }
  ],
  "sources": [
    {
      "title": "미국악안면보철학회 · 구개 폐쇄장치와 단계별 치료",
      "href": "https://www.maxillofacialprosthetics.org/resources/patient_education/information_about_your_obturator/"
    },
    {
      "title": "플리머스 NHS · 위턱 절제 후 보철·언어·삼킴·영양 지원",
      "href": "https://www.plymouthhospitals.nhs.uk/display-pil/pil-maxillectomy-6993"
    },
    {
      "title": "퀸빅토리아병원 NHS · 위턱 절제와 폐쇄장치·재건 선택",
      "href": "https://www.qvh.nhs.uk/wp-content/uploads/2019/01/Maxillectomy-0235.pdf"
    },
    {
      "title": "NHS · 삼키기 어려울 때 알릴 증상과 진료",
      "href": "https://www.nhs.uk/symptoms/swallowing-problems-dysphagia/"
    },
    {
      "title": "NHS · 심한 질식·출혈 등 응급 상황",
      "href": "https://www.nhs.uk/nhs-services/urgent-and-emergency-care-services/find-urgent-and-emergency-care-services/"
    }
  ],
  "updated": "2026-11-20",
  "publishedAt": "2026-11-20T09:00:00+09:00"
},
{
  "slug": "root-canal-perforation-repair-tooth-preservation",
  "title": "신경치료 중 뿌리에 구멍이 났대요. 메워서 살릴 수 있을까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "근관치료 중 천공",
  "concern": "치료받던 치아를 갑자기 잃을까 봐 불안해요",
  "description": "신경치료 중 천공이 확인됐을 때, 위치·크기·주변 조직에 따라 달라지는 보존 조건과 수복·의뢰·경과 관찰, 설명과 기록을 요청할 질문을 살펴봅니다.",
  "situation": "천안에서 어금니 신경치료를 받다가 뿌리 쪽에 구멍이 생겼다는 설명을 들었습니다. 재료로 막아 보자고 하지만 이미 망가진 이를 계속 치료하는 건 아닌지, 다른 병원으로 옮겨야 할지 혼란스럽습니다.",
  "answer": "치아 천공이 확인됐다고 모두 발치하는 것은 아닙니다. 손상의 위치·크기와 잇몸 쪽 연결, 주변 조직 및 남은 치아 상태를 확인해 수복 가능성을 판단합니다. 메우는 처치가 가능하다는 설명과 장기적으로 치아가 유지된다는 보장은 서로 구분해야 합니다.",
  "checks": [
    "구멍이 치아의 어디에 있고 잇몸 주변과 통하는지, 자신의 영상이나 그림에서 짚어 봅니다.",
    "언제 확인했고 지금까지 어떤 처치를 했는지, 임시 처치라면 다음 단계가 무엇인지 확인합니다.",
    "다른 균열·충치·치주 문제와 남은 치아 구조가 최종 수복에 미치는 영향을 함께 살핍니다."
  ],
  "choices": [
    {
      "condition": "손상 부위를 안쪽에서 수복할 수 있다면",
      "option": "천공 부위를 막는 처치와 남은 신경치료, 최종 수복의 순서를 상담합니다.",
      "limit": "구멍을 막았다는 사실만으로 치유와 장기 유지까지 확인된 것은 아닙니다."
    },
    {
      "condition": "접근이나 주변 조직 조건이 복잡하다면",
      "option": "해당 치료 경험이 있는 의료진의 평가와 필요한 경우 수술적 접근을 검토합니다.",
      "limit": "의뢰가 곧 발치를 의미하지 않으며, 모든 천공에 같은 치료를 할 수 있는 것도 아닙니다."
    },
    {
      "condition": "치아를 기능적으로 유지하기 어려운 조건이라면",
      "option": "추가 보존 치료의 부담과 발치 후 회복 계획을 함께 비교합니다.",
      "limit": "보존을 원한다는 이유만으로 불리한 조건을 숨기거나 결과를 약속해서는 안 됩니다."
    }
  ],
  "unknown": "온라인 설명으로 천공의 원인이나 책임, 개인의 치료 결과를 정할 수 없습니다. 천공 수복과 신경치료 완료, 크라운 등 최종 수복 및 이후 경과 확인은 서로 다른 단계이며 필요한 범위와 비용은 현재 진찰 뒤 설명받아야 합니다.",
  "prepare": [
    "치료 시작일과 천공을 설명받은 날, 기존 영상·진료 기록과 현재 임시 처치 내용",
    "통증·부기·물림의 변화, 임시 재료가 빠졌거나 깨졌는지 여부",
    "처음 안내받은 계획과 새로 제안받은 계획, 일정·비용에서 감당하기 어려운 부분"
  ],
  "localHeading": "천안에서 천공된 치아의 보존을 상담한다면",
  "localAdvice": "천안 안에서도 근무 시간과 이동 때문에 치료를 옮기는 일이 쉽지 않을 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예약 때 천공 진단과 현재 처치를 알려주시고, 필요한 진료의 제공 여부나 추가 의뢰 가능성을 확인하세요. 현미경 치료나 수술을 당일 받을 수 있다고 미리 정하지 않습니다.",
  "related": [
    {
      "title": "신경치료의 과정과 보존 판단을 이해하는 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "신경치료 중 기구가 부러져 남았을 때의 고민",
      "href": "/concerns/broken-instrument-left-in-root-canal"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 · 손상 치아의 치료 선택과 천공 평가 기준",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2017/07/2014treatmentoptionsguidefinalweb.pdf"
    },
    {
      "title": "미국근관치료학회 · 근관치료 평가와 치료 기준",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2018/04/TreatmentStandards_WhitePaper_v1.pdf"
    },
    {
      "title": "미국근관치료학회 · 근관 수술이 필요한 상황",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-surgery/"
    },
    {
      "title": "영국 NHS · 치아 감염의 긴급 진료 기준",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-20",
  "publishedAt": "2026-11-20T09:00:00+09:00"
},
{
  "slug": "intentional-tooth-replantation-last-resort-decision",
  "title": "이를 뺐다가 다시 심어 살리자는데, 뽑는 순간 망가지면 어떡하죠?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "의도적 치아 재식",
  "concern": "보존하려다 되돌릴 수 없게 될까 봐 겁나요",
  "description": "의도적 재식을 제안받았을 때, 재신경치료·치근단 수술과의 관계, 통상적 대안으로 권하지 않는 근거의 한계, 발치 중 파절과 이후 경과를 설명받을 질문을 정리합니다.",
  "situation": "아산에서 신경치료한 어금니의 문제가 계속돼 상담했더니, 이를 뺀 뒤 뿌리를 치료하고 같은 자리에 다시 넣는 방법을 들었습니다. 살릴 가능성은 반갑지만 뽑다가 깨지거나 다시 심지 못하면 어떻게 할지 겁이 납니다.",
  "answer": "의도적 재식은 치아를 조심스럽게 빼내 입 밖에서 필요한 처치를 하고 같은 자리에 되돌리는 치료입니다. 재신경치료나 치근단 수술을 대신해 일상적으로 시행하는 방법으로 권고되지는 않습니다. 다른 보존 방법이 어렵고 조건이 맞는 선택된 상황에서, 위험과 근거의 한계를 설명받고 검토합니다.",
  "checks": [
    "재신경치료나 치근단 수술이 어려운 구체적 이유와 아직 가능한 대안을 확인합니다.",
    "치아를 손상 없이 빼내는 데 유리하거나 불리한 뿌리 형태와 남은 구조를 설명받습니다.",
    "발치 중 파절 등으로 재식이 불가능할 때의 계획, 이후 검진과 수복 부담을 함께 논의합니다."
  ],
  "choices": [
    {
      "condition": "다른 보존 방법을 사용할 수 있다면",
      "option": "그 방법의 목표와 위험을 먼저 비교하고 왜 재식을 제안받았는지 확인합니다.",
      "limit": "치료를 여러 번 받았다는 횟수만으로 재식의 필요성이 정해지지는 않습니다."
    },
    {
      "condition": "다른 보존 치료 대안이 없고 재식 조건을 갖췄다면",
      "option": "해당 술식 경험이 있는 의료진과 치아를 남길 시도의 이익·위험을 개별적으로 검토합니다.",
      "limit": "선택된 상황에서 고려할 수 있다는 뜻이지 다른 방법보다 우월하거나 성공이 보장된다는 뜻은 아닙니다."
    },
    {
      "condition": "재식으로 유지하기에 조건이 불리하다면",
      "option": "발치 후 빈자리를 회복할 계획과 그 과정에서 감당할 부담을 비교합니다.",
      "limit": "자연치아를 아낀다는 이유만으로 어떤 위험이나 치료 부담도 받아들여야 하는 것은 아닙니다."
    }
  ],
  "unknown": "일반적인 연구 수치나 다른 사람의 후기만으로 내 치아가 몇 년 유지될지 알 수 없습니다. 치아를 빼내는 과정과 이후 치유에 불확실성이 남으며, 개별 비용·방문 횟수와 향후 보철 계획도 실제 평가 뒤 확인해야 합니다.",
  "prepare": [
    "이전 신경치료와 재치료 기록·영상, 크라운이나 기둥을 한 시기",
    "현재 불편의 변화와 지금까지 들은 대안, 가장 두려운 결과",
    "아산에서 이동 가능한 일정, 수술 뒤 도움을 받을 사람과 장기 검진의 제약"
  ],
  "localHeading": "아산에서 의도적 재식에 대한 의견을 구한다면",
  "localAdvice": "아산에서 천안으로 이동해 상담한다면 진료 기록을 먼저 준비하고, 해당 치료의 평가·시행 여부와 필요시 의뢰 경로를 예약 때 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 특정 전문 술식이나 당일 처치를 받을 수 있다고 가정하지 말고, 수술 뒤 점검을 어디에서 이어갈지도 상담하세요.",
  "related": [
    {
      "title": "신경치료와 치아 보존을 이해하는 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "재신경치료 대신 뿌리 끝 수술을 제안받았을 때",
      "href": "/concerns/apicoectomy-after-root-canal-save-tooth"
    }
  ],
  "sources": [
    {
      "title": "유럽근관치료학회 2023 S3 지침 · 의도적 재식 권고 R4.3",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/iej.13974"
    },
    {
      "title": "유럽근관치료학회 2021 입장문 · 의도적 재식의 정의·동의·추적 평가",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/iej.13456"
    },
    {
      "title": "미국근관치료학회 · 재식의 선택적 적응증과 고려할 대안",
      "href": "https://www.aae.org/specialty/indications-replantation-recommended-techniques/"
    },
    {
      "title": "미국근관치료학회 · 재신경치료의 목적과 이후 수복",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/"
    }
  ],
  "updated": "2026-11-20",
  "publishedAt": "2026-11-20T09:00:00+09:00"
},
{
  "slug": "molar-root-resection-hemisection-preservation",
  "title": "어금니 뿌리 하나만 빼고 나머지는 살리자는데, 오래 쓸 수 있을까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "어금니 치근절제·치아분할 보존 판단",
  "concern": "조금이라도 남기고 싶지만 수술과 보철 뒤 다시 뽑게 될까 걱정돼요",
  "description": "여러 뿌리를 가진 어금니에서 한 뿌리를 제거하는 치료를 권유받았을 때, 남길 치아의 조건과 치주·신경치료 원인의 차이, 수술 이후 보철·관리 부담을 살펴봅니다.",
  "situation": "홍성에서 어금니를 진료받다가 문제가 있는 뿌리 하나만 제거하고 나머지를 남기는 방법을 들었습니다. 발치를 피할 수도 있다는 말은 반갑지만, 뿌리가 줄어든 치아로 제대로 씹을 수 있을지 불안합니다. 수술과 새 크라운 비용을 들이고도 얼마 못 가 다시 뽑는 것은 아닌지 쉽게 결정하지 못하겠습니다.",
  "answer": "여러 뿌리를 가진 어금니에서는 선택된 조건에서 일부 뿌리나 그에 연결된 치관 부분을 제거하는 보존 치료를 검토할 수 있습니다. 남길 뿌리의 지지 조직, 신경치료 상태와 씌울 치아 구조가 핵심입니다. 특히 뿌리 끝 염증만을 이유로 재신경치료나 치근단수술 대신 일반적으로 권하는 방법은 아니므로, 왜 이 치아에서 검토하는지 확인해야 합니다.",
  "checks": [
    "문제가 한 뿌리에 국한되는지, 남길 뿌리 주변의 뼈와 잇몸 지지는 어떤지 확인합니다.",
    "뿌리만 제거하는지 치관의 일부도 함께 나누는지, 남는 치아를 어떻게 수복할지 그림으로 설명받습니다.",
    "신경치료·치주치료·수술·보철 중 필요한 단계와 각 단계에서 계획을 바꿀 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "치주 병변의 범위와 남은 지지 조건을 함께 평가한다면",
      "option": "일부 뿌리 제거를 포함한 여러 치주 접근 가운데 내 치아에 적용 가능한 방법을 비교합니다.",
      "limit": "뿌리가 갈라지는 부위에 병변이 있다는 이유만으로 반드시 절제하거나 발치하지 않습니다."
    },
    {
      "condition": "뿌리 끝 염증이 주된 문제라면",
      "option": "재신경치료와 치근단수술의 가능성을 먼저 평가하고, 각각이 어렵다고 보는 이유를 확인합니다.",
      "limit": "치근절제를 이들 치료보다 더 나은 표준 대안으로 설명할 비교 근거는 부족합니다."
    },
    {
      "condition": "남길 부분의 지지나 수복 조건이 불리하다면",
      "option": "무리한 보존 시도의 부담과 발치 후 대체 방법까지 포함해 계획을 다시 논의합니다.",
      "limit": "일부를 제거할 수 있다는 사실이 남은 치아의 장기 사용을 보장하지는 않습니다."
    }
  ],
  "unknown": "남은 치아를 몇 년 쓸지, 어느 정도의 씹는 힘을 견딜지, 전체 치료가 몇 번에 끝날지는 사진 한 장으로 정할 수 없습니다. 수술 전에 예상한 상태와 실제 확인한 상태가 다르면 계획을 바꿀 수 있으므로 그때 설명받는 절차도 정해두는 것이 좋습니다.",
  "prepare": [
    "이 어금니의 신경치료·크라운·잇몸치료 시기와 보유한 영상",
    "어느 때 아프거나 붓는지, 음식이 끼는 위치와 최근 변화",
    "통원·비용 제약, 남기고 싶은 이유와 감당하기 어려운 치료 부담"
  ],
  "localHeading": "홍성에서 복합적인 어금니 보존 상담을 준비한다면",
  "localAdvice": "홍성에서 천안으로 이동한다면 신경치료와 잇몸·보철 평가를 어느 순서로 받는지 먼저 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 치근절제의 적용과 진료 가능 범위는 확인이 필요하며, 상태에 따라 다른 분야나 의료기관의 평가가 필요한지도 상담해야 합니다.",
  "related": [
    {
      "title": "신경치료와 치아 보존 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "뿌리 끝 수술과 재신경치료를 비교할 때",
      "href": "/concerns/apicoectomy-after-root-canal-save-tooth"
    }
  ],
  "sources": [
    {
      "title": "유럽근관치료학회 2023 · 치근절제의 비교 근거와 권고 R4.2",
      "href": "https://onlinelibrary.wiley.com/doi/10.1111/iej.13974"
    },
    {
      "title": "유럽치주학회 · 치주염 단계별 치료와 분지부 병변 권고",
      "href": "https://www.efp.org/fileadmin/uploads/efp/Photos/Continuing_Education/guidelineStagei-III4stepscombined.pdf"
    },
    {
      "title": "미국근관치료학회 · 손상된 치아의 보존 결정 가이드",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2017/06/2014treatmentoptionsguidefinalweb.pdf"
    }
  ],
  "updated": "2026-11-21",
  "publishedAt": "2026-11-21T09:00:00+09:00"
},
{
  "slug": "orthodontic-extrusion-deep-fractured-tooth",
  "title": "잇몸 아래까지 부러진 이를 교정으로 끌어올린대요. 뽑지 않아도 될까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "깊게 부러진 치아의 교정 정출과 수복 판단",
  "concern": "치아 하나를 남기려고 교정까지 시작해도 되는지 망설여져요",
  "description": "잇몸 아래까지 부러진 치아를 교정으로 이동해 크라운을 만들려 할 때, 남은 뿌리와 수복 조건, 치관연장술과의 차이, 장치·일정·치료 변경 기준을 살펴봅니다.",
  "situation": "예산에서 잇몸 아래까지 부러진 치아를 상담하다가, 교정 장치로 조금 끌어올린 뒤 씌우는 방법을 들었습니다. 발치를 피하고 싶지만 멀쩡한 옆니에도 장치를 붙여야 하는지, 끌어올리다 이가 빠지는 것은 아닌지 겁납니다. 치아 하나를 위해 치료가 너무 길어지는 것은 아닐까요.",
  "answer": "교정 정출은 치아를 잇몸 밖 방향으로 이동시켜 깊은 파절 부위를 수복할 조건을 확보하려는 방법입니다. 뿌리를 새로 자라게 하거나 부러진 부분을 붙이는 치료는 아닙니다. 이동 뒤 뼈 안에 남을 뿌리와 지지 상태, 크라운을 잡아줄 건강한 치아 구조가 충분한지 교정·수복 관점에서 함께 평가해야 합니다.",
  "checks": [
    "파절선이 어디까지 이어졌는지, 남은 뿌리와 주변 조직이 이동·수복을 감당할 조건인지 확인합니다.",
    "치아를 어느 방향으로 왜 움직이는지, 장치를 지지할 주변 치아에는 어떤 역할을 주는지 설명받습니다.",
    "정출 후 위치 유지와 잇몸 평가, 신경치료 및 최종 보철이 필요한 단계와 순서를 확인합니다."
  ],
  "choices": [
    {
      "condition": "이동 후에도 치아 지지와 수복 조건을 확보할 수 있다면",
      "option": "교정 정출과 최종 보철을 연결한 보존 계획을 검토합니다.",
      "limit": "치아가 실제로 움직였다는 사실만으로 오래 사용할 수 있는 결과가 보장되지는 않습니다."
    },
    {
      "condition": "잇몸·뼈를 조정하는 방법도 검토한다면",
      "option": "치관연장술과 정출이 각각 바꾸는 부위, 주변 치아와 외관에 미치는 영향을 비교합니다.",
      "limit": "교정으로 시작한다고 추가 잇몸 처치가 항상 필요 없거나 더 유리하다고 단정하지 않습니다."
    },
    {
      "condition": "남은 뿌리나 치주·수복 조건이 불리하다면",
      "option": "다른 보존 방법의 가능성과 발치 후 대체 계획을 함께 살펴봅니다.",
      "limit": "치아를 남기고 싶다는 바람만으로 모든 깊은 파절에 정출을 적용할 수는 없습니다."
    }
  ],
  "unknown": "움직일 양과 속도, 장치 범위, 위치를 유지할 과정과 최종 크라운 시점은 치아 상태와 계획에 따라 달라집니다. 다른 사람의 몇 주 치료 경험을 내 일정에 그대로 대입할 수 없으며, 치료 중 새로 확인한 상태에 따라 계획이 달라질 수 있습니다.",
  "prepare": [
    "치아가 부러진 시점과 원인, 외상 당시 진료와 신경치료 기록",
    "현재 임시 수복물과 통증·흔들림·잇몸 상태의 변화",
    "장치가 보이는 것에 대한 걱정, 식사·업무·정기 방문의 제약"
  ],
  "localHeading": "예산에서 교정과 보철 상담을 함께 준비한다면",
  "localAdvice": "예산에서 천안으로 이동한다면 정출을 평가할 진료와 최종 보철 상담이 어떻게 연결되는지 먼저 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 해당 치아의 정출 가능 여부와 필요한 협진·전원은 개별 확인 사항이며, 한 번의 방문으로 치료 결정과 장착까지 끝난다고 미리 약속할 수는 없습니다.",
  "related": [
    {
      "title": "교정 치료의 과정과 확인할 조건",
      "href": "/guide/orthodontics"
    },
    {
      "title": "크라운 전에 치관연장술을 권유받았을 때",
      "href": "/concerns/crown-lengthening-gum-surgery-before-crown"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 지침 · 외상으로 손상된 치아의 교정 정출과 협력 진료",
      "href": "https://journals.sagepub.com/doi/10.1177/1465312520977498"
    },
    {
      "title": "미국근관치료학회 · 깊은 치관 파절과 수복 가능성 판단",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2017/06/2014treatmentoptionsguidefinalweb.pdf"
    },
    {
      "title": "케임브리지대학교병원 NHS 2025 · 치관연장술의 목적과 한계",
      "href": "https://www.cuh.nhs.uk/patient-information/crown-lengthening-surgery/"
    }
  ],
  "updated": "2026-11-21",
  "publishedAt": "2026-11-21T09:00:00+09:00"
},
{
  "slug": "denture-reline-or-replacement-fit-change",
  "title": "틀니 안쪽만 덧대서 쓰자는데, 새로 만드는 것보다 나을까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "틀니 재이장과 재제작",
  "concern": "고쳐 쓰다가 결국 돈을 두 번 쓰게 될까 걱정돼요",
  "description": "오래 쓰던 틀니의 재이장을 제안받았을 때, 잇몸에 닿는 면만 보완할 조건과 치아 마모·물림까지 다시 설계할 조건, 틀니를 맡기는 기간과 이후 평가를 살펴봅니다.",
  "situation": "당진에서 몇 년째 쓰던 틀니가 입안에 예전만큼 맞지 않아 상담했습니다. 한쪽에서는 안쪽만 덧대서 더 써보자고 하고 다른 쪽에서는 새로 만드는 편이 낫다고 합니다. 익숙한 틀니를 버리기도 아깝고, 고친 뒤 얼마 못 쓰면 이중으로 비용이 들까 걱정됩니다.",
  "answer": "재이장은 기존 틀니의 잇몸에 닿는 안쪽 면을 현재 입안에 맞도록 다시 맞추는 처치입니다. 그러나 헐거움 외에 치아의 마모·배열·맞물림이나 틀니 자체의 손상이 함께 문제라면 안쪽 보완만으로 충분하지 않을 수 있습니다. 틀니와 입안을 함께 검사해 남겨 쓸 부분과 바꿔야 할 부분을 구분합니다.",
  "checks": [
    "현재 불편의 중심이 잇몸과 틀니 안쪽의 맞음새인지, 물림과 치아 부분에도 문제가 있는지 확인합니다.",
    "지금 틀니에서 보존할 만한 부분과 재이장으로 해결하기 어려운 부분을 각각 설명받습니다.",
    "이번 처치의 목표가 장기 사용을 위한 보완인지, 다른 계획까지의 임시 단계인지 확인합니다."
  ],
  "choices": [
    {
      "condition": "안쪽 맞음새를 보완하고 나머지 구조를 활용할 수 있다면",
      "option": "기존 틀니의 재이장을 검토하고 처치 뒤 맞음새와 기능을 다시 확인합니다.",
      "limit": "안쪽 면을 바꾼다는 이유만으로 모든 마모와 물림 문제가 함께 해결되는 것은 아닙니다."
    },
    {
      "condition": "치아와 틀니 바닥의 상태까지 전반적으로 불리하다면",
      "option": "재제작으로 바꿀 부분과 기존 틀니를 손보는 방법의 한계를 비교합니다.",
      "limit": "새 틀니가 곧바로 더 편하거나 적응 없이 사용할 수 있다고 약속할 수는 없습니다."
    },
    {
      "condition": "입안 상태를 먼저 확인하거나 치료할 필요가 있다면",
      "option": "점막과 남은 치아 등을 평가한 뒤 보완이나 제작의 시점을 논의합니다.",
      "limit": "모든 통증과 상처를 틀니 안쪽의 틈 문제로 단정해서는 안 됩니다."
    }
  ],
  "unknown": "몇 년 썼으니 반드시 교체한다거나 재이장 한 번으로 몇 년을 더 쓴다는 공통 기준은 없습니다. 임시 보완과 최종 처치의 구분, 기공 작업 여부, 틀니를 맡기는 시간과 비용은 실제 상태와 계획을 확인한 뒤 안내받아야 합니다.",
  "prepare": [
    "현재 쓰는 위·아래 틀니와 보관함, 이전에 보완하거나 수리한 시기",
    "틀니를 만든 대략적인 시기와 그 뒤 발치·몸 상태 변화, 평소 쓰는 관리 제품",
    "씹기·말하기·외관 중 유지하고 싶은 장점과 가장 먼저 바꾸고 싶은 불편"
  ],
  "localHeading": "당진에서 재이장과 새 제작을 비교한다면",
  "localAdvice": "당진에서 천안으로 통원할 계획이라면 첫 평가 때 틀니를 바로 맡겨야 하는지, 이후 조정을 위해 다시 방문할 수 있는지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 현재 틀니의 종류와 이전 보완 내용을 알려 상담 범위와 필요시 의뢰를 확인하되, 당일 재이장이나 제작 완료를 전제로 일정을 정하지 마세요.",
  "related": [
    {
      "title": "틀니의 종류와 관리 방법을 살펴보는 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "틀니가 들뜨고 접착제 사용이 늘었을 때의 고민",
      "href": "/concerns/loose-dentures-afraid-to-speak-adhesive"
    }
  ],
  "sources": [
    {
      "title": "미국보철학회 · 재이장으로 해결할 수 있는 틀니 문제",
      "href": "https://www.gotoapro.org/relined-dentures/"
    },
    {
      "title": "미국보철학회 · 틀니 재이장·재제작의 평가 기준과 교체 주기",
      "href": "https://www.prosthodontics.org/about-acp/position-statement-the-frequency-of-denture-replacement/"
    },
    {
      "title": "영국 NHS · 틀니의 변화·관리·점검이 필요한 상황",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    }
  ],
  "updated": "2026-11-21",
  "publishedAt": "2026-11-21T09:00:00+09:00"
},
{
  "slug": "orthodontic-treatment-existing-dental-implant",
  "title": "이미 임플란트가 있는데 교정해도 될까요? 임플란트까지 옮겨야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "임플란트가 있는 성인의 교정",
  "concern": "편하게 씹게 된 일상과 바꾸고 싶은 치열 사이에서 망설여요",
  "description": "이미 임플란트가 있는 상태에서 교정을 고민할 때, 움직이지 않는 임플란트의 위치와 주변 치아의 이동, 보철물 평가, 진료 간 협의를 확인하는 질문을 정리합니다.",
  "situation": "임플란트를 하고 겨우 편하게 씹게 됐는데, 이제는 겹친 앞니나 벌어진 틈이 눈에 밟힙니다. 서산에서 교정 상담을 알아보다가 임플란트는 움직이지 않는다는 말을 들으면, 이미 쓴 비용을 버리고 다시 수술해야 하는지부터 걱정됩니다. 순서를 잘못 선택한 것은 아닌지 자책하는 마음도 생깁니다.",
  "answer": "임플란트가 있다는 사실만으로 교정의 가능 여부를 정할 수는 없습니다. 미국교정학회는 치과 임플란트를 일반적인 교정력으로 움직일 수 없다고 설명합니다. 그 고정된 위치를 확인한 뒤 어떤 자연치아를 어디까지 움직일지, 위아래 물림과 보철물을 함께 어떻게 평가할지가 상담의 출발점입니다.",
  "checks": [
    "교정하려는 치아와 이미 임플란트가 있는 위치를 그림에서 따로 표시해 달라고 요청하세요. 겉으로 비슷한 크라운도 아래가 자연치아인지 임플란트인지 먼저 구별합니다.",
    "앞니 모양만의 목표인지 씹는 관계까지 바꾸려는 목표인지 말하고, 기존 임플란트 위치 때문에 제한되는 부분을 확인하세요.",
    "교정 담당자와 임플란트·보철 담당자가 어떤 기록을 공유하고, 계획이 달라지면 누가 설명할지 정해 두세요."
  ],
  "choices": [
    {
      "condition": "기존 임플란트를 유지하는 계획을 검토한다면",
      "option": "임플란트의 현재 위치를 기준으로 주변 치아의 이동과 최종 물림을 검토하고, 기대할 변화와 남게 될 한계를 함께 설명받습니다.",
      "limit": "임플란트를 그대로 둔다는 말만으로 원하는 치열이나 씹는 관계가 모두 실현된다는 뜻은 아닙니다."
    },
    {
      "condition": "보철물 변경 이야기가 나온다면",
      "option": "뼈 속 임플란트 본체에 관한 결정인지, 위에 연결된 크라운의 형태·물림을 평가하는 이야기인지 나누어 확인합니다.",
      "limit": "크라운을 바꾸면 모든 위치 문제를 해결한다거나, 교정 때문에 반드시 교체해야 한다고 단정할 수 없습니다."
    },
    {
      "condition": "임플란트가 흔들리거나 아프다면",
      "option": "교정의 정상적인 치아 이동으로 여기지 말고 임플란트를 진료하는 치과에 먼저 연락해 평가받습니다.",
      "limit": "교정 계획만 상담하며 증상 확인을 미루거나, 스스로 힘을 주어 움직임을 시험하지 않습니다."
    }
  ],
  "unknown": "검사 전에는 교정 가능 범위, 발치나 보철 변경의 필요, 장치 종류와 기간을 확정하기 어렵습니다. 기존 임플란트를 보존할 수 있는 계획과 다른 대안의 조건을 비교해야 하며, 온라인 사진이나 장치 이름만으로 결과를 예측하지 않습니다.",
  "prepare": [
    "임플란트 위치·시술 시기와 가능한 제품명·모델 기록, 최근 관련 영상 및 보철 치료 내역을 준비합니다. 자료가 없다면 먼저 필요한 범위를 문의하세요.",
    "바꾸고 싶은 치열과 현재 편한 식사 상태, 걱정되는 수술·비용·내원 부담을 각각 적어 갑니다.",
    "임플란트 부위의 통증·흔들리는 느낌과 청소할 때의 불편, 과거 교정 여부를 함께 알려 주세요."
  ],
  "localHeading": "서산에서 임플란트를 유지하며 교정을 상담한다면",
  "localAdvice": "서산에서 천안 불당동으로 상담을 계획한다면, 임플란트 자료의 사전 전달과 교정·보철 평가 순서를 문의하세요. 원내에서 가능한 평가와 다른 기관 의뢰가 필요한 부분은 구별해야 합니다. 한 번 방문으로 치료 계획이 모두 끝난다고 예상하기보다, 기록 검토 후 다음 방문의 목적을 정하면 이동 부담을 설명하기 좋습니다.",
  "related": [
    {
      "title": "치아교정 안내",
      "href": "/guide/orthodontics"
    },
    {
      "title": "임플란트 안내",
      "href": "/guide/implant"
    },
    {
      "title": "교정용 미니스크루가 무서울 때의 고민",
      "href": "/concerns/orthodontic-miniscrew-placement-fear"
    }
  ],
  "sources": [
    {
      "title": "미국교정학회 — 교정 용어집의 Implant·Crown·진단 기록 설명",
      "href": "https://aaoinfo.org/resources/glossary-of-orthodontic-terms/"
    },
    {
      "title": "미국 FDA — 치과 임플란트 구조와 관리 시 확인할 사항",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    },
    {
      "title": "영국교정학회 — 교정 의뢰에 포함할 치료 이력과 관련 기록",
      "href": "https://bos.org.uk/professionals-members/information-for-dentists/making-an-orthodontic-referral/how-do-i-make-a-referral/"
    },
    {
      "title": "영국교정학회 공식 보존 문서 — 성인 교정과 기존 보철물의 평가",
      "href": "https://archive.bos.org.uk/Information-for-Dentists/Making-an-Orthodontic-Referral/What-are-the-Options-for-Referring-Adults-or-Patients-with-Mild-Problems"
    }
  ],
  "updated": "2026-11-21",
  "publishedAt": "2026-11-21T09:00:00+09:00"
},
{
  "slug": "orthodontic-treatment-transfer-moving-child",
  "title": "아이 교정 중 이사를 가게 됐어요. 치과를 옮기면 처음부터 다시 해야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "교정 중 이사와 전원·연속 진료",
  "concern": "새 치과를 구하는 동안 치료가 끊기고 비용도 처음부터 낼까 봐 막막해요",
  "description": "아이 교정 도중 이사를 앞두고 전원을 고민할 때, 기존 치료 기록과 장치 정보, 다음 진료를 맡을 곳의 확인, 남은 치료·비용·방문 계획을 나누어 살펴봅니다.",
  "situation": "아이 교정이 아직 끝나지 않았는데 가족이 천안으로 이사하게 됐습니다. 원래 치과까지 계속 다니자니 학교와 직장 일정을 맞추기 어렵고, 가까운 치과로 옮기면 장치를 다 떼고 처음부터 다시 해야 할까 걱정됩니다. 그동안 낸 비용과 아이가 참은 시간을 생각하면 전원 이야기를 꺼내는 것조차 조심스럽습니다.",
  "answer": "전원한다고 반드시 처음부터 다시 치료하는 것은 아닙니다. 다만 새 담당자가 처음 진단과 지금 상태, 사용 중인 장치와 남은 목표를 검토한 뒤 이어받을 수 있는지 판단해야 합니다. 기존 치료의 종료 날짜만 정하기보다 다음 진료를 맡을 곳과 연결될 때까지의 관리 계획을 먼저 확인하는 것이 중요합니다.",
  "checks": [
    "처음 진단과 치료 목표, 시작 당시와 최근의 사진·영상·모형 또는 스캔 자료가 있는지 확인합니다.",
    "현재 장치 종류와 부품 정보, 발치나 치아 사이 삭제 등 이미 진행한 처치, 마지막 조정 내용을 전달할 수 있는지 묻습니다.",
    "새 치과가 기록을 검토한 뒤 전원을 받을 수 있는지, 첫 상담과 실제 장치 조정이 같은 날 가능한지는 따로 확인합니다."
  ],
  "choices": [
    {
      "condition": "기존 치과에 계속 다니는 것이 현실적으로 가능하다면",
      "option": "남은 치료 단계와 방문 부담을 설명받고 기존 담당자와 마무리하는 방안을 비교합니다.",
      "limit": "이동 거리가 멀다는 이유만으로 정기 점검을 임의로 띄우거나 마지막까지 다닐 수 있다고 약속할 필요는 없습니다."
    },
    {
      "condition": "새 치과에서 기록과 현재 상태를 확인해 이어받기로 했다면",
      "option": "계속 사용할 장치, 변경이 필요한 부분과 남은 치료 목표를 새 계획으로 설명받습니다.",
      "limit": "같은 이름의 장치라도 부품과 진료 방식이 모두 같지는 않아 일부 변경이나 추가 검사가 필요할 수 있습니다."
    },
    {
      "condition": "이사일까지 전원을 받을 곳이 확정되지 않았다면",
      "option": "기존 담당자에게 연락해 다음 점검과 장치 관리, 문제가 생겼을 때 연락할 곳을 먼저 정합니다.",
      "limit": "예약 공백을 스스로 치료 중단으로 바꾸거나 장치를 임의로 제거하지 않습니다."
    }
  ],
  "unknown": "기존에 낸 돈이 새 치과로 그대로 이전되는지, 환불이나 정산이 있는지, 앞으로 몇 번 방문하고 얼마가 필요한지는 각 진료 내용과 계약을 확인해야 합니다. 다른 나라의 보험·전원 규정을 국내 비용 기준으로 적용하거나, 전원이면 일정 기간이 반드시 더 걸린다고 계산할 수는 없습니다.",
  "prepare": [
    "이사 예정일과 기존 치과를 마지막으로 방문할 수 있는 날짜",
    "보유한 치료계획서·장치 설명·진료 기록 및 비용 내역",
    "지금 불편한 곳, 장치 파손 여부와 최근 착용 지시",
    "아이의 학교 일정과 보호자가 동행할 수 있는 시간"
  ],
  "localHeading": "천안으로 이사하기 전, 첫 상담의 목적부터 전달하세요",
  "localAdvice": "천안에서 교정 전원 상담을 문의한다면 “다른 곳에서 진행 중인 아이 교정을 이어갈 수 있는지 기록 검토를 받고 싶다”고 먼저 말씀하세요. 자료 전달 방식과 첫 방문에 확인 가능한 범위를 안내받으면 여러 번 오가는 부담을 줄이는 데 도움이 됩니다. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 상담 예약 자체가 전원 수락이나 당일 장치 교체를 뜻하지는 않습니다.",
  "related": [
    {
      "title": "치아교정 진료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 치료 뒤 후회와 계획 변경을 고민할 때",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "교정 철사가 볼을 찌를 때",
      "href": "/concerns/orthodontic-wire-poking-cheek-before-visit"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 교정 중 이사와 기록 전달에 관한 환자 안내",
      "href": "https://bos.org.uk/patients/treatments/faqs/"
    },
    {
      "title": "영국교정학회 BOS · 교정 기록의 수집과 전원 절차, 2022 갱신",
      "href": "https://bos.org.uk/wp-content/uploads/2023/06/Records-Advice-Sheet-new-version-30-11-2022-2.pdf"
    }
  ],
  "updated": "2026-11-25",
  "publishedAt": "2026-11-25T09:00:00+09:00"
},
{
  "slug": "child-snoring-mouth-breathing-orthodontic-referral",
  "title": "아이가 코를 골고 입을 벌리고 자요. 치아교정만 하면 괜찮아질까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "소아 코골이·입벌림과 수면호흡 평가·교정 역할",
  "concern": "성장기를 놓칠까 급하지만 장치만으로 숨쉬기가 나아지는지 모르겠어요",
  "description": "아이의 코골이와 수면 중 입벌림 때문에 교정을 고민할 때, 치아 배열 문제와 수면호흡 평가를 구분하고 의과 진료·검사·교정의 역할과 치료 후 확인을 살펴봅니다.",
  "situation": "아산에서 아이 치아교정을 알아보던 중 입을 벌리고 자는 습관과 좁은 입천장 이야기를 들었습니다. 밤에 코를 골거나 숨을 크게 들이쉬는 모습도 보여 걱정됩니다. 지금 장치를 해야 성장기를 놓치지 않는다는 말은 조급하게 만들지만, 코나 편도 진료도 받아야 하는지, 교정만으로 해결되는지 설명이 서로 달라 막막합니다.",
  "answer": "코골이와 입벌림만으로 수면무호흡을 확정하거나 교정 장치만으로 해결된다고 판단할 수는 없습니다. 소아 수면호흡 문제의 진단과 원인 평가를 의과에서 받고, 치아·턱의 교정 필요성은 별도로 살핀 뒤 필요하면 함께 계획합니다. 일부 아이에게 교정이 치료의 한 부분이 될 수 있지만 모든 코골이 아이에게 같은 장치를 적용하는 근거는 아닙니다.",
  "checks": [
    "평소 얼마나 자주 코를 고는지, 숨이 멎는 듯하거나 헐떡이는 모습과 낮의 피로·집중 변화가 함께 있는지 전달합니다.",
    "코·편도·아데노이드 등을 포함한 의과 평가가 필요한지, 수면검사는 누가 판단하고 결과를 설명할지 확인합니다.",
    "교정의 목표가 치아 물림 개선인지 수면호흡 치료의 보조인지, 각각의 효과를 무엇으로 확인할지 나누어 묻습니다."
  ],
  "choices": [
    {
      "condition": "반복적인 코골이와 수면 중 호흡 변화가 보인다면",
      "option": "소아청소년과·이비인후과 또는 소아 수면 진료가 가능한 의료진에게 증상을 알리고 평가를 받습니다.",
      "limit": "보호자가 촬영한 영상이나 치과 사진만으로 수면무호흡의 유무와 심한 정도를 확정하지 않습니다."
    },
    {
      "condition": "수면호흡 평가와 함께 치아·턱의 교정 문제가 확인됐다면",
      "option": "각 진료의 목표와 우선순위를 정하고, 필요한 경우 의과와 치과가 함께 치료 방법을 검토합니다.",
      "limit": "입천장을 넓히거나 턱 위치를 조절하는 치료가 모든 아이의 수면무호흡을 예방·완치한다는 보장은 없습니다."
    },
    {
      "condition": "현재 숨쉬기가 심하게 힘들거나 입술이 파래지고 깨우기 어렵다면",
      "option": "예약 상담을 기다리지 말고 119 등 응급 도움을 요청합니다.",
      "limit": "이 경우에는 사진이나 동영상을 남기는 일보다 즉시 도움을 받는 것이 우선입니다."
    }
  ],
  "unknown": "우리 아이에게 수면무호흡이 있는지, 수술·약물·양압기·교정 중 무엇이 필요한지와 순서는 증상, 검사, 원인과 성장 상태를 함께 확인해야 합니다. 특정 얼굴 모양이나 교정 전후 사진만으로 호흡 개선을 예측할 수 없으며, 치료 뒤에도 필요한 평가와 추적을 받아야 합니다.",
  "prepare": [
    "코골이와 입벌림이 언제부터 얼마나 자주 보였는지 적은 메모",
    "숨 멎음·헐떡임·야간 각성과 아침 및 낮 생활 변화",
    "비염·편도 진료, 기존 수면검사와 복용약에 관한 자료",
    "현재 또는 예정된 교정·진정치료의 내용"
  ],
  "localHeading": "아산에서 여러 진료를 오가야 한다면 역할부터 정리하세요",
  "localAdvice": "아산에서 천안 불당동의 서울비디치과로 상담을 계획한다면 아이의 코골이와 기존 의과 진료 여부를 함께 알려주세요. 치아·턱의 교정 상담과 수면호흡 진단을 같은 검사로 생각하지 말고, 어느 의료기관에서 무엇을 확인할지 먼저 문의하면 이동 계획을 세우기 쉽습니다. 이 노트는 병원에서 특정 수면검사나 모든 관련 치료를 제공한다고 약속하는 안내가 아닙니다.",
  "related": [
    {
      "title": "치아교정 진료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "아이 입천장을 넓히는 장치를 고민할 때",
      "href": "/concerns/child-palatal-expander-turning-anxiety"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 소아 수면무호흡 선별·의과 의뢰·치과 장치의 한계, 2026",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_sleepapnea26.pdf"
    },
    {
      "title": "미국흉부학회 ATS · 편도·아데노이드 수술 후 지속되는 소아 수면무호흡 지침, 2024",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10840779/"
    },
    {
      "title": "Great Ormond Street Hospital NHS · 소아 수면무호흡의 검사와 추적",
      "href": "https://www.gosh.nhs.uk/conditions-and-treatments/conditions-we-treat/obstructive-sleep-apnoea/"
    },
    {
      "title": "NHS inform · 아이의 호흡곤란과 응급 평가 신호",
      "href": "https://www.nhsinform.scot/illnesses-and-conditions/lungs-and-airways/breathing-problems-in-children/"
    }
  ],
  "updated": "2026-11-22",
  "publishedAt": "2026-11-25T09:00:00+09:00"
},
{
  "slug": "shortened-dental-arch-missing-back-molars",
  "title": "맨 뒤 어금니가 없는데 모두 채우지 않아도 된대요. 그냥 지내도 괜찮을까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "뒤쪽 어금니 상실과 단축치열 선택",
  "concern": "비용 때문에 치료를 포기하는 사람처럼 보일까 봐, 덜 해도 되는지 묻기 어렵습니다",
  "description": "맨 뒤 어금니가 빠진 뒤 모든 자리를 채울지 고민할 때, 단축치열을 검토할 조건과 식사 불편·남은 치아 상태·추적관리 계획을 함께 살펴봅니다.",
  "situation": "홍성에서 잇몸 치료를 받은 뒤 맨 뒤 어금니 몇 자리가 비어 있습니다. 임플란트와 부분틀니 이야기를 듣다가, 남아 있는 치아로 지내며 관찰할 수도 있다는 설명을 들었습니다. 치료비 부담은 줄고 싶지만 앞으로 더 많은 이를 잃는 선택은 아닐지 마음이 놓이지 않습니다.",
  "answer": "모든 빈자리를 반드시 같은 방법으로 채우는 것은 아닙니다. 뒤쪽 일부 치아가 없어도 남은 치아의 맞물림과 지지 상태가 안정적이고 식사가 충분히 편하다면, 단축치열을 유지하는 선택을 검토할 수 있습니다. 다만 이는 검사를 생략하거나 불편을 참고 버티는 뜻이 아니며, 어떤 조건에서 계획을 바꿀지 정한 추적관리가 필요합니다.",
  "checks": [
    "남은 치아 중 위아래가 실제로 맞물려 씹는 부분과, 각 치아의 잇몸·충치 상태를 확인합니다.",
    "먹지 못하는 음식, 씹는 쪽의 치우침, 식사 시간이 달라졌는지 구체적으로 설명합니다.",
    "치아 이동이나 맞은편 치아의 내려옴을 어떻게 확인하고, 어떤 변화에 보철을 검토할지 묻습니다."
  ],
  "choices": [
    {
      "condition": "남은 맞물림과 지지가 안정적이고 식사에 큰 지장이 없다면",
      "option": "뒤쪽 빈자리를 모두 채우지 않는 계획과 정기적인 확인을 함께 검토합니다.",
      "limit": "치아 개수만 보고 본인이 단축치열에 적합하다고 판단할 수는 없습니다."
    },
    {
      "condition": "씹는 불편이 크거나 남은 치아만으로 기능이 충분하지 않다면",
      "option": "임플란트나 부분틀니로 필요한 씹는 부분을 보완하는 방법을 비교합니다.",
      "limit": "빈자리 수만큼 치료해야 한다거나, 특정 방법이 누구에게나 우월하다고 정하지 않습니다."
    },
    {
      "condition": "남은 치아에 활동성 충치나 잇몸 문제가 있다면",
      "option": "남아 있는 치아의 치료와 예후 평가를 포함해 보철 범위와 순서를 정합니다.",
      "limit": "치료를 덜 하는 계획도 현재 질환을 그대로 두는 계획이 되어서는 안 됩니다."
    }
  ],
  "unknown": "지금의 식사 기능을 몇 년 유지할지, 나중에 보철이 필요할지, 그때의 치료 범위가 얼마나 될지는 미리 확정할 수 없습니다. 당장 보철을 하지 않는 이점과 향후 변화의 부담을 모두 듣고, 본인이 받아들일 수 있는 관리 계획인지 판단해야 합니다.",
  "prepare": [
    "치아를 잃은 시기와 이유, 기존 보철·잇몸 치료 자료",
    "최근 피하게 된 음식과 식사 때 힘든 점을 적은 짧은 메모",
    "수술·탈착식 틀니에 대한 생각, 가능한 통원 간격과 비용 제약"
  ],
  "localHeading": "홍성에서 보철 범위를 상담하러 간다면",
  "localAdvice": "홍성에서 이동한다면 빈자리만 보는 상담인지, 남은 치아와 잇몸을 함께 평가하는 일정인지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 처음 방문에 보철 방법을 바로 결정하기보다, 현재 상태를 정리하고 관리 가능한 선택지를 비교하는 것을 목표로 잡아도 됩니다.",
  "related": [
    {
      "title": "틀니와 임플란트를 비교할 때",
      "href": "/guide/compare/denture-vs-implant"
    },
    {
      "title": "어금니를 비운 뒤 맞은편 치아가 내려왔을 때",
      "href": "/concerns/teeth-shifted-after-missing-molar-space"
    }
  ],
  "sources": [
    {
      "title": "세계치과의사연맹 FDI · 부분 무치악 환자의 치료 선택과 장기 관리",
      "href": "https://www.fdiworlddental.org/sites/default/files/2020-11/pdp-white_paper-en.pdf"
    },
    {
      "title": "유럽치주학회 EFP · 4단계 치주염의 뒤쪽 결손과 보철 선택",
      "href": "https://www.efp.org/fileadmin/uploads/efp/Documents/Other_publications/Clinical_guidelines/Treatment-StageIVperiodontitis-CaseType-03_04_AAFF.pdf"
    }
  ],
  "updated": "2026-11-22",
  "publishedAt": "2026-11-25T09:00:00+09:00"
},
{
  "slug": "adult-proximal-caries-resin-infiltration",
  "title": "치아 사이 충치를 깎지 않고 레진을 스며들게 한대요. 그냥 메우는 것과 다른가요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "성인 치아 사이 초기 충치와 레진 침투 치료",
  "concern": "덜 깎고 싶지만, 충치를 덮어두었다가 더 커질까 걱정돼요",
  "description": "성인 치아 사이의 초기 충치에 레진 침투 치료를 권유받았을 때, 일반 충전과의 차이·구멍 유무·진행 위험·추적검사와 대안을 함께 정리합니다.",
  "situation": "예산에서 검진을 받다가 치아 사이에 초기 충치가 있다는 말을 들었습니다. 겉으로 보이지도 않고 아프지 않은데, 깎아 메우는 대신 묽은 레진을 스며들게 하는 방법을 권합니다. 덜 깎는다는 말은 반갑지만 충치를 안쪽에 남긴 채 덮는 것 같아 불안합니다.",
  "answer": "레진 침투는 주로 표면에 뚜렷한 구멍이 생기기 전의 선택된 초기 병소에서 진행을 억제하려고 검토하는 미세침습적 방법입니다. 이미 없어진 치아 모양을 채우는 일반 충전과 목적이 다릅니다. 영상의 깊이, 표면 상태, 충치 위험과 관리 가능성을 확인해 예방·관찰 또는 충전과 비교해야 하며, 치료 뒤에도 확인이 필요합니다.",
  "checks": [
    "어느 치아의 어느 면인지 영상에서 짚어 보고, 표면에 구멍이 있는지 어떻게 판단했는지 묻습니다.",
    "이전 영상과 비교해 진행이 확인되는지, 충치 위험이 높은 이유가 있는지 설명받습니다.",
    "불소·위생 관리만 하는 대안과 침투 치료의 추가 이점, 추적 시점 및 충전으로 바꿀 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "표면이 유지되고 위험이 낮거나 법랑질에 국한된 병소라면",
      "option": "불소와 치아 사이 위생 관리 등 비침습적 방법으로 관찰하는 선택을 논의합니다.",
      "limit": "아프지 않다는 사실만으로 진행하지 않는 병소라고 판단하지 않습니다."
    },
    {
      "condition": "구멍이 없는 초기 병소지만 진행 위험 등을 고려해 추가 처치가 필요하다면",
      "option": "레진 침투나 밀봉 같은 방법을 예방 관리에 더할 수 있는지 검토합니다.",
      "limit": "모든 초기 충치에 똑같이 권하거나 영구적인 진행 방지를 보장하는 치료는 아닙니다."
    },
    {
      "condition": "이미 구멍이 있거나 병소가 더 깊게 진행되었다면",
      "option": "필요한 치아 구조를 회복하는 충전 등의 수복 치료를 평가합니다.",
      "limit": "덜 깎고 싶다는 이유만으로 적응증에 맞지 않는 침투 치료를 고집하지 않습니다."
    }
  ],
  "unknown": "사진만으로 표면의 작은 구멍과 활동성을 모두 알 수는 없습니다. 한 번 치료하면 이후 충전이 필요 없을지, 재검사에서 영상이 어떻게 보일지도 개인별로 다릅니다. 제품명보다 지금 병소에 적용하는 이유와 효과를 판정할 방법을 먼저 확인하세요.",
  "prepare": [
    "보유 중인 과거 치과 영상과 충치 치료 시기",
    "최근 시림·음식 끼임 변화, 자주 마시는 음료와 간식 습관",
    "입마름이나 복용 약, 치아 사이 청소가 어려운 부분"
  ],
  "localHeading": "예산에서 초기 충치 상담을 준비한다면",
  "localAdvice": "예산에서 천안으로 방문한다면 검사만 가능한 날인지 치료까지 계획하는 날인지 먼저 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 레진 침투 치료의 적용과 제공 가능 여부는 별도 확인이 필요합니다. 원거리 통원을 고려해 검사 결과와 추적관리 계획을 함께 설명받으세요.",
  "related": [
    {
      "title": "충치 치료를 결정하기 전에 살펴볼 점",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "레진과 인레이의 차이",
      "href": "/guide/compare/resin-vs-inlay"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 비수복 충치 치료 진료지침",
      "href": "https://www.ada.org/resources/research/science/evidence-based-dental-research/caries-management-clinical-practice-guidelines/evidence-based-clinical-practice-guideline-on-nonrestorative-treatments-for-caries-lesions"
    },
    {
      "title": "EFCD·ORCA·DGZ · 성인 인접면 충치 치료 합의문",
      "href": "https://link.springer.com/article/10.1007/s00784-020-03431-0"
    },
    {
      "title": "미국치과의사협회 ADA · 충치 위험 평가와 관리",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/caries-risk-assessment-and-management/"
    }
  ],
  "updated": "2026-11-22",
  "publishedAt": "2026-11-25T09:00:00+09:00"
},
{
  "slug": "dental-phobia-repeated-cancellations-cbt",
  "title": "치과 예약을 잡고도 매번 취소해요. 수면치료 말고 두려움을 줄일 방법이 있을까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "치과 공포와 반복되는 예약 취소",
  "concern": "이번에도 못 갈 것 같아 예약 전화부터 미안하고, 잠들어야만 치료받을 수 있을까 걱정돼요",
  "description": "치과 예약을 반복해서 취소하게 될 때, 두려움이 커지는 순간을 나누어 설명하고 작은 진료 목표·중단 신호·인지행동치료 등 도움을 받을 선택지를 살펴봅니다.",
  "situation": "당진에서 치과에 가려고 날짜를 잡았지만 전날 밤부터 가슴이 뛰고 잠이 오지 않습니다. 출발할 때가 되면 결국 예약을 취소하고, 잠깐 마음이 놓였다가 다시 치아 걱정과 미안함이 밀려옵니다. 가족은 수면치료를 받으면 된다고 하지만 약을 쓰는 일도 무섭고, 다음 진료 때마다 같은 상황이 반복될까 막막합니다.",
  "answer": "예약을 반복해서 취소할 만큼 두렵다면 의지만으로 버티려 하기보다 그 두려움 자체를 진료 계획에 포함할 수 있습니다. 치과에서 불안이 커지는 상황과 동의·중단 신호를 먼저 상의하고, 필요하면 적절한 전문가의 인지행동치료 같은 도움을 함께 검토합니다. 진정치료가 필요한지는 구강 상태와 건강 상태를 확인해 따로 판단합니다.",
  "checks": [
    "불안이 가장 커지는 때가 예약 전화, 이동, 대기실, 의자에 눕기, 주사나 기구를 보는 순간 중 언제인지 적어 봅니다.",
    "통증에 대한 두려움과 설명 없이 치료가 시작되거나 멈출 수 없을 것 같은 두려움을 구분해 전달합니다.",
    "최근 통증·붓기와 복용 중인 약, 과거 진정치료 경험을 알려 긴급한 치과 치료가 필요한지 먼저 확인합니다."
  ],
  "choices": [
    {
      "condition": "특정 장면이 특히 두렵고 의사 표현은 할 수 있다면",
      "option": "첫 방문의 범위, 설명 방식, 쉬는 신호를 치과와 미리 정하는 방법을 상의합니다.",
      "limit": "상담만으로 끝낼 수 있는지나 짧은 방문이 가능한지는 증상과 진료 여건에 따라 확인해야 합니다."
    },
    {
      "condition": "취소와 회피가 반복되어 일상에도 영향을 준다면",
      "option": "인지행동치료 등 불안을 다루는 전문적인 평가와 도움을 받을 수 있는지 상담합니다.",
      "limit": "서울비디치과에서 심리치료를 제공한다는 뜻은 아니며, 필요한 전문가와 진료 경로는 별도로 확인합니다."
    },
    {
      "condition": "현재 필요한 치과 치료를 견디기 어려운 상태라면",
      "option": "진정치료를 포함해 가능한 치료 환경과 안전 조건을 비교합니다.",
      "limit": "약을 쓰는 방법과 장기적으로 두려움에 대처하는 과정은 목표가 다를 수 있고 함께 계획할 수도 있습니다."
    }
  ],
  "unknown": "예약을 몇 번 취소했다는 사실만으로 공포증을 진단하거나 특정 치료가 꼭 필요하다고 정할 수는 없습니다. 필요한 심리치료의 종류·횟수·비용, 치과 진료와 병행하는 순서는 개인의 불안과 긴급한 구강 문제, 이용 가능한 진료 체계에 따라 달라집니다.",
  "prepare": [
    "취소하기 직전 머릿속에 떠오르는 걱정 한두 문장",
    "과거 진료 중 힘들었던 일과 도움이 되었던 설명",
    "현재 치아 증상과 약·건강 상태 목록",
    "동행이나 방문 시간을 조정할 수 있는 범위"
  ],
  "localHeading": "당진에서 출발하기 전, 이번 방문의 목표를 작게 정하세요",
  "localAdvice": "당진에서 천안 불당동까지 이동하는 부담이 있다면 치과 공포와 반복되는 예약 취소 때문에 상담이 필요하다고 미리 알려 주세요. 첫 방문에 어떤 평가가 가능한지, 동행·대기 방식 등을 상의할 수 있는지 확인하면 준비할 내용을 구체화할 수 있습니다. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 사전 문의가 특정 심리치료나 당일 진정치료 가능 여부를 보장하지는 않습니다.",
  "related": [
    {
      "title": "진정치료와 일반 진료를 비교할 때",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "수면치료 중 기억이 남을까 걱정될 때",
      "href": "/concerns/iv-dental-sedation-awake-memory-worry"
    },
    {
      "title": "마취 후에도 아팠던 기억 때문에 신경치료가 두려울 때",
      "href": "/concerns/root-canal-fear-after-pain-despite-anesthesia"
    }
  ],
  "sources": [
    {
      "title": "빅토리아주 보건부 · 치과 불안과 공포, 2025년 검토",
      "href": "https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/dental-anxiety-and-phobia"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 치과 불안에 대한 심리지원",
      "href": "https://www.guysandstthomas.nhs.uk/our-services/dental-psychology/dental-anxiety-support"
    },
    {
      "title": "NHS · 치성 농양과 긴급 진료 신호, 2026년 검토",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-26",
  "publishedAt": "2026-11-26T09:00:00+09:00"
},
{
  "slug": "periodontal-mobile-teeth-splinting-purpose",
  "title": "흔들리는 앞니를 옆 치아와 붙여 고정하자는데, 잇몸 치료는 끝난 건가요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "치주염으로 흔들리는 치아의 고정 치료",
  "concern": "단단히 붙이면 치아를 살린 건지, 옆의 멀쩡한 치아까지 나빠지지는 않을지 걱정돼요",
  "description": "치주염으로 흔들리는 치아를 연결해 고정하는 치료를 제안받았을 때, 임시·장기 고정의 목적과 한계, 별도로 필요한 잇몸 치료와 관리·수리 계획을 확인합니다.",
  "situation": "서산에서 잇몸 치료 상담을 받다가 흔들리는 앞니를 옆 치아와 연결해 고정하자는 설명을 들었습니다. 이를 뽑지 않아도 된다는 말은 반갑지만, 붙여 놓으면 잇몸도 회복되는지 헷갈립니다. 나중에 한쪽이 떨어지면 다시 먼 길을 가야 할까 걱정되고, 함께 묶는 옆 치아에 부담을 주는 것은 아닌지도 마음에 걸립니다.",
  "answer": "치아 고정은 움직임 때문에 생기는 불편을 줄이고 치주 치료를 진행하기 쉽게 하기 위한 선택지입니다. 고정 자체가 염증을 제거하거나 잃어버린 치조골을 회복시키는 치료는 아닙니다. 고정의 목적과 별도로 필요한 잇몸 치료, 재평가 시점과 관리 방법을 함께 설명받아야 합니다.",
  "checks": [
    "흔들림의 원인이 치주염인지, 다른 치아·뿌리 문제나 외상이 함께 있는지 검사로 확인합니다.",
    "어떤 치아를 왜 연결하는지, 임시 목적과 장기 유지 목적 중 무엇을 기대하는지 묻습니다.",
    "연결 부위 아래를 청소할 방법과 재평가 날짜, 일부가 떨어지거나 불편할 때 연락할 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "치주 치료를 받는 동안 움직임이 불편하거나 치료를 방해한다면",
      "option": "임시 고정을 통해 편안함을 돕고 필요한 잇몸 치료를 이어가는 방안을 검토할 수 있습니다.",
      "limit": "모든 흔들리는 치아에 고정이 필요한 것은 아니며, 붙였다는 이유로 보존 가능성이 확정되는 것은 아닙니다."
    },
    {
      "condition": "치주 치료 뒤에도 흔들림과 기능 불편이 남는다면",
      "option": "남은 지지 조직과 구강 위생, 씹는 상태를 재평가해 장기 고정의 필요성을 상의합니다.",
      "limit": "장기 고정도 점검과 수리가 필요할 수 있으며 치아의 장기 보존을 보증하지 않습니다."
    },
    {
      "condition": "연결 부위가 떨어지거나 청소가 어려워졌다면",
      "option": "상태를 확인해 수리·재고정·제거 등 계획을 조정할지 진료를 받습니다.",
      "limit": "접착제로 붙이거나 연결 재료를 직접 자르는 방식으로 해결하지 않습니다."
    }
  ],
  "unknown": "어떤 재료로 몇 개의 치아를 연결할지, 얼마나 유지하고 언제 제거할지는 검사 전 정할 수 없습니다. 고정 후 움직임이 줄어든 느낌만으로 염증이 해결됐는지 판단할 수 없으며, 치아를 얼마나 오래 보존할 수 있는지도 개인별 치료 반응과 유지 관리에 따라 달라집니다.",
  "prepare": [
    "어느 치아가 언제부터 흔들리고 어떤 음식에서 불편한지",
    "최근 잇몸 치료 내역과 보유한 방사선 사진·설명 자료",
    "현재 쓰는 칫솔·치간 관리 도구와 사용하기 어려운 부위",
    "다음 방문 가능일, 고장 시 연락 방법과 비용 설명에서 궁금한 항목"
  ],
  "localHeading": "서산에서 오가는 계획에 잇몸 재평가와 고정 점검을 함께 넣으세요",
  "localAdvice": "서산에서 치주염으로 흔들리는 치아의 고정 치료 상담을 준비하신다면, 천안 불당동을 방문하는 날뿐 아니라 잇몸 치료와 이후 점검 일정을 함께 문의해 주세요. 이동 때문에 방문을 줄이고 싶은 사정도 계획에 포함할 수 있지만 필요한 검사를 생략하거나 수리를 당일 완료할 수 있다고 정할 수는 없습니다. 서울비디치과의 실제 진료 장소는 천안 불당동입니다.",
  "related": [
    {
      "title": "치주염 치료를 고민할 때",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "흔들리는 앞니를 살릴 수 있을지 걱정될 때",
      "href": "/concerns/loose-front-tooth-can-it-be-saved"
    },
    {
      "title": "잇몸 치료 후 정기 관리를 계속 권유받았을 때",
      "href": "/concerns/periodontal-maintenance-every-three-months"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP · 4단계 치주염 지침, 치아 고정의 조건부 역할",
      "href": "https://www.efp.org/fileadmin/uploads/efp/Documents/Other_publications/Clinical_guidelines/Treatment-StageIVperiodontitis-CaseType-01_AAFF.pdf"
    },
    {
      "title": "미국 국립치의학연구소 NIDCR · 치주질환의 검사와 치료, 2026년 검토",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    },
    {
      "title": "NHS · 치성 농양과 긴급 진료 신호, 2026년 검토",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-26",
  "publishedAt": "2026-11-26T09:00:00+09:00"
},
{
  "slug": "positional-vertigo-dental-chair-treatment-planning",
  "title": "치과 의자에 누우면 빙빙 돌아요. 이석증이 있는데 치료를 받을 수 있을까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "이석증과 치과 진료 자세",
  "concern": "이를 고치러 갔다가 다시 어지러울까 봐 예약부터 망설여집니다",
  "description": "치과 의자에 눕거나 고개를 돌릴 때 어지러움이 걱정된다면, 이석증 진단과 현재 증상을 구분하고 진료 자세·중단 신호·이동 계획을 상담하는 방법을 살펴봅니다.",
  "situation": "천안에서 치과 치료를 예약하려는데 예전에 의자가 뒤로 넘어갈 때 세상이 도는 것 같았던 기억이 납니다. 이석증 진단을 받은 적은 있지만 지금 치과에 가도 되는지, 누워 있다가 토하거나 갑자기 몸을 움직이면 어떡할지 걱정됩니다. 치아 불편까지 계속 미루고 싶지는 않습니다.",
  "answer": "이석증 병력만으로 모든 치과 치료를 못 받는다고 정하지는 않습니다. 다만 현재 어지러움의 양상과 진단·치료 경과를 먼저 알리고, 필요한 치과 처치와 견딜 수 있는 자세를 함께 평가해야 합니다. 과거와 다른 증상이 생겼다면 예전 이석증으로 단정하지 말고 의료진의 평가를 받으세요. 자세 조정이 가능한 범위와 당일 치료 여부는 개별 상태에 따라 달라집니다.",
  "checks": [
    "어느 방향으로 고개를 움직일 때 시작하는지, 얼마나 이어지는지, 최근에도 같은 양상인지 알려 주세요.",
    "이석증을 진단받은 시기와 치료 경과, 현재 복용약, 목이나 허리 움직임의 제한을 함께 확인합니다.",
    "치아의 통증·부기 때문에 필요한 처치가 무엇인지와, 의자 이동 전에 합의할 중단 신호를 묻습니다."
  ],
  "choices": [
    {
      "condition": "기존 진단이 있고 현재 증상이 안정적인 경우",
      "option": "예약 전에 상태를 공유하고 진찰부터 진행할지, 치료 자세와 순서를 어떻게 정할지 상의합니다.",
      "limit": "누구에게나 같은 의자 각도나 진료 시간이 안전하다고 정할 수는 없습니다."
    },
    {
      "condition": "최근 어지러움이 다시 심해졌거나 양상이 달라진 경우",
      "option": "치과에 알리고 어지러움을 진료하는 의료진의 평가와 치과 처치의 우선순위를 조율합니다.",
      "limit": "치아가 아픈데도 이석증이 다 나을 때까지 모든 진료를 무조건 미루는 방식은 피합니다."
    },
    {
      "condition": "진료 도중 회전감이나 메스꺼움이 생긴 경우",
      "option": "약속한 신호로 바로 알리고 기구를 안전하게 정리한 뒤 자세와 진행 여부를 다시 판단합니다.",
      "limit": "입안에 기구가 있는 상태에서 혼자 갑자기 일어나거나 고개를 크게 움직이지 않습니다."
    }
  ],
  "unknown": "검사 없이 어지러움의 원인을 확정할 수 없으며, 한 번 괜찮았던 자세가 다음에도 반드시 편하다는 보장은 없습니다. 당일 가능한 치과 처치의 범위와 추가 의료 평가가 필요한지는 현재 증상과 치아 상태를 함께 보고 결정합니다.",
  "prepare": [
    "어지러움이 시작된 시기, 유발 자세, 지속 시간과 최근 달라진 점",
    "이전 이비인후과 등의 진료·치료 내용과 실제 복용 중인 약 목록",
    "동행 가능한 사람, 귀가 방법, 직장이나 돌봄 일정상 조율이 필요한 시간"
  ],
  "localHeading": "천안에서 예약할 때 자세 문제도 함께 알려 주세요",
  "localAdvice": "천안에서 이석증과 치과 진료 자세를 상담한다면 접수할 때부터 고개를 젖히거나 돌아눕기 어려운 상황을 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 가까운 거리라도 증상이 있는 날 직접 운전해 오겠다고 정하기보다 안전한 이동 방법과 동행 필요성을 먼저 상의하세요.",
  "related": [
    {
      "title": "첫 치과 상담에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "치과 마취 뒤 심장이 빨리 뛰었던 경험이 있다면",
      "href": "/concerns/heart-racing-after-dental-local-anesthetic"
    }
  ],
  "sources": [
    {
      "title": "미국 국립난청·의사소통장애연구소 NIDCD · 평형장애와 이석증",
      "href": "https://www.nidcd.nih.gov/health/balance-disorders"
    },
    {
      "title": "영국 NHS · 회전성 어지러움과 진료가 필요한 신호",
      "href": "https://www.nhs.uk/conditions/vertigo/"
    },
    {
      "title": "영국 NHS · 어지러울 때 이동과 운전 주의",
      "href": "https://www.nhs.uk/symptoms/dizziness/"
    },
    {
      "title": "영국 NHS · 치성 감염의 부기와 응급 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-26",
  "publishedAt": "2026-11-26T09:00:00+09:00"
},
{
  "slug": "persistent-metallic-taste-crown-replacement-worry",
  "title": "입안에 금속맛이 계속 나요. 멀쩡한 보철물을 바꿔야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "지속되는 금속맛과 보철 교체 판단",
  "concern": "밥맛이 달라졌는데 보철물이 원인인지 몰라 무엇부터 바꿔야 할지 막막합니다",
  "description": "금속맛이 오래 이어질 때 보철물 교체를 서두르기 전 확인할 구강 상태, 약·후각 변화, 식사 부담과 필요한 진료 연결을 정리합니다.",
  "situation": "아산에서 생활하며 물을 마셔도 입안에 동전 같은 맛이 남는 날이 이어집니다. 오래된 크라운이 눈에 들어오자 금속이 새어 나오는 것은 아닌지 걱정됩니다. 바꾸자니 비용과 치아를 다시 깎는 일이 부담스럽고, 그냥 두자니 식사할 때마다 불안합니다.",
  "answer": "금속처럼 느껴지는 맛만으로 보철물의 문제나 금속 알레르기를 확정할 수는 없습니다. 잇몸과 치아·보철물 상태를 확인하는 동시에 약의 변경, 코와 후각의 변화, 다른 동반 증상을 살펴 원인을 좁혀야 합니다. 교체가 필요하다면 어떤 문제를 고치기 위한 것인지와 맛의 변화까지 기대할 근거가 있는지를 구분해 설명받으세요.",
  "checks": [
    "금속맛이 처음 생긴 시기와 계속 남는지 여부, 식사·양치·복용약과 관련해 달라지는 양상을 정리합니다.",
    "보철물 주변의 통증·출혈·파손, 혀나 점막의 불편과 눈에 보이는 변화를 함께 확인합니다.",
    "최근 시작하거나 바뀐 약·영양제, 감기와 코막힘, 냄새를 맡는 감각의 변화를 알려 주세요."
  ],
  "choices": [
    {
      "condition": "치아·잇몸·보철물에 치료가 필요한 문제가 확인된다면",
      "option": "확인한 문제를 먼저 치료하고 금속맛의 경과를 어떻게 다시 볼지 계획합니다.",
      "limit": "치과 문제를 치료하면 모든 맛의 변화가 반드시 없어지는 것은 아닙니다."
    },
    {
      "condition": "구강검진만으로 원인이 충분히 설명되지 않는다면",
      "option": "약을 처방한 의료진이나 이비인후과 등 필요한 평가로 연결해 보철 교체 전에 원인을 더 살핍니다.",
      "limit": "입안이 깨끗해 보인다는 이유로 불편이 없거나 심리적인 문제라고 단정하지 않습니다."
    },
    {
      "condition": "보철물을 바꾸는 방법을 제안받았다면",
      "option": "치아별 교체 이유, 기존 재료 정보, 교체로 해결하려는 문제와 대안을 확인합니다.",
      "limit": "금속맛만을 근거로 여러 보철물을 한꺼번에 바꾸면 원인 확인과 결과 판단이 어려워질 수 있습니다."
    }
  ],
  "unknown": "진료 전에는 금속맛의 원인과 회복 시점을 확정할 수 없습니다. 보철물이 있다는 사실이나 증상이 생긴 순서만으로 인과관계가 증명되지 않으며, 한 번의 검사에서 원인이 모두 드러나지 않을 수도 있습니다.",
  "prepare": [
    "증상 시작일과 하루 중 달라지는 양상, 평소보다 못 먹게 된 음식에 관한 메모",
    "복용약·영양제 이름과 변경 시기, 최근 감기·코막힘·후각 변화 기록",
    "보철물을 만든 시기와 알고 있는 재료, 이전 검사와 치료 설명 자료"
  ],
  "localHeading": "아산에서 이동한다면 첫 상담의 목적부터 정해 보세요",
  "localAdvice": "아산에서 지속되는 금속맛과 보철 교체 판단을 상담한다면 처음부터 교체 날짜를 잡기보다 구강검진과 증상 정리를 위한 방문임을 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 진료과의 평가가 필요할 때 가져갈 내용과 다음 확인 일정을 함께 정하면 이동하며 같은 설명을 반복하는 부담을 줄이는 데 도움이 됩니다.",
  "related": [
    {
      "title": "첫 치과 상담에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "오래된 아말감 충전물을 예방 목적으로 바꿀지 고민한다면",
      "href": "/concerns/old-amalgam-filling-mercury-removal-worry"
    },
    {
      "title": "혀의 화끈거림이 함께 나타나는 경우",
      "href": "/concerns/burning-tongue-with-normal-appearance"
    }
  ],
  "sources": [
    {
      "title": "미국 국립난청·의사소통장애연구소 NIDCD · 미각장애의 원인과 평가",
      "href": "https://www.nidcd.nih.gov/health/taste-disorders"
    },
    {
      "title": "영국 NHS · 금속맛의 여러 원인과 상담 기준",
      "href": "https://www.nhs.uk/symptoms/metallic-taste/"
    },
    {
      "title": "미국 국립치과·두개안면연구소 NIDCR · 화끈거림과 미각 변화가 함께 있을 때",
      "href": "https://www.nidcr.nih.gov/health-info/burning-mouth"
    },
    {
      "title": "미국 FDA · 온전한 아말감 충전물의 예방 목적 제거에 관한 안내",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-amalgam-fillings"
    }
  ],
  "updated": "2026-11-26",
  "publishedAt": "2026-11-26T09:00:00+09:00"
},
{
  "slug": "jaw-bone-graft-donor-material-choice",
  "title": "임플란트 뼈이식에 다른 사람이나 동물의 뼈를 쓴다는데, 꼭 받아야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "임플란트 뼈이식 재료 선택",
  "concern": "뼈를 보충해야 한다는 설명은 이해했는데, 재료의 출처를 듣고 마음이 불편해졌어요",
  "description": "임플란트 뼈이식 재료의 출처가 마음에 걸릴 때, 자가골·기증된 사람 유래·동물 유래·합성 재료와 차폐막을 구분하고 대안·추가 수술·동의 범위를 확인합니다.",
  "situation": "홍성에서 임플란트 상담을 받고 뼈이식 날짜까지 정하려는데, 다른 사람이나 동물에서 유래한 재료를 쓸 수 있다는 설명을 들었습니다. 치아를 다시 쓰고 싶은 마음과 내 몸에 낯선 재료가 들어오는 불편함이 함께 생깁니다. 괜히 까다로운 환자로 보일까 묻지 못했고, 가족은 다 쓰는 재료니 걱정하지 말라고 합니다. 하지만 수술 뒤에도 그 생각이 남을까 봐 쉽게 결정하지 못하겠습니다.",
  "answer": "이식이 필요한 이유에 동의하는 것과 특정 재료를 받아들이는 것은 따로 설명받을 수 있는 문제입니다. 자신의 뼈, 기증된 사람 유래 재료, 동물 유래 재료, 합성 재료가 있으며 함께 쓰는 차폐막의 출처도 확인해야 합니다. 피하고 싶은 재료가 있다면 수술 전에 알리고, 가능한 대안이 수술 범위와 회복·치료 계획을 어떻게 바꾸는지 비교하세요.",
  "checks": [
    "견적서의 뼈이식이라는 이름만 보지 말고 실제 사용할 이식재와 막의 제품명·출처를 각각 물어봅니다.",
    "피하고 싶은 것이 사람 유래인지, 특정 동물인지, 몸의 다른 곳에서 뼈를 채취하는 수술인지 구체적으로 설명합니다.",
    "제안된 재료를 바꾸거나 이식을 하지 않을 경우 임플란트 계획과 다른 치아 회복 방법에 어떤 차이가 생기는지 확인합니다."
  ],
  "choices": [
    {
      "condition": "출처를 알면 제안된 재료를 검토할 수 있다면",
      "option": "재료의 역할, 함께 사용하는 제품과 예상되는 위험을 설명받고 본인이 받아들일 수 있는 범위를 정합니다.",
      "limit": "널리 사용된다는 설명만으로 개인에게 위험이 없거나 이식이 반드시 성공한다고 볼 수는 없습니다."
    },
    {
      "condition": "특정 사람·동물 유래 성분을 피하고 싶다면",
      "option": "자가골이나 합성 재료 등 다른 구성이 가능한지, 함께 쓰는 막까지 포함해 대안을 상담합니다.",
      "limit": "원하는 재료가 모든 결손 부위에 같은 방식으로 쓰일 수 있는 것은 아니며 추가 수술이나 계획 변경이 필요할 수 있습니다."
    },
    {
      "condition": "가능한 대안도 부담스럽거나 아직 결정하기 어렵다면",
      "option": "판단에 필요한 설명과 자료를 더 받고, 이식 외의 보철 계획과 치료를 미룰 때의 영향을 함께 검토합니다.",
      "limit": "그냥 기다려도 안전한지는 구강 상태에 따라 다르므로 필요한 처치와 결정할 시간을 의료진과 나누어 정합니다."
    }
  ],
  "unknown": "온라인 정보만으로 특정 제품의 성분·처리 방식·허가 범위나 내 부위에서의 적합성을 확인할 수는 없습니다. 같은 종류라고 불려도 제품과 사용 방식이 다를 수 있습니다. 검사 없이 가장 좋은 재료를 하나 고르거나, 자가골이면 무조건 성공하고 다른 재료면 실패한다고 판단하지 않습니다.",
  "prepare": [
    "받은 치료계획서·견적서와 설명받은 재료 이름",
    "종교·생활 신념이나 개인적 이유로 피하고 싶은 성분",
    "추가 채취 수술과 회복 기간에 대해 감당하기 어려운 점",
    "현재 질환·복용약·알레르기 정보와 이동 가능한 날짜"
  ],
  "localHeading": "홍성에서 방문하기 전, 재료 질문을 미리 보내 두세요",
  "localAdvice": "홍성에서 임플란트 뼈이식 재료 선택을 상담하러 오신다면, 천안 불당동까지 이동하기 전에 기존 계획서와 궁금한 성분을 정리해 주세요. 특정 재료를 피하고 싶다는 요청은 상담 때 처음부터 알려 주는 편이 좋습니다. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 사전 문의만으로 원하는 제품의 사용이나 당일 수술이 확정되는 것은 아닙니다.",
  "related": [
    {
      "title": "임플란트 진료 계획을 살펴보는 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트가 미정인데 발치 때 뼈이식을 권유받았다면",
      "href": "/concerns/bone-graft-at-extraction-before-implant-decision"
    },
    {
      "title": "위턱 임플란트 전에 상악동 거상술을 권유받았다면",
      "href": "/concerns/sinus-lift-before-upper-molar-implant"
    }
  ],
  "sources": [
    {
      "title": "Cambridge University Hospitals NHS · 뼈이식 재료와 차폐막의 출처",
      "href": "https://www.cuh.nhs.uk/patient-information/bone-grafting-for-dental-implants/"
    },
    {
      "title": "Guy’s and St Thomas’ NHS · 뼈이식의 위험·대안과 재료 설명",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/bone-grafting-dental-implants"
    },
    {
      "title": "AAOMS · 뼈이식 재료와 막의 역할",
      "href": "https://myoms.org/what-we-do/extractions-and-dentoalveolar-surgery/bone-grafts/"
    }
  ],
  "updated": "2026-11-27",
  "publishedAt": "2026-11-27T09:00:00+09:00"
},
{
  "slug": "sleep-apnea-oral-appliance-bite-changes",
  "title": "수면무호흡 장치를 쓴 뒤 아침에 이가 안 맞아요. 계속 써도 될까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "수면무호흡 구강장치 사용 후 교합 변화",
  "concern": "잠은 조금 나아진 것 같은데, 씹는 느낌이 달라져 장치를 계속 쓰기도 빼기도 불안해요",
  "description": "수면무호흡 구강장치를 사용한 뒤 달라진 맞물림을 느낄 때, 아침의 일시적인 불편과 지속되는 변화를 구분해 기록하고 치과 조정·수면 진료·대안 치료를 연결합니다.",
  "situation": "예산에서 수면무호흡 치료를 위해 아래턱을 앞으로 유지하는 구강장치를 사용하고 있습니다. 밤에 코를 덜 곤다는 말은 들었는데, 아침에 빼고 나면 어금니가 전처럼 닿지 않는 느낌입니다. 비싼 장치를 괜히 맞춘 것 같아 속상하고, 안 쓰면 다시 숨이 멎을까 봐 겁납니다. 턱에 힘을 주어 이를 맞춰 보지만, 치아가 정말 움직인 것인지 잠깐 그런 것인지 모르겠습니다.",
  "answer": "구강장치 사용 뒤 아침 턱의 뻐근함이나 맞물림 변화가 나타날 수 있고, 오래 사용하면서 치아 위치와 교합이 달라지는 경우도 있습니다. 느낌만으로 영구적인 변화라고 확정하거나 무조건 적응 과정이라며 참지 말고 장치를 관리하는 치과에 알리세요. 사용 방법을 조정하거나 중단할지 판단할 때에는 수면무호흡 치료가 비지 않도록 수면 진료 담당자와도 계획을 연결해야 합니다.",
  "checks": [
    "장치를 뺀 직후만 다른지, 식사 때나 오후에도 이어지는지와 통증·씹기 불편을 기록합니다.",
    "최근 장치 설정을 바꾼 날짜, 실제 사용 시간, 새 충전물·크라운 치료 여부를 함께 알립니다.",
    "장치 제작 전 치아 모형·스캔·사진과 비교할 수 있는지, 수면 치료 효과는 어떤 검사로 확인했는지 묻습니다."
  ],
  "choices": [
    {
      "condition": "아침에만 불편하고 이후에는 원래 느낌으로 돌아온다면",
      "option": "증상 경과를 알리고 장치의 맞음새와 관리 방법, 다음 점검 시점을 상담합니다.",
      "limit": "스스로 정한 시간 안에 돌아왔다는 이유만으로 장기적인 치아 변화가 없다고 판단하지 않습니다."
    },
    {
      "condition": "오후에도 이가 다르게 닿거나 씹기 불편·통증이 이어진다면",
      "option": "예정된 정기검진만 기다리지 말고 장치 담당 치과에 연락해 진료 시점을 앞당길지 확인합니다.",
      "limit": "턱을 강제로 밀거나 장치 나사를 임의로 돌려 맞물림을 되돌리려 하지 않습니다."
    },
    {
      "condition": "현재 장치를 더 쓰기 어렵거나 사용 중단을 검토한다면",
      "option": "치과와 수면 진료 담당자에게 함께 알려 조정·다른 장치·다른 수면무호흡 치료의 가능성을 논의합니다.",
      "limit": "불편을 견디라는 뜻도, 수면 치료를 아무 계획 없이 끊으라는 뜻도 아닙니다. 오늘 밤의 사용 지침까지 구체적으로 받으세요."
    }
  ],
  "unknown": "이 글만으로 치아가 얼마나 움직였는지, 변화가 되돌아올지, 장치를 얼마 동안 쉬어야 하는지 정할 수 없습니다. 장치 종류와 치아·잇몸·턱 상태, 사용 전 기록과 수면검사 결과를 함께 봐야 합니다. 아침 운동이나 보조 장치가 모든 교합 변화를 예방하거나 되돌린다고 보장할 수도 없습니다.",
  "prepare": [
    "평소 사용하는 구강장치와 별도로 받은 아침용 보조 장치",
    "불편이 시작된 시점과 하루 중 지속 시간, 씹기 어려운 음식",
    "최근 설정 조정·치과 치료 내용과 보유한 수면검사 결과",
    "수면 진료 담당기관, 다음 예약일과 실제 사용이 어려웠던 날"
  ],
  "localHeading": "예산에서 오가기 전, 장치 담당 치과와 수면 진료를 연결하세요",
  "localAdvice": "예산에서 수면무호흡 구강장치 사용 후 교합 변화로 상담을 준비한다면, 먼저 장치를 제작·조정한 치과에 현재 불편을 알리고 기존 자료를 확인해 주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 다른 기관의 장치 조정이나 수면검사를 모두 제공한다고 가정하지 말고 방문 전 가능한 평가 범위와 필요한 진료 연계를 문의하세요.",
  "related": [
    {
      "title": "구강내과에서 턱과 구강 불편을 상담할 때",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "양압기 대신 구강장치를 처음 검토한다면",
      "href": "/concerns/sleep-apnea-cpap-intolerance-oral-appliance"
    },
    {
      "title": "이갈이와 코골이가 함께 신경 쓰일 때",
      "href": "/concerns/teeth-grinding-with-loud-snoring"
    }
  ],
  "sources": [
    {
      "title": "미국치과수면학회 AADSM · 구강장치 진료·추적관리 기준, 2025 개정",
      "href": "https://www.aadsm.org/docs/jdsm.4.10.2025.sa1.pdf"
    },
    {
      "title": "AADSM · 구강장치 사용 중 불편과 치아 변화에 대한 환자 안내",
      "href": "https://www.aadsm.org/oat_patient_resources.php"
    },
    {
      "title": "AADSM · 구강장치 부작용 관리 합의문, 2017",
      "href": "https://aadsm.org/docs/Management_of_Side_Effects_Consensus_Conference.pdf"
    },
    {
      "title": "AASM·AADSM · 구강장치 치료 효과와 정기 평가 임상 가이드라인",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4481062/"
    }
  ],
  "updated": "2026-11-27",
  "publishedAt": "2026-11-27T09:00:00+09:00"
},
{
  "slug": "presurgical-orthodontics-bite-worse-worry",
  "title": "턱 수술 전 교정을 시작했는데 물림이 더 나빠졌어요. 치료가 잘못된 걸까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "턱 수술 전 교정과 물림 변화",
  "concern": "수술을 준비하는 과정이라는데, 식사와 얼굴 모습이 더 불편해져 불안합니다",
  "description": "턱 수술을 위한 교정 중 물림이 달라졌다면, 수술 뒤를 고려한 치아 이동과 새로 생긴 문제를 구분하고 치료팀에 확인할 내용·생활 부담·중단 고민을 살펴봅니다.",
  "situation": "당진에서 턱 수술을 준비하며 교정을 받기 시작했는데 예전보다 앞니가 더 안 맞고 음식도 끊기 어렵습니다. 사진을 찍으면 턱이 더 도드라져 보여 치료를 잘못 선택한 건 아닌지 걱정됩니다. 수술 전 과정이라고는 들었지만, 이 상태로 얼마나 지내야 할지 몰라 다음 조정 예약이 두렵습니다.",
  "answer": "턱 수술 뒤 치아가 맞물리도록 미리 위치를 바꾸는 교정에서는 수술 전 물림이나 옆모습이 더 불편하게 느껴질 수 있습니다. 그러나 모든 악화를 예정된 과정으로 넘기지는 않습니다. 현재 변화가 원래 계획한 범위인지, 새 통증이나 장치 문제가 있는지, 수술팀과 같은 목표를 공유하는지 확인해야 합니다. 장치를 스스로 바꾸거나 예약을 끊기보다 현재 불편을 구체적으로 알리고 계획을 다시 설명받으세요.",
  "checks": [
    "치료 전후 사진·기록을 함께 보며 어느 치아를 어떤 이유로 움직이고 있는지 확인합니다.",
    "씹기 어려움이 시작된 때, 통증·상처·장치 파손 여부와 식사량 변화를 구분해 알려 주세요.",
    "교정 담당자와 수술 담당자의 공동 계획, 다음 평가 시점과 예상 일정이 달라진 이유를 묻습니다."
  ],
  "choices": [
    {
      "condition": "원래 계획한 치아 이동 과정이며 새 문제가 없는 경우",
      "option": "현재 단계의 목적과 다음 확인 기준을 듣고, 식사와 일상에서 줄일 수 있는 부담을 상담합니다.",
      "limit": "계획된 변화라는 설명이 모든 불편을 참고 견뎌야 한다는 뜻은 아닙니다."
    },
    {
      "condition": "새 통증·상처·장치 이상 또는 식사 곤란이 커진 경우",
      "option": "정기 조정일을 기다릴지 혼자 판단하지 말고 담당 치과에 연락해 먼저 확인받습니다.",
      "limit": "사진만으로 계획된 변화와 치아·잇몸·턱 문제를 확실히 나눌 수는 없습니다."
    },
    {
      "condition": "수술을 더는 원하지 않거나 일정 유지가 어려운 경우",
      "option": "교정팀과 수술팀에 생각이 달라진 이유를 알리고 현재 상태에서 가능한 대안과 한계를 다시 논의합니다.",
      "limit": "진행 중인 치아 이동을 중단한다고 치료 전 물림으로 저절로 돌아가는 것은 아닙니다."
    }
  ],
  "unknown": "현재 물림의 변화가 적절한지는 진찰과 치료 전 기록, 전체 수술교정 계획을 함께 봐야 합니다. 수술 시점이나 최종 얼굴 모습·씹는 기능을 이 글로 예측할 수 없으며, 한 가지 일정이 모든 환자분에게 적용되지는 않습니다.",
  "prepare": [
    "치료 시작일과 최근 장치 조정일, 물림이 달라졌다고 느낀 시점",
    "교정·수술 계획 설명서와 기존 검사 자료, 현재 식사에서 어려운 점",
    "직장·학교·돌봄·교통편 때문에 지키기 어려운 일정과 다시 묻고 싶은 질문"
  ],
  "localHeading": "당진에서 오가는 일정도 치료 계획에 포함해 주세요",
  "localAdvice": "당진에서 턱 수술 전 교정과 물림 변화를 상담한다면 기존 교정·수술 담당팀의 자료와 연락 경로를 먼저 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 이 글은 특정 수술을 이곳에서 시행한다는 안내가 아니며, 필요한 전문 진료와 의뢰 범위는 상담에서 확인해야 합니다. 장거리 이동 전에 새 증상을 알려 방문 우선순위와 준비 자료를 조율하세요.",
  "related": [
    {
      "title": "치아교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "부정교합 치료 전후 고민 가이드",
      "href": "/guide/regret/malocclusion"
    },
    {
      "title": "교정만 할지 턱 수술을 함께 할지 고민될 때",
      "href": "/concerns/jaw-asymmetry-braces-or-jaw-surgery"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 턱 수술과 수술 전 교정 안내",
      "href": "https://www.bos.org.uk/wp-content/uploads/2022/03/British-Orthodontic-Society-OrthognathicMarch2019.pdf"
    },
    {
      "title": "영국 NHS East Lancashire · 수술교정의 단계와 개별 평가",
      "href": "https://elht.nhs.uk/services/orthodontics/surgical-orthodontic-orthognathic-treatment"
    },
    {
      "title": "영국 NHS · 치과 감염에서 신속한 진료가 필요한 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-27",
  "publishedAt": "2026-11-27T09:00:00+09:00"
},
{
  "slug": "child-multiple-missing-teeth-interim-denture",
  "title": "아이 영구치가 여러 개 없대요. 어린데 틀니부터 해야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "성장기 다수 치아 결손과 임시 틀니",
  "concern": "아직 어린아이에게 틀니라는 말을 듣고, 앞으로의 식사와 학교생활까지 걱정됩니다",
  "description": "여러 영구치가 선천적으로 없는 아이에게 틀니를 권했다면, 지금 필요한 기능과 성장 후 계획을 나누고 남은 치아·교정·장치 적응·학교생활에서 확인할 내용을 살펴봅니다.",
  "situation": "서산에서 아이의 새 이가 늦게 나는 것 같아 검사를 받았는데, 영구치가 여러 개 만들어지지 않았다는 설명을 들었습니다. 아이에게 틀니를 고려하자고 하니 너무 이른 치료 같고, 친구들에게 보이거나 급식 시간에 빠질까 걱정됩니다. 지금 해야 할 일과 어른이 된 뒤의 치료를 어디서부터 나눠 생각해야 할지 막막합니다.",
  "answer": "여러 치아가 없는 아이에게 틀니를 제안하는 것은 성장하는 동안 식사나 외모 등 현재의 필요를 돕기 위한 선택일 수 있습니다. 모든 아이가 바로 틀니를 해야 하는 것은 아니며, 남은 유치와 영구치의 상태·빈자리·물림·아이의 불편을 함께 보고 정합니다. 성장하면서 조정하거나 다시 만들 수 있는 장기 계획과 다른 선택의 장단점을 설명받으세요.",
  "checks": [
    "검사에서 확인한 결손 치아와 아직 자라는 치아, 남아 있는 유치를 구분해 설명받습니다.",
    "아이가 씹기·발음·표정 중 무엇을 가장 불편해하는지, 장치를 돌볼 때 어느 정도 도움이 필요한지 확인합니다.",
    "임시 장치의 목적과 재평가 기준, 교정·소아치과·보철 등 필요한 진료의 담당 범위를 묻습니다."
  ],
  "choices": [
    {
      "condition": "남은 치아로 생활이 가능하고 즉시 메울 필요가 크지 않은 경우",
      "option": "현재 치아를 보호하며 성장과 공간 변화를 정해진 간격으로 평가하는 계획을 논의합니다.",
      "limit": "지켜본다는 말은 영구치가 새로 생기기를 무기한 기다리거나 검진을 생략한다는 뜻이 아닙니다."
    },
    {
      "condition": "빠진 치아가 많아 식사나 외모 등 현재 불편이 큰 경우",
      "option": "빼고 끼우는 틀니 등 가능한 임시 보철의 목적과 관리 방법을 아이와 함께 설명받습니다.",
      "limit": "처음부터 완벽하게 익숙해지거나 성인이 될 때까지 같은 장치를 쓰는 것을 보장하지 않습니다."
    },
    {
      "condition": "교정으로 공간을 조정하거나 다른 보철을 함께 고려하는 경우",
      "option": "각 치료가 어느 시기에 어떤 역할을 하는지 여러 진료 분야가 공유할 계획을 확인합니다.",
      "limit": "하나의 치아를 메우는 방법이 여러 치아가 없는 아이에게 그대로 적용되지는 않습니다."
    }
  ],
  "unknown": "필요한 장치와 시작 시점, 앞으로의 교정·보철 선택은 결손의 위치와 수, 남은 치아와 성장 상태를 확인해야 정할 수 있습니다. 지금 틀니를 쓴다고 훗날의 치료가 한 가지로 확정되는 것은 아니며, 최종 비용과 교체 횟수를 미리 단정할 수 없습니다.",
  "prepare": [
    "기존 구강검사·엑스레이와 치아가 나고 빠진 경과, 가족에게 비슷한 치아 문제가 있었는지",
    "아이에게 불편한 음식과 말소리, 학교에서 장치를 관리할 때 걱정되는 상황",
    "학기 일정·보호자 동행·이동 시간, 조정이나 수리가 필요할 때 연락할 수 있는 곳"
  ],
  "localHeading": "서산에서 방문할 때 아이의 하루 생활도 함께 알려 주세요",
  "localAdvice": "서산에서 성장기 다수 치아 결손과 임시 틀니를 상담한다면 검사 자료뿐 아니라 아이가 급식과 발표 시간에 겪는 어려움도 정리해 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 소아·교정·보철의 평가나 의뢰가 필요한 범위는 개별 상담에서 확인하며, 장거리 방문 전에 자료 전달과 보호자 동행, 장치 조정 연락 방법을 상의하세요.",
  "related": [
    {
      "title": "소아치과 치료를 결정하기 전 살펴볼 점",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "치아교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "위옆앞니 결손에서 공간을 닫을지 남길지 고민될 때",
      "href": "/concerns/missing-upper-lateral-incisors-space-closure-or-implant"
    }
  ],
  "sources": [
    {
      "title": "영국 NHS UCLH · 선천성 치아 결손의 여러 진료 분야와 성장기 치료",
      "href": "https://www.uclh.nhs.uk/our-services/find-service/dental-services/hypodontia-clinic"
    },
    {
      "title": "영국 NHS Guy’s and St Thomas’ · 치아 결손 진단과 치료 선택",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/hypodontia"
    },
    {
      "title": "영국 NHS · 치과 감염에서 신속한 평가가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-11-27",
  "publishedAt": "2026-11-27T09:00:00+09:00"
},
{
  "slug": "front-tooth-wear-dahl-bite-opening",
  "title": "닳은 앞니를 레진으로 높이면 어금니가 안 닿는다는데, 괜찮을까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "앞니 마모의 교합 높이기",
  "concern": "덜 깎으려다 씹는 힘을 잃을까 걱정돼요",
  "description": "닳은 앞니에 레진을 더하며 어금니가 잠시 떨어지는 Dahl 접근을 제안받았을 때, 계획된 물림 변화와 관찰 기준, 추가 조정·수복 가능성을 확인할 질문입니다.",
  "situation": "천안에서 닳은 앞니를 고치려는데 레진을 덧붙이면 처음에는 어금니가 닿지 않을 수 있다는 설명을 들었습니다. 치아를 덜 깎는 것은 좋지만, 멀쩡하게 씹던 어금니까지 불편해질까 결정이 어렵습니다.",
  "answer": "국소적인 앞니 마모에서는 수복 공간을 만들기 위해 앞니 쪽 높이를 계획적으로 올리는 Dahl 접근을 고려할 수 있습니다. 뒤쪽 치아의 접촉 변화를 관찰하는 치료이므로 처음의 낯선 물림만으로 실패를 단정하지 않습니다. 다만 누구나 같은 기간에 다시 맞물린다고 보장할 수 없고, 추가 조정이나 수복이 필요할 가능성까지 설명받아야 합니다.",
  "checks": [
    "앞니를 덧붙일 공간이 부족한 이유와 치료 전 치아 접촉 기록을 확인합니다.",
    "어느 치아가 먼저 닿고 어느 부위가 떨어질 예정인지 그림으로 설명받습니다.",
    "관찰할 변화, 연락할 불편과 계획을 바꿀 기준을 치료 전에 정합니다."
  ],
  "choices": [
    {
      "condition": "국소 마모와 수복 공간을 평가한 뒤 이 접근이 적합하다면",
      "option": "예상되는 물림 변화와 추적 관찰에 동의한 뒤 접착 수복을 단계적으로 진행합니다.",
      "limit": "어금니 접촉의 회복 여부와 속도는 개인별로 달라질 수 있습니다."
    },
    {
      "condition": "계획한 관찰 중 불편이 크거나 접촉 변화가 충분하지 않다면",
      "option": "기록과 현재 기능을 비교해 높이 조정이나 다른 치아의 추가 수복을 검토합니다.",
      "limit": "참는 기간을 스스로 늘리거나 처음 붙인 재료를 모두 갈아내는 것으로 결정하지 않습니다."
    },
    {
      "condition": "관찰 기간과 기능 변화의 부담을 감당하기 어렵다면",
      "option": "지금 치료가 필요한 정도와 다른 수복 범위·방법의 장단점을 다시 상담합니다.",
      "limit": "모든 대안이 무삭제이거나 적응 과정 없이 끝나는 것은 아닙니다."
    }
  ],
  "unknown": "짧은 앞니 사진만으로 Dahl 접근의 적합성, 올릴 높이, 접촉이 회복될 시기와 추가 치료 여부를 정할 수 없습니다. 기존 보철·치아 지지 상태·현재 물림과 생활상 불편을 함께 평가해야 합니다.",
  "prepare": [
    "예전 치아 사진이나 마모·치료 기록, 현재 보철과 장치 정보",
    "씹기·발음·시림 중 가장 해결하고 싶은 불편과 중요한 업무 일정",
    "설명받은 치료 범위, 관찰 방문과 추가 수리 비용에 관한 질문"
  ],
  "localHeading": "천안에서 치료 후 점검까지 계획하려면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 천안에서 앞니 마모의 교합 높이기를 상담할 때는 처음 레진을 붙이는 날뿐 아니라 물림 변화와 식사 불편을 확인할 방문도 상의하세요. 교대근무나 사람을 상대하는 업무 때문에 조정 방문이 어렵다면 가능한 시간을 미리 알려 주세요.",
  "related": [
    {
      "title": "레진 치료의 기대와 관리 부담",
      "href": "/guide/regret/resin"
    },
    {
      "title": "치아 마모로 여러 크라운을 권유받았을 때",
      "href": "/concerns/worn-short-teeth-full-mouth-crowns-worry"
    },
    {
      "title": "새 충전물이 높게 느껴질 때",
      "href": "/concerns/new-filling-feels-high-when-biting"
    }
  ],
  "sources": [
    {
      "title": "영국 왕립외과학회 RCS — 치아 침식·마모 수복과 Dahl 접근",
      "href": "https://www.rcseng.ac.uk/-/media/files/rcs/fds/guidelines/erosion-guidelines_2021_v4_mj.pdf"
    },
    {
      "title": "영국 보건당국·NHS England — 치아 마모 예방과 관찰, 2025",
      "href": "https://www.gov.uk/government/publications/delivering-better-oral-health-an-evidence-based-toolkit-for-prevention/chapter-7-tooth-wear"
    },
    {
      "title": "Bristol Dental School — 치아 마모 치료와 수복물 유지관리",
      "href": "https://www.bristol.ac.uk/dental/treatment/patient-information/tooth-ware/"
    }
  ],
  "updated": "2026-11-28",
  "publishedAt": "2026-11-28T09:00:00+09:00"
},
{
  "slug": "natural-root-supported-overdenture-choice",
  "title": "틀니 아래에 내 치아 뿌리를 남기자는데, 나중에 썩으면 어떡하죠?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "자연치근 지지 피개의치",
  "concern": "남기는 치료가 문제를 뒤로 미루는 것은 아닐까요?",
  "description": "틀니를 만들며 자연치아의 뿌리를 받침으로 남기는 피개의치를 제안받았을 때, 보존 조건과 신경치료·충치 관리, 향후 뿌리를 잃을 경우의 계획을 비교합니다.",
  "situation": "아산에서 틀니 치료를 상담하다 남은 치아를 모두 뽑지 않고 일부 뿌리를 낮춰 틀니 아래에 두자는 설명을 들었습니다. 뽑지 않아도 된다니 다행이지만, 보이지 않는 곳에서 썩으면 새 틀니까지 다시 만들어야 할까 걱정됩니다.",
  "answer": "자연치근 지지 피개의치는 보존 가능한 자연치아나 뿌리 위에 틀니를 얹어 지지와 안정에 활용하는 방법입니다. 임플란트를 심는 치료와 다르며, 병든 뿌리를 그대로 덮어 두자는 뜻도 아닙니다. 뿌리와 잇몸 상태, 필요한 전처치, 매일 청소할 수 있는지와 추후 문제가 생겼을 때의 보철 계획을 함께 보고 결정합니다.",
  "checks": [
    "남길 치아의 위치·상태와 지지 역할, 보존하기 어렵다고 보는 이유를 치아별로 듣습니다.",
    "치아를 낮추는 범위, 신경치료나 표면 수복 등 먼저 필요한 처치를 확인합니다.",
    "틀니와 뿌리를 각각 청소할 방법, 점검 계획과 향후 뿌리를 잃을 때의 대응을 묻습니다."
  ],
  "choices": [
    {
      "condition": "뿌리의 건강과 지지 조건이 적절하고 관리가 가능하다면",
      "option": "필요한 전처치 뒤 자연치근을 활용하는 피개의치를 비교합니다.",
      "limit": "자연치근을 남겨도 충치와 잇몸 문제, 틀니의 조정·수리 가능성은 남습니다."
    },
    {
      "condition": "치근 보존 전망이 불확실하거나 질환 조절이 먼저라면",
      "option": "어떤 평가와 치료 후 보존 여부를 다시 정할지 설명받습니다.",
      "limit": "통증이 없다는 사실만으로 받침으로 쓸 수 있다고 판단할 수 없습니다."
    },
    {
      "condition": "치근을 활용하기 어렵거나 지속적인 관리 부담이 크다면",
      "option": "발치 후 일반 틀니 등 다른 보철 계획과 필요한 조건을 비교합니다.",
      "limit": "모두 뽑으면 유지관리가 없어지거나 틀니가 반드시 더 편해진다고 보장되지는 않습니다."
    }
  ],
  "unknown": "뿌리를 몇 개 남길지, 신경치료·연결장치가 필요한지, 얼마나 사용할 수 있을지는 검사와 보철 설계에 따라 다릅니다. 남기거나 뽑는 선택을 나이, 남은 치아 개수, 다른 분의 경험만으로 확정하지 않습니다.",
  "prepare": [
    "현재 틀니와 이전 치아·신경치료 자료, 설명받은 치료계획서",
    "입마름과 복용약 정보, 손 사용·시력 때문에 청소가 어려운 부분",
    "아산에서의 방문 가능 일정, 도움받을 수 있는 분과 비용 항목별 질문"
  ],
  "localHeading": "아산에서 치아 보존과 틀니 제작을 함께 상담하려면",
  "localAdvice": "아산에서 자연치근 지지 피개의치를 알아보신다면 남길 뿌리의 치료와 틀니 제작·사용 연습·정기 점검을 나누어 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 이동을 도와줄 분이 필요한지와 틀니를 맡겨야 하는 단계가 있는지 실제 계획을 듣고 일정을 잡아 주세요.",
  "related": [
    {
      "title": "틀니 종류와 관리 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "틀니와 임플란트 선택 기준",
      "href": "/guide/compare/denture-vs-implant"
    },
    {
      "title": "부분틀니를 받치는 치아에 충치가 생겼을 때",
      "href": "/concerns/partial-denture-support-tooth-cavity"
    },
    {
      "title": "임플란트 틀니의 탈착 여부를 확인하려면",
      "href": "/concerns/implant-overdenture-removable-or-fixed-expectations"
    }
  ],
  "sources": [
    {
      "title": "Bristol Dental School — 자연치아·치근 피개의치의 조건과 위험",
      "href": "https://www.bristol.ac.uk/dental/treatment/patient-information/overdentures/"
    },
    {
      "title": "Ivoren Kruis — 자연치근 피개의치의 준비와 관리",
      "href": "https://ivorenkruis.org/en/artikelen/overkappingsprothese/"
    },
    {
      "title": "NHS — 틀니·남은 치아의 관리와 재진 기준",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    }
  ],
  "updated": "2026-11-28",
  "publishedAt": "2026-11-28T09:00:00+09:00"
},
{
  "slug": "orthodontics-after-child-front-tooth-trauma",
  "title": "앞니를 다친 적이 있는 아이, 지금 교정을 시작해도 될까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "외상 경험이 있는 아이의 치아교정",
  "concern": "몇 년 전 다친 앞니가 멀쩡해 보여도, 교정하다 다시 문제가 생길까 걱정됩니다",
  "description": "예전에 앞니를 다친 아이가 교정을 시작하려 할 때, 과거 치료 기록과 현재 신경·뿌리 상태를 확인하고 시작 시점·치료 목표·관찰 계획을 함께 정하는 방법을 살펴봅니다.",
  "situation": "홍성에서 아이 교정 상담을 준비하다가 몇 년 전 앞니를 세게 부딪혔던 일이 떠올랐습니다. 지금은 잘 먹고 아프다는 말도 없어서 다 나았다고 생각했는데, 치아를 움직이면 뿌리나 신경에 다시 문제가 생길까 두렵습니다. 그때 더 오래 지켜봤어야 했는지 자책하면서도 교정 시기를 놓칠까 마음이 급해집니다.",
  "answer": "앞니를 다친 적이 있다는 이유만으로 교정을 모두 포기하거나, 오래됐으니 문제없다고 정하지는 않습니다. 어떤 손상이 있었고 어떻게 치료했는지, 지금 치아와 주변 조직이 안정적인지를 먼저 확인합니다. 그 결과에 따라 시작 시점과 움직일 범위, 관찰 방법이 달라질 수 있습니다. 상담 예약 때 과거 외상 사실을 알리고, 예전 기록을 구할 수 있는지부터 확인해 보세요.",
  "checks": [
    "언제 어느 치아를 다쳤고, 흔들림·위치 변화·파절·재식 또는 신경치료가 있었는지 알려 주세요.",
    "겉모습과 통증 여부만 보지 않고 현재 치아의 반응, 뿌리와 주변 조직을 어떻게 평가할지 묻습니다.",
    "교정 시작 조건과 경과 관찰 담당자, 문제가 생겼을 때 계획을 조정하는 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "과거 기록과 현재 평가에서 안정된 상태로 판단되는 경우",
      "option": "가능한 교정 목표와 해당 치아의 관찰 계획을 설명받고 시작 여부를 결정합니다.",
      "limit": "현재 안정적이라는 판단이 앞으로의 위험이 전혀 없다는 보장은 아닙니다."
    },
    {
      "condition": "손상의 종류나 치유 상태가 아직 분명하지 않은 경우",
      "option": "필요한 자료와 검사, 다음 평가 시점을 정하고 확인되지 않은 부분을 먼저 줄입니다.",
      "limit": "모든 아이에게 동일한 대기 기간이나 같은 검사를 적용하는 것은 아닙니다."
    },
    {
      "condition": "감염·뿌리 문제 또는 유착 등 별도 평가가 필요한 경우",
      "option": "외상 치아를 진료하는 담당자와 교정 담당자가 목표와 순서를 함께 정하도록 상담합니다.",
      "limit": "가지런하게 만드는 목표를 줄이거나 해당 치아의 이동 계획을 바꿔야 할 수도 있습니다."
    }
  ],
  "unknown": "교정 가능 여부와 시작 시점은 외상의 종류, 성장과 치유 경과, 현재 상태에 따라 달라집니다. 다친 지 몇 년이라는 정보나 사진 한 장만으로 안전성을 판정할 수 없으며, 과거 기록이 없다고 반드시 치료가 불가능한 것도 아닙니다.",
  "prepare": [
    "다친 시기와 치아 위치, 당시 치료한 치과와 기억나는 처치 내용",
    "가능하면 이전 방사선 사진·진료 기록·경과 관찰 결과와 최근 증상",
    "아이가 원하는 변화, 두려워하는 검사나 장치, 학교와 보호자의 방문 가능 일정"
  ],
  "localHeading": "홍성에서 오가는 상담은 기록 확인부터 나눠 준비하세요",
  "localAdvice": "홍성에서 외상 경험이 있는 아이의 치아교정을 상담한다면, 이전 치과의 기록을 어떤 형태로 준비하면 되는지 먼저 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 과거 외상 평가와 교정 상담을 같은 날 모두 마칠 수 있다고 가정하지 말고, 필요한 진료 범위와 자료 전달 방법을 확인해 이동과 학교 일정을 조율하세요.",
  "related": [
    {
      "title": "치아교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "다친 영구치의 고정과 관찰이 불안할 때",
      "href": "/concerns/child-loose-permanent-tooth-trauma-splint"
    },
    {
      "title": "교정 중 뿌리가 짧아졌다는 말을 들었을 때",
      "href": "/concerns/orthodontic-roots-shortened-on-xray"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 현재 제공 중인 외상 치아 관리 지침",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/ADVICE-SHEET-DESIGN-THE-TRAUMATISED-TOOTH-2024.pdf"
    },
    {
      "title": "영국 NHS · 교정 전 과거 치아 손상 알리기와 치료 관리",
      "href": "https://www.nhs.uk/tests-and-treatments/braces/"
    },
    {
      "title": "영국교정학회 BOS · 교정 치료의 설명과 동의 안내",
      "href": "https://bos.org.uk/wp-content/uploads/2025/05/CONSENT-IN-ORTHODONTICS-MAY-2025.pdf"
    }
  ],
  "updated": "2026-11-28",
  "publishedAt": "2026-11-28T09:00:00+09:00"
},
{
  "slug": "limited-front-teeth-orthodontics-bite-tradeoffs",
  "title": "앞니만 짧게 교정하면 어금니 물림은 그대로 둬도 될까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "앞니 부분교정과 남는 물림 문제",
  "concern": "오래 걸리는 전체 교정은 부담스럽지만, 앞니만 고쳤다가 씹기 불편해질까 망설여집니다",
  "description": "성인이 앞니 부분교정을 고민할 때 치료 범위와 장치 종류를 구분하고, 개선할 모습·남을 물림·가능한 대안·유지 관리까지 함께 설명받는 방법을 살펴봅니다.",
  "situation": "예산에서 직장과 가족 일정을 맞추며 교정을 알아보고 있습니다. 사진 속 겹친 앞니가 신경 쓰이지만 오랜 치료는 부담스러워 앞니만 짧게 정리하는 방법에 눈이 갑니다. 지금 어금니로는 잘 씹는데 굳이 전체를 움직여야 하는지, 앞니만 고쳤다가 물림이 달라지면 어떻게 할지 결정하기 어렵습니다.",
  "answer": "앞니의 제한된 변화를 목표로 하는 교정이 적절한 성인도 있습니다. 다만 치료하는 범위가 작다고 검사와 설명까지 줄여도 되는 것은 아닙니다. 전체 치아와 잇몸, 물림을 평가한 뒤 바뀌는 부분과 남는 문제, 다른 선택의 이익과 한계를 이해해야 합니다. 짧다는 말보다 무엇을 어디까지 개선하는 계획인지부터 확인하세요.",
  "checks": [
    "앞니에서 바꾸고 싶은 모양과 현재 씹기 불편을 나누고, 치료 범위가 어디까지인지 확인합니다.",
    "앞니가 이동한 뒤 위아래 접촉과 어금니 물림에 어떤 변화 또는 한계가 예상되는지 묻습니다.",
    "제한된 교정과 더 넓은 치료, 치료하지 않는 선택을 유지 관리와 함께 비교합니다."
  ],
  "choices": [
    {
      "condition": "전체 평가 뒤 제한된 목표가 적절하고 그 한계를 받아들일 수 있는 경우",
      "option": "개선할 부분과 그대로 남을 부분을 명확히 정한 뒤 부분교정 계획을 검토합니다.",
      "limit": "앞니 배열이 좋아지는 것과 모든 물림 문제가 해결되는 것은 같은 목표가 아닙니다."
    },
    {
      "condition": "원하는 변화가 앞니만 움직여서는 어렵거나 물림을 함께 다뤄야 하는 경우",
      "option": "더 넓은 범위의 교정에서 얻을 수 있는 점과 기간·방문 부담을 비교해 설명받습니다.",
      "limit": "전체 교정도 결과와 기간을 보장하지 않으며 본인의 우선순위와 건강 상태를 함께 봅니다."
    },
    {
      "condition": "충분히 이해하지 못했거나 지금 치료 부담을 감당하기 어려운 경우",
      "option": "필요한 구강 관리를 이어가며 결정을 미루거나 다른 의견을 구할 수 있습니다.",
      "limit": "치료를 미루는 동안에도 현재 확인된 충치·잇몸 문제 등은 별도로 관리해야 합니다."
    }
  ],
  "unknown": "적절한 교정 범위는 정면 사진이나 광고의 예상 기간으로 정할 수 없습니다. 치아 뿌리와 잇몸, 전체 물림, 필요한 이동과 환자분의 목표를 함께 평가해야 합니다. 이 글은 부분교정 또는 전체 교정 중 한쪽을 모든 분에게 권하는 안내가 아닙니다.",
  "prepare": [
    "가장 바꾸고 싶은 앞니 모습과 중요도를 정리한 질문, 기존 치과 치료 기록",
    "평소 씹을 때 불편한 위치와 치아 마모·깨짐·잇몸 증상으로 들은 설명",
    "방문 가능한 요일, 치료 중 지키기 어려운 일정, 유지 관리와 비용에서 궁금한 항목"
  ],
  "localHeading": "예산에서의 방문 부담을 치료 목표와 함께 상의하세요",
  "localAdvice": "예산에서 앞니 부분교정과 남는 물림 문제를 상담한다면 이동이 적다는 이유만으로 범위를 먼저 정하지 말고, 가능한 목표와 실제 방문 계획을 함께 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 상담·검사·치료·유지 관리 중 어떤 방문이 필요한지, 다른 진료가 필요한 경우 자료를 어떻게 공유할지 미리 문의해 일정을 준비하세요.",
  "related": [
    {
      "title": "치아교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 전후 후회와 선택 가이드",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "교정 뒤 유지장치를 오래 착용하는 부담",
      "href": "/concerns/orthodontic-retainer-how-long-lifelong-burden"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS · 제한된 범위의 성인 교정 안내",
      "href": "https://bos.org.uk/patients/treatments/orthodontics-for-adults/limited-treatment-orthodontics/"
    },
    {
      "title": "영국교정학회 BOS · 교정 치료의 설명과 동의 안내",
      "href": "https://bos.org.uk/wp-content/uploads/2025/05/CONSENT-IN-ORTHODONTICS-MAY-2025.pdf"
    },
    {
      "title": "영국 NHS Leeds · 교정 치료의 이익과 위험",
      "href": "https://www.leedsth.nhs.uk/services/orthodontic-dentistry/benefits-and-risks-of-orthodontic-dentistry/"
    },
    {
      "title": "영국 NHS · 교정 전 평가와 치료 후 유지장치",
      "href": "https://www.nhs.uk/tests-and-treatments/braces/"
    }
  ],
  "updated": "2026-11-28",
  "publishedAt": "2026-11-28T09:00:00+09:00"
},
{
  "slug": "root-canal-through-existing-crown-choice",
  "title": "신경치료를 하려면 멀쩡한 크라운도 벗겨야 하나요? 구멍만 내면 안 될까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "기존 크라운을 통한 신경치료",
  "concern": "치아를 살리려다 보철 비용까지 다시 들까 걱정돼요",
  "description": "크라운을 씌운 치아에 신경치료가 필요할 때, 보철을 통과해 접근하는 방법과 제거 후 치료하는 방법의 조건, 내부 확인의 한계와 최종 수복 계획을 비교합니다.",
  "situation": "당진에서 크라운을 씌운 치아의 신경치료를 상담하고 있습니다. 겉으로는 깨지지도 않았는데 벗겨야 할 수 있다는 말을 들으니, 구멍만 내서 치료하면 지금 보철을 지킬 수 있지 않을까 생각됩니다.",
  "answer": "기존 크라운의 맞음새와 상태가 적절하고 근관에 안전하게 접근할 수 있다면 보철을 통해 치료하는 방법을 검토할 수 있습니다. 반대로 충치·누출이나 내부 받침의 상태를 확인해야 한다면 제거가 필요할 수 있습니다. 구멍을 낸다는 사실만으로 재사용이 보장되지는 않으며, 치료 후 치아를 어떻게 밀폐하고 보호할지도 함께 정해야 합니다.",
  "checks": [
    "현재 신경치료가 필요한 근거와 처음 치료인지 재치료인지를 확인합니다.",
    "크라운 가장자리·균열·내부 수복물과 남은 치아 중 확인된 부분과 가려진 부분을 나눕니다.",
    "보철을 유지하다 제거로 바꿀 조건, 임시 보호와 최종 수복을 담당할 곳을 묻습니다."
  ],
  "choices": [
    {
      "condition": "보철 상태가 적절하고 내부에 안전하게 접근할 수 있다면",
      "option": "크라운을 통과하는 접근과 치료 후 개구부 수복 가능성을 검토합니다.",
      "limit": "도재의 깨짐·균열이나 추가로 확인되는 문제 때문에 교체가 필요해질 수 있습니다."
    },
    {
      "condition": "변연 결함이나 내부 상태를 확인·치료할 필요가 있다면",
      "option": "기존 보철을 제거한 뒤 남은 치아와 수복 가능성을 평가합니다.",
      "limit": "손상 없이 벗겨 다시 쓰는 결과를 미리 보장할 수 없습니다."
    },
    {
      "condition": "기둥이나 접근 방향 때문에 난도가 높다면",
      "option": "기록과 검사 결과를 바탕으로 근관치료 진료 경험과 의뢰 필요성을 상담합니다.",
      "limit": "보철을 남기는 목표만으로 안전한 접근이나 필요한 평가를 생략하지 않습니다."
    }
  ],
  "unknown": "보철의 겉모습이나 제작 연도만으로 관통 치료의 적합성, 재사용 여부, 남은 치아의 예후를 정할 수 없습니다. 제거 또는 내부 접근 후에야 확인되는 소견이 있어 계획이 바뀔 수 있습니다.",
  "prepare": [
    "크라운 제작 시기와 이전 신경치료·기둥 사용 여부, 보유한 영상·치료 자료",
    "통증이 시작된 때, 씹을 때와 가만히 있을 때의 차이, 최근 보철 움직임",
    "보철을 유지하고 싶은 이유, 추가 비용과 당진에서 가능한 방문 일정"
  ],
  "localHeading": "당진에서 근관치료와 보철치료를 이어가려면",
  "localAdvice": "당진에서 기존 크라운을 통한 신경치료를 상담할 때는 첫 검사뿐 아니라 임시 수복 점검과 최종 보철 결정까지 방문을 나누어 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 치과와 치료를 나누는 경우 어느 곳이 마지막 밀폐·수복을 맡는지 확인하고 자료 전달 방법을 정해 주세요.",
  "related": [
    {
      "title": "신경치료 진료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "크라운 치료를 결정하기 전에 확인할 점",
      "href": "/guide/regret/crown"
    },
    {
      "title": "크라운 아래 재충치가 의심될 때",
      "href": "/concerns/crown-recurrent-decay-under-margin"
    },
    {
      "title": "신경치료한 치아가 몇 년 뒤 아플 때",
      "href": "/concerns/root-canal-pain-years-later"
    }
  ],
  "sources": [
    {
      "title": "영국근관치료학회 BES — 기존 보철을 통한 재접근과 제거 기준",
      "href": "https://britishendodonticsociety.org.uk/_userfiles/pages/files/a4_bes_guidelines_2022_hyperlinked_final.pdf"
    },
    {
      "title": "Leeds NHS — 신경치료 접근·기존 크라운 위험·최종 수복",
      "href": "https://www.leedsth.nhs.uk/patients/resources/understanding-your-endodontic-root-canal-treatment/"
    },
    {
      "title": "미국근관치료학회 AAE — 재신경치료와 밀폐·보호 수복",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/"
    }
  ],
  "updated": "2026-11-29",
  "publishedAt": "2026-11-29T09:00:00+09:00"
},
{
  "slug": "myasthenia-gravis-dental-fatigue-planning",
  "title": "중증근무력증 때문에 입을 오래 못 벌려요. 치과 치료를 한 번에 받아도 될까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "중증근무력증 환자의 치과 치료",
  "concern": "진료 도중 턱에 힘이 빠지거나 삼키기 어려워질까 걱정돼요",
  "description": "중증근무력증으로 씹기·입 벌리기·삼키기가 쉽게 지칠 때, 긴 치과 진료를 나누는 방법과 복약 정보 공유, 진료 환경 선택, 새 호흡·삼킴 악화 시 대응을 정리합니다.",
  "situation": "서산에서 치과 방문을 준비하는데 중증근무력증 때문에 오래 씹거나 입을 벌리고 있으면 힘이 빠집니다. 자주 왕복하기 어려워 한 번에 치료하고 싶지만, 진료 중 물을 삼키거나 숨 쉬는 것이 힘들어질까 걱정됩니다.",
  "answer": "치과 치료를 한 번에 끝낼지보다 현재 근력과 삼킴·호흡 상태에 맞는 진료 길이와 환경을 먼저 정합니다. 짧게 나누고 쉬는 방법을 검토할 수 있지만, 최근 증상이 악화되거나 목·호흡 근육의 약화가 크다면 주치의 협의와 병원 진료 환경이 필요할 수 있습니다. 복약은 임의로 조정하지 않고 의료진이 함께 확인합니다.",
  "checks": [
    "평소 피로와 비교해 씹기·말하기·삼키기·호흡에 새로 달라진 점이 있는지 알립니다.",
    "현재 약 이름·용량·복용 시간과 최근 변경, 과거 호흡 문제로 치료받은 이력을 공유합니다.",
    "진료를 멈출 신호, 쉬는 방식과 자세, 필요 시 의뢰할 곳을 시작 전에 정합니다."
  ],
  "choices": [
    {
      "condition": "증상이 안정적이고 필요한 처치를 감당할 수 있다면",
      "option": "담당 치과와 짧은 진료·휴식·개인에게 편한 시간대를 계획합니다.",
      "limit": "아침에 상태가 좋은 편이라는 일반 설명이 모든 환자분의 시간표에 그대로 맞지는 않습니다."
    },
    {
      "condition": "최근 악화나 뚜렷한 삼킴·호흡 근육 약화가 있다면",
      "option": "주치의와 상태를 확인하고 필요한 지원이 가능한 진료 환경을 검토합니다.",
      "limit": "의뢰 여부는 진단명 하나가 아니라 현재 기능과 예정된 치료를 함께 보고 판단합니다."
    },
    {
      "condition": "심한 호흡 또는 삼킴 곤란이 악화되고 있다면",
      "option": "예정된 치과 치료보다 응급 평가를 우선하고 119 등 응급 도움을 받습니다.",
      "limit": "단순히 턱이 지친 것으로 여기며 쉬거나 다음 예약까지 기다리는 상황과 구분해야 합니다."
    }
  ],
  "unknown": "온라인 설명이나 지난번 진료를 잘 마쳤다는 사실만으로 이번 치료 시간, 약 선택, 진정치료 가능 여부를 정할 수 없습니다. 개인별 증상 변동과 현재 처방, 예정된 처치에 따라 계획이 달라집니다.",
  "prepare": [
    "중증근무력증 담당 진료과와 연락 경로, 최근 진료 내용과 복용 약 목록",
    "상대적으로 덜 지치는 시간, 씹기·말하기가 달라지는 양상과 휴식 후 변화",
    "최근 삼킴·호흡 악화 여부, 서산에서 가능한 방문 횟수와 이동 지원"
  ],
  "localHeading": "서산에서 오기 전에 치료 길이와 진료 환경을 먼저 확인하세요",
  "localAdvice": "서산에서 중증근무력증 환자의 치과 치료를 문의할 때는 장거리 이동을 줄이고 싶은 사정과 입을 오래 벌리기 어려운 상태를 함께 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 필요한 처치와 현재 건강 상태를 먼저 확인하고, 협의 자료나 다른 진료 환경이 필요한지는 방문 전에 상담하세요.",
  "related": [
    {
      "title": "진정치료를 결정하기 전 확인할 점",
      "href": "/guide/regret/sedation"
    },
    {
      "title": "신경치료 과정과 진료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "장기간 스테로이드를 복용하며 치과 치료를 준비할 때",
      "href": "/concerns/long-term-steroids-dental-extraction-medication-plan"
    }
  ],
  "sources": [
    {
      "title": "미국중증근무력증재단 MGFA — 치과 진료 시간·근력·진료 환경",
      "href": "https://myasthenia.org/wp-content/uploads/2024/09/MGFA-brochure-Dental.pdf"
    },
    {
      "title": "온타리오 치과위생사 규제기관 CDHO — 삼킴·호흡 평가와 진료 조정",
      "href": "https://cdho.org/factsheets/myasthenia-gravis/"
    },
    {
      "title": "영국 NHS — 중증근무력증 증상과 응급 도움을 받을 기준",
      "href": "https://www.nhs.uk/conditions/myasthenia-gravis/symptoms/"
    },
    {
      "title": "미국중증근무력증재단 MGFA — 새 약을 처방할 때 확인할 주의사항",
      "href": "https://myasthenia.org/living-with-mg/mg-emergency-preparedness/cautionary-drugs/"
    }
  ],
  "updated": "2026-11-29",
  "publishedAt": "2026-11-29T09:00:00+09:00"
},
{
  "slug": "child-blue-gum-eruption-cyst-observation",
  "title": "아이 이가 날 자리에 파란 물혹이 보여요. 터뜨리거나 잘라야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "아이 맹출낭종 의심 부위의 관찰과 처치",
  "concern": "잇몸이 파랗게 부풀어 보여 피가 고인 건지, 이를 막고 있는 건지 겁이 납니다",
  "description": "이가 나올 자리에 파란 물혹처럼 보이는 변화가 생겼을 때, 맹출낭종을 사진만으로 단정하지 않고 진찰·관찰·처치 필요성을 확인하는 방법과 다시 연락할 기준을 살펴봅니다.",
  "situation": "천안에서 아이 양치를 도와주다가 이가 날 자리의 잇몸이 파랗고 볼록해진 것을 봤습니다. 아이는 괜찮다는데 피가 고인 것 같아 자꾸 입을 들여다보게 됩니다. 이를 막고 있는 물집이라면 터뜨려야 하는지, 치과에서 자른다고 하면 어린아이가 얼마나 무서울지 생각이 많아집니다.",
  "answer": "이가 나오는 자리에는 맹출낭종 또는 맹출혈종이라 부르는 변화가 생길 수 있고, 치아가 나오면서 저절로 가라앉는 경우가 많습니다. 하지만 파랗다는 이유만으로 같은 상태라고 판단할 수는 없습니다. 위치와 경과, 통증·식사 불편을 진찰로 확인한 뒤 관찰할지 처치할지 정합니다. 집에서 바늘로 찌르거나 눌러 터뜨리지 말고, 보인 시점과 변화를 기록해 상담하세요.",
  "checks": [
    "어느 자리에 언제부터 보였는지, 크기와 색이 달라졌는지, 치아가 일부 보이는지 알려 주세요.",
    "평소처럼 먹고 마시는지와 통증·열·얼굴 부기 등 다른 변화가 있는지 함께 확인합니다.",
    "관찰한다면 언제 다시 확인하고 어떤 변화가 생길 때 먼저 연락할지 구체적으로 묻습니다."
  ],
  "choices": [
    {
      "condition": "진찰에서 맹출 과정의 변화로 판단되고 불편이 크지 않은 경우",
      "option": "치아가 나오는 과정과 부위의 변화를 정해진 계획에 따라 관찰합니다.",
      "limit": "관찰은 보호자가 색만 보고 진단한 뒤 계속 기다리는 것과 다릅니다."
    },
    {
      "condition": "계속 커지거나 씹기 불편하고 호전되지 않는 경우",
      "option": "다시 진찰받아 관찰을 이어갈지, 치과에서 덮인 부위를 열어 주는 처치가 필요한지 상담합니다.",
      "limit": "처치 필요성과 방법은 상태와 아이의 협조·불안을 함께 평가해 정합니다."
    },
    {
      "condition": "심한 통증·열·퍼지는 부기 또는 먹고 마시기 어려움이 동반되는 경우",
      "option": "단순한 이앓이로 넘기지 말고 치과나 소아 진료기관에 신속히 연락해 평가받습니다.",
      "limit": "맹출낭종 설명만으로 감염이나 다른 원인을 배제할 수 없습니다."
    }
  ],
  "unknown": "이 글만으로 아이의 파란 부위가 맹출낭종인지, 피가 고인 것인지, 다른 병변인지 구분할 수 없습니다. 저절로 사라질 날짜나 치아가 나올 시점을 약속할 수 없으며, 검사와 처치의 범위는 실제 진찰 결과에 따라 달라집니다.",
  "prepare": [
    "처음 본 날짜, 변화가 잘 보이는 사진과 어느 치아 부위인지에 대한 메모",
    "식사·수분 섭취·수면의 변화, 통증이나 열이 있었던 시점",
    "최근 부딪히거나 깨문 기억, 사용한 약이나 잇몸 제품, 아이가 두려워하는 점"
  ],
  "localHeading": "천안에서 상담할 때 관찰의 다음 단계까지 확인하세요",
  "localAdvice": "천안에서 아이 맹출낭종 의심 부위의 관찰과 처치를 상담한다면, 예약할 때 파란 잇몸 부위와 통증·식사 상태를 함께 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 방문 당일 바로 처치한다고 예상하기보다 우선 진찰할 내용과 준비 자료를 확인하고, 관찰을 권유받으면 다음 확인 날짜와 연락할 변화를 정리하세요.",
  "related": [
    {
      "title": "소아치과 치료 전 확인할 점",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "유치가 빠진 뒤 영구 앞니가 나오지 않을 때",
      "href": "/concerns/permanent-front-tooth-not-coming-after-baby-tooth"
    },
    {
      "title": "입술 안쪽에 반복되는 물집이 있을 때",
      "href": "/concerns/recurrent-blister-inside-lower-lip"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 소아 구강병변과 맹출낭종, 2025 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_oralpathology.pdf"
    },
    {
      "title": "호주 빅토리아주 보건부 · 어린이 맹출낭종과 상담 기준",
      "href": "https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/oral-conditions-young-children"
    },
    {
      "title": "영국 NHS · 아이의 수분 섭취 감소와 탈수 신호",
      "href": "https://www.nhs.uk/conditions/dehydration/"
    }
  ],
  "updated": "2026-11-29",
  "publishedAt": "2026-11-29T09:00:00+09:00"
},
{
  "slug": "child-recurrent-parotid-swelling-antibiotics",
  "title": "아이 귀밑이 자꾸 붓는데, 그때마다 항생제를 먹어야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "아이의 반복 귀밑 부종과 항생제 사용 판단",
  "concern": "약을 먹으면 가라앉다가 다시 붓습니다. 반복해서 먹이는 것도, 안 먹이는 것도 걱정입니다",
  "description": "아이 귀밑이 반복해서 부을 때 소아 재발성 이하선염을 포함한 원인을 확인하고, 항생제가 필요한 상황과 현재 증상에 따른 재평가·협진·생활 관리 계획을 구분합니다.",
  "situation": "아산에서 아이를 돌보며 귀밑이 붓는 일이 여러 번 반복되면 이번에도 약부터 받아야 할지 망설여집니다. 지난번 약을 먹고 나아졌는데 다시 부으면 치료가 덜 된 것 같고, 항생제를 자주 먹이는 것이 걱정됩니다. 학교에 보내도 될지, 또 먼 진료를 다녀야 할지 함께 고민하게 됩니다.",
  "answer": "귀밑이 반복해서 붓는다고 매번 세균 감염인 것도, 항생제가 언제나 불필요한 것도 아닙니다. 소아 재발성 이하선염은 여러 가능성 중 하나이며 치아·침샘·감염 등 원인을 구분하는 평가가 먼저입니다. 이전 처방의 유무만 따지기보다 이번에 감염을 의심하는 근거, 약의 목적과 다시 진찰할 조건을 물어보세요.",
  "checks": [
    "지난 부종의 날짜와 부위, 열·통증·식사 불편, 완전히 가라앉은 기간을 함께 정리합니다.",
    "현재 마시고 삼킬 수 있는지와 전신 상태를 먼저 알리고, 이전과 다른 양상이 있는지 확인합니다.",
    "항생제를 쓴다면 어떤 감염을 의심하는지, 쓰지 않는다면 무엇을 관찰하고 언제 다시 볼지 묻습니다."
  ],
  "choices": [
    {
      "condition": "반복되지만 원인이 아직 정리되지 않은 경우",
      "option": "소아청소년과·이비인후과 평가와 필요한 구강 검사를 연결해 반복 부종의 원인을 살핍니다.",
      "limit": "겉으로 보이는 위치나 인터넷 설명만으로 소아 재발성 이하선염이라고 확정할 수 없습니다."
    },
    {
      "condition": "이번 진찰에서 세균 감염을 의심하는 소견이 있는 경우",
      "option": "아이의 상태에 맞는 항생제 필요성과 치료 장소·추적 계획을 설명받습니다.",
      "limit": "이전 약을 임의로 다시 먹이거나 처방받은 약을 스스로 중단하지 않습니다."
    },
    {
      "condition": "진단 후 보존적 관리 중에도 생활에 지장을 줄 만큼 반복되는 경우",
      "option": "재발 빈도와 불편을 기록해 전문 진료에서 치료 계획을 다시 논의합니다.",
      "limit": "재발 횟수 하나만으로 내시경이나 수술이 꼭 필요하다고 정하지 않습니다."
    }
  ],
  "unknown": "이 글로 아이의 부종 원인이나 항생제 필요 여부를 결정할 수 없습니다. 약을 먹고 호전됐다는 사실만으로 세균 감염을 확정하거나, 다시 부었다는 사실만으로 이전 처방이 잘못됐다고 결론내릴 수 없습니다. 진단과 경과에 따라 담당 진료과와 검사 범위가 달라집니다.",
  "prepare": [
    "좌우 어느 쪽이 언제 부었는지, 회복과 재발 사이에 증상이 남았는지 정리한 기록",
    "기존 진단명·검사 결과·처방전과 약을 먹은 기간, 복용 중 불편했던 점",
    "먹고 마시기와 등교에 미친 영향, 최근 발열·주변 감염 접촉·예방접종 관련 정보"
  ],
  "localHeading": "아산에서 이동하기 전, 이번 진료에서 확인할 범위를 정하세요",
  "localAdvice": "아산에서 아이의 반복 귀밑 부종과 항생제 사용 판단을 상담하려면 현재 열과 식사·수분 섭취 상태를 먼저 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 구강·치아와 관련된 확인 범위와 소아청소년과·이비인후과 평가가 필요한 부분을 나누어 상담하고, 이전 결과를 공유할 수 있는지 문의하면 진료 간 설명을 연결하는 데 도움이 됩니다.",
  "related": [
    {
      "title": "구강내과 진료 범위 이해하기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "소아치과 치료 전 확인할 점",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "식사 때 턱밑이 붓는 증상을 구분해서 설명하기",
      "href": "/concerns/swelling-under-jaw-during-meals"
    }
  ],
  "sources": [
    {
      "title": "미국 필라델피아 어린이병원 CHOP · 소아 재발성 이하선염 평가와 치료",
      "href": "https://www.chop.edu/conditions-diseases/juvenile-recurrent-parotitis"
    },
    {
      "title": "스페인소아과학회 AEP·소아감염학회 SEIP · 급성 및 재발성 이하선염 진료 지침",
      "href": "https://static.aeped.es/protocolos_seip_2023_a4f9699c5e.pdf"
    },
    {
      "title": "영국 NHS Royal Devon · UK-PAS 소아 항생제 지침의 이하선염 항목",
      "href": "https://www.royaldevon.nhs.uk/media/mcjdb4om/antimicrobial-paediatric-summary-ukpas.pdf"
    },
    {
      "title": "영국 NHS · 볼거리 의심 증상과 방문 전 연락",
      "href": "https://www.nhs.uk/conditions/mumps/"
    },
    {
      "title": "영국 NHS · 소아 탈수와 긴급 평가가 필요한 신호",
      "href": "https://www.nhs.uk/conditions/dehydration/"
    },
    {
      "title": "미국 CDC · 항생제 처방 준수와 남은 약 재사용 금지",
      "href": "https://www.cdc.gov/antibiotic-use/about/index.html"
    }
  ],
  "updated": "2026-11-29",
  "publishedAt": "2026-11-29T09:00:00+09:00"
},
{
  "slug": "implant-crown-screw-or-cement-retention",
  "title": "임플란트 치아를 나사로 고정할까요, 접착제로 붙일까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "임플란트 보철의 나사·시멘트 유지 방식",
  "concern": "잘못 고르면 나중에 수리할 때 다시 큰 치료를 받을까 걱정돼요",
  "description": "새 임플란트 크라운을 만들 때 나사 유지와 시멘트 유지의 차이, 분리·수리 가능성과 잔여 시멘트 관리, 구멍 위치·잇몸·청소 조건을 함께 비교합니다.",
  "situation": "홍성에서 임플란트 보철을 상담하며 나사로 연결하는 방법과 시멘트로 붙이는 방법이 있다는 설명을 들었습니다. 나사는 풀릴까 걱정되고, 붙이면 나중에 고칠 때 치아를 깨야 할까 불안해 어느 쪽이 오래갈지 모르겠습니다.",
  "answer": "두 방식은 뼈에 심은 몸체 위의 보철을 유지하는 방법입니다. 분리해 점검하기 쉬운지, 나사 구멍이 어디로 나오는지, 접착 후 남은 시멘트를 관리할 수 있는지 등을 함께 봅니다. 나사 유지 방식의 관리상 이점이 있지만 모든 위치에서 같은 선택을 할 수는 없고, 방식 하나로 수명이나 합병증을 보장하지 않습니다.",
  "checks": [
    "지금 비교하는 것이 몸체 식립이 아니라 위에 연결할 크라운의 유지 방식인지 확인합니다.",
    "나사 구멍 위치와 맞물림, 보철 가장자리의 깊이와 청소 가능성을 설명받습니다.",
    "수리할 때 보철을 어떻게 분리하며, 최종 장착 뒤 어떤 점검이 필요한지 묻습니다."
  ],
  "choices": [
    {
      "condition": "나사 접근 위치와 보철 설계가 적절하다면",
      "option": "분리·조정·수리를 고려해 나사 유지 방식을 검토합니다.",
      "limit": "나사 풀림이나 보철 재료의 깨짐 등 기술적 문제가 전혀 없어지는 것은 아닙니다."
    },
    {
      "condition": "나사 구멍이 외관이나 보철 형태에 불리하게 놓인다면",
      "option": "시멘트 유지 등 가능한 설계를 비교하고 접착 경계와 남은 재료 관리 방법을 확인합니다.",
      "limit": "겉으로 구멍이 없다는 장점만 보고 잇몸 아래 관리와 추후 분리의 어려움을 빼놓지 않습니다."
    },
    {
      "condition": "이미 잘 쓰는 보철의 방식이 걱정된다면",
      "option": "현재 상태와 점검 필요성을 확인한 뒤 변경할 이유가 있는지 상담합니다.",
      "limit": "인터넷에서 다른 방식이 좋다고 봤다는 이유만으로 멀쩡한 보철을 예방적으로 바꾸지 않습니다."
    }
  ],
  "unknown": "사진이나 제품 이름만으로 본인에게 적합한 고정 방식을 정할 수 없습니다. 심은 방향과 주변 공간, 잇몸과 보철 설계에 따라 가능한 선택이 달라지고, 총비용과 수리 범위도 개인 계획을 확인해야 합니다.",
  "prepare": [
    "수술·보철 치료 기록과 알고 있는 임플란트 제품 정보",
    "보이는 구멍이나 색, 수리 때의 부담 등 가장 걱정되는 항목",
    "홍성에서 점검하러 올 수 있는 일정과 보철 장착 이후 관리 질문"
  ],
  "localHeading": "홍성에서 보철을 결정한다면 수리와 점검 경로도 함께 물어보세요",
  "localAdvice": "홍성에서 임플란트 보철의 나사·시멘트 유지 방식을 상담할 때는 처음 만드는 과정뿐 아니라 이후 점검과 수리 방법까지 비교해 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 이전에 심은 임플란트라면 보유 기록을 먼저 전달하고, 첫 방문에 확인할 범위와 부품 준비 여부를 문의하세요.",
  "related": [
    {
      "title": "임플란트 치료 과정과 선택 기준",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 치료 전 확인할 고민",
      "href": "/guide/regret/implant"
    },
    {
      "title": "이미 나사가 반복해서 풀리는 경우",
      "href": "/concerns/repeated-implant-screw-loosening"
    },
    {
      "title": "임플란트 보철 모서리가 깨졌다면",
      "href": "/concerns/implant-crown-chipped-without-loosening"
    }
  ],
  "sources": [
    {
      "title": "국제임플란트학회 ITI — 나사·시멘트 유지 보철의 선택 기준, 2013 합의",
      "href": "https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/clinical-performance-of-screw-versus-cement-retained-implant-supported-fixed-reconstructions/1306"
    },
    {
      "title": "미국치주학회 AAP — 2024 합의의 임상 적용, 2025 보철 유지·점검 도표",
      "href": "https://www.perio.org/wp-content/uploads/2025/11/AAP_FlowCharts_1030.pdf"
    },
    {
      "title": "국제임플란트학회 ITI — 임플란트 주변 건강을 위한 보철 설계, 2026-11-24",
      "href": "https://blog.iti.org/clinical-insights/restorative-considerations-for-maintaining-peri-implant-health/"
    },
    {
      "title": "Leeds NHS — 고정식 임플란트 크라운·브리지와 장기 관리",
      "href": "https://www.leedsth.nhs.uk/patients/resources/dental-implants/"
    }
  ],
  "updated": "2026-11-30",
  "publishedAt": "2026-11-30T09:00:00+09:00"
},
{
  "slug": "buried-implant-second-stage-uncovering",
  "title": "임플란트를 심었는데 잇몸을 다시 열어야 한대요. 수술이 덜 끝난 건가요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "임플란트 2단계 노출 수술",
  "concern": "아문 잇몸을 다시 건드리면 처음부터 회복해야 할까 두려워요",
  "description": "잇몸 아래 덮어 둔 임플란트를 노출하는 계획된 2단계 처치가 재식립과 어떻게 다른지, 치유 확인과 치유용 부품·보철 연결, 추가 방문을 준비할 질문을 정리합니다.",
  "situation": "예산에서 임플란트를 심고 잇몸이 아물기를 기다렸습니다. 이제 치아만 끼우면 되는 줄 알았는데 잇몸을 다시 열어야 한다고 하니, 심은 것이 잘 붙지 않았거나 처음 수술이 덜 끝난 것은 아닌지 걱정됩니다.",
  "answer": "잇몸으로 덮어 두고 치유하는 2단계 계획에서는 나중에 위쪽을 노출해 치유용 부품을 연결하는 처치가 예정될 수 있습니다. 그 자체가 몸체를 빼고 다시 심는 수술이나 실패를 뜻하지는 않습니다. 다만 현재 치유 상태와 실제로 하려는 처치, 이후 보철 일정을 확인해야 하며 모든 재수술을 정상 과정으로 단정하지 않습니다.",
  "checks": [
    "이번 처치가 계획된 노출인지, 발견된 문제를 해결하는 다른 수술인지 확인합니다.",
    "처음 식립 때 잇몸으로 덮은 이유와 지금까지의 치유 평가를 설명받습니다.",
    "노출 뒤 연결할 부품, 임시 치아 사용과 최종 보철까지 남은 단계를 나누어 묻습니다."
  ],
  "choices": [
    {
      "condition": "처음부터 덮어 치유한 뒤 노출하기로 계획했다면",
      "option": "현재 상태를 확인하고 치유용 부품을 연결하는 다음 단계를 상담합니다.",
      "limit": "잇몸을 여는 날 곧바로 최종 치아까지 완성된다고 보장할 수 없습니다."
    },
    {
      "condition": "상태를 더 확인하거나 치유를 기다릴 필요가 있다면",
      "option": "무엇을 지켜볼지와 다음 평가 시점, 그동안의 임시 관리를 정합니다.",
      "limit": "안 아프다는 느낌이나 달력상 경과 기간만으로 보철 연결 준비가 끝났다고 판단하지 않습니다."
    },
    {
      "condition": "염증 등 새로운 문제 때문에 수술을 권유받았다면",
      "option": "계획된 2단계와 구분해 확인된 소견, 필요한 처치와 대안을 설명받습니다.",
      "limit": "다시 연다는 표현만으로 실패라고 단정하지도, 모든 상황이 단순 노출이라고 안심하지도 않습니다."
    }
  ],
  "unknown": "잇몸 표면이나 통증 유무만으로 뼈 안의 치유 상태를 알 수 없습니다. 노출 범위와 이후 회복, 보철 제작 시점은 검사와 개인별 계획에 따라 달라지므로 정확한 기간이나 방문 횟수는 진료팀에 확인해야 합니다.",
  "prepare": [
    "임플란트를 심은 날짜와 치료계획서, 뼈이식 등 함께 받은 처치 내용",
    "치유 중 불편의 변화와 임시 보철 사용 여부, 현재 복용약 정보",
    "추가 방문이 어려운 날짜와 최종 치아가 필요한 생활 일정"
  ],
  "localHeading": "예산에서 두 번째 처치를 준비한다면 그다음 보철 일정도 확인하세요",
  "localAdvice": "예산에서 임플란트 2단계 노출 수술을 준비할 때는 그날 하는 처치와 이후 점검·보철 제작 방문을 나누어 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 다른 곳에서 심은 임플란트라면 기존 기록과 계획을 전달하고, 처음 방문에 판단할 범위와 필요한 자료를 미리 확인해 주세요.",
  "related": [
    {
      "title": "임플란트 치료 과정과 선택 기준",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 치료 전후 확인할 고민",
      "href": "/guide/regret/implant"
    },
    {
      "title": "치유용 작은 부품이 빠진 상황이라면",
      "href": "/concerns/implant-healing-abutment-fell-out"
    },
    {
      "title": "임시 틀니가 수술 부위를 누른다면",
      "href": "/concerns/temporary-denture-pressing-implant-surgery-site"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회연맹 EFP — 1단계·2단계 임플란트와 치유용 부품 연결",
      "href": "https://www.efp.org/for-patients/dental-implants/dental-implants-explained/"
    },
    {
      "title": "Leeds NHS — 잇몸 아래 임플란트의 노출과 보철 준비 단계",
      "href": "https://www.leedsth.nhs.uk/patients/resources/dental-implants/"
    },
    {
      "title": "Cambridge University Hospitals NHS — 두 단계 수술과 보철 단계의 구분",
      "href": "https://www.cuh.nhs.uk/patient-information/dental-implants-in-restorative-dentistry/"
    },
    {
      "title": "Guy’s and St Thomas’ NHS — 매몰된 임플란트의 후속 처치와 보철 방문",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/dental-implants/having-dental-implant"
    },
    {
      "title": "Guy’s and St Thomas’ NHS — 수술 뒤 개별 관리와 후속 점검",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/dental-implants/after-having-dental-implant"
    }
  ],
  "updated": "2026-11-30",
  "publishedAt": "2026-11-30T09:00:00+09:00"
},
{
  "slug": "child-facemask-underbite-future-surgery-worry",
  "title": "아이 얼굴에 거는 교정장치를 쓰면, 나중에 턱 수술은 안 해도 될까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "아이 페이스마스크 교정과 향후 턱 수술의 불확실성",
  "concern": "아이가 장치를 힘들어할까 걱정되는데, 지금 해도 나중에 수술할 수 있다는 말이 막막합니다",
  "description": "위턱을 앞으로 당기는 페이스마스크를 권유받았을 때, 지금의 교정 목표와 남은 성장의 불확실성을 나누어 이해하고 아이의 생활·착용 부담과 후속 평가 계획을 상담하는 방법을 살펴봅니다.",
  "situation": "당진에서 아이 교정 상담을 받고 얼굴 바깥에 거는 페이스마스크를 권유받았습니다. 아이는 사진을 보자마자 싫다고 하고, 보호자는 지금 고생하면 나중에 턱 수술을 피할 수 있는지부터 묻게 됩니다. 그런데 성장에 따라 수술이 필요할 수도 있다는 말을 들으니 아이를 설득할 이유마저 흔들립니다.",
  "answer": "페이스마스크는 적절한 성장기 아이에서 위턱과 위쪽 치아를 앞으로 유도하는 교정장치입니다. 현재의 물림과 턱 관계를 개선하려는 목표가 있지만, 이후 성장과 최종 치료까지 모두 보장하는 장치는 아닙니다. 왜 우리 아이에게 제안했는지, 이번 단계에서 무엇을 확인할지, 착용을 어려워하면 어떻게 도울지와 성장 후 다시 판단할 문제를 함께 설명받으세요.",
  "checks": [
    "위턱의 위치, 아래턱의 성장, 치아의 기울기 중 어떤 문제를 이번 장치로 다루려는지 확인합니다.",
    "아이에게 정해진 착용 방법과 시간, 불편할 때 연락할 기준을 실제 장치를 보며 배웁니다.",
    "이번 단계의 종료 기준과 이후 성장 관찰, 추가 교정이나 수술을 다시 논의할 조건을 묻습니다."
  ],
  "choices": [
    {
      "condition": "위턱을 앞으로 유도할 필요가 있고 현재 성장 단계에 적절하다고 판단한 경우",
      "option": "페이스마스크로 기대하는 변화를 정하고 아이가 실천할 수 있는 착용 계획을 함께 세웁니다.",
      "limit": "이번 단계의 개선이 성장 종료 뒤 수술을 피한다는 확약은 아닙니다."
    },
    {
      "condition": "장치의 모양이나 피부 압박 때문에 아이가 착용을 힘들어하는 경우",
      "option": "어떤 시간과 상황에서 어려운지 알려 착용 설명과 장치 상태를 다시 확인합니다.",
      "limit": "보호자가 힘이나 고무줄을 바꾸거나 무리하게 오래 쓰게 하는 방법으로 해결하지 않습니다."
    },
    {
      "condition": "현재 장치의 이득과 부담이 명확하지 않거나 다른 계획을 제안받은 경우",
      "option": "관찰이나 다른 치료와 비교해 지금의 목표, 기다릴 때의 한계, 재평가 시점을 질문합니다.",
      "limit": "모든 앞니 반대물림에 같은 장치와 같은 시기가 적합한 것은 아닙니다."
    }
  ],
  "unknown": "사진이나 나이만으로 페이스마스크의 적합성, 필요한 착용 기간, 성장이 끝난 뒤 수술 여부를 정할 수 없습니다. 얼굴과 물림의 검사 기록, 성장 양상, 치료 반응을 함께 봐야 하며 이 글은 개별 장치의 착용 지시를 대신하지 않습니다.",
  "prepare": [
    "기존 교정 상담 내용과 촬영 자료, 장치 이름과 안내받은 사용법",
    "아이의 학교·돌봄·수면 일정과 장치에서 가장 부담스러워하는 점",
    "지금 기대하는 변화와 나중 수술 가능성에 대해 가족이 각각 궁금한 질문"
  ],
  "localHeading": "당진에서 오가는 치료라면 착용 점검과 성장 관찰을 나누어 준비하세요",
  "localAdvice": "당진에서 아이 페이스마스크 교정과 향후 턱 수술의 불확실성을 상담한다면, 아이가 장치 사용을 어떻게 받아들이는지와 통원 가능한 일정을 함께 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 방문할 때 장치와 안내문을 가져갈 필요, 문제가 생겼을 때 먼저 연락할 방법, 성장 관찰의 다음 시점을 확인하면 이동 부담 속에서도 계획을 이어가는 데 도움이 됩니다.",
  "related": [
    {
      "title": "교정 치료를 결정하기 전 살펴볼 점",
      "href": "/guide/orthodontics"
    },
    {
      "title": "아이 앞니가 거꾸로 물릴 때 처음 확인할 내용",
      "href": "/concerns/child-front-crossbite-wait-for-permanent-teeth"
    },
    {
      "title": "소아치과 진료와 치료 준비",
      "href": "/guide/inside-out/pediatric"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 성장기 물림 관리와 III급 부정교합, 2024 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition25.pdf"
    },
    {
      "title": "영국교정학회 BOS · 페이스마스크의 사용과 안전 안내",
      "href": "https://bos.org.uk/wp-content/uploads/2022/03/British-Orthodontic-Society-ProtractionHeadgearMarch2019.pdf"
    },
    {
      "title": "미국 Nationwide Children’s Hospital · 헤드기어와 페이스마스크 설명",
      "href": "https://www.nationwidechildrens.org/family-resources-education/700childrens/2025/12/what-are-headgear-and-facemasks-in-orthodontics"
    }
  ],
  "updated": "2026-11-30",
  "publishedAt": "2026-11-30T09:00:00+09:00"
},
{
  "slug": "oral-papilloma-hpv-cancer-partner-worry",
  "title": "입안 혹이 유두종이라는데, HPV 때문이면 암이나 전염을 걱정해야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "구강 유두종 진단 뒤 HPV와 암·전파에 대한 불안",
  "concern": "양성이라는 말을 들었는데 HPV를 검색하고 나니 암 걱정과 가까운 사람에 대한 미안함이 커졌습니다",
  "description": "입안 유두종이라는 설명을 들은 뒤 조직검사 결과와 실제 HPV 검사를 구분하고, 양성 병변·HPV 관련 암·전파에 대한 걱정을 확인 가능한 질문으로 나누는 방법을 살펴봅니다.",
  "situation": "서산에서 지내며 입안의 작은 혹을 진찰받고 유두종이라는 설명을 들었습니다. 크게 걱정할 상태가 아니라고 했지만 HPV와 관련될 수 있다는 검색 결과를 본 뒤부터 잠이 오지 않습니다. 암이 되는 것은 아닌지, 가까운 사람에게 옮겼을지, 이 이야기를 꺼냈다가 서로 의심하게 될지 걱정이 이어집니다.",
  "answer": "구강 유두종은 양성 병변을 가리키는 이름이지만, 눈으로 보고 추정한 단계인지 조직검사로 확인한 결과인지 먼저 구분해야 합니다. 유두종이라는 이름만으로 HPV 감염 여부나 유형, 감염 시점과 상대방을 확정할 수 없습니다. 받은 검사 결과와 앞으로의 관리 계획을 확인하고, HPV 관련 구인두암의 정보가 내 병변의 진단처럼 섞이지 않도록 설명을 요청하세요.",
  "checks": [
    "진료에서 들은 이름이 임상적인 추정인지, 떼어 낸 조직의 검사 결과인지 확인합니다.",
    "실제로 HPV 검사를 했는지, 했다면 어느 부위에서 무엇을 확인한 검사인지 구분합니다.",
    "치료 뒤 확인할 부위와 시점, 새 변화가 생겼을 때 연락할 기준을 정합니다."
  ],
  "choices": [
    {
      "condition": "아직 겉모습을 보고 유두종이 의심된다는 설명만 들은 경우",
      "option": "진단을 확인하는 데 필요한 진찰과 조직검사 또는 전문 진료의 이유를 상담합니다.",
      "limit": "사진이나 인터넷의 비슷한 모양만으로 양성 병변이나 특정 바이러스를 확진하지 않습니다."
    },
    {
      "condition": "조직검사에서 양성 유두종으로 확인된 경우",
      "option": "결과지의 정확한 진단명과 치료 부위의 회복, 이후 관찰 계획을 설명받습니다.",
      "limit": "양성이라는 조직 결과와 HPV 검사에서 양성이라는 표현은 서로 다른 뜻입니다."
    },
    {
      "condition": "전파나 관계 문제 때문에 불안이 계속되는 경우",
      "option": "무엇이 확인됐고 무엇은 알 수 없는지 정리해 의료진과 개별적으로 상담합니다.",
      "limit": "병변을 발견한 날짜만으로 감염 시점이나 감염원을 특정하거나 서로 책임을 묻지 않습니다."
    }
  ],
  "unknown": "이 글로 입안 혹의 정체나 HPV 여부, 유형, 타인에게 전파될 가능성을 판정할 수 없습니다. 병변의 이름 하나로 개인의 암 위험이나 관계의 경위를 계산할 수 없고, 추가 검사와 진료 범위는 실제 결과와 증상에 따라 달라집니다.",
  "prepare": [
    "병변을 처음 발견한 시점과 변화, 제거 또는 조직검사를 받은 날짜와 결과지",
    "실제로 시행한 검사의 이름과 부위, 안내받은 재진 일정",
    "암·전파·관계 중 가장 걱정되는 질문과 다른 사람 없이 상담하고 싶은 내용"
  ],
  "localHeading": "서산에서 상담하러 온다면 결과 확인과 다음 방문을 함께 준비하세요",
  "localAdvice": "서산에서 구강 유두종 진단 뒤 HPV와 암·전파에 대한 불안을 상담한다면, 진단명만 기억해 오기보다 기존 결과지와 검사한 부위를 함께 준비해 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 결과 설명만 필요한지 직접 부위 확인이 필요한지 먼저 문의하고, 조직검사나 다른 전문 진료가 필요하면 그 이유와 방문 순서를 확인해 이동 부담을 줄일 계획을 세우세요.",
  "related": [
    {
      "title": "입안 점막과 구강내과 증상을 상담할 때",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입안 조직검사를 권유받아 암이 걱정될 때",
      "href": "/concerns/oral-biopsy-recommended-cancer-fear"
    },
    {
      "title": "하얀 입안 병변의 조직검사와 추적 관찰",
      "href": "/concerns/oral-leukoplakia-biopsy-follow-up-worry"
    }
  ],
  "sources": [
    {
      "title": "미국 국립암연구소 NCI · 구강 유두종의 정의",
      "href": "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/oral-papilloma"
    },
    {
      "title": "유럽구강내과학회 EAOM · HPV 관련 구강병변의 진단과 치료",
      "href": "https://eaom.eu/education/eaom-handbook/hpv-infection-and-related-oral-diseases/"
    },
    {
      "title": "미국 국립암연구소 NCI · HPV의 유형과 관련 암의 구분",
      "href": "https://www.cancer.gov/about-cancer/causes-prevention/risk/infectious-agents/hpv-and-cancer"
    },
    {
      "title": "미국 CDC · HPV 감염 상담과 감염원 해석의 한계",
      "href": "https://www.cdc.gov/std/treatment-guidelines/hpv.htm"
    },
    {
      "title": "미국치과의사협회 ADA · 구강병변의 진찰·조직검사와 보조검사, 2026 지침",
      "href": "https://www.ada.org/about/press-releases/dental-examinations-crucial-in-early-oral-cancer-detection"
    },
    {
      "title": "미국 국립암연구소 NCI · HPV 예방접종의 목적과 한계",
      "href": "https://www.cancer.gov/about-cancer/causes-prevention/risk/infectious-agents/hpv-vaccine-fact-sheet"
    }
  ],
  "updated": "2026-11-30",
  "publishedAt": "2026-11-30T09:00:00+09:00"
},
{
  "slug": "root-canal-follow-up-shadow-healing-or-retreatment",
  "title": "신경치료 뒤 안 아픈데 엑스레이의 검은 자리가 남아 있어요. 다시 치료해야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "신경치료 후 뿌리 끝 영상의 추적 관찰",
  "concern": "아프지 않아 끝났다고 생각했는데 사진에 흔적이 남아 있어 치료가 잘못된 건지 불안해요",
  "description": "신경치료를 마친 뒤 증상은 없지만 뿌리 끝의 검은 영상이 남아 있을 때, 시간에 따른 변화와 치아 상태를 함께 확인하며 관찰과 재평가를 구분하는 고민 노트입니다.",
  "situation": "천안에서 신경치료를 마치고 씹는 것도 편해졌는데, 정기 확인 때 뿌리 끝에 검은 자리가 아직 보인다는 말을 들으면 마음이 다시 내려앉습니다. 이미 여러 번 치료받고 치아도 덮었는데 처음부터 다시 해야 하는지, 기다리다가 살릴 기회를 놓치는 건 아닌지 두 생각이 부딪힐 수 있습니다.",
  "answer": "증상이 없다는 사실과 사진의 변화는 함께 읽어야 합니다. 뿌리 끝 주변의 뼈가 회복되는 데에는 시간이 필요할 수 있어 남아 있는 영상 하나만으로 실패를 정하지 않습니다. 반대로 통증이 없다고 문제가 없다고 확정하지도 않습니다. 이전 사진과 비교한 변화, 진찰 결과, 신경치료와 바깥 수복의 상태를 바탕으로 관찰할 이유와 다시 평가할 기준을 구체적으로 정하는 것이 핵심입니다.",
  "checks": [
    "치료 전·완료 직후·이번 사진을 날짜 순서로 비교할 수 있는지 확인합니다. 검은 부위가 줄었는지, 비슷한지, 커졌는지에 대한 설명을 듣습니다.",
    "통증 유무뿐 아니라 잇몸의 붓기나 고름 길, 씹을 때의 불편과 수복물 상태를 함께 살폈는지 확인합니다.",
    "관찰한다면 다음 확인 시점과 검사 목적, 그 전에 연락해야 할 변화가 진료 기록에 남는지 물어봅니다."
  ],
  "choices": [
    {
      "condition": "증상과 진찰에서 급한 문제가 없고 이전보다 회복되는 변화가 보이는 경우",
      "option": "담당 치과가 정한 간격으로 경과를 확인하며 치아와 수복물을 관리하는 계획을 논의할 수 있습니다.",
      "limit": "현재의 좋은 경과가 앞으로의 치유를 보증하지는 않습니다. 약속한 확인을 마치기 전에 스스로 관찰을 끝내지 않습니다."
    },
    {
      "condition": "변화가 분명하지 않거나 이전 자료가 부족한 경우",
      "option": "불확실한 부분과 비교에 필요한 자료를 정리하고 추가 진찰이나 재평가 시점을 상의합니다.",
      "limit": "애매한 사진을 곧바로 실패 또는 완치로 이름 붙일 필요는 없습니다. 추가 검사가 실제 결정을 어떻게 바꿀지 설명을 듣습니다."
    },
    {
      "condition": "병변이 커지는 양상이나 새 증상, 수복물 문제 등이 함께 확인된 경우",
      "option": "원인과 치아의 수복 가능성을 다시 평가하고 재신경치료 등 필요한 선택지를 검토합니다.",
      "limit": "사진의 크기만으로 수술이나 발치가 자동 결정되지는 않습니다. 검사에서 확인된 이유와 각 선택의 한계를 함께 들어야 합니다."
    }
  ],
  "unknown": "검은 영상은 뼈와 주변 조직의 상태를 이해하는 단서이지, 집에서 사진만 보고 염증의 성질이나 남은 치아의 수명을 확정하는 도구가 아닙니다. 이 글만으로 관찰 간격, 추가 촬영의 필요성, 재치료 여부를 정할 수 없습니다.",
  "prepare": [
    "치료한 날짜, 마지막으로 치아를 덮거나 메운 날짜, 이후 증상의 변화를 짧게 적습니다.",
    "이전 치과의 영상과 치료 기록을 받을 수 있는지 확인하고 전달 방법을 예약 전에 문의합니다.",
    "관찰을 택할 때와 치료를 다시 검토할 때 각각 어떤 근거가 필요한지 질문을 나눠 가져갑니다."
  ],
  "localHeading": "천안에서 추적 진료를 준비한다면",
  "localAdvice": "천안에서 신경치료 후 뿌리 끝 영상의 추적 관찰을 상담하려면, 현재 사진만 가져가기보다 이전 촬영일과 자료가 있는 치과를 먼저 정리해 보세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 기록 전달 가능 여부와 이번 방문이 비교·상담인지 추가 검사가 필요한 진료인지 문의하면, 같은 날 모든 결론이 나올 것이라는 부담을 덜 수 있습니다.",
  "related": [
    {
      "title": "신경치료의 과정과 확인할 점",
      "href": "/guide/root-canal"
    },
    {
      "title": "재평가 뒤 치근단 수술을 권유받았다면",
      "href": "/concerns/apicoectomy-after-root-canal-save-tooth"
    },
    {
      "title": "치료하고 여러 해 뒤 다시 아프기 시작했다면",
      "href": "/concerns/root-canal-pain-years-later"
    }
  ],
  "sources": [
    {
      "title": "유럽근관치료학회 ESE — 2023 S3 진료 지침, 추적 평가 권고 7",
      "href": "https://doi.org/10.1111/iej.13974"
    },
    {
      "title": "Leeds NHS — 신경치료 후 수복과 방사선 추적, 2026 검토",
      "href": "https://www.leedsth.nhs.uk/patients/resources/understanding-your-endodontic-root-canal-treatment/"
    },
    {
      "title": "싱가포르 국립치과센터 — 신경치료한 치아의 회복과 정기 확인",
      "href": "https://www.ndcs.com.sg/tests-procedures/caring-for-your-root-treated-tooth"
    },
    {
      "title": "미국근관치료학회 AAE — 치료된 치아의 뿌리 끝 병변과 개입 판단, 2022",
      "href": "https://www.aae.org/specialty/the-dynamics-of-periapical-lesions-in-endodontically-treated-teeth-rationale-for-a-clinical-intervention/"
    },
    {
      "title": "NHS — 치성 농양의 증상과 긴급 진료 기준, 2026 검토",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-01",
  "publishedAt": "2026-12-01T09:00:00+09:00"
},
{
  "slug": "clear-aligner-daily-wear-work-schedule-choice",
  "title": "일 때문에 투명교정 장치를 오래 못 낄 것 같아요. 붙이는 교정이 나을까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "업무 일정과 투명교정 착용 시간",
  "concern": "잘 보이지 않는 장치가 좋지만 바쁜 날마다 제대로 끼지 못할까 봐 시작부터 자신이 없어요",
  "description": "교정 시작 전 업무와 식사·위생 환경 때문에 투명장치의 처방 착용 시간을 지키기 어려울 때, 고정식 장치와 현실적인 관리 부담을 비교하는 고민 노트입니다.",
  "situation": "아산에서 교정 상담을 알아보는데, 업무 중 자주 음식을 맛보거나 식사 시간이 일정하지 않아 투명장치를 오래 끼기 어려울 것 같다면 선택부터 막막합니다. 사람을 많이 만나는 일이라 장치가 눈에 덜 띄었으면 좋겠지만, 힘들게 시작한 뒤 스스로 계획을 망쳤다는 생각을 하게 될까 걱정될 수 있습니다.",
  "answer": "투명교정이 가능한 치아인지와 매일 처방대로 착용할 수 있는지는 함께 확인해야 합니다. 잘 지킬 자신을 약속하는 것보다 실제 근무일의 식사·음료·청소 시간을 보여 주며 계획을 맞추는 편이 유용합니다. 고정식은 장치를 빼놓는 문제를 줄이지만 위생 관리, 음식 주의, 필요시 고무줄과 내원 일정까지 없어지는 방식은 아닙니다.",
  "checks": [
    "평일과 가장 바쁜 근무일을 각각 떠올려 장치를 빼야 할 상황과 다시 끼울 수 있는 환경을 적습니다.",
    "두 방식으로 같은 교정 목표를 달성할 수 있는지, 추가 장치나 별도 단계가 필요한지 확인합니다.",
    "본인에게 처방될 착용 시간과 교환 일정, 계획을 지키기 어려워질 때 연락할 방법을 상담합니다."
  ],
  "choices": [
    {
      "condition": "진단상 투명장치가 적합하고 근무 중에도 처방 시간을 지킬 계획이 가능한 경우",
      "option": "장치를 빼고 다시 끼우는 일과 위생 관리를 일과 안에 넣어 투명교정을 검토할 수 있습니다.",
      "limit": "시작할 때의 자신감만으로 치아 이동을 보장하지 않습니다. 실제 착용과 치아 반응을 진료 중 확인하며 계획을 조정할 수 있습니다."
    },
    {
      "condition": "반복적으로 오래 빼야 하는 업무가 있어 착용 계획이 현실적이지 않은 경우",
      "option": "고정식 장치가 해당 이동에 적합한지 확인하고, 두 방식의 외관과 관리 부담을 함께 비교합니다.",
      "limit": "고정식도 청소와 식습관, 보조장치 사용 및 내원이 필요합니다. 관리 부담이 전혀 없는 선택으로 생각하지 않습니다."
    },
    {
      "condition": "이직·출장 등으로 가까운 시기의 생활이 크게 바뀌는 경우",
      "option": "검사와 필요한 구강 관리를 먼저 받고, 시작 시기와 지속 가능한 방식에 대해 별도 상담할 수 있습니다.",
      "limit": "교정을 미뤄도 되는 기간은 치아와 잇몸 상태, 치료 목적에 따라 다릅니다. 모든 경우에 장기간 기다려도 된다고 단정할 수 없습니다."
    }
  ],
  "unknown": "착용 가능한 시간만으로 어느 장치가 더 적합한지 판단할 수는 없습니다. 치아와 턱의 관계, 필요한 이동, 잇몸 건강과 구강 위생을 평가해야 하며, 교정 방식별 기간·비용·결과는 개인 진료 계획 없이는 정할 수 없습니다.",
  "prepare": [
    "직업명만 말하기보다 음식을 맛보는 횟수, 연속 회의, 휴게 시간처럼 관리에 영향을 주는 상황을 적습니다.",
    "휴대용 청소 도구와 장치 보관함을 둘 장소가 있는지, 근무 중 사용 가능한 세면 환경을 확인합니다.",
    "우선순위를 외관, 식사 편의, 관리 동작, 내원 가능 시간으로 나눠 어느 점을 조정할 수 있는지 생각해 봅니다."
  ],
  "localHeading": "아산에서 교정 상담 동선을 정한다면",
  "localAdvice": "아산에서 업무 일정과 투명교정 착용 시간을 상담할 때는 출퇴근을 포함한 실제 근무일을 기준으로 내원 가능 시간을 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 장치 수령만으로 모든 확인이 끝나는 것은 아닙니다. 첫 방문에 검사와 두 방식의 비교 상담을 어디까지 할 수 있는지, 이후 대면 확인을 어떻게 계획하는지 미리 문의해 보세요.",
  "related": [
    {
      "title": "교정치료의 목표와 방식 선택",
      "href": "/guide/orthodontics"
    },
    {
      "title": "치료 중 투명장치가 잘 맞지 않는 상황이라면",
      "href": "/concerns/clear-aligner-not-fitting-next-tray"
    },
    {
      "title": "교정 후 유지장치를 오래 써야 하는 부담",
      "href": "/concerns/orthodontic-retainer-how-long-lifelong-burden"
    }
  ],
  "sources": [
    {
      "title": "미국 FDA — 투명교정의 진단·착용·정기 대면 확인",
      "href": "https://www.fda.gov/medical-devices/dental-devices/clear-dental-aligners"
    },
    {
      "title": "영국교정학회 BOS — 투명장치의 적응과 장시간 착용",
      "href": "https://bos.org.uk/clear-aligners/"
    },
    {
      "title": "University Hospitals Birmingham NHS — 고정식 교정장치 관리, 2024",
      "href": "https://www.uhb.nhs.uk/media/lg2bztxz/pi_orthodontics_instructions-for-patients-with-fixed-appliances.pdf"
    },
    {
      "title": "미국교정학회 AAO — 교정 방식·착용과 치료 계획, 2026-09-16",
      "href": "https://aaoinfo.org/whats-trending/what-to-expect-during-orthodontic-treatment/"
    }
  ],
  "updated": "2026-12-01",
  "publishedAt": "2026-12-01T09:00:00+09:00"
},
{
  "slug": "partial-denture-rest-seat-healthy-tooth-preparation",
  "title": "부분틀니를 만들려면 멀쩡한 치아에 홈을 낸대요. 꼭 깎아야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "부분틀니 받침을 위한 건강한 치아의 준비 범위",
  "concern": "빠진 이를 채우러 갔는데 남은 치아까지 깎는다니, 틀니를 선택한 이유가 없어지는 것 같습니다",
  "description": "부분틀니의 받침 자리를 만들기 위해 치아 모양을 조금 조정하자는 설명을 들었을 때, 지지 설계와 치아 보존의 균형, 크라운과의 차이, 삭제 전 확인할 질문을 살펴봅니다.",
  "situation": "홍성에서 빠진 어금니를 부분틀니로 채우려고 상담했는데, 멀쩡한 옆 치아에 작은 홈을 만들어야 한다는 말을 들었습니다. 수술을 피하고 남은 이를 아끼려던 선택인데 오히려 치아를 상하게 하는 것은 아닌지 망설여집니다. 작게 깎는다고 해도 나중에 시리거나 충치가 생길까 걱정됩니다.",
  "answer": "부분틀니에는 씹을 때 내려앉는 힘을 받쳐 주는 부품이 있고, 이를 안정적으로 놓을 자리를 치아에 준비하기도 합니다. 치아 전체를 줄여 크라운을 씌우는 것과 같은 처치는 아니지만, 치아 조직을 바꾸는 만큼 위치와 목적, 필요한 범위를 먼저 설명받아야 합니다. 모든 치아를 같은 방식으로 깎는 것은 아니며, 남은 치아 상태와 틀니 설계에 따라 준비와 대안을 비교합니다.",
  "checks": [
    "어느 치아의 어느 면을 바꾸는지, 받침 자리인지 틀니가 들어가는 길을 위한 면인지 보여 달라고 요청합니다.",
    "충치 치료 때문에 필요한 삭제와 틀니 설계를 위한 모양 조정을 구분해 설명받습니다.",
    "현재 계획에서 치아를 덜 바꾸는 대안과 그 대신 달라지는 지지·부피·관리 조건을 묻습니다."
  ],
  "choices": [
    {
      "condition": "틀니의 받침을 놓을 자리가 필요하고 보존적인 준비가 가능하다고 판단한 경우",
      "option": "어느 면을 어느 목적으로 준비하는지 확인하고 남길 치아 조직과 관리 계획을 설명받습니다.",
      "limit": "작은 준비라는 말만으로 시림이나 충치 가능성이 전혀 없다고 보장할 수는 없습니다."
    },
    {
      "condition": "이미 큰 충전물이 있거나 치아 모양·상태 때문에 다른 수복이 필요한 경우",
      "option": "받침 자리만 만드는 것과 충전·크라운을 포함하는 계획을 나누어 비교합니다.",
      "limit": "부분틀니를 한다는 이유만으로 지지하는 모든 치아에 크라운이 필요한 것은 아닙니다."
    },
    {
      "condition": "삭제 범위가 이해되지 않거나 제안받은 설계의 부담이 큰 경우",
      "option": "치아 준비 전에 설명을 보완받고 다른 설계나 보철 방법의 가능성과 한계를 상담합니다.",
      "limit": "겉으로 보이는 금속 부품만 없애거나 치아 준비만 빼면 같은 기능을 얻는다고 가정하지 않습니다."
    }
  ],
  "unknown": "치아 사진이나 남은 개수만으로 필요한 홈의 깊이와 위치, 크라운 여부를 결정할 수 없습니다. 맞물림과 치아·잇몸 상태, 틀니가 들어가는 방향과 힘을 받는 구조를 함께 평가해야 합니다. 이 글은 직접 치아나 틀니를 조정하는 방법을 안내하지 않습니다.",
  "prepare": [
    "기존 부분틀니가 있다면 장치와 제작·수리 내역, 이전 상담에서 들은 설계 설명",
    "원래 시리던 치아와 충전물·크라운이 있는 치아, 잇몸 치료 이력",
    "남은 치아를 보존하고 싶은 이유와 수술·통원·비용 중 가장 부담되는 조건"
  ],
  "localHeading": "홍성에서 방문한다면 치아를 준비하기 전 설명할 시간을 확보하세요",
  "localAdvice": "홍성에서 부분틀니 받침을 위한 건강한 치아의 준비 범위를 상담한다면, 예약할 때 치아 삭제가 가장 걱정된다고 미리 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 현재 틀니와 검사 자료를 함께 가져올 필요를 확인하고, 첫 방문에 무엇을 평가할지와 치아 준비를 결정하는 시점을 나누어 상담하면 이동 때문에 서둘러 동의하는 부담을 줄일 수 있습니다.",
  "related": [
    {
      "title": "틀니 치료와 선택 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "부분틀니의 금속 고리가 보일 때",
      "href": "/concerns/partial-denture-metal-clasp-visible"
    },
    {
      "title": "부분틀니를 받치는 치아에 충치가 생겼을 때",
      "href": "/concerns/partial-denture-support-tooth-cavity"
    }
  ],
  "sources": [
    {
      "title": "앙카라대학교 · 부분틀니 지대치의 법랑질 준비와 보존",
      "href": "https://ekitap.ankara.edu.tr/dentures/chapter/destek-dis-hazirliklari/"
    },
    {
      "title": "앙카라대학교 · 부분틀니 받침과 받침 자리의 역할",
      "href": "https://ekitap.ankara.edu.tr/dentures/part/2-bolum-protez-bilesenleri-tirnaklar/"
    },
    {
      "title": "영국치과의사협회 학술지 BDJ · 부분틀니 설계와 치아 준비",
      "href": "https://www.nature.com/articles/s41415-023-5610-6"
    },
    {
      "title": "영국 Leeds NHS · 부분틀니의 선택과 남은 치아 관리",
      "href": "https://www.leedsth.nhs.uk/patients/resources/removable-partial-dentures/"
    }
  ],
  "updated": "2026-12-01",
  "publishedAt": "2026-12-01T09:00:00+09:00"
},
{
  "slug": "denture-wax-try-in-appearance-change-before-finish",
  "title": "틀니를 미리 껴 보니 앞니와 입술 모양이 어색해요. 완성 전에 바꿔 달라고 해도 될까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "틀니 왁스 시적과 완성 전 수정",
  "concern": "오래 기다린 틀니인데 낯선 얼굴이 보여요. 지금 말하면 예민한 사람처럼 보일까 망설여집니다",
  "description": "틀니의 치아를 왁스에 배열해 미리 끼워 보는 단계에서 모양·색·입술 지지와 물림을 어떻게 전달하고, 수정 후 재확인할 내용과 완성 뒤 적응의 한계를 나눌지 살펴봅니다.",
  "situation": "예산에서 여러 번 치과에 오가며 틀니를 만들고 있습니다. 오늘은 치아가 왁스에 붙어 있는 것을 미리 껴 봤는데, 거울 속 앞니가 너무 길고 입술도 앞으로 나온 것처럼 낯설게 느껴집니다. 가족은 젊어 보인다고 하지만 본인은 어색합니다. 이미 여기까지 만들었는데 지금 바꿔 달라고 말해도 되는지 고민됩니다.",
  "answer": "치아를 왁스에 배열해 미리 끼워 보는 시적은 완성 전에 모양과 물림 등을 함께 확인하는 단계입니다. 마음에 걸리는 점은 이때 구체적으로 말하고 수정 가능한 범위와 다시 확인할 필요를 상담하세요. 다만 시적은 완성된 틀니로 실제 생활을 모두 시험하는 과정은 아니며, 최종 재료로 만든 뒤의 맞음새 확인과 사용 중 적응·조정도 별도로 필요할 수 있습니다.",
  "checks": [
    "치아의 길이·색·위치, 입술이 받쳐지는 느낌 중 무엇이 어색한지 나누어 말합니다.",
    "웃을 때뿐 아니라 입술을 편히 둔 모습과 말할 때의 불편도 의료진에게 보여 줍니다.",
    "바꾸기로 한 내용, 이번 단계에서 판단하기 어려운 점, 다음 확인 시점을 함께 정리합니다."
  ],
  "choices": [
    {
      "condition": "치아 모양이나 배열이 원하던 모습과 다르게 느껴지는 경우",
      "option": "완성 단계로 넘기기 전에 원하는 변화와 가능한 수정 범위를 설명받습니다.",
      "limit": "사진 속 치아를 그대로 복제하거나 모든 요청을 기능의 변화 없이 반영할 수 있다고 보장하지 않습니다."
    },
    {
      "condition": "치아가 먼저 부딪히거나 입술·턱이 편하지 않은 경우",
      "option": "어느 동작에서 불편한지 보여 주고 물림과 지지 상태를 다시 확인받습니다.",
      "limit": "시적 단계의 불편을 모두 나중에 적응할 일이라고 미리 결론내리지 않습니다."
    },
    {
      "condition": "수정안을 확인했지만 최종 사용감이 걱정되는 경우",
      "option": "지금 확인한 항목과 완성 후 장착·사용하면서 평가할 항목을 구분합니다.",
      "limit": "시적에 동의했다고 완성 뒤 생기는 불편을 상담하지 못하는 것은 아닙니다."
    }
  ],
  "unknown": "글이나 사진만으로 치아 위치가 적절한지, 입술을 과하게 지지하는지, 틀니의 높이나 물림이 맞는지 판단할 수 없습니다. 현재 입안 상태와 시적 장치를 함께 확인해야 하며, 수정 가능 범위와 추가 방문·비용·완성 일정은 실제 제작 계획에 따라 달라집니다.",
  "prepare": [
    "현재 쓰는 틀니와 새 틀니에서 달라졌으면 하는 점, 유지하고 싶은 점의 메모",
    "참고하고 싶은 예전 본인 사진이 있다면 자연스럽게 웃거나 말할 때의 모습",
    "길이·색·입술 모양·말하기 중 우선 확인하고 싶은 질문과 동행인에게 부탁할 역할"
  ],
  "localHeading": "예산에서 여러 번 오간 시간이 결정의 압박이 되지 않도록 준비하세요",
  "localAdvice": "예산에서 틀니 왁스 시적과 완성 전 수정을 상담한다면, 거울을 보는 순간 말하기 어려웠던 점도 다음 단계 전에 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 바꿀 내용과 재시적 필요를 먼저 정리하고, 추가 방문이 필요하면 그동안 사용할 장치와 다음 일정을 상담하세요. 먼 길을 왔다는 이유만으로 이해되지 않은 상태에서 완성을 서두를 필요는 없습니다.",
  "related": [
    {
      "title": "틀니 선택과 적응 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "이를 빼기 전에 만드는 즉시틀니의 미리보기 한계",
      "href": "/concerns/immediate-denture-before-extractions-preview-expectations"
    },
    {
      "title": "완성된 새 틀니의 발음과 침 증가가 불편할 때",
      "href": "/concerns/new-dentures-speech-saliva-adaptation"
    }
  ],
  "sources": [
    {
      "title": "영국 Leeds NHS · 전체틀니의 왁스 시적과 재시적, 2025 검토",
      "href": "https://www.leedsth.nhs.uk/patients/resources/complete-dentures/"
    },
    {
      "title": "미국 IHS·UCSF 배포 자료 · 틀니 시적에서 최종 제작까지의 단계",
      "href": "https://oralhealthsupport.ucsf.edu/document/making-dentures-dental-appointment-steps-ihs"
    },
    {
      "title": "영국 Cambridge University Hospitals NHS · 완성된 틀니의 적응과 조정, 2025",
      "href": "https://www.cuh.nhs.uk/patient-information/denture-care-looking-after-your-dentures/"
    }
  ],
  "updated": "2026-12-01",
  "publishedAt": "2026-12-01T09:00:00+09:00"
},
{
  "slug": "sleep-apnea-dental-sedation-breathing-plan",
  "title": "수면무호흡이 있는데 치과 수면치료를 받아도 될까요? 양압기를 가져가야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "수면무호흡이 있을 때의 치과 진정치료 계획",
  "concern": "무서운 치료를 편하게 받고 싶지만 잠든 동안 숨이 막힐까 걱정돼요",
  "description": "폐쇄성 수면무호흡이 있는 분이 치과 진정치료를 고민할 때, 진정 수준과 진료 환경, 양압기 정보, 회복 관찰을 함께 확인하는 노트입니다.",
  "situation": "당진에서 치과 치료를 알아보며 진정치료를 권유받았는데, 평소 양압기를 쓰는 것이 마음에 걸립니다. 치과가 무서워 편하게 치료받고 싶다가도 잠들면 호흡이 막힐까 걱정됩니다. 수면무호흡을 말하면 치료를 거절당할 것 같고, 말하지 않자니 더 불안할 수 있습니다.",
  "answer": "수면무호흡 진단만으로 치과 진정치료가 모두 가능하거나 모두 불가능하다고 정할 수는 없습니다. 현재 질환의 조절 상태, 필요한 치과 치료와 예정된 진정 수준, 호흡을 관찰하고 문제에 대응할 환경을 함께 평가해야 합니다. 양압기는 가져가기만 하면 안전이 보장되는 물건이 아니므로, 예약 전에 사용 이력과 검사 자료를 알리고 지참·회복 중 사용 계획을 구체적으로 확인하세요.",
  "checks": [
    "수면검사 결과와 진단받은 중증도, 현재 양압기 또는 다른 치료의 사용 상태를 전달합니다. 잘 사용하지 못한 기간도 숨기지 않습니다.",
    "진정의 실제 방법과 목표 수준, 치료 중 호흡 상태를 누가 어떻게 확인하는지, 필요한 경우 다른 진료 환경으로 연결하는 기준을 물어봅니다.",
    "양압기 본체·마스크 등 지참 범위와 회복 중 사용 여부, 귀가 판단과 집에서 지킬 안내를 치료 전에 확인합니다."
  ],
  "choices": [
    {
      "condition": "수면무호흡 상태와 예정된 치료를 평가해 현재 진료 환경에서 계획을 세울 수 있는 경우",
      "option": "불안을 낮추는 방법과 필요한 진정 수준을 정하고 호흡 관찰·회복·귀가 계획까지 설명받습니다.",
      "limit": "평소 양압기를 잘 쓴다는 사실만으로 모든 진정 방법의 위험이 사라지지는 않습니다. 과거에 별일 없었어도 이번 치료 조건을 다시 확인합니다."
    },
    {
      "condition": "질환 조절이나 추가 관찰이 필요하고 현재 환경으로 충분하지 않은 경우",
      "option": "수면 진료 담당자와 정보를 연결하고 필요한 평가 또는 다른 기관에서의 치료 계획을 논의합니다.",
      "limit": "의뢰가 치료를 포기한다는 뜻은 아닙니다. 어떤 조건을 더 확인해야 하는지와 치과 문제를 기다리는 동안 어떻게 관리할지 함께 정해야 합니다."
    },
    {
      "condition": "진정 없이 치료할 수 있는 범위나 단계적 치료도 검토 가능한 경우",
      "option": "국소마취와 불안 조절, 진료를 나누는 방법 등 자신이 감당할 수 있는 대안을 상담합니다.",
      "limit": "진정을 피하면 어떤 치료든 쉽게 받을 수 있다는 뜻은 아닙니다. 필요한 치료의 범위와 공포 정도를 함께 고려하고 무리하게 참도록 정하지 않습니다."
    }
  ],
  "unknown": "이 글로 개인의 진정 가능 여부나 적절한 약제·진정 수준을 결정할 수 없습니다. 수면검사의 숫자 하나나 양압기 보유 여부만으로 판단하지 않으며, 병원마다 가능한 관찰과 회복 관리 범위가 다를 수 있습니다.",
  "prepare": [
    "수면검사 결과지, 진료 중인 기관과 최근 상담 내용, 사용 중인 양압기 정보가 있는지 확인합니다.",
    "평소 처방약과 수면제·진정 관련 약, 이전 마취나 진정 때 어려웠던 일을 정리합니다. 복용을 임의로 바꾸지는 않습니다.",
    "상담만 받는 날과 실제 진정을 받는 날을 구분하고, 동행과 이동·회복 시간의 여유를 미리 상의합니다."
  ],
  "localHeading": "당진에서 방문 전 확인할 정보",
  "localAdvice": "당진에서 수면무호흡이 있을 때의 치과 진정치료 계획을 상담하려면, 예약할 때 진단과 양압기 사용 사실부터 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫날 필요한 자료와 사전 평가 범위, 다른 기관의 정보가 필요한지 확인하면 왕복 이동 후 다시 준비해야 하는 일을 줄일 수 있습니다. 진정 가능 여부는 개별 평가 전 약속할 수 없습니다.",
  "related": [
    {
      "title": "진정치료와 일반 치료를 비교할 때",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "진정치료 전 확인할 질문",
      "href": "/guide/regret/sedation"
    },
    {
      "title": "양압기 사용이 어려워 다른 수면무호흡 치료를 고민한다면",
      "href": "/concerns/sleep-apnea-cpap-intolerance-oral-appliance"
    },
    {
      "title": "진정치료 뒤 동행과 귀가 준비가 어렵다면",
      "href": "/concerns/dental-sedation-escort-driving-home"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA — 폐쇄성 수면무호흡과 진정·마취 전 평가",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/sleep-apnea-obstructive"
    },
    {
      "title": "영국 CPOC — 성인 수면무호흡의 수술·회복 관리, 2025",
      "href": "https://www.cpoc.org.uk/sites/cpoc/files/documents/2025-03/Sleep-Apnea-Guidance.pdf"
    },
    {
      "title": "University Hospitals of North Midlands NHS — 양압기 사용자 안내",
      "href": "https://www.uhnm.nhs.uk/hospitals-and-services/sleep-service/adult-sleep-service/advice-for-current-cpap-patients/"
    }
  ],
  "updated": "2026-12-02",
  "publishedAt": "2026-12-02T09:00:00+09:00"
},
{
  "slug": "painless-front-tooth-craze-lines-treatment-choice",
  "title": "앞니에 세로로 가느다란 금이 보여요. 안 아파도 크라운을 씌워야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "앞니의 표재성 실금과 치료 선택",
  "concern": "거울에 보이는 가느다란 선이 어느 날 벌어질까 무섭지만, 멀쩡한 치아를 깎는 것도 걱정돼요",
  "description": "아프지 않은 앞니의 세로 선을 발견했을 때, 법랑질에 국한된 실금과 더 깊은 균열을 구분하고 관찰과 심미 치료의 목적을 나누어 상담하는 노트입니다.",
  "situation": "서산에서 생활하며 밝은 조명 아래 앞니를 보다가 가느다란 세로 선을 발견했습니다. 평소에는 아프지 않고 씹는 데도 문제가 없지만, 한 번 보이고 나니 사진을 찍을 때마다 신경이 쓰입니다. 금이 더 벌어지기 전에 크라운을 해야 할지, 오히려 치료 때문에 치아를 많이 깎게 될지 마음이 복잡할 수 있습니다.",
  "answer": "앞니의 선이 겉의 법랑질에만 국한된 표재성 실금인지, 더 깊은 조직까지 이어지는 균열인지를 먼저 확인해야 합니다. 표재성 실금으로 확인되면 주로 외관의 문제이며 크라운이 자동으로 필요한 것은 아닙니다. 다만 아프지 않다는 이유나 사진 모양만으로 스스로 실금이라고 확정할 수는 없습니다. 보호가 필요한 문제인지, 모양을 바꾸고 싶은 문제인지 구분한 뒤 관찰과 치료의 부담을 비교하세요.",
  "checks": [
    "언제 처음 보았는지, 최근 부딪히거나 단단한 것을 깨문 일이 있는지, 시림이나 씹을 때의 변화가 있는지 전달합니다.",
    "검사에서 법랑질에만 국한된 선으로 보는 근거와 다른 손상 가능성을 어떻게 살폈는지 설명을 듣습니다.",
    "제안받은 치료의 목적이 구조 보호인지 외관 개선인지 확인하고, 치아를 건드리는 범위와 이후 수리·관리까지 비교합니다."
  ],
  "choices": [
    {
      "condition": "법랑질에 국한된 실금으로 확인되고 외관도 크게 불편하지 않은 경우",
      "option": "치아를 바로 수복하지 않고 현재 상태를 확인한 뒤 평소 관리와 필요한 재확인 계획을 정할 수 있습니다.",
      "limit": "검사 없이 사진만 보고 같은 선택을 해서는 안 됩니다. 이후 새로운 통증이나 손상이 생기면 처음의 판단과 구분해 다시 확인해야 합니다."
    },
    {
      "condition": "표재성 실금이지만 착색이나 보이는 모습이 지속적으로 부담인 경우",
      "option": "원하는 변화의 범위를 구체적으로 말하고, 심미적 개선의 가능성과 치아를 보존하는 선택을 상담합니다.",
      "limit": "선을 보이지 않게 하는 것과 치아를 구조적으로 치료하는 것은 다른 목표입니다. 방법별 삭제 범위와 결과의 한계, 관리 부담을 알아야 합니다."
    },
    {
      "condition": "증상·외상 이력이나 검사에서 더 깊은 손상이 의심되는 경우",
      "option": "선의 깊이만이 아니라 치아와 치수, 잇몸 및 남은 구조를 평가해 필요한 치료를 논의합니다.",
      "limit": "모든 금에 크라운이나 신경치료가 필요한 것도, 통증이 없으면 모두 관찰 가능한 것도 아닙니다. 치료 범위는 개별 검사 뒤 결정합니다."
    }
  ],
  "unknown": "거울에서 보이는 길이나 색, 휴대전화 확대 사진만으로 균열의 깊이와 치아의 상태를 정확히 판단할 수 없습니다. 이 글은 어느 앞니에 어떤 수복이 필요한지 결정하거나, 선이 앞으로 절대로 변하지 않을 것이라고 보장하는 자료가 아닙니다.",
  "prepare": [
    "발견한 시점과 이후 변화, 부딪힌 경험, 평소 이를 악물거나 단단한 물건을 깨무는 습관이 있는지 적습니다.",
    "이미 레진이나 다른 앞니 치료를 받았다면 어느 치아에 어떤 치료를 했는지 가능한 범위에서 정리합니다.",
    "정상적인 대화 거리에서도 불편한지, 가까운 확대 사진에서만 신경 쓰이는지 원하는 외관의 기준을 생각해 봅니다."
  ],
  "localHeading": "서산에서 앞니 실금을 상담하려면",
  "localAdvice": "서산에서 앞니의 표재성 실금과 치료 선택을 상담할 때는 처음 보인 시점과 외상·시림 여부를 예약 전에 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 먼저 선의 성격을 평가하는 방문인지, 심미 치료까지 비교하려는 상담인지 목적을 나누면 이동 후 당일에 치료를 결정해야 한다는 부담을 줄일 수 있습니다.",
  "related": [
    {
      "title": "앞니 치료 전 남는 걱정과 선택 기준",
      "href": "/guide/regret/front-teeth"
    },
    {
      "title": "라미네이트와 레진의 범위를 비교할 때",
      "href": "/guide/compare/laminate-vs-resin"
    },
    {
      "title": "씹었다가 힘을 뺄 때 통증이 있는 균열이라면",
      "href": "/concerns/sharp-pain-when-releasing-bite-cracked-tooth"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 AAE — 표재성 실금과 깊은 치아 균열의 구분",
      "href": "https://www.aae.org/patients/dental-symptoms/cracked-teeth/"
    },
    {
      "title": "유럽근관치료학회 ESE — 치아의 세로 균열·파절에 관한 입장문, 2025",
      "href": "https://doi.org/10.1111/iej.14186"
    },
    {
      "title": "미국치과의사협회 ADA MouthHealthy — 심미 수복과 법랑질 삭제의 한계",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/veneers"
    }
  ],
  "updated": "2026-12-02",
  "publishedAt": "2026-12-02T09:00:00+09:00"
},
{
  "slug": "routine-dental-xray-interval-individual-risk",
  "title": "검진 갈 때마다 엑스레이를 찍어야 하나요? 지난 사진으로는 안 될까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "정기 치과검진의 엑스레이 촬영 간격",
  "concern": "검진은 꾸준히 받고 싶은데, 아프지도 않은 치아를 매번 촬영해도 되는지 걱정돼요",
  "description": "정기 치과검진 때마다 촬영해야 하는지 고민될 때, 검진 주기와 영상검사 주기를 구분하고 충치·잇몸 위험의 변화, 기존 영상 활용과 다음 촬영의 이유를 확인합니다.",
  "situation": "천안에서 정기적으로 치과 검진을 받고 있습니다. 지난번에 특별한 문제는 없다고 했는데 이번에도 엑스레이 촬영을 안내받으니, 이렇게 자주 찍어야 하나 싶습니다. 검사를 거절했다가 충치를 놓칠까 걱정되지만 방사선과 검사비도 마음에 걸립니다. 성실하게 다니는 것이 오히려 불필요한 검사를 늘리는 건 아닌지, 이유를 물으면 진료를 의심하는 사람처럼 보이지 않을지 망설여집니다.",
  "answer": "검진을 받는 날마다 모든 환자분이 같은 영상을 찍어야 하는 것은 아닙니다. 촬영 여부와 간격은 현재 진찰, 충치와 잇몸질환의 위험, 이전 영상과 새로 확인할 문제에 따라 달라집니다. 반대로 통증이 없다는 이유만으로 영상이 항상 불필요한 것도 아닙니다. 이번에는 무엇을 확인하려는지, 지난 영상으로 답할 수 있는지, 촬영 결과가 관리 계획에 어떤 영향을 주는지 설명받으세요.",
  "checks": [
    "지난 촬영의 날짜·종류와 이번에 확인할 치아 또는 부위를 함께 비교해 달라고 요청합니다.",
    "검진을 다시 받는 시점과 엑스레이를 다시 검토할 시점이 같은지 구분해서 묻습니다.",
    "최근 충치, 입마름, 잇몸 변화나 새 불편이 촬영 판단에 영향을 주는지 확인합니다."
  ],
  "choices": [
    {
      "condition": "새 증상이나 위험 변화가 없고 기존 자료가 충분하다고 판단되면",
      "option": "현재 진찰을 바탕으로 새 촬영을 하지 않고 관리와 다음 평가 계획을 세울 수 있는지 상담합니다.",
      "limit": "한 번 촬영을 생략했다고 앞으로도 같은 간격을 유지한다는 약속은 아닙니다."
    },
    {
      "condition": "충치 위험이나 잇몸 상태가 달라졌거나 살필 부위가 생겼다면",
      "option": "필요한 부위와 영상 종류를 정해 현재 상태와 변화를 확인하는 이유를 설명받습니다.",
      "limit": "위험이 높다는 분류는 환자분의 잘못을 뜻하지 않으며 사진만으로 치료 범위를 확정하지 않습니다."
    },
    {
      "condition": "최근 다른 곳에서 찍었거나 촬영 이유가 충분히 설명되지 않았다면",
      "option": "기존 자료를 전달하고 새 영상으로 보완할 정보와 미뤘을 때의 한계를 함께 묻습니다.",
      "limit": "최근 사진이 있어도 범위·화질·현재 상태에 따라 추가 영상이 필요할 수 있습니다."
    }
  ],
  "unknown": "나이와 마지막 촬영 날짜 두 가지만으로 개인의 촬영 간격을 정할 수 없습니다. 모든 성인에게 몇 개월마다 반드시 찍거나 몇 년간 찍지 않아도 된다는 식으로 적용하지 않습니다. 검사 종류별 목적이 다르며, 임신 가능성이나 촬영 자세를 유지하기 어려운 사정도 진료 전에 알려야 합니다.",
  "prepare": [
    "이전 치과의 촬영 날짜와 영상 종류, 자료를 받을 수 있는 연락처",
    "최근 충치·잇몸 치료와 입마름, 새 통증이나 음식물 끼임의 변화",
    "정기검진에서 설명받고 싶은 점과 검사비·촬영에 대해 특히 걱정되는 이유"
  ],
  "localHeading": "천안에서 검진을 준비한다면 지난 영상부터 함께 확인하세요",
  "localAdvice": "천안에서 정기 치과검진의 엑스레이 촬영 간격을 상담한다면, 최근 다른 치과에서 찍은 자료가 있다는 점을 예약할 때 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 업무나 가족 일정 때문에 방문 시간을 내기 어렵다면 자료 전달 방법과 진찰·결과 설명의 순서를 먼저 문의하고, 이번에 촬영하지 않는 경우에도 다음 점검 계획을 함께 확인하세요.",
  "related": [
    {
      "title": "치과 선택과 첫 상담에서 확인할 기준",
      "href": "/guide/cheonan-dentist-choice"
    },
    {
      "title": "최근 파노라마를 찍었는데 CT를 추가로 권유받았다면",
      "href": "/concerns/dental-ct-after-recent-panoramic-xray"
    },
    {
      "title": "잇몸 치료 뒤 3개월마다 점검을 권유받았다면",
      "href": "/concerns/periodontal-maintenance-every-three-months"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 개인별 엑스레이 간격과 2026 촬영 권고",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/x-rays-radiographs"
    },
    {
      "title": "ADA·AAOMR · 2026 환자별 영상검사 선택 권고 발표",
      "href": "https://www.ada.org/about/press-releases/new-recommendations-confirm-dental-x-rays-most-effectively-used-in-moderation"
    },
    {
      "title": "ADA MouthHealthy · 매 방문 촬영 여부와 이전 영상의 전달",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/x-rays"
    },
    {
      "title": "미국 FDA · 촬영 전 진찰·충치 위험 평가와 이전 영상 검토",
      "href": "https://www.fda.gov/radiation-emitting-products/medical-x-ray-imaging/selection-patients-dental-radiographic-examinations"
    }
  ],
  "updated": "2026-12-02",
  "publishedAt": "2026-12-02T09:00:00+09:00"
},
{
  "slug": "short-dental-implant-or-bone-graft-choice",
  "title": "뼈이식 대신 짧은 임플란트를 권해요. 짧아도 오래 쓸 수 있을까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "짧은 임플란트와 뼈이식의 선택",
  "concern": "수술 부담을 줄일 수 있다니 반갑지만, 짧은 것을 골랐다가 일찍 빠질까 걱정돼요",
  "description": "뼈 높이가 부족해 짧은 임플란트와 뼈이식을 비교할 때, 남은 뼈와 씹는 조건, 연구의 적용 범위와 장기 불확실성, 보철·유지관리까지 함께 확인합니다.",
  "situation": "아산에서 어금니 임플란트를 알아보던 중 뼈이식이 필요하다는 설명을 들었습니다. 회복과 통원이 부담돼 망설였는데 다른 상담에서는 짧은 임플란트로 가능할 수 있다고 합니다. 수술이 줄어든다는 말에 마음이 놓이면서도, 짧으면 뿌리가 약한 것처럼 금방 흔들리지 않을까 걱정됩니다. 편한 방법을 고른 탓에 나중에 다시 수술하게 될까 봐 어느 설명을 믿어야 할지 어렵습니다.",
  "answer": "짧은 임플란트는 남은 뼈 높이가 제한된 일부 상황에서 추가 뼈이식의 부담을 줄이는 선택지가 될 수 있습니다. 다만 길이만 줄이면 누구나 같은 결과를 얻는 것은 아닙니다. 뼈의 높이와 폭, 주변 신경·상악동, 씹는 힘과 최종 보철을 함께 평가해야 합니다. 일정 조건의 연구 결과를 평생 수명 보장으로 받아들이지 말고 본인에게 두 계획을 권하는 이유와 각각의 한계를 비교하세요.",
  "checks": [
    "부족한 것이 뼈의 높이인지 폭인지, 두 계획의 식립 위치와 보철 범위가 같은지 확인합니다.",
    "짧다는 이름 대신 제안된 길이·직경과 그 부위에서 선택한 이유를 설명받습니다.",
    "수술 횟수뿐 아니라 치아를 연결할 시점, 유지관리와 문제가 생겼을 때의 대처도 비교합니다."
  ],
  "choices": [
    {
      "condition": "뼈 높이가 제한돼 추가 수술의 부담을 줄일 대안을 검토한다면",
      "option": "짧은 임플란트가 가능한 해부학적 조건과 보철 계획인지 평가받고 이식 계획과 나란히 비교합니다.",
      "limit": "길이가 짧아도 필요한 뼈 폭이나 안정성까지 자동으로 확보되는 것은 아닙니다."
    },
    {
      "condition": "짧은 길이로도 안정적인 식립과 보철이 어렵다고 판단된다면",
      "option": "뼈를 보충하는 위치·범위와 단계, 다른 보철 대안까지 설명받습니다.",
      "limit": "이식이 필요하다는 결론도 영상의 한 숫자만으로 정하지 않으며 더 긴 임플란트가 언제나 더 낫다고 단정하지 않습니다."
    },
    {
      "condition": "두 방법이 모두 가능하지만 장기 결과와 부담이 마음에 걸린다면",
      "option": "본인에게 중요한 수술·회복·비용·관리 조건을 말하고 남는 위험을 포함한 계획을 비교합니다.",
      "limit": "어느 선택도 실패나 추가 처치 가능성을 없애 주지는 않으며 광고의 성공률을 개인 예후로 사용할 수 없습니다."
    }
  ],
  "unknown": "입안 사진이나 남은 뼈 높이를 적은 숫자만으로 짧은 임플란트의 적합성을 판단할 수 없습니다. 연구마다 길이 정의, 위치, 보철과 관찰 기간이 다릅니다. 짧은 임플란트가 가능하다는 말이 모든 뼈이식의 생략이나 당일 최종 치아 사용을 뜻하는 것도 아닙니다.",
  "prepare": [
    "기존 영상과 뼈이식·임플란트 계획서, 설명받은 위치와 개수",
    "이갈이·이악물기, 잇몸 치료와 과거 임플란트 문제의 이력",
    "복용약·전신 건강·흡연 정보와 수술 후 오갈 수 있는 일정"
  ],
  "localHeading": "아산에서 방문한다면 같은 조건의 두 계획을 가져오세요",
  "localAdvice": "아산에서 짧은 임플란트와 뼈이식의 선택을 상담한다면, 서로 다른 치과에서 받은 영상과 계획서를 함께 확인할 수 있는지 미리 문의해 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 이동과 회복 때문에 수술을 줄이고 싶은 사정을 먼저 이야기하고, 검사·수술·치아 연결·유지관리 방문을 나누어 상담하면 한 번의 수술이라는 표현에만 기대어 결정하는 부담을 줄일 수 있습니다.",
  "related": [
    {
      "title": "임플란트 치료 계획과 관리 가이드",
      "href": "/guide/implant"
    },
    {
      "title": "상악동 거상술과 코 증상이 함께 걱정된다면",
      "href": "/concerns/sinus-lift-before-upper-molar-implant"
    },
    {
      "title": "뼈이식 재료의 출처가 마음에 걸린다면",
      "href": "/concerns/jaw-bone-graft-donor-material-choice"
    }
  ],
  "sources": [
    {
      "title": "국제임플란트학회 ITI · 짧은 임플란트의 적응증과 한계(2018 합의)",
      "href": "https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/survival-rates-of-short-dental-implants-6-mm-compared-with-implants-longer-than-6-mm-in-posterior-jaw-areas/1806"
    },
    {
      "title": "Thoma 등 · 상악 어금니 짧은 임플란트와 상악동 이식의 10년 무작위 연구(2024)",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/jcpe.13954"
    },
    {
      "title": "유럽치주학회 EFP · 길이와 임상 상황별 근거의 차이(2024)",
      "href": "https://www.efp.org/fileadmin/uploads/efp/Documents/JCP_Digest/JCPDissue127_series24.pdf"
    },
    {
      "title": "BMC Oral Health · 짧은 임플란트의 10년 결과와 해석의 한계(2026)",
      "href": "https://link.springer.com/article/10.1186/s12903-026-08742-4"
    },
    {
      "title": "미국 FDA · 임플란트 선택·위험과 장기 관리",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    }
  ],
  "updated": "2026-12-02",
  "publishedAt": "2026-12-02T09:00:00+09:00"
},
{
  "slug": "tmj-pain-bite-adjustment-irreversible-choice",
  "title": "턱관절이 아프다며 치아를 갈아 물림을 맞추자는데, 해도 될까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "턱관절 통증과 비가역적 교합 조정",
  "concern": "통증은 빨리 줄이고 싶지만 멀쩡한 이를 갈았다가 되돌리지 못할까 걱정돼요",
  "description": "턱관절 통증 때문에 치아를 갈거나 보철·교정으로 물림을 바꾸자는 제안을 받았을 때, 치료 목적과 근거, 가역적 대안과 재평가 기준을 나누어 확인하는 고민 노트입니다.",
  "situation": "홍성에서 턱관절 진료를 알아보다가 물림을 맞추려면 치아를 조금 갈아야 한다는 설명을 들었습니다. 식사 때마다 턱이 아파 빨리 낫고 싶은데, 아프지 않은 치아까지 손대는 것은 망설여집니다. 이번에도 미루면 통증이 오래갈까 불안하고, 동의한 뒤 다른 곳이 닿기 시작하면 어쩌나 걱정될 수 있습니다.",
  "answer": "턱관절 통증을 해결하려는 목적으로 여러 치아를 갈거나 보철·교정으로 물림을 영구적으로 바꾸는 치료는 충분한 효과 근거가 없고 증상을 악화시킬 수도 있어 신중해야 합니다. 먼저 통증의 평가와 되돌릴 수 있는 관리 계획을 설명받으세요. 새 충전물이 먼저 닿는 문제를 확인해 해당 수복물을 조정하는 일과는 목적이 다릅니다.",
  "checks": [
    "어느 부위에서 생기는 어떤 통증을 치료하는지, 치아 자체의 문제와 턱관절·씹는 근육의 문제를 어떻게 구분했는지 확인합니다.",
    "조정 대상이 새로 만든 수복물인지 자연치아인지, 몇 개의 어느 면을 바꾸는지와 목표를 구체적으로 설명받습니다.",
    "치아를 바꾸기 전에 가능한 관리, 재평가 시점, 변화가 없을 때의 다음 단계와 추가 의견이 필요한 조건을 물어봅니다."
  ],
  "choices": [
    {
      "condition": "턱관절 통증만을 이유로 여러 자연치아의 물림을 영구적으로 바꾸자는 경우",
      "option": "시술을 결정하기 전에 진단 근거와 기대 효과, 더 보존적인 대안을 확인하고 필요하면 턱관절·구강안면통증 진료의 추가 의견을 구합니다.",
      "limit": "치아가 닿는 모양을 고르게 만드는 것이 통증 해결을 보장하지 않습니다. 삭제한 자연치아 조직은 저절로 원상 복구되지 않습니다."
    },
    {
      "condition": "최근 치료한 충전물이나 보철물이 먼저 닿는 문제가 확인된 경우",
      "option": "해당 수복물의 접촉과 치아 상태를 평가해 필요한 조정을 상담하고 남는 증상을 다시 확인합니다.",
      "limit": "일부 수복물을 조정하는 판단을 만성 턱 통증을 위해 여러 건강한 치아를 삭제하는 근거로 확대하지 않습니다."
    },
    {
      "condition": "보존적인 관리를 했지만 일상 불편이 계속되는 경우",
      "option": "시행한 방법과 반응을 검토하고 진단 재평가, 관리의 수정 또는 적절한 진료 연계를 논의합니다.",
      "limit": "호전이 더딘 것만으로 비가역적 치료가 다음 순서라고 정하지 않습니다. 새로운 이상 소견이 있으면 별도 평가가 필요합니다."
    }
  ],
  "unknown": "이 글로 현재 받은 치료 권고의 적절성을 판정하거나 개인의 통증 원인을 진단할 수 없습니다. 다만 무엇을 어떤 목적으로 바꾸는지 이해하지 못한 채 영구적인 치료에 동의할 필요는 없습니다.",
  "prepare": [
    "통증이 시작된 시기와 최근 충전·보철 치료 시기를 각각 적고, 먼저 닿는 느낌이 어느 때 생기는지 설명할 준비를 합니다.",
    "받은 검사와 치료 계획, 사용하는 장치·약 정보, 이미 해 본 관리와 그 뒤 달라진 점을 정리합니다.",
    "식사·말하기·하품 중 가장 어려운 행동 하나와 통원 가능한 일정을 적어 상담 목표로 삼습니다."
  ],
  "localHeading": "홍성에서 오실 때는 통증 평가와 치아 삭제 결정을 구분해 준비하세요.",
  "localAdvice": "홍성에서 천안 불당동의 서울비디치과로 방문을 준비하신다면 턱관절 통증과 비가역적 교합 조정에 대해 어떤 설명을 들었는지 예약 시 알려주세요. 기존 자료의 전달 방법과 필요한 진료 범위를 확인하면 첫 상담에서 비교할 내용이 분명해집니다. 방문 당일 특정 처치가 가능하다고 가정하지 말고, 추가 평가나 다른 진료 연계가 필요한 경우의 일정까지 상의하세요.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "이갈이 장치를 결정하기 전 확인할 점",
      "href": "/guide/regret/bruxism"
    },
    {
      "title": "새 충전물이 먼저 닿고 씹을 때 아픈 경우",
      "href": "/concerns/new-filling-feels-high-when-biting"
    }
  ],
  "sources": [
    {
      "title": "미국 국립치과두개안면연구소 NIDCR — 턱관절장애와 교합 치료",
      "href": "https://www.nidcr.nih.gov/health-info/tmd"
    },
    {
      "title": "영국 왕립외과학회·NHS England — 성인 통증성 턱관절장애 지침, 2025 개정",
      "href": "https://www.rcseng.ac.uk/-/media/FDS/Comprehensive-guideline-Management-of-painful-Temporomandibular-disorder-in-adults.pdf"
    },
    {
      "title": "영국교정학회 BOS — 턱관절장애와 교정 환자",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/TEMPOROMANDIBULAR-DISORDERS-TMDS-AND-THE-ORTHODONTIC-PATIENT-2024.pdf"
    }
  ],
  "updated": "2026-12-03",
  "publishedAt": "2026-12-03T09:00:00+09:00"
},
{
  "slug": "noncarious-neck-notch-sensitive-tooth-restoration-choice",
  "title": "치아 목부분이 패였는데 충치는 아니래요. 시리면 바로 메워야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "비우식성 치경부 손상의 시림과 수복 선택",
  "concern": "충치는 아니라는데 파인 자리가 계속 신경 쓰이고, 메우지 않으면 부러질까 걱정돼요",
  "description": "잇몸 가까운 치아 목부분이 패인 비우식성 치경부 손상에서, 시림 관리와 진행 확인, 형태를 메우는 수복의 필요성과 유지 부담을 나누어 살펴보는 노트입니다.",
  "situation": "예산에서 치과 검진을 받다가 치아 목부분이 패였지만 충치는 아니라는 설명을 들었습니다. 찬물을 마시거나 칫솔이 닿으면 찌릿한데, 한쪽에서는 치약을 바꿔 지켜보자 하고 다른 곳에서는 메우는 치료를 이야기합니다. 충치도 아닌 치아를 건드리기는 싫고, 그대로 두면 더 패여 부러질까 걱정될 수 있습니다.",
  "answer": "충치가 아닌 치경부 손상도 시림이나 형태 변화가 생길 수 있지만 모든 부위를 바로 메우는 것은 아닙니다. 충치 등 다른 원인을 구분한 뒤 결손의 범위와 진행, 시림이 생활에 미치는 영향, 남은 치아 구조와 외관을 함께 평가합니다. 민감도 관리와 관찰, 필요한 부위의 수복은 목표가 다르므로 왜 지금 그 방법을 권하는지 설명받으세요.",
  "checks": [
    "패인 자리가 충치인지 비우식성 손상인지, 시림이 그 부위에서 오는지와 다른 치아 문제는 없는지 확인합니다.",
    "현재 손상의 위치·범위와 비교할 이전 자료가 있는지, 관찰한다면 무엇을 언제 다시 볼지 물어봅니다.",
    "충전을 한다면 줄이려는 불편과 회복하려는 형태, 필요한 재료와 이후 점검·수리 가능성을 설명받습니다."
  ],
  "choices": [
    {
      "condition": "구조적 위험이 크지 않고 민감도 관리와 경과 관찰이 적합한 경우",
      "option": "개인에게 맞는 치약이나 불소 관리, 칫솔질·산 노출 관련 요인의 조정과 재평가를 계획합니다.",
      "limit": "덜 시려졌다고 없어졌던 치아 조직이 다시 생기거나 진행 가능성까지 사라졌다는 뜻은 아닙니다."
    },
    {
      "condition": "증상이나 결손 범위·형태·외관 때문에 수복을 검토하는 경우",
      "option": "필요한 부위를 메워 얻을 목표와 보존할 치아 조직, 재료 선택의 이유를 함께 확인합니다.",
      "limit": "충전은 원인이 되는 생활·구강 조건을 모두 없애는 치료가 아닙니다. 사용 중 상태 확인과 필요한 유지 관리가 뒤따릅니다."
    },
    {
      "condition": "시림 양상이 달라지거나 통증의 원인이 분명하지 않은 경우",
      "option": "기존 패임만 원인이라고 생각하지 말고 충치·균열·치아 내부 조직 등 다른 문제를 다시 평가받습니다.",
      "limit": "모양을 가리기 위해 먼저 메우는 것만으로 새로운 통증의 원인을 확인하는 과정이 대신되지는 않습니다."
    }
  ],
  "unknown": "겉으로 보이는 홈의 모양이나 깊이 느낌만으로 충전 필요성을 판단할 수 없습니다. 본인의 사진을 다른 사람의 치료 사진과 비교해 같은 처치를 정하지 말고, 검사에서 확인한 현재 상태와 제안된 치료 목적을 연결해 설명받으세요.",
  "prepare": [
    "어느 치아가 어떤 자극에 시리고 자극이 사라진 뒤에도 아픈지, 최근 달라진 점이 있는지 적습니다.",
    "사용하는 칫솔·치약과 평소 닦는 방법, 자주 마시는 음료, 역류나 구토 증상이 있다면 상담 때 함께 알립니다.",
    "이전 구강 사진이나 진료 기록이 있다면 가져올 방법을 확인하고, 시림·외관·비용 중 가장 먼저 해결하고 싶은 문제를 정합니다."
  ],
  "localHeading": "예산에서 방문할 때는 패인 모양과 실제 불편을 함께 알려주세요.",
  "localAdvice": "예산에서 천안 불당동의 서울비디치과로 오실 계획이라면 비우식성 치경부 손상의 시림과 수복 선택을 상담하고 싶다고 알려주세요. 여러 치아 중 불편한 부위를 구분하고 기존 사진이나 기록의 전달 방법을 확인하면 원인 평가와 치료 범위 설명에 도움이 됩니다. 당일 모두 메울 수 있다고 정해두기보다 필요한 검사와 이후 점검 일정까지 상의하세요.",
  "related": [
    {
      "title": "레진 수복을 결정하기 전 확인할 점",
      "href": "/guide/regret/resin"
    },
    {
      "title": "잇몸이 내려가 뿌리가 보일 때",
      "href": "/concerns/receding-gums-exposed-roots-brushing-blame"
    },
    {
      "title": "드러난 치아 뿌리의 충치와 비수복 관리",
      "href": "/concerns/exposed-root-caries-fluoride-or-filling"
    }
  ],
  "sources": [
    {
      "title": "호주치과의사협회 — 비우식성 치경부 손상 안내",
      "href": "https://teeth.org.au/media/d34dhvwz/ada2022-factsheet-non-carious-cervical-lesions.pdf"
    },
    {
      "title": "미국치과의사협회 MouthHealthy — 민감한 치아의 원인과 치료",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/sensitive-teeth"
    },
    {
      "title": "퀸즐랜드 보건부 — 치아 마모 안내, 2024 검토",
      "href": "https://www.health.qld.gov.au/__data/assets/pdf_file/0013/1411420/Tooth-wear-2024-Final.pdf"
    },
    {
      "title": "호주치과의사협회 — 충전 재료와 이후 관리",
      "href": "https://teeth.org.au/fillings"
    }
  ],
  "updated": "2026-12-03",
  "publishedAt": "2026-12-03T09:00:00+09:00"
},
{
  "slug": "child-peg-lateral-incisor-composite-orthodontic-sequence",
  "title": "아이 앞니 하나가 유난히 작아요. 레진으로 먼저 키울까요, 교정부터 할까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "성장기 왜소 측절치의 레진 수복과 교정 순서",
  "concern": "작은 앞니를 빨리 자연스럽게 만들어 주고 싶은데, 먼저 붙였다가 교정할 때 다시 해야 할까 걱정돼요",
  "description": "아이 위옆앞니가 유난히 작거나 뾰족할 때, 치아 형태와 주변 공간을 함께 평가하고 레진 수복·교정·관찰의 순서, 아이의 희망과 이후 관리 계획을 나누어 확인합니다.",
  "situation": "당진에서 아이 치과 검진을 받다가 위옆앞니 하나가 작고 뾰족하다는 설명을 들었습니다. 충치는 아니라는데 옆에 틈이 보여 아이가 웃을 때 입을 가립니다. 레진으로 키우면 간단하다고 들었지만 다른 상담에서는 교정으로 공간부터 맞추자고 합니다. 지금 외모 때문에 힘든 아이를 계속 기다리게 하기도 미안하고, 먼저 치료했다가 나중에 다시 손대야 할까 걱정됩니다.",
  "answer": "작은 치아의 모양을 보완하는 일과 그 치아가 들어갈 위치·공간을 정하는 일은 함께 계획해야 합니다. 충분한 공간과 적절한 맞물림이 있으면 레진 수복만 검토할 수 있고, 위치나 공간 배분을 바꿔야 하면 교정과 수복의 순서를 맞춥니다. 성장 중이라는 이유로 모든 보완을 미루거나, 작다는 이유로 곧바로 전체 교정을 정하지는 않습니다. 아이가 원하는 변화와 건강한 치아를 보존할 방법부터 확인하세요.",
  "checks": [
    "작은 치아가 충분히 나온 상태인지, 형태 문제 외에 위치·맞물림·다른 영구치의 발달을 확인했는지 묻습니다.",
    "레진으로 만들 최종 폭을 어느 정도로 예상하며 교정 공간 계획에 어떻게 반영하는지 설명받습니다.",
    "지금 보완하는 부분과 이후 다시 조정할 수 있는 부분, 담당자 사이에 계획을 전달할 방법을 구분합니다."
  ],
  "choices": [
    {
      "condition": "현재 위치와 공간이 수복에 적합하다고 평가되면",
      "option": "치아색 재료를 덧붙여 모양을 보완하는 방법과 당장 치료하지 않고 관찰하는 방법을 비교합니다.",
      "limit": "수복만으로 가능한 범위는 진찰로 정하며, 모양을 크게 만들수록 더 좋은 것은 아닙니다."
    },
    {
      "condition": "주변 공간이나 치아 위치를 먼저 조정해야 한다면",
      "option": "교정으로 어떤 공간을 만들고 언제 수복할지 공동 계획을 설명받습니다.",
      "limit": "교정으로 치아 자체가 커지는 것은 아니며 최종 형태 조정과 유지 관리가 별도로 남을 수 있습니다."
    },
    {
      "condition": "성장과 맹출을 지켜보면서 외형 부담을 줄이고 싶다면",
      "option": "현재 단계에서 보존적으로 보완할 수 있는지, 기다린다면 언제 다시 판단할지 상담합니다.",
      "limit": "임시로 보완하는 방법도 누구에게나 가능한 것은 아니며 이후 변경 가능성과 비용 범위를 먼저 확인합니다."
    }
  ],
  "unknown": "사진에서 작아 보인다는 이유만으로 왜소치라고 확정할 수 없습니다. 치아가 나온 정도, 실제 크기와 모양, 주변 치열을 평가해야 합니다. 하나의 작은 치아가 곧 여러 치아의 결손이나 전신질환을 뜻하지도 않습니다. 치료 순서는 나이 숫자만으로 정하지 않으며, 레진의 수명이나 교정 필요 여부를 온라인 사진으로 약속할 수 없습니다.",
  "prepare": [
    "기존 치과 검사·촬영 자료와 작은 치아에 대해 설명받은 내용",
    "아이가 불편해하는 순간과 원하는 변화, 아직 치료하고 싶지 않은 이유",
    "학교 일정과 당진에서 방문 가능한 주기, 수복·교정 비용에서 궁금한 항목"
  ],
  "localHeading": "당진에서 작은 앞니의 수복·교정 순서를 상담한다면",
  "localAdvice": "당진에서 성장기 왜소 측절치의 레진 수복과 교정 순서를 상담하러 오신다면, 기존 자료와 아이가 가장 궁금해하는 질문을 함께 준비해 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 이동과 결석 부담을 예약 때 알리고 첫 평가에서 확인할 범위, 추가 전문 진료가 필요한 경우의 연결 방법을 물어보세요. 방문 당일 모든 수복이나 교정을 시작할 수 있다고 미리 정하지 않습니다.",
  "related": [
    {
      "title": "교정치료 진료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "소아치과 진료 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "앞니 틈, 레진과 교정의 선택 비교",
      "href": "/guide/compare/resin-vs-ortho-gap"
    }
  ],
  "sources": [
    {
      "title": "UCLH NHS — 작은 치아의 형태 수복과 교정·수복 공동 계획",
      "href": "https://www.uclh.nhs.uk/our-services/find-service/dental-services/hypodontia-clinic"
    },
    {
      "title": "영국교정학회 BOS — 발육 중인 치열과 공간 평가 안내",
      "href": "https://bos.org.uk/wp-content/uploads/2023/05/Managing-the-Developing-dentition-2023-1.pdf"
    },
    {
      "title": "NHS — 교정치료 전 평가와 치료 중 구강 관리",
      "href": "https://www.nhs.uk/tests-and-treatments/braces-and-orthodontics/"
    },
    {
      "title": "NHS England·BSPD — 소아·청소년 구강진료 임상 표준, 2026",
      "href": "https://www.england.nhs.uk/long-read/clinical-standard-oral-health-dental-care-children-young-people/"
    }
  ],
  "updated": "2026-12-03",
  "publishedAt": "2026-12-03T09:00:00+09:00"
},
{
  "slug": "juvenile-arthritis-jaw-growth-orthodontic-coordination",
  "title": "소아 관절염이 있는 아이, 턱이 안 아파도 교정 전에 확인해야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "소아 특발성 관절염 아이의 턱관절·성장 평가와 교정 협진",
  "concern": "관절염 치료만으로도 힘든 아이에게 검사를 더 권하니, 꼭 필요한지 또 다른 부담을 주는 건 아닌지 걱정돼요",
  "description": "소아 특발성 관절염을 진단받은 아이가 교정을 고민할 때, 통증과 턱관절 염증·성장 변화를 구분하고 영상검사의 목적, 소아류마티스 진료와 치과의 역할, 일상 불편과 추적 계획을 확인합니다.",
  "situation": "서산에서 소아 특발성 관절염 치료를 받는 아이가 치아교정 상담을 시작했습니다. 턱이 아프다는 말은 한 적이 없는데 턱관절과 성장 상태를 함께 확인하자는 설명을 들었습니다. 약과 정기검사만으로도 아이가 지쳐 있는데 또 검사를 늘려야 하나 싶습니다. 다른 관절은 안정적이라고 들었고 밥도 먹는데, 혹시 지금까지 턱 문제를 놓친 것인지 죄책감까지 듭니다.",
  "answer": "이미 소아 특발성 관절염을 진단받은 아이는 턱 통증이 없더라도 턱관절의 기능과 성장 변화를 살필 필요가 있습니다. 다만 이 말이 모든 아이에게 즉시 같은 영상을 찍거나 교정을 중단해야 한다는 뜻은 아닙니다. 현재 염증을 확인하는 일, 남아 있는 기능·성장 문제를 평가하는 일, 치아를 움직이는 계획을 나누고 소아류마티스 진료팀과 치과가 정보를 공유해야 합니다.",
  "checks": [
    "소아류마티스 진료팀이 턱관절 상태를 알고 있는지, 치과에서 확인한 변화가 전달됐는지 묻습니다.",
    "입 벌리기·씹기·맞물림과 얼굴 성장의 기준 자료, 다음 비교 시점을 확인합니다.",
    "영상으로 답하려는 질문과 검사 결과에 따라 바뀔 치료 계획을 설명받습니다."
  ],
  "choices": [
    {
      "condition": "통증은 없지만 아직 턱 기능과 성장 평가를 받지 않았다면",
      "option": "병력과 현재 진찰을 바탕으로 기준 상태를 기록하고 필요한 추적·추가 평가 계획을 세웁니다.",
      "limit": "증상이 없다는 사실만으로 턱관절 상태를 확정하거나, 반대로 문제가 있다고 단정하지 않습니다."
    },
    {
      "condition": "입 벌리기나 씹기가 달라지고 성장·맞물림 변화가 보인다면",
      "option": "변화를 소아류마티스 진료팀과 치과에 알리고 전문 평가나 영상검사 필요성을 상의합니다.",
      "limit": "겉모습만으로 활성 염증인지 이전 손상의 영향인지 구분할 수 없습니다."
    },
    {
      "condition": "교정 장치나 성장기 치료를 제안받았다면",
      "option": "현재 관절 상태와 치료 목표를 함께 확인하고 염증 관리와 교정의 시작·조정 계획을 맞춥니다.",
      "limit": "교정이 관절염 약을 대신하거나 성장 결과를 보장하는 것은 아닙니다."
    }
  ],
  "unknown": "이 글은 소아 특발성 관절염을 이미 진단받은 아이의 상담 준비를 위한 안내입니다. 턱이 작거나 치아가 고르지 않다는 사실만으로 관절염을 의심하거나 진단하지 않습니다. 영상검사의 종류·시점, 교정 가능 여부와 약 조절은 병력·진찰·필요한 검사를 함께 보고 정합니다. 보호자가 처방약을 임의로 줄이거나 끊지 마세요.",
  "prepare": [
    "관절염 진단과 최근 진료 요약, 복용·주사 약 목록 및 담당 진료팀 연락 방법",
    "이전 치과·턱관절 영상과 교정 자료, 입 벌리기·씹기·맞물림이 달라진 시점",
    "아이의 식사·양치·진료 자세에서 어려운 점과 서산에서 이동 가능한 일정"
  ],
  "localHeading": "서산에서 관절염이 있는 아이의 교정 상담을 준비한다면",
  "localAdvice": "서산에서 소아 특발성 관절염 아이의 턱관절·성장 평가와 교정 협진을 상담한다면, 기존 진료 자료와 소아류마티스 담당기관 정보를 먼저 준비해 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 이동 부담을 알리고 치과에서 확인할 범위, 별도 전문기관 평가가 필요한 경우의 의뢰와 자료 전달 방법을 상의하세요. 한 번의 방문으로 모든 검사와 협진이 끝난다고 미리 기대하기보다 담당 역할과 다음 연락 순서를 확인하는 것이 좋습니다.",
  "related": [
    {
      "title": "교정치료 진료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "턱관절 진료 가이드",
      "href": "/guide/inside-out/tmj"
    },
    {
      "title": "소아치과 진료 가이드",
      "href": "/guide/inside-out/pediatric"
    }
  ],
  "sources": [
    {
      "title": "미국류마티스학회 ACR — 2026 소아 특발성 관절염 지침 요약",
      "href": "https://assets.contentstack.io/v3/assets/bltee37abb6b278ab2c/blt4e307b8933591fa5/jia-guidelines-summary-2026.pdf"
    },
    {
      "title": "국제 다학제 합의 — 소아 특발성 관절염의 턱관절·안면 관리, 2023",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10100353/"
    },
    {
      "title": "미국 국립보건원 NIAMS — 소아 관절염의 치료·다학제 관리, 2024 검토",
      "href": "https://www.niams.nih.gov/health-topics/juvenile-arthritis/diagnosis-treatment-and-steps-to-take"
    },
    {
      "title": "온타리오 치과위생사 규제기관 CDHO — 소아 관절염과 구강 기능",
      "href": "https://cdho.org/factsheets/juvenile-arthritis/"
    },
    {
      "title": "캐나다치과의사협회 JCDA — 소아병원 턱관절 클리닉의 협진 연구, 2025",
      "href": "https://jcda.ca/p2"
    }
  ],
  "updated": "2026-12-03",
  "publishedAt": "2026-12-03T09:00:00+09:00"
},
{
  "slug": "oral-lichenoid-lesion-restoration-replacement-choice",
  "title": "금속 보철물 옆에 하얀 병변이 생겼어요. 알레르기 검사를 하고 보철을 바꿔야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "보철물 접촉 부위의 구강 태선양 병변",
  "concern": "입안이 따갑지만 멀쩡한 보철물을 모두 뜯어내야 할까 봐 검사부터 망설여져요",
  "description": "특정 보철물에 닿는 입안 점막의 하얀 병변이 있을 때 접촉 반응의 평가, 패치검사의 한계, 필요한 범위의 교체와 추적 관찰을 구분하는 고민 노트입니다.",
  "situation": "천안에서 치과를 다니다 볼 안쪽 하얀 자국이 오래된 금속 보철물과 닿는다는 말을 들었습니다. 맵게 먹으면 따갑지만 치아 자체는 아프지 않습니다. 알레르기 검사를 하면 입안의 금속을 전부 바꿔야 할까 봐 비용과 치료 기간부터 걱정되고, 그대로 두었다가 병변이 나빠지지는 않을지 마음이 놓이지 않을 수 있습니다.",
  "answer": "보철물 옆 병변은 위치와 모양, 생긴 시기, 복용약 등 여러 단서를 함께 평가해야 합니다. 필요하면 조직검사나 접촉 알레르기 검사를 검토하지만 패치검사 양성 하나가 원인을 확정하거나 모든 금속의 제거를 뜻하지 않습니다. 관련성이 확인되는 재료의 교체 범위와 기대 효과, 남는 병변의 추적 계획을 따로 상의하세요.",
  "checks": [
    "병변이 어느 재료와 실제로 닿는지, 다른 부위에도 있는지와 표면 변화가 기록됐는지 확인합니다.",
    "패치검사나 조직검사가 각각 어떤 질문에 답하는지, 결과에 따라 계획이 어떻게 달라지는지 듣습니다.",
    "교체할 특정 치아와 재료, 남은 치아에 대한 부담, 교체 뒤에도 진료를 이어갈 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "특정 보철물과 병변의 연관성이 아직 불분명한 경우",
      "option": "입안 진찰과 병력 확인을 먼저 하고 필요에 따라 구강내과·피부과 등에서 추가 평가를 받습니다.",
      "limit": "금속 옆에 있다는 사실이나 피부검사 결과 하나만으로 입안의 모든 재료를 원인으로 묶지 않습니다."
    },
    {
      "condition": "담당팀이 특정 재료와의 접촉 반응을 의심하거나 관련 근거를 확인한 경우",
      "option": "문제가 의심되는 범위의 교체 필요성과 대체 재료, 치아를 보존할 방법을 함께 논의합니다.",
      "limit": "교체하면 병변이 반드시 없어지는 것은 아닙니다. 다른 위치의 온전한 보철물을 일괄 제거하는 결정과 구분합니다."
    },
    {
      "condition": "병변이 변하거나 낫지 않는 궤양·덩이가 함께 있는 경우",
      "option": "알레르기 검사 예약과 별개로 치과나 관련 진료과에 변화를 알리고 재평가 시점을 상의합니다.",
      "limit": "보철물 탓이라고 추정해 필요한 병변 검사와 진료를 미루지 않습니다."
    }
  ],
  "unknown": "사진이나 이 글만으로 편평태선, 접촉성 반응, 다른 구강 병변을 구분할 수 없습니다. 교체할 재료와 범위, 추가 검사의 필요성은 현재 진찰과 기존 검사 결과를 종합해야 정할 수 있습니다.",
  "prepare": [
    "보철 치료 시기와 병변을 처음 알게 된 때, 따가움을 느끼는 음식과 부위를 적습니다.",
    "복용약·구강용품 목록과 과거 알레르기 검사 결과, 알고 있는 보철 재료 정보를 준비합니다.",
    "교체 비용 중 가장 부담되는 부분과 가능한 방문 일정을 정리해 검사·치료·추적을 나누어 문의합니다."
  ],
  "localHeading": "천안에서 병변 평가와 보철 상담을 함께 준비하는 방법",
  "localAdvice": "천안 불당동의 서울비디치과로 방문하실 때는 보철물 접촉 부위의 구강 태선양 병변을 의심한다는 설명을 들었는지 알려주세요. 병변 검사와 보철 상태 평가, 필요한 진료 연계는 서로 다른 과정일 수 있습니다. 가져갈 자료와 먼저 받을 평가를 문의하고, 방문 당일 패치검사나 보철 교체가 모두 가능하다고 가정하지 말고 이후 일정을 함께 상의하세요.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입안 편평태선이라는 설명을 처음 들었다면",
      "href": "/concerns/white-lacy-mouth-patches-oral-lichen-planus"
    },
    {
      "title": "아말감을 예방 목적으로 전부 바꿀지 고민한다면",
      "href": "/concerns/old-amalgam-filling-mercury-removal-worry"
    }
  ],
  "sources": [
    {
      "title": "미국구강내과학회 AAOM — 구강 접촉 알레르기의 평가와 재료 교체 입장문",
      "href": "https://www.aaom.com/index.php?option=com_content&view=article&id=183:clinical-practice-statements-oral-contact-allergy&catid=24:clinical-practice-statement&Itemid=180"
    },
    {
      "title": "FDI 유럽지역기구 ERO — 구강 태선양 병변의 검사와 근거 한계",
      "href": "https://www.erodental.org/assets/documents/publications/ero-publications/Oral-Cancer-Prevention.pdf"
    },
    {
      "title": "Leicester NHS — 구강 편평태선과 유사 반응, 2026 검토",
      "href": "https://yourhealth.leicestershospitals.nhs.uk/library/musculoskeletal-specialist-surgery-mss/maxillofacial/984-lichen-planus-in-the-mouth/file"
    },
    {
      "title": "NHS — 지속되는 구강 병변과 진료가 필요한 변화, 2026 검토",
      "href": "https://www.nhs.uk/conditions/mouth-cancer/symptoms/"
    },
    {
      "title": "미국 FDA — 치과용 아말감과 의학적 필요 없는 제거의 위험",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-amalgam-fillings"
    }
  ],
  "updated": "2026-12-04",
  "publishedAt": "2026-12-04T09:00:00+09:00"
},
{
  "slug": "dental-crown-material-metal-or-tooth-coloured-choice",
  "title": "같은 어금니인데 치과마다 크라운 재료를 다르게 권해요. 무엇을 기준으로 골라야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "어금니 크라운 재료 선택",
  "concern": "보기 좋은 치아색을 고르자니 깨질까 걱정되고, 금속으로 하면 웃을 때 신경 쓰일 것 같아요",
  "description": "어금니 크라운 재료에 대해 서로 다른 설명을 들었을 때 심미성·남은 치아·물림 공간·수복 설계와 관리 부담을 함께 비교해 결정하도록 돕는 고민 노트입니다.",
  "situation": "아산에서 어금니 크라운 치료를 준비하며 금속과 치아색 재료를 비교하고 있습니다. 오래 쓰려면 금속이 낫다는 말과 요즘 치아색 재료도 튼튼하다는 말을 모두 들으니 무엇을 믿고 골라야 할지 어렵습니다. 웃을 때 보이는 것이 신경 쓰이지만, 비용을 들여 예쁜 재료를 골랐다가 일찍 깨지면 자신의 선택을 후회할까 걱정될 수 있습니다.",
  "answer": "재료가 단단하다는 사실만으로 크라운과 그 안의 치아를 오래 쓸 수 있다고 보장하지는 않습니다. 남은 치아와 물림 공간, 씹는 힘, 재료의 구체적인 종류와 설계, 맞음새·관리 조건을 함께 봐야 합니다. 가능한 선택지마다 내 치아에서 얻는 이점과 감수할 부담이 무엇인지 설명받고, 외관과 비용에 대한 우선순위도 함께 전하세요.",
  "checks": [
    "치아 전체를 덮을 필요성이 확인됐는지, 재료별로 확보할 공간과 남길 수 있는 치아가 어떻게 다른지 묻습니다.",
    "치아색 재료의 정확한 종류와 구조, 맞은편 치아와 접촉면의 관리가 어떻게 계획되는지 확인합니다.",
    "제작 전 선택할 항목과 최종 접착 전 확인할 항목, 파손·탈락이나 통증이 생겼을 때 점검 절차를 알아둡니다."
  ],
  "choices": [
    {
      "condition": "금속이 보이는 부담보다 기능과 치아 보존 조건을 우선하고 싶은 경우",
      "option": "금속 크라운이 현재 치아와 물림에 적합한 이유, 실제 보이는 범위와 필요한 치아 삭제를 비교해 듣습니다.",
      "limit": "금속이라고 모두 같은 합금이나 설계가 아니고 충치·탈락·치아 자체의 문제를 없애지는 않습니다."
    },
    {
      "condition": "웃거나 말할 때 보이는 치아색이 중요한 경우",
      "option": "적용 가능한 세라믹 또는 금속-세라믹의 종류를 확인하고 색과 두께·물림 조건을 함께 상담합니다.",
      "limit": "치아색이라는 이름만으로 성질이 같지 않습니다. 심미성이 높은 선택이 모든 치아에서 가장 유리한 것은 아닙니다."
    },
    {
      "condition": "가격 차이가 부담돼 재료를 결정하지 못한 경우",
      "option": "추천 이유와 포함된 치료·관리 항목을 같은 기준으로 확인하고, 감당 가능한 선택지와 결정 시점을 상의합니다.",
      "limit": "비싼 재료가 개인의 수명을 보장하거나 낮은 가격이 곧 부적절한 치료를 뜻하지 않습니다."
    }
  ],
  "unknown": "이 글만으로 특정 재료나 제품을 권할 수 없습니다. 치아가 남아 있는 양과 위치, 기존 수복·신경치료 상태, 씹는 습관과 반대편 치아를 확인해야 개인에게 가능한 선택 범위를 정할 수 있습니다.",
  "prepare": [
    "추천받은 재료 이름과 설명, 같은 치아에 대한 치료계획서를 가능한 범위에서 준비합니다.",
    "웃거나 말할 때 얼마나 보이는지가 걱정되는지, 이전 보철이 깨지거나 빠진 경험과 이갈이 여부를 알립니다.",
    "치료비 상한만이 아니라 통원과 이후 관리에 쓸 수 있는 시간, 꼭 지키고 싶은 외관 조건을 정리합니다."
  ],
  "localHeading": "아산에서 크라운 상담을 오실 때는 같은 조건을 비교해 주세요.",
  "localAdvice": "아산에서 천안 불당동의 서울비디치과로 방문을 준비하신다면 어금니 크라운 재료 선택 중이라는 점과 서로 다르게 들은 설명을 알려주세요. 기존 자료를 가져갈 방법과 첫날 평가할 범위를 확인하면 상담이 구체적이 됩니다. 재료만 바꿔 당일 끝낼 수 있다고 가정하지 말고, 치아 준비·제작·맞음새 확인과 이후 점검에 필요한 일정을 상의하세요.",
  "related": [
    {
      "title": "크라운 치료 전 확인할 고민 가이드",
      "href": "/guide/regret/crown"
    },
    {
      "title": "전체 크라운보다 일부만 덮을 수 있는지 고민한다면",
      "href": "/concerns/onlay-or-full-crown-for-damaged-molar"
    },
    {
      "title": "크라운을 씌운 치아의 경계에 충치가 생겼다면",
      "href": "/concerns/crown-recurrent-decay-under-margin"
    }
  ],
  "sources": [
    {
      "title": "Leeds NHS — 크라운 재료·치아 보존과 관리, 2025 검토",
      "href": "https://www.leedsth.nhs.uk/patients/resources/crowns/"
    },
    {
      "title": "미국치과의사협회 ADA — 간접 수복 재료의 특성과 장기 결과의 한계",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/materials-for-indirect-restorations"
    },
    {
      "title": "Bristol Dental School — 크라운 제작·시적·위험과 후속 관리",
      "href": "https://www.bristol.ac.uk/media-library/sites/dental/patient-leaflets/dental-crowns-patient-information.pdf"
    },
    {
      "title": "호주 공공보건 healthdirect — 크라운 재료 선택과 합병증·상담 질문, 2025 검토",
      "href": "https://www.healthdirect.gov.au/procedures/dental-procedures-and-appliances/dental-crown-procedure"
    }
  ],
  "updated": "2026-12-04",
  "publishedAt": "2026-12-04T09:00:00+09:00"
},
{
  "slug": "teen-vaping-dry-mouth-dental-disclosure",
  "title": "전자담배를 쓰는 청소년 아이가 입이 마르대요. 치과에서 혼날까 봐 말을 안 해요.",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "청소년 전자담배·입마름",
  "concern": "말하면 혼날까 봐 진료를 피합니다",
  "description": "홍성에서 전자담배를 사용하는 청소년의 입마름 때문에 걱정될 때, 원인을 단정하지 않고 구강 검사와 중단 지원을 연결하며 아이가 진료에서 말할 수 있도록 준비하는 방법을 살펴봅니다.",
  "situation": "홍성에서 중고등학생 아이를 키우고 있습니다. 아이가 전자담배를 사용한다는 사실을 알게 된 뒤 입이 끈적하고 마르다는 말도 들었습니다. 치과에 가자고 하면 사용 사실이 알려져 혼날까 봐 싫다고 하니, 잇몸과 충치가 걱정되면서도 대화를 어떻게 시작할지 막막합니다.",
  "answer": "입마름이 전자담배 때문이라고 바로 확정하지 말고, 사용 이력과 복용약·증상을 함께 알린 뒤 치아와 잇몸을 검사받으세요. 전자담배는 청소년에게 안전한 제품이 아니며 중단을 위한 도움이 필요합니다. 구강 문제를 치료하는 일과 니코틴 사용을 멈추도록 지원하는 일은 함께 진행할 수 있습니다. 혼내겠다는 예고보다 진료에서 어떤 내용을 누구와 나눌지 먼저 설명받도록 돕는 것이 출발점입니다.",
  "checks": [
    "입마름이 시작된 때와 식사·대화·수면에서 불편한 순간, 통증이나 잇몸 변화를 정리합니다.",
    "전자담배 사용과 다른 담배·니코틴 제품, 처방약·일반약을 아는 범위에서 의료진에게 알립니다.",
    "청소년이 직접 이야기할 시간, 보호자가 도울 부분, 추가 의료 상담이 필요한 범위를 확인합니다."
  ],
  "choices": [
    {
      "condition": "입마름이나 구강 불편이 지속된다면",
      "option": "치과에서 원인과 현재 손상 여부를 살피고 예방·치료·다음 점검 계획을 나누어 받습니다.",
      "limit": "전자담배 사용 사실만으로 모든 충치나 잇몸 문제의 원인을 정하지 않습니다."
    },
    {
      "condition": "중단하고 싶지만 자꾸 다시 사용한다면",
      "option": "청소년 진료 담당자와 금연 지원을 상의하며 어려운 상황과 필요한 도움을 구체적으로 정합니다.",
      "limit": "성인용 금연약이나 니코틴 대체제를 스스로 고르거나 다른 사람의 제품을 나누어 쓰지 않습니다."
    },
    {
      "condition": "아이와 부모가 이 문제를 꺼낼 때마다 다툰다면",
      "option": "구강 불편의 평가를 우선 연결하고, 의료진과 대화의 순서와 설명 범위를 먼저 의논합니다.",
      "limit": "사용 사실을 숨기라고 하거나 모든 상담 내용이 반드시 비밀이라고 약속하지 않습니다."
    }
  ],
  "unknown": "입이 마르는 느낌이나 치아의 색만으로 전자담배 사용, 니코틴 의존의 정도, 특정 질병을 진단할 수 없습니다. 알려진 사용 사실이 있어도 다른 원인과 현재 구강 상태를 확인하는 과정이 필요합니다.",
  "prepare": [
    "현재 먹는 약과 자주 사용하는 구강 제품의 이름 또는 사진",
    "사용 제품에서 알고 있는 정보와 대략적인 사용 경과, 중단을 시도했을 때 어려웠던 점",
    "아이와 보호자가 각각 묻고 싶은 질문, 등하교와 이동 때문에 가능한 방문 시간"
  ],
  "localHeading": "홍성에서 아이와 첫 상담을 준비한다면",
  "localAdvice": "홍성에서 청소년 전자담배·입마름 상담을 위해 이동한다면 접수 때 구강 불편과 아이의 대화 부담을 간단히 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 치과 검사 범위와 별도 청소년·금연 상담 연결 필요를 문의하고, 모든 평가나 중단 지원이 한 번의 방문에 끝난다고 가정하지 마세요.",
  "related": [
    {
      "title": "소아·청소년 치과 상담 준비",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "입마름과 반복 충치를 함께 살펴볼 때",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    },
    {
      "title": "입냄새 때문에 사람들과 말하기가 어려울 때",
      "href": "/concerns/bad-breath-despite-brushing-afraid-to-talk"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 전자 니코틴 전달 제품 정책, 2024 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_electroniccig.pdf"
    },
    {
      "title": "미국 질병통제예방센터 CDC · 청소년 전자담배 사용과 니코틴",
      "href": "https://www.cdc.gov/tobacco/e-cigarettes/youth.html"
    },
    {
      "title": "미국소아과학회 AAP · 청소년 구강건강과 전자담배, 2026",
      "href": "https://www.healthychildren.org/English/healthy-living/oral-health/Pages/teen-dental-health-risks-parents-should-know.aspx"
    },
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · 입마름의 원인·검사·관리",
      "href": "https://www.nidcr.nih.gov/health-info/dry-mouth"
    },
    {
      "title": "미국소아과학회 AAP · 청소년 전자담배 상담과 중단 지원 도구, 2026",
      "href": "https://www.aap.org/en/patient-care/tobacco-control-and-prevention/youth-tobacco-cessation-toolkits/e-cigarettes-and-vaping-toolkit/"
    },
    {
      "title": "미국 질병통제예방센터 CDC · 전자담배 중단과 의료인 도움",
      "href": "https://www.cdc.gov/tobacco/e-cigarettes/quitting.html"
    }
  ],
  "updated": "2026-12-04",
  "publishedAt": "2026-12-04T09:00:00+09:00"
},
{
  "slug": "teen-periodontitis-bone-loss-before-braces",
  "title": "충치 없는 중학생인데 잇몸뼈가 줄었대요. 양치 문제일까요, 다른 검사도 필요할까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "청소년 치주질환",
  "concern": "어린 나이에 잇몸뼈가 줄었다니 이유를 모르겠어요",
  "description": "예산에서 중학생 자녀의 잇몸뼈 손실을 들었을 때, 성장기 변화와 실제 지지조직 손실을 구분하고 가족력·건강 이력에 따른 추가 검사와 치료 순서를 이해하는 고민노트입니다.",
  "situation": "예산에서 중학생 아이의 교정 상담을 받다가 충치는 없지만 일부 잇몸뼈가 줄어 보인다는 말을 들었습니다. 양치할 때 피가 조금 난다는 말은 들었어도 아직 어린데 풍치일 거라고는 생각하지 못했습니다. 더 잘 닦게 하면 되는지, 몸에 다른 문제가 있는지 걱정되고 검사부터 어디서 받아야 할지 모르겠습니다.",
  "answer": "청소년에게도 치주질환이 생길 수 있지만, 성장 중인 치아 주변의 변화와 실제 지지조직 손실을 구분하는 검사가 필요합니다. 충치 유무나 엑스레이 한 장만으로 원인과 예후를 정하지 않습니다. 치아가 난 정도, 잇몸 검사와 영상, 과거 변화·가족력·건강 이력을 함께 살펴 추가 검사나 소아·치주 진료의 연결이 필요한지 판단합니다. 양치 탓이나 전신질환 탓으로 먼저 결론 내리지 않는 것이 중요합니다.",
  "checks": [
    "어느 치아에서 잇몸뼈 또는 치아를 붙잡는 조직의 손실을 의심했는지, 검사 근거를 확인합니다.",
    "치아가 난 정도와 잇몸 출혈·주머니 깊이·흔들림을 함께 기록하고 이전 자료와 비교할 수 있는지 묻습니다.",
    "가족의 이른 치아 상실, 아이의 병력·복용약과 다른 몸의 변화에 따라 추가 평가가 필요한지 상담합니다."
  ],
  "choices": [
    {
      "condition": "성장기 변화와 잇몸 염증의 구분이 먼저 필요하다면",
      "option": "소아·청소년의 발육 상태를 고려한 치주 검사를 받고 진단에 필요한 자료를 모읍니다.",
      "limit": "검사 수치 하나를 인터넷의 성인 기준에 대입해 집에서 병의 단계를 정하지 않습니다."
    },
    {
      "condition": "실제 치주 지지조직 손실이 확인된다면",
      "option": "질환의 범위와 위험 요인을 평가하고 필요한 잇몸 치료와 추적 계획을 세웁니다.",
      "limit": "어리니 저절로 회복한다거나 모든 치아를 잃게 된다고 단정하지 않습니다."
    },
    {
      "condition": "병력이나 다른 소견 때문에 전신 평가가 필요하다면",
      "option": "치과 자료를 소아청소년 진료 담당자와 공유하고 필요한 검사와 치료를 연결합니다.",
      "limit": "모든 아이에게 같은 혈액·유전자 검사를 일괄 시행한다는 뜻은 아닙니다."
    }
  ],
  "unknown": "얼마나 빨리 변했는지와 원인은 한 번의 사진만으로 모두 알 수 없습니다. 가족 중 비슷한 일이 있어도 같은 병이 확정되는 것은 아니고, 가족력이 없다고 치주질환을 배제할 수도 없습니다. 치료 후의 반응을 보며 판단을 갱신해야 할 수 있습니다.",
  "prepare": [
    "보유한 최근·이전 치과 영상과 잇몸 검사, 교정 상담에서 받은 설명",
    "출혈·흔들림·씹기 불편이 시작된 때와 유치가 빠진 경과 중 특이했던 점",
    "진단받은 질환·복용약, 가족의 이른 치아 상실이나 잇몸 치료 이력을 아는 범위에서 정리"
  ],
  "localHeading": "예산에서 청소년의 잇몸 검사를 준비한다면",
  "localAdvice": "예산에서 청소년 치주질환 상담을 위해 천안으로 이동한다면 교정 가격 상담만이 아니라 잇몸뼈 손실 소견을 확인하려는 방문임을 먼저 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 소아·치주 평가와 필요시 다른 의료기관의 진료가 어떻게 연결되는지 문의하고, 한 번의 방문으로 모든 원인이 확정될 것이라 기대하지 마세요.",
  "related": [
    {
      "title": "소아·청소년 치과 진료 준비",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "치아교정 전 검사와 목표 이해하기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "스케일링 뒤 잇몸 속 치료를 더 권유받았을 때",
      "href": "/concerns/deep-gum-treatment-after-recent-scaling"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 소아 치주질환 평가와 협진, 2024 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_periotherapy26.pdf"
    },
    {
      "title": "유럽치주학회 EFP·유럽소아치과학회 EAPD · 소아·청소년 치주질환 합의, 2026",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/jcpe.70033"
    },
    {
      "title": "영국치주학회 BSP·영국소아치과학회 BSPD · 18세 미만 치주검사 지침, 2021",
      "href": "https://www.bsperio.org.uk/assets/downloads/Updated_BSP_BSPD_Perio_Guidelines_for_the_Under_18s_2021_FINAL_270921_vc_PDF_version.pdf"
    },
    {
      "title": "미국 국립치과두개안면연구소 NIDCR · 치주질환 검사와 치료의 기본",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    }
  ],
  "updated": "2026-12-04",
  "publishedAt": "2026-12-04T09:00:00+09:00"
},
{
  "slug": "root-canal-single-or-multiple-visits-work-burden",
  "title": "신경치료를 한 번에 끝낼 수는 없나요? 여러 번 휴가를 내기가 어려워요.",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "신경치료의 단회·분할 진료 선택",
  "concern": "치아는 살리고 싶은데 반복해서 일을 비우기 어려워 치료 시작부터 망설여져요",
  "description": "신경치료가 필요한 성인이 반복 내원과 긴 진료 사이에서 고민할 때, 단회·분할 치료의 조건과 근관치료 이후 수복, 실제로 지킬 수 있는 일정을 함께 확인하는 노트입니다.",
  "situation": "당진에서 일을 하며 신경치료를 권유받았습니다. 치과를 한 번 다녀오려면 근무를 바꾸거나 휴가를 내야 하는데, 몇 번 더 와야 한다는 말을 듣고 시작할 엄두가 나지 않을 수 있습니다. 한 번에 끝낸다는 안내도 보여서 지금 계획이 꼭 필요한지 궁금하고, 횟수를 줄여 달라고 하면 치아를 대충 치료해 달라는 뜻으로 들릴까 말하기 조심스럽습니다.",
  "answer": "신경치료를 한 번에 하느냐 나누어 하느냐는 방문 횟수만으로 좋고 나쁨을 정할 문제가 아닙니다. 진단과 근관의 복잡도, 필요한 처치, 충분한 진료 시간과 환자분이 감당할 수 있는 조건을 함께 봅니다. 단회 근관치료가 가능해도 최종 수복과 추적 방문이 모두 끝나는 것은 아니므로, 각 방문의 목적과 계획이 바뀌는 기준까지 확인하세요.",
  "checks": [
    "내 치아에서 방문을 나누려는 이유가 감염·복잡도·진료 시간 중 무엇인지 설명을 듣습니다.",
    "말하는 방문 횟수에 첫 검사, 근관 충전, 최종 수복과 경과 확인이 각각 포함되는지 확인합니다.",
    "긴 한 번과 짧은 여러 번 중 실제로 감당할 수 있는 일정, 중간에 문제가 생겼을 때 연락할 경로를 상의합니다."
  ],
  "choices": [
    {
      "condition": "필요한 근관 처치를 한 번의 충분한 진료에서 마칠 수 있는 경우",
      "option": "담당자가 적합성을 평가한 뒤 단회 접근의 가능성과 그날 마치는 범위를 논의합니다.",
      "limit": "예약 횟수를 먼저 확정해 소독·밀봉이나 안전을 위한 필요한 단계를 줄이지는 않습니다."
    },
    {
      "condition": "복잡한 근관이나 현재 상태 때문에 처치를 나누는 것이 필요한 경우",
      "option": "이번에 하는 일과 다음 방문 전에 확인할 조건을 나누고, 지킬 수 있는 간격을 함께 정합니다.",
      "limit": "여러 번 온다는 이유만으로 치료가 실패했거나, 반대로 더 꼼꼼하다고 단정할 수 없습니다."
    },
    {
      "condition": "통증이나 부기 때문에 우선 처치가 필요한 경우",
      "option": "응급 증상 평가와 이후 계획된 근관치료·수복 일정을 구분해 안내받습니다.",
      "limit": "증상이 가라앉은 첫 방문을 치료 전체의 완료로 이해하거나 휴가가 날 때까지 임의로 미루지 않습니다."
    }
  ],
  "unknown": "영상만 보거나 다른 사람의 진료 횟수와 비교해 내 치아의 횟수를 정할 수는 없습니다. 진찰과 실제 처치 중 확인되는 상태에 따라 계획이 달라질 수 있고, 단회·분할 어느 쪽도 치아의 장기 결과를 보장하지 않습니다.",
  "prepare": [
    "이미 받은 영상과 치료 계획이 있다면 준비하고, 처음 치료인지 재치료인지 알려주세요.",
    "가능한 요일과 한 번에 머물 수 있는 시간, 앞으로 출장이 예정된 기간을 적습니다.",
    "오래 입을 벌릴 때의 턱 불편, 이전 마취 경험과 건강·복용약 정보를 함께 전달합니다."
  ],
  "localHeading": "당진에서 반복 이동을 줄일 계획을 상담할 때",
  "localAdvice": "당진에서 천안 불당동 서울비디치과로 이동하신다면 신경치료의 단회·분할 진료 선택을 상담하고 싶다고 알려주세요. 가능한 방문 시간과 치료할 치아의 기록을 먼저 전달하고, 검사와 본 치료를 같은 날 진행할 수 있는지는 예약 단계에서 확인하세요. 방문 횟수나 당일 완료를 가정하지 말고 최종 수복까지 이어갈 일정과 예상 밖 증상에 연락할 방법을 함께 정리하는 것이 좋습니다.",
  "related": [
    {
      "title": "신경치료 단계와 치아 보호 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "이사 때문에 중단한 신경치료를 이어가려면",
      "href": "/concerns/unfinished-root-canal-after-moving"
    },
    {
      "title": "신경치료 뒤 크라운 비용과 시기가 걱정될 때",
      "href": "/concerns/root-canal-finished-crown-cost-delay"
    }
  ],
  "sources": [
    {
      "title": "유럽근관치료학회 ESE — 2023 S3 진료지침, R3.4",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/iej.13974"
    },
    {
      "title": "미국근관치료학회 AAE — 신경치료 단계와 최종 수복",
      "href": "https://www.aae.org/patients/root-canal-treatment/what-is-a-root-canal/root-canal-explained/"
    },
    {
      "title": "Leeds NHS — 신경치료의 복잡도와 방문 계획",
      "href": "https://www.leedsth.nhs.uk/patients/resources/understanding-your-endodontic-root-canal-treatment/"
    },
    {
      "title": "NHS — 신경치료 과정과 방문 사이 임시 충전",
      "href": "https://www.nhs.uk/tests-and-treatments/root-canal-treatment/"
    },
    {
      "title": "NHS — 치성 농양의 신속 진료와 응급 기준",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-05",
  "publishedAt": "2026-12-05T09:00:00+09:00"
},
{
  "slug": "benign-parotid-tumour-surgery-facial-nerve-worry",
  "title": "귀밑 침샘에 생긴 혹이 양성이라는데, 꼭 수술해야 하나요? 얼굴 신경이 다칠까 무서워요.",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "양성 추정 이하선 종양의 관찰·수술 결정",
  "concern": "암은 아니라는데 수술을 권하니 이유가 헷갈리고, 웃는 모습이 달라질까 두려워요",
  "description": "귀밑 이하선 종괴가 양성으로 추정된다는 설명을 들었을 때 검사로 확인된 범위, 종양 종류별 관찰과 수술, 안면신경 위험과 전문 진료에서 물어볼 내용을 구분하는 고민 노트입니다.",
  "situation": "서산에서 귀밑의 통증 없는 혹을 검사받고 양성 쪽으로 보인다는 말을 들었습니다. 안심하려던 순간 수술과 얼굴 신경에 대한 설명이 이어져 마음이 복잡할 수 있습니다. 아프지 않은데 위험을 감수해야 하는지, 수술을 미루면 나중에 더 어려워지는지 궁금합니다. 일과 가족 돌봄을 비워야 하는 부담도 있어 어느 질문부터 꺼낼지 막막할 수 있습니다.",
  "answer": "이하선 혹의 결정은 양성이라는 한 단어만으로 끝나지 않습니다. 진찰·영상·바늘검사에서 무엇이 확인됐는지와 추정되는 종양 종류, 위치·변화, 몸 상태를 함께 봅니다. 일부는 전문 진료에서 관찰을 논의할 수 있지만 모두에게 적용되는 선택은 아닙니다. 수술을 권하면 제거 목적과 범위, 안면신경 위험과 회복의 불확실성을 구체적으로 설명받으세요.",
  "checks": [
    "양성 추정이 어떤 검사 결과인지, 종양 이름까지 확인됐는지와 남은 불확실성을 물어봅니다.",
    "관찰하거나 수술할 때 기대하는 이점, 계획을 바꿀 변화와 추적 책임을 확인합니다.",
    "얼굴 움직임과 귀 주변 감각의 위험을 구분하고, 수술 기관의 마취·회복·연락 계획을 듣습니다."
  ],
  "choices": [
    {
      "condition": "종괴의 종류와 검사 결과가 아직 충분히 정리되지 않은 경우",
      "option": "침샘을 진료하는 이비인후과·구강악안면외과 등에서 기록을 모아 추가 평가 필요성을 상담합니다.",
      "limit": "아프지 않거나 초음파에서 양성처럼 보인다는 이유만으로 집에서 장기 관찰을 시작하지 않습니다."
    },
    {
      "condition": "진단 신뢰성과 증상·몸 상태를 검토해 관찰이 적절한 경우",
      "option": "담당 전문의와 검사·진찰 일정, 변화를 알릴 기준과 수술을 다시 논의할 조건을 정합니다.",
      "limit": "관찰은 진료를 끝낸다는 뜻이 아니며, 한 종류의 종양에 대한 선택을 다른 종류에도 적용하지 않습니다."
    },
    {
      "condition": "종양의 특성이나 변화 때문에 절제를 권유받은 경우",
      "option": "어느 부분을 왜 제거하는지, 안면신경과의 관계 및 수술 전후에 남을 수 있는 문제를 듣고 결정합니다.",
      "limit": "작은 혹이라는 사실이나 신경을 보존하려는 계획이 위험이 없거나 회복을 보장한다는 뜻은 아닙니다."
    }
  ],
  "unknown": "이 글과 겉모습만으로 종괴가 침샘 종양인지, 어떤 종류인지, 관찰 가능한지 알 수 없습니다. 수술 범위와 신경 위험, 회복 일정은 실제 검사와 수술 전문팀의 평가에 따라 달라지며, 여기서 특정 수술의 시행 가능성을 안내하는 것은 아닙니다.",
  "prepare": [
    "처음 만져진 때와 커진 느낌, 통증·피부 변화·얼굴 움직임 변화가 있었는지 적습니다.",
    "초음파·MRI 등 영상과 바늘검사 결과지, 복용약과 다른 질환 정보를 준비합니다.",
    "얼굴 움직임·감각·흉터 중 특히 두려운 점, 일을 비울 수 있는 기간과 동행 가능 여부를 정리합니다."
  ],
  "localHeading": "서산에서 침샘 전문 평가로 이어갈 상담을 준비할 때",
  "localAdvice": "서산에서 천안 불당동 서울비디치과에 구강 증상 상담을 오신다면 양성 추정 이하선 종양의 관찰·수술 결정을 고민 중이라는 점과 이미 받은 검사 결과를 알려주세요. 이하선 종양의 치료 계획은 해당 질환을 다루는 전문 진료과의 평가가 필요합니다. 치과 상담에서 확인할 범위와 이비인후과·구강악안면외과 등으로 의뢰할 자료를 문의하고, 이하선 절제술이나 신경보존수술을 이곳에서 바로 받는 일정으로 가정하지 마세요.",
  "related": [
    {
      "title": "구강내과 진료 범위와 진료 연계 이해하기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "식사 때 붓다 가라앉는 침샘 증상이라면",
      "href": "/concerns/swelling-under-jaw-during-meals"
    },
    {
      "title": "침샘돌 치료와 침샘 절제의 차이가 궁금하다면",
      "href": "/concerns/salivary-stone-sialendoscopy-or-gland-removal"
    }
  ],
  "sources": [
    {
      "title": "Royal United Hospitals Bath NHS — 이하선 종괴의 검사와 수술 상담",
      "href": "https://www.ruh.nhs.uk/For_Clinicians/departments_ruh/ENT/documents/ENT021_Parotidectomy.pdf"
    },
    {
      "title": "Cambridge University Hospitals NHS — 이하선 절제와 안면신경",
      "href": "https://www.cuh.nhs.uk/patient-information/removal-of-parotid-salivary-gland/"
    },
    {
      "title": "네덜란드 다학제 학회 지침 — 와르틴종양의 관찰과 수술 선택",
      "href": "https://richtlijnendatabase.nl/richtlijn/leidraad_benigne_speekselkliertumoren/behandeling_bij_ld_benigne_speekselkliertumoren/behandelstrategie_bij_ld_benigne_speekselkliertumoren/wat_is_de_behandelstrategie_bij_een_warthin_tumor.html"
    },
    {
      "title": "NHS England GIRFT·ENT UK — 2025 이하선 종괴 진료 경로",
      "href": "https://gettingitrightfirsttime.co.uk/wp-content/uploads/2025/04/Parotidectomy-Pathway-April-2025-FINAL.pdf"
    }
  ],
  "updated": "2026-12-05",
  "publishedAt": "2026-12-05T09:00:00+09:00"
},
{
  "slug": "teen-tooth-whitening-mixed-dentition-self-image",
  "title": "아이가 앞니 색 때문에 웃지 않으려 해요. 청소년도 지금 미백을 해도 될까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "청소년 미백·치아 색",
  "concern": "색 때문에 위축된 아이를 어떻게 도울지 막막합니다",
  "description": "천안에서 청소년 자녀의 치아 색과 미백을 고민할 때, 유치와 영구치의 색 차이·단일 치아의 변색·본인의 의사를 구분하고 검사와 치료 시기를 함께 결정하는 방법을 살펴봅니다.",
  "situation": "천안에서 아이를 키우는데, 새로 난 앞니가 옆 유치보다 누렇게 보인다며 사진을 찍을 때 입을 다뭅니다. 친구가 색을 지적한 뒤 인터넷 미백 제품을 찾아 달라고 합니다. 너무 이른 치료일까 걱정되지만, 그냥 신경 쓰지 말라고 하면 아이 마음을 외면하는 것 같아 망설여집니다.",
  "answer": "먼저 색 차이가 생긴 이유와 현재 치아 발육 상태를 확인하세요. 유치와 영구치가 섞인 시기에는 서로 다른 색이 두드러질 수 있고, AAPD는 이 시기의 치아 전체를 대상으로 하는 미용 미백을 권장하지 않습니다. 그렇다고 한 치아의 새로운 변색이나 아이의 어려움까지 무조건 성장 뒤로 미루지는 않습니다. 필요한 검사와 치료, 지금 지켜볼 부분을 나누고 아이가 이해한 상태에서 선택하도록 돕습니다.",
  "checks": [
    "유치와 영구치 중 어느 치아가 다른지, 처음부터 그랬는지 최근 바뀌었는지 살펴봅니다.",
    "다친 적, 시림·통증, 기존 앞니 치료와 사용한 미백 제품을 의료진에게 알립니다.",
    "아이가 원하는 변화와 친구 관계에서 힘든 점을 따로 듣고, 보호자의 목표와 구분합니다."
  ],
  "choices": [
    {
      "condition": "유치와 영구치의 색 차이가 중심이라면",
      "option": "치아 상태를 확인한 뒤 발육에 따른 차이를 설명받고, 미백을 서두르지 않으며 다시 평가할 시점을 정합니다.",
      "limit": "모든 누런 치아가 정상이라는 뜻은 아니며, 한 치아의 변화나 불편이 있으면 별도로 확인합니다."
    },
    {
      "condition": "한 치아만 새로 어두워졌거나 표면 이상이 있다면",
      "option": "외상 이력과 치아 상태를 먼저 검사하고, 원인을 확인한 다음 해당 치아에 필요한 치료를 비교합니다.",
      "limit": "눈에 보이는 색을 바꾸는 것만으로 치아 속의 문제까지 해결되지는 않습니다."
    },
    {
      "condition": "영구치열에서 본인도 개선을 원한다면",
      "option": "충치·잇몸·시림과 기대를 평가한 뒤 적절한 치료 여부, 범위, 관리 부담을 개별적으로 상의합니다.",
      "limit": "특정 나이가 됐거나 영구치가 났다는 사실만으로 누구에게나 바로 미백이 적합한 것은 아닙니다."
    }
  ],
  "unknown": "사진의 밝기나 친구 치아와의 비교만으로 정상 색, 착색, 발육성 변화, 외상 뒤 변색을 구분할 수 없습니다. 미백으로 어느 정도 달라질지와 다시 치료할 가능성도 진찰 없이 정할 수 없습니다.",
  "prepare": [
    "이전에 다친 기록이나 치과 치료 내용, 색이 달라진 시기를 알 수 있는 평소 사진",
    "이미 사용했거나 구매하려던 제품의 이름과 설명서, 사용 뒤 불편 여부",
    "아이가 직접 묻고 싶은 질문과 학교생활에서 특히 부담되는 상황"
  ],
  "localHeading": "천안에서 아이의 치아 색 상담을 준비한다면",
  "localAdvice": "천안에서 청소년 미백·치아 색 상담을 준비한다면 처음부터 시술 날짜만 정하기보다 발육 상태와 변색 원인을 확인하는 진료를 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 등하교와 보호자 일정, 아이가 직접 설명을 들을 시간을 함께 고려하고, 첫 방문에 미백 여부와 모든 치료가 확정된다고 가정하지 마세요.",
  "related": [
    {
      "title": "소아·청소년 치과 상담 준비",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "다친 뒤 앞니 하나가 어두워졌을 때",
      "href": "/concerns/front-tooth-turning-dark-after-injury"
    },
    {
      "title": "어릴 때부터 앞니에 흰 얼룩이 있을 때",
      "href": "/concerns/mottled-front-teeth-fluorosis-cosmetic-options"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 소아·청소년 미백 정책, 2023 개정·현행 2026판",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_bleaching26.pdf"
    },
    {
      "title": "미국치과의사협회 ADA · 치아 변색 평가와 미백의 한계",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/whitening/"
    },
    {
      "title": "미국소아치과학회 AAPD · 설명과 동의, 청소년의 진료 참여",
      "href": "https://www.aapd.org/research/oral-health-policies--recommendations/informed-consent/"
    },
    {
      "title": "미국소아과학회 AAP · 외모 관련 괴롭힘과 보호자의 지원",
      "href": "https://www.healthychildren.org/english/safety-prevention/at-play/pages/bullying-its-not-ok.aspx"
    },
    {
      "title": "미국소아과학회 AAP · 아이의 치아 색과 미백 전 평가, 2026",
      "href": "https://www.healthychildren.org/English/healthy-living/oral-health/Pages/Consider-Childs-Age-Before-Trying-Tooth-Whitening-Products.aspx"
    }
  ],
  "updated": "2026-12-05",
  "publishedAt": "2026-12-05T09:00:00+09:00"
},
{
  "slug": "online-aligners-before-in-person-dental-assessment",
  "title": "온라인으로 받은 투명교정 장치를 바로 껴도 될까요? 사진 상담만으로 충분한지 걱정돼요.",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "온라인 투명교정·시작 전 검사",
  "concern": "편하게 시작하고 싶었는데 검사와 담당자가 분명하지 않습니다",
  "description": "아산에서 온라인 투명교정 장치를 받은 뒤 시작을 망설일 때, 대면 구강 평가·필요 영상·책임 담당자·치료 중 연락 경로를 확인하고 진료 계획을 판단하는 방법을 살펴봅니다.",
  "situation": "아산에서 일하며 잦은 치과 방문이 어려워 온라인 투명교정을 알아봤습니다. 사진을 보내고 장치를 받으니 이제 시작만 하면 될 것 같은데, 실제로 입안을 본 치과의사가 없다는 점이 마음에 걸립니다. 이미 돈과 시간을 썼고 가족에게도 한다고 말해, 지금 검사를 더 받자니 괜히 일을 복잡하게 만드는 것 같아 고민됩니다.",
  "answer": "장치를 받았다는 사실만으로 치아를 움직여도 되는 상태가 확인된 것은 아닙니다. 시작 전 대면 구강 평가를 통해 치아와 잇몸, 물림을 살피고 필요한 검사와 치료 계획을 확인하세요. 누가 진단과 처방을 책임지고, 문제가 생기면 어떻게 직접 연락하고 진찰받는지도 알아야 합니다. 원격 상담이 치료 과정의 일부가 될 수는 있지만 사진 전송만으로 모든 진단과 추적을 대신한다고 가정하지 않습니다.",
  "checks": [
    "입안을 직접 검사한 의료진과 날짜, 충치·잇몸·물림 평가 결과가 있는지 확인합니다.",
    "장치 처방을 책임지는 치과의사와 직접 연락할 방법, 대면 점검 장소를 확인합니다.",
    "처음 상태의 기록과 설명받은 목표, 대안·위험·종료 뒤 유지 계획을 확보합니다."
  ],
  "choices": [
    {
      "condition": "대면 검사 없이 장치만 받은 상태라면",
      "option": "착용을 시작하기 전에 장치와 받은 자료를 가지고 치과에서 현재 구강 상태와 치료 적합성을 평가받습니다.",
      "limit": "집에서 잘 끼워진다는 느낌이나 화면 속 예상 결과만으로 시작 여부를 결정하지 않습니다."
    },
    {
      "condition": "진찰과 처방은 받았고 일부 점검을 원격으로 한다면",
      "option": "원격으로 확인할 내용과 대면 진찰이 필요한 시기, 증상 발생 때 전환 경로를 담당자에게 구체적으로 묻습니다.",
      "limit": "원격 관리를 포함했다는 이유만으로 잘못된 치료라고 단정하지 않으며 계획의 실제 내용을 봅니다."
    },
    {
      "condition": "이미 착용한 뒤 새 통증이나 물림 문제가 생겼다면",
      "option": "담당 치과에 현재 상태를 알리고 다음 단계 진행과 진찰 시점을 확인합니다.",
      "limit": "상담 답변이 늦다고 장치를 임의로 바꾸거나 깎아 문제를 해결하려 하지 않습니다."
    }
  ],
  "unknown": "사진이나 장치 모양만으로 치아 뿌리와 지지 조직의 상태, 움직일 수 있는 범위, 치료 중 발생한 문제를 모두 판단할 수 없습니다. 다른 치과가 받은 장치를 그대로 이어서 관리할 수 있는지도 평가 전에 약속할 수 없습니다.",
  "prepare": [
    "받은 장치와 포장, 치료 계획·예상 화면·처방자 정보 및 설명 자료",
    "이전 치과 검사·영상과 교정 이력, 복용약, 통증·출혈·흔들림 등의 경과",
    "근무와 이동 때문에 어려운 방문 조건, 담당자에게 보낸 질문과 아직 답을 받지 못한 내용"
  ],
  "localHeading": "아산에서 교정 시작 전 확인을 준비한다면",
  "localAdvice": "아산에서 온라인 투명교정·시작 전 검사 때문에 이동한다면 예약 문의 때 외부에서 받은 장치가 있고 아직 어떤 평가를 받았는지 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 현재 상태를 확인하는 진료와 기존 장치를 이어 사용하는 결정은 나눠 문의하며, 인수 가능 여부나 방문 횟수는 진찰 전에 확정하지 않습니다.",
  "related": [
    {
      "title": "교정 상담에서 확인할 기준",
      "href": "/guide/orthodontics"
    },
    {
      "title": "앞니만 교정할 때 남는 물림 문제",
      "href": "/concerns/limited-front-teeth-orthodontics-bite-tradeoffs"
    },
    {
      "title": "투명교정 착용 시간과 근무 일정을 함께 비교할 때",
      "href": "/concerns/clear-aligner-daily-wear-work-schedule-choice"
    }
  ],
  "sources": [
    {
      "title": "미국 식품의약국 FDA · 투명교정의 진단·대면 확인·원격 추적",
      "href": "https://www.fda.gov/medical-devices/dental-devices/clear-dental-aligners"
    },
    {
      "title": "영국 치과규제기관 GDC · 직접 소비자 교정의 진찰과 담당자 책임",
      "href": "https://www.gdc-uk.org/standards-guidance/standards-and-guidance/gdc-guidance-for-dental-professionals/direct-to-consumer-orthodontics"
    },
    {
      "title": "영국 의료질관리위원회 CQC · 투명교정의 검사·설명·관리 경로",
      "href": "https://www.cqc.org.uk/guidance-regulation/dentists/mythbusters-tips-dentists/dental-mythbuster-39-direct-consumer-orthodontics"
    },
    {
      "title": "미국치과의사협회 ADA · 감독 없는 직접 소비자 치과 서비스",
      "href": "https://www.ada.org/about/governance/current-policies/direct-to-consumer-dental-services"
    },
    {
      "title": "미국치과의사협회 ADA · 개별 진찰에 따른 치과 영상 선택",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/x-rays-radiographs"
    }
  ],
  "updated": "2026-12-05",
  "publishedAt": "2026-12-05T09:00:00+09:00"
},
{
  "slug": "periodontal-laser-treatment-or-conventional-care",
  "title": "잇몸 치료를 레이저로 하면 덜 아프고 수술도 피할 수 있나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "레이저 치주치료",
  "concern": "아픈 잇몸 치료를 피하고 싶은데 장비를 기준으로 골라도 될지 걱정됩니다",
  "description": "홍성에서 레이저 치주치료를 고민할 때, 잇몸 속 기구치료와 추가 레이저의 역할, 통증 조절 계획, 재평가와 수술 결정의 기준을 구분해 살펴봅니다.",
  "situation": "홍성에서 잇몸 치료를 권유받았습니다. 예전에 스케일링을 아프게 받은 기억이 있어 더 깊이 치료한다는 말부터 겁이 납니다. 레이저라면 덜 아프고 수술도 피할 수 있다는 설명이 눈에 들어오지만, 추가 비용을 쓰고도 결국 수술해야 할까 봐 선뜻 결정하기 어렵습니다.",
  "answer": "먼저 어느 치아에 어떤 치주 문제가 있고 잇몸 속 기구치료가 필요한지 확인하세요. 레이저라는 이름만으로 통증이 없거나 수술을 피한다고 예측할 수 없습니다. 추가 레이저로 기대하는 이득의 근거, 마취와 치료 중 불편 조절, 치료 뒤 재평가 기준을 각각 설명받는 것이 좋습니다.",
  "checks": [
    "잇몸 검사와 영상에서 치료가 필요한 치아·부위, 출혈과 지지 조직 상태를 확인합니다.",
    "레이저가 기본 기구치료를 대신하는지 추가되는지, 무엇을 개선하려는지 묻습니다.",
    "마취·중간 휴식·재평가·추가 치료와 비용 설명이 구체적인지 살펴봅니다."
  ],
  "choices": [
    {
      "condition": "통증이 두려워 기본 치료도 미루고 있다면",
      "option": "이전에 힘들었던 자극과 상황을 말하고 마취, 치료 범위와 휴식 계획부터 상담합니다.",
      "limit": "특정 장비를 쓰면 아프지 않다고 보장받는 방식으로 결정하지 않습니다."
    },
    {
      "condition": "기구치료에 레이저 추가를 권유받았다면",
      "option": "내 상태에서 기대하는 추가 이득과 근거, 추가하지 않을 때의 치료 계획을 비교합니다.",
      "limit": "모든 레이저의 용도와 근거가 같다고 묶거나 장비 이름만으로 우열을 정하지 않습니다."
    },
    {
      "condition": "치료 뒤에도 깊은 치주낭이나 염증이 남았다면",
      "option": "남은 문제와 재평가 결과를 바탕으로 추가 비수술 치료·수술 등의 선택을 설명받습니다.",
      "limit": "처음 레이저를 선택했다는 이유로 이후 필요한 평가를 생략하지 않습니다."
    }
  ],
  "unknown": "진찰 없이 레이저의 적합성, 수술 필요성, 통증 정도나 치아의 장기 예후를 확정할 수 없습니다. 치아마다 상태와 치료 반응이 달라 같은 입안에서도 계획이 다를 수 있습니다.",
  "prepare": [
    "기존 잇몸 검사·영상과 치료 설명서, 제안받은 치료 명칭과 비용 항목",
    "복용약·질환·흡연 여부와 이전 마취 또는 치료에서 불편했던 점",
    "다음 방문이 어려운 일정과 진료 중 쉬고 싶을 때 사용할 신호"
  ],
  "localHeading": "홍성에서 잇몸 치료 방법을 비교한다면",
  "localAdvice": "홍성에서 레이저 치주치료를 알아본다면 이동 횟수와 통증 걱정을 함께 전해 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예약 때 현재 검사 자료와 원하는 상담 내용을 알리고, 장비 사용 여부·치료 가능 범위·방문 횟수는 실제 진찰과 운영 상황을 확인해 안내받습니다.",
  "related": [
    {
      "title": "스케일링과 잇몸 치료를 구분하는 기준",
      "href": "/guide/compare/scaling-vs-gum-treatment"
    },
    {
      "title": "잇몸 수술을 결정하기 전 살필 내용",
      "href": "/guide/inside-out/gum-surgery"
    },
    {
      "title": "최근 스케일링 뒤 깊은 잇몸 치료를 권유받았다면",
      "href": "/concerns/deep-gum-treatment-after-recent-scaling"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP · 단계 I–III 치주염 S3 진료지침의 레이저 추가 치료 권고",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7891343/"
    },
    {
      "title": "미국치주학회 AAP · 비수술 치주치료와 레이저의 근거",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/non-surgical-treatments/"
    },
    {
      "title": "스코틀랜드 치과진료효과성프로그램 SDCEP · 잇몸 속 기구 선택",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/treatment-components/pmpr/instrument-choice/"
    },
    {
      "title": "미국 국립치의학연구소 NIDCR · 잇몸 질환의 검사·치료·관리",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    },
    {
      "title": "SDCEP · 치주 기구치료 중 마취와 불편 조절",
      "href": "https://www.periodontalcare.sdcep.org.uk/guidance/treatment-components/pmpr/anaesthesia/"
    }
  ],
  "updated": "2026-12-11",
  "publishedAt": "2026-12-11T09:23:09+09:00"
},
{
  "slug": "tmj-mri-before-treatment-claustrophobia-worry",
  "title": "턱관절 MRI를 찍자는데 꼭 필요한가요? 좁은 검사실도 무서워요.",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "턱관절 MRI 검사",
  "concern": "검사가 꼭 필요한지 모르겠고 좁은 장비 안에서 버틸 자신도 없습니다",
  "description": "예산에서 턱관절 MRI 검사를 권유받았을 때, 검사로 확인할 문제와 치료 계획의 관계, CT와의 차이, 폐소불안과 검사 전 준비를 차근차근 살펴봅니다.",
  "situation": "예산에서 턱 통증과 입 벌리기 불편으로 진료받다가 MRI 검사를 권유받았습니다. 이미 치과 엑스레이를 찍었는데 또 검사해야 하는 이유가 궁금합니다. 좁은 공간에 들어가면 숨이 막힐 것 같아 예약도 망설여지고, 못 찍으면 치료를 받을 수 없을까 봐 걱정됩니다.",
  "answer": "MRI는 모든 턱관절 불편에 일률적으로 필요한 검사는 아닙니다. 지금 확인하려는 문제가 무엇이며 결과가 치료 계획을 어떻게 바꾸는지 먼저 물어보세요. 검사가 필요하다면 폐소불안을 의뢰한 의료진과 검사팀에 미리 알려 도움과 준비 방법을 논의합니다. 검사 필요성 판단과 편안하게 진행할 계획을 함께 세울 수 있습니다.",
  "checks": [
    "MRI로 확인하려는 소견과 지금 촬영해야 하는 이유, 기존 영상으로 부족한 내용을 묻습니다.",
    "검사 결과를 설명할 담당자와 치료 계획을 다시 논의할 경로를 확인합니다.",
    "폐소불안·삽입 기기·수술 이력·복용약 등 사전 확인 사항을 검사팀에 전달합니다."
  ],
  "choices": [
    {
      "condition": "검사 목적을 아직 설명받지 못했다면",
      "option": "진찰에서 의심하는 문제와 촬영 결과에 따라 달라질 결정을 구체적으로 질문합니다.",
      "limit": "턱에서 소리가 난다는 이유만으로 모두 MRI를 찍거나, 반대로 불필요하다고 단정하지 않습니다."
    },
    {
      "condition": "검사는 필요한데 좁은 공간이 두렵다면",
      "option": "예약 전에 불안이 생기는 상황과 과거 검사 경험을 알려 지원 방법을 협의합니다.",
      "limit": "다른 규격 장비나 약물 사용은 검사 목적·기관·상태에 따라 달라지며 미리 보장되지 않습니다."
    },
    {
      "condition": "MRI에서 관절 원판의 위치 변화가 보였다면",
      "option": "통증·입 벌림·기존 치료 반응과 함께 결과를 설명받고 다음 계획을 정합니다.",
      "limit": "영상의 한 표현만으로 수술이 필요하거나 통증 원인이 모두 확인됐다고 해석하지 않습니다."
    }
  ],
  "unknown": "검사 필요성, 조영제 사용, 적합한 촬영 방식과 치료 계획은 진찰 및 안전 확인 뒤 결정합니다. 이 글만으로 MRI를 취소하거나 다른 검사로 바꿔도 된다고 판단할 수 없습니다.",
  "prepare": [
    "통증 시작 시기, 입이 걸리는 상황과 식사 불편, 지금까지 받은 치료의 경과",
    "기존 영상·판독 자료, 의뢰 내용, 몸속 의료기기와 수술·복용약 정보",
    "이전 MRI 중단 경험과 불안 요인, 동행·귀가·결과 상담이 가능한 일정"
  ],
  "localHeading": "예산에서 검사와 결과 상담을 준비한다면",
  "localAdvice": "예산에서 턱관절 MRI 검사 상담을 준비한다면 검사 목적과 필요한 자료를 먼저 문의해 이동을 계획하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. MRI의 촬영 장소와 의뢰 경로, 이후 결과 상담은 확인이 필요하며, 원내 촬영이나 당일 검사·전원을 미리 약속하지 않습니다.",
  "related": [
    {
      "title": "턱관절 진료에서 확인할 내용",
      "href": "/guide/inside-out/tmj"
    },
    {
      "title": "구강내과 진료를 알아볼 때",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "통증 없이 턱에서 소리만 날 때",
      "href": "/concerns/jaw-clicking-without-pain"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회·구강악안면방사선학회 · 2026 영상 선택 권고, 턱관절 항목",
      "href": "https://health.ri.gov/sites/g/files/xkgbur1006/files/2026-01/ADA-AAOMR-patient-selection.pdf"
    },
    {
      "title": "AAOMR·AAOP · 턱관절 영상 검사 공동 입장문",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12539345/"
    },
    {
      "title": "미국 국립치의학연구소 NIDCR · 턱관절 질환의 진단과 치료",
      "href": "https://www.nidcr.nih.gov/health-info/tmd"
    },
    {
      "title": "영국 NHS · MRI 검사와 불안·안전 준비",
      "href": "https://www.nhs.uk/tests-and-treatments/mri-scan/"
    },
    {
      "title": "UCLH NHS · MRI 검사 전 폐소불안 상담과 검사 중 의사소통",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/having-mri-scan-imaging-department"
    }
  ],
  "updated": "2026-12-11",
  "publishedAt": "2026-12-11T09:23:09+09:00"
},
{
  "slug": "peri-implantitis-surgery-or-implant-removal-decision",
  "title": "임플란트 주변 뼈가 줄어 수술을 권해요. 염증 치료로 살릴까요, 제거할까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "임플란트주위염",
  "concern": "다시 수술하고도 결국 제거할까 봐 걱정됩니다",
  "description": "당진에서 임플란트주위염 수술을 고민할 때, 비수술 치료의 반응과 뼈 손상·보철 상태를 바탕으로 보존 치료와 제거의 판단 근거, 이후 관리 계획을 확인합니다.",
  "situation": "임플란트 주변 염증을 치료받았지만 깊은 부위에 피와 고름이 남고 뼈가 줄었다는 설명을 들었습니다. 당진에서 천안까지 다시 다니며 수술을 받아도 결국 제거하게 될까 봐 걱정됩니다. 처음 수술할 때 들인 돈과 시간이 떠올라, 살리겠다는 말도 다시 심자는 말도 쉽게 믿기 어렵습니다.",
  "answer": "임플란트주위염은 주변 염증과 지지 뼈의 소실을 함께 평가하는 질환입니다. 유지할 만한 임플란트라면 비수술적 염증 조절 후 반응을 평가하고, 깊은 염증 부위가 남으면 수술을 검토할 수 있습니다. 손상이 심하거나 반복적으로 악화되고 임플란트 몸체까지 움직이는 경우에는 제거도 검토합니다. 뼈 사진 한 장이나 출혈 유무만으로 어느 방법이 맞는지 정하지 않습니다.",
  "checks": [
    "처음 영상과 현재 영상을 비교해 어느 부분의 뼈가 얼마나 변했는지 설명받습니다.",
    "비수술 치료 전후의 깊이·출혈·고름, 청소 가능성이 어떻게 달라졌는지 확인합니다.",
    "움직임이 나사나 보철 문제인지, 뼈 속 임플란트 몸체의 문제인지 구분합니다."
  ],
  "choices": [
    {
      "condition": "청소·염증 조절 후 상태가 안정되고 유지 가능한 경우",
      "option": "집에서의 관리 방법과 전문적인 유지관리 간격을 정해 추적합니다.",
      "limit": "통증이 없어졌다는 느낌만으로 치료가 끝났다고 판단하지 않습니다."
    },
    {
      "condition": "비수술 치료 후에도 깊은 염증 부위가 남는 경우",
      "option": "임플란트 표면에 접근해 청소하는 수술과 필요한 추가 처치의 목적을 설명받습니다.",
      "limit": "뼈이식을 포함한 모든 수술이 모든 결손에 적합하거나 소실된 뼈를 전부 되돌리는 것은 아닙니다."
    },
    {
      "condition": "지지 손상이 심하거나 재발·몸체 움직임 등으로 유지 전망이 좋지 않은 경우",
      "option": "보존 시도와 제거 후 재활의 부담·한계·기대 결과를 비교합니다.",
      "limit": "제거를 선택해도 같은 날 같은 자리에 다시 심을 수 있다고 전제하지 않습니다."
    }
  ],
  "unknown": "남길 수 있는 기간, 수술 뒤 뼈가 회복될 범위, 보철 재사용과 재식립 가능성은 개별 평가 사항입니다. 뼈가 줄었다는 설명만으로 모두 제거하거나, 비싼 임플란트이므로 반드시 살려야 한다고 정하지 않습니다.",
  "prepare": [
    "임플란트 제품 정보와 처음·최근 영상, 이전 주위염 치료 내용",
    "출혈·고름·붓기·통증의 변화와 실제 사용하는 청소 도구",
    "복용약·당뇨 등 건강 상태·흡연 여부, 방문과 비용에서 어려운 조건"
  ],
  "localHeading": "당진에서 임플란트주위염 수술 상담을 준비한다면",
  "localAdvice": "당진에서 임플란트주위염 상담을 위해 이동하기 전 이전 치료 자료를 받을 수 있는지 확인하고, 첫날에는 현재 상태 평가와 수술 계획 설명 중 어디까지 가능한지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 수술 뒤 점검 일정과 급히 불편해졌을 때 연락할 경로를 함께 정하되 방문 횟수나 당일 재식립을 미리 확정하지 않습니다.",
  "related": [
    {
      "title": "임플란트 치료에서 확인할 기준",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 잇몸에 처음 출혈이 보일 때",
      "href": "/concerns/implant-gums-bleed-without-pain"
    },
    {
      "title": "수리와 재식립 설명이 다를 때",
      "href": "/concerns/implant-repair-or-replace"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP · 임플란트주위질환 S3 진료지침",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/jcpe.13823"
    },
    {
      "title": "미국 임플란트학회·치주학회 AO/AAP · 2025 임플란트주위질환 합의문",
      "href": "https://aap.onlinelibrary.wiley.com/doi/full/10.1002/JPER.25-0270"
    },
    {
      "title": "미국치주학회 AAP · 임플란트주위질환 안내",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/dental-implant-procedures/peri-implant-diseases/"
    },
    {
      "title": "미국 FDA · 임플란트의 관리와 합병증",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    },
    {
      "title": "영국 NHS · 치과 감염과 긴급 평가 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-11",
  "publishedAt": "2026-12-11T09:23:09+09:00"
},
{
  "slug": "remaining-teeth-extraction-before-full-arch-implants",
  "title": "몇 개 남은 치아도 모두 뽑고 전체 임플란트를 하자는데, 살릴 수 있는 이는 없을까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "전체 재활",
  "concern": "한 번 뽑으면 돌아오지 않을 치아를 포기하는 것 같아 망설여집니다",
  "description": "서산에서 남은 치아를 모두 발치하고 전체 임플란트를 할지 고민할 때, 치아별 보존 가능성과 전체 재활 대안, 임시 생활과 유지관리 부담을 나누어 확인합니다.",
  "situation": "여러 치아를 잃었지만 남아 있는 이로 아직 조금씩 씹고 있습니다. 서산에서 큰마음 먹고 상담을 갔더니 남은 치아도 모두 뽑고 전체 임플란트를 하자는 설명을 들었습니다. 가족은 한 번에 편해지자고 하지만, 정말 살릴 이가 없는지 모른 채 되돌릴 수 없는 결정을 할까 봐 마음이 무겁습니다.",
  "answer": "전체 재활이 필요하다는 말과 남은 치아를 모두 빼야 한다는 말은 같은 뜻이 아닙니다. 치아마다 남은 지지, 충치와 수복 가능성, 치료 반응, 전체 씹는 기능에서 맡을 역할을 평가합니다. 유지 가능한 치아의 보존을 우선 검토하되, 회복하기 어렵거나 치료에도 감염이 지속되는 치아는 발치가 필요할 수 있습니다. 치아별 근거와 보존·발치 각각의 재활 계획을 함께 설명받으세요.",
  "checks": [
    "치아별 진단과 보존 전망, 발치를 권하는 이유를 그림에 표시해 달라고 합니다.",
    "먼저 치료하고 반응을 볼 치아와 지금 발치가 필요한 치아를 구분합니다.",
    "일부 치아를 남기는 계획과 모두 발치하는 계획의 기능·관리·한계를 비교합니다."
  ],
  "choices": [
    {
      "condition": "남은 치아가 치료 후 유지 가능하고 전체 계획에서 역할을 할 수 있는 경우",
      "option": "치주·충치 등의 치료와 필요한 보철을 조합하는 계획을 검토합니다.",
      "limit": "남은 개수만으로 좋은 지지 치아인지 판단할 수는 없습니다."
    },
    {
      "condition": "초기 검사만으로 장기 보존 전망이 불확실한 경우",
      "option": "가능한 초기 치료와 재평가 시점, 이후 계획을 바꿀 기준을 정합니다.",
      "limit": "확인 없이 무작정 기다리거나 감염 증상을 참고 버티는 뜻은 아닙니다."
    },
    {
      "condition": "보존하기 어렵다는 근거가 확인되고 발치가 필요한 경우",
      "option": "고정성 임플란트 보철과 탈착식 보철 등 가능한 재활 대안을 설명받습니다.",
      "limit": "모든 분에게 같은 개수·방식·당일 완성이 적용되는 것은 아닙니다."
    }
  ],
  "unknown": "각 치아가 얼마나 오래 유지될지, 발치 뒤 어떤 방식으로 어느 시점에 씹게 될지는 검사와 치료 반응에 따라 달라집니다. 치아를 남겨도, 임플란트로 바꾸어도 이후 관리와 추가 치료 가능성이 사라지지는 않습니다.",
  "prepare": [
    "이전 영상과 치료 이력, 현재 발치를 권유받은 치아가 표시된 자료",
    "먹기 어려운 음식·발음·틀니 경험 등 일상에서 가장 해결하고 싶은 불편",
    "복용약과 건강 상태, 방문 횟수·식사 공백·비용에서 감당하기 어려운 조건"
  ],
  "localHeading": "서산에서 전체 재활 상담을 준비한다면",
  "localAdvice": "서산에서 전체 재활 계획을 비교하러 이동한다면 이전 검사 자료와 현재 제안서를 준비하고, 첫 방문에 치아별 평가와 대안 설명을 받을 수 있는지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 내원 전 식사와 이동의 어려움을 알려 상담 범위를 확인하되, 검사 전 발치 여부나 당일 보철 완성을 확정하지 마세요.",
  "related": [
    {
      "title": "틀니와 임플란트를 비교할 때",
      "href": "/guide/compare/denture-vs-implant"
    },
    {
      "title": "자연치 뿌리를 남기는 틀니를 제안받았다면",
      "href": "/concerns/natural-root-supported-overdenture-choice"
    },
    {
      "title": "치주염 치료 뒤 임플란트를 고민한다면",
      "href": "/concerns/dental-implants-after-periodontitis-treatment"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP · 4기 치주염 치료와 전체 재활 S3 지침",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/jcpe.13639"
    },
    {
      "title": "영국 SDCEP · 치아별 보존 전망 평가",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/planning-treatment/assessing-tooth-prognosis/"
    },
    {
      "title": "영국치주학회 BSP · 4기 치주염 지침의 영국 적용, 2026",
      "href": "https://www.nature.com/articles/s41415-026-9887-0"
    },
    {
      "title": "미국 FDA · 임플란트의 관리와 합병증",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    },
    {
      "title": "영국 NHS · 치과 감염과 긴급 평가 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-11",
  "publishedAt": "2026-12-11T09:23:09+09:00"
},
{
  "slug": "root-canal-retreatment-old-post-removal-risk",
  "title": "재신경치료를 하려면 오래된 기둥을 빼야 한대요. 빼다가 뿌리가 부러질까 무서워요.",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "재신경치료의 포스트 제거",
  "concern": "살리려고 시작한 치료 때문에 오히려 이를 잃을까 망설여집니다",
  "description": "천안에서 오래된 포스트를 제거한 뒤 재신경치료를 권유받았을 때, 제거의 목적과 남은 치질, 의뢰·중단 기준, 근단수술 대안과 이후 수복 계획을 나누어 확인합니다.",
  "situation": "천안에서 오래전에 씌운 치아를 다시 검사했더니, 안쪽 기둥을 빼고 재신경치료를 해야 한다는 말을 들었습니다. 기둥이 단단하게 붙어 있어 제거 중 뿌리가 다칠 수 있다니, 아픈 이를 살리고 싶은 마음과 건드리지 않고 싶은 마음 사이에서 결정을 못 하겠습니다.",
  "answer": "포스트가 근관으로 들어가는 길을 막으면 재신경치료를 위해 제거가 필요할 수 있습니다. 하지만 제거 자체가 목표는 아닙니다. 남은 치아를 보존하면서 원인을 치료하고 다시 수복할 수 있는지를 함께 평가합니다. 제거 난도가 높다면 추가 평가나 의뢰, 적합한 경우 근단수술을 비교하되, 어떤 방법도 치아 보존을 미리 보장할 수는 없습니다.",
  "checks": [
    "재치료가 필요한 근거와 기둥을 제거하려는 목적을 구분해 듣습니다.",
    "포스트의 형태·고정 방식과 남은 치아 중 확인된 부분, 아직 가려진 부분을 묻습니다.",
    "제거를 멈추거나 다른 진료팀에 의뢰할 조건, 임시 보호와 최종 수복 계획을 확인합니다."
  ],
  "choices": [
    {
      "condition": "포스트 제거 뒤 근관 접근과 재수복이 가능하다고 평가된다면",
      "option": "예상되는 위험과 치료 범위를 설명받고 비수술 재신경치료를 검토합니다.",
      "limit": "기둥이 빠졌다는 사실만으로 감염 해결이나 최종 크라운의 유지가 보장되지는 않습니다."
    },
    {
      "condition": "제거가 남은 치아에 큰 부담을 줄 수 있다면",
      "option": "근관치료 분야의 추가 평가와 근단수술 가능성을 함께 상담합니다.",
      "limit": "수술로 접근하기 어려운 위치나 보철 자체의 문제가 있으면 같은 대안을 적용하기 어렵습니다."
    },
    {
      "condition": "제거 후에도 기능을 회복하기 어려운 손상이 확인된다면",
      "option": "보존 시도의 한계와 발치가 필요한 근거, 이후 빠진 치아의 대안을 설명받습니다.",
      "limit": "포스트가 있다는 이유만으로 처음부터 발치를 확정하는 뜻은 아닙니다."
    }
  ],
  "unknown": "기둥이 얼마나 쉽게 제거될지와 내부의 실제 상태는 사전 검사만으로 모두 알 수 없습니다. 치료 중 새로 확인되는 소견에 따라 계획이 달라질 수 있으므로, 변경 전에 어떤 설명과 결정을 다시 나눌지 정하는 것이 필요합니다.",
  "prepare": [
    "예전 신경치료·포스트·크라운 기록과 가능한 이전 영상",
    "통증·붓기·씹는 불편이 시작된 시점과 최근 변화",
    "이동과 휴가, 임시 치아로 지내는 기간, 비용에서 가장 부담되는 조건"
  ],
  "localHeading": "천안에서 재치료 상담을 준비한다면",
  "localAdvice": "천안에서 재신경치료의 포스트 제거 상담을 받는다면, 이전 치료 자료를 준비하고 첫 방문의 평가 범위를 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 같은 천안 안에서도 출퇴근과 돌봄 때문에 재방문이 어려울 수 있으니 가능한 일정을 알리고, 제거·재치료·최종 수복을 어떤 순서로 나눌지 문의하세요.",
  "related": [
    {
      "title": "신경치료 진료 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "뿌리 끝 수술과 재신경치료를 비교한다면",
      "href": "/concerns/apicoectomy-after-root-canal-save-tooth"
    },
    {
      "title": "기존 크라운을 통해 치료할 수 있는지 궁금하다면",
      "href": "/concerns/root-canal-through-existing-crown-choice"
    }
  ],
  "sources": [
    {
      "title": "미국근관치료학회 AAE · 재신경치료 과정과 대안",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-retreatment/endodontic-retreatment-explained/"
    },
    {
      "title": "미국근관치료학회 AAE · 손상 치아 치료 선택 지침, 포스트 제거",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2017/06/2014treatmentoptionsguidefinalweb.pdf"
    },
    {
      "title": "미국근관치료학회 AAE · 치료 표준, 재치료와 최종 수복",
      "href": "https://www.aae.org/specialty/wp-content/uploads/sites/2/2018/04/TreatmentStandards_WhitePaper_v1.pdf"
    },
    {
      "title": "미국근관치료학회 AAE · 근단수술 설명",
      "href": "https://www.aae.org/patients/root-canal-treatment/endodontic-treatment-options/endodontic-surgery/endodontic-surgery-explained/"
    },
    {
      "title": "AAE · 근단수술 전 재치료가 항상 필요한가, Adham A. Azim 기고",
      "href": "https://www.aae.org/specialty/is-retreatment-always-necessary-before-endodontic-surgery/"
    },
    {
      "title": "영국 NHS · 치과 농양과 긴급 평가 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-12",
  "publishedAt": "2026-12-12T09:00:00+09:00"
},
{
  "slug": "digital-scan-or-conventional-impression-for-crown",
  "title": "크라운을 만들 때 본을 뜨지 않고 입안을 스캔한대요. 정확하게 맞을까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "크라운 디지털 인상",
  "concern": "본뜨기는 덜 힘들 것 같지만, 잘못 맞아 다시 치료할까 걱정돼요",
  "description": "아산에서 크라운 제작을 위한 구강 스캔을 제안받았을 때, 디지털 인상과 기존 본뜨기의 선택 기준, 확인해야 할 기록과 최종 맞음새, 재방문 계획을 정리합니다.",
  "situation": "아산에서 어금니 크라운 치료를 준비하면서 이번에는 본뜨는 재료 대신 작은 기계로 입안을 스캔한다는 설명을 들었습니다. 예전의 답답한 본뜨기를 피할 수 있다니 반갑지만, 화면만 보고 만든 치아가 잘 맞을지, 오히려 여러 번 고치러 다녀야 할지 걱정됩니다.",
  "answer": "구강 스캔은 치아와 잇몸의 형태를 디지털 기록으로 얻어 보철 제작에 활용하는 방법입니다. 크라운 제작에 사용할 수 있지만, 모든 상황에서 기존 인상보다 우수하거나 검사와 완성품 확인을 대신하는 것은 아닙니다. 이번 치아에 적합한 방법인지, 필요한 기록이 충분한지, 완성된 크라운이 실제로 잘 맞는지를 차례로 확인해야 합니다.",
  "checks": [
    "이번 치료가 치아 한 개의 크라운인지 다른 보철까지 포함하는지 확인합니다.",
    "치아 형태뿐 아니라 물림·가장자리·색과 기공 지시를 어떻게 확인하는지 묻습니다.",
    "기록이 부족하거나 완성품이 잘 맞지 않을 때 추가 확인과 재방문 절차를 듣습니다."
  ],
  "choices": [
    {
      "condition": "이번 크라운에 필요한 형태와 물림을 디지털로 기록할 수 있다면",
      "option": "구강 스캔을 활용하는 제작 계획을 설명받습니다.",
      "limit": "빠르게 화면이 완성됐다는 사실만으로 모든 치료가 끝나거나 맞음새가 보장되지는 않습니다."
    },
    {
      "condition": "현재 상태에서 다른 인상 방식이 더 적합하다고 판단된다면",
      "option": "기존 인상 또는 추가 기록이 필요한 이유와 불편을 줄일 방법을 상의합니다.",
      "limit": "디지털을 쓰지 않는다는 이유만으로 치료가 뒤처졌다고 판단하지 않습니다."
    },
    {
      "condition": "완성된 크라운에서 맞음새나 색에 확인할 문제가 있다면",
      "option": "장착 전 필요한 평가·조정과 기공 단계의 재확인을 논의합니다.",
      "limit": "스캔 자료가 있다는 이유만으로 어색함을 모두 적응 문제로 넘기지 않습니다."
    }
  ],
  "unknown": "스캔 소요 시간, 방문 횟수, 재촬영이나 기존 인상의 필요성은 치아와 치료 범위, 제작 계획에 따라 달라집니다. 디지털이라는 명칭만으로 당일 완성이나 일정한 수명, 더 낮은 비용을 예상할 수는 없습니다.",
  "prepare": [
    "치료할 치아와 크라운을 권유받은 이유, 기존 치료 자료",
    "본뜨기·입 벌리기에서 힘들었던 경험과 쉬고 싶은 신호",
    "원하는 색·모양과 현재 씹는 불편, 아산에서 가능한 방문 일정"
  ],
  "localHeading": "아산에서 크라운 제작 상담을 받으러 간다면",
  "localAdvice": "아산에서 크라운 디지털 인상 상담을 위해 이동한다면, 내원 전 현재 치아의 단계와 구역감·입 벌리기의 어려움을 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 스캔 예약이 곧 당일 완성을 뜻한다고 전제하지 말고, 치아 준비와 기록·임시 수복·완성품 확인을 어떤 방문에 나누는지 문의하세요.",
  "related": [
    {
      "title": "크라운 치료 전 확인할 점",
      "href": "/guide/regret/crown"
    },
    {
      "title": "크라운 재료를 고르는 기준",
      "href": "/concerns/dental-crown-material-metal-or-tooth-coloured-choice"
    },
    {
      "title": "구역감 때문에 진료가 어렵다면",
      "href": "/concerns/gag-reflex-keeps-delaying-dental-care"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 디지털 치과 기술과 구강 스캐너",
      "href": "https://adanews.ada.org/ada-news/2022/june/digital-dentistry-what-to-know-about-a-few-popular-technologies/"
    },
    {
      "title": "미국치과의사협회 ADA · 현행 정책, 치과와 기공소의 제작 정보 확인",
      "href": "https://www.ada.org/-/media/project/ada-organization/ada/ada-org/files/about/governance/current_policies.pdf"
    },
    {
      "title": "호주 공공 건강정보 Healthdirect · 크라운 제작과 장착 확인",
      "href": "https://www.healthdirect.gov.au/procedures/dental-procedures-and-appliances/dental-crown-procedure"
    },
    {
      "title": "영국 UCLH NHS · 구강 스캔과 디지털 모형 활용",
      "href": "https://www.uclh.nhs.uk/news/analogue-digital-dentistry-uks-first-epic-integration"
    }
  ],
  "updated": "2026-12-12",
  "publishedAt": "2026-12-12T09:00:00+09:00"
},
{
  "slug": "child-cavity-interim-restoration-staged-treatment",
  "title": "아이 충치를 임시로 메우고 나중에 다시 치료한대요. 지금 끝내지 않아도 괜찮을까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "소아 충치",
  "concern": "또 치료해야 한다니 아이가 힘든 시간을 두 번 겪는 것 같아 미안합니다",
  "description": "홍성에서 아이 충치의 임시 치료와 단계적 치료를 제안받았을 때, ITR의 목적과 한계, 다시 평가할 조건과 최종 치료 계획을 함께 확인합니다.",
  "situation": "홍성에서 아이와 치과에 갔는데 입을 오래 벌리기 어려워 충치를 우선 임시로 메우고 나중에 다시 치료하자고 합니다. 겨우 한 번 달래서 왔는데 또 와야 한다니 막막하고, 임시 재료 아래에서 충치가 더 커지면 내 선택 탓이 될까 걱정됩니다.",
  "answer": "아이가 지금 감당하기 어려운 치료를 앞두고 충치를 관리하기 위한 임시 수복인 ITR을 검토할 수 있습니다. 아무것도 하지 않고 기다리는 것과는 다르지만 모든 충치에 가능한 방법도, 최종 치료가 끝났다는 뜻도 아닙니다. 어떤 치아를 왜 임시로 메우는지, 이후 재평가와 최종 치료를 무엇에 따라 정할지 설명받으세요.",
  "checks": [
    "이번 처치가 충치 관리를 위한 임시 수복인지, 최종 수복인지 확인합니다.",
    "치아별 통증·감염 여부와 임시 수복을 선택한 이유를 듣습니다.",
    "다음 검사 날짜와 계획을 앞당길 증상, 이후 치료의 조건을 적어 둡니다."
  ],
  "choices": [
    {
      "condition": "치아 상태를 평가한 뒤 지금 최종 치료가 어렵다고 판단한 경우",
      "option": "충치를 관리하는 임시 수복과 아이의 진료 적응을 함께 계획할 수 있습니다.",
      "limit": "짧게 메울 수 있다는 이유만으로 모든 치아에 적용하지 않습니다."
    },
    {
      "condition": "임시 수복 뒤 안정적으로 경과를 확인할 수 있는 경우",
      "option": "재료와 치아 상태를 재평가하며 최종 수복의 시기·방식을 정합니다.",
      "limit": "통증이 없다고 보호자가 임의로 다음 검진을 취소하지 않습니다."
    },
    {
      "condition": "통증·감염이 있거나 상태가 빠르게 나빠지는 경우",
      "option": "기다리는 계획을 다시 평가하고 필요한 치료 방법과 진료 환경을 상의합니다.",
      "limit": "아이의 나이가 더 들 때까지 무조건 미룰 수 있다는 뜻은 아닙니다."
    }
  ],
  "unknown": "임시 수복이 얼마나 유지될지, 다음 방문에 어떤 치료까지 가능할지는 치아의 크기·위치·상태와 아이의 반응에 따라 달라집니다. 모든 아이에게 같은 대기 기간이나 방문 횟수를 약속할 수는 없습니다.",
  "prepare": [
    "치료받은 치아와 사용한 재료·처치 내용이 적힌 이전 기록",
    "통증·식사·수면의 변화와 아이가 어려워했던 진료 단계",
    "동행 가능한 날짜와 재방문이 어려운 사정, 가족이 가장 걱정하는 점"
  ],
  "localHeading": "홍성에서 아이 충치의 단계적 치료를 준비한다면",
  "localAdvice": "홍성에서 소아 충치 치료를 위해 이동한다면 임시 수복을 한 치아와 다음 확인일, 최종 치료 후보를 한 번에 설명받을 수 있는지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 아이의 피로와 보호자 일정, 돌아온 뒤 문제가 생겼을 때 연락할 곳을 함께 정리하되 첫 방문의 처치 범위는 검사 후 판단합니다.",
  "related": [
    {
      "title": "소아치과 진료를 준비할 때",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "충치에 바르는 약과 검은 변색이 걱정된다면",
      "href": "/concerns/child-cavity-silver-fluoride-black-stain"
    },
    {
      "title": "여러 충치 때문에 전신마취를 제안받았다면",
      "href": "/concerns/child-extensive-cavities-general-anesthesia-decision"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD · 충치 관리를 위한 임시 수복 정책",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_itr.pdf"
    },
    {
      "title": "AAPD · 소아 수복치료의 선택과 재료",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_restorativedent26.pdf"
    },
    {
      "title": "AAPD · 소아 진료 행동 유도와 치료 연기",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_behavguide26.pdf"
    },
    {
      "title": "영국 NHS · 치과 감염과 긴급 평가 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-12",
  "publishedAt": "2026-12-12T09:00:00+09:00"
},
{
  "slug": "immune-thrombocytopenia-dental-extraction-plan",
  "title": "혈소판이 낮은데 이를 빼야 한대요. 수치가 오를 때까지 기다려야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "ITP와 발치",
  "concern": "검사표의 낮은 숫자를 보면 작은 발치도 큰 출혈로 이어질까 두렵습니다",
  "description": "예산에서 면역혈소판감소증 ITP 진단 후 발치를 고민할 때, 정상 수치만 기다리기보다 출혈 이력·현재 검사·처치 범위를 연결한 개별 준비와 연락 계획을 확인합니다.",
  "situation": "면역혈소판감소증으로 혈액내과를 다니는데 예산에서 받은 치과 검진에서 이를 빼야 한다는 설명을 들었습니다. 평소에는 관찰해도 된다던 수치가 발치 앞에서는 위험한 것 같고, 약을 늘려 수치를 올려야 할지 치료를 계속 미뤄야 할지 혼자 판단하기 어렵습니다.",
  "answer": "진단된 성인 면역혈소판감소증 ITP에서는 평소 관리 목표와 발치 전 준비를 구분합니다. 혈소판 수치만으로 가능 여부를 정하지 않고 출혈 증상과 이력, 현재 치료, 발치·마취 범위와 시급성을 함께 평가합니다. 치과와 혈액내과가 이번 처치에 맞는 검사와 지혈 계획을 확인하도록 연결하고, 약을 스스로 늘리거나 끊지 마세요.",
  "checks": [
    "혈소판 검사 날짜·결과와 최근 변화, 현재 ITP 치료를 확인합니다.",
    "과거 발치·수술 출혈과 최근 잇몸·코피 등 증상을 전달합니다.",
    "예정된 발치 범위에 맞춰 검사·지혈 준비·시술 장소·귀가 후 연락 경로를 정합니다."
  ],
  "choices": [
    {
      "condition": "현재 출혈 상태와 처치 범위를 확인해 계획을 세울 수 있는 경우",
      "option": "담당팀이 정한 준비와 국소 지혈 계획 아래 필요한 치과 치료를 검토합니다.",
      "limit": "예전 수치나 다른 사람의 발치 경험을 그대로 적용하지 않습니다."
    },
    {
      "condition": "발치 전 추가 평가나 ITP 치료 조정이 필요하다고 판단한 경우",
      "option": "혈액내과가 준비와 확인 시점을 정하고 치과가 그 일정에 맞춰 계획합니다.",
      "limit": "정상 수치를 만들겠다고 약을 임의로 늘리는 방식은 아닙니다."
    },
    {
      "condition": "새 출혈이나 치과 감염 증상이 생긴 경우",
      "option": "예정된 발치일과 별개로 담당팀에 연락해 우선 평가가 필요한지 확인합니다.",
      "limit": "수치가 낮다는 이유로 모든 증상을 집에서 참으며 기다리지 않습니다."
    }
  ],
  "unknown": "이번 발치에 필요한 혈소판 목표, 검사 시점, 추가 치료와 시술 장소는 현재 상태와 처치에 따라 달라집니다. 이 글은 성인 ITP의 상담 준비를 다루며 다른 원인의 혈소판 감소나 소아 환자에게 그대로 적용하는 기준이 아닙니다.",
  "prepare": [
    "진단명과 혈액내과 연락처, 날짜가 표시된 최근 혈액검사와 경과 자료",
    "현재 처방약·주사와 마지막 사용 시점, 일반약·영양제 목록",
    "이전 출혈의 정도와 도움받은 내용, 최근 증상과 귀가·동행 사정"
  ],
  "localHeading": "예산에서 ITP와 발치 상담을 준비한다면",
  "localAdvice": "예산에서 ITP와 발치 상담을 위해 이동한다면 검사 결과와 처방 정보를 사전에 어떻게 전달할지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫 방문이 검사·계획 상담인지 시술까지 가능한지, 혈액내과 협의와 의뢰가 필요한지를 먼저 확인하면 좋습니다. 당일 발치나 특정 기관에서의 시술 가능성을 검사 전에 확정하지 않습니다.",
  "related": [
    {
      "title": "치아 보존과 발치 후 치료를 비교할 때",
      "href": "/guide/compare/root-canal-vs-implant"
    },
    {
      "title": "발치 뒤 집에서 출혈이 걱정된다면",
      "href": "/concerns/extraction-bleeding-at-home-when-to-call"
    },
    {
      "title": "혈우병의 발치 계획은 별도로 확인합니다",
      "href": "/concerns/hemophilia-tooth-extraction-bleeding-plan"
    }
  ],
  "sources": [
    {
      "title": "국제 ITP 합의 보고서(2019) · 성인 치료 목표와 처치별 고려",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6880896/"
    },
    {
      "title": "영국 NNUH NHS · 성인 ITP 치료와 치과 처치·출혈 상담",
      "href": "https://www.nnuh.nhs.uk/departments/haematology-department/non-malignant-haematology/immune-thrombocytopenia/"
    },
    {
      "title": "미국 펜실베이니아대 치과대학 · 출혈 질환의 치과 진료",
      "href": "https://mss.apps.dental.upenn.edu/oral-health-care-considerations/bleeding-disorders/"
    },
    {
      "title": "NHS England · 면역글로불린 사용 정책, ITP 절 2025",
      "href": "https://www.england.nhs.uk/wp-content/uploads/2021/12/ccp-for-the-use-of-therapeutic-immunoglobulin-england-2025.pdf"
    },
    {
      "title": "영국 NHS · 치과 감염과 긴급 평가 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-12",
  "publishedAt": "2026-12-12T09:00:00+09:00"
},
{
  "slug": "periodontal-antibiotics-adjunct-after-deep-cleaning",
  "title": "잇몸 속 치료를 했는데 항생제도 먹어야 하나요? 약을 안 먹으면 다시 나빠질까 걱정돼요.",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "치주염의 항생제 보조치료",
  "concern": "처방이 없으면 덜 치료한 것 같고, 약을 더 먹자니 부작용이 걱정됩니다",
  "description": "당진에서 잇몸 속 기구치료 뒤 항생제 처방을 고민할 때, 기본 치주치료와 선택적 약물 보조요법, 급성 감염의 구분 및 재평가에서 확인할 질문을 살펴봅니다.",
  "situation": "당진에서 잇몸 속을 치료받고 나왔는데 약 처방이 없어 마음이 놓이지 않습니다. 예전 치과에서는 항생제를 받았고 지인도 약을 먹어야 균이 없어지는 것이라고 말합니다. 한편 다른 병원에서는 약을 추가하자고 해서, 먹지 않으면 이를 잃는 것은 아닌지와 또 속이 불편해질까 하는 걱정이 함께 듭니다.",
  "answer": "치주염의 기본 치료는 치태와 치석을 다루고 집에서의 관리와 위험 요인을 함께 개선하는 것입니다. 먹는 항생제를 모든 치주염 환자에게 일률적으로 추가하는 것은 권장되지 않습니다. 일부 환자는 추가 이득을 기대해 전문적인 평가를 받을 수 있고, 급성 감염이나 별도의 예방 목적은 다르게 판단합니다. 처방 유무보다 이번 약의 목적과 근거, 치료 뒤 확인할 기준을 설명받으세요.",
  "checks": [
    "처방이 치주염 치료를 돕기 위한 것인지, 갑자기 퍼지는 감염이나 다른 질환과 관련된 목적이 있는지 확인합니다.",
    "잇몸 검사 결과와 기존 치료 반응, 나의 전신질환·복용약·이전 항생제 부작용을 함께 전달합니다.",
    "약을 추가했을 때 기대하는 이득과 위험, 추가하지 않을 때의 치료·재평가 계획을 비교합니다."
  ],
  "choices": [
    {
      "condition": "일반적인 치주염의 잇몸 속 기구치료를 받는 경우",
      "option": "기구치료와 개인별 구강관리, 위험 요인 조절 및 재평가 계획을 먼저 확인합니다.",
      "limit": "항생제가 없다는 사실만으로 치료가 불충분하다고 단정하지 않습니다."
    },
    {
      "condition": "빠른 진행이 의심되거나 기본 치료 뒤 반응이 충분하지 않은 경우",
      "option": "남아 있는 문제를 다시 평가하고 필요한 경우 치주 분야의 추가 상담에서 약물 보조요법을 검토합니다.",
      "limit": "젊다는 이유나 한 곳이 깊다는 이유만으로 자동 처방하는 기준은 아닙니다."
    },
    {
      "condition": "갑작스러운 부기·고름·발열 등 새로운 감염 증상이 있는 경우",
      "option": "예정된 유지관리일까지 기다리지 말고 치과에 연락해 현재 상태와 필요한 처치를 평가받습니다.",
      "limit": "만성 치주염의 일률적 항생제 사용 권고를 급성 감염에 그대로 적용하지 않습니다."
    }
  ],
  "unknown": "검사 없이 항생제가 필요한 개인인지, 어떤 약과 기간이 적절한지 정할 수 없습니다. 이 글은 이미 받은 처방을 중단하거나 남은 약을 다시 먹으라는 지시가 아닙니다. 처방 목적이 불명확하거나 부작용이 있으면 처방한 진료팀·약사에게 확인해야 합니다.",
  "prepare": [
    "현재 약 봉투와 다른 진료과 복용약 목록, 과거 알레르기·심한 설사 등의 기록",
    "이전 잇몸 검사·영상과 치료 날짜, 최근 부기·출혈 변화",
    "교대근무·이동 등 복용과 재방문에서 실제로 어려운 조건"
  ],
  "localHeading": "당진에서 잇몸 치료와 약 처방을 함께 상담한다면",
  "localAdvice": "치주염의 항생제 보조치료를 고민하며 당진에서 천안으로 오간다면, 약만 받고 끝내고 싶은 이유가 통원 부담 때문인지도 말해 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫 방문에는 기존 검사와 처방 자료를 비교하고, 기구치료·재평가·유지관리를 어떤 일정으로 나눌지 상담하세요. 약을 추가하면 방문이 줄어든다고 미리 가정하지 않는 것이 좋습니다.",
  "related": [
    {
      "title": "스케일링과 잇몸 치료의 차이",
      "href": "/guide/compare/scaling-vs-gum-treatment"
    },
    {
      "title": "치주치료 뒤 정기 관리가 필요한 이유",
      "href": "/concerns/periodontal-maintenance-every-three-months"
    },
    {
      "title": "약을 먹으면 치통만 잠시 나아진다면",
      "href": "/concerns/toothache-returns-after-antibiotics"
    }
  ],
  "sources": [
    {
      "title": "SDCEP · 치주염 항균제 보조요법의 권고와 예외",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/treatment-components/pmpr/antimicrobial-medication/"
    },
    {
      "title": "SDCEP · 치주 기구치료의 역할",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/treatment-components/pmpr/"
    },
    {
      "title": "SDCEP · 단계별 치주치료와 반응 평가",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/treatment-components/"
    },
    {
      "title": "미국 NIDCR · 잇몸 질환의 검사와 치료",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    },
    {
      "title": "영국 NHS · 항생제 복용과 이상반응",
      "href": "https://www.nhs.uk/medicines/antibiotics/"
    },
    {
      "title": "영국 NHS · 치과 농양의 신속한 진료 기준",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    },
    {
      "title": "유럽치주학회 EFP · 급성 치주질환의 평가와 치료",
      "href": "https://www.efp.org/publications-hub/acute-periodontal-conditions-from-emergency-management-to-definitive-care/"
    },
    {
      "title": "미국치과의사협회 ADA · 치과 치료 전 항생제 예방요법",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/antibiotic-prophylaxis"
    }
  ],
  "updated": "2026-12-13",
  "publishedAt": "2026-12-13T09:00:00+09:00"
},
{
  "slug": "partial-denture-acrylic-or-metal-framework-choice",
  "title": "부분틀니를 플라스틱으로 할지 금속으로 할지, 얇고 튼튼하다는 말만으로 골라도 될까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "부분틀니 재료와 설계 선택",
  "concern": "처음 만드는 부분틀니의 재료를 고르기 어렵고 나중에 다시 만들어야 할까 걱정돼요.",
  "description": "부분틀니의 아크릴과 금속 틀을 비교할 때 두께와 강도만 보지 않고 사용 목적, 남은 치아, 적응과 향후 변경 계획을 확인하는 상담 노트입니다.",
  "situation": "서산에서 처음 부분틀니를 맞추려고 설명을 들었는데 플라스틱과 금속 중 하나를 고르라고 하니 어렵습니다. 금속이 더 얇고 튼튼하다는 말은 알겠지만, 한 번 선택하면 불편해도 오래 참고 써야 할까 걱정됩니다.",
  "answer": "재료의 특징과 내 입에 맞는 설계는 함께 살펴야 합니다. 금속 틀은 아크릴보다 얇고 강하게 만들 수 있지만 모든 사람에게 적합한 것은 아닙니다. 현재 치료 단계와 남은 치아, 어느 부위가 입안을 덮는지, 앞으로 상태가 달라질 때 어떻게 대응할지를 나누어 설명받으세요.",
  "checks": [
    "이번 틀니가 치료 중 사용할 장치인지, 어떤 상태를 확인한 뒤 오래 쓸 계획을 세우는지 확인합니다.",
    "두 재료로 가능한 실제 설계와 덮는 범위, 지지하는 치아가 어떻게 다른지 봅니다.",
    "향후 치아나 잇몸 상태가 달라졌을 때 조정·수리·재제작을 판단할 기준을 물어봅니다."
  ],
  "choices": [
    {
      "condition": "금속 틀을 제안받았다면",
      "option": "내 입에서 두께와 강도상의 이점이 어떻게 나타나는지 모형이나 설계로 확인합니다.",
      "limit": "재료가 강하다는 말이 깨지지 않거나 적응이 필요 없다는 보장은 아닙니다."
    },
    {
      "condition": "아크릴 틀니를 제안받았다면",
      "option": "선택 이유와 이번 장치를 쓰는 목적, 이후 다시 평가할 조건을 설명받습니다.",
      "limit": "플라스틱이라는 이유만으로 모두 임시 장치이거나 낮은 품질이라고 판단하지 않습니다."
    },
    {
      "condition": "두 방법 모두 가능하다고 들었다면",
      "option": "사용감·관리·향후 변경과 비용 범위를 같은 항목으로 비교합니다.",
      "limit": "재료 이름과 가격만으로 자신의 만족도나 사용 기간을 미리 정할 수 없습니다."
    }
  ],
  "unknown": "치아가 빠진 위치, 남은 치아와 잇몸 상태, 실제 설계와 치료 단계를 보지 않고 어느 재료가 더 적합한지 결정할 수 없습니다.",
  "prepare": [
    "예전에 사용한 틀니와 불편했던 점을 가져오고 처음이라면 입안을 덮는 장치에 대한 걱정을 적어 옵니다.",
    "손으로 작은 물건을 잡거나 장치를 빼고 끼울 때 어려움이 있는지 알려줍니다.",
    "현재 치아 치료 계획과 가능한 방문 일정, 감당하기 어려운 비용 항목을 정리합니다."
  ],
  "localHeading": "서산에서 부분틀니 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 서산에서 부분틀니 재료와 설계 선택을 상담할 때 검사, 제작 과정, 완성 뒤 조정 방문을 구분해 문의하세요. 재료를 먼저 확정하기보다 내 상태에서 가능한 설계와 확인할 순서를 상담할 수 있습니다.",
  "related": [
    {
      "title": "틀니 치료 가이드",
      "href": "/guide/denture"
    },
    {
      "title": "부분틀니와 전체틀니 비교",
      "href": "/guide/compare/partial-vs-complete-denture"
    },
    {
      "title": "부분틀니를 하려는데 멀쩡한 치아에 홈을 만든대요",
      "href": "/concerns/partial-denture-rest-seat-healthy-tooth-preparation"
    }
  ],
  "sources": [
    {
      "title": "Leeds Teaching Hospitals NHS — Removable partial dentures",
      "href": "https://www.leedsth.nhs.uk/patients/resources/removable-partial-dentures/"
    },
    {
      "title": "NHS — Dentures",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    },
    {
      "title": "American Dental Association·American College of Prosthodontists — Dentures: Partial",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/dentures-partial"
    },
    {
      "title": "Leeds Teaching Hospitals NHS — Immediate dentures",
      "href": "https://www.leedsth.nhs.uk/patients/resources/immediate-dentures/"
    }
  ],
  "updated": "2026-12-13",
  "publishedAt": "2026-12-13T09:00:00+09:00"
},
{
  "slug": "child-crowding-primary-canine-extraction-plan",
  "title": "아이 앞니가 빽빽하다며 유치 송곳니를 빼자는데, 뽑으면 공간이 생기나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "소아 치열 발육",
  "concern": "아프지도 않은 젖니를 뽑았다가 나중에 더 큰 교정이 필요해질까 걱정됩니다",
  "description": "천안에서 아이의 아래 앞니 총생으로 유치 송곳니 발치를 권유받았을 때, 앞니 배열과 치열 전체 공간의 차이, 관찰 대안과 장기 교정 계획을 확인합니다.",
  "situation": "천안에서 아이 교정 상담을 받다가 아래 앞니가 빽빽하니 양옆의 유치 송곳니를 먼저 빼자는 말을 들었습니다. 충치도 없는 치아라 망설여지고, 지금 뽑으면 영구치가 나올 자리가 넓어지는 건지 나중에 또 이를 빼야 하는 건지 헷갈립니다.",
  "answer": "아래 앞니가 겹쳐 나는 혼합치열에서 유치 송곳니 발치를 검토할 수 있지만, 앞니가 펴질 공간을 얻는 것과 치열 전체의 공간 부족이 해결되는 것은 다릅니다. 발치 후 앞니 배열이 나아져도 치열 길이가 줄 수 있어 전체 공간 분석과 단기·장기 계획이 먼저 필요합니다. 어떤 유치를 왜 빼는지, 관찰이나 다른 방법의 한계와 후속 관리까지 설명받으세요.",
  "checks": [
    "현재 계획이 아래 유치 송곳니 발치인지, 다른 치아의 교환을 돕는 처치인지 구분합니다.",
    "앞니뿐 아니라 앞으로 나올 영구치와 양쪽 치열 전체의 공간 분석을 확인합니다.",
    "발치 후 관찰할 변화와 공간 관리, 다음 진료 시점 및 추가 치료 가능성을 묻습니다."
  ],
  "choices": [
    {
      "condition": "종합 검사에서 선택적 유치 발치의 목적이 분명한 경우",
      "option": "앞니 배열에 기대하는 변화와 치열 전체에 남는 한계를 비교해 결정할 수 있습니다.",
      "limit": "유치를 뺀 뒤 앞니가 펴져도 향후 교정이 끝났다는 뜻은 아닙니다."
    },
    {
      "condition": "발육을 지켜보며 판단할 수 있는 경우",
      "option": "지금 관찰하는 이유와 다시 판단할 시점·변화를 정합니다.",
      "limit": "눈으로 보기 괜찮다는 이유만으로 이후 검진을 생략하지 않습니다."
    },
    {
      "condition": "발치 범위나 장기 계획의 설명이 불분명한 경우",
      "option": "기존 검사 자료로 공간 분석과 대안을 다시 설명받거나 다른 의견을 구할 수 있습니다.",
      "limit": "여러 의견을 듣는 동안 필요한 확인을 무기한 미루거나 집에서 이를 뽑지 않습니다."
    }
  ],
  "unknown": "앞니가 얼마나 가지런해질지, 나중에 영구치 발치나 장치 치료가 필요할지는 지금의 겉모습만으로 정할 수 없습니다. 같은 나이와 비슷한 겹침이라도 치아 크기·남은 공간·물림·발육 상태가 달라 계획이 달라질 수 있습니다.",
  "prepare": [
    "최근 검사 사진과 방사선영상, 제안받은 발치 치아 및 교정 계획",
    "유치가 빠진 시기와 이전 치과 치료, 아이가 걱정하는 점",
    "발치 뒤 검진에 동행할 사람과 가능한 일정, 추가 설명이 필요한 항목"
  ],
  "localHeading": "천안에서 아이의 계획적 유치 발치를 상담한다면",
  "localAdvice": "천안에서 소아 치열 발육 상담을 위해 학교와 보호자 근무 시간을 맞춘다면 검사 설명을 듣는 날과 발치·후속 관찰 일정을 어떻게 나눌 수 있는지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 첫 방문에 발치까지 할 수 있다고 예상하기보다 기존 기록을 전달하고 아이에게 필요한 평가와 진료 범위를 먼저 확인하는 편이 좋습니다.",
  "related": [
    {
      "title": "교정치료와 비용 범위 살펴보기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "소아치과 상담을 준비할 때",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "아이 유치를 일찍 잃은 뒤 공간 유지가 궁금할 때",
      "href": "/concerns/child-early-baby-molar-loss-space-maintainer"
    },
    {
      "title": "영구치 발치교정과 비발치교정의 차이",
      "href": "/guide/compare/extraction-vs-nonextraction"
    }
  ],
  "sources": [
    {
      "title": "AAPD · 발육 중인 치열과 교합 관리, 공간 부족 평가",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition26.pdf"
    },
    {
      "title": "미국교정학회 AAO · 유치가 남아 있을 때의 교정 평가",
      "href": "https://aaoinfo.org/whats-trending/does-my-child-need-to-wait-to-see-an-orthodontist/"
    },
    {
      "title": "영국교정학회 BOS · 교정 목적 발치의 확인 절차",
      "href": "https://bos.org.uk/wp-content/uploads/2024/12/ORTHODONTIC-EXTRACTIONS-RISK-MANAGEMENT-GUIDELINES-2024.pdf"
    }
  ],
  "updated": "2026-12-13",
  "publishedAt": "2026-12-13T09:00:00+09:00"
},
{
  "slug": "parkinsons-drooling-salivary-botulinum-treatment",
  "title": "파킨슨병으로 침을 자꾸 흘려요. 침샘 보톡스를 맞으면 입이 너무 마르지 않을까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "파킨슨병과 침 흘림",
  "concern": "사람을 만날 때마다 침이 신경 쓰이지만 삼키는 힘까지 나빠질까 치료를 망설입니다",
  "description": "아산에서 파킨슨병의 침 흘림으로 침샘 보툴리눔 치료를 고민할 때, 삼킴 평가와 치료 대안, 입마름·연하장애 위험 및 치과 관리 역할을 함께 살펴봅니다.",
  "situation": "아산에서 파킨슨병 치료를 받으며 손수건을 계속 챙기게 됐습니다. 침이 흘러 사람 만나기를 피하게 되는데 침샘 보톡스를 제안받았습니다. 이미 가끔 사레가 들고 입안이 끈적한 날도 있어, 침을 줄였다가 식사와 치아 관리가 더 어려워질까 걱정됩니다.",
  "answer": "파킨슨병의 침 흘림은 침이 많이 만들어져서만 생기는 것이 아니라 침을 모으고 삼키는 기능의 변화와 관련될 수 있습니다. 침샘 보툴리눔 주사는 분비를 줄이는 선택이지만 삼킴 문제 자체를 해결하는 치료는 아니며, 입마름이나 삼킴 악화가 생길 수 있습니다. 기존 삼킴 상태와 비약물적 관리·약물 대안, 기대하는 생활 개선 및 구강 관리 계획을 담당 의료진과 함께 평가하세요.",
  "checks": [
    "침이 흐르는 시간과 정도뿐 아니라 식사 중 기침·사레·삼킴의 변화도 전합니다.",
    "현재 복용약과 이전 침 흘림 치료, 입마름·충치·폐렴 경험을 공유합니다.",
    "주사를 시행할 전문 진료와 추적 담당자, 치과에서 맡을 예방 관리를 구분합니다."
  ],
  "choices": [
    {
      "condition": "침 흘림과 함께 삼킴의 불편이 있는 경우",
      "option": "신경과 등 담당 진료와 삼킴·언어 평가를 연결해 치료 목표를 정합니다.",
      "limit": "침이 덜 보인다는 이유만으로 삼킴이 안전해졌다고 판단하지 않습니다."
    },
    {
      "condition": "비약물적 관리만으로 불편이 충분히 줄지 않거나 적용이 어려운 경우",
      "option": "약물과 침샘 주사 등 선택지를 전문 의료진과 비교할 수 있습니다.",
      "limit": "국내에서 가능한 치료·약제·비용은 실제 진료기관에 확인해야 합니다."
    },
    {
      "condition": "입마름이나 삼킴 악화 위험이 특히 걱정되는 경우",
      "option": "현재 구강·삼킴 상태를 기준으로 이득과 위험, 추적 방법을 먼저 상의합니다.",
      "limit": "보호자가 처방약을 끊거나 주사 일정·용량을 스스로 조정하지 않습니다."
    }
  ],
  "unknown": "침 흘림이 얼마나 줄고 얼마나 유지될지, 건조감이나 삼킴의 변화가 생길지는 개인 상태와 치료에 따라 다릅니다. 한 번의 주사로 침 흘림과 삼킴 장애를 모두 없애거나 부작용 없이 반복할 수 있다고 약속할 수 없습니다.",
  "prepare": [
    "약 이름·복용 시간과 기존 삼킴 평가, 최근 신경과 진료 기록",
    "침 흘림으로 포기한 활동과 식사·기침·체중 변화의 간단한 메모",
    "입마름과 충치 치료 기록, 가족이 도울 수 있는 구강 관리 및 이동 조건"
  ],
  "localHeading": "아산에서 침 흘림과 구강 관리를 함께 상담한다면",
  "localAdvice": "아산에서 파킨슨병과 침 흘림을 상담하며 신경과 진료와 치과 방문을 따로 준비한다면 최근 약과 삼킴 평가 내용을 공유할 방법부터 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 이 글이 침샘 주사를 이곳에서 시행한다는 안내는 아닙니다. 주사 치료 가능 기관은 담당 의료진에게 확인하고, 치과에서는 현재 구강 상태와 예방·청소 도움을 어떻게 계획할지 상담할 수 있습니다.",
  "related": [
    {
      "title": "구강내과에서 다루는 불편과 상담",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "파킨슨병으로 치과 진료 중 움직임이 걱정될 때",
      "href": "/concerns/parkinsons-dental-treatment-movement"
    },
    {
      "title": "약을 먹은 뒤 입마름과 충치가 늘었을 때",
      "href": "/concerns/dry-mouth-after-medication-new-cavities"
    }
  ],
  "sources": [
    {
      "title": "NICE · 파킨슨병의 침 흘림 및 삼킴·언어 관리 권고",
      "href": "https://www.nice.org.uk/guidance/ng71/chapter/Recommendations"
    },
    {
      "title": "UCLH NHS · 침 흘림에 사용하는 침샘 보툴리눔 치료",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/xeominr-treatment-management-uncontrolled-saliva-sialorrhea"
    },
    {
      "title": "Dudley NHS · 침샘 보툴리눔 주사의 위험과 추적",
      "href": "https://www.dgft.nhs.uk/pil/ultrasound-guided-botulinum-toxin-injections-into-the-saliva-glands/"
    },
    {
      "title": "APDA · 파킨슨병의 삼킴 문제와 침 흘림",
      "href": "https://www.apdaparkinson.org/what-is-parkinsons/symptoms/swallowing-difficulties-and-drooling/"
    },
    {
      "title": "미국 국립치과두개안면연구소 · 구강건조와 구강 건강",
      "href": "https://www.nidcr.nih.gov/health-info/dry-mouth"
    }
  ],
  "updated": "2026-12-13",
  "publishedAt": "2026-12-13T09:00:00+09:00"
},
{
  "slug": "loose-tooth-before-general-anesthesia-operation",
  "title": "큰 수술을 앞두고 앞니가 흔들려요. 전신마취 전에 이를 빼야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "수술 전 치과 평가",
  "concern": "이를 잃는 것도 두렵고 예정된 수술이 미뤄질까 봐 말하기 망설여집니다",
  "description": "홍성에서 큰 수술 전 흔들리는 치아나 크라운 때문에 고민할 때, 치과 검사와 마취과 사전 평가를 연결하고 치료 순서·수술 일정을 확인할 질문을 정리합니다.",
  "situation": "홍성에서 수술과 입원 준비를 하던 중 앞니가 움직이는 것을 느꼈습니다. 마취 동의서의 치아 손상 항목이 눈에 들어오자 수술 전에 이를 뽑아야 할까 걱정됩니다. 말을 꺼냈다가 어렵게 잡은 수술이 취소될까 봐 망설여집니다.",
  "answer": "흔들리는 치아나 보철이 있다면 수술 전에 치과와 수술 병원의 마취 평가팀에 알리세요. 전신마취 중 호흡을 돕는 기구와 치아 상태를 함께 고려해야 하지만, 흔들린다는 이유만으로 해당 치아를 무조건 미리 발치하는 것은 아닙니다. 치과 처치의 필요성과 수술 전 가능한 시점을 두 진료팀이 확인하도록 연결하는 것이 우선입니다.",
  "checks": [
    "움직이는 것이 자연치아인지 크라운인지, 통증·부기와 최근 변화가 있는지 확인합니다.",
    "수술 날짜·수술명·예정된 마취와 이전 마취 중 치아 손상 경험을 전달합니다.",
    "치과 처치가 필요할 때 수술 일정과 복용약 계획을 누구에게 확인할지 정합니다."
  ],
  "choices": [
    {
      "condition": "수술 전에 치과 진료를 받을 여유가 있다면",
      "option": "치아와 보철 상태를 평가받고 필요한 소견을 마취 평가팀에 전달합니다.",
      "limit": "검사와 상담이 곧 발치 동의는 아닙니다."
    },
    {
      "condition": "수술이 임박했거나 응급 수술이라면",
      "option": "치과 예약을 잡기 전에라도 수술팀에 현재 문제를 바로 알립니다.",
      "limit": "혼자 수술을 취소하거나 치아 문제를 숨겨서는 안 됩니다."
    },
    {
      "condition": "부기·고름·발열 등 새 증상이 있다면",
      "option": "치과와 수술팀에 신속히 연락해 평가와 일정 조정을 안내받습니다.",
      "limit": "항생제만 임의로 먹고 예정일까지 기다리지 않습니다."
    }
  ],
  "unknown": "치아를 남길 수 있는지, 보철을 어떻게 다룰지, 수술 일정을 바꿔야 하는지는 검사와 실제 수술·마취 계획 없이 정할 수 없습니다. 이 글은 발치나 수술 취소를 지시하는 내용이 아닙니다.",
  "prepare": [
    "수술 안내문·예약일과 연락 가능한 수술팀 정보",
    "복용약 목록과 최근 치과 검사·보철 치료 기록",
    "과거 마취 때 삽관이 어려웠거나 치아가 손상된 기록"
  ],
  "localHeading": "홍성에서 수술 전 치과 검사를 준비한다면",
  "localAdvice": "수술 전 치과 평가를 위해 홍성에서 방문한다면, 수술 예정일과 현재 불편을 알려 필요한 자료와 시점을 상담하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 치과 소견을 수술 병원에 전달하는 방법도 미리 확인하면 자료가 빠져 다시 이동하는 부담을 줄이는 데 도움이 됩니다.",
  "related": [
    {
      "title": "치주염 치료를 고민할 때",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "크라운 문제를 상담할 때",
      "href": "/guide/regret/crown"
    },
    {
      "title": "흔들리는 앞니를 남길 수 있을지 고민될 때",
      "href": "/concerns/loose-front-tooth-can-it-be-saved"
    }
  ],
  "sources": [
    {
      "title": "영국 RCoA · 전신마취 중 치아 손상과 사전 준비",
      "href": "https://rcoa.ac.uk/patients/patient-information-resources/anaesthesia-risk/risks-associated-general-anaesthesia/damage-teeth-lips-tongue"
    },
    {
      "title": "영국 NHS · 전신마취 전 평가와 준비",
      "href": "https://www.nhs.uk/tests-and-treatments/general-anaesthesia/"
    },
    {
      "title": "영국 RCoA · 마취 전 기도 평가와 공동 의사결정 (2026년판)",
      "href": "https://rcoa.ac.uk/patients/patient-information-resources/patient-information-leaflets-video-resources/your-airway"
    },
    {
      "title": "영국 NHS · 치과 감염의 신속한 진료와 응급 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-14",
  "publishedAt": "2026-12-14T09:00:00+09:00"
},
{
  "slug": "jaw-surgery-plates-removal-without-symptoms",
  "title": "턱 수술 뒤 금속판이 남아 있어요. 안 아파도 꼭 빼야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "턱교정수술 후 무증상 고정판의 제거 결정",
  "concern": "수술이 끝난 줄 알았는데 다시 수술하라는 말이 부담스럽습니다",
  "description": "예산에서 턱교정수술 후 남아 있는 고정판 제거를 고민할 때, 무증상 유지와 감염·노출 등 문제의 구분, 재수술의 목적과 부담을 확인할 질문을 살펴봅니다.",
  "situation": "턱교정수술 후 먹고 말하는 생활이 편해졌는데 금속판을 빼야 한다는 이야기를 들었습니다. 다른 곳에서는 그대로 두어도 된다고 합니다. 예산에서 다시 오가고 쉬어야 하는 부담도 커서 어느 설명을 따라야 할지 막막합니다.",
  "answer": "턱교정수술에 쓰인 고정판과 나사는 문제가 없으면 그대로 두는 경우가 있습니다. 모든 환자에게 일률적인 제거가 필요한 것은 아니지만, 감염·노출·헐거워짐 등 문제가 있으면 별도 평가와 제거를 검토할 수 있습니다. 자신의 수술 기록과 현재 상태를 바탕으로 제거를 권하는 이유, 유지할 때의 관찰 계획, 다시 수술할 때의 부담을 비교하세요.",
  "checks": [
    "제거 권유가 현재 발견된 문제 때문인지, 수술 당시 정한 계획인지 확인합니다.",
    "수술 부위·고정물·경과와 부기·통증·노출 등 새로운 변화를 함께 평가받습니다.",
    "제거 범위와 마취·회복 계획, 유지할 경우 다시 연락할 기준을 비교합니다."
  ],
  "choices": [
    {
      "condition": "특별한 증상이 없고 검사에서 문제가 확인되지 않았다면",
      "option": "담당 수술팀과 유지 또는 제거를 권하는 이유 및 추적 계획을 상담합니다.",
      "limit": "안 아프다는 느낌만으로 검사와 추적을 끝내지는 않습니다."
    },
    {
      "condition": "금속 노출·반복되는 부기·고름·헐거운 느낌이 있다면",
      "option": "정기일을 기다리지 말고 수술팀에 연락해 원인과 치료 필요성을 평가받습니다.",
      "limit": "증상만으로 어느 고정물이 문제인지 확정할 수 없습니다."
    },
    {
      "condition": "병원마다 제거 권고가 다르다면",
      "option": "같은 수술·영상 자료로 각 설명의 근거와 목표를 확인합니다.",
      "limit": "일반적인 병원 방침과 본인에게 필요한 조치를 구분합니다."
    }
  ],
  "unknown": "현재 증상과 수술 기록을 확인하지 않고 고정판을 제거할지, 어느 부위와 범위로 할지 결정할 수 없습니다. 뼈의 회복과 고정물 상태에 대한 담당 수술팀의 평가가 필요합니다.",
  "prepare": [
    "턱교정수술 날짜·부위와 수술 병원 정보",
    "최근 영상·추적 진료 기록과 제거를 권유받은 이유",
    "현재 불편의 위치·변화 및 통원·휴가·돌봄의 제약"
  ],
  "localHeading": "예산에서 고정판 제거 상담을 준비한다면",
  "localAdvice": "턱교정수술 후 무증상 고정판의 제거 결정을 위해 예산에서 상담을 준비한다면, 일반 치과 검진과 원래 수술한 구강악안면외과의 평가를 구분해 일정을 상의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 이 글이 해당 제거 수술의 시행을 안내하는 것은 아닙니다.",
  "related": [
    {
      "title": "치아교정과 턱 관계를 살펴보는 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "부정교합 치료 전후 고민 가이드",
      "href": "/guide/regret/malocclusion"
    },
    {
      "title": "교정만 할지 턱 수술을 함께 할지 고민될 때",
      "href": "/concerns/jaw-asymmetry-braces-or-jaw-surgery"
    },
    {
      "title": "턱 수술 전 교정 중 물림 변화가 걱정될 때",
      "href": "/concerns/presurgical-orthodontics-bite-worse-worry"
    }
  ],
  "sources": [
    {
      "title": "영국 CUH · 턱교정수술 후 고정판 유지와 감염",
      "href": "https://www.cuh.nhs.uk/patient-information/patient-information-and-consent-to-jaw-or-chin-corrective-surgery-orthognathic-surgery/"
    },
    {
      "title": "싱가포르종합병원 SGH · 턱교정수술 고정판의 제거 사유",
      "href": "https://www.sgh.com.sg/our-specialties/oral-and-maxillofacial/what-is-orthognathic-surgery"
    },
    {
      "title": "영국 Dorset County Hospital · 턱교정수술과 추적 진료 (2021년 안내)",
      "href": "https://dchft.nhs.uk/leaflets/orthognathic-surgery/"
    },
    {
      "title": "영국 NHS · 구강 감염이 의심될 때의 응급 신호",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-14",
  "publishedAt": "2026-12-14T09:00:00+09:00"
},
{
  "slug": "pregnancy-during-orthodontic-treatment-continue",
  "title": "교정 중 임신했어요. 장치를 빼거나 치료를 멈춰야 할까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "치아교정",
  "concern": "진행 중인 치료를 어떻게 이어갈지 걱정돼요",
  "description": "당진에서 교정 중 임신을 알게 된 분이 장치 제거를 서두르기 전, 구역감·잇몸 상태와 다음 조정·방문 계획을 담당 의료진과 다시 정리하는 고민 노트입니다.",
  "situation": "당진에서 임신 소식은 반갑지만 입안의 교정장치가 갑자기 걱정됩니다. 입덧 때문에 관리도 힘들어져, 아기를 위해 멈춰야 하는지 지금까지의 치료를 어떻게 이어갈지 막막합니다.",
  "answer": "임신 사실만으로 장치를 스스로 빼거나 기존 계획을 그대로 진행하기로 결정하지 마세요. 현재 교정 단계와 잇몸 상태, 가능한 구강관리, 예정 처치를 담당팀에 알리고 다음 계획을 확인합니다. 필요한 일반 치과 진료가 임신 중 가능하다는 안내와 개인별 교정 계획의 판단은 구분해야 합니다.",
  "checks": [
    "임신 사실과 알고 있는 주수·산과 주의사항을 알립니다.",
    "다음 예약에 예정된 처치와 관리 목적을 확인합니다.",
    "구역감 때문에 어려운 동작·시간대를 구체적으로 말합니다.",
    "계획을 조정한다면 재평가 날짜와 담당자를 정합니다."
  ],
  "choices": [
    {
      "condition": "현재 계획을 이어가는 설명을 받았다면",
      "option": "확인한 구강 상태와 유지할 관리·방문 계획을 듣습니다.",
      "limit": "모든 임신부에게 같은 장치나 일정이 적합하다는 뜻은 아닙니다."
    },
    {
      "condition": "관리나 처치 일정의 조정이 필요하다면",
      "option": "변경 목적과 그동안의 장치 관리, 다음 판단 시점을 정합니다.",
      "limit": "제거·착용 시간 변경·고무줄 조절을 혼자 결정하지 않습니다."
    }
  ],
  "unknown": "임신 중이라는 사실이나 장치 사진만으로 교정 지속·중단·제거 여부를 정할 수 없습니다. 산과 상태와 예정 처치에 따라 추가 협의가 필요할 수 있습니다.",
  "prepare": [
    "최근 조정일과 사용 중인 장치·고무줄 안내",
    "임신 주수·예정일과 산과에서 받은 개별 주의사항",
    "현재 복용약·영양제 목록",
    "구역감·청소 어려움·이동 가능한 시간 메모"
  ],
  "localHeading": "당진에서 교정 진료와 임신 일정을 맞춘다면",
  "localAdvice": "당진에서 천안 불당동 서울비디치과로 치아교정 상담을 위해 방문할 계획이면 임신 사실과 현재 교정 병원, 상담 목적을 먼저 알려 주세요. 기존 담당팀과 공유할 자료 및 가능한 진료 범위를 확인하고 이동 부담도 상의하세요.",
  "related": [
    {
      "title": "치아교정 치료 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 중 잇몸 출혈과 붓기가 반복될 때",
      "href": "/concerns/braces-swollen-bleeding-gums-stop-treatment"
    },
    {
      "title": "임신 중 치통과 엑스레이가 걱정될 때",
      "href": "/concerns/toothache-early-pregnancy-xray-worry"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 — 임신 중 구강 건강과 진료",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/pregnancy"
    },
    {
      "title": "미국 보건자원서비스청 — 임신 중 구강관리",
      "href": "https://www.hrsa.gov/oral-health/pregnancy"
    },
    {
      "title": "미국교정학회 — 임신과 교정 시작에 관한 질문",
      "href": "https://aaoinfo.org/resources/faqs/page/34/"
    },
    {
      "title": "미국교정학회 — 교정 중 구강관리",
      "href": "https://aaoinfo.org/resources/faqs/page/32/"
    }
  ],
  "updated": "2026-12-14",
  "publishedAt": "2026-12-14T09:00:00+09:00"
},
{
  "slug": "reattached-front-tooth-fragment-detached-again",
  "title": "붙였던 앞니 조각이 다시 떨어졌어요. 이제는 씌워야 할까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "앞니 파절",
  "concern": "같은 치료를 다시 받아도 될지 걱정돼요",
  "description": "서산에서 외상 후 붙였던 앞니 조각이 다시 떨어진 분이 재접착·레진·크라운을 비교하기 전, 달라진 손상과 치수 상태·재수복 조건을 확인하는 고민 노트입니다.",
  "situation": "서산에서 부러진 앞니 조각을 붙이고 안심했는데 다시 떨어졌습니다. 조심하지 못한 탓인지, 또 붙여도 같은 일이 생길지, 이번에는 치아 전체를 씌워야 하는지 걱정됩니다.",
  "answer": "한 번 탈락했다는 횟수만으로 재접착이나 크라운을 결정하지 않습니다. 남은 치아와 떨어진 조각, 새 손상·동반 외상과 치수 상태를 다시 평가한 뒤 가능한 수복을 비교합니다. 조각 재사용 여부, 다른 방법을 권하는 이유와 이후 점검 계획을 함께 설명받으세요.",
  "checks": [
    "처음 다친 날·붙인 날·다시 떨어진 날을 구분합니다.",
    "새 충격과 당시 식사, 이후 통증·맞물림 변화를 알립니다.",
    "조각과 남은 치아에서 다시 확인할 부분을 묻습니다.",
    "오늘의 보호 처치와 최종 수복·추적 검사를 나누어 듣습니다."
  ],
  "choices": [
    {
      "condition": "조각과 남은 치아에 재사용할 조건이 있다면",
      "option": "재접착을 고려할 이유와 이번에 달라지는 관리 계획을 듣습니다.",
      "limit": "다시 붙일 수 있는지와 오래 유지될지는 진찰 없이 약속할 수 없습니다."
    },
    {
      "condition": "조각 재사용이나 현재 수복 방식이 적합하지 않다면",
      "option": "레진·크라운 등 대안의 범위와 보존할 치아를 비교합니다.",
      "limit": "재탈락만으로 크라운이나 신경치료가 자동으로 필요한 것은 아닙니다."
    }
  ],
  "unknown": "이 글은 재접착한 영구치 조각이 탈락한 뒤의 상담 안내입니다. 치아 전체가 빠진 상황, 빠진 크라운, 새 외상의 응급 처치는 다르게 판단해야 합니다.",
  "prepare": [
    "떨어진 조각과 보관 경과",
    "이전 외상·재접착 진료기록과 촬영 자료",
    "평소와 달라진 시림·통증·색·씹는 느낌",
    "재진 이동 가능 일정과 비용 관련 질문"
  ],
  "localHeading": "서산에서 앞니 재수복 상담을 준비한다면",
  "localAdvice": "서산에서 천안 불당동 서울비디치과에 앞니 파절 상담을 위해 방문하려면 처음 외상과 재접착 후 다시 탈락했다는 사실을 먼저 알려 주세요. 기존 치과 기록을 연결할 방법과 이번 평가 범위를 문의하고, 급한 증상은 자료 준비보다 먼저 상담하세요.",
  "related": [
    {
      "title": "앞니 치료를 결정하기 전 남는 걱정",
      "href": "/guide/regret/front-teeth"
    },
    {
      "title": "레진과 라미네이트를 비교하기 전에",
      "href": "/guide/compare/laminate-vs-resin"
    },
    {
      "title": "앞니가 처음 부러졌는데 아프지 않을 때",
      "href": "/concerns/chipped-front-tooth-without-pain"
    },
    {
      "title": "외상 뒤 앞니 색이 달라졌다면",
      "href": "/concerns/front-tooth-turning-dark-after-injury"
    }
  ],
  "sources": [
    {
      "title": "국제치아외상학회 — 영구치 파절·탈구 지침 저자 공개본",
      "href": "https://eprints.whiterose.ac.uk/id/eprint/161684/1/IADT%20guidelines%20-%20Fractures%20and%20luxations.pdf"
    },
    {
      "title": "미국근관치료학회 — 외상 치아의 치료와 경과",
      "href": "https://www.aae.org/patients/dental-symptoms/traumatic-dental-injuries/"
    },
    {
      "title": "NHS — 깨지거나 금이 간 치아와 조각 보관",
      "href": "https://www.nhs.uk/conditions/chipped-broken-or-cracked-tooth/"
    },
    {
      "title": "미국치과의사협회 — 크라운의 역할",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/crowns"
    },
    {
      "title": "미국치과의사협회 — 자가 치과 치료의 위험",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/diy-dentistry"
    }
  ],
  "updated": "2026-12-14",
  "publishedAt": "2026-12-14T09:00:00+09:00"
},
{
  "slug": "adult-molar-noncavitated-caries-sealant-choice",
  "title": "어른 어금니의 초기 충치를 홈 메우기로 막자는데, 충치를 남겨도 괜찮을까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "성인 초기 충치",
  "concern": "덜 깎는 것은 좋지만 안에서 계속 썩을까 봐 걱정돼요",
  "description": "천안에서 성인 어금니 씹는 면의 초기 충치에 실란트를 권유받았을 때, 구멍 유무·현재 위험·충전과의 차이·이후 확인을 바탕으로 선택하는 고민 노트입니다.",
  "situation": "천안에서 검진을 받았는데 어금니 홈에 초기 충치가 있다고 합니다. 깎아 메우는 대신 실란트로 막자는데, 아이들 예방 치료를 어른에게 해도 되는지, 썩은 부분을 남기는 것은 아닌지 불안합니다.",
  "answer": "성인의 영구치에서도 아직 표면에 구멍이 생기지 않은 씹는 면의 초기 병소에는 실란트를 검토할 수 있습니다. 손실된 치아 형태를 채우는 충전과 목적이 다르므로, 현재 병소의 단계와 적용 이유를 먼저 확인하세요. 밀봉 뒤의 점검과 충치 위험 관리까지 포함한 선택입니다.",
  "checks": [
    "어느 어금니의 씹는 면인지, 표면 결손은 없는지 설명받습니다.",
    "실란트와 불소 관리, 충전 중 현재 방법을 권하는 이유를 묻습니다.",
    "재료와 병소를 언제 다시 확인하고 어떤 때 계획을 바꿀지 정합니다."
  ],
  "choices": [
    {
      "condition": "구멍 없는 초기 교합면 병소에 밀봉이 적합하다면",
      "option": "실란트 또는 필요한 불소 관리와 함께 진행 억제를 계획합니다.",
      "limit": "나이만으로 적용하거나 모든 충치를 덮을 수 있다고 생각하지 않습니다."
    },
    {
      "condition": "실란트의 적용 조건이 맞지 않거나 수복 평가가 필요하다면",
      "option": "다른 비수복 관리나 충전 등 현재 상태에 맞는 대안을 비교합니다.",
      "limit": "적게 깎고 싶다는 희망만으로 손상 범위의 확인을 생략하지 않습니다."
    }
  ],
  "unknown": "사진의 색이나 통증 유무만으로 병소 단계를 확정할 수 없습니다. 이 글은 성인 영구치의 구멍 없는 씹는 면 병소에 관한 안내이며 깊은 충치나 이미 깨진 치아에 그대로 적용하지 않습니다.",
  "prepare": [
    "초기 충치라고 들은 치아 위치와 검사 기록",
    "최근 시림과 식사 불편, 과거 충치 치료 이력",
    "재진 가능 일정과 비용·처치 범위 질문"
  ],
  "localHeading": "천안에서 성인 초기 충치 상담을 준비한다면",
  "localAdvice": "천안 불당동 서울비디치과에 문의할 때 성인 초기 충치로 어금니 홈 메우기를 권유받았다고 알려 주세요. 이번 검사와 처치 가능 범위, 이후 확인 일정을 함께 문의하면 됩니다.",
  "related": [
    {
      "title": "충치 치료에서 후회를 줄이는 질문",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "레진과 인레이를 비교하기 전에",
      "href": "/guide/compare/resin-vs-inlay"
    },
    {
      "title": "치아 사이 초기 충치의 레진 침투 치료",
      "href": "/concerns/adult-proximal-caries-resin-infiltration"
    },
    {
      "title": "성인에게도 불소 관리가 필요한 상황",
      "href": "/concerns/adult-repeat-cavities-fluoride-treatment"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 — 영구치 비수복 충치 치료 권고와 추적 확인",
      "href": "https://www.ada.org/-/media/project/ada-organization/ada/ada-org/files/resources/research/chairside_guide_nonrestorative_treatments_for_carious_lesions_on_permanent_teeth.pdf"
    },
    {
      "title": "미국치과의사협회 — 성인 실란트 적용과 유지 점검",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/sealants"
    },
    {
      "title": "미국치과의사협회 — 충치 발견·분류·개별 위험 평가",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/caries-risk-assessment-and-management"
    },
    {
      "title": "미국 국립치의학연구소 — 초기 충치와 구멍이 생긴 충치의 구분",
      "href": "https://www.nidcr.nih.gov/health-info/tooth-decay"
    }
  ],
  "updated": "2026-12-15",
  "publishedAt": "2026-12-15T09:00:00+09:00"
},
{
  "slug": "residual-periodontal-pockets-access-flap-surgery",
  "title": "잇몸에서 피는 덜 나는데, 잇몸을 열어 청소하는 수술이 또 필요한가요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "잇몸 수술",
  "concern": "나아졌다고 생각했는데 수술까지 해야 한다니 막막해요",
  "description": "아산에서 비수술 잇몸 치료 뒤 접근판막 수술을 권유받았을 때, 남은 부위의 검사·재기구치료 대안·절제 및 재생술과의 차이·회복 부담을 나누어 확인하는 고민 노트입니다.",
  "situation": "아산에서 잇몸 속 치료를 여러 번 받고 출혈도 줄었습니다. 이제 관리만 하면 된다고 생각했는데 일부 어금니의 잇몸을 열어 청소하자고 합니다. 앞선 치료가 잘못된 것인지, 잇몸을 잘라 치아가 더 길어질지 걱정됩니다.",
  "answer": "출혈이 줄어든 느낌과 남은 치주낭의 상태는 함께 평가해야 합니다. 초기 치료 뒤 일부 부위가 충분히 좋아지지 않으면 재기구치료나 수술 등을 비교합니다. 접근판막 수술은 깊은 치근면에 접근하려는 방법이며, 절제술·재생술과 목적과 범위가 같지는 않습니다.",
  "checks": [
    "치료 전후 어느 부위가 좋아지고 어디에 문제가 남았는지 확인합니다.",
    "접근판막·절제·재생 중 제안받은 수술의 목적과 범위를 구분합니다.",
    "비수술 재치료와 비교한 이유, 수술 전 준비와 이후 방문을 묻습니다."
  ],
  "choices": [
    {
      "condition": "초기 치료의 재평가나 관리 조건을 더 살펴야 한다면",
      "option": "남는 문제의 이유를 확인하고 재기구치료 등 가능한 계획을 상의합니다.",
      "limit": "수술을 미룬다고 추가 관리와 확인까지 중단하지 않습니다."
    },
    {
      "condition": "잔여 부위에서 수술의 이익을 기대할 조건이라면",
      "option": "깊은 부위 접근과 필요한 조직 처치, 기대 효과·한계를 설명받습니다.",
      "limit": "깊이 숫자 하나만으로 수술을 확정하거나 평생 유지를 보장하지 않습니다."
    }
  ],
  "unknown": "수술 범위와 잇몸 모양 변화, 치아를 유지할 전망은 부위별 검사와 전신 상태를 확인해야 합니다. 깊은 치주낭이 있다는 말만으로 전부 같은 수술이나 발치가 필요한 것은 아닙니다.",
  "prepare": [
    "잇몸 속 치료 날짜와 재평가 기록·영상",
    "흡연·혈당 관련 정보와 현재 복용약",
    "가장 걱정되는 통증·외형 변화와 통원 일정"
  ],
  "localHeading": "아산에서 잇몸 수술 상담을 준비한다면",
  "localAdvice": "아산에서 천안 불당동 서울비디치과로 잇몸 수술 상담을 계획한다면 비수술 치료 뒤 일부 부위의 수술을 권유받았다고 전해 주세요. 기존 기록을 연결할 방법과 수술 상담·회복 확인·장기 관리의 방문 범위를 따로 문의하세요.",
  "related": [
    {
      "title": "잇몸 수술의 목적을 이해하는 가이드",
      "href": "/guide/inside-out/gum-surgery"
    },
    {
      "title": "치주염 치료를 결정할 때 남는 걱정",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "잇몸뼈 재생수술의 기대와 한계",
      "href": "/concerns/periodontal-regeneration-surgery-bone-expectations"
    },
    {
      "title": "잇몸 치료 이후 유지관리 방문",
      "href": "/concerns/periodontal-maintenance-every-three-months"
    }
  ],
  "sources": [
    {
      "title": "유럽치주학회 EFP — 단계별 치주염 지침, 접근판막·절제 수술 권고",
      "href": "https://onlinelibrary.wiley.com/doi/10.1111/jcpe.13290"
    },
    {
      "title": "SDCEP — 비수술 치료 뒤 남은 부위와 단계별 관리",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/planning-treatment/stepwise-approach/"
    },
    {
      "title": "SDCEP — 증상·출혈·치주낭을 함께 보는 재평가",
      "href": "https://www.periodontalcare.sdcep.org.uk/guidance/treatment-components/assessing-treatment-response/"
    },
    {
      "title": "Leeds Teaching Hospitals NHS — 접근판막 수술과 회복·위험",
      "href": "https://www.leedsth.nhs.uk/patients/resources/periodontal-surgery/"
    },
    {
      "title": "미국치주학회 — 치주낭 수술과 재생술의 목적",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/surgical-procedures/"
    },
    {
      "title": "미국 국립치의학연구소 — 치주질환 검사·위험요인과 지속 관리",
      "href": "https://www.nidcr.nih.gov/health-info/gum-disease"
    }
  ],
  "updated": "2026-12-15",
  "publishedAt": "2026-12-15T09:00:00+09:00"
},
{
  "slug": "adult-narrow-upper-jaw-sarpe-decision",
  "title": "성인인데 위턱이 좁아 확장수술을 권해요. 장치만으로는 안 될까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "치아교정",
  "concern": "수술을 더해야 한다는 설명이 부담스러워요",
  "description": "홍성에서 성인 위턱 확장수술을 권유받았을 때, 치아 배열과 골격 폭의 차이·비수술 선택의 한계·수술 이후의 교정과 통원 계획을 확인하는 고민 노트입니다.",
  "situation": "홍성에서 성인 교정을 알아보다 위턱을 넓히는 수술이 먼저라는 말을 들었습니다. 아이들은 장치만 쓰던데, 이제 와 수술까지 해야 하는지 겁이 나고 여러 번 오갈 일정도 막막합니다.",
  "answer": "좁아 보이는 치열이 치아 위치 문제인지 위턱 골격 폭의 문제인지 먼저 구분해야 합니다. 일부 성인도 확장 치료를 검토할 수 있지만 방법은 성장기와 다릅니다. 수술을 포함한 계획과 다른 선택이 각각 무엇을 바꾸며 무엇을 남기는지 같은 검사 자료로 설명받으세요.",
  "checks": [
    "골격 폭과 치아 기울기 중 확인된 문제를 구분합니다.",
    "제안된 장치·수술의 정확한 이름과 목적을 확인합니다.",
    "확장 뒤 교정과 추가 턱수술 계획이 있는지 묻습니다.",
    "수술 전후 점검 간격과 이동 가능성을 함께 검토합니다."
  ],
  "choices": [
    {
      "condition": "골격 폭을 넓히는 수술을 권유받았다면",
      "option": "교정과 구강악안면외과가 공유하는 목표·순서를 설명받습니다.",
      "limit": "수술 하나로 전체 교정이 끝나는지 별도 확인이 필요합니다."
    },
    {
      "condition": "수술 없는 방법도 제시받았다면",
      "option": "본인에게 가능한 변화와 남을 맞물림 문제를 비교합니다.",
      "limit": "나이 또는 장치 이름만으로 가능·불가능을 결정하지 않습니다."
    }
  ],
  "unknown": "사진만으로 확장 방법·수술 필요성·성공률을 정할 수 없습니다. 얼굴 변화, 치료 기간과 회복 일정도 개인별 평가 사항입니다.",
  "prepare": [
    "기존 영상과 교정 상담 계획서",
    "현재 맞물림 불편과 가장 바라는 변화",
    "복용약·이전 수술 및 마취 이력",
    "휴가와 정기 방문이 가능한 기간"
  ],
  "localHeading": "홍성에서 성인 확장 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 홍성에서 치아교정 상담을 위해 방문하기 전 기존 수술 권유 내용과 상담 목적을 알려 가능한 평가 범위와 자료를 문의하세요. 확장수술의 시행기관과 협진 경로는 별도로 확인해야 합니다.",
  "related": [
    {
      "title": "치아교정 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정만 할지 턱수술도 함께 할지 고민될 때",
      "href": "/concerns/jaw-asymmetry-braces-or-jaw-surgery"
    },
    {
      "title": "수술 전 교정 뒤 물림이 더 나빠 보여 걱정될 때",
      "href": "/concerns/presurgical-orthodontics-bite-worse-worry"
    }
  ],
  "sources": [
    {
      "title": "미국교정학회 — 구개 확장장치와 성인 적용",
      "href": "https://aaoinfo.org/whats-trending/palatal-expander/"
    },
    {
      "title": "Queen Victoria Hospital NHS — 수술을 동반한 구개 확장",
      "href": "https://www.qvh.nhs.uk/wp-content/uploads/2025/08/Surgically-assisted-Palatal-Expansion-0139.pdf"
    },
    {
      "title": "Cambridge University Hospitals NHS — 턱교정 수술의 선택과 동의",
      "href": "https://www.cuh.nhs.uk/patient-information/patient-information-and-consent-to-jaw-or-chin-corrective-surgery-orthognathic-surgery/"
    }
  ],
  "updated": "2026-12-15",
  "publishedAt": "2026-12-15T09:00:00+09:00"
},
{
  "slug": "systemic-sclerosis-small-mouth-dental-planning",
  "title": "경피증으로 입이 작아져 치과 치료가 걱정돼요. 억지로라도 벌리는 연습을 해야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "구강 관리",
  "concern": "몸 상태에 맞게 치료받을 방법이 필요해요",
  "description": "예산에서 경피증으로 입 벌림과 양치가 어려워진 분이 강제 개구 대신 기능 평가·개별 재활 지도·진료 조정과 류마티스 협의를 준비하는 고민 노트입니다.",
  "situation": "예산에서 경피증 치료를 받는 동안 입 주변이 당기고 칫솔을 넣기 어려워졌습니다. 치아도 불편하지만 치과에서 더 크게 벌리라고 할까 겁나고, 집에서 세게 늘려야 하나 고민됩니다.",
  "answer": "경피증의 입 주변 조직 변화와 손 기능·건조·삼킴 상태를 함께 평가해 진료 방법을 조정할 수 있습니다. 입이 덜 벌어진다고 필요한 치과 진료를 모두 미루거나 통증을 참고 강제로 늘리지 마세요. 재활이 필요하면 현재 기능에 맞는 방법과 중단 기준을 지도받습니다.",
  "checks": [
    "입 벌림이 언제부터 어떻게 달라졌는지 알립니다.",
    "칫솔을 넣는 문제와 손으로 잡는 어려움을 나눕니다.",
    "입마름·역류·삼킴·호흡 불편을 함께 설명합니다.",
    "현재 약과 류마티스 담당 진료 정보를 준비합니다."
  ],
  "choices": [
    {
      "condition": "입 주변 당김으로 검사와 관리가 어렵다면",
      "option": "가능한 개구 범위와 도구·자세·진료 분할을 평가받습니다.",
      "limit": "한 번에 오래 버티는 것으로 해결하려 하지 않습니다."
    },
    {
      "condition": "개구 운동이나 재활을 고려한다면",
      "option": "담당팀과 재활 전문가에게 목적·범위·점검 기준을 묻습니다.",
      "limit": "온라인 동작이나 힘으로 벌리는 연습을 임의로 적용하지 않습니다."
    }
  ],
  "unknown": "입이 작아졌다는 느낌만으로 원인과 진행 정도를 판단할 수 없습니다. 운동의 효과, 필요한 진료 환경과 치료 기간은 기능·전신 상태에 따라 달라집니다.",
  "prepare": [
    "경피증 진료 정보와 최신 복용약 목록",
    "어금니 청소·칫솔 잡기 등 어려운 동작 메모",
    "기존 개구 운동이나 재활 안내가 있다면 사본",
    "누운 자세·삼킴·입마름의 변화"
  ],
  "localHeading": "예산에서 구강 관리 상담을 준비한다면",
  "localAdvice": "예산에서 구강 관리 상담을 위해 천안 불당동 서울비디치과를 방문하려면 경피증과 현재 개구 제한을 예약 때 알려 주세요. 가능한 진료 범위와 의과·재활 협의 또는 의뢰가 필요한 부분을 먼저 확인하고 이동 부담도 함께 상의합니다.",
  "related": [
    {
      "title": "충치 치료 전 고민 가이드",
      "href": "/guide/regret/cavity"
    },
    {
      "title": "입과 눈의 건조를 함께 상담할 때",
      "href": "/concerns/dry-mouth-dry-eyes-sjogrens-evaluation"
    },
    {
      "title": "새로 생긴 턱 잠김과 개구 제한이 있을 때",
      "href": "/concerns/jaw-locked-cannot-open-force-exercise"
    }
  ],
  "sources": [
    {
      "title": "미국 NIAMS — 경피증의 치료·재활과 치과 관리",
      "href": "https://www.niams.nih.gov/health-topics/scleroderma/diagnosis-treatment-and-steps-to-take"
    },
    {
      "title": "영국류마티스학회 2024 지침 — 전신경화증의 기능과 재활",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11534099/"
    },
    {
      "title": "온타리오 치과위생사 규제기관 CDHO — 경피증의 구강 관리",
      "href": "https://cdho.org/factsheets/scleroderma/"
    }
  ],
  "updated": "2026-12-15",
  "publishedAt": "2026-12-15T09:00:00+09:00"
},
{
  "slug": "orofacial-granulomatosis-lip-swelling-bowel-assessment",
  "title": "입술이 계속 붓고 조직검사에서 육아종이라는데, 왜 장 검사도 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "구강안면 육아종증",
  "concern": "입술 때문에 갔는데 장 질환 이야기까지 나와 겁이 나요",
  "description": "당진에서 반복되는 입술 부종과 구강안면 육아종증 설명을 들었을 때, 조직검사 뜻·장 질환 평가 이유·식이와 약물 선택·진료 연결을 정리하는 고민 노트입니다.",
  "situation": "당진에서 입술이 두껍게 붓고 잘 가라앉지 않아 검사를 받았습니다. 육아종이라는 낯선 말도 무서운데, 배가 크게 아프지 않아도 장 질환을 확인해야 할 수 있다고 합니다. 어디까지 검사하고 무엇부터 치료할지 막막합니다.",
  "answer": "육아종은 조직에서 보이는 염증세포의 모임을 가리키는 말이며, 그 말만으로 암이나 크론병이 확정되는 것은 아닙니다. 입술·입안 소견과 병력, 검사 결과를 함께 보고 다른 질환과 관련이 있는지 평가합니다. 장 검사는 모두에게 같은 방식으로 정해지는 것이 아니라 의심 근거에 맞춰 설명받아야 합니다.",
  "checks": [
    "조직검사에서 확인된 내용과 아직 확인 중인 원인을 나누어 듣습니다.",
    "복통·설사 등 다른 증상과 과거 검사, 사용한 약·제품을 전달합니다.",
    "구강 진료와 다른 진료과가 각각 무엇을 확인하고 결과를 공유하는지 정합니다."
  ],
  "choices": [
    {
      "condition": "입술·입안의 염증을 중심으로 관리하면서 경과를 볼 수 있다면",
      "option": "불편을 줄이는 치료와 정기 확인, 새 전신 증상을 알릴 계획을 세웁니다.",
      "limit": "현재 장 증상이 없다고 앞으로의 평가가 영원히 필요 없다는 뜻은 아닙니다."
    },
    {
      "condition": "크론병 등 다른 질환이 의심되는 소견이 있다면",
      "option": "담당자의 의뢰에 따라 관련 진료과에서 필요한 검사를 받습니다.",
      "limit": "의뢰 자체를 확진으로 받아들이거나 검사 종류를 스스로 정하지 않습니다."
    }
  ],
  "unknown": "입술 부종에는 여러 원인이 있습니다. 사진이나 조직검사 용어 하나만으로 구강안면 육아종증을 확정할 수 없으며, 갑작스러운 입술·혀·목 부종과 숨쉬기 또는 삼키기 어려움은 정기 상담을 기다릴 상황이 아닙니다.",
  "prepare": [
    "증상이 시작되고 반복된 시점과 기존 조직검사 결과지",
    "복통·설사 등 몸의 변화, 복용약과 사용한 구강·입술 제품",
    "검사와 추적 진료에 맞출 수 있는 일정, 식사에서 힘든 점"
  ],
  "localHeading": "당진에서 입술 부종의 진료 연결을 준비한다면",
  "localAdvice": "당진에서 천안 불당동 서울비디치과에 문의할 때 지속되는 입술 부종과 받은 검사 내용을 먼저 알려 주세요. 평가 가능한 범위와 구강내과·관련 진료과 의뢰 필요성을 확인하며, 특정 검사나 전문치료를 당일 제공한다고 가정하지 않습니다.",
  "related": [
    {
      "title": "구강내과 상담에서 확인할 내용",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "조직검사를 권유받았을 때의 불안",
      "href": "/concerns/oral-biopsy-recommended-cancer-fear"
    },
    {
      "title": "입술 안쪽에서 터졌다 다시 생기는 작은 물집이라면",
      "href": "/concerns/recurrent-blister-inside-lower-lip"
    }
  ],
  "sources": [
    {
      "title": "영국·아일랜드 구강내과학회 — 구강안면 육아종증의 검사와 관리",
      "href": "https://bisom.org.uk/wp-content/uploads/2020/02/OFG-PIL-October-2019.pdf"
    },
    {
      "title": "영국 일차진료피부과학회 — 육아종성 입술 부종의 감별과 검사",
      "href": "https://www.pcds.org.uk/clinical-guidance/orofacial-granulomatosis"
    },
    {
      "title": "Leeds NHS — 구강안면 육아종증의 식이 관리 설명",
      "href": "https://www.leedsth.nhs.uk/patients/resources/cinnamon-and-benzoate-free-diet/"
    },
    {
      "title": "NHS — 갑작스러운 입술·혀·목 부종의 응급 신호",
      "href": "https://www.nhs.uk/conditions/angioedema/"
    }
  ],
  "updated": "2026-12-16",
  "publishedAt": "2026-12-16T09:00:00+09:00"
},
{
  "slug": "severe-tmj-disease-total-joint-replacement-decision",
  "title": "턱관절을 인공관절로 바꾸자는데, 다른 치료는 더 못 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "턱관절 인공관절 치환",
  "concern": "오래 치료했지만 관절까지 바꾸는 수술은 되돌릴 수 없을까 두려워요",
  "description": "서산에서 심한 턱관절 손상으로 인공관절 치환을 제안받았을 때, 수술 대상과 남은 대안·통증과 기능 목표·회복 및 전문 진료 연결을 정리하는 고민 노트입니다.",
  "situation": "서산에서 턱이 잘 벌어지지 않고 식사도 힘들어 여러 치료를 받아 왔습니다. 이번에는 턱관절을 인공관절로 바꾸자는 말을 듣고, 큰 수술까지 해야 하는지와 통증이 그대로 남으면 어쩔지 걱정됩니다.",
  "answer": "인공관절 치환은 심하게 손상된 턱관절에서 전문적인 평가 후 검토하는 수술입니다. 오래 아팠다는 사실만으로 정하지 않으며, 관절의 구조적 문제와 기능 제한, 이전 치료 반응과 가능한 대안을 함께 살펴야 합니다. 기능 개선과 통증 완화가 목표이지만 모든 통증의 소실이나 평생 교체 없는 사용을 보장하지는 않습니다.",
  "checks": [
    "정확한 진단과 관절을 교체해야 한다고 판단한 근거를 확인합니다.",
    "이미 받은 치료와 실제 반응, 남아 있는 대안을 정리합니다.",
    "수술의 이익·위험뿐 아니라 재활과 장기 추적, 추가 수술 가능성을 설명받습니다."
  ],
  "choices": [
    {
      "condition": "관절 구조를 보존하는 다른 방법을 검토할 여지가 있다면",
      "option": "그 방법의 목표와 한계, 다시 평가할 시점을 전문팀과 비교합니다.",
      "limit": "덜 큰 치료가 모든 상태에 적합하거나 같은 결과를 낸다고 가정하지 않습니다."
    },
    {
      "condition": "심한 관절 손상과 기능 장애로 치환을 검토한다면",
      "option": "해당 수술 경험이 있는 전문 진료팀에서 검사·대안·동의·회복 계획을 확인합니다.",
      "limit": "통증 기간이나 영상 한 장만으로 수술을 결정하지 않습니다."
    }
  ],
  "unknown": "이 글은 턱관절 소리나 가벼운 근육 통증에 인공관절을 권하는 안내가 아닙니다. 교체 범위와 재료, 결과·위험은 개인 상태와 수술 계획에 따라 달라지며 서울비디치과의 해당 수술 제공을 뜻하지 않습니다.",
  "prepare": [
    "이전 영상과 판독, 진단명, 장치·약·시술·수술의 내용과 반응",
    "현재 먹기와 말하기, 입 벌림에서 가장 힘든 장면",
    "복용약·알레르기·기저질환, 보호자 도움과 통원 가능한 일정"
  ],
  "localHeading": "서산에서 턱관절 수술 상담을 준비한다면",
  "localAdvice": "서산에서 천안 불당동 서울비디치과에 문의할 때 인공관절 수술을 제안받았다고 먼저 알려 주세요. 기존 자료를 검토할 범위와 관련 전문 진료기관 의뢰 필요성을 확인하고, 실제 수술과 추적 진료는 해당 전문팀의 계획에 따라 준비합니다.",
  "related": [
    {
      "title": "턱관절 진료에서 확인할 내용",
      "href": "/guide/inside-out/tmj"
    },
    {
      "title": "구강내과 상담을 이해하는 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "턱관절을 씻어내는 처치를 제안받았을 때",
      "href": "/concerns/tmj-arthrocentesis-joint-washout-decision"
    },
    {
      "title": "턱관절 MRI가 필요한 이유를 묻고 싶다면",
      "href": "/concerns/tmj-mri-before-treatment-claustrophobia-worry"
    }
  ],
  "sources": [
    {
      "title": "영국 구강악안면외과학회 — 턱관절 인공관절 수술 안내, 2025",
      "href": "https://www.baoms.org.uk/_userfiles/pages/files/patients/procedures/tmjr_leaflet_2025_2025_09_15_final.pdf"
    },
    {
      "title": "미국 구강악안면외과학회 — 턱관절 치환·재건의 선택과 회복",
      "href": "https://myoms.org/what-we-do/tmj-and-facial-pain/joint-replacement-options-for-tmj/"
    }
  ],
  "updated": "2026-12-16",
  "publishedAt": "2026-12-16T09:00:00+09:00"
},
{
  "slug": "infant-tongue-tie-breastfeeding-frenotomy-decision",
  "title": "아기가 젖을 잘 못 물고 수유가 아파요. 혀 밑의 띠를 자르면 나아질까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "영아 수유와 혀짧은띠",
  "concern": "아기의 수유를 돕고 싶지만 불필요한 수술은 두려워요",
  "description": "천안에서 영아의 젖 물기와 수유 통증 때문에 설소대 절개를 고민할 때, 수유 관찰·체중 확인·비수술 지원·시술 이후 평가를 함께 준비하는 노트입니다.",
  "situation": "천안에서 출산 후 수유할 때마다 아프고 아기도 젖을 오래 물지 못합니다. 혀 밑의 띠가 짧아 자르면 편해진다는 말을 들었지만, 아직 작은 아기에게 수술을 시켜도 되는지 망설여집니다.",
  "answer": "혀 밑의 띠 모양만으로 절개를 결정하지 않습니다. 실제 젖 물기와 먹는 과정, 체중 변화와 수유하는 보호자의 통증을 함께 평가하고 필요한 수유 지원을 먼저 연결합니다. 기능 제한이 확인되고 어려움이 계속된다면 절개의 이득과 한계를 상담할 수 있지만, 모든 수유 문제를 해결하는 방법은 아닙니다.",
  "checks": [
    "사진의 모양과 실제 수유 기능 평가를 구분합니다.",
    "아기 체중 변화와 수유 관찰 결과를 확인합니다.",
    "받아 본 수유 지원과 남은 어려움을 정리합니다.",
    "시술 여부와 별개로 다음 수유·체중 확인을 예약합니다."
  ],
  "choices": [
    {
      "condition": "수유 문제의 원인이 아직 분명하지 않다면",
      "option": "소아 진료와 수유 지원을 연결해 실제 먹는 과정을 평가합니다.",
      "limit": "아기가 충분히 먹는지 확인하는 일을 수술 상담 뒤로 미루지 않습니다."
    },
    {
      "condition": "기능 제한과 지속되는 어려움으로 절개를 검토한다면",
      "option": "기대할 변화와 위험, 다른 선택 및 이후 수유 평가를 설명받습니다.",
      "limit": "통증 감소와 장기 수유 성공을 같은 결과로 보장할 수 없습니다."
    }
  ],
  "unknown": "사진·혀끝 모양·수유 중 소리 하나로 원인을 확정할 수 없습니다. 이 글은 영아의 개별 수유량이나 시술 시기·마취 방법을 정하지 않으며, 소아 진료를 대신하지 않습니다.",
  "prepare": [
    "최근 체중 측정 날짜와 결과",
    "젖 물기와 수유 통증이 어려운 상황",
    "이미 받은 수유 상담과 시도한 방법",
    "출생·건강 기록과 기존 시술 권유 내용"
  ],
  "localHeading": "천안에서 수유 평가와 구강 상담을 연결한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 영아 수유나 설소대 상담을 문의할 때 아기 연령과 기존 소아 진료 결과를 먼저 알려 평가 가능한 범위와 의뢰 경로를 확인하세요. 이 글이 해당 시술의 제공이나 당일 시행을 약속하는 것은 아닙니다.",
  "related": [
    {
      "title": "소아치과 진료를 준비하는 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "말하는 아이의 혀짧은띠와 발음 고민",
      "href": "/concerns/child-tongue-tie-speech-surgery-decision"
    },
    {
      "title": "신생아에게 일찍 난 치아와 수유 불편",
      "href": "/concerns/newborn-natal-neonatal-tooth-feeding-removal"
    }
  ],
  "sources": [
    {
      "title": "미국소아과학회 — 영아 혀짧은띠와 수유 판단",
      "href": "https://www.healthychildren.org/English/ages-stages/baby/breastfeeding/Pages/tongue-tie-in-babies-how-ankyloglossia-affects-breastfeeding.aspx"
    },
    {
      "title": "NHS — 혀짧은띠의 증상과 치료",
      "href": "https://www.nhs.uk/conditions/tongue-tie/"
    },
    {
      "title": "미국소아치과학회 — 소대 관리 정책",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/p_mgmt_frenulum.pdf"
    }
  ],
  "updated": "2026-12-16",
  "publishedAt": "2026-12-16T09:00:00+09:00"
},
{
  "slug": "gummy-smile-gum-contouring-cause-assessment",
  "title": "웃을 때 잇몸이 많이 보여요. 레이저로 잇몸만 줄이면 괜찮아질까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "웃을 때 잇몸 노출과 잇몸 성형",
  "concern": "웃는 모습은 바꾸고 싶지만 치아가 길어질까 걱정돼요",
  "description": "아산에서 웃을 때 잇몸이 많이 보여 잇몸 성형을 고민할 때, 잇몸·치아 위치·입술·턱의 원인과 제거 범위, 회복과 대안을 비교하는 노트입니다.",
  "situation": "아산에서 사진을 찍을 때마다 웃는 입을 가리게 됩니다. 잇몸을 레이저로 조금 줄이면 된다는 설명을 들었지만, 건강한 조직을 없앴다가 치아가 너무 길어 보이거나 시리면 어쩌나 고민됩니다.",
  "answer": "잇몸이 많이 보이는 모습에는 잇몸 자체뿐 아니라 치아 위치, 윗입술의 움직임과 턱의 관계가 영향을 줄 수 있습니다. 원인을 나누어 평가한 뒤 잇몸을 줄이는 방법이 바꿀 부분과 남길 부분을 확인하세요. 외형이 신경 쓰인다는 이유만으로 모두 치료가 필요한 것은 아니며 장비 이름만으로 적합성을 정하지 않습니다.",
  "checks": [
    "평소와 웃을 때 어느 부분이 신경 쓰이는지 정리합니다.",
    "잇몸 건강과 치아·입술·턱의 관계를 함께 평가합니다.",
    "잇몸만 다루는지 뼈도 조정하는지 확인합니다.",
    "바라지 않는 변화와 회복·후속 점검 계획을 말합니다."
  ],
  "choices": [
    {
      "condition": "잇몸이 치아를 많이 덮는 것이 주된 원인이라면",
      "option": "치관연장술 등의 적용 가능성과 노출할 치아 범위를 검토합니다.",
      "limit": "남길 지지 조직과 예상되는 잇몸선 변화까지 확인해야 합니다."
    },
    {
      "condition": "치아 위치·입술·턱 요인이 함께 있다면",
      "option": "그 요인에 맞는 평가와 각 선택의 목표를 비교합니다.",
      "limit": "잇몸 절제만으로 모든 원인을 해결한다고 기대하지 않습니다."
    }
  ],
  "unknown": "셀카 한 장으로 제거할 잇몸 양이나 수술 필요성을 결정할 수 없습니다. 최종 대칭과 회복 속도는 개인마다 다르며 이 글은 특정 시술이나 장비의 결과를 보장하지 않습니다.",
  "prepare": [
    "평소 웃을 때 신경 쓰이는 부분과 바라는 변화",
    "복용약과 잇몸 붓기·출혈 경험",
    "기존 교정·보철 치료 기록",
    "행사 일정과 재방문 가능한 날짜"
  ],
  "localHeading": "아산에서 잇몸 성형 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 아산에서 방문하기 전 고민 부위와 기존 상담 내용을 알려 필요한 평가 범위를 문의하세요. 잇몸·교정·턱 관련 진료의 역할을 나누어 확인하고, 상담 당일 시술 여부나 회복 완료일을 미리 확정하지 않는 편이 좋습니다.",
  "related": [
    {
      "title": "잇몸 치료와 평가 가이드",
      "href": "/guide/scaling"
    },
    {
      "title": "크라운 전에 치관연장술을 권유받았다면",
      "href": "/concerns/crown-lengthening-gum-surgery-before-crown"
    },
    {
      "title": "혈압약을 먹고 잇몸이 두꺼워졌다면",
      "href": "/concerns/blood-pressure-medicine-gum-overgrowth"
    }
  ],
  "sources": [
    {
      "title": "호주·뉴질랜드치주학회 — 웃을 때 잇몸 노출의 원인과 선택",
      "href": "https://www.perioinfo.org/treatments/gummy-smile/"
    },
    {
      "title": "호주·뉴질랜드치주학회 — 치관연장술의 평가와 과정",
      "href": "https://www.perioinfo.org/treatments/crown-lengthening-surgeries/"
    },
    {
      "title": "미국치주학회 — 치관연장술",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/surgical-procedures/"
    },
    {
      "title": "Cambridge University Hospitals NHS — 치관연장술과 위험",
      "href": "https://www.cuh.nhs.uk/patient-information/crown-lengthening-surgery/"
    }
  ],
  "updated": "2026-12-16",
  "publishedAt": "2026-12-16T09:00:00+09:00"
},
{
  "slug": "diabetes-periodontal-treatment-timing-coordination",
  "title": "혈당이 잘 안 잡히는데 잇몸 치료도 미뤄야 하나요? 어디부터 치료할지 막막해요.",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "당뇨와 치주치료",
  "concern": "혈당이 좋아질 때까지 잇몸도 그냥 두어야 할까 봐 걱정돼요",
  "description": "홍성에서 당뇨를 관리하며 잇몸 치료 시기를 고민할 때, 필요한 치주치료와 보류할 처치를 구분하고 의과·치과의 협의 내용을 정리하는 고민 노트입니다.",
  "situation": "홍성에서 당뇨 진료를 받고 있는데 최근 혈당이 뜻대로 내려가지 않습니다. 잇몸에서도 피가 나고 씹기가 불편해졌지만, 혈당부터 안정시키라는 말을 듣고 치과 예약을 미루고 있습니다. 어느 쪽을 먼저 치료해야 하는지, 기다리는 동안 치아가 더 나빠지는 것은 아닌지 막막합니다.",
  "answer": "당뇨가 있다는 이유만으로 필요한 잇몸 평가와 치료를 모두 중단하는 것은 아닙니다. 치주염이 확인되면 구강위생 지도와 필요한 비수술 치주치료를 제공하는 것이 권고됩니다. 다만 전신상태와 예정된 처치에 따라 비응급 치료를 늦추거나 의과팀과 협의할 수 있으므로, 지금 가능한 치료와 보류할 치료를 나누어 설명받는 것이 출발점입니다.",
  "checks": [
    "최근 혈당 검사 결과와 검사 날짜, 복용약, 몸 상태의 변화를 준비합니다.",
    "잇몸 진단과 제안받은 처치의 이름을 확인하고, 연기를 권한 범위와 이유를 묻습니다.",
    "의과와 치과 중 누가 어떤 정보를 확인하고 언제 치료 계획을 다시 정할지 정리합니다."
  ],
  "choices": [
    {
      "condition": "현재 상태에서 비수술 치주치료를 진행할 수 있다면",
      "option": "혈당 관리와 함께 구강위생 지도 및 필요한 잇몸 치료를 계획하고 반응을 확인합니다.",
      "limit": "잇몸 치료를 받는다는 이유로 당뇨약이나 의과 진료를 대신할 수는 없습니다."
    },
    {
      "condition": "전신상태 때문에 예정한 비응급 처치를 미뤄야 한다면",
      "option": "협의에 필요한 정보와 재평가 시점을 정하고, 그동안 가능한 관리와 증상 연락 기준을 확인합니다.",
      "limit": "치료 연기가 잇몸 증상을 알리지 말고 계속 참으라는 뜻이 되지 않도록 해야 합니다."
    }
  ],
  "unknown": "한 번의 혈당 수치나 온라인 기준만으로 모든 치과치료의 가능 여부를 판단할 수 없습니다. 잇몸 출혈만으로 치주염의 정도를 확정할 수도 없으며, 증상과 검사 결과, 전신상태 및 실제 처치 계획을 함께 보아야 합니다.",
  "prepare": [
    "최근 검사 결과지와 약 목록, 담당 의과 의료기관 연락 정보",
    "잇몸에서 피가 나거나 씹기 어려웠던 시점과 제안받은 치료 내용",
    "진료 중 가장 걱정되는 점과 홍성에서 이동 가능한 일정"
  ],
  "localHeading": "홍성에서 당뇨와 치주치료의 순서를 정한다면",
  "localAdvice": "홍성에서 천안 불당동 서울비디치과로 이동을 준비한다면 당뇨와 치주치료 상담임을 먼저 알려 주세요. 준비할 자료와 의과 협의 필요성을 확인하고, 첫 방문의 평가 범위와 다음 일정을 나누어 계획할 수 있도록 문의합니다.",
  "related": [
    {
      "title": "잇몸 검사와 스케일링에서 확인할 내용",
      "href": "/guide/scaling"
    },
    {
      "title": "치주염 치료를 미루며 고민하고 있다면",
      "href": "/guide/regret/periodontitis"
    },
    {
      "title": "혈당 때문에 임플란트 수술을 미루라는 말을 들었다면",
      "href": "/concerns/implant-delayed-because-of-high-blood-sugar"
    }
  ],
  "sources": [
    {
      "title": "SDCEP·NHS Scotland — 당뇨가 있는 환자의 치주치료 권고",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/managing-disease/systemic-conditions/systemic-disease/"
    },
    {
      "title": "SDCEP — 당뇨와 치주질환 상담에서 확인할 정보",
      "href": "https://periodontalcare.sdcep.org.uk/supporting-tools/diabetes/"
    },
    {
      "title": "미국치과의사협회 — 당뇨 환자의 치과치료 고려사항",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/diabetes"
    },
    {
      "title": "미국당뇨병협회 — 당뇨와 잇몸 질환",
      "href": "https://diabetes.org/about-diabetes/complications/oral-gum-disease"
    },
    {
      "title": "NHS — 치성 농양의 긴급·응급 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-17",
  "publishedAt": "2026-12-17T09:00:00+09:00"
},
{
  "slug": "zygomatic-implants-severe-upper-jaw-bone-loss-choice",
  "title": "위턱뼈가 부족해 광대뼈 임플란트를 권해요. 큰 뼈이식과 어떻게 비교해야 할까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "광대뼈 임플란트",
  "concern": "큰 뼈이식도 무섭고 광대뼈에 심는다는 말도 낯설어요",
  "description": "예산에서 심한 위턱뼈 부족으로 광대뼈 임플란트를 제안받았을 때, 큰 뼈이식과 비교할 질문, 전문 평가와 보철·유지관리 계획을 정리하는 고민 노트입니다.",
  "situation": "예산에서 오래 사용한 위 틀니가 불편해 상담했더니 위턱뼈가 많이 부족하다고 합니다. 큰 뼈이식 대신 광대뼈에 임플란트를 고정하는 방법을 들었지만, 얼굴 깊숙한 곳을 수술한다는 생각에 겁이 납니다. 치료 기회를 놓칠까 서두르기보다 선택지를 제대로 이해하고 싶습니다.",
  "answer": "광대뼈 임플란트는 심한 위턱뼈 부족으로 기존 치료와 뼈이식 접근이 적합하지 않은 일부 환자에게 검토하는 복잡한 치료입니다. 이식을 피하고 싶다는 이유만으로 선택하는 것은 아닙니다. 뼈와 상악동 상태, 수술·보철 팀의 평가, 완성할 치아와 장기 관리 계획을 함께 비교해야 합니다.",
  "checks": [
    "기존 영상에서 일반적인 임플란트가 어려운 이유와 전문 평가가 필요한 범위를 확인합니다.",
    "광대뼈 임플란트와 뼈이식 접근에서 예상하는 단계·위험·보철 결과를 같은 항목으로 비교합니다.",
    "치료 중 계획이 달라질 때와 장기적인 보철 수리·관리의 담당 기관을 확인합니다."
  ],
  "choices": [
    {
      "condition": "광대뼈 임플란트를 검토할 조건에 해당한다면",
      "option": "관련 수술과 보철 경험이 있는 전문팀에서 영상과 기능, 관리 가능성을 함께 평가받습니다.",
      "limit": "뼈이식을 줄인다는 이점만으로 수술 부담이나 합병증이 없어지는 것은 아닙니다."
    },
    {
      "condition": "뼈이식 접근이나 다른 보철 방안도 검토할 수 있다면",
      "option": "각 계획이 해결하려는 불편과 치료 과정, 이후 관리 조건을 설명받고 우선순위를 정합니다.",
      "limit": "다른 사람의 기간이나 비용을 자신의 계획에 그대로 적용하지 않습니다."
    }
  ],
  "unknown": "상담 문구나 사진만으로 광대뼈 임플란트의 적합성을 판단할 수 없습니다. 이 글은 서울비디치과가 해당 고난도 수술을 제공한다는 안내가 아니며, 평가 가능한 범위와 전문기관 의뢰 필요성을 따로 확인해야 합니다.",
  "prepare": [
    "기존 CT와 진료기록, 이전 임플란트·뼈이식 치료에 관한 자료",
    "현재 틀니와 씹기·말하기·청소에서 가장 불편한 점",
    "복용약과 건강 상태, 비염·축농증 등 코 주변 증상 및 치료 이력"
  ],
  "localHeading": "예산에서 광대뼈 임플란트의 선택지를 상담한다면",
  "localAdvice": "예산에서 천안 불당동 서울비디치과로 문의할 때 위턱뼈 부족과 광대뼈 임플란트 권유 사실을 먼저 알려 주세요. 자료를 통한 상담 범위와 전문팀 평가·의뢰가 필요한지를 확인하고 이동 계획을 세웁니다. 실제 수술 기관과 수술 후 관리 기관이 어디인지 별도로 확인해야 합니다.",
  "related": [
    {
      "title": "임플란트 계획에서 확인할 기본 사항",
      "href": "/guide/implant"
    },
    {
      "title": "틀니 선택과 관리의 기준",
      "href": "/guide/denture"
    },
    {
      "title": "위 어금니 임플란트 전에 상악동 거상술을 권유받았다면",
      "href": "/concerns/sinus-lift-before-upper-molar-implant"
    }
  ],
  "sources": [
    {
      "title": "2026 국제 임플란트 진료지침 합의문 — 심한 무치악 위턱의 환자 선택과 전문 수술 환경",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/clr.70081"
    },
    {
      "title": "국제임플란트학회 ITI — 광대뼈 임플란트의 적응증·평가·치료 결과 합의문",
      "href": "https://link.springer.com/article/10.1186/s40729-023-00489-9"
    },
    {
      "title": "미국보철학회 ACP — 광대뼈 임플란트에 관한 입장문",
      "href": "https://www.prosthodontics.org/about-acp/position-statement-zygomatic-implants/"
    }
  ],
  "updated": "2026-12-17",
  "publishedAt": "2026-12-17T09:00:00+09:00"
},
{
  "slug": "tongue-venous-malformation-sclerotherapy-or-observation",
  "title": "혀의 푸른 혈관 덩어리, 지켜볼지 주사 치료를 받을지 망설여져요",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "혀 정맥기형",
  "concern": "크게 아프지 않은 혀의 혈관 병변을 치료했다가 더 불편해질까 두려워요",
  "description": "당진에서 혀 정맥기형을 진단받고 관찰과 경화요법 사이에서 고민할 때, 병변의 범위와 실제 불편, 치료 목표와 여러 번 방문할 가능성을 정리하는 노트입니다.",
  "situation": "당진에서 혀의 푸른 덩어리를 확인하러 갔다가 정맥기형이라는 말을 들었습니다. 지켜보아도 된다는 설명과 주사로 줄일 수 있다는 설명 사이에서, 치료를 미루는 것이 방치인지 손대지 않는 편이 나은지 혼란스럽습니다.",
  "answer": "정맥기형은 크기만으로 치료를 정하지 않습니다. 진단과 깊이·범위를 확인하고 식사·말하기·출혈 등의 실제 불편을 함께 살펴 관찰과 치료를 비교합니다. 경화요법은 병변을 줄이고 증상을 조절하려는 방법이며 여러 차례 필요할 수 있습니다. 혀의 기능을 지키면서 어느 불편을 얼마나 줄이고 싶은지부터 상담하세요.",
  "checks": [
    "정맥기형으로 확인된 상태인지, 아직 추정 단계인지 묻습니다.",
    "색과 크기 외에 식사·발음·출혈로 불편했던 일을 적습니다.",
    "관찰을 선택할 때 다시 평가할 변화와 연락처를 확인합니다.",
    "치료 목표와 마취·회복·추가 시술 가능성을 함께 비교합니다."
  ],
  "choices": [
    {
      "condition": "진단과 범위를 확인했고 생활 불편이 작다면",
      "option": "담당팀과 경과를 보며 변화가 생길 때 재평가하는 계획을 세울 수 있습니다.",
      "limit": "관찰을 결정했다고 이후의 크기나 기능 변화까지 무시하지는 않습니다."
    },
    {
      "condition": "지속되는 통증·출혈이나 기능 불편 때문에 치료를 검토한다면",
      "option": "경화요법과 필요한 다른 치료의 기대 효과·위험을 병변 위치에 맞춰 설명받습니다.",
      "limit": "한 번의 주사로 완전히 없어진다는 약속이나 다른 사람의 결과만으로 선택하지 않습니다."
    }
  ],
  "unknown": "사진의 푸른색만으로 정맥기형을 확진하거나 혈류·깊이를 판단할 수 없습니다. 이 글은 주사 약물과 횟수를 정하지 않으며, 영상검사와 전문 평가 뒤 개인별 방법을 결정합니다.",
  "prepare": [
    "처음 알아차린 때와 이전 사진",
    "먹거나 말할 때 겪은 구체적인 어려움",
    "출혈·통증·붓기의 변화 기록",
    "이미 받은 영상과 치료 설명, 복용 중인 약 목록"
  ],
  "localHeading": "당진에서 혀의 혈관 병변 진료를 연결한다면",
  "localAdvice": "당진에서 혀 정맥기형 상담을 위해 이동한다면 기존 진단서와 영상 전달 방법부터 확인하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 구강 상태 평가와 필요한 전문기관 의뢰 범위를 먼저 문의하고, 경화요법이나 혈관기형 시술이 이곳에서 가능하다고 미리 가정하지 마세요.",
  "related": [
    {
      "title": "입안의 불편을 평가하는 구강내과 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입안 조직검사를 권유받았을 때의 걱정",
      "href": "/concerns/oral-biopsy-recommended-cancer-fear"
    },
    {
      "title": "반복되는 입술 물집과 다른 입안 병변의 구분",
      "href": "/concerns/recurrent-blister-inside-lower-lip"
    }
  ],
  "sources": [
    {
      "title": "Leeds NHS — 정맥기형의 진단과 치료 선택",
      "href": "https://www.leedsth.nhs.uk/patients/resources/venous-malformations-and-their-treatment/"
    },
    {
      "title": "UCLH NHS — 저유량 혈관기형 경화요법",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/sclerotherapy-low-flow-vascular-malformations"
    },
    {
      "title": "SingHealth 공공병원팀 — 정맥기형의 범위 평가와 치료",
      "href": "https://www.sgh.com.sg/symptoms-treatments/venous-malformations"
    },
    {
      "title": "GOSH NHS — 정맥기형의 발생과 치료 안내",
      "href": "https://www.gosh.nhs.uk/conditions-and-treatments/conditions-we-treat/venous-malformations/"
    },
    {
      "title": "NHS — 심한 호흡곤란의 응급 기준",
      "href": "https://www.nhs.uk/symptoms/shortness-of-breath/"
    }
  ],
  "updated": "2026-12-17",
  "publishedAt": "2026-12-17T09:00:00+09:00"
},
{
  "slug": "ranula-under-tongue-sublingual-gland-removal",
  "title": "혀밑 물혹이 되풀이되는데, 침샘까지 제거해야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "재발하는 하마종",
  "concern": "물만 빼면 될 것 같은데 침샘 수술을 권유받아 두려워요",
  "description": "서산에서 재발하는 혀밑 물혹인 하마종 때문에 침샘 제거를 고민할 때, 배액과 조대술·설하선 수술의 차이, 혀 감각과 침 분비의 걱정, 방문 준비를 정리하는 노트입니다.",
  "situation": "서산에서 혀밑 물혹의 내용물을 빼고 잠시 편해졌다가 다시 부풀었습니다. 하마종이라는 설명과 함께 침샘 제거를 권유받으니, 작은 물혹 때문에 멀쩡한 기관까지 없애는 것은 아닌지 겁이 납니다.",
  "answer": "하마종 치료는 현재 부풀어 있는 주머니뿐 아니라 침이 새거나 고이는 원인과 범위를 함께 살핍니다. 내용물을 빼는 처치, 배출 통로를 유지하는 방법, 관련 설하선을 제거하는 수술은 목적과 부담이 다릅니다. 재발했다고 곧바로 한 방법으로 정하지 말고, 이전 처치와 현재 범위를 바탕으로 다음 선택을 설명받으세요.",
  "checks": [
    "지난 처치가 흡인·배액인지 조대술인지 기록으로 확인합니다.",
    "혀밑에만 있는지 목 쪽 범위까지 평가했는지 묻습니다.",
    "설하선 수술의 목적과 혀 감각·침샘관 위험을 함께 듣습니다.",
    "회복 확인과 예상 밖 변화가 생길 때의 연락 계획을 정합니다."
  ],
  "choices": [
    {
      "condition": "작은 구강 내 병변이고 불편이 적어 관찰을 검토한다면",
      "option": "진단과 범위를 확인한 담당팀과 관찰 조건 및 다시 볼 변화를 정합니다.",
      "limit": "목 쪽 범위나 삼킴·말하기 불편까지 같은 기준으로 가볍게 보지 않습니다."
    },
    {
      "condition": "반복되는 재발로 더 지속적인 치료를 논의한다면",
      "option": "배출 통로를 만드는 방법과 원인 설하선을 다루는 수술의 이득·위험을 비교합니다.",
      "limit": "모든 재발에 같은 수술을 적용하거나 재발이 절대 없다고 보장할 수는 없습니다."
    }
  ],
  "unknown": "혀밑의 물집 모양만으로 하마종을 확정할 수 없고, 겉으로 보이는 크기만으로 내부 범위를 알 수 없습니다. 이 글로 수술 필요 여부나 시기·절개 범위를 정하지 않습니다.",
  "prepare": [
    "부풀었다 줄어든 날짜와 당시 사진",
    "이전 처치 이름·기록과 영상 자료",
    "씹기·말하기·삼키기에 불편했던 상황",
    "구강 건조감과 복용 약, 마취 관련 이전 경험"
  ],
  "localHeading": "서산에서 하마종 재발 진료를 준비한다면",
  "localAdvice": "서산에서 재발하는 하마종 상담을 위해 이동한다면 이전 병원에 처치 기록과 영상 전달 방법을 먼저 문의하세요. 서울비디치과는 천안 불당동에 있으며, 확인할 수 있는 구강 평가 범위와 구강악안면외과 등 전문기관 의뢰 경로를 상담할 수 있습니다. 설하선 제거 수술의 시행 여부는 별도로 확인해야 합니다.",
  "related": [
    {
      "title": "입안 덩이와 침샘 불편을 상담하는 구강내과 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입술 안쪽 물집이 되풀이되는 경우",
      "href": "/concerns/recurrent-blister-inside-lower-lip"
    },
    {
      "title": "침샘 돌 치료와 침샘 제거의 차이",
      "href": "/concerns/salivary-stone-sialendoscopy-or-gland-removal"
    }
  ],
  "sources": [
    {
      "title": "MedlinePlus·미국 국립의학도서관 — 구강 점액낭종과 하마종",
      "href": "https://medlineplus.gov/ency/article/001639.htm"
    },
    {
      "title": "영국 구강악안면외과학회 — 설하선 제거 수술",
      "href": "https://www.baoms.org.uk/patients/procedures/37/removal_of_sublingual_salivary_gland"
    },
    {
      "title": "Cambridge NHS — 설하선 수술과 합병증 안내",
      "href": "https://www.cuh.nhs.uk/patient-information/removal-of-sublingual-salivary-gland/"
    },
    {
      "title": "필라델피아 아동병원 — 하마종의 유형과 치료 방법",
      "href": "https://www.chop.edu/conditions-diseases/ranula"
    }
  ],
  "updated": "2026-12-17",
  "publishedAt": "2026-12-17T09:00:00+09:00"
},
{
  "slug": "root-filled-molar-endocrown-or-post-crown",
  "title": "신경치료한 어금니에 기둥 없이 엔도크라운을 하자는데, 잘 붙어 있을까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "신경치료한 큰어금니의 엔도크라운과 기둥·크라운 선택",
  "concern": "기둥이 없으면 덮개가 빠질까 불안하지만, 남은 뿌리를 더 건드리고 싶지도 않습니다",
  "description": "신경치료한 큰어금니에 엔도크라운을 제안받았을 때 남은 치질, 접착할 공간과 방습 조건, 기존 포스트·크라운과의 차이를 확인하고 결정할 질문을 정리합니다.",
  "situation": "천안에서 큰어금니 신경치료를 마쳤는데, 뿌리 안에 기둥을 세우는 대신 엔도크라운을 붙이자는 설명을 들었습니다. 치아를 아낀다는 말은 반갑지만, 식사 중 통째로 빠지거나 다시 깨지면 치료비와 시간을 두 번 쓰는 것은 아닌지 걱정됩니다.",
  "answer": "엔도크라운은 신경치료한 어금니의 치관 안쪽 공간을 이용해 접착하는 수복 형태입니다. 큰어금니에서 검토할 수 있는 선택지이며, 기둥을 생략했다는 사실만으로 부실하거나 더 우수한 치료라고 정하지 않습니다. 남은 건전한 치아, 접착할 면과 방습 가능성, 맞물림을 확인해 이번 치아에 적합한지 판단해야 합니다.",
  "checks": [
    "사진이나 그림에서 남은 자연치아와 수복물이 들어갈 치관 안쪽 공간을 구분해 보여 달라고 요청합니다.",
    "접착할 때 침이나 수분을 차단할 수 있는지, 어렵다면 계획을 어떻게 바꾸는지 묻습니다.",
    "엔도크라운과 기존 크라운 계획에서 보존하거나 더 준비할 치아 부위를 같은 그림으로 비교합니다."
  ],
  "choices": [
    {
      "condition": "신경치료한 큰어금니에서 접착과 남은 치아의 조건이 적절하다고 평가한 경우",
      "option": "엔도크라운의 설계 이유와 예상 한계를 듣고 다른 수복 계획과 비교합니다.",
      "limit": "접착식이라는 이름만으로 탈락이나 파절을 없애거나 사용 기간을 보장하지는 않습니다."
    },
    {
      "condition": "접착할 경계를 충분히 다루기 어렵거나 남은 구조의 평가가 불확실한 경우",
      "option": "추가 평가와 다른 수복 방식의 가능성을 먼저 설명받습니다.",
      "limit": "기둥을 넣는 방법으로 바꾸면 모든 약점이 해결된다고 단정할 수 없습니다."
    },
    {
      "condition": "두 치과의 권유가 서로 달라 결정을 미루고 있는 경우",
      "option": "치아 상태를 어떻게 판단했는지와 각 계획의 변경 조건을 같은 질문으로 비교합니다.",
      "limit": "비교하는 동안 현재의 임시 상태를 얼마나 유지할지는 담당 치과와 따로 정해야 합니다."
    }
  ],
  "unknown": "이 글만으로 엔도크라운의 적합성, 뿌리와 균열의 상태, 필요한 삭제량이나 장기 경과를 판단할 수 없습니다. 진찰과 기존 치료 자료를 바탕으로 개별 수복 계획을 세워야 합니다.",
  "prepare": [
    "신경치료한 치아 위치와 완료 시점, 현재 씹을 때의 불편",
    "기존 영상과 두 가지 수복 계획을 전달할 수 있는지",
    "이갈이·이악물기 설명을 들은 이력과 재방문 가능한 일정"
  ],
  "localHeading": "천안에서 엔도크라운 선택을 상담한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예약 전 엔도크라운의 실제 취급 여부와 검사·상담 및 필요 시 의뢰 범위를 문의하세요. 기존 신경치료 자료를 준비하고, 첫 방문에 제작까지 끝난다고 전제하지 말고 평가와 다음 단계를 나누어 일정을 확인하는 것이 좋습니다.",
  "related": [
    {
      "title": "인레이와 크라운의 보호 범위를 비교할 때",
      "href": "/guide/compare/inlay-vs-crown"
    },
    {
      "title": "크라운을 결정하기 전 확인할 질문",
      "href": "/guide/regret/crown"
    },
    {
      "title": "온레이로 일부를 덮는 선택이 궁금하다면",
      "href": "/concerns/onlay-or-full-crown-for-damaged-molar"
    }
  ],
  "sources": [
    {
      "title": "유럽근관치료학회 ESE — 신경치료 치아 수복 입장문: 엔도크라운과 권고, 2021",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/iej.13607"
    },
    {
      "title": "Leeds Teaching Hospitals NHS — 크라운의 적합성·기둥·관리, 2025년 검토",
      "href": "https://www.leedsth.nhs.uk/patients/resources/crowns/"
    }
  ],
  "updated": "2026-12-18",
  "publishedAt": "2026-12-18T09:00:00+09:00"
},
{
  "slug": "lingual-braces-speech-work-treatment-choice",
  "title": "교정장치를 혀 쪽에 붙이고 싶어요. 말을 많이 하는 직업인데 괜찮을까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "말하기 업무가 많은 성인의 설측교정 선택과 시작 일정",
  "concern": "교정하는 모습은 감추고 싶지만, 발음이 달라져 업무에 지장이 생길까 망설여집니다",
  "description": "설측교정을 고려하는 성인이 혀의 불편과 말소리 변화, 대면·전화 업무, 정기 방문과 관리 조건을 확인하고 장치와 시작 시기를 결정할 질문을 정리합니다.",
  "situation": "아산에서 일하며 하루 중 고객 설명이나 전화 업무를 많이 합니다. 치아 뒤쪽에 붙이는 설측교정은 겉에서 덜 보인다는 점이 마음에 들지만, 발음이 새거나 혀가 아파 말을 제대로 못 하면 어쩌나 걱정됩니다. 교정을 하고 싶은 마음과 당장 해야 할 일 사이에서 결정을 미루게 됩니다.",
  "answer": "설측교정은 치아 안쪽에 고정하는 장치를 사용합니다. 눈에 덜 띄는 장점이 있어도 처음에 말소리가 달라지거나 혀에 불편을 느낄 수 있습니다. 며칠이면 누구나 괜찮아진다고 약속할 수 없으므로 필요한 치아 이동과 현재 구강 상태를 평가하고, 말하기 업무의 실제 부담과 시작·관리 일정을 함께 비교해야 합니다.",
  "checks": [
    "전화·강의·상담·녹음 중 어느 업무가 가장 부담인지, 중요한 일정이 언제인지 구체적으로 말합니다.",
    "설측장치가 자신의 교정 목표에 적절한지와 다른 장치로 같은 목표를 세울 수 있는지 묻습니다.",
    "혀에 닿는 부위가 불편할 때 연락할 곳과 정기 조정·청소를 이어갈 방법을 확인합니다."
  ],
  "choices": [
    {
      "condition": "설측장치의 적합성을 확인했고 말하기 업무 조정도 논의할 수 있는 경우",
      "option": "예상하는 불편과 대응을 들은 뒤 부착 시기와 확인 계획을 함께 정합니다.",
      "limit": "일정을 조정한다고 특정 날짜까지 발음이 회복된다고 보장할 수는 없습니다."
    },
    {
      "condition": "가까운 시기에 중요한 발표·면접·녹음이 있는 경우",
      "option": "해당 날짜와 조정 가능한 범위를 알려 시작 일정 또는 다른 장치를 비교합니다.",
      "limit": "자기 판단으로 오래 미루기보다 현재 치아·잇몸 상태와 치료 필요성을 먼저 평가받습니다."
    },
    {
      "condition": "혀의 불편이 걱정되거나 치료 중 대처할 여건이 부족한 경우",
      "option": "겉에서 보이는 장치를 포함해 관리 부담이 다른 방법을 상담합니다.",
      "limit": "어느 장치든 모든 사람에게 불편이 없거나 같은 결과를 내는 것은 아닙니다."
    }
  ],
  "unknown": "직업명만으로 설측교정의 가능 여부를 정할 수 없으며, 실제 발음 변화의 정도와 적응 기간도 진찰 전 예측하기 어렵습니다. 특정 설측장치의 제공 여부와 진료 범위는 예약 전에 별도로 확인해야 합니다.",
  "prepare": [
    "중요한 발표·촬영·면접 날짜와 일주일의 말하기 업무 일정",
    "현재 혀나 입안의 불편, 치아·잇몸 치료 이력",
    "정기 방문 가능한 시간과 장치 청소를 할 수 있는 근무 환경"
  ],
  "localHeading": "아산에서 설측교정 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 아산에서 방문하기 전 설측장치의 실제 취급 여부, 교정 검사·상담 범위와 필요 시 의뢰 방법부터 문의하세요. 상담 예약이 곧 장치 부착 일정은 아니며, 이후 조정과 불편 발생 시 방문이 가능한지도 업무 일정과 함께 확인하는 것이 좋습니다.",
  "related": [
    {
      "title": "교정치료 목표와 방식 선택 가이드",
      "href": "/guide/orthodontics"
    },
    {
      "title": "투명교정 착용 시간을 지키기 어려운 업무라면",
      "href": "/concerns/clear-aligner-daily-wear-work-schedule-choice"
    },
    {
      "title": "교정 후 유지장치 부담을 미리 생각한다면",
      "href": "/concerns/orthodontic-retainer-how-long-lifelong-burden"
    }
  ],
  "sources": [
    {
      "title": "영국교정학회 BOS — 설측장치의 위치와 방식",
      "href": "https://bos.org.uk/lingual/"
    },
    {
      "title": "영국설측교정학회 BLOS — 발음·혀 불편·음식·방문 FAQ",
      "href": "https://www.blos.co.uk/patients/faqs/"
    },
    {
      "title": "영국교정학회 BOS — 성인 교정 평가·진료 중 관리·유지 FAQ",
      "href": "https://bos.org.uk/patients/treatments/faqs/"
    }
  ],
  "updated": "2026-12-18",
  "publishedAt": "2026-12-18T09:00:00+09:00"
},
{
  "slug": "medication-related-jaw-osteonecrosis-exposed-bone-treatment",
  "title": "이를 뺀 자리에 뼈가 드러나고 턱뼈 괴사라는데, 바로 수술해야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "약물 관련 턱뼈 괴사 치료",
  "concern": "수술과 경과 관찰 사이에서 막막해요",
  "description": "홍성에서 약물 관련 턱뼈 괴사로 전문진료를 준비할 때, 비수술 관리와 수술을 비교하는 조건, 약 처방팀 협의와 재평가 질문을 정리합니다.",
  "situation": "홍성에서 약을 꾸준히 쓰며 뼈 건강을 지켜 왔는데 발치한 자리가 낫지 않고 뼈가 드러났습니다. 약물 관련 턱뼈 괴사가 의심되거나 진단된 뒤, 수술을 받아야 할지 더 지켜봐야 할지 두렵습니다.",
  "answer": "뼈가 보인다는 이유만으로 수술 시기와 범위를 정하지 않습니다. 진단과 병변 범위, 통증·감염·변화, 전신 상태와 관리 여건을 전문팀과 함께 평가합니다. 비수술 관리에도 재평가 계획이 필요하며, 초기 단계라도 병변이 지속되거나 삶의 질에 영향을 주면 수술을 논의할 수 있습니다.",
  "checks": [
    "진단이 확정됐는지와 영상에서 확인한 병변 범위를 묻습니다.",
    "현재 관리의 목표, 효과를 판단할 변화와 재평가 날짜를 확인합니다.",
    "약 처방기관과 구강악안면외과의 협의 담당을 정리합니다."
  ],
  "choices": [
    {
      "condition": "증상과 병변이 안정적이고 관리가 가능하다면",
      "option": "전문팀이 제시한 비수술 관리와 추적 계획을 비교합니다.",
      "limit": "통증이 줄었다고 병변이 모두 해결됐다고 판단하지 않습니다."
    },
    {
      "condition": "병변이 지속되거나 일상에 영향을 주고, 진행·조절의 어려움이 있다면",
      "option": "수술을 고려하는 이유와 예상 범위, 이후 기능·회복 계획을 설명받습니다.",
      "limit": "모든 환자에게 같은 수술이나 결과를 적용하지 않습니다."
    },
    {
      "condition": "전신 치료나 돌봄 여건 때문에 선택이 어렵다면",
      "option": "처방 의료진과 전문팀이 함께 조정할 부분을 확인합니다.",
      "limit": "골다공증·암 치료약을 혼자 끊거나 주사 일정을 바꾸지 않습니다."
    }
  ],
  "unknown": "겉으로 드러난 뼈의 크기나 인터넷 사진만으로 병기·수술 범위·회복 기간을 확정할 수 없습니다. 증상이 달라지면 재진 예정일까지 기다리지 말고 담당팀에 알리세요.",
  "prepare": [
    "약 이름·사용 목적·현재와 과거 투여일이 있는 처방 내역",
    "발치일, 이후 처치와 증상 변화, 이전 영상·의뢰서",
    "가장 힘든 식사·수면 문제와 이동·동행 가능 일정"
  ],
  "localHeading": "홍성에서 전문진료를 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 홍성에서 이동하기 전에 MRONJ 의심 또는 진단 사실을 알리고 가능한 초기 평가 범위와 구강악안면외과 전문기관 의뢰 필요성을 문의하세요. 이 안내가 해당 수술을 이곳에서 시행한다는 뜻은 아닙니다.",
  "related": [
    {
      "title": "구강 증상 평가와 진료 연결",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "골다공증 약을 사용하며 발치를 앞뒀을 때",
      "href": "/concerns/osteoporosis-medication-before-tooth-extraction"
    }
  ],
  "sources": [
    {
      "title": "국내 5개 학회 · 약물 관련 턱뼈 괴사 2025 공동 입장문, 진단과 치료 선택",
      "href": "https://synapse.koreamed.org/upload/synapsexml/2008enm/pdf/enm-2025-2712.pdf"
    },
    {
      "title": "AAOMS · 약물 관련 턱뼈 괴사 2022 입장문, 진단과 치료 전략",
      "href": "https://www.aaoms.org/wp-content/uploads/2024/03/mronj_position_paper.pdf"
    },
    {
      "title": "SDCEP · MRONJ 의심 환자의 전문진료와 치료 설명",
      "href": "https://companion.sdcep.org.uk/prevention-of-medication-related-osteonecrosis-of-the-jaw/flowcharts-and-tools/points-to-cover-during-mronj-risk-discussion/"
    },
    {
      "title": "SDCEP · 골다공증 약 사용 환자를 위한 안내, 2024",
      "href": "https://www.sdcep.org.uk/media/fysks2oe/sdcep-mronj-information-for-osteoporosis-patients.pdf"
    },
    {
      "title": "NHS · 치성 감염에서 즉시 응급 평가가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-18",
  "publishedAt": "2026-12-18T09:00:00+09:00"
},
{
  "slug": "large-jaw-cyst-decompression-staged-surgery",
  "title": "큰 턱뼈 물혹을 한 번에 떼지 않고 구멍을 열어 두자는데, 치료를 미루는 건가요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "큰 턱낭종의 감압과 단계 치료",
  "concern": "긴 치료와 매일 관리가 부담돼요",
  "description": "예산에서 큰 턱낭종의 감압·단계 수술을 제안받았을 때, 첫 처치의 목적과 장치 관리 부담, 후속 수술 판단·진료 연결 질문을 정리합니다.",
  "situation": "예산에서 턱뼈 물혹이 크다는 설명과 함께 먼저 통로나 장치를 두고 크기 변화를 보자는 제안을 받았습니다. 한 번에 없애지 않는 이유와 매일 관리하며 여러 번 방문할 수 있을지가 걱정됩니다.",
  "answer": "일부 큰 낭종에서는 주위 치아·신경 등과의 관계를 고려해 감압으로 크기 변화를 본 뒤 추가 수술을 계획할 수 있습니다. 모든 낭종에 같은 순서를 적용하지 않으며 진단·영상·관리 여건을 함께 평가합니다. 장치를 두는 목적과 직접 배울 관리, 다음 결정을 내릴 기준을 확인하세요.",
  "checks": [
    "낭종 종류가 어떻게 확인됐는지와 단계 치료를 제안한 이유를 묻습니다.",
    "집에서 맡을 관리와 의료진이 할 처치, 문제가 생겼을 때 연락 경로를 확인합니다.",
    "후속 영상 평가와 추가 제거 여부를 결정할 기준을 듣습니다."
  ],
  "choices": [
    {
      "condition": "한 번에 제거할 때 주변 구조의 부담이 크다고 판단하면",
      "option": "감압 뒤 재평가하는 이유와 예상 이익을 설명받습니다.",
      "limit": "크기가 크다는 이유만으로 누구나 같은 치료를 받는 것은 아닙니다."
    },
    {
      "condition": "장기 관리와 정기 방문을 이어가기 어렵다면",
      "option": "진료팀에 어려움을 알리고 지원과 치료 대안을 함께 검토합니다.",
      "limit": "관리하기 어렵다는 사실을 숨긴 채 장치를 임의로 조정하지 않습니다."
    },
    {
      "condition": "경과 중 추가 제거 수술이 필요하다고 판단하면",
      "option": "처음부터 계획된 다음 단계인지, 새 변화로 바뀐 계획인지 확인합니다.",
      "limit": "모든 추가 수술이 실패를 뜻하지도, 감압만으로 항상 끝나지도 않습니다."
    }
  ],
  "unknown": "낭종의 종류와 주변 구조의 상태, 감압에 대한 반응을 보기 전에는 종료 시기·추가 수술·재발 가능성을 확정할 수 없습니다. 장치 세척 방법과 사용 제품은 수술팀의 개별 교육을 따릅니다.",
  "prepare": [
    "낭종 진단명·조직검사 결과가 있다면 그 사본과 영상 자료",
    "제안받은 첫 처치와 후속 단계 설명, 이미 정한 재진 일정",
    "손 사용·시력·돌봄·이동 등 관리에 영향을 주는 여건"
  ],
  "localHeading": "예산에서 단계 치료 상담을 준비한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 방문 전 큰 턱낭종의 감압을 제안받았다고 알리고, 가능한 평가와 자료 확인 범위 및 전문기관 의뢰 필요성을 문의하세요. 특정 수술·장치 관리를 이곳에서 모두 받을 수 있다고 가정하지 않습니다.",
  "related": [
    {
      "title": "구강 증상 평가와 진료 연결",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "처음 턱뼈 물혹 소견을 들었다면",
      "href": "/concerns/jaw-cyst-found-on-xray-without-pain"
    },
    {
      "title": "입안 조직검사를 권유받았을 때",
      "href": "/concerns/oral-biopsy-recommended-cancer-fear"
    }
  ],
  "sources": [
    {
      "title": "대한구강악안면외과학회지 · 턱낭종 감압의 변화와 후속 치료를 분석한 2024 원저",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11372231/"
    },
    {
      "title": "취리히대학병원 · 턱뼈 낭종의 진단과 주변 조직 평가, 2025",
      "href": "https://www.usz.ch/en/disease/jaw-cysts/"
    },
    {
      "title": "Marin 등 · 턱낭종 감압과 추가 적출을 분석한 후향 연구, 2019",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6344015/"
    },
    {
      "title": "NHS · 치성 감염에서 즉시 응급 평가가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-18",
  "publishedAt": "2026-12-18T09:00:00+09:00"
},
{
  "slug": "front-implant-gum-recession-metal-showing",
  "title": "앞니 임플란트 잇몸이 내려가 금속이 보여요. 잇몸 이식만으로 가릴 수 있나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "앞니 임플란트·잇몸 심미 재건",
  "concern": "웃을 때 금속이 보여요",
  "description": "당진에서 앞니 임플란트의 잇몸 퇴축과 금속 노출로 고민할 때, 염증·임플란트 위치·보철 모양을 구분하고 이식과 보철 변경의 범위를 상담하는 노트입니다.",
  "situation": "당진에서 앞니 임플란트를 사용하고 있는데 잇몸선이 옆 치아보다 높아지며 회색 부분이 보입니다. 씹는 데는 큰 문제가 없어도 웃을 때마다 신경 쓰여, 잇몸만 덧대면 예전 모습으로 돌아갈지 궁금합니다.",
  "answer": "잇몸을 보강하는 치료가 도움이 되는 경우가 있지만, 금속이 보이는 원인과 임플란트의 위치·주변 조직·보철 모양을 먼저 평가해야 합니다. 건강한 주변 조직과 적절한 위치가 확인되면 이식을 검토할 수 있고, 조건에 따라 보철 변경을 함께 하거나 다른 방법을 비교합니다. 사진만으로 완전한 가림을 약속하거나 제거가 필요하다고 정할 수는 없습니다.",
  "checks": [
    "처음부터 회색이 비쳤는지, 시간이 지나며 잇몸선이 달라졌는지 비교합니다.",
    "출혈·부기·나쁜 맛·흔들림이 함께 있는지 진료에서 알립니다.",
    "보이는 부분이 보철 연결부인지 임플란트 표면인지, 잇몸 두께와 위치 문제인지 확인합니다."
  ],
  "choices": [
    {
      "condition": "주변이 건강하고 임플란트 위치가 적절하다면",
      "option": "원하는 모양과 회복 부담을 비교하며 연조직 이식의 적용 가능성을 상담합니다.",
      "limit": "옆 자연치와 같은 잇몸선·색·두께가 완전히 재현된다는 보장은 없습니다."
    },
    {
      "condition": "보철 윤곽이나 임플란트 위치가 치료에 영향을 준다면",
      "option": "이식과 보철 교체를 함께 할 이유, 임플란트를 유지하기 어려운 조건을 나눠 설명받습니다.",
      "limit": "금속이 보인다는 사실 하나로 재식립을 결정하지 않습니다."
    },
    {
      "condition": "출혈이나 부기 등 염증이 의심된다면",
      "option": "색을 가리는 계획에 앞서 임플란트 주변 조직과 뼈 상태를 평가받습니다.",
      "limit": "겉모양이 나아지는 것과 염증이 해결되는 것은 같은 판정이 아닙니다."
    }
  ],
  "unknown": "변화의 원인, 이식 재료와 범위, 기존 크라운 재사용 가능성, 추가 비용과 방문 횟수는 실제 검사 후 확인할 사항입니다. 다른 사람의 전후사진을 본인의 예상 결과로 받아들이지 마세요.",
  "prepare": [
    "임플란트 제품·시술 기록과 보유 중인 이전 사진·영상",
    "평소 웃을 때 가장 신경 쓰이는 부분과 개선을 바라는 우선순위",
    "수술과 임시 치아에 대한 걱정, 업무·이동 일정"
  ],
  "localHeading": "당진에서 앞니 임플란트의 모양 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 당진에서 출발하기 전 기존 임플란트의 잇몸선과 금속 노출을 평가받고 싶다고 알리고 자료 준비와 첫 방문 범위를 확인하세요. 복잡한 심미 재건의 제공 가능 여부와 필요한 전문 의뢰는 개별 확인하며, 첫날 이식까지 끝난다고 가정하지 않습니다.",
  "related": [
    {
      "title": "임플란트 치료 전후 고민 가이드",
      "href": "/guide/regret/implant"
    },
    {
      "title": "입천장에서 조직을 떼는 잇몸 이식이 두렵다면",
      "href": "/concerns/gum-graft-palate-donor-site-fear"
    },
    {
      "title": "임플란트 주변 뼈 감소와 수술을 설명받았다면",
      "href": "/concerns/peri-implantitis-surgery-or-implant-removal-decision"
    }
  ],
  "sources": [
    {
      "title": "국제임플란트학회 ITI — 2023 연조직 증대 합의문, 건강한 임플란트의 위치별 치료 선택",
      "href": "https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/do-soft-tissue-augmentation-techniques-provide-stable-and-favorable-peri-implant-conditions-in-the-medium-and-long-term-/2001"
    },
    {
      "title": "ITI — 심미 부위 연조직 결손의 평가와 치료 한계",
      "href": "https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/soft-tissue-augmentation-procedures-for-mucosal-defects-in-the-esthetic-zone/1309"
    },
    {
      "title": "유럽치주학회 EFP — 임플란트 주위질환의 징후와 평가",
      "href": "https://www.efp.org/for-patients/dental-implants/peri-implant-diseases/"
    },
    {
      "title": "Cambridge NHS — 임플란트의 심미 문제와 장기 관리",
      "href": "https://www.cuh.nhs.uk/patient-information/dental-implants-in-restorative-dentistry/"
    }
  ],
  "updated": "2026-12-19",
  "publishedAt": "2026-12-19T09:00:00+09:00"
},
{
  "slug": "radioiodine-dry-mouth-salivary-gland-dental-care",
  "title": "갑상선 방사성요오드 치료 뒤 입이 마르고 귀밑이 부어요. 신 사탕을 계속 먹어도 될까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "방사성요오드 치료 후 침샘·구강 관리",
  "concern": "입마름을 줄이려다 치아가 상할까 걱정돼요",
  "description": "서산에서 갑상선 방사성요오드 치료 뒤 입마름과 침샘 부기로 고민할 때, 신 사탕 사용의 불확실성과 치아 보호, 치료팀과 치과의 협력 사항을 정리합니다.",
  "situation": "서산에 살며 갑상선암으로 방사성요오드 치료를 받은 뒤 입이 끈적하고 귀밑이 붓는 느낌이 있습니다. 침이 나오게 하려고 신 사탕을 자주 먹고 있는데 치아까지 시려져, 계속 먹는 것이 맞는지 혼란스럽습니다.",
  "answer": "방사성요오드 치료 뒤 침샘의 통증·부기나 입마름이 생길 수 있지만 모든 증상을 같은 원인으로 단정하지 않습니다. 신 사탕이 침샘 손상을 예방하는 효과와 구체적인 사용 방법은 근거가 일관되지 않으므로, 기존 치료팀의 안내를 확인하고 임의로 양을 늘리지 마세요. 증상 평가와 함께 충치·산에 의한 치아 손상을 예방할 치과 계획을 세우는 것이 필요합니다.",
  "checks": [
    "방사성요오드를 받은 날짜와 현재 받은 생활·방사선 안전 안내를 확인합니다.",
    "귀밑이 한쪽 또는 양쪽으로 붓는지, 식사와 관계있는지, 열·통증이 있는지 적습니다.",
    "사탕·음료·구강 보습제품의 종류와 사용 횟수, 시림이 생긴 시점을 전달합니다."
  ],
  "choices": [
    {
      "condition": "입마름과 가벼운 불편이 지속된다면",
      "option": "암 치료팀에 증상 경과를 알리고 치과에서 침·치아·점막 상태와 예방 계획을 확인합니다.",
      "limit": "물을 마셔 잠시 편해졌다는 이유로 원인 평가와 치과 점검을 생략하지 않습니다."
    },
    {
      "condition": "신 사탕이나 레몬을 자주 사용하고 있다면",
      "option": "받았던 지시의 목적·시점·양을 다시 확인하고 현재 시림·부기와 함께 상담합니다.",
      "limit": "당이 없다는 표시만으로 산에 의한 치아 손상 가능성까지 없다고 생각하지 않습니다."
    },
    {
      "condition": "부기가 심해지거나 열·고름이 동반된다면",
      "option": "다음 정기 암 검진만 기다리지 말고 치료팀이나 가까운 의료기관에 신속히 알립니다.",
      "limit": "입·목 부기로 숨쉬기·삼키기·말하기가 어려우면 119 또는 가까운 응급실의 도움이 우선입니다."
    }
  ],
  "unknown": "침샘 기능의 회복 정도, 약물이나 전문 처치의 필요성, 치과 방문 가능 시점은 개별 확인 사항입니다. 갑상선 약이나 향후 암 치료 계획을 이 글에 따라 바꾸지 않으며, 방사선 안전 지침은 치료기관의 개인별 안내를 따릅니다.",
  "prepare": [
    "방사성요오드 치료 기록·복용약 목록·받은 안내문",
    "증상이 시작된 시점과 먹기·말하기·잠자기에서 어려운 부분",
    "현재 사용하는 사탕·음료·치약·가글·보습제품의 제품 정보"
  ],
  "localHeading": "서산에서 암 치료와 치과 관리를 연결하려면",
  "localAdvice": "서산에서 천안 불당동 서울비디치과로 방문을 계획한다면 방사성요오드 치료 날짜와 현재 지침을 예약 전에 알려 주세요. 첫 방문의 구강 평가 범위와 기존 치료팀과 확인할 내용을 문의할 수 있습니다. 침샘 전문 시술의 제공을 뜻하는 안내는 아니며, 응급 증상이 있으면 장거리 이동보다 가까운 진료를 우선합니다.",
  "related": [
    {
      "title": "구강내과 진료에서 확인할 내용",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "성인에게도 불소 관리가 필요한 경우",
      "href": "/concerns/adult-repeat-cavities-fluoride-treatment"
    },
    {
      "title": "식사 때 침샘 주변이 반복해서 붓는다면",
      "href": "/concerns/swelling-under-jaw-during-meals"
    }
  ],
  "sources": [
    {
      "title": "미국갑상선학회 ATA — 2025 분화갑상선암 지침, 권고 39–40",
      "href": "https://thyca.org/wp-content/uploads/DTCGuidelines.pdf#page=50"
    },
    {
      "title": "미국치과의사협회 ADA — 방사성요오드와 구강건조 평가·관리",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/xerostomia"
    },
    {
      "title": "미국치과의사협회 ADA — 산성 사탕·음료와 치아 부식",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/dental-erosion"
    },
    {
      "title": "미국 국립치과두개안면연구소 NIDCR — 침의 역할과 구강건조 관리",
      "href": "https://www.nidcr.nih.gov/health-info/dry-mouth"
    },
    {
      "title": "영국 NHS — 침샘 부기에 동반되는 감염 신호",
      "href": "https://www.nhs.uk/conditions/salivary-gland-stones/"
    },
    {
      "title": "영국 NHS — 입·목 부기에서 응급 평가가 필요한 증상",
      "href": "https://www.nhs.uk/symptoms/toothache/"
    }
  ],
  "updated": "2026-12-19",
  "publishedAt": "2026-12-19T09:00:00+09:00"
},
{
  "slug": "jaw-fibrous-dysplasia-observation-or-surgery",
  "title": "턱뼈가 자라 얼굴이 비대칭인데 섬유성 이형성증이래요. 뼈를 깎아야 할까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "턱뼈 섬유성 이형성증의 관찰과 수술",
  "concern": "지켜보는 동안 더 변할까 봐 두려워요",
  "description": "천안에서 턱뼈 섬유성 이형성증 진단을 받고 관찰과 수술 사이에서 고민할 때, 기능 변화·외모의 부담·병변 범위와 전문팀에 확인할 질문을 정리합니다.",
  "situation": "천안에서 찍은 턱뼈 영상에 섬유성 이형성증이 보인다는 설명을 들었습니다. 예전 사진보다 한쪽 얼굴이 커 보이는데, 지켜보자니 더 변할까 걱정되고 뼈를 깎자니 다시 자랄 수 있다는 말이 막막합니다.",
  "answer": "섬유성 이형성증은 얼굴 모양 하나만 보고 수술을 결정하지 않습니다. 진단과 뼈의 변화, 씹는 기능 등 영향을 전문팀이 평가하고, 계획된 관찰과 수술의 목표·범위·한계를 비교합니다. 외모 때문에 힘든 마음도 상담에서 함께 다룰 문제입니다.",
  "checks": [
    "어떤 검사로 진단했고 어느 뼈까지 영향을 받았는지 확인합니다.",
    "이전 자료와 비교한 변화, 치아 맞물림과 생활의 불편을 구분해 묻습니다.",
    "관찰할 항목과 재평가 시점, 수술을 다시 논의할 조건을 정합니다."
  ],
  "choices": [
    {
      "condition": "병변과 기능이 안정적으로 평가됐다면",
      "option": "전문팀과 검사·진찰을 이어 가는 관찰 계획을 세웁니다.",
      "limit": "관찰은 아무 변화가 생겨도 참고 기다리는 약속이 아닙니다."
    },
    {
      "condition": "변형이나 기능 문제가 치료 논의의 중심이라면",
      "option": "윤곽을 줄이는 수술과 더 넓게 제거·재건하는 수술의 차이를 설명받습니다.",
      "limit": "수술 범위가 커진다고 결과와 재성장 여부를 일률적으로 보장할 수 없습니다."
    },
    {
      "condition": "여러 부위의 병변이나 호르몬 문제가 함께 의심된다면",
      "option": "구강악안면외과·두개안면 전문팀과 필요한 진료과의 협진을 확인합니다.",
      "limit": "턱의 진단명만으로 다른 뼈나 내분비 질환까지 있다고 단정하지 않습니다."
    }
  ],
  "unknown": "사진이나 비대칭의 크기만으로 병변의 활동성, 수술 방법, 이후 얼굴 모습을 예측할 수 없습니다. 새로운 심한 통증이나 빠른 변화, 시력·청력의 변화는 예정된 방문일까지 기다리지 말고 담당팀에 알려 평가받으세요.",
  "prepare": [
    "진단 설명서와 이전 영상·조직검사 결과가 있다면 그 자료",
    "얼굴 모양뿐 아니라 씹기·맞물림·감각에서 달라진 점",
    "본인이 가장 바라는 변화와 감당하기 어려운 치료 부담"
  ],
  "localHeading": "천안에서 전문팀 진료를 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 방문 전에 섬유성 이형성증 의심 또는 진단 사실을 알리고 가능한 치과 평가 범위와 전문기관 의뢰 필요성을 문의하세요. 이 안내만으로 해당 병변의 수술·재건을 이곳에서 제공한다고 판단하지 마세요.",
  "related": [
    {
      "title": "구강 증상 평가와 진료 연결",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "턱뼈 물혹 진단을 듣고 수술이 걱정될 때",
      "href": "/concerns/jaw-cyst-found-on-xray-without-pain"
    }
  ],
  "sources": [
    {
      "title": "미국 NIDCR · 섬유성 이형성증과 맥큔-올브라이트 증후군, 원인·진단·치료",
      "href": "https://www.nidcr.nih.gov/health-info/fibrous-dysplasia-mccune-albright-syndrome"
    },
    {
      "title": "FD/MAS 국제 컨소시엄 · 2019 진료 합의문, 두개안면·턱뼈 관리",
      "href": "https://link.springer.com/article/10.1186/s13023-019-1102-9"
    },
    {
      "title": "미국 NIAMS · 섬유성 이형성증의 검사와 치료",
      "href": "https://www.niams.nih.gov/health-topics/fibrous-dysplasia/diagnosis-treatment-and-steps-to-take"
    }
  ],
  "updated": "2026-12-19",
  "publishedAt": "2026-12-19T09:00:00+09:00"
},
{
  "slug": "persistent-lingual-nerve-injury-repair-decision",
  "title": "사랑니를 뺀 뒤 혀 감각이 돌아오지 않아 신경 수술을 권해요. 더 기다려도 될까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "지속된 설신경 손상과 신경 수복 결정",
  "concern": "한 번 더 수술했다가 후회할까 두려워요",
  "description": "아산에서 사랑니 발치 뒤 지속된 혀 감각 이상으로 전문평가를 받을 때, 감각·통증·생활 기능별 목표와 관찰·신경 수복수술의 한계를 구분해 질문합니다.",
  "situation": "아산에서 사랑니를 뺀 뒤 혀 한쪽의 둔한 감각이 계속되고, 전문진료에서 설신경 수복수술을 논의하자는 말을 들었습니다. 다시 수술하기는 두렵지만 더 기다리다가 기회를 놓칠까 걱정됩니다.",
  "answer": "지속된 혀 감각 이상에서는 전문팀이 감각검사와 경과, 통증·생활 영향을 함께 평가해 수복 여부를 논의합니다. 수술로 기대하는 감각 개선과 통증 조절, 미각의 변화는 같은 목표가 아닙니다. 관찰과 수술 모두 개인의 근거와 다음 평가 계획을 설명받아야 합니다.",
  "checks": [
    "지금까지 감각검사에서 확인한 변화와 담당팀의 판단을 묻습니다.",
    "가장 힘든 감각 저하·통증·혀 씹힘·말하기 문제를 구별해 말합니다.",
    "지금 전문평가가 필요한 이유와 관찰·수술 각각의 목표와 한계를 확인합니다."
  ],
  "choices": [
    {
      "condition": "회복 변화가 확인돼 관찰을 제안받았다면",
      "option": "같은 항목을 비교할 재평가 일정과 판단을 바꿀 조건을 정합니다.",
      "limit": "관찰한다는 말만으로 전문평가를 끝없이 미루지 않습니다."
    },
    {
      "condition": "감각 저하나 불쾌한 통증이 지속돼 수복을 논의한다면",
      "option": "제안한 수술 방법과 개선을 기대하는 문제, 남을 수 있는 불편을 확인합니다.",
      "limit": "신경을 연결한다는 설명이 정상 감각과 미각의 완전 회복을 약속하지는 않습니다."
    },
    {
      "condition": "수술의 부담이나 결과의 불확실성이 크게 느껴진다면",
      "option": "수술 전 추가 상담과 비수술 관리의 범위, 이후 재평가 경로를 함께 논의합니다.",
      "limit": "혼자 날짜를 정해 기다리거나 인터넷 사례로 수술 적합성을 판단하지 않습니다."
    }
  ],
  "unknown": "증상 설명이나 발치 후 지난 기간만으로 신경의 상태와 수술 결과를 확정할 수 없습니다. 전문평가를 받지 않았다면 기다릴 기간부터 정하기보다 진료 연결을 먼저 상의하세요.",
  "prepare": [
    "발치일과 이후 진료·약물·증상 변화가 정리된 기록",
    "이전 감각검사 결과와 의뢰서 등 전달 가능한 진료 자료",
    "수술로 가장 개선되길 바라는 문제와 통원·회복의 현실적인 부담"
  ],
  "localHeading": "아산에서 설신경 전문평가를 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 아산에서 이동하기 전에 지속된 혀 감각 이상과 전문평가 여부를 알리고, 가능한 평가 범위와 신경 손상 진료 경험이 있는 전문기관 의뢰 필요성을 문의하세요. 이 글은 이곳의 미세신경 수복수술 제공을 확인한 안내가 아닙니다.",
  "related": [
    {
      "title": "구강 증상과 감각 이상 평가의 시작",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "발치 뒤 초기 감각 이상으로 연락이 필요할 때",
      "href": "/concerns/numb-lip-after-lower-wisdom-tooth-removal"
    }
  ],
  "sources": [
    {
      "title": "셰필드대학교·셰필드 삼차신경 손상 의뢰 서비스 · 환자 안내",
      "href": "https://sheffield.ac.uk/dentalschool/research/integrated-bioscience/trigeminal-nerve-repair/you-patient"
    },
    {
      "title": "셰필드 NHS 전문팀 · 설신경 손상 임상 관리 경로",
      "href": "https://sheffield.ac.uk/media/4905/download"
    },
    {
      "title": "Atkins·Kyriakidou · 설신경 수복의 임상 결과, BJOMS 2021 전향적 증례군 연구",
      "href": "https://doi.org/10.1016/j.bjoms.2020.07.005"
    }
  ],
  "updated": "2026-12-19",
  "publishedAt": "2026-12-19T09:00:00+09:00"
},
{
  "slug": "child-dental-protective-stabilization-consent-choice",
  "title": "아이 몸을 잡고 충치 치료를 해야 한대요. 동의해도 괜찮을까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "소아 충치 치료·보호안정화",
  "concern": "치료를 돕다가 아이에게 무서운 기억을 남길까 걱정돼요",
  "description": "홍성에서 아이 충치 치료 중 보호안정화를 제안받았을 때, 제한할 움직임과 치료 범위, 대안·설명과 동의·중단 기준을 구분해 상담하는 노트입니다.",
  "situation": "홍성에서 아이 충치를 치료하려는데 몸을 움직이지 못하게 잡아야 할 수 있다는 설명을 들었습니다. 아픈 이를 치료해 주고 싶지만 아이가 울면서 싫다고 하면 계속해도 되는지, 동의한 부모를 원망하지 않을지 마음이 무겁습니다.",
  "answer": "보호안정화는 필요한 진료를 안전하게 하기 위해 움직임을 제한하는 전문적인 방법입니다. 아이가 운다는 이유만으로 정하지 않고 치료의 시급성·범위, 다른 방법, 아이의 신체와 정서 상태를 함께 평가합니다. 어떤 제한을 왜 사용하는지, 예상 위험과 중단 기준을 설명받고 결정하며, 편의나 처벌을 위한 방법으로 사용해서는 안 됩니다.",
  "checks": [
    "오늘 꼭 필요한 치료와 미룰 수 있는 치료를 나누어 설명받습니다.",
    "사람이 움직임을 제한하는지 장치를 쓰는지, 어느 부위에 어떤 범위로 적용할지 묻습니다.",
    "기존 진료에서 아팠거나 몸을 붙잡혀 크게 힘들었던 경험, 전신 질환과 약을 알립니다.",
    "아이가 표현할 신호와 보호자가 중단을 요청할 방법을 미리 확인합니다."
  ],
  "choices": [
    {
      "condition": "덜 제한적인 방법으로 필요한 진료를 진행할 수 있다면",
      "option": "아이에게 맞는 설명과 적응, 진료 목표를 나누는 방법을 먼저 논의합니다.",
      "limit": "적응을 기다릴 수 있는지는 충치와 통증·감염의 상태를 보고 판단합니다."
    },
    {
      "condition": "제한된 진료가 필요하고 움직임 때문에 안전 확보가 어렵다면",
      "option": "훈련된 진료팀이 보호안정화의 필요성·위험·감시 계획을 평가하고 충분한 설명 후 적용 여부를 정합니다.",
      "limit": "한 번 동의했다고 모든 부위와 다음 방문까지 같은 방식으로 진행하는 것은 아닙니다."
    },
    {
      "condition": "필요한 치료가 많거나 신체·정서적 부담이 크다면",
      "option": "치료 연기 중 관리, 진정·전신마취 평가, 전문 진료 의뢰 등 대안을 비교합니다.",
      "limit": "어떤 대안도 이름만으로 안전하거나 적합하다고 단정할 수 없습니다."
    }
  ],
  "unknown": "아이의 나이와 충치 개수만으로 방법을 골라드릴 수 없습니다. 집에서 몸을 잡고 버티는 연습을 하거나, 진료를 쉽게 하려고 진정 성분의 약을 임의로 먹이지 마세요.",
  "prepare": [
    "통증 때문에 잠이나 식사가 달라졌는지와 최근 변화",
    "이전 진료에서 가능했던 단계·힘들었던 장면과 아이의 표현",
    "복용약·알레르기·질환, 보호자가 가장 걱정하는 제한 방식"
  ],
  "localHeading": "홍성에서 아이와 충치 치료 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 홍성에서 이동하기 전 보호안정화 권유를 받았다고 알리고 첫날 평가 범위와 보호자 참여 방법을 문의하세요. 해당 방법이나 진정·전신마취의 제공 가능 여부는 개별 확인하며, 필요하면 적합한 전문기관으로 의뢰받는 계획까지 상의합니다.",
  "related": [
    {
      "title": "어린이 치과 진료를 결정할 때",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "충치가 많아 전신마취를 제안받았다면",
      "href": "/concerns/child-extensive-cavities-general-anesthesia-decision"
    },
    {
      "title": "아이 충치의 임시 수복과 단계적 치료",
      "href": "/concerns/child-cavity-interim-restoration-staged-treatment"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회 AAPD — 보호안정화의 적용·위험·설명과 동의, 2024 개정",
      "href": "https://www.aapd.org/media/Policies_Guidelines/BP_Protective.pdf"
    },
    {
      "title": "AAPD — 소아 환자의 행동 안내: 통증 평가와 치료 연기",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_behavguide25.pdf"
    },
    {
      "title": "AAPD — 설명과 동의: 대화와 아이의 의사 참여, 2023 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_informedconsent.pdf"
    }
  ],
  "updated": "2026-12-20",
  "publishedAt": "2026-12-20T09:00:00+09:00"
},
{
  "slug": "child-premolar-dens-evaginatus-cusp-protection",
  "title": "아이 작은어금니에 뾰족한 돌기가 있대요. 안 아픈데 미리 갈아도 되나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "치외치·성장기 영구치 보호",
  "concern": "멀쩡한 돌기를 건드렸다가 신경이 다칠까 걱정돼요",
  "description": "예산에서 아이 작은어금니의 치외치 돌기를 발견했을 때, 돌기와 치수의 관계·파절 여부·뿌리 발달을 확인하고 관찰·보호·선택적 조정을 비교하는 노트입니다.",
  "situation": "예산에서 아이의 새 작은어금니를 검진하다 치외치라는 돌기가 있다는 말을 들었습니다. 아이는 잘 먹고 아프지도 않다는데 미리 줄이고 보호하자니, 그대로 두는 것보다 오히려 이를 다치게 하는 건 아닐지 망설여집니다.",
  "answer": "치외치 돌기는 겉의 단단한 조직만 있는 경우와 안쪽에 치수 조직이 이어진 경우가 있어 모양만으로 안전한 삭제 범위를 정할 수 없습니다. 합병증이 없으면 관찰과 봉쇄를, 상황에 따라 선택적인 점진 조정 등을 검토합니다. 돌기가 깨졌거나 치수 문제가 있다면 별도 평가가 필요하며, 안 아프다는 이유로 위험이 없다고 보거나 모든 돌기를 일률적으로 갈아서는 안 됩니다.",
  "checks": [
    "어느 치아의 어떤 돌기를 치외치로 판단했는지 사진과 진찰 소견으로 확인합니다.",
    "돌기가 온전한지, 씹을 때 닿는 양상과 기존 마모·파절이 있는지 평가받습니다.",
    "현재 치수와 뿌리 발달 상태, 이미 치료가 필요한 변화가 있는지 구분합니다."
  ],
  "choices": [
    {
      "condition": "돌기가 온전하고 관련 합병증이 없다면",
      "option": "관찰과 필요한 봉쇄 등 보호 방법을 비교하고 다시 확인할 시점을 정합니다.",
      "limit": "지켜보는 계획에도 재평가가 필요하며, 통증이 생겨야만 확인하는 방식으로 두지는 않습니다."
    },
    {
      "condition": "치료팀이 선택적 조정이 필요하다고 판단한다면",
      "option": "줄일 목적과 범위, 치수 노출을 피하고 보호할 계획을 설명받습니다.",
      "limit": "점진적 조정도 치아를 변화시키는 처치이며, 모든 아이에게 같은 횟수나 방법을 적용하지 않습니다."
    },
    {
      "condition": "돌기가 깨졌거나 치수 손상이 의심된다면",
      "option": "치수 상태와 치근 발달을 평가해 보호·치수 치료 등 필요한 방법을 정합니다.",
      "limit": "돌기 파절만으로 곧바로 신경 전체를 제거하거나 발치를 결정하지 않습니다."
    }
  ],
  "unknown": "돌기 속 치수의 범위와 치아를 살릴 수 있는 조건은 사진 한 장이나 보호자의 관찰만으로 확정할 수 없습니다. 손톱·도구로 돌기를 누르거나 집에서 갈아 높이를 맞추지 마세요.",
  "prepare": [
    "검진에서 들은 치아 위치와 치료명, 가지고 있는 이전 영상",
    "돌기가 달라 보이기 시작한 때와 시림·통증·부기의 변화",
    "아이의 학교·방학 일정과 반복 방문의 어려움, 먼저 묻고 싶은 질문"
  ],
  "localHeading": "예산에서 아이 영구치 보호 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예산에서 방문하기 전 치외치와 돌기 보호 상담이라고 알리고 자료 준비 및 첫 평가 범위를 확인하세요. 미성숙 영구치의 복잡한 치수 치료가 필요하면 전문 진료 제공 여부와 의뢰 경로를 별도로 확인하며, 방문 횟수를 미리 보장받는 것으로 이해하지 않습니다.",
  "related": [
    {
      "title": "어린이 치과 진료와 성장 단계",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "치수 상태와 신경치료를 이해하는 가이드",
      "href": "/guide/root-canal"
    },
    {
      "title": "다친 영구치의 뿌리가 덜 자랐다면",
      "href": "/concerns/child-injured-immature-permanent-tooth-root-growth"
    }
  ],
  "sources": [
    {
      "title": "국제소아치과학회 IAPD — 치아 형태 이상: 치외치의 정의와 관리 권고 6",
      "href": "https://iapdworld.org/wp-content/uploads/2022/08/2022_03_dental-anomalies.pdf"
    },
    {
      "title": "미국소아치과학회 AAPD — 미성숙 영구치의 치수 평가와 치료 목표, 2026 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_pulptherapy26.pdf"
    },
    {
      "title": "유럽소아치과학회 학술지 — 치외치 작은어금니 예방 관리 연구, 공개 초록",
      "href": "https://link.springer.com/article/10.1007/s40368-024-00966-8"
    }
  ],
  "updated": "2026-12-20",
  "publishedAt": "2026-12-20T09:00:00+09:00"
},
{
  "slug": "implant-overdenture-retention-attachment-replacement",
  "title": "임플란트 틀니가 헐거워졌어요. 연결 부품만 바꾸면 될까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "임플란트 틀니의 유지력 저하와 수리 범위",
  "concern": "다시 큰 치료를 해야 할까 봐 걱정돼요",
  "description": "당진에서 사용 중인 임플란트 틀니가 헐거워졌을 때, 연결 부품 마모와 틀니의 맞음·손상·임플란트 주변 문제를 구별하고 수리 범위를 상담합니다.",
  "situation": "당진에서 임플란트 틀니로 편하게 지내다가 어느 날부터 끼울 때 잡아 주는 느낌이 약해졌습니다. 작은 부품을 바꾸면 된다지만 곧 다시 헐거워지거나 임플란트까지 다시 심게 될까 걱정됩니다.",
  "answer": "헐거움만으로 임플란트 수술의 실패나 단순한 부품 마모를 단정하지 않습니다. 연결장치와 틀니의 맞음·마모·파절, 입안의 지대부와 주변 조직을 함께 평가한 뒤 부품 교체, 틀니 조정·수리 또는 더 넓은 치료의 필요성을 나눠 설명받으세요.",
  "checks": [
    "틀니를 잡아 주는 부품 중 실제로 어느 부분이 닳거나 느슨해졌는지 확인합니다.",
    "부품을 바꿔도 남을 수 있는 틀니의 들썩임·맞물림 문제를 묻습니다.",
    "반복 교체 중이라면 이전 처치 내용과 다시 불편해진 양상을 함께 비교합니다."
  ],
  "choices": [
    {
      "condition": "교체 가능한 부품 문제가 중심으로 확인됐다면",
      "option": "해당 부품의 교체 또는 조정으로 기대하는 변화를 확인합니다.",
      "limit": "교체한다고 모든 헐거움과 씹는 불편이 동시에 해결된다고 보장할 수 없습니다."
    },
    {
      "condition": "틀니의 맞음이나 인공 치아·바닥에도 문제가 있다면",
      "option": "부품 관리와 함께 필요한 보완 범위를 나누어 상담합니다.",
      "limit": "연결을 강하게 하는 것만으로 맞음과 파절 문제까지 해결하려고 하지 않습니다."
    },
    {
      "condition": "통증·출혈·붓기나 입안 지대부의 흔들림이 의심된다면",
      "option": "부품 수리와 별도로 임플란트 주변 상태를 평가받습니다.",
      "limit": "집에서 흔들어 시험하거나 나사를 직접 조이지 않습니다."
    }
  ],
  "unknown": "사진이나 끼울 때 나는 소리만으로 부품의 상태와 임플란트의 건강을 판정할 수 없습니다. 같은 이름의 임플란트 틀니라도 연결장치가 다르므로 부품 호환성과 처치 범위는 실제 자료와 검사로 확인해야 합니다.",
  "prepare": [
    "현재 틀니와 이전 부품 교체·수리 날짜를 알 수 있는 기록",
    "가능하다면 임플란트·연결장치의 제품 정보나 기존 진료 자료",
    "벗겨질 때와 씹을 때 중 더 불편한 상황, 통증·출혈 동반 여부"
  ],
  "localHeading": "당진에서 점검을 받으러 오신다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 당진에서 이동하기 전에 임플란트에 연결하는 탈착식 틀니라는 점과 최근 변화를 알리고, 기존 장치의 평가 가능 범위와 준비 자료를 문의하세요. 제품·부품 확인 전 당일 교체나 특정 수리를 약속할 수는 없습니다.",
  "related": [
    {
      "title": "임플란트 치료와 관리 상담",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 틀니의 탈착 구조를 이해하고 싶다면",
      "href": "/concerns/implant-overdenture-removable-or-fixed-expectations"
    }
  ],
  "sources": [
    {
      "title": "뉴질랜드보철학회 · 임플란트 오버덴처의 유지관리와 부품 문제",
      "href": "https://nz-prosthodontists.org.nz/public/implant_overdentures.php"
    },
    {
      "title": "영국 ADI · 임플란트 오버덴처 연결장치의 마모와 관리",
      "href": "https://www.adi.org.uk/resources/treatment-full-arch/implant-supported-overdentures/"
    },
    {
      "title": "Leeds NHS · 임플란트 주변 문제와 오버덴처·클립 교체, 2025 검토",
      "href": "https://www.leedsth.nhs.uk/patients/resources/dental-implants/"
    }
  ],
  "updated": "2026-12-20",
  "publishedAt": "2026-12-20T09:00:00+09:00"
},
{
  "slug": "oral-chronic-gvhd-topical-treatment-coordination",
  "title": "조혈모세포이식 뒤 입안이 계속 헐어요. 만성 이식편대숙주병이면 바르는 치료로 괜찮을까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "구강 만성 이식편대숙주병과 국소치료·협진",
  "concern": "입안 치료가 충분한지, 약을 더 늘려야 할지 두려워요",
  "description": "서산에서 동종 조혈모세포이식 뒤 구강 만성 이식편대숙주병으로 치료받을 때, 국소치료의 역할과 감염 확인, 이식팀·치과 협진 및 장기 점검 질문을 정리합니다.",
  "situation": "서산에서 조혈모세포이식 후 생활을 회복하고 있는데 입안이 계속 따갑고 헐어 식사가 힘듭니다. 구강 만성 이식편대숙주병이라며 바르는 약을 권하지만, 이 정도 치료로 괜찮은지와 전신 약을 더 써야 할지가 걱정됩니다.",
  "answer": "동종 이식 뒤 구강 만성 이식편대숙주병에서는 점막의 염증뿐 아니라 입마름과 입 벌리기 어려움 등을 나누어 평가합니다. 국소치료는 중요한 역할이 있지만 전신 치료의 필요성을 혼자 판단하거나 대체하는 방법은 아닙니다. 감염 등 다른 원인도 확인하며 이식팀과 구강 진료팀이 계획을 맞춰야 합니다.",
  "checks": [
    "현재 병변이 이식편대숙주병으로 확인됐는지, 감염 등 함께 살필 원인이 있는지 묻습니다.",
    "국소치료가 겨냥하는 증상과 효과를 확인할 항목·재평가 시점을 정합니다.",
    "먹기·마시기와 입 벌리기, 입마름의 변화를 이식팀과 치과 모두에 알립니다."
  ],
  "choices": [
    {
      "condition": "구강 점막 병변에 국소치료를 제안받았다면",
      "option": "내 병변의 범위에 맞는 제형과 처방 사용법, 반응을 볼 계획을 확인합니다.",
      "limit": "바르는 약이라는 이유로 임의로 시작하거나 더 자주 사용하지 않습니다."
    },
    {
      "condition": "증상이 지속되거나 식사·전신 상태의 어려움이 커진다면",
      "option": "국소 반응과 다른 장기 상태를 함께 검토하도록 이식팀과 재상담합니다.",
      "limit": "입안 증상만 보고 면역억제제나 전신 스테로이드를 혼자 늘리거나 끊지 않습니다."
    },
    {
      "condition": "새 병변이나 이전과 다른 통증이 생겼다면",
      "option": "감염 등 다른 원인과 추가 검사 필요성을 평가받습니다.",
      "limit": "기존 질환이 있다는 이유로 모든 변화를 같은 병의 반복이라고 넘기지 않습니다."
    }
  ],
  "unknown": "사진이나 통증의 크기만으로 구강 만성 이식편대숙주병의 범위, 감염 여부, 전신 약 변경 필요성을 정할 수 없습니다. 발열이 있거나 물 마시기도 어려울 만큼 악화하면 다음 예약까지 기다리지 말고 이식팀에 즉시 연락하세요.",
  "prepare": [
    "동종 이식 시기와 이식팀 연락처, 구강 진단·검사 자료",
    "전신 약과 입안에 쓰는 처방약의 이름·사용 안내",
    "최근 먹을 수 있는 음식과 수분 섭취, 입마름·입 벌림의 변화"
  ],
  "localHeading": "서산에서 이식팀과 치과 진료를 연결한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 서산에서 이동하기 전에 조혈모세포이식과 구강 만성 이식편대숙주병 치료 사실을 알리고 가능한 평가 범위, 이식팀 자료와 전문기관 의뢰 필요성을 문의하세요. 이 글이 해당 전문치료나 약물 처방을 이곳에서 제공한다고 확인한 안내는 아닙니다.",
  "related": [
    {
      "title": "구강 점막과 입마름 등 증상 평가",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "항암치료 중 입안 통증으로 진료 연결이 필요할 때",
      "href": "/concerns/oncology-treatment-mouth-sores-care-coordination"
    }
  ],
  "sources": [
    {
      "title": "MASCC/ISOO · 구강 만성 이식편대숙주병 관리 임상 실무 성명, 2024",
      "href": "https://link.springer.com/article/10.1007/s00520-024-08686-x"
    },
    {
      "title": "미국 NCI PDQ · 암 치료의 구강 합병증, 이식 후 관리와 구강 감염",
      "href": "https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat/oral-complications-hp-pdq"
    }
  ],
  "updated": "2026-12-20",
  "publishedAt": "2026-12-20T09:00:00+09:00"
},
{
  "slug": "child-primary-failure-eruption-before-orthodontic-traction",
  "title": "아이 어금니가 덜 올라와 서로 닿지 않아요. 교정으로 끌어올리면 될까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "영구치 맹출 장애·교정 전 평가",
  "concern": "기다리면 늦을까, 서둘러 움직였다가 더 어려워질까 걱정돼요",
  "description": "천안에서 아이 어금니가 충분히 올라오지 않아 교정 견인을 고민할 때, 일차성 맹출 실패의 의심과 확진, 성장 중 관리와 협진 계획을 나누어 상담하는 노트입니다.",
  "situation": "천안에서 아이 교정 상담을 받다가 뒤쪽 어금니가 덜 올라와 위아래가 닿지 않는다는 말을 들었습니다. 장치를 달아 당기면 된다고 생각했는데, 맹출하는 힘 자체를 더 살펴야 한다니 막막합니다. 그대로 기다려도 걱정이고 잘못 움직여 치아를 잃을까 봐 결정이 어렵습니다.",
  "answer": "낮게 보이는 영구 어금니를 모두 같은 방법으로 끌어올리지는 않습니다. 나오는 길이 막힌 문제와 치아가 올라오는 과정 자체의 장애를 구분해야 합니다. 일차성 맹출 실패가 의심되면 진찰·영상·가족력과 필요한 유전적 평가를 종합하고, 영향을 받은 치아의 조기 견인은 신중하게 피하며 성장 중 관리와 이후 계획을 상의합니다.",
  "checks": [
    "문제가 있는 치아가 유치인지 영구치인지, 한 개만인지 뒤쪽 여러 개까지인지 확인합니다.",
    "막힌 길이나 치아의 붙음 등 다른 원인을 어떻게 구분했는지 묻습니다.",
    "이미 장치를 사용했다면 이동 전후 기록과 실제 치아 반응을 함께 검토합니다.",
    "지금 정한 진단이 의심 단계인지, 추가 평가 뒤 바뀔 수 있는지 설명받습니다."
  ],
  "choices": [
    {
      "condition": "나오는 길을 막는 원인이 확인된다면",
      "option": "그 원인에 맞춘 치료 가능성과 시기를 별도로 평가합니다.",
      "limit": "겉으로 덜 올라온 모습이 같아도 일차성 맹출 실패와 같은 계획을 적용하지 않습니다."
    },
    {
      "condition": "일차성 맹출 실패 가능성이 높다면",
      "option": "해당 치아를 당기는 장치부터 시작하기보다 전문적인 진단과 협진을 준비합니다.",
      "limit": "의심만으로 발치나 평생의 보철 계획까지 확정하지 않습니다."
    },
    {
      "condition": "성장 중이고 최종 회복을 당장 정하기 어렵다면",
      "option": "씹는 불편과 치열의 공간·주변 변화를 살피면서 단계별 목표를 정합니다.",
      "limit": "기다리는 기간에도 재평가 항목과 연락할 상황이 필요합니다."
    }
  ],
  "unknown": "입안을 찍은 사진이나 치아가 올라온 높이만으로 이 질환을 진단할 수 없습니다. 교정 고무줄을 더 걸거나 기존 장치의 힘을 임의로 바꾸지 말고, 이미 치료 중이라면 담당 의료진과 먼저 상의하세요.",
  "prepare": [
    "과거와 최근 치과 영상·교정 계획서, 장치 사용 전후의 진료 기록",
    "씹기 어려운 쪽과 식사에 생긴 변화, 처음 높이 차이를 들은 시점",
    "가족 중 비슷한 치아 발육 문제를 진단받은 사람이 있는지와 확인 가능한 기록"
  ],
  "localHeading": "천안에서 아이의 어금니 맹출 문제를 상담한다면",
  "localAdvice": "서울비디치과는 천안 불당동에서 진료합니다. 예약할 때 영구 어금니의 맹출 실패 가능성을 들었다고 알리고, 기존 자료를 검토할 수 있는지 문의하세요. 유전적 평가나 복합 교정·수술의 제공 여부는 미리 확인해야 하며, 필요한 경우 적합한 전문기관과 평가를 연결하는 계획을 상의합니다.",
  "related": [
    {
      "title": "어린이 치과 진료를 결정할 때",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "첫 영구치 어금니가 앞 유치에 걸렸다면",
      "href": "/concerns/child-first-permanent-molar-ectopic-eruption"
    },
    {
      "title": "유치 어금니만 낮아 보인다면",
      "href": "/concerns/child-baby-molar-sinking-below-bite"
    }
  ],
  "sources": [
    {
      "title": "AAPD — 발육 중 치열과 교합 관리: 일차성 맹출 실패, 2026–2027 수록·2024 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition26.pdf"
    },
    {
      "title": "Meade·Dreyer, Australian Dental Journal — 혼합치열의 맹출 장애, 2022: 2.3.2절",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/adj.12931"
    },
    {
      "title": "Hanisch 외 — 일차성 맹출 실패의 체계적 문헌 검토, 2018",
      "href": "https://link.springer.com/article/10.1186/s13005-018-0163-7"
    }
  ],
  "updated": "2026-12-21",
  "publishedAt": "2026-12-21T09:00:00+09:00"
},
{
  "slug": "child-canine-premolar-transposition-treatment-choice",
  "title": "아이 송곳니와 작은어금니 자리가 바뀌었대요. 꼭 원래 순서로 돌려야 하나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "치아 전위·교정 치료 방향",
  "concern": "정상 순서로 돌려주고 싶지만 건강한 뿌리까지 다칠까 걱정돼요",
  "description": "아산에서 아이의 위 송곳니와 작은어금니 전위를 진단받았을 때, 치관·뿌리 위치와 발육 단계에 따라 원래 순서로 이동할지 바뀐 순서를 살릴지 상담하는 노트입니다.",
  "situation": "아산에서 아이 교정 상담을 받다가 송곳니와 작은어금니가 서로 자리를 바꾸어 나왔다는 말을 들었습니다. 순서를 바로잡아 주고 싶은데, 그대로 배열하는 선택도 있다니 덜 치료하는 것은 아닌지 걱정됩니다. 반대로 멀쩡한 치아를 많이 움직여 뿌리나 잇몸을 다치게 할까 두렵습니다.",
  "answer": "치아 전위는 눈에 보이는 순서뿐 아니라 뿌리의 위치까지 확인해야 합니다. 원래 순서로 움직이는 치료와 바뀐 위치를 유지하며 배열·맞물림을 정리하는 치료를 비교할 수 있습니다. 발육 단계, 치아 사이 이동 경로, 전체 교합과 모양, 위험과 부담을 함께 검토하므로 모든 아이에게 한 방법이 정답은 아닙니다.",
  "checks": [
    "송곳니와 작은어금니의 머리와 뿌리가 각각 어디에 있는지 표시해 설명받습니다.",
    "완전히 자리를 바꾼 상태인지, 아직 뿌리는 원래 위치에 가까운지 확인합니다.",
    "순서 복원과 현재 순서 유지에서 각 치아에 필요한 이동·형태 변경을 비교합니다.",
    "발치를 제안받았다면 전위 자체 때문인지, 전체 공간과 교합 때문인지 구분해 묻습니다."
  ],
  "choices": [
    {
      "condition": "아직 완전한 전위가 되지 않았고 초기 개입이 적절하다면",
      "option": "발육 단계에 맞춘 유도와 교정 가능성을 전문적으로 평가합니다.",
      "limit": "일찍 발견했다는 이유만으로 모든 아이가 간단히 원래 자리로 돌아오는 것은 아닙니다."
    },
    {
      "condition": "원래 순서로 이동하는 계획을 고려한다면",
      "option": "뿌리 위치와 안전한 이동 경로, 중간 평가 기준을 충분히 설명받습니다.",
      "limit": "치아 순서라는 이점과 치근·잇몸에 대한 위험, 통원 부담을 함께 비교해야 합니다."
    },
    {
      "condition": "바뀐 순서를 유지하는 쪽이 적절하다면",
      "option": "그 위치에서 배열과 맞물림을 정리하고 필요한 형태 조정을 검토합니다.",
      "limit": "아무 치료도 하지 않는다는 뜻은 아니며 모양·기능의 남는 차이를 미리 확인합니다."
    }
  ],
  "unknown": "아이의 웃는 사진만으로 어느 계획이 좋은지 판단할 수 없습니다. 집에서 유치를 빼거나 영구치를 밀어 방향을 바꾸려 하지 마세요. 발치·삭제·수술 여부는 전체 치열을 평가한 뒤 정할 내용입니다.",
  "prepare": [
    "현재 치과 영상과 예전 검진 기록, 상담에서 들은 치아 번호와 진단명",
    "교정으로 가장 해결하고 싶은 불편과 아이가 신경 쓰는 모습",
    "등하교·보호자 근무 일정과 장기 통원에서 실제로 어려운 점"
  ],
  "localHeading": "아산에서 치아 전위 교정 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 아산에서 방문 전 송곳니와 작은어금니 전위 상담임을 알리고 기존 영상 전달과 첫 평가 범위를 문의하세요. 복합 교정이나 관련 수술의 제공 가능 여부는 개별 확인하며, 필요한 전문 진료 의뢰와 장기 관리 장소까지 함께 상의합니다.",
  "related": [
    {
      "title": "어린이 치과 진료를 결정할 때",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "잇몸 속 송곳니의 노출과 교정 견인을 고민한다면",
      "href": "/concerns/impacted-upper-canine-exposure-orthodontic-traction"
    },
    {
      "title": "작은 앞니의 모양과 교정 순서를 고민한다면",
      "href": "/concerns/child-peg-lateral-incisor-composite-orthodontic-sequence"
    }
  ],
  "sources": [
    {
      "title": "Meade·Dreyer, Australian Dental Journal — 치아 전위와 초기 개입의 근거·한계, 2022",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/adj.12931"
    },
    {
      "title": "Pedalino 외, The Angle Orthodontist — 위 송곳니 전위의 치료 선택과 위험: 증례 보고, 2020",
      "href": "https://angle-orthodontist.kglmeridian.com/view/journals/angl/90/6/article-p873.xml"
    }
  ],
  "updated": "2026-12-21",
  "publishedAt": "2026-12-21T09:00:00+09:00"
},
{
  "slug": "chronic-facial-pain-amitriptyline-treatment-choice",
  "title": "얼굴 통증 때문에 항우울제를 받았어요. 우울증이 없어도 먹어야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "만성 안면통과 아미트립틸린 처방",
  "concern": "통증이 마음 탓이라는 뜻인지, 약을 시작해도 될지 혼란스러워요",
  "description": "홍성에서 만성 안면통으로 아미트립틸린을 처방받은 뒤 약의 분류 때문에 망설일 때, 통증 치료 목적과 진단의 차이, 효과·부작용 평가와 통원 계획을 정리합니다.",
  "situation": "홍성에서 오래 이어진 얼굴 통증 때문에 진료를 받고 약을 받아왔습니다. 약봉투를 찾아보니 항우울제라고 적혀 있어, 아프다는 말을 믿지 않은 것인지 마음이 상합니다. 우울증이 없는데 먹어도 되는지, 출근길 운전이나 졸림은 어떻게 할지 몰라 첫 복용부터 망설여집니다.",
  "answer": "아미트립틸린은 항우울제로 분류되지만 일부 만성 통증에도 처방됩니다. 약 이름만으로 우울증 진단이나 통증의 원인을 정할 수는 없습니다. 먼저 실제 약명과 이번 처방 목적을 확인하고, 기대하는 변화·부작용·재평가 시점을 처방자와 정하세요. 모든 얼굴 통증에 같은 약이 맞는 것은 아닙니다.",
  "checks": [
    "현재 진단과 남아 있는 불확실성, 이 약으로 줄이려는 통증을 구분해 듣습니다.",
    "운전·기계 작업과 기존 질환, 복용약·건강보조제를 처방자와 약사에게 알립니다.",
    "효과가 없거나 졸림·입마름이 생길 때 연락할 곳과 약 조정 기준을 확인합니다."
  ],
  "choices": [
    {
      "condition": "검사와 진찰 뒤 만성 통증 조절 목적으로 처방했다면",
      "option": "복용 전 기대하는 이점과 생활상의 위험을 확인하고, 안내받은 계획에 따라 반응을 평가합니다.",
      "limit": "약을 받았다는 사실이 우울증을 확진하거나 통증이 상상이라는 뜻은 아닙니다."
    },
    {
      "condition": "졸림이나 다른 불편이 일과 안전에 영향을 준다면",
      "option": "불편의 시각과 정도를 기록해 처방자에게 조정이나 대안을 상담합니다.",
      "limit": "졸리거나 어지럽고 시야·집중력이 흐려지면 운전이나 기계 조작을 하지 않습니다."
    },
    {
      "condition": "효과가 불분명하거나 약을 그만두고 싶다면",
      "option": "통증과 기능의 변화, 부작용을 함께 비교해 계속할지 변경할지 논의합니다.",
      "limit": "스스로 증량하거나 갑자기 끊지 않습니다. 심각한 이상 증상은 정기 예약을 기다리지 않고 평가받습니다."
    }
  ],
  "unknown": "효과가 나타나는 정도와 적합한 복용 기간은 개인마다 다릅니다. 외국 기관의 용량표를 본인 처방에 적용하지 말고, 약명·제형·용량이 적힌 실제 안내를 기준으로 확인하세요.",
  "prepare": [
    "약봉투와 현재 먹는 모든 처방약·일반약·보충제 목록",
    "복용 전 통증이 방해하던 식사·수면·업무와 복용 후 달라진 점",
    "운전해야 하는 시간, 근무 형태와 재진·처방 갱신이 가능한 일정"
  ],
  "localHeading": "홍성에서 안면통 치료를 이어갈 때",
  "localAdvice": "홍성에서 천안으로 이동한다면 통증 진료와 약 처방을 맡는 기관, 지역 치과에서 확인할 부분을 나누어 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 만성 안면통 전문 평가나 해당 약 처방의 제공 여부는 미리 확인해야 하며, 필요하면 전문기관 연계를 상의합니다.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "엑스레이가 정상인데 어금니가 계속 불편할 때",
      "href": "/concerns/molar-discomfort-normal-xray"
    }
  ],
  "sources": [
    {
      "title": "가이스·세인트토머스 NHS — 얼굴 통증의 아미트립틸린 처방",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/amitriptyline-facial-pain"
    },
    {
      "title": "NHS — 통증·편두통 치료에 쓰는 아미트립틸린",
      "href": "https://www.nhs.uk/medicines/amitriptyline-for-pain/"
    },
    {
      "title": "UCLH 얼굴통증팀 — 지속성 특발성 안면통",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/persistent-idiopathic-facial-pain"
    }
  ],
  "updated": "2026-12-21",
  "publishedAt": "2026-12-21T09:00:00+09:00"
},
{
  "slug": "head-neck-radiotherapy-fluoride-tray-prevention",
  "title": "머리·목 방사선치료는 끝났는데 불소 트레이를 계속 써야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "두경부 방사선치료 뒤 장기 충치 예방",
  "concern": "암 치료가 끝나도 매일 입안 관리를 해야 한다니 지치고, 트레이도 불편해요",
  "description": "예산에서 머리·목 방사선치료 후 불소 트레이를 계속 쓰기 힘들 때, 장기 예방의 이유와 트레이 적합성, 처방 제품의 다른 전달 방법, 영양·통원 부담을 함께 상담할 기준을 정리합니다.",
  "situation": "예산에서 머리·목 방사선치료를 마치고 일상으로 돌아가려는데 치아에 끼우는 불소 트레이는 계속 사용하라고 합니다. 입이 마르고 트레이를 끼면 따갑거나 구역감이 있어 자주 빼게 됩니다. 치료도 끝났는데 언제까지 해야 하는지, 며칠 못 쓴 탓에 치아가 나빠질까 자책하게 됩니다.",
  "answer": "방사선치료가 끝난 시점과 침샘·구강 환경의 회복은 같지 않을 수 있어 충치 예방을 장기간 이어가기도 합니다. 그렇다고 불편한 트레이를 무조건 참으라는 뜻은 아닙니다. 현재 충치 위험과 장치의 맞음, 점막 상태를 다시 보고, 조정하거나 다른 처방 방식으로 예방을 이어갈지 담당팀과 정합니다.",
  "checks": [
    "방사선 조사 부위와 현재 입마름·새 충치 등 장기 예방을 권한 근거를 확인합니다.",
    "트레이를 넣을 때 닿는 통증인지, 제품을 넣고 따가운지, 구역감이나 삼킴의 어려움인지 구분합니다.",
    "트레이·치약·겔·가글의 역할과 하루 관리 계획을 하나의 서면 안내로 받습니다."
  ],
  "choices": [
    {
      "condition": "충치 위험이 높고 트레이를 편하게 사용할 수 있다면",
      "option": "현재 처방의 목적과 사용법을 확인하며 검진에서 새 충치와 관리 상태를 함께 평가합니다.",
      "limit": "예방을 하고 있다는 사실이 모든 충치나 이후 치과 치료를 막는 보장은 아닙니다."
    },
    {
      "condition": "트레이가 아프거나 구역감 때문에 지속하기 어렵다면",
      "option": "장치와 제품을 가져가 적합성과 점막을 확인하고, 조정·재제작 또는 다른 전달 방식을 상담합니다.",
      "limit": "집에서 잘라 맞추거나 다른 장치에 제품을 넣어 대신 쓰지 않습니다."
    },
    {
      "condition": "입마름이 덜해져 예방을 줄이고 싶다면",
      "option": "남은 치아와 침샘 기능, 충치 변화와 생활 조건을 다시 평가해 계획을 조정할지 결정합니다.",
      "limit": "치료 종료나 건조감 개선만으로 처방 제품과 정기검진을 스스로 끝내지는 않습니다."
    }
  ],
  "unknown": "불소 제품의 농도·양·착용 시간·빈도와 사용할 기간은 본인의 치료 및 위험 평가에 맞춰야 합니다. 해외 병원의 서로 다른 안내를 섞어 하나의 방법으로 적용하지 않습니다. 트레이가 아닌 방식도 본인에게 충분한 예방이 되는지 확인해야 합니다.",
  "prepare": [
    "암 치료기관·시기와 방사선 부위 등 알고 있는 치료 기록",
    "현재 쓰는 트레이, 제품 용기 또는 사진과 받은 사용 안내",
    "끼우기 어려운 순간·식사 및 영양보충 계획·이동 가능한 진료 일정"
  ],
  "localHeading": "예산에서 장기 구강 관리를 이어가려면",
  "localAdvice": "예산에서 통원한다면 암 치료병원의 추적과 지역 치과의 검진·예방 관리를 어떻게 나눌지 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 방사선치료 이력과 트레이의 불편을 예약 때 알리고, 해당 장치의 조정·제작이나 전문기관 연계가 가능한지 먼저 확인하세요.",
  "related": [
    {
      "title": "구강내과 진료 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "머리·목 방사선치료 후 발치를 상담할 때",
      "href": "/concerns/tooth-extraction-years-after-head-neck-radiotherapy"
    },
    {
      "title": "처방받은 고불소치약 사용 시 주의사항",
      "href": "/blog/prescription-high-fluoride-toothpaste-precautions"
    }
  ],
  "sources": [
    {
      "title": "리즈 NHS · 암 치료 중과 치료 후 구강 관리",
      "href": "https://www.leedsth.nhs.uk/patients/resources/oral-care-advice-for-patients-having-cancer-treatment/"
    },
    {
      "title": "케임브리지대학병원 NHS · 두경부 방사선치료와 치과 예방 계획",
      "href": "https://www.cuh.nhs.uk/patient-information/dental-assessment-for-patients-having-radiotherapy-for-head-and-neck-cancer/"
    },
    {
      "title": "미국 국립암연구소 · 암 치료의 구강 합병증 환자 안내",
      "href": "https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat/oral-complications-pdq"
    }
  ],
  "updated": "2026-12-21",
  "publishedAt": "2026-12-21T09:00:00+09:00"
},
{
  "slug": "child-early-primary-tooth-loss-hypophosphatasia-evaluation",
  "title": "아직 빠질 때가 아닌 젖니가 흔들려요. 붙잡아 둘 치료보다 다른 검사가 먼저인가요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "소아치과",
  "concern": "충치나 다친 기억이 없는 어린아이의 젖니가 일찍 흔들려, 치아를 살릴 방법과 전신질환 검사 필요 사이에서 막막한 마음",
  "description": "설명되지 않는 조기 유치 탈락에서 치과 검사와 저인산효소증 등 추가 평가를 구분하고, 흔들리는 치아와 남은 치아의 관리 계획을 묻는 방법을 정리합니다.",
  "situation": "당진에서 아이의 젖니가 흔들리는 것을 봤습니다. 아직 이를 갈 나이가 아닌 것 같고 크게 부딪힌 기억도 없습니다. 치아를 고정하면 될 줄 알았는데 소아과 검사도 생각해 보자는 말을 들으니, 작은 치아 문제 뒤에 큰 병이 숨어 있을까 겁이 납니다.",
  "answer": "이른 유치 흔들림만으로 희귀질환을 진단할 수는 없습니다. 교환 시기·외상·충치·잇몸 상태를 먼저 확인하고, 설명되지 않는 조기 탈락이나 다른 단서가 있으면 치과와 소아 진료를 연결해 원인을 평가합니다. 원인 검사와 지금 치아의 불편을 돌보는 계획은 함께 진행할 수 있습니다.",
  "checks": [
    "어느 치아가 언제부터 흔들렸고 다른 유치에도 변화가 있는지 확인합니다.",
    "충치·외상·염증과 치아 교환 상태로 현재 소견을 설명할 수 있는지 묻습니다.",
    "추가 검사를 제안한 구체적 단서와 의뢰할 진료과를 확인합니다.",
    "현재 치아의 유지 가능성과 먹기 불편한 정도를 별도로 평가받습니다."
  ],
  "choices": [
    {
      "condition": "치과 검사로 흔들림의 원인을 설명할 수 있을 때",
      "option": "확인된 원인에 맞는 치료나 관찰 계획을 세웁니다.",
      "limit": "어리다는 이유만으로 희귀질환 검사가 모두 필요한 것은 아닙니다."
    },
    {
      "condition": "교환 시기에 맞지 않는 탈락이 충분히 설명되지 않을 때",
      "option": "치과 소견과 성장·전신 병력을 공유해 소아 진료의 추가 평가를 받습니다.",
      "limit": "의뢰는 진단 확정이 아니며 검사 순서와 범위는 담당 의료진이 정합니다."
    },
    {
      "condition": "흔들리는 치아를 유지하기 어려울 때",
      "option": "해당 치아의 처리와 이후 씹기·공간·정기 관찰 계획을 함께 설명받습니다.",
      "limit": "고정하거나 남겨 두는 것이 언제나 아이에게 유리한 것은 아닙니다."
    }
  ],
  "unknown": "사진이나 빠진 치아 모양만으로 저인산효소증 여부, 남은 유치의 예후, 영구치 상태를 판단할 수 없습니다. 혈액검사 한 수치만 보고 부모가 진단을 결정하는 것도 피해야 합니다.",
  "prepare": [
    "치아별로 흔들림·탈락을 알아챈 날짜와 이미 찍어 둔 사진을 준비합니다.",
    "과거 치과 영상, 성장 기록과 기존 혈액검사 결과가 있으면 가져갑니다.",
    "복용 약·영양제와 가족의 비슷한 치아 문제를 의료진에게 알립니다.",
    "아이의 식사·잠·등원에서 실제로 어려운 점을 적어 둡니다."
  ],
  "localHeading": "당진에서 조기 유치 탈락의 원인 평가를 준비한다면",
  "localAdvice": "당진에서 천안 불당동으로 이동하기 전에는 치과에서 확인할 범위와 소아 진료 의뢰가 필요한 조건을 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며, 희귀질환 검사나 전문 치료를 모두 제공한다고 전제하지 않습니다. 기존 자료 공유 방법과 가까운 곳에서 이어갈 진료를 함께 확인하면 좋습니다.",
  "related": [
    {
      "title": "아이와 보호자의 걱정을 함께 살피는 소아치과 안내",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "유치가 일찍 빠졌을 때 공간유지장치 고민",
      "href": "/concerns/child-early-baby-molar-loss-space-maintainer"
    },
    {
      "title": "아이 소아치과 진료 안내",
      "href": "/treatments/pediatric"
    }
  ],
  "sources": [
    {
      "title": "독일 관련 학회 S3 지침 요약 — 희귀 치아질환의 진단과 관리(2026)",
      "href": "https://link.springer.com/article/10.1007/s00784-026-07142-w"
    },
    {
      "title": "Baroncelli 등 — 소아 저인산효소증의 다학제 진단 전문가 의견(2024, 2023 온라인 공개)",
      "href": "https://link.springer.com/article/10.1007/s40618-023-02199-w"
    },
    {
      "title": "미국치과의사협회 — 저인산효소증과 X연관 저인산혈증의 구강 소견",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/hypophosphatasia"
    }
  ],
  "updated": "2026-12-22",
  "publishedAt": "2026-12-22T09:00:00+09:00"
},
{
  "slug": "child-xlh-dental-abscess-without-caries",
  "title": "저인산혈증이 있는 아이, 충치가 없다는데 왜 잇몸에 고름이 잡힐까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "소아치과",
  "concern": "X연관 저인산혈증 치료를 받고 있는데도 겉보기 멀쩡한 치아에 감염이 생겨, 약이 듣지 않는 것인지 치아를 빼야 하는지 걱정되는 상황",
  "description": "X연관 저인산혈증을 진단받은 아이의 충치 없는 치아 감염에서 급한 진료, 치수 상태와 보존 가능성, 전신 치료와 치과 관리의 역할을 구분합니다.",
  "situation": "서산에서 X연관 저인산혈증으로 진료받는 아이를 돌보고 있습니다. 약과 주사 일정도 챙기고 양치도 도왔는데 잇몸에 고름 같은 것이 생겼습니다. 충치가 눈에 띄지 않는다는 말을 들으니 무엇을 놓친 건지, 몸의 치료가 잘못되고 있는 건지 막막합니다.",
  "answer": "X연관 저인산혈증에서는 겉으로 충치가 없어 보여도 치아 내부 조직의 특성과 관련된 감염이 생길 수 있습니다. 고름이나 붓기가 보이면 정기 진료일까지 기다리지 말고 치과에 신속히 연락해 평가받으세요. 전신 치료의 조정 여부와 현재 치아의 감염 치료는 담당 진료팀이 정보를 공유하면서 각각 판단해야 합니다.",
  "checks": [
    "현재 고름·붓기·통증의 원인이 어느 치아와 연결되는지 확인합니다.",
    "유치인지 영구치인지, 치수와 뿌리 주변이 어떤 상태인지 설명받습니다.",
    "발열·얼굴 붓기·삼키기나 호흡의 어려움이 있는지 먼저 알립니다.",
    "XLH 치료 이력과 최근 검사 결과를 치과와 기존 소아 진료팀이 공유하도록 준비합니다."
  ],
  "choices": [
    {
      "condition": "국소적인 고름이나 치아 감염이 의심될 때",
      "option": "겉보기 충치 유무와 별개로 신속히 치과 평가를 받아 필요한 치료를 정합니다.",
      "limit": "정기 검진이나 전신질환 예약일까지 기다리는 것으로 대신하지 않습니다."
    },
    {
      "condition": "치아를 보존할 수 있는 조건일 때",
      "option": "치수·뿌리 상태와 성장 단계를 고려한 보존 치료를 상담합니다.",
      "limit": "질환명만으로 모든 치아의 치료법이나 성공을 보장할 수 없습니다."
    },
    {
      "condition": "보존이 어렵거나 다른 처치가 필요한 때",
      "option": "그 판단의 근거와 이후 기능·공간 관리까지 함께 설명받습니다.",
      "limit": "감염이 생겼다고 모든 치아를 미리 치료하거나 뽑는다는 뜻은 아닙니다."
    }
  ],
  "unknown": "잇몸 사진만으로 치수 감염 여부나 원인 치아를 확정할 수 없고, 치아 감염 한 번으로 전신 치료의 효과를 판단할 수도 없습니다. 이 글은 XLH가 이미 진단된 아이를 위한 설명이며 일반적인 잇몸 뾰루지에서 XLH를 추정하는 안내가 아닙니다.",
  "prepare": [
    "진단명, 전신질환 담당 진료기관과 현재 처방 목록을 정리합니다.",
    "과거 치아 감염의 위치·치료 기록과 영상이 있으면 가져갑니다.",
    "붓기나 고름을 처음 본 시점과 식사·잠에서의 변화를 적습니다.",
    "갑자기 증상이 생길 때 연락할 치과와 기존 진료팀의 연락 방법을 확인합니다."
  ],
  "localHeading": "서산에서 XLH 아이의 치과 진료를 연결한다면",
  "localAdvice": "서산에서 천안 불당동으로 이동할 계획이라면 기존 소아 진료 기록을 전달할 방법과 치과에서 가능한 평가 범위를 먼저 확인하세요. 서울비디치과의 실제 진료 장소는 천안 불당동이며 XLH 전문 진료 제공을 약속하지 않습니다. 급한 감염은 먼 예약일까지 미루지 않도록 현재 증상으로 진료 시점을 안내받으세요.",
  "related": [
    {
      "title": "성장과 전신 상태를 함께 살피는 소아치과 안내",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "아이 유치의 치수 치료를 설명받는 방법",
      "href": "/concerns/child-baby-molar-pulpotomy-or-pulpectomy"
    },
    {
      "title": "통증 없는 잇몸 뾰루지를 그냥 두어도 될까요?",
      "href": "/concerns/gum-pimple-keeps-coming-back-without-pain"
    }
  ],
  "sources": [
    {
      "title": "국제 전문가 작업반 — 소아 X연관 저인산혈증 임상진료지침(2025), 치과 합병증",
      "href": "https://static.aeped.es/2025_IWG_Pediatric_Guidelines_final_ac106217d8.pdf"
    },
    {
      "title": "미국소아내분비학회 — 2025 XLH 소아 진료지침 안내",
      "href": "https://pedsendo.org/clinical-resource/x-linked-hypophosphatemia-management-in-children-an-international-working-group-clinical-practice-guideline/"
    },
    {
      "title": "독일 관련 학회 S3 지침 요약 — 희귀 치아질환의 진단과 관리(2026)",
      "href": "https://link.springer.com/article/10.1007/s00784-026-07142-w"
    },
    {
      "title": "NHS — 치성 농양의 증상·긴급 진료·치료(2026 검토)",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-22",
  "publishedAt": "2026-12-22T09:00:00+09:00"
},
{
  "slug": "heart-valve-surgery-dental-clearance-treatment-order",
  "title": "심장 판막 수술 전 치과 확인서를 받으라는데, 안 아픈 치아도 빼야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "심장 판막 수술 전 치과 평가",
  "concern": "수술을 미루는 것도, 급히 치아를 잃는 것도 두려워요",
  "description": "천안에서 심장 판막 수술 전 치과 평가를 준비할 때, 통증 없는 치아의 감염원 확인과 보존·발치 판단, 심장 수술팀과 치료 순서를 조율할 질문을 정리합니다.",
  "situation": "천안에서 심장 판막 수술을 준비하며 치과 소견을 받아 오라는 안내를 받았습니다. 평소 아프지 않던 치아까지 치료해야 할 수 있다니, 수술 날짜를 지키려면 빨리 뽑는 수밖에 없는지 막막합니다.",
  "answer": "수술 전 치과 평가는 감염원이 될 수 있는 치아·잇몸 문제와 우선 치료할 부분을 확인하는 과정입니다. 통증이 없다고 검사를 생략하지도, 판막 수술을 앞뒀다는 이유만으로 치아를 일괄 발치하지도 않습니다. 치아를 보존할 가능성, 필요한 처치와 확인 시간, 심장 수술의 시급성을 두 진료팀이 연결해 판단해야 합니다.",
  "checks": [
    "수술명·예정일·심장 수술팀이 요청한 치과 평가 항목을 확인합니다.",
    "각 치아에서 확인한 문제와 아직 판단이 남은 부분을 나눠 설명받습니다.",
    "치과 처치 뒤 무엇을 확인하고 누구에게 소견을 전달해야 하는지 정합니다."
  ],
  "choices": [
    {
      "condition": "치료할 감염원이 확인되고 치아 보존을 검토할 수 있다면",
      "option": "보존 치료의 내용과 마무리·재평가 계획을 심장 수술 일정과 함께 상의합니다.",
      "limit": "치아를 남긴다는 말만으로 수술 전 준비가 모두 끝난 것은 아닙니다."
    },
    {
      "condition": "보존이 어렵거나 발치를 권유받았다면",
      "option": "해당 치아의 근거, 대안과 한계, 처치 뒤 확인할 상태를 설명받습니다.",
      "limit": "시간이 촉박하다는 이유만으로 본인이 먼저 발치나 수술 연기를 결정하지 않습니다."
    },
    {
      "condition": "심장 수술이 긴급하거나 치과 치료 시간이 부족하다면",
      "option": "수술팀에 현재 치과 소견을 바로 전달하고 평가·처치 순서를 조율합니다.",
      "limit": "인터넷의 대기 기간을 맞추려고 필요한 심장 치료를 임의로 늦추지 않습니다."
    }
  ],
  "unknown": "검사 전에는 발치할 치아 수, 치료 완료 시점, 심장 수술 진행 여부를 확정할 수 없습니다. 치과 소견은 심장 수술의 무위험 보증이나 최종 허가를 뜻하지 않습니다.",
  "prepare": [
    "수술 안내문·치과 평가 요청서와 담당팀 연락 방법",
    "현재 약 목록·알레르기·최근 치과 영상이나 치료 기록",
    "치아를 남기고 싶은 이유와 가능한 방문일, 수술 전 자료 제출 기한"
  ],
  "localHeading": "천안에서 치과와 수술 병원을 오가야 한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 천안에 거주하더라도 수술 병원이 다른 지역이면 방문 조율이 필요합니다. 요청한 소견서 형식과 제출처를 먼저 확인하고 검사·치료·경과 확인이 각각 필요한지 문의하세요. 당일 서류 발급이나 수술 전 모든 처치 완료를 미리 약속할 수는 없습니다.",
  "related": [
    {
      "title": "신경치료를 앞두고 확인할 점",
      "href": "/guide/root-canal"
    },
    {
      "title": "재신경치료와 임플란트를 비교할 때",
      "href": "/guide/compare/re-root-canal-vs-implant"
    },
    {
      "title": "판막 수술 후 치과 처치 전 항생제가 궁금할 때",
      "href": "/concerns/heart-valve-antibiotics-before-dental-scaling"
    }
  ],
  "sources": [
    {
      "title": "Guy's and St Thomas' NHS · 판막 수술 전 치과 평가와 우선 치료, 2026년 10월",
      "href": "https://www.guysandstthomas.nhs.uk/health-information/infective-endocarditis/avoiding-infective-endocarditis"
    },
    {
      "title": "유럽심장학회 ESC · 2023 감염성 심내막염 지침 3.3.3·3.4",
      "href": "https://academic.oup.com/eurheartj/article/44/39/3948/7243107"
    },
    {
      "title": "NHS · 감염된 치아의 신경치료와 치료 과정, 2025년 10월",
      "href": "https://www.nhs.uk/tests-and-treatments/root-canal-treatment/"
    }
  ],
  "updated": "2026-12-22",
  "publishedAt": "2026-12-22T09:00:00+09:00"
},
{
  "slug": "methotrexate-new-mouth-ulcers-medication-review",
  "title": "메토트렉세이트를 쓰는데 입안이 헐었어요. 구내염 약만 바르면 될까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "메토트렉세이트와 새 구강 궤양",
  "concern": "잘 듣던 약을 바꿔야 할까 봐, 부작용을 말하는 것부터 망설여져요",
  "description": "아산에서 메토트렉세이트 치료 중 새 구강 궤양이 생겼을 때, 바르는 약으로 버티기 전에 처방팀에 알릴 증상과 다음 투약 확인, 혈액검사와 치과 평가의 역할을 정리합니다.",
  "situation": "아산에서 류마티스관절염이나 건선 때문에 메토트렉세이트를 쓰고 있습니다. 입안이 여러 군데 헐어 식사가 불편한데 피곤해서 생긴 구내염인지 약과 관련된 변화인지 모르겠습니다. 약을 쉬면 원래 병이 다시 나빠질까 봐 말하기도 두렵습니다.",
  "answer": "메토트렉세이트 사용 중 새로 생긴 구강 궤양은 처방 의료진에게 신속히 알려 약 안전성 평가가 필요한지 확인해야 합니다. 심한 궤양에는 긴급한 혈액검사가 필요할 수 있습니다. 다음 투약을 평소대로 진행해도 되는지 먼저 확인하고, 치과에서는 상처를 자극하는 치아·보철 등 구강 원인도 함께 평가받으세요.",
  "checks": [
    "궤양이 시작된 날짜·위치·식사와 물 마시기에 미치는 영향을 정리합니다.",
    "발열·인후통·이유 없는 멍이나 출혈·새 숨참 등 동반 변화를 먼저 알립니다.",
    "정확한 제품명·마지막 투약일·다음 예정일과 최근 추가한 약을 확인합니다."
  ],
  "choices": [
    {
      "condition": "입안이 새로 헐었고 다음 투약이 다가온다면",
      "option": "처방팀에 증상을 알리고 진료·검사와 투약 보류 여부를 신속히 안내받습니다.",
      "limit": "구내염 연고로 통증만 줄인 채 평소 일정대로 투약해도 된다고 판단하지 않습니다."
    },
    {
      "condition": "심한 궤양이나 전신 이상이 함께 있다면",
      "option": "일반 치과 예약을 기다리지 말고 즉시 의료진과 연결해 긴급 평가를 받습니다.",
      "limit": "호흡곤란 등 응급 증상은 가까운 응급실이나 119 도움을 우선합니다."
    },
    {
      "condition": "날카로운 치아·틀니가 닿는 곳도 불편하다면",
      "option": "약물 관련 확인과 함께 치과에서 국소 자극 및 다른 점막 문제를 평가받습니다.",
      "limit": "자극 원인이 보인다는 이유로 처방팀에 새 증상을 알리는 일을 생략하지 않습니다."
    }
  ],
  "unknown": "입안 사진이나 약 복용 사실만으로 약물 독성, 감염, 일반 구내염을 구분할 수 없습니다. 메토트렉세이트 중단·재개와 엽산 조정, 검사 종류는 개인 상태를 아는 의료진의 판단이 필요합니다.",
  "prepare": [
    "약 봉투·처방전·주사 제품명과 실제 투약 날짜 기록",
    "최근 검사 결과와 추가한 처방약·약국약·영양제 목록",
    "궤양 변화와 동반 증상, 처방팀에 이미 받은 지시 내용"
  ],
  "localHeading": "아산에서 입안 증상 때문에 진료를 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 아산에서 방문을 계획하더라도 약물 이상반응이 의심되면 처방팀 연락과 필요한 의학적 평가를 먼저 연결하세요. 치과 예약에 맞추려고 평가를 미루지 말고, 진료 후 소견을 처방팀에 어떻게 전달할지 문의해 이동 부담을 줄이는 계획을 상의할 수 있습니다.",
  "related": [
    {
      "title": "구강내과 진료에서 살펴보는 문제",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "류마티스 약을 쓰며 발치를 준비하는 경우",
      "href": "/concerns/rheumatoid-arthritis-medicines-dental-extraction-plan"
    }
  ],
  "sources": [
    {
      "title": "영국피부과학회 BAD · 메토트렉세이트의 구강 궤양·검사·상담 안내",
      "href": "https://www.bad.org.uk/pils/methotrexate"
    },
    {
      "title": "NHS · 메토트렉세이트의 투약 안전성과 중대한 이상반응, 2026년 11월",
      "href": "https://www.nhs.uk/medicines/methotrexate/"
    },
    {
      "title": "NHS SPS · 저용량 메토트렉세이트 상호작용, 2026년 12월 21일",
      "href": "https://sps.nhs.uk/articles/managing-interactions-with-methotrexate/"
    },
    {
      "title": "NHS · 구강 궤양의 원인과 진료가 필요한 변화",
      "href": "https://www.nhs.uk/conditions/mouth-ulcers/"
    }
  ],
  "updated": "2026-12-22",
  "publishedAt": "2026-12-22T09:00:00+09:00"
},
{
  "slug": "childhood-cancer-survivor-orthodontic-planning",
  "title": "어릴 때 항암치료를 받은 아이, 치아교정을 시작해도 될까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "소아암 치료 이후 치아교정 계획",
  "concern": "다시 치료를 시작해도 될지, 아이의 바람을 막는 것은 아닐지 걱정돼요",
  "description": "홍성에서 소아암 치료를 마친 아이의 치아교정을 고민할 때, 치료 이력과 치아 발달·뿌리 상태를 확인하고 종양 진료팀과 시작 시기·치료 목표를 함께 정리하는 노트입니다.",
  "situation": "홍성에서 소아암 치료를 마친 아이를 돌보고 있습니다. 아이가 겹친 앞니를 교정하고 싶다고 하는데, 예전 항암치료가 치아 뿌리에 영향을 줬을까 걱정됩니다. 다시 오래 치료받게 하는 것도 미안하고, 안 된다고만 말해 아이의 바람을 꺾고 싶지도 않습니다.",
  "answer": "소아암 치료 이력만으로 교정을 일괄 허용하거나 금지하지 않습니다. 당시 나이와 치료 내용, 현재 전신 상태, 치아의 발달과 뿌리 형태를 확인하고 종양 진료팀과 교정 진료팀이 시작 시기와 가능한 목표를 의논해야 합니다. 상담을 받는 것과 바로 장치를 붙이는 것은 구분할 수 있습니다.",
  "checks": [
    "치료를 받은 나이와 종료 시기, 항암·두경부 방사선·이식 여부를 기록으로 확인합니다.",
    "현재 복용 약과 추적 진료 내용을 교정팀이 검토할 수 있게 연결합니다.",
    "치아 수와 크기, 뿌리 상태를 보고 원하는 이동에 어떤 제한이 있는지 묻습니다."
  ],
  "choices": [
    {
      "condition": "전신 상태와 치아 조건을 확인할 자료가 아직 부족하다면",
      "option": "장치 선택보다 필요한 치료 요약과 영상 자료를 모아 공동 평가부터 준비합니다.",
      "limit": "치료 종료 확인서 한 장을 교정의 모든 위험이 없다는 증명으로 여기지 않습니다."
    },
    {
      "condition": "치아 발달이나 뿌리 상태에 주의할 점이 있다면",
      "option": "이동 범위와 목표를 조정하는 계획, 관찰 또는 시작을 미루는 계획을 비교합니다.",
      "limit": "모든 아이에게 같은 장치나 같은 속도, 완성 모습을 적용할 수는 없습니다."
    },
    {
      "condition": "시작 가능하다는 평가를 받았다면",
      "option": "중간 점검과 목표 변경 기준, 이후 유지관리를 설명받고 아이의 의사를 확인합니다.",
      "limit": "가능하다는 말이 일반적인 교정과 위험·기간이 모두 같다는 뜻은 아닙니다."
    }
  ],
  "unknown": "아이의 현재 치아와 치료 기록을 보지 않고 시작 가능한 날짜나 최종 배열을 정할 수 없습니다. 과거 항암치료를 받았다는 사실만으로 지금 보이는 치아 차이의 원인도 확정하지 않습니다.",
  "prepare": [
    "종양 진료팀의 치료 요약과 현재 약 목록, 연락 가능한 창구",
    "이전 치과 영상과 검진 기록, 아이가 가장 바꾸고 싶은 점",
    "학교·추적 진료 일정과 방문 부담, 검사나 장치에서 두려운 점"
  ],
  "localHeading": "홍성에서 소아암 치료 이후 교정 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 홍성에서 이동하기 전 소아암 치료 이력을 알리고 기록 검토와 교정 상담이 가능한 범위, 전문기관 협진·의뢰 필요성을 문의하세요. 이 글은 해당 특수 진료를 이곳에서 제공한다고 확인한 안내가 아닙니다.",
  "related": [
    {
      "title": "치아교정의 목표와 한계부터 살펴보기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 계획을 정하기 전의 질문",
      "href": "/guide/regret/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "미국소아치과학회(AAPD) · 면역억제·두경부 방사선치료를 받은 소아의 치과 관리, 2026 개정",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_immuno-26.pdf"
    },
    {
      "title": "미국 국립암연구소(NCI) · 암 치료의 구강 합병증, 소아의 치아 성장·발달",
      "href": "https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat/oral-complications-pdq"
    },
    {
      "title": "영국교정학회(BOS) · 교정치료 동의와 선택지 설명, 2025",
      "href": "https://bos.org.uk/wp-content/uploads/2025/05/CONSENT-IN-ORTHODONTICS-MAY-2025.pdf"
    }
  ],
  "updated": "2026-12-23",
  "publishedAt": "2026-12-23T09:00:00+09:00"
},
{
  "slug": "orthodontic-acceleration-surgery-piezocision-decision",
  "title": "교정 기간을 줄이려고 잇몸뼈에 수술을 하자는데, 꼭 받아야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "교정 기간 단축을 위한 추가 수술 선택",
  "concern": "빨리 끝내고 싶지만 멀쩡한 잇몸에 수술까지 해야 할지 망설여요",
  "description": "예산에서 교정 기간을 줄이기 위한 피질골 절개·피에조시전 등 추가 수술을 제안받았을 때, 일부 치아 이동 속도와 전체 치료 기간을 구분하고 수술 부담·대안·관찰 한계를 질문하는 노트입니다.",
  "situation": "예산에서 치아교정을 상담받다가 잇몸과 치아 주변 뼈에 작은 수술을 하면 더 빨리 진행할 수 있다는 설명을 들었습니다. 장치를 오래 끼고 싶지는 않지만, 기간을 줄이려고 수술까지 받는 것이 필요한지 마음이 정해지지 않습니다.",
  "answer": "교정 가속용 수술은 추가로 고려하는 처치이며 모든 교정에 필수인 것은 아닙니다. 일부 연구에서 초기 치아 이동이나 배열 단계가 빨라졌지만, 그 결과를 내 전체 교정 기간과 방문 횟수의 같은 비율 감소로 바꿔 말할 수는 없습니다. 제안된 술식과 목표, 수술 없이 하는 계획, 부담과 불확실성을 함께 비교해야 합니다.",
  "checks": [
    "제안받은 수술의 정확한 이름과 범위, 교정 가속 외에 다른 목적이 있는지 확인합니다.",
    "빨라진다는 설명이 앞니 배열 한 단계인지 전체 치료 종료까지인지 구분합니다.",
    "현재 치아·뿌리·잇몸 조건에서의 이득과 위험, 수술 뒤 확인 방문을 질문합니다."
  ],
  "choices": [
    {
      "condition": "기간 단축만을 위해 추가 수술을 제안받았다면",
      "option": "같은 교정 목표로 수술을 하지 않는 계획과 예상 차이를 비교합니다.",
      "limit": "수술을 거절하면 교정 자체가 불가능하다고 미리 가정하지 않습니다."
    },
    {
      "condition": "뼈이식이나 다른 치료 목적도 함께 설명받았다면",
      "option": "각 처치가 무엇을 해결하려는지 나누어 교정팀과 수술팀에 확인합니다.",
      "limit": "다른 목적이 포함된 수술 결과를 단순한 가속 수술 연구와 같다고 보지 않습니다."
    },
    {
      "condition": "이득과 부담을 이해한 뒤 수술을 선택한다면",
      "option": "회복 중 관리와 조절 방문, 예상대로 진행되지 않을 때의 재평가 계획을 확인합니다.",
      "limit": "추가 수술이 예정된 완료일이나 부작용 없는 결과를 보장하지는 않습니다."
    }
  ],
  "unknown": "구강 상태와 전체 교정 계획을 확인하기 전에는 수술의 적합성이나 줄일 수 있는 기간을 정할 수 없습니다. 논문의 평균값이 자신의 종료 날짜가 되지 않으며, 단기 관찰에서 큰 문제가 없었다는 결과로 장기 위험을 모두 배제할 수도 없습니다.",
  "prepare": [
    "수술 이름이 적힌 설명서와 기본 교정 계획, 예상 일정",
    "치주 치료·치아 외상 이력과 복용 약 목록",
    "끝내고 싶은 시점과 그 이유, 수술 및 추가 방문에서 가장 걱정되는 점"
  ],
  "localHeading": "예산에서 교정과 추가 수술 상담을 함께 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 예산에서 방문하기 전 교정 가속용 수술을 제안받았다고 알리고 상담 가능한 범위와 전문기관 의뢰 필요성을 문의하세요. 이 글은 특정 가속 수술의 시행이나 당일 처치를 약속하는 안내가 아닙니다.",
  "related": [
    {
      "title": "치아교정 계획과 관리 부담 살펴보기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "교정 전 목표와 대안을 비교하는 가이드",
      "href": "/guide/regret/orthodontics"
    }
  ],
  "sources": [
    {
      "title": "Sultana 등 · 피에조시전과 일반 교정의 배열 단계 비교 무작위시험, Scientific Reports 2022",
      "href": "https://www.nature.com/articles/s41598-022-09851-0"
    },
    {
      "title": "Cochrane Oral Health · 교정 가속을 위한 추가 수술 근거 검토, 2015",
      "href": "https://www.cochrane.org/evidence/CD010572_surgical-procedures-accelerating-orthodontic-treatment"
    },
    {
      "title": "Toledano-Serrabona 등 · 교정 가속 수술 무작위시험 메타분석, 2026 공개 초록",
      "href": "https://pubmed.ncbi.nlm.nih.gov/43044880/"
    },
    {
      "title": "영국교정학회(BOS) · 교정치료 동의와 선택지 설명, 2025",
      "href": "https://bos.org.uk/wp-content/uploads/2025/05/CONSENT-IN-ORTHODONTICS-MAY-2025.pdf"
    }
  ],
  "updated": "2026-12-23",
  "publishedAt": "2026-12-23T09:00:00+09:00"
},
{
  "slug": "sinus-lift-membrane-tear-stopped-procedure",
  "title": "상악동 거상술 중 막이 찢어져 수술을 멈췄대요. 다시 시도해도 될까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "상악동 막 천공 후 재치료 상담",
  "concern": "다시 수술받기는 무섭고, 여기서 포기하기도 막막해요",
  "description": "당진에서 상악동 거상술이 막 천공으로 중단된 뒤, 당시 처치 기록과 회복 상태, 재시도와 다른 보철 계획을 비교하며 확인할 질문을 정리합니다.",
  "situation": "당진에서 윗어금니 임플란트를 준비하다 상악동 안쪽 막이 찢어져 수술을 멈췄다는 설명을 들었습니다. 다시 하면 괜찮다는 말에도 같은 일을 겪을까 두렵고, 기다리는 동안 치아와 일정이 어떻게 되는지 알고 싶습니다.",
  "answer": "막 천공이 생긴 뒤 수복하거나 회복을 위해 수술을 중단하는 경우가 있습니다. 중단했다는 사실만으로 임플란트 전체가 불가능해졌다고 단정하지 않습니다. 어느 단계에서 무엇을 했는지, 현재 회복 평가와 재시도 조건이 무엇인지 확인하고 같은 수술을 다시 할 계획과 다른 보철 방법을 비교합니다.",
  "checks": [
    "막이 손상된 위치와 당시 수복·봉합 등 실제 처치 내용을 확인합니다.",
    "뼈이식재와 임플란트가 들어갔는지, 지금 남아 있는 치료 단계가 무엇인지 구분합니다.",
    "다음 방문이 회복 확인인지 재수술인지, 계획을 바꿀 소견이 무엇인지 묻습니다."
  ],
  "choices": [
    {
      "condition": "회복을 확인한 뒤 같은 수술을 다시 권한다면",
      "option": "이번에는 어떤 조건을 확인하고 어떤 순서로 진행할지 설명받습니다.",
      "limit": "달력상 시간이 지났다는 이유만으로 재시도 가능성과 결과가 보장되지는 않습니다."
    },
    {
      "condition": "코 증상이나 수술 부위 문제가 남아 있다면",
      "option": "증상의 경과를 알리고 추가 평가와 진료 연계가 필요한지 먼저 확인합니다.",
      "limit": "재수술 날짜를 지키기 위해 불편을 숨기거나 약을 임의로 늘리지 않습니다."
    },
    {
      "condition": "추가 수술 부담을 감당하기 어렵다면",
      "option": "현재 치아·뼈 조건에서 상악동 수술을 피하는 보철 계획도 함께 상담합니다.",
      "limit": "다른 방법 역시 적용 조건과 씹기·관리의 한계가 있어 간단하다고 미리 정할 수 없습니다."
    }
  ],
  "unknown": "수술 기록과 현재 진찰 없이 중단 이유의 적절성, 다시 할 날짜, 필요한 처치와 추가 비용을 확정할 수 없습니다. 천공이라는 사건만으로 특정인의 잘못이나 전체 치료의 실패를 판정하지 않습니다.",
  "prepare": [
    "수술 날짜·부위와 수술 기록, 사용한 이식재·임플란트 정보가 있다면 그 자료",
    "수술 전후 영상, 처방 내역과 통증·부기·코 증상의 변화",
    "다시 수술받을 때 가장 걱정되는 점과 방문·휴가·식사에서 어려운 조건"
  ],
  "localHeading": "당진에서 재수술 상담을 오가기 전에",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 당진에서 방문한다면 첫 상담에 기존 수술 자료가 필요한지, 회복 확인과 보철 상담을 함께 할 수 있는지 문의하세요. 재수술이나 전문 진료 연계가 필요한지는 평가 후 정하며, 특정 재수술의 제공 여부나 당일 진행을 미리 약속하지 않습니다.",
  "related": [
    {
      "title": "임플란트 치료 단계와 관리",
      "href": "/guide/implant"
    },
    {
      "title": "임플란트 선택에서 후회를 줄일 질문",
      "href": "/guide/regret/implant"
    },
    {
      "title": "짧은 임플란트와 뼈이식을 비교한다면",
      "href": "/concerns/short-dental-implant-or-bone-graft-choice"
    }
  ],
  "sources": [
    {
      "title": "Cambridge University Hospitals NHS · 상악동 거상술의 막 천공, 중단과 회복·대안",
      "href": "https://www.cuh.nhs.uk/patient-information/sinus-lift-procedures/"
    },
    {
      "title": "미국치주학회 AAP · 상악동 거상술의 목적과 단계별 치료",
      "href": "https://www.perio.org/for-patients/periodontal-treatments-and-procedures/dental-implant-procedures/sinus-augmentation/"
    },
    {
      "title": "NHS · 심한 출혈과 호흡곤란의 응급 진료 기준",
      "href": "https://www.nhs.uk/nhs-services/dentists/how-to-find-an-nhs-dentist-in-an-emergency/"
    }
  ],
  "updated": "2026-12-23",
  "publishedAt": "2026-12-23T09:00:00+09:00"
},
{
  "slug": "actinic-cheilitis-lip-treatment-choice",
  "title": "아랫입술이 햇빛 때문에 변했다는데, 연고로 치료할까요, 표면을 제거해야 할까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "광선구순염 치료 방법 선택",
  "concern": "입술을 치료해야 한다니 말하고 먹는 모습까지 달라질까 걱정돼요",
  "description": "서산에서 광선구순염 진단을 받은 뒤 바르는 치료와 표면 제거 등을 고민할 때, 병변 범위·조직 결과·식사와 말하기 부담·치료 반응 확인을 연결할 질문을 정리합니다.",
  "situation": "서산에서 아랫입술이 자꾸 거칠어져 진료를 받았고 광선구순염이라는 설명을 들었습니다. 연고와 입술 표면을 제거하는 방법이 있다는 말에, 덜 힘든 치료를 고르다가 필요한 치료를 놓치지는 않을지 고민됩니다.",
  "answer": "광선구순염의 치료는 입술 변화의 범위와 조직검사 결과, 전신 상태와 환자분의 바람을 함께 보고 정합니다. 바르는 약과 수술·레이저·광역학치료는 목적과 평가 방법, 근거의 범위가 같지 않습니다. 먼저 진단과 치료할 범위를 확인한 뒤 회복 중 식사·말하기 부담과 반응을 확인할 계획까지 비교합니다.",
  "checks": [
    "광선구순염이라는 진단을 어떻게 확인했으며 조직검사 결과가 있는지 묻습니다.",
    "입술 일부와 넓은 붉은 입술 영역 중 어디를 치료할 계획인지 확인합니다.",
    "치료 중 연락 기준과 치료 뒤 효과를 평가할 방법·담당자를 정합니다."
  ],
  "choices": [
    {
      "condition": "약을 바르는 치료를 제안받았다면",
      "option": "내 입술에 그 약을 선택하는 근거와 사용 지시, 재평가 계획을 설명받습니다.",
      "limit": "일반 피부의 각화증 치료 정보를 그대로 적용하거나 남은 연고를 골라 쓰지 않습니다."
    },
    {
      "condition": "넓은 범위의 표면 제거를 권유받았다면",
      "option": "제거할 부위와 조직검사 계획, 기능·외관·회복에 미칠 영향을 함께 듣습니다.",
      "limit": "넓게 제거할수록 무조건 안전하다거나 한 번으로 추적이 끝난다고 판단하지 않습니다."
    },
    {
      "condition": "치료 후 남은 거친 부분이나 새로운 변화가 있다면",
      "option": "이전 병리 결과와 치료 기록을 갖고 반응 평가를 받습니다.",
      "limit": "겉보기에 조금 부드러워졌다는 이유만으로 병변이 모두 해결됐다고 정하지 않습니다."
    }
  ],
  "unknown": "겉모습이나 사진만으로 개인의 암 위험, 가장 알맞은 치료와 회복 기간을 정할 수 없습니다. 해외 지침에 나온 약물·시술이 국내에서 같은 조건으로 허가되거나 모든 기관에서 제공된다는 뜻은 아닙니다.",
  "prepare": [
    "진단명·조직검사 날짜와 결과지, 입술 치료 기록",
    "현재 바르는 약·립 제품·복용약과 면역 관련 질환·치료 정보",
    "야외 활동, 말이 많은 업무, 식사와 이동에서 어려운 조건"
  ],
  "localHeading": "서산에서 입술 치료와 추적 진료를 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 서산에서 방문하기 전 입술 병변의 평가 범위와 필요한 자료를 문의하세요. 피부과·구강내과·구강악안면외과 등 전문 진료 연계가 필요할 수 있으며, 특정 광선구순염 약물이나 레이저·수술의 제공을 미리 약속하지 않습니다.",
  "related": [
    {
      "title": "구강내과에서 상담할 수 있는 고민",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입안 조직검사를 권유받아 불안할 때",
      "href": "/concerns/oral-biopsy-recommended-cancer-fear"
    },
    {
      "title": "입꼬리가 반복해서 갈라지는 경우",
      "href": "/concerns/cracked-mouth-corners-keeps-returning"
    }
  ],
  "sources": [
    {
      "title": "독일 S3 지침 · 광선구순염 치료 전 확인과 치료별 권고, 2023 개정 요약",
      "href": "https://onlinelibrary.wiley.com/doi/10.1111/ddg.15231"
    },
    {
      "title": "독일 종양학 지침 프로그램 · 광선구순염 치료, 장문 2.0 제6장",
      "href": "https://www.leitlinienprogramm-onkologie.de/fileadmin/user_upload/Downloads/Leitlinien/Aktinische_Keratosen_und_PEK/Version_2/GGPO_AK_and_SCC_Longversion_2.0.pdf"
    },
    {
      "title": "미국피부과학회 AAD · 입술의 자외선 보호와 지속되는 변화의 평가",
      "href": "https://www.aad.org/public/everyday-care/skin-care-basics/dry/heal-dry-chapped-lips"
    }
  ],
  "updated": "2026-12-23",
  "publishedAt": "2026-12-23T09:00:00+09:00"
},
{
  "slug": "oral-epithelial-dysplasia-excision-or-surveillance",
  "title": "입안 조직검사에서 이형성증이래요. 암은 아니라는데 잘라내야 할까요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "구강 상피이형성증의 절제와 관찰 선택",
  "concern": "암이 아니라니 안심하다가도, 수술을 미루면 늦을까 봐 두려워요",
  "description": "천안에서 구강 상피이형성증 진단 후 절제와 관찰을 고민할 때, 병리 등급과 병변 범위, 수술의 목적·한계, 결과 설명과 추적 계획을 확인하는 노트입니다.",
  "situation": "천안에서 입안의 하얀 부위를 조직검사한 뒤 상피이형성증이라는 결과를 받았습니다. 암은 아니라는데 제거 수술 이야기가 나와 당황스럽습니다. 혀나 볼을 잘라 말하고 먹는 데 불편해질까 걱정되고, 지켜보기로 했다가 치료할 때를 놓칠까 봐 결정하기 어렵습니다.",
  "answer": "상피이형성증은 조직의 세포 변화에 대한 진단으로, 그 자체가 암이라는 뜻은 아닙니다. 병리 등급과 현재 병변, 개인 상황에 맞춰 절제 또는 적극적인 관찰을 논의합니다. 경도라는 이유만으로 관찰을 확정하거나 제거하면 앞으로의 위험이 사라진다고 단정하지 않습니다.",
  "checks": [
    "병리 결과의 정확한 진단과 등급, 검사한 위치·범위를 확인합니다.",
    "관찰 또는 절제를 권하는 이유가 현재 병변과 어떤 관련이 있는지 묻습니다.",
    "수술 뒤 확인할 결과와 추적 일정, 예약 전에 연락할 변화를 정리합니다."
  ],
  "choices": [
    {
      "condition": "전문 진료팀이 관찰이 적절하다고 평가했다면",
      "option": "다음 진찰 날짜와 재검사를 고려할 변화, 담당 연락처를 정합니다.",
      "limit": "아프지 않을 때 집에서만 지켜보며 추적을 중단하는 계획은 아닙니다."
    },
    {
      "condition": "등급과 임상 소견을 고려해 절제를 권했다면",
      "option": "제거 범위와 방법, 회복 부담 및 이후 조직검사·추적을 설명받습니다.",
      "limit": "제거가 이후의 재발이나 암 발생 가능성을 없애는 보장은 아닙니다."
    },
    {
      "condition": "진단 설명이나 치료 범위를 이해하기 어렵다면",
      "option": "병리 보고서와 병변 기록을 갖고 구강내과·구강악안면외과의 평가를 요청합니다.",
      "limit": "다른 의견을 듣는 동안 예정된 진료를 임의로 끊지 않고 일정부터 상의합니다."
    }
  ],
  "unknown": "병리 보고서와 입안 상태를 확인하지 않고 개인의 암 발생 확률이나 안전하게 미룰 수 있는 기간을 계산할 수 없습니다. 사진의 색, 통증의 유무만으로 이형성 등급을 판단하지 않습니다.",
  "prepare": [
    "조직검사 날짜·부위가 적힌 병리 보고서와 의뢰서",
    "이전 병변 사진이나 진료 기록, 현재 약과 전신질환 목록",
    "말하기·식사·회복에서 걱정되는 점과 추적 방문이 어려운 사정"
  ],
  "localHeading": "천안에서 이형성증 결과와 다음 계획을 정리한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 방문 전에 조직검사에서 이형성증이 확인됐다고 알리고 자료 검토·상담 범위와 전문기관 의뢰 필요성을 문의하세요. 이 글은 이형성증 절제 수술이나 병리 재판독을 이곳에서 제공한다는 안내가 아닙니다.",
  "related": [
    {
      "title": "입안 불편과 구강내과 진료를 준비하는 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "백반증 검사 뒤 추적 관찰을 설명받았다면",
      "href": "/concerns/oral-leukoplakia-biopsy-follow-up-worry"
    }
  ],
  "sources": [
    {
      "title": "영국·아일랜드구강내과학회(BISOM) · Oral Epithelial Dysplasia, 2019, NHS 공개본",
      "href": "https://www.somersetft.nhs.uk/oral-and-maxillofacial-surgery/wp-content/uploads/sites/221/2025/08/BISOM-Oral-Epithelial-Dysplasia.pdf"
    },
    {
      "title": "미국 국립암연구소(NCI) · 구강 상피이형성증의 정의",
      "href": "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/oral-epithelial-dysplasia"
    },
    {
      "title": "캐나다암협회 · 구강의 전암성 상태, 진단과 치료, 2025 검토",
      "href": "https://cancer.ca/en/cancer-information/cancer-types/oral/what-is-oral-cancer/precancerous-conditions"
    }
  ],
  "updated": "2026-12-24",
  "publishedAt": "2026-12-24T10:03:52+09:00"
},
{
  "slug": "adult-missing-molar-orthodontic-space-closure",
  "title": "빠진 어금니 자리를 교정으로 닫자는데, 임플란트를 안 해도 될까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "성인 어금니 결손 공간의 교정 폐쇄 선택",
  "concern": "내 치아로 메우면 좋겠지만, 오래 교정하고도 빈틈이 남을까 걱정돼요",
  "description": "아산에서 빠진 어금니 자리를 교정으로 닫는 계획을 제안받았을 때, 남은 치아·뼈·물림 조건과 보철을 위한 공간 정돈, 치료 부담·중간 재평가를 비교하는 노트입니다.",
  "situation": "아산에서 어금니 결손 치료를 알아보고 있습니다. 임플란트를 생각했는데 뒤쪽 치아를 앞으로 옮겨 빈자리를 닫는 교정도 가능하다는 설명을 들었습니다. 수술을 피할 수 있다니 반갑지만 다른 치아까지 움직여야 한다는 점과 긴 과정이 망설여집니다.",
  "answer": "어금니 결손 공간을 교정으로 닫는 방법은 일부 상황에서 검토할 수 있지만 누구에게나 임플란트를 대신하는 계획은 아닙니다. 필요한 이동과 남은 치아·치주조직, 공간과 맞물림을 평가하고, 공간을 닫는 계획과 보철을 위해 치아 위치를 정돈하는 계획을 비교해야 합니다.",
  "checks": [
    "어느 치아를 어느 방향으로 움직이며 최종적으로 어떤 물림을 만들려는지 확인합니다.",
    "빠진 자리의 뼈·잇몸과 이동할 치아의 상태, 반대편 치아와의 접촉을 평가받습니다.",
    "완전히 닫기 어려울 때의 재평가와 이후 보철 가능성을 시작 전에 질문합니다."
  ],
  "choices": [
    {
      "condition": "전체 물림과 남은 치아 조건에서 공간 폐쇄를 검토할 수 있다면",
      "option": "필요한 이동 범위와 장치, 점검 및 완료 후 유지 계획을 비교합니다.",
      "limit": "수술을 피한다는 장점만으로 치료가 더 짧고 간단하다고 단정하지 않습니다."
    },
    {
      "condition": "큰 공간 이동보다 보철을 위한 정돈이 적절하다면",
      "option": "기울어진 치아를 바로 세우는 등 준비 교정과 최종 보철을 하나의 계획으로 듣습니다.",
      "limit": "교정을 먼저 한다는 말이 최종 보철 선택까지 이미 확정됐다는 뜻은 아닙니다."
    },
    {
      "condition": "잇몸이나 다른 치아에 먼저 다룰 문제가 있다면",
      "option": "현재 질환의 관리와 결손 부위의 최종 복원을 단계별로 상의합니다.",
      "limit": "교정 가능성을 알아보는 동안 통증이나 염증을 그대로 두라는 뜻은 아닙니다."
    }
  ],
  "unknown": "직접 평가하기 전에는 공간이 모두 닫힐지, 사랑니를 활용할 수 있을지, 얼마나 걸릴지 정할 수 없습니다. 소수 증례에서 가능했다는 결과를 개인의 성공률이나 치료 기간으로 바꾸지 않습니다.",
  "prepare": [
    "발치 시기와 이유, 이전 영상 및 잇몸 치료 기록",
    "현재 보철물과 치료 중인 치아, 복용 약 정보",
    "수술·장치 노출·방문·비용 중 가장 부담되는 항목과 원하는 목표"
  ],
  "localHeading": "아산에서 어금니 결손과 교정을 함께 상담한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 아산에서 이동하기 전 성인 어금니 결손의 교정 공간 폐쇄를 상담하려는 목적과 기존 자료를 알리고, 평가 가능한 범위 및 교정·보철 협진 필요성을 문의하세요. 특정 방식의 시행이나 완전 폐쇄를 약속하는 안내는 아닙니다.",
  "related": [
    {
      "title": "치아교정의 목표와 과정 살펴보기",
      "href": "/guide/orthodontics"
    },
    {
      "title": "임플란트 계획과 관리 비교하기",
      "href": "/guide/implant"
    },
    {
      "title": "빈자리로 옆 치아가 기울어진 경우",
      "href": "/concerns/teeth-shifted-after-missing-molar-space"
    }
  ],
  "sources": [
    {
      "title": "Ratanasereeprasert 등 · Molar space closure: To do or not to do?, APOS Trends in Orthodontics, 2022 증례 3례",
      "href": "https://apospublications.com/molar-space-closure-to-do-or-not-to-do/"
    },
    {
      "title": "영국교정학회(BOS) · 성인 교정 안내, 목표·선택·위험 설명",
      "href": "https://archive.bos.org.uk/Portals/0/Public/docs/General%20Guidance/BOSSpecialistLeaflet.pdf"
    },
    {
      "title": "영국치주학회(BSP) · 임플란트와 치아 상실 후 선택지·장기관리",
      "href": "https://www.bsperio.org.uk/patients/patient-faqs-dental-implants"
    }
  ],
  "updated": "2026-12-24",
  "publishedAt": "2026-12-24T10:03:52+09:00"
},
{
  "slug": "ameloblastoma-jaw-resection-reconstruction-decision",
  "title": "턱뼈 혹이 양성인데 턱뼈까지 잘라야 하나요? 법랑모세포종 수술이 두려워요.",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "법랑모세포종 절제 범위와 재건 결정",
  "concern": "암은 아니라는데 수술 범위가 커서 설명을 받아들이기 어려워요",
  "description": "홍성에서 법랑모세포종 진단 뒤 턱뼈 절제와 재건을 권유받았다면, 양성의 의미와 조직·영상 결과, 작은 수술의 가능 조건, 치아·감각·식사 회복과 장기 추적을 나누어 질문하세요.",
  "situation": "홍성에서 턱의 부기를 검사한 뒤 법랑모세포종이라는 설명을 들었습니다. 양성이라 안도했는데 턱뼈 일부와 치아를 함께 제거하고 재건할 수 있다고 합니다. 지금도 먹고 말할 수 있는데 큰 수술을 받아야 하는지 혼란스럽습니다.",
  "answer": "법랑모세포종은 대개 양성이지만 주변 턱뼈를 손상시킬 수 있습니다. 조직 유형과 영상 범위에 따라 절제 방법을 비교하고, 남길 뼈·치아·신경과 재건·재활 계획을 구강악안면외과 전문팀에 함께 설명받으세요.",
  "checks": [
    "조직의 진단·유형과 영상에서 본 범위를 구분합니다.",
    "제거할 뼈, 남길 치아·신경을 그림으로 확인합니다.",
    "덜 넓은 수술의 가능 조건과 재발·재건 부담을 비교합니다."
  ],
  "choices": [
    {
      "condition": "뼈를 더 보존하는 수술이 실제 후보라면",
      "option": "내 종양의 유형과 범위에서 그 방법을 고려하는 이유, 추적과 추가 수술 가능성을 설명받습니다.",
      "limit": "작게 제거한다는 말만으로 기능 보존이나 재발 위험을 확정할 수 없습니다."
    },
    {
      "condition": "턱뼈 일부를 포함한 절제를 권유받았다면",
      "option": "제거 범위를 정한 근거와 턱의 연결성, 재건·치아 회복 계획을 함께 검토합니다.",
      "limit": "큰 수술을 권했다는 사실만으로 암이나 과잉치료를 판단하지 않습니다."
    },
    {
      "condition": "설명이 이해되지 않아 두 번째 의견을 원한다면",
      "option": "조직 결과와 영상, 제안받은 수술 계획을 준비해 전문 진료기관에 상담합니다.",
      "limit": "의견을 듣는 동안에도 기존 담당팀과 평가 일정 및 새 변화의 연락 기준을 유지합니다."
    }
  ],
  "unknown": "양성이라는 단어나 영상 한 장으로 절제 범위·재발 가능성·회복 기간을 정할 수 없습니다. 재건도 원래 기능과 모습으로의 완전한 회복을 보장하지 않습니다.",
  "prepare": [
    "조직검사 결과지와 검사 날짜, 기존 CT·엑스레이 등 영상 및 판독 자료",
    "제안받은 절제·재건 계획과 전신질환·복용약 정보",
    "식사·말하기·직장 업무·돌봄에서 우선 해결해야 할 문제"
  ],
  "localHeading": "홍성에서 종양 수술의 다음 설명을 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 홍성에서 방문 전 자료 확인과 일반 치과 평가의 범위를 문의하세요. 종양 절제·재건은 구강악안면외과 전문기관에서 평가할 사안이며, 당원에서 해당 수술을 제공한다는 뜻은 아닙니다.",
  "related": [
    {
      "title": "구강내과 상담과 전문 진료 연결을 이해하기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입안 조직검사를 권유받아 불안할 때",
      "href": "/concerns/oral-biopsy-recommended-cancer-fear"
    },
    {
      "title": "엑스레이에서 턱뼈 물혹을 처음 발견했을 때",
      "href": "/concerns/jaw-cyst-found-on-xray-without-pain"
    }
  ],
  "sources": [
    {
      "title": "미국 국립암연구소 NCI · Ameloblastoma 정의",
      "href": "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/ameloblastoma"
    },
    {
      "title": "영국 구강악안면외과학회 BAOMS · 2024 안내서, 68쪽 법랑모세포종",
      "href": "https://www.baoms.org.uk/_userfiles/pages/files/professionals/careers_in_omfs/dental_students_book.pdf"
    },
    {
      "title": "Mayo Clinic · 법랑모세포종의 진단, 절제·재건과 추적 진료",
      "href": "https://www.mayoclinic.org/diseases-conditions/ameloblastoma/diagnosis-treatment/drc-20449426"
    },
    {
      "title": "Mayo Clinic · 법랑모세포종의 유형과 경과",
      "href": "https://www.mayoclinic.org/diseases-conditions/ameloblastoma/symptoms-causes/syc-20351278"
    }
  ],
  "updated": "2026-12-24",
  "publishedAt": "2026-12-24T10:03:52+09:00"
},
{
  "slug": "hereditary-angioedema-dental-extraction-prevention-plan",
  "title": "유전성 혈관부종이 있는데 이를 빼야 해요. 붓기를 막는 약을 미리 써야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "유전성 혈관부종 환자의 발치 전 예방 계획",
  "concern": "치아를 치료하다 입이나 목이 부을까 봐 예약하기도 두려워요",
  "description": "예산에서 유전성 혈관부종 진단 후 발치를 준비할 때, 담당 전문팀과 단기예방의 필요성·발작 치료약·진료 장소·귀가 후 응급계획을 연결할 질문을 정리합니다.",
  "situation": "예산에서 유전성 혈관부종으로 진료를 받고 있으며 치과에서 발치가 필요하다는 설명을 들었습니다. 전에 심하게 부었던 기억 때문에 치아 치료도 미루고 있습니다. 평소 약으로 안정적이어도 예방약을 더 써야 하는지, 치과에서 대처할 수 있을지 걱정됩니다.",
  "answer": "발치가 HAE 발작을 유발할 수 있어 질환 담당팀과 치과의 사전 계획이 필요합니다. 단기예방은 조절 상태와 처치 위험에 맞춰 정하며, 예방 후에도 발작 치료와 응급 대응을 준비합니다. 약을 임의로 바꾸지 않습니다.",
  "checks": [
    "진단 유형·담당 전문팀·현재 치료를 미리 알립니다.",
    "발치·마취 계획과 예방 필요성, 시행 장소를 확인합니다.",
    "발작 치료약 접근과 귀가 후 응급계획을 점검합니다."
  ],
  "choices": [
    {
      "condition": "발치를 앞두고 예방 계획이 아직 없다면",
      "option": "치과의 처치 계획을 질환 담당팀에 전달해 단기예방과 진료 환경을 함께 정합니다.",
      "limit": "일반적인 발치 안내만 받거나 당일 접수에서 병명을 처음 말하는 것으로 준비가 끝나지는 않습니다."
    },
    {
      "condition": "장기예방 치료로 잘 조절되는 상태라면",
      "option": "현재 치료 반응과 예정 처치의 위험을 보고 추가 단기예방이 필요한지 개별적으로 상담합니다.",
      "limit": "최근 발작이 없다는 이유로 자동 생략하거나 모든 경우에 무조건 추가하지 않습니다."
    },
    {
      "condition": "시술 전 예방을 받기로 했다면",
      "option": "누가 언제 시행하고 발작이 생기면 어떻게 치료할지, 진료 일정 변경 시 누구에게 연락할지 확인합니다.",
      "limit": "예방은 발작 가능성을 완전히 없애는 보장이 아니며 개인별 발작 치료 계획을 대체하지 않습니다."
    }
  ],
  "unknown": "개인의 예방약·용량·시점은 담당팀이 정합니다. 해외 지침의 약물·급여·접근 조건은 국내와 다를 수 있습니다.",
  "prepare": [
    "진단명·담당팀 연락처와 응급 안내문·환자 카드",
    "현재 약 목록, 최근 발작과 치과 처치 후 부종 이력",
    "발치·마취 계획과 이동·동행·귀가 후 도움받을 조건"
  ],
  "localHeading": "예산에서 발치 전 협진을 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 예산에서 방문 전 HAE 진단을 알려 진료 범위를 확인하세요. 이 안내는 당원의 HAE 예방약·전문 응급처치 제공을 뜻하지 않으며, 약물·관찰·기도 대응을 갖춘 전문기관 진료가 필요할 수 있습니다.",
  "related": [
    {
      "title": "치과 응급 상황의 진료 연결을 이해하기",
      "href": "/guide/inside-out/emergency"
    },
    {
      "title": "진정치료를 고민할 때 비교할 점",
      "href": "/guide/compare/sedation-vs-normal"
    },
    {
      "title": "치과 국소마취 뒤 두근거림이 있었던 경우",
      "href": "/concerns/heart-racing-after-dental-local-anesthetic"
    }
  ],
  "sources": [
    {
      "title": "세계알레르기기구 WAO · 2025 HAE 지침(2026 발행), 급성 발작과 단기예방",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13184495/"
    },
    {
      "title": "NHS · 혈관부종의 응급 증상과 진료 안내, 2026년 8월 검토",
      "href": "https://www.nhs.uk/conditions/angioedema/"
    }
  ],
  "updated": "2026-12-24",
  "publishedAt": "2026-12-24T10:03:52+09:00"
},
{
  "slug": "odontogenic-sinusitis-dental-ent-treatment-order",
  "title": "한쪽 축농증이 치아 때문이라는데, 치아 치료와 코 수술 중 무엇을 먼저 해야 하나요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "치성 상악동염 확인 뒤 치과·이비인후과 치료 순서",
  "concern": "이를 살리고 싶은데 코 수술까지 받아야 할까 봐 막막해요",
  "description": "당진에서 치성 상악동염을 설명받은 뒤 치아 원인치료와 이비인후과 수술의 순서를 고민할 때, 보존 가능성·코 증상 부담·진료 간 인계와 재평가 계획을 함께 확인하는 노트입니다.",
  "situation": "당진에서 한쪽 코의 냄새와 막힘 때문에 치료를 받다가 윗어금니가 원인일 수 있다는 말을 들었습니다. 치과에서는 치아 치료를, 이비인후과에서는 코 수술을 이야기합니다. 이를 먼저 치료하면 수술을 피할 수 있을지, 반대 순서로 하면 시간을 낭비하는 것은 아닐지 걱정됩니다.",
  "answer": "치성 상악동염에서는 치아 쪽 원인과 코·상악동 쪽 상태를 함께 치료 계획에 넣습니다. 어느 쪽을 먼저 할지는 치아 보존 가능성과 상악동 질환의 부담 등을 고려해 정하며, 모두에게 적용되는 한 가지 순서는 확립돼 있지 않습니다. 두 진료팀이 각각 맡을 일과 다음 평가 시점을 연결하는 것이 중요합니다.",
  "checks": [
    "원인 치아가 확인된 것인지 아직 의심 단계인지, 해당 치아와 근거를 확인합니다.",
    "치아를 보존하기 어려운 이유와 코 수술을 권하는 이유를 구분해 듣습니다.",
    "첫 치료 뒤 누가 언제 어떤 변화를 확인하며 다음 처치를 정할지 묻습니다."
  ],
  "choices": [
    {
      "condition": "치아 보존이 가능하고 코 수술을 바로 하지 않는 계획이라면",
      "option": "치아 원인치료와 코 상태를 다시 볼 일정을 한 계획으로 확인합니다.",
      "limit": "치아 치료만으로 모든 코 증상이 사라진다고 미리 약속할 수는 없습니다."
    },
    {
      "condition": "코 쪽 상태 때문에 이비인후과 치료를 먼저 권한다면",
      "option": "먼저 할 치료의 목적과 이어질 치아 치료를 두 진료팀에 함께 확인합니다.",
      "limit": "코 증상이 편해졌다는 이유로 확인된 치아 원인치료를 빠뜨리지 않습니다."
    },
    {
      "condition": "발치가 필요하다는 설명을 이해하기 어렵다면",
      "option": "영상과 진료 기록을 토대로 보존 가능성에 대한 추가 설명이나 전문 평가를 요청합니다.",
      "limit": "추가 상담 중에도 필요한 처치와 연락 일정이 끊기지 않도록 상의합니다."
    }
  ],
  "unknown": "한쪽 코의 냄새나 영상의 하얀 부분만으로 원인 치아와 수술 필요성을 결정할 수 없습니다. 치아와 코의 진찰을 연결해야 하며, 눈 주위 부종·시력 변화 또는 숨쉬기·삼키기 어려움은 예약을 기다릴 상황이 아닙니다.",
  "prepare": [
    "코와 치아의 영상·판독 결과, 의뢰서와 이전 치료 기록",
    "치아 치료 날짜, 약 복용 중 변화와 증상이 다시 나타난 시점",
    "각 진료과의 예약 날짜와 휴가·이동에서 조정이 필요한 사정"
  ],
  "localHeading": "당진에서 두 진료과의 일정을 연결한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 당진에서 방문하기 전에 치성 상악동염을 설명받았다고 알리고, 치아 자료 검토와 진료 범위 및 이비인후과·전문기관 의뢰 필요성을 문의하세요. 필요한 두 진료가 같은 날 가능한지는 각 기관에 별도로 확인해야 합니다.",
  "related": [
    {
      "title": "치아를 보존하는 신경치료를 알아본다면",
      "href": "/guide/root-canal"
    },
    {
      "title": "감기 뒤 윗어금니가 아픈데 원인을 아직 모른다면",
      "href": "/concerns/upper-molars-hurt-after-cold-sinus-or-tooth"
    }
  ],
  "sources": [
    {
      "title": "Lin·Wang 등 · 치성 상악동염 다학제 치료 전문가 합의문, 2024",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10834456/"
    },
    {
      "title": "미국근관치료학회(AAE), Roderick W. Tataryn · 근관치료 기원의 상악동염, 2018",
      "href": "https://www.aae.org/specialty/maxillary-sinusitis-of-endodontic-origin/"
    },
    {
      "title": "NHS · 치성 농양과 응급 증상, 2026 검토",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-25",
  "publishedAt": "2026-12-25T09:00:00+09:00"
},
{
  "slug": "child-dentinogenesis-imperfecta-protective-treatment",
  "title": "아이 이가 회갈색이고 잘 닳아요. 상아질형성부전이라는데 뼈 검사도 받아야 하나요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "상아질형성부전의 치아 보호와 뼈·유전 평가",
  "concern": "치아 색 때문에 갔는데 유전과 뼈 이야기까지 나와 겁이 나요",
  "description": "서산에서 아이의 회갈색 치아와 빠른 마모로 상아질형성부전을 설명받았을 때, 상아질·법랑질의 차이, 뼈·유전 평가의 목적과 통증이 없어도 필요한 보호 계획을 정리하는 노트입니다.",
  "situation": "서산에서 아이의 회갈색 치아가 잘 닳는 것 같아 치과에 갔다가 상아질형성부전이라는 설명을 들었습니다. 씹을 때 아프다는 말은 없는데 이를 씌우는 치료를 권하고 뼈나 유전에 대한 상담도 이야기합니다. 치아 문제인 줄 알았는데 몸 전체가 약한 것은 아닌지, 가족에게서 물려준 것인지 걱정됩니다.",
  "answer": "상아질형성부전은 치아의 상아질 형성과 관련된 질환으로, 색 변화와 마모·파절이 나타날 수 있습니다. 뼈 질환인 골형성부전과 함께 나타나는 유형도 있지만 그렇지 않은 유형도 있어 치아 색만으로 뼈 질환을 진단하지 않습니다. 현재 손상과 진행을 확인해 필요한 치아 보호와 추가 평가의 목적을 나누어 설명받으세요.",
  "checks": [
    "진단이 확정됐는지, 어떤 치아의 상아질 변화와 마모를 근거로 했는지 확인합니다.",
    "뼈·유전 평가를 제안한 이유와 그 결과가 진료 계획에 미칠 의미를 묻습니다.",
    "아프지 않은 치아도 무엇을 관찰하고 어떤 경우 보호 처치를 할지 확인합니다."
  ],
  "choices": [
    {
      "condition": "치아가 빠르게 닳거나 깨지는 변화가 확인됐다면",
      "option": "우선 보호할 치아와 처치 목적, 이후 점검 계획을 설명받습니다.",
      "limit": "색이 진한 치아를 모두 같은 방식으로 치료한다고 미리 정하지 않습니다."
    },
    {
      "condition": "골형성부전 또는 유전 관련 진료를 권했다면",
      "option": "의뢰 이유와 확인하려는 문제, 필요한 자료 및 담당 기관을 묻습니다.",
      "limit": "의뢰서를 받았다는 사실만으로 뼈 질환이 확정됐다고 해석하지 않습니다."
    },
    {
      "condition": "지금은 경과를 보자는 설명을 들었다면",
      "option": "어떤 변화가 생기면 먼저 연락할지, 다음 점검에서 무엇을 비교할지 정합니다.",
      "limit": "통증이 없다는 이유만으로 정기 확인을 끝내는 것은 아닙니다."
    }
  ],
  "unknown": "아이의 사진이나 치아 색만으로 상아질형성부전의 유형과 골형성부전 동반 여부를 판단할 수 없습니다. 필요한 검사의 종류와 가족 평가 범위는 개인의 진찰·병력에 따라 설명받아야 합니다.",
  "prepare": [
    "치아 변화가 처음 보인 시점, 이전 치과 사진·방사선 자료와 진단서",
    "아이와 가족에게 알려진 치아·뼈 질환, 아이의 골절·치료 병력과 복용 약",
    "씹기와 식사에서 달라진 점, 아이가 직접 말한 불편과 상담에서 묻고 싶은 점"
  ],
  "localHeading": "서산에서 치아 진료와 추가 평가를 준비한다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 서산에서 방문하기 전에 아이가 상아질형성부전을 설명받았다고 알리고, 진료 가능 범위와 소아치과·유전 또는 관련 전문기관 의뢰 필요성을 문의하세요. 이곳에서 유전자 검사나 뼈 질환 전문 진료를 제공한다는 안내는 아닙니다.",
  "related": [
    {
      "title": "아이의 치과 진료와 보호자 상담을 준비하는 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "법랑질형성부전의 단계적 수복을 설명받았다면",
      "href": "/concerns/child-amelogenesis-imperfecta-staged-restoration"
    }
  ],
  "sources": [
    {
      "title": "미국 국립의학도서관 MedlinePlus Genetics · Dentinogenesis imperfecta",
      "href": "https://medlineplus.gov/genetics/condition/dentinogenesis-imperfecta/"
    },
    {
      "title": "OI Foundation · 골형성부전 환자의 치과 관리, DI 및 OI와 DI 동반 시 관리 절",
      "href": "https://oif.org/dental-care-for-people-with-osteogenesis-imperfecta/"
    },
    {
      "title": "국제소아치과학회(IAPD) · Dental Anomalies 합의 권고, 2021, 상아질형성부전 절",
      "href": "https://iapdworld.org/wp-content/uploads/2020/12/06_Dental-Anomalies.pdf"
    }
  ],
  "updated": "2026-12-25",
  "publishedAt": "2026-12-25T09:00:00+09:00"
},
{
  "slug": "condylar-hyperplasia-active-growth-surgery-timing",
  "title": "성인인데 한쪽 턱이 계속 자란대요. 과두 과성장 수술은 언제 받아야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "과두 과성장의 활동성 평가와 수술 시기",
  "concern": "기다리면 더 틀어지고, 서둘러 수술하면 다시 자랄까 두려워요",
  "description": "천안에서 성인 과두 과성장 진단을 받았다면 얼굴 비대칭의 진행, 골 활성 검사 해석, 과두 수술과 턱교정의 서로 다른 목표, 재평가와 회복 계획을 나누어 상담하세요.",
  "situation": "천안에서 한쪽 턱이 예전보다 길어지고 치아 맞물림도 달라져 검사를 받았습니다. 턱관절의 과두가 계속 자라는 것 같다고 하는데, 활동성 검사 결과가 명확하지 않다고 합니다. 지금 수술해야 할지 기다려야 할지 결정하기 어렵습니다.",
  "answer": "과두 과성장의 치료는 활동성뿐 아니라 변형의 정도, 관절 기능과 환자분의 필요를 함께 보고 정합니다. 성장을 다루는 수술과 이미 생긴 턱·치아 배열을 바로잡는 치료의 목적을 구분해 설명받고, 불확실한 검사 결과를 다음에 어떻게 확인할지 정하세요.",
  "checks": [
    "활동성 판단의 근거와 아직 불확실한 부분을 구분합니다.",
    "과두 수술·턱교정 수술·치아교정의 목적을 따로 듣습니다.",
    "재평가 날짜와 회복·이동 계획을 구체적으로 정합니다."
  ],
  "choices": [
    {
      "condition": "진행 중인 성장으로 평가받았다면",
      "option": "현재 자료에서 성장이 계속된다고 판단한 근거와 수술이 해결하려는 문제를 확인합니다.",
      "limit": "활동성이라는 한 단어로 수술 종류와 날짜가 자동으로 정해지는 것은 아닙니다."
    },
    {
      "condition": "검사 해석이 불확실하다면",
      "option": "추가로 비교할 자료와 재평가 시점, 그때까지의 변화 기록 방법을 담당팀과 정합니다.",
      "limit": "검사 수치만 검색해 스스로 수술하거나 기다릴 기준을 정하지 않습니다."
    },
    {
      "condition": "성장이 멈췄다는 설명을 들었다면",
      "option": "남은 비대칭·맞물림·관절 불편 중 무엇을 개선할지 우선순위를 이야기합니다.",
      "limit": "성장이 멈췄다는 설명이 모든 치료가 필요 없다는 뜻은 아닙니다."
    }
  ],
  "unknown": "사진이나 핵의학 검사 수치만으로 활동성과 수술 시기를 확정할 수 없습니다. 이 글은 개인의 수술 필요성이나 결과, 대기 가능한 기간을 판단하지 않습니다.",
  "prepare": [
    "날짜가 있는 기존 얼굴 사진과 치과 기록, 영상·판독 자료",
    "검사 이름과 결과지, 제안받은 수술·교정 계획",
    "씹기·통증·말하기·외모와 직장 생활에서 가장 불편한 점"
  ],
  "localHeading": "천안에서 과두 과성장 상담을 준비한다면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 방문 전 일반 치과 평가와 자료 확인 범위를 문의하세요. 과두 과성장의 활동성·수술은 구강악안면외과 전문팀에서 평가할 사안이며, 이 글이 당원의 해당 수술 제공을 의미하지는 않습니다.",
  "related": [
    {
      "title": "구강내과 상담과 전문 진료 연결 이해하기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "얼굴 비대칭에서 치아교정과 턱 수술을 나누어 생각하기",
      "href": "/concerns/jaw-asymmetry-braces-or-jaw-surgery"
    }
  ],
  "sources": [
    {
      "title": "Bi 등 · 2026 과두 과성장 전문가 합의: 진단·활동성·치료 목표",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13236974/"
    },
    {
      "title": "MSD Manual Professional · Gary D. Klasser, 과두 과성장, 2025년 검토",
      "href": "https://www.msdmanuals.com/professional/dental-disorders/temporomandibular-disorders/mandibular-condylar-hyperplasia"
    }
  ],
  "updated": "2026-12-25",
  "publishedAt": "2026-12-25T09:00:00+09:00"
},
{
  "slug": "oral-submucous-fibrosis-treatment-and-surveillance",
  "title": "입안 점막하섬유증으로 잘 안 벌어져요. 약이나 수술로 예전처럼 돌아갈 수 있나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "구강 점막하섬유증의 치료 기대와 장기 추적",
  "concern": "입이 덜 벌어지고 화끈거리는데, 치료를 받아도 계속 검사해야 한다니 막막해요",
  "description": "아산에서 구강 점막하섬유증 진단을 받았다면 약물·수술의 목표, 식사와 구강 관리의 어려움, 빈랑 제품 중단에 필요한 도움과 점막 변화의 장기 추적을 구분해 상담하세요.",
  "situation": "아산에서 입안이 화끈거리고 입이 잘 벌어지지 않아 검사한 뒤 구강 점막하섬유증이라는 진단을 들었습니다. 약이나 수술로 예전처럼 돌아갈 수 있는지, 암이 생길 수 있다는 설명 때문에 얼마나 자주 확인해야 하는지 걱정됩니다.",
  "answer": "구강 점막하섬유증은 증상과 기능을 돕는 치료, 원인 관련 습관을 중단하는 도움, 점막 변화의 장기 관찰을 함께 계획하는 질환입니다. 증상이 줄어드는 것과 병이 완전히 사라지는 것을 구분하고, 각 치료에서 기대할 변화와 한계를 설명받으세요.",
  "checks": [
    "진단 근거와 현재 가장 힘든 증상을 확인합니다.",
    "약이나 수술의 목표를 식사·통증·입 벌리기로 구분합니다.",
    "빈랑 제품 중단의 도움과 다음 점막 확인 계획을 정합니다."
  ],
  "choices": [
    {
      "condition": "약물 치료를 제안받았다면",
      "option": "줄이려는 증상, 효과를 판단할 시점과 부작용·중단 기준을 설명받습니다.",
      "limit": "증상이 줄어도 섬유화나 장기 관찰의 필요가 모두 사라진다는 뜻은 아닙니다."
    },
    {
      "condition": "입 벌리기 제한이 커 수술을 논의한다면",
      "option": "기대하는 기능 변화와 수술 뒤 관리·재진 부담을 함께 검토합니다.",
      "limit": "수술로 예전 상태를 완전히 회복한다고 약속할 수 없습니다."
    },
    {
      "condition": "현재 불편이 줄어든 상태라면",
      "option": "담당팀이 정한 추적을 유지하고 새 점막 변화의 연락 기준을 확인합니다.",
      "limit": "편해졌다는 느낌만으로 추적을 스스로 끝내지 않습니다."
    }
  ],
  "unknown": "입이 벌어지는 정도나 화끈거림만으로 개인의 암 발생 가능성과 치료 결과를 예측할 수 없습니다. 인터넷의 약·운동·수술 경험담을 내 치료 계획으로 바로 적용하지 마세요.",
  "prepare": [
    "조직검사·진단 결과와 이전 진료 기록, 현재 복용약",
    "씹거나 머금는 제품의 이름·포장 사진과 사용 상황",
    "식사·양치·말하기에서 힘든 일과 통역·이동에 필요한 도움"
  ],
  "localHeading": "아산에서 입안 섬유화 진료를 이어가려면",
  "localAdvice": "서울비디치과의 실제 진료 장소는 천안 불당동입니다. 아산에서 방문 전 일반 구강 평가와 자료 확인 범위를 문의하세요. 구강 점막하섬유증의 전문 치료·조직검사·수술은 진료기관별 가능 여부를 확인하고 담당 전문팀과 연결해 계획해야 합니다.",
  "related": [
    {
      "title": "구강내과 상담과 전문 진료 연결 이해하기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입안 흰 병변의 검사와 추적이 걱정될 때",
      "href": "/concerns/oral-leukoplakia-biopsy-follow-up-worry"
    }
  ],
  "sources": [
    {
      "title": "영국·아일랜드 구강내과학회 BISOM · 구강 점막하섬유증 환자 안내, 2022년",
      "href": "https://bisom.org.uk/wp-content/uploads/2022/11/Oral-Submucous-Fibrosis-PIL.pdf"
    },
    {
      "title": "Cochrane Oral Health · 2024년 치료 근거 요약, 근거 검색 2022년 9월까지",
      "href": "https://oralhealth.cochrane.org/news/updated-review-interventions-managing-oral-submucous-fibrosis"
    },
    {
      "title": "Ramani 등 · 2026년 국제 전문가 합의 저자 초록",
      "href": "https://pubmed.ncbi.nlm.nih.gov/42064137/"
    }
  ],
  "updated": "2026-12-25",
  "publishedAt": "2026-12-25T09:00:00+09:00"
},
{
  "slug": "sjogrens-dry-mouth-pilocarpine-treatment-choice",
  "title": "쇼그렌으로 입이 마른데, 침이 나오게 하는 약을 먹어야 하나요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "쇼그렌 구강건조의 필로카르핀 시험치료 선택",
  "concern": "보습제를 써도 식사가 힘들지만 약을 하나 더 먹는 것도 걱정돼요",
  "description": "홍성에서 쇼그렌병 진단 뒤 입마름이 계속돼 필로카르핀을 제안받았을 때, 대체침과 분비촉진약의 차이, 기대하는 변화·주의할 병력·재평가와 충치 예방을 정리합니다.",
  "situation": "홍성에서 쇼그렌병 진단을 받고 입을 적시는 젤과 물을 쓰고 있지만, 식사와 대화 중 마름이 계속됩니다. 침이 나오도록 돕는 필로카르핀을 한번 써 보자는데 다른 약도 여러 개라 망설여집니다. 땀이 많이 난다는 이야기를 듣고, 잠깐 편해지려고 더 힘든 부작용을 감수하는 것은 아닌지 걱정됩니다.",
  "answer": "대체침은 입안을 적셔 불편을 덜어 주는 접근이고, 필로카르핀은 침 분비를 자극하는 처방약입니다. 쇼그렌병에서 건조가 많이 불편하고 침샘 기능이 일부 남아 있다면 시험치료를 고려할 수 있지만 모두에게 적합하지는 않습니다. 시작 전 병력·약력을 확인하고 도움이 된 변화와 부작용을 함께 평가할 계획을 설명받으세요.",
  "checks": [
    "먹기·말하기·수면 중 가장 바꾸고 싶은 불편을 하나나 둘 골라 설명합니다.",
    "천식과 심장·눈 질환 등 진단 및 처방약·일반약 목록을 알립니다.",
    "시험치료 뒤 언제 효과와 불편을 비교하고, 어느 증상이면 먼저 연락할지 확인합니다."
  ],
  "choices": [
    {
      "condition": "대체침만으로 일상 불편이 충분히 줄지 않았다면",
      "option": "남아 있는 침샘 기능과 전신 상태를 고려해 분비촉진약이 적합한지 상담합니다.",
      "limit": "입마름이 심하다는 이유만으로 모든 분에게 같은 약을 권하지 않습니다."
    },
    {
      "condition": "약을 써 볼 수 있다고 평가받았다면",
      "option": "처방 방법과 평가 시점, 먼저 연락할 증상을 적어 두고 반응을 전달합니다.",
      "limit": "효과가 약해 보인다고 스스로 양이나 횟수를 늘리지 않습니다."
    },
    {
      "condition": "부작용이나 다른 질환 때문에 약이 맞지 않는다면",
      "option": "대체침·생활 중 불편 조절과 치아 보호 방법을 다시 조합해 상담합니다.",
      "limit": "그 약을 쓰지 못한다는 것이 구강 관리를 모두 포기해야 한다는 뜻은 아닙니다."
    }
  ],
  "unknown": "개인이 얼마나 편해질지와 어떤 약이 적절한지는 이 글에서 정할 수 없습니다. 분비촉진약은 쇼그렌병 자체를 없애는 치료와 다르며, 입마름이 좋아져도 기존 충치와 예방 계획은 별도로 확인해야 합니다.",
  "prepare": [
    "쇼그렌 진단과 침샘 관련 검사 결과가 있다면 사본",
    "현재 쓰는 보습 제품·처방약·일반약·보충제 목록",
    "식사·대화·밤중 건조에서 어려운 장면과 가장 걱정되는 부작용"
  ],
  "localHeading": "홍성에서 처방 진료와 치과 관리를 이어 간다면",
  "localAdvice": "서울비디치과는 천안 불당동에 있습니다. 홍성에서 방문하기 전에 쇼그렌병 진단과 현재 처방을 알리고, 충치·점막 평가와 전문기관 협의가 필요한 범위를 문의하세요. 특정 분비촉진약의 처방이나 침샘 검사를 이곳에서 바로 받을 수 있다고 정해 둔 안내는 아닙니다.",
  "related": [
    {
      "title": "구강내과 진료와 상담 범위 살펴보기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "입과 눈의 건조로 아직 원인 평가 중이라면",
      "href": "/concerns/dry-mouth-dry-eyes-sjogrens-evaluation"
    },
    {
      "title": "충치 치료와 예방을 함께 상담하는 가이드",
      "href": "/guide/regret/cavity"
    }
  ],
  "sources": [
    {
      "title": "영국류마티스학회 BSR, Price 등 · 쇼그렌병 지침, 2024 공개·2025 권호, 7·9a·9b절",
      "href": "https://academic.oup.com/rheumatology/article/64/2/409/7645909"
    },
    {
      "title": "ASHP·MedlinePlus · 필로카르핀의 목적, 주의사항과 이상반응",
      "href": "https://medlineplus.gov/druginfo/meds/a608039.html"
    },
    {
      "title": "ADVANZ Pharma · Salagen 공식 제품설명 4.3·4.4절, 2026년 10월 개정",
      "href": "https://www.medicines.org.uk/emc/product/1370/smpc"
    },
    {
      "title": "Sjögren’s Foundation · 입마름 치료와 구강 건강 보호",
      "href": "https://sjogrens.org/understanding-sjogrens/how-sjogrens-disease-affects-the-body/oral-health-dry-mouth-and-sjogrens"
    }
  ],
  "updated": "2026-12-26",
  "publishedAt": "2026-12-26T09:00:00+09:00"
},
{
  "slug": "mandibular-osteomyelitis-antibiotics-surgery-plan",
  "title": "턱뼈 골수염이라는데, 항생제를 오래 먹고 수술까지 해야 하나요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "감염성 하악골 골수염의 검사와 치료 계획",
  "concern": "아프던 턱이 조금 나아졌는데 뼈 수술과 긴 약물치료까지 필요하대요",
  "description": "예산에서 감염성 하악골 골수염을 진단받고 항생제와 수술을 제안받았을 때, 검체 검사·약 선택·수술 목적·재평가 기준과 통원 준비를 정리합니다.",
  "situation": "예산에서 턱이 아프고 붓는 문제로 진료받다가 아래턱뼈 골수염이라는 말을 들었습니다. 항생제를 먹은 뒤 통증은 덜한데 뼈 부위의 검사를 하고 수술도 검토하자고 합니다. 치아 하나 치료할 줄 알았던 일이 길어져 겁이 나고, 약만 조금 더 먹으며 기다릴 수는 없는지 궁금합니다.",
  "answer": "감염성 하악골 골수염에서는 감염과 손상 범위, 검체 결과를 바탕으로 항생제와 필요한 수술을 함께 계획할 수 있습니다. 통증이 줄었다는 사실만으로 치료를 끝내거나 모든 골수염에 수술이 필요하다고 정할 수는 없습니다. 내 경우 수술로 해결하려는 문제와 약물치료를 다시 판단할 기준을 따로 설명받으세요.",
  "checks": [
    "감염성 골수염으로 판단한 근거와 아직 결과를 기다리는 검사를 확인합니다.",
    "수술을 제안했다면 검체 채취·고름 배출·손상 부위 제거 중 어떤 목적이 있는지 묻습니다.",
    "항생제 재평가 일정과 증상 악화 때 연락할 곳을 함께 정리합니다."
  ],
  "choices": [
    {
      "condition": "영상과 진찰 뒤 추가 검사를 제안받았다면",
      "option": "어느 부위에서 무엇을 채취하며 결과가 치료에 어떻게 반영되는지 질문합니다.",
      "limit": "영상만 보고 약 종류나 수술 범위를 스스로 정할 수 없습니다."
    },
    {
      "condition": "수술과 항생제를 함께 제안받았다면",
      "option": "각 치료가 맡는 역할, 예상 범위와 이후 확인 계획을 나누어 설명받습니다.",
      "limit": "수술이라는 말이 모두 같은 크기의 턱뼈 절제를 뜻하지는 않습니다."
    },
    {
      "condition": "통증이 줄었지만 치료가 남아 있다면",
      "option": "호전된 점을 알리고 현재 계획을 이어 갈 이유와 재평가 시점을 확인합니다.",
      "limit": "남은 약을 임의로 줄이거나 다른 곳의 처방을 겹쳐 먹지 않습니다."
    }
  ],
  "unknown": "이 글은 감염성 하악골 골수염을 진단받은 상황의 상담 준비입니다. 약물관련 턱뼈 괴사나 비세균성 염증성 질환의 치료를 같은 방식으로 정하지 않습니다. 개인의 수술 필요성, 치료 기간과 회복 범위는 실제 검사와 진료가 필요합니다.",
  "prepare": [
    "진단 설명, 영상과 판독 결과, 이미 시행한 검체 검사 자료",
    "복용한 항생제의 이름·기간과 알레르기 또는 불편했던 반응",
    "통증·부기 변화, 식사 가능 여부와 예산에서의 이동·돌봄 여건"
  ],
  "localHeading": "예산에서 전문기관 치료와 치과 진료를 이어 간다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 예산에서 방문하기 전 골수염 진단과 전문기관의 치료 계획을 알리고 치아 평가나 진료 의뢰가 필요한 범위를 문의하세요. 골수염 수술·입원·주사치료를 이곳에서 모두 받을 수 있다고 보장하는 안내는 아닙니다.",
  "related": [
    {
      "title": "구강 증상 평가와 진료 연결 살펴보기",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "항생제로 치통이 줄어도 치아 치료가 필요한 이유",
      "href": "/concerns/toothache-returns-after-antibiotics"
    },
    {
      "title": "약물관련 턱뼈 괴사를 진단받은 상황이라면",
      "href": "/concerns/medication-related-jaw-osteonecrosis-exposed-bone-treatment"
    }
  ],
  "sources": [
    {
      "title": "Oxford University Hospitals NHS · 급성 하악골 골수염, 2025년 5월 검토",
      "href": "https://ouh.quris.com/hospital-guidelines/adult-antimicrobial-guide/empiric-treatment/ent-and-orofacial/mandibular-osteomyelitis-acute/"
    },
    {
      "title": "NHS · 골수염 검사와 치료, 2023년 8월 검토",
      "href": "https://www.nhs.uk/conditions/osteomyelitis/"
    },
    {
      "title": "NHS · 치성 농양의 응급 증상, 2026년 3월 검토",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    },
    {
      "title": "미국치과의사협회 ADA · 약물관련 턱뼈 괴사의 정의와 평가",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/osteoporosis-medications"
    },
    {
      "title": "미국류마티스학회 ACR · 감염과 다른 만성 비세균성 골수염",
      "href": "https://rheumatology.org/patients/chronic-recurrent-multifocal-osteomyelitis-crmo"
    }
  ],
  "updated": "2026-12-26",
  "publishedAt": "2026-12-26T09:00:00+09:00"
},
{
  "slug": "periodontal-maintenance-powered-or-manual-toothbrush",
  "title": "잇몸치료까지 받았는데, 비싼 전동칫솔을 꼭 사야 할까요",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "치주치료 후 칫솔 선택",
  "concern": "치료한 잇몸이 다시 나빠질까 봐 관리용품 가격까지 부담스러울 때",
  "description": "치주치료 후 전동칫솔 구매를 고민할 때 손동작, 닦기 어려운 부위, 교체 비용과 치아 사이 관리를 함께 확인하는 고민 해결 노트입니다.",
  "situation": "당진에서 잇몸치료에 시간과 비용을 들인 뒤 전동칫솔을 권유받으면, 사지 않는 것이 치료를 포기하는 일처럼 느껴질 수 있습니다. 이미 집에 있는 칫솔로도 관리할 수 있는지, 비싼 기기를 사야 안심해도 되는지 판단하기 어려운 상황입니다.",
  "answer": "전동칫솔의 이점을 인정하면서도, 내게 필요한 기능과 감당할 수 있는 관리 계획을 따로 확인할 수 있습니다. 치료 후 남은 관리 문제를 먼저 짚고 현재 칫솔 사용을 점검한 뒤, 손동작의 어려움과 선호에 맞게 선택하세요. 기기 구매가 치아 사이 관리나 정기적인 치주 유지관리를 대신하지는 않습니다.",
  "checks": [
    "치료 후 어느 부위에 관리가 더 필요한지, 현재 칫솔로 닿기 어려운 곳이 어디인지 확인합니다.",
    "손이나 손목의 불편, 진동·소음에 대한 부담처럼 실제 사용을 어렵게 하는 조건을 이야기합니다.",
    "본체 가격뿐 아니라 교체 헤드와 계속 사용할 수 있는 환경까지 비교합니다."
  ],
  "choices": [
    {
      "condition": "현재 칫솔 사용에서 무엇이 어려운지 아직 모를 때",
      "option": "사용 중인 칫솔을 가져가 닦는 동작과 놓치는 부위를 먼저 확인하고 구매를 결정합니다.",
      "limit": "제품 이름만 비교해서는 내 입에서 필요한 개선점을 알 수 없습니다."
    },
    {
      "condition": "손동작이 어렵거나 전동 방식이 더 편하게 느껴질 때",
      "option": "기기를 선택할 이유와 사용법을 설명받고, 유지할 수 있는 가격대와 기능을 함께 정합니다.",
      "limit": "비싼 모델이나 많은 모드가 개인의 치료 결과를 보장하지는 않습니다."
    }
  ],
  "unknown": "치주치료의 반응과 남아 있는 염증, 각 부위의 청결 상태를 확인하기 전에는 어느 제품이 본인에게 최선인지 정할 수 없습니다.",
  "prepare": [
    "현재 쓰는 칫솔과 치아 사이 관리용품을 가져옵니다.",
    "구매 후보가 있다면 모델명과 교체 헤드 정보를 적어 옵니다.",
    "집에서 가장 불편한 동작과 관리에 쓸 수 있는 예산을 정리합니다."
  ],
  "localHeading": "당진에서 유지관리 상담을 준비한다면",
  "localAdvice": "당진에서 천안 불당동으로 이동할 계획이라면 칫솔 상담과 치주 상태 확인을 같은 방문에 받을 수 있는지 예약 때 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 특정 제품을 먼저 사기보다 현재 도구와 질문을 준비하면 이동 전후에 무엇을 결정할지 정리하기 쉽습니다.",
  "related": [
    {
      "title": "전동칫솔과 일반칫솔의 차이 살펴보기",
      "href": "/guide/compare/electric-vs-manual-toothbrush"
    },
    {
      "title": "잇몸치료 후 왜 유지관리가 필요한가요",
      "href": "/concerns/periodontal-maintenance-every-three-months"
    }
  ],
  "sources": [
    {
      "title": "SDCEP — Oral hygiene aids, 2024년 2판",
      "href": "https://www.periodontalcare.sdcep.org.uk/guidance/treatment-components/managing-risk-factors/oral-hygiene/oral-hygiene-aids"
    },
    {
      "title": "미국치과의사협회 — Toothbrushes",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/toothbrushes"
    },
    {
      "title": "유럽치주학회 — 2026년 치은염 지침 공식 발표",
      "href": "https://www.efp.org/press-media/new-efp-guideline-on-gingivitis-puts-supported-self-care-first/"
    },
    {
      "title": "SDCEP — Supportive periodontal care",
      "href": "https://periodontalcare.sdcep.org.uk/guidance/long-term-care/periodontitis/supportive-periodontal-care/"
    }
  ],
  "updated": "2026-12-26",
  "publishedAt": "2026-12-26T09:00:00+09:00"
},
{
  "slug": "bruxism-night-guard-custom-or-shop-bought",
  "title": "이를 간다는데, 마트에서 산 장치와 맞춤 장치 중 무엇을 골라야 할까요",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "이갈이 장치의 첫 선택",
  "concern": "치아를 보호하고 싶지만 맞춤 장치 비용과 시판 제품의 차이가 막막할 때",
  "description": "이갈이 장치를 처음 고를 때 시판 제품과 맞춤 장치의 가격만 비교하기보다 진찰 목적, 적합도, 조정과 재평가 범위를 확인하는 고민 해결 노트입니다.",
  "situation": "서산에서 치아가 닳았다는 말을 듣고 밤에 끼우는 장치를 알아보니 가격 차이가 커서 당황스럽습니다. 저렴한 제품으로 시작해도 되는지, 맞춤 장치의 비용을 들이면 이갈이나 턱 통증까지 해결되는지 궁금한 상황입니다.",
  "answer": "먼저 장치의 목적이 치아 보호인지, 턱 통증 관리인지 확인하고 구강 상태를 평가받으세요. 시판 제품이라는 이유로 모두 같거나, 맞춤 제작이라는 이유로 무조건 잘 맞는다고 단정할 수 없습니다. 초기 적합도 확인과 필요한 조정, 불편할 때의 대응까지 포함해 선택해야 합니다.",
  "checks": [
    "현재 치아 손상과 통증이 이갈이와 관련된 것인지, 다른 원인도 살펴야 하는지 확인합니다.",
    "장치를 만드는 비용에 진찰, 장착 확인, 조정과 재평가가 어떻게 포함되는지 묻습니다.",
    "이미 산 제품이 있다면 포장과 설명서를 가져가 사용 목적과 상태를 함께 보여 줍니다."
  ],
  "choices": [
    {
      "condition": "닳은 치아나 아침 통증 때문에 처음 장치를 고민할 때",
      "option": "치과 진찰에서 보호할 부위와 증상, 장치가 필요한 이유를 먼저 확인합니다.",
      "limit": "인터넷 사진이나 착용 후기만으로 개인에게 맞는 종류를 정할 수는 없습니다."
    },
    {
      "condition": "시판 제품과 맞춤 제작의 비용 차이가 부담될 때",
      "option": "초기 가격과 함께 적합도 확인·조정·이후 방문의 범위를 설명받고 선택을 의논합니다.",
      "limit": "맞춤 장치도 불편이 생길 수 있고, 이갈이를 없애거나 통증을 치료한다고 보장할 수 없습니다."
    }
  ],
  "unknown": "어떤 치아가 닳았는지, 씹는 관계와 턱 상태가 어떤지, 다른 치료가 예정돼 있는지 확인하기 전에는 적절한 장치 형태와 사용 계획을 정할 수 없습니다.",
  "prepare": [
    "치아가 시리거나 턱이 아픈 시간과 변화, 가족에게 들은 수면 중 증상을 정리합니다.",
    "구매한 장치 또는 관심 있는 제품의 정보와 설명서를 준비합니다.",
    "앞으로 계획한 충전·크라운 등 치과 치료와 방문 가능한 일정을 알립니다."
  ],
  "localHeading": "서산에서 장치 상담을 위해 이동한다면",
  "localAdvice": "서산에서 천안 불당동으로 방문할 계획이라면 첫 진찰, 장치 제작 여부 결정, 장착과 조정이 어떤 순서로 진행되는지 먼저 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 한 번의 방문이나 당일 제작이 가능하다고 가정하지 말고 일정과 재방문 부담을 상담에 포함하세요.",
  "related": [
    {
      "title": "턱관절 장애의 평가와 치료 이해하기",
      "href": "/guide/inside-out/tmj"
    },
    {
      "title": "아침 턱·관자놀이 통증과 치료 선택",
      "href": "/concerns/morning-jaw-temple-pain-botox-first"
    },
    {
      "title": "이갈이와 심한 코골이가 함께 있을 때",
      "href": "/concerns/teeth-grinding-with-loud-snoring"
    }
  ],
  "sources": [
    {
      "title": "Leeds Teaching Hospitals — Clenching and grinding your teeth, 2026",
      "href": "https://www.leedsth.nhs.uk/patients/resources/clenching-and-grinding-your-teeth-bruxism/"
    },
    {
      "title": "미국 국립치과두개안면연구소 — TMD",
      "href": "https://www.nidcr.nih.gov/health-info/tmd"
    },
    {
      "title": "NHS — Teeth grinding, 2026",
      "href": "https://www.nhs.uk/symptoms/teeth-grinding/"
    }
  ],
  "updated": "2026-12-26",
  "publishedAt": "2026-12-26T09:00:00+09:00"
},
{
  "slug": "guided-implant-surgery-template-treatment-choice",
  "title": "임플란트 가이드를 추가하면 덜 아프고 더 안전한가요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "임플란트 수술 가이드의 추가 선택과 기대 조정",
  "concern": "수술이 무서워 가이드를 고르고 싶은데 추가 비용만 늘어나는 것은 아닌지 걱정돼요",
  "description": "천안에서 임플란트 수술 가이드를 제안받았을 때, 계획 위치의 정확도와 통증·합병증·수명을 구분하고 가이드의 적합성, 수술 중 변경과 추가 비용을 상담하는 기준을 정리합니다.",
  "situation": "천안에서 임플란트를 상담하며 입에 끼우는 가이드를 추가할 수 있다는 설명을 들었습니다. 덜 아프고 안전하다면 비용을 더 내고 싶지만, 꼭 필요한 선택인지 판단하기 어렵습니다. 선택하지 않았다가 나중에 문제가 생기면 아낀 자신을 탓하게 될까 봐 마음이 무겁습니다.",
  "answer": "정적인 수술 가이드는 미리 계획한 위치와 방향으로 임플란트를 심도록 돕는 도구입니다. 위치를 재현하는 정확도의 이점과 개인의 통증·합병증·사용 수명은 구분해야 합니다. 어떤 계획을 옮기려는 가이드인지, 내 입에서 잘 맞고 사용할 수 있는지, 사용이 어려워지면 무엇을 바꿀지 설명받는 것이 선택의 출발점입니다.",
  "checks": [
    "가이드로 옮길 임플란트 위치와 최종 치아의 목표를 같은 그림에서 확인합니다.",
    "가이드 사용 여부와 절개·뼈이식 필요성이 각각 어떻게 결정되는지 묻습니다.",
    "추가 비용의 포함 범위와 가이드가 맞지 않을 때의 대안을 확인합니다."
  ],
  "choices": [
    {
      "condition": "가이드를 권하는 이유가 구체적으로 설명된다면",
      "option": "본인의 수술·보철 계획에서 기대하는 도움과 남는 한계를 듣고 선택을 검토합니다.",
      "limit": "정확도가 높다는 설명을 통증이나 실패 위험이 없다는 보증으로 받아들이지 않습니다."
    },
    {
      "condition": "덜 아프다는 설명만 들었다면",
      "option": "예상 절개 범위와 추가 처치, 회복 중 불편을 별도로 설명해 달라고 요청합니다.",
      "limit": "가이드를 쓴다는 이름만으로 무절개나 빠른 회복을 확정할 수 없습니다."
    },
    {
      "condition": "비용이나 입 벌리기 때문에 망설인다면",
      "option": "가이드 없는 계획의 가능성과 차이, 도구 사용에 필요한 조건을 함께 상담합니다.",
      "limit": "환자분이 비용만 보고 수술 방식을 혼자 정하거나 맞지 않는 도구 사용을 고집하지 않습니다."
    }
  ],
  "unknown": "이 글은 특정 장비·가이드 상품의 추천이나 이 병원의 도입 여부를 안내하는 글이 아닙니다. 개인에게 필요한 방식, 수술 범위와 비용은 진찰과 치료 계획에서 확인해야 하며, 가이드가 모든 임플란트의 필수 추가품인 것은 아닙니다.",
  "prepare": [
    "이전에 받은 영상·견적과 제안받은 수술 방식의 정확한 이름",
    "입을 오래 벌리기 어려웠던 경험과 수술에서 가장 두려운 점",
    "일과 돌봄 일정 중 조정이 어려운 날짜 및 추가 비용에 대한 질문"
  ],
  "localHeading": "천안에서 수술 방식과 회복 일정을 함께 상담한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 천안 안에서 이동하더라도 업무와 돌봄 때문에 반복 방문이 부담될 수 있습니다. 예약할 때 임플란트 계획과 가이드 선택을 상담하고 싶다고 알리고, 첫날 확인할 자료와 추가 평가 범위를 문의하세요. 가이드 제작이나 당일 수술 가능 여부는 개별 확인이 필요합니다.",
  "related": [
    {
      "title": "임플란트의 이익과 부담을 함께 보는 상담 가이드",
      "href": "/guide/regret/implant"
    },
    {
      "title": "최근 엑스레이가 있는데 CT를 다시 권유받았다면",
      "href": "/concerns/dental-ct-after-recent-panoramic-xray"
    },
    {
      "title": "발치 당일 식립과 당일 치아 사용을 구분하기",
      "href": "/concerns/implant-immediate-placement-same-day-crown-expectations"
    }
  ],
  "sources": [
    {
      "title": "ITI · Tahmaseb·Wismeijer·Evans, 정적 컴퓨터 보조 임플란트 수술의 정확도 합의문, 2018",
      "href": "https://network.iti.org/academy/consensus-database/consensus-statement/-/consensus/accuracy-of-static-computer-aided-implant-surgery/1820"
    },
    {
      "title": "ITI · Joda 등, 정적 가이드 수술의 환자 보고 결과·경제성·합병증 합의문, 2018",
      "href": "https://academy.iti.org/academy/consensus-database/consensus-statement/-/consensus/static-computer-aided-implant-surgery-s-cais-analysing-patient-reported-outcome-measures-proms-economics-and-complications/1817"
    },
    {
      "title": "Sadilina 등 · 컴퓨터 보조 임플란트 수술의 임상 결과 백서, 2025, 1·3.1–3.3절",
      "href": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12081946/"
    }
  ],
  "updated": "2026-12-27",
  "publishedAt": "2026-12-27T09:00:00+09:00"
},
{
  "slug": "self-ligating-braces-treatment-time-choice",
  "title": "자가결찰 교정장치를 고르면 더 빨리 끝낼 수 있나요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "자가결찰 브래킷의 기간 단축 기대와 장치 선택",
  "concern": "교정을 오래 하고 싶지는 않지만 비싼 장치를 골라야 한다는 부담도 커요",
  "description": "아산에서 자가결찰 교정장치를 고민할 때, 철사를 묶는 방식과 전체 치료 기간의 차이, 추가 비용·발치 계획·관리 부담을 같은 조건으로 비교하는 질문을 정리합니다.",
  "situation": "아산에서 치아교정을 준비하는데 자가결찰 장치를 쓰면 더 빨리 끝날 수 있다는 이야기를 들었습니다. 직장에 다니며 오래 장치를 붙이고 싶지 않아 마음이 가지만 추가 비용이 부담됩니다. 일반 장치를 골랐다가 기간이 길어지면 처음부터 더 좋은 것을 할 걸 후회할까 봐 결정을 못 하고 있습니다.",
  "answer": "자가결찰은 브래킷에 달린 장치로 철사를 잡아 주는 결찰 방식입니다. 철사를 바꾸는 진료 시간이 줄 수 있는 것과 치아를 움직여 교정을 마치는 전체 기간은 다릅니다. 장치 이름만으로 더 빨리 끝난다고 정하지 말고, 동일한 치료 목표에서 제안하는 차이와 개인별 예상 일정을 설명받으세요.",
  "checks": [
    "빠르다는 말이 철사 교체 시간인지 전체 교정 기간인지 구분해 묻습니다.",
    "두 장치에서 발치·공간 확보와 마무리 목표가 같은지 확인합니다.",
    "추가 비용에 포함되는 항목과 조절·유지관리 일정을 함께 살펴봅니다."
  ],
  "choices": [
    {
      "condition": "장치를 아직 정하지 않았다면",
      "option": "먼저 바꾸려는 치아 배열과 물림의 목표를 이해하고 장치별 계획을 비교합니다.",
      "limit": "비싼 제품을 고르면 치료 범위나 결과가 자동으로 더 좋아진다고 가정하지 않습니다."
    },
    {
      "condition": "빠른 종료가 가장 중요하다면",
      "option": "중요한 날짜와 이유를 알리고 본인에게 예상되는 기간의 범위와 재평가 계획을 듣습니다.",
      "limit": "다른 사람의 완료 기간을 자신의 확정 종료일로 삼지 않습니다."
    },
    {
      "condition": "이미 일반 장치로 교정 중이라면",
      "option": "진행 상태와 남은 목표를 먼저 확인한 뒤 장치를 바꿀 임상적 이유가 있는지 상담합니다.",
      "limit": "더 빨라 보인다는 광고만으로 치료 도중 교체를 결정하지 않습니다."
    }
  ],
  "unknown": "자가결찰 장치가 본인에게 적절한지와 비용 차이는 진단·치료 계획에 따라 확인해야 합니다. 이 글은 특정 브랜드 추천이나 서울비디치과의 제품별 제공·가격 안내가 아닙니다. 장치만으로 비발치, 무통증, 종료 시점이나 결과를 보장하지 않습니다.",
  "prepare": [
    "받은 치료계획서와 견적, 자가결찰이라고 설명받은 장치 이름",
    "바꾸고 싶은 치아 모양과 물림의 불편, 피하고 싶은 치료",
    "아산에서 이동 가능한 요일과 업무·학업에서 조정하기 어려운 일정"
  ],
  "localHeading": "아산에서 정기 조절과 유지관리를 계획한다면",
  "localAdvice": "실제 진료 장소는 천안 불당동 서울비디치과입니다. 아산에서 오가는 시간까지 고려해 첫 검사와 계획 설명, 이후 조절 방문의 범위를 문의하세요. 장치별 진료 시간과 내원 간격은 직접 안내받아야 하며, 자가결찰을 택하면 방문이 반드시 줄거나 특정 날짜에 끝난다고 약속하는 안내는 아닙니다.",
  "related": [
    {
      "title": "치아교정의 이익·부담과 상담 기준",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "앞니만 빠르게 교정하는 범위를 고민한다면",
      "href": "/concerns/limited-front-teeth-orthodontics-bite-tradeoffs"
    },
    {
      "title": "기간을 줄이는 별도 수술을 제안받았다면",
      "href": "/concerns/orthodontic-acceleration-surgery-piezocision-decision"
    }
  ],
  "sources": [
    {
      "title": "British Orthodontic Society · Conventional Fixed Braces, Self ligating brackets 절",
      "href": "https://bos.org.uk/conventional/"
    },
    {
      "title": "Jenny Doan 등 · ASO NSW·시드니대 발간 교육자료 Fact or Fallacy? Part 2, 2023, 3절",
      "href": "https://aso.org.au/Common/Uploaded%20files/SmartLibrary/6e2e3a3b-c25f-4dc0-a237-87ed0af14996/2023-1_fact_or_fallacy_part_2.pdf"
    },
    {
      "title": "British Orthodontic Society · Claims about Orthodontics, 2024",
      "href": "https://bos.org.uk/news/claims-about-orthodontics/"
    },
    {
      "title": "British Orthodontic Society · Consent in Orthodontics, 2025년 5월 개정, 6·9·12절",
      "href": "https://bos.org.uk/wp-content/uploads/2025/05/CONSENT-IN-ORTHODONTICS-MAY-2025.pdf"
    },
    {
      "title": "American Association of Orthodontists · 교정 용어집, Ligature·Elastics·Self-Ligating Brackets",
      "href": "https://aaoinfo.org/resources/glossary-of-orthodontic-terms/"
    }
  ],
  "updated": "2026-12-27",
  "publishedAt": "2026-12-27T09:00:00+09:00"
},
{
  "slug": "child-dental-xray-without-lead-apron-worry",
  "title": "아이 치과 엑스레이 때 납가운을 안 입힌대요. 그냥 찍어도 괜찮을까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "소아 치과 영상검사와 납가운",
  "concern": "예전과 다른 촬영 준비를 보고 아이를 제대로 지키지 못할까 걱정돼요",
  "description": "아이가 치과 엑스레이를 찍기 전 납가운과 갑상선 가리개가 없어 불안할 때, 해외 학회 권고의 범위와 검사 필요성·소아별 촬영 조건을 질문하는 방법을 정리합니다.",
  "situation": "홍성에서 아이 치과 진료를 준비하고 있습니다. 예전에는 무거운 납가운을 입혔는데 이번에는 입히지 않는다는 설명을 들어 당황스럽습니다. 촬영실 앞에서 바로 동의하자니 아이를 충분히 보호하지 못하는 것 같고, 질문하면 예민한 부모로 보일까 망설여집니다.",
  "answer": "납가운을 입혔는지 하나만으로 촬영의 안전성을 판단하기는 어렵습니다. 미국 ADA와 AAOMR은 소아를 포함한 치과 촬영에서 일률적인 환자 차폐를 권하지 않는 방향을 제시합니다. 다만 해외 권고만으로 국내 치과의 시행 기준을 단정하지 말고, 이번 검사의 필요성·아이에게 맞춘 촬영 조건·해당 치과의 적용 기준을 설명받으세요.",
  "checks": [
    "어떤 치아 문제를 확인하려고 어떤 종류의 영상을 찍는지 먼저 확인합니다.",
    "아이의 몸 크기와 촬영 부위에 맞춰 불필요한 노출을 줄이는 방법을 묻습니다.",
    "납가운이나 목 가리개의 사용 여부를 정한 기준과 재촬영을 줄일 준비를 설명받습니다."
  ],
  "choices": [
    {
      "condition": "납가운을 생략한다는 말만 듣고 이유를 이해하지 못했다면",
      "option": "촬영 전에 설명을 보완받고 아이에게 적용하는 보호 방법을 구체적으로 질문합니다.",
      "limit": "가운이 없다는 사실만으로 잘못된 촬영이라고 단정하거나 모든 설명을 생략해도 된다고 생각하지 않습니다."
    },
    {
      "condition": "아이가 무섭거나 구역감 때문에 자세를 유지하기 어렵다면",
      "option": "힘들었던 경험을 알리고 설명·자세 안내와 가능한 방법을 먼저 의논합니다.",
      "limit": "아이를 혼내며 가만히 있으라고 하는 것으로 촬영 준비를 대신하지 않습니다."
    }
  ],
  "unknown": "아이에게 실제 필요한 촬영 종류와 범위는 진찰을 통해 정합니다. 이 글은 국내 방사선 규정의 해석이나 특정 치과의 장비·운영 기준이 적절하다는 확인서가 아닙니다.",
  "prepare": [
    "최근 치과 영상의 촬영 날짜와 종류, 전달 가능한 원본 자료",
    "아이에게 어려웠던 촬영 자세·입안 센서·낯선 공간에 대한 경험",
    "납가운과 방사선 때문에 걱정되는 점을 적은 짧은 질문"
  ],
  "localHeading": "홍성에서 아이 촬영 상담을 준비한다면",
  "localAdvice": "홍성에서 천안 불당동으로 방문한다면 예약 때 아이가 영상검사를 두려워하고 보호자가 차폐 기준을 먼저 설명받고 싶다고 알려 주세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 이전 영상의 전달 방법과 첫 진찰·촬영 판단 순서를 확인하면 이동 후 서둘러 결정하는 부담을 덜 수 있습니다.",
  "related": [
    {
      "title": "아이의 협조와 단계별 진료를 이해하는 소아치과 가이드",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "검진 때마다 엑스레이가 필요한지 고민된다면",
      "href": "/concerns/routine-dental-xray-interval-individual-risk"
    }
  ],
  "sources": [
    {
      "title": "ADA — 치과 방사선 보호 권고 공식 발표, 2024",
      "href": "https://www.ada.org/about/press-releases/ada-releases-updated-recommendations-to-enhance-radiography-safety-in-dentistry"
    },
    {
      "title": "AAOMR — 소아 환자의 치과 영상검사와 차폐 안내",
      "href": "https://www.aaomr.org/common/Uploaded%20files/Position%20Papers/AAOMR_2024_Pediatric-Dental-Imaging_Flyer_05.07.pdf"
    },
    {
      "title": "ADA — X-Rays/Radiographs, 검사 선택과 소아별 최적화",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/x-rays-radiographs"
    }
  ],
  "updated": "2026-12-27",
  "publishedAt": "2026-12-27T09:00:00+09:00"
},
{
  "slug": "oral-lichen-planus-topical-steroid-treatment-worry",
  "title": "편평태선 때문에 스테로이드 가글을 쓰라는데, 오래 써도 괜찮을까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "구강 편평태선의 국소 스테로이드 치료",
  "concern": "입안 통증은 줄이고 싶은데 스테로이드라는 약 이름이 무서워요",
  "description": "구강 편평태선으로 국소 스테로이드를 처방받은 뒤 사용을 망설일 때, 증상 조절 목표와 가글·먹는 약의 구분, 효과·부작용 재평가 질문을 정리합니다.",
  "situation": "예산에서 구강 편평태선 진단을 받고 입안 통증 때문에 스테로이드 가글을 처방받았습니다. 식사는 편하게 하고 싶지만 약을 오래 쓰면 몸에 문제가 생길까 걱정됩니다. 아픈 날만 몰래 쓰거나 아예 시작하지 않은 채 다음 진료에서 괜찮다고 말하게 될까 고민입니다.",
  "answer": "구강 편평태선의 국소 스테로이드는 아픈 점막의 증상을 조절하기 위해 처방할 수 있으며 먹는 스테로이드와 사용 방식이 다릅니다. 그렇다고 부작용이 전혀 없거나 기한 없이 사용해도 된다고 단정할 수는 없습니다. 정확한 약·용도·기간과 다시 평가할 시점을 확인하고, 실제 사용한 정도와 불편을 숨기지 않고 알려 주세요.",
  "checks": [
    "처방된 약이 가글해 뱉는 것인지, 바르는 것인지, 삼켜 복용하는 것인지 구분합니다.",
    "통증·식사·양치 중 어떤 불편을 줄이는 것이 목표인지 확인합니다.",
    "언제 효과와 불편을 평가하고 사용 계획을 조정할지 정합니다."
  ],
  "choices": [
    {
      "condition": "약 이름이 무서워 아직 시작하지 못했다면",
      "option": "걱정하는 부작용과 실제 미사용 상태를 알리고 기대 효과·사용법을 다시 설명받습니다.",
      "limit": "처방을 지키는 척하거나 혼자 다른 가글로 바꾸면 현재 치료 반응을 판단하기 어렵습니다."
    },
    {
      "condition": "사용 뒤 좋아졌다 나빠지기를 반복하거나 새 불편이 생겼다면",
      "option": "어떤 약을 얼마나 사용했고 무엇이 달라졌는지 정리해 재평가를 요청합니다.",
      "limit": "증상의 변화만으로 중독·내성·약의 실패를 확정하거나 횟수와 농도를 임의로 올리지 않습니다."
    }
  ],
  "unknown": "개인에게 적절한 약의 종류와 사용 기간은 병변 범위, 통증, 다른 질환·약과 치료 반응을 확인해 정합니다. 모든 국소 스테로이드에 같은 안전 기간이나 사용법을 적용할 수 없습니다.",
  "prepare": [
    "처방전·약 봉투·용기와 별도로 받은 사용 안내문",
    "실제로 사용한 횟수와 시작 시점, 좋아지거나 불편했던 점",
    "먹는 약·흡입제·피부 연고를 포함한 현재 약 목록과 다음 방문 가능한 일정"
  ],
  "localHeading": "예산에서 처방 후 재평가를 준비한다면",
  "localAdvice": "예산에서 천안 불당동으로 방문한다면 약을 받는 날과 반응을 확인하는 날의 목적을 구분해 문의하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 이전 진단·조직검사 자료와 사용 중인 약을 함께 준비하고, 중간에 불편이 생겼을 때 연락할 곳도 확인해 두면 이동 사이의 불안을 줄이는 데 도움이 됩니다.",
  "related": [
    {
      "title": "증상과 약물 반응을 함께 살피는 구강내과 가이드",
      "href": "/guide/inside-out/oral-medicine"
    },
    {
      "title": "구강 편평태선 진단과 관찰이 궁금하다면",
      "href": "/concerns/white-lacy-mouth-patches-oral-lichen-planus"
    }
  ],
  "sources": [
    {
      "title": "Cambridge University Hospitals — Lichen planus of the mouth, 2025",
      "href": "https://www.cuh.nhs.uk/patient-information/lichen-planus-of-the-mouth/"
    },
    {
      "title": "University College London Hospitals — Lichen Planus, 2026",
      "href": "https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/lichen-planus"
    },
    {
      "title": "NHS Specialist Pharmacy Service — 가글용 베타메타손 정제의 복용 혼동 예방",
      "href": "https://sps.nhs.uk/articles/managing-risks-of-betamethasone-soluble-tablets-used-as-mouthwash/"
    },
    {
      "title": "영국피부과학회·BISOM — 구강 편평태선의 국소·전신 치료 구분",
      "href": "https://www.skinhealthinfo.org.uk/condition/oral-lichen-planus/"
    }
  ],
  "updated": "2026-12-27",
  "publishedAt": "2026-12-27T09:00:00+09:00"
},
{
  "slug": "zirconia-or-titanium-implant-material-choice",
  "title": "금속 없는 지르코니아 임플란트가 티타늄보다 더 안전한가요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "임플란트 몸체의 지르코니아·티타늄 재료 선택",
  "concern": "몸 안에 오래 둘 금속이 걱정되지만 낯선 재료를 골랐다가 후회할까 두려워요",
  "description": "당진에서 지르코니아 임플란트를 알아볼 때 몸체·연결부·크라운을 구분하고, 금속에 대한 걱정과 제품별 임상 근거, 관리·수리 조건을 함께 상담하는 기준을 정리합니다.",
  "situation": "당진에서 임플란트를 알아보다가 금속 없는 지르코니아라는 말을 들었습니다. 평소 귀걸이에 피부가 불편했던 기억도 있어 티타늄을 몸 안에 오래 두어도 될지 걱정됩니다. 더 비싼 재료가 안전한 선택인지, 아직 익숙하지 않은 것을 골랐다가 다시 수술하게 될지 몰라 결정을 미루고 있습니다.",
  "answer": "지르코니아 몸체는 일부 상황에서 티타늄의 대안이 될 수 있습니다. 그러나 금속이 아니라는 특징만으로 모든 위험이 줄거나 모든 제품의 장기 결과가 같아지는 것은 아닙니다. 우선 제안받은 지르코니아가 뼈 속 몸체인지, 잇몸을 지나는 연결부인지, 겉의 치아인 크라운인지 구분하고 실제 제품의 근거와 본인에게 맞는 이유를 확인합니다.",
  "checks": [
    "몸체·연결부·크라운 각각의 재료와 정확한 제품명을 구분해 봅니다.",
    "과거 재료 반응에서 어떤 물질과 어떤 증상이 확인됐는지 전달합니다.",
    "해당 제품의 추적 자료와 수리·유지관리 계획을 함께 설명받습니다."
  ],
  "choices": [
    {
      "condition": "금속을 피하고 싶은 선호가 뚜렷하다면",
      "option": "그 이유를 알리고 지르코니아 몸체가 치료할 위치와 보철 계획에 적합한지 상담합니다.",
      "limit": "일부 분리형 제품에는 내부 금속 나사가 있을 수 있어 구성 전체를 확인해야 합니다."
    },
    {
      "condition": "알레르기나 과거 반응이 걱정된다면",
      "option": "진단서나 사용했던 재료 정보가 있으면 가져가 추가 평가 필요성을 묻습니다.",
      "limit": "귀걸이 반응이나 온라인 검사 경험만으로 티타늄에 대한 반응을 확정하지 않습니다."
    },
    {
      "condition": "염증 재발을 막으려고 재료를 바꾸려 한다면",
      "option": "이전 임플란트 문제의 원인과 새 치료에서 달라질 관리 조건을 먼저 확인합니다.",
      "limit": "지르코니아가 임플란트 주위염을 더 잘 예방한다는 임상 근거는 ITI 2023 합의문에서 확인되지 않았습니다."
    }
  ],
  "unknown": "이 글은 특정 임플란트 제품이나 병원의 취급 재료를 추천하는 안내가 아닙니다. 재료 선호와 개인의 적합성은 진찰에서 함께 검토하며, 검사 결과 없이 알레르기를 진단하거나 증상 없는 임플란트를 교체할 근거로 삼지 않습니다.",
  "prepare": [
    "제안받은 제품명과 몸체·연결부·크라운이 나뉜 치료 계획",
    "과거 금속·치과 재료 반응의 물질명, 증상, 진료 기록",
    "재료 선택에서 가장 걱정되는 점과 이후 방문 가능한 일정"
  ],
  "localHeading": "당진에서 재료 상담을 위해 방문한다면",
  "localAdvice": "서울비디치과의 진료 장소는 천안 불당동입니다. 당진에서 시간을 내어 이동한다면 예약 때 임플란트 몸체 재료를 비교하고 싶다고 알려 주세요. 특정 제품의 취급 여부, 첫 방문에 가능한 평가와 추가 자료는 미리 확인하고, 이후 점검과 불편 시 연락 방법까지 함께 상담할 수 있습니다.",
  "related": [
    {
      "title": "임플란트의 이익과 부담을 함께 보는 상담 가이드",
      "href": "/guide/regret/implant"
    },
    {
      "title": "크라운 재료를 고르는 고민은 별도로 살펴보기",
      "href": "/concerns/dental-crown-material-metal-or-tooth-coloured-choice"
    }
  ],
  "sources": [
    {
      "title": "ITI · Al-Nawas 등, 임플란트 재료에 관한 제7차 합의문, 2023, 2절",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/clr.14135"
    },
    {
      "title": "미국 FDA · Dental Implants: What You Should Know, 구조·재료·환자 권고",
      "href": "https://www.fda.gov/medical-devices/dental-devices/dental-implants-what-you-should-know"
    }
  ],
  "updated": "2026-12-28",
  "publishedAt": "2026-12-28T09:00:00+09:00"
},
{
  "slug": "copy-denture-familiar-shape-or-new-design",
  "title": "오래 쓰던 틀니를 복제해 새로 만들면 더 쉽게 적응할까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "전체틀니 재제작에서 익숙한 형태를 활용하는 복제 기법",
  "concern": "새 틀니를 또 못 쓰게 될까 봐 편했던 모양은 남기고 싶은데 그대로 복제해도 될지 모르겠어요",
  "description": "서산에서 오래 쓰던 전체틀니를 복제해 재제작하려 할 때 남길 특징과 바꿀 문제, 복제 기법의 한계와 시적·장착 후 점검을 구분해 상담하는 방법을 정리합니다.",
  "situation": "서산에서 오래 쓰던 전체틀니를 바꿔야 한다는 말을 들었습니다. 낡았어도 말할 때의 느낌은 익숙한데 새로 만들면 다시 적응해야 할까 봐 마음이 무겁습니다. 복제하면 지금 모양을 유지할 수 있다고 들어 기대하면서도, 헐겁고 닳은 문제까지 똑같이 따라오는 것은 아닌지 걱정됩니다.",
  "answer": "복제 기법은 기존 전체틀니의 유용한 특징을 새 틀니 제작의 출발점으로 활용하는 방법입니다. 모든 면을 그대로 옮기는 것만이 목표는 아닙니다. 현재 입안과 기존 틀니를 평가해 무엇을 남기고 무엇을 바꿀지 정해야 하며, 맞물림에 큰 문제가 있으면 복제 방식만으로 해결하기 어려울 수 있습니다. 새 틀니의 적응과 점검까지 생략되는 선택은 아닙니다.",
  "checks": [
    "익숙해서 유지하고 싶은 특징과 현재 불편한 특징을 따로 적어 봅니다.",
    "잇몸에 닿는 면과 치아의 마모·맞물림 중 무엇을 바꾸려는지 묻습니다.",
    "복제 방식에 적합한지와 시적·완성 후 조정을 어떻게 확인할지 상담합니다."
  ],
  "choices": [
    {
      "condition": "예전 틀니의 좋은 특징이 분명하다면",
      "option": "기존 틀니를 가져가 그 특징을 새 제작에 참고할 수 있는지 평가받습니다.",
      "limit": "같은 느낌을 원한다는 바람이 모든 결함을 그대로 옮기겠다는 뜻은 아니어야 합니다."
    },
    {
      "condition": "잘 맞물리지 않거나 불편한 점이 크다면",
      "option": "복제할 부분이 있는지와 새로 설계해야 할 부분을 구분해 설명받습니다.",
      "limit": "복제라는 이름만으로 큰 맞물림 문제까지 고쳐진다고 기대하지 않습니다."
    },
    {
      "condition": "이동과 반복 적응이 부담이라면",
      "option": "복제 가능성뿐 아니라 실제 필요한 방문과 제작 중 틀니 사용 계획을 함께 묻습니다.",
      "limit": "방문 횟수 감소나 즉시 편안한 사용을 모든 경우에 보장할 수 없습니다."
    }
  ],
  "unknown": "여기서는 기존 전체틀니를 참고해 새 전체틀니를 만드는 선택을 다룹니다. 부분틀니의 금속 구조, 임플란트 연결부가 있는 틀니, 발치 직후의 틀니는 별도 조건을 평가해야 합니다. 해당 기법의 제공 여부와 개인에게 가능한 제작 과정은 진료에서 확인합니다.",
  "prepare": [
    "현재 쓰는 틀니와 사용하지 못한 예전 틀니가 있다면 함께 준비",
    "좋았던 모양·말하기 느낌과 불편한 식사 장면을 나눈 메모",
    "동행 가능한 일정과 기존 틀니를 맡겨야 할 때의 생활 걱정"
  ],
  "localHeading": "서산에서 새 틀니 제작을 상담하러 온다면",
  "localAdvice": "서울비디치과는 천안 불당동에서 진료합니다. 서산에서 통원한다면 예약할 때 기존 전체틀니를 활용한 재제작을 상담하고 싶다고 전하세요. 가져갈 틀니와 기록, 첫 방문의 평가 범위를 확인하고, 제작 중 사용할 틀니와 추가 점검 가능성도 함께 계획합니다.",
  "related": [
    {
      "title": "틀니의 이익과 적응 부담을 함께 보는 가이드",
      "href": "/guide/regret/denture"
    },
    {
      "title": "기존 틀니 안쪽을 맞추는 개상과 재제작의 차이",
      "href": "/concerns/denture-reline-or-replacement-fit-change"
    },
    {
      "title": "왁스 시적에서 새 틀니 모양을 확인하는 방법",
      "href": "/concerns/denture-wax-try-in-appearance-change-before-finish"
    }
  ],
  "sources": [
    {
      "title": "Srinivasan·Schimmel·Leles·McKenna · Managing Edentate Older Adults, 2020, 저자원고 4·7–8쪽",
      "href": "https://pureadmin.qub.ac.uk/ws/portalfiles/portal/218075319/Adults.pdf"
    },
    {
      "title": "NHS · Dentures, 2025년 검토, 제작·적응·문제 시 점검 안내",
      "href": "https://www.nhs.uk/tests-and-treatments/dentures/"
    }
  ],
  "updated": "2026-12-28",
  "publishedAt": "2026-12-28T09:00:00+09:00"
},
{
  "slug": "child-dental-sedation-fasting-mistake-before-visit",
  "title": "아이 치과 수면치료 날 아침에 우유를 마셨어요. 예약을 취소해야 하나요?",
  "region": "천안",
  "areaPath": "/area/cheonan",
  "topic": "소아 치과 진정 전 금식 실수",
  "concern": "힘들게 잡은 치료를 놓칠까 봐 먹은 사실을 말하기가 두려워요",
  "description": "아이의 치과 진정치료 전 우유나 음식을 먹었을 때, 보호자의 자책을 덜고 종류·양·시각을 정확히 알리며 진료팀과 당일 계획을 다시 확인하는 방법을 정리합니다.",
  "situation": "천안에서 아이의 치과 수면치료를 준비하며 휴가와 등원 일정까지 맞췄는데, 아침에 아이가 습관처럼 우유를 마셨습니다. 예약을 놓치면 다시 설득하기 어려울 것 같고, 조금 먹은 것까지 말하면 보호자가 준비를 못했다고 혼날까 봐 망설여집니다.",
  "answer": "우선 치료를 맡은 진료팀에 먹은 음식·음료의 종류, 대략의 양, 마지막으로 먹은 시각을 알려 주세요. 우유는 맑은 물과 같은 범주로 보지 않습니다. 오늘 진행할지 미룰지는 예정된 진정 방법과 실제 섭취 내용, 아이의 건강 상태 등을 확인한 의료진이 판단합니다. 보호자가 인터넷의 금식 시간을 계산해 진행 여부를 확정하지 않습니다.",
  "checks": [
    "예약을 맡은 곳에 가능한 빨리 연락하고, 아직 출발 전인지 이미 도착했는지도 알립니다.",
    "음료 이름·우유가 섞였는지·대략의 양·마지막 섭취 시각을 확인하되 모르는 부분은 그대로 말합니다.",
    "안내를 다시 받을 때까지 앞으로의 음식·물·평소 약을 어떻게 할지 진료팀에 구체적으로 묻습니다."
  ],
  "choices": [
    {
      "condition": "먹은 사실을 예약 전에 알게 됐다면",
      "option": "진료팀에 바로 전달하고 당일 방문·진정·치료 계획을 다시 확인합니다.",
      "limit": "조금 먹었다는 이유로 괜찮다고 단정하거나, 혼자 취소한 뒤 아픈 치아의 다음 계획을 비워 두지 않습니다."
    },
    {
      "condition": "진료팀이 시간을 늦추거나 다른 날로 조정을 권했다면",
      "option": "변경된 시간에 맞는 음식·물·복용약 지시와 통증이 생길 때 연락할 방법을 함께 받습니다.",
      "limit": "이미 오래 기다렸다는 이유로 더 오래 굶기면 해결된다고 생각하지 않습니다."
    }
  ],
  "unknown": "이 글로 아이에게 적용할 금식 시간이나 당일 진정 가능 여부를 정할 수 없습니다. 수면치료라는 표현만으로 사용하는 방법과 진정 깊이도 알 수 없으므로 실제 담당 진료팀의 개별 지시를 확인해야 합니다.",
  "prepare": [
    "음식·음료의 제품명이나 사진, 대략의 섭취량과 시각",
    "받아 둔 금식 안내문과 예약 시간, 평소 복용약 목록",
    "최근 감기·열·구토 등 건강 변화와 보호자가 연락 가능한 번호"
  ],
  "localHeading": "천안에서 아이의 치료 일정을 다시 확인한다면",
  "localAdvice": "천안에서 진료를 준비한다면 이동 거리와 무관하게 섭취 사실을 알게 된 즉시 예약한 진료팀에 연락하세요. 서울비디치과의 진료 장소는 천안 불당동입니다. 아이에게 적용할 방법과 당일 진행 여부는 실제 진료팀의 평가가 필요하며, 연락할 때 동행 보호자와 귀가 준비도 함께 확인해 두면 좋습니다.",
  "related": [
    {
      "title": "진정치료의 방법과 준비를 이해하는 가이드",
      "href": "/guide/regret/sedation"
    },
    {
      "title": "아이의 충치가 많아 전신마취를 권유받았을 때",
      "href": "/concerns/child-extensive-cavities-general-anesthesia-decision"
    }
  ],
  "sources": [
    {
      "title": "AAP·AAPD — 소아 진정 전후 모니터링 지침, 2025 재확인",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_monitoringsedation25.pdf"
    },
    {
      "title": "GOSH — 소아 진정검사 준비와 금식 안내",
      "href": "https://www.gosh.nhs.uk/conditions-and-treatments/procedures-and-treatments/your-child-having-mri-scan-under-sedation/"
    },
    {
      "title": "Evelina London — 소아 전신마취 준비와 음식·음료 안내",
      "href": "https://www.evelinalondon.nhs.uk/resources/patient-information/your-childs-anaesthetic.pdf"
    }
  ],
  "updated": "2026-12-28",
  "publishedAt": "2026-12-28T09:00:00+09:00"
},
{
  "slug": "root-canal-pain-medicine-combination-safety",
  "title": "신경치료 뒤 진통제를 먹어도 아파요. 집에 있는 약을 더 먹어도 될까요?",
  "region": "아산",
  "areaPath": "/area/asan",
  "topic": "신경치료 후 진통제 성분과 복용 확인",
  "concern": "통증을 더 견디기는 어렵지만 약을 겹쳐 먹을까 봐 불안해요",
  "description": "신경치료 뒤 처방약을 먹어도 아플 때, 집에 있는 진통제·감기약을 더하기 전에 성분과 실제 복용 기록을 확인하고 통증의 재평가를 요청하는 방법을 정리합니다.",
  "situation": "아산에서 신경치료를 받은 뒤 약을 먹었는데도 욱신거려 잠과 업무에 집중하기 어렵습니다. 집에 다른 진통제가 있지만 처방약과 함께 먹어도 되는지 모르겠고, 치과에 또 전화하면 통증을 과장하는 사람처럼 보일까 망설여집니다.",
  "answer": "통증이 남는다는 이유만으로 복용량을 늘리거나 집에 있는 약을 더하지 마세요. 처방약과 일반약의 제품명·성분·함량, 실제 먹은 양과 시각을 모아 치과나 약사에게 확인해야 합니다. 약의 조합을 점검하는 것과 치아의 통증 원인을 다시 평가하는 것은 함께 필요한 과정이며, 이 글로 개인별 약과 용량을 정할 수는 없습니다.",
  "checks": [
    "치과 처방약뿐 아니라 감기약·두통약 등 함께 먹은 모든 약의 포장과 설명서를 모읍니다.",
    "봉투에 적힌 예정 시간이 아니라 실제 먹은 시각과 양, 기억이 불확실한 부분을 기록합니다.",
    "통증의 변화와 붓기·물림 불편 등을 전하고 추가 복용과 재진 필요성을 확인합니다."
  ],
  "choices": [
    {
      "condition": "다른 이름의 진통제를 더 먹으려 한다면",
      "option": "성분이 겹치는지와 현재 건강 상태에 적합한지 먼저 치과 또는 약사에게 확인합니다.",
      "limit": "이름이나 포장이 다르다는 사실만으로 함께 먹을 수 있다고 판단하지 않습니다."
    },
    {
      "condition": "이미 더 먹었거나 안내량을 넘겼을 가능성이 있다면",
      "option": "제품과 양·시각을 알려 신속하게 전문가의 평가와 다음 행동 지시를 받습니다.",
      "limit": "지금 별다른 증상이 없다는 이유로 확인을 미루거나 이후 복용량을 혼자 맞추지 않습니다."
    }
  ],
  "unknown": "통증의 원인, 필요한 재진 시점, 추가할 수 있는 약은 치료 단계·건강 상태·현재 복용 내용을 확인해야 정할 수 있습니다. 이 글은 성인의 약 확인을 돕는 안내이며 소아의 용량이나 개인별 처방표가 아닙니다.",
  "prepare": [
    "처방전·약 봉투와 일반약의 제품명, 성분·함량이 보이는 사진",
    "실제 복용 시각·양과 감기약·상비약·다른 처방약·보충제 목록",
    "치료 날짜, 통증이 달라진 시점, 붓기와 씹을 때 느낌의 변화"
  ],
  "localHeading": "아산에서 약 확인과 재진을 함께 준비한다면",
  "localAdvice": "아산에서 천안 불당동으로 다시 방문해야 할지 고민된다면 치료한 치과에 증상과 복용 기록을 먼저 전달하세요. 약의 성분·중복 여부는 약사에게도 확인할 수 있지만 치아 상태의 판단은 진료가 필요할 수 있습니다. 서울비디치과의 진료 장소는 천안 불당동이며, 이동 전 평가의 시급성과 가져올 약 자료를 확인해 두면 좋습니다.",
  "related": [
    {
      "title": "통증과 치료 단계의 차이를 이해하는 신경치료 가이드",
      "href": "/guide/regret/root-canal"
    },
    {
      "title": "항생제를 먹고 나아졌다가 다시 아픈 치아가 걱정된다면",
      "href": "/concerns/toothache-returns-after-antibiotics"
    }
  ],
  "sources": [
    {
      "title": "AAE — 신경치료 후 통증 관리와 연락할 증상",
      "href": "https://www.aae.org/patients/your-office-visit/post-treatment-care/"
    },
    {
      "title": "ADA — 급성 치과 통증의 진통제 종류와 주의점",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/oral-analgesics-for-acute-dental-pain"
    },
    {
      "title": "FDA — 아세트아미노펜 중복 성분과 과량 복용 주의",
      "href": "https://www.fda.gov/consumers/consumer-updates/dont-overuse-acetaminophen"
    },
    {
      "title": "FDA — 일반 진통제의 안전한 사용 안내",
      "href": "https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/best-way-take-your-over-counter-pain-reliever-seriously-four-panel-brochure"
    },
    {
      "title": "NHS — 성인 파라세타몰의 복용 확인과 과량 복용 시 도움",
      "href": "https://www.nhs.uk/medicines/paracetamol-for-adults/"
    },
    {
      "title": "NHS — 치성 감염에서 응급 평가가 필요한 증상",
      "href": "https://www.nhs.uk/conditions/dental-abscess/"
    }
  ],
  "updated": "2026-12-28",
  "publishedAt": "2026-12-28T09:00:00+09:00"
},
{
  "slug": "periodontal-full-mouth-or-staged-treatment-visits",
  "title": "잇몸 속 치료를 하루에 몰아서 받을까요, 나누어 받을까요?",
  "region": "홍성",
  "areaPath": "/area/hongseong",
  "topic": "치주치료 방문 계획",
  "concern": "여러 번 오가기는 어렵지만 오래 치료받는 것도 걱정됩니다",
  "description": "홍성에서 치주염의 잇몸 속 치료 일정을 정할 때, 짧은 기간에 입 전체를 치료하는 방식과 구역별 분할 치료의 근거·부담·완료 및 재평가 계획을 구분합니다.",
  "situation": "홍성에서 치주염 검사를 받고 잇몸 속 치료가 필요하다는 설명을 들었습니다. 몇 번씩 일을 비우기는 어렵지만 한 번에 오래 누워 있는 것도 겁납니다. 나눠 받으면 덜 꼼꼼한지, 몰아서 받으면 몸에 무리가 될지 판단하기 어렵습니다.",
  "answer": "필요한 부위를 구역별로 여러 번 치료하는 방법과 입 전체의 기구치료를 짧은 기간에 시행하는 방법 모두 검토할 수 있습니다. 횟수만으로 효과의 우열을 정하기보다 전신 건강, 치료 범위, 진료를 견딜 수 있는 정도와 실제로 지킬 일정을 함께 봅니다. 초기 처치를 모아서 받더라도 이후 재평가와 관리가 끝나는 것은 아닙니다.",
  "checks": [
    "이번 일정에 포함된 치아와 잇몸 속 처치 범위를 검사표에서 확인합니다.",
    "긴 진료의 부담과 반복 방문의 부담을 구분해 알리고 건강 상태를 함께 평가받습니다.",
    "초기 처치 완료일, 반응을 확인할 날, 이후 관리 방문을 따로 설명받습니다."
  ],
  "choices": [
    {
      "condition": "반복해서 시간을 내기 어렵고 집중 치료를 원한다면",
      "option": "짧은 기간에 필요한 기구치료를 진행하는 계획이 내 상태에서 가능한지 문의합니다.",
      "limit": "이동을 줄이고 싶다는 이유만으로 전신 건강 평가나 필요한 재방문을 생략하지 않습니다."
    },
    {
      "condition": "오래 입을 벌리거나 누워 있는 일이 힘들다면",
      "option": "치료할 부위를 나누고 각 방문의 범위와 다음 일정을 함께 정합니다.",
      "limit": "몇 번으로 나눠야 안전하다는 고정 횟수는 없으며 개인 상태와 진료 계획을 확인합니다."
    },
    {
      "condition": "일정이 불확실해 중간에 그만둘까 걱정된다면",
      "option": "시작 전에 전체 처치 순서와 변경 시 연락 방법, 아직 치료하지 않은 부위를 확인합니다.",
      "limit": "일부가 편해졌다는 이유로 남은 치료가 필요 없어졌다고 스스로 판단하지 않습니다."
    }
  ],
  "unknown": "글이나 예약 가능한 날짜만으로 어느 방식이 적합한지 정할 수 없습니다. 같은 치주염 진단에서도 필요한 부위와 건강 조건, 진료 중 불편은 다를 수 있습니다.",
  "prepare": [
    "최근 잇몸 검사와 치료 계획, 이미 처치한 부위를 아는 만큼 정리한 내용",
    "복용약과 전신 질환, 이전 마취·긴 진료에서 겪은 불편",
    "비울 수 있는 날짜, 한 번에 가능한 체류 시간과 이후 재방문 제약"
  ],
  "localHeading": "홍성에서 잇몸 치료 일정을 잡는다면",
  "localAdvice": "홍성에서 천안 불당동으로 오갈 때는 왕복 이동과 진료 시간을 함께 계산해 알려 주세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 예약 전 집중 치료 가능 여부를 확정받기보다 검사·처치·재평가를 구분해 상담하고, 실제 가능한 일정은 진찰 후 안내받습니다.",
  "related": [
    {
      "title": "잇몸치료의 목표와 한계부터 살펴보기",
      "href": "/guide/regret/gum"
    },
    {
      "title": "최근 스케일링 뒤 잇몸 속 치료를 권유받았다면",
      "href": "/concerns/deep-gum-treatment-after-recent-scaling"
    },
    {
      "title": "치료가 끝난 뒤 유지관리는 왜 필요한가요?",
      "href": "/concerns/periodontal-maintenance-every-three-months"
    }
  ],
  "sources": [
    {
      "title": "Sanz 등 · EFP 2020 치주염 S3 진료지침 R2.3: 기구치료 일정의 선택",
      "href": "https://onlinelibrary.wiley.com/doi/full/10.1111/jcpe.13290"
    },
    {
      "title": "SDCEP · 입 전체 집중 치료와 구역별 치료의 일정 선택",
      "href": "https://www.periodontalcare.sdcep.org.uk/guidance/planning-treatment/appointment-planning/"
    },
    {
      "title": "SDCEP · 단계별 치주치료와 재평가",
      "href": "https://www.periodontalcare.sdcep.org.uk/guidance/planning-treatment/stepwise-approach/"
    },
    {
      "title": "SDCEP · 치주 기구치료 중 마취와 불편 조절",
      "href": "https://www.periodontalcare.sdcep.org.uk/guidance/treatment-components/pmpr/anaesthesia/"
    }
  ],
  "updated": "2026-12-29",
  "publishedAt": "2026-12-29T09:00:00+09:00"
},
{
  "slug": "tooth-whitening-in-office-or-dentist-supervised-home",
  "title": "치과에서 하는 미백과 집에서 하는 맞춤 미백, 무엇이 나을까요?",
  "region": "예산",
  "areaPath": "/area/yesan",
  "topic": "성인 미백 방법 선택",
  "concern": "매일 직접 관리할 자신도, 여러 번 치과에 갈 여유도 부족합니다",
  "description": "예산에서 성인 치아 미백을 고민할 때 치과 감독하의 맞춤 트레이 미백과 진료실 미백을 비교하며, 생활 일정·사용 부담·점검·시림 대응을 기준으로 선택하는 방법을 살펴봅니다.",
  "situation": "예산에서 미백 상담을 받았는데 치과에서 하는 방법과 맞춤 장치를 받아 집에서 하는 방법을 들었습니다. 집에서 하면 덜 효과적일까 걱정되고, 매일 정해진 사용을 지킬 자신도 없습니다. 그렇다고 진료실 미백을 위해 시간을 크게 비우는 것도 쉽지 않습니다.",
  "answer": "치과에서 검사하고 개인별 사용법을 안내하는 맞춤 트레이 미백도 치과 감독하에 진행하는 방법입니다. 온라인 제품을 스스로 고르는 것과 구분하세요. 어느 쪽이 더 나은지는 현재 치아 상태와 원하는 변화, 집에서 실행할 수 있는 계획, 진료실 체류와 점검 부담을 함께 놓고 상담합니다. 방식만으로 특정 밝기나 완료 날짜를 보장하지 않습니다.",
  "checks": [
    "치과에서 권한 홈미백이 맞춤 트레이·개별 사용 안내·점검을 포함하는지 확인합니다.",
    "미백 전 시림과 잇몸 상태, 기존 수복물과 원하는 색의 범위를 설명받습니다.",
    "각 방식의 사용 또는 방문 계획, 불편 시 연락 방법, 전체 비용 항목을 비교합니다."
  ],
  "choices": [
    {
      "condition": "집에서 정해진 사용 계획을 이어 갈 수 있다면",
      "option": "맞춤 트레이의 적합성을 확인하고 사용·보관·점검 방법을 배워 진행하는 선택을 상담합니다.",
      "limit": "집에서 한다는 이유로 시간을 임의로 늘리거나 다른 제품을 함께 추가하지 않습니다."
    },
    {
      "condition": "직접 사용하는 과정이 부담스럽고 진료 시간을 확보할 수 있다면",
      "option": "진료실에서 시행하는 과정과 예상 방문, 중간에 불편을 알릴 방법을 설명받습니다.",
      "limit": "의료진이 시행해도 시림이나 잇몸 자극이 전혀 없거나 한 번에 끝난다고 보장되지 않습니다."
    },
    {
      "condition": "행사 날짜나 두 방식의 비용 차이 때문에 조급하다면",
      "option": "원하는 변화와 가능한 일정, 점검과 추가 비용을 함께 확인한 뒤 목표를 조정합니다.",
      "limit": "더 비싼 방식이 항상 더 적합하거나 두 방식을 모두 해야 한다고 판단하지 않습니다."
    }
  ],
  "unknown": "검사 없이 미백 반응과 최종 색, 필요한 기간을 예측할 수 없습니다. 사진 속 밝기나 다른 사람의 회차를 본인의 결과 기준으로 삼기 어렵습니다.",
  "prepare": [
    "현재 시린 부위와 예전 미백 경험, 앞니 레진·크라운 등 치료 이력",
    "일주일의 실제 생활표와 집에서 사용을 이어 가기 어려운 시간대",
    "신경 쓰이는 색의 위치, 행사 날짜, 설명받은 두 방법의 견적 내용"
  ],
  "localHeading": "예산에서 미백 방법을 비교하고 있다면",
  "localAdvice": "예산에서 방문할 때는 상담·트레이 확인·진료실 시행·경과 점검 중 어떤 목적으로 오는지 먼저 문의하세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 특정 미백 방식의 제공 여부나 당일 가능 범위는 예약과 진찰에서 확인하며, 이동 부담까지 포함해 계획을 상의합니다.",
  "related": [
    {
      "title": "미백의 기대 변화와 부담을 함께 살펴보기",
      "href": "/guide/regret/whitening"
    },
    {
      "title": "미백 뒤 시려서 계속할지 고민된다면",
      "href": "/concerns/sensitive-teeth-after-whitening"
    },
    {
      "title": "미백 뒤 기존 크라운·레진 색이 달라 보인다면",
      "href": "/concerns/whitening-existing-crown-filling-color-mismatch"
    }
  ],
  "sources": [
    {
      "title": "미국치과의사협회 ADA · 미백 방식, 환자 평가와 이상 반응",
      "href": "https://www.ada.org/resources/ada-library/oral-health-topics/whitening"
    },
    {
      "title": "ADA MouthHealthy · 진료실 미백과 치과에서 제공하는 홈미백",
      "href": "https://www.mouthhealthy.org/all-topics-a-z/teeth-whitening/"
    },
    {
      "title": "NHS · 미백 전 검사, 맞춤 장치와 과정·불편 안내(2025 검토)",
      "href": "https://www.nhs.uk/tests-and-treatments/teeth-whitening/"
    }
  ],
  "updated": "2026-12-29",
  "publishedAt": "2026-12-29T09:00:00+09:00"
},
{
  "slug": "child-dental-treatment-parent-presence-choice",
  "title": "아이 충치 치료 때 보호자는 밖에서 기다리래요. 혼자 두어도 괜찮을까요?",
  "region": "당진",
  "areaPath": "/area/dangjin",
  "topic": "소아 충치 치료 중 보호자 동반 결정",
  "concern": "아이를 두고 나오면 버렸다고 느낄까 봐 걱정돼요",
  "description": "소아 충치 치료에서 보호자에게 밖에서 기다려 달라는 제안을 받았을 때, 아이의 마음과 치료 필요를 함께 살피며 동반 역할·연락·다시 만날 계획을 상의하는 방법입니다.",
  "situation": "당진에서 아이 충치 치료를 받으러 왔는데 보호자는 대기실에서 기다려 달라는 말을 들었습니다. 아이는 손을 놓지 않고, 그대로 나오면 혼자 무서운 일을 견디게 하는 것 같습니다. 그렇다고 같이 있겠다고 하면 치료를 방해하는 부모로 보일까 봐 말을 꺼내기 어렵습니다.",
  "answer": "보호자가 함께 있는 편과 밖에 있는 편 중 하나가 모든 아이에게 더 낫다고 단정할 수는 없습니다. 왜 분리를 제안하는지, 아이는 어떻게 생각하는지, 오늘 어떤 치료를 할지 먼저 듣고 동반 여부와 보호자 역할을 상의하세요. 밖에서 기다리는 경우에도 상황을 어떻게 전달받고 필요할 때 계획을 다시 논의할지 정해 두는 것이 중요합니다.",
  "checks": [
    "밖에서 기다려 달라는 이유가 아이와의 의사소통을 위한 것인지, 진료 환경의 제한인지 구체적으로 묻습니다.",
    "아이가 표현하는 걱정과 과거 진료 경험을 먼저 전달하고, 오늘 보호자 동반 여부를 상의합니다.",
    "치료 중 불편을 알리는 방법, 보호자에게 연락하는 방법, 계획을 다시 확인할 상황을 함께 정합니다."
  ],
  "choices": [
    {
      "condition": "아이와 보호자 모두 동반을 원한다면",
      "option": "진료실 안에서 보호자가 할 수 있는 역할과 가능한 범위를 설명받습니다.",
      "limit": "같이 들어가면 반드시 울지 않거나 치료가 완료된다는 뜻은 아닙니다."
    },
    {
      "condition": "설명을 듣고 밖에서 기다려 보기로 했다면",
      "option": "아이에게 보호자가 기다릴 곳과 다시 만날 계획을 알리고, 진료팀과 연락 방법을 확인합니다.",
      "limit": "보호자가 나오는 것을 아이를 혼내는 방식으로 쓰거나 이후 모든 방법에 동의한 것으로 생각하지 않습니다."
    }
  ],
  "unknown": "이 글만으로 아이에게 맞는 입실 방식을 결정할 수 없습니다. 아이의 발달·의사소통·과거 경험, 통증과 치료의 급함, 실제 진료 환경을 확인해야 합니다. 특정 치과의 보호자 입실 방침이나 당일 치료 가능 여부를 대신 정하지 않습니다.",
  "prepare": [
    "아이에게 어려웠던 진료 상황과 편하게 반응했던 설명 방식",
    "동행할 보호자, 아이가 원하는 도움과 걱정하는 점",
    "오늘 꼭 확인할 치료 목적과 대기 중 연락받을 방법"
  ],
  "localHeading": "당진에서 아이와 함께 방문할 계획이라면",
  "localAdvice": "당진에서 천안까지 일정을 맞췄다면 예약할 때 보호자 동반 안내를 먼저 물어보세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 동행 보호자가 바뀌는 날에는 이전에 상의한 내용과 아이의 걱정을 함께 전달하고, 오늘 가능한 진료 범위는 담당 진료팀과 확인하세요.",
  "related": [
    {
      "title": "아이의 치과 진료를 결정할 때 살펴볼 조건",
      "href": "/guide/inside-out/pediatric"
    },
    {
      "title": "아이의 몸을 잡는 방법을 별도로 제안받았다면",
      "href": "/concerns/child-dental-protective-stabilization-consent-choice"
    },
    {
      "title": "아이 충치를 단계적으로 치료하는 계획",
      "href": "/concerns/child-cavity-interim-restoration-staged-treatment"
    }
  ],
  "sources": [
    {
      "title": "AAPD — 소아 행동 유도 지침, 2024 개정·2026 참고서 수록",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/bp_behavguide26.pdf"
    },
    {
      "title": "Dhar 등·AAPD — 비약물 행동 유도 임상지침, 2023",
      "href": "https://www.aapd.org/globalassets/media/policies_guidelines/g_behaviorguidance.pdf"
    }
  ],
  "updated": "2026-12-29",
  "publishedAt": "2026-12-29T09:00:00+09:00"
},
{
  "slug": "clear-aligner-refinement-after-last-tray",
  "title": "투명교정 마지막 장치까지 썼는데 더 만들어야 한대요. 처음 계획이 잘못된 걸까요?",
  "region": "서산",
  "areaPath": "/area/seosan",
  "topic": "투명교정 첫 장치 세트 후 추가 교정 결정",
  "concern": "끝나는 날만 기다렸는데 다시 시작하는 것 같아 지쳤어요",
  "description": "투명교정 첫 세트를 모두 착용한 뒤 추가 장치를 제안받았을 때, 남은 치료 목표와 기간·비용·종료 및 유지 계획을 구분해 상담하는 방법을 정리합니다.",
  "situation": "서산에서 정기적으로 교정 진료를 다니며 마지막 번호의 투명장치만 기다렸습니다. 이제 끝날 줄 알았는데 추가 장치를 다시 만들자는 말을 들으니 처음 계획이 틀린 것인지, 내가 덜 착용해서 이렇게 됐는지 혼란스럽습니다. 더 낼 비용과 다시 이어질 방문도 걱정됩니다.",
  "answer": "첫 세트가 끝났다는 사실과 교정 목표가 달성됐다는 판단은 같지 않습니다. 추가 장치가 제안됐다는 이유만으로 실패라고 단정할 수도, 당연히 모두 필요한 과정이라고 받아들일 수도 없습니다. 현재 검사에서 남은 문제가 무엇인지, 더 움직였을 때의 이익과 한계는 무엇인지, 종료·유지로 넘어가는 선택과 어떻게 다른지 설명받으세요.",
  "checks": [
    "처음 합의한 목표와 현재 상태를 같은 기준으로 비교해 달라고 요청합니다.",
    "추가 장치로 바꾸려는 치아 배열이나 맞물림의 문제를 구체적으로 짚어 봅니다.",
    "추가 치료의 예상 범위·재평가 시점·비용과 기다리는 동안 사용할 장치 지시를 확인합니다."
  ],
  "choices": [
    {
      "condition": "현재 남은 문제가 설명되고 추가 치료에 동의한다면",
      "option": "새 목표와 평가 기준, 필요한 방문 및 비용을 수정된 계획으로 확인합니다.",
      "limit": "추가 세트의 장수만으로 종료일이나 완성된 결과가 보장되지는 않습니다."
    },
    {
      "condition": "더 치료할 이익과 부담 사이에서 망설여진다면",
      "option": "현재 상태에서 종료할 경우 남는 한계와 유지 계획을 담당 의료진에게 묻습니다.",
      "limit": "겉보기에 고르거나 마지막 번호라는 이유로 스스로 종료하고 착용을 중단하지 않습니다."
    }
  ],
  "unknown": "추가 교정이 필요한 이유와 적절한 범위는 실제 치아·맞물림·구강 상태와 이전 기록을 비교해야 알 수 있습니다. 추가 장치의 포함 횟수나 비용은 계약과 개별 계획에 따라 확인해야 하며, 이 글에서 무료 여부나 치료 기간을 확정할 수 없습니다.",
  "prepare": [
    "초기 상담에서 받은 치료 목표·예상 기간·비용 안내",
    "현재 사용 중인 장치의 번호와 실제 착용·교체 기록",
    "남은 불편, 본인이 원하는 개선점, 앞으로의 출장·이사 등 일정"
  ],
  "localHeading": "서산에서 추가 교정 방문을 계획한다면",
  "localAdvice": "서산에서 천안 불당동으로 진료를 다닌다면 새 장치를 받는 날뿐 아니라 상태 평가와 다음 확인 방문도 함께 물어보세요. 서울비디치과의 실제 진료 장소는 천안 불당동입니다. 개인별 진행 여부와 일정은 담당 진료팀이 확인해야 하므로 이동 부담과 중요한 일정을 미리 알려 계획을 상의하세요.",
  "related": [
    {
      "title": "교정의 목표·한계와 종료 후 유지관리",
      "href": "/guide/regret/orthodontics"
    },
    {
      "title": "진행 중인 투명장치가 잘 맞지 않는 경우",
      "href": "/concerns/clear-aligner-not-fitting-next-tray"
    },
    {
      "title": "교정 후 유지장치를 오래 써야 하는 부담",
      "href": "/concerns/orthodontic-retainer-how-long-lifelong-burden"
    }
  ],
  "sources": [
    {
      "title": "AAO — 교정 계획 변경·추가 장치·유지에 관한 확인 질문",
      "href": "https://aaoinfo.org/resources/at-home-orthodontics/"
    },
    {
      "title": "FDA — 투명교정 장치의 치료 과정과 환자 안내",
      "href": "https://www.fda.gov/medical-devices/dental-devices/clear-dental-aligners"
    },
    {
      "title": "BOS — 교정 치료 목표·한계·변경 계획 설명 원칙",
      "href": "https://bos.org.uk/wp-content/uploads/2026/01/Orthodontic-Standards-Document-2025.pdf"
    },
    {
      "title": "Shamir B. Mehta·GDC — 투명교정의 기대·기간·추가 비용 설명, 2025",
      "href": "https://www.gdc-uk.org/news-blogs/blog/detail/blogs/2025/03/19/clear-aligner-treatment-what-can-we-learn-from-complaints-and-concerns"
    }
  ],
  "updated": "2026-12-29",
  "publishedAt": "2026-12-29T09:00:00+09:00"
}
]

export const noteRegions = ['천안', '아산', '홍성', '예산', '당진', '서산'] as const
export const noteTopics = [...new Set(patientNotes.map(n => n.topic))]

// Publication is evaluated on every request. Draft/future notes remain available only in previews.
export function visiblePatientNotes(preview = false, now = Date.now()): PatientNote[] {
  return preview ? patientNotes : patientNotes.filter(note => note.publishedAt && Date.parse(note.publishedAt) <= now)
}
