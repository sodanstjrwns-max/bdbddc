# 광고 유입 경로 기록 (BD-WEB-20261221-01)

2026-12-21 작성. A04 는 운영 반영됨. 후속 BD-WEB-20261221-02 는 단계 배포: 1차(완료 화면 보호) 운영 반영, 2차 묶음 = 가지 `release/bd-journey-2`(후보 2 유지관리 + 후보 4 보완). 후보 3(원장 전용 보기)·후보 5(동의 대안)는 미반영 — 가지 `dev/bd-journey-02` 에 있음.

방식 A04(2026-12-21 원장 결정): 동의 띠가 화면을 너무 차지해 **동의 창 없이, 개인정보 처리방침에 적는 방식**으로 간다.
환자 화면에 새로 보이는 요소는 없다.

> **고지·동의 방식은 별도 검토 대상이다.** 현행 처리방침 고지만으로 충분하다는 전제를 두지 않는다(원장 답변 02-A01).
> 「선택 동의 전에는 아무것도 저장하지 않는」 대안은 지우지 않고 별도 분기로 보존한다:
> 가지 `dev/bd-journey-pilot` 의 커밋 `7625d21e`(A03: 첫 화면 선택 동의 띠 + 서명 영수증 쿠키 + 철회 API + 처리방침 철회 단추, 시험 14묶음).
> 검토 결과 동의 방식으로 바꿔야 하면 그 커밋에서 다시 시작한다.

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
| 카카오 키워드광고 | 넣지 않아도 됨(캠페인 「추적URL」 사용 중) | 추적URL 이 `utm_source`(매체 구분값)·`utm_medium=keyword`·`k_campaign`·`k_adgroup`·`k_media`·`k_keyword` 등과 `kclid` 를 자동으로 붙인다. 화면은 `kclid` 또는 `k_*` 가 있으면 kakao 로 본다(가지 dev/bd-journey-02). 출처: 카카오비즈니스 가이드 키워드광고 > 광고 만들기 > 추적URL 제공 파라미터, 카카오 클릭 ID 문서 |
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

## 후속 BD-WEB-20261221-02 — 2차 배포 묶음 `release/bd-journey-2`

원장 답변 02-A01·A02: 운영 저장소는 어떤 형태로도 조회하지 않는다(첫 실수신은 원장이 관리자 화면에서 직접 확인). 기록 삭제·거부는 예약 취소로 이어지지 않는다. A04 운영 방식은 바꾸지 않는다.

> **고지·동의 방식은 별도 검토 대상이다.** 현행 처리방침 고지만으로 충분하다는 전제를 두지 않는다. 법적 근거 확인 전에는 내원·수납과 연결하지 않는다.

### 배포 후보와 이 묶음

| 후보 | 내용 | 상태 |
|---|---|---|
| 1 | 예약 완료 화면 보호(Clarity 제외·처음부터 가림) + 시험 기준 고정 | 1차 운영 반영됨 |
| 2 | 유지관리: 정기 만료 정리·재시도·비식별 실패 알림, 거부·기록만 삭제(관리자), 조회 로그 주소 축소(새 행만) | **이 묶음** |
| 4 | 보완: 탭 값 30분 만료 타이머, 카카오 추적URL 표식(kclid·k_*), 원내 가상 규격 함수, 관리자 상세 「웹 예약번호」(관리자만) | **이 묶음** |
| 3 | 원장 전용 정확 보기(패스키 우선 재인증·실패 제한·5분, 0017, `/admin/journey-owner`) | 미반영, 가지 `dev/bd-journey-02` 에 있음 |
| 5 | 동의 대안 스위치(`BD_JOURNEY_CONSENT_MODE`, 0018)·한 줄 띠 | 미반영, 가지 `dev/bd-journey-02` 에 있음(원래 큰 띠 방식은 `dev/bd-journey-pilot` 7625d21e) |

- 이 묶음에는 원장 재인증에 의존하는 경로(원장 정확 보기, 원내 규격 내보내기 미리보기)가 **등록돼 있지 않다**. 시험에서 그 주소가 열리지 않는 것을 확인한다.
- `bd-journey.js` 가 바뀌어 캐시 버전을 `?v=20261221b` 로 올렸다(`scripts/tracking-head.html`, `src/lib/layout.ts` 두 곳).

### 2차 운영 반영 순서(운영 담당자)

