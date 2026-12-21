/**
 * 컬럼 자동발행 스케줄러 (Cloudflare Worker, Cron Trigger)
 * Cloudflare Pages 는 Cron Trigger 를 지원하지 않는다.
 * ⚠️ 이 디렉토리는 scripts/ 아래에 있다. 루트에 두면 post-build.cjs 가
 *    루트 디렉토리를 통째로 dist/ 에 복사하므로 소스가 공개 배포된다.
 * 배포:
 *   npx wrangler deploy -c scripts/cron-worker/wrangler.jsonc
 *   npx wrangler secret put CRON_SECRET -c scripts/cron-worker/wrangler.jsonc
 */
export interface Env { TARGET_URL: string; CRON_SECRET: string }

/* ⚠️⚠️ v5.55 근본 원인 규명 (2026-08-03) ⚠️⚠️
   증상: 8/2·8/3 자동발행이 조용히 유실. 크론은 정상 실행됐다(status: success).
   실측:
     · workersInvocationsAdaptive wallTime = 8/2 120.508초 / 8/3 125.086초
     · 같은 엔드포인트를 curl 로 직접 호출 → HTTP 524 / 125.096초 (소수점까지 일치)
     · dry=1(썸네일 없음) → HTTP 200 / 69.8초, 게이트 pass
   결론: 본문 생성 64초 + 썸네일 생성·R2 커밋 61초 = 125초.
         Cloudflare 엣지의 응답 상한을 넘겨 524 로 끊기고, 발행 커밋 직전에 죽었다.
         워커는 fetch 가 '응답을 받았으므로' 예외 없이 종료 → status success 로 기록.
         그래서 대시보드상 아무 에러도 안 보이는 조용한 유실이 됐다.

   대책: 한 요청에 다 하지 말고 두 개의 짧은 요청으로 쪼갠다.
     ① POST /api/cron/publish-column?nothumb=1   본문만 발행   (약 70초)
     ② POST /api/cron/thumb?slug=…&hint=…&patch=1 썸네일 + columns.json 패치 (약 55초)
   scheduled() 자체는 엣지 응답 상한이 없고 최대 15분이므로 순차 호출이 안전하다.

   ⚠️ ctx.waitUntil() 로 응답 먼저 보내고 뒤에서 돌리는 방식은 쓰지 마라.
      응답 후 연장 수명이 약 30초로 끊겨 작업이 중단되고 큐 행이 'processing' 에
      갇혔다(실측 2회). 두 핸들러 모두 promise 를 await 해서 요청 수명 안에서 끝낸다.
   그래도 실패는 가능하므로, 본 사이트 쪽 runAutoPublish 가 30분 초과 processing 행을
   자동 회수한다(다음 날 재시도). */

const UA = 'bdbddc-column-cron/2.0'

async function post(env: Env, path: string): Promise<{ status: number; body: string }> {
  const base = (env.TARGET_URL || 'https://bdbddc.com').replace(/\/+$/, '')
  const r = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'X-Cron-Secret': env.CRON_SECRET || '', 'User-Agent': UA },
  })
  return { status: r.status, body: await r.text() }
}

/** ★ v5.74 최종 실패 시 원장님께 메일 알림. 실패해도 크론 자체는 죽이지 않는다. */
async function notifyFail(env: Env, detail: string, subject?: string): Promise<void> {
  try {
    const base = (env.TARGET_URL || 'https://bdbddc.com').replace(/\/+$/, '')
    await fetch(`${base}/api/cron/notify`, {
      method: 'POST',
      headers: { 'X-Cron-Secret': env.CRON_SECRET || '', 'Content-Type': 'application/json', 'User-Agent': UA },
      body: JSON.stringify({ text: `${new Date().toISOString()}\n${detail}`, ...(subject ? { subject } : {}) }),
    })
  } catch (e: any) {
    console.error(`[cron] notify 실패: ${e?.message || e}`)
  }
}

