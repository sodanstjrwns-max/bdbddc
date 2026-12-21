-- 0014_journey_links.sql
-- 광고 유입 경로 기록 (병원 요청 BD-WEB-20261221-01, 방식 A04 2026-12-21: 동의 창 없이 처리방침에 기재). 기본 꺼짐.
-- 별도 D1 bdbddc-journey(바인딩 BD_JOURNEY_DB)에 적용한다. 코드(src/lib/journey-pilot.ts)는 이 바인딩으로만 읽고 쓴다.
-- 항목: 웹 예약번호, 매체 구분, 유입 시각, 저장 시각, 한국시간 저장 일자.
-- 방문번호·쿠키·검색어·광고 클릭 ID·주소·IP·기기 정보·이름·연락처는 넣지 않는다.
-- 보존: 저장 후 180일(저장할 때와 관리자 집계를 볼 때 지난 행 삭제). 관리자가 예약을 지우면 그 예약번호의 행도 삭제.
-- 같은 예약번호(PRIMARY KEY)가 다시 오면 INSERT OR IGNORE 로 무시한다(덮어쓰지 않음).
CREATE TABLE IF NOT EXISTS journey_links (
  reservation_id  TEXT PRIMARY KEY,
  channel         TEXT NOT NULL CHECK (channel IN ('naver','google','meta','daangn','kakao','unknown')),
  touch_at        INTEGER NOT NULL,  -- 유입(광고로 첫 화면 열림) 시각, ms
  saved_at        INTEGER NOT NULL,  -- 연결 저장 시각, ms
  kst_day         TEXT NOT NULL      -- 한국시간 저장 일자 YYYY-MM-DD
);
CREATE INDEX IF NOT EXISTS idx_journey_links_day ON journey_links(kst_day, channel);
CREATE INDEX IF NOT EXISTS idx_journey_links_saved ON journey_links(saved_at);
