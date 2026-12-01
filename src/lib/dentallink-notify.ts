// 덴탈링크(dentallink.kr) 덴탈톡 방에 홈페이지 상담 접수를 올린다. (2026-12-01)
// 덴탈링크에 받는 주소가 따로 없어, 사람이 화면에서 글을 보낼 때와 같은 길을 쓴다:
//   ① 계정으로 로그인(Supabase) → ② 방 페이지에서 글 보내기 동작 번호를 찾음(배포 때마다 바뀜) → ③ 그 번호로 글 전송
// 필요한 비밀값(Pages): DENTALLINK_EMAIL, DENTALLINK_PASSWORD, DENTALLINK_THREAD_ID(올릴 방). 하나라도 없으면 아무것도 하지 않는다.
// 덴탈링크가 로그인·채팅 구조를 바꾸면 끊길 수 있다. 실패해도 접수 저장·메일 알림에는 영향이 없다(기록만 남김).
const DL = 'https://www.dentallink.kr'
const SUPA = 'https://fjhhhccqbmgcdbtlrwnh.supabase.co'
const SUPA_REF = 'fjhhhccqbmgcdbtlrwnh'
// 덴탈링크 화면 스크립트에 공개돼 있는 익명 키(비밀값 아님)
const SUPA_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZqaGhoY2NxYm1nY2RidGxyd25oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4OTUzMDUsImV4cCI6MjA5MjQ3MTMwNX0.bwqmu3UaSm4x95DYs4KFsQSM51azcHrnKXQASnt_L3s'
const UA = 'Mozilla/5.0 (bdbddc.com lead notifier)'

let cachedAction: { id: string; at: number } | null = null

function b64url(s: string): string {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function login(email: string, password: string): Promise<string> {
  const r = await fetch(SUPA + '/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: { apikey: SUPA_ANON, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!r.ok) throw new Error('login ' + r.status)
  const session = await r.json()
  const value = 'base64-' + b64url(JSON.stringify(session))
  const name = 'sb-' + SUPA_REF + '-auth-token'
  // @supabase/ssr 규칙: 길면 .0 .1 … 로 나눠 담는다
  const MAX = 3180
  if (value.length <= MAX) return name + '=' + value
  const parts: string[] = []
  for (let i = 0, n = 0; i < value.length; i += MAX, n++) parts.push(name + '.' + n + '=' + value.slice(i, i + MAX))
  return parts.join('; ')
}

async function findAction(cookie: string, threadPath: string): Promise<string> {
  if (cachedAction && Date.now() - cachedAction.at < 10 * 60 * 1000) return cachedAction.id
  const page = await fetch(DL + threadPath, { headers: { cookie, 'user-agent': UA }, redirect: 'manual' })
  if (page.status !== 200) throw new Error('page ' + page.status)
  const html = await page.text()
  const srcs = Array.from(new Set(html.match(/\/_next\/static\/chunks\/[^"'\\\s<>]+\.js(?:\?[^"'\\\s<>]*)?/g) || []))
  // 숫자로 시작하는 공용 조각에 들어 있으므로 그쪽부터 본다
  srcs.sort((a, b) => Number(/\/chunks\/\d/.test(b)) - Number(/\/chunks\/\d/.test(a)))
  for (const src of srcs.slice(0, 40)) {
    const t = await (await fetch(DL + src, { headers: { 'user-agent': UA } })).text()
    const m = t.match(/createServerReference\)\("([0-9a-f]{20,})"[^)]{0,120}"postMessageAction"\)/)
    if (m) { cachedAction = { id: m[1], at: Date.now() }; return m[1] }
  }
  throw new Error('action not found (' + srcs.length + ' chunks)')
}

async function post(cookie: string, threadId: string, body: string, retry: boolean): Promise<void> {
  const path = '/app/talk/chat/' + threadId
  const action = await findAction(cookie, path)
  const r = await fetch(DL + path, {
    method: 'POST',
    headers: { cookie, 'user-agent': UA, origin: DL, 'next-action': action, accept: 'text/x-component', 'content-type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify([{ threadId, body, parentMessageId: null }]),
  })
  const text = await r.text()
  if (r.ok && /"ok":true/.test(text)) return
  // 덴탈링크가 그 사이 새로 배포돼 번호가 바뀐 경우 한 번 다시 찾는다
  if (retry) { cachedAction = null; return post(cookie, threadId, body, false) }
  throw new Error('post ' + r.status + ' ' + text.slice(0, 120).replace(/\s+/g, ' '))
}

/** 실패해도 던지지 않는다. waitUntil 에 넘겨 쓴다. */
export async function notifyDentalLink(env: any, lines: string[]): Promise<void> {
  try {
    const email = env?.DENTALLINK_EMAIL, password = env?.DENTALLINK_PASSWORD, threadId = env?.DENTALLINK_THREAD_ID
    if (!email || !password || !threadId) return
    const cookie = await login(String(email), String(password))
    await post(cookie, String(threadId), lines.filter(Boolean).join('\n').slice(0, 3000), true)
    console.log('DentalLink notification sent')
  } catch (e: any) {
    console.error('DentalLink notification failed:', e?.message || e)
  }
}
