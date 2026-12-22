-- 예약 변경 이력(의도 먼저·조건부 쓰기·멱등 재시도) — BD-WEB-20261222 결정 1·4. 운영 D1(DB 바인딩, bdbddc-production)에 적용.
-- 환자 정보·광고 매체는 두지 않는다(예약번호·판·상태·연결 번호·시각만). 보관 180일(기존 만료 정리 흐름에서 삭제).
-- 스위치 BD_INTAKE_ON 을 켜기 전에 먼저 적용한다. 0017·0018 번호는 다른 가지(dev/bd-journey-02)가 쓰므로 건너뛴다.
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
CREATE INDEX IF NOT EXISTS intake_intent_at ON intake_intent(at);
CREATE TABLE IF NOT EXISTS intake_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  reservation_id TEXT NOT NULL,
  rev INTEGER NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  previous_id TEXT,
  at INTEGER NOT NULL,
  UNIQUE(reservation_id, rev)
);
CREATE INDEX IF NOT EXISTS intake_events_at ON intake_events(at);
CREATE TABLE IF NOT EXISTS intake_tomb (
  reservation_id TEXT PRIMARY KEY,
  rev INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS intake_meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL);
