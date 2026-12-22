// 신청 폼(한·영·일)·관리자 화면 JS 의 요청번호(Idempotency-Key)·중복 클릭 막기 시험 — BD-WEB-20261222-06
// 실제 처리 코드를 잘라 가짜 화면·가짜 fetch 로 실행한다. 네트워크·메일 없음.
// 실행: node scripts/test-intake-client-keys.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const KEY = /^[A-Za-z0-9_-]{8,64}$/
let passed = 0
const ok = l => { passed++; console.log('  ✓ ' + l) }

// ---------- 신청 폼 ----------
for (const file of ['reservation.html', 'en/reservation.html', 'jp/reservation.html']) {
  const html = await readFile(file, 'utf8')
  const code = html.slice(html.indexOf("document.getElementById('rsvForm').addEventListener('submit'"), html.indexOf('// FAQ toggle'))
  for (const withCrypto of [true, false]) {
    let submit
    const elements = {}
    for (const id of ['rsvForm', 'rsvName', 'rsvPhone', 'rsvMsg', 'rsvPrivacy', 'rsvSensitive', 'rsvDate', 'rsvTime', 'rsvMarketing', 'rsvLoader', 'rsvSubmit']) {
      elements[id] = { value: '', checked: false, disabled: false, classList: { add() {}, remove() {} }, addEventListener: (_, fn) => { submit = fn } }
    }
    Object.assign(elements.rsvName, { value: 'LOCAL TEST' }); Object.assign(elements.rsvPhone, { value: '01000000000' }); Object.assign(elements.rsvMsg, { value: 'synthetic' })
    elements.rsvPrivacy.checked = elements.rsvSensitive.checked = true
    const sent = [], errors = []
    let reply = null, release = null
    const context = {
      document: { getElementById: id => elements[id], querySelector: () => ({ value: 'other' }) },
      window: { _bdRsvGtag() {}, location: {} }, sessionStorage: { setItem() {} }, Math,
      hideMsg() {}, showErr: m => errors.push(m),
      fetch: async (url, o) => {
        sent.push(o.headers['Idempotency-Key'])
        if (release) await new Promise(r => { release = r })
        const r = reply(); if (r === 'net') throw new TypeError('network')
        return { ok: r.status === 200, status: r.status, json: async () => r.body }
      },
    }
    if (withCrypto) context.crypto = { randomUUID: () => 'aaaaaaaa-bbbb-4ccc-8ddd-' + String(sent.length).padStart(12, '0') }
    vm.runInNewContext(code, context)
    const go = () => submit({ preventDefault() {} })
    // 연결 실패 → 다시 누르면 같은 번호
    reply = () => 'net'; await go(); reply = () => ({ status: 503, body: { error: 'x' } }); await go()
    reply = () => ({ status: 200, body: { success: true, reservation: { id: 'local-fixture' } } }); await go()
    assert.equal(sent.length, 3); assert.ok(KEY.test(sent[0]), sent[0]); assert.equal(sent[1], sent[0], '연결 실패 뒤 재시도는 같은 번호'); assert.equal(sent[2], sent[0], '서버 오류(5xx) 뒤 재시도도 같은 번호')
    await go(); assert.notEqual(sent[3], sent[0], '성공 응답 뒤 새 제출은 새 번호')
    reply = () => ({ status: 400, body: { error: 'bad' } }); await go(); const k400 = sent[4]; await go(); assert.notEqual(sent[5], k400, '4xx 응답 뒤엔 새 번호')
    // 보내는 동안 두 번 누름 → 한 번만 전송, 끝나면 버튼 다시 켜짐
    reply = () => ({ status: 200, body: { success: true, reservation: { id: 'local-fixture' } } })
    release = true; const n = sent.length
    const p1 = go(); const p2 = go(); await new Promise(r => setTimeout(r, 0))
    assert.equal(sent.length, n + 1, '보내는 중 두 번째 클릭은 무시'); release(); await Promise.all([p1, p2]); release = null
    assert.equal(elements.rsvSubmit.disabled, false); assert.equal(context.window._bdRsvSending, false)
  }
  assert.ok(!/Idempotency-Key[^\n]*(name|phone|message)/.test(code), '요청번호에 입력값을 쓰지 않음')
}
ok('신청 폼(한·영·일): 같은 제출의 재시도(연결 실패·5xx)는 같은 번호, 응답(2xx·4xx) 뒤엔 새 번호, 보내는 중 중복 클릭은 1번만 전송, crypto 없어도 동작')

