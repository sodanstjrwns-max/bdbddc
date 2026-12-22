# 예약 변경 이력·원내 변경분 경로 — 개발안 (BD-WEB-20261222 결정 1~4, -05·-06)

> **개발안, 운영 기준 아님.** 가지 `dev/bd-intake-feed`의 개발 반영분이다. 아래 운영 반영 절차는 **실행하지 않았다.**
> push·배포·운영 D1/R2 조회·변경·비밀값 등록·토큰 발급·외부 전송·크론 워커 변경·광고/동의 설정 변경 없음.
> 개인정보 처리 근거가 확인되기 전에는 켜지 않는다. 보관 기간은 미정이라 실제 삭제는 기본 꺼짐이다.

## 무엇이 바뀌나

**스위치 `BD_INTAKE_ON`** (기본 꺼짐)
- 켜지면 신청(`POST /api/reservation`), 관리자 상태 변경(`PUT /api/admin/reservations/:id`), 삭제(`DELETE …`)가 다음 순서를 거친다.
  1. 의도 먼저: D1 `intake_intent`
  2. 조건부 쓰기: R2를 직전 판일 때만(`onlyIf` etag)
  3. 커밋: D1 batch로 의도 커밋 + `intake_events` 한 행(+ 삭제·철회면 `intake_tomb`)
- 같은 요청번호(`Idempotency-Key` 머리글)로 다시 오면 남은 단계만 하고 같은 응답을 준다. 알림은 다시 보내지 않는다.
- 꺼져 있으면 처리기 변경 전과 응답·저장 내용·외부 요청이 **완전히 같다**(시험 1번, 새 경로·요청번호 머리글 포함).
- **신규분부터만**: 켠 뒤 들어온 신청만 다룬다. 켜기 전 예약(판 없음)은 수정·삭제해도 기존 방식으로 처리하고 이력·변경분에 올리지 않는다. 켠 직후 과거 예약을 일괄로 올리는 동작은 없앴다(시험 6번).
- 상태가 그대로인 메모 수정은 이력을 만들지 않는다(판도 그대로).

**이력 한 행** = 순번(`seq`, 1부터 빈틈없이 — 같은 batch 안에서 MAX+1) · 웹 예약번호 · 판(`rev`, 예약마다 1부터) · 상태 · 내부 상태 · 재예약 연결 번호 · 시각.
이름·연락처·신청 내용·메모·진료·희망일·광고 매체·미디어 정보는 넣지 않는다(시험 2번).

| 일어난 일 | 원내에 주는 상태 |
|---|---|
| 신청 접수 | `requested` |
| 관리자 상태 변경(취소 제외)·재예약 연결 변경 | `changed` |
| 관리자 상태를 `cancelled`로 | `cancelled` |
| 관리자 삭제 | `deleted` |
| 관리자 「철회로 삭제」(`DELETE …?reason=withdrawn`) | `withdrawn` |

**원내 변경분 경로 `GET /internal/booking-changes/v1?after=N`** (스위치 `BD_INTAKE_FEED_ON`, 기본 꺼짐)
- 꺼지면 경로가 없던 때와 같다(지금 404).
- 켜지면 전용 읽기 토큰만 통과: `Authorization: Bearer <BD_INTAKE_FEED_TOKEN>`. 비교는 걸리는 시간이 받은 값에 달리지 않게 한다.
  - 토큰 미설정(또는 32자 미만) → 늘 403. 없음·틀림·형식 다름 → 401. 관리자 세션 쿠키·크론 비밀값으로는 못 읽는다.
  - 이력 스위치(`BD_INTAKE_ON`)가 꺼져 있으면 503.
- 모든 응답 `Cache-Control: no-store, private`, `X-Robots-Tag: noindex`. 기록(console)을 남기지 않는다.
- 응답: `{"events":[{"seq":1,"webReservationId":"rsv-…","rev":1,"status":"requested"}],"next":1,"hasMore":false}`
  - `after` = 마지막으로 처리한 순번(처음 0, 생략하면 0). `next` = 이번에 받은 마지막 순번(없으면 `after` 그대로). `limit` 선택(기본 100, 최대 500).
  - 지운 예약은 `deleted`·`withdrawn` 사실만 간다. 내용은 없고, 지운 뒤에는 어떤 경로로도 되살아나지 않는다.
