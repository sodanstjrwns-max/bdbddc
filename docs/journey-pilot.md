# 광고 유입 경로 연결 시범 (BD-WEB-20261221-01)

2026-12-21 작성. 가지 `dev/bd-journey-pilot`. **운영 미반영, 기본 꺼짐.** 이 문서의 켜는 절차는 대표·원장 승인 뒤에만 실행한다.

## 무엇을 하나

| 구분 | 내용 | 스위치 | 상태 |
|---|---|---|---|
| 동의 연결 (A01, 확정) | 광고로 온 첫 화면의 선택 동의 띠에서 동의한 분만, 예약 신청이 저장된 뒤 그 예약번호에 광고 매체 하나를 병원 전용 저장소에 한 번 연결 | `BD_JOURNEY_ON=1` | 꺼짐 |
| 익명 유입 횟수 (A02, 후보) | 「한국시간 날짜 × 매체」 유입 **횟수**만 센다(방문자 수 아님) | `BD_JOURNEY_COUNT_ON=1` | **꺼짐 · 동의 없이 운영하지 않음(미승인)** |

코드: `src/lib/journey-pilot.ts`(동의·연결·철회·집계), `src/lib/journey-count.ts`(익명 횟수), `public/static/bd-journey.js`(화면), `privacy.html` 제8조 끝 숨김 문단, `migrations/0014_journey_links.sql`, `migrations/0015_journey_daily_counts.sql`. 시험: `node scripts/test-journey-pilot.mjs`.

## 확정된 기간 (2026-12-21 대표 결정)

| 항목 | 값 | 비고 |
|---|---|---|
| 같은 탭 임시 보관 | 30분 | 동의 뒤에만 sessionStorage 에 매체·방문번호·유입 시각. 동의 전에는 아무것도 저장하지 않음 |
| 동의 효력 | 발급 뒤 24시간 | 이 동안만 새 연결을 만든다. 지나면 광고로 다시 올 때 동의 띠를 다시 보여 주고, 재동의하면 새 영수증 |
| 동의 표시 쿠키 수명 | 180일 | `__Host-bd-journey-consent`(HttpOnly·Secure·SameSite=Lax). 철회 수단을 보존기간 동안 유지하려는 것 |
| 연결 기록 보존 | 180일 | 저장할 때·관리자 집계를 볼 때 지난 행 삭제. 관리자가 예약을 지우면 그 예약번호의 연결도 삭제 |

## 광고 쪽에 넣을 값 (유료 매체 판별)

utm 기준으로만 판별한다. 아래 외의 조합은 유료 표시(`utm_medium`)가 있으면 「미확인」, 없으면 광고 유입으로 보지 않는다.

| 매체 | 광고 랜딩 주소에 넣을 값 | 설명 |
|---|---|---|
| 네이버 검색광고 | 넣지 않아도 됨 | 사이트의 기존 변환 코드(`scripts/tracking-head.html` naver-utm 블록)가 `n_media`·`n_keyword`·`NaPm` 을 보고 `utm_source=naver&utm_medium=cpc` 를 자동으로 붙인다 |
| 구글 광고 | 넣지 않아도 됨 | 자동 태그의 `gclid` 가 있으면 구글. 수동 utm 을 쓴다면 `utm_source=google&utm_medium=cpc` |
| 메타(페이스북·인스타그램) | `utm_source=meta&utm_medium=paid_social` | `fbclid` 만으로는 유료로 보지 않는다(일반 공유 링크에도 붙음) |
| 카카오 키워드광고 | `utm_source=kakao&utm_medium=keyword` | |
| 당근 | `utm_source=daangn&utm_medium=display` | |

유료로 보는 `utm_medium`: cpc, ppc, paid, paid_search, paid_social, paidsocial, cpm, display, ad, ads, sa, da, keyword, banner. 매체 이름 별칭(facebook·instagram→meta, karrot→daangn 등)도 받지만 위 표의 값을 쓰는 것을 권장한다. 검색어·클릭 ID·전체 주소는 저장하지 않는다.

