-- 0015_journey_daily_counts.sql
-- 광고 유입 익명 횟수 집계 후보 (병원 요청 BD-WEB-20261221-01-A02, 2026-12-21). 기본 꺼짐(BD_JOURNEY_COUNT_ON).
-- 「한국시간 날짜 × 매체」별 유입 횟수만. 방문자 수가 아니다(같은 사람의 여러 번 유입도 각각 1).
-- 쿠키·방문번호·IP·기기/브라우저 정보·주소·검색어·클릭 ID·예약번호 열이 없다. journey_links 와 결합하지 않는다.
-- 보존: 180일(관리자 조회 때 지난 날짜 삭제). 로컬 D1 에만 적용.
CREATE TABLE IF NOT EXISTS journey_daily_counts (
  kst_day TEXT NOT NULL,      -- 한국시간 날짜 YYYY-MM-DD
  channel TEXT NOT NULL CHECK (channel IN ('naver','google','meta','daangn','kakao','unknown')),
  hits    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (kst_day, channel)
);