async function trigger(env: Env): Promise<string> {
  // ── ① 본문 발행 (썸네일 제외, LLM 1회 = 약 70초) ──────────────
  //   ★ v5.62 (2026-08-07) 게이트 탈락 시 같은 요청 안에서 LLM 을 다시 부르면
  //     125초 엣지 응답 상한을 넘겨 응답이 잘리고 조용한 유실이 된다.
  //     실측: 8/6 125,074ms · 8/7 125,076ms (status 는 success 로 거짓 보고)
  //     → 재시도를 '새 요청'으로 돌린다. scheduled() 수명 15분.
  //   ★ v5.74 (2026-08-09) 라운드 3→5회 확대 + fetch 오류도 return 하지 않고
  //     다음 라운드로 계속 (8/9 새벽: 1회 block 후 그대로 끝나 발행 유실).
  //     5회 × ~85초 ≈ 7분 < 15분 수명. 최종 실패 시 notifyFail 로 메일.
  let slug = ''
  let hint = ''
  let verdict = ''
  let lastErr = ''
  for (let round = 1; round <= 5; round++) {
    let step1: { status: number; body: string }
    try {
      step1 = await post(env, '/api/cron/publish-column?nothumb=1&maxattempts=1')
    } catch (e: any) {
      lastErr = `1단계 ${round}회차 fetch 실패: ${e?.message || e}`
      console.error(`[cron] ${lastErr}`)
      continue // ★ v5.74 일시 오류는 다음 라운드에서 재시도
    }
    console.log(`[cron] 1단계 ${round}회차 ${step1.status} ${step1.body.slice(0, 400)}`)
    if (step1.status !== 200) {
      lastErr = `1단계 ${round}회차 HTTP ${step1.status}: ${step1.body.slice(0, 200)}`
      continue // ★ v5.74 524 등 일시 오류도 재시도
    }
    try {
      const j: any = JSON.parse(step1.body)
      slug = String(j?.slug || '')
      hint = String(j?.thumbHint || j?.picked || slug)
      verdict = String(j?.verdict || (j?.skipped ? 'skipped' : ''))
    } catch {
      lastErr = `1단계 ${round}회차 응답 JSON 파싱 실패: ${step1.body.slice(0, 200)}`
      console.error(`[cron] ${lastErr}`)
      continue
    }
    if (verdict === 'pass') break
    if (verdict === 'skipped') {
      // ★ v5.82 정상 skip(이미 발행됨)이어도 일어 번역 누락분은 만회한다.
      //   아침 크론에서 ④단계(번역)만 실패한 날, 12:00 보험 크론이 여기로 들어온다.
      //   slug 없이 부르면 '일어판 없는 최신 발행분'을 집는다. 없으면 즉시 반환(무해).
      try {
        const st = await post(env, '/api/cron/translate-jp')
        console.log(`[cron] 번역 만회 ${st.status} ${st.body.slice(0, 200)}`)
      } catch (e: any) {
        console.error(`[cron] 번역 만회 fetch 실패: ${e?.message || e}`)
      }
      return 'no-publish(already-published-today)' // 정상 — 알림 불필요
    }
    // block 이면 다음 회차에서 다시 뽑는다.
    // (게이트 지적은 D1 last_error 에 남아 다음 프롬프트로 되돌아간다 — v5.62)
    lastErr = `게이트 판정 ${verdict || 'unknown'}: ${slug || '(slug 없음)'}`
  }
  if (verdict !== 'pass' || !slug) {
    await notifyFail(env, `5회 시도 후 최종 실패.\n마지막 오류: ${lastErr}`)
    return 'no-publish(failed-x5,notified)'
  }

  // ── ② 썸네일 생성 + columns.json 패치 ─────────────────────────
  const qs = `slug=${encodeURIComponent(slug)}&hint=${encodeURIComponent(hint.slice(0, 300))}&patch=1`
  let thumbOk = false
  try {
    const step2 = await post(env, `/api/cron/thumb?${qs}`)
    console.log(`[cron] 2단계 ${step2.status} ${step2.body.slice(0, 300)}`)
    thumbOk = step2.status === 200
  } catch (e: any) {
    console.error(`[cron] 2단계 fetch 실패: ${e?.message || e}`)
  }

  // ── ③ 본문 삽화 ★ v5.63 (2026-08-07) ──────────────────────────
  //   실측: 컬럼 81편 전부 본문 이미지 0장이었다.
  //   반드시 '별도 요청'이다. 본문 생성이 이미 110초/125초를 쓰고 있고,
  //   scheduled() 수명은 15분이므로 요청을 쪼개면 안전하다.
  //   ⓐ 오늘 발행분 1장  ⓑ 과거 미보유분 1장 → 하루 2장씩 81편 backfill.
  let figs = 0
  for (const path of [`/api/cron/figure?${qs}`, '/api/cron/figure?patch=1']) {
    try {
      const st = await post(env, path)
      console.log(`[cron] 3단계 ${st.status} ${st.body.slice(0, 200)}`)
      if (st.status === 200) figs++
    } catch (e: any) {
      console.error(`[cron] 3단계 fetch 실패: ${e?.message || e}`)
    }
  }

  // ── ④ 일어 자동번역 ★ v5.82 (2026-08-12) ─────────────────────
  //   오늘 발행분을 즉시 일어화해 /jp/column/<slug> 를 국문과 같은 날 연다.
  //   반드시 '별도 요청' + 서버측 하트비트 스트리밍 (LLM 배치 5~8회 = 수분).
  //   실패해도 발행 자체는 성공이므로 크론을 죽이지 않는다. 다음 날 크론이
  //   slug 없이 불러도 '일어판 없는 최신 발행분'을 집으므로 자동 만회된다.
  let jaOk = false
  try {
    const st = await post(env, `/api/cron/translate-jp?slug=${encodeURIComponent(slug)}`)
    console.log(`[cron] 4단계(일어) ${st.status} ${st.body.slice(0, 300)}`)
    if (st.status === 200) {
      try { jaOk = JSON.parse(st.body.trim()).ok === true } catch { /* 파싱 실패 = 실패 취급 */ }
    }
  } catch (e: any) {
    console.error(`[cron] 4단계(일어) fetch 실패: ${e?.message || e}`)
  }
  if (!jaOk) {
    // 번역 실패는 메일로만 알리고 발행 성공은 유지한다.
    await notifyFail(env, `일어 자동번역 실패 (발행 자체는 성공: ${slug}).\n다음 날 크론이 자동 만회합니다. 수동 복구: POST /api/cron/translate-jp`,
      '[서울비디치과] 컴럼 일어 자동번역 실패 (발행은 성공)')
  }
  return `${thumbOk ? 'ok' : 'published-nothumb'}(${slug},fig${figs},ja${jaOk ? 'ok' : 'fail'})`
}