- 접수·수납 회신, 광고 정보는 없다. 원내 쪽 반영(공식 연동·덴트웹 메모 방식)은 원내 담당이고 홈페이지 코드에 넣지 않았다.

**상태값 검증**: 허용 `pending`·`confirmed`·`completed`·`cancelled`·`noshow`, 그 밖은 400 「허용되지 않는 상태값입니다」. 빈 값은 지금처럼 「상태 안 바꿈」.

**재예약 연결 `previousId`**: 관리자 PUT 본문에 선택. 자기 자신·형식 틀림·없는 번호·삭제된 번호는 400. `null`이면 해제. 관리자 화면 입력 칸은 없다.

**보정(주기 조회)**: 기존 만료 정리 흐름(칼럼 크론 `publish-column`의 `waitUntil`)에 붙어 있고 새 크론은 없다. 저장 때 이력을 남기는 것이 기본이고, 보정은 빠진 것만 맞춘다.
1. 10분 넘게 버려진 의도 마무리(R2에 반영됐으면 커밋, 아니면 취소)
2. D1 장애 때 표시(`customMetadata.intake=pending`)만 남기고 저장한 신청 → 판 1(`requested`)
3. 스위치를 꺼 둔 동안 바뀐 상태 → `changed`/`cancelled`, 사라진 예약 → `deleted`(R2 목록을 끝까지 읽었을 때만)
4. 보관 기간 삭제는 `BD_INTAKE_RETENTION_DAYS`를 줄 때만(개발안, 기본 없음). 줘도 마지막 순번 행과 삭제 표시는 남긴다(순번이 1로 돌아가거나 지운 예약이 되살아나지 않게).

3회 실패하면 비식별 메일 1통. 칼럼 응답은 바뀌지 않는다.

**화면**
- 신청 폼(한·영·일 `reservation.html`): 제출마다 요청번호를 만들어 같은 제출의 재시도(연결 실패·5xx)에 다시 쓰고, 응답(2xx·4xx)을 받으면 비운다. 보내는 동안 다시 누르면 무시한다. 화면 모양은 그대로.
- 관리자(`admin/reservations.html`): 저장·삭제에 요청번호(같은 예약·같은 내용이면 재시도에 다시 씀), 저장 중 중복 클릭 무시, 목록 접수일 아래 웹 예약번호·판, 상세에 판, 상세 하단 「철회로 삭제」 단추.
- 상담 챗봇(`public/static/chatbot.js`)은 바꾸지 않았다. 고치면 이 파일을 부르는 HTML 전부의 `?v=`를 바꿔야 해서다. 이미 보내는 동안 단추를 막고 있고, 재시도는 지금처럼 새 신청이 된다.

## 바뀐 파일(이번 05·06)

- `src/lib/intake-store.ts`: 새 경로·토큰 검사, 순번·판 1부터, 5가지 상태, 신규분만, 보정 조정, 보관 삭제 기본 꺼짐
- `migrations/0019_intake_history.sql`: `intake_events`에 `internal_status`, 순번 직접 계산, `intake_meta` 삭제(아직 어디에도 적용 안 함)
- `src/index.tsx`: 경로 등록 이름 변경, DELETE에 `reason` 전달
- `src/routes/column-auto-api.ts`: 실패 메일 문구(「정리」→「보정」)
- `reservation.html`·`en/reservation.html`·`jp/reservation.html`·`admin/reservations.html`: 위 화면 항목
- `scripts/test-intake-store.mjs`(8묶음), `scripts/test-intake-client-keys.mjs`(새, 2묶음), `scripts/check-intake-local-http.mjs`(새, 로컬 HTTP)
- 별도 커밋: `src/lib/review-copy.ts` 타입 오류(동작 같음, 빌드 결과 바이트 동일)

## 확인 명령

```bash
node scripts/test-intake-store.mjs          # 처리기·경로·복구(가짜 R2 + 메모리 sqlite)
node scripts/test-intake-client-keys.mjs    # 신청 폼·관리자 JS 요청번호·중복 클릭
npm run build:fast && node scripts/check-intake-local-http.mjs   # 빌드 결과를 로컬 엔진(miniflare)으로 127.0.0.1 에 띄워 실제 HTTP, 임시 로컬 D1·R2
node scripts/test-intake-feed.mjs && node scripts/test-intake-outbox.mjs && node scripts/test-intake-reconcile.mjs
node scripts/test-journey-pilot.mjs && node scripts/test-reservation-consent.mjs && node scripts/test-completion-privacy.mjs && node scripts/test-kakao-pixel.mjs
npx tsc --noEmit -p .
```

