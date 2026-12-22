-- 예약 변경 이력·원내 변경분(BD-WEB-20261222 결정 1~4, -05·-06). 운영 D1(DB 바인딩, bdbddc-production)용.
-- 환자 정보·신청 내용·광고 매체는 두지 않는다(예약번호·판·상태·재예약 연결 번호·시각만).
-- 스위치 BD_INTAKE_ON 을 켜기 전에 먼저 적용한다. 꺼진 채 배포만 할 때는 적용하지 않아도 된다(아무도 이 표를 읽거나 쓰지 않음).
-- 보관 기간 미정: 삭제는 BD_INTAKE_RETENTION_DAYS 를 줄 때만(개발안, 운영 기준 아님). 0017·0018 번호는 다른 가지가 쓴다.
CREATE TABLE IF NOT EXISTS intake_intent (
  op_key TEXT PRIMARY KEY,
  reservation_id TEXT NOT NULL,
  rev INTEGER NOT NULL,
  prev_rev INTEGER NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  previous_id TEXT,
  state TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS intake_intent_one_pending ON intake_intent(reservation_id) WHERE state = 'pending';
CREATE INDEX IF NOT EXISTS intake_intent_state_at ON intake_intent(state, at);
-- seq: 원내가 가져가는 순번(1부터 빈틈없이, 같은 batch 안에서 MAX+1). rev: 예약마다 1부터.
-- status: requested·changed·cancelled·deleted·withdrawn (원내에 보내는 값), internal_status: 관리자 화면 상태(보정 비교용, 원내에 안 보냄)
CREATE TABLE IF NOT EXISTS intake_events (
  seq INTEGER PRIMARY KEY,
  reservation_id TEXT NOT NULL,
  rev INTEGER NOT NULL,
  status TEXT NOT NULL,
  internal_status TEXT NOT NULL,
  previous_id TEXT,
  at INTEGER NOT NULL,
  UNIQUE(reservation_id, rev)
);
CREATE TABLE IF NOT EXISTS intake_tomb (
  reservation_id TEXT PRIMARY KEY,
  rev INTEGER NOT NULL,
  at INTEGER NOT NULL
);