/**
 * 광고 유입 기록 180일 만료 정리 (BD-WEB-20261221-02). 새 예약·관리자 조회가 없어도 매일 돈다.
 * 본 사이트 POST /api/cron/journey-purge 가 저장소에서 지난 행을 지운다(그 안에서 3회 시도).
 * 실패하면 간격을 두고 다시 부르고, 끝내 실패하면 예약번호·개인정보 없이 「정리 실패 n회」만 메일로 알린다.
 * 컬럼 발행과 독립: 여기서 무슨 일이 생겨도 throw 하지 않는다.
 */
export async function journeyPurge(env: Env, opts: { rounds?: number, waitMs?: number } = {}): Promise<string> {
  const rounds = opts.rounds ?? 3, waitMs = opts.waitMs ?? 20000
  let last = ''
  for (let i = 1; i <= rounds; i++) {
    try {
      const r = await post(env, '/api/cron/journey-purge')
      if (r.status === 200) {
        let state = 'done'
        try { state = String(JSON.parse(r.body).state || 'done') } catch { /* 형식 무시 */ }
        return `journey-purge ${state}`
      }
      last = `상태 ${r.status}`
    } catch {
      last = '연결 실패'
    }
    if (i < rounds && waitMs > 0) await new Promise(res => setTimeout(res, waitMs))
  }
  // 비식별 알림: 횟수와 상태 코드만.
  try {
    const base = (env.TARGET_URL || 'https://bdbddc.com').replace(/\/+$/, '')
    await fetch(`${base}/api/cron/notify`, {
      method: 'POST',
      headers: { 'X-Cron-Secret': env.CRON_SECRET || '', 'Content-Type': 'application/json', 'User-Agent': UA },
      body: JSON.stringify({ kind: 'journey', subject: '[서울비디치과] 광고 유입 기록 만료 정리 실패',
        text: `광고 유입 기록 180일 만료 정리 실패 ${rounds}회 (${last}). 예약번호·개인정보는 포함하지 않습니다. 다음 정기 실행에서 다시 시도합니다.` }),
    })
  } catch { /* 알림 실패도 조용히 */ }
  return `journey-purge failed x${rounds}`
}

export default {
  async scheduled(_event: ScheduledEvent, env: Env, _ctx: ExecutionContext) {
    try {
      await trigger(env)          // waitUntil 아님 — 끝까지 기다린다
    } finally {
      await journeyPurge(env)     // 컬럼 발행 성공·실패와 무관하게 매번 실행(멱등)
    }
  },
  // 수동 점검용. 시크릿을 헤더로 다시 요구한다(공개 URL 이므로).
  // 호출자는 3~4분 연결을 유지해야 한다 (curl -m 300).
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.headers.get('X-Cron-Secret') !== env.CRON_SECRET) {
      return new Response('cron worker: scheduled only', { status: 401 })
    }
    const s = await trigger(env)
    return new Response(`triggered: ${s}\n`, { status: 200 })
  },
}