1. 마이그레이션 0016 을 전용 D1 에 먼저 적용: `npx wrangler d1 execute bdbddc-journey --remote --file=migrations/0016_journey_optout.sql`
   (0016 이 없으면 새 코드는 연결 저장을 하지 않는다 — 안전 쪽 실패. 0017·0018 은 이 묶음에서 적용하지 않는다.)
2. 이 묶음을 main 에 합치고 사이트 배포(Pages). 배포 뒤 `/static/bd-journey.js?v=20261221b` 가 붙었는지 확인.
3. 크론 워커는 **다시 배포하지 않는다.** 이유: 운영 워커 `bdbddc-column-cron` 의 배포본(2026-08-12 15:07 UTC)과 저장소 `scripts/cron-worker` 마지막 커밋(36224241, 같은 날 22:12 UTC)이 일치하는지 확인되지 않았다. 다시 배포하면 지금 잘 돌고 있는 컬럼 자동발행 동작이 바뀔 수 있다.
   대신 180일 만료 정리를 **칼럼 크론 호출에 얹었다**: 배포된 워커가 버전과 무관하게 매일 09:00·12:00 KST 에 부르는 `POST /api/cron/publish-column`(`src/routes/column-auto-api.ts`)이 인증 통과 직후(dry=1 제외) `waitUntil` 로 정리(`purgeWithRetry`, 서버 3회 재시도, 멱등)를 함께 돌린다. 사이트 배포만으로 동작하고 새 비밀값도 없다.
   칼럼 응답(상태·본문·시점)은 바뀌지 않는다 — 응답이 정리를 기다리지 않고, 정리 오류는 밖으로 나가지 않는다(시험).
4. 확인(운영 저장소 조회 없이): 다음 날 컬럼 발행이 평소처럼 되는지, 정리 실패 메일이 오지 않는지. 실패 메일은 「광고 유입 기록 180일 만료 정리 실패 3회」만 담는다(예약번호·개인정보 없음).
   중복 억제: 새 저장소 없이 **같은 실행 인스턴스 안에서만** 한국시간 하루 1통. 인스턴스가 바뀌면 같은 날 더 갈 수 있다(상한 = 그날 칼럼 크론 호출 수, 저장소 코드 기준 재시도 라운드 포함 최대 10회 — 배포본은 미확인).
5. 되돌리기: 사이트를 이전 배포로. 0016 표는 남아 있어도 무해(이전 코드는 이 표를 쓰지 않음).

### 크론 워커 정보(코드 확인)

- 설정 파일: `scripts/cron-worker/wrangler.jsonc`(이름 `bdbddc-column-cron`, 진입 `index.ts`). 사이트 루트에 두면 빌드가 공개 배포하므로 `scripts/` 아래에 있다.
- 일정: `0 0 * * *`, `0 3 * * *`(UTC) = 매일 09:00·12:00 KST. 두 번 다 만료 정리를 부른다(멱등).
- 변수: `TARGET_URL`(설정 파일 vars). 비밀값: `CRON_SECRET`(`npx wrangler secret put CRON_SECRET -c scripts/cron-worker/wrangler.jsonc`, 이미 등록돼 있어야 컬럼 발행이 동작).
- 새 경로 `POST /api/cron/journey-purge` 인증: 헤더 `X-Cron-Secret` 가 사이트 쪽 `CRON_SECRET` 과 같아야 함(기존 컬럼 크론 토큰 재사용, 길이·값을 일정 시간 비교). 결과에는 예약번호가 없다.
- 실행 흐름: `scheduled()` 가 컬럼 발행(`trigger`)을 끝까지 기다린 뒤 `finally` 에서 만료 정리를 부른다 — 컬럼 발행이 실패해도 정리는 돈다. 서버 3회 × 워커 3라운드(20초 간격) 실패 시 `/api/cron/notify`(kind=journey)로 비식별 메일 1통.
- **현재 운영에는 쓰지 않는다**(위 3번: 워커 재배포 보류). `/api/cron/journey-purge` 경로와 워커의 `journeyPurge` 코드는 남겨 둔다 — 정리가 멱등이라 나중에 배포본·저장소 일치를 확인하고 워커를 배포하면 칼럼 크론 쪽 정리와 겹쳐도 결과가 같다.

### 1. 예약 완료 화면 보호(1차 반영됨)

