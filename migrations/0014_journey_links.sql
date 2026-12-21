-- 0014_journey_links.sql
-- 광고 매체 비공개 연결 시범 (병원 요청 BD-WEB-20261221-01, 2026-12-21). 기본 꺼짐.
-- 코드(src/lib/journey-pilot.ts)는 별도 바인딩 BD_JOURNEY_DB 로만 읽고 쓴다. 바인딩이 없으면 아무것도 저장하지 않는다.
-- 항목: 웹 예약번호, 임의 방문번호(crypto.randomUUID), 매체 구분, 유입 시각, 저장 시각, 한국시간 저장 일자, 동의 문구판, 동의 영수증 nonce(철회용).
-- 검색어·광고 클릭 ID·전체 주소·이름·연락처는 넣지 않는다.
-- 보존: 저장 후 180일. 저장할 때와 관리자 집계를 볼 때 지난 행을 지운다(DELETE ... WHERE saved_at < 지금-180일).
-- 같은 예약번호(PRIMARY KEY)·같은 방문번호(UNIQUE)가 다시 오면 INSERT OR IGNORE 로 무시한다(덮어쓰지 않음).
CREATE TABLE IF NOT EXISTS journey_links (
  reservation_id  TEXT PRIMARY KEY,
  visit_id        TEXT NOT NULL UNIQUE,
  channel         TEXT NOT NULL CHECK (channel IN ('naver','google','meta','daangn','kakao','unknown')),
  touch_at        INTEGER NOT NULL,  -- 유입(첫 화면 열림) 시각, ms
  saved_at        INTEGER NOT NULL,  -- 연결 저장 시각, ms
  kst_day         TEXT NOT NULL,     -- 한국시간 저장 일자 YYYY-MM-DD
  consent_version TEXT NOT NULL,
  consent_ref     TEXT NOT NULL      -- 동의 영수증의 임의 nonce. 철회 때 그 동의로 연결된 기록을 찾는 데만 쓴다
);
CREATE INDEX IF NOT EXISTS idx_journey_links_day ON journey_links(kst_day, channel);
CREATE INDEX IF NOT EXISTS idx_journey_links_saved ON journey_links(saved_at);
CREATE INDEX IF NOT EXISTS idx_journey_links_consent ON journey_links(consent_ref);
