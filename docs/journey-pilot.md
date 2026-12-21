# 광고 유입 경로 기록 (BD-WEB-20261221-01)

2026-12-21 작성. 가지 `dev/bd-journey-pilot`. **기본 꺼짐.**

방식 A04(2026-12-21 원장 결정): 동의 띠가 화면을 너무 차지해 **동의 창 없이, 개인정보 처리방침에 적는 방식**으로 간다.
환자 화면에 새로 보이는 요소는 없다. 이전 안(A01~A03: 선택 동의 띠·서명 영수증 쿠키·철회 API)은 걷어냈다.

## 무엇을 하나

| 구분 | 내용 | 스위치 | 상태 |
|---|---|---|---|
| 광고 유입 경로 기록 (A04) | 광고로 온 분의 예약 신청이 저장된 뒤, 그 예약번호에 광고 매체·유입 시각·저장 시각을 병원 전용 저장소에 한 번 연결 | 비밀값 `BD_JOURNEY_ON=1` + 바인딩 `BD_JOURNEY_DB` | 꺼짐 |
| 익명 유입 횟수 (A02, 후보) | 「한국시간 날짜 × 매체」 유입 **횟수**만 셈(방문자 수 아님) | `BD_JOURNEY_COUNT_ON=1` | **꺼짐 · 운영하지 않음(미승인)** |

### 흐름

1. 화면(`public/static/bd-journey.js`): 주소에 광고 흔적(유료 utm 또는 gclid)이 있는 첫 화면에서만 `/api/journey/config` 에 켜짐 여부를 묻는다. 광고 흔적이 없으면 서버에 묻지도 않는다.
2. 켜짐이면 **매체 이름과 유입 시각 두 값만** 같은 탭 sessionStorage(`bd_journey_v1`)에 30분 둔다. 방문번호·쿠키는 만들지 않는다. 검색어·클릭 ID·주소는 저장하지 않는다. 꺼짐이면 아무것도 저장하지 않고 남은 값도 지운다.
3. 예약 폼(`reservation.html`) 제출 때 두 값을 본문 `bdJourney` 에 싣는다. 확인이 늦거나 실패해도 1.5초 안에 예약은 그대로 진행된다.
4. 서버(`src/lib/journey-pilot.ts`): 예약 R2 저장 성공 **뒤에만**(waitUntil), 스위치·바인딩이 있고, Origin 이 같은 사이트이고, 매체가 허용 목록(naver·google·meta·daangn·kakao·unknown)이고, 유입 시각이 30분 이내일 때 `journey_links` 에 한 번 넣는다(예약번호 기본 키, 재요청 무시). 실패해도 예약 응답·알림은 그대로.
5. 외부 전달 없음: GA4·메타·네이버·카카오·Clarity·console 어디에도 매체 기록·예약번호를 보내지 않는다. 기존 예약 전환(reservationAccepted)은 그대로 1회.
6. 삭제: 저장 후 180일 지나면 삭제(저장할 때·관리자 집계를 볼 때). 관리자가 예약을 지우면(`DELETE /api/admin/reservations/:id`) 그 연결도 삭제(스위치 무관). 환자 삭제 요청은 병원 전화(041-415-2892)로 받아 관리자가 해당 예약을 삭제한다.
7. 관리자 집계: `GET /api/admin/journey/daily?days=30` — 관리자만, 한국시간 저장 일자 × 매체 건수, 3건 미만은 「3 미만」.

처리방침: `privacy.html` 제8조 끝 「광고 유입 경로 기록」 문단(항상 보임), 최종 수정 2026년 12월 21일.

## 광고 쪽에 넣을 값 (유료 매체 판별)

utm 기준으로만 판별한다. 유료 표시(`utm_medium`)는 있는데 매체를 알 수 없으면 「미확인」, 유료 표시가 없으면 광고 유입으로 보지 않는다.

| 매체 | 광고 랜딩 주소에 넣을 값 | 설명 |
|---|---|---|
| 네이버 검색광고 | 넣지 않아도 됨 | 사이트의 기존 변환 코드(`scripts/tracking-head.html` naver-utm 블록)가 `n_media`·`n_keyword`·`NaPm` 을 보고 `utm_source=naver&utm_medium=cpc` 를 자동으로 붙인다 |
| 구글 광고 | 넣지 않아도 됨 | 자동 태그의 `gclid` 가 있으면 구글. 수동 utm 을 쓴다면 `utm_source=google&utm_medium=cpc` |
| 메타(페이스북·인스타그램) | `utm_source=meta&utm_medium=paid_social` | `fbclid` 만으로는 유료로 보지 않는다(일반 공유 링크에도 붙음) |
| 카카오 키워드광고 | `utm_source=kakao&utm_medium=keyword` | |
| 당근 | `utm_source=daangn&utm_medium=display` | |