- 환자 본인 화면 표시는 그대로. Clarity 를 완료 화면에서 아예 싣지 않는다(화면에 직접 넣어 두었던 조각 2개 제거, 공통 머리글 `scripts/tracking-head.html`·`src/lib/layout.ts` 의 Clarity 조각이 `/reservation/thank-you` 를 건너뜀 — 빌드 때 다시 끼워져도 싣지 않음).
- 접수번호·상담항목·희망일시·신청자 칸은 서버가 내려주는 HTML 에 처음부터 `data-clarity-mask="true"`(값을 채우기 전부터 가림, Clarity 가 늦게 떠도 안전).
- 완료 화면 주소는 쿼리·해시 없는 고정 주소, 문서 제목·OG 는 고정 문구, 측정 호출·dataLayer 에 번호·이름 없음(시험). 메타 픽셀·GTM 은 그대로 있고 화면 글자를 보내는 설정은 확인되지 않았다(GTM 컨테이너 설정은 저장소 밖이라 미확인).
- 시험: `node scripts/test-completion-privacy.mjs`.
### 2. 광고 기록 일시 중단·재개 (예약은 그대로)

1. 중단: `npx wrangler pages secret delete BD_JOURNEY_ON --project-name seoul-bd-dental` → 재배포(또는 다음 배포). 설정 API 가 `{on:false}` 가 되어 화면은 저장하지 않고 남은 값도 지운다. 서버는 본문에 값이 있어도 새로 남기지 않는다.
2. 예약·알림·전환 측정은 그대로. 기존 기록은 지우지 않고 보존(180일 정리는 계속).
3. 재개: `echo 1 | npx wrangler pages secret put BD_JOURNEY_ON --project-name seoul-bd-dental` → 재배포.
4. 가상 시험(묶음 22)에서 중단 중 예약 200·알림 발송·새 기록 없음·만료 정리 동작, 재개 뒤 다시 기록을 확인했다.
### 3. 삭제·거부·만료·로그

| 기능 | 경로 | 예약에 미치는 영향 |
|---|---|---|
| 번호 하나의 광고 기록 삭제 | `DELETE /api/admin/journey/links/:예약번호` (관리자, 같은 사이트 요청) | 없음 |
| 기간 삭제 | `POST /api/admin/journey/purge {scope:"range", from, to}` (한국시간 저장일) | 없음 |
| 전체 삭제 | `POST /api/admin/journey/purge {scope:"all", confirm:"광고 기록 전체 삭제"}` | 없음 |
| 거부(앞으로도 남기지 않기) | `POST /api/admin/journey/optout/:예약번호` → 기록 삭제 + 거부 목록(0016)에 번호·처리 시각 | 없음 |
| 예약 삭제 | 기존 `DELETE /api/admin/reservations/:id` → 광고 기록·거부 행도 삭제 | 예약 삭제(기존 그대로) |

- 거부는 웹 예약번호 단위. 같은 분의 다음 예약은 새 번호라 개인을 알아볼 수단이 없다(이름·연락처로 대조하지 않는다). 동의 방식 대안(후보 5, 미반영)에서는 철회가 브라우저 단위로 작동한다.
- 0016 은 코드보다 먼저 적용(거부 표가 없으면 연결 저장을 하지 않는 안전 쪽 실패).
- 180일 자동 삭제: 이미 배포된 컬럼 크론 워커가 매일 2회 부르는 `POST /api/cron/publish-column` 에 정리를 얹었다(인증 통과 직후, dry=1 제외, `waitUntil`). 워커 재배포 없이 동작, 새 예약·관리자 조회가 없어도 정리(시험), 칼럼 응답·발행과 무관. 서버 3회 실패 시 「광고 유입 기록 180일 만료 정리 실패 3회」만 메일(예약번호·개인정보 없음). 워커 쪽 `/api/cron/journey-purge` 호출 코드는 보류(배포본·저장소 일치 미확인).
- 탭 저장값: 페이지 로드마다 만료값 삭제 + 30분 타이머(탭을 열어 두기만 해도 삭제).
- 조회 로그(page_view_logs): 새로 쌓이는 행의 Referer 는 주소+경로만 남긴다(쿼리·해시 없음, 경로의 식별값은 `:id`). 광고 판별은 로그가 아니라 광고 유입 기록에서만. **과거 행은 고치지 않았다.** 정리 방안(결정 필요): ① 그대로 두고 보존기간을 정해 오래된 행부터 삭제, ② `UPDATE page_view_logs SET referer = substr(referer, 1, instr(referer, '?') - 1) WHERE instr(referer, '?') > 0` 처럼 쿼리만 잘라내기(운영 DB 직접 변경이라 별도 승인·백업 필요).
### 4. 유출 경로 점검 결과

