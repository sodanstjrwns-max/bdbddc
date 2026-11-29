// 리뉴얼 첫 화면 사진 목록 만들기 (2026-11-25)
// js/renew.js 가 쪽마다 끼우는 첫 화면 사진 틀을 실제로 띄워서 읽어 scripts/renew-hero-preload.json 에 적는다.
// post-build.cjs 가 이 목록으로 (1) 사진 틀을 빌드 때 HTML 에 넣고 (2) <link rel="preload" as="image"> 를 head 에 넣는다.
// 사진 고르기 규칙을 두 군데에 적지 않기 위한 방식이다. renew.js 의 사진 규칙이나 쪽 구성이 바뀌면 다시 돌린다.
//
// 목록을 새로 만들 때 (반드시 "스크립트가 끼우는" 빌드에서 — 목록 파일을 잠시 치우고 빌드한다):
//   mv scripts/renew-hero-preload.json /tmp/ && npm run build:fast
//   npx wrangler pages dev dist --port 8864   (다른 터미널)
//   node scripts/renew-hero-manifest.mjs http://127.0.0.1:8864
// 구조 대조만 할 때 (목록은 건드리지 않고, 띄운 뒤의 첫 화면 구조 지문만 파일로 남긴다):
//   node scripts/renew-hero-manifest.mjs http://127.0.0.1:8864 --sig=/path/sig.json
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
const require = createRequire(process.env.PLAYWRIGHT_FROM || '/Volumes/MSJ_WORK/Workspaces/pfwebengine/clients/gosudental/node_modules/')
const { chromium } = require('playwright')
const B = (process.argv[2] && !process.argv[2].startsWith('--')) ? process.argv[2] : 'http://127.0.0.1:8864'
const sigArg = process.argv.find((a) => a.startsWith('--sig='))
const SIG_ONLY = sigArg ? sigArg.slice(6) : ''
const files = []
const walk = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name); if (e.isDirectory()) { if (!/^(admin|report|tables|assets|node_modules)$/.test(e.name)) walk(f) } else if (/\.html$/.test(e.name) && fs.readFileSync(f, 'utf8').includes('<!-- BD-RENEW -->')) files.push(f) } }
walk('dist')
const toUrl = (f) => { const u = '/' + path.relative('dist', f).split(path.sep).join('/'); return u.replace(/index\.html$/, '').replace(/\.html$/, '') }
const b = await chromium.launch(), out = {}, sig = {}, fail = []
let i = 0
await Promise.all([0, 1, 2, 3, 4].map(async () => {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await p.route(/google|clarity|facebook|doubleclick|jsdelivr.*woff2/, (r) => r.abort())
  while (i < files.length) {
    const f = files[i++], rel = path.relative('dist', f).split(path.sep).join('/')
    try {
      await p.goto(B + toUrl(f), { waitUntil: 'domcontentloaded', timeout: 45000 }); await p.waitForTimeout(400)
      const r = await p.evaluate(() => {
        const box = document.querySelector('.rn-drp, .rn-strip'); if (!box) return null
        const par = box.parentElement, im = box.querySelector('img[fetchpriority="high"]')
        let kind = 'unknown'
        if (box.matches('.rn-strip')) kind = par.matches('.io-hero > .io-wrap') ? 'io' : 'unknown'
        else if (par.matches('.treatment-page-hero > .container, .faq-sub-hero > .container')) kind = 'fl'
        else if (par.matches('main > .hero-section > .hero-content')) kind = 'wrapall'
        else if (par.matches('header.guide-hero > .container, header.guide-hub-hero > .container')) kind = 'guide'
        else if (box.previousElementSibling && box.previousElementSibling.matches('.hero-text') && par.closest('main > .hero')) kind = 'aftertext'
        else if (par.matches('main > .hero .hero-content.rn-flat')) kind = 'flat'
        else if (par.matches('.col-hero')) kind = 'col'
        else if (par.matches('.ag-hero')) kind = 'agx'
        const root = box.closest('section, header') || par
        return {
          kind, n: document.querySelectorAll('.rn-drp, .rn-strip').length, dr: document.documentElement.classList.contains('rn-dr'),
          html: box.outerHTML, src: im ? im.getAttribute('src') : null, srcset: im ? im.getAttribute('srcset') : null, sizes: im ? im.getAttribute('sizes') : null,
          root: root.outerHTML.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim(),
        }
      })
      if (r) { sig[rel] = crypto.createHash('md5').update(r.root + '|' + r.dr).digest('hex'); delete r.root; out[rel] = r }
    } catch (e) { fail.push(rel) }
  }
  await p.close()
}))
await b.close()
const kinds = {}; for (const k in out) kinds[out[k].kind] = (kinds[out[k].kind] || 0) + 1
if (SIG_ONLY) { fs.writeFileSync(SIG_ONLY, JSON.stringify(sig)); console.log('sig only ->', SIG_ONLY) }
else {
  const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]))
  fs.writeFileSync('scripts/renew-hero-preload.json', JSON.stringify(sorted, null, 1) + '\n')
  if (process.env.RENEW_SIG_OUT) fs.writeFileSync(process.env.RENEW_SIG_OUT, JSON.stringify(sig))
}
console.log('pages', files.length, 'with hero photo', Object.keys(out).length, 'kinds', JSON.stringify(kinds), 'multi', Object.keys(out).filter((k) => out[k].n > 1).length, 'failed', fail.length, fail.slice(0, 10).join(' '))