유료로 보는 `utm_medium`: cpc, ppc, paid, paid_search, paid_social, paidsocial, cpm, display, ad, ads, sa, da, keyword, banner. 매체 이름 별칭(facebook·instagram→meta, karrot→daangn 등)도 받지만 위 표의 값을 권장한다.

## 운영에서 켜는 절차 (운영 담당자가 실행)

전용 D1 `bdbddc-journey`(id `a7dca612-8b83-4a43-bedb-43f4c02a6fb6`)는 이미 만들어져 있고, 이 가지의 `wrangler.jsonc` 에 `BD_JOURNEY_DB` 바인딩으로 들어 있다. 기존 운영 DB(`bdbddc-production`)와 분리돼 있다.

1. 마이그레이션(전용 DB 에만):
   `npx wrangler d1 execute bdbddc-journey --remote --file=migrations/0014_journey_links.sql`
   (0015 는 A02 를 켤 때만. 지금은 적용하지 않는다.)
2. 이 가지를 main 에 합치고 배포(처리방침 문단·최종 수정일 2026-12-21 이 함께 나간다).
3. 스위치: `echo 1 | npx wrangler pages secret put BD_JOURNEY_ON --project-name seoul-bd-dental` (비밀값 등록은 새 배포에 반영된다. 필요하면 재배포).
4. 확인:
   - `https://bdbddc.com/api/journey/config` → `{"on":true}`
   - 광고 주소(`/?utm_source=naver&utm_medium=cpc`)로 열면 화면 변화 없이 개발자 도구 sessionStorage 에 `bd_journey_v1 = {"channel":"naver","at":…}`
   - 관리자 로그인 뒤 `/api/admin/journey/daily`
   - `/privacy` 제8조 끝 「광고 유입 경로 기록」 문단

### 되돌리는 법

- 즉시 끄기: `npx wrangler pages secret delete BD_JOURNEY_ON --project-name seoul-bd-dental` (또는 값 0) → 재배포. 설정 API 가 `{on:false}` 가 되어 화면은 아무것도 저장하지 않고 남은 값도 지운다. 서버는 새 연결을 만들지 않는다. 관리자 예약 삭제 시 연결 삭제는 바인딩이 있는 한 계속 동작한다.
- 기록까지 없애기: `npx wrangler d1 execute bdbddc-journey --remote --command="DELETE FROM journey_links"` 또는 DB 삭제 후 바인딩 제거.
- 처리방침: 기능을 완전히 내리면 제8조 문단을 빼고 최종 수정일을 바꾼다.
- 코드 되돌리기: 이 가지의 커밋을 되돌리면 예약 처리기는 origin/main 과 같은 동작(시험이 꺼짐일 때 예약 저장 본문 바이트 동일을 확인).

## 익명 유입 횟수(A02) — 운영하지 않음(미승인)

코드(`src/lib/journey-count.ts`, `migrations/0015_journey_daily_counts.sql`)는 있으나 스위치가 없다. 켜려면 모두 필요하다.

1. 대표·원장 승인과 처리방침 기재 여부 결정.
2. User-Agent 를 저장 없이 봇 판정에만 쓰는 현재 방식이 익명 조건에 맞는다는 검토 결론.
3. 위조 요청으로 숫자를 부풀릴 수 있다는 한계(IP 를 쓰지 않으므로 횟수 제한 불가)를 알고 참고 지표로만 쓰기로 합의.
4. 한계: 새로고침·뒤로가기는 화면이 알려 주는 열림 방식으로만 제외, 다른 탭 재열림·같은 사람의 여러 번 유입은 각각 셈, 일반 브라우저처럼 보이는 검수 봇은 못 거름, 스크립트 차단 시 빠짐.

## 시험

`node scripts/test-journey-pilot.mjs` — 서버 처리기 전체와 화면 스크립트를 가짜 R2·메모리 SQLite 로 격리 실행(실제 예약·메일·운영 저장소 없음).
