-- 0016_journey_optout.sql
-- 광고 유입 기록 「거부」 목록 (BD-WEB-20261221-02, 원장 답변 A01). 전용 D1 bdbddc-journey(BD_JOURNEY_DB)에 적용.
-- 환자가 전화로 거부를 요청하면 관리자가 그 웹 예약번호를 여기에 넣는다. 그 번호의 광고 기록은 지우고 이후에도 남기지 않는다.
-- 예약 자체(R2 예약 파일·상태)는 건드리지 않는다. 항목: 웹 예약번호, 요청 처리 시각뿐.
-- 보존: 처리 후 180일 또는 그 예약이 삭제될 때까지. ⚠ 코드보다 먼저 적용할 것: 표가 없으면 연결 저장을 하지 않는다(안전 쪽 실패).
CREATE TABLE IF NOT EXISTS journey_optout (
  reservation_id TEXT PRIMARY KEY,
  requested_at   INTEGER NOT NULL   -- 처리 시각, ms
);
CREATE INDEX IF NOT EXISTS idx_journey_optout_at ON journey_optout(requested_at);