## 익명 유입 횟수(A02) — 동의 없이 운영하지 않음(미승인)

현재 코드는 있으나 꺼져 있다. 켜려면 아래가 모두 갖춰져야 한다.

1. 동의 없이 운영해도 되는지 대표·원장 승인(개인정보 처리방침 기재 여부 포함).
2. User-Agent 를 저장 없이 봇 판정에만 쓰는 방식이 「기기·브라우저 정보를 집계에 쓰지 않는다」는 조건에 맞는지 검토 결론(현재 방식 유지 결정, 저장·기록 없음).
3. 위조 요청으로 숫자를 부풀릴 수 있다는 한계(IP 를 쓰지 않으므로 횟수 제한 불가)를 알고 참고 지표로만 쓰기로 합의.
4. 한계: 새로고침·뒤로가기는 화면이 알려 주는 열림 방식으로만 제외, 다른 탭 재열림은 다시 셈, 같은 사람의 여러 번 유입은 각각 셈, 스크립트를 실행하는 검수 봇 중 일반 브라우저처럼 보이는 것은 못 거름, 스크립트 차단 시 빠짐.

## 운영에서 켜는 절차 (실행하지 말 것 — 승인 뒤에만)

권장: 기존 운영 DB(`bdbddc-production`)와 분리한 **새 D1** 을 만들어 `BD_JOURNEY_DB` 로만 연결한다. 시범 데이터가 예약·회원 표와 같은 DB 에 섞이지 않고, 끝낼 때 DB 하나만 지우면 된다.

1. 새 D1 만들기: `npx wrangler d1 create bdbddc-journey` → 나온 `database_id` 기록.
2. `wrangler.jsonc` 의 `d1_databases` 에 추가:
   `{ "binding": "BD_JOURNEY_DB", "database_name": "bdbddc-journey", "database_id": "<위 값>" }`
3. 마이그레이션(새 DB 에만):
   `npx wrangler d1 execute bdbddc-journey --remote --file=migrations/0014_journey_links.sql`
   (A02 를 켤 때만) `npx wrangler d1 execute bdbddc-journey --remote --file=migrations/0015_journey_daily_counts.sql`
4. 비밀값 등록(관리자 세션 서명값과 다른 32자 이상 임의값):
   `openssl rand -base64 48 | npx wrangler pages secret put BD_JOURNEY_SECRET --project-name seoul-bd-dental`
5. 처리방침 운영 반영: `privacy.html` 최종 수정일을 그날로 바꾸고 함께 배포(문단은 스위치가 켜져야 보인다).
6. 배포 후 스위치: Pages 설정 → 환경 변수 `BD_JOURNEY_ON=1`(Production) → 재배포. A02 는 승인 전까지 넣지 않는다.
7. 확인: `/api/journey/config` 가 `{"on":true,...}`, 광고 주소(`?utm_source=naver&utm_medium=cpc`)로 열면 띠가 보이는지, `/privacy#journey-consent` 문단·철회 단추, 관리자 `/api/admin/journey/daily`.

### 되돌리는 법

- 즉시 끄기: 환경 변수 `BD_JOURNEY_ON` 삭제(또는 `0`) → 재배포. 설정 API 가 `{on:false}` 가 되어 띠·처리방침 문단이 사라지고 화면 값은 지워진다. 철회 API 는 꺼져도 계속 동작한다.
- 기록까지 없애기: 보존 의무가 없으므로 `npx wrangler d1 delete bdbddc-journey` 후 `wrangler.jsonc` 의 바인딩 제거 → 재배포. 동의 표시 쿠키는 남아도 서명 비밀값을 지우면(`wrangler pages secret delete BD_JOURNEY_SECRET`) 무효.
- 코드 되돌리기: 이 가지의 커밋을 되돌리면 예약 처리기는 origin/main 과 같은 동작(시험이 예약 저장 본문 바이트 동일을 확인).

## 남은 확인

- 동의 띠 문구 최종 확인(원장).
- 처리방침 운영 반영일과 최종 수정일.