- 광고 기록 값과 예약번호는 GA4·메타·네이버·카카오·PF 비콘·console 로 나가지 않는다(가상 시험에서 외부 호출 전수 확인). PF 비콘은 도메인·경로만 보낸다(`dashboard/src/beacon.ts`).
- Clarity: 공식 문서상 기본(Balanced) 모드는 입력란과 「민감하다고 판단한 내용(숫자·이메일 등)」만 가리고 일반 글자는 녹화한다. sessionStorage 나 fetch 본문을 수집한다는 설명은 문서에 없고, 스크립트를 내려받아 확인하지는 않았다(미확인). 광고 기록 값은 화면에 나타나지 않고, 예약 폼은 원래 가림, 완료 화면은 1차 배포(완료 화면 보호)부터 Clarity 를 싣지 않는다.
- 관리자 화면(`/admin/*`)에는 측정 스크립트가 주입되지 않는다(post-build 제외 목록).
### 5. 매체 표식

- 네이버: 머리글 변환 코드가 `n_media`·`n_query`·`NaPm` 을 보고 `utm_source=naver&utm_medium=cpc` 를 붙인다(실제 변환 코드로 시험).
- 구글: `gclid`. 메타: `utm_source=meta&utm_medium=paid_social`. 당근: `utm_source=daangn&utm_medium=display`.
- 카카오: 주소에 utm 을 중복으로 넣지 않는다. 키워드광고 추적URL 이 자동으로 붙이는 `kclid`·`k_campaign`·`k_adgroup`·`k_media`·`k_keyword` 가 있으면 kakao(공식 문서로 이름 확인, 값은 저장하지 않음). 실제 광고 클릭으로 붙는 모습은 확인하지 않았다(운영 확인 필요).
- 비유료 utm(`utm_source=blog` 등)·`fbclid` 만 있는 주소·비즈프로필(카카오 채널·네이버 플레이스·네이버 예약) 이동은 광고 유입·예약 실적으로 세지 않는다. 비즈프로필 이동은 기존처럼 클릭(의향) 이벤트로만 남는다.
### 6. 웹 원예약번호와 원내 대조

- 규격(가상) `bd-clinic-journey-v1`: `{ webReservationId, channel, savedAtMs }` — 변환·대응표 함수만 있다(`src/lib/journey-clinic.ts`). **이 묶음에는 내보내기 미리보기 경로가 없다**(원장 재인증에 의존하므로 후보 3 과 함께만 들어간다).
- 덴트웹 공식 전용 칸이 확인되기 전에는 **별도 원내 대응표**(웹 예약번호 → 매체)로만 쓴다. 환자 메모·진료기록·문자에는 적지 않는다. 대조는 웹 예약번호 정확 일치로만(전화번호·시간 자동 연결 없음).
- 번호 수명주기(코드 확인·시험): 상태·메모 변경(취소 포함)은 같은 번호·기록 유지, 예약 삭제는 예약 파일·목록·광고 기록 삭제, 취소 뒤 재예약은 새 번호.
- 관리자 예약 상세에 「웹 예약번호」 줄을 추가했다. 예약 관리 화면과 예약 API 는 관리자만 접근하고 직원 계정은 들어갈 수 없다(시험) — 직원에게는 보이지 않는다.
### 운영 전 필요한 결정(이 묶음 이후)

1. 고지·동의 방식 검토 결론(현행 유지 / 동의 대안 스위치 / 큰 띠 7625d21e).
2. 조회 로그(page_view_logs) 과거 행 정리 방안(위 3절).
3. 후보 3(원장 전용 보기) 반영 여부: 원장 비밀값 등록·보관 방법, 0017, 원장 기기 패스키 등록.
4. 원내 대응표를 실제로 쓸지와 덴트웹 전용 칸 확인. 규격 내보내기 경로는 그 전까지 넣지 않는다.
5. 카카오 추적URL 표식이 실제 광고 클릭에서 붙는지 광고 관리 화면에서 확인.