로컬 HTTP 확인은 `wrangler.jsonc`를 읽지 않는다(원격 바인딩·운영 ID를 쓰지 않으려고). 바깥으로 나가는 요청은 가로채 기록만 한다.

## 운영 반영 절차(실행하지 않음)

1. 가지를 main에 합칠지 검토한다.
2. **꺼진 채 배포만 할 때는 마이그레이션이 필요 없다.** 스위치가 꺼져 있으면 아무 코드도 0019 테이블을 읽거나 쓰지 않는다. 꺼진 채 배포 때 달라지는 것은 아래 「꺼진 채 배포 때 차이」뿐이다.
3. 켜기로 결정되면(개인정보 처리 근거 확인 뒤):
   1. 마이그레이션: `npx wrangler d1 execute bdbddc-production --remote --file=migrations/0019_intake_history.sql`
   2. Pages 비밀값 `BD_INTAKE_ON=1` → 그 시점부터 새 신청만 이력에 오른다.
   3. 원내 받기 준비가 되면 토큰을 만들어 Pages 비밀값 `BD_INTAKE_FEED_TOKEN`(32자 이상, 원내 PC에만 보관, 메일로 주고받지 않음)과 `BD_INTAKE_FEED_ON=1`.
   - 순서는 반드시 i → ii. 테이블 없이 켜면 신청은 예전 방식으로 저장되지만 관리자 수정·삭제가 500이 된다.
4. 원내 할 일: `after=0`부터 받아 `next`를 저장하고 다음엔 그 값으로 이어 받기. `webReservationId`·`rev`로 원내 목록과 대조(관리자 목록에 같은 번호·판이 보임). 같은 순번을 두 번 받아도 무해하게 처리.

### 꺼진 채 배포 때 차이

- 서버 응답·저장·알림은 바이트 단위로 같다(시험 1번, 로컬 HTTP 1번).
- 신청 폼: 요청 머리글 `Idempotency-Key`가 하나 더 붙는다(서버는 꺼짐이면 무시). 보내는 동안 두 번째 제출은 아예 안 보낸다 — 지금도 보내는 동안 단추를 비활성으로 두므로 보이는 차이는 없다(코드로 한 번 더 막는 것뿐).
- 관리자 화면: 목록에 웹 예약번호(판은 켜진 뒤 신청에만), 「철회로 삭제」 단추(꺼짐이면 일반 삭제와 같음), 저장 중 중복 클릭 무시.
- 공개 화면 모양 변화 없음.

### 되돌리기·복구

- **스위치만 끄면** 즉시 기존 처리기로 돌아간다. 켜져 있던 동안 만든 예약 파일의 `rev`·`previousId` 칸은 기존 처리기·화면이 무시한다.
- **다시 켜면 이어진다**: 꺼진 동안 바뀐 상태·지운 예약은 다음 보정 때 순번을 이어 `changed`/`cancelled`/`deleted`로 붙는다(중간 단계는 없음). 꺼진 동안 들어온 신청은 신규분이 아니라 올라가지 않는다(시험 8번, 로컬 HTTP 4번).
- 코드까지 되돌리려면 이전 배포로. 0019 테이블은 남아도 무해. 테이블 삭제는 따로 승인(이력 손실).

### 위험·한계

- R2 조건부 쓰기·D1 batch 원자성은 가짜 저장소와 로컬 엔진에서만 확인했다(운영 계정 확인은 금지 범위).
- 꺼진 동안 바뀐 상태를 보정할 때 관리자 화면의 판(R2)은 다음 웹 수정 때까지 원내 변경분의 판보다 작을 수 있다. 대조는 원내 변경분의 판을 기준으로 한다.
- 보정은 칼럼 크론(매일 09:00·12:00 KST)에 얹혀 있어 늦으면 하루 가까이 걸린다.
- 동시 수정: 한쪽이 한 번 다시 계산되고, 두 번 연속 충돌이면 500.
- 보관 기간이 정해지기 전까지 이력 행은 계속 쌓인다(행당 수십 바이트, 개인정보 없음).
