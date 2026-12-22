// BD-WEB-20261222-04 가상 시험: 덴트웹에서만 변경·취소했을 때 홈페이지가 모르는 상태를 원내 대조표로 구분
// 가상 번호·판·상태만(이름·연락처·수납 없음). 실자료·운영 D1/R2·외부 연결 없음. 실행: node scripts/test-intake-reconcile.mjs
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

await mkdir(resolve('.wrangler'), { recursive: true })
const temp = await mkdtemp(join(resolve('.wrangler'), 'intake-reconcile-test-'))
const realFetch = globalThis.fetch
const outbound = []
let passed = 0
const ok = l => { passed++; console.log('  ✓ ' + l) }
let NOW = Date.UTC(2026, 11, 22, 4, 0, 0)

try {
  await build({ stdin: { contents: "export * as R from './src/lib/intake-reconcile'; export * as F from './src/lib/intake-feed'", resolveDir: process.cwd(), loader: 'ts' },
    bundle: true, format: 'esm', platform: 'node', target: 'node22', outfile: join(temp, 'b.mjs'), logLevel: 'error' })
  const { R, F } = await import(pathToFileURL(join(temp, 'b.mjs')))
  globalThis.fetch = async u => { outbound.push(String(u)); throw new Error('blocked') }

  // 홈페이지 쪽(가상): 번호·상태·수정 시각만 있는 예약 목록 + 피드 저장소(로컬 sqlite)
  const sq = new DatabaseSync(':memory:'); sq.exec(F.FEED_SCHEMA)
  const db = { prepare(sql) { let a = []; return { bind(...x) { a = x; return this },
    async run() { const r = sq.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } } },
    async all() { return { results: sq.prepare(sql).all(...a).map(r => ({ ...r })) } },
    async first() { const r = sq.prepare(sql).get(...a); return r ? { ...r } : null } } } }
  const site = new Map() // id → { id, status, createdAt, updatedAt }
  const ID = n => `rsv-17000000001${String(n).padStart(2, '0')}-w${String(n).padStart(4, '0')}`
  const newReq = n => { NOW += 1000; site.set(ID(n), { id: ID(n), status: 'pending', createdAt: new Date(NOW).toISOString() }) }
  const siteEdit = (n, status) => { NOW += 1000; Object.assign(site.get(ID(n)), { status, updatedAt: new Date(NOW).toISOString() }) }
  const scan = async () => { NOW += 1000; await F.scanReservations(db, [...site.values()], NOW, { complete: true }) }
  const pulls = []
  const clinic = F.newClinicStore()
  async function syncClinic() { for (;;) { const req = { cursor: clinic.cursor, limit: 50 }; pulls.push(req); const p = await F.readFeed(db, async () => null, req); F.applyFeed(clinic, p.items); clinic.cursor = p.cursor; if (!p.more) break } }
  const webMap = () => new Map([...clinic.entries].map(([k, v]) => [k, { rev: v.rev, status: v.status, deleted: v.deleted }]))
  const homepageSnapshot = () => JSON.stringify([[...site.values()], sq.prepare('SELECT * FROM intake_feed').all(), sq.prepare('SELECT * FROM intake_state').all()])

  // 원내 대조표(가상): 실장이 덴트웹에 입력할 때 웹 번호를 함께 적는다고 가정(덴트웹 안 기재 칸은 미확인)
  const rows = []
  const link = (n, key) => { const e = clinic.entries.get(ID(n)); rows.push({ clinicKey: key, webReservationId: ID(n), clinicState: 'booked', clinicVer: 1, linkedWebRev: e?.rev ?? 0, linkedClinicVer: 1 }) }
  const row = key => rows.find(r => r.clinicKey === key)
  const classOf = res => Object.fromEntries([...res].map(([id, v]) => [id, v.cls]))

  for (let n = 1; n <= 12; n++) newReq(n)
  await scan(); await syncClinic()

  // 1. 기본 분류: 미처리·대조됨, 홈페이지 완료 표시는 근거가 아님
  {
    link(2, 'C-02'); link(3, 'C-03'); link(4, 'C-04'); link(5, 'C-05'); link(6, 'C-06'); link(7, 'C-07'); link(8, 'C-08')
    siteEdit(1, 'completed'); await scan(); await syncClinic() // 홈페이지에서만 「완료」, 원내 연결 없음
    const res = classOf(R.reconcile(webMap(), rows))
    assert.equal(res[ID(1)], 'unhandled', '홈페이지 완료 표시만으로 대조·내원으로 보지 않음')
    assert.equal(res[ID(2)], 'matched')
    assert.ok(!Object.values(R.MATCH_LABELS).some(l => /확정|내원/.test(l)), '분류에 확정·내원 없음')
    ok('기본: 원내 연결 없으면 미처리(홈페이지 「완료」여도), 양쪽 살아 있고 변화 없으면 대조됨, 분류에 확정·내원 없음')
  }

  // 2. 덴트웹에서만 변경·취소 → 홈페이지는 모름, 원내 표에서만 구분
  {
    const before = homepageSnapshot()
    Object.assign(row('C-03'), { clinicState: 'cancelled', clinicVer: 2 }) // 실장이 덴트웹에서만 취소
    Object.assign(row('C-04'), { clinicVer: 2 })                          // 덴트웹에서만 일정 변경
    const res = classOf(R.reconcile(webMap(), rows))
    assert.equal(res[ID(3)], 'clinic-cancelled-only'); assert.equal(res[ID(4)], 'clinic-changed-only')
    assert.equal(webMap().get(ID(3)).status, 'pending', '홈페이지 상태는 대기 그대로(알 수 없음)')
    assert.equal(homepageSnapshot(), before, '대조가 홈페이지 기록·피드를 바꾸지 않음')
    ok('덴트웹만 취소·변경: 홈페이지 상태는 그대로(모름), 원내 표에서만 「덴트웹만 취소」「덴트웹만 변경」으로 구분')
  }

  // 3. 홈페이지에서만 바뀜(관리자 화면 수정·삭제) / 양쪽 변경 / 양쪽 종결
  {
    siteEdit(5, 'cancelled'); site.delete(ID(6)); siteEdit(7, 'confirmed'); siteEdit(8, 'confirmed'); Object.assign(row('C-08'), { clinicVer: 2 })
    siteEdit(9, 'cancelled')
    await scan(); await syncClinic()
    const res = classOf(R.reconcile(webMap(), rows))
    assert.equal(res[ID(5)], 'web-cancelled-only'); assert.equal(res[ID(6)], 'web-cancelled-only', '홈페이지 삭제도 원내 예약은 유지 표시')
    assert.equal(res[ID(7)], 'web-changed-only', '홈페이지 「확인됨」은 확정 근거가 아님 — 변경으로만 표시')
    assert.equal(res[ID(8)], 'both-changed'); assert.equal(res[ID(9)], 'web-closed-unlinked')
    Object.assign(row('C-05'), { clinicState: 'cancelled', clinicVer: 2 }); assert.equal(classOf(R.reconcile(webMap(), rows))[ID(5)], 'both-closed')
    ok('홈페이지만 취소·삭제·변경, 양쪽 변경(확인 필요), 양쪽 종결, 홈페이지 종결(원내 없음)을 구분')
  }

  // 4. 연결 오류: 오기·피드 늦게 도착·중복 연결, 전화번호 자동 연결 없음
  {
    rows.push({ clinicKey: 'C-99', webReservationId: 'rsv-1700000000199-w9999', clinicState: 'booked', clinicVer: 1, linkedWebRev: 0, linkedClinicVer: 1 })
    newReq(13); rows.push({ clinicKey: 'C-13', webReservationId: ID(13), clinicState: 'booked', clinicVer: 1, linkedWebRev: 1, linkedClinicVer: 1 }) // 피드보다 원내 입력이 먼저
    link(10, 'C-10a'); link(10, 'C-10b')
    let res = classOf(R.reconcile(webMap(), rows))
    assert.equal(res['rsv-1700000000199-w9999'], 'unknown-web-id'); assert.equal(res[ID(13)], 'unknown-web-id', '피드 미수신')
    assert.equal(res[ID(10)], 'duplicate-link')
    await scan(); await syncClinic(); res = classOf(R.reconcile(webMap(), rows))
    assert.equal(res[ID(13)], 'matched', '피드 받은 뒤 대조됨')
    assert.ok(rows.every(r => Object.keys(r).sort().join() === 'clinicKey,clinicState,clinicVer,linkedClinicVer,linkedWebRev,webReservationId'), '대조표에 이름·연락처·수납 칸 없음')
    ok('연결 오류: 웹 번호 오기·피드 늦게 도착은 「웹 번호 불일치」(받으면 대조됨), 같은 번호 중복 연결 표시, 전화번호로 자동 연결 없음')
  }

  // 5. 한 방향: 원내 → 홈페이지로 가는 것은 커서·개수뿐, 분류 결과는 원내에만
  {
    const before = homepageSnapshot()
    const frozenRows = rows.map(r => Object.freeze({ ...r })), frozenWeb = new Map([...webMap()].map(([k, v]) => [k, Object.freeze(v)]))
    const res = R.reconcile(frozenWeb, frozenRows) // 입력을 바꾸지 않음(얼린 입력으로 예외 없음)
    const sum = R.summarize(res)
    assert.equal(Object.values(sum).reduce((a, b) => a + b, 0), res.size)
    assert.equal(homepageSnapshot(), before)
    assert.ok(pulls.length > 0 && pulls.every(p => Object.keys(p).sort().join() === 'cursor,limit'))
    assert.ok([...clinic.entries.values()].every(e => !e.request), '피드에 신청 내용 없이도 대조 가능')
    assert.deepEqual(outbound, [], '외부 연결 0')
    ok(`한 방향: 원내는 커서·개수만 보내고 분류(${Object.entries(sum).filter(([, v]) => v).map(([k, v]) => R.MATCH_LABELS[k] + ' ' + v).join(', ')})는 원내 표에만, 홈페이지 기록 불변`)
  }

  console.log(`intake reconcile: ok (${passed} groups)`)
} finally {
  globalThis.fetch = realFetch
  await rm(temp, { recursive: true, force: true })
}