// ---------- 관리자 화면 ----------
{
  const html = await readFile('admin/reservations.html', 'utf8')
  const code = html.slice(html.indexOf('  // ===== 같은 요청'), html.indexOf('  // ===== Modal ====='))
  assert.ok(code.length > 500)
  const sent = []
  let reply, hold = null
  const els = { modalStatus: { value: 'confirmed' }, modalMemo: { value: 'm' } }
  const ctx = {
    window: {}, Math, JSON, crypto: { randomUUID: () => 'cccccccc-dddd-4eee-8fff-' + String(sent.length).padStart(12, '0') },
    document: { getElementById: id => els[id] }, confirm: () => true, closeModal() { ctx.currentEditId = null }, updateStats() {}, renderTable() {}, showToast() {},
    fetch: async (url, o) => {
      sent.push({ url, method: o.method, key: o.headers?.['Idempotency-Key'] })
      if (hold) await new Promise(r => { hold = r })
      const r = reply(); if (r === 'net') throw new TypeError('network')
      return { ok: r < 300, status: r, clone() { return this }, json: async () => ({ success: true, reservation: { rev: 7 } }) }
    },
  }
  vm.runInNewContext('var currentEditId = "rsv-1"; var allReservations = [{ id: "rsv-1", name: "LOCAL" }];\n' + code + '\nwindow.__list = function(){ return allReservations }; window.__setEdit = function(v){ currentEditId = v }', ctx)
  const W = ctx.window
  reply = () => 'net'; await W.saveReservation(); reply = () => 500; await W.saveReservation(); reply = () => 200; await W.saveReservation()
  assert.equal(sent[1].key, sent[0].key); assert.equal(sent[2].key, sent[0].key, '같은 내용 재시도는 같은 번호'); assert.ok(KEY.test(sent[0].key))
  assert.equal(W.__list()[0].rev, 7, '저장 뒤 판 갱신')
  W.__setEdit('rsv-1'); await W.saveReservation(); assert.notEqual(sent[3].key, sent[0].key, '성공 뒤 다시 저장은 새 번호')
  W.__setEdit('rsv-1'); els.modalStatus.value = 'completed'; reply = () => 'net'; await W.saveReservation(); els.modalStatus.value = 'noshow'; await W.saveReservation()
  assert.notEqual(sent[5].key, sent[4].key, '내용이 바뀌면 새 번호')
  // 저장 중복 클릭
  W.__setEdit('rsv-1'); reply = () => 200; hold = true; const n = sent.length; const a = W.saveReservation(), b = W.saveReservation(); await new Promise(r => setTimeout(r, 0))
  assert.equal(sent.length, n + 1, '저장 중 두 번째 클릭 무시'); hold(); await Promise.all([a, b]); hold = null
  // 삭제·철회
  reply = () => 'net'; await W.deleteReservation('rsv-2', 'L'); reply = () => 200; await W.deleteReservation('rsv-2', 'L')
  const d = sent.slice(-2); assert.equal(d[0].method, 'DELETE'); assert.equal(d[1].key, d[0].key, '삭제 재시도는 같은 번호'); assert.equal(d[0].url, '/api/admin/reservations/rsv-2')
  W.__setEdit('rsv-1'); await W.withdrawReservation(); assert.equal(sent.at(-1).url, '/api/admin/reservations/rsv-1?reason=withdrawn'); assert.notEqual(sent.at(-1).key, d[0].key)
  assert.ok(html.includes("' · 판 ' + escHtml(String(r.rev))") && html.includes('escHtml(r.id) + (r.rev'), '목록에 웹 예약번호·판')
  ok('관리자: 저장·삭제 재시도는 같은 번호, 성공 뒤·내용 바뀌면 새 번호, 저장 중 중복 클릭 무시, 철회 삭제는 ?reason=withdrawn, 목록에 웹 예약번호·판 표시')
}
console.log(`intake client keys: ok (${passed} groups)`)
