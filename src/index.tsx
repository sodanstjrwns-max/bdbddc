import { registerFaviconResponse } from './lib/favicon-response'
import { getCaseSocialImage, renderCaseImageMeta } from './lib/case-social-image'
import { publicCaseImageUrl, servePublicCaseImage } from './lib/case-public-image'
import { gscLegacyTarget } from './data/gsc-legacy-redirects'
import videoMetadata from '../data/video-metadata.json'
import { registerPatientJourney } from './lib/patient-journey'
import { registerJourneyPilot, scheduleJourneyLink, deleteJourneyLinkForReservation } from './lib/journey-pilot'
import { registerJourneyMaintenance } from './lib/journey-maintenance'
import { intakeDb, intakeCreate, intakeAdminUpdate, intakeDelete, idemKeyOf, registerBookingChanges } from './lib/intake-store'
import { sanitizeLoggedUrl } from './lib/log-url'
import { registerJourneyCount } from './lib/journey-count'
import { registerTreatmentInsightLinks, registerTreatmentInsightRoutes } from './lib/treatment-insights'
import { rewriteInblogCopy } from './lib/review-copy'
import { registerPatientNotes } from './routes/patient-notes'
import { goneResponse, similarSlug, resolveLegacyEncTerm, TREATMENT_SLUGS } from './lib/gone'
import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-pages'
import { cors } from 'hono/cors'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import type { Bindings } from './types'
import { registerGscReport } from './routes/gsc-report-dash'
import { fetchSiteStats, renderStatsPage, isValidStatsKey } from './routes/stats'
import { loadSeoHealth } from './lib/seo-dashboard'
import { registerToothNumberingWidget, renderToothNumberingPage } from './routes/tooth-numbering'
import { registerWidgetEmbeds, WIDGET_BY_TERM, embedBoxHtml } from './routes/widget-embed'
import { registerGameApis } from './routes/game-api'
import { registerCareerApis } from './routes/career-api'
import { getBlogEnrichment } from './routes/blog-enrich'
import { ENC_MERGE_301, ENC_TO_GUIDE_301, encFinalPath, encSlug } from './lib/enc-href'
import { ENC_SUPER } from './routes/enc-super'
import { registerColumnAutoApi } from './routes/column-auto-api'
import { ENC_SUPER_V534 } from './routes/enc-super-v534'
import { ENC_SUPER_V538 } from './routes/enc-super-v538'
import { registerEnDictionary } from './routes/en-dictionary'

// v5.39: 한국어 백과사전 ↔ 영문 사전 역방향 hreflang 매핑 (30쌍)
//  영문 페이지는 이미 hreflang="ko"로 한글을 가리키므로, 여기서 반대 방향을
//  선언해 양방향 클러스터를 완성한다. (단방향이면 구글이 무시함)
const EN_DICT_BY_KO: Record<string, string> = {
  "치은염": "gingivitis",
  "치주염": "periodontitis",
  "만성 치주염": "chronic-periodontitis",
  "치석": "dental-calculus",
  "임신성 치은염": "pregnancy-gingivitis",
  "충치": "dental-caries",
  "치수염": "pulpitis",
  "치근단 병소": "periapical-lesion",
  "치수": "dental-pulp",
  "치아 변색": "tooth-discoloration",
  "치아 균열": "cracked-tooth-syndrome",
  "치아 파절": "tooth-fracture",
  "사랑니": "wisdom-tooth",
  "매복치": "impacted-tooth",
  "과잉치": "supernumerary-tooth",
  "유치": "primary-teeth",
  "부정교합": "malocclusion",
  "이갈이": "bruxism",
  "턱관절 장애": "tmj-disorder",
  "턱에서 소리": "tmj-clicking",
  "구취": "halitosis",
  "구내염": "stomatitis",
  "지도설": "geographic-tongue",
  "구강 칸디다증": "oral-thrush",
  "백반증": "leukoplakia",
  "구강암": "oral-cancer",
  "법랑질": "enamel",
  "상아질": "dentin",
  "치조골": "alveolar-bone",
  "치주인대": "periodontal-ligament"
}
import { TRACKING_HEAD } from './lib/layout'
import { ADMIN_SESSION_COOKIE, SESSION_MAX_AGE, getSessionSecret, createSessionToken, verifySessionToken, verifyStaffOrAdmin, getSessionRole, isRateLimitedD1 } from './lib/security'
import { notifyDentalLink } from './lib/dentallink-notify'
import { SITE_SESSION_COOKIE, SITE_SESSION_MAX_AGE, hashPassword, createSiteSession, verifySiteSession, ensureMembersMigrated, findMemberByEmail, findMemberById, insertMemberD1, sha256Hex } from './lib/auth'
import { ensurePriceItemsMigrated, getAllPriceItems, injectPublishedFees, PRICE_TABS, PRICE_TAB_LABELS, type PriceItem } from './lib/pricing'

const app = new Hono<{ Bindings: Bindings }>()
registerFaviconResponse(app)
registerPatientJourney(app)
// 광고 유입 경로 기록(BD-WEB-20261221-01, A04 처리방침 기재 방식) — 기본 꺼짐. src/lib/journey-pilot.ts
const journeyAdmin = async (c: any) => {
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  return !!token && await verifySessionToken(token, getSessionSecret(c.env))
}
registerJourneyPilot(app, journeyAdmin)
// 02 유지관리: 광고 기록만 삭제·거부·정기 만료 정리(크론). src/lib/journey-maintenance.ts
registerJourneyMaintenance(app, journeyAdmin)
// 광고 유입 익명 횟수 집계 후보(A02) — 기본 꺼짐(미승인), 예약 연결과 별개. src/lib/journey-count.ts
registerJourneyCount(app, journeyAdmin)
// 예약 변경 이력·원내 변경분 경로(BD-WEB-20261222) — 스위치 BD_INTAKE_ON·BD_INTAKE_FEED_ON 기본 꺼짐, 전용 읽기 토큰만. src/lib/intake-store.ts
registerBookingChanges(app)
registerTreatmentInsightLinks(app)

// ★ SEO: 존재하지 않는 콘텐츠는 302 리다이렉트(소프트 404) 대신 진짜 404를 반환
//   크롤러에 명확한 신호 → 크롤 버짓 절약 + '발견됨-색인 안 됨' 오염 방지
function notFoundPage(c: any, title: string, message: string, backHref: string, backLabel: string) {
  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>${title} — 서울비디치과</title>
<style>body{font-family:'Pretendard',-apple-system,sans-serif;background:#faf7f3;margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px}
.box{text-align:center;max-width:480px}
h1{font-size:1.4rem;color:#3E2B1F;margin-bottom:12px}
p{color:#6b5d52;line-height:1.7;margin-bottom:24px}
a{display:inline-block;padding:12px 28px;background:#6B4226;color:#fff;border-radius:10px;text-decoration:none;font-weight:700;margin:4px}
a.outline{background:#fff;color:#6B4226;border:1px solid #d4b896}</style>
</head>
<body>
<div class="box">
<div style="font-size:3rem;margin-bottom:16px;">🔍</div>
<h1>${title}</h1>
<p>${message}</p>
<a href="${backHref}">${backLabel}</a>
<a href="/" class="outline">홈으로</a>
</div>
</body>
</html>`, 404)
}

// ============================================
// seoulbddc.com → bdbddc.com 301 리디렉트
// ============================================
app.use('*', async (c, next) => {
  const host = new URL(c.req.url).hostname
  // seoulbddc.com → bdbddc.com 301 리디렉트
  if (host === 'seoulbddc.com' || host === 'www.seoulbddc.com') {
    const url = new URL(c.req.url)
    url.hostname = 'bdbddc.com'
    url.protocol = 'https:'
    return c.redirect(url.toString(), 301)
  }
  // www.bdbddc.com → bdbddc.com 301 리디렉트 (중복 콘텐츠 방지)
  if (host === 'www.bdbddc.com') {
    const url = new URL(c.req.url)
    url.hostname = 'bdbddc.com'
    url.protocol = 'https:'
    return c.redirect(url.toString(), 301)
  }
  await next()
})

// PAGES-DEV-NOINDEX (2026-11): *.pages.dev 주소(미리보기·기본 주소)로 온 응답은 전부 검색 제외.
// Cloudflare 가 미리보기에 자동으로 붙이는 noindex 는 정적 파일에만 걸리고 서버 생성 응답에는 안 걸린다.
app.use('*', async (c, next) => {
  await next()
  if (!new URL(c.req.url).hostname.endsWith('.pages.dev')) return
  const headers = new Headers(c.res.headers)
  headers.set('X-Robots-Tag', 'noindex, nofollow')
  c.res = new Response(c.res.body, { status: c.res.status, headers })
})

// ============================================
// 리뉴얼 테마 층 (2026-11): 서버에서 만든 HTML 응답에 공통 테마를 끼운다.
// 정적 파일은 빌드 때(scripts/post-build.cjs) 이미 들어 있으므로 지문(BD-RENEW)이 있으면 건너뛴다.
// ============================================
const RENEW_HEAD = '<!-- BD-RENEW --><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500&family=DM+Mono:wght@400;500&display=swap" media="print" onload="this.media=\'all\'"><link rel="stylesheet" href="/css/renew.css?v=20261125b"><script defer fetchpriority="high" src="/js/renew.js?v=20261125b"></script><link rel="stylesheet" href="/css/renew-ssr.css?v=20261112a">'
// RN-NAVER-1201: 네이버 예약 바로가기(하단 탭바·PC 머리줄·모바일 메뉴). 정적 페이지용 scripts/renew-naver.cjs 와 같은 규칙 — 고칠 때 두 곳을 같이.
const RN_NV_N = '<svg class="rn-nv-n" viewBox="0 0 20 20" aria-hidden="true"><rect width="20" height="20" rx="4.5" fill="#03C75A"/><path fill="#fff" d="M11.4 10.3 8.5 6H6v8h2.6V9.7l2.9 4.3H14V6h-2.6z"/></svg>'
const RN_NV_A = ' href="https://naver.me/5yPnKmqQ" target="_blank" rel="noopener"'
function rnNaver(html: string): string {
  if (!/<html\b[^>]*\blang="ko/i.test(html) || html.indexOf('rn-nv') !== -1) return html
  html = html.replace(/(<div class="mobile-bottom-cta)((?:(?!<\/div>)[\s\S])*?)(<a\b[^>]*\bclass="mobile-cta-btn reserve)/, (m, a, b, c) =>
    b.indexOf('naver.me') !== -1 ? m : a + ' rn-nv5' + b + '<a' + RN_NV_A + ' class="mobile-cta-btn rn-nv">' + RN_NV_N + '<span>네이버 예약</span></a>' + c)
  html = html.replace(/(<a\b[^>]*\bclass="btn-reserve[^"]*")/, '<a' + RN_NV_A + ' class="btn-naver rn-nv" data-cta-location="header">' + RN_NV_N + '네이버 예약</a>$1')
  html = html.replace(/(<li>\s*<a\b[^>]*\bclass="highlight"[^>]*>(?:(?!<\/li>)[\s\S])*?<\/li>)/, '$1<li><a' + RN_NV_A + ' class="highlight rn-nv">' + RN_NV_N + ' 네이버 예약</a></li>')
  return html
}
app.use('*', async (c, next) => {
  await next()
  const ct = c.res.headers.get('content-type') || ''
  if (c.res.status !== 200 || ct.indexOf('text/html') === -1) return
  const p = new URL(c.req.url).pathname
  if (p.startsWith('/admin') || p.startsWith('/widgets/') || p.startsWith('/api/')) return
  let html = await c.res.text()
  const headers = new Headers(c.res.headers)
  headers.delete('content-length')
  if (html.indexOf('<!-- BD-RENEW -->') !== -1 || html.indexOf('site-v5.css') === -1) { c.res = new Response(html, { status: 200, headers }); return }
  html = rnNaver(html)
  const i = html.search(/<\/head>/i)
  // RN-WAIT-1125: 첫 화면에 사진을 끼워 넣는 유형은 끼우기 전까지 본문을 가린다(화면 밀림 방지, scripts/post-build.cjs 와 같은 규칙). 서체는 쓰는 글자 조각만 받는 판으로.
  const WAIT = /class="(?:treatment-page-hero|faq-sub-hero|guide-hero|guide-hub-hero|hero-section|io-hero|profile-header|doctors-grid|col-hero)[ "]|class="ag-hero|<section class="hero"|id="galleryGrid"/.test(html)
    ? "<script>document.documentElement.classList.add('rn-wait');setTimeout(function(){document.documentElement.classList.remove('rn-wait')},3000)</script>" : ''
  const out = (i === -1 ? html : html.slice(0, i) + RENEW_HEAD + WAIT + html.slice(i)).split('/dist/web/static/pretendard.min.css').join('/dist/web/static/pretendard-dynamic-subset.min.css').replace(/<link\b(?![^>]*onload)[^>]*pretendard-dynamic-subset\.min\.css[^>]*>/g, '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" media="print" onload="this.media=\'all\'">')
  c.res = new Response(out, { status: 200, headers })
})

// ============================================
// 보안 헤더 미들웨어 (API 응답에도 적용)
// ============================================
app.use('*', async (c, next) => {
  await next()
  c.header('X-Content-Type-Options', 'nosniff')
  // /widgets/* 는 외부 사이트 iframe 임베드 허용 (백링크 수확 위젯) → X-Frame-Options 제외
  if (!new URL(c.req.url).pathname.startsWith('/widgets/')) {
    c.header('X-Frame-Options', 'SAMEORIGIN')
  }
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin')
  c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)')
})

// ============================================
// GSC 404 정리 (2026-09-21)
//   - GET /api/auth/logout : 크롤러가 링크로 따라온 것 → 405 + noindex (POST 는 그대로)
//   - /{implant|invisalign|laminate}/frames/frame_ , /images/referral-map/frame_ :
//     구글봇이 JS 문자열 'frames/frame_' + i 를 URL 로 추출한 것 → 410 Gone
//     (frames/* 는 _routes.json 에서 frame_0* 만 정적 제외하므로 이 경로는 워커에 도달한다)
// ============================================
app.on(['GET', 'HEAD'], '/api/auth/logout', (c) => {
  c.header('Allow', 'POST')
  c.header('X-Robots-Tag', 'noindex, nofollow')
  c.header('Cache-Control', 'no-store')
  return c.json({ error: 'Method Not Allowed. Use POST.' }, 405)
})
app.on(['GET', 'HEAD'], '/:dir{(implant|invisalign|laminate)}/frames/frame_', (c) => goneResponse(c))
app.on(['GET', 'HEAD'], '/images/referral-map/frame_', (c) => goneResponse(c))

// ============================================
// 공통 트래킹/레이아웃 → src/lib/layout.ts
// 관리자 세션 + Rate Limit → src/lib/security.ts
// 회원 인증 헬퍼 → src/lib/auth.ts
// (v5.7 모듈 분리 2단계)
// ============================================

// ============================================
// strictStatic — 빈 200(soft-404) 방지 정적 서빙 (v5.8 / GSC 색인 개선)
// ─────────────────────────────────────────────
// 문제: hono/cloudflare-pages serveStatic()은 ASSETS.fetch 결과를 그대로 반환.
//       Pages 자산 서버가 존재하지 않는 경로에 "빈 200"을 돌려주는 케이스가 있어
//       /treatments/잇몸치료 같은 없는 URL이 0바이트 200 (soft-404)로 응답됨.
//       → GSC "크롤링됨 - 색인 안 됨" 225건의 핵심 원인.
// 해결: 응답 검증 후 (a) 본문 있는 2xx → 반환, (b) 3xx/304 → 그대로 반환(pretty URL 301 보존),
//       (c) 그 외(빈 200/404) → next()로 넘겨 최종 catch-all이 진짜 404.html 반환.
// ============================================
const strictStatic = () => {
  return async (c: any, next: any) => {
    const assets = c.env?.ASSETS
    if (!assets) return next()
    try {
      // v5.8.1 fix: HEAD 응답은 본문이 원래 0바이트 → soft-404로 오폭되던 버그 수정.
      // HEAD는 GET으로 자산을 조회해 본문 존재를 검증하고, 응답은 본문 없이 반환.
      const isHead = c.req.method === 'HEAD'
      const req: Request = isHead
        ? new Request(c.req.raw.url, { method: 'GET', headers: c.req.raw.headers })
        : c.req.raw
      const res: Response = await assets.fetch(req)
      // 리디렉트(.html→clean URL 301 등)와 304(캐시 재검증)는 그대로 통과
      if ((res.status >= 301 && res.status <= 308) || res.status === 304) return res
      if (res.ok) {
        const buf = await res.arrayBuffer()
        if (buf.byteLength > 0) {
          return new Response(isHead ? null : buf, { status: res.status, headers: res.headers })
        }
      }
      // 빈 200 / 404 / 기타 → 다음 핸들러로 (최종 catch-all이 404.html 처리)
      return next()
    } catch {
      return next()
    }
  }
}

// 관리자 로그인 페이지 HTML
// 관리자 화면 전용 머리말: Microsoft Clarity 를 빼서 상담·예약 화면이 녹화되지 않게(2026-12-06)
const ADMIN_TRACKING_HEAD = TRACKING_HEAD.replace(/<!-- Microsoft Clarity -->\s*<script[^>]*>[\s\S]*?<\/script>/, '')

function adminLoginPage(error?: string): string {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
${ADMIN_TRACKING_HEAD}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>관리자 로그인 | 서울비디치과</title>
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/images/icons/favicon-96.png?v=2"><link rel="icon" type="image/svg+xml" href="/images/icons/favicon.svg?v=2">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Pretendard',-apple-system,sans-serif;background:#f5f0eb;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.login-card{background:#fff;border-radius:20px;padding:48px 40px;width:100%;max-width:420px;box-shadow:0 4px 24px rgba(107,66,38,0.08)}
.logo{text-align:center;margin-bottom:32px}
.logo-icon{font-size:2.5rem;display:block;margin-bottom:8px}
.logo-text{font-size:1.3rem;font-weight:800;color:#6B4226}
.logo-sub{font-size:0.85rem;color:#999;margin-top:4px}
.form-group{margin-bottom:20px}
.form-label{display:block;font-size:0.85rem;font-weight:600;color:#555;margin-bottom:8px}
.form-input{width:100%;padding:14px 16px;border:2px solid #e8e0d8;border-radius:12px;font-size:1rem;outline:none;transition:border-color 0.2s;font-family:inherit}
.form-input:focus{border-color:#6B4226}
.btn-login{width:100%;padding:14px;background:#6B4226;color:#fff;border:none;border-radius:12px;font-size:1rem;font-weight:700;cursor:pointer;transition:background 0.2s;font-family:inherit}
.btn-login:hover{background:#8B5E3C}
.error-msg{background:#fef2f2;color:#dc2626;padding:12px 16px;border-radius:10px;font-size:0.9rem;margin-bottom:20px;display:flex;align-items:center;gap:8px}
.back-link{text-align:center;margin-top:20px}
.back-link a{color:#999;text-decoration:none;font-size:0.85rem}
.back-link a:hover{color:#6B4226}
@media(max-width:480px){.login-card{padding:36px 24px}}
</style>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
</head>
<body>
<div class="login-card">
<div class="logo">
<img src="/images/renew/logo-bd-full.svg?v=3" alt="서울비디치과" width="190" height="65" style="display:block;width:190px;height:auto;margin:0 auto 10px">
<div class="logo-sub">관리자 전용</div>
</div>
${error ? `<div class="error-msg"><i class="fas fa-exclamation-circle"></i> ${error}</div>` : ''}
<form method="POST" action="/admin/login">
<div class="form-group">
<label class="form-label" for="password"><i class="fas fa-lock" style="margin-right:4px;"></i> 관리자 비밀번호</label>
<input class="form-input" type="password" id="password" name="password" placeholder="비밀번호를 입력하세요" required autofocus autocomplete="current-password">
</div>
<button type="submit" class="btn-login"><i class="fas fa-sign-in-alt" style="margin-right:6px;"></i> 로그인</button>
</form>
<div class="back-link"><a href="/"><i class="fas fa-arrow-left" style="margin-right:4px;"></i> 홈으로 돌아가기</a></div>
</div>
</body>
</html>`
}

// 비급여 수가표 편집기 페이지 (v6.20)
function renderPricingAdminPage(): string {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
${ADMIN_TRACKING_HEAD}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>비급여 수가표 관리 | 서울비디치과</title>
<meta name="robots" content="noindex, nofollow">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Pretendard',-apple-system,sans-serif;background:#f5f0eb;color:#333;padding:24px;max-width:1080px;margin:0 auto}
.top{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px}
.top h1{font-size:1.4rem;color:#6B4226;display:flex;align-items:center;gap:8px}
.top .links a{color:#8B5E3C;text-decoration:none;font-size:.9rem;margin-left:14px}
.top .links a:hover{text-decoration:underline}
.hint{background:#fdf6f0;border-left:4px solid #6B4226;border-radius:10px;padding:14px 18px;font-size:.9rem;line-height:1.6;color:#5a4636;margin-bottom:20px}
.tab-nav{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.tab-nav button{background:#fff;border:2px solid #e8e0d8;border-radius:10px;padding:8px 14px;font-family:inherit;font-size:.88rem;font-weight:600;color:#8B5E3C;cursor:pointer}
.tab-nav button.active{background:#6B4226;color:#fff;border-color:#6B4226}
.panel{display:none}
.panel.active{display:block}
.grp{font-weight:700;color:#6B4226;margin:18px 0 8px;font-size:.95rem;border-bottom:1px solid #e8e0d8;padding-bottom:6px}
.row{display:grid;grid-template-columns:1fr 200px 160px 92px;gap:10px;align-items:center;background:#fff;border:1px solid #ece4dc;border-radius:10px;padding:10px 12px;margin-bottom:8px}
.row.hidden-item{opacity:.5;background:#faf7f4}
.row input{width:100%;padding:9px 10px;border:1.5px solid #e8e0d8;border-radius:8px;font-family:inherit;font-size:.85rem;outline:none}
.row input:focus{border-color:#6B4226}
.row .lbl{font-size:.7rem;color:#aaa;display:block;margin-bottom:3px}
.toggle{display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;user-select:none}
.toggle input{display:none}
.switch{width:44px;height:24px;background:#ccc;border-radius:99px;position:relative;transition:background .2s;flex:0 0 auto}
.switch::after{content:'';position:absolute;top:2px;left:2px;width:20px;height:20px;background:#fff;border-radius:50%;transition:left .2s}
.toggle input:checked + .switch{background:#3a9e5c}
.toggle input:checked + .switch::after{left:22px}
.toggle .state{font-size:.72rem;font-weight:700;color:#888;width:34px}
.toggle input:checked ~ .state{color:#3a9e5c}
.savebar{position:sticky;bottom:0;background:#f5f0eb;padding:16px 0;margin-top:24px;display:flex;align-items:center;gap:14px;border-top:1px solid #e0d6cc}
.btn{padding:12px 28px;background:#6B4226;color:#fff;border:none;border-radius:10px;font-size:.95rem;font-weight:700;cursor:pointer;font-family:inherit}
.btn:hover{background:#8B5E3C}
.btn:disabled{opacity:.5;cursor:not-allowed}
.msg{font-size:.9rem;font-weight:600}
.msg.ok{color:#3a9e5c}.msg.err{color:#dc2626}
.head-row{display:grid;grid-template-columns:1fr 200px 160px 92px;gap:10px;padding:0 12px;font-size:.72rem;color:#aaa;font-weight:700;margin-bottom:4px}
@media(max-width:760px){.row,.head-row{grid-template-columns:1fr 1fr;} .row .toggle{grid-column:1/-1;justify-content:flex-start} .head-row{display:none}}
</style>
</head>
<body>
<div class="top">
  <h1><i class="fas fa-won-sign"></i> 비급여 수가표 관리</h1>
  <div class="links">
    <a href="/admin/"><i class="fas fa-arrow-left"></i> 대시보드</a>
    <a href="/pricing" target="_blank" rel="noopener"><i class="fas fa-external-link-alt"></i> 공개 페이지 보기</a>
  </div>
</div>
<div class="hint">
  <i class="fas fa-circle-info"></i> 항목명·가격·비고를 직접 수정하고, 오른쪽 토글로 <b>공개/비공개</b>를 설정하세요.
  비공개 항목은 공개 가격 페이지에서 숨겨지며, 한 소분류의 모든 항목이 비공개면 소분류 자체가 사라집니다.
  가격·항목명은 HTML(예: <code>&lt;span class="popular-badge"&gt;BEST&lt;/span&gt;</code>)을 그대로 유지할 수 있습니다.
  <b>저장</b>을 눌러야 반영됩니다.
</div>
<div id="tabnav" class="tab-nav"></div>
<div id="panels"></div>
<div class="savebar">
  <button id="saveBtn" class="btn"><i class="fas fa-save"></i> 저장</button>
  <span id="msg" class="msg"></span>
</div>
<script>
let DATA = null;
function esc(s){ const d=document.createElement('div'); d.textContent=s==null?'':String(s); return d.innerHTML; }
async function load(){
  const r = await fetch('/api/admin/pricing', { credentials:'same-origin' });
  if(r.status===401){ location.href='/admin/login'; return; }
  DATA = await r.json();
  render();
}
function render(){
  const tabs = DATA.tabs, labels = DATA.tabLabels || {};
  const nav = document.getElementById('tabnav'); nav.innerHTML='';
  const panels = document.getElementById('panels'); panels.innerHTML='';
  tabs.forEach((tab,ti)=>{
    const b=document.createElement('button'); b.textContent=labels[tab]||tab; b.className=ti===0?'active':'';
    b.onclick=()=>{ document.querySelectorAll('#tabnav button').forEach(x=>x.classList.remove('active')); b.classList.add('active'); document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active')); document.getElementById('panel-'+tab).classList.add('active'); };
    nav.appendChild(b);
    const panel=document.createElement('div'); panel.className='panel'+(ti===0?' active':''); panel.id='panel-'+tab;
    const rows = DATA.items.filter(x=>x.tab===tab).sort((a,b)=>a.sort_order-b.sort_order);
    const headRow=document.createElement('div'); headRow.className='head-row';
    headRow.innerHTML='<span>항목명</span><span>가격</span><span>비고</span><span style="text-align:center">공개</span>';
    let firstItemSeen=false;
    rows.forEach(it=>{
      if(it.kind==='group'){
        const g=document.createElement('div'); g.className='grp';
        const div=document.createElement('div'); div.innerHTML=it.group_html||'';
        g.textContent='● '+ (it.group_key||(div.textContent||'').trim());
        panel.appendChild(g);
        panel.appendChild(headRow.cloneNode(true));
        firstItemSeen=false;
        return;
      }
      const row=document.createElement('div'); row.className='row'; row.dataset.id=it.id;
      if(Number(it.is_published)!==1) row.classList.add('hidden-item');
      const c1=document.createElement('div'); const i1=document.createElement('input'); i1.className='f-name'; i1.value=it.name||''; c1.appendChild(i1);
      const c2=document.createElement('div'); const i2=document.createElement('input'); i2.className='f-price'; i2.value=it.price||''; c2.appendChild(i2);
      const c3=document.createElement('div'); const i3=document.createElement('input'); i3.className='f-note'; i3.value=it.note||''; c3.appendChild(i3);
      const c4=document.createElement('label'); c4.className='toggle';
      const cb=document.createElement('input'); cb.type='checkbox'; cb.className='f-pub'; cb.checked=Number(it.is_published)===1;
      const sw=document.createElement('span'); sw.className='switch';
      const st=document.createElement('span'); st.className='state'; st.textContent=cb.checked?'공개':'비공개';
      cb.onchange=()=>{ st.textContent=cb.checked?'공개':'비공개'; row.classList.toggle('hidden-item',!cb.checked); };
      c4.appendChild(cb); c4.appendChild(sw); c4.appendChild(st);
      row.appendChild(c1); row.appendChild(c2); row.appendChild(c3); row.appendChild(c4);
      panel.appendChild(row);
    });
    panels.appendChild(panel);
  });
}
document.getElementById('saveBtn').onclick=async ()=>{
  const btn=document.getElementById('saveBtn'), msg=document.getElementById('msg');
  const items=[];
  document.querySelectorAll('.row').forEach(row=>{
    items.push({ id:Number(row.dataset.id), name:row.querySelector('.f-name').value, price:row.querySelector('.f-price').value, note:row.querySelector('.f-note').value, is_published:row.querySelector('.f-pub').checked?1:0 });
  });
  btn.disabled=true; msg.textContent='저장 중...'; msg.className='msg';
  try{
    const r=await fetch('/api/admin/pricing',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({items})});
    const j=await r.json();
    if(r.ok){ msg.textContent='✓ 저장되었습니다 ('+j.updated+'개 항목)'; msg.className='msg ok'; }
    else { msg.textContent='오류: '+(j.error||r.status); msg.className='msg err'; }
  }catch(e){ msg.textContent='저장 실패: '+e; msg.className='msg err'; }
  btn.disabled=false;
};
load();
</script>
</body>
</html>`
}

// === 관리자 로그인 라우트 ===
app.get('/admin/login', (c) => {
  return c.html(adminLoginPage())
})

app.post('/admin/login', async (c) => {
  const body = await c.req.parseBody()
  const password = body['password'] as string
  // ▶ 보안: 환경변수 미설정 시 로그인 자체를 차단 (fail-closed)
  const adminPw = c.env.ADMIN_PASSWORD
  const secret = getSessionSecret(c.env)
  if (!adminPw || !secret) {
    console.error('ADMIN_PASSWORD / ADMIN_SESSION_SECRET not configured')
    return c.html(adminLoginPage('관리자 인증이 설정되지 않았습니다. 관리자에게 문의하세요.'), 503)
  }

  // v6.16: 비밀번호 하나의 입력란으로 관리자/직원 구분 로그인
  // - ADMIN_PASSWORD 일치 → admin 세션 (전체 접근)
  // - STAFF_PASSWORD 일치 → staff 세션 (비포애프터·채용만)
  const staffPw = c.env.STAFF_PASSWORD
  let role: 'admin' | 'staff' | null = null
  if (password && password === adminPw) role = 'admin'
  else if (password && staffPw && password === staffPw) role = 'staff'

  if (!role) {
    return c.html(adminLoginPage('비밀번호가 올바르지 않습니다.'), 401)
  }

  // 구 쿠키 삭제 (path: /admin → / 마이그레이션)
  deleteCookie(c, ADMIN_SESSION_COOKIE, { path: '/admin' })
  deleteCookie(c, ADMIN_SESSION_COOKIE, { path: '/admin/' })

  // 세션 토큰 생성 + 쿠키 설정
  const token = await createSessionToken(secret, role)
  const isSecure = c.req.url.startsWith('https')
  setCookie(c, ADMIN_SESSION_COOKIE, token, {
    path: '/',
    httpOnly: true,
    secure: isSecure,
    sameSite: 'Lax',
    maxAge: SESSION_MAX_AGE,
  })

  // 직원은 바로 비포애프터 관리로
  return c.redirect(role === 'staff' ? '/admin/cases' : '/admin/', 302)
})

// === 관리자 로그아웃 ===
app.get('/admin/logout', (c) => {
  deleteCookie(c, ADMIN_SESSION_COOKIE, { path: '/' })
  return c.redirect('/admin/login', 302)
})

// === /admin/* 인증 미들웨어 (로그인/로그아웃 제외) ===
// v6.16: staff 세션은 화이트리스트 경로만 허용 (비포애프터·채용)
const STAFF_ALLOWED_PAGES = new Set(['/admin/cases', '/admin/careers'])
app.use('/admin/*', async (c, next) => {
  const path = new URL(c.req.url).pathname
  // 로그인/로그아웃 페이지는 통과
  if (path === '/admin/login' || path === '/admin/logout') {
    return next()
  }

  // /admin/stats 는 ?key=<사이트 토큰|마스터 키> 로도 접근 허용
  if (path === '/admin/stats' && isValidStatsKey(c.req.query('key'))) {
    return next()
  }

  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  const role = token ? await getSessionRole(token, secret) : null

  if (!role) {
    return c.redirect('/admin/login', 302)
  }

  // 직원: cases/careers 외 경로는 비포애프터 관리로 되돌림
  if (role === 'staff') {
    const normalized = path.replace(/\.html$/, '').replace(/\/$/, '') || '/admin'
    if (!STAFF_ALLOWED_PAGES.has(normalized)) {
      return c.redirect('/admin/cases', 302)
    }
  }

  return next()
})

// === /gsc-report 인증 미들웨어 (어드민 세션 공유) ===
// GSC 검색 성과·전략 데이터가 외부(경쟁 병원 등)에 노출되지 않도록 보호
const gscReportGuard = async (c: any, next: any) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) {
    return c.redirect('/admin/login', 302)
  }
  return next()
}
app.use('/gsc-report', gscReportGuard)
app.use('/gsc-report/*', gscReportGuard)

// === /report/* 내부 보고서 (2026-11-12): 로그인 없이 열리던 것을 관리자 세션 뒤로 옮김 ===
// SEO 감사·검색 성과·병원 벤치마크 보고서는 내부 자료다. 관리자 세션이 있어야 열리고 검색에서도 제외한다.
const reportGuard = async (c: any, next: any) => {
  c.header('X-Robots-Tag', 'noindex, nofollow')
  c.header('Cache-Control', 'private, no-store')
  return gscReportGuard(c, next)
}
app.use('/report', reportGuard)
app.use('/report/*', reportGuard)
app.use('/report/*', strictStatic())

// === 사이트 통계 (중앙 대시보드 연동, 인증 미들웨어 뒤에 등록) ===
app.get('/admin/stats', async (c) => {
  c.header('Cache-Control', 'private, no-store')
  c.header('X-Robots-Tag', 'noindex, nofollow')
  const [stats, seoHealth] = await Promise.all([fetchSiteStats(), loadSeoHealth(c.env, c.req.url)])
  return c.html(renderStatsPage(stats, seoHealth))
})
app.get('/admin/seo-health.json', async (c) => {
  c.header('Cache-Control', 'private, no-store')
  c.header('X-Robots-Tag', 'noindex, nofollow')
  const health = await loadSeoHealth(c.env, c.req.url)
  return health ? c.json(health) : c.json({ error: '빌드 검사 결과를 불러오지 못했습니다.' }, 503)
})

// === 비급여 수가표 편집기 (v6.20) — /admin/* 미들웨어로 인증 게이트됨 ===
app.get('/admin/pricing', (c) => c.html(renderPricingAdminPage()))

// === 인증 통과 후 admin 정적 파일 서빙 ===
app.get('/admin', serveStatic())
app.get('/admin/', serveStatic())
app.get('/admin/careers', serveStatic())
app.get('/admin/intl-inquiries', serveStatic())
app.use('/admin/*', strictStatic())

// CORS for API (must be before API routes)
app.use('/api/*', cors())

// ============================================
// 회원 인증 시스템 — 헬퍼 함수는 src/lib/auth.ts 참조
// ============================================

// [공개] 회원가입
app.post('/api/auth/register', async (c) => {
  const db = c.env.DB
  if (!db) return c.json({ error: '서버 오류' }, 500)
  await ensureMembersMigrated(db, c.env.R2)

  const { email, password, name, phone, privacyConsent, marketingConsent } = await c.req.json()

  // 유효성 검사
  if (!email || !password || !name || !phone) return c.json({ error: '모든 필수 항목을 입력해주세요.' }, 400)
  if (!privacyConsent) return c.json({ error: '개인정보 수집·이용에 동의해주세요.' }, 400)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return c.json({ error: '올바른 이메일 형식이 아닙니다.' }, 400)
  if (password.length < 6) return c.json({ error: '비밀번호는 6자 이상이어야 합니다.' }, 400)
  if (!/^01[0-9]-?\d{3,4}-?\d{4}$/.test(phone.replace(/\s/g,''))) return c.json({ error: '올바른 휴대폰 번호를 입력해주세요.' }, 400)

  if (await findMemberByEmail(db, email)) return c.json({ error: '이미 가입된 이메일입니다.' }, 409)

  const { hash, salt } = await hashPassword(password)
  const member = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2,6),
    email: email.toLowerCase().trim(),
    name: name.trim(),
    phone: phone.replace(/\s/g,'').trim(),
    passwordHash: hash,
    passwordSalt: salt,
    provider: 'email',
    privacyConsent: true,
    marketingConsent: !!marketingConsent,
    createdAt: new Date().toISOString(),
  }
  try {
    await db.prepare(`INSERT INTO members
      (id, email, name, phone, password_hash, password_salt, provider, privacy_consent, marketing_consent, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'email', 1, ?, ?)`)
      .bind(member.id, member.email, member.name, member.phone, hash, salt, member.marketingConsent ? 1 : 0, member.createdAt).run()
  } catch (e: any) {
    if (String(e?.message || e).includes('UNIQUE')) return c.json({ error: '이미 가입된 이메일입니다.' }, 409)
    throw e
  }

  // 자동 로그인 (세션 발급)
  const secret = getSessionSecret(c.env)
  const token = await createSiteSession(member.id, secret)
  const isSecure = c.req.url.startsWith('https')
  setCookie(c, SITE_SESSION_COOKIE, token, { path: '/', httpOnly: true, secure: isSecure, sameSite: 'Lax', maxAge: SITE_SESSION_MAX_AGE })

  return c.json({ success: true, user: { id: member.id, email: member.email, name: member.name } })
})

// [공개] 로그인
app.post('/api/auth/login', async (c) => {
  const db = c.env.DB
  if (!db) return c.json({ error: '서버 오류' }, 500)
  await ensureMembersMigrated(db, c.env.R2)

  const { email, password } = await c.req.json()
  if (!email || !password) return c.json({ error: '이메일과 비밀번호를 입력해주세요.' }, 400)

  // 무차별 대입 방어: 15분 20회
  const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown'
  if (await isRateLimitedD1(db, 'login', ip, 15 * 60 * 1000, 20)) {
    return c.json({ error: '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요.' }, 429)
  }

  const member = await findMemberByEmail(db, email)
  if (!member || !member.passwordHash) return c.json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' }, 401)

  const { hash } = await hashPassword(password, member.passwordSalt)
  if (hash !== member.passwordHash) return c.json({ error: '이메일 또는 비밀번호가 올바르지 않습니다.' }, 401)

  const secret = getSessionSecret(c.env)
  const token = await createSiteSession(member.id, secret)
  const isSecure = c.req.url.startsWith('https')
  setCookie(c, SITE_SESSION_COOKIE, token, { path: '/', httpOnly: true, secure: isSecure, sameSite: 'Lax', maxAge: SITE_SESSION_MAX_AGE })

  return c.json({ success: true, user: { id: member.id, email: member.email, name: member.name } })
})

// [공개] 로그아웃
app.post('/api/auth/logout', (c) => {
  deleteCookie(c, SITE_SESSION_COOKIE, { path: '/' })
  return c.json({ success: true })
})

// [공개] 현재 로그인 상태 확인
app.get('/api/auth/me', async (c) => {
  const db = c.env.DB
  if (!db) return c.json({ loggedIn: false })
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, SITE_SESSION_COOKIE)
  if (!token) return c.json({ loggedIn: false })
  const userId = await verifySiteSession(token, secret)
  if (!userId) return c.json({ loggedIn: false })
  await ensureMembersMigrated(db, c.env.R2)
  const m = await findMemberById(db, userId)
  if (!m) return c.json({ loggedIn: false })
  return c.json({ loggedIn: true, user: { id: m.id, email: m.email, name: m.name, phone: m.phone, marketingConsent: !!m.marketingConsent, createdAt: m.createdAt || '' } })
})

// [인증] 마케팅 수신 동의 변경
app.put('/api/auth/marketing', async (c) => {
  const db = c.env.DB
  if (!db) return c.json({ error: '서버 오류' }, 500)
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, SITE_SESSION_COOKIE)
  if (!token) return c.json({ error: '로그인이 필요합니다' }, 401)
  const userId = await verifySiteSession(token, secret)
  if (!userId) return c.json({ error: '로그인이 필요합니다' }, 401)

  const { marketingConsent } = await c.req.json()
  const res = await db.prepare('UPDATE members SET marketing_consent = ?, marketing_consent_updated_at = ? WHERE id = ?')
    .bind(marketingConsent ? 1 : 0, new Date().toISOString(), userId).run()
  if (!res.meta.changes) return c.json({ error: '회원 정보를 찾을 수 없습니다' }, 404)

  return c.json({ success: true, marketingConsent: !!marketingConsent })
})

// ============================================
// 비밀번호 찾기 (재설정 링크 이메일 발송)
// ============================================

// [공개] 비밀번호 재설정 요청 → 이메일로 링크 발송
app.post('/api/auth/forgot-password', async (c) => {
  const db = c.env.DB
  if (!db) return c.json({ error: '서버 오류' }, 500)
  await ensureMembersMigrated(db, c.env.R2)

  const { email } = await c.req.json()
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return c.json({ error: '올바른 이메일을 입력해주세요.' }, 400)

  // 남용 방지: IP당 15분 5회
  const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown'
  if (await isRateLimitedD1(db, 'pwreset', ip, 15 * 60 * 1000, 5)) {
    return c.json({ error: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' }, 429)
  }

  // 이메일 존재 여부와 무관하게 동일 응답 (계정 존재 유출 방지)
  const okMsg = { success: true, message: '가입된 이메일이라면 재설정 링크가 발송됩니다. 메일함(스팸함 포함)을 확인해주세요.' }

  const member = await findMemberByEmail(db, email)
  if (!member) return c.json(okMsg)
  // 구글 전용 계정(비밀번호 미설정)도 재설정 허용 → 이메일 로그인 겸용 가능

  // 토큰 생성: 원문은 이메일로만, DB에는 SHA-256 해시 저장 (1시간 유효)
  const rawToken = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '')
  const tokenHash = await sha256Hex(rawToken)
  const expires = Date.now() + 60 * 60 * 1000
  await db.prepare('UPDATE members SET reset_token_hash = ?, reset_token_expires = ? WHERE id = ?')
    .bind(tokenHash, expires, member.id).run()

  const resendKey = (c.env as any).RESEND_API_KEY
  if (!resendKey) {
    console.error('RESEND_API_KEY 미설정 — 비밀번호 재설정 메일 발송 불가')
    return c.json({ error: '메일 발송 설정이 완료되지 않았습니다. 병원(041-415-2892)으로 문의해주세요.' }, 500)
  }

  const origin = new URL(c.req.url).origin
  const resetUrl = `${origin}/auth/reset-password?token=${rawToken}`
  const emailHtml = `<div style="max-width:480px;margin:0 auto;font-family:'Apple SD Gothic Neo',sans-serif;border:1px solid #eee;border-radius:12px;overflow:hidden;">
  <div style="background:#6B4226;color:#fff;padding:14px 24px;font-size:18px;font-weight:700;"><img src="${origin}/images/renew/logo-email.png" alt="서울비디치과" width="200" height="75" style="display:block;border:0;width:200px;height:auto;color:#fff;font-size:18px;font-weight:700;"></div>
  <div style="padding:24px;">
    <p style="font-size:15px;color:#333;">안녕하세요, <strong>${member.name}</strong>님.</p>
    <p style="font-size:14px;color:#555;line-height:1.7;">비밀번호 재설정 요청을 받았습니다.<br>아래 버튼을 눌러 새 비밀번호를 설정해주세요. <strong>링크는 1시간 동안만 유효</strong>합니다.</p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${resetUrl}" style="display:inline-block;background:#6B4226;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:700;font-size:15px;">비밀번호 재설정하기</a>
    </div>
    <p style="font-size:12px;color:#999;line-height:1.6;">본인이 요청하지 않았다면 이 메일을 무시하셔도 됩니다. 비밀번호는 변경되지 않습니다.</p>
  </div>
  <div style="padding:12px;text-align:center;font-size:10px;color:#ccc;background:#fafafa;">서울비디치과 | 천안시 서북구 불당34길 14 | 041-415-2892</div>
</div>`

  const sendEmail = fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: '서울비디치과 <noreply@patientview.kr>',
      to: [member.email],
      subject: '[서울비디치과] 비밀번호 재설정 안내',
      html: emailHtml
    })
  }).then(res => {
    if (!res.ok) res.text().then(t => console.error('Resend pwreset error:', t))
  }).catch(err => console.error('Resend pwreset fetch error:', err))
  if (c.executionCtx?.waitUntil) c.executionCtx.waitUntil(sendEmail)
  else await sendEmail

  return c.json(okMsg)
})

// [공개] 재설정 토큰 검증 + 새 비밀번호 설정
app.post('/api/auth/reset-password', async (c) => {
  const db = c.env.DB
  if (!db) return c.json({ error: '서버 오류' }, 500)

  const { token, password } = await c.req.json()
  if (!token || typeof token !== 'string' || token.length < 32) return c.json({ error: '유효하지 않은 요청입니다.' }, 400)
  if (!password || password.length < 6) return c.json({ error: '비밀번호는 6자 이상이어야 합니다.' }, 400)

  const tokenHash = await sha256Hex(token)
  const row = await db.prepare('SELECT * FROM members WHERE reset_token_hash = ? AND reset_token_expires > ?')
    .bind(tokenHash, Date.now()).first()
  if (!row) return c.json({ error: '링크가 만료되었거나 유효하지 않습니다. 다시 요청해주세요.' }, 400)

  const { hash, salt } = await hashPassword(password)
  await db.prepare(`UPDATE members SET password_hash = ?, password_salt = ?, reset_token_hash = '', reset_token_expires = 0 WHERE id = ?`)
    .bind(hash, salt, (row as any).id).run()

  return c.json({ success: true, message: '비밀번호가 변경되었습니다. 새 비밀번호로 로그인해주세요.' })
})

// [인증] 로그인 상태에서 비밀번호 변경 (마이페이지)
app.post('/api/auth/change-password', async (c) => {
  const db = c.env.DB
  if (!db) return c.json({ error: '서버 오류' }, 500)
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, SITE_SESSION_COOKIE)
  if (!token) return c.json({ error: '로그인이 필요합니다' }, 401)
  const userId = await verifySiteSession(token, secret)
  if (!userId) return c.json({ error: '로그인이 필요합니다' }, 401)

  const { currentPassword, newPassword } = await c.req.json()
  if (!newPassword || newPassword.length < 6) return c.json({ error: '새 비밀번호는 6자 이상이어야 합니다.' }, 400)

  const member = await findMemberById(db, userId)
  if (!member) return c.json({ error: '회원 정보를 찾을 수 없습니다' }, 404)

  if (member.passwordHash) {
    // 기존 비밀번호가 있는 계정 → 현재 비밀번호 확인 필수
    if (!currentPassword) return c.json({ error: '현재 비밀번호를 입력해주세요.' }, 400)
    // 무차별 대입 방어: 계정당 15분 10회
    if (await isRateLimitedD1(db, 'pwchange', userId, 15 * 60 * 1000, 10)) {
      return c.json({ error: '시도가 너무 많습니다. 잠시 후 다시 시도해주세요.' }, 429)
    }
    const { hash } = await hashPassword(currentPassword, member.passwordSalt)
    if (hash !== member.passwordHash) return c.json({ error: '현재 비밀번호가 올바르지 않습니다.' }, 401)
    if (currentPassword === newPassword) return c.json({ error: '새 비밀번호가 기존과 동일합니다.' }, 400)
  }
  // Google 전용 계정(passwordHash 없음)은 현재 비밀번호 없이 최초 설정 허용

  const { hash: newHash, salt: newSalt } = await hashPassword(newPassword)
  await db.prepare(`UPDATE members SET password_hash = ?, password_salt = ?, reset_token_hash = '', reset_token_expires = 0 WHERE id = ?`)
    .bind(newHash, newSalt, userId).run()

  return c.json({ success: true, message: '비밀번호가 변경되었습니다.' })
})

// ============================================
// Google OAuth 2.0 로그인
// ============================================
const GOOGLE_OAUTH_SCOPES = 'openid email profile'

function getGoogleRedirectUri(c: any) {
  const url = new URL(c.req.url)
  return `${url.origin}/api/auth/google/callback`
}

// [공개] Google 로그인 시작 → Google 인증 페이지로 리다이렉트
app.get('/api/auth/google', (c) => {
  const clientId = c.env.GOOGLE_CLIENT_ID
  if (!clientId) return c.json({ error: 'Google OAuth가 설정되지 않았습니다.' }, 500)

  const redirectUri = getGoogleRedirectUri(c)
  const state = crypto.randomUUID()

  // state를 쿠키에 저장 (CSRF 방지)
  const isSecure = c.req.url.startsWith('https')
  setCookie(c, 'google_oauth_state', state, { path: '/', httpOnly: true, secure: isSecure, sameSite: 'Lax', maxAge: 600 })

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: GOOGLE_OAUTH_SCOPES,
    state,
    access_type: 'offline',
    prompt: 'select_account',
  })

  return c.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
})

// [공개] Google OAuth 콜백 → 토큰 교환 → 회원 자동가입/로그인
app.get('/api/auth/google/callback', async (c) => {
  const db = c.env.DB
  if (!db) return c.text('서버 오류', 500)

  const clientId = c.env.GOOGLE_CLIENT_ID
  const clientSecret = c.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return c.text('Google OAuth가 설정되지 않았습니다.', 500)

  const code = c.req.query('code')
  const state = c.req.query('state')
  const error = c.req.query('error')

  if (error) return c.redirect('/auth/login?error=google_denied')

  // CSRF 검증
  const savedState = getCookie(c, 'google_oauth_state')
  deleteCookie(c, 'google_oauth_state', { path: '/' })
  if (!code || !state || state !== savedState) return c.redirect('/auth/login?error=google_invalid')

  try {
    // 1. Authorization code → Access token 교환
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: getGoogleRedirectUri(c),
        grant_type: 'authorization_code',
      }),
    })

    if (!tokenRes.ok) return c.redirect('/auth/login?error=google_token_fail')
    const tokenData = await tokenRes.json() as any

    // 2. Access token으로 사용자 정보 가져오기
    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })

    if (!userRes.ok) return c.redirect('/auth/login?error=google_userinfo_fail')
    const googleUser = await userRes.json() as any

    const email = googleUser.email?.toLowerCase().trim()
    const name = googleUser.name || email?.split('@')[0] || '사용자'

    if (!email) return c.redirect('/auth/login?error=google_no_email')

    // 3. 기존 회원 확인 또는 자동 가입 (D1)
    await ensureMembersMigrated(db, c.env.R2)
    let member = await findMemberByEmail(db, email)

    if (!member) {
      // 신규 회원 자동 가입 (Google 계정)
      member = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        email,
        name,
        phone: '',
        passwordHash: '',
        passwordSalt: '',
        googleId: googleUser.id,
        profileImage: googleUser.picture || '',
        provider: 'google',
        privacyConsent: true,
        marketingConsent: false,
        createdAt: new Date().toISOString(),
      }
      await insertMemberD1(db, member)
    } else if (!member.googleId) {
      // 기존 이메일 회원 → Google 연동
      const newProvider = member.provider ? `${member.provider},google` : 'google'
      await db.prepare('UPDATE members SET google_id = ?, profile_image = ?, provider = ? WHERE id = ?')
        .bind(googleUser.id, member.profileImage || googleUser.picture || '', newProvider, member.id).run()
    }

    // 4. 세션 발급
    const secret = getSessionSecret(c.env)
    const token = await createSiteSession(member.id, secret)
    const isSecure = c.req.url.startsWith('https')
    setCookie(c, SITE_SESSION_COOKIE, token, { path: '/', httpOnly: true, secure: isSecure, sameSite: 'Lax', maxAge: SITE_SESSION_MAX_AGE })

    // 5. 메인 페이지로 리다이렉트
    return c.redirect('/?login=success')
  } catch (err) {
    console.error('Google OAuth error:', err)
    return c.redirect('/auth/login?error=google_server_error')
  }
})

// ============================================
// R2 이미지 업로드/조회 API (관리자 전용)
// ============================================

// 이미지 업로드 (POST /api/admin/upload)
app.post('/api/admin/upload', async (c) => {
  // 관리자 인증 확인
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }

  const r2 = c.env.R2
  if (!r2) return c.json({ error: 'R2 스토리지가 설정되지 않았습니다' }, 500)

  try {
    const formData = await c.req.formData()
    const file = formData.get('file') as File | null
    if (!file) return c.json({ error: '파일이 없습니다' }, 400)

    // 파일 유효성 검사
    const maxSize = 20 * 1024 * 1024 // 20MB
    if (file.size > maxSize) return c.json({ error: '20MB 이하 파일만 업로드 가능합니다' }, 400)
    
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) return c.json({ error: '허용되지 않는 파일 형식입니다 (JPG, PNG, WebP, GIF만 가능)' }, 400)

    // 고유 파일명 생성
    const ext = file.name.split('.').pop() || 'jpg'
    const folder = formData.get('folder') || 'general'
    const key = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`

    // R2에 업로드
    await r2.put(key, file.stream(), {
      httpMetadata: { contentType: file.type },
      customMetadata: { originalName: file.name, uploadedAt: new Date().toISOString() }
    })

    const url = `/api/images/${key}`
    return c.json({ success: true, key, url, size: file.size, type: file.type })
  } catch (err: any) {
    return c.json({ error: '업로드 실패: ' + (err.message || '') }, 500)
  }
})

// 이미지 조회 (GET /api/images/*)
// ★ 의료법 준수: cases/ 이미지는 로그인 사용자만 접근 가능
app.get('/api/images/*', async (c) => {
  const r2 = c.env.R2
  if (!r2) return c.text('R2 not configured', 500)

  const key = c.req.path.replace('/api/images/', '')
  
  // cases/ 이미지도 공개 접근 허용
  
  const object = await r2.get(key)
  if (!object) return c.notFound()

  const headers = new Headers()
  headers.set('Content-Type', object.httpMetadata?.contentType || 'image/jpeg')
  headers.set('ETag', object.etag)
  
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')

  return new Response(object.body, { headers })
})

// 이미지 삭제 (DELETE /api/admin/images/:key)
app.delete('/api/admin/images/*', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }

  const r2 = c.env.R2
  if (!r2) return c.json({ error: 'R2 not configured' }, 500)

  const key = c.req.path.replace('/api/admin/images/', '')
  await r2.delete(key)
  return c.json({ success: true, deleted: key })
})

// ============================================
// 케이스(Before/After) CRUD API — R2 JSON 저장
// ============================================
const CASES_JSON_KEY = 'data/cases.json'

// 케이스 목록 읽기 (R2에서)
async function getCases(r2: R2Bucket): Promise<any[]> {
  try {
    const obj = await r2.get(CASES_JSON_KEY)
    if (!obj) return []
    const data = await obj.json() as any
    return Array.isArray(data) ? data : []
  } catch { return [] }
}

// Crawlable alias for images already displayed by a published case.
// /images/* bypasses the Worker, so this intentionally uses its own prefix.
app.on(['GET', 'HEAD'], '/case-images/:filename', async (c) => {
  const r2 = c.env.R2
  return servePublicCaseImage(c.req.param('filename'), r2, () => r2 ? getCases(r2) : Promise.resolve([]), c.req.method)
})

// 케이스 저장 (R2에)
async function saveCases(r2: R2Bucket, cases: any[]) {
  await r2.put(CASES_JSON_KEY, JSON.stringify(cases), {
    httpMetadata: { contentType: 'application/json' }
  })
}

// slug 헬퍼: case 객체에서 URL용 slug 반환 (slug 없으면 id 폴백)
function caseSlug(cs: any): string { return cs.slug || cs.id }
// 케이스 찾기: slug OR id로 매칭
function findCaseByParam(all: any[], param: string): any {
  return all.find((x: any) => (x.slug === param || x.id === param) && x.status === 'published')
}

// 케이스 카테고리 → 치료 URL 매핑 (SEO 양방향 링크용)
const CASE_CATEGORY_TREATMENT_MAP: Record<string, { href: string, label: string, icon: string }> = {
  'implant': { href: '/treatments/implant', label: '임플란트', icon: 'fas fa-tooth' },
  'invisalign': { href: '/treatments/invisalign', label: '인비절라인', icon: 'fas fa-teeth-open' },
  'orthodontics': { href: '/treatments/orthodontics', label: '치아교정', icon: 'fas fa-teeth' },
  'aesthetic': { href: '/treatments/aesthetic', label: '심미치료', icon: 'fas fa-sparkles' },
  'front-crown': { href: '/treatments/crown', label: '앞니크라운', icon: 'fas fa-crown' },
  'glownate': { href: '/treatments/glownate', label: '글로우네이트', icon: 'fas fa-star' },
  'cavity': { href: '/treatments/cavity', label: '충치치료', icon: 'fas fa-tooth' },
  'resin': { href: '/treatments/resin', label: '레진치료', icon: 'fas fa-fill-drip' },
  'crown': { href: '/treatments/crown', label: '크라운', icon: 'fas fa-crown' },
  'inlay': { href: '/treatments/inlay', label: '인레이/온레이', icon: 'fas fa-puzzle-piece' },
  'root-canal': { href: '/treatments/root-canal', label: '신경치료', icon: 'fas fa-syringe' },
  're-root-canal': { href: '/treatments/re-root-canal', label: '재신경치료', icon: 'fas fa-redo' },
  'whitening': { href: '/treatments/whitening', label: '미백', icon: 'fas fa-sun' },
  'bridge': { href: '/treatments/bridge', label: '브릿지', icon: 'fas fa-bridge' },
  'scaling': { href: '/treatments/scaling', label: '스케일링', icon: 'fas fa-teeth' },
  'gum': { href: '/treatments/gum', label: '잇몸치료', icon: 'fas fa-heart' },
  'wisdom-tooth': { href: '/treatments/wisdom-tooth', label: '사랑니발치', icon: 'fas fa-tooth' },
  'pediatric': { href: '/treatments/pediatric', label: '소아치과', icon: 'fas fa-child' },
  'sedation': { href: '/treatments/implant-sedation', label: '수면치료', icon: 'fas fa-moon' },
}

// [공개] 카테고리별 케이스 조회 — 진료 페이지에서 호출
// ★ 의료법 준수: 비로그인 시 이미지 URL 미노출
app.get('/api/cases', async (c) => {
  const r2 = c.env.R2
  if (!r2) return c.json([])
  
  const category = c.req.query('category') || ''
  const allCases = await getCases(r2)
  
  // 공개된 케이스만 필터
  let published = allCases.filter((cs: any) => cs.status === 'published')
  if (category) {
    published = published.filter((cs: any) => cs.category === category)
  }
  
  // 로그인 여부 확인
  const secret = getSessionSecret(c.env)
  const adminToken = getCookie(c, ADMIN_SESSION_COOKIE)
  const siteToken = getCookie(c, 'bd_session')
  let authed = false
  if (adminToken && await verifyStaffOrAdmin(adminToken, secret)) authed = true
  if (siteToken && await verifySiteSession(siteToken, secret)) authed = true
  
  const safe = published.map((cs: any) => {
    const hasIntraoral = !!(cs.beforeImage && !cs.beforeImage.includes('favicon'))
    const hasPano = !!(cs.panBeforeImage || cs.panAfterImage)
    const hasAnyImage = !!(cs.beforeImage || cs.afterImage || cs.panBeforeImage || cs.panAfterImage)
    
    return {
      id: cs.id,
      slug: cs.slug || '',
      title: cs.title,
      category: cs.category,
      doctorName: cs.doctorName,
      doctorSlug: DOCTOR_SLUG_MAP[cs.doctorName] || '',
      treatmentPeriod: cs.treatmentPeriod,
      description: cs.description,
      // ★ 의료법 준수: 비로그인 시 after 이미지 URL 미노출
      beforeImage: cs.beforeImage || '',
      afterImage: authed ? (cs.afterImage || '') : '',
      panBeforeImage: cs.panBeforeImage || '',
      panAfterImage: authed ? (cs.panAfterImage || '') : '',
      thumbnailImage: cs.beforeImage || (authed ? cs.afterImage : '') || cs.panBeforeImage || (authed ? cs.panAfterImage : '') || '',
      hasIntraoral,
      hasPano,
      hasAnyImage,
      afterLocked: !authed,
      region: cs.region || '',
      patientGender: cs.patientGender || '',
      patientAge: cs.patientAge || '',
      medicalHistory: cs.medicalHistory || [],
      laminateStyle: cs.laminateStyle || '',
      createdAt: cs.createdAt,
    }
  })
  
  // 최신순 정렬 (서버에서 보장)
  safe.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
  
  c.header('Cache-Control', 'public, max-age=60')
  return c.json(safe)
})

// [공개] 케이스 상세 — ★ 비로그인 시 after 이미지 미노출 (slug OR id 지원)
app.get('/api/cases/:param', async (c) => {
  const r2 = c.env.R2
  if (!r2) return c.json({ error: '스토리지 없음' }, 500)
  
  const param = c.req.param('param')
  const allCases = await getCases(r2)
  const cs = findCaseByParam(allCases, param)
  
  if (!cs) return c.json({ error: '케이스를 찾을 수 없습니다' }, 404)
  
  // 로그인 여부 확인
  const secret = getSessionSecret(c.env)
  const adminToken = getCookie(c, ADMIN_SESSION_COOKIE)
  const siteToken = getCookie(c, 'bd_session')
  let authed = false
  if (adminToken && await verifyStaffOrAdmin(adminToken, secret)) authed = true
  if (siteToken && await verifySiteSession(siteToken, secret)) authed = true
  
  // ★ 비로그인 시 after 이미지 URL 제거
  const result = { ...cs, afterLocked: !authed }
  if (!authed) {
    result.afterImage = ''
    result.panAfterImage = ''
  }
  
  return c.json(result)
})

// [관리자] 케이스 전체 목록 (관리 화면용)
app.get('/api/admin/cases', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }
  
  const r2 = c.env.R2
  if (!r2) return c.json([])
  
  return c.json(await getCases(r2))
})

// [관리자] 케이스 저장 (전체 덮어쓰기 — localStorage 동기화)
app.post('/api/admin/cases', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }
  
  const r2 = c.env.R2
  if (!r2) return c.json({ error: 'R2 없음' }, 500)
  
  const body = await c.req.json()
  const cases = Array.isArray(body) ? body : (body.cases || [])
  
  await saveCases(r2, cases)
  return c.json({ success: true, count: cases.length })
})

// [관리자] 개별 케이스 저장/수정 (slug 검증 포함)
app.put('/api/admin/cases/:id', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }
  
  const r2 = c.env.R2
  if (!r2) return c.json({ error: 'R2 없음' }, 500)
  
  const id = c.req.param('id')
  const data = await c.req.json()
  const allCases = await getCases(r2)
  
  // slug 중복 체크 (slug가 있을 때만)
  if (data.slug) {
    data.slug = data.slug.toLowerCase().replace(/[^a-z0-9\-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '')
    const dup = allCases.find((x: any) => x.slug === data.slug && x.id !== id)
    if (dup) return c.json({ error: `slug "${data.slug}"가 이미 사용 중입니다` }, 400)
  }
  
  const idx = allCases.findIndex((x: any) => x.id === id)
  if (idx >= 0) {
    allCases[idx] = { ...allCases[idx], ...data, updatedAt: new Date().toISOString() }
  } else {
    allCases.unshift({ ...data, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
  }
  
  await saveCases(r2, allCases)
  return c.json({ success: true, id })
})

// [관리자] 케이스 삭제
app.delete('/api/admin/cases/:id', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }
  
  const r2 = c.env.R2
  if (!r2) return c.json({ error: 'R2 없음' }, 500)
  
  const id = c.req.param('id')
  const allCases = await getCases(r2)
  const filtered = allCases.filter((x: any) => x.id !== id)
  
  await saveCases(r2, filtered)
  return c.json({ success: true, deleted: id })
})

// [관리자] 케이스 일괄 메타 업데이트 (스타일/병력 등)
app.post('/api/admin/cases/batch-meta', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }
  
  const r2 = c.env.R2
  if (!r2) return c.json({ error: 'R2 없음' }, 500)
  
  const body = await c.req.json() as { updates: Array<{ id: string, medicalHistory?: string[], laminateStyle?: string }> }
  const { updates } = body
  if (!Array.isArray(updates)) return c.json({ error: 'updates 배열 필요' }, 400)
  
  const allCases = await getCases(r2)
  let updated = 0
  
  for (const upd of updates) {
    const idx = allCases.findIndex((x: any) => x.id === upd.id)
    if (idx >= 0) {
      if (upd.medicalHistory !== undefined) allCases[idx].medicalHistory = upd.medicalHistory
      if (upd.laminateStyle !== undefined) allCases[idx].laminateStyle = upd.laminateStyle
      allCases[idx].updatedAt = new Date().toISOString()
      updated++
    }
  }
  
  await saveCases(r2, allCases)
  return c.json({ success: true, updated, total: allCases.length })
})

// ===== 비급여 수가표 API (v6.20) — 항목명·가격·비고 편집 + 공개/비공개 토글 =====
app.get('/api/admin/pricing', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }
  const db = c.env.DB
  if (!db) return c.json({ error: 'DB 없음' }, 500)
  await ensurePriceItemsMigrated(db)
  const items = await getAllPriceItems(db)
  return c.json({ items, tabs: PRICE_TABS, tabLabels: PRICE_TAB_LABELS })
})

app.post('/api/admin/pricing', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifyStaffOrAdmin(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }
  const db = c.env.DB
  if (!db) return c.json({ error: 'DB 없음' }, 500)
  await ensurePriceItemsMigrated(db)

  const body = await c.req.json() as { items?: Array<{ id: number, name?: string, price?: string, note?: string, is_published?: number | boolean }> }
  const updates = Array.isArray(body?.items) ? body.items : []
  if (!updates.length) return c.json({ error: 'items 배열 필요' }, 400)

  const stmt = db.prepare(
    "UPDATE price_items SET name=?, price=?, note=?, is_published=? WHERE id=? AND kind='item'"
  )
  const batch = updates
    .filter(u => u && typeof u.id === 'number')
    .map(u => stmt.bind(
      u.name ?? '', u.price ?? '', u.note ?? '',
      (u.is_published === true || Number(u.is_published) === 1) ? 1 : 0,
      u.id
    ))
  if (batch.length) await db.batch(batch)
  return c.json({ success: true, updated: batch.length })
})

// ===== 예약 API =====
app.post('/api/reservation', async (c) => {
  try {
    let body: any
    try {
      body = await c.req.json()
    } catch (parseErr) {
      return c.json({ error: '잘못된 요청 형식입니다.' }, 400)
    }
    const { treatment, date, time, name, phone, message, marketing, privacyConsent, sensitiveConsent, consentVersion } = body || {}

    // Validate explicit, separate consent before saving or sending notifications.
    // Old open tabs must reload the updated notice; never infer consent from submission.
    if (privacyConsent !== true || sensitiveConsent !== true || consentVersion !== '2026-09-23') {
      return c.json({ error: '개인정보 및 건강정보 수집·이용에 각각 동의해주세요. 이전 화면을 열어 두셨다면 새로고침 후 다시 신청해주세요.' }, 400)
    }

    // Validation
    // v10 (2026-09-04): 폼 이탈 수술 — 필수는 이름·연락처만.
    // 진료항목·희망일시는 선택(비면 '기타/상담'·미지정으로 접수). 하위호환 유지.
    if (!name || !phone) {
      return c.json({ error: '필수 항목을 모두 입력해주세요.' }, 400)
    }
    const cleanPhone = String(phone).replace(/[\s-]/g, '')
    if (!/^01[0-9]\d{7,8}$/.test(cleanPhone)) {
      return c.json({ error: '올바른 연락처를 입력해주세요.' }, 400)
    }

    const treatmentMap: Record<string, string> = {
      checkup: 'BDX 정밀검진', glownate: '글로우네이트', invisalign: '인비절라인',
      orthodontics: '치아교정', 'front-crown': '앞니크라운',
      implant: '임플란트', pediatric: '소아치과', general: '일반/기타', other: '기타/상담'
    }

    const reservation = {
      id: `rsv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      treatment: treatment ? (treatmentMap[treatment] || treatment) : '기타/상담',
      date: date ? String(date) : '',
      time: time ? String(time) : '',
      name: String(name).trim(),
      phone: String(phone).trim(),
      message: message ? String(message).trim() : '',
      marketing: marketing === true,
      consent: {
        privacy: true,
        sensitive: true,
        version: consentVersion,
        recordedAt: new Date().toISOString()
      },
      createdAt: new Date().toISOString(),
      status: 'pending'
    }

    // 예약 변경 이력(스위치 켜짐일 때만): 의도 먼저 → 조건부 쓰기 → 커밋. 같은 요청번호 재요청은 알림 없이 같은 응답.
    const intake = intakeDb(c.env)
    if (intake) {
      const saved = await intakeCreate(c.env, intake, reservation, idemKeyOf(c), Date.now())
      if (!saved.ok) return c.json({ error: '접수 저장에 실패했습니다. 잠시 후 다시 시도하거나 전화로 문의해주세요.' }, 503)
      if (saved.replay) return c.json({ success: true, reservation: { id: saved.body.id, name: saved.body.name, date: saved.body.date, time: saved.body.time, treatment: saved.body.treatment } })
    } else
    // Success requires the durable individual record; no receipt on a storage failure.
    try {
      const r2 = (c.env as any).R2
      if (!r2) return c.json({ error: '접수 저장에 실패했습니다. 잠시 후 다시 시도하거나 전화로 문의해주세요.' }, 503)
      if (r2) {
        // 1. 개별 예약을 독립 오브젝트로 저장 (race condition 방지)
        await r2.put(`data/reservations/${reservation.id}.json`, JSON.stringify(reservation, null, 2), {
          httpMetadata: { contentType: 'application/json' }
        })

        // 2. 예약 목록도 업데이트 (관리자 조회용, best-effort)
        try {
          let reservations: any[] = []
          const existing = await r2.get('data/reservations.json')
          if (existing) {
            const text = await existing.text()
            if (text) reservations = JSON.parse(text)
          }
          reservations.push(reservation)
          await r2.put('data/reservations.json', JSON.stringify(reservations, null, 2), {
            httpMetadata: { contentType: 'application/json' }
          })
        } catch (_) { /* 목록 업데이트 실패는 무시 - 개별 파일은 이미 저장됨 */ }
      }
    } catch (r2Err) {
      console.error('Reservation persistence failed')
      return c.json({ error: '접수 저장에 실패했습니다. 잠시 후 다시 시도하거나 전화로 문의해주세요.' }, 503)
    }

    // 광고 유입 경로 기록(기본 꺼짐): 예약 저장 성공 뒤에만 한 번. 실패해도 응답·알림 무관.
    scheduleJourneyLink(c, reservation.id, body)

    // === 이메일 알림 (Resend) - 비동기, 실패해도 예약은 정상 처리 ===
    try {
      const resendKey = (c.env as any).RESEND_API_KEY
      const notifyEmail = (c.env as any).NOTIFICATION_EMAIL || 'sodanstjrwns@gmail.com'
      if (resendKey) {
        // 날짜/시간 포맷
        const now = new Date()
        const kstTime = now.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit' })
        // 전화번호 포맷
        const fmtPhone = reservation.phone.replace(/[\s-]/g, '').replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3')
        
        const emailHtml = `
<div style="font-family:'Apple SD Gothic Neo',Pretendard,-apple-system,sans-serif;max-width:440px;margin:0 auto;background:#ffffff;">
  <div style="background:#6B4226;padding:20px 24px;text-align:center;">
    <img src="${new URL(c.req.url).origin}/images/renew/logo-email.png" alt="서울비디치과" width="200" height="75" style="display:block;border:0;width:200px;height:auto;margin:0 auto;color:#fff;font-size:16px;font-weight:700;">
    <div style="color:rgba(255,255,255,0.7);font-size:11px;margin-top:2px;">새 예약/문의 알림</div>
  </div>
  <div style="padding:24px;background:#fff;">
    <div style="background:#FFF8F0;border:2px solid #F5E6D3;border-radius:16px;padding:20px;margin-bottom:16px;">
      <div style="text-align:center;margin-bottom:16px;">
        <div style="display:inline-block;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#6B4226,#a0714f);line-height:56px;text-align:center;color:#fff;font-size:22px;font-weight:800;">${reservation.name.charAt(0)}</div>
        <div style="font-size:20px;font-weight:800;color:#1a1a2e;margin-top:8px;">${reservation.name}</div>
        <div style="font-size:14px;color:#6B4226;font-weight:600;margin-top:2px;">${reservation.treatment}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="padding:10px 12px;background:#fff;border-radius:8px 8px 0 0;border-bottom:1px solid #f0ebe4;">
            <div style="font-size:11px;color:#999;font-weight:600;margin-bottom:2px;">📱 연락처</div>
            <div style="font-size:16px;font-weight:700;color:#1a1a2e;"><a href="tel:${reservation.phone}" style="color:#1a1a2e;text-decoration:none;">${fmtPhone}</a></div>
          </td>
        </tr>
        <tr>
          <td style="padding:10px 12px;background:#fff;border-bottom:1px solid #f0ebe4;">
            <div style="font-size:11px;color:#999;font-weight:600;margin-bottom:2px;">📅 희망 일시</div>
            <div style="font-size:16px;font-weight:700;color:#1a1a2e;">${reservation.date} &nbsp; ${reservation.time}</div>
          </td>
        </tr>
        ${reservation.message ? `<tr>
          <td style="padding:10px 12px;background:#fff;border-bottom:1px solid #f0ebe4;">
            <div style="font-size:11px;color:#999;font-weight:600;margin-bottom:2px;">💬 문의 내용</div>
            <div style="font-size:14px;color:#333;line-height:1.6;">${reservation.message}</div>
          </td>
        </tr>` : ''}
        <tr>
          <td style="padding:10px 12px;background:#fff;border-radius:0 0 8px 8px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;color:#999;">
              <span>마케팅: ${reservation.marketing ? '✅ 동의' : '미동의'}</span>
              <span>접수: ${kstTime}</span>
            </div>
          </td>
        </tr>
      </table>
    </div>
    <div style="text-align:center;">
      <a href="https://bdbddc.com/admin/reservations" style="display:inline-block;background:#6B4226;color:#fff;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:700;font-size:14px;letter-spacing:0.5px;">관리자에서 확인하기 →</a>
    </div>
  </div>
  <div style="padding:12px;text-align:center;font-size:10px;color:#ccc;">
    서울비디치과 | 천안시 서북구 불당34길 14 | 041-415-2892
  </div>
</div>`

        // c.executionCtx.waitUntil로 비동기 전송 (응답 지연 방지)
        const sendEmail = fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: '서울비디치과 알림 <noreply@patientview.kr>',
            to: [notifyEmail],
            subject: `[새 예약] ${reservation.name} · ${reservation.treatment} · ${reservation.date}`,
            html: emailHtml
          })
        }).then(res => {
          if (!res.ok) res.text().then(t => console.error('Resend error:', t))
          else console.log('📧 Reservation notification sent to', notifyEmail)
        }).catch(err => console.error('Resend fetch error:', err))

        // waitUntil이 있으면 사용 (Workers 환경), 없으면 fire-and-forget
        if (c.executionCtx?.waitUntil) {
          c.executionCtx.waitUntil(sendEmail)
        }
      }
    } catch (emailErr) {
      console.error('Email notification error (reservation saved):', emailErr)
    }

    // === 덴탈링크 덴탈톡 알림 — 비밀값이 있을 때만, 실패해도 접수는 정상 처리 (src/lib/dentallink-notify.ts) ===
    {
      const dlPhone = reservation.phone.replace(/[\s-]/g, '').replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3')
      const dlJob = notifyDentalLink(c.env, [
        '🔔 홈페이지 상담 접수',
        `이름: ${reservation.name}`,
        `연락처: ${dlPhone}`,
        `진료: ${reservation.treatment}`,
        `희망 일시: ${[reservation.date, reservation.time].filter(Boolean).join(' ') || '미지정'}`,
        reservation.message ? `내용: ${reservation.message}` : '',
        `접수: ${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}`,
      ])
      if (c.executionCtx?.waitUntil) c.executionCtx.waitUntil(dlJob)
    }

    return c.json({ success: true, reservation: { id: reservation.id, name: reservation.name, date: reservation.date, time: reservation.time, treatment: reservation.treatment } })
  } catch (e: any) {
    console.error('Reservation error:', e?.message || e)
    return c.json({ error: '예약 처리 중 오류가 발생했습니다. 전화(041-415-2892)로 예약해주세요.' }, 500)
  }
})

// ===== 예약/문의 관리자 API =====

// 전체 예약 목록 조회 (관리자)
app.get('/api/admin/reservations', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }

  try {
    const r2 = (c.env as any).R2
    if (!r2) return c.json({ error: 'R2 스토리지가 설정되지 않았습니다' }, 500)

    // 개별 예약 파일들을 리스트하여 조합 (reservations.json보다 안정적)
    const listed = await r2.list({ prefix: 'data/reservations/' })
    const reservations: any[] = []

    for (const obj of listed.objects) {
      if (obj.key.endsWith('.json')) {
        try {
          const item = await r2.get(obj.key)
          if (item) {
            const data = JSON.parse(await item.text())
            reservations.push(data)
          }
        } catch (_) { /* skip corrupt entries */ }
      }
    }

    // 최신순 정렬
    reservations.sort((a: any, b: any) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    return c.json(reservations, 200, {
      'Cache-Control': 'no-cache'
    })
  } catch (e: any) {
    console.error('Admin reservations error:', e?.message || e)
    return c.json({ error: '예약 목록을 불러올 수 없습니다' }, 500)
  }
})

// 예약 상태 업데이트 (관리자)
app.put('/api/admin/reservations/:id', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }

  try {
    const r2 = (c.env as any).R2
    if (!r2) return c.json({ error: 'R2 스토리지가 설정되지 않았습니다' }, 500)

    // 예약 변경 이력(스위치 켜짐일 때만): 상태값 검증·재예약 연결·조건부 쓰기. src/lib/intake-store.ts
    const intake = intakeDb(c.env)
    if (intake) return await intakeAdminUpdate(c, intake)

    const id = c.req.param('id')
    const body = await c.req.json()
    const key = `data/reservations/${id}.json`

    const existing = await r2.get(key)
    if (!existing) return c.json({ error: '예약을 찾을 수 없습니다' }, 404)

    const reservation = JSON.parse(await existing.text())

    // 업데이트 가능 필드: status, adminMemo
    if (body.status) reservation.status = body.status
    if (body.adminMemo !== undefined) reservation.adminMemo = body.adminMemo
    reservation.updatedAt = new Date().toISOString()

    await r2.put(key, JSON.stringify(reservation, null, 2), {
      httpMetadata: { contentType: 'application/json' }
    })

    return c.json({ success: true, reservation })
  } catch (e: any) {
    console.error('Admin reservation update error:', e?.message || e)
    return c.json({ error: '예약 상태 업데이트 실패' }, 500)
  }
})

// 예약 삭제 (관리자)
app.delete('/api/admin/reservations/:id', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }

  try {
    const r2 = (c.env as any).R2
    if (!r2) return c.json({ error: 'R2 스토리지가 설정되지 않았습니다' }, 500)

    const id = c.req.param('id')
    // 예약 변경 이력(스위치 켜짐일 때만): 지우고 삭제 표시를 남긴다.
    const intake = intakeDb(c.env)
    if (intake) {
      if (!(await intakeDelete(c.env, intake, id, idemKeyOf(c), Date.now(), c.req.query('reason')))) return c.json({ error: '예약 삭제 실패' }, 500)
    } else
    await r2.delete(`data/reservations/${id}.json`)

    // reservations.json 목록에서도 제거 (best-effort)
    try {
      const listObj = await r2.get('data/reservations.json')
      if (listObj) {
        let list = JSON.parse(await listObj.text())
        list = list.filter((r: any) => r.id !== id)
        await r2.put('data/reservations.json', JSON.stringify(list, null, 2), {
          httpMetadata: { contentType: 'application/json' }
        })
      }
    } catch (_) { /* ignore */ }

    // 광고 유입 경로 기록도 함께 삭제(바인딩이 있을 때만, 실패해도 예약 삭제는 그대로)
    await deleteJourneyLinkForReservation(c.env, id, true)

    return c.json({ success: true })
  } catch (e: any) {
    console.error('Admin reservation delete error:', e?.message || e)
    return c.json({ error: '예약 삭제 실패' }, 500)
  }
})

// ===== 해외 환자 예약 API (글로우네이트 /jp, /cn 전용) =====
app.post('/api/reservations', async (c) => {
  try {
    let body: any
    try { body = await c.req.json() } catch { return c.json({ error: 'Invalid request' }, 400) }
    const { name, contact, visit_date, teeth_count, message, language, source_page } = body
    if (!name || !contact) return c.json({ error: 'Name and contact are required' }, 400)

    const langMap: Record<string,string> = { ja: '日本語', zh: '中文', en: 'English', ko: '한국어' }
    const reservation = {
      id: `intl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: String(name).trim(),
      contact: String(contact).trim(),
      visitDate: visit_date ? String(visit_date) : '',
      teethCount: teeth_count ? String(teeth_count) : '',
      message: message ? String(message).trim() : '',
      language: langMap[language] || language || 'Unknown',
      sourcePage: source_page || '',
      createdAt: new Date().toISOString(),
      status: 'pending'
    }

    // R2에 저장
    try {
      const r2 = (c.env as any).R2
      if (r2) {
        await r2.put(`data/intl-reservations/${reservation.id}.json`, JSON.stringify(reservation, null, 2), {
          httpMetadata: { contentType: 'application/json' }
        })
      }
    } catch (r2Err) { console.error('R2 intl-reservation save error:', r2Err) }

    // 이메일 알림 (Resend)
    try {
      const resendKey = (c.env as any).RESEND_API_KEY
      const notifyEmail = (c.env as any).NOTIFICATION_EMAIL || 'sodanstjrwns@gmail.com'
      if (resendKey) {
        const kstTime = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
        const emailHtml = `
<div style="font-family:sans-serif;max-width:440px;margin:0 auto;background:#fff;">
  <div style="background:#1a1a2e;padding:20px 24px;text-align:center;">
    <div style="color:#c9a96e;font-size:20px;font-weight:900;letter-spacing:2px;">GLOWNATE</div>
    <div style="color:rgba(255,255,255,0.7);font-size:11px;margin-top:4px;">🌏 해외 환자 문의 — ${reservation.language}</div>
  </div>
  <div style="padding:24px;">
    <div style="background:#FFF8F0;border:2px solid #c9a96e;border-radius:12px;padding:20px;">
      <div style="text-align:center;margin-bottom:16px;">
        <div style="display:inline-block;width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#c9a96e,#e8d5a8);line-height:48px;color:#1a1a2e;font-size:20px;font-weight:900;">${reservation.name.charAt(0)}</div>
        <div style="font-size:18px;font-weight:800;color:#1a1a2e;margin-top:8px;">${reservation.name}</div>
        <div style="font-size:13px;color:#c9a96e;font-weight:600;">글로우네이트 해외 문의 · ${reservation.language}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:8px;border-bottom:1px solid #f0ebe4;color:#999;font-size:11px;">📱 연락처</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #f0ebe4;font-weight:700;color:#1a1a2e;">${reservation.contact}</td></tr>
        ${reservation.visitDate ? `<tr><td style="padding:8px;border-bottom:1px solid #f0ebe4;color:#999;font-size:11px;">📅 방문 예정일</td></tr><tr><td style="padding:8px;border-bottom:1px solid #f0ebe4;font-weight:700;">${reservation.visitDate}</td></tr>` : ''}
        ${reservation.teethCount ? `<tr><td style="padding:8px;border-bottom:1px solid #f0ebe4;color:#999;font-size:11px;">🦷 시술 본수</td></tr><tr><td style="padding:8px;border-bottom:1px solid #f0ebe4;font-weight:700;">${reservation.teethCount}</td></tr>` : ''}
        ${reservation.message ? `<tr><td style="padding:8px;border-bottom:1px solid #f0ebe4;color:#999;font-size:11px;">💬 문의 내용</td></tr><tr><td style="padding:8px;border-bottom:1px solid #f0ebe4;">${reservation.message}</td></tr>` : ''}
        <tr><td style="padding:8px;font-size:11px;color:#999;">접수: ${kstTime} | 출처: ${reservation.sourcePage}</td></tr>
      </table>
    </div>
    <div style="text-align:center;margin-top:16px;">
      <a href="https://bdbddc.com/admin/intl-inquiries" style="display:inline-block;background:#1a1a2e;color:#c9a96e;padding:12px 28px;border-radius:50px;text-decoration:none;font-weight:700;font-size:13px;">관리자에서 확인하기 →</a>
    </div>
  </div>
</div>`
        const sendEmail = fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: '글로우네이트 알림 <noreply@patientview.kr>',
            to: [notifyEmail],
            subject: `[🌏 글로우네이트 해외문의] ${reservation.name} · ${reservation.language} · ${reservation.contact}`,
            html: emailHtml
          })
        }).then(res => { if (!res.ok) res.text().then(t => console.error('Resend intl error:', t)) })
          .catch(err => console.error('Resend intl fetch error:', err))
        if (c.executionCtx?.waitUntil) c.executionCtx.waitUntil(sendEmail)
      }
    } catch (emailErr) { console.error('Intl email error:', emailErr) }

    {
      const dlJob = notifyDentalLink(c.env, [
        '🌏 홈페이지 해외 문의 접수',
        `이름: ${reservation.name}`,
        `연락처: ${reservation.contact}`,
        `언어: ${reservation.language}`,
        reservation.visitDate ? `방문 희망: ${reservation.visitDate}` : '',
        reservation.teethCount ? `치아 수: ${reservation.teethCount}` : '',
        reservation.message ? `내용: ${reservation.message}` : '',
      ])
      if (c.executionCtx?.waitUntil) c.executionCtx.waitUntil(dlJob)
    }

    return c.json({ success: true, id: reservation.id })
  } catch (e: any) {
    console.error('Intl reservation error:', e?.message || e)
    return c.json({ error: 'Server error. Please try again.' }, 500)
  }
})

// ===== 해외 환자 예약 관리자 API =====
app.get('/api/admin/intl-reservations', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) return c.json({ error: '인증 필요' }, 401)
  try {
    const r2 = (c.env as any).R2
    if (!r2) return c.json({ error: 'R2 없음' }, 500)
    const listed = await r2.list({ prefix: 'data/intl-reservations/' })
    const items: any[] = []
    for (const obj of listed.objects) {
      if (obj.key.endsWith('.json')) {
        try {
          const item = await r2.get(obj.key)
          if (item) items.push(JSON.parse(await item.text()))
        } catch (_) {}
      }
    }
    items.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return c.json(items, 200, { 'Cache-Control': 'no-cache' })
  } catch (e: any) { return c.json({ error: '조회 실패' }, 500) }
})

app.put('/api/admin/intl-reservations/:id', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) return c.json({ error: '인증 필요' }, 401)
  try {
    const r2 = (c.env as any).R2
    if (!r2) return c.json({ error: 'R2 없음' }, 500)
    const id = c.req.param('id')
    const body = await c.req.json()
    const key = `data/intl-reservations/${id}.json`
    const existing = await r2.get(key)
    if (!existing) return c.json({ error: '없음' }, 404)
    const data = JSON.parse(await existing.text())
    if (body.status) data.status = body.status
    if (body.adminMemo !== undefined) data.adminMemo = body.adminMemo
    data.updatedAt = new Date().toISOString()
    await r2.put(key, JSON.stringify(data, null, 2), { httpMetadata: { contentType: 'application/json' } })
    return c.json({ success: true, data })
  } catch (e: any) { return c.json({ error: '업데이트 실패' }, 500) }
})

app.delete('/api/admin/intl-reservations/:id', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) return c.json({ error: '인증 필요' }, 401)
  try {
    const r2 = (c.env as any).R2
    if (!r2) return c.json({ error: 'R2 없음' }, 500)
    await r2.delete(`data/intl-reservations/${c.req.param('id')}.json`)
    return c.json({ success: true })
  } catch (e: any) { return c.json({ error: '삭제 실패' }, 500) }
})

// 301 Redirect: International landing pages (alternate URLs)
app.get('/japan', (c) => c.redirect('/jp/', 301))
app.get('/japan/', (c) => c.redirect('/jp/', 301))
app.get('/china', (c) => c.redirect('/cn/', 301))
app.get('/china/', (c) => c.redirect('/cn/', 301))
// GSC 빈 200 응답 해결: /treatments/glownate/jp,cn → 실제 LP로 301 (2026-05-14)
app.get('/treatments/glownate/jp', (c) => c.redirect('/jp/', 301))
app.get('/treatments/glownate/cn', (c) => c.redirect('/cn/', 301))
// /glownate 계열 301: _routes.json include(/*)로 Worker가 _redirects보다 선행하므로 명시 등록 (2026-08-11)
app.get('/glownate', (c) => c.redirect('/treatments/glownate', 301))
// v6.01: 강경민 원장 퇴사 — 구 프로필 URL → 종합진료센터 301 (2026-08-17)
app.get('/doctors/kang', (c) => c.redirect('/doctors/general', 301))
app.get('/jp/doctors/kang', (c) => c.redirect('/jp/doctors/general', 301))
app.get('/en/doctors/kang', (c) => c.redirect('/en/doctors/general', 301))
// v6.04: /price 오타·외부링크 대응 → /pricing 301 (2026-08-17)
app.get('/price', (c) => c.redirect('/pricing', 301))
app.get('/cost', (c) => c.redirect('/pricing', 301))
app.get('/fee', (c) => c.redirect('/pricing', 301))
// v5.86: 구 en 수제 3장 → 새 1:1 대응 페이지로 통합 (jp da0e0f52 패턴)
app.get('/en/glownate', (c) => c.redirect('/en/treatments/glownate', 301))
app.get('/en/laminate', (c) => c.redirect('/en/treatments/glownate', 301))
app.get('/en/implant', (c) => c.redirect('/en/treatments/implant', 301))
app.get('/en/invisalign', (c) => c.redirect('/en/treatments/invisalign', 301))

// 301 Redirect: 기존 /column/columns.html 만 리다이렉트 (SEO migration)
app.get('/column/columns.html', (c) => c.redirect('/column/', 301))
app.get('/column/columns', (c) => c.redirect('/column/', 301))

// ============================================
// 컬럼(Column) 게시판 시스템 — R2 JSON 저장
// ============================================
const COLUMNS_JSON_KEY = 'data/columns.json'

async function getColumns(r2: R2Bucket): Promise<any[]> {
  try {
    const obj = await r2.get(COLUMNS_JSON_KEY)
    if (!obj) return []
    const data = await obj.json() as any
    return Array.isArray(data) ? data : []
  } catch { return [] }
}
async function saveColumns(r2: R2Bucket, cols: any[]) {
  await r2.put(COLUMNS_JSON_KEY, JSON.stringify(cols), { httpMetadata: { contentType: 'application/json' } })
}

// ── v5.49: 이스케이프 헬퍼 ─────────────────────────────────
// 컬럼 본문/제목에 큰따옴표(")가 있으면 HTML 속성이 조기 종료되고
// JSON-LD가 파싱 실패해 구글이 블록 전체를 버림. 전 구간에서 반드시 경유할 것.
function attrEsc(s: any): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\s+/g, ' ').trim()
}
// JSON 문자열 리터럴 내부용 (따옴표·역슬래시·개행·제어문자 전부 처리)
function jEsc(s: any): string {
  return JSON.stringify(String(s ?? '').replace(/\s+/g, ' ').trim()).slice(1, -1)
}
// v5.49: 썸네일 WebP 짝 경로. /images/column/*.jpg 에만 .webp 짝이 존재한다.
// 그 외 경로(R2 /api/images 등)는 빈 문자열 → <picture> 미적용 (안전 폴백).
function webpOf(u: any): string {
  const s = String(u ?? '')
  return /^\/images\/column\/[^?#]+\.jpe?g$/i.test(s) ? s.replace(/\.jpe?g$/i, '.webp') : ''
}
// <picture> 래핑: WebP 우선 + 원본 JPEG 폴백. 짝이 없으면 <img> 단독.
function picture(src: any, alt: any, attrs = '', pstyle = ''): string {
  const s = attrEsc(src), w = webpOf(src)
  const img = `<img src="${s}" alt="${attrEsc(alt)}" loading="lazy" decoding="async" ${attrs}>`
  if (!w) return img
  return `<picture${pstyle ? ` style="${pstyle}"` : ''}><source srcset="${attrEsc(w)}" type="image/webp">${img}</picture>`
}
// HTML → 순수 텍스트 (태그 제거 + 엔티티 디코드)
function htmlText(s: any): string {
  return String(s ?? '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"').replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim()
}

// slug 헬퍼: col 객체에서 URL용 slug 반환 (slug 없으면 id 폴백)

/* ── v5.52 논문 인용 렌더러 ───────────────────────────────────────────
   본문에 흩어져 있던 인용을 학술지 형식으로 승격시킨다.
   기존 74편은 `[저자, 연도, <em>저널</em>, DOI: 10.x/y]` 대괄호 형식,
   v5.51 자동발행분은 `(저자 연도, 저널; DOI: 10.x/y)` 괄호 형식을 쓴다. 둘 다 받는다.
   본문 안에서는 위첨자 번호로 압축하고, 글 끝에 「참고문헌」 블록을 자동 생성한다.
   → 렌더 시점 변환이므로 컬럼 원문(R2)은 건드리지 않고 전편에 동시 적용된다. */
export interface ColRef { n: number; doi: string; label: string; authors: string; year: string; journal: string }

function parseCite(raw: string): { authors: string; year: string; journal: string } {
  // raw 예) "Al-Khabbaz AK et al., 2007, Journal of Periodontology"  /  "Bui 2003, JOMS"
  const txt = raw.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/[\s,;·]+$/, '').trim()
  const ym = txt.match(/\b(1[89]\d{2}|20\d{2})\b/)
  const year = ym ? ym[1] : ''
  let authors = txt, journal = ''
  if (ym) {
    authors = txt.slice(0, ym.index).replace(/[\s,;([]+$/, '').trim()
    journal = txt.slice((ym.index || 0) + year.length).replace(/^[\s,;.)\]]+/, '').replace(/[\s,;.]+$/, '').trim()
  }
  return { authors, year, journal }
}

export function enrichCitations(html: string, lang: 'ko' | 'ja' = 'ko'): { body: string; refs: ColRef[] } {
  if (!html || !/10\.\d{4,9}\//.test(html)) return { body: html || '', refs: [] }
  const refs: ColRef[] = []
  const seen = new Map<string, number>()

  const take = (inner: string, doiRaw: string): string => {
    const doi = doiRaw.replace(/[.,;)\]】]+$/, '')
    let n = seen.get(doi.toLowerCase())
    if (!n) {
      const { authors, year, journal } = parseCite(inner)
      n = refs.length + 1
      seen.set(doi.toLowerCase(), n)
      const label = [authors, year].filter(Boolean).join(' ') || journal || doi
      refs.push({ n, doi, label, authors, year, journal })
    }
    const aria = lang === 'ja' ? `参考文献 ${n}` : `참고문헌 ${n}번`
    return `<sup class="cite"><a href="#ref-${n}" id="cite-${n}-${Math.random().toString(36).slice(2, 6)}" aria-label="${aria}">${n}</a></sup>`
  }

  let out = html
  // ⓪ 이미 doi.org 링크가 박혀 있는 경우(실측 1편) — 링크를 풀어 평문 DOI 로 되돌린다.
  //    그대로 두면 <a> 안에 위첨자 <a> 가 중첩된다.
  out = out.replace(/<a\s[^>]*href="https?:\/\/(?:dx\.)?doi\.org\/([^"]+)"[^>]*>.*?<\/a>/gi,
    (_m, d) => `DOI: ${String(d).replace(/[.,;)\]]+$/, '')}`)
  // ① 대괄호 / 괄호로 감싼 완전한 인용
  out = out.replace(/\[([^\[\]]{0,700}?)DOI\s*[:：]?\s*(10\.\d{4,9}\/[^\s<\]]+)\s*\]/gi, (_m, a, d) => take(a, d))
  out = out.replace(/[(（]([^()（）]{0,320}?)DOI\s*[:：]?\s*(10\.\d{4,9}\/[^\s<)）]+)\s*[)）]/gi, (_m, a, d) => take(a, d))
  // ② 괄호로 감싸지 않은 DOI — 앞 문맥에서 서지를 역추적한다.
  //    실측: "Littlewood 등, 2016, Cochrane Database of Systematic Reviews, DOI: 10.…"
  //    한글 문장 꼬리를 자르기 위해, 연도를 뒤에 두는 가장 앞선 대문자 토큰부터 취한다.
  out = out.replace(/(?:^|(?<=[\s>;,]))DOI\s*[:：]?\s*(10\.\d{4,9}\/[^\s<)\]]+)/gi, (m, d, off: number) => {
    const win = (out.slice(Math.max(0, off - 260), off) as string).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
    let bib = ''
    for (let i = 0; i < win.length; i++) {
      if (win[i] >= 'A' && win[i] <= 'Z') {
        const tail = win.slice(i)
        if (/\b(1[89]\d{2}|20\d{2})\b/.test(tail) && tail.length <= 220) { bib = tail; break }
      }
    }
    return take(bib, d)
  })
  // ③ 'DOI:' 접두어 없이 괄호 안에 DOI 만 적은 변형
  //    실측: "(Emami et al., 2009, Clin Oral Implants Res, 10.1111/j.1600-0501.2008.01703.x)"
  out = out.replace(/\[([^\[\]]{0,700}?),\s*(10\.\d{4,9}\/[^\s<\],]+)\s*\]/g, (_m, a, d) => take(a, d))
  out = out.replace(/[(（]([^()（）]{0,320}?),\s*(10\.\d{4,9}\/[^\s<)）,]+)\s*[)）]/g, (_m, a, d) => take(a, d))

  // ④ 괄호도 접두어도 없이 떠 있는 DOI — 앞 문맥에서 서지를 역추적
  out = out.replace(/(?<![\/\w.])(10\.\d{4,9}\/[A-Za-z0-9._;()\/:-]+[A-Za-z0-9)])/g, (m, d, off: number) => {
    const win = (out.slice(Math.max(0, off - 260), off) as string).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
    let bib = ''
    for (let i = 0; i < win.length; i++) {
      if (win[i] >= 'A' && win[i] <= 'Z') {
        const tail = win.slice(i)
        if (/\b(1[89]\d{2}|20\d{2})\b/.test(tail) && tail.length <= 220) { bib = tail; break }
      }
    }
    return take(bib, d)
  })

  // ⑤ 인용을 걷어내고 남은 빈 괄호·구두점 잔해 정리
  out = out.replace(/[(（[]\s*(<\/?[a-z][^>]*>\s*)*[)）\]]/gi, '')
  out = out.replace(/\s+([.,·])/g, '$1').replace(/\s{2,}/g, ' ')
  // ⑥ 「근거: A / B」 식 꼬리 문단은 참고문헌 카드가 대체하므로 지운다.
  //    ★ v5.74 (2026-08-09) 위첨자만 남은 고아 문단도 함께 지운다.
  //    실측: 8/9 발행분 — GPT 가 글 끝에 [저자, 연도, DOI…] 를 문단 3개로 달았고,
  //    ①이 위첨자로 치환하면서 <p><sup>1</sup></p> 꼴 '의미 없는 1,2,3'이 남았다.
  out = out.replace(/<p[^>]*>(?:(?!<\/p>).)*?<\/p>/gi, (blk) => {
    const t = blk.replace(/<sup class="cite">.*?<\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()
    if (t === '') return ''                                   // 위첨자·공백만 남은 고아 문단
    return /^근거\s*[:：]/.test(t) && t.length < 320 ? '' : blk
  })
  return { body: out, refs }
}

/* 배지 문구는 「참고 논문 N편」으로 고정한다.
   ‘동료심사’는 사실이더라도 개별 검증 없이 자동으로 붙는 라벨이라 위험하고,
   환자분께는 어려운 용어다. 세는 것(DOI 개수)만 말한다. */
export function renderRefs(refs: ColRef[], lang: 'ko' | 'ja' = 'ko'): string {
  if (!refs.length) return ''
  const L = lang === 'ja'
    ? { badge: `参考論文 ${refs.length}本`, h: '参考文献', sub: 'この記事の医学的主張は以下の論文に基づいています。DOIをクリックすると原文に移動します。' }
    : { badge: `참고 논문 ${refs.length}편`, h: '참고문헌', sub: '이 글의 의학적 주장은 아래 논문에 근거합니다. DOI를 누르면 원문으로 이동합니다.' }
  const items = refs.map(r => `<li class="ref-item" id="ref-${r.n}">
<span class="ref-no">${r.n}</span>
<div class="ref-body">
<span class="ref-meta">${r.authors ? `<b>${r.authors}</b>` : ''}${r.year ? `<span class="ref-year">${r.year}</span>` : ''}</span>
${r.journal ? `<em class="ref-journal">${r.journal}</em>` : ''}
<a class="ref-doi" href="https://doi.org/${encodeURI(r.doi)}" target="_blank" rel="noopener nofollow">
<i class="fas fa-up-right-from-square"></i><span>DOI: ${r.doi}</span></a>
</div></li>`).join('\n')
  return `<section class="col-refs" aria-labelledby="col-refs-h">
<div class="col-refs-head">
<span class="col-refs-badge"><i class="fas fa-flask"></i> ${L.badge}</span>
<h2 id="col-refs-h">${L.h}</h2>
<p class="col-refs-sub">${L.sub}</p>
</div>
<ol class="col-refs-list">${items}</ol>
</section>`
}

/* ── v5.53 컬럼 SEO 강화 렌더러 ─────────────────────────────────────
   구글이 롱폼 의료 콘텐츠에서 실제로 보는 세 가지를 렌더 시점에 채운다.
     A. 본문 문맥 내부링크 (백과사전 820개 + 진료 페이지)  ← 기존 77편 전부 0개였음
     B. 목차 + 제목 앵커 ID (SERP jump-to sitelinks 후보)
     E. h2 없는 글의 h3 → h2 승격 (h1→h3 계층 점프 교정, 실측 17편)
   R2 원문은 건드리지 않으므로 전편에 동시 적용되고 신규 발행분에도 자동 적용된다. */

// 진료 페이지(수익 페이지) 우선 링크. 백과사전보다 먼저 매칭한다.
const COL_TREATMENT_LINKS: [string, string][] = [
  // ★ v6.18 임플란트 세부 용어 → 시술 서브페이지 직조 (2026-09-01 원장 승인)
  //   칼럼→시술페이지→/guide/implant 허브 삼각 구조. 긴 용어가 먼저 잡히므로
  //   「상악동 거상술」이 「임플란트」보다 우선 매칭된다(부분 매칭 방지 정렬 활용).
  ['네비게이션 임플란트', '/treatments/implant-navigation'],
  ['발치 즉시 임플란트', '/treatments/implant-immediate'],
  ['임플란트 즉시식립', '/treatments/implant-immediate'],
  ['즉시 로딩 임플란트', '/treatments/implant-immediate-loading'],
  ['비절개 임플란트', '/treatments/implant-flapless'],
  ['전체 임플란트', '/treatments/implant-full-mouth'],
  ['임플란트 재수술', '/treatments/implant-revision'],
  ['고난도 임플란트', '/treatments/implant-advanced'],
  ['상악동 거상술', '/treatments/implant-sinus-lift'],
  ['상악동거상술', '/treatments/implant-sinus-lift'],
  ['오버덴처', '/treatments/implant-overdenture'],
  ['임플란트 주위염', '/treatments/implant'],
  ['스트라우만', '/treatments/fixture-straumann-roxolid'],
  ['오스템', '/treatments/fixture-osstem-ca'],
  ['픽스처', '/guide/implant'],
  ['지대주', '/guide/implant'],
  ['어버트먼트', '/guide/implant'],
  ['골유착', '/guide/implant'],
  ['수면임플란트', '/treatments/implant-sedation'],
  ['인비절라인', '/treatments/invisalign'],
  ['라미네이트', '/treatments/glownate'],
  ['재신경치료', '/treatments/re-root-canal'],
  ['치아교정', '/treatments/orthodontics'],
  ['신경치료', '/treatments/root-canal'],
  ['잇몸치료', '/treatments/gum'],
  ['치아미백', '/treatments/whitening'],
  ['소아치과', '/treatments/pediatric'],
  ['스케일링', '/treatments/scaling'],
  ['임플란트', '/treatments/implant'],
  ['사랑니', '/treatments/wisdom-tooth'],
  ['크라운', '/treatments/crown'],
  ['브릿지', '/treatments/bridge'],
  ['인레이', '/treatments/inlay'],
  ['충치', '/treatments/cavity'],
  // v5.54 가이드 허브 추가 — GSC 실측 /guide/ 24편 111,990노출 CTR 1.89%,
  //   특히 /guide/regret/* 는 CTR 5%대인데 컬럼에서 들어오는 내부링크가 0개였다.
  //   진료 단어보다 긴 구(句)라 같은 티어 내 길이 내림차순 정렬에서 먼저 잡힌다.
  ['사랑니 발치 비용', '/guide/wisdom-tooth'],
  ['인비절라인 비용', '/guide/invisalign'],
  ['인비절라인 후회', '/guide/regret/invisalign'],
  ['라미네이트 비용', '/guide/laminate'],
  ['라미네이트 후회', '/guide/regret/laminate'],
  ['임플란트 비용', '/guide/implant'],
  ['임플란트 후회', '/guide/regret/implant'],
  ['임플란트 틀니', '/guide/regret/implant-denture'],
  ['신경치료 비용', '/guide/root-canal'],
  ['신경치료 후회', '/guide/regret/root-canal'],
  ['스케일링 비용', '/guide/scaling'],
  ['스케일링 후회', '/guide/regret/scaling'],
  ['사랑니 후회', '/guide/regret/wisdom-tooth'],
  ['크라운 후회', '/guide/regret/crown'],
  ['인레이 후회', '/guide/regret/inlay'],
  ['브릿지 후회', '/guide/regret/bridge'],
  ['틀니 비용', '/guide/denture'],
  ['틀니 후회', '/guide/regret/denture'],
  ['교정 비용', '/guide/orthodontics'],
  ['교정 후회', '/guide/regret/orthodontics'],
  ['미백 비용', '/guide/whitening'],
  ['미백 후회', '/guide/regret/whitening'],
  ['레진 후회', '/guide/regret/resin'],
  ['앞니 교정', '/guide/regret/front-teeth'],
  ['잇몸 수술', '/guide/regret/gum'],
  ['치아 크랙', '/guide/regret/tooth-crack'],
  ['치아 균열', '/guide/regret/tooth-crack'],
  ['치과 실비', '/guide/insurance'],
  ['실비보험', '/guide/insurance'],
  ['실손보험', '/guide/insurance'],
  ['천안 치과', '/guide/cheonan-dentist-choice'],
  ['부정교합', '/guide/regret/malocclusion'],
  ['유지장치', '/guide/regret/retainer'],
  ['수면치료', '/guide/regret/sedation'],
  ['치주염', '/guide/regret/periodontitis'],
  ['이갈이', '/guide/regret/bruxism'],
  ['뼈이식', '/guide/regret/bone-graft'],
  ['골이식', '/guide/regret/bone-graft'],
]
// 너무 흔해서 링크로 걸면 오히려 노이즈가 되는 용어
const COL_LINK_STOP = new Set(['치과', '치료', '수술', '진료', '환자', '치과의사', '서울대', '치아'])

/** E. h2가 하나도 없고 h3만 있는 글은 h3를 h2로 올린다(제목 계층 점프 교정). */
export function promoteHeadings(html: string): string {
  if (!html) return ''
  const h2 = (html.match(/<h2[\s>]/gi) || []).length
  const h3 = (html.match(/<h3[\s>]/gi) || []).length
  if (h2 > 0 || h3 < 2) return html
  return html.replace(/<(\/?)h3(\s|>)/gi, '<$1h2$2')
}

/** B. h2/h3에 앵커 id를 부여하고 목차 데이터를 뽑는다. */
export function buildToc(html: string): { body: string; toc: { id: string; text: string; lv: number }[] } {
  if (!html) return { body: '', toc: [] }
  const toc: { id: string; text: string; lv: number }[] = []
  let n = 0
  const body = html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (m, tag, attrs, inner) => {
    const text = String(inner).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim()
    if (!text) return m
    if (/\bid\s*=/.test(attrs)) return m
    n++
    const id = `sec-${n}`
    toc.push({ id, text, lv: String(tag).toLowerCase() === 'h2' ? 2 : 3 })
    return `<${tag}${attrs} id="${id}">${inner}</${tag}>`
  })
  return { body, toc }
}

export function renderColToc(toc: { id: string; text: string; lv: number }[], label = '이 글의 목차'): string {
  if (toc.length < 3) return ''
  const items = toc.map(t =>
    `<li class="toc-lv${t.lv}"><a href="#${t.id}">${t.text.replace(/</g, '&lt;')}</a></li>`).join('')
  return `<nav class="col-toc" aria-label="${label}">
<span class="col-toc-h"><i class="fas fa-list-ul"></i> ${label}</span>
<ol class="col-toc-list">${items}</ol>
</nav>`
}

/** A. 본문 텍스트 노드에만 문맥 링크를 심는다. 제목·기존 링크·인용 위첨자 안은 건너뛴다. */
/** ★ v5.63 ③ 본문 삽화를 글 중간에 끼운다 (2026-08-07)
 *  실측: 81편 전부 본문 이미지 0장 → 4,000자 텍스트 벽. 중간 이탈과
 *  이미지 검색 유입 공백을 함께 만든다.
 *  삽입 위치: 세 번째 h3 바로 앞(글의 40% 지점 부근). h3 가 부족하면 마지막 h3 앞,
 *  그것도 없으면 넣지 않는다(억지로 끼우면 결론 뒤에 붙는다).
 *  ⚠️ 반드시 앵커 ID·목차(buildToc) 보다 먼저 호출해야 한다. 그래야 삽화가
 *  섹션 번호 계산을 흔들지 않는다. */
export function insertBodyFigure(html: string, src: string, alt: string, caption = '서울비디치과 원장 컬럼 · 내용 이해를 돕기 위한 일러스트입니다'): string {
  if (!html || !src) return html || ''
  const fig = `<figure class="col-fig">` +
    `<img src="${src}" alt="${alt.replace(/"/g, '&quot;')}" width="1024" height="1024" loading="lazy" decoding="async">` +
    `<figcaption>${caption}</figcaption>` +
    `</figure>`
  const idxs: number[] = []
  // ★ v5.63 ③-b 실측 교훈: promoteHeadings 가 h3 를 h2 로 승격시키기 때문에
  //   기존 컬럼은 h3 가 0개다(실측: h2 7개 / h3 0개). h3 만 찾으면 삽화가 절대 안 들어간다.
  const re = /<h[23][\s>]/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) idxs.push(m.index)
  if (!idxs.length) return html
  const at = idxs.length >= 3 ? idxs[2] : idxs[idxs.length - 1]
  return html.slice(0, at) + fig + html.slice(at)
}

export function autolinkColumnBody(
  html: string,
  encTerms: { term: string }[],
  max = 14,
  siblings?: { slug: string; title: string; focusKeyword?: string; overlap?: number }[],
  selfSlug?: string,
  selfTopic = '',
): string {
  if (!html) return ''
  const cands: { term: string; href: string; money: boolean; col?: boolean }[] = []
  for (const [t, href] of COL_TREATMENT_LINKS) cands.push({ term: t, href, money: true })
  const seenT = new Set(cands.map(c => c.term))
  // ★ v5.63 ② 컬럼 → 컬럼 문맥 링크 (2026-08-07)
  //   실측: 본문 인라인 링크가 진료·백과뿐이고 컬럼끼리는 하단 위젯에서만 연결됐다.
  //   본문 안에서 서로를 부르면 체류·색인 깊이가 같이 올라간다.
  //   후보 어구는 다른 컬럼의 focusKeyword 를 쓴다(제목은 너무 길어 본문에 안 나온다).
  if (siblings && siblings.length) {
    // ★ v5.63 ②-b 실측 교훈 (배포 후 0건이 나와서 고쳤다):
    //   focusKeyword 가 「임플란트 수술 후 붓기」처럼 4어절 구절이라 본문에 그대로
    //   등장하지 않는다. 그래서 ⓐ 전체 구절 ⓑ 마지막 어절(붓기·출혈·수명·주위염 …)
    //   두 가지를 후보로 만든다. 마지막 어절은 그 컬럼의 실제 주제어라서 링크가 정확하다.
    //   단 「차이」 「비교」 처럼 어느 글에나 나오는 말은 배제한다(오배선 방지).
    const TAIL_STOP = new Set(['차이', '비교', '선택', '방법', '관리', '치료', '수술', '기간', '시간',
      '가격', '비용', '효과', '종류', '과정', '주의', '정리', '가이드', '단계', '이유', '원인', '증상'])
    for (const sib of siblings) {
      if (!sib || !sib.slug || sib.slug === selfSlug) continue
      const kw = String(sib.focusKeyword || '').trim()
      if (!kw || /\d|비용|가격|얼마|만원/.test(kw)) continue
      const variants: string[] = []
      if (kw.length >= 4 && kw.length <= 22) variants.push(kw)
      const toks = kw.split(/\s+/).filter(Boolean)
      // ★ v5.63 ②-c 오배선 방지 (실측: 교정 통증 글에서 「통증」이 임플란트 통증 글로 갔다)
      //   단일 어절은 문맥을 잃는다. 그래서 그 형제 키워드의 **첫 어절(주제어)** 이
      //   지금 이 글의 주제에도 등장할 때만 허용한다.
      //   예) 이 글이 「임플란트 …」 이고 형제가 「임플란트 수술 후 붓기」 → 「붓기」 허용 ✅
      //       이 글이 「교정 통증 …」 이고 형제가 「임플란트 수술 통증」 → 「통증」 배제 ✅
      if (toks.length > 1 && selfTopic.includes(toks[0])) {
        const tail = toks[toks.length - 1]
        if (tail.length >= 2 && tail.length <= 8 && !TAIL_STOP.has(tail)) variants.push(tail)
      }
      for (const t of variants) {
        if (COL_LINK_STOP.has(t) || seenT.has(t)) continue
        seenT.add(t)
        cands.push({ term: t, href: `/column/${sib.slug}`, money: false, col: true })
      }
    }
  }
  for (const it of encTerms) {
    const t = it && it.term
    if (!t || t.length < 3 || COL_LINK_STOP.has(t) || seenT.has(t)) continue
    seenT.add(t)
    cands.push({ term: t, href: encFinalPath(t), money: false })
  }
  // 진료 페이지 우선 → 긴 용어 우선(부분 매칭 방지)
  cands.sort((a, b) => (a.money === b.money ? b.term.length - a.term.length : (a.money ? -1 : 1)))

  const parts = html.split(/(<[^>]+>)/)
  const store: string[] = []
  const used = new Set<string>()
  let count = 0
  let dA = 0, dH = 0, dSup = 0
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]
    if (!p) continue
    if (p.charAt(0) === '<') {
      const m = /^<(\/?)([a-zA-Z0-9]+)/.exec(p)
      if (m) {
        const close = m[1] === '/'
        const tag = m[2].toLowerCase()
        const d = close ? -1 : 1
        if (tag === 'a') dA = Math.max(0, dA + d)
        else if (/^h[1-6]$/.test(tag)) dH = Math.max(0, dH + d)
        else if (tag === 'sup') dSup = Math.max(0, dSup + d)
      }
      continue
    }
    if (dA > 0 || dH > 0 || dSup > 0 || count >= max) continue
    let seg = p
    for (const c of cands) {
      if (count >= max) break
      if (used.has(c.term)) continue
      const idx = seg.indexOf(c.term)
      if (idx === -1) continue
      const k = store.length
      store.push(`<a class="col-inline-link${c.col ? ' is-col' : ''}" href="${c.href}">${c.term}</a>`)
      seg = seg.slice(0, idx) + '\u0000' + k + '\u0000' + seg.slice(idx + c.term.length)
      used.add(c.term)
      count++
    }
    parts[i] = seg
  }
  return parts.join('').replace(/\u0000(\d+)\u0000/g, (_m, k) => store[Number(k)])
}

/** C. 글 주제를 의료 엔티티로 분류한다(MedicalProcedure vs MedicalCondition). */
export function medicalAbout(title: string, kw?: string): { type: string; name: string } {
  const t = `${title || ''} ${kw || ''}`
  const proc: [RegExp, string][] = [
    [/임플란트/, '치과 임플란트'], [/교정|인비절라인|투명교정/, '치아교정'],
    [/라미네이트|올세라믹|심미보철/, '심미보철'], [/신경치료|근관/, '근관치료'],
    [/발치|사랑니/, '발치'], [/미백/, '치아미백'], [/틀니|의치/, '의치'],
    [/크라운|인레이|브릿지|보철/, '치과보철'], [/스케일링|잇몸치료|치주치료/, '치주치료'],
    [/충치치료|레진/, '충치치료'],
  ]
  for (const [re, name] of proc) if (re.test(t)) return { type: 'MedicalProcedure', name }
  const cond: [RegExp, string][] = [
    [/충치|우식/, '치아우식증'], [/잇몸|치주|풍치/, '치주질환'], [/시린|지각과민/, '상아질지각과민증'],
    [/턱관절/, '턱관절장애'], [/구취|입냄새/, '구취'], [/치아파절|깨진/, '치아파절'],
  ]
  for (const [re, name] of cond) if (re.test(t)) return { type: 'MedicalCondition', name }
  return { type: 'MedicalEntity', name: '치과 진료' }
}

function colSlug(col: any): string { return col.slug || col.id }

// ── v5.49: 관련 컬럼 토픽 유사도 ────────────────────────────
// 기존 "최신 5개 고정" → 69개 컬럼이 인링크 0인 고아 상태였음.
// 슬러그 영단어 토큰 + 한글 제목 2-gram 자카드로 실제 주제가 가까운 글을 연결한다.
const COL_STOPWORDS = new Set(['the','a','an','and','or','of','to','in','for','is','it','you','your','do','does','not','when','what','why','how','vs','are','be','can','my','on','with','after','before','more','than','real','really'])
function colTokens(col: any): Set<string> {
  const slugWords = String(col.slug || '').split('-').filter(w => w.length > 2 && !COL_STOPWORDS.has(w))
  const ko = String((col.title || '') + ' ' + (col.metaTitle || '') + ' ' + (col.focusKeyword || '')).replace(/[^가-힣0-9]/g, '')
  const grams: string[] = []
  for (let i = 0; i < ko.length - 1; i++) grams.push(ko.slice(i, i + 2))
  return new Set([...slugWords, ...grams])
}
function colSimilarity(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0
  let inter = 0
  for (const t of a) if (b.has(t)) inter++
  return inter / (a.size + b.size - inter)
}
// ★ v5.60 진료 도메인 태그 (2026-08-06)
//   실측 사고: 라미네이트 글의 유사도 최고값이 0.233 인데 임계값이 0.3 이라
//   단 한 편도 통과하지 못하고 6편 전부 「오래된 순 채우기」로 채워졌다.
//   그래서 심미 글이 교정·소아·턱관절 글로 링크되고 있었다.
//   2-gram 자카드는 80편 규모에서 중앙값이 0.000 이다(대부분 아예 안 겹친다).
//   → 문자열 유사도에만 의존하지 말고, 슬러그·제목에서 진료 도메인을 직접 읽는다.
const COL_DOMAINS: Record<string, string[]> = {
  '심미': ['laminate','veneer','whiten','bleach','esthetic','resin','discolor','stain','microdont','라미네이트','미백','심미','착색','변색','왜소치'],
  '임플란트': ['implant','bone-graft','osseo','sinus','임플란트','뼈이식','골이식'],
  '교정': ['orthodont','aligner','brace','invisalign','midline','crowd','교정','치열','덧니','투명교정'],
  '사랑니': ['wisdom-tooth','third-molar','impacted','사랑니','매복'],
  '신경치료': ['root-canal','endodont','pulp','신경치료','근관'],
  '보철': ['crown','bridge','inlay','denture','prosthe','크라운','브릿지','인레이','틀니','보철'],
  '잇몸': ['periodont','gum','gingiv','scaling','잇몸','치주','스케일링','치석'],
  '충치': ['cavit','caries','decay','filling','충치','우식'],
  '소아': ['child','pediatric','primary-tooth','baby-tooth','소아','어린이','유치'],
  '턱관절': ['tmj','temporomandib','bruxism','clench','턱관절','이갈이','이악물'],
  '구강관리': ['brush','floss','halitosis','bad-breath','dry-mouth','mouthwash','가글','칫솔','양치','치실','구취','건조'],
  '외상': ['trauma','injury','knocked-out','luxation','mouthguard','avuls','displaced','외상','마우스가드','부딪','빠진'],
  '습관': ['thumb-sucking','pacifier','habit','손가락','공갈','습관'],
  '통증응급': ['pain','ache','swell','emergency','trauma','fracture','broken','sensitiv','통증','부기','응급','파손','시린','시림'],
}
/** 컬럼의 진료 도메인 집합을 뽑는다. 슬러그(영문)와 제목(한글)을 함께 본다. */
function colDomains(col: any): Set<string> {
  const hay = (String(col.slug || '') + ' ' + String(col.title || '') + ' ' +
    String(col.metaTitle || '') + ' ' + String(col.focusKeyword || '')).toLowerCase()
  const out = new Set<string>()
  for (const [dom, kws] of Object.entries(COL_DOMAINS)) {
    if (kws.some(k => hay.includes(k))) out.add(dom)
  }
  return out
}

/** ★ v5.61 ⑥ 진료 도메인 → 대표 진료 페이지. 컬럼을 다 읽은 환자의 다음 걸음을 만든다. */
const DOMAIN_TREATMENT: Record<string, { href: string; label: string }[]> = {
  '심미': [{ href: '/treatments/glownate', label: '라미네이트(글로우네이트)' }, { href: '/treatments/whitening', label: '치아 미백' }, { href: '/treatments/resin', label: '심미 레진' }],
  '임플란트': [{ href: '/treatments/implant', label: '임플란트' }],
  '교정': [{ href: '/treatments/orthodontics', label: '치아교정' }, { href: '/treatments/invisalign', label: '투명교정' }],
  '사랑니': [{ href: '/treatments/wisdom-tooth', label: '사랑니 발치' }],
  '신경치료': [{ href: '/treatments/root-canal', label: '신경치료' }],
  '보철': [{ href: '/treatments/crown', label: '크라운' }, { href: '/treatments/inlay', label: '인레이' }],
  '잇몸': [{ href: '/treatments/gum', label: '잇몸 치료' }, { href: '/treatments/scaling', label: '스케일링' }],
  '충치': [{ href: '/treatments/cavity', label: '충치 치료' }, { href: '/treatments/inlay', label: '인레이' }],
  '소아': [{ href: '/treatments/pediatric', label: '소아치과' }],
  '턱관절': [{ href: '/treatments/tmj', label: '턱관절 치료' }, { href: '/treatments/bruxism', label: '이갈이·night guard' }],
  '구강관리': [{ href: '/treatments/scaling', label: '스케일링' }],
  '통증응급': [{ href: '/treatments/sedation', label: '수면·무통 진료' }],
  '외상': [{ href: '/treatments/crown', label: '크라운' }, { href: '/treatments/resin', label: '심미 레진' }],
  '습관': [{ href: '/treatments/pediatric', label: '소아치과' }],
}

/** ★ v5.61 ④ 「이 글의 결론」 요약 박스.
 *  ChatGPT·Perplexity 같은 AI 검색이 인용할 문장을 글 맨 앞에 명시적으로 둔다.
 *  진료실 장면 도입부는 그대로 두고 그 위에 얹는다(도입부가 이 컬럼의 정체성이므로).
 *  본문 h2 를 질문으로 보고, 첫 h2 이전의 도입 문단에서 결론 문장을 추출한다. */
export function renderColSummary(html: string, toc: { text: string; lv: number }[]): string {
  if (!html) return ''
  // ★ v5.62 ④ 문장 선별 개선 (2026-08-07)
  //   v5.61 은 도입부 700자에서 앞 문장을 그냥 집었더니 「지난주 진료실에서 60대
  //   환자분이 …」 같은 장면 묘사가 결론 자리에 올라왔다. 이 박스는 AI 검색이
  //   인용하는 자리이므로 ⓐ 장면·인물 묘사를 배제하고 ⓑ 판단을 담은 문장만 고른다.
  const NARR = /지난\s?(주|달|해|번)|며칠 전|어제|진료실에|오셨|왔습니다|앉으|드셨|얼굴|표정|여쭤|물으셨|말씀하셨|보호자분이|환자분이|하셨다 합니다/
  const CUE = /권(해|합니다|장)|하셔야|해야 합니다|필요합니다|중요합니다|아닙니다|아니라|달라집니다|편차|원칙|기준은|대부분|일반적으로|연구|논문|보고되|안전합니다|충분합니다|피하십시오|피해야|결론적으로/
  const sentences = (raw: string) =>
    String(raw).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ')
      .replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).map((x) => x.trim())
      .filter((x) => x.length >= 26 && x.length <= 165 && !/^["'\u201C]/.test(x))

  const picks: string[] = []
  const push = (t: string) => { if (t && !picks.includes(t)) picks.push(t) }

  const all = sentences(html)
  // ⓐ 「결론부터 말씀드리면 …」 은 프롬프트가 강제하는 문장이므로 최우선.
  const concl = all.find((x) => /결론부터/.test(x))
  if (concl) push(concl)
  // ⓑ 판단 문장 (장면 묘사 배제)
  for (const x of all) {
    if (picks.length >= 3) break
    if (NARR.test(x) || !CUE.test(x)) continue
    push(x)
  }
  // ⓒ 그래도 부족하면 각 h2 섹션의 첫 문장 (장면 묘사만 배제)
  if (picks.length < 2) {
    for (const seg of String(html).split(/<h2[^>]*>/i).slice(1)) {
      if (picks.length >= 3) break
      const first = sentences(seg.replace(/^[\s\S]*?<\/h2>/i, ''))[0]
      if (first && !NARR.test(first)) push(first)
    }
  }
  if (picks.length < 2) return ''
  const qs = toc.filter((t) => t.lv === 2).slice(0, 3).map((t) => t.text).filter(Boolean)
  return `<aside class="col-summary" aria-label="이 글의 결론 요약">
<span class="col-summary-h"><i class="fas fa-circle-check"></i> 이 글의 결론</span>
<ul class="col-summary-list">${picks.slice(0, 3).map((t) => `<li>${t.replace(/</g, '&lt;')}</li>`).join('')}</ul>
${qs.length ? `<p class="col-summary-q">이 글이 답하는 질문 · ${qs.map((q) => q.replace(/</g, '&lt;')).join(' / ')}</p>` : ''}
</aside>`
}
/** ★ v5.61 ⑦ 에디터 잔재 인라인 style 정리.
 *  71편에 color:rgb(0,0,0) 이 강제로 박혀 있어 다크모드·접근성이 막히고 HTML 이 무거워진다.
 *  R2 원본은 건드리지 않고 렌더 시점에만 걷어낸다(되돌리기가 안전하다).
 *  표·정렬처럼 의미 있는 style 은 남긴다. 색상/폰트 지정만 제거한다. */
export function stripEditorStyles(html: string): string {
  if (!html) return ''
  return String(html)
    .replace(/\s*style="([^"]*)"/gi, (m, css: string) => {
      const kept = String(css).split(';').map(d => d.trim()).filter(d => {
        if (!d) return false
        const prop = d.split(':')[0].trim().toLowerCase()
        return !['color', 'background-color', 'background', 'font-family', 'font-size', 'line-height'].includes(prop)
      })
      return kept.length ? ` style="${kept.join('; ')}"` : ''
    })
    // 색상만 지정하던 <span> 이 빈 껍데기로 남으면 벗긴다.
    .replace(/<span>\s*([\s\S]*?)<\/span>/gi, '$1')
}

function relatedColumns(all: any[], col: any, limit = 6): any[] {
  const pool = all.filter((x: any) => x.id !== col.id && x.status === 'published')
  const mine = colTokens(col)
  const myDom = colDomains(col)
  const scored = pool.map((x: any) => {
    let s = colSimilarity(mine, colTokens(x)) * 10
    // ★ v5.60 같은 진료 도메인이면 강하게 끌어올린다(교집합 1개당 +1.2).
    //   문자열이 안 겹쳐도 「라미네이트 ↔ 미백」처럼 환자 머릿속에서 이어지는 글을 묶는다.
    const xDom = colDomains(x)
    let shared = 0
    for (const d of myDom) if (xDom.has(d)) shared++
    s += shared * 1.2
    // 카테고리는 현재 전 컬럼이 '진료 이야기' 단일값이라 신호가 0이다 → 가산 제거.
    if (x.doctorName && col.doctorName && x.doctorName === col.doctorName) s += 0.15
    return { col: x, s, shared }
  })
  scored.sort((p, q) => q.s - p.s || new Date(q.col.createdAt || 0).getTime() - new Date(p.col.createdAt || 0).getTime())
  // ★ v5.60 임계값 0.3 → 0.18. 실측 중앙값이 0.000, 상위권도 0.2 대라 0.3 은 사실상
  //   전부 탈락시키는 값이었다. 도메인 교집합이 있으면 유사도와 무관하게 통과시킨다.
  const picked = scored.filter(x => x.shared > 0 || x.s > 0.18).slice(0, limit).map(x => x.col)
  // 유사 글이 모자라면 "아직 인링크가 적은 글"로 채워 고아 컬럼을 살린다 (오래된 순)
  if (picked.length < limit) {
    const have = new Set(picked.map((p: any) => p.id))
    const filler = pool.filter((x: any) => !have.has(x.id))
      .sort((p, q) => new Date(p.createdAt || 0).getTime() - new Date(q.createdAt || 0).getTime())
    for (const f of filler) {
      if (picked.length >= limit) break
      picked.push(f)
    }
  }
  return picked
}
// 컬럼 찾기: slug OR id로 매칭
// ★ v5.54 컬럼 슬러그 오타 교정 301
//   자동발행 당시의 오탈자가 그대로 URL이 되어 색인된 건들.
//   R2의 slug는 정타로 바꾸고, 옛 URL은 여기서 한 번에 넘긴다(GSC 8클릭 보존).

// ★ 컬럼 상세 공용 CSS — 국문/일어 SSR이 함께 쓴다 (2026-08-12 jp 컬럼 백필 때 추출)
const COL_DETAIL_CSS = `.col-detail{max-width:760px;margin:0 auto;padding:40px 20px}
.col-detail-header{margin-bottom:32px}
.col-detail-header h1{font-size:1.6rem;font-weight:800;color:#333;margin-bottom:16px;line-height:1.4}
.col-detail-meta{display:flex;flex-wrap:wrap;gap:14px;font-size:.85rem;color:#888;align-items:center;margin-bottom:20px}
.col-detail-meta a{color:#6B4226;text-decoration:none;font-weight:600}
.col-detail-meta a:hover{text-decoration:underline}

/* ===== AUTHOR CARD ===== */
.col-author-card{display:flex;align-items:center;gap:16px;padding:16px 20px;background:linear-gradient(135deg,#faf7f3 0%,#f5f0eb 100%);border-radius:16px;border:1px solid #ede6dd;margin-bottom:28px;text-decoration:none;color:inherit;transition:all .25s ease}
.col-author-card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(107,66,38,.1);border-color:#d4c5b3}
.col-author-avatar{width:56px;height:56px;border-radius:50%;overflow:hidden;flex-shrink:0;border:2.5px solid #fff;box-shadow:0 2px 12px rgba(107,66,38,.12)}
.col-author-avatar img{width:100%;height:100%;object-fit:cover}
.col-author-avatar .avatar-fallback{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#6B4226,#8B5E3C);color:#fff;font-size:1.2rem;font-weight:700}
.col-author-info{flex:1;min-width:0}
.col-author-name{font-size:.95rem;font-weight:700;color:#333;display:flex;align-items:center;gap:6px;margin-bottom:3px}
.col-author-name .verified{width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;background:#6B4226;border-radius:50%;font-size:.55rem;color:#fff}
.col-author-specialty{font-size:.78rem;color:#8B5E3C;font-weight:500;margin-bottom:2px}
.col-author-org{font-size:.72rem;color:#aaa}
.col-meta-badges{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.col-meta-badge{display:inline-flex;align-items:center;gap:5px;font-size:.76rem;padding:4px 12px;border-radius:50px;font-weight:500}
.col-meta-badge.cat{background:#dbeafe;color:#3b82f6}
.col-meta-badge.date{background:#f3f4f6;color:#6b7280}

.col-detail-hero-img{width:100%;border-radius:16px;overflow:hidden;margin-bottom:28px}
.col-detail-hero-img img{width:100%;height:auto;display:block}
/* v5.50 자동생성 썸네일(/api/images/*)은 1024x1024 정방형이다.
   기존 컬럼(1376x768)과 시각적으로 같아 보이도록 컨테이너에서 16:9 로 크롭한다.
   컨테이너에 aspect-ratio 를 주므로 이미지 로드 전에도 높이가 확보되어 CLS 가 0 이다. */
.col-hero-sq{aspect-ratio:16/9;background:#f5f0eb}
.col-hero-sq img{width:100%;height:100%;object-fit:cover}
/* ── v5.51 본문 타이포그래피 전면 개편 ──────────────────────────────────
   기존에는 h2/h3/p/img/blockquote 만 정의돼 있었다. ul·ol·li·table 규칙이 아예
   없어서 전역 리셋(list-style:none)이 그대로 먹혀 목록이 '그냥 줄바꿈된 문장'으로
   보였다(실측: 사랑니 컬럼). 표도 테두리 없이 글자만 흘렀다.
   컬럼 77편 전체에 동시에 적용된다. */
.col-detail-body{font-size:1.07rem;color:#3f3a35;line-height:1.95;word-break:keep-all;letter-spacing:-.01em}
.col-detail-body h2{font-size:1.45rem;font-weight:800;color:#2b2724;margin:48px 0 18px;padding-left:16px;border-left:5px solid #c9a96e;line-height:1.45}
.col-detail-body h2:first-child{margin-top:8px}
.col-detail-body h3{font-size:1.18rem;font-weight:800;color:#2b2724;margin:38px 0 14px;line-height:1.5;position:relative;padding-bottom:10px}
.col-detail-body h3::after{content:'';position:absolute;left:0;bottom:0;width:34px;height:3px;border-radius:2px;background:linear-gradient(90deg,#c9a96e,#e8d9bd)}
.col-detail-body h4{font-size:1.05rem;font-weight:700;color:#4a443d;margin:24px 0 10px}
.col-detail-body p{margin:0 0 18px}
.col-detail-body strong{font-weight:700;color:#241f1b}
.col-detail-body img{max-width:100%;height:auto;border-radius:14px;margin:22px 0;display:block}

/* 형광펜 밑줄 — 글자 아래 60% 지점부터 칠해 손으로 그은 느낌을 낸다.
   .hl(기본 노랑) / .hl-mint(민트) / .hl-peach(피치) 세 가지. */
.col-detail-body mark,.col-detail-body .hl{background:linear-gradient(transparent 58%,#ffe9a1 58%,#ffe07a 92%,transparent 92%);color:inherit;padding:0 .1em;border-radius:2px;font-weight:600}
.col-detail-body .hl-mint{background:linear-gradient(transparent 58%,#bfe9d8 58%,#a5e0c9 92%,transparent 92%)}
.col-detail-body .hl-peach{background:linear-gradient(transparent 58%,#ffd9c8 58%,#ffc7ae 92%,transparent 92%)}

/* 목록 — 전역 리셋을 덮는다 */
.col-detail-body ul,.col-detail-body ol{margin:0 0 22px;padding:0 0 0 4px;list-style:none}
.col-detail-body ul>li{position:relative;padding:0 0 0 24px;margin:0 0 11px;line-height:1.85}
.col-detail-body ul>li::before{content:'';position:absolute;left:6px;top:.72em;width:7px;height:7px;border-radius:50%;background:#c9a96e}
.col-detail-body ol{counter-reset:cbi}
.col-detail-body ol>li{position:relative;padding:0 0 0 34px;margin:0 0 13px;line-height:1.85;counter-increment:cbi}
.col-detail-body ol>li::before{content:counter(cbi);position:absolute;left:0;top:.2em;width:23px;height:23px;border-radius:50%;background:#f3ece1;color:#8a6d3b;font-size:.8rem;font-weight:800;display:flex;align-items:center;justify-content:center}
.col-detail-body li>ul,.col-detail-body li>ol{margin:10px 0 0}
.col-detail-body li>ul>li::before{background:#dbc9a6}

/* 표 — 좁은 화면에서는 가로 스크롤 */
.col-detail-body table{width:100%;border-collapse:separate;border-spacing:0;margin:24px 0;font-size:.97rem;line-height:1.7;border:1px solid #ece5da;border-radius:14px;overflow:hidden;display:table}
.col-detail-body .table-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:24px 0}
.col-detail-body .table-scroll table{margin:0;min-width:520px}
.col-detail-body thead th,.col-detail-body tr:first-child th{background:#f7f2ea;color:#4a3f30;font-weight:800;text-align:left}
.col-detail-body th,.col-detail-body td{padding:12px 14px;border-bottom:1px solid #f0eae0;vertical-align:top}
.col-detail-body tbody tr:last-child td{border-bottom:none}
.col-detail-body tbody tr:nth-child(even) td{background:#fdfbf8}

/* 인용·강조 박스 */
.col-detail-body blockquote{border-left:4px solid #c9a96e;padding:14px 20px;background:#faf7f3;border-radius:0 12px 12px 0;margin:24px 0;color:#55504a;font-style:normal}
.col-detail-body blockquote p:last-child{margin-bottom:0}
.col-detail-body .callout{background:#f7fbf9;border:1px solid #d8ece4;border-left:5px solid #6fbfa0;border-radius:0 14px 14px 0;padding:18px 20px;margin:26px 0}
.col-detail-body .callout-warn{background:#fdf8f3;border-color:#f0dcc6;border-left-color:#dda15e}
.col-detail-body .callout>p:last-child,.col-detail-body .callout>ul:last-child{margin-bottom:0}
.col-detail-body .callout-title{display:block;font-weight:800;color:#2f6a55;margin-bottom:8px;font-size:1rem}
.col-detail-body .callout-warn .callout-title{color:#a26b31}

/* 첫 문단(리드) — 도입부를 살짝 키워 읽기 시작을 쉽게 */
.col-detail-body>p:first-of-type{font-size:1.13rem;color:#38332e;line-height:1.9}

/* ── v5.52 논문 인용 ─────────────────────────────────────────
   본문 안: 위첨자 골드 번호. 글 끝: 참고문헌 카드. */
/* ★ v5.61 ④ 이 글의 결론 요약 (AI 검색 인용 대상) */
/* ★ v5.63 ③ 본문 삽화 */
.col-fig{margin:30px auto;max-width:720px;text-align:center}
.col-fig img{width:100%;height:auto;border-radius:16px;border:1px solid rgba(107,66,38,.09);background:#f7f3ee;display:block}
.col-fig figcaption{margin-top:9px;font-size:.76rem;color:#a99b8b;line-height:1.55;word-break:keep-all}
@media(max-width:600px){.col-fig{margin:22px auto}.col-fig img{border-radius:12px}}
.col-summary{max-width:760px;margin:0 auto 22px;padding:20px 24px;background:linear-gradient(180deg,#f2f8f5,#fff);border:1px solid #cfe4d9;border-left:4px solid #2f6a55;border-radius:14px}
.col-summary-h{display:flex;align-items:center;gap:8px;font-size:.9rem;font-weight:800;color:#2f6a55;margin-bottom:12px}
.col-summary-list{margin:0;padding:0 0 0 20px;list-style:none}
.col-summary-list li{position:relative;margin:0 0 9px;padding-left:4px;line-height:1.68;font-size:.95rem;color:#33403a;word-break:keep-all}
.col-summary-list li::before{content:'';position:absolute;left:-16px;top:9px;width:6px;height:6px;border-radius:50%;background:#4e9c7f}
.col-summary-list li:last-child{margin-bottom:0}
.col-summary-q{margin:13px 0 0;padding-top:11px;border-top:1px dashed #d5e6dd;font-size:.8rem;color:#6b7f76;line-height:1.5;word-break:keep-all}
@media(max-width:600px){.col-summary{padding:16px 18px;border-radius:12px}.col-summary-list li{font-size:.9rem}}

/* v5.53 목차 */
.col-toc{max-width:760px;margin:0 auto 34px;padding:18px 22px;background:linear-gradient(180deg,#fbf8f3,#fff);border:1px solid #ece2d2;border-radius:16px}
.col-toc-h{display:flex;align-items:center;gap:8px;font-size:.9rem;font-weight:800;color:#7a5f34;margin-bottom:10px}
.col-toc-list{list-style:none;margin:0;padding:0;counter-reset:tocn}
.col-toc-list li{counter-increment:tocn;margin:0;line-height:1.6}
.col-toc-list li a{display:block;padding:7px 0 7px 26px;position:relative;color:#4a443d;font-size:.94rem;text-decoration:none;border-bottom:1px dashed #f0e8dc;word-break:keep-all}
.col-toc-list li a::before{content:counter(tocn);position:absolute;left:0;top:8px;font-size:.72rem;font-weight:800;color:#b99a63}
.col-toc-list li a:hover{color:#8a6d3b}
.col-toc-list li:last-child a{border-bottom:0}
.col-toc-list li.toc-lv3 a{padding-left:44px;font-size:.89rem;color:#6b625a}
.col-toc-list li.toc-lv3 a::before{left:20px}
.col-detail-body h2,.col-detail-body h3{scroll-margin-top:88px}
/* v5.53 본문 문맥 내부링크 */
.col-detail-body a.col-inline-link{color:#6B4226;font-weight:600;text-decoration:none;background-image:linear-gradient(#c9a96e,#c9a96e);background-size:100% 1px;background-repeat:no-repeat;background-position:0 1.08em;padding-bottom:1px;transition:background-color .15s}
.col-detail-body a.col-inline-link:hover{background-color:#f7f0e2;color:#8a5a2b}
.col-meta-badge.upd{background:#eef6f2;color:#2f6a55}
.col-meta-badge.rev{background:#f3eee6;color:#7a5f34}
@media(max-width:640px){.col-toc{padding:15px 16px;border-radius:14px}.col-toc-list li a{font-size:.9rem}}
.col-detail-body sup.cite{font-size:.62em;line-height:0;vertical-align:super;margin:0 1px 0 2px}
.col-detail-body sup.cite a{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#f1e7d4;color:#8a6d3b;font-weight:800;text-decoration:none;transition:background .15s}
.col-detail-body sup.cite a:hover{background:#c9a96e;color:#fff}
.col-refs{max-width:760px;margin:44px auto 0;padding:26px 24px;background:linear-gradient(180deg,#fbf8f3,#fff);border:1px solid #ece2d2;border-radius:18px}
.col-refs-head{margin-bottom:18px}
.col-refs-badge{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:800;color:#7a5f34;background:#f3e8d3;border:1px solid #e6d6b8;padding:5px 11px;border-radius:999px;letter-spacing:-.01em}
.col-refs h2{font-size:1.16rem;font-weight:800;color:#2b2724;margin:12px 0 6px;letter-spacing:-.02em}
.col-refs-sub{font-size:.88rem;color:#8a8177;line-height:1.65;margin:0;word-break:keep-all}
.col-refs-list{list-style:none;margin:0;padding:0;counter-reset:none}
.ref-item{display:flex;gap:12px;padding:14px 0;border-top:1px solid #f0e8dc}
.ref-item:first-child{border-top:none;padding-top:4px}
.ref-no{flex:0 0 24px;width:24px;height:24px;border-radius:50%;background:#c9a96e;color:#fff;font-size:.76rem;font-weight:800;display:flex;align-items:center;justify-content:center;margin-top:2px}
.ref-body{min-width:0;flex:1}
.ref-meta{display:block;font-size:.94rem;color:#3f3a35;line-height:1.5}
.ref-meta b{font-weight:700}
.ref-year{display:inline-block;margin-left:7px;font-size:.78rem;font-weight:700;color:#8a6d3b;background:#f6efe2;padding:2px 7px;border-radius:6px}
.ref-journal{display:block;font-size:.9rem;color:#6b625a;font-style:italic;margin-top:3px;line-height:1.5}
.ref-doi{display:inline-flex;align-items:center;gap:6px;margin-top:8px;font-size:.79rem;font-weight:700;color:#6b7f9e;text-decoration:none;background:#f2f5f9;border:1px solid #e0e8f1;padding:5px 10px;border-radius:8px;word-break:break-all;transition:.15s}
.ref-doi:hover{background:#e6edf6;color:#41577a}
.ref-doi i{font-size:.72rem;flex:0 0 auto}
@media(max-width:640px){
  .col-refs{padding:20px 16px;margin-top:34px;border-radius:14px}
  .ref-meta{font-size:.9rem}
  .ref-doi{font-size:.74rem}
}

@media(max-width:640px){
  .col-detail-body{font-size:1.02rem;line-height:1.88}
  .col-detail-body h2{font-size:1.28rem;margin:38px 0 14px}
  .col-detail-body h3{font-size:1.11rem;margin:30px 0 12px}
  .col-detail-body th,.col-detail-body td{padding:10px 11px;font-size:.93rem}
}

/* ===== BOTTOM AUTHOR BOX ===== */
.col-author-box{margin-top:40px;padding:28px;background:linear-gradient(135deg,#faf7f3 0%,#f5f0eb 100%);border-radius:20px;border:1px solid #ede6dd;display:flex;align-items:center;gap:20px}
.col-author-box-avatar{width:72px;height:72px;border-radius:50%;overflow:hidden;flex-shrink:0;border:3px solid #fff;box-shadow:0 4px 16px rgba(107,66,38,.12)}
.col-author-box-avatar img{width:100%;height:100%;object-fit:cover}
.col-author-box-avatar .avatar-fallback{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#6B4226,#8B5E3C);color:#fff;font-size:1.5rem;font-weight:700}
.col-author-box-info{flex:1}
.col-author-box-info .author-label{font-size:.7rem;font-weight:600;color:#aaa;text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px}
.col-author-box-info .author-name-line{font-size:1.05rem;font-weight:700;color:#333;margin-bottom:3px;display:flex;align-items:center;gap:6px}
.col-author-box-info .author-name-line .verified{width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center;background:#6B4226;border-radius:50%;font-size:.6rem;color:#fff}
.col-author-box-info .author-spec{font-size:.82rem;color:#8B5E3C;font-weight:500;margin-bottom:2px}
.col-author-box-info .author-org{font-size:.78rem;color:#999}
.col-author-box-link{flex-shrink:0}
.col-author-box-link a{display:inline-flex;align-items:center;gap:6px;padding:8px 18px;background:#6B4226;color:#fff;border-radius:50px;font-size:.8rem;font-weight:600;text-decoration:none;transition:all .2s}
.col-author-box-link a:hover{background:#8B5E3C;transform:translateY(-1px)}

.col-detail-footer{margin-top:24px;padding-top:24px;border-top:1px solid #eee;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;align-items:center}
@media(max-width:600px){
  .col-detail-header h1{font-size:1.3rem}
  .col-author-box{flex-direction:column;text-align:center;gap:14px}
  .col-author-box-link{width:100%}
  .col-author-box-link a{width:100%;justify-content:center}
}
`


// ★ 컬럼 목록 공용 CSS — 국문/일어 목록 SSR 공유 (2026-08-12)
const COL_LIST_CSS = `.col-page{max-width:900px;margin:0 auto;padding:40px 20px}
.col-hero{text-align:center;margin-bottom:36px}
.col-hero-badge{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:600;color:#6B4226;background:#f5f0eb;padding:5px 14px;border-radius:50px;margin-bottom:12px}
.col-hero h1{font-size:1.8rem;font-weight:800;color:#333;margin-bottom:8px}
.col-hero p{font-size:.95rem;color:#888}
.col-filter-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:28px}
.col-filter-btn{padding:6px 18px;border-radius:50px;font-size:.82rem;font-weight:600;color:#888;background:#f5f0eb;text-decoration:none;transition:all .2s}
.col-filter-btn.active,.col-filter-btn:hover{background:#6B4226;color:#fff}

/* ===== COLUMN CARD GRID ===== */
.col-list-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:24px}

/* Card */
.cc-card{display:flex;flex-direction:column;background:#fff;border-radius:20px;overflow:hidden;text-decoration:none;color:inherit;box-shadow:0 2px 16px rgba(107,66,38,.06);transition:transform .28s ease,box-shadow .28s ease;border:1px solid rgba(107,66,38,.06)}
.cc-card:hover{transform:translateY(-5px);box-shadow:0 12px 40px rgba(107,66,38,.13)}

/* Thumbnail */
.cc-thumb{position:relative;aspect-ratio:16/9;overflow:hidden;background:#f5f0eb}
.cc-thumb img{width:100%;height:100%;object-fit:cover;transition:transform .4s ease}
.cc-card:hover .cc-thumb img{transform:scale(1.05)}
.cc-thumb-empty{display:flex;align-items:center;justify-content:center}
.cc-thumb-placeholder{display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:linear-gradient(135deg,#f5f0eb 0%,#ede6dd 100%)}
.cc-thumb-placeholder i{font-size:2.5rem;color:#d4c5b3}
.cc-cat{position:absolute;top:12px;left:12px;font-size:.7rem;font-weight:700;color:#fff;background:rgba(107,66,38,.85);backdrop-filter:blur(8px);padding:4px 12px;border-radius:50px;letter-spacing:.3px}

/* Body */
.cc-body{padding:20px 22px 18px;display:flex;flex-direction:column;flex:1}
.cc-title{font-size:1.05rem;font-weight:700;color:#222;margin:0 0 8px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cc-excerpt{font-size:.84rem;color:#888;line-height:1.6;margin:0 0 16px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;flex:1}

/* Footer / Author */
.cc-footer{border-top:1px solid #f0ebe4;padding-top:14px;margin-top:auto}
.cc-author{display:flex;align-items:center;gap:10px}
.cc-avatar{width:36px;height:36px;border-radius:50%;overflow:hidden;flex-shrink:0;border:2px solid #f5f0eb}
.cc-avatar-img{width:100%;height:100%;object-fit:cover}
.cc-avatar-fb{width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#6B4226,#8B5E3C);color:#fff;font-size:.8rem;font-weight:700;border-radius:50%}
.cc-author-info{display:flex;flex-direction:column;min-width:0}
.cc-author-name{font-size:.82rem;font-weight:700;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cc-author-meta{font-size:.7rem;color:#aaa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.col-empty{text-align:center;padding:60px 20px;color:#999}
.col-empty i{font-size:3rem;color:#d4c5b3;margin-bottom:16px;display:block}

/* === Medium English Articles Section === */
.med-en-section{margin-top:48px;padding-top:40px;border-top:2px solid #f0ebe4}
.med-en-header{text-align:center;margin-bottom:28px}
.med-en-badge{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:600;color:#000;background:#f5f5f5;padding:5px 14px;border-radius:50px;margin-bottom:12px}
.med-en-header h2{font-size:1.5rem;font-weight:800;color:#333;margin:0 0 8px}
.med-en-header p{font-size:.88rem;color:#888;margin:0}
.med-en-grid{display:grid;gap:20px;margin-bottom:20px}
.med-en-card{display:flex;gap:20px;align-items:flex-start;background:#fff;border:1px solid #e8e8e8;border-radius:16px;padding:24px;text-decoration:none;color:inherit;transition:all .28s ease}
.med-en-card:hover{border-color:#333;box-shadow:0 8px 30px rgba(0,0,0,.08);transform:translateY(-3px)}
.med-en-icon{flex-shrink:0;width:52px;height:52px;border-radius:14px;background:#1a1a1a;display:flex;align-items:center;justify-content:center}
.med-en-icon i{font-size:1.3rem;color:#fff}
.med-en-body h3{font-size:1rem;font-weight:700;color:#222;margin:0 0 8px;line-height:1.45}
.med-en-body p{font-size:.84rem;color:#666;line-height:1.6;margin:0 0 12px}
.med-en-meta{font-size:.76rem;font-weight:600;color:#1a1a1a;display:inline-flex;align-items:center;gap:6px}
.med-en-meta i.fa-external-link-alt{font-size:.65rem;opacity:.6}
.med-en-more{display:flex;align-items:center;justify-content:center;gap:8px;padding:14px 24px;background:#1a1a1a;color:#fff;border-radius:50px;text-decoration:none;font-size:.88rem;font-weight:600;transition:all .2s;width:fit-content;margin:0 auto}
.med-en-more:hover{background:#333;transform:translateY(-2px)}

@media(max-width:700px){
  .col-list-grid{grid-template-columns:1fr}
  .col-hero h1{font-size:1.4rem}
  .med-en-card{flex-direction:column;gap:14px}
  .med-en-header h2{font-size:1.2rem}
}
@media(min-width:701px) and (max-width:900px){
  .col-list-grid{grid-template-columns:repeat(2,1fr);gap:18px}
}
`

const COL_SLUG_301: Record<string, string> = {
  'periimplnatitis': 'peri-implantitis',
}

function findColumnByParam(all: any[], param: string): any {
  return all.find((x: any) => (x.slug === param || x.id === param) && x.status === 'published')
}

// doctorName → slug 매핑
const DOCTOR_SLUG_MAP: Record<string,string> = {
  '문석준 원장':'moon','김민수 원장':'kim','현정민 원장':'hyun',
  '이승엽 원장':'lee','김민규 원장':'kim-mg','임지원 원장':'lim',
  '조설아 원장':'jo','강민지 원장':'kang-mj','김민진 원장':'kim-mj',
  '박상현 원장':'park','서희원 원장':'seo','이병민 원장':'lee-bm',
  '최종훈 원장':'choi','박수빈 원장':'park-sb',
}
const SLUG_TO_DOCTOR: Record<string,string> = Object.fromEntries(Object.entries(DOCTOR_SLUG_MAP).map(([k,v]) => [v,k]))

// [공개] 컬럼 목록 API
app.get('/api/columns', async (c) => {
  const r2 = c.env.R2
  if (!r2) return c.json([])
  const all = await getColumns(r2)
  let published = all.filter((col: any) => col.status === 'published')
  const doctor = c.req.query('doctor') || ''
  if (doctor) published = published.filter((col: any) => col.doctorName === doctor || DOCTOR_SLUG_MAP[col.doctorName] === doctor)
  published.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
  c.header('Cache-Control', 'public, max-age=60')
  return c.json(published.map((col: any) => ({
    id: col.id, slug: colSlug(col), title: col.title, excerpt: htmlText(col.content).slice(0, 120),
    doctorName: col.doctorName, category: col.category || '',
    thumbnailImage: col.thumbnailImage || '', createdAt: col.createdAt,
  })))
})

// [공개] 컬럼 상세 API (slug OR id)
app.get('/api/columns/:param', async (c) => {
  const r2 = c.env.R2
  if (!r2) return c.json({ error: '스토리지 없음' }, 500)
  const all = await getColumns(r2)
  const col = findColumnByParam(all, c.req.param('param'))
  if (!col) return c.json({ error: '컬럼을 찾을 수 없습니다' }, 404)
  return c.json(col)
})

// [관리자] 컬럼 전체 목록 — 저장소 오류를 빈 목록으로 숨기지 않는다.
app.get('/api/admin/columns', async (c) => {
  c.header('Cache-Control', 'private, no-store')
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) return c.json({ error: '인증이 필요합니다' }, 401)
  const r2 = c.env.R2
  if (!r2) return c.json({ error: '칼럼 저장소에 연결할 수 없습니다.' }, 503)
  try {
    const object = await r2.get(COLUMNS_JSON_KEY)
    if (!object) return c.json([])
    const data = await object.json()
    if (!Array.isArray(data)) return c.json({ error: '칼럼 목록 형식을 확인할 수 없습니다.' }, 503)
    return c.json(data)
  } catch {
    return c.json({ error: '칼럼 목록을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.' }, 503)
  }
})

// [관리자] 컬럼 생성/수정
app.post('/api/admin/columns', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) return c.json({ error: '인증이 필요합니다' }, 401)
  const r2 = c.env.R2
  if (!r2) return c.json({ error: 'R2 없음' }, 500)
  const body = await c.req.json()
  const all = await getColumns(r2)
  
  // slug 중복 체크 (slug가 있을 때만)
  if (body.slug) {
    body.slug = body.slug.toLowerCase().replace(/[^a-z0-9\-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '')
    const dup = all.find((x: any) => x.slug === body.slug && x.id !== (body.id || ''))
    if (dup) return c.json({ error: `slug "${body.slug}"가 이미 사용 중입니다` }, 400)
  }
  if (body.id) {
    // 수정
    const idx = all.findIndex((x: any) => x.id === body.id)
    if (idx >= 0) { all[idx] = { ...all[idx], ...body, updatedAt: new Date().toISOString() }; }
    else { all.push({ ...body, createdAt: new Date().toISOString() }) }
  } else {
    // 생성
    body.id = `col-${Date.now()}-${Math.random().toString(36).slice(2,6)}`
    body.createdAt = new Date().toISOString()
    body.status = body.status || 'published'
    all.push(body)
  }
  await saveColumns(r2, all)
  return c.json({ success: true, id: body.id })
})

// [관리자] 컬럼 삭제
app.delete('/api/admin/columns/:id', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) return c.json({ error: '인증이 필요합니다' }, 401)
  const r2 = c.env.R2
  if (!r2) return c.json({ error: 'R2 없음' }, 500)
  const all = await getColumns(r2)
  const filtered = all.filter((x: any) => x.id !== c.req.param('id'))
  await saveColumns(r2, filtered)
  return c.json({ success: true })
})

// ===== 관리자 회원 목록 API (D1) =====
app.get('/api/admin/members', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) return c.json({ error: '인증이 필요합니다' }, 401)
  const db = c.env.DB
  if (!db) return c.json({ error: 'DB 없음' }, 500)
  await ensureMembersMigrated(db, c.env.R2)
  const { results } = await db.prepare(
    'SELECT id, email, name, phone, provider, privacy_consent, marketing_consent, created_at FROM members ORDER BY created_at DESC'
  ).all()
  const safe = (results || []).map((m: any) => ({
    id: m.id,
    email: m.email,
    name: m.name,
    phone: m.phone || '',
    provider: m.provider || 'email',
    privacyConsent: !!m.privacy_consent,
    marketingConsent: !!m.marketing_consent,
    createdAt: m.created_at,
  }))
  return c.json(safe)
})

// ============================================
// 브라우저 자동 요청 fallback (favicon.ico, apple-touch-icon 등)
// Screaming Frog Internal 4xx/5xx 이슈 해결
// ============================================
// favicon.ico / apple-touch-icon.png는 이제 실제 파일이 dist 루트에 존재
// (_routes.json exclude로 정적 서빙 — Worker 미경유)
app.get('/apple-touch-icon-precomposed.png', (c) => {
  return c.redirect('/apple-touch-icon.png', 301)
})

// ============================================
// 레거시 /en/* URL 정리 (구 Weglot 시절 인덱싱된 URL)
// ⚠️ v5.39 버그 수정: 기존 주석은 "실존 /en/ 정적 페이지는 Pages가 우선
//    서빙하므로 여기 도달 X"라고 가정했으나, _routes.json의 include가 "/*"이고
//    exclude에 /en/* 가 없었기 때문에 Worker가 정적 파일보다 먼저 가로채
//    영문 페이지 11개 전체가 301로 한글로 튕기고 있었다.
//    (동시에 sitemap-intl.xml은 hreflang="en"으로 /en/를 광고 → 색인 0)
//    → public/_routes.json에 실존 정적 경로를 exclude로 명시하여 해결.
//    이 catch-all은 "실존하지 않는 레거시 경로"만 담당하도록 화이트리스트로 축소.
// ============================================

// ============================================
// v5.39: /en/dictionary — 영문 치과 사전 30종 (Worker SSR)
// ⚠️ 반드시 아래 /en/* catch-all 보다 먼저 등록해야 한다.
//    (Hono는 등록 순서대로 매칭 — catch-all이 먼저면 301로 튕긴다)
// ============================================
registerEnDictionary(app)

// v5.39: 살아 있어야 하는 /en/ 경로 (정적 파일 or Worker 라우트)
// _routes.json exclude가 1차 방어선이고, 아래는 2차 안전망이다.
const EN_LIVE_PREFIXES = [
  '/en/dictionary',   // v5.39 신설 — 영문 치과 사전 (Worker SSR)
  // v5.86: EN 전체 미러 139장 (정적 파일) — jp와 동일 구조
  '/en/treatments',
  '/en/doctors',
  '/en/faq',
  '/en/guide',
]
const EN_LIVE_EXACT = new Set([
  '/en', '/en/', '/en/index.html',
  '/en/pricing.html', '/en/directions.html', '/en/reservation.html',
  // v5.39: sitemap-intl.xml이 광고하는 확장자 없는 클린 URL도 반드시 통과시킨다.
  // 프로덕션 Pages는 자산 정규화 후 exclude를 적용해 200을 주지만
  // wrangler pages dev(로컬)는 Worker로 먼저 넘기므로 여기서 next() 해야 한다.
  // → 환경 간 동작 차이를 없애기 위해 양쪽 형태를 모두 화이트리스트.
  '/en/pricing', '/en/directions', '/en/reservation',
  // v5.93: 안내 허브 + 택시 화면
  '/en/about', '/en/about.html', '/en/taxi', '/en/taxi.html',
  // v5.86: EN 전체 미러 플랫 페이지 (확장자 있/없는 형태 모두)
  '/en/checkup', '/en/checkup.html',
  '/en/flight', '/en/flight.html',
  '/en/floor-guide', '/en/floor-guide.html',
  '/en/faq.html', '/en/directions.html',
])
// 구 en 수제 페이지 .html 직접 접근 → 새 경로 301 (파일 삭제됨, v5.86)
app.get('/en/implant.html', (c) => c.redirect('/en/treatments/implant', 301))
app.get('/en/invisalign.html', (c) => c.redirect('/en/treatments/invisalign', 301))
app.get('/en/laminate.html', (c) => c.redirect('/en/treatments/glownate', 301))

app.get('/en/*', async (c, next) => {
  const p = c.req.path
  // 살려야 하는 경로는 다음 핸들러(또는 정적 서빙)로 통과
  if (EN_LIVE_EXACT.has(p)) return next()
  if (EN_LIVE_PREFIXES.some(pre => p === pre || p.startsWith(pre + '/'))) return next()
  // 그 외 레거시 경로만 한국어 원본으로 301 통합
  const path = p.replace(/^\/en/, '') || '/'
  return c.redirect(path, 301)
})

// Only verified, equivalent legacy URLs are consolidated. Keep query parameters intact.
app.use('*', async (c, next) => {
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') return next()
  const target = gscLegacyTarget(c.req.path)
  if (target) return c.redirect(encodeURI(target) + new URL(c.req.url).search, 301)
  return next()
})

// Directory hubs have one final canonical URL, including legacy index aliases.
for (const hub of ['treatments', 'doctors']) {
  for (const suffix of ['index', 'index.html']) {
    app.get(`/${hub}/${suffix}`, (c) => c.redirect(`/${hub}/`, 301))
  }
}

// 301 Redirect: old .html URLs → clean URLs (prevent 308 chain)
app.get('/directions.html', (c) => c.redirect('/directions', 301))
app.get('/about.html', (c) => c.redirect('/about', 301))
app.get('/jp/about.html', (c) => c.redirect('/jp/about', 301))
app.get('/en/about.html', (c) => c.redirect('/en/about', 301))
app.get('/pricing.html', (c) => c.redirect('/pricing', 301))
app.get('/reservation.html', (c) => c.redirect('/reservation', 301))
app.get('/faq.html', (c) => c.redirect('/faq', 301))
app.get('/floor-guide.html', (c) => c.redirect('/floor-guide', 301))
app.get('/privacy.html', (c) => c.redirect('/privacy', 301))
app.get('/terms.html', (c) => c.redirect('/terms', 301))
app.get('/mission.html', (c) => c.redirect('/mission', 301))
app.get('/index.html', (c) => c.redirect('/', 301))

// ============================================
// GSC "크롤링됨-미색인" 74건 해결 (2026-05-14)
// ============================================
// A) .html 확장자 URL → clean URL 301 리디렉션 (빈 200 응답 문제 해결)
app.get('/cases/index.html', (c) => c.redirect('/cases/', 301))
app.get('/cases/gallery.html', (c) => c.redirect('/cases/', 301))
app.get('/column/index.html', (c) => c.redirect('/column/', 301))
app.get('/video/index.html', (c) => c.redirect('/video/', 301))
app.get('/treatments/prevention.html', (c) => c.redirect('/treatments/prevention', 301))
app.get('/treatments/gum-surgery.html', (c) => c.redirect('/treatments/gum-surgery', 301))
app.get('/treatments/implant.html', (c) => c.redirect('/treatments/implant', 301))
app.get('/treatments/apicoectomy.html', (c) => c.redirect('/treatments/apicoectomy', 301))
app.get('/faq/orthodontics.html', (c) => c.redirect('/faq/orthodontics', 301))
app.get('/area/seosan.html', (c) => c.redirect('/area/seosan', 301))
app.get('/area/daejeon.html', (c) => c.redirect('/area/daejeon', 301))
app.get('/area/hongseong.html', (c) => c.redirect('/area/hongseong', 301))
app.get('/auth/register.html', (c) => c.redirect('/auth/register', 301))
// B) 존재하지 않는 treatments 경로 → 301 리디렉트
app.get('/treatments/front-crown', (c) => c.redirect('/treatments/crown', 301))

// ============================================
// GSC 404 에러 11건 해결 (2026-04-07)
// ============================================
// 1) 이전 사이트 잔재 → 301 리다이렉트
app.get('/tables/treatments/treatments/gum.html', (c) => c.redirect('/pricing', 301))
app.get('/tables/treatments/auth/register.html', (c) => c.redirect('/auth/register', 301))
app.get('/tables/treatments/treatments/index.html', (c) => c.redirect('/pricing', 301))
app.get('/tables/treatments/implant.html', (c) => c.redirect('/pricing', 301))
app.get('/tables/notices', (c) => c.redirect('/notice/', 301))
app.get('/tables/*', (c) => c.redirect('/pricing', 301))

// 2) 존재하지 않는 경로 → 301 리디렉트 (404 해소)
app.get('/treatments/laminate', (c) => c.redirect('/treatments/glownate', 301))  // 라미네이트 → 글로우네이트(BD 자체 진료과)
app.get('/treatments/checkup', (c) => c.redirect('/checkup', 301))               // 검진은 root /checkup으로

// 2-1) GSC '크롤링됨-미색인'에서 확인된 존재하지 않는 treatments 슬러그 → 유사 진료 페이지 301 (v5.8)
//      기존에는 빈 200(soft-404)으로 응답되던 URL들. strictStatic 도입으로 404가 되지만,
//      크롤 시그널을 살리기 위해 의미가 통하는 실제 페이지로 301 통합.
const TREATMENT_SLUG_301: Record<string, string> = {
  'anterior': '/treatments/aesthetic',            // 앞니 심미
  'cost': '/pricing',                             // 비용 → 가격 안내
  'non-insurance': '/pricing',                    // 비급여 → 가격 안내
  'cracked-tooth': '/treatments/root-canal',      // 치아 균열 → 신경치료
  'botulinum': '/treatments/bruxism',             // 보톡스 → 이갈이
  'restoration': '/treatments/resin',             // 수복 → 레진
  'asymmetry': '/treatments/orthodontics',        // 비대칭 → 교정
  'bone-graft': '/treatments/implant-advanced',   // 뼈이식 → 고난도 임플란트
  'children-treatment': '/treatments/pediatric',  // 어린이 진료 → 소아치과
  'periodontics': '/treatments/periodontitis',    // 치주과 → 치주염
  'endodontics': '/treatments/root-canal',        // 보존과 → 신경치료
  'zirconia': '/treatments/crown',                // 지르코니아 → 크라운
  'oral-cancer': '/treatments/oral-medicine',     // 구강암 → 구강내과
  'hygiene': '/treatments/prevention',            // 위생 → 예방치과
  'preventive': '/treatments/prevention',         // 예방 → 예방치과
  'digital-dentistry': '/treatments/implant-navigation', // 디지털 → 네비게이션 임플란트
  'dentures': '/treatments/denture',              // 복수형 → 단수형
  'sealant': '/treatments/prevention',            // 실란트 → 예방치과
  '잇몸치료': '/treatments/gum',
  '교정': '/treatments/orthodontics',
  '소아치과': '/treatments/pediatric',
  '임플란트': '/treatments/implant',
  '구강인사': '/treatments/oral-medicine',        // 구강내과 오타 크롤
}
app.get('/treatments/:slug', async (c, next) => {
  let slug = ''
  try { slug = decodeURIComponent(c.req.param('slug')) } catch { return goneResponse(c, '진료 안내를 찾을 수 없습니다', '/treatments/', '진료 안내 목록') }
  const target = TREATMENT_SLUG_301[slug]
  if (target) return c.redirect(target, 301)
  // 실존 정적 페이지·정적 파일·index 별칭은 통과 (아래 라우트/정적 서빙이 처리)
  if (!slug || slug.includes('.') || slug === 'index' || TREATMENT_SLUGS.has(slug)) return next()
  // 2026-09-21 GSC 404: 존재하지 않는 slug → 유사 slug 301, 없으면 410 Gone
  const near = similarSlug(slug, [...TREATMENT_SLUGS])
  if (near) return c.redirect(`/treatments/${near}`, 301)
  return goneResponse(c, '진료 안내를 찾을 수 없습니다', '/treatments/', '진료 안내 목록')
})

// ============================================
// 천안 진료 특화 URL → /area/cheonan 통합 (2026-05-29 복구)
// ============================================
// 사이트 전체 주제가 천안 치과이므로 천안 진료 특화 페이지를 별도로 두지 않음.
// 모든 천안+진료 키워드는 /area/cheonan 메인 페이지(이미 임플란트·인비절라인·라미네이트 H2 포함)로 통합.
// 이전 1528줄 잘못된 301이 구글에서 천안 임플란트 키워드 증발을 일으켰으므로,
// 메인 페이지(/area/cheonan) 자체를 강력한 천안 허브로 유지하는 것이 최선.
//
// ❌ 슬래시 형식 (빈 200 응답이었던 URL들) → /area/cheonan으로 301
app.get('/area/cheonan/implant', (c) => c.redirect('/area/cheonan', 301))
app.get('/area/cheonan/laminate', (c) => c.redirect('/area/cheonan', 301))
app.get('/area/cheonan/invisalign', (c) => c.redirect('/area/cheonan', 301))
// ❌ 하이픈 형식은 /area/cheonan으로 자연스럽게 301 (의도는 같지만 메인 페이지가 핵심 허브)
app.get('/area/cheonan-implant', (c) => c.redirect('/area/cheonan', 301))
app.get('/area/cheonan-laminate', (c) => c.redirect('/area/cheonan', 301))
app.get('/area/cheonan-invisalign', (c) => c.redirect('/area/cheonan', 301))

// 3) 삭제된 페이지 → 301 리디렉트 (GSC 4xx 오류 해결)
app.get('/bdx/', (c) => c.redirect('/', 301))
app.get('/bdx', (c) => c.redirect('/', 301))
app.get('/bdx/*', (c) => c.redirect('/', 301))
app.get('/local-seo', (c) => c.redirect('/', 301))

// 4) GSC 5xx 22건 해결 — 구 사이트 URL 패턴 (2026-05-03)
// /page/sub1~10, /page/main.html → 구 사이트 서브페이지
app.get('/page/sub1', (c) => c.redirect('/', 301))
app.get('/page/sub2', (c) => c.redirect('/doctors/', 301))
app.get('/page/sub3', (c) => c.redirect('/treatments/', 301))
app.get('/page/sub4', (c) => c.redirect('/directions', 301))
app.get('/page/sub5', (c) => c.redirect('/pricing', 301))
app.get('/page/sub6', (c) => c.redirect('/cases/', 301))
app.get('/page/sub7', (c) => c.redirect('/reservation', 301))
app.get('/page/sub8', (c) => c.redirect('/faq', 301))
app.get('/page/sub10', (c) => c.redirect('/', 301))
app.get('/page/main.html', (c) => c.redirect('/', 301))
app.get('/page/*', (c) => c.redirect('/', 301))
app.get('/main.html', (c) => c.redirect('/', 301))
app.get('/main', (c) => c.redirect('/', 301))
// /bbs/* → 구 게시판 URL
app.get('/bbs/case', (c) => c.redirect('/cases/', 301))
app.get('/bbs/notice', (c) => c.redirect('/notice/', 301))
app.get('/bbs/*', (c) => c.redirect('/', 301))

// v5.8: dist/_redirects 파일이 프로덕션(advanced mode _worker.js)에서 동작하지 않음이 확인되어
// 레거시 리다이렉트 규칙을 워커 라우트로 이식 (GSC 404 165건 중 구 사이트 URL 해소)
// v5.93: /about은 이제 안내 허브 페이지 (구 사이트 회사소개 → /mission 리다이렉트 폐기)
app.get('/about', serveStatic())
app.get('/about/*', (c) => c.redirect('/about', 301))
app.get('/intro', (c) => c.redirect('/mission', 301))
app.get('/intro/*', (c) => c.redirect('/mission', 301))
app.get('/greeting', (c) => c.redirect('/mission', 301))
app.get('/home', (c) => c.redirect('/', 301))
app.get('/home/*', (c) => c.redirect('/', 301))
app.get('/sub', (c) => c.redirect('/', 301))
app.get('/sub/*', (c) => c.redirect('/', 301))
app.get('/sub1', (c) => c.redirect('/', 301))
app.get('/sub2', (c) => c.redirect('/', 301))
app.get('/sub3', (c) => c.redirect('/', 301))
app.get('/sub4', (c) => c.redirect('/', 301))
app.get('/treatment', (c) => c.redirect('/treatments/', 301))
app.get('/treatment/*', (c) => c.redirect('/treatments/', 301))
app.get('/doctor', (c) => c.redirect('/doctors/', 301))
app.get('/doctor/*', (c) => c.redirect('/doctors/', 301))
app.get('/staff', (c) => c.redirect('/doctors/', 301))
app.get('/staff/*', (c) => c.redirect('/doctors/', 301))
app.get('/contact', (c) => c.redirect('/reservation', 301))
app.get('/contact/*', (c) => c.redirect('/reservation', 301))
app.get('/consulting', (c) => c.redirect('/reservation', 301))
app.get('/consult', (c) => c.redirect('/reservation', 301))
app.get('/info', (c) => c.redirect('/', 301))
app.get('/info/*', (c) => c.redirect('/', 301))
app.get('/board', (c) => c.redirect('/notice/', 301))
app.get('/board/*', (c) => c.redirect('/notice/', 301))
app.get('/gallery', (c) => c.redirect('/cases/', 301))
app.get('/gallery/*', (c) => c.redirect('/cases/', 301))
app.get('/view', (c) => c.redirect('/', 301))
app.get('/view/*', (c) => c.redirect('/', 301))
app.get('/location', (c) => c.redirect('/directions', 301))
app.get('/map', (c) => c.redirect('/directions', 301))
app.get('/equipment', (c) => c.redirect('/floor-guide', 301))
app.get('/facility', (c) => c.redirect('/floor-guide', 301))
app.get('/event', (c) => c.redirect('/notice/', 301))
app.get('/event/*', (c) => c.redirect('/notice/', 301))
app.get('/news', (c) => c.redirect('/notice/', 301))
app.get('/news/*', (c) => c.redirect('/notice/', 301))
app.get('/m/*', (c) => c.redirect('/', 301))
app.get('/mobile/*', (c) => c.redirect('/', 301))
app.get('/index.php', (c) => c.redirect('/', 301))
app.get('/index.asp', (c) => c.redirect('/', 301))
app.get('/default.asp', (c) => c.redirect('/', 301))
// /cheonan → /area/cheonan 301 리다이렉트 (천안치과 SEO 키워드 URL)
app.get('/cheonan', (c) => c.redirect('/area/cheonan', 301))
// /asan → /area/asan 301 리다이렉트 (아산치과 SEO 키워드 URL)
app.get('/asan', (c) => c.redirect('/area/asan', 301))
// 쓰레기 URL → 410 Gone (구글에 "영구 삭제됨" 알림)
app.get('/$', (c) => c.text('Gone', 410))
app.get('/&', (c) => c.text('Gone', 410))
// API 크롤링 차단 (404 → 명시적 응답)
app.get('/api/auth/login', (c) => c.json({ error: 'Not a page' }, 404))

// 5) GSC 404 89건 해결 — 존재하지 않는 블로그 글 (2026-05-03)
app.get('/blog/implant-cost-guide-2026', (c) => c.redirect('/blog/', 301))
app.get('/blog/implant-process-step-by-step-guide-2026', (c) => c.redirect('/blog/', 301))
app.get('/blog/implant-post-surgery-care-guide-2026', (c) => c.redirect('/blog/', 301))
app.get('/blog/molar-implant-procedure-pain-recovery-guide', (c) => c.redirect('/blog/', 301))
app.get('/blog/scaling-procedure-guide-2026', (c) => c.redirect('/blog/', 301))
app.get('/blog/wisdom-tooth-extraction-aftercare-guide-2026', (c) => c.redirect('/blog/', 301))
app.get('/blog/wisdom-tooth-extraction-complete-guide', (c) => c.redirect('/blog/', 301))
app.get('/blog/laminate-procedure-guide-sejong-2026', (c) => c.redirect('/blog/', 301))
app.get('/blog/nerve-treatment-process-step-by-step-guide', (c) => c.redirect('/blog/', 301))
app.get('/blog/transparent-orthodontics-treatment-process-guide', (c) => c.redirect('/blog/', 301))
// /cdn-cgi/* → Cloudflare 내부 경로 (404 해소 불가, 무시)

// 게임/인터랙션 통계 API → src/routes/game-api.ts (v5.36 분할)
registerGameApis(app)
// v5.50 컬럼 자동발행 API — 캐치올보다 먼저 등록해야 매칭된다(Hono 는 등록 순서 우선)
registerColumnAutoApi(app)

// ============================================
// 지역 감지 API — 스마트 CTA용 (bd-smart-cta.js)
// Cloudflare가 요청에 붙여주는 cf 객체의 city/region만 읽는다.
// IP·개인정보는 읽지도 저장하지도 않는다. 응답도 캐시하지 않는다(no-store).
// ============================================
app.get('/api/geo', (c) => {
  const cf: any = (c.req.raw as any).cf || {}
  const city = String(cf.city || '').toLowerCase()
  const region = String(cf.region || '').toLowerCase()
  const regionCode = String(cf.regionCode || '').toUpperCase()

  let area: 'cheonan' | 'asan' | null = null
  if (city.includes('cheonan')) area = 'cheonan'
  else if (city.includes('asan')) area = 'asan'

  // 천안·아산 또는 충남(Chungcheongnam-do, KR-44) 전역이면 local
  const local = !!area || region.includes('chungcheongnam') || regionCode === '44'

  return c.json(
    { local, area },
    200,
    { 'Cache-Control': 'no-store' }
  )
})

// API health check
app.get('/api/health', (c) => {
  return c.json({ 
    status: 'ok',
    message: '서울비디치과 API 서버 정상 작동 중',
    timestamp: new Date().toISOString()
  })
})

// Google Reviews API Proxy (CORS 우회)
// Google Reviews API 제거됨 (의료법 준수 — 사이트 내 환자 후기 직접 게재 불가)
// 네이버/구글 리뷰 확인은 외부 링크로 대체

// ============================================
// RSS/Atom 피드 (GEO 체크리스트 항목 4 — 빠른 인덱싱)
// ============================================
// v5.53: /rss.xml 404 제거 — 관행적 경로를 정식 피드로 301
app.get('/rss.xml', (c) => c.redirect('/feed.xml', 301))

app.get('/feed.xml', async (c) => {
  const r2 = c.env.R2
  const columns: any[] = r2 ? (await getColumns(r2)).filter((col: any) => col.status === 'published') : []
  columns.sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
  const items = columns.slice(0, 20).map((col: any) => {
    const excerpt = htmlText(col.content).slice(0, 300)
    const cdata = (value: string) => value.replace(/\]\]>/g, ']]]]><![CDATA[>')
    const url = attrEsc(`https://bdbddc.com/column/${colSlug(col)}`)
    const date = new Date(col.createdAt || Date.now()).toUTCString()
    return `    <item>
      <title><![CDATA[${cdata(col.title || '')}]]></title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description><![CDATA[${cdata(excerpt)}]]></description>
      <author>${attrEsc(col.doctorName || '서울비디치과')}</author>
      <category>${attrEsc(col.category || '진료 이야기')}</category>
      <pubDate>${date}</pubDate>
    </item>`
  }).join('\n')
  
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>서울비디치과 원장 칼럼</title>
    <link>https://bdbddc.com/column/</link>
    <description>서울비디치과 원장님들이 전하는 진료 철학과 치과 이야기</description>
    <language>ko</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="https://bdbddc.com/feed.xml" rel="self" type="application/rss+xml"/>
    <image>
      <url>https://bdbddc.com/images/og-image-v2.jpg?v=sq1</url>
      <title>서울비디치과</title>
      <link>https://bdbddc.com/</link>
    </image>
${items}
  </channel>
</rss>`
  return c.body(xml, 200, {
    'Content-Type': 'application/rss+xml; charset=utf-8',
    'Cache-Control': 'public, max-age=3600',
  })
})

// ============================================
// 동적 사이트맵: 컬럼 개별 URL (R2 실시간)
// ============================================
function sitemapLastmod(value: unknown): string {
  if (typeof value !== 'string') return ''
  const date = value.slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date))
    ? `<lastmod>${date}</lastmod>` : ''
}

app.get('/sitemap-columns.xml', async (c) => {
  const r2 = c.env.R2
  let columns: any[] = []
  let jpSlugs = new Set<string>()
  if (r2) {
    const all = await getColumns(r2)
    columns = all.filter((col: any) => col.status === 'published')
      .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    jpSlugs = await getJpColSlugs(r2)
  }
  // hreflang 페어 (일어판 존재 시 국문·일어 양쪽 URL에 부착)
  const hreflang = (slug: string) => `
    <xhtml:link rel="alternate" hreflang="ko" href="https://bdbddc.com/column/${slug}"/>
    <xhtml:link rel="alternate" hreflang="ja" href="https://bdbddc.com/jp/column/${slug}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://bdbddc.com/column/${slug}"/>`
  const urls = columns.map((col: any) => {
    const lastmod = sitemapLastmod(col.updatedAt || col.createdAt)
    const slug = colSlug(col)
    const hasJp = !!col.slug && jpSlugs.has(col.slug)
    return `  <url>
    <loc>https://bdbddc.com/column/${slug}</loc>${hasJp ? hreflang(slug) : ''}
    ${lastmod}
    <changefreq>monthly</changefreq>
    <priority>0.80</priority>
  </url>${hasJp ? `
  <url>
    <loc>https://bdbddc.com/jp/column/${slug}</loc>${hreflang(slug)}
    ${lastmod}
    <changefreq>monthly</changefreq>
    <priority>0.70</priority>
  </url>` : ''}`
  }).join('\n')
  const jpCount = columns.filter((col: any) => col.slug && jpSlugs.has(col.slug)).length
  // 컬럼 목록 페이지도 포함 (국문 + 일어)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <!-- 서울비디치과 원장 컬럼 동적 사이트맵 (R2 실시간) -->
  <!-- 총 ${columns.length}개 컬럼 (일어판 ${jpCount}편) + 목록 페이지 -->
  <url>
    <loc>https://bdbddc.com/column/</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://bdbddc.com/column/"/>
    <xhtml:link rel="alternate" hreflang="ja" href="https://bdbddc.com/jp/column/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://bdbddc.com/column/"/>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>
  <url>
    <loc>https://bdbddc.com/jp/column/</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://bdbddc.com/column/"/>
    <xhtml:link rel="alternate" hreflang="ja" href="https://bdbddc.com/jp/column/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://bdbddc.com/column/"/>
    <changefreq>daily</changefreq>
    <priority>0.75</priority>
  </url>
${urls}
</urlset>`
  // c.text()는 Content-Type을 text/plain으로 강제 덮어쓰므로 c.body() 사용
  return c.body(xml, 200, {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=3600'
  })
})

// ============================================
// 동적 사이트맵: 케이스(Before/After) 개별 URL (R2 실시간)
// ============================================
app.get('/sitemap-cases.xml', async (c) => {
  const r2 = c.env.R2
  let cases: any[] = []
  if (r2) {
    const all = await getCases(r2)
    cases = all.filter((cs: any) => cs.status === 'published')
      .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
  }
  const urls = cases.map((cs: any) => {
    const lastmod = sitemapLastmod(cs.updatedAt || cs.createdAt)
    return `  <url>
    <loc>https://bdbddc.com/cases/${caseSlug(cs)}</loc>
    ${lastmod}
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>`
  }).join('\n')
  // 갤러리 목록 페이지도 포함
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- 서울비디치과 Before/After 동적 사이트맵 (R2 실시간) -->
  <!-- 총 ${cases.length}개 케이스 + 갤러리 페이지 -->
  <url>
    <loc>https://bdbddc.com/cases/</loc>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>
${urls}
</urlset>`
  // c.text()는 Content-Type을 text/plain으로 강제 덮어쓰므로 c.body() 사용
  return c.body(xml, 200, {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=3600'
  })
})

// security.txt (GEO + Cloudflare 보안 권고)
app.get('/.well-known/security.txt', (c) => {
  c.header('Content-Type', 'text/plain; charset=utf-8')
  return c.text(`Contact: mailto:sodanstjrwns@gmail.com
Contact: tel:+82-41-415-2892
Expires: 2027-05-04T00:00:00.000Z
Preferred-Languages: ko, en
Canonical: https://bdbddc.com/.well-known/security.txt
Policy: https://bdbddc.com/privacy
`)
})

// 인블로그 RSS 프록시 API (CORS 우회)
app.get('/api/inblog-rss', async (c) => {
  try {
    const response = await fetch('https://inblog.ai/bdbddc/rss')
    const xmlText = await response.text()
    
    c.header('Cache-Control', 'public, max-age=600')
    c.header('Content-Type', 'application/xml; charset=utf-8')
    c.header('Access-Control-Allow-Origin', '*')
    
    return c.text(xmlText)
  } catch (error) {
    return c.text('<?xml version="1.0"?><rss version="2.0"><channel></channel></rss>', 500)
  }
})

// 유튜브 영상 캐시 JSON 제공 (빌드 시 생성됨)
// 정적 파일: /data/youtube-cache.json (public/data/youtube-cache.json)
app.use('/data/*', strictStatic())

// ============================================
// GPT 챗봇 API — 통합 핸들러는 아래 BD_SYSTEM_PROMPT 블록에서 처리
// (중복 라우트 제거 — chatbot.js의 {messages} 형태와 호환)
// ============================================

// ============================================
// 공통 SSR 헤더 + 모바일 네비게이션 HTML
// ============================================
function ssrHeader(): string {
  return `<header class="site-header" id="siteHeader">
<div class="header-container">
<div class="header-brand"><a href="/" class="site-logo" aria-label="서울비디치과 홈"><span class="logo-icon">🦷</span><span class="logo-text">서울비디치과</span></a><div class="clinic-status open" aria-live="polite"><span class="status-dot"></span><span class="status-text">진료중</span><span class="status-time"></span></div></div>
<nav class="main-nav" id="mainNav" aria-label="메인 네비게이션">
<ul>
<li class="nav-item has-dropdown"><a href="/treatments/">진료</a>
<div class="mega-dropdown"><div class="mega-dropdown-grid">
<div class="mega-dropdown-section"><strong class="section-heading">전문센터</strong><ul>
<li><a href="/treatments/glownate">✨ 글로우네이트</a></li>
<li><a href="/treatments/implant">임플란트 <span class="badge">6개 수술실</span></a></li>
<li><a href="/treatments/implant-revision" style="color:#6B4226;font-weight:700;">임플란트 재수술</a></li>
<li><a href="/treatments/implant-hybrid" style="color:#6B4226;font-weight:700;">하이브리드 풀아치 임플란트(올온X)</a></li>
<li><a href="/treatments/implant-sedation" style="color:#6B4226;font-weight:700;">의식하진정 임플란트</a></li>
<li><a href="/treatments/invisalign">인비절라인 <span class="badge">다이아몬드</span></a></li>
<li><a href="/treatments/orthodontics">치아교정 <span class="badge">장치교정</span></a></li>
<li><a href="/treatments/orthodontic-retreatment" style="color:#6B4226;font-weight:700;">재교정</a></li>
<li><a href="/treatments/pediatric">소아치과 <span class="badge">전문의 3인</span></a></li>
<li><a href="/treatments/whitening" style="color:#0369a1;font-weight:600;">치아미백 <span class="badge">전문센터</span></a></li>
</ul></div>
<div class="mega-dropdown-section"><strong class="section-heading">일반/보존 진료</strong><ul>
<li><a href="/treatments/cavity">충치치료</a></li>
<li><a href="/treatments/resin">레진치료</a></li>
<li><a href="/treatments/aesthetic">심미레진</a></li>
<li><a href="/treatments/crown">크라운</a></li>
<li><a href="/treatments/inlay">인레이/온레이</a></li>
<li><a href="/treatments/root-canal">신경치료</a></li>
</ul></div>
<div class="mega-dropdown-section"><strong class="section-heading">구강내과/외과</strong><ul>
<li><a href="/treatments/oral-medicine" style="color:#6B4226;font-weight:600;">구강내과 <span class="badge">전문의</span></a></li>
<li><a href="/treatments/tmj">턱관절장애</a></li>
<li><a href="/treatments/bruxism">이갈이/이악물기</a></li>
<li><a href="/treatments/scaling">스케일링</a></li>
<li><a href="/treatments/gum">잇몸치료</a></li>
<li><a href="/treatments/wisdom-tooth">사랑니 발치</a></li>
</ul></div>
</div></div></li>
<li class="nav-item has-dropdown"><a href="/doctors/">의료진</a>
<ul class="simple-dropdown">
<li><a href="/doctors/">전체 의료진 <span class="badge">14인</span></a></li>
<li><a href="/doctors/orthodontics"><i class="fas fa-teeth"></i> 교정과 전문의</a></li>
<li><a href="/doctors/pediatric"><i class="fas fa-baby"></i> 소아치과 전문의</a></li>
<li><a href="/doctors/conservative"><i class="fas fa-tooth"></i> 보존과 전문의</a></li>
<li><a href="/doctors/oral-medicine" style="color:#2563eb;font-weight:600;"><i class="fas fa-stethoscope"></i> 구강내과 전문의</a></li>
<li><a href="/doctors/integrated-dentistry"><i class="fas fa-user-md"></i> 통합치의학과 전문의</a></li>
</ul></li>
<li class="nav-item"><a href="/mission">비디미션</a></li>
<li class="nav-item has-dropdown"><a href="/cases/">콘텐츠</a>
<ul class="simple-dropdown">
<li><a href="/cases/" style="color:#6B4226;font-weight:600;">🔥 비포/애프터</a></li>
<li><a href="/symptom-checker" style="color:#EC4899;font-weight:600;">🩺 AI 증상체커</a></li>
<li><a href="/blog/"><i class="fas fa-blog"></i> 블로그</a></li>
<li><a href="/video/"><i class="fab fa-youtube"></i> 영상</a></li>
<li><a href="/encyclopedia/"><i class="fas fa-book-medical"></i> 치과 백과사전</a></li>
<li><a href="/column/"><i class="fas fa-pen-nib"></i> 원장 컬럼</a></li>
</ul></li>
<li class="nav-item has-dropdown"><a href="/about">안내</a>
<ul class="simple-dropdown">
<li><a href="/pricing" class="nav-highlight">💰 비용 안내</a></li>
<li><a href="/floor-guide">비디치과 둘러보기</a></li>
<li><a href="/directions">오시는 길</a></li>
<li><a href="/faq">자주 묻는 질문</a></li>
<li><a href="/notice/"><i class="fas fa-bullhorn"></i> 공지사항</a></li>
<li><a href="/careers"><i class="fas fa-user-tie"></i> 상시채용</a></li>
</ul></li>
<li class="nav-item has-dropdown"><a href="/games" style="color:#EC4899;font-weight:700;">🎮 플레이</a>
<ul class="simple-dropdown">
<li><a href="/flight"><i class="fas fa-rocket"></i> 치석 플라이트</a></li>
<li><a href="/run"><i class="fas fa-running"></i> 투쓰런</a></li>
<li><a href="/checkup"><i class="fas fa-dna"></i> 치BTI</a></li>
<li><a href="/games"><i class="fas fa-th"></i> 전체 게임</a></li>
</ul></li>
</ul>
</nav>
<div class="header-actions">
<a href="tel:0414152892" class="header-phone" aria-label="전화 문의"><i class="fas fa-phone"></i></a>
<div class="auth-buttons"><a href="/auth/login" class="btn-auth btn-login"><i class="fas fa-sign-in-alt"></i> 로그인</a><a href="/auth/register" class="btn-auth btn-register"><i class="fas fa-user-plus"></i> 회원가입</a></div>
<a href="/reservation" class="btn-reserve"><i class="fas fa-calendar-check"></i> 예약하기</a>
<button class="mobile-menu-btn" id="mobileMenuBtn" aria-label="메뉴 열기"><span></span><span></span><span></span></button>
</div>
</div>
</header>
<div class="header-spacer"></div>`;
}

function ssrMobileNav(): string {
  return `<nav class="mobile-nav" id="mobileNav" aria-label="모바일 메뉴">
<div class="mobile-nav-header">
<span class="logo-icon">🦷</span>
<button class="mobile-nav-close" id="mobileNavClose" aria-label="메뉴 닫기"><i class="fas fa-times"></i></button>
</div>
<ul class="mobile-nav-menu">
<li class="mobile-nav-item has-submenu">
<a href="javascript:void(0)" class="mobile-nav-submenu-toggle" role="button" aria-expanded="false">
<i class="fas fa-tooth"></i> 진료 <i class="fas fa-chevron-down toggle-icon"></i></a>
<ul class="mobile-nav-submenu">
<li><a href="/treatments/">전체 진료</a></li>
<li class="submenu-divider">전문센터</li>
<li><a href="/treatments/glownate" style="color:#6B4226;font-weight:600;">✨ 글로우네이트</a></li>
<li><a href="/treatments/implant">임플란트센터</a></li>
<li><a href="/treatments/implant-revision" style="color:#6B4226;font-weight:700;">임플란트 재수술</a></li>
<li><a href="/treatments/implant-hybrid" style="color:#6B4226;font-weight:700;">하이브리드 풀아치 임플란트(올온X)</a></li>
<li><a href="/treatments/implant-sedation" style="color:#6B4226;font-weight:700;">의식하진정 임플란트</a></li>
<li><a href="/treatments/invisalign">인비절라인</a></li>
<li><a href="/treatments/orthodontics">치아교정</a></li>
<li><a href="/treatments/orthodontic-retreatment" style="color:#6B4226;font-weight:700;">재교정</a></li>
<li><a href="/treatments/pediatric">소아치과</a></li>
<li><a href="/treatments/whitening" style="color:#0369a1;font-weight:600;">치아미백 전문센터</a></li>
<li class="submenu-divider">일반 진료</li>
<li><a href="/treatments/cavity">충치치료</a></li>
<li><a href="/treatments/resin">레진치료</a></li>
<li><a href="/treatments/aesthetic">심미레진</a></li>
<li><a href="/treatments/oral-medicine" style="color:#6B4226;font-weight:600;">구강내과 <span class="badge">전문의</span></a></li>
<li><a href="/treatments/tmj">턱관절장애</a></li>
<li><a href="/treatments/bruxism">이갈이/이악물기</a></li>
<li><a href="/treatments/scaling">스케일링</a></li>
<li><a href="/treatments/gum">잇몸치료</a></li>
</ul>
</li>
<li class="mobile-nav-item has-submenu">
<a href="javascript:void(0)" class="mobile-nav-submenu-toggle" role="button" aria-expanded="false">
<i class="fas fa-user-md"></i> 의료진 <i class="fas fa-chevron-down toggle-icon"></i></a>
<ul class="mobile-nav-submenu">
<li><a href="/doctors/">전체 의료진</a></li>
<li class="submenu-divider">전문과별 소개</li>
<li><a href="/doctors/orthodontics"><i class="fas fa-teeth"></i> 교정과 전문의</a></li>
<li><a href="/doctors/pediatric"><i class="fas fa-baby"></i> 소아치과 전문의</a></li>
<li><a href="/doctors/conservative"><i class="fas fa-tooth"></i> 보존과 전문의</a></li>
<li><a href="/doctors/oral-medicine" style="color:#2563eb;font-weight:600;"><i class="fas fa-stethoscope"></i> 구강내과 전문의</a></li>
<li><a href="/doctors/integrated-dentistry"><i class="fas fa-user-md"></i> 통합치의학과 전문의</a></li>
</ul>
</li>
<li><a href="/mission"><i class="fas fa-heart"></i> 비디미션</a></li>
<li class="mobile-nav-item has-submenu">
<a href="javascript:void(0)" class="mobile-nav-submenu-toggle" role="button" aria-expanded="false">
<i class="fas fa-newspaper"></i> 콘텐츠 <i class="fas fa-chevron-down toggle-icon"></i></a>
<ul class="mobile-nav-submenu">
<li><a href="/cases/" style="color:#6B4226;font-weight:600;">🔥 비포/애프터</a></li>
<li><a href="/symptom-checker" style="color:#EC4899;font-weight:600;">🩺 AI 증상체커</a></li>
<li><a href="/blog/"><i class="fas fa-blog"></i> 블로그</a></li>
<li><a href="/video/"><i class="fab fa-youtube"></i> 영상</a></li>
<li><a href="/encyclopedia/"><i class="fas fa-book-medical"></i> 치과 백과사전</a></li>
<li><a href="/column/"><i class="fas fa-pen-nib"></i> 원장 컬럼</a></li>
</ul>
</li>
<li class="mobile-nav-item has-submenu">
<a href="javascript:void(0)" class="mobile-nav-submenu-toggle" role="button" aria-expanded="false">
<i class="fas fa-hospital"></i> 안내 <i class="fas fa-chevron-down toggle-icon"></i></a>
<ul class="mobile-nav-submenu">
<li><a href="/pricing">💰 비용 안내</a></li>
<li><a href="/floor-guide">비디치과 둘러보기</a></li>
<li><a href="/directions">오시는 길</a></li>
<li><a href="/faq">자주 묻는 질문</a></li>
<li><a href="/notice/"><i class="fas fa-bullhorn"></i> 공지사항</a></li>
<li><a href="/careers"><i class="fas fa-user-tie"></i> 상시채용</a></li>
</ul>
</li>
<li class="mobile-nav-item has-submenu">
<a href="javascript:void(0)" class="mobile-nav-submenu-toggle" role="button" aria-expanded="false" style="color:#EC4899;font-weight:700;">
🎮 플레이 <i class="fas fa-chevron-down toggle-icon"></i></a>
<ul class="mobile-nav-submenu">
<li><a href="/flight"><i class="fas fa-rocket"></i> 치석 플라이트</a></li>
<li><a href="/run"><i class="fas fa-running"></i> 투쓰런</a></li>
<li><a href="/checkup"><i class="fas fa-dna"></i> 치BTI</a></li>
<li><a href="/games"><i class="fas fa-th"></i> 전체 게임</a></li>
</ul>
</li>
<li><a href="/reservation" class="highlight"><i class="fas fa-calendar-check"></i> 예약하기</a></li>
</ul>
<div class="mobile-auth-buttons">
<a href="/auth/login" class="btn-auth"><i class="fas fa-sign-in-alt"></i> 로그인</a>
<a href="/auth/register" class="btn-auth"><i class="fas fa-user-plus"></i> 회원가입</a>
</div>
<div class="mobile-nav-footer">
<p class="mobile-nav-hours"><i class="fas fa-clock"></i> 365일 진료 | 평일 야간진료</p>
<div class="mobile-nav-quick-btns">
<a href="/pricing" class="btn btn-secondary btn-lg"><i class="fas fa-won-sign"></i> 비용 안내</a>
<a href="tel:041-415-2892" class="btn btn-primary btn-lg"><i class="fas fa-phone"></i> 전화 예약</a>
</div>
</div>
</nav>
<div class="mobile-nav-overlay" id="mobileNavOverlay"></div>`;
}

// ============================================
// 인블로그 프록시 HTML 정리 함수
// ============================================
// ============================================
// ★ v5.68 블로그 글 목록 — 단일 소스 (2026-08-07)
//   /blog/* 는 인블로그 프록시라 우리 레포에 글 목록이 없다.
//   그래서 사이트맵에도 없고, 인덱스 HTML 에도 글 링크가 0개였다(크롤러가 글을 못 찾음).
//   → 인블로그 sitemap.xml 하나를 원본으로 삼아 두 곳이 같은 데이터를 쓰게 한다.
//     ① /sitemap-blog.xml       ② /blog/ 인덱스의 크롤 가능한 링크 목록
//   글이 늘어도 자동 반영된다. 슬러그를 코드에 박지 않는다.
// ============================================
type BlogPost = { slug: string; loc: string; lastmod: string }

async function fetchBlogPosts(): Promise<BlogPost[]> {
  const out: BlogPost[] = []
  try {
    const res = await fetch('https://bdbddc.inblog.ai/sitemap.xml', {
      headers: { 'Host': 'bdbddc.inblog.ai' }
    })
    if (!res.ok) return out
    const xml = await res.text()
    const re = /<url>\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]+)<\/lastmod>)?/g
    const seen = new Set<string>()
    let m: RegExpExecArray | null
    while ((m = re.exec(xml)) !== null) {
      let loc = m[1].trim().replace('https://bdbddc.inblog.ai', 'https://bdbddc.com')
      const sourceDate = (m[2] || '').trim().slice(0, 10)
      const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(sourceDate) && Number.isFinite(Date.parse(sourceDate)) ? sourceDate : ''
      if (!loc.startsWith('https://bdbddc.com/blog')) continue
      // 색인 대상 아닌 경로 (우리가 301 로 죽인 것들)
      if (loc.includes('/blog/category/') || loc.includes('/blog/author/')) continue
      // 인블로그가 뱉는 깨진 퍼센트 인코딩 쓰레기 URL
      if (loc.includes('%25%25') || loc.includes('%25%2')) continue
      const slug = loc.slice('https://bdbddc.com/blog'.length).replace(/^\/+|\/+$/g, '')
      if (!slug) continue          // 인덱스 자신
      if (seen.has(slug)) continue
      seen.add(slug)
      out.push({ slug, loc: `https://bdbddc.com/blog/${slug}`, lastmod })
    }
  } catch {
    // 인블로그 장애 시 빈 배열 — 호출부가 빈 목록을 감안해서 처리한다
  }
  return out
}

// /blog/ 인덱스에 크롤 가능한 글 링크 목록을 주입한다.
//   인블로그 인덱스는 클라이언트 렌더링이라 HTML 에 글 링크가 0개다 → 크롤러가 글을 못 찾는다.
//   화면상 중복 노출을 피하려고 <nav> 를 시각적으로 감추되, DOM 에는 실재하게 둔다.
//   (display:none 이 아니라 clip 방식 — 구글은 display:none 링크의 가중치를 낮춘다)
async function injectBlogIndexLinks(html: string): Promise<string> {
  if (html.includes('bd-blog-archive')) return html
  const posts = await fetchBlogPosts()
  if (posts.length === 0) return html

  const items = posts.map(p => {
    let label = p.slug
    try { label = decodeURIComponent(p.slug) } catch {}
    label = label.replace(/-/g, ' ').replace(/\s+/g, ' ').trim()
    return `<li><a href="/blog/${p.slug}">${label}</a></li>`
  }).join('')

  const nav = `<nav id="bd-blog-archive" aria-label="블로그 전체 글 목록"
 style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">
<h2>서울비디치과 블로그 전체 글 (${posts.length})</h2>
<ul>${items}</ul>
</nav>`

  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, nav + '</body>')
  return html + nav
}

// 인블로그 본문이 아직 가리키는 지워진 글 주소(2026-12-06 크롤에서 404 또는 /blog/ 로 301)
const DEAD_BLOG_SLUGS = new Set([
  'allergy-dry-mouth-pain-gongju-2026', 'allergy-dry-mouth-pain-side-effects-boryeong', 'choosing-good-dental-clinic-cheongju-2026',
  'dental-braces-cost-guide-2026', 'dental-cavity-treatment-process-guide', 'front-tooth-implant-process-daejeon-2026',
  'implant-cost-guide-2026', 'implant-insurance-pain-seosan-2026', 'implant-lifespan-maintenance-guide-2026',
  'implant-post-surgery-care-guide-2026', 'implant-process-step-by-step-guide-2026', 'nerve-treatment-process-step-by-step-guide',
  'orthodontic-pain-fear-eumseong-2026', 'root-canal-treatment-process-guide-2026', 'seasonal-mouth-ulcer-pain-recovery-nonsan',
  'tooth-pain-treatment-side-effects-cheonan-2026', 'toothache-pain-side-effects-asan-2026', 'wisdom-tooth-extraction-aftercare-guide-2026',
  'wisdom-tooth-extraction-complete-guide', 'wisdom-tooth-swelling-recovery-jincheon-2026',
])

function cleanInblogHtml(html: string, reqPath?: string): string {
  html = rewriteInblogCopy(html)
  // Technical author archives repeat the same clinic listing; individual posts remain indexable.
  if (reqPath?.startsWith('/blog/author/')) {
    html = html.replace(/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/gi, '')
    html = html.replace('</head>', '<meta name="robots" content="noindex,follow"></head>')
  }

  // 0) 2026-12-06 서치어드바이저: 인블로그 본문 이미지 중 alt 가 비었거나 없는 것에 글 제목 기반 alt 를 채운다.
  //    (원본은 인블로그 편집기에 있어 여기서 보정 — 이미 alt 가 있는 이미지는 그대로)
  {
    const tm = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) || html.match(/<title>([^<]+)<\/title>/i)
    const baseAlt = (tm ? tm[1] : '서울비디치과 블로그').replace(/\s+\|\s*서울비디치과\s*$/, '').replace(/\s+-\s+[^-]*$/, '').replace(/"/g, '&quot;').trim()
    let n = 0
    html = html.replace(/<img\b[^>]*>/gi, (tag) => {
      if (/\balt\s*=\s*"[^"]*[^"\s][^"]*"/i.test(tag) || /\balt\s*=\s*'[^']*[^'\s][^']*'/i.test(tag)) return tag
      n++
      const alt = `${baseAlt} 사진 ${n}`
      if (/\balt\s*=\s*("|')\s*\1/i.test(tag)) return tag.replace(/\balt\s*=\s*("|')\s*\1/i, `alt="${alt}"`)
      return tag.replace(/^<img\b/i, `<img alt="${alt}"`)
    })
  }

  // 1) 인블로그 내부 링크를 /blog로 변환
  html = html.replace(/href="\/(?!blog)/g, 'href="/blog/')
  html = html.replace(/href="https:\/\/bdbddc\.inblog\.ai\//g, 'href="/blog/')
  
  // 1-b) 2026-12-06 서치어드바이저: 인블로그 본문 속 지워진 글(404·목록으로 301)과 /blog/stepN.jpg 같은
  //      파일 주소를 가리키는 링크는 글자만 남기고 링크를 벗긴다(원본 본문은 인블로그에 있음).
  html = html.replace(/<a\b[^>]*href="\/blog\/([^"#?]+)"[^>]*>([\s\S]*?)<\/a>/gi, (tag, slug, inner) =>
    (DEAD_BLOG_SLUGS.has(slug.replace(/\/$/, '')) || /\.(?:jpe?g|png|gif|webp)$/i.test(slug)) ? inner : tag)

  // 2) 카테고리 태그 바 HTML 통째로 제거 (See All + 수백개 키워드 링크)
  // 컨테이너: <div class="flex flex-row justify-start flex-wrap ... cursor-pointer ...">...(a태그들)...</div>
  html = html.replace(/<div[^>]*class="[^"]*flex-row[^"]*justify-start[^"]*flex-wrap[^"]*cursor-pointer[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')

  // 3) 각 글 하단의 카테고리 태그 링크들 제거 (개별 포스트 페이지에도 키워드 뿌림)
  //    패턴: <a href="/blog/category/...">키워드</a> 반복
  html = html.replace(/<a[^>]*href="[^"]*\/blog\/category\/[^"]*"[^>]*>[^<]*<\/a>/gi, '')

  // 4) CSS 백업 — 만약 HTML 제거가 안 되는 구조 변경 시 CSS로도 숨기기
  const inblogCustomCSS = `<style data-bd-custom>
/* 카테고리 키워드 태그 바 숨기기 (See All + 수백개 키워드) — CSS 백업 */
div[class*="flex-row"][class*="justify-start"][class*="flex-wrap"][class*="cursor-pointer"][class*="items-baseline"] {
  display: none !important;
}
/* 개별 글 하단 카테고리 태그 */
a[href*="/blog/category/"] {
  display: none !important;
}
/* 이메일 구독 폼 숨기기 — 서울비디치과 자체 예약 사용 */
form:has(input[placeholder="Email"]) { display: none !important; }
/* 배너 영역 높이 조절 */
.BANNER { min-height: 300px !important; }
.BANNER .w-full.max-w-6xl { padding-top: 2rem !important; padding-bottom: 2rem !important; }

/* BD-RENEW blog — 2026-11 리뉴얼 결 (인블로그 마크업 위에 얹는 얇은 층) */
html body, html body *:not(i):not([class*="fa-"]):not(code):not(pre) { font-family: 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, sans-serif !important; }
html body { color: #17110C !important; background: #fff !important; word-break: keep-all; }
form:has(input[type="email"]), form:has(input[placeholder*="email" i]) { display: none !important; }
body > div nav.sticky, nav.sticky { background: rgba(255,255,255,.92) !important; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-bottom: 1px solid rgba(23,17,12,.1); }
nav.sticky a, nav.sticky span { font-weight: 700 !important; letter-spacing: -.02em; }
nav.sticky a[class*="bg-"], nav.sticky button[class*="bg-black"] { background: #17110C !important; color: #fff !important; border-radius: 999px !important; padding-inline: 18px !important; }
main h1 { font-weight: 800 !important; letter-spacing: -.045em !important; line-height: 1.12 !important; color: #17110C !important; }
main h1.text-3xl { font-size: clamp(2.4rem, 6.4vw, 5rem) !important; line-height: 1.04 !important; }
main h2, main h3 { font-weight: 800 !important; letter-spacing: -.035em !important; color: #17110C !important; }
main img { border-radius: 22px !important; }
main a:hover h2 { color: #8C6A3A !important; }
main p { color: #3B2E20; }
main time, main [class*="text-zinc-500"], main [class*="text-gray-500"] { font-family: 'DM Mono', ui-monospace, monospace !important; letter-spacing: .06em; text-transform: uppercase; font-size: .72rem !important; color: #8C6A3A !important; }
main blockquote { border-left: 0 !important; background: #FAF6EF !important; border-radius: 20px !important; padding: 22px 24px !important; }
main table { border-top: 1px solid #17110C !important; }
main th, main td { border-color: rgba(23,17,12,.12) !important; }
main hr { border-color: rgba(23,17,12,.14) !important; }
.bd-blog-back { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px clamp(16px,4vw,40px); background: #17110C; color: #F3EADB; font-size: .82rem; font-weight: 600; letter-spacing: -.01em; }
.bd-blog-back a { color: #F3EADB !important; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
.bd-blog-back a.r { background: #C8A97E; color: #17110C !important; border-radius: 999px; padding: 7px 14px; font-weight: 700; }
</style><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap" media="print" onload="this.media='all'">`
  // 5) AEO 메타 태그 + 스키마 주입 (블로그 SEO/AEO 보강)
  const blogAEOMeta = `
  <meta name="ai-summary" content="서울비디치과의 치과 치료·관리 정보 — 임플란트, 인비절라인, 글로우네이트, 소아치과와 구강건강을 위한 일반 정보를 안내합니다.">
  <meta name="abstract" content="서울비디치과 공식 블로그 — 치과 치료 정보, 구강건강 가이드, 전문의 칼럼.">
  <meta name="subject" content="치과 블로그, 임플란트 정보, 인비절라인, 구강건강, 서울비디치과">
  `
  const blogSchema = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Blog",
  "name": "서울비디치과 블로그",
  "description": "서울비디치과의 치과 치료·관리 정보와 구강건강 안내",
  "url": "https://bdbddc.com/blog/",
  "publisher": {
    "@type": "Dentist",
    "name": "서울비디치과",
    "url": "https://bdbddc.com",
    "logo": { "@type": "ImageObject", "url": "https://bdbddc.com/images/og-image-v2.jpg?v=sq1" }
  },
  "inLanguage": "ko"
}
</script>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "홈", "item": "https://bdbddc.com" },
    { "@type": "ListItem", "position": 2, "name": "블로그", "item": "https://bdbddc.com/blog/" }
  ]
}
</script>`

  // ★ v5.67 트래킹 태그 주입 (2026-08-07)
  //   /blog/* 는 인블로그(bdbddc.inblog.ai) 프록시라서 우리 빌드 산출물이 서빙되지 않는다.
  //   그래서 GA4 · GTM · Clarity · Meta Pixel · Amplitude 가 전부 빠져 있었다.
  //   (GSC/GA4 "태그되지 않음" 판정의 남은 절반)
  //   → 프록시 응답을 가공하는 이 지점에서 공통 파셜을 넣는다.
  //     태그 정의는 src/lib/layout.ts 의 TRACKING_HEAD 하나뿐이므로 개별 관리 안 함.
  //   멱등: 인블로그가 나중에 같은 태그를 심어도 중복되지 않도록 GTM ID 유무로 판별.
  const blogTracking = html.includes('GTM-KKVMVZHK')
    ? (html.includes('bd-conversions.js') ? '' : '<script src="/static/bd-conversions.js?v=20261216a" defer></script>')
    : TRACKING_HEAD

  html = html.replace('</head>', blogTracking + blogAEOMeta + blogSchema + inblogCustomCSS + '</head>')
  // 리뉴얼(2026-11): 블로그에서 병원 사이트로 돌아가는 띠 (인블로그 화면에는 사이트 메뉴가 없다)
  // 인블로그는 화면을 다시 그리면서 body 안에 끼운 요소를 지우므로, 그린 뒤에 붙이고 지워지면 다시 붙인다.
  html = html.replace('</head>', `<script>(function(){function put(){if(document.querySelector('.bd-blog-back')||!document.body)return;var d=document.createElement('div');d.className='bd-blog-back';d.innerHTML='<a href="/">\u2190 서울비디치과 홈</a><a class="r" href="/reservation">상담 예약</a>';document.body.insertBefore(d,document.body.firstChild)}addEventListener('load',function(){setTimeout(put,600);setTimeout(put,2500)})})()</script></head>`)

  // 언어 변경 버튼 (사이트 공통)
  if (!html.includes('lang-switcher.js')) {
    html = html.replace('</body>', '<script src="/js/lang-switcher.js" defer></script>\n</body>')
  }

  // Related treatment links help readers move from a specific question to care information.
  // The implant-cost article keeps its own URL/title and places its existing link near the heading.
  let isImplantCostPost = false
  try { isImplantCostPost = decodeURIComponent(reqPath || '').replace(/\/$/, '') === '/blog/천안임플란트' } catch {}
  const isAsanOrthodonticsPost = (reqPath || '').replace(/\/$/, '') === '/blog/asan-dental-orthodontics'
  // Inblog hydrates the article and can remove server-added nodes; restore the same visible link.
  if ((isImplantCostPost || isAsanOrthodonticsPost) && !html.includes('/static/blog-implant-link.js')) {
    html = html.replace('</head>', '<script src="/static/blog-implant-link.js?v=20261021" defer></script></head>')
  }
  const treatmentKeywordMap: Array<{ kw: string; href: string; label: string }> = [
    { kw: '인비절라인', href: '/treatments/invisalign', label: '인비절라인(투명교정)' },
    { kw: '치아교정', href: isAsanOrthodonticsPost ? '/area/asan-orthodontics' : '/treatments/orthodontics', label: isAsanOrthodonticsPost ? '아산 치아교정' : '치아교정' },
    { kw: '라미네이트', href: '/treatments/glownate', label: '라미네이트(글로우네이트)' },
    { kw: '임플란트', href: '/treatments/implant', label: isImplantCostPost ? '천안 임플란트' : '임플란트' },
  ]
  // 본문(스크립트/스타일 제외)에 키워드가 등장하는지 검사용으로 태그를 거칠게 제거한 텍스트
  const bodyText = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
  const matched = treatmentKeywordMap.filter(t => bodyText.includes(t.kw))
  if (matched.length > 0 && !html.includes('data-bd-related-treatment')) {
    const linksHtml = matched.map(t =>
      `<a href="${t.href}" style="display:inline-flex;align-items:center;gap:6px;padding:10px 18px;background:#fff;border:1px solid #c9a96e;border-radius:50px;text-decoration:none;color:#6B4226;font-weight:600;font-size:0.9rem;"><i class="fas fa-stethoscope" style="font-size:0.8rem;"></i> ${t.label} 진료 보기</a>`
    ).join('')
    const relatedTreatmentBox = `
<aside data-bd-related-treatment style="max-width:768px;margin:32px auto;padding:24px;background:#faf7f3;border:1px solid #e8d9c1;border-radius:16px;">
<p style="font-size:0.9rem;color:#736354;margin:0 0 12px;line-height:1.7;"><i class="fas fa-link" style="color:#c9a96e;margin-right:6px;"></i> ${isImplantCostPost ? '비용을 비교하기 전, 치료 과정과 상담에서 확인할 사항도 함께 살펴보세요.' : '이 글에서 다룬 치료 — 서울비디치과 진료 안내'}</p>
<div style="display:flex;flex-wrap:wrap;gap:10px;">${linksHtml}</div>
</aside>`
    if ((isImplantCostPost || isAsanOrthodonticsPost) && /<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(html)) {
      html = html.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/i, heading => heading + relatedTreatmentBox)
    } else if (/<\/article>/i.test(html)) {
      html = html.replace(/<\/article>/i, relatedTreatmentBox + '</article>')
    } else if (/<footer/i.test(html)) {
      html = html.replace(/<footer/i, relatedTreatmentBox + '<footer')
    } else {
      html = html.replace('</body>', relatedTreatmentBox + '</body>')
    }
  }

  // 7) [v5.41] 슬러그별 심화 블록 주입 (카니발라이제이션 해소)
  //    /blog/* 는 외부 서비스(inblog) 프록시라 원본 본문을 편집할 수 없다.
  //    대신 여기서 자체 제작한 심화 콘텐츠 + JSON-LD 를 동일 URL 에 이식해
  //    기존 노출 이력을 지키면서 콘텐츠 깊이만 끌어올린다.
  if (reqPath) {
    const enrich = getBlogEnrichment(reqPath)
    if (enrich) {
      // 본문 끝(</article> 우선)에 심화 블록 삽입 — 관련진료 박스보다 뒤
      if (/<\/article>/i.test(html)) {
        html = html.replace(/<\/article>/i, enrich.html + '</article>')
      } else if (/<footer/i.test(html)) {
        html = html.replace(/<footer/i, enrich.html + '<footer')
      } else {
        html = html.replace('</body>', enrich.html + '</body>')
      }
      // HowTo / FAQPage 구조화 데이터를 head 에 주입
      html = html.replace('</head>', enrich.jsonld + '</head>')
    }
  }

  return html
}

// ============================================
// /blog/category/* → 301 리디렉트 (인블로그 카테고리 깨진 URL → 블로그 메인)
// Google Search Console에서 52개 4xx 에러 해결용
// ============================================
app.all('/blog/category/*', (c) => c.redirect('/blog/', 301))

// ============================================
// 인블로그 프록시 (/blog/* → bdbddc.inblog.ai)
// ============================================
app.all('/blog/*', async (c) => {
  const path = c.req.path.replace('/blog', '') || '/'
  const inblogUrl = `https://bdbddc.inblog.ai${path}`
  
  try {
    const response = await fetch(inblogUrl, {
      method: c.req.method,
      headers: {
        'Host': 'bdbddc.inblog.ai',
        'X-Forwarded-Host': 'bdbddc.com',
        'X-Forwarded-Proto': 'https',
      },
    })
    
    // A missing post has no equivalent replacement in the listing. Preserve a real 404;
    // known legacy redirects are handled by their explicit mappings before this proxy.
    if (response.status === 404) {
      return notFoundPage(c, '블로그 글을 찾을 수 없습니다', '요청하신 글이 없거나 주소가 변경되었습니다. 블로그 목록에서 필요한 내용을 찾아주세요.', '/blog/', '블로그 목록 보기')
    }

    // HTML 응답인 경우 내부 링크 수정
    const contentType = response.headers.get('content-type') || ''
    
    if (contentType.includes('text/html')) {
      let html = await response.text()
      html = cleanInblogHtml(html, c.req.path)
      // v5.68 인덱스(/blog/)에만 글 링크 목록 주입 — 개별 글 페이지에는 불필요
      if (c.req.path === '/blog/' || c.req.path === '/blog') {
        html = await injectBlogIndexLinks(html)
      }
      
      return new Response(html, {
        status: response.status,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      })
    }
    
    // 기타 리소스는 그대로 전달
    return new Response(response.body, {
      status: response.status,
      headers: response.headers,
    })
  } catch (error) {
    // 일시적인 원본 장애는 재시도 가능한 503으로 알린다. 빈 안내 화면을 200으로 색인시키지 않는다.
    return c.html(`<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>서울비디치과 블로그</title></head><body style="font-family:Pretendard,-apple-system,sans-serif;text-align:center;padding:48px 24px"><h1>서울비디치과 블로그</h1><p>블로그 글을 불러오는 중입니다. 잠시 후 다시 열어 주세요.</p><p><a href="/blog">블로그 목록</a> · <a href="/column/">원장 칼럼</a> · <a href="/">홈으로</a></p></body></html>`, 503, { 'Retry-After': '120', 'Cache-Control': 'no-store' })
  }
})

app.get('/blog', async (c) => {
  const inblogUrl = 'https://bdbddc.inblog.ai/'
  
  try {
    const response = await fetch(inblogUrl, {
      headers: {
        'Host': 'bdbddc.inblog.ai',
        'X-Forwarded-Host': 'bdbddc.com',
        'X-Forwarded-Proto': 'https',
      },
    })
    
    let html = await response.text()
    html = cleanInblogHtml(html)
    html = await injectBlogIndexLinks(html)   // v5.68 크롤 가능한 글 링크 목록
    
    return new Response(html, {
      status: response.status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      },
    })
  } catch (error) {
    // 일시적인 원본 장애는 재시도 가능한 503으로 알린다. 빈 안내 화면을 200으로 색인시키지 않는다.
    return c.html(`<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>서울비디치과 블로그</title></head><body style="font-family:Pretendard,-apple-system,sans-serif;text-align:center;padding:48px 24px"><h1>서울비디치과 블로그</h1><p>블로그 글을 불러오는 중입니다. 잠시 후 다시 열어 주세요.</p><p><a href="/blog">블로그 목록</a> · <a href="/column/">원장 칼럼</a> · <a href="/">홈으로</a></p></body></html>`, 503, { 'Retry-After': '120', 'Cache-Control': 'no-store' })
  }
})

// Static assets (CSS, JS, images)
app.use('/css/*', serveStatic())
app.use('/js/*', serveStatic())
app.use('/images/*', serveStatic())
app.use('/static/*', serveStatic())

// ============================================
// ★ v5.68 블로그 사이트맵 (2026-08-07)
//   /blog/* 는 인블로그 프록시라 우리 사이트맵에 한 건도 없었다 → 색인 누락.
//   fetchBlogPosts() 가 인블로그 sitemap.xml 을 정제해 주므로 그걸 그대로 쓴다.
//   (같은 함수를 /blog/ 인덱스 링크 목록에도 쓴다 = 단일 소스)
// ============================================
app.get('/sitemap-blog.xml', async (c) => {
  const posts = await fetchBlogPosts()

  // Use the proxy's actual canonical; omit unknown modification dates.
  const entries: Array<{ loc: string; lastmod: string; pri: string }> = [
    { loc: 'https://bdbddc.com/blog', lastmod: '', pri: '0.9' },
    ...posts.map(p => ({ loc: p.loc, lastmod: p.lastmod, pri: '0.7' }))
  ]

  const body = entries.map(e => `  <url>
    <loc>${e.loc}</loc>
    ${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}
    <changefreq>weekly</changefreq>
    <priority>${e.pri}</priority>
  </url>`).join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<!-- 서울비디치과 블로그 사이트맵 — 인블로그 원본에서 동적 생성 (${entries.length}건) -->
${body}
</urlset>`

  return c.body(xml, 200, {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=3600'
  })
})

// ============================================
// 사이트맵 인덱스는 검증된 빌드 산출물을 사용 (임의의 오늘 날짜를 만들지 않음).
// ============================================
app.get('/sitemap.xml', serveStatic())

// Other static files
app.use('/manifest.json', serveStatic())
app.use('/sitemap-main.xml', serveStatic())
app.use('/sitemap-area.xml', serveStatic())
app.use('/sitemap-encyclopedia.xml', serveStatic())
app.use('/sitemap-intl.xml', serveStatic())
app.use('/robots.txt', serveStatic())
app.use('/llms.txt', serveStatic())
app.use('/llms-full.txt', serveStatic())

// ============================================
// IndexNow API Key Verification File
// ============================================
const INDEXNOW_KEY = '6f74445f7ec14eccb522a4d3f253128c'

// Serve key file directly (fallback if static file not found)
app.get(`/${INDEXNOW_KEY}.txt`, (c) => {
  c.header('Content-Type', 'text/plain; charset=utf-8')
  c.header('Cache-Control', 'public, max-age=86400')
  return c.text(INDEXNOW_KEY)
})

// IndexNow Submit API (서버사이드에서 Bing/Yandex/Naver에 즉시 색인 요청)
app.post('/api/indexnow', async (c) => {
  const SITE_HOST = 'bdbddc.com'
  const KEY_LOCATION = `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`
  
  // 색인할 전체 URL 목록
  const urlList: string[] = [
    '/',
    '/reservation', '/pricing', '/pricing/implant-guide', '/pricing/ortho-guide', '/directions', '/about',
    '/implant/estimate-check',
    '/pricing/implant', '/pricing/prosthetic', '/pricing/denture', '/pricing/ortho', '/pricing/pediatric',
    '/treatments/', '/treatments/implant', '/treatments/invisalign',
    '/treatments/pediatric', '/treatments/aesthetic', '/treatments/glownate',
    '/treatments/cavity', '/treatments/resin', '/treatments/crown',
    '/treatments/inlay', '/treatments/root-canal', '/treatments/re-root-canal',
    '/treatments/whitening', '/treatments/bridge', '/treatments/denture',
    '/treatments/scaling', '/treatments/gum', '/treatments/periodontitis',
    '/treatments/gum-surgery', '/treatments/wisdom-tooth', '/treatments/apicoectomy',
    '/treatments/prevention', '/treatments/oral-medicine', '/treatments/tmj', '/treatments/bruxism',
    '/treatments/emergency', '/treatments/sedation', '/treatments/orthodontics',
    '/doctors/', '/doctors/moon', '/doctors/kim', '/doctors/hyun',
    '/doctors/choi', '/doctors/lee', '/doctors/park',
    '/doctors/jo', '/doctors/seo', '/doctors/lim',
    '/doctors/kim-mg', '/doctors/kim-mj', '/doctors/kang-mj',
    '/doctors/park-sb', '/doctors/lee-bm',
    '/doctors/oral-medicine', '/doctors/pediatric', '/doctors/conservative', '/doctors/orthodontics', '/doctors/integrated-dentistry',
    '/doctors/implant', '/doctors/general', '/doctors/representative',
    '/blog/', '/video/', '/cases/',
    '/encyclopedia/',
    '/mission', '/floor-guide', '/faq', '/notice/',
    '/faq/implant', '/faq/orthodontics',
    // 28개 지역 페이지 (area) - clean URLs
    '/area/cheonan', '/area/asan', '/area/buldang',
    '/area/daejeon', '/area/sejong',
    '/area/pyeongtaek', '/area/anseong',
    '/area/cheongju', '/area/chungju', '/area/jincheon',
    '/area/yesan', '/area/hongseong', '/area/dangjin',
    '/area/seosan', '/area/nonsan', '/area/gongju',
    '/area/cheongyang', '/area/osan', '/area/gyeryong',
    '/area/buyeo', '/area/seocheon', '/area/boryeong',
    '/area/taean', '/area/geumsan', '/area/okcheon',
    '/area/yeongdong', '/area/eumseong', '/area/yeongi',
    '/privacy', '/terms',
    // 500개 백과사전 개별 URL은 sitemap.xml에서 자동 인덱싱되므로 여기서는 주요 URL만 제출
  ].map(p => `https://${SITE_HOST}${p}`)

  // IndexNow 엔드포인트 (Bing, Yandex, Naver 동시 제출)
  const engines = [
    { name: 'Bing/IndexNow', url: 'https://api.indexnow.org/indexnow' },
    { name: 'Bing Direct', url: 'https://www.bing.com/indexnow' },
    { name: 'Yandex', url: 'https://yandex.com/indexnow' },
    { name: 'Naver', url: 'https://searchadvisor.naver.com/indexnow' },
  ]

  const payload = {
    host: SITE_HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList: urlList,
  }

  const results: Array<{ engine: string; status: number | string; ok: boolean }> = []

  for (const engine of engines) {
    try {
      const resp = await fetch(engine.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
      })
      results.push({ engine: engine.name, status: resp.status, ok: resp.ok || resp.status === 200 || resp.status === 202 })
    } catch (err) {
      results.push({ engine: engine.name, status: `error: ${(err as Error).message}`, ok: false })
    }
  }

  return c.json({
    submitted: urlList.length,
    key: INDEXNOW_KEY,
    results,
    timestamp: new Date().toISOString(),
  })
})

// Google Ping API (sitemap 변경 알림)
app.post('/api/google-ping', async (c) => {
  const sitemapUrl = 'https://bdbddc.com/sitemap.xml'
  const pingUrls = [
    `https://www.google.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`,
  ]

  const results: Array<{ engine: string; status: number | string; ok: boolean }> = []

  for (const pingUrl of pingUrls) {
    try {
      const resp = await fetch(pingUrl)
      results.push({ engine: 'Google', status: resp.status, ok: resp.ok })
    } catch (err) {
      results.push({ engine: 'Google', status: `error: ${(err as Error).message}`, ok: false })
    }
  }

  return c.json({
    sitemap: sitemapUrl,
    results,
    timestamp: new Date().toISOString(),
  })
})

// ============================================
// HTML Page Routes - Directory based
// ============================================

// Treatments directory
app.get('/treatments', serveStatic())
app.get('/treatments/', serveStatic())
app.use('/treatments/*', strictStatic())

// Doctors directory — index는 정적, 개별 페이지는 SSR
app.get('/doctors', serveStatic())
app.get('/doctors/', serveStatic())

// ============================================
// 전문과별 소개 페이지 (정적 서빙 — :slug 위에 먼저 등록)
// ============================================
app.get('/doctors/oral-medicine', serveStatic())
app.get('/doctors/pediatric', serveStatic())
app.get('/doctors/conservative', serveStatic())
app.get('/doctors/orthodontics', serveStatic())
app.get('/doctors/implant', serveStatic())
app.get('/doctors/general', serveStatic())
app.get('/doctors/representative', serveStatic())
app.get('/doctors/integrated-dentistry', serveStatic())

// 정적 자산 (CSS/JS/이미지 등 . 포함 경로)
app.use('/doctors/*', async (c, next) => {
  const path = c.req.path
  // .html/.css/.js/.jpg 등 확장자가 있는 건 정적 서빙
  if (/\.\w+$/.test(path)) return strictStatic()(c, next)
  // 확장자 없으면 SSR 라우트로 넘김
  return next()
})

// ============================================
// 풀네임 슬러그 → 약칭 슬러그 301 리다이렉트 (SEO canonical 통일)
// ============================================
const FULLNAME_TO_SHORT_SLUG: Record<string,string> = {
  'kimminsu':'kim','hyunjungmin':'hyun','leesungyeop':'lee',
  'choijunghun':'choi','kangkyungmin':'kang','parksoobin':'park-sb',
  'leebyungmin':'lee-bm','kangminji':'kang-mj','kimmingyou':'kim-mg',
  'kimminji':'kim-mj','limjiwon':'lim','joseola':'jo',
  'parksanghyun':'park','seoheewon':'seo',
  // 하이픈 변형도 커버
  'kim-minsu':'kim','hyun-jungmin':'hyun','lee-sungyeop':'lee',
  'choi-junghun':'choi','kang-kyungmin':'kang','park-soobin':'park-sb',
  'lee-byungmin':'lee-bm',
}
app.get('/doctors/:slug', async (c, next) => {
  const slug = c.req.param('slug')
  const shortSlug = FULLNAME_TO_SHORT_SLUG[slug]
  if (shortSlug) return c.redirect(`/doctors/${shortSlug}`, 301)
  return next()
})

// ============================================
// 원장별 SSR 페이지 — 케이스 카드 + 컬럼 카드 주입
// ============================================
app.get('/doctors/:slug', async (c) => {
  const slug = c.req.param('slug')
  const missingDoctor = () => notFoundPage(c, '의료진 페이지를 찾을 수 없습니다', '요청하신 의료진 소개가 없거나 이동되었습니다.', '/doctors/', '의료진 목록 보기')
  // index 등 정적 경로는 무시
  if (slug === 'index' || slug.includes('.')) return missingDoctor()
  
  const r2 = c.env.R2
  
  // doctorName 가져오기
  const doctorName = SLUG_TO_DOCTOR[slug]
  
  // 케이스와 컬럼 로드 (R2 있으면)
  let doctorCases: any[] = []
  let doctorColumns: any[] = []
  if (r2) {
    const [allCases, allColumns] = await Promise.all([getCases(r2), getColumns(r2)])
    doctorCases = allCases.filter((cs: any) => cs.status === 'published' && cs.doctorName === doctorName).sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 6)
    doctorColumns = allColumns.filter((col: any) => col.status === 'published' && col.doctorName === doctorName).sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 4)
  }
  
  // 케이스 카드 HTML 생성
  const CATS: Record<string,string> = {
    implant:'임플란트', invisalign:'인비절라인', orthodontics:'치아교정', pediatric:'소아치과',
    'front-crown':'앞니크라운',
    aesthetic:'심미레진', glownate:'글로우네이트', cavity:'충치치료',
    resin:'레진치료', crown:'크라운', inlay:'인레이/온레이',
    'root-canal':'신경치료', 're-root-canal':'재신경치료',
    whitening:'미백', bridge:'브릿지', denture:'틀니',
    scaling:'스케일링', gum:'잇몸치료', periodontitis:'치주염',
    'gum-surgery':'잇몸수술', 'wisdom-tooth':'사랑니발치',
    apicoectomy:'치근단절제술', sedation:'수면치료', prevention:'예방치료',
    tmj:'턱관절(TMJ)', bruxism:'이갈이/브럭시즘', emergency:'응급치료'
  }
  
  let casesSection = ''
  if (doctorCases.length > 0) {
    const caseCards = doctorCases.map((cs: any) => {
      const thumb = cs.beforeImage || cs.afterImage || cs.panBeforeImage || cs.panAfterImage || ''
      const cat = CATS[cs.category] || cs.category || ''
      return `<a href="/cases/${caseSlug(cs)}" class="dr-case-card" style="text-decoration:none;color:inherit;">
        <div class="dr-case-thumb">${thumb ? `<img src="${thumb}" alt="${cs.title}" style="width:100%;height:100%;object-fit:cover;" loading="lazy">` : '<div style="width:100%;height:100%;background:#f0ebe4;display:flex;align-items:center;justify-content:center;"><i class="fas fa-tooth" style="font-size:2rem;color:#d4c5b3;"></i></div>'}</div>
        <div class="dr-case-info"><span class="dr-case-cat">${cat}</span><h4>${cs.title}</h4>${cs.treatmentPeriod ? `<span class="dr-case-period"><i class="fas fa-clock"></i> ${cs.treatmentPeriod}</span>` : ''}</div>
      </a>`
    }).join('')

    casesSection = `
    <section class="dr-section dr-cases-section" id="doctorCases">
      <div class="dr-section-header">
        <span class="dr-section-badge"><i class="fas fa-images"></i> Before / After</span>
        <h3 class="dr-section-title">${doctorName ? doctorName.replace(' 원장','') : ''} 원장님의 치료 사례</h3>
        <p class="dr-section-sub">실제 환자분의 치료 전후를 확인해보세요</p>
      </div>
      <div class="dr-cases-grid">${caseCards}</div>
      <div style="text-align:center;margin-top:20px;"><a href="/cases/" style="display:inline-flex;align-items:center;gap:6px;padding:10px 24px;background:#f5f0eb;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:.88rem;"><i class="fas fa-th"></i> 전체 갤러리 보기</a></div>
    </section>`
  }
  
  // 컬럼 카드 HTML 생성
  let columnsSection = ''
  if (doctorColumns.length > 0) {
    const colCards = doctorColumns.map((col: any) => {
      const excerpt = htmlText(col.content).slice(0, 80) + '...'
      const date = new Date(col.createdAt || Date.now()).toLocaleDateString('ko-KR', { year:'numeric', month:'short', day:'numeric' })
      return `<a href="/column/${colSlug(col)}" class="dr-col-card" style="text-decoration:none;color:inherit;">
        ${col.thumbnailImage ? `<div class="dr-col-thumb">${picture(col.thumbnailImage, col.title)}</div>` : ''}
        <div class="dr-col-info">
          ${col.category ? `<span class="dr-col-cat">${col.category}</span>` : ''}
          <h4>${col.title}</h4>
          <p>${excerpt}</p>
          <span class="dr-col-date"><i class="far fa-calendar"></i> ${date}</span>
        </div>
      </a>`
    }).join('')

    columnsSection = `
    <section class="dr-section dr-columns-section" id="doctorColumns">
      <div class="dr-section-header">
        <span class="dr-section-badge"><i class="fas fa-pen-nib"></i> 원장 컬럼</span>
        <h3 class="dr-section-title">${doctorName ? doctorName.replace(' 원장','') : ''} 원장님의 이야기</h3>
        <p class="dr-section-sub">진료 철학과 치과 이야기를 전합니다</p>
      </div>
      <div class="dr-columns-grid">${colCards}</div>
      <div style="text-align:center;margin-top:20px;"><a href="/column/?doctor=${slug}" style="display:inline-flex;align-items:center;gap:6px;padding:10px 24px;background:#f5f0eb;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:.88rem;"><i class="fas fa-pen-nib"></i> 컬럼 전체 보기</a></div>
    </section>`
  }
  
  // CSS for injected sections
  const injectedCSS = `<style>
.dr-section{max-width:900px;margin:40px auto;padding:0 20px}
.dr-section-header{text-align:center;margin-bottom:28px}
.dr-section-badge{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:600;color:#6B4226;background:#f5f0eb;padding:5px 14px;border-radius:50px;margin-bottom:10px}
.dr-section-title{font-size:1.4rem;font-weight:800;color:#333;margin-bottom:6px}
.dr-section-sub{font-size:.88rem;color:#888}
.dr-cases-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.dr-case-card{border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 2px 12px rgba(107,66,38,.06);transition:transform .2s,box-shadow .2s}
.dr-case-card:hover{transform:translateY(-4px);box-shadow:0 8px 24px rgba(107,66,38,.12)}
.dr-case-thumb{position:relative;aspect-ratio:16/10;overflow:hidden;background:#f0ebe4}
.dr-case-info{padding:14px 16px}
.dr-case-cat{font-size:.72rem;font-weight:600;color:#a855f7;background:#f3e8ff;padding:2px 10px;border-radius:50px;display:inline-block;margin-bottom:6px}
.dr-case-info h4{font-size:.92rem;font-weight:700;color:#333;margin:0 0 4px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dr-case-period{font-size:.75rem;color:#999;display:flex;align-items:center;gap:4px}
.dr-columns-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.dr-col-card{border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 2px 12px rgba(107,66,38,.06);transition:transform .2s,box-shadow .2s}
.dr-col-card:hover{transform:translateY(-4px);box-shadow:0 8px 24px rgba(107,66,38,.12)}
.dr-col-thumb{aspect-ratio:16/9;overflow:hidden;background:#f0ebe4}
.dr-col-thumb img{width:100%;height:100%;object-fit:cover}
.dr-col-info{padding:16px 18px}
.dr-col-cat{font-size:.72rem;font-weight:600;color:#3b82f6;background:#dbeafe;padding:2px 10px;border-radius:50px;display:inline-block;margin-bottom:6px}
.dr-col-info h4{font-size:1rem;font-weight:700;color:#333;margin:0 0 6px;line-height:1.4}
.dr-col-info p{font-size:.85rem;color:#777;line-height:1.5;margin:0 0 8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dr-col-date{font-size:.75rem;color:#aaa;display:flex;align-items:center;gap:4px}
@media(max-width:768px){.dr-cases-grid{grid-template-columns:repeat(2,1fr)}.dr-columns-grid{grid-template-columns:1fr}}
@media(max-width:480px){.dr-cases-grid{grid-template-columns:1fr}.dr-section-title{font-size:1.2rem}}
</style>`

  // 삽입 지점: </main> 바로 앞 또는 .footer-cta 앞
  // 원본 HTML을 수정: philosophy-section 다음, other-doctors 앞에 삽입
  
  // 원본 HTML 반환 (정적 파일 읽기 — __STATIC_CONTENT 사용)
  // Cloudflare Pages에서는 __STATIC_CONTENT를 직접 접근 불가하므로, 
  // 클라이언트 사이드 fetch로 대체
  // 대신, 의사 페이지 HTML을 <head> 끝에 CSS 주입 + </main> 앞에 섹션 주입하는 JS를 추가
  
  // ASSETS binding으로 정적 HTML 가져오기 (Cloudflare Pages)
  try {
    const env = c.env as any
    let html = ''
    // Cloudflare Pages ASSETS binding 사용
    if (env.ASSETS) {
      const assetReq = new Request(new URL(`/doctors/${slug}.html`, c.req.url).toString())
      const resp = await env.ASSETS.fetch(assetReq)
      if (!resp.ok) return missingDoctor()
      html = await resp.text()
    } else {
      // 로컬 개발용 self-fetch (wrangler pages dev)
      const staticUrl = new URL(`/doctors/${slug}.html`, c.req.url)
      const resp = await fetch(staticUrl.toString())
      if (!resp.ok) return missingDoctor()
      html = await resp.text()
    }
    
    if (!html.trim() || !/<h1[\s>]/i.test(html)) return missingDoctor()

    // ===== VideoObject 스키마 주입 (Google 동영상 색인) =====
    const DOCTOR_VIDEO_MAP: Record<string, { videoId: string, name: string, description: string }> = {
      'lee-bm': { videoId: 'YoKw5-a4TCI', name: '서울비디치과 이병민 원장', description: '서울비디치과 이병민 원장 소개 영상. 턱관절·구강안면통증 전문, 서울대 출신, 환자 중심의 따뜻한 진료.' },
      'kang-mj': { videoId: 'cl7HfvwWRVQ', name: '서울비디치과 강민지 원장', description: '서울비디치과 강민지 원장 소개 영상. 서울대 출신, 교정·인비절라인 전문 진료.' },
      'park': { videoId: '2u5bRNOzdM0', name: '서울비디치과 박상현 원장', description: '서울비디치과 박상현 원장 소개 영상. 서울대 출신, 구강악안면외과·임플란트 전문.' },
      'seo': { videoId: '1gPf6L5vNcA', name: '서울비디치과 서희원 원장', description: '서울비디치과 서희원 원장 소개 영상. 서울대 출신, 보존과·신경치료·심미치료 전문.' },
      'choi': { videoId: 'p8TSrC5emyw', name: '서울비디치과 최종훈 원장', description: '서울비디치과 최종훈 원장 소개 영상. 서울대 출신, 보철과·임플란트·크라운 전문.' },
      'kim': { videoId: 'ER7Q9T24Z3w', name: '서울비디치과 김민수 원장', description: '서울비디치과 김민수 대표원장 소개 영상. 서울대 출신, 통합치의학과 전문의.' },
      'kim-mj': { videoId: 'YAsUupKO-6M', name: '서울비디치과 김민진 원장', description: '서울비디치과 김민진 원장 소개 영상. 서울대 출신, 소아치과 전문의.' },
      'moon': { videoId: 'JV7JDndC3ug', name: '서울비디치과 문석준 원장', description: '서울비디치과 문석준 대표원장 소개 영상. 서울대 출신, 페이션트 퍼널 창립자.' },
      'hyun': { videoId: '_4oIPlOMTEU', name: '서울비디치과 현정민 원장', description: '서울비디치과 현정민 원장 소개 영상. 서울대 출신, 보존과·근관치료 전문.' },
      'jo': { videoId: '4IZ4vAcE0QM', name: '서울비디치과 조설아 원장', description: '서울비디치과 조설아 원장 소개 영상. 서울대 출신, 교정과 전문의.' },
      'kim-mg': { videoId: 'b4SXrX18ZrQ', name: '서울비디치과 김민규 원장', description: '서울비디치과 김민규 원장 소개 영상. 서울대 출신, 구강외과·임플란트 전문.' },
      'lee': { videoId: 'KTIndFhNiBw', name: '서울비디치과 이승엽 원장', description: '서울비디치과 이승엽 원장 소개 영상. 서울대 출신, 소아치과 전문의.' },
      'lim': { videoId: 'P8e_uouF4p8', name: '서울비디치과 임지원 원장', description: '서울비디치과 임지원 원장 소개 영상. 서울대 출신, 소아치과 전문의.' },
      'park-sb': { videoId: 'qH92vphwt8c', name: '서울비디치과 박수빈 원장', description: '서울비디치과 박수빈 원장 소개 영상. 서울대 출신, 교정과 전문.' },
    }
    
    const videoInfo = DOCTOR_VIDEO_MAP[slug]
    const videoSource = videoInfo && videoMetadata.find(v => v.id === videoInfo.videoId)
    let videoObjectSchema = ''
    // 정적 HTML에 이미 VideoObject 스키마가 있으면 중복 주입하지 않음 (정적 버전이 duration·정확한 uploadDate 포함)
    if (videoInfo && videoSource?.uploadDate && !html.includes('"VideoObject"')) {
      videoObjectSchema = `
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "VideoObject",
  "name": "${videoInfo.name}",
  "description": "${videoInfo.description}",
  "thumbnailUrl": "https://i.ytimg.com/vi/${videoInfo.videoId}/hqdefault.jpg",
  "uploadDate": "${videoSource.uploadDate}",
  "duration": "PT${videoSource.lengthSeconds}S",
  "embedUrl": "https://www.youtube.com/embed/${videoInfo.videoId}",
  "publisher": {
    "@type": "Organization",
    "name": "쉽디 쉬운 치과이야기",
    "logo": {
      "@type": "ImageObject",
      "url": "https://bdbddc.com/images/logo.png"
    }
  }
}
</script>`
    }

    // CSS + VideoObject 스키마 주입 (</head> 앞에)
    if (casesSection || columnsSection || videoObjectSchema) {
      const headInjection = (casesSection || columnsSection ? injectedCSS : '') + videoObjectSchema
      html = html.replace('</head>', `${headInjection}\n</head>`)
    }
    
    // 케이스+컬럼 섹션 주입 (다른 의료진 보기 섹션 앞에)
    const insertContent = casesSection + columnsSection
    if (insertContent) {
      // .other-doctors 앞에 삽입
      if (html.includes('class="other-doctors"')) {
        html = html.replace('<div class="other-doctors">', `${insertContent}\n    <div class="other-doctors">`)
      }
      // 대안: footer-cta 앞에
      else if (html.includes('class="footer-cta"')) {
        html = html.replace('<section class="footer-cta">', `${insertContent}\n    <section class="footer-cta">`)
      }
      // 최후 수단: </main> 앞에
      else if (html.includes('</main>')) {
        html = html.replace('</main>', `${insertContent}\n</main>`)
      }
    }
    
    // ===== 전문 진료 분야 태그 → 진료 페이지 링크 변환 =====
    const SPECIALTY_LINK_MAP: Record<string, string> = {
      // 임플란트
      '임플란트': '/treatments/implant',
      '임플란트 수술': '/treatments/implant',
      '뼈이식': '/treatments/implant',
      '전악 임플란트': '/treatments/implant',
      // 교정
      '인비절라인': '/treatments/invisalign',
      '치아교정': '/treatments/orthodontics',
      '치과교정': '/treatments/orthodontics',
      '디지털 교정': '/treatments/orthodontics',
      '성장기 교정 (First·MA)': '/treatments/orthodontics',
      '3급 부정교합': '/treatments/orthodontics',
      '비수술 절충치료': '/treatments/orthodontics',
      '개방교합 교정': '/treatments/orthodontics',
      '청소년 교정': '/treatments/orthodontics',
      '성장기 교정': '/treatments/orthodontics',
      '투명교정(인비절라인)': '/treatments/invisalign',
      '인비절라인 퍼스트': '/treatments/invisalign',
      '소아 교정': '/treatments/orthodontics',
      '악정형 치료': '/treatments/orthodontics',
      // 글로우네이트 / 심미
      '✨ 글로우네이트(라미네이트)': '/treatments/glownate',
      '글로우네이트': '/treatments/glownate',
      '심미레진': '/treatments/aesthetic',
      '심미 레진 치료': '/treatments/aesthetic',
      '심미레진(라미네이트·레진)': '/treatments/aesthetic',
      '앞니 파절/틈새 복원': '/treatments/aesthetic',
      'DSD 디지털 스마일 디자인': '/treatments/aesthetic',
      '무삭제 보존적 심미레진': '/treatments/aesthetic',
      // 충치 / 보존
      '충치치료': '/treatments/cavity',
      '소아 충치치료': '/treatments/cavity',
      // 신경치료
      '신경치료': '/treatments/root-canal',
      '근관치료': '/treatments/root-canal',
      '재신경치료': '/treatments/re-root-canal',
      '재생근관술식': '/treatments/re-root-canal',
      '재생 근관치료': '/treatments/re-root-canal',
      '치아보존': '/treatments/root-canal',
      '자연치아 보존': '/treatments/root-canal',
      '치근단 치료': '/treatments/apicoectomy',
      '치아살리기': '/treatments/root-canal',
      // 소아치과
      '소아치과': '/treatments/pediatric',
      '영유아검진': '/treatments/pediatric',
      '영유아 검진': '/treatments/pediatric',
      '어린이·청소년 충치치료': '/treatments/pediatric',
      '구강관리 지도': '/treatments/prevention',
      '성장기 교정 상담': '/treatments/orthodontics',
      '소아 예방치료': '/treatments/pediatric',
      '웃음가스 진정': '/treatments/sedation',
      '행동조절': '/treatments/pediatric',
      '예방치료': '/treatments/prevention',
      '불소도포': '/treatments/prevention',
      // 잇몸
      '사랑니 발치': '/treatments/wisdom-tooth',
      '외과진료': '/treatments/gum-surgery',
      '구강소수술': '/treatments/gum-surgery',
      // 턱관절 / 특수
      '구강내과': '/treatments/oral-medicine',
      '턱관절장애': '/treatments/tmj',
      '만성 구강안면통증': '/treatments/oral-medicine',
      '이갈이·이악물기': '/treatments/bruxism',
      '코골이·수면질환': '/treatments/oral-medicine',
      '구강건조증': '/treatments/oral-medicine',
      '구강점막질환': '/treatments/oral-medicine',
      // 미백
      '미백': '/treatments/whitening',
      // 앞니 크라운
      '앞니크라운': '/treatments/crown',
      '앞니 크라운': '/treatments/crown',
      // 기타
      '종합진료': '/treatments/',
      '통합치의학': '/treatments/',
      '정밀 진단': '/treatments/',
      '디지털 수술': '/treatments/implant',
    }

    // specialty-tag span → a 태그로 변환
    html = html.replace(/<span class="specialty-tag">([^<]+)<\/span>/g, (match, tagText) => {
      const link = SPECIALTY_LINK_MAP[tagText.trim()]
      if (link) {
        return `<a href="${link}" class="specialty-tag" style="text-decoration:none;cursor:pointer;transition:all 0.2s;">${tagText}</a>`
      }
      return match // 매핑 없으면 원래 span 유지
    })

    // ===== 다른 의료진 보기 섹션 동적 교체 (가짜 카드 제거) =====
    const DOCTOR_INFO: Record<string, { name: string; specialty: string }> = {
      moon: { name: '문석준 원장', specialty: '대표원장' },
      kim: { name: '김민수 원장', specialty: '대표원장 · 통합치의학과 전문의' },
      hyun: { name: '현정민 원장', specialty: '대표원장 · 통합치의학과 전문의' },
      lee: { name: '이승엽 원장', specialty: '임플란트센터' },
      choi: { name: '최종훈 원장', specialty: '통합진료센터' },
      'park-sb': { name: '박수빈 원장', specialty: '통합진료센터' },
      lim: { name: '임지원 원장', specialty: '교정과' },
      'kim-mg': { name: '김민규 원장', specialty: '교정과' },
      'kang-mj': { name: '강민지 원장', specialty: '보존과' },
      jo: { name: '조설아 원장', specialty: '보존과' },
      'kim-mj': { name: '김민진 원장', specialty: '소아치과' },
      seo: { name: '서희원 원장', specialty: '소아치과' },
      park: { name: '박상현 원장', specialty: '소아치과' },
      'lee-bm': { name: '이병민 원장', specialty: '구강내과' },
    }
    
    // 자기 자신 제외 전체 의료진 (대표원장 우선)
    const otherSlugs = Object.keys(DOCTOR_INFO).filter(s => s !== slug)
    const prioritized = slug !== 'moon' 
      ? ['moon', ...otherSlugs.filter(s => s !== 'moon')]
      : otherSlugs
    
    const otherDoctorsHtml = `<div class="other-doctors">
            <h3>다른 의료진 보기</h3>
            <div class="doctors-mini-grid">
${prioritized.map(s => {
  const d = DOCTOR_INFO[s]
  if (!d) return ''
  return `                <a href="/doctors/${s}" class="doctor-mini-card">
                    <div class="mini-photo">
                      <picture>
                        <source srcset="/images/doctors/${s}-profile.webp" type="image/webp">
                        <img src="/images/doctors/${s}-profile.jpg" alt="${d.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" onerror="this.parentElement.parentElement.innerHTML='<div style=\\'width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,var(--brand),var(--brand-gold));border-radius:50%;color:#fff;font-size:1.5rem;font-weight:700\\'>${d.name.charAt(0)}</div>'">
                      </picture>
                    </div>
                    <p class="mini-name">${d.name}</p>
                    <p class="mini-specialty">${d.specialty}</p>
                </a>`
}).join('\n')}
            </div>
        </div>`
    
    // 기존 other-doctors 섹션 전체를 교체 (정규식으로 시작~끝 매칭)
    html = html.replace(
      /<div class="other-doctors">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/,
      otherDoctorsHtml
    )
    
    return c.html(html)
  } catch (e) {
    // fetch 실패 시 정적 서빙으로 폴백
    return missingDoctor()
  }
})

// Column directory — 컬럼 목록 + 상세 SSR
app.get('/column', async (c) => c.redirect('/column/', 301))
app.get('/column/', async (c) => {
  const r2 = c.env.R2
  let columns: any[] = []
  if (r2) {
    const all = await getColumns(r2)
    columns = all.filter((col: any) => col.status === 'published')
      .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
  }
  const doctorFilter = c.req.query('doctor') || ''
  if (doctorFilter) {
    const filterName = SLUG_TO_DOCTOR[doctorFilter] || doctorFilter
    columns = columns.filter((col: any) => col.doctorName === filterName || DOCTOR_SLUG_MAP[col.doctorName] === doctorFilter)
  }
  const filterTitle = doctorFilter && SLUG_TO_DOCTOR[doctorFilter] ? `${SLUG_TO_DOCTOR[doctorFilter]}의 ` : ''
  
  const COL_LIST_DOCTOR_INFO: Record<string, { specialty: string }> = {
    moon: { specialty: '대표원장' },
    kim: { specialty: '대표원장 · 통합치의학과 전문의' },
    hyun: { specialty: '대표원장 · 통합치의학과 전문의' },
    lee: { specialty: '임플란트센터' },
    choi: { specialty: '통합진료센터' },
    kang: { specialty: '통합진료센터' },
    'park-sb': { specialty: '통합진료센터' },
    lim: { specialty: '교정과' },
    'kim-mg': { specialty: '교정과' },
    'kang-mj': { specialty: '보존과' },
    jo: { specialty: '보존과' },
    'kim-mj': { specialty: '소아치과' },
    seo: { specialty: '소아치과' },
    park: { specialty: '소아치과' },
    'lee-bm': { specialty: '구강내과' },
  }

  const colCards = columns.map((col: any) => {
    const excerpt = htmlText(col.content).slice(0, 120) + '...'
    const date = new Date(col.createdAt || Date.now()).toLocaleDateString('ko-KR', { year:'numeric', month:'short', day:'numeric' })
    const slug = DOCTOR_SLUG_MAP[col.doctorName] || ''
    const drSpec = COL_LIST_DOCTOR_INFO[slug]?.specialty || '치과의사'
    const thumbHtml = col.thumbnailImage 
      ? `<div class="cc-thumb">${picture(col.thumbnailImage, col.title, 'width="688" height="384"')}${col.category ? `<span class="cc-cat">${attrEsc(col.category)}</span>` : ''}</div>`
      : `<div class="cc-thumb cc-thumb-empty"><div class="cc-thumb-placeholder"><i class="fas fa-pen-nib"></i></div>${col.category ? `<span class="cc-cat">${col.category}</span>` : ''}</div>`
    const avatarHtml = slug 
      ? `<img src="/images/doctors/${slug}-profile.webp" alt="${col.doctorName}" class="cc-avatar-img" width="36" height="36" loading="lazy" decoding="async" onerror"this.style.display='none';this.nextElementSibling.style.display='flex'"><span class="cc-avatar-fb" style="display:none">${(col.doctorName || '').charAt(0)}</span>`
      : `<span class="cc-avatar-fb">${(col.doctorName || '서').charAt(0)}</span>`
    return `<a href="/column/${colSlug(col)}" class="cc-card">
${thumbHtml}
<div class="cc-body">
<h2 class="cc-title">${col.title}</h2>
<p class="cc-excerpt">${excerpt}</p>
<div class="cc-footer">
<div class="cc-author">
<div class="cc-avatar">${avatarHtml}</div>
<div class="cc-author-info">
<span class="cc-author-name">${col.doctorName || ''}</span>
<span class="cc-author-meta">${drSpec} · ${date}</span>
</div>
</div>
</div>
</div>
</a>`
  }).join('')

  // 원장 필터 버튼
  const doctors = [...new Set(columns.map((c: any) => c.doctorName).filter(Boolean))]
  const filterBtns = doctors.length > 1 ? `<div class="col-filter-row">
    <a href="/column/" class="col-filter-btn ${!doctorFilter ? 'active' : ''}">전체</a>
    ${doctors.map(d => { const s = DOCTOR_SLUG_MAP[d] || ''; return `<a href="/column/?doctor=${s}" class="col-filter-btn ${doctorFilter === s ? 'active' : ''}">${d}</a>` }).join('')}
  </div>` : ''

  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
${TRACKING_HEAD}
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${filterTitle}원장 컬럼 | 서울비디치과</title>
<meta name="description" content="서울비디치과 원장님들의 진료 철학과 치과 이야기. ${filterTitle}컬럼을 읽어보세요.">
<meta name="robots" content="index, follow">
<meta name="ai-summary" content="서울비디치과 원장 컬럼 — 서울대 출신 14인 원장이 직접 쓰는 진료 철학, 치과 지식, 환자 이야기.">
<meta name="abstract" content="서울비디치과 원장님들이 전하는 진료 철학과 치과 이야기 모음.">
<meta name="subject" content="치과 칼럼, 원장 칼럼, 서울비디치과, 치과 이야기, 진료 철학">
<link rel="canonical" href="https://bdbddc.com/column/${doctorFilter ? '?doctor=' + doctorFilter : ''}">
${doctorFilter ? '' : `<link rel="alternate" hreflang="ko" href="https://bdbddc.com/column/">
<link rel="alternate" hreflang="ja" href="https://bdbddc.com/jp/column/">
<link rel="alternate" hreflang="x-default" href="https://bdbddc.com/column/">`}
<meta property="og:title" content="${filterTitle}원장 컬럼 | 서울비디치과">
<meta property="og:url" content="https://bdbddc.com/column/${doctorFilter ? '?doctor=' + doctorFilter : ''}">
<meta property="og:description" content="서울비디치과 원장님들의 진료 철학과 치과 이야기.">
<meta property="og:image" content="https://bdbddc.com/images/og-image-v2.jpg?v=sq1">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/images/icons/favicon-96.png?v=2"><link rel="icon" type="image/svg+xml" href="/images/icons/favicon.svg?v=2">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
<link rel="stylesheet" href="/css/site-v5.css?v=91b2be45">
<style>${COL_LIST_CSS}</style>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Blog",
  "name": "서울비디치과 원장 컬럼",
  "description": "서울대 출신 14인 원장이 직접 쓰는 진료 철학, 치과 지식, 환자 이야기",
  "url": "https://bdbddc.com/column/",
  "publisher": {
    "@type": "Dentist",
    "name": "서울비디치과",
    "url": "https://bdbddc.com",
    "logo": { "@type": "ImageObject", "url": "https://bdbddc.com/images/og-image-v2.jpg?v=sq1" }
  },
  "inLanguage": "ko"
}
</script>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "홈", "item": "https://bdbddc.com" },
    { "@type": "ListItem", "position": 2, "name": "원장 컬럼", "item": "https://bdbddc.com/column/" }
  ]
}
</script>
</head>
<body>
${ssrHeader()}
<main>
<div class="col-page">
<div class="col-hero">
<span class="col-hero-badge"><i class="fas fa-pen-nib"></i> 원장 컬럼</span>
<h1>${filterTitle ? filterTitle + '칼럼' : '궁금한 치과 질문, 결론부터 답해드립니다'}</h1>
<p>모든 칼럼은 첫 문단에서 결론부터 답합니다 — 서울대 출신 원장들이 직접 씁니다</p>
</div>
${filterBtns}
<div class="col-list-grid">
${colCards || '<div class="col-empty"><i class="fas fa-pen-nib"></i><h3>아직 작성된 컬럼이 없습니다</h3><p>곧 원장님들의 이야기가 게재됩니다</p></div>'}
</div>

<!-- English Clinical Articles on Medium -->
<section class="med-en-section">
<div class="med-en-header">
<span class="med-en-badge"><i class="fab fa-medium"></i> English Articles</span>
<h2>Clinical Insights on Medium</h2>
<p>Evidence-based dental articles by Dr. Moon — 문석준 대표원장의 영어 임상 칼럼</p>
</div>
<div class="med-en-grid">
<a href="https://medium.com/@sodanstjrwns/bone-grafting-before-implants-when-a-sinus-lift-is-overkill-b9557f1c6cac" target="_blank" rel="noopener" class="med-en-card">
<div class="med-en-icon"><i class="fas fa-bone"></i></div>
<div class="med-en-body">
<h3>Bone Grafting Before Implants: When a Sinus Lift Is Overkill</h3>
<p>A 56-year-old patient was told she needed bilateral sinus lifts. Two short implants later — no grafting, no membrane, three-year follow-up stable.</p>
<span class="med-en-meta"><i class="fab fa-medium"></i> Read on Medium <i class="fas fa-external-link-alt"></i></span>
</div>
</a>
<a href="https://medium.com/@sodanstjrwns/why-i-stopped-recommending-immediate-load-implants-for-80-of-patients-ba30ac6c5f83" target="_blank" rel="noopener" class="med-en-card">
<div class="med-en-icon"><i class="fas fa-bolt"></i></div>
<div class="med-en-body">
<h3>Why I Stopped Recommending Immediate-Load Implants for 80% of Patients</h3>
<p>Evidence from 2,000+ cases: patient selection criteria, the 6 disqualifying factors, and when conventional loading is the safer choice.</p>
<span class="med-en-meta"><i class="fab fa-medium"></i> Read on Medium <i class="fas fa-external-link-alt"></i></span>
</div>
</a>
<a href="https://medium.com/@sodanstjrwns/implant-or-bridge-for-a-missing-molar-in-your-40s-the-honest-decision-tree-32b75c8af66f" target="_blank" rel="noopener" class="med-en-card">
<div class="med-en-icon"><i class="fas fa-project-diagram"></i></div>
<div class="med-en-body">
<h3>Implant or Bridge for a Missing Molar in Your 40s? The Honest Decision Tree</h3>
<p>The 9-question decision framework: why the condition of neighboring teeth matters more than which option is "newer."</p>
<span class="med-en-meta"><i class="fab fa-medium"></i> Read on Medium <i class="fas fa-external-link-alt"></i></span>
</div>
</a>
<a href="https://medium.com/@sodanstjrwns/why-3-months-for-osseointegration-is-mostly-a-myth-a-clinicians-honest-take-432b2886da5d" target="_blank" rel="noopener" class="med-en-card">
<div class="med-en-icon"><i class="fas fa-clock"></i></div>
<div class="med-en-body">
<h3>Why "3 Months for Osseointegration" Is Mostly a Myth — A Clinician's Honest Take</h3>
<p>The healing timeline most clinics quote is outdated. Here's what the current evidence actually says about when implants are ready.</p>
<span class="med-en-meta"><i class="fab fa-medium"></i> Read on Medium <i class="fas fa-external-link-alt"></i></span>
</div>
</a>
<a href="https://medium.com/@sodanstjrwns/why-most-failed-dental-implants-didnt-actually-fail-and-what-really-went-wrong-89b9b5eba773" target="_blank" rel="noopener" class="med-en-card">
<div class="med-en-icon"><i class="fas fa-search"></i></div>
<div class="med-en-body">
<h3>Why Most "Failed" Dental Implants Didn't Actually Fail — And What Really Went Wrong</h3>
<p>Distinguishing true implant failure from peri-implantitis, prosthetic complications, and diagnostic misunderstanding.</p>
<span class="med-en-meta"><i class="fab fa-medium"></i> Read on Medium <i class="fas fa-external-link-alt"></i></span>
</div>
</a>
</div>
<a href="https://medium.com/@sodanstjrwns" target="_blank" rel="noopener" class="med-en-more">
<i class="fab fa-medium"></i> View all English articles on Medium <i class="fas fa-arrow-right"></i>
</a>
</section>

</div>
</main>
${ssrMobileNav()}
<script src="/js/main.js?v=20260921" defer></script>
<script src="/js/gnb-v2.js?v=20261014retreatment2" defer></script>
<script src="/js/lang-switcher.js" defer></script>
</body>
</html>`)
})

// ★ v5.63 ⑩ 근거 논문 색인 페이지 (2026-08-07)
//   실측: 81편에 흩어진 고유 DOI 104개. 어떤 논문을 근거로 쓰는 병원인지 한 화면에
//   보여주는 자리가 없었다. E-E-A-T 신호이자 AI 검색이 인용할 수 있는 집계 페이지다.
//   ⚠️ 반드시 '/column/:param' 라우트보다 먼저 등록해야 한다(파라미터가 삼켜버린다).
app.get('/column/references', async (c) => {
  const r2 = c.env.R2
  const all = r2 ? await getColumns(r2) : []
  const pub = (all as any[]).filter(x => x.status === 'published')

  type RefAgg = { doi: string; label: string; journal: string; year: string; cols: { slug: string; title: string }[] }
  const map = new Map<string, RefAgg>()
  for (const col of pub) {
    const { refs } = enrichCitations(col.content || '')
    for (const r of refs) {
      const key = r.doi.toLowerCase()
      let e = map.get(key)
      if (!e) { e = { doi: r.doi, label: r.label || '', journal: r.journal || '', year: r.year || '', cols: [] }; map.set(key, e) }
      if (!e.journal && r.journal) e.journal = r.journal
      if (!e.year && r.year) e.year = r.year
      if (!e.label && r.label) e.label = r.label
      const sl = colSlug(col)
      if (!e.cols.some(x => x.slug === sl)) e.cols.push({ slug: sl, title: col.title || sl })
    }
  }
  const refs = [...map.values()].sort((a, b) =>
    (b.cols.length - a.cols.length) || (Number(b.year || 0) - Number(a.year || 0)) || a.doi.localeCompare(b.doi))

  // 저널별 묶음(상위) — 어떤 학술지를 주로 읽는지 보여준다.
  const jc = new Map<string, number>()
  for (const r of refs) { const j = r.journal || '기타'; jc.set(j, (jc.get(j) || 0) + 1) }
  const topJ = [...jc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)

  const rows = refs.map((r, i) => `<li class="cref-item" id="doi-${i + 1}">
<div class="cref-main">
<span class="cref-n">${i + 1}</span>
<div class="cref-txt">
<p class="cref-cite">${r.label ? `<strong>${attrEsc(r.label)}</strong>` : ''}${r.journal ? `<span class="cref-j">${attrEsc(r.journal)}</span>` : ''}</p>
<a class="cref-doi" href="https://doi.org/${attrEsc(r.doi)}" target="_blank" rel="noopener nofollow"><i class="fas fa-arrow-up-right-from-square"></i> DOI: ${attrEsc(r.doi)}</a>
</div>
</div>
<div class="cref-cols"><span class="cref-cols-h">인용한 컬럼 ${r.cols.length}편</span>${r.cols.map(cc => `<a href="/column/${attrEsc(cc.slug)}">${attrEsc(cc.title)}</a>`).join('')}</div>
</li>`).join('\n')

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '서울비디치과 원장 컬럼 근거 논문 목록',
    description: `서울비디치과 원장 컬럼 ${pub.length}편이 근거로 인용한 학술 논문 ${refs.length}편의 전체 목록입니다.`,
    url: 'https://bdbddc.com/column/references',
    isPartOf: { '@type': 'Blog', name: '서울비디치과 원장 컬럼', url: 'https://bdbddc.com/column/' },
    citation: refs.slice(0, 120).map(r => ({
      '@type': 'ScholarlyArticle',
      name: r.journal || r.label || r.doi,
      identifier: `https://doi.org/${r.doi}`,
      url: `https://doi.org/${r.doi}`,
    })),
  }

  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
${TRACKING_HEAD}
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>근거 논문 ${refs.length}편 목록 | 원장 컬럼</title>
<meta name="description" content="서울비디치과 원장 컬럼 ${pub.length}편이 인용한 학술 논문 ${refs.length}편 전체 목록입니다. Cochrane 리뷰를 포함한 각 논문의 DOI와, 그 논문을 근거로 쓴 컬럼을 함께 확인하실 수 있습니다.">
<meta name="robots" content="index, follow">
<meta name="ai-summary" content="서울비디치과 원장 컬럼이 근거로 인용한 학술 논문 ${refs.length}편의 DOI 색인. 컬럼 ${pub.length}편과 상호 연결.">
<link rel="canonical" href="https://bdbddc.com/column/references">
<meta property="og:title" content="근거 논문 ${refs.length}편 목록 | 서울비디치과 원장 컬럼">
<meta property="og:url" content="https://bdbddc.com/column/references">
<meta property="og:description" content="원장 컬럼이 인용한 학술 논문 ${refs.length}편의 전체 DOI 목록.">
<meta property="og:image" content="https://bdbddc.com/images/og-image-v2.jpg?v=sq1">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/svg+xml" href="/images/icons/favicon.svg?v=2">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
<link rel="stylesheet" href="/css/site-v5.css?v=91b2be45">
<style>
.cref-page{max-width:900px;margin:0 auto;padding:40px 20px}
.cref-hero{text-align:center;margin-bottom:30px}
.cref-hero-badge{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:600;color:#6B4226;background:#f5f0eb;padding:5px 14px;border-radius:50px;margin-bottom:12px}
.cref-hero h1{font-size:1.75rem;font-weight:800;color:#333;margin-bottom:10px;line-height:1.35}
.cref-hero p{font-size:.95rem;color:#888;line-height:1.7}
.cref-stats{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:22px 0 8px}
.cref-stat{background:#fff;border:1px solid rgba(107,66,38,.1);border-radius:14px;padding:14px 20px;min-width:120px}
.cref-stat b{display:block;font-size:1.5rem;font-weight:800;color:#6B4226}
.cref-stat span{font-size:.78rem;color:#999}
.cref-journals{background:#fbf8f5;border-radius:16px;padding:18px 20px;margin:26px 0}
.cref-journals h2{font-size:.95rem;font-weight:700;color:#6B4226;margin:0 0 12px}
.cref-jlist{display:flex;flex-wrap:wrap;gap:8px}
.cref-jtag{font-size:.78rem;color:#6B4226;background:#fff;border:1px solid rgba(107,66,38,.14);border-radius:50px;padding:5px 13px}
.cref-jtag b{font-weight:700}
.cref-note{font-size:.82rem;color:#999;line-height:1.7;background:#fff;border-left:3px solid #d9c9b6;padding:12px 16px;border-radius:0 10px 10px 0;margin:24px 0}
.cref-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:12px}
.cref-item{background:#fff;border:1px solid rgba(107,66,38,.08);border-radius:16px;padding:16px 18px}
.cref-main{display:flex;gap:12px}
.cref-n{flex:0 0 28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:#f5f0eb;color:#6B4226;font-size:.78rem;font-weight:700}
.cref-txt{flex:1;min-width:0}
.cref-cite{margin:0 0 6px;font-size:.9rem;color:#444;line-height:1.55}
.cref-j{display:block;font-size:.82rem;color:#888;font-style:italic;margin-top:2px}
.cref-doi{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;color:#6B4226;text-decoration:none;word-break:break-all}
.cref-doi:hover{text-decoration:underline}
.cref-cols{margin-top:12px;padding-top:11px;border-top:1px dashed rgba(107,66,38,.13);display:flex;flex-wrap:wrap;gap:7px;align-items:center}
.cref-cols-h{font-size:.72rem;font-weight:700;color:#b09880;margin-right:2px}
.cref-cols a{font-size:.78rem;color:#6B4226;background:#f5f0eb;border-radius:50px;padding:4px 11px;text-decoration:none}
.cref-cols a:hover{background:#6B4226;color:#fff}
.cref-back{display:inline-flex;align-items:center;gap:7px;margin-top:30px;font-size:.86rem;font-weight:600;color:#6B4226;text-decoration:none}
@media(max-width:700px){.cref-hero h1{font-size:1.35rem}.cref-page{padding:28px 16px}}
</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
${ssrHeader()}
<main>
<div class="cref-page">
<header class="cref-hero">
<span class="cref-hero-badge"><i class="fas fa-book-open"></i> 근거 색인</span>
<h1>원장 컬럼이 인용한 논문 ${refs.length}편</h1>
<p>서울비디치과 원장 컬럼은 의견이 아니라 근거로 씁니다.<br>컬럼 ${pub.length}편에서 인용한 학술 논문 전체를 여기에 공개합니다.</p>
<div class="cref-stats">
<div class="cref-stat"><b>${refs.length}</b><span>인용 논문</span></div>
<div class="cref-stat"><b>${pub.length}</b><span>원장 컬럼</span></div>
<div class="cref-stat"><b>${topJ.length ? jc.size : 0}</b><span>학술지</span></div>
</div>
</header>
${topJ.length ? `<section class="cref-journals">
<h2>주로 읽는 학술지</h2>
<div class="cref-jlist">${topJ.map(([j, n]) => `<span class="cref-jtag">${attrEsc(j)} <b>${n}</b></span>`).join('')}</div>
</section>` : ''}
<p class="cref-note">각 논문의 DOI 링크는 원문(doi.org)으로 연결됩니다. 논문은 진료의 <strong>효과와 예후</strong>를 뒷받침하는 근거이며, 개별 환자의 진단·치료 결정을 대체하지 않습니다. 진료비는 논문으로 뒷받침되는 항목이 아니므로 컬럼에 금액을 적지 않습니다.</p>
<ol class="cref-list">
${rows || '<li class="cref-item"><div class="cref-main"><div class="cref-txt"><p class="cref-cite">아직 집계된 인용이 없습니다.</p></div></div></li>'}
</ol>
<a class="cref-back" href="/column/"><i class="fas fa-arrow-left"></i> 원장 컬럼 전체 보기</a>
</div>
</main>
${ssrMobileNav()}
<script src="/js/main.js?v=20260921" defer></script>
<script src="/js/gnb-v2.js?v=20261014retreatment2" defer></script>
<script src="/js/lang-switcher.js" defer></script>
</body>
</html>`)
})

// 컬럼 상세 페이지 SSR (slug 우선, col-xxx ID는 301 리다이렉트)
app.get('/column/:param', async (c) => {
  const param = c.req.param('param')
  if (param.includes('.')) return c.notFound()
  
  const r2 = c.env.R2
  if (!r2) return c.redirect('/column/', 302)
  
  const all = await getColumns(r2)

  // ★ v5.54 오타 슬러그 교정 301 — 목적지가 실제로 발행돼 있을 때만 넘긴다.
  //   (R2 데이터 반영 전에 코드만 먼저 배포돼도 기존 URL이 죽지 않도록 하는 안전장치)
  const fixedSlug = COL_SLUG_301[param]
  if (fixedSlug && all.some((x: any) => x.slug === fixedSlug && x.status === 'published')) {
    return c.redirect(`/column/${fixedSlug}`, 301)
  }

  const col = findColumnByParam(all, param)
  if (!col) return notFoundPage(c, '칼럼을 찾을 수 없습니다', '요청하신 칼럼이 존재하지 않거나 삭제되었습니다.', '/column/', '칼럼 목록 보기')
  
  // 기존 col-xxx ID로 접근 시 → slug URL로 301 리다이렉트 (SEO 가치 이전)
  if (col.slug && param !== col.slug) {
    return c.redirect(`/column/${col.slug}`, 301)
  }
  const id = col.id
  
  const doctorSlug = DOCTOR_SLUG_MAP[col.doctorName] || ''
  const dateStr = new Date(col.createdAt || Date.now()).toLocaleDateString('ko-KR', { year:'numeric', month:'long', day:'numeric' })
  const isoDate = col.createdAt ? new Date(col.createdAt).toISOString() : ''
  const isoUpdated = col.updatedAt ? new Date(col.updatedAt).toISOString() : isoDate
  // ★ v5.63 ⑦ 재검토 이력 (2026-08-07)
  //   실측: 81편 중 79편이 한 번도 갱신 기록이 없고, 90일 넘은 글이 6편이었다.
  //   ⚠️ 내용을 고치지 않고 dateModified 만 올리는 건 구글이 걸러내는 날짜 조작이다.
  //   그래서 '수정'이 아니라 '의학적 재검토(lastReviewed)' 로 정직하게 표기한다.
  const isoReviewed = (col as any).reviewedAt ? new Date((col as any).reviewedAt).toISOString() : ''
  // 일어판 존재 시 hreflang ja 쌍 출력 (slug 목록만 가볍게 조회)
  const jpSlugs = await getJpColSlugs(r2)
  const hasJp = !!col.slug && jpSlugs.has(col.slug)
  const revDateStr = isoReviewed
    ? new Date(isoReviewed).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
    : ''
  // v5.52 인용 승격: 본문의 DOI 인용을 위첨자 번호로 바꾸고 참고문헌 블록을 만든다.
  const { body: colCited, refs: colRefs } = enrichCitations(col.content || '')
  const colRefsHtml = renderRefs(colRefs)
  // v5.53 순서 중요: 인용 승격 → 제목 승격(E) → 문맥 링크(A) → 앵커 ID·목차(B)
  //   링크를 먼저 심으면 제목 정규식이 <a>를 물고, 앵커 ID를 먼저 달면 링커가 제목을 못 거른다.
  const colEncItems = await getEncItems(c).catch(() => [] as any[])
  // ★ v5.61 ⑦ 에디터 잔재 style 을 파이프라인 맨 앞에서 걷어낸다.
  //   (링크·앵커를 심은 뒤에 걷어내면 우리가 넣은 style 까지 지워진다.)
  // ★ v5.63 ② 같은 진료 도메인의 다른 컬럼을 본문 문맥 링크 후보로 넘긴다.
  const colSelfDom = colDomains(col)
  const colSibs = all
    .filter((x: any) => x.status === 'published' && colSlug(x) !== colSlug(col) && (x as any).focusKeyword)
    .map((x: any) => ({ x, ov: [...colDomains(x)].filter(d => colSelfDom.has(d)).length }))
    .filter(o => o.ov > 0)
    .sort((a, b) => b.ov - a.ov)
    .slice(0, 24)
    .map(o => ({ slug: colSlug(o.x), title: o.x.title, focusKeyword: (o.x as any).focusKeyword, overlap: o.ov }))
  const colLinked = autolinkColumnBody(promoteHeadings(stripEditorStyles(colCited)), colEncItems as any[], 14, colSibs, colSlug(col),
    `${col.title || ''} ${(col as any).focusKeyword || ''} ${col.category || ''}`)
  // ★ v5.63 ③ 삽화는 목차 계산 전에 넣는다(섹션 번호를 흔들지 않도록).
  const colFigured = (col as any).bodyFigure
    ? insertBodyFigure(colLinked, String((col as any).bodyFigure), String(col.title || '치과 진료 도해'))
    : colLinked
  const { body: colBody, toc: colToc } = buildToc(colFigured)
  const colTocHtml = renderColToc(colToc)
  // ★ v5.61 ④ AI 검색이 인용할 「이 글의 결론」 요약
  const colSummaryHtml = renderColSummary(colBody, colToc)
  const colAbout = medicalAbout(col.title || '', (col as any).focusKeyword || '')
  const colWordCount = htmlText(colBody).replace(/\s+/g, '').length
  const citationLd = colRefs.length
    ? `"citation":[${colRefs.map(r => `{"@type":"ScholarlyArticle","name":"${jEsc(r.journal || r.label)}","identifier":"https://doi.org/${r.doi}","url":"https://doi.org/${r.doi}"}`).join(',')}],`
    : ''

  // v5.52: 인용 승격 후 본문(colBody)을 쓴다. 원문을 쓰면 발췌·FAQ 스키마에
  //         "[Al-Khabbaz AK et al., 2007, …, DOI: 10.1902/…]" 서지 덩어리가 그대로 섞였다.
  const plainExcerpt = htmlText(colBody).slice(0, 160)

  // FAQ Schema용: 본문에서 h2/h3→다음텍스트 쌍 추출 (AEO 최적화)
  const faqPairs: {q: string; a: string}[] = []
  const contentStr = colBody
  const headingRegex = /<(h[23])[^>]*>(.*?)<\/\1>/gi
  let hMatch
  while ((hMatch = headingRegex.exec(contentStr)) !== null) {
    const question = htmlText(hMatch[2])
    if (!question || question.length < 5) continue
    // 제목 뒤 텍스트를 다음 h2/h3 전까지 추출
    const afterH = contentStr.slice(hMatch.index + hMatch[0].length)
    const nextHIdx = afterH.search(/<h[23]/i)
    const segment = nextHIdx > 0 ? afterH.slice(0, nextHIdx) : afterH.slice(0, 1000)
    const answer = htmlText(segment).slice(0, 300)
    if (answer.length >= 20) faqPairs.push({ q: question, a: answer })
  }
  // v5.49: 문자열 수동 조립 → JSON.stringify 로 교체 (따옴표/개행 파싱 실패 6건 원인 제거)
  const faqSchema = faqPairs.length >= 2 ? `
<!-- FAQPage Schema (AEO) -->
<script type="application/ld+json">
${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqPairs.slice(0, 8).map(f => ({
    '@type': 'Question',
    name: f.q.replace(/\s+/g, ' ').trim(),
    acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/\s+/g, ' ').trim() },
  })),
}).replace(/</g, '\\u003c')}
</script>` : ''
  
  // SEO 메타필드 활용 (에디터에서 입력한 값 우선, 없으면 자동 생성)
  const seoTitle = String(col.metaTitle || col.title || '').replace(/\s+/g, ' ').trim()
  // v5.49: metaDescription 자체가 「"…」로 시작하면 속성 조기 종료 → attrEsc 로 방어. 빈 값이면 title 폴백까지.
  const seoDesc = String(col.metaDescription || plainExcerpt || `${col.title || ''} — 서울비디치과 ${col.doctorName || '원장'} 컬럼`).replace(/\s+/g, ' ').trim()
  const rawThumb = col.thumbnailImage || ''
  const ogImage = rawThumb.startsWith('http') ? rawThumb : rawThumb ? `https://bdbddc.com${rawThumb}` : 'https://bdbddc.com/images/og-image-v2.jpg?v=sq1'
  const doctorNameClean = (col.doctorName || '').replace(' 원장', '')
  const focusKw = col.focusKeyword || ''
  // ai-summary: 포커스 키워드 포함 요약
  const aiSummary = `${seoTitle} — 서울비디치과 ${col.doctorName || ''} ${focusKw ? '| ' + focusKw : ''}`

  // 의사 상세 정보
  const COL_DOCTOR_INFO: Record<string, { specialty: string }> = {
    moon: { specialty: '대표원장' },
    kim: { specialty: '대표원장 · 통합치의학과 전문의' },
    hyun: { specialty: '대표원장 · 통합치의학과 전문의' },
    lee: { specialty: '임플란트센터' },
    choi: { specialty: '통합진료센터' },
    kang: { specialty: '통합진료센터' },
    'park-sb': { specialty: '통합진료센터' },
    lim: { specialty: '교정과' },
    'kim-mg': { specialty: '교정과' },
    'kang-mj': { specialty: '보존과' },
    jo: { specialty: '보존과' },
    'kim-mj': { specialty: '소아치과' },
    seo: { specialty: '소아치과' },
    park: { specialty: '소아치과' },
    'lee-bm': { specialty: '구강내과' },
  }
  const drInfo = COL_DOCTOR_INFO[doctorSlug] || { specialty: '치과의사' }

  // ===== 관련 컬럼 (같은 저자 or 전체에서 최신 5개, 자기 자신 제외) =====
  // v5.49: 최신순 고정 → 토픽 유사도 기반 (링크 고아 69건 해소)
  const otherCols = relatedColumns(all, col, 6)
  const relatedColumnsHtml = otherCols.length > 0 ? `
<!-- 관련 컬럼 내부 링크 블록 (SEO 토픽 클러스터) -->
<section style="margin-top:40px;padding:28px 24px;background:linear-gradient(135deg,#faf7f3 0%,#f5f0eb 100%);border-radius:20px;border:1px solid #ede6dd;">
<h2 style="font-size:1.1rem;font-weight:800;color:#6B4226;margin:0 0 16px;display:flex;align-items:center;gap:8px;"><i class="fas fa-pen-nib"></i> 다른 컬럼도 읽어보세요</h2>
<div style="display:flex;flex-direction:column;gap:10px;">
${otherCols.map((rc: any) => {
  const rcDate = new Date(rc.createdAt || Date.now()).toLocaleDateString('ko-KR', { month:'short', day:'numeric' })
  const rcExcerpt = htmlText(rc.content).slice(0, 60) + '...'
  return `<a href="/column/${colSlug(rc)}" title="${attrEsc(rc.title)}" style="display:flex;align-items:center;gap:14px;padding:14px 16px;background:#fff;border-radius:14px;text-decoration:none;color:inherit;border:1px solid #ede6dd;transition:all .2s;">
${rc.thumbnailImage ? picture(rc.thumbnailImage, rc.title, 'width="56" height="56" style="width:56px;height:56px;border-radius:10px;object-fit:cover;"', 'flex-shrink:0;display:block;width:56px;height:56px;') : `<div style="width:56px;height:56px;border-radius:10px;background:#f5f0eb;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fas fa-pen-nib" style="color:#d4c5b3;font-size:1.2rem;"></i></div>`}
<div style="min-width:0;flex:1;">
<div style="font-size:.92rem;font-weight:700;color:#333;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${rc.title}</div>
<div style="font-size:.78rem;color:#999;margin-top:3px;">${rc.doctorName || ''} · ${rcDate}</div>
</div>
</a>`
}).join('\n')}
</div>
</section>` : ''

  // ===== 관련 치료 페이지 매핑 (키워드 기반) =====
  // v5.49: 임플란트 편중 해소 — 74건 컬럼의 12개 토픽 클러스터 전부 커버
  const COLUMN_TREATMENT_MAP: Record<string, { href: string, label: string, icon: string }[]> = {
    // ── 임플란트 ──
    '임플란트': [
      { href: '/treatments/implant', label: '임플란트 센터', icon: 'fas fa-tooth' },
      { href: '/guide/implant', label: '임플란트 가이드', icon: 'fas fa-book-open' },
      { href: '/guide/regret/implant', label: '임플란트 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/bridge-vs-implant', label: '브릿지 vs 임플란트 비교', icon: 'fas fa-scale-balanced' },
    ],
    'implant': [ { href: '/treatments/implant', label: '임플란트 센터', icon: 'fas fa-tooth' } ],
    '수면': [ { href: '/treatments/implant-sedation', label: '수면 임플란트', icon: 'fas fa-moon' } ],
    '마취': [ { href: '/treatments/sedation', label: '수면·의식하진정', icon: 'fas fa-moon' } ],
    '공포': [ { href: '/treatments/sedation', label: '수면·의식하진정', icon: 'fas fa-moon' } ],
    '뼈이식': [
      { href: '/treatments/implant-sinus-lift', label: '뼈이식·상악동거상술', icon: 'fas fa-bone' },
      { href: '/guide/regret/bone-graft', label: '뼈이식 후회 사례', icon: 'fas fa-triangle-exclamation' },
    ],
    '전악': [ { href: '/treatments/implant-full-mouth', label: '전악 임플란트', icon: 'fas fa-teeth' } ],
    '즉시': [ { href: '/treatments/implant-immediate', label: '즉시 임플란트', icon: 'fas fa-bolt' } ],
    '재수술': [ { href: '/treatments/implant-revision', label: '임플란트 재수술', icon: 'fas fa-rotate-left' } ],
    // ── 사랑니 ──
    '사랑니': [
      { href: '/treatments/wisdom-tooth', label: '사랑니 발치', icon: 'fas fa-tooth' },
      { href: '/guide/wisdom-tooth', label: '사랑니 가이드', icon: 'fas fa-book-open' },
      { href: '/guide/regret/wisdom-tooth', label: '사랑니 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/wisdom-extraction-vs-wait', label: '사랑니 발치 vs 지켜보기', icon: 'fas fa-scale-balanced' },
    ],
    '발치': [ { href: '/treatments/wisdom-tooth', label: '사랑니 발치', icon: 'fas fa-tooth' } ],
    // ── 잇몸 · 치주 ──
    '잇몸': [
      { href: '/treatments/gum', label: '잇몸치료', icon: 'fas fa-teeth' },
      { href: '/treatments/periodontitis', label: '치주염 치료', icon: 'fas fa-notes-medical' },
      { href: '/guide/regret/gum', label: '잇몸치료 후회 사례', icon: 'fas fa-triangle-exclamation' },
    ],
    '치주': [
      { href: '/treatments/periodontitis', label: '치주염 치료', icon: 'fas fa-notes-medical' },
      { href: '/treatments/gum-surgery', label: '잇몸수술', icon: 'fas fa-scissors' },
    ],
    '스케일링': [
      { href: '/treatments/scaling', label: '스케일링', icon: 'fas fa-teeth' },
      { href: '/guide/scaling', label: '스케일링 가이드', icon: 'fas fa-book-open' },
    ],
    '치석': [ { href: '/treatments/scaling', label: '스케일링', icon: 'fas fa-teeth' } ],
    // ── 신경치료 ──
    '신경치료': [
      { href: '/treatments/root-canal', label: '신경치료', icon: 'fas fa-tooth' },
      { href: '/guide/root-canal', label: '신경치료 가이드', icon: 'fas fa-book-open' },
      { href: '/guide/regret/root-canal', label: '신경치료 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/root-canal-vs-implant', label: '신경치료 vs 임플란트 비교', icon: 'fas fa-scale-balanced' },
    ],
    '근관': [ { href: '/treatments/root-canal', label: '신경치료', icon: 'fas fa-tooth' } ],
    '재신경': [ { href: '/treatments/re-root-canal', label: '재신경치료', icon: 'fas fa-rotate-left' } ],
    '치근단': [ { href: '/treatments/apicoectomy', label: '치근단 수술', icon: 'fas fa-scissors' } ],
    // ── 미백 · 심미 ──
    '미백': [
      { href: '/treatments/whitening', label: '치아미백', icon: 'fas fa-star' },
      { href: '/guide/whitening', label: '미백 가이드', icon: 'fas fa-book-open' },
      { href: '/guide/regret/whitening', label: '미백 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/self-vs-office-whitening', label: '셀프 vs 치과 미백 비교', icon: 'fas fa-scale-balanced' },
    ],
    '변색': [
      { href: '/treatments/whitening', label: '치아미백', icon: 'fas fa-star' },
      { href: '/treatments/glownate', label: '글로우네이트 라미네이트', icon: 'fas fa-gem' },
    ],
    '라미네이트': [
      { href: '/treatments/glownate', label: '글로우네이트 라미네이트', icon: 'fas fa-gem' },
      { href: '/guide/laminate', label: '라미네이트 가이드', icon: 'fas fa-book-open' },
      { href: '/guide/compare/glownate-vs-laminate', label: '글로우네이트 vs 라미네이트', icon: 'fas fa-scale-balanced' },
    ],
    '앞니': [
      { href: '/treatments/glownate', label: '글로우네이트 라미네이트', icon: 'fas fa-gem' },
      { href: '/guide/regret/front-teeth', label: '앞니 치료 후회 사례', icon: 'fas fa-triangle-exclamation' },
    ],
    '심미': [ { href: '/treatments/aesthetic', label: '심미치료', icon: 'fas fa-gem' } ],
    // ── 예방 · 구강위생 ──
    '충치': [
      { href: '/treatments/cavity', label: '충치치료', icon: 'fas fa-tooth' },
      { href: '/treatments/prevention', label: '예방치과', icon: 'fas fa-shield-halved' },
    ],
    '양치': [
      { href: '/treatments/prevention', label: '예방치과', icon: 'fas fa-shield-halved' },
      { href: '/guide/compare/mouthwash-vs-brushing', label: '가글 vs 양치 비교', icon: 'fas fa-scale-balanced' },
    ],
    '치실': [
      { href: '/treatments/prevention', label: '예방치과', icon: 'fas fa-shield-halved' },
      { href: '/guide/compare/floss-vs-interdental-brush', label: '치실 vs 치간칫솔 비교', icon: 'fas fa-scale-balanced' },
      { href: '/guide/compare/floss-vs-water-flosser', label: '치실 vs 워터픽 비교', icon: 'fas fa-scale-balanced' },
    ],
    '치간칫솔': [ { href: '/guide/compare/floss-vs-interdental-brush', label: '치실 vs 치간칫솔 비교', icon: 'fas fa-scale-balanced' } ],
    '워터픽': [ { href: '/guide/compare/floss-vs-water-flosser', label: '치실 vs 워터픽 비교', icon: 'fas fa-scale-balanced' } ],
    '전동칫솔': [ { href: '/guide/compare/electric-vs-manual-toothbrush', label: '전동칫솔 vs 일반칫솔 비교', icon: 'fas fa-scale-balanced' } ],
    '가글': [ { href: '/guide/compare/mouthwash-vs-brushing', label: '가글 vs 양치 비교', icon: 'fas fa-scale-balanced' } ],
    '구강청결제': [ { href: '/guide/compare/mouthwash-vs-brushing', label: '가글 vs 양치 비교', icon: 'fas fa-scale-balanced' } ],
    '예방': [ { href: '/treatments/prevention', label: '예방치과', icon: 'fas fa-shield-halved' } ],
    '구취': [ { href: '/treatments/prevention', label: '예방치과', icon: 'fas fa-shield-halved' } ],
    '레진': [
      { href: '/treatments/resin', label: '레진치료', icon: 'fas fa-tooth' },
      { href: '/guide/regret/resin', label: '레진 후회 사례', icon: 'fas fa-triangle-exclamation' },
    ],
    // ── 소아 ──
    '유치': [ { href: '/treatments/pediatric', label: '소아치과', icon: 'fas fa-child' } ],
    '아이': [ { href: '/treatments/pediatric', label: '소아치과', icon: 'fas fa-child' } ],
    '어린이': [ { href: '/treatments/pediatric', label: '소아치과', icon: 'fas fa-child' } ],
    '소아': [ { href: '/treatments/pediatric', label: '소아치과', icon: 'fas fa-child' } ],
    '불소': [ { href: '/treatments/pediatric', label: '소아치과', icon: 'fas fa-child' } ],
    '실런트': [ { href: '/treatments/pediatric', label: '소아치과', icon: 'fas fa-child' } ],
    '손가락': [ { href: '/treatments/pediatric', label: '소아치과', icon: 'fas fa-child' } ],
    // ── 교정 ──
    '교정': [
      { href: '/treatments/orthodontics', label: '치아교정', icon: 'fas fa-teeth-open' },
      { href: '/guide/orthodontics', label: '교정 가이드', icon: 'fas fa-book-open' },
      { href: '/guide/regret/orthodontics', label: '교정 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/extraction-vs-nonextraction', label: '발치 vs 비발치 교정', icon: 'fas fa-scale-balanced' },
    ],
    '인비절라인': [
      { href: '/treatments/invisalign', label: '인비절라인 센터', icon: 'fas fa-teeth-open' },
      { href: '/guide/invisalign', label: '인비절라인 가이드', icon: 'fas fa-book-open' },
      { href: '/guide/compare/braces-vs-invisalign', label: '브라켓 vs 인비절라인', icon: 'fas fa-scale-balanced' },
    ],
    '투명교정': [ { href: '/treatments/invisalign', label: '인비절라인 센터', icon: 'fas fa-teeth-open' } ],
    '유지장치': [ { href: '/guide/regret/retainer', label: '유지장치 후회 사례', icon: 'fas fa-triangle-exclamation' } ],
    '부정교합': [ { href: '/guide/regret/malocclusion', label: '부정교합 후회 사례', icon: 'fas fa-triangle-exclamation' } ],
    // ── 턱관절 · 이갈이 ──
    '턱관절': [
      { href: '/treatments/tmj', label: '턱관절 치료', icon: 'fas fa-head-side-mask' },
      { href: '/treatments/oral-medicine', label: '구강내과', icon: 'fas fa-notes-medical' },
    ],
    '이갈이': [
      { href: '/treatments/bruxism', label: '이갈이·교합안정장치', icon: 'fas fa-teeth' },
      { href: '/guide/regret/bruxism', label: '이갈이 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/nightguard-vs-botox', label: '나이트가드 vs 보톡스', icon: 'fas fa-scale-balanced' },
    ],
    '악물': [ { href: '/treatments/bruxism', label: '이갈이·교합안정장치', icon: 'fas fa-teeth' } ],
    // ── 외상 · 응급 ──
    '외상': [ { href: '/treatments/emergency', label: '치과 응급', icon: 'fas fa-kit-medical' } ],
    '응급': [ { href: '/treatments/emergency', label: '치과 응급', icon: 'fas fa-kit-medical' } ],
    '깨진': [
      { href: '/treatments/emergency', label: '치과 응급', icon: 'fas fa-kit-medical' },
      { href: '/guide/regret/tooth-crack', label: '치아 파절 후회 사례', icon: 'fas fa-triangle-exclamation' },
    ],
    '부러': [ { href: '/treatments/emergency', label: '치과 응급', icon: 'fas fa-kit-medical' } ],
    '마우스가드': [ { href: '/treatments/bruxism', label: '이갈이·교합안정장치', icon: 'fas fa-teeth' } ],
    // ── 보철 ──
    '크라운': [
      { href: '/treatments/crown', label: '크라운', icon: 'fas fa-crown' },
      { href: '/guide/regret/crown', label: '크라운 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/zirconia-vs-gold-crown', label: '지르코니아 vs 골드 크라운', icon: 'fas fa-scale-balanced' },
    ],
    '브릿지': [
      { href: '/treatments/bridge', label: '브릿지', icon: 'fas fa-bridge' },
      { href: '/guide/regret/bridge', label: '브릿지 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/bridge-vs-implant', label: '브릿지 vs 임플란트 비교', icon: 'fas fa-scale-balanced' },
    ],
    '틀니': [
      { href: '/treatments/denture', label: '틀니', icon: 'fas fa-teeth' },
      { href: '/treatments/implant-overdenture', label: '임플란트 오버덴처', icon: 'fas fa-teeth' },
      { href: '/guide/denture', label: '틀니 가이드', icon: 'fas fa-book-open' },
      { href: '/guide/compare/denture-vs-implant', label: '틀니 vs 임플란트 비교', icon: 'fas fa-scale-balanced' },
    ],
    '인레이': [
      { href: '/treatments/inlay', label: '인레이·온레이', icon: 'fas fa-tooth' },
      { href: '/guide/regret/inlay', label: '인레이 후회 사례', icon: 'fas fa-triangle-exclamation' },
      { href: '/guide/compare/resin-vs-inlay', label: '레진 vs 인레이 비교', icon: 'fas fa-scale-balanced' },
    ],
    '지르코니아': [ { href: '/treatments/crown', label: '크라운', icon: 'fas fa-crown' } ],
    '보철': [ { href: '/treatments/crown', label: '크라운', icon: 'fas fa-crown' } ],
    // ── 공통 ──
    '가격': [
      { href: '/pricing', label: '비용 안내', icon: 'fas fa-won-sign' },
      { href: '/guide/insurance', label: '건강보험 적용 가이드', icon: 'fas fa-file-invoice' },
    ],
    '비용': [ { href: '/pricing', label: '비용 안내', icon: 'fas fa-won-sign' } ],
    '보험': [ { href: '/guide/insurance', label: '건강보험 적용 가이드', icon: 'fas fa-file-invoice' } ],
    '통증': [ { href: '/treatments/sedation', label: '수면·의식하진정', icon: 'fas fa-moon' } ],
    '시린': [ { href: '/treatments/cavity', label: '충치치료', icon: 'fas fa-tooth' } ],
    '병원 선택': [ { href: '/guide/cheonan-dentist-choice', label: '천안 치과 고르는 법', icon: 'fas fa-magnifying-glass' } ],
  }
  // v5.49: 매칭 소스 확대 (metaTitle · slug · 본문 앞부분까지)
  const titleLower = [col.title, col.metaTitle, col.focusKeyword, col.category, col.slug, htmlText(col.content).slice(0, 400)].filter(Boolean).join(' ')
  const matchedTreatments = new Map<string, { href: string, label: string, icon: string }>()
  for (const [kw, treats] of Object.entries(COLUMN_TREATMENT_MAP)) {
    if (titleLower.includes(kw)) {
      for (const t of treats) {
        if (!matchedTreatments.has(t.href)) matchedTreatments.set(t.href, t)
      }
    }
  }
  // 기본 링크: 홈, 의료진, 예약, 가격
  const defaultLinks = [
    { href: '/', label: '서울비디치과 홈', icon: 'fas fa-home' },
    { href: '/doctors/', label: '의료진 소개', icon: 'fas fa-user-md' },
    { href: '/pricing', label: '비용 안내', icon: 'fas fa-won-sign' },
    { href: '/area/cheonan', label: '천안 치과', icon: 'fas fa-map-marker-alt' },
    { href: '/area/asan', label: '아산 치과', icon: 'fas fa-map-marker-alt' },
  ]
  // ★ v5.61 ⑥ 진료 도메인(v5.60 태그) 기반 우선 배치.
  //   기존 키워드 매칭만 쓰면 임플란트 글에도 18개 진료과가 뭉뚱그려 나왔다.
  //   환자가 방금 읽은 주제의 진료 페이지를 맨 앞에 둔다 — 읽기에서 예약으로 넘기는 구간.
  const domTreat: { href: string; label: string; icon: string }[] = []
  for (const d of colDomains(col)) {
    for (const t of (DOMAIN_TREATMENT[d] || [])) {
      if (!domTreat.some(x => x.href === t.href)) domTreat.push({ ...t, icon: 'fas fa-tooth' })
    }
  }
  // v6.12: 백서(guide/regret·compare) 링크는 slice에 밀리지 않게 별도 슬롯 보장.
  //   메뉴에서 백서를 숨긴 대신(v6.11) 칼럼→백서 링크 주스는 여기서 흘려보낸다.
  const kwOnly = [...matchedTreatments.values()].filter(t => !domTreat.some(x => x.href === t.href))
  const kwGuide = kwOnly.filter(t => t.href.startsWith('/guide/regret') || t.href.startsWith('/guide/compare'))
  const kwOther = kwOnly.filter(t => !kwGuide.includes(t))
  const treatmentLinks = [...[...domTreat, ...kwOther].slice(0, 5), ...kwGuide.slice(0, 3)]
  const relatedTreatmentsHtml = `
<!-- 관련 치료 + 네비게이션 내부 링크 (SEO 양방향 링크) -->
<section style="margin-top:20px;padding:24px;background:linear-gradient(135deg,#f0f4f8 0%,#e8eef5 100%);border-radius:20px;border:1px solid #dde4ed;">
${treatmentLinks.length > 0 ? `<h2 style="font-size:1rem;font-weight:800;color:#3b5998;margin:0 0 12px;display:flex;align-items:center;gap:8px;"><i class="fas fa-stethoscope"></i> 관련 진료 안내</h2>
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
${treatmentLinks.map(t => `<a href="${t.href}" style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;background:#fff;border-radius:50px;text-decoration:none;color:#3b5998;font-size:.84rem;font-weight:600;border:1px solid #dde4ed;transition:all .2s;"><i class="${t.icon}" style="font-size:.8rem;"></i> ${t.label}</a>`).join('\n')}
</div>` : ''}
<h3 style="font-size:.9rem;font-weight:700;color:#666;margin:0 0 10px;display:flex;align-items:center;gap:6px;"><i class="fas fa-compass"></i> 바로가기</h3>
<div style="display:flex;flex-wrap:wrap;gap:8px;">
${defaultLinks.map(t => `<a href="${t.href}" style="display:inline-flex;align-items:center;gap:5px;padding:7px 14px;background:#fff;border-radius:50px;text-decoration:none;color:#666;font-size:.82rem;font-weight:500;border:1px solid #e0e0e0;transition:all .2s;"><i class="${t.icon}" style="font-size:.75rem;color:#999;"></i> ${t.label}</a>`).join('\n')}
</div>
</section>`

  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
${TRACKING_HEAD}
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${attrEsc(seoTitle)} | 원장 컬럼 — 서울비디치과</title>
<meta name="description" content="${attrEsc(seoDesc)}">
<meta name="ai-summary" content="${attrEsc(aiSummary)}">
${focusKw ? `<meta name="keywords" content="${attrEsc(focusKw)},서울비디치과,원장컬럼,천안치과">` : ''}
<meta name="author" content="${attrEsc(col.doctorName || '서울비디치과')}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="https://bdbddc.com/column/${colSlug(col)}">
${hasJp ? `<link rel="alternate" hreflang="ko" href="https://bdbddc.com/column/${col.slug}">
<link rel="alternate" hreflang="ja" href="https://bdbddc.com/jp/column/${col.slug}">
<link rel="alternate" hreflang="x-default" href="https://bdbddc.com/column/${col.slug}">` : ''}
<meta property="og:title" content="${attrEsc(seoTitle)} | 서울비디치과">
<meta property="og:description" content="${attrEsc(seoDesc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="https://bdbddc.com/column/${colSlug(col)}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ko_KR">
<meta property="og:site_name" content="서울비디치과">
<meta property="article:author" content="https://bdbddc.com/doctors/${doctorSlug}">
<meta property="article:published_time" content="${isoDate}">
${isoUpdated !== isoDate ? `<meta property="article:modified_time" content="${isoUpdated}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${attrEsc(seoTitle)} | 서울비디치과">
<meta name="twitter:description" content="${attrEsc(seoDesc)}">
<meta name="twitter:image" content="${ogImage}">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/images/icons/favicon-96.png?v=2"><link rel="icon" type="image/svg+xml" href="/images/icons/favicon.svg?v=2">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
<link rel="stylesheet" href="/css/site-v5.css?v=91b2be45">
<!-- BreadcrumbList -->
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"홈","item":"https://bdbddc.com/"},{"@type":"ListItem","position":2,"name":"원장 컬럼","item":"https://bdbddc.com/column/"},{"@type":"ListItem","position":3,"name":"${jEsc(col.title)}","item":"https://bdbddc.com/column/${colSlug(col)}"}]}
</script>
<!-- Article Schema -->
<script type="application/ld+json">
{
  "@context":"https://schema.org",
  "@type":["Article","MedicalWebPage"],
  "headline":"${jEsc(seoTitle)}",
  "description":"${jEsc(seoDesc)}",
  "author":{
    "@type":"Person",
    "@id":"https://bdbddc.com/#${encodeURIComponent(doctorNameClean)}",
    "name":"${jEsc(col.doctorName || '서울비디치과')}",
    "jobTitle":"${jEsc(drInfo.specialty || '치과의사')}",
    "url":"https://bdbddc.com/doctors/${doctorSlug}",
    "alumniOf":{"@type":"CollegeOrUniversity","name":"서울대학교 치의학대학원"},
    "worksFor":{"@type":"Dentist","@id":"https://bdbddc.com/#dentist","name":"서울비디치과","address":{"@type":"PostalAddress","addressLocality":"천안시","addressRegion":"충청남도","addressCountry":"KR"}},
    "sameAs":["https://bdbddc.com/doctors/${doctorSlug}"]
  },
  "datePublished":"${isoDate}",
  "dateModified":"${isoUpdated || isoDate}",
  "url":"https://bdbddc.com/column/${colSlug(col)}",
  "mainEntityOfPage":{"@type":"WebPage","@id":"https://bdbddc.com/column/${colSlug(col)}"},
  "image":"${ogImage}",
  "publisher":{
    "@type":"Organization",
    "@id":"https://bdbddc.com/#org",
    "name":"서울비디치과",
    "url":"https://bdbddc.com",
    "logo":{"@type":"ImageObject","url":"https://bdbddc.com/images/og-image-v2.jpg?v=sq1"}
  },
  ${citationLd}
  "reviewedBy":{"@type":"Person","name":"${jEsc(col.doctorName || '문석준 원장')}","jobTitle":"${jEsc(drInfo.specialty || '치과의사')}","url":"https://bdbddc.com/doctors/${doctorSlug}"},
  "lastReviewed":"${(isoReviewed || isoUpdated || isoDate).split('T')[0]}",
  "wordCount":${colWordCount},
  "about":{"@type":"${colAbout.type}","name":"${jEsc(colAbout.name)}"},
  "specialty":"Dentistry",
  "audience":{"@type":"MedicalAudience","audienceType":"Patient"},
  "inLanguage":"ko",
  ${focusKw ? `"keywords":"${jEsc(focusKw)}",` : ''}
  "isPartOf":{"@type":"Blog","name":"서울비디치과 원장 컬럼","url":"https://bdbddc.com/column/"}
}
</script>
<!-- Dentist Schema -->
<script type="application/ld+json">{
  "@context":"https://schema.org",
  "@type":"Dentist",
  "@id":"https://bdbddc.com/#dentist",
  "name":"서울비디치과",
  "telephone":"+82-41-415-2892",
  "address":{"@type":"PostalAddress","streetAddress":"불당34길 14, 1~5층","addressLocality":"천안시 서북구 불당동","addressRegion":"충청남도","addressCountry":"KR"},
  "sameAs":["https://www.instagram.com/seoul_bddc","https://pf.kakao.com/_Cxivlxb","https://www.youtube.com/@BDtube","https://naver.me/5yPnKmqQ"],
  "speakableSpecification":{"@type":"SpeakableSpecification","cssSelector":[".col-detail-header h1",".col-detail-body h2",".col-detail-body h3"]}
}</script>
${faqSchema}
<style>
${COL_DETAIL_CSS}</style>
</head>
<body>
${ssrHeader()}
<main>
<div class="col-detail">
<nav style="font-size:.85rem;color:#888;margin-bottom:20px;">
<a href="/" style="color:#6B4226;text-decoration:none;">홈</a> &gt;
<a href="/column/" style="color:#6B4226;text-decoration:none;">원장 컬럼</a> &gt;
<span>${col.title}</span>
</nav>
<div class="col-detail-header">
<h1>${col.title}</h1>
<div class="col-meta-badges">
${col.category ? `<span class="col-meta-badge cat"><i class="fas fa-tag"></i> ${col.category}</span>` : ''}
<span class="col-meta-badge date"><i class="far fa-calendar"></i> ${dateStr}</span>
${isoUpdated && isoUpdated !== isoDate ? `<span class="col-meta-badge upd"><i class="fas fa-rotate"></i> 최종 수정 ${new Date(isoUpdated).toLocaleDateString('ko-KR', { year:'numeric', month:'long', day:'numeric' })}</span>` : ''}
<span class="col-meta-badge rev"><i class="fas fa-user-doctor"></i> ${col.doctorName || '문석준 원장'} 감수</span>${revDateStr ? `<span class="col-meta-badge rev"><i class="fas fa-clipboard-check"></i> ${revDateStr} 재검토</span>` : ''}
</div>
</div>

<!-- Author Card (Top) -->
${doctorSlug ? `<a href="/doctors/${doctorSlug}" class="col-author-card">
<div class="col-author-avatar">
<picture>
<source srcset="/images/doctors/${doctorSlug}-profile.webp" type="image/webp">
<img src="/images/doctors/${doctorSlug}-profile.jpg" alt="${col.doctorName}" onerror="this.parentElement.parentElement.innerHTML='<div class=\\'avatar-fallback\\'>${(col.doctorName || '').charAt(0)}</div>'">
</picture>
</div>
<div class="col-author-info">
<div class="col-author-name">${col.doctorName || ''} <span class="verified"><i class="fas fa-check"></i></span></div>
<div class="col-author-specialty">${drInfo.specialty}</div>
<div class="col-author-org">서울비디치과</div>
</div>
</a>` : `<div class="col-author-card" style="cursor:default;">
<div class="col-author-avatar"><div class="avatar-fallback">${(col.doctorName || '서').charAt(0)}</div></div>
<div class="col-author-info">
<div class="col-author-name">${col.doctorName || '서울비디치과'}</div>
<div class="col-author-specialty">치과의사</div>
<div class="col-author-org">서울비디치과</div>
</div>
</div>`}

${col.thumbnailImage ? `<div class="col-detail-hero-img${/^\/api\/images\//.test(String(col.thumbnailImage)) ? ' col-hero-sq' : ''}">${picture(col.thumbnailImage, col.title, /^\/api\/images\//.test(String(col.thumbnailImage)) ? 'width="1024" height="1024"' : 'width="1376" height="768"')}</div>` : ''}
${colSummaryHtml}
${colTocHtml}
<div class="col-detail-body">${colBody}</div>
${colRefsHtml}

<!-- Author Box (Bottom) -->
${doctorSlug ? `<div class="col-author-box">
<div class="col-author-box-avatar">
<picture>
<source srcset="/images/doctors/${doctorSlug}-profile.webp" type="image/webp">
<img src="/images/doctors/${doctorSlug}-profile.jpg" alt="${col.doctorName}" onerror="this.parentElement.parentElement.innerHTML='<div class=\\'avatar-fallback\\'>${(col.doctorName || '').charAt(0)}</div>'">
</picture>
</div>
<div class="col-author-box-info">
<div class="author-label">Written by</div>
<div class="author-name-line">${col.doctorName || ''} <span class="verified"><i class="fas fa-check"></i></span></div>
<div class="author-spec">${drInfo.specialty}</div>
<div class="author-org">서울비디치과 · 충남 천안시 서북구 불당34길 14</div>
</div>
<div class="col-author-box-link">
<a href="/doctors/${doctorSlug}"><i class="fas fa-user-md"></i> 프로필 보기</a>
</div>
</div>` : ''}

${relatedColumnsHtml}
${relatedTreatmentsHtml}

<div class="col-detail-footer">
<a href="/column/" style="display:inline-flex;align-items:center;gap:6px;padding:10px 24px;background:#f5f0eb;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:.88rem;"><i class="fas fa-arrow-left"></i> 컬럼 목록</a>
<a href="/reservation" style="display:inline-flex;align-items:center;gap:6px;padding:10px 24px;background:#6B4226;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:.88rem;"><i class="fas fa-calendar-check"></i> 진료 예약</a>
</div>
</div>
</main>
${ssrMobileNav()}
<script src="/js/main.js?v=20260921" defer></script>
<script src="/js/gnb-v2.js?v=20261014retreatment2" defer></script>
<script>
fetch('/api/views', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({page_type:'column',page_id:'${id}'})}).catch(function(){});
</script>
<script src="/js/lang-switcher.js" defer></script>
</body>
</html>`)
})

// ============================================
// ★ 일어(jp) 컬럼 — R2 data/columns-jp.json 서빙 (2026-08-12)
//   국문 R2 원본은 건드리지 않고 별도 JSON에 86편 번역본을 둔다.
//   SSR 파이프라인 재사용: enrichCitations(DOI, 언어무관) → promoteHeadings →
//   stripEditorStyles → insertBodyFigure → buildToc. autolinkColumnBody 는
//   한국어 focusKeyword 매칭 전제라 일어판에서는 생략(과링크 방지).
// ============================================
const COLUMNS_JP_JSON_KEY = 'data/columns-jp.json'
async function getColumnsJp(r2: R2Bucket): Promise<any[]> {
  try {
    const obj = await r2.get(COLUMNS_JP_JSON_KEY)
    if (!obj) return []
    const data = await obj.json() as any
    return Array.isArray(data) ? data : []
  } catch { return [] }
}

// 일어판 존재 slug 목록 (국문 상세 hreflang ja 조건부 출력용)
// — columns-jp.json(1.5MB) 대신 slug 목록(~5KB)만 로드. isolate 수명 동안 캐시.
const COLUMNS_JP_SLUGS_KEY = 'data/columns-jp-slugs.json'
let _jpColSlugsCache: { set: Set<string>; at: number } | null = null
async function getJpColSlugs(r2: R2Bucket): Promise<Set<string>> {
  const now = Date.now()
  if (_jpColSlugsCache && now - _jpColSlugsCache.at < 5 * 60 * 1000) return _jpColSlugsCache.set
  try {
    const obj = await r2.get(COLUMNS_JP_SLUGS_KEY)
    if (!obj) return _jpColSlugsCache?.set || new Set()
    const arr = await obj.json() as any
    const set = new Set<string>(Array.isArray(arr) ? arr : [])
    _jpColSlugsCache = { set, at: now }
    return set
  } catch { return _jpColSlugsCache?.set || new Set() }
}

const JP_DOCTOR_NAME: Record<string, string> = {
  '문석준 원장': 'ムン・ソクジュン院長', '김민수 원장': 'キム・ミンス院長', '현정민 원장': 'ヒョン・ジョンミン院長',
  '이승엽 원장': 'イ・スンヨプ院長', '김민규 원장': 'キム・ミンギュ院長', '임지원 원장': 'イム・ジウォン院長',
  '조설아 원장': 'チョ・ソラ院長', '강민지 원장': 'カン・ミンジ院長', '김민진 원장': 'キム・ミンジン院長',
  '박상현 원장': 'パク・サンヒョン院長', '서희원 원장': 'ソ・ヒウォン院長', '이병민 원장': 'イ・ビョンミン院長',
  '최종훈 원장': 'チェ・ジョンフン院長', '박수빈 원장': 'パク・スビン院長',
}
const JP_SPECIALTY: Record<string, string> = {
  moon: '代表院長', kim: '代表院長・統合歯科専門医', hyun: '代表院長・統合歯科専門医',
  lee: 'インプラントセンター', choi: '総合診療センター', kang: '総合診療センター', 'park-sb': '総合診療センター',
  lim: '矯正歯科', 'kim-mg': '矯正歯科', 'kang-mj': '保存科', jo: '保存科',
  'kim-mj': '小児歯科', seo: '小児歯科', park: '小児歯科', 'lee-bm': '口腔内科',
}

function jpColHeader(): string {
  return `<header class="site-header" id="siteHeader">
<div class="header-container">
<div class="header-brand"><a href="/jp/" class="site-logo" aria-label="ソウルBD歯科 ホーム"><span class="logo-icon">🦷</span><span class="logo-text">ソウルBD歯科</span></a></div>
<nav class="main-nav" id="mainNav" aria-label="メインナビゲーション">
<ul>
<li class="nav-item"><a href="/jp/treatments/">診療</a></li>
<li class="nav-item"><a href="/jp/doctors/">医療陣</a></li>
<li class="nav-item"><a href="/jp/column/">院長コラム</a></li>
<li class="nav-item"><a href="/jp/pricing">料金</a></li>
<li class="nav-item"><a href="/jp/flight">アクセス・旅行</a></li>
<li class="nav-item"><a href="/jp/reservation" class="nav-cta">予約</a></li>
</ul>
</nav>
<button class="mobile-menu-btn" id="mobileMenuBtn" aria-label="メニューを開く"><i class="fas fa-bars"></i></button>
</div>
</header>`
}

// /jp/column (no slash) → 301
app.get('/jp/column', (c) => c.redirect('/jp/column/', 301))

// [일어] 구 jp 경로 301 (Worker 안전망 — _redirects 는 정적 exclude 경로에만 확실히 작동)
app.get('/jp/glownate', (c) => c.redirect('/jp/guide/laminate', 301))
app.get('/jp/dental', (c) => c.redirect('/jp/treatments/', 301))
app.get('/jp/implant', (c) => c.redirect('/jp/treatments/implant', 301))
app.get('/jp/invisalign', (c) => c.redirect('/jp/treatments/invisalign', 301))
app.get('/jp/travel-guide', (c) => c.redirect('/jp/flight', 301))

// [일어] 컬럼 목록
app.get('/jp/column/', async (c) => {
  const r2 = c.env.R2
  let columns: any[] = []
  if (r2) {
    const all = await getColumnsJp(r2)
    columns = all.filter((col: any) => col.status === 'published')
      .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
  }
  const colCards = columns.map((col: any) => {
    const excerpt = htmlText(col.content).slice(0, 110) + '…'
    const date = new Date(col.createdAt || Date.now()).toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric' })
    const slug = DOCTOR_SLUG_MAP[col.doctorName] || ''
    const drName = JP_DOCTOR_NAME[col.doctorName] || col.doctorName || ''
    const drSpec = JP_SPECIALTY[slug] || '歯科医師'
    const thumbHtml = col.thumbnailImage
      ? `<div class="cc-thumb">${picture(col.thumbnailImage, col.title, 'width="688" height="384"')}${col.category ? `<span class="cc-cat">${attrEsc(col.category)}</span>` : ''}</div>`
      : `<div class="cc-thumb cc-thumb-empty"><div class="cc-thumb-placeholder"><i class="fas fa-pen-nib"></i></div></div>`
    const avatarHtml = slug
      ? `<img src="/images/doctors/${slug}-profile.webp" alt="${attrEsc(drName)}" class="cc-avatar-img" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><span class="cc-avatar-fb" style="display:none">${(drName || '').charAt(0)}</span>`
      : `<span class="cc-avatar-fb">${(drName || 'ソ').charAt(0)}</span>`
    return `<a href="/jp/column/${col.slug}" class="cc-card">
${thumbHtml}
<div class="cc-body">
<h2 class="cc-title">${col.title}</h2>
<p class="cc-excerpt">${excerpt}</p>
<div class="cc-footer"><div class="cc-author"><div class="cc-avatar">${avatarHtml}</div>
<div class="cc-author-info"><span class="cc-author-name">${drName}</span><span class="cc-author-meta">${drSpec} · ${date}</span></div>
</div></div>
</div>
</a>`
  }).join('')

  return c.html(`<!DOCTYPE html>
<html lang="ja">
<head>
${TRACKING_HEAD}
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>院長コラム｜ソウルBD歯科（韓国・天安）</title>
<meta name="description" content="ソウルBD歯科の院長陣が執筆する歯科医療コラム。インプラント・矯正・むし歯治療など、論文の根拠に基づいた患者向け解説を日本語でお届けします。">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="https://bdbddc.com/jp/column/">
<link rel="alternate" hreflang="ko" href="https://bdbddc.com/column/">
<link rel="alternate" hreflang="ja" href="https://bdbddc.com/jp/column/">
<link rel="alternate" hreflang="x-default" href="https://bdbddc.com/column/">
<meta property="og:title" content="院長コラム｜ソウルBD歯科">
<meta property="og:description" content="韓国・天安のソウルBD歯科 院長陣による日本語医療コラム ${columns.length}本">
<meta property="og:type" content="website">
<meta property="og:url" content="https://bdbddc.com/jp/column/">
<meta property="og:image" content="https://bdbddc.com/images/og-image-v2.jpg?v=sq1">
<meta property="og:locale" content="ja_JP">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/images/icons/favicon-96.png?v=2">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
<link rel="stylesheet" href="/css/site-v5.css?v=91b2be45">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"ホーム","item":"https://bdbddc.com/jp/"},{"@type":"ListItem","position":2,"name":"院長コラム","item":"https://bdbddc.com/jp/column/"}]}
</script>
<style>${COL_LIST_CSS}</style>
</head>
<body>
${jpColHeader()}
<main>
<div class="col-page">
<div class="col-hero">
<span class="col-hero-badge"><i class="fas fa-pen-nib"></i> Doctor's Column</span>
<h1>院長コラム</h1>
<p>ソウルBD歯科の院長陣が、論文の根拠に基づいて直接執筆した歯科医療コラムです</p>
</div>
<div class="col-list-grid">
${colCards || '<div class="col-empty"><i class="fas fa-pen-nib"></i><h3>まだコラムがありません</h3></div>'}
</div>
</div>
</main>
<script src="/js/main.js?v=20260921" defer></script>
<script src="/js/lang-switcher.js" defer></script>
</body>
</html>`)
})

// [일어] 컬럼 상세
app.get('/jp/column/:param', async (c) => {
  const param = c.req.param('param')
  if (param.includes('.')) return c.notFound()
  const r2 = c.env.R2
  if (!r2) return c.redirect('/jp/column/', 302)
  const all = await getColumnsJp(r2)
  const col = all.find((x: any) => (x.slug === param || x.id === param) && x.status === 'published')
  if (!col) return notFoundPage(c, 'コラムが見つかりません', 'お探しのコラムは存在しないか、削除されました。', '/jp/column/', 'コラム一覧へ')
  if (col.slug && param !== col.slug) return c.redirect(`/jp/column/${col.slug}`, 301)

  const doctorSlug = DOCTOR_SLUG_MAP[col.doctorName] || ''
  const drName = JP_DOCTOR_NAME[col.doctorName] || col.doctorName || ''
  const drSpec = JP_SPECIALTY[doctorSlug] || '歯科医師'
  const dateStr = new Date(col.createdAt || Date.now()).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })
  const isoDate = col.createdAt ? new Date(col.createdAt).toISOString() : ''
  const isoUpdated = col.updatedAt ? new Date(col.updatedAt).toISOString() : isoDate

  // 파이프라인: 인용 승격(DOI) → 제목 승격 → 스타일 정리 → 삽화 → 목차
  const { body: colCited, refs: colRefs } = enrichCitations(col.content || '', 'ja')
  const colRefsHtml = renderRefs(colRefs, 'ja')
  const colClean = promoteHeadings(stripEditorStyles(colCited))
  const colFigured = col.bodyFigure
    ? insertBodyFigure(colClean, String(col.bodyFigure), String(col.title || '歯科治療の解説図'), 'ソウルBD歯科 院長コラム · 内容の理解を助けるイラストです')
    : colClean
  const { body: colBody, toc: colToc } = buildToc(colFigured)
  const colTocHtml = renderColToc(colToc, 'この記事の目次')
  const colWordCount = htmlText(colBody).replace(/\s+/g, '').length
  const plainExcerpt = htmlText(colBody).slice(0, 160)

  // 관련 컬럼: 최신 5편 (일어 전용 단순화 — 토픽 유사도는 한국어 토크나이저 전제)
  const others = all.filter((x: any) => x.slug !== col.slug && x.status === 'published')
    .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()).slice(0, 5)
  const relatedHtml = others.length ? `
<section style="margin-top:40px;padding:28px 24px;background:linear-gradient(135deg,#faf7f3 0%,#f5f0eb 100%);border-radius:20px;border:1px solid #ede6dd;">
<h2 style="font-size:1.1rem;font-weight:800;color:#6B4226;margin:0 0 16px;display:flex;align-items:center;gap:8px;"><i class="fas fa-pen-nib"></i> 他のコラムもご覧ください</h2>
<div style="display:flex;flex-direction:column;gap:10px;">
${others.map((rc: any) => {
  const rcDate = new Date(rc.createdAt || Date.now()).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })
  return `<a href="/jp/column/${rc.slug}" title="${attrEsc(rc.title)}" style="display:flex;align-items:center;gap:14px;padding:14px 16px;background:#fff;border-radius:14px;text-decoration:none;color:inherit;border:1px solid #ede6dd;">
${rc.thumbnailImage ? picture(rc.thumbnailImage, rc.title, 'width="56" height="56" style="width:56px;height:56px;border-radius:10px;object-fit:cover;"', 'flex-shrink:0;display:block;width:56px;height:56px;') : `<div style="width:56px;height:56px;border-radius:10px;background:#f5f0eb;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fas fa-pen-nib" style="color:#d4c5b3;font-size:1.2rem;"></i></div>`}
<div style="min-width:0;flex:1;">
<div style="font-size:.92rem;font-weight:700;color:#333;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${rc.title}</div>
<div style="font-size:.78rem;color:#999;margin-top:3px;">${JP_DOCTOR_NAME[rc.doctorName] || rc.doctorName || ''} · ${rcDate}</div>
</div></a>`
}).join('\n')}
</div>
</section>` : ''

  const seoTitle = String(col.metaTitle || col.title || '').replace(/\s+/g, ' ').trim()
  const seoDesc = String(col.metaDescription || plainExcerpt).replace(/\s+/g, ' ').trim()
  const rawThumb = col.thumbnailImage || ''
  const ogImage = rawThumb.startsWith('http') ? rawThumb : rawThumb ? `https://bdbddc.com${rawThumb}` : 'https://bdbddc.com/images/og-image-v2.jpg?v=sq1'
  const citationLd = colRefs.length
    ? `"citation":[${colRefs.map(r => `{"@type":"ScholarlyArticle","name":"${jEsc(r.journal || r.label)}","identifier":"https://doi.org/${r.doi}","url":"https://doi.org/${r.doi}"}`).join(',')}],`
    : ''

  return c.html(`<!DOCTYPE html>
<html lang="ja">
<head>
${TRACKING_HEAD}
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${attrEsc(seoTitle)}｜院長コラム — ソウルBD歯科</title>
<meta name="description" content="${attrEsc(seoDesc)}">
<meta name="author" content="${attrEsc(drName)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="https://bdbddc.com/jp/column/${col.slug}">
<link rel="alternate" hreflang="ko" href="https://bdbddc.com/column/${col.slug}">
<link rel="alternate" hreflang="ja" href="https://bdbddc.com/jp/column/${col.slug}">
<link rel="alternate" hreflang="x-default" href="https://bdbddc.com/column/${col.slug}">
<meta property="og:title" content="${attrEsc(seoTitle)}｜ソウルBD歯科">
<meta property="og:description" content="${attrEsc(seoDesc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="https://bdbddc.com/jp/column/${col.slug}">
<meta property="og:image" content="${ogImage}">
<meta property="og:locale" content="ja_JP">
<meta property="article:published_time" content="${isoDate}">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/images/icons/favicon-96.png?v=2">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
<link rel="stylesheet" href="/css/site-v5.css?v=91b2be45">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"ホーム","item":"https://bdbddc.com/jp/"},{"@type":"ListItem","position":2,"name":"院長コラム","item":"https://bdbddc.com/jp/column/"},{"@type":"ListItem","position":3,"name":"${jEsc(col.title)}","item":"https://bdbddc.com/jp/column/${col.slug}"}]}
</script>
<script type="application/ld+json">
{
  "@context":"https://schema.org",
  "@type":["Article","MedicalWebPage"],
  "headline":"${jEsc(seoTitle)}",
  "description":"${jEsc(seoDesc)}",
  "author":{"@type":"Person","name":"${jEsc(drName)}","jobTitle":"${jEsc(drSpec)}","url":"https://bdbddc.com/doctors/${doctorSlug}","worksFor":{"@type":"Dentist","@id":"https://bdbddc.com/#dentist","name":"ソウルBD歯科","address":{"@type":"PostalAddress","addressLocality":"天安市","addressRegion":"忠清南道","addressCountry":"KR"}}},
  "datePublished":"${isoDate}",
  "dateModified":"${isoUpdated || isoDate}",
  "url":"https://bdbddc.com/jp/column/${col.slug}",
  "mainEntityOfPage":{"@type":"WebPage","@id":"https://bdbddc.com/jp/column/${col.slug}"},
  "image":"${ogImage}",
  "publisher":{"@type":"Organization","@id":"https://bdbddc.com/#org","name":"ソウルBD歯科","url":"https://bdbddc.com","logo":{"@type":"ImageObject","url":"https://bdbddc.com/images/og-image-v2.jpg?v=sq1"}},
  ${citationLd}
  "wordCount":${colWordCount},
  "specialty":"Dentistry",
  "audience":{"@type":"MedicalAudience","audienceType":"Patient"},
  "inLanguage":"ja",
  "isPartOf":{"@type":"Blog","name":"ソウルBD歯科 院長コラム","url":"https://bdbddc.com/jp/column/"}
}
</script>
<style>
${COL_DETAIL_CSS}</style>
</head>
<body>
${jpColHeader()}
<main>
<div class="col-detail">
<nav style="font-size:.85rem;color:#888;margin-bottom:20px;">
<a href="/jp/" style="color:#6B4226;text-decoration:none;">ホーム</a> &gt;
<a href="/jp/column/" style="color:#6B4226;text-decoration:none;">院長コラム</a> &gt;
<span>${col.title}</span>
</nav>
<div class="col-detail-header">
<h1>${col.title}</h1>
<div class="col-meta-badges">
${col.category ? `<span class="col-meta-badge cat"><i class="fas fa-tag"></i> ${col.category}</span>` : ''}
<span class="col-meta-badge date"><i class="far fa-calendar"></i> ${dateStr}</span>
<span class="col-meta-badge rev"><i class="fas fa-user-doctor"></i> ${drName} 監修</span>
<span class="col-meta-badge rev"><i class="fas fa-language"></i> 韓国語原文から翻訳</span>
</div>
</div>
${doctorSlug ? `<a href="/jp/doctors/${doctorSlug}" class="col-author-card">
<div class="col-author-avatar">
<picture>
<source srcset="/images/doctors/${doctorSlug}-profile.webp" type="image/webp">
<img src="/images/doctors/${doctorSlug}-profile.jpg" alt="${attrEsc(drName)}" onerror="this.parentElement.parentElement.innerHTML='<div class=\\'avatar-fallback\\'>${(drName || '').charAt(0)}</div>'">
</picture>
</div>
<div class="col-author-info">
<div class="col-author-name">${drName} <span class="verified"><i class="fas fa-check"></i></span></div>
<div class="col-author-specialty">${drSpec}</div>
<div class="col-author-org">ソウルBD歯科</div>
</div>
</a>` : ''}
${col.thumbnailImage ? `<div class="col-detail-hero-img${/^\/api\/images\//.test(String(col.thumbnailImage)) ? ' col-hero-sq' : ''}">${picture(col.thumbnailImage, col.title, /^\/api\/images\//.test(String(col.thumbnailImage)) ? 'width="1024" height="1024"' : 'width="1376" height="768"')}</div>` : ''}
${colTocHtml}
<div class="col-detail-body">${colBody}</div>
${colRefsHtml}
${doctorSlug ? `<div class="col-author-box">
<div class="col-author-box-avatar">
<picture>
<source srcset="/images/doctors/${doctorSlug}-profile.webp" type="image/webp">
<img src="/images/doctors/${doctorSlug}-profile.jpg" alt="${attrEsc(drName)}" onerror="this.parentElement.parentElement.innerHTML='<div class=\\'avatar-fallback\\'>${(drName || '').charAt(0)}</div>'">
</picture>
</div>
<div class="col-author-box-info">
<div class="author-label">Written by</div>
<div class="author-name-line">${drName} <span class="verified"><i class="fas fa-check"></i></span></div>
<div class="author-spec">${drSpec}</div>
<div class="author-org">ソウルBD歯科 · 忠清南道 天安市西北区プルダン34ギル14</div>
</div>
<div class="col-author-box-link">
<a href="/jp/doctors/${doctorSlug}"><i class="fas fa-user-md"></i> プロフィール</a>
</div>
</div>` : ''}
${relatedHtml}
<section style="margin-top:20px;padding:24px;background:linear-gradient(135deg,#f0f4f8 0%,#e8eef5 100%);border-radius:20px;border:1px solid #dde4ed;">
<h3 style="font-size:.9rem;font-weight:700;color:#666;margin:0 0 10px;display:flex;align-items:center;gap:6px;"><i class="fas fa-compass"></i> ご案内</h3>
<div style="display:flex;flex-wrap:wrap;gap:8px;">
<a href="/jp/" style="display:inline-flex;align-items:center;gap:5px;padding:7px 14px;background:#fff;border-radius:50px;text-decoration:none;color:#666;font-size:.82rem;font-weight:500;border:1px solid #e0e0e0;"><i class="fas fa-home" style="font-size:.75rem;color:#999;"></i> ソウルBD歯科 ホーム</a>
<a href="/jp/treatments/" style="display:inline-flex;align-items:center;gap:5px;padding:7px 14px;background:#fff;border-radius:50px;text-decoration:none;color:#666;font-size:.82rem;font-weight:500;border:1px solid #e0e0e0;"><i class="fas fa-tooth" style="font-size:.75rem;color:#999;"></i> 診療案内</a>
<a href="/jp/pricing" style="display:inline-flex;align-items:center;gap:5px;padding:7px 14px;background:#fff;border-radius:50px;text-decoration:none;color:#666;font-size:.82rem;font-weight:500;border:1px solid #e0e0e0;"><i class="fas fa-won-sign" style="font-size:.75rem;color:#999;"></i> 料金案内</a>
<a href="/jp/flight" style="display:inline-flex;align-items:center;gap:5px;padding:7px 14px;background:#fff;border-radius:50px;text-decoration:none;color:#666;font-size:.82rem;font-weight:500;border:1px solid #e0e0e0;"><i class="fas fa-plane" style="font-size:.75rem;color:#999;"></i> 日本からのアクセス</a>
<a href="/column/${col.slug}" style="display:inline-flex;align-items:center;gap:5px;padding:7px 14px;background:#fff;border-radius:50px;text-decoration:none;color:#666;font-size:.82rem;font-weight:500;border:1px solid #e0e0e0;"><i class="fas fa-language" style="font-size:.75rem;color:#999;"></i> 韓国語原文</a>
</div>
</section>
<div class="col-detail-footer">
<a href="/jp/column/" style="display:inline-flex;align-items:center;gap:6px;padding:10px 24px;background:#f5f0eb;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:.88rem;"><i class="fas fa-arrow-left"></i> コラム一覧</a>
<a href="/jp/reservation" style="display:inline-flex;align-items:center;gap:6px;padding:10px 24px;background:#6B4226;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:.88rem;"><i class="fas fa-calendar-check"></i> 診療予約</a>
</div>
</div>
</main>
<script src="/js/main.js?v=20260921" defer></script>
<script src="/js/lang-switcher.js" defer></script>
</body>
</html>`)
})

// Video directory
app.get('/video', serveStatic())
app.get('/video/', serveStatic())
app.use('/video/*', strictStatic())

// Cases directory
// v5.72: 갤러리를 /cases/ 캐니쉬로 승격 (URL 구조 단순화 — 컸설턴트 권고)
// 과거 정적 index.html(수기 6케이스)은 폐기, gallery.html 콘텐츠가 index.html로 복사됨
// /cases/gallery 는 301로 영구 이전 (외부 백링크·색인 보존)
// v5.76: SEO — 갤러리는 JS(data-href)로만 카드를 그려 크롤러에 케이스 링크 0개였음.
//        서버에서 R2 케이스 목록을 읽어 진짜 <a href> 링크 섹션을 </main> 앞에 주입.
//        → 98개 상세 페이지가 사이트맵 + 내부 링크 양쪽에서 발견되도록 (고아 페이지 해소)
const casesGalleryCatLabels: Record<string, string> = {
  implant:'임플란트', invisalign:'인비절라인', orthodontics:'치아교정', pediatric:'소아치과',
  'front-crown':'앞니크라운', aesthetic:'심미레진', glownate:'글로우네이트', cavity:'충치치료',
  resin:'레진치료', crown:'크라운', inlay:'인레이/온레이', 'root-canal':'신경치료',
  're-root-canal':'재신경치료', whitening:'미백', bridge:'브릿지', denture:'틀니',
  scaling:'스케일링', gum:'잇몸치료', periodontitis:'치주염', 'gum-surgery':'잇몸수술',
  'wisdom-tooth':'사랑니발치', apicoectomy:'치근단절제술', sedation:'수면치료',
  prevention:'예방치료', tmj:'턱관절(TMJ)', bruxism:'이갈이/브럭시즘', emergency:'응급치료'
}
async function serveCasesGallery(c: any) {
  // 정적 갤러리 HTML 로드
  let html = ''
  try {
    const env = c.env as any
    if (env.ASSETS) {
      const resp = await env.ASSETS.fetch(new Request(new URL('/cases/index.html', c.req.url).toString()))
      if (resp.ok) html = await resp.text()
    } else {
      const resp = await fetch(new URL('/cases/index.html', c.req.url).toString())
      if (resp.ok) html = await resp.text()
    }
  } catch {}
  if (!html) return c.notFound()

  // R2에서 공개 케이스 목록 → 카테고리별 실링크 섹션 생성
  try {
    const r2 = c.env.R2
    if (r2) {
      const all = await getCases(r2)
      const published = all.filter((cs: any) => cs.status === 'published')
        .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      if (published.length > 0) {
        // 카테고리별 그룹핑
        const byCat: Record<string, any[]> = {}
        for (const cs of published) {
          const cat = cs.category || 'general'
          if (!byCat[cat]) byCat[cat] = []
          byCat[cat].push(cs)
        }
        const groups = Object.entries(byCat)
          .sort((a, b) => b[1].length - a[1].length)
          .map(([cat, list]) => {
            const label = casesGalleryCatLabels[cat] || cat
            const links = list.map((cs: any) =>
              `<li><a href="/cases/${caseSlug(cs)}">${(cs.title || '').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</a></li>`
            ).join('')
            return `<div class="case-index-group"><h3>${label} <span class="cig-count">${list.length}</span></h3><ul>${links}</ul></div>`
          }).join('')
        const seoSection = `
<!-- v5.76 SEO: 전체 치료 사례 목록 (서버 렌더링 — 크롤러 내부 링크 + 사용자 텍스트 탐색) -->
<section id="case-index" aria-label="전체 치료 사례 목록" style="max-width:1200px;margin:24px auto 48px;padding:0 20px;">
<details class="case-index-details">
<summary style="cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:12px 24px;background:#faf7f3;border:1px solid #e8ddd3;border-radius:50px;font-size:.92rem;font-weight:700;color:#6B4226;">
<i class="fas fa-list"></i> 전체 치료 사례 목록 보기 (${published.length}건)
</summary>
<div style="margin-top:20px;padding:24px;background:#fff;border:1px solid #eee;border-radius:16px;">
<style>
.case-index-group{margin-bottom:20px}
.case-index-group h3{font-size:.95rem;font-weight:800;color:#6B4226;margin:0 0 8px;display:flex;align-items:center;gap:6px}
.case-index-group .cig-count{font-size:.72rem;font-weight:700;background:#f0e8dd;color:#8B6344;border-radius:50px;padding:2px 8px}
.case-index-group ul{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0;padding:0;list-style:none}
.case-index-group li a{font-size:.83rem;color:#57534E;text-decoration:none;border-bottom:1px dotted #d6c9b8;line-height:1.9}
.case-index-group li a:hover{color:#6B4226;border-bottom-color:#6B4226}
</style>
${groups}
</div>
</details>
</section>`
        html = html.replace('</main>', seoSection + '\n</main>')
      }
    }
  } catch {}

  return c.html(html, 200, { 'Cache-Control': 'public, max-age=300' })
}
app.get('/cases', serveCasesGallery)
app.get('/cases/', serveCasesGallery)
app.get('/cases/gallery', (c) => c.redirect('/cases/', 301))

// 케이스 상세 페이지 SSR (slug 우선, 기존 ID는 301 리다이렉트)
app.get('/cases/:param', async (c) => {
  const param = c.req.param('param')
  // .html 확장자 요청 → clean URL로 301 리디렉트 (GSC 빈 200 응답 방지)
  if (param.endsWith('.html')) {
    const clean = param.replace(/\.html$/, '')
    return c.redirect(`/cases/${clean || 'gallery'}`, 301)
  }
  // 기타 정적 파일 (.js, .css, .png 등)은 serveStatic에 위임
  if (param.includes('.')) return c.notFound()
  
  const r2 = c.env.R2
  if (!r2) return c.redirect('/cases/', 302)
  
  const allCases = await getCases(r2)
  const cs = findCaseByParam(allCases, param)
  
  if (!cs) {
    // 2026-09-21 GSC 404: 삭제·개명된 사례 slug → 유사 slug 301, 없으면 410 Gone
    const published = allCases.filter((x: any) => x.status === 'published').map((x: any) => caseSlug(x)).filter(Boolean)
    const near = similarSlug(param, published)
    if (near) return c.redirect(`/cases/${near}`, 301)
    return goneResponse(c, '치료 사례를 찾을 수 없습니다', '/cases/', '치료 사례 갤러리 보기')
  }
  
  // 기존 ID로 접근 시 → slug URL로 301 리다이렉트 (SEO 가치 이전)
  if (cs.slug && param !== cs.slug) {
    return c.redirect(`/cases/${cs.slug}`, 301)
  }
  const id = cs.id  // 내부 로직용 (조회수 등)
  // 2026-12-06 서치어드바이저: 같은 제목 사례(전문가미백 1회 4건 등)의 제목·설명 중복 해소.
  //   연령·성별·치료기간을 붙이고, 그래도 같은 사례끼리는 등록 순서대로 '사례 N' 을 붙인다.
  const caseFacts = (x: any) => [
    x.patientAge || '',
    x.patientGender === 'male' ? '남성' : x.patientGender === 'female' ? '여성' : '',
  ].filter(Boolean).join(' ')
  const caseSeoBase = (x: any) => [x.title, caseFacts(x), x.treatmentPeriod ? '치료기간 ' + x.treatmentPeriod : ''].filter(Boolean).join(' · ')
  const caseSeoTwins = allCases
    .filter((x: any) => x.status === 'published' && x.title === cs.title && caseSeoBase(x) === caseSeoBase(cs))
    .sort((a: any, b: any) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime())
  const caseSeoTitle = caseSeoBase(cs) + (caseSeoTwins.length > 1 ? ` · 사례 ${Math.max(1, caseSeoTwins.findIndex((x: any) => x.id === cs.id) + 1)}` : '')
  const caseSeoFacts = caseFacts(cs)
  
  // 로그인 체크
  const secret = getSessionSecret(c.env)
  const adminToken = getCookie(c, ADMIN_SESSION_COOKIE)
  const siteToken = getCookie(c, 'bd_session')
  
  let authed = false
  if (adminToken && await verifyStaffOrAdmin(adminToken, secret)) authed = true
  if (siteToken && await verifySiteSession(siteToken, secret)) authed = true
  
  const CATS: Record<string,string> = {
    implant:'임플란트', invisalign:'인비절라인', orthodontics:'치아교정', pediatric:'소아치과',
    'front-crown':'앞니크라운',
    aesthetic:'심미레진', glownate:'글로우네이트', cavity:'충치치료',
    resin:'레진치료', crown:'크라운', inlay:'인레이/온레이',
    'root-canal':'신경치료', 're-root-canal':'재신경치료',
    whitening:'미백', bridge:'브릿지', denture:'틀니',
    scaling:'스케일링', gum:'잇몸치료', periodontitis:'치주염',
    'gum-surgery':'잇몸수술', 'wisdom-tooth':'사랑니발치',
    apicoectomy:'치근단절제술', sedation:'수면치료', prevention:'예방치료',
    tmj:'턱관절(TMJ)', bruxism:'이갈이/브럭시즘', emergency:'응급치료'
  }
  
  const catLabel = CATS[cs.category] || cs.category || ''
  const catSlugMap: Record<string,string> = { 'front-crown': 'crown' }
  const catLink = cs.category ? `/treatments/${catSlugMap[cs.category] || cs.category}` : ''
  const dateStr = new Date(cs.createdAt || Date.now()).toLocaleDateString('ko-KR', { year:'numeric', month:'long', day:'numeric' })
  
  // 이미지 스타일 (모든 사용자에게 공개)
  const caseImage = getCaseSocialImage(cs)
  const imgStyle = ''
  const safeImg = (url: string) => publicCaseImageUrl(url) || url || ''
  
  // 백과사전 자동 링크: 설명 텍스트에서 백과사전 용어를 찾아 링크로 변환
  let descText = (cs.description || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
  const encTermsForLink = (await getEncItems(c))
    .filter(item => item.term.length >= 2) // 2글자 이상
    .sort((a, b) => b.term.length - a.term.length) // 긴 용어 우선 매칭
  const linkedTerms = new Set<string>()
  for (const item of encTermsForLink) {
    if (linkedTerms.size >= 8) break // 최대 8개까지만
    if (descText.includes(item.term) && !linkedTerms.has(item.term)) {
      // 이미 링크된 부분 안에 있지 않은지 확인
      const termSlug = encodeURIComponent(item.term)
      descText = descText.replace(item.term, `<a href="/encyclopedia/${termSlug}" style="color:#6B4226;text-decoration:none;border-bottom:1px dotted #c9a96e;font-weight:600;">${item.term}</a>`)
      linkedTerms.add(item.term)
    }
  }
  
  const lockOverlay = ''

  // ===== 관련 케이스 블록 (같은 카테고리, 최대 6개) =====
  const relatedCases = allCases
    .filter((x: any) => x.status === 'published' && x.id !== cs.id && x.category === cs.category)
    .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 6)
  const relatedCasesHtml = relatedCases.length > 0 ? `
<!-- 관련 케이스 (같은 카테고리 — SEO 내부 링크) -->
<section style="margin-top:36px;">
<h2 style="font-size:1.05rem;font-weight:700;color:#333;margin-bottom:16px;display:flex;align-items:center;gap:8px;">
<i class="fas fa-images" style="color:#c9a96e;"></i> ${catLabel} 관련 다른 사례
</h2>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;">
${relatedCases.map((rc: any) => {
  const rcThumb = safeImg(rc.beforeImage || rc.panBeforeImage || '')
  return `<a href="/cases/${caseSlug(rc)}" style="text-decoration:none;color:inherit;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.06);transition:transform .2s,box-shadow .2s;" onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='0 6px 20px rgba(107,66,38,.12)'" onmouseout="this.style.transform='';this.style.boxShadow='0 2px 8px rgba(0,0,0,.06)'">
  <div style="aspect-ratio:16/9;background:#f0ebe4;overflow:hidden;">${rcThumb ? `<img src="${rcThumb}" alt="${rc.title}" style="width:100%;height:100%;object-fit:cover;" loading="lazy">` : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="fas fa-tooth" style="font-size:1.5rem;color:#d4c5b3;"></i></div>'}</div>
  <div style="padding:10px 12px;"><h3 class="heading-from-h4" style="font-size:.85rem;font-weight:600;color:#333;margin:0 0 4px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${rc.title}</h3>
  <span style="font-size:.75rem;color:#888;">${rc.doctorName || ''}</span></div>
</a>`
}).join('\n')}
</div>
</section>` : ''

  // ===== 관련 치료 + 네비게이션 링크 (SEO 양방향 링크) =====
  const caseTreatment = CASE_CATEGORY_TREATMENT_MAP[cs.category]
  const caseDefaultLinks = [
    { href: '/', label: '서울비디치과 홈', icon: 'fas fa-home' },
    { href: '/doctors/', label: '의료진 소개', icon: 'fas fa-user-md' },
    { href: '/cases/', label: '전체 갤러리', icon: 'fas fa-th' },
    { href: '/pricing', label: '비용 안내', icon: 'fas fa-won-sign' },
    { href: '/area/cheonan', label: '천안 치과', icon: 'fas fa-map-marker-alt' },
    { href: '/area/asan', label: '아산 치과', icon: 'fas fa-map-marker-alt' },
  ]
  const caseTreatLinks = caseTreatment ? [caseTreatment] : []
  const caseRelatedTreatmentsHtml = `
<!-- 관련 치료 + 네비게이션 내부 링크 (SEO 양방향 링크) -->
<section style="margin-top:36px;padding:24px;background:#faf7f3;border-radius:16px;">
<h2 style="font-size:1rem;font-weight:700;color:#333;margin-bottom:16px;display:flex;align-items:center;gap:8px;">
<i class="fas fa-link" style="color:#c9a96e;"></i> 관련 진료 안내
</h2>
<div style="display:flex;flex-wrap:wrap;gap:10px;">
${[...caseTreatLinks, ...caseDefaultLinks].map(link => `<a href="${link.href}" style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;background:#fff;color:#6B4226;border-radius:50px;text-decoration:none;font-size:.85rem;font-weight:600;box-shadow:0 1px 4px rgba(0,0,0,.06);transition:all .2s;" onmouseover="this.style.background='#6B4226';this.style.color='#fff'" onmouseout="this.style.background='#fff';this.style.color='#6B4226'"><i class="${link.icon}"></i> ${link.label}</a>`).join('\n')}
</div>
</section>`

  return c.html(`<!DOCTYPE html>
<html lang="ko">
<head>
${TRACKING_HEAD}
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${caseSeoTitle}${cs.region ? ' | ' + cs.region : ''} | Before/After — 서울비디치과</title>
<meta name="description" content="${caseSeoTitle} — ${caseSeoFacts ? caseSeoFacts + ' 환자, ' : ''}${cs.doctorName || '서울비디치과'} ${catLabel} 치료 전후 사진.${cs.region ? ' ' + cs.region + '에서 내원.' : ''} ${cs.treatmentPeriod ? '치료기간 ' + cs.treatmentPeriod + '.' : ''} 서울비디치과 비포/애프터.">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://bdbddc.com/cases/${caseSlug(cs)}">
<meta property="og:title" content="${caseSeoTitle} | Before/After — 서울비디치과">
<meta property="og:description" content="${catLabel} 치료 전후 사진 — ${cs.doctorName || '서울비디치과'}">
<meta property="og:type" content="article">
<meta property="og:url" content="https://bdbddc.com/cases/${caseSlug(cs)}">
${renderCaseImageMeta(caseImage)}
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/images/icons/favicon-96.png?v=2"><link rel="icon" type="image/svg+xml" href="/images/icons/favicon.svg?v=2">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
<link rel="stylesheet" href="/css/site-v5.css?v=91b2be45">
<script type="application/ld+json">
{
  "@context":"https://schema.org",
  "@type":"MedicalWebPage",
  "name":"${cs.title}",
  "description":"${catLabel} 치료 전후 — ${cs.doctorName || '서울비디치과'}",
  "url":"https://bdbddc.com/cases/${caseSlug(cs)}",
  ${caseImage ? '"image":' + JSON.stringify(caseImage).replace(/</g, '\\u003c') + ',' : ''}
  "datePublished":"${cs.createdAt || ''}",
  "author":{"@type":"Dentist","name":"서울비디치과","telephone":"+82-41-415-2892"${cs.region ? ',"areaServed":{"@type":"City","name":"' + cs.region + '"}' : ''}},
  "breadcrumb":{"@type":"BreadcrumbList","itemListElement":[
    {"@type":"ListItem","position":1,"name":"홈","item":"https://bdbddc.com/"},
    {"@type":"ListItem","position":2,"name":"Before/After","item":"https://bdbddc.com/cases/"},
    {"@type":"ListItem","position":3,"name":"${cs.title}","item":"https://bdbddc.com/cases/${caseSlug(cs)}"}
  ]}
}
</script>
<style>
.case-detail{max-width:800px;margin:0 auto;padding:40px 20px}
.case-header{margin-bottom:32px}
.case-title{font-size:1.6rem;font-weight:800;color:#333;margin-bottom:8px}
.case-meta{display:flex;flex-wrap:wrap;gap:16px;font-size:.85rem;color:#888}
.case-meta span{display:flex;align-items:center;gap:4px}
.case-img-section{margin-bottom:24px}
.case-img-section-title{font-size:.88rem;font-weight:700;color:#333;margin-bottom:10px;display:flex;align-items:center;gap:8px}
.case-img-section-title .badge{font-size:.68rem;padding:2px 10px;border-radius:12px;font-weight:600}
.case-img-section-title .badge.intraoral{background:#f3e8ff;color:#a855f7}
.case-img-section-title .badge.panorama{background:#dbeafe;color:#3b82f6}
.case-images{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}
.case-img-box{position:relative;border-radius:16px;overflow:hidden;background:#f0ebe4;aspect-ratio:16/9;cursor:zoom-in;transition:box-shadow .3s}
.case-img-box:hover{box-shadow:0 4px 20px rgba(107,66,38,.15)}
.case-img-box img{width:100%;height:100%;object-fit:cover;transition:transform .3s}
.case-img-box:hover img{transform:scale(1.03)}
.case-img-label{position:absolute;top:12px;left:12px;font-size:.75rem;font-weight:700;padding:4px 12px;border-radius:50px;color:#fff;z-index:3;pointer-events:none}
.case-img-label.before{background:#f59e0b}
.case-img-label.after{background:#22c55e}
.case-img-zoom{position:absolute;bottom:10px;right:10px;width:36px;height:36px;background:rgba(0,0,0,.45);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.85rem;opacity:0;transition:opacity .3s;pointer-events:none;backdrop-filter:blur(4px)}
.case-img-box:hover .case-img-zoom{opacity:1}
/* 라이트박스 */
.case-lightbox{display:none;position:fixed;inset:0;z-index:10001;align-items:center;justify-content:center;background:rgba(0,0,0,.92)}
.case-lightbox.active{display:flex}
.case-lb-close{position:absolute;top:20px;right:20px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.15);border:none;color:#fff;font-size:1.2rem;cursor:pointer;z-index:3;display:flex;align-items:center;justify-content:center;transition:all .2s;backdrop-filter:blur(8px)}
.case-lb-close:hover{background:rgba(255,255,255,.3);transform:scale(1.1)}
.case-lb-img{max-width:92vw;max-height:85vh;object-fit:contain;border-radius:12px;box-shadow:0 8px 40px rgba(0,0,0,.4)}
.case-lb-label{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);padding:8px 24px;background:rgba(0,0,0,.6);color:#fff;border-radius:50px;font-size:.88rem;font-weight:700;backdrop-filter:blur(8px)}
.case-lb-nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.12);border:none;color:#fff;font-size:1.1rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s;backdrop-filter:blur(8px)}
.case-lb-nav:hover{background:rgba(255,255,255,.25)}
.case-lb-prev{left:16px}
.case-lb-next{right:16px}
@media(max-width:600px){.case-lb-img{max-width:98vw;max-height:75vh;border-radius:8px}.case-lb-close{top:12px;right:12px}}
.case-desc{font-size:1rem;color:#555;line-height:1.8;margin-bottom:32px;padding:20px 24px;background:#faf7f3;border-radius:16px}
.case-cta{text-align:center;padding:32px;background:linear-gradient(135deg,#6B4226,#8B5E3C);border-radius:16px;color:#fff}
.login-banner{text-align:center;padding:20px;background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:16px;margin-bottom:24px;border:1px solid #f59e0b33}
.login-banner a{color:#6B4226;font-weight:700;text-decoration:none}
.login-banner a:hover{text-decoration:underline}
@media(max-width:600px){.case-images{grid-template-columns:1fr}.case-title{font-size:1.3rem}}
</style>
</head>
<body>
${ssrHeader()}
<main>
<div class="case-detail">
<nav style="font-size:.85rem;color:#888;margin-bottom:20px;">
<a href="/" style="color:#6B4226;text-decoration:none;">홈</a> &gt;
<a href="/cases/" style="color:#6B4226;text-decoration:none;">Before/After</a> &gt;
<span>${cs.title}</span>
</nav>
<div class="case-header">
<h1 class="case-title">${cs.title}</h1>
<div style="margin-bottom:10px;">${catLink ? `<a href="${catLink}" style="font-size:.8rem;padding:4px 14px;background:#f5f0eb;color:#6B4226;border-radius:50px;font-weight:600;text-decoration:none;display:inline-block;transition:background 0.2s;" onmouseover="this.style.background='#6B4226';this.style.color='#fff'" onmouseout="this.style.background='#f5f0eb';this.style.color='#6B4226'">${catLabel}</a>` : `<span style="font-size:.8rem;padding:4px 14px;background:#f5f0eb;color:#6B4226;border-radius:50px;font-weight:600;">${catLabel}</span>`}</div>
<div class="case-meta">
<span><i class="fas fa-user-md" style="color:#c9a96e;"></i> ${DOCTOR_SLUG_MAP[cs.doctorName] ? `<a href="/doctors/${DOCTOR_SLUG_MAP[cs.doctorName]}" style="color:#6B4226;text-decoration:none;border-bottom:1px dashed #c9a96e;font-weight:600;transition:color 0.2s;">${cs.doctorName}</a>` : (cs.doctorName || '')}</span>
${cs.treatmentPeriod ? `<span><i class="fas fa-clock" style="color:#c9a96e;"></i> 치료기간: ${cs.treatmentPeriod}</span>` : ''}
${cs.region ? `<span><i class="fas fa-map-marker-alt" style="color:#c9a96e;"></i> ${cs.region}</span>` : ''}
<span><i class="far fa-calendar" style="color:#c9a96e;"></i> ${dateStr}</span>
</div>
</div>

${(cs.beforeImage || cs.afterImage) ? `
<div class="case-img-section">
<div class="case-img-section-title"><i class="fas fa-camera" style="color:#a855f7"></i> 구내포토 <span class="badge intraoral">Intraoral</span></div>
<div class="case-images">
${cs.beforeImage ? `<div class="case-img-box" onclick="openCaseLB(this)" data-src="${safeImg(cs.beforeImage)}" data-label="구내포토 Before"><img src="${safeImg(cs.beforeImage)}" alt="${cs.title} 구내포토 Before — ${cs.doctorName}" loading="lazy"><span class="case-img-label before">Before</span><span class="case-img-zoom"><i class="fas fa-search-plus"></i></span></div>` : ''}
${cs.afterImage ? `<div class="case-img-box" onclick="openCaseLB(this)" data-src="${safeImg(cs.afterImage)}" data-label="구내포토 After"><img src="${safeImg(cs.afterImage)}" alt="${cs.title} 구내포토 After — ${cs.doctorName}" loading="lazy"><span class="case-img-label after">After</span><span class="case-img-zoom"><i class="fas fa-search-plus"></i></span></div>` : ''}
</div>
</div>` : ''}
${(cs.panBeforeImage || cs.panAfterImage) ? `
<div class="case-img-section">
<div class="case-img-section-title"><i class="fas fa-x-ray" style="color:#3b82f6"></i> 파노라마 <span class="badge panorama">Panorama</span></div>
<div class="case-images">
${cs.panBeforeImage ? `<div class="case-img-box" onclick="openCaseLB(this)" data-src="${safeImg(cs.panBeforeImage)}" data-label="파노라마 Before"><img src="${safeImg(cs.panBeforeImage)}" alt="${cs.title} 파노라마 Before — ${cs.doctorName}" loading="lazy"><span class="case-img-label before">Before</span><span class="case-img-zoom"><i class="fas fa-search-plus"></i></span></div>` : ''}
${cs.panAfterImage ? `<div class="case-img-box" onclick="openCaseLB(this)" data-src="${safeImg(cs.panAfterImage)}" data-label="파노라마 After"><img src="${safeImg(cs.panAfterImage)}" alt="${cs.title} 파노라마 After — ${cs.doctorName}" loading="lazy"><span class="case-img-label after">After</span><span class="case-img-zoom"><i class="fas fa-search-plus"></i></span></div>` : ''}
</div>
</div>` : ''}
${cs.description ? `<div class="case-desc"><h2 style="font-size:1rem;font-weight:700;color:#333;margin-bottom:8px;"><i class="fas fa-stethoscope" style="color:#c9a96e;margin-right:6px;"></i> 치료 설명</h2><p>${descText}</p></div>` : ''}
<div class="case-cta">
<p style="font-size:1.05rem;font-weight:600;margin-bottom:14px;">나도 이런 결과를 원한다면?</p>
<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
<a href="/reservation" style="display:inline-flex;align-items:center;gap:6px;padding:12px 28px;background:#fff;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:700;"><i class="fas fa-calendar-check"></i> 상담 예약</a>
<a href="tel:041-415-2892" style="display:inline-flex;align-items:center;gap:6px;padding:12px 28px;background:rgba(255,255,255,.15);color:#fff;border-radius:50px;text-decoration:none;font-weight:600;border:1px solid rgba(255,255,255,.3);"><i class="fas fa-phone"></i> 041-415-2892</a>
</div>
</div>
<div style="text-align:center;margin-top:24px;">
<a href="/cases/" style="display:inline-flex;align-items:center;gap:6px;padding:10px 24px;background:#f5f0eb;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:.9rem;"><i class="fas fa-th"></i> 전체 갤러리 보기</a>
${cs.category ? `<a href="/treatments/${catSlugMap[cs.category] || cs.category}" style="display:inline-flex;align-items:center;gap:6px;padding:10px 24px;background:#f5f0eb;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:.9rem;margin-left:8px;"><i class="fas fa-tooth"></i> ${catLabel} 진료 안내</a>` : ''}
</div>
${relatedCasesHtml}
${caseRelatedTreatmentsHtml}
</div>
</main>
<div class="case-lightbox" id="caseLB" onclick="if(event.target===this)closeCaseLB()">
<button class="case-lb-close" onclick="closeCaseLB()"><i class="fas fa-times"></i></button>
<button class="case-lb-nav case-lb-prev" id="caseLBPrev" onclick="navCaseLB(-1)"><i class="fas fa-chevron-left"></i></button>
<img class="case-lb-img" id="caseLBImg" alt="">
<button class="case-lb-nav case-lb-next" id="caseLBNext" onclick="navCaseLB(1)"><i class="fas fa-chevron-right"></i></button>
<div class="case-lb-label" id="caseLBLabel"></div>
</div>
${ssrMobileNav()}
<script src="/js/main.js?v=20260921" defer></script>
<script src="/js/gnb-v2.js?v=20261014retreatment2" defer></script>
<script>
// 조회수 기록
fetch('/api/views', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({page_type:'case',page_id:'${id}'})}).catch(function(){});

// 케이스 상세 라이트박스
var caseLBItems=[];var caseLBIdx=0;
(function(){
  var boxes=document.querySelectorAll('.case-img-box[data-src]');
  boxes.forEach(function(b,i){caseLBItems.push({src:b.getAttribute('data-src'),label:b.getAttribute('data-label')});});
})();
function openCaseLB(el){
  var src=el.getAttribute('data-src');
  for(var i=0;i<caseLBItems.length;i++){if(caseLBItems[i].src===src){caseLBIdx=i;break;}}
  showCaseLBPhoto();
  document.getElementById('caseLB').classList.add('active');
  document.body.style.overflow='hidden';
}
function closeCaseLB(){
  document.getElementById('caseLB').classList.remove('active');
  document.body.style.overflow='';
}
function showCaseLBPhoto(){
  var item=caseLBItems[caseLBIdx];
  if(!item)return;
  var img=document.getElementById('caseLBImg');
  img.src=item.src;img.alt=item.label;
  document.getElementById('caseLBLabel').textContent=item.label;
  document.getElementById('caseLBPrev').style.display=caseLBIdx>0?'flex':'none';
  document.getElementById('caseLBNext').style.display=caseLBIdx<caseLBItems.length-1?'flex':'none';
}
function navCaseLB(dir){caseLBIdx+=dir;if(caseLBIdx<0)caseLBIdx=0;if(caseLBIdx>=caseLBItems.length)caseLBIdx=caseLBItems.length-1;showCaseLBPhoto();}
document.addEventListener('keydown',function(e){
  var lb=document.getElementById('caseLB');
  if(!lb||!lb.classList.contains('active'))return;
  if(e.key==='Escape')closeCaseLB();
  if(e.key==='ArrowLeft')navCaseLB(-1);
  if(e.key==='ArrowRight')navCaseLB(1);
});
</script>
<script src="/js/lang-switcher.js" defer></script>
</body>
</html>`)
})

app.use('/cases/*', strictStatic())

// Notice directory
app.get('/notice', serveStatic())
app.get('/notice/', serveStatic())
app.use('/notice/*', strictStatic())

// Auth directory
app.get('/auth/login', serveStatic())
app.get('/auth/register', serveStatic())
app.get('/auth/mypage', serveStatic())
app.get('/auth/reset-password', serveStatic())
app.use('/auth/*', strictStatic())

// Admin directory — 인증은 상단 미들웨어에서 처리, 여기는 정적 파일만
// (미들웨어가 이미 /admin/* 보호하므로, 인증 통과 후에만 서빙됨)

// Encyclopedia directory (치과 백과사전)
app.get('/encyclopedia', serveStatic())
app.get('/encyclopedia/', serveStatic())

// ============================================
// 백과사전 개별 용어 페이지 (SSR - SEO 500개 URL)
// /encyclopedia/:term → 각 용어별 전용 페이지
// ============================================
// ⚡ 번들 감량: 1.7MB JSON을 워커에 임베드하지 않고 런타임에 정적 자산(/data/encyclopedia.json)에서 로드
// 워커 인스턴스(isolate)당 1회만 fetch 후 모듈 캐시 — 이후 요청은 메모리에서 즉시 응답
type EncItem = {id:number; term:string; chosung?:string; category:string; short:string; detail:string; tags?:string[]; synonyms?:string[]; link?:string}

let _encCache: EncItem[] | null = null
let _encLoading: Promise<EncItem[]> | null = null

async function getEncItems(c: { env?: { ASSETS?: { fetch: (req: Request) => Promise<Response> } }; req: { url: string } }): Promise<EncItem[]> {
  if (_encCache) return _encCache
  // 동시 요청 시 중복 fetch 방지 (single-flight)
  if (_encLoading) return _encLoading
  _encLoading = (async () => {
    try {
      const url = new URL('/data/encyclopedia.json', c.req.url).toString()
      let resp: Response | null = null
      // 1) ASSETS 바인딩 우선 (Cloudflare Pages 내부 정적 자산 — 네트워크 비용 없음)
      if (c.env?.ASSETS) {
        try { resp = await c.env.ASSETS.fetch(new Request(url)) } catch { resp = null }
      }
      // 2) 폴백: 일반 fetch (_routes.json이 /data/*를 워커 제외하므로 재귀 없음)
      if (!resp || !resp.ok) {
        try { resp = await fetch(url) } catch { resp = null }
      }
      if (resp && resp.ok) {
        const data = await resp.json() as { items?: EncItem[] }
        const items = Array.isArray(data.items) ? data.items : []
        if (items.length > 0) _encCache = items // 성공 시에만 캐시 (실패 시 다음 요청에서 재시도)
        return items
      }
      return []
    } catch {
      return []
    } finally {
      _encLoading = null
    }
  })()
  return _encLoading
}

// ============================================
// 카테고리별 맞춤 FAQ 템플릿 (3~5개씩)
// ============================================
const categoryFaqTemplates: Record<string, (term: string, short: string, detail: string) => Array<{q: string; a: string}>> = {
  '치아 구조': (t, s, d) => [
    { q: `${t}은(는) 어디에 위치하나요?`, a: `${s} ${d} 치과 검진 시 치과의사가 ${t}의 상태를 확인하고 설명해 드립니다.` },
    { q: `${t}이(가) 손상되면 어떤 증상이 나타나나요?`, a: `${t}이(가) 손상되면 통증, 시림, 변색 등의 증상이 나타날 수 있습니다. 증상이 있다면 빠른 진료가 중요합니다. 서울비디치과에서는 정밀 검사를 통해 정확한 진단을 제공합니다.` },
    { q: `${t} 관련 치료 비용은 어떻게 되나요?`, a: `${t} 관련 치료 비용은 손상 정도와 치료 방법에 따라 달라집니다. 서울비디치과에서는 상담을 통해 정확한 비용을 안내해 드립니다. 전화 041-415-2892로 예약하세요.` },
    { q: `${t}을(를) 건강하게 유지하려면 어떻게 해야 하나요?`, a: `올바른 칫솔질, 치실 사용, 정기적인 스케일링(6개월~1년 주기)이 ${t} 건강 유지의 핵심입니다. 서울비디치과에서 정기 검진을 받으시면 ${t} 상태를 체계적으로 관리할 수 있습니다.` },
  ],
  '치과 질환': (t, s, d) => [
    { q: `${t}의 초기 증상은 무엇인가요?`, a: `${t}의 초기 증상은 통증, 붓기, 출혈, 시림 등으로 나타날 수 있습니다. ${s} 초기에 발견하면 간단한 치료로 해결할 수 있으므로 증상이 의심되면 빨리 내원하시는 것이 좋습니다.` },
    { q: `${t}을(를) 방치하면 어떻게 되나요?`, a: `${t}을(를) 방치하면 증상이 악화되어 치아 손실, 잇몸뼈 흡수, 전신 건강 문제로 이어질 수 있습니다. 조기 치료가 비용과 시간 모두 절약됩니다.` },
    { q: `${t} 예방법이 있나요?`, a: `정기적인 치과 검진, 올바른 구강 위생 습관, 균형 잡힌 식단이 ${t} 예방의 핵심입니다. 서울비디치과에서는 6개월 주기 정기 검진을 권장합니다.` },
    { q: `${t} 치료 시 통증이 있나요?`, a: `현대 치과 치료는 마취 기술이 발달하여 대부분 무통 또는 최소 통증으로 진행됩니다. 서울비디치과는 무통 마취 시스템을 도입하여 편안한 치료를 제공합니다.` },
    { q: `${t} 치료 후 주의사항은 무엇인가요?`, a: `치료 후 담당 의사의 안내에 따라 음식 조절, 구강 위생 관리, 정기 검진을 지켜주시면 됩니다. 서울비디치과에서는 치료 후 관리 프로그램도 제공합니다.` },
  ],
  '구강내과 질환': (t, s, d) => [
    { q: `${t}의 원인은 무엇인가요?`, a: `${s} 구강내과 질환은 자가면역 반응, 바이러스 감염, 스트레스, 전신 질환 등 다양한 원인으로 발생합니다. 정확한 원인 파악을 위해 전문의 진료가 필요합니다.` },
    { q: `${t}은(는) 전염되나요?`, a: `${t}의 전염 여부는 원인에 따라 다릅니다. 바이러스성 질환(포진 등)은 전염될 수 있지만, 자가면역 질환(편평태선 등)은 전염되지 않습니다. 정확한 진단이 중요합니다.` },
    { q: `${t}이(가) 암으로 변할 수 있나요?`, a: `대부분의 구강 점막 질환은 양성이지만, 일부(백색판증, 홍색판증 등)는 전암 병변으로 분류됩니다. 정기적인 관찰과 필요 시 조직 검사가 중요합니다. 서울비디치과에서는 구강 점막 정밀 검진을 제공합니다.` },
    { q: `${t} 치료 방법이 궁금합니다.`, a: `${t}의 치료는 원인과 증상에 따라 약물 치료(스테로이드, 항진균제, 항바이러스제), 대증 치료, 원인 제거 등으로 진행됩니다. 서울비디치과 구강내과 전문의가 맞춤 치료를 제안합니다.` },
    { q: `${t}이(가) 자주 재발하는데 어떻게 해야 하나요?`, a: `구강내과 질환은 면역력, 스트레스, 구강 위생 상태와 밀접합니다. 규칙적인 생활, 스트레스 관리, 정기 검진이 재발 방지에 도움됩니다. 재발이 잦다면 전신 질환 검사도 고려해야 합니다.` },
  ],
  '치주 질환': (t, s, d) => [
    { q: `${t}의 증상은 어떤 것이 있나요?`, a: `${s} 치주 질환의 대표 증상은 잇몸 출혈, 붓기, 시림, 구취, 치아 흔들림 등입니다. 초기에는 증상이 경미하여 놓치기 쉬우므로 정기 검진이 중요합니다.` },
    { q: `${t}은(는) 완치가 가능한가요?`, a: `초기 치은염은 전문 스케일링과 올바른 구강 관리로 완치가 가능합니다. 진행된 치주염은 완전 회복이 어렵지만, 적극적인 치료로 진행을 멈추고 유지할 수 있습니다.` },
    { q: `${t}이(가) 전신 건강에 영향을 주나요?`, a: `네, 치주 질환은 심혈관 질환, 당뇨, 조산 등 전신 건강과 밀접한 관련이 있습니다. 구강 건강이 전신 건강의 시작입니다. 서울비디치과에서는 통합적 관점의 치주 관리를 제공합니다.` },
    { q: `${t} 예방을 위해 어떻게 관리해야 하나요?`, a: `올바른 칫솔질(변형 바스법), 치실·치간칫솔 사용, 3~6개월마다 정기 스케일링이 치주 질환 예방의 핵심입니다. 서울비디치과에서 맞춤 구강 관리 교육을 받아보세요.` },
    { q: `${t} 치료 비용과 보험이 적용되나요?`, a: `스케일링은 연 1회 건강보험 적용됩니다. 치주 수술도 일부 보험 적용이 가능합니다. 서울비디치과 상담(041-415-2892)을 통해 정확한 비용을 확인하세요.` },
  ],
  '치수·치아 질환': (t, s, d) => [
    { q: `${t}이(가) 생기면 어떤 증상이 나타나나요?`, a: `${s} 치수·치아 질환은 자발통(가만히 있어도 아픔), 온도 민감성, 씹을 때 통증, 잇몸 부종 등으로 나타납니다. 밤에 통증이 심해지는 것이 특징입니다.` },
    { q: `${t}은(는) 반드시 신경치료를 해야 하나요?`, a: `가역적 치수염(경미한 경우)은 원인 제거와 보존 치료로 회복 가능하지만, 비가역적 치수염이나 치수 괴사는 신경치료(근관치료)가 필수입니다. 정확한 진단이 중요합니다.` },
    { q: `${t} 치료를 미루면 어떻게 되나요?`, a: `치수·치아 질환을 방치하면 치수 괴사 → 치근단 병소 → 농양 → 봉와직염 등으로 악화될 수 있습니다. 심한 경우 발치가 불가피해지므로 조기 치료가 매우 중요합니다.` },
    { q: `${t} 후 치아를 살릴 수 있나요?`, a: `대부분의 경우 신경치료를 통해 치아를 보존할 수 있습니다. 서울비디치과는 '자연 치아 보존'을 최우선 원칙으로, 최신 근관치료 장비와 기술로 높은 보존율을 자랑합니다.` },
    { q: `${t} 치료 후 크라운이 꼭 필요한가요?`, a: `신경치료 후 치아는 구조적으로 약해지므로, 대부분 크라운(씌우기)으로 보호해야 합니다. 크라운 없이 사용하면 치아 파절 위험이 높습니다.` },
  ],
  '턱관절·구강외과': (t, s, d) => [
    { q: `${t}의 주요 원인은 무엇인가요?`, a: `${s} 턱관절·구강외과 질환은 외상, 스트레스, 이갈이, 부정교합, 감염 등 다양한 원인으로 발생합니다. 정밀 검사를 통한 정확한 원인 파악이 치료의 첫걸음입니다.` },
    { q: `${t}은(는) 어느 과에서 치료받아야 하나요?`, a: `턱관절 장애, 구강 내 수술, 얼굴뼈 골절 등은 구강악안면외과 또는 구강내과 전문의의 진료가 필요합니다. 서울비디치과에서는 각 분야 전문의가 협진하여 통합 진료를 제공합니다.` },
    { q: `${t} 치료 시 수술이 필요한가요?`, a: `모든 경우에 수술이 필요한 것은 아닙니다. 보존적 치료(약물, 물리치료, 교합 장치)를 먼저 시도하고, 효과가 없을 때 수술적 치료를 고려합니다. 서울비디치과는 최소 침습 치료를 지향합니다.` },
    { q: `${t} 치료 기간은 얼마나 걸리나요?`, a: `질환의 종류와 심각도에 따라 수일~수개월까지 다양합니다. 급성 감염은 빠른 처치가 필요하고, 턱관절 장애는 장기적인 관리가 필요할 수 있습니다.` },
    { q: `${t} 응급 상황 시 어떻게 해야 하나요?`, a: `구강악안면 외상, 심한 감염(부종, 발열, 호흡곤란)은 응급입니다. 즉시 치과 또는 응급실을 방문하세요. 서울비디치과는 응급 진료 체계를 갖추고 있습니다.` },
    { q: `${t} 치료 후 주의사항은 무엇인가요?`, a: `치료 후 담당 의사의 안내에 따라 음식 조절, 구강 위생 관리, 정기 검진을 지켜주시면 됩니다. 서울비디치과에서는 치료 후 관리 프로그램도 제공합니다.` },
  ],
  '치료·시술': (t, s, d) => [
    { q: `${t} 시술 과정은 어떻게 되나요?`, a: `${s} 서울비디치과에서는 정밀 검사 → 치료 계획 수립 → 시술 → 경과 관찰 순서로 진행합니다. 서울대 출신 전문의가 직접 진료합니다.` },
    { q: `${t} 시술 시간은 얼마나 걸리나요?`, a: `${t} 시술 시간은 환자 상태와 난이도에 따라 다르지만, 일반적으로 30분~2시간 정도 소요됩니다. 정확한 시간은 진료 상담 시 안내해 드립니다.` },
    { q: `${t} 비용과 보험 적용 여부가 궁금합니다.`, a: `${t} 비용은 시술 범위에 따라 달라집니다. 건강보험 적용 가능한 항목도 있으니, 서울비디치과 상담(041-415-2892)을 통해 정확한 비용과 보험 적용 여부를 확인하세요.` },
    { q: `${t} 시술 후 일상생활이 바로 가능한가요?`, a: `대부분 시술 후 당일 또는 1~2일 내 일상생활이 가능합니다. 다만 시술 종류에 따라 주의사항이 다르므로, 담당 의사의 안내를 따라주세요.` },
    { q: `${t}은(는) 누구에게 적합한가요?`, a: `${t}의 적응증과 금기증은 환자 개인의 구강 상태에 따라 다릅니다. 서울비디치과에서는 CT, X-ray 등 정밀 검사를 통해 최적의 치료 방법을 제안합니다.` },
  ],
  '전문 용어': (t, s, d) => [
    { q: `${t}이(가) 무엇인지 쉽게 설명해 주세요.`, a: `쉽게 말해, ${s} ${d} 치과 진료 시 자주 사용되는 용어이며, 서울비디치과에서는 환자분들이 이해하기 쉽도록 설명해 드립니다.` },
    { q: `${t}은(는) 어떤 치료와 관련이 있나요?`, a: `${t}은(는) 치과 진료 과정에서 진단, 치료 계획 수립, 경과 관찰 등에 활용되는 개념입니다. 궁금하신 점은 진료 상담 시 자세히 안내해 드립니다.` },
    { q: `${t} 관련 검사는 어떻게 받나요?`, a: `서울비디치과에서는 파노라마, CT, 구강 카메라 등 최신 장비로 정밀 검사를 진행합니다. 검사 결과를 바탕으로 환자 맞춤 치료 계획을 수립합니다.` },
  ],
  '구강 관리': (t, s, d) => [
    { q: `${t}은(는) 매일 해야 하나요?`, a: `${s} 올바른 구강 관리는 치아 건강의 기본입니다. 매일 꾸준히 실천하면 충치와 잇몸 질환을 효과적으로 예방할 수 있습니다.` },
    { q: `${t}의 올바른 방법이 궁금합니다.`, a: `${t}의 정확한 방법은 개인의 구강 상태에 따라 다를 수 있습니다. 서울비디치과에서는 정기 검진 시 환자 맞춤 구강 관리법을 교육해 드립니다.` },
    { q: `어린이도 ${t}이(가) 필요한가요?`, a: `네, 어린이의 구강 건강은 성장 발달에 중요합니다. 서울비디치과 소아치과에서는 어린이 눈높이에 맞는 구강 관리 교육을 제공합니다.` },
    { q: `${t} 관련 추천 제품이 있나요?`, a: `환자분의 구강 상태에 맞는 제품을 추천해 드립니다. 정기 검진 시 담당 의사에게 문의하시면 맞춤 추천을 받으실 수 있습니다.` },
  ],
  '장비·기술': (t, s, d) => [
    { q: `${t}은(는) 어떤 장점이 있나요?`, a: `${s} ${d} 최신 장비와 기술을 통해 더 정확한 진단과 편안한 치료가 가능합니다.` },
    { q: `서울비디치과에도 ${t}이(가) 있나요?`, a: `네, 서울비디치과는 최신 의료 장비를 갖춘 1~5층 전문 센터로 운영됩니다. ${t}을(를) 포함한 첨단 장비로 정밀한 진료를 제공합니다.` },
    { q: `${t}을(를) 사용한 치료는 안전한가요?`, a: `최신 의료 장비는 안전성이 검증되어 있으며, 서울비디치과에서는 감염 관리 및 안전 프로토콜을 철저히 준수합니다. 에어샤워 시스템 등 최첨단 감염관리 체계를 운영합니다.` },
  ],
  '치과 재료': (t, s, d) => [
    { q: `${t}은(는) 인체에 안전한가요?`, a: `${s} 현대 치과에서 사용하는 재료는 생체적합성 검증을 거친 안전한 재료입니다. 서울비디치과에서는 검증된 최고 품질의 재료만 사용합니다.` },
    { q: `${t}의 수명은 얼마나 되나요?`, a: `${t}의 수명은 재료 종류, 관리 상태, 사용 위치에 따라 다릅니다. 일반적으로 5~20년 이상 사용 가능하며, 정기 검진을 통해 상태를 관리하면 더 오래 사용할 수 있습니다.` },
    { q: `${t} 관련 알레르기가 걱정됩니다.`, a: `치과 재료 알레르기는 매우 드물지만, 걱정되시면 사전에 알려주세요. 서울비디치과에서는 환자 개인의 알레르기 이력을 확인하고 안전한 대체 재료를 사용할 수 있습니다.` },
    { q: `${t}과(와) 다른 재료의 차이점은 무엇인가요?`, a: `각 재료마다 강도, 심미성, 비용, 적합한 부위가 다릅니다. 서울비디치과에서는 환자 상태에 가장 적합한 재료를 추천하고, 장단점을 상세히 설명해 드립니다.` },
  ],
  '교정': (t, s, d) => [
    { q: `${t} 관련 교정 기간은 얼마나 되나요?`, a: `교정 기간은 환자 상태에 따라 6개월~3년까지 다양합니다. ${s} 서울비디치과 교정과 전문의가 정밀 검사 후 예상 기간을 안내해 드립니다.` },
    { q: `${t}은(는) 성인도 가능한가요?`, a: `네, 성인 교정은 오히려 본인의 의지가 강해 좋은 결과를 얻기 쉽습니다. 서울비디치과에서는 인비절라인, 설측 교정 등 심미적인 교정 옵션도 제공합니다.` },
    { q: `${t} 교정 비용은 어떻게 되나요?`, a: `교정 비용은 교정 방법, 난이도, 기간에 따라 달라집니다. 서울비디치과에서는 교정 상담 시 정확한 비용을 안내해 드립니다.` },
    { q: `교정 중 통증이 심한가요?`, a: `교정 장치 부착 후 2~3일간 약간의 불편함이 있을 수 있지만 금방 적응됩니다. 서울비디치과에서는 통증을 최소화하는 최신 교정 기술을 적용합니다.` },
  ],
  '소아 치과': (t, s, d) => [
    { q: `아이가 ${t} 관련 치료를 받으려면 몇 살부터 가능한가요?`, a: `${s} 일반적으로 첫 치아가 나면(생후 6개월경) 치과 방문을 시작하는 것이 좋습니다. 서울비디치과 소아치과에서는 아이 연령에 맞는 전담 진료를 제공합니다.` },
    { q: `아이가 치과를 무서워하는데 어떻게 해야 하나요?`, a: `서울비디치과 소아치과에서는 아이 친화적 환경과 웃음가스(소아 흡입 진정법)를 활용하여 공포감 없는 편안한 진료를 제공합니다.` },
    { q: `유치도 꼭 치료해야 하나요?`, a: `네, 유치 충치를 방치하면 영구치 발육과 배열에 영향을 줄 수 있습니다. 유치는 영구치가 나올 공간을 유지하는 중요한 역할을 합니다.` },
    { q: `${t} 관련 보험 적용이 되나요?`, a: `소아 치과 치료 중 건강보험 적용 항목이 있습니다. 서울비디치과에서는 보험 적용 가능한 항목을 우선 안내해 드리며, 비용 부담을 줄일 수 있도록 도와드립니다.` },
  ],
  '보험·비용': (t, s, d) => [
    { q: `${t}은(는) 건강보험이 적용되나요?`, a: `${s} 건강보험 적용 여부는 치료 항목과 조건에 따라 다릅니다. 서울비디치과에서는 보험 적용 가능한 모든 항목을 안내하고, 환자 부담을 최소화합니다.` },
    { q: `${t} 관련 실비 청구가 가능한가요?`, a: `실손보험 청구 가능 여부는 개인 보험 약관에 따라 다릅니다. 서울비디치과에서는 실비 청구에 필요한 진단서와 서류를 발급해 드립니다.` },
  ],
  '임플란트': (t, s, d) => [
    { q: `${t}은(는) 임플란트 시술에 어떤 영향을 미치나요?`, a: `${s} ${d} 서울비디치과 임플란트 센터에서는 CT 정밀 분석을 통해 ${t}을(를) 고려한 최적의 시술 계획을 수립합니다.` },
    { q: `${t} 관련 임플란트 수명은 얼마나 되나요?`, a: `임플란트는 적절한 관리 시 반영구적으로 사용할 수 있습니다. 서울비디치과에서는 수술 후 정기 관리 프로그램을 제공하여 임플란트 수명을 최대화합니다.` },
    { q: `임플란트 수술 후 ${t} 관련 주의사항이 있나요?`, a: `수술 후 2~3일간 붓기와 통증이 있을 수 있으며, 딱딱한 음식 섭취를 피하고 처방된 약을 복용해야 합니다. 서울비디치과에서는 수술 후 24시간 상담 서비스를 제공합니다.` },
    { q: `나이가 많아도 임플란트가 가능한가요?`, a: `전신 건강 상태가 양호하다면 나이에 관계없이 임플란트가 가능합니다. 서울비디치과에서는 전문의 협진을 통해 고령 환자에게도 안전한 임플란트 시술을 제공합니다.` },
  ],
}

// ============================================
// 본문 내 다른 용어 자동 인터링킹 함수
// ============================================
function interlinkText(text: string, currentTerm: string, allItems: EncItem[]): string {
  // 용어를 길이 순 내림차순 정렬 (긴 용어 우선 매칭 → 부분 매칭 방지)
  const sortedTerms = allItems
    .filter(i => i.term !== currentTerm && i.term.length >= 2)
    .sort((a, b) => b.term.length - a.term.length)
  
  let result = text
  const linked = new Set<string>()
  let linkCount = 0
  const maxLinks = 5

  for (const item of sortedTerms) {
    if (linkCount >= maxLinks) break
    if (linked.has(item.term)) continue
    
    const escaped = item.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const idx = result.indexOf(item.term)
    if (idx === -1) continue
    
    // <a> 태그 내부인지 확인 (간단한 방법: idx 이전에 열린 <a가 닫히지 않았는지)
    const before = result.slice(0, idx)
    const lastOpenA = before.lastIndexOf('<a ')
    const lastCloseA = before.lastIndexOf('</a>')
    if (lastOpenA > lastCloseA) continue  // <a> 태그 내부이므로 스킵
    
    // 첫 번째 매칭만 링크로 변환
    const linkHtml = `<a href="${encFinalPath(item.term)}" style="color:#6B4226;text-decoration:underline;text-decoration-style:dotted;font-weight:600;">${item.term}</a>`
    result = result.slice(0, idx) + linkHtml + result.slice(idx + item.term.length)
    linkCount++
    linked.add(item.term)
  }
  return result
}

// ════════════════════════════════════════════════════════════════════
// v5.43 — 백과사전 자동 제목/설명 빌더 (수동 오버라이드 미보유 796종)
//
// 배경: 「단어 정의」 인텐트 CTR 0.35% vs 「후회·판단」 인텐트 5.54%(16배).
//       원인은 순위가 아니라 제목이 답을 예고하지 않는 것.
//       기존 자동 제목 `○○ | 치과 백과사전 — 서울비디치과` 는 정보량 0.
//
// 방식: v5.42에서 본문을 두껍게 만들어 둔 덕에, 각 항목이 어떤 정보를
//       품고 있는지를 h3 소제목 구조에서 기계적으로 읽어낼 수 있다.
//       그 신호(증상·원인·치료·주의·장단점·적응증·과정·보험)와
//       카테고리 성격을 조합해 "무엇을 알게 되는지"를 제목에 예고한다.
//
// 안전장치:
//   1) 중대질환(암·종양·괴사·골수염 등)은 최우선 게이트로 분리해
//      불안을 자극하거나 치료를 유도하는 훅을 배제하고 정보 전달형만 사용
//   2) 최상급·보장·비교우위 표현 없음 (의료광고법)
//   3) term 해시로 문구를 분산해 동일 제목 반복 방지
//   4) 수동 오버라이드(ENC_SEO_OVERRIDES)가 있으면 항상 그쪽이 우선
// ════════════════════════════════════════════════════════════════════

/** 한글 받침 유무 판정 — 괄호 주석은 제거하고 본체 끝 글자로 판단 */
function encHasJong(word: string): boolean {
  const w = word.replace(/[（(].*$/, '').trim().replace(/[^가-힣A-Za-z0-9]/g, '')
  if (!w) return true
  const c = w[w.length - 1]
  const code = c.charCodeAt(0)
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0
  if (/[0-9]/.test(c)) return '0136780'.includes(c)
  return 'lmnr'.includes(c.toLowerCase())
}
const encIran = (t: string) => t + (encHasJong(t) ? '이란' : '란')

/** 본문 h3 구조 + 평문에서 콘텐츠 신호 추출 */
function encSignals(item: { detail?: string }): Set<string> {
  const det = item.detail || ''
  const hs = (det.match(/<h3[^>]*>([\s\S]*?)<\/h3>/g) || []).join(' ').replace(/<[^>]+>/g, '')
  const pl = det.replace(/<[^>]+>/g, '')
  const s = new Set<string>()
  const inH = (...w: string[]) => w.some(x => hs.includes(x))
  const inP = (...w: string[]) => w.some(x => pl.includes(x))
  if (inH('증상', '진단')) s.add('증상')
  if (inH('원인')) s.add('원인')
  if (inH('치료', '관리', '대처')) s.add('치료')
  if (inH('주의')) s.add('주의')
  if (inH('장점', '단점', '한계', '비교', '장단점')) s.add('장단점')
  if (inH('적응증', '금기')) s.add('적응증')
  if (inH('과정', '절차', '단계')) s.add('과정')
  if (inP('건강보험', '급여', '본인부담', '보험 적용')) s.add('보험')
  return s
}

/** 카테고리 → 성격 그룹 (제목 어조를 카테고리에 맞추기 위함) */
const ENC_CAT_GROUP: Record<string, string> = {
  '치아 구조': '해부', '전문 용어': '용어',
  '치과 질환': '질환', '치주 질환': '질환', '구강내과 질환': '질환',
  '치수·치아 질환': '질환', '구강 점막 질환': '질환', '턱관절·구강외과': '질환',
  '치료·시술': '시술', '임플란트': '시술', '교정': '시술', '보철': '시술',
  '신경치료': '시술', '심미 치과': '시술', '마취·진정': '시술',
  '치과 재료': '재료', '장비·기술': '재료', '디지털 치과': '재료',
  '보험·비용': '비용', '소아 치과': '소아', '구강 관리': '관리',
  '전신 건강': '관리', '여성·임산부 치과': '관리',
}

/** 🚨 중대질환 게이트 — 자극·유도형 훅 금지, 정보 전달형만 사용 */
const ENC_CRITICAL = /암|종양|악성|괴사|BRONJ|백반|편평태선|골수염|전암|육종/
const ENC_CRIT_HOOKS = [
  '어떤 질환이고 무엇을 살펴야 하나',
  '알아두어야 할 특징과 경과',
  '어떤 상태를 가리키는 말인가',
  '무엇을 뜻하고 어떻게 진단하나',
]

/** term 문자열 해시로 후보 중 하나를 고정 선택 (같은 용어는 항상 같은 문구) */
function encPick(cands: string[], key: string): string {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return cands[h % cands.length]
}

function encHook(item: { term: string; category: string; detail?: string }): string {
  const t = item.term
  if (ENC_CRITICAL.test(t)) return encPick(ENC_CRIT_HOOKS, t)   // 최우선 게이트
  const s = encSignals(item)
  const g = ENC_CAT_GROUP[item.category] || '용어'
  const P = (c: string[]) => encPick(c, t)

  if (g === '해부') {
    if (s.has('증상') || s.has('원인')) return P(['어디를 말하고 무슨 문제가 생기나', '위치와 역할, 생길 수 있는 문제'])
    return P(['어디에 있고 무슨 일을 하나', '위치와 역할을 쉽게', '어느 부위를 가리키는 말인가'])
  }
  if (g === '용어') {
    if (s.has('보험')) return '무슨 뜻인가, 건강보험과 어떤 관계인가'
    return P(['진료실에서 이 말이 나오면 무슨 뜻인가', '차트에 적힌 이 말의 뜻', '무슨 뜻이고 언제 쓰는 말인가'])
  }
  if (g === '질환') {
    if (s.has('원인') && s.has('증상') && s.has('치료')) return P(['왜 생기고 어떻게 치료하나', '원인·증상과 치료 방법', '증상부터 치료까지 한 번에'])
    if (s.has('증상') && s.has('치료')) return P(['어떤 증상이면 치료가 필요한가', '증상과 치료 시점'])
    if (s.has('원인')) return P(['왜 생기나, 무엇을 조심하나', '원인과 예방법'])
    if (s.has('증상')) return P(['어떤 증상으로 나타나나', '놓치기 쉬운 증상'])
    if (s.has('치료')) return P(['어떻게 치료하고 관리하나', '치료 방법과 관리 요령'])
    return P(['무엇이고 왜 문제가 되나', '알아둬야 할 점'])
  }
  if (g === '시술') {
    if (s.has('보험')) return '건강보험 되나요, 비용은 어떻게 되나'
    if (s.has('적응증') && s.has('장단점')) return P(['어떤 경우에 하고 장단점은 무엇인가', '대상과 장단점'])
    if (s.has('적응증')) return P(['어떤 경우에 하고 어떤 경우엔 안 하나', '누구에게 필요한 치료인가'])
    if (s.has('과정') && s.has('주의')) return P(['어떤 순서로 진행되고 무엇을 주의하나', '진행 과정과 회복 중 주의점'])
    if (s.has('과정')) return P(['어떤 순서로 진행되나', '치료 과정 한눈에'])
    if (s.has('장단점')) return P(['장점과 한계를 함께 보면', '어떤 점이 좋고 어떤 점이 아쉬운가'])
    if (s.has('주의')) return P(['미리 알아두면 좋은 점', '받기 전에 확인할 것'])
    return P(['어떤 치료이고 누구에게 필요한가', '무엇을 어떻게 하는 치료인가'])
  }
  if (g === '재료') {
    if (s.has('장단점')) return P(['어떤 점이 좋고 어떤 점이 아쉬운가', '장단점과 선택 기준'])
    return P(['어디에 쓰이고 무엇이 다른가', '어떤 때 쓰는 것인가'])
  }
  if (g === '비용') return P(['건강보험 되나요, 얼마나 내나', '무엇이 보험이고 무엇이 비급여인가', '비용 구조 이해하기'])
  if (g === '소아') {
    if (s.has('치료')) return P(['우리 아이, 언제 어떻게 해야 하나', '아이에게 필요한 시기와 방법'])
    return P(['우리 아이에게 무슨 뜻인가', '부모가 알아두면 좋은 것'])
  }
  if (g === '관리') return P(['왜 중요하고 어떻게 관리하나', '집에서 할 수 있는 관리법', '관리 요령과 흔한 실수'])
  return '뜻과 알아둘 점'
}

/** 자동 제목 — `○○이란? — <답 예고> | 서울비디치과` */
function buildEncTitle(item: { term: string; category: string; detail?: string }): string {
  return `${encIran(item.term)}? — ${encHook(item)} | 서울비디치과`
}

/**
 * 훅(제목용 의문구)을 설명문 안에 넣을 수 있는 형태로 변환한다.
 *   "무엇을 뜻하고 어떻게 진단하나" → "무엇을 뜻하고 어떻게 진단하는지"
 *   "어느 부위를 가리키는 말인가"   → "어느 부위를 가리키는 말인지"
 *   "치료 과정 한눈에"             → "치료 과정을"           (부사구는 명시 치환)
 *   "원인과 예방법"                → "원인과 예방법을"        (일반 명사구는 조사 부착)
 * 의문형 훅에 을/를 을 붙이면("…진단하나를 정리했습니다") 문법은 맞아도 읽기 나쁘다.
 */
const ENC_HOOK_STMT_MAP: Record<string, string> = {
  '위치와 역할을 쉽게': '위치와 역할을',
  '증상부터 치료까지 한 번에': '증상부터 치료까지',
  '치료 과정 한눈에': '치료 과정을',
  '장점과 한계를 함께 보면': '장점과 한계를 함께',
  '비용 구조 이해하기': '비용 구조를',
}
function encHookStmt(hook: string): string {
  const mapped = ENC_HOOK_STMT_MAP[hook]
  if (mapped) return mapped

  const clauses = hook.split(',').map(c => c.trim())
  let changed = false
  const out = clauses.map(c => {
    if (/하나$/.test(c)) { changed = true; return c.slice(0, -1) + '는지' }
    if (/나요$/.test(c)) { changed = true; return c.slice(0, -2) + '는지' }
    if (/나$/.test(c)) { changed = true; return c.slice(0, -1) + '는지' }
    if (/가$/.test(c) && c.length >= 2) {
      const prev = c.charCodeAt(c.length - 2)
      // 앞 글자 받침이 ㄴ 인 경우만(인가/한가/른가/운가…) → 지
      if (prev >= 0xac00 && prev <= 0xd7a3 && (prev - 0xac00) % 28 === 4) {
        changed = true
        return c.slice(0, -1) + '지'
      }
    }
    return c
  })
  if (changed) return out.join(', ')
  return hook + (encHasJong(hook) ? '을' : '를')
}

/**
 * 자동 설명 — 기존 상투구("서울대 출신 전문의가 감수한 정확한 치과 정보")를
 * 본문 요약으로 대체해 796개 전부 동일하던 뒷부분을 제거한다.
 *
 * 주의점 3가지:
 *   1) short 와 본문 첫 문장이 거의 같은 항목이 많다 → 중복 시 본문 쪽을 건너뛴다
 *   2) 훅 뒤에 붙는 조사는 받침에 따라 을/를 이 달라진다
 *   3) 구글 표시 한계(약 160자)를 넘기지 않도록 총량을 자른다
 */
function buildEncDesc(item: { term: string; category: string; short: string; detail?: string }): string {
  const norm = (s: string) => s.replace(/[^가-힣A-Za-z0-9]/g, '')
  const lead = (item.detail || '')
    .replace(/<h3[^>]*>[\s\S]*?<\/h3>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const short = (item.short || '').trim()
  // 본문 첫 문장이 short 와 사실상 같으면 그 문장은 버리고 다음 문장부터 쓴다
  const sents = lead.split(/(?<=[.!?])\s+/)
  let rest = lead
  if (sents.length && short) {
    const a = norm(sents[0]), b = norm(short)
    if (a.includes(b) || b.includes(a)) rest = sents.slice(1).join(' ').trim()
  }

  const hook = encHook(item)
  const tailTxt = ` — ${encHookStmt(hook)} 정리했습니다. 서울비디치과 치과 백과사전.`

  // head(용어? + short) 자체가 긴 항목이 있다 → 문장 경계에서 먼저 줄인다
  let head = `${encIran(item.term)}? ${short}`.trim()
  const headCap = 155 - tailTxt.length
  if (head.length > headCap) {
    const cut = head.slice(0, headCap)
    const lastSent = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
    head = lastSent > 40
      ? cut.slice(0, lastSent + 1)
      : cut.replace(/\s+\S*$/, '') + '…'
  }

  const budget = 155 - head.length - tailTxt.length
  let body = ''
  if (budget > 20 && rest) {
    body = ' ' + rest.slice(0, budget).replace(/\s+\S*$/, '')
    if (rest.length > budget) body += '…'
  }
  return `${head}${body}${tailTxt}`
}

// ============================================
// 제로클릭 거인 키워드 — CTR 최적화 타이틀/메타 오버라이드
// (GSC 2026.3~6 데이터 기반: 노출 수천 회인데 클릭이 거의 없는 용어들)
// 원칙: 용어를 타이틀 맨 앞에 유지(순위 보존) + 답변·숫자·가치 추가(클릭 유발)
// ============================================
const ENC_SEO_OVERRIDES: Record<string, { title: string; desc: string }> = {
  // ══════════════════════════════════════════════════════════════
  // v5.43 2단계 — 상업 인텐트 상위 36종 수동 오버라이드
  //   GSC CSV 부재로 노출 데이터를 못 쓰는 상황에서, 본문의 비용·부작용·비교·
  //   기간 신호 밀도 × 고단가 시술 여부 × 콘텐츠 두께로 대리 점수를 만들어 선별.
  //   자동 생성 훅과 달리 본문의 실제 숫자(생존율·발생률·기간·금액)를 제목에 노출한다.
  // ══════════════════════════════════════════════════════════════
  '설측 교정': {
    title: '설측 교정이란? — 정말 안 보이나, 발음은 어떻게 되나 (메탈 대비 2~3배) | 서울비디치과',
    desc: '설측 교정은 치아 혀쪽에 브라켓을 붙여 외부에서 보이지 않는 교정입니다. 심미성은 가장 높지만 비용이 메탈의 2~3배, 혀 자극·발음 변화 적응이 2~6주, 치료 기간도 10~20% 깁니다. 세라믹·인비절라인과 항목별로 비교해 정리했습니다.'
  },
  '임플란트 재수술': {
    title: '임플란트 재수술이란? — 어떤 경우에 다시 하고, 같은 자리에 심을 수 있나 | 서울비디치과',
    desc: '임플란트 재수술은 흔들림·주위염·파절·나사 파절 등 문제 유형에 따라 범위가 완전히 다릅니다. 나사만 교체하는 경우부터 제거 후 재식립까지. 제거 방법 3가지(역회전·트레핀·절개)와 같은 부위 재식립 조건을 정리했습니다.'
  },
  '부분 틀니': {
    title: '부분 틀니란? — 임플란트·브릿지와 무엇이 다르고 보험은 되나 | 서울비디치과',
    desc: '부분 틀니(국소의치)는 남은 치아에 걸어 쓰는 착탈식 보철입니다. 수술이 없고 여러 개를 한 번에 대체하지만 이물감과 저작력 저하가 따릅니다. 임플란트·브릿지와의 3자 비교, 메탈·레진·탄성 의치 차이, 만 65세 이상 보험 대상까지 정리했습니다.'
  },
  '치주 유지관리': {
    title: '치주 유지관리(SPT)란? — 안 받으면 5년 치아 상실률이 얼마나 오르나 | 서울비디치과',
    desc: '치주염은 완치가 아닌 관리 질환으로, 유지관리 없이는 80% 이상 재발합니다. 5년 치아 상실률은 SPT를 잘 받으면 1~3%, 안 받으면 15~30%. 위험도별 방문 간격(2~6개월)과 방문 시 실제로 하는 검사 10가지를 정리했습니다.'
  },
  '임플란트 신경 손상': {
    title: '임플란트 신경 손상이란? — 발생률과 회복 가능성은 어떻게 되나 | 서울비디치과',
    desc: '임플란트 식립 중 하치조신경·설신경이 손상되면 입술·턱·혀에 감각 이상이 옵니다. 발생률은 0.5~3%로 낮습니다. 손상 정도 3단계(신경마비·축삭절단·신경절단)별 회복 기간과 예후, 손상 신경별 증상 차이를 정리했습니다.'
  },
  '뼈이식': {
    title: '뼈이식이란? — 왜 필요하고 어떤 재료를 쓰나 (임플란트의 30~40%가 동반) | 서울비디치과',
    desc: '뼈이식은 흡수·부족한 치조골에 뼈 재료를 보충하는 시술로, 임플란트 치료의 약 30~40%가 동반합니다. 발치 후 첫 1년에 약 25%가 흡수되기 때문입니다. 자가골·동종골·이종골·합성골의 특성 차이와 적응증을 정리했습니다.'
  },
  '치주 재생술': {
    title: '치주 재생술이란? — 어떤 골 결손에 되고 어떤 경우엔 안 되나 | 서울비디치과',
    desc: '치주 재생술은 치주염으로 잃은 치조골·치주인대·백악질을 실제로 되찾는 것을 목표로 하는 술식입니다. 2·3벽성 수직 결손에 적합하고, 흡연 시 성공률 50% 이하, 1벽성 결손은 예후 불량입니다. GTR·골이식·EMD·성장인자 술식을 정리했습니다.'
  },
  '건강보험 적용 틀니': {
    title: '건강보험 적용 틀니란? — 만 65세 이상, 7년에 1회·본인부담 30% | 서울비디치과',
    desc: '만 65세 이상은 레진상 완전틀니·클래스프형 부분틀니를 건강보험으로 제작할 수 있습니다. 같은 부위 7년에 1회, 본인부담률 일반 30%·의료급여 1종 5%·2종 15%. 어태치먼트·임플란트 지지 틀니는 비급여인 점까지 구분해 정리했습니다.'
  },
  '라미네이트 종류': {
    title: '라미네이트 종류 — 이맥스·지르코니아·루미니어, 두께와 수명은 어떻게 다른가 | 서울비디치과',
    desc: '라미네이트는 재료에 따라 두께 0.2~0.8mm, 수명 5~20년으로 차이가 큽니다. 이맥스는 심미와 강도의 균형, 지르코니아는 이갈이·심한 변색용, 루미니어는 최소 삭제. 재료별 강도·심미성·수명을 표로 비교해 정리했습니다.'
  },
  '가이드 수술': {
    title: '가이드 수술이란? — 전통 방식과 정확도·회복 기간이 얼마나 다른가 | 서울비디치과',
    desc: '가이드 수술은 CT와 구강 스캔을 합쳐 식립 위치를 미리 계획하고 3D 프린팅 가이드로 그대로 심는 방식입니다. 오차 1~2mm에서 0.5mm 이내로, 무절개가 가능해 회복도 1~2주에서 3~7일로 단축됩니다. 전체 워크플로우를 정리했습니다.'
  },
  '임플란트 골유착 실패': {
    title: '임플란트 골유착 실패란? — 언제 드러나고 무엇이 원인인가 | 서울비디치과',
    desc: '골유착은 식립 후 3~6개월에 걸쳐 완성되며, 실패는 대개 1~6개월 안에 발견되는 조기 실패의 주된 원인입니다. 1차 안정성 부족, 드릴 과열(50도 이상), 흡연 등 원인을 술자 요인과 환자 요인으로 나눠 정리했습니다.'
  },
  '골드 크라운': {
    title: '골드 크라운이란? — 왜 아직도 쓰이나 (20~30년 사용·삭제 0.5~1.0mm) | 서울비디치과',
    desc: '골드 크라운은 심미성만 빼면 거의 모든 면에서 우수합니다. 변연 적합성이 좋아 충치 재발이 적고, 대합치 마모가 자연치와 비슷하며, 20~30년 사용 케이스도 흔합니다. 금 함량별 4종 분류와 지르코니아 대비 비용 차이를 정리했습니다.'
  },
  '라미네이트': {
    title: '라미네이트란? — 어떤 경우에 하고 어떤 경우엔 권하지 않나 | 서울비디치과',
    desc: '라미네이트는 치아 앞면을 0.3~0.7mm 다듬고 세라믹 박판을 붙이는 심미 보철입니다. 한 번 깎은 치아는 되돌릴 수 없다는 것이 가장 중요한 전제입니다. 적합한 경우(심한 변색·치간 이개)와 신중해야 하는 경우(이갈이·심한 부정교합)를 나눠 정리했습니다.'
  },
  '보철 수명': {
    title: '보철 수명 — 재료별로 몇 년 쓰나 (10년 생존율과 평균 수명 비교) | 서울비디치과',
    desc: '보철 수명은 재료별로 10년 생존율 85~95%, 평균 수명 10~30년으로 차이가 큽니다. 골드 20~30년, 풀지르코니아·PFM 15~20년, 이맥스·라미네이트 10~15년. 수명을 좌우하는 재료·환자·시술·관리 요인을 정리했습니다.'
  },
  '첫 상담': {
    title: '첫 상담 — 좋은 상담과 피해야 할 상담을 구별하는 신호 | 서울비디치과',
    desc: '첫 상담은 그 치과를 선택할지 결정하는 순간입니다. 좋은 신호는 30분 이상 충분한 시간, 시각 자료 활용, 옵션 비교 제시, 비용 투명 공개, 2차 의견 권장. 피해야 할 신호는 5~10분 종료, 한 가지만 강요, 당일 결제 압박입니다.'
  },
  '온레이': {
    title: '온레이란? — 인레이·크라운과 무엇이 다르고 어떤 경우에 하나 | 서울비디치과',
    desc: '온레이는 씹는 면의 교두까지 덮는 수복물로, 인레이와 크라운의 중간 단계입니다. 홈만 채우는 인레이보다 넓고, 전체를 씌우는 크라운보다 자연치를 많이 남깁니다. 삭제량·적응증을 3자 비교로 정리했습니다.'
  },
  '미니 임플란트': {
    title: '미니 임플란트란? — 일반 임플란트와 무엇이 다르고 누구에게 쓰나 | 서울비디치과',
    desc: '미니 임플란트는 직경 2.0~3.0mm로 의치 고정용과 교정용 미니스크류 두 용도가 있습니다. 적은 골량에도 가능하고 시술 15~30분, 즉시 부하가 되며 비용은 일반의 1/2~1/3. 대신 저작력은 제한적이라는 한계까지 정리했습니다.'
  },
  '근관 재치료': {
    title: '근관 재치료란? — 왜 다시 해야 하나, 성공률은 어떻게 되나 | 서울비디치과',
    desc: '일차 신경치료 성공률이 85~95%이므로 5~15%는 재치료가 필요합니다. 6개월 이상 지속되는 통증, 치근단 병변 확대, 누공, 미발견 근관(특히 MB2) 등이 사유입니다. 발치를 피하는 선택지로서의 단계별 절차를 정리했습니다.'
  },
  '임플란트 보증': {
    title: '임플란트 보증이란? — 부품별 기간과 제외되는 경우는 무엇인가 | 서울비디치과',
    desc: '임플란트 보증은 제조사 보증과 병원 자체 보증으로 나뉘고, 부품별로 기간이 다릅니다. 픽스처 10~30년, 어버트먼트 5~10년, 보철물 2~5년이 흔한 범위입니다. 조건과 제외사항이 병원마다 달라 약관 확인이 필요한 점을 정리했습니다.'
  },
  '임플란트 후 관리': {
    title: '임플란트 후 관리 — 임플란트를 잃는 가장 흔한 원인은 충치가 아니다 | 서울비디치과',
    desc: '임플란트는 충치가 생기지 않지만, 잃는 가장 흔한 원인은 주위 조직의 염증입니다. 치주인대가 없어 방어선이 하나 부족해 자연치보다 빠르게 뼈로 진행됩니다. 수술 당일부터 최종 보철 후까지 시기별 관리법을 정리했습니다.'
  },
  '보철물 탈락': {
    title: '보철물 탈락 — 다시 붙이면 되는 경우와 재제작이 필요한 경우 | 서울비디치과',
    desc: '크라운·브릿지가 빠졌을 때 원인에 따라 처치가 갈립니다. 시멘트 용해라면 재접착이 가능하지만, 이차 우식으로 지지 치아가 손상됐다면 충치 치료나 보철 재제작이 필요합니다. 이갈이로 반복 탈락하는 경우의 대처까지 정리했습니다.'
  },
  '사랑니 발치': {
    title: '사랑니 발치란? — 어떤 경우에 빼야 하고 무엇을 미리 확인하나 | 서울비디치과',
    desc: '사랑니 발치 적응증은 반복되는 잇몸 염증(페리코로니티스), 인접치 손상, 치료 곤란한 충치, 함치성 낭종 등입니다. 파노라마·CBCT로 하치조신경과의 관계를 먼저 평가하며, 단순 발치와 외과적 발치는 술식과 소요시간이 다릅니다.'
  },
  '풀지르코니아': {
    title: '풀지르코니아란? — 일반 지르코니아와 무엇이 다른가 (도재 파절 위험 차단) | 서울비디치과',
    desc: '풀지르코니아는 도재 층 없이 단일 블록으로 만들어 PFM의 최대 약점인 도재 파절을 원천 차단합니다. 삭제량 0.5~1.0mm, 금속 미포함. 세대별(3Y·4Y·5Y) 강도 600~1500MPa와 심미성 트레이드오프를 정리했습니다.'
  },
  '틀니 건강보험': {
    title: '틀니 건강보험 — 만 65세 이상 1악 40~50만원, 7년에 1회 | 서울비디치과',
    desc: '2012년부터 만 65세 이상은 완전 틀니·부분 틀니에 건강보험이 적용됩니다. 본인부담 30% 기준 레진상 완전틀니 약 40만원, 금속상 약 50만원(1악). 7년에 1회 재제작, 제작 후 3개월 무상 사후관리와 차상위·의료급여 감면까지 정리했습니다.'
  },
  '만성 치주염': {
    title: '만성 치주염이란? — 초기에 왜 못 느끼나, 무엇이 위험을 키우나 | 서울비디치과',
    desc: '만성 치주염은 성인에게 가장 흔한 치주 질환으로, 치태·치석의 세균이 치주인대와 치조골을 서서히 파괴합니다. 초기 증상이 미약해 자각이 어렵고, 흡연·조절 안 되는 당뇨·스트레스가 진행을 빠르게 합니다. 단계별 소견을 정리했습니다.'
  },
  '충치': {
    title: '충치란? — 어떻게 생기고 단계별로 치료가 어떻게 달라지나 | 서울비디치과',
    desc: '충치는 세균이 당을 분해해 만든 산이 치아 무기질을 녹이는 질환으로, WHO가 가장 흔한 만성 질환으로 분류했습니다. 초기에는 불소·재광화로 회복을 기대할 수 있고, 진행되면 레진·인레이·신경치료로 달라집니다. 위험요인 4가지를 정리했습니다.'
  },
  '교정 재발': {
    title: '교정 재발이란? — 왜 다시 돌아가나, 어디부터 재발하나 | 서울비디치과',
    desc: '교정 재발은 치주인대의 탄성, 골 재형성 미완성, 입술·혀 근육 압력, 사랑니 맹출, 리테이너 미착용이 복합 작용해 생깁니다. 가장 흔한 재발 부위는 아래 앞니 총생. 유지 장치 관리가 결과를 지키는 핵심인 이유를 정리했습니다.'
  },
  '비용 상담': {
    title: '비용 상담 — 좋은 견적서에 반드시 들어가야 하는 항목 | 서울비디치과',
    desc: '비용 상담은 항목별 비용과 보험 적용 여부를 미리 설명받는 절차입니다. 양질의 상담은 단계별 치료 계획서, 급여·비급여 구분, 항목별 본인부담 명세, 대안 비교, 결제·할부 조건, 보증 기간을 포함합니다. 확인할 질문까지 정리했습니다.'
  },
  '사랑니': {
    title: '사랑니란? — 매복 유형에 따라 무엇이 달라지나 | 서울비디치과',
    desc: '사랑니(제3대구치)는 보통 17~25세에 나오며 4개 모두 나는 사람도, 0~3개만 있는 사람도 있습니다. 매복 유형(수직·근심·수평)에 따라 치료 방법과 합병증 위험이 달라집니다. 유형별 특징과 판단 기준을 정리했습니다.'
  },
  '치주염': {
    title: '치주염이란? — 어느 단계부터 되돌릴 수 없나 (30세 이상 약 30%) | 서울비디치과',
    desc: '치주염은 잇몸을 넘어 치조골·치주인대까지 염증이 침범한 만성 감염성 질환입니다. 치은염 단계는 스케일링으로 회복 가능하지만, 치조골이 흡수되면 되돌리기 어렵습니다. 국내 30세 이상 약 30%, 65세 이상 약 50%. 4단계 소견을 정리했습니다.'
  },
  '임플란트 실패': {
    title: '임플란트 실패란? — 합병증과 무엇이 다르고 위험 요인은 무엇인가 | 서울비디치과',
    desc: '보철 파손이나 나사 풀림은 조정·재제작으로 해결되는 합병증이고, 임플란트 자체를 잃는 것이 실패입니다. 초기 실패(골유착 실패)와 후기 실패(주위염·과도한 교합력)로 나뉩니다. 흡연·조절 안 되는 당뇨·치주염 병력을 정리했습니다.'
  },
  '치과 비용': {
    title: '치과 비용 — 치료별 급여·비급여 가격대 한눈에 비교 | 서울비디치과',
    desc: '같은 임플란트라도 재료·난이도에 따라 비용이 2~3배 차이납니다. 스케일링 1.5~2만원(연 1회 급여), 인레이 30~70만원, 지르코니아 크라운 40~80만원, 임플란트 100~300만원(만 65세 이상 급여 30~50만원). 치료별 참고표로 정리했습니다.'
  },
  '치아 보험': {
    title: '치아 보험이란? — 무엇이 보장되고 면책·감액 기간은 왜 중요한가 | 서울비디치과',
    desc: '치아 보험은 충치·치주 질환·외상 치료비를 보장하는 사보험입니다. 상품별로 보장 항목과 한도, 면책·감액 기간이 달라 가입 전 약관 확인이 필요합니다. 보철·임플란트는 한도와 가입 연령 영향이 크고, 미용 목적은 제외되는 점을 정리했습니다.'
  },
  '즉시 임플란트': {
    title: '즉시 임플란트란? — 발치와 동시에 심는 조건은 무엇인가 | 서울비디치과',
    desc: '즉시 임플란트는 발치와 동시에 같은 자리에 픽스처를 심어 치료 기간과 수술 횟수를 줄이는 방식입니다. 임시 보철을 바로 연결하는 즉시 부하와는 다른 개념입니다. 급성 감염·골 결손·전신질환 미조절 시 어려운 이유를 정리했습니다.'
  },
  '상악동 거상술 합병증': {
    title: '상악동 거상술 합병증이란? — 어떤 문제가 언제 생길 수 있나 | 서울비디치과',
    desc: '상악동 거상술 후 생길 수 있는 문제는 시기별로 다릅니다. 수술 중에는 점막 천공(코막힘·비출혈), 수술 후에는 골이식재 감염과 상악동염(국소 통증·농성 분비물·비폐색), 이후에는 이식골 흡수. 위험요인과 추적관찰 필요성을 정리했습니다.'
  },
  '정밀 틀니': {
    title: '정밀 틀니란? — 클라스프형과 무엇이 다르고 어떤 어태치먼트를 쓰나 | 서울비디치과',
    desc: '정밀 틀니는 눈에 보이는 금속 클라스프 대신 어태치먼트로 자연치·임플란트에 걸어 심미성과 유지력을 높인 부분 틀니입니다. 자석·볼&소켓·로케이터·바·콘크라운의 특성과 유지력 차이를 비교해 정리했습니다.'
  },
  // ══════════════════════════════════════════════════════════════
  // v5.41 — 고노출·저CTR 회수 12종
  //   GSC 2026-04-26~07-25 근거. 「단어 정의」 인텐트 CTR 0.35% vs
  //   「후회·판단」 인텐트 5.54%(16배). 자동생성 제목("○○ | 치과 백과사전")을
  //   검색자가 실제로 알고 싶은 질문형으로 교체해 CTR 을 회수한다.
  // ══════════════════════════════════════════════════════════════
  '치태': {
    title: '치태(플라크)란? — 양치로 지워지는 것 vs 스케일링해야 하는 것 구별법 | 서울비디치과',
    desc: '치태(플라크)는 세균과 침 성분이 뭉친 무색·끈적한 막으로, 칫솔질로 제거됩니다. 문제는 48시간 안에 제거하지 않으면 침 속 칼슘과 굳어 치석이 되고, 그때부터는 스케일링으로만 떨어진다는 점입니다. 치태와 치석의 차이, 잘 쌓이는 부위 3곳, 자가 확인법(착색제)까지 정리했습니다.'
  },
  '치과 본인부담금': {
    title: '치과 본인부담금이란? — 30%만 내는 진료 vs 전액 내는 진료 구분법 | 서울비디치과',
    desc: '본인부담금은 건강보험이 적용되는 진료에서 환자가 직접 부담하는 몫(치과 외래 통상 30~40%)입니다. 스케일링·발치·신경치료는 여기 해당하지만, 임플란트·레진·교정 같은 비급여는 전액 본인 부담이라 성격이 다릅니다. 실비보험 청구 대상이 되는 쪽이 어디인지까지 구분해 드립니다.'
  },
  '리테이너': {
    title: '리테이너(유지장치) 언제까지 껴야 하나요? — 안 끼면 정말 되돌아갈까 | 서울비디치과',
    desc: '교정이 끝나도 치아는 원래 자리로 돌아가려는 성질이 있어 유지장치가 필요합니다. 가철식·고정식 차이, 착용 시간이 줄어드는 일반적인 단계, 며칠 빼먹었을 때 대처, 분실·파손 시 대응, 재교정으로 이어지는 흔한 패턴까지 정리했습니다.'
  },
  '적응증': {
    title: '적응증이란? — 의사가 "적응증이 안 됩니다"라고 할 때의 뜻 | 서울비디치과',
    desc: '적응증(indication)은 특정 치료가 의학적으로 적합한 조건을 뜻합니다. "임플란트 적응증이 안 된다", "라미네이트 적응증이 아니다" 같은 말은 그 치료가 이 상태에 맞지 않는다는 의미입니다. 반대말인 금기증과의 차이, 치과에서 자주 쓰이는 상황을 예로 설명합니다.'
  },
  '하악': {
    title: '하악이란? — 아래턱을 가리키는 말, 상악과의 차이와 하악 치아 번호 | 서울비디치과',
    desc: '하악(下顎)은 아래턱뼈를, 상악(上顎)은 위턱뼈를 가리킵니다. 진단서나 치료 계획서에 "하악 좌측 제1대구치"처럼 쓰이는데, 이는 아래턱 왼쪽 첫 번째 큰어금니(치식 36번)를 뜻합니다. 상하악 구조 차이, 하악 치아 번호 읽는 법, 하악골 관련 용어를 함께 정리했습니다.'
  },
  'CBCT': {
    title: '치과 콘빔CT란? — 일반 X-ray와 뭐가 다른가, 방사선량은 안전한가 | 서울비디치과',
    desc: '콘빔CT(CBCT)는 치아·턱뼈를 3차원으로 촬영하는 치과 전용 CT입니다. 평면인 파노라마와 달리 신경관 위치·뼈 두께·매복치 방향을 입체로 확인할 수 있어 임플란트와 사랑니 발치 계획에 쓰입니다. 의과용 CT보다 방사선량이 크게 낮으며, 실제 노출량을 일상 수치와 비교해 설명합니다.'
  },
  'GBR': {
    title: 'GBR(골이식)이란? — 임플란트 전에 뼈를 만드는 수술, 왜 필요한가 | 서울비디치과',
    desc: 'GBR(골유도재생술)은 임플란트를 심을 자리의 뼈가 부족할 때 뼈를 보강하는 수술입니다. 치아를 뽑고 오래 방치하면 뼈가 흡수돼 GBR이 필요해지는 경우가 많습니다. 왜 필요한지, 사용하는 뼈 이식재 종류, 회복 기간, 임플란트와 동시에 할 수 있는 경우를 정리했습니다.'
  },
  '치주낭': {
    title: '치주낭이란? — 잇몸 검사 때 부르는 숫자(3mm·5mm)의 의미 | 서울비디치과',
    desc: '치주낭은 잇몸과 치아 사이가 벌어져 생긴 틈입니다. 잇몸 검사에서 "3, 4, 3…" 하고 부르는 숫자가 이 깊이(mm)이며, 일반적으로 3mm 이하는 건강, 4mm 이상은 관리가 필요한 상태로 봅니다. 깊이별 의미, 스케일링과 잇몸치료의 갈림길, 되돌릴 수 있는 단계를 설명합니다.'
  },

  // ── v5.38: 제로클릭 2차 회수 8종 (382노출/2클릭 — 순위는 좋은데 제목이 병목) ──
  '측절치': {
    title: '측절치란? — 앞니 옆 "2번 치아" 위치와 왜소치·결손 치료법 총정리 | 서울비디치과',
    desc: '측절치(lateral incisor)는 가운데 앞니 옆의 2번 치아로 치식 12·22·32·42번 총 4개입니다. 영구치 중 왜소치와 선천적 결손이 가장 흔한 치아이며, 앞니 황금비율 계산기로 내 앞니가 정상 크기인지 확인하고 라미네이트(1본 80만원)·교정·임플란트 옵션까지 비교했습니다.'
  },
  '중절치': {
    title: '중절치란? — 가장 앞 "1번 치아", 앞니 황금비율 75~80%와 외상 응급 대처 | 서울비디치과',
    desc: '중절치(central incisor)는 입 정중앙의 가장 앞 치아로 치식 11·21·31·41번 총 4개입니다. 앞니 황금비율 계산기, 아이가 앞니를 다쳤을 때 30분 골든타임 응급 대처, 외상 후 변색 원인, 라미네이트 "한 개만"이 어려운 이유, 정중이개까지 정리했습니다.'
  },
  '교두': {
    title: '교두란? — 어금니 씹는 면 "산", 치아별 개수(하악 제1대구치 5개)와 마모 4단계 | 서울비디치과',
    desc: '교두(cusp)는 어금니 씹는 면의 뾰족한 돌출부입니다. 송곳니 1개·소구치 2개·상악 제1대구치 4개(+카라벨리)·하악 제1대구치 5개 등 치아별 개수, 기능교두와 비기능교두의 차이, 마모 4단계 자가 확인, 깨졌을 때 레진→온레이→크라운→임플란트 치료 계단까지 5면 탐색기로 정리했습니다.'
  },
  '설면': {
    title: '설면이란? — 치아 혀 쪽 면(위턱은 구개면), 아래 앞니 치석이 가장 빨리 쌓이는 이유 | 서울비디치과',
    desc: '설면(lingual surface)은 치아의 혀 쪽 안쪽 면이며 위턱에서는 구개면(palatal)이라 부릅니다. 치아 5면 한글·영문 대조표, 아래 앞니 안쪽에 치석이 가장 많이 생기는 3가지 이유, 칫솔을 세로로 세우는 양치법, 차트의 L·P·B·O·MOD 표기 읽는 법까지 5면 탐색기로 정리했습니다.'
  },
  '대합치': {
    title: '대합치란? — 위아래 맞물리는 짝 치아, 하나 잃으면 시작되는 5단계 연쇄 반응 | 서울비디치과',
    desc: '대합치(opposing tooth)는 위아래로 마주 물리는 반대편 치아입니다(16번↔46번). 발치 후 방치하면 정출·인접치 경사·씹는 힘 과부하·잇몸 문제·임플란트 공간 소실이 순차적으로 진행됩니다. 시간대별 시뮬레이터로 확인하고 정출 정도별 치료(교합면 조정~미니스크류 압하)까지 정리했습니다.'
  },
  '치수강': {
    title: '치수강이란? — 치아 속 신경이 사는 "방", 치근관과의 차이와 통증 단계 감별 | 서울비디치과',
    desc: '치수강(pulp chamber)은 치아 머리 안쪽의 빈 공간으로 신경과 혈관이 들어 있습니다. 치근관과의 차이를 표로 구분하고, 통증 자가 체크로 가역적·비가역적 치수염을 감별하며, 나이에 따른 협착·석회화, 신경치료 후 크라운이 필요한 이유까지 정리했습니다.'
  },
  '지도설': {
    title: '지도설이란? — 혀 지도 무늬, 암이 아닌 양성 상태 판별 기준과 병원 갈 시점 | 서울비디치과',
    desc: '지도설(geographic tongue)은 혀에 붉은 지역과 흰 테두리가 지도처럼 나타나는 양성 상태입니다. 암이 아니고 전염되지 않으며 무늬가 며칠 단위로 이동하는 것이 핵심 단서입니다. 구강 칸디다증·백반증과의 구별표, 자가 체크, 3주 이상 고정 시 진료가 필요한 기준까지 정리했습니다.'
  },
  '파워체인': {
    title: '파워체인이란? — 교정 고무 사슬, 4~6주 교체 주기와 변색·끊어짐 대처법 | 서울비디치과',
    desc: '파워체인(power chain)은 여러 치아를 묶어 끌어당겨 틈을 닫는 교정용 고무 사슬입니다. Closed·Short·Open 3종 비교, 첫 24시간에 힘이 빠지는 이유와 4~6주 교체 주기, 변색·끊어짐·통증 상황별 대처, 착용 중 양치법, 유지장치(양악 50만원)까지 Q&A 위젯으로 정리했습니다.'
  },
  // ── v5.34: 제로클릭 거인 회수 (노출 높고 클릭 0인 용어 — 제목에 답 예고) ──
  '정출': {
    title: '정출이란? — 사고로 튀어나온 이 vs 교정 정출 vs 과맹출, 3가지 완전 구분 | 서울비디치과',
    desc: '정출(Extrusion)은 치아가 잇몸 밖으로 솟아 나온 상태입니다. 사고로 인한 외상성(당일 치과 필수), 치아를 살리는 교정적 정출, 반대편 이가 없어 자라는 과맹출 — 3가지를 판별기로 구분하고 유형별 응급도·치료·비용까지 정리했습니다.'
  },
  '소구치': {
    title: '소구치란? — 작은어금니 8개, 치식 14·15번 위치와 교정 발치 이유 | 서울비디치과',
    desc: '소구치(작은어금니)는 송곳니와 큰어금니 사이 총 8개, FDI 치식 14·15·24·25·34·35·44·45번입니다. 대구치와의 차이, 만 10~12세 나는 시기, 교정할 때 제1소구치를 뽑는 이유, 충치 치료비까지 탐색기로 정리했습니다.'
  },
  '대구치': {
    title: '대구치란? — 큰어금니 8개, 6세 구치가 가장 중요한 이유·치식 16·46번 | 서울비디치과',
    desc: '대구치(큰어금니)는 사랑니 제외 총 8개로 씹는 힘의 핵심입니다. 제1대구치(6세 구치)는 유치가 안 빠지고 나와 놓치기 쉬운 평생 치아, 소구치와의 차이, 어금니 상실 시 연쇄 반응, 임플란트 80~160만원까지 정리했습니다.'
  },
  '견치': {
    title: '견치(송곳니)란? — 가장 오래 버티는 치아, 견치유도·매복·덧니 총정리 | 서울비디치과',
    desc: '견치는 송곳니의 정식 명칭으로 치식 13·23·33·43번 총 4개입니다. 뿌리가 가장 길어 마지막까지 남는 치아, 턱을 옆으로 움직일 때 다른 치아를 보호하는 견치유도, 매복 송곳니 교정 견인, 덧니 관리까지 정리했습니다.'
  },
  '턱에서 소리': {
    title: '턱에서 딱 소리, 병원 가야 하나요? — 딸깍 vs 사각사각 자가 체커 | 서울비디치과',
    desc: '통증 없이 소리만 난다면 당장 치료가 필요하지 않은 경우가 많습니다. 딸깍(디스크)과 사각사각(관절 마모)의 차이, 지금 병원에 가야 할 4가지 신호, 오늘부터 할 수 있는 턱 관리법을 체커로 확인하세요.'
  },
  '정중선': {
    title: '치아 정중선 안 맞아요 — 몇 mm부터 문제? 자가 체크와 교정 가능 범위 | 서울비디치과',
    desc: '정중선이 완벽히 맞는 사람은 오히려 드뭅니다. 1~2mm는 대개 문제되지 않고 3mm 이상이면 원인 확인 필요. 치아 상실·공간 부족·골격 비대칭 등 원인별 해결 방향과 교정으로 어디까지 맞출 수 있는지 정리했습니다.'
  },
  '실비보험': {
    title: '치과 실비보험 되나요? — 임플란트는 왜 안 될까, 항목별 보장 체커 | 서울비디치과',
    desc: '치과 치료라고 다 되는 것도 안 되는 것도 아닙니다. 치료 이유(질병·상해·심미)와 항목별 일반적 보장 경향을 체커로 확인하세요. 임플란트가 제외되는 이유, 실비보다 먼저 챙길 건강보험 항목, 청구 서류까지 정리했습니다.'
  },
  '레진': {
    title: '레진 치료 총정리 — 가격 5~35만원·수명 5~10년·인레이 차이까지 한 번에 | 서울비디치과',
    desc: '치과 레진은 충치 부위를 치아색 복합레진으로 당일 메우는 치료입니다. 부위별 비용 5~35만원, 수명 5~10년, 레진 vs 인레이 vs 크라운 선택 기준, 12세 이하 보험 적용, 5단계 치료 과정까지 표로 정리했습니다.'
  },
  '치석': {
    title: '치석 완전 가이드 — 생기는 원리·스케일링 보험 연 1회 1.5만원·예방법 | 서울비디치과',
    desc: '치석은 플라그가 침 속 미네랄과 굳은 돌덩이로, 칫솔로는 제거 불가 — 스케일링이 유일한 답입니다. 치석→치은염→치주염 4단계 진행 표, 건강보험 연 1회 약 1.5만원 기준, 예방 4원칙까지 정리.'
  },
  '인레이': {
    title: '인레이 총정리 — 35~45만원·레진과 차이·온레이·크라운 선택 기준 | 서울비디치과',
    desc: '인레이는 본뜬 맞춤 충전물을 어금니에 접착하는 중간 크기 충치 치료입니다. 인레이 vs 온레이 vs 크라운 비교표, 인레이 35만원(스탠다드)·45만원(프리미엄), 재료별 장단점, 2회 내원 과정과 임시충전 주의사항까지.'
  },
  '치아 균열': {
    title: '치아 크랙(균열) 증상 자가체크 — 씹을 때 찌릿하면 의심, 5단계 치료 | 서울비디치과',
    desc: '씹을 때 순간 찌릿한 통증은 치아 크랙의 대표 증상입니다. X-ray에 안 보이는 이유, 크랙 5단계별 치료(3단계 크라운이 골든타임), 자가체크 5항목, 방치 시 발치까지 가는 과정을 정리했습니다.'
  },
  '임플란트': {
    title: '임플란트 총정리 — 3단 구조(픽스처·어버트먼트·크라운)·1개 80~160만원·39만원의 진실 | 서울비디치과',
    desc: '임플란트는 인공치근+연결부+치아 3단 구조입니다. 클릭형 해부도로 픽스처 브랜드 확인법, 1개 80~160만원(포함 항목), 광고 39만원의 함정, 만 65세 보험 2개, 치료 과정·기간·수명까지 정리했습니다.'
  },
  '신경치료': {
    title: '신경치료 비용·과정 총정리 — 보험 적용, 몇 번에 끝날까? 단계 진행바로 확인 | 서울비디치과',
    desc: '신경치료 자체는 건강보험 적용, 비싸게 느껴지는 건 크라운(55~70만원) 때문입니다. 회차별 무엇을 하는지 인터랙티브 진행바, 보통 3~4회, 크라운을 꼭 씌워야 하는 이유까지 서울대 출신 전문의가 정리했습니다.'
  },
  '발치': {
    title: '발치 후 회복 타임라인 — 당일~1개월 주의사항, 드라이소켓 예방 슬라이더 | 서울비디치과',
    desc: '발치 후 시점별(당일·3일·1주·2주) 정상 반응과 주의사항을 슬라이더로 확인하세요. 피떡(혈병) 지키는 법, 드라이소켓 예방, 하면 안 되는 것, 빈자리 방치 위험까지 한눈에 정리했습니다.'
  },
  '영구치 맹출 순서': {
    title: '아이 이갈이 시기 계산기 — 몇 살에 빠지고 날까? 6세 구치·상어이빨 총정리 | 서울비디치과',
    desc: '유치(20개)→영구치(28개) 교체는 만 6세부터 시작. 만 나이만 넣으면 지금 나는 치아와 체크포인트를 알려주는 계산기, 영구치 나는 순서, 6세 구치 실란트, 상어이빨(이중치열) 대처법까지 정리했습니다.'
  },
  '인비절라인': {
    title: '인비절라인(투명교정) vs 브라켓 — 심미·비용·관리 비교기 | 서울비디치과',
    desc: '투명교정(인비절라인)·세라믹·메탈·설측 교정을 심미성·비용·관리·적합 케이스로 나란히 비교하세요. 하루 20~22시간 착용의 중요성, 어떤 부정교합에 맞는지, 교정 후 유지장치까지 정리했습니다.'
  },
  '치아 미백': {
    title: '치아 미백 방식 비교기 — 오피스 vs 자가 vs 내부미백, 효과·유지력·비용 | 서울비디치과',
    desc: '전문가(오피스)·자가(홈)·병행·내부미백·미백제품을 효과/속도/유지력/비용으로 비교하세요. 미백 안 되는 경우(보철물·테트라사이클린 착색), 시림 관리, 색 오래 유지하는 법까지 정리했습니다.'
  },
  '스케일링 건강보험': {
    title: '스케일링 건강보험 되나요? — 연 1회·본인부담 1~2만원, 올해 적용 체크 | 서울비디치과',
    desc: '만 19세 이상은 연 1회(1/1~12/31 기준) 예방 스케일링 건강보험 적용, 본인부담 1~2만원. 몇 가지 선택으로 올해 내 적용 여부를 확인하는 체커, 연도 기준·치주 치료 별도 적용까지 정리했습니다.'
  },
  '치아 번호': {
    title: '치아 번호 읽는 법 — 11~48번 FDI 치식 한눈에 정리 (사랑니=8번) | 서울비디치과',
    desc: '치아 번호(치식)는 FDI 2자리 체계: 첫째 자리는 상하좌우 사분면(1~4), 둘째 자리는 앞니부터 1~8번. 예) #26=왼쪽 위 첫 큰어금니, #48=오른쪽 아래 사랑니. 유치는 51~85번. 진료기록·견적서 읽는 법을 서울대 출신 전문의가 쉽게 정리했습니다.'
  },
  '틀니': {
    title: '틀니 영어로 Denture(덴처) — 완전·부분틀니 차이, 65세 건강보험 적용 | 서울비디치과',
    desc: '틀니는 영어로 Denture(덴처)입니다. 완전틀니·부분틀니 차이, 만 65세 이상 건강보험 적용(본인부담 30%), 적응 기간과 관리법까지 한 페이지에 정리. 천안 서울비디치과 보철 전문의 감수.'
  },
  '석션': {
    title: '석션(Suction) 뜻 — 치과에서 침 빨아들이는 기구, 원리·종류 | 서울비디치과',
    desc: '치과 석션은 진료 중 물과 타액을 흡입하는 장비입니다. 치료 중 입에 넣는 이유, 일반 석션과 고압 석션의 차이, 감염관리와의 관계까지 쉽게 설명해 드립니다.'
  },
  '법랑질': {
    title: '법랑질(에나멜)이란? 몸에서 가장 단단하지만 재생 안 되는 조직 | 서울비디치과',
    desc: '법랑질은 치아 겉면을 덮는 인체에서 가장 단단한 조직이지만, 한번 손상되면 재생되지 않습니다. 시린 증상과의 관계, 법랑질을 지키는 양치법, 손상 시 치료까지 전문의가 정리했습니다.'
  },
  '치관': {
    title: '치관이란? 잇몸 위로 보이는 치아 머리 — 크라운 치료와의 관계 | 서울비디치과',
    desc: '치관은 잇몸 위로 드러난 치아의 머리 부분입니다. 치관이 크게 손상되면 크라운(씌우기)으로 보호합니다. 치근(뿌리)과의 구분, 치관 파절 시 대처법까지 쉽게 설명합니다.'
  },
  '치근': {
    title: '치근(치아 뿌리)이란? 잇몸 아래 숨은 부분 — 치근 노출·흡수 증상 | 서울비디치과',
    desc: '치근은 잇몸뼈 속에 박혀 치아를 지탱하는 뿌리입니다. 잇몸이 내려가 치근이 노출되면 시림이 시작됩니다. 치근 흡수·치근단 염증 등 관련 질환과 치료법까지 정리했습니다.'
  },
}

// ============================================
// v5.40: 백과사전 → 전용 가이드 301 통합 맵
// ------------------------------------------------------------------
// 같은 검색 의도를 여러 백과 항목이 나눠 갖는 카니발라이제이션을 끊는다.
// 원칙: 해당 주제 전용 랜딩이 이미 있고 그쪽이 더 깊은 경우에만 통합한다.
//   - '실비보험'(216노출·13위)은 v5.34 슈퍼 콘텐츠라 백과에 그대로 존치 →
//     대신 본문 상단에 /guide/insurance 대형 유도 배너를 붙여 권위를 흘려보낸다.
//   - 나머지 3개는 실질 중복이므로 가이드로 영구 통합.
// ============================================
// ★ v5.54 백과사전 중복 항목 통합 301 (카니발라이제이션 해소)
//   GSC 실측: '치아 번호'(38클릭/6,296노출) · '치아 번호 체계'(13/4,410) · '치식'(4/1,061)
//   → 같은 질의에 세 URL이 서로 순위를 나눠 갖고 합산 CTR 0.47%로 주저앉아 있었다.
//   대표 1개로 301 통합하고, 은퇴 용어는 대표 항목의 synonyms로 흡수(사이트 내 검색 유지).
//   의미 중복 7쌍 + 띄어쓰기 변형 9쌍 = 18개 URL 정리 (백과 838 → 820항목)
// 대표어 → 최종 목적지 경로 (가이드 통합·병합 301 을 한 번에 반영해 리다이렉트 체인 방지)

// v5.40: 존치하는 대표 백과 항목 → 전용 가이드 유도 배너 (301 대신 2️⃣ 방식)
const ENC_GUIDE_NUDGE: Record<string, { href: string; title: string; desc: string }> = {
  '실비보험': {
    href: '/guide/insurance',
    title: '치과 실비보험 청구 가능 항목 총정리',
    desc: '사랑니 발치·신경치료는 되는데 임플란트·레진은 왜 안 될까? 항목별 보장 여부와 청구 서류, 세대별 자기부담률까지 한 페이지에 정리했습니다.',
  },

  // ══════════════════════════════════════════════════════════════
  // v5.41 — 고노출 백과사전 항목 → 심층 콘텐츠 유도 넛지 16종
  //   근거: 백과사전 CTR 0.79% / 후회 백서 3.85% / 후회 인텐트 쿼리 5.54%.
  //   단어 정의만 읽고 이탈하는 트래픽을, 같은 주제의 "판단·후회·비용" 콘텐츠로
  //   연결해 체류와 전환을 만든다. (노출 자체를 버리지 않고 재활용하는 방식)
  // ══════════════════════════════════════════════════════════════
  '치아 미백': {
    href: '/guide/regret/whitening',
    title: '치아 미백, 하기 전에 후회 사례부터 보세요',
    desc: '시린 증상은 얼마나 가는지, 색은 언제 되돌아오는지, 어떤 경우에 효과가 적은지 — 실제로 후회하는 지점만 모아 정리했습니다.',
  },
  '라미네이트': {
    href: '/guide/regret/laminate',
    title: '라미네이트 후회 포인트 총정리',
    desc: '삭제한 치아는 되돌릴 수 없습니다. 색·모양이 마음에 안 들 때, 깨졌을 때, 잇몸이 내려갔을 때 어떻게 되는지 먼저 확인하세요.',
  },
  '임플란트': {
    href: '/guide/regret/implant',
    title: '임플란트 후회·부작용 사례로 먼저 점검하기',
    desc: '수명은 정말 반영구인지, 어떤 경우에 재수술로 가는지, 뼈이식이 왜 필요해지는지 — 결정 전에 알아야 할 것들.',
  },
  '교정': {
    href: '/guide/regret/orthodontics',
    title: '교정 "하지 마라"는 말, 어떤 경우에 나오나',
    desc: '잇몸 내려감, 뿌리 흡수, 재발, 발치 후회 — 교정을 후회하게 되는 실제 지점과 미리 확인할 수 있는 기준을 정리했습니다.',
  },
  '인비절라인': {
    href: '/guide/regret/invisalign',
    title: '인비절라인 후회 사례 — 투명교정의 한계',
    desc: '착용 시간을 못 지키면 어떻게 되는지, 어떤 부정교합에는 잘 안 맞는지, 중간에 장치를 바꾸게 되는 경우까지.',
  },
  '신경치료': {
    href: '/guide/regret/root-canal',
    title: '신경치료 "하면 안 되는 이유"가 있을까?',
    desc: '치아가 약해진다는 말은 사실인지, 크라운이 꼭 필요한지, 재신경치료로 가는 경우는 언제인지 정리했습니다.',
  },
  '틀니': {
    href: '/guide/denture',
    title: '틀니 완전 가이드 — 종류·비용·적응 기간',
    desc: '완전틀니와 부분틀니의 차이, 만 65세 이상 건강보험 적용 조건, 처음 적응할 때 겪는 불편과 대처법까지.',
  },
  '스케일링': {
    href: '/guide/regret/scaling',
    title: '스케일링 후 시리고 이가 벌어진 느낌, 정상인가요?',
    desc: '연 1회 건강보험 적용 조건, 스케일링 후 흔한 증상과 그 이유, 잇몸치료로 넘어가는 기준을 설명합니다.',
  },
  '사랑니': {
    href: '/guide/wisdom-tooth',
    title: '사랑니, 꼭 빼야 하나 — 판단 기준부터',
    desc: '뽑아야 하는 경우와 두고 봐도 되는 경우, 매복 정도에 따른 난이도, 발치 후 회복 과정을 정리했습니다.',
  },
  '치석': {
    href: '/guide/regret/gum',
    title: '치석을 방치하면 잇몸은 어떻게 되나',
    desc: '치석 → 잇몸 염증 → 치조골 소실로 이어지는 과정과, 어느 단계까지 되돌릴 수 있는지 설명합니다.',
  },
  '충치': {
    href: '/guide/regret/cavity',
    title: '충치 치료, 미루면 얼마나 커지나',
    desc: '레진으로 끝날 수 있는 단계와 신경치료·크라운으로 넘어가는 갈림길. "충치 치료하면 안 된다"는 말의 진위까지.',
  },
  '크라운': {
    href: '/guide/regret/crown',
    title: '크라운 씌우고 나서 아픈 경우, 왜 그럴까',
    desc: '재료별 차이, 수명, 다시 씌우게 되는 경우, 크라운 밑에서 충치가 생기는 이유를 정리했습니다.',
  },
  '치주염': {
    href: '/guide/regret/gum',
    title: '잇몸치료의 단점과 한계 — 어디까지 회복되나',
    desc: '치료 후 이가 시리고 길어 보이는 이유, 되돌릴 수 있는 단계와 그렇지 않은 단계를 구분해 설명합니다.',
  },
  '치은염': {
    href: '/guide/regret/gum',
    title: '치은염과 치주염, 어디서 갈리나',
    desc: '아직 되돌릴 수 있는 단계인지 확인하는 기준과, 방치했을 때의 진행 경로를 정리했습니다.',
  },
  '비급여 항목': {
    href: '/pricing',
    title: '비급여 진료비, 병원마다 다른 이유',
    desc: '서울비디치과 비급여 수가표 전체 공개. 같은 항목명이라도 무엇이 포함되는지 비교하는 법까지 안내합니다.',
  },
  '치과 진료비 영수증': {
    href: '/blog/dental-over-treatment-guide',
    title: '세부내역서 읽는 법 · 2차 소견 받는 법',
    desc: '항목명·급여구분·수량·단가 네 열을 어떻게 확인하는지, 다른 치과에서 2차 소견을 제대로 받는 3단계까지 정리했습니다.',
  },
}

app.get('/encyclopedia/:term', async (c) => {
  // ▶ 방어: 잘리거나 깨진 퍼센트 인코딩(예: %ED%84%B1%EA%B4%8)이 들어오면
  //   decodeURIComponent가 URIError를 던져 500(5xx)이 된다 → try-catch로 흡수해 백과 메인으로 보냄
  let termParam: string
  try {
    termParam = decodeURIComponent(c.req.param('term'))
  } catch {
    return c.redirect('/encyclopedia/', 301)
  }

  const encItems = await getEncItems(c)
  if (encItems.length === 0) return c.redirect('/encyclopedia/', 302)

  // ★ v5.40 실비 클러스터 카니발라이제이션 해소 (3️⃣ 절충안)
  //   GSC 실측: /encyclopedia/실비보험 216노출 13.1위 클릭 0
  //             /encyclopedia/실비보험 치과 적용 169노출 18.9위 클릭 0
  //   실비 관련 백과 항목이 4개로 흩어져 서로 순위를 나눠 갖는 동시에,
  //   정작 이 주제 전용 랜딩인 /guide/insurance(40KB)의 권위까지 희석시키고 있었다.
  //   → 대표 1개(실비보험, v5.34 슈퍼 콘텐츠)만 남기고 중복 3개는 가이드로 301 통합.
  //   (동의어 301과 동일한 v5.8 시그널 통합 패턴의 확장)
  if (ENC_TO_GUIDE_301[termParam]) {
    return c.redirect(ENC_TO_GUIDE_301[termParam], 301)
  }

  // ★ v5.54 백과사전 중복 통합: 은퇴 용어 → 대표 용어로 301
  if (ENC_MERGE_301[termParam]) {
    return c.redirect(`/encyclopedia/${encodeURIComponent(ENC_MERGE_301[termParam])}`, 301)
  }

  // 2026-12-06: 슬래시 든 용어(CAD/CAM 등)의 옛 %2F 주소 → '-' 주소로 301
  if (termParam.includes('/') && encItems.some(i => i.term === termParam)) {
    return c.redirect(`/encyclopedia/${encSlug(termParam)}`, 301)
  }

  // 용어 찾기 (정확 매치 → '-' 로 바꾼 슬래시 용어 → 동의어 매치)
  let item = encItems.find(i => i.term === termParam)
    || encItems.find(i => i.term.includes('/') && i.term.replace(/\//g, '-') === termParam)
  if (item && item.term !== termParam) termParam = item.term
  if (!item) {
    // ★ v5.8 GSC 색인 개선: 동의어 URL은 200 렌더 대신 대표어로 301
    //   (동의어마다 canonical만 걸어둔 200 페이지가 '대체 페이지' 1,057건의 원인 →
    //    크롤 예산 낭비 없이 대표어 1개 URL로 시그널 통합)
    const synItem = encItems.find(i => (i.synonyms || []).includes(termParam))
    if (synItem) {
      // ★ v5.40: 대표어가 가이드로 통합된 항목이면 리다이렉트 체인을 만들지 않고
      //   한 번에 최종 목적지로 보낸다.
      //   (예: '실손보험 치과' → '실비보험 치과 적용' → /guide/insurance 는 2단계 체인 →
      //    크롤 예산 낭비 + 권위 전달 손실. 곧바로 /guide/insurance 로 301)
      const finalGuide = ENC_TO_GUIDE_301[synItem.term]
      if (finalGuide) return c.redirect(finalGuide, 301)
      return c.redirect(`/encyclopedia/${encodeURIComponent(synItem.term)}`, 301)
    }
  }

  if (!item) {
    // 2026-09-21 GSC 404 245건: 구 한글 slug(예: '법랑질에나멜이란-몸에서-…')·오타 URL 은
    //   대표어로 해석되면 301, 아니면 410 Gone(noindex) → 구글이 재시도 없이 색인에서 제거
    const resolved = resolveLegacyEncTerm(termParam, encItems)
    const finalPath = resolved ? encFinalPath(resolved) : null
    if (finalPath && finalPath !== `/encyclopedia/${encodeURIComponent(termParam)}`) return c.redirect(finalPath, 301)
    return goneResponse(c, '용어를 찾을 수 없습니다', '/encyclopedia/', '백과사전에서 검색하기')
  }

  // ★ v5.30 역대급 전용 페이지 분기: '치아 번호' (GSC 노출 1,531 최강 자산)
  //   기존 URL 그대로 유지하되 인터랙티브 조회기 + 임베드 위젯 + 변환표 전용 템플릿으로 렌더
  if (item.term === '치아 번호') {
    c.header('Cache-Control', 'public, max-age=3600, s-maxage=86400')
    return c.html(renderToothNumberingPage({ trackingHead: TRACKING_HEAD, header: ssrHeader(), mobileNav: ssrMobileNav() }))
  }

  const term = item.term
  const encodedTerm = encSlug(term)
  const canonicalUrl = `https://bdbddc.com/encyclopedia/${encodedTerm}`
  const synonymsText = item.synonyms && item.synonyms.length ? item.synonyms.join(', ') : ''

  // ★ 정보성 vs 진료성 항목 분기: 정보검색러(치아번호·치식 등)는 부드러운 브릿지 CTA로 전환
  //   AI 인용 폭발 키워드(치아번호 102회)는 순수 정보성이라 "상담 예약" 직격은 비약 → 검진으로 자연 연결
  const infoOnlyCategories = ['치아 구조', '전문 용어', '구강 해부', '발음·교합']
  const isInfoTerm = infoOnlyCategories.includes(item.category)
  const ctaHeadline = isInfoTerm
    ? `${term}, 이제 아셨죠? 그럼 내 치아는 어떤 상태일까요?`
    : '이 글이 도움이 되셨나요?'
  const ctaSubtext = isInfoTerm
    ? `용어를 아는 것보다 중요한 건 <strong style="color:#6B4226;">내 치아의 실제 상태</strong>입니다.<br>서울대 출신 전문의가 <strong style="color:#6B4226;">정밀 검진</strong>으로 직접 확인해드립니다.`
    : `${term}, 검색만으로는 내 경우가 맞는지 알기 어렵습니다.<br>서울대 출신 전문의가 <strong style="color:#6B4226;">직접</strong> 내 상태를 봐드립니다.`
  const ctaButtonLabel = isInfoTerm ? '내 치아 검진 예약하기' : '상담 예약하기'
  const ctaEventLabel = isInfoTerm ? 'encyclopedia_info_bridge' : 'encyclopedia_helpful'
  const tagsHtml = (item.tags || []).map(t => `<span style="display:inline-block;font-size:0.8rem;padding:4px 12px;border-radius:50px;background:#f5f0eb;color:#6B4226;margin:0 4px 4px 0;">#${t}</span>`).join('')
  
  // 진료 페이지 연결 링크 (상담 단계)
  const treatmentLinkHtml = item.link ? `
<div style="background:#fff;border:2px solid #c9a96e;border-radius:16px;padding:20px 24px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
<div>
<p style="font-size:0.85rem;color:#888;margin:0 0 4px;"><i class="fas fa-stethoscope" style="color:#c9a96e;margin-right:4px;"></i> 관련 진료과목 · 상담 받기</p>
<p style="font-size:1.05rem;font-weight:700;color:#333;margin:0;">${term} 진료 상세 보기</p>
</div>
<a href="${item.link}" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;background:#6B4226;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.9rem;white-space:nowrap;"><i class="fas fa-arrow-right"></i> 진료 안내 바로가기</a>
</div>` : `
<div style="background:#fff;border:2px solid #c9a96e;border-radius:16px;padding:20px 24px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
<div>
<p style="font-size:0.85rem;color:#888;margin:0 0 4px;"><i class="fas fa-clipboard-check" style="color:#c9a96e;margin-right:4px;"></i> 내 증상이 궁금하다면</p>
<p style="font-size:1.05rem;font-weight:700;color:#333;margin:0;">증상 선택하면 맞춤 치료와 실제 케이스를 보여드립니다</p>
</div>
<a href="/symptom-checker" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;background:#6B4226;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.9rem;white-space:nowrap;"><i class="fas fa-stethoscope"></i> 증상 체커 해보기</a>
</div>`

  // 가이드 페이지 연결 링크 (더 자세한 정보 단계)
  // item.guide 필드가 있으면 우선 사용, 없으면 link로부터 자동 추론
  const guidePath = (item as any).guide || (() => {
    if (!item.link) return null
    if (item.link.includes('implant')) return '/guide/implant'
    if (item.link.includes('invisalign') || item.link.includes('orthodontic') || item.link.includes('ortho')) return '/guide/invisalign'
    if (item.link.includes('laminate') || item.link.includes('glownate') || item.link.includes('aesthetic')) return '/guide/laminate'
    return null
  })()
  const guideLinkHtml = guidePath ? `
<div style="background:#faf7f3;border:2px solid #e8d9c1;border-radius:16px;padding:20px 24px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
<div>
<p style="font-size:0.85rem;color:#888;margin:0 0 4px;"><i class="fas fa-book-open" style="color:#c9a96e;margin-right:4px;"></i> 심층 가이드 · 더 자세한 정보</p>
<p style="font-size:1.05rem;font-weight:700;color:#333;margin:0;">${term} 완벽 가이드 — 비용·과정·후기까지</p>
</div>
<a href="${guidePath}" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;background:#fff;color:#6B4226;border:2px solid #6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.9rem;white-space:nowrap;"><i class="fas fa-book-open"></i> 가이드 읽기</a>
</div>` : ''

  // 이전/다음 용어 네비게이션
  const currentIdx = encItems.findIndex(i => i.id === item!.id)
  const prevItem = currentIdx > 0 ? encItems[currentIdx - 1] : null
  const nextItem = currentIdx < encItems.length - 1 ? encItems[currentIdx + 1] : null

  // === JSON-LD/메타용 텍스트 정제: HTML 태그 제거 + 공백 정리 (구조화 데이터 파싱 오류 방지) ===
  const plainText = (s: string) => String(s || '')
    .replace(/<[^>]+>/g, '')        // <strong> 등 HTML 태그 제거
    .replace(/\s+/g, ' ')            // 줄바꿈·연속 공백 → 단일 공백
    .trim()

  // === 슈퍼 콘텐츠 오버라이드 (v5.31: GSC 노출 상위 용어 가이드급 본문) ===
  const superC = ENC_SUPER[term] || ENC_SUPER_V534[term] || ENC_SUPER_V538[term]

  // === 카테고리별 맞춤 FAQ 생성 ===
  const faqGenerator = categoryFaqTemplates[item.category] || categoryFaqTemplates['전문 용어']
  const dynamicFaqs = faqGenerator(term, item.short, plainText(item.detail).slice(0, 300) + (plainText(item.detail).length > 300 ? '…' : ''))
  // 기본 2개 + 카테고리별 3~5개 = 총 5~7개 FAQ (슈퍼 콘텐츠는 전용 FAQ + 상담 FAQ)
  const allFaqs = superC ? [
    ...superC.faqs,
    { q: `${term} 관련 상담은 어디서 받을 수 있나요?`, a: `서울비디치과는 서울대 출신 14인 전문의 협진 시스템으로 ${item.category} 분야를 포함한 종합 치과 진료를 제공합니다. 365일 진료, 전화 041-415-2892 또는 온라인 예약(bdbddc.com/reservation)으로 상담을 받으실 수 있습니다.` },
  ] : [
    { q: `${term}이란 무엇인가요?`, a: `${item.short} ${plainText(item.detail).slice(0, 400)}${plainText(item.detail).length > 400 ? '…' : ''}` },
    ...dynamicFaqs,
    { q: `${term} 관련 상담은 어디서 받을 수 있나요?`, a: `서울비디치과는 서울대 출신 14인 전문의 협진 시스템으로 ${item.category} 분야를 포함한 종합 치과 진료를 제공합니다. 365일 진료, 전화 041-415-2892 또는 온라인 예약(bdbddc.com/reservation)으로 상담을 받으실 수 있습니다.` },
  ]

  const faqHtml = allFaqs.map((faq, idx) => `
<div style="border:1px solid #e8e0d8;border-radius:12px;margin-bottom:10px;overflow:hidden;">
<button onclick="this.parentElement.classList.toggle('faq-open');this.querySelector('.faq-chevron').classList.toggle('rotated')" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:16px 20px;background:#fff;border:none;cursor:pointer;text-align:left;gap:12px;">
<span style="font-weight:600;color:#333;font-size:0.95rem;flex:1;"><span style="color:#c9a96e;margin-right:8px;">Q.</span>${faq.q}</span>
<i class="fas fa-chevron-down faq-chevron" style="color:#999;font-size:0.8rem;transition:transform 0.3s;"></i>
</button>
<div style="max-height:0;overflow:hidden;transition:max-height 0.3s ease;">
<div style="padding:0 20px 16px;color:#555;font-size:0.9rem;line-height:1.8;border-top:1px solid #f0ebe4;">
<p style="margin:12px 0 0;"><span style="color:#6B4226;font-weight:600;margin-right:8px;">A.</span>${faq.a}</p>
</div>
</div>
</div>`).join('')

  const faqSchemaEntities = allFaqs.map(faq => `{"@type":"Question","name":${JSON.stringify(plainText(faq.q))},"acceptedAnswer":{"@type":"Answer","text":${JSON.stringify(plainText(faq.a))}}}`).join(',')

  // === 본문 인터링킹 (슈퍼 콘텐츠는 수동 링크 완비 → interlinkText 스킵) ===
  const baseDetail = superC ? superC.detail : interlinkText(item.detail, term, encItems)
  // === v5.35: 위젯 보유 용어에 '퍼가기' 블록 자동 삽입 (외부 백링크 수확) ===
  const embedW = WIDGET_BY_TERM[term]
  const withEmbed = embedW ? baseDetail + embedBoxHtml(embedW) : baseDetail

  // === v5.40: 전용 가이드 유도 배너 (카니발라이제이션 완화 2️⃣) ===
  //   백과 항목을 존치하되 본문 최상단에서 더 깊은 전용 랜딩으로 흘려보낸다.
  //   중복 3개는 301 통합(ENC_TO_GUIDE_301)했고, 대표 항목만 이 배너를 받는다.
  const guideNudge = ENC_GUIDE_NUDGE[term]
  const linkedDetail = guideNudge
    ? `<a href="${guideNudge.href}" style="display:block;background:linear-gradient(135deg,#6B4226,#8a5c37);color:#fff;border-radius:16px;padding:20px 22px;margin:0 0 22px;text-decoration:none;">
<div style="font-size:0.75rem;letter-spacing:0.06em;color:#E9C46A;font-weight:800;margin-bottom:6px;">📘 전체 가이드</div>
<div style="font-size:1.08rem;font-weight:900;line-height:1.45;margin-bottom:6px;">${guideNudge.title}</div>
<div style="font-size:0.88rem;opacity:0.92;line-height:1.6;">${guideNudge.desc}</div>
<div style="margin-top:12px;font-size:0.85rem;font-weight:800;color:#E9C46A;">가이드 전문 보기 →</div>
</a>` + withEmbed
    : withEmbed

  // === CTR 최적화 타이틀/메타 (제로클릭 거인 키워드 오버라이드) ===
  const seoOverride = ENC_SEO_OVERRIDES[term]
  // v5.43: 수동 오버라이드가 없으면 buildEncTitle/Desc 로 답 예고형 제목 자동 생성
  const pageTitleRaw = seoOverride ? seoOverride.title : buildEncTitle(item)
  const pageDescRaw = seoOverride ? seoOverride.desc : buildEncDesc(item)
  // v5.43: 큰따옴표가 섞인 short/detail 때문에 meta content 속성이 조기 종료되던 버그 수정
  const metaEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const pageTitle = metaEsc(pageTitleRaw)
  const pageDesc = metaEsc(pageDescRaw)

  // === 같은 카테고리 관련 용어 (최대 8개) ===
  const relatedItems = encItems.filter(i => i.category === item!.category && i.id !== item!.id).slice(0, 8)
  const relatedHtml = relatedItems.map(r => {
    const hasLink = r.link ? `<span style="font-size:0.7rem;color:#c9a96e;float:right;"><i class="fas fa-stethoscope"></i></span>` : ''
    return `<a href="${encFinalPath(r.term)}" style="display:block;padding:12px 16px;background:#fff;border:1px solid #e8e0d8;border-radius:12px;text-decoration:none;color:#333;transition:all 0.2s;"><strong style="color:#6B4226;">${r.term}</strong>${hasLink}<br><span style="font-size:0.85rem;color:#888;">${r.short.slice(0, 40)}...</span></a>`
  }).join('')

  // ★ v5.61 ⑨ 백과사전 → 원장 컬럼 역방향 링크
  //   지금까지는 컬럼 → 백과사전 단방향이었다. 백과 820개 페이지가 컬럼에 링크를
  //   보내주면 컬럼의 권위가 올라가고, 용어만 찾아온 방문자를 깊은 글로 넘길 수 있다.
  //   v5.60 진료 도메인 태그를 재사용해 주제가 실제로 맞는 컬럼만 고른다.
  let encColumnsHtml = ''
  try {
    const r2enc = (c.env as any).R2
    if (r2enc) {
      const allCols = (await getColumns(r2enc)).filter((x: any) => x.status === 'published')
      const pseudo = { slug: '', title: term + ' ' + (item!.category || ''), metaTitle: item!.short || '', focusKeyword: term }
      const encDom = colDomains(pseudo)
      const scored = allCols.map((x: any) => {
        let sc = 0
        const hay = String(x.title || '') + ' ' + String(x.slug || '') + ' ' + String(x.focusKeyword || '')
        if (hay.includes(term)) sc += 3                       // 용어가 제목에 그대로 있으면 최우선
        const xd = colDomains(x)
        for (const d of encDom) if (xd.has(d)) sc += 1.5       // 같은 진료 도메인
        for (const t of (item!.tags || [])) if (hay.includes(t)) sc += 0.6
        return { col: x, sc }
      }).filter(v => v.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 4)
      if (scored.length) {
        encColumnsHtml = `
<section style="margin:28px 0;padding:24px;background:linear-gradient(135deg,#fbf8f3 0%,#f6efe4 100%);border:1px solid #ece2d2;border-radius:18px;">
<h2 style="font-size:1rem;font-weight:800;color:#7a5f34;margin:0 0 6px;display:flex;align-items:center;gap:8px;"><i class="fas fa-pen-fancy"></i> 「${term}」 관련 원장 컬럼</h2>
<p style="font-size:.82rem;color:#8a7a63;margin:0 0 14px;">논문 근거와 진료실 사례로 더 깊이 설명한 글입니다.</p>
<div style="display:grid;gap:10px;">
${scored.map(v => `<a href="/column/${v.col.slug}" style="display:block;padding:13px 16px;background:#fff;border:1px solid #ece2d2;border-radius:12px;text-decoration:none;">
<strong style="color:#6B4226;font-size:.93rem;line-height:1.5;display:block;word-break:keep-all;">${attrEsc(v.col.title)}</strong>
${v.col.excerpt ? `<span style="font-size:.8rem;color:#8a7a63;line-height:1.55;display:block;margin-top:5px;word-break:keep-all;">${attrEsc(String(v.col.excerpt).slice(0, 76))}…</span>` : ''}
</a>`).join('')}
</div>
</section>`
      }
    }
  } catch { /* 컬럼을 못 읽어도 백과 페이지 자체는 정상 렌더한다 */ }

  // === 크로스 카테고리 추천 (다른 카테고리에서 관련성 높은 용어) ===
  const currentTags = new Set(item.tags || [])
  const crossCatItems = encItems
    .filter(i => i.category !== item!.category && i.id !== item!.id)
    .map(i => {
      const overlap = (i.tags || []).filter(t => currentTags.has(t)).length
      // 동의어/이름에 현재 용어가 포함되거나, detail에 현재 용어가 포함되면 가점
      const nameOverlap = i.detail.includes(term) || i.short.includes(term) ? 2 : 0
      return { ...i, score: overlap + nameOverlap }
    })
    .filter(i => i.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)

  const crossCatHtml = crossCatItems.length > 0 ? crossCatItems.map(r =>
    `<a href="${encFinalPath(r.term)}" style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;background:#fff;border:1px solid #e8e0d8;border-radius:50px;text-decoration:none;color:#555;font-size:0.85rem;transition:all 0.2s;"><span style="color:#c9a96e;font-size:0.7rem;"><i class="fas fa-link"></i></span>${r.term}<span style="font-size:0.7rem;color:#aaa;">${r.category}</span></a>`
  ).join('') : ''

  const html = `<!DOCTYPE html>
<html lang="ko" prefix="og: https://ogp.me/ns#">
<head>
${TRACKING_HEAD}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
<title>${pageTitle}</title>
<meta name="description" content="${pageDesc}">
<meta name="keywords" content="${term}, ${item.category}, 치과 용어, 서울비디치과, ${(item.synonyms || []).join(', ')}">
<meta name="author" content="서울비디치과">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${canonicalUrl}">${EN_DICT_BY_KO[term] ? `
<link rel="alternate" hreflang="ko" href="${canonicalUrl}">
<link rel="alternate" hreflang="en" href="https://bdbddc.com/en/dictionary/${EN_DICT_BY_KO[term]}">
<link rel="alternate" hreflang="x-default" href="${canonicalUrl}">` : ''}
<meta property="og:title" content="${pageTitle}">
<meta property="og:description" content="${pageDesc}">
<meta property="og:type" content="article">
<meta property="og:url" content="${canonicalUrl}">
<meta property="og:locale" content="ko_KR">
<meta property="og:site_name" content="서울비디치과">
<meta property="og:image" content="https://bdbddc.com/images/og-image-v2.jpg?v=sq1">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${pageTitle}">
<meta name="twitter:description" content="${pageDesc}">
<meta name="twitter:image" content="https://bdbddc.com/images/og-image-v2.jpg?v=sq1">
<meta name="subject" content="${metaEsc(term + ', ' + item.category + ', 치과 용어, 서울비디치과')}">
<meta name="abstract" content="${metaEsc(term + '이란? ' + item.short + ' — 서울비디치과 치과 백과사전.')}">
<meta name="ai-summary" content="${metaEsc(term + '이란? ' + plainText(item.short + ' ' + item.detail).slice(0, 200))}">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/images/icons/favicon-96.png?v=2"><link rel="icon" type="image/svg+xml" href="/images/icons/favicon.svg?v=2">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#6B4226">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" rel="stylesheet"></noscript>
<link rel="preload" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css"></noscript>
<link rel="stylesheet" href="/css/site-v5.css?v=91b2be45">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"홈","item":"https://bdbddc.com/"},{"@type":"ListItem","position":2,"name":"치과 백과사전","item":"https://bdbddc.com/encyclopedia/"},{"@type":"ListItem","position":3,"name":"${item.category}","item":"https://bdbddc.com/encyclopedia/category/${encodeURIComponent(item.category)}"},{"@type":"ListItem","position":4,"name":"${term}","item":"${canonicalUrl}"}]}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"DefinedTerm","name":${JSON.stringify(plainText(term))},"description":${JSON.stringify(plainText(item.short + ' ' + item.detail).slice(0, 500))},"inDefinedTermSet":{"@type":"DefinedTermSet","name":"서울비디치과 치과 백과사전","url":"https://bdbddc.com/encyclopedia/"},"url":"${canonicalUrl}"}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"MedicalWebPage","name":${JSON.stringify(plainText(term) + ' — 치과 백과사전')},"url":"${canonicalUrl}","description":${JSON.stringify(plainText(item.short))},"inLanguage":"ko-KR","about":{"@type":"MedicalEntity","name":${JSON.stringify(plainText(term))}},"medicalAudience":{"@type":"MedicalAudience","audienceType":"Patient"},"reviewedBy":{"@type":"Person","name":"문석준","jobTitle":"통합치의학과 전문의 · 대표원장","url":"https://bdbddc.com/doctors/moon","affiliation":{"@type":"Dentist","@id":"https://bdbddc.com/#dentist","name":"서울비디치과"}},"publisher":{"@id":"https://bdbddc.com/#dentist"},"isPartOf":{"@type":"WebSite","name":"서울비디치과","url":"https://bdbddc.com"}}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[${faqSchemaEntities}]}
</script>
<style>
.faq-open > div:last-child { max-height: 500px !important; }
.faq-chevron.rotated { transform: rotate(180deg); }
</style>
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KKVMVZHK" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>

${ssrHeader()}

<main id="main-content" role="main">
<nav class="content-tabs">
<a href="/blog/" class="tab-btn"><i class="fas fa-blog"></i> 블로그</a>
<a href="/video/" class="tab-btn"><i class="fab fa-youtube"></i> 영상</a>
<a href="/cases/" class="tab-btn"><i class="fas fa-images"></i> 비포/애프터</a>
<a href="/encyclopedia/" class="tab-btn active"><i class="fas fa-book-medical"></i> 백과사전</a>
</nav>

<section class="content-section" style="padding: 40px 0 60px;">
<div class="container" style="max-width: 800px;">

<nav style="font-size:0.85rem;color:#888;margin-bottom:24px;">
<a href="/" style="color:#6B4226;text-decoration:none;">홈</a> &gt;
<a href="/encyclopedia/" style="color:#6B4226;text-decoration:none;">치과 백과사전</a> &gt;
<a href="/encyclopedia/category/${encodeURIComponent(item.category)}" style="color:#6B4226;text-decoration:none;">${item.category}</a> &gt;
<span>${term}</span>
</nav>

<article itemscope itemtype="https://schema.org/DefinedTerm">
<header style="margin-bottom:32px;">
<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
<span style="display:flex;align-items:center;justify-content:center;width:48px;height:48px;background:#f5f0eb;color:#6B4226;font-weight:800;font-size:1.3rem;border-radius:12px;">${item.chosung || ''}</span>
<h1 itemprop="name" style="font-size:2rem;font-weight:800;color:#333;margin:0;">${term}</h1>
</div>
<a href="/encyclopedia/category/${encodeURIComponent(item.category)}" style="display:inline-block;font-size:0.8rem;font-weight:600;padding:4px 14px;border-radius:50px;background:#f5f0eb;color:#6B4226;text-decoration:none;">${item.category}</a>
</header>

<div style="background:#faf7f3;border-left:4px solid #c9a96e;padding:16px 20px;border-radius:0 12px 12px 0;margin-bottom:24px;">
<p itemprop="description" style="font-size:1.1rem;font-weight:600;color:#333;line-height:1.7;margin:0;">${item.short}</p>
</div>

<div style="font-size:1rem;color:#555;line-height:1.9;margin-bottom:24px;">
<h2 style="font-size:1.2rem;font-weight:700;color:#333;margin-bottom:12px;"><i class="fas fa-info-circle" style="color:#c9a96e;margin-right:6px;"></i> 상세 설명</h2>
${/<(p|h3|ul|ol|table)[\s>]/.test(linkedDetail) ? linkedDetail : `<p>${linkedDetail}</p>`}
</div>

${tagsHtml ? `<div style="margin-bottom:32px;">${tagsHtml}</div>` : ''}

<!-- ★ 정보검색러 → 환자 전환 길목: 글을 막 읽은 가장 뜨거운 순간 -->
<div class="enc-helpful-cta" data-term="${term}" data-cta-type="${isInfoTerm ? 'info-bridge' : 'helpful'}" style="background:linear-gradient(135deg,#fdf9f4,#f7efe4);border:1px solid #e8d9c1;border-radius:18px;padding:26px 24px;margin:8px 0 28px;text-align:center;">
<div style="font-size:1.5rem;margin-bottom:6px;">${isInfoTerm ? '🔍' : '🦷'}</div>
<p style="font-size:1.12rem;font-weight:700;color:#3a2d22;margin:0 0 6px;">${ctaHeadline}</p>
<p style="font-size:0.92rem;color:#7a6a58;line-height:1.7;margin:0 0 18px;">${ctaSubtext}</p>
<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
<a href="/reservation" onclick="if(window.bdAnalytics)bdAnalytics.trackReservation('${ctaEventLabel}')" style="display:inline-flex;align-items:center;gap:7px;padding:13px 26px;background:#6B4226;color:#fff;border-radius:50px;text-decoration:none;font-weight:700;font-size:0.97rem;box-shadow:0 4px 14px rgba(107,66,38,0.28);"><i class="fas fa-${isInfoTerm ? 'tooth' : 'comments'}"></i> ${ctaButtonLabel}</a>
<a href="tel:041-415-2892" onclick="if(window.bdAnalytics)bdAnalytics.trackPhoneCall('${ctaEventLabel}')" style="display:inline-flex;align-items:center;gap:7px;padding:13px 24px;background:#fff;color:#6B4226;border:2px solid #6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.95rem;"><i class="fas fa-phone"></i> 전화 문의</a>
</div>
<p style="font-size:0.78rem;color:#a8997f;margin:16px 0 0;"><i class="fas fa-clock" style="margin-right:4px;"></i> 365일 진료 · 당일 상담 가능</p>
</div>

${treatmentLinkHtml}
${guideLinkHtml}

<div style="margin-bottom:32px;">
<h2 style="font-size:1.2rem;font-weight:700;color:#333;margin-bottom:16px;"><i class="fas fa-question-circle" style="color:#c9a96e;margin-right:6px;"></i> ${term} 자주 묻는 질문</h2>
${faqHtml}
</div>

<div style="background:linear-gradient(135deg, #6B4226, #8B5E3C);border-radius:16px;padding:28px 24px;text-align:center;color:#fff;margin-bottom:40px;">
<p style="font-size:1.1rem;font-weight:600;margin-bottom:8px;">${term}에 대해 더 궁금하신가요?</p>
<p style="font-size:0.85rem;color:rgba(255,255,255,0.85);margin-bottom:18px;">서울비디치과 전문의가 직접 상담해 드립니다</p>
<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
<a href="/reservation" style="display:inline-flex;align-items:center;gap:6px;padding:12px 22px;background:#fff;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:700;font-size:0.95rem;"><i class="fas fa-calendar-check"></i> 예약하기</a>
${item.link ? `<a href="${item.link}" style="display:inline-flex;align-items:center;gap:6px;padding:12px 22px;background:rgba(255,255,255,0.15);color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.95rem;border:1px solid rgba(255,255,255,0.4);"><i class="fas fa-stethoscope"></i> 진료 안내</a>` : ''}
${guidePath ? `<a href="${guidePath}" style="display:inline-flex;align-items:center;gap:6px;padding:12px 22px;background:rgba(255,255,255,0.15);color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.95rem;border:1px solid rgba(255,255,255,0.4);"><i class="fas fa-book-open"></i> 가이드 읽기</a>` : ''}
<a href="tel:041-415-2892" style="display:inline-flex;align-items:center;gap:6px;padding:12px 22px;background:rgba(255,255,255,0.15);color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.95rem;border:1px solid rgba(255,255,255,0.4);"><i class="fas fa-phone"></i> 041-415-2892</a>
</div>
</div>

${encColumnsHtml}

${crossCatHtml ? `
<div style="margin-bottom:32px;">
<h2 style="font-size:1.1rem;font-weight:700;color:#333;margin-bottom:12px;"><i class="fas fa-project-diagram" style="color:#c9a96e;margin-right:6px;"></i> 함께 알면 좋은 용어</h2>
<div style="display:flex;flex-wrap:wrap;gap:8px;">
${crossCatHtml}
</div>
</div>
` : ''}

${relatedHtml ? `
<div style="margin-bottom:40px;">
<h2 style="font-size:1.2rem;font-weight:700;color:#333;margin-bottom:16px;"><i class="fas fa-book-medical" style="color:#c9a96e;margin-right:6px;"></i> 같은 카테고리: <a href="/encyclopedia/category/${encodeURIComponent(item.category)}" style="color:#6B4226;text-decoration:none;">${item.category}</a></h2>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;">
${relatedHtml}
</div>
</div>
` : ''}

<div style="display:flex;justify-content:space-between;align-items:center;padding-top:20px;border-top:1px solid #e8e0d8;flex-wrap:wrap;gap:10px;">
${prevItem ? `<a href="${encFinalPath(prevItem.term)}" style="display:inline-flex;align-items:center;gap:6px;padding:10px 18px;background:#f5f0eb;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.85rem;"><i class="fas fa-chevron-left"></i> ${prevItem.term}</a>` : '<span></span>'}
<a href="/encyclopedia/" style="display:inline-flex;align-items:center;gap:6px;padding:10px 18px;background:#6B4226;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.85rem;"><i class="fas fa-th"></i> 전체 보기</a>
${nextItem ? `<a href="${encFinalPath(nextItem.term)}" style="display:inline-flex;align-items:center;gap:6px;padding:10px 18px;background:#f5f0eb;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.85rem;">${nextItem.term} <i class="fas fa-chevron-right"></i></a>` : '<span></span>'}
</div>
</article>

</div>
</section>
</main>

<footer class="footer" role="contentinfo">
<div class="container">
<div class="footer-legal">
<p style="margin-bottom:8px;"><a href="https://medium.com/@sodanstjrwns" target="_blank" rel="noopener" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.8rem;"><i class="fab fa-medium" style="margin-right:4px;"></i>English Clinical Articles by Dr. Moon on Medium</a></p>
<p class="legal-notice">*본 홈페이지의 모든 의료 정보는 의료법 및 보건복지부 의료광고 가이드라인을 준수합니다.</p>
<p class="copyright">&copy; 2018-2026 Seoul BD Dental Clinic. All rights reserved.</p>
</div>
</div>
</footer>

${ssrMobileNav()}
<script src="/js/main.js?v=20260921" defer></script>
<script src="/js/gnb-v2.js?v=20261014retreatment2" defer></script>
<script src="/js/lang-switcher.js" defer></script>
</body>
</html>`

  c.header('Cache-Control', 'public, max-age=3600, s-maxage=86400')
  return c.html(html)
})

// ============================================
// 백과사전 카테고리별 페이지 (SSR - 15개 카테고리 URL)
// /encyclopedia/category/:name → 카테고리별 용어 목록
// ============================================
// 카테고리별 소개문 및 아이콘
const categoryMeta: Record<string, {icon: string; intro: string; keywords: string[]}> = {
  '치아 구조': { icon: 'fa-tooth', intro: '치아의 구조와 기능을 이해하면 구강 건강 관리가 쉬워집니다. 법랑질부터 치근까지, 치아를 구성하는 각 부위의 역할과 특징을 알아보세요.', keywords: ['치아 구조', '치아 해부학', '법랑질', '상아질', '치수', '치근'] },
  '치과 질환': { icon: 'fa-viruses', intro: '충치, 부정교합, 치아 외상 등 흔한 치과 질환의 원인·증상·예방법을 정리했습니다. 조기 발견과 치료가 건강한 치아의 핵심입니다.', keywords: ['치과 질환', '충치', '부정교합', '치아 외상', '치아 통증'] },
  '구강내과 질환': { icon: 'fa-notes-medical', intro: '편평태선, 버닝마우스 증후군, 구강 건조증, 구내염, 구강암 등 구강 점막과 연조직에 발생하는 질환을 총정리했습니다. 원인, 증상, 치료법을 알아보세요.', keywords: ['구강내과', '편평태선', '버닝마우스', '구내염', '구강건조증', '구강암', '구강 점막 질환'] },
  '치주 질환': { icon: 'fa-teeth-open', intro: '치은염, 치주염, 잇몸 퇴축, 잇몸 출혈 등 잇몸과 치주 조직에 발생하는 질환을 정리했습니다. 잇몸 건강은 치아 건강의 기초입니다.', keywords: ['치주 질환', '잇몸 질환', '치주염', '치은염', '잇몸 출혈', '풍치'] },
  '치수·치아 질환': { icon: 'fa-bolt', intro: '치수염, 치근단 병소, 치아 균열 등 치아 내부 신경과 조직에 발생하는 질환을 설명합니다. 신경치료와 치아 보존의 핵심입니다.', keywords: ['치수염', '신경치료', '치근단', '치아 균열', '치수 괴사', '치아 보존'] },
  '턱관절·구강외과': { icon: 'fa-head-side-medical', intro: '턱관절 장애, 이갈이, 악골 골수염, 구강악안면 골절 등 턱관절과 구강외과 영역의 질환을 다룹니다. 정확한 진단과 전문 치료가 필요한 분야입니다.', keywords: ['턱관절', 'TMJ', '이갈이', '악골 골수염', '구강외과', '안면 골절'] },
  '치료·시술': { icon: 'fa-hand-holding-medical', intro: '임플란트, 크라운, 레진, 신경치료 등 다양한 치과 치료 방법의 과정과 특징을 알아보세요. 서울비디치과에서 제공하는 치료를 이해하는 데 도움이 됩니다.', keywords: ['치과 치료', '치과 시술', '임플란트', '크라운', '레진', '신경치료'] },
  '전문 용어': { icon: 'fa-microscope', intro: '치과 진료 시 자주 듣게 되는 전문 용어를 쉽게 풀어 설명합니다. 진료 상담이 더 잘 이해되도록 도와드립니다.', keywords: ['치과 전문 용어', '치과 용어 해설', '치과 상식', '의료 용어'] },
  '구강 관리': { icon: 'fa-shield-alt', intro: '올바른 칫솔질, 치실 사용법, 정기 검진 등 일상에서 실천할 수 있는 구강 관리법을 소개합니다. 예방이 최고의 치료입니다.', keywords: ['구강 관리', '칫솔질', '치실', '구강 위생', '예방 치과'] },
  '장비·기술': { icon: 'fa-x-ray', intro: 'CT, 디지털 스캐너, 레이저 등 최신 치과 장비와 기술을 설명합니다. 서울비디치과에서 도입한 첨단 장비의 원리를 확인하세요.', keywords: ['치과 장비', '치과 기술', 'CT', '디지털 치과', '레이저 치료'] },
  '치과 재료': { icon: 'fa-cubes', intro: '레진, 세라믹, 지르코니아, 금 등 치과에서 사용하는 다양한 재료의 특성과 장단점을 비교합니다.', keywords: ['치과 재료', '레진', '세라믹', '지르코니아', '치과 보철 재료'] },
  '교정': { icon: 'fa-teeth', intro: '교정 치료의 종류, 과정, 기간, 비용 등 궁금한 모든 것을 정리했습니다. 인비절라인부터 설측 교정까지 다양한 옵션을 알아보세요.', keywords: ['치아 교정', '인비절라인', '교정 치료', '부정교합', '치열 교정'] },
  '소아 치과': { icon: 'fa-baby', intro: '어린이 치아 관리, 유치 치료, 실란트, 불소 도포 등 아이의 구강 건강에 필요한 정보를 모았습니다.', keywords: ['소아 치과', '어린이 치아', '유치', '실란트', '불소 도포', '소아 치료'] },
  '보험·비용': { icon: 'fa-coins', intro: '치과 건강보험 적용 항목, 실비 청구, 비용 안내 등 치과 비용과 보험에 대한 실질적인 정보를 제공합니다.', keywords: ['치과 보험', '치과 비용', '건강보험', '실비 청구', '치과 가격'] },
  '임플란트': { icon: 'fa-screwdriver-wrench', intro: '임플란트 수술 과정, 종류, 재료, 관리법, 비용 등 임플란트에 대한 모든 전문 용어를 정리했습니다.', keywords: ['임플란트', '임플란트 수술', '인공 치아', '임플란트 비용', '뼈이식'] },
}

app.get('/encyclopedia/category/:name', async (c) => {
  let catName = ''
  try { catName = decodeURIComponent(c.req.param('name')) } catch { return c.redirect('/encyclopedia/', 301) }

  const encItems = await getEncItems(c)
  const encCategories = [...new Set(encItems.map(i => i.category))]

  if (!encCategories.includes(catName)) {
    return notFoundPage(c, '카테고리를 찾을 수 없습니다', '존재하지 않는 백과사전 카테고리입니다.', '/encyclopedia/', '백과사전 메인 보기')
  }
  
  const catItems = encItems.filter(i => i.category === catName)
  const canonicalUrl = `https://bdbddc.com/encyclopedia/category/${encodeURIComponent(catName)}`
  const meta = categoryMeta[catName] || { icon: 'fa-folder-open', intro: `${catName} 관련 치과 용어를 모아 정리했습니다.`, keywords: [catName] }
  
  // 진료 링크가 있는 용어 우선
  const sortedItems = [...catItems].sort((a, b) => (b.link ? 1 : 0) - (a.link ? 1 : 0))
  
  const itemCards = sortedItems.map(item => {
    const linkBadge = item.link ? `<span style="font-size:0.7rem;color:#c9a96e;float:right;" title="진료 안내 연결"><i class="fas fa-stethoscope"></i></span>` : ''
    return `<a href="${encFinalPath(item.term)}" style="display:block;padding:14px 16px;background:#fff;border:1px solid #e8e0d8;border-radius:12px;text-decoration:none;color:#333;transition:all 0.2s;">
      <strong style="color:#6B4226;">${item.term}</strong>${linkBadge}
      ${item.synonyms && item.synonyms.length ? `<span style="font-size:0.75rem;color:#aaa;margin-left:4px;">(${item.synonyms[0]})</span>` : ''}
      <span style="display:block;font-size:0.85rem;color:#888;margin-top:4px;">${item.short.slice(0, 60)}${item.short.length > 60 ? '...' : ''}</span>
    </a>`
  }).join('')
  
  const otherCats = encCategories.filter(c2 => c2 !== catName).map(c2 => {
    const cm = categoryMeta[c2] || { icon: 'fa-folder' }
    const cnt = encItems.filter(i => i.category === c2).length
    return `<a href="/encyclopedia/category/${encodeURIComponent(c2)}" style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;background:#fff;border:1px solid #e8e0d8;border-radius:50px;text-decoration:none;color:#555;font-size:0.85rem;font-weight:500;"><i class="fas ${cm.icon}" style="color:#c9a96e;font-size:0.75rem;"></i>${c2}<span style="font-size:0.7rem;color:#aaa;">${cnt}</span></a>`
  }).join('')

  // ItemList 스키마 (상위 10개)
  const itemListEntries = sortedItems.slice(0, 10).map((item, idx) =>
    `{"@type":"ListItem","position":${idx + 1},"url":"https://bdbddc.com/encyclopedia/${encSlug(item.term)}","name":"${item.term}"}`
  ).join(',')

  // 카테고리별 FAQ (3개)
  const catFaqs = [
    { q: `${catName} 카테고리에는 어떤 용어가 있나요?`, a: `${catName} 카테고리에는 ${catItems.slice(0, 8).map(i => i.term).join(', ')} 등 총 ${catItems.length}개의 치과 용어가 포함되어 있습니다. 각 용어 페이지에서 상세한 설명을 확인하실 수 있습니다.` },
    { q: `${catName} 관련 진료를 받으려면 어떻게 해야 하나요?`, a: `서울비디치과에서는 ${catName} 분야의 전문 진료를 제공합니다. 서울대 출신 14인 전문의 협진 시스템으로 정확한 진단과 치료를 받으실 수 있습니다. 전화 041-415-2892 또는 온라인 예약으로 상담하세요.` },
    { q: `${catName} 관련 정보는 누가 감수하나요?`, a: `서울비디치과 치과 백과사전의 모든 내용은 서울대학교 치의학 석사 출신의 전문의가 감수합니다. 정확하고 신뢰할 수 있는 치과 정보를 제공하기 위해 최선을 다합니다.` },
  ]
  const catFaqSchemaEntries = catFaqs.map(faq => `{"@type":"Question","name":${JSON.stringify(faq.q)},"acceptedAnswer":{"@type":"Answer","text":${JSON.stringify(faq.a)}}}`).join(',')

  const catHtml = `<!DOCTYPE html>
<html lang="ko" prefix="og: https://ogp.me/ns#">
<head>
${TRACKING_HEAD}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
<title>${catName} 치과 용어 ${catItems.length}개 | 치과 백과사전 — 서울비디치과</title>
<meta name="description" content="${meta.intro} 서울대 출신 전문의가 감수한 ${catItems.length}개 ${catName} 용어를 확인하세요.">
<meta name="keywords" content="${[...meta.keywords, '서울비디치과', '치과 백과사전'].join(', ')}">
<meta name="author" content="서울비디치과">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${canonicalUrl}">
<meta property="og:title" content="${catName} 치과 용어 ${catItems.length}개 | 서울비디치과 백과사전">
<meta property="og:description" content="${meta.intro.slice(0, 120)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonicalUrl}">
<meta property="og:locale" content="ko_KR">
<meta property="og:site_name" content="서울비디치과">
<meta property="og:image" content="https://bdbddc.com/images/og-image-v2.jpg?v=sq1">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${catName} 치과 용어 ${catItems.length}개 | 서울비디치과 백과사전">
<meta name="twitter:description" content="${meta.intro.slice(0, 120)}">
<meta name="twitter:image" content="https://bdbddc.com/images/og-image-v2.jpg?v=sq1">
<link rel="icon" href="/favicon.ico?v=2" sizes="48x48"><link rel="icon" type="image/png" sizes="96x96" href="/images/icons/favicon-96.png?v=2"><link rel="icon" type="image/svg+xml" href="/images/icons/favicon.svg?v=2">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#6B4226">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" rel="stylesheet"></noscript>
<link rel="preload" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css"></noscript>
<link rel="stylesheet" href="/css/site-v5.css?v=91b2be45">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"홈","item":"https://bdbddc.com/"},{"@type":"ListItem","position":2,"name":"치과 백과사전","item":"https://bdbddc.com/encyclopedia/"},{"@type":"ListItem","position":3,"name":"${catName}","item":"${canonicalUrl}"}]}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"CollectionPage","name":"${catName} — 서울비디치과 치과 백과사전","description":"${meta.intro}","url":"${canonicalUrl}","isPartOf":{"@type":"WebSite","name":"서울비디치과","url":"https://bdbddc.com"},"numberOfItems":${catItems.length},"publisher":{"@id":"https://bdbddc.com/#dentist"}}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"ItemList","name":"${catName} 치과 용어 목록","numberOfItems":${catItems.length},"itemListElement":[${itemListEntries}]}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[${catFaqSchemaEntries}]}
</script>
<style>
.cat-faq-open > div:last-child { max-height: 500px !important; }
.cat-faq-chevron.rotated { transform: rotate(180deg); }
</style>
</head>
<body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KKVMVZHK" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>

${ssrHeader()}

<main id="main-content" role="main">
<nav class="content-tabs">
<a href="/blog/" class="tab-btn"><i class="fas fa-blog"></i> 블로그</a>
<a href="/video/" class="tab-btn"><i class="fab fa-youtube"></i> 영상</a>
<a href="/cases/" class="tab-btn"><i class="fas fa-images"></i> 비포/애프터</a>
<a href="/encyclopedia/" class="tab-btn active"><i class="fas fa-book-medical"></i> 백과사전</a>
</nav>

<section class="content-section" style="padding:40px 0 60px;">
<div class="container" style="max-width:900px;">

<nav style="font-size:0.85rem;color:#888;margin-bottom:24px;">
<a href="/" style="color:#6B4226;text-decoration:none;">홈</a> &gt;
<a href="/encyclopedia/" style="color:#6B4226;text-decoration:none;">치과 백과사전</a> &gt;
<span>${catName}</span>
</nav>

<div style="background:#faf7f3;border-radius:16px;padding:28px 24px;margin-bottom:32px;">
<div style="display:flex;align-items:center;gap:14px;margin-bottom:12px;">
<span style="display:flex;align-items:center;justify-content:center;width:48px;height:48px;background:#6B4226;color:#fff;border-radius:12px;font-size:1.2rem;"><i class="fas ${meta.icon}"></i></span>
<h1 style="font-size:1.8rem;font-weight:800;color:#333;margin:0;">${catName}</h1>
</div>
<p style="font-size:1rem;color:#666;line-height:1.7;margin:0 0 8px;">${meta.intro}</p>
<p style="font-size:0.9rem;color:#888;">총 <strong style="color:#6B4226;">${catItems.length}개</strong> 용어 · 서울대 출신 전문의 감수</p>
</div>

<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-bottom:40px;">
${itemCards}
</div>

<div style="margin-bottom:32px;">
<h2 style="font-size:1.1rem;font-weight:700;color:#333;margin-bottom:16px;"><i class="fas fa-question-circle" style="color:#c9a96e;margin-right:6px;"></i> ${catName} 자주 묻는 질문</h2>
${catFaqs.map(faq => `
<div style="border:1px solid #e8e0d8;border-radius:12px;margin-bottom:10px;overflow:hidden;">
<button onclick="this.parentElement.classList.toggle('cat-faq-open');this.querySelector('.cat-faq-chevron').classList.toggle('rotated')" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:16px 20px;background:#fff;border:none;cursor:pointer;text-align:left;gap:12px;">
<span style="font-weight:600;color:#333;font-size:0.95rem;flex:1;"><span style="color:#c9a96e;margin-right:8px;">Q.</span>${faq.q}</span>
<i class="fas fa-chevron-down cat-faq-chevron" style="color:#999;font-size:0.8rem;transition:transform 0.3s;"></i>
</button>
<div style="max-height:0;overflow:hidden;transition:max-height 0.3s ease;">
<div style="padding:0 20px 16px;color:#555;font-size:0.9rem;line-height:1.8;border-top:1px solid #f0ebe4;">
<p style="margin:12px 0 0;"><span style="color:#6B4226;font-weight:600;margin-right:8px;">A.</span>${faq.a}</p>
</div>
</div>
</div>
`).join('')}
</div>

<div style="background:linear-gradient(135deg, #6B4226, #8B5E3C);border-radius:16px;padding:24px;text-align:center;color:#fff;margin-bottom:32px;">
<p style="font-size:1rem;font-weight:600;margin-bottom:12px;">${catName} 관련 상담이 필요하신가요?</p>
<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
<a href="/reservation" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;background:#fff;color:#6B4226;border-radius:50px;text-decoration:none;font-weight:700;font-size:0.9rem;"><i class="fas fa-calendar-check"></i> 상담 예약</a>
<a href="tel:041-415-2892" style="display:inline-flex;align-items:center;gap:6px;padding:10px 20px;background:rgba(255,255,255,0.15);color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.9rem;border:1px solid rgba(255,255,255,0.3);"><i class="fas fa-phone"></i> 041-415-2892</a>
</div>
</div>

<div style="margin-bottom:32px;">
<h2 style="font-size:1.1rem;font-weight:700;color:#333;margin-bottom:12px;"><i class="fas fa-th" style="color:#c9a96e;margin-right:6px;"></i> 다른 카테고리</h2>
<div style="display:flex;flex-wrap:wrap;gap:8px;">
${otherCats}
</div>
</div>

<div style="text-align:center;padding-top:20px;border-top:1px solid #e8e0d8;">
<a href="/encyclopedia/" style="display:inline-flex;align-items:center;gap:6px;padding:12px 28px;background:#6B4226;color:#fff;border-radius:50px;text-decoration:none;font-weight:600;font-size:0.95rem;"><i class="fas fa-th"></i> 전체 585개 용어 보기</a>
</div>

</div>
</section>
</main>

<footer class="footer" role="contentinfo">
<div class="container">
<div class="footer-legal">
<p style="margin-bottom:8px;"><a href="https://medium.com/@sodanstjrwns" target="_blank" rel="noopener" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.8rem;"><i class="fab fa-medium" style="margin-right:4px;"></i>English Clinical Articles by Dr. Moon on Medium</a></p>
<p class="legal-notice">*본 홈페이지의 모든 의료 정보는 의료법 및 보건복지부 의료광고 가이드라인을 준수합니다.</p>
<p class="copyright">&copy; 2018-2026 Seoul BD Dental Clinic. All rights reserved.</p>
</div>
</div>
</footer>

${ssrMobileNav()}
<script src="/js/main.js?v=20260921" defer></script>
<script src="/js/gnb-v2.js?v=20261014retreatment2" defer></script>
<script src="/js/lang-switcher.js" defer></script>
</body>
</html>`

  c.header('Cache-Control', 'public, max-age=3600, s-maxage=86400')
  return c.html(catHtml)
})

// ▶ 슬래시 포함 옛 백과 URL(예: /encyclopedia/CAD/CAM, /방사선 투과상/불투과상,
//   /근심면/원심면, /협측/설측)은 대응 콘텐츠가 없고 5xx/404를 유발.
//   category 라우트보다 뒤에 두어 충돌을 피하고, 나머지 2-depth는 백과 메인으로 301.
// 2026-09-21: 슬래시로 끝나는 구 URL(/encyclopedia/xxx/) — 대표어로 해석되면 301, 아니면 410
app.get('/encyclopedia/:term/', async (c) => {
  let termParam = ''
  try { termParam = decodeURIComponent(c.req.param('term')) } catch { return goneResponse(c, '용어를 찾을 수 없습니다', '/encyclopedia/', '백과사전에서 검색하기') }
  const encItems = await getEncItems(c)
  const resolved = resolveLegacyEncTerm(termParam, encItems)
  if (resolved) return c.redirect(encFinalPath(resolved), 301)
  return goneResponse(c, '용어를 찾을 수 없습니다', '/encyclopedia/', '백과사전에서 검색하기')
})
app.get('/encyclopedia/:term/:sub', async (c) => {
  // 2026-12-06: /encyclopedia/CAD/CAM 처럼 슬래시 든 용어 → '-' 주소로 301, 그 밖의 2-depth 는 백과 메인
  let joined = ''
  try { joined = decodeURIComponent(c.req.param('term')) + '/' + decodeURIComponent(c.req.param('sub')) } catch { return c.redirect('/encyclopedia/', 301) }
  const encItems = await getEncItems(c)
  if (encItems.some((i: any) => i.term === joined)) return c.redirect(`/encyclopedia/${encSlug(joined)}`, 301)
  return c.redirect('/encyclopedia/', 301)
})
app.get('/encyclopedia/:term/:sub/*', (c) => c.redirect('/encyclopedia/', 301))

// Area directory (지역 페이지)
app.use('/area/*', strictStatic())

// FAQ directory
app.use('/faq/*', strictStatic())

// ============================================
// Root level HTML pages (without .html extension)
// ============================================
// v6.20: /pricing — 정적 원본을 로드해 D1 공개 항목만 tbody 주입(비공개 항목 숨김).
//   D1 미가용/미시딩/오류 시 정적 원본 그대로 폴백(절대 빈 표 없음).
app.get('/pricing', async (c) => {
  const env = c.env as any
  let html = ''
  try {
    if (env.ASSETS) {
      const resp = await env.ASSETS.fetch(new Request(new URL('/pricing.html', c.req.url).toString()))
      if (!resp.ok) return serveStatic()(c, async () => {})
      html = await resp.text()
    } else {
      const resp = await fetch(new URL('/pricing.html', c.req.url).toString())
      html = await resp.text()
    }
  } catch {
    return serveStatic()(c, async () => {})
  }
  try {
    if (env.DB) {
      await ensurePriceItemsMigrated(env.DB)
      const items = await getAllPriceItems(env.DB)
      html = injectPublishedFees(html, items)
    }
  } catch (e) { console.error('pricing inject failed:', e) }
  return c.html(html)
})
app.get('/pricing/', (c) => c.redirect('/pricing', 301))
app.get('/pricing/implant-guide', serveStatic())
app.get('/pricing/ortho-guide', serveStatic())
app.get('/implant/estimate-check', serveStatic())

// ============================================
// v5.18e: 가격 탭별 고유 URL (SSR) — "임플란트 가격", "인비절라인 비용" 등
// 가격·비용 키워드 상위노출 전략 (컨설턴트 제안: 탭은 URL 없으면 색인 불가)
// pricing.html을 ASSETS에서 읽어 탭별로 title/desc/canonical/활성탭을 치환해 서빙
// ============================================
const PRICING_TABS: Record<string, {
  title: string; desc: string; ogTitle: string; ogDesc: string;
  h1: string; quickAnswer: string; crumb: string;
}> = {
  'implant': {
    title: '천안 임플란트 가격·비용 | 1개 80~160만원 수가표 전체 공개 — 서울비디치과',
    desc: '천안 임플란트 가격 1개(1치당) 80만원~160만원 — 오스템 CA 80만원, 오스템 SOI 100만원, 메가젠 블루다이아몬드 130만원, 스트라우만 BLX 160만원. 골이식·수면마취·네비게이션 비용까지 전 항목 공개. 만 65세 이상 건강보험 적용 ☎041-415-2892',
    ogTitle: '천안 임플란트 가격 80~160만원 | 비용 전체 공개 — 서울비디치과',
    ogDesc: '오스템 80만원부터 스트라우만 160만원까지 — 임플란트 가격·골이식 비용 숨김없이 공개. 서면 견적서 제공.',
    h1: '천안 임플란트 <span class="text-gradient">가격·비용 안내</span>',
    quickAnswer: '서울비디치과 <strong>임플란트 가격은 1개(1치당) 80만원~160만원</strong>입니다. 국산 오스템 CA 80만원 · 오스템 SOI 100만원 · 메가젠 블루다이아몬드 130만원 · 스위스 스트라우만 BLX 160만원이며, 골이식은 단순 30만원·복잡 50만원(상악동 거상술 50~100만원), 수면마취는 20만원, 비절개·네비게이션 수술은 10~30만원이 추가됩니다. 만 65세 이상은 건강보험 적용(본인부담 30%, 평생 2개)이 가능합니다.',
    crumb: '임플란트 가격',
  },
  'prosthetic': {
    title: '천안 크라운·글로우네이트(라미네이트)·레진 가격 | 지르코니아 55만원 — 서울비디치과',
    desc: '천안 지르코니아 크라운 55~70만원, 인레이 35~45만원, 라미네이트(글로우네이트) 80만원, 충치 레진 5~35만원 — 보철·심미 치료 비용 전 항목 공개. 서면 견적서 제공 ☎041-415-2892',
    ogTitle: '천안 크라운·글로우네이트·레진 가격 — 서울비디치과',
    ogDesc: '지르코니아 크라운 55~70만원 · 인레이 35~45만원 · 라미네이트 80만원 · 레진 5~35만원 — 비용 전체 공개.',
    h1: '천안 크라운·글로우네이트·레진 <span class="text-gradient">가격·비용 안내</span>',
    quickAnswer: '서울비디치과 보철·심미 치료 비용은 <strong>지르코니아 크라운 55~70만원, 인레이 35~45만원, 라미네이트(글로우네이트) 80만원, 충치 레진 5~35만원</strong>입니다. 치아 상태와 부위에 따라 달라질 수 있으며, 진단 후 서면 견적서로 정확히 안내드립니다.',
    crumb: '크라운·글로우네이트·레진 가격',
  },
  'denture': {
    title: '천안 틀니 가격·비용 | 부분·전체틀니 150만원, 임플란트 틀니 200만원 — 서울비디치과',
    desc: '천안 틀니 가격 — 부분틀니·전체틀니 150만원, 임플란트 틀니 200만원, 임시 틀니 30만원. 만 65세 이상 틀니 건강보험 적용 가능. 비용 전 항목 공개 ☎041-415-2892',
    ogTitle: '천안 틀니 가격 150만원~ | 비용 전체 공개 — 서울비디치과',
    ogDesc: '부분·전체틀니 150만원 · 임플란트 틀니 200만원 — 틀니 비용 숨김없이 공개. 65세 이상 건강보험 적용.',
    h1: '천안 틀니 <span class="text-gradient">가격·비용 안내</span>',
    quickAnswer: '서울비디치과 <strong>틀니 가격은 부분틀니·전체틀니 각 150만원, 임플란트 틀니 200만원</strong>입니다. 임시 틀니는 30만원이며, 만 65세 이상은 틀니 건강보험 적용(본인부담 30%, 7년 주기)이 가능합니다.',
    crumb: '틀니 가격',
  },
  'ortho': {
    title: '천안 인비절라인·치아교정 가격 | 200~700만원 수가표 공개 — 서울비디치과',
    desc: '천안 인비절라인 가격 300만원(익스프레스)~700만원(컴프리헨시브), 클리피씨 500만원, 클라리티 울트라 550만원, 전치 부분교정 200·250만원 — 교정 비용 전 항목 공개. 다이아몬드 프로바이더 ☎041-415-2892',
    ogTitle: '천안 인비절라인·교정 가격 200~700만원 — 서울비디치과',
    ogDesc: '인비절라인 300~700만원 · 클리피씨 500만원 · 클라리티 550만원 — 교정 비용 전체 공개.',
    h1: '천안 인비절라인·치아교정 <span class="text-gradient">가격·비용 안내</span>',
    quickAnswer: '서울비디치과 <strong>인비절라인 가격은 300만원(익스프레스)~700만원(컴프리헨시브)</strong>이며, 장치교정은 클리피씨 500만원, 클라리티 울트라 550만원, 전치 부분교정은 양악 250만원·편악 200만원입니다. 인비절라인 다이아몬드 프로바이더 인증 센터입니다.',
    crumb: '교정·인비절라인 가격',
  },
  'pediatric': {
    title: '천안 소아치과 비용 | 유치 레진 6만원~·수면치료 10만원 — 서울비디치과',
    desc: '천안 소아치과 비용 — 유치 레진 6~10만원, 불소 3~3.5만원, 웃음가스 1만원, 수면마취 10만원, SS크라운 11만원. 소아전문의 3인 진료 · 비용 전 항목 공개 ☎041-415-2892',
    ogTitle: '천안 소아치과 비용 | 레진 6만원~ · 수면치료 10만원 — 서울비디치과',
    ogDesc: '유치 레진 6~10만원 · 웃음가스 1만원 · 수면마취 10만원 — 소아치과 비용 전체 공개. 소아전문의 3인.',
    h1: '천안 소아치과 <span class="text-gradient">비용 안내</span>',
    quickAnswer: '서울비디치과 <strong>소아치과 비용은 유치 레진 6~10만원, 불소 도포 3~3.5만원, 웃음가스 1만원, 수면마취 10만원</strong>입니다. 소아치과 전문의 3인이 진료하며, 아이 상태에 따라 웃음가스·수면치료를 선택할 수 있습니다.',
    crumb: '소아치과 비용',
  },
}

app.get('/pricing/:tab{(implant|prosthetic|denture|ortho|pediatric)}', async (c) => {
  const tab = c.req.param('tab')
  const meta = PRICING_TABS[tab]
  if (!meta) return c.redirect('/pricing', 302)

  // pricing.html 원본 로드 (ASSETS binding 또는 로컬 self-fetch)
  let html = ''
  try {
    const env = c.env as any
    if (env.ASSETS) {
      const resp = await env.ASSETS.fetch(new Request(new URL('/pricing.html', c.req.url).toString()))
      if (!resp.ok) return c.redirect('/pricing', 302)
      html = await resp.text()
    } else {
      const resp = await fetch(new URL('/pricing.html', c.req.url).toString())
      if (!resp.ok) return c.redirect('/pricing', 302)
      html = await resp.text()
    }
  } catch {
    return c.redirect('/pricing', 302)
  }

  // v6.20: D1 공개 항목만 tbody 주입(비공개 숨김). 오류 시 정적 원본 유지.
  try {
    const env = c.env as any
    if (env.DB) {
      await ensurePriceItemsMigrated(env.DB)
      const items = await getAllPriceItems(env.DB)
      html = injectPublishedFees(html, items)
    }
  } catch (e) { console.error('pricing tab inject failed:', e) }

  const pageUrl = `https://bdbddc.com/pricing/${tab}`

  // 1) title / meta description / canonical / og 치환
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${meta.title}</title>`)
  html = html.replace(/(<meta name="description" content=")[^"]*(")/, `$1${meta.desc}$2`)
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${pageUrl}$2`)
  html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${meta.ogTitle}$2`)
  html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${meta.ogDesc}$2`)
  html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${pageUrl}$2`)
  html = html.replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${meta.ogTitle}$2`)

  // 2) H1 치환 (가격·비용 키워드 전면 배치)
  html = html.replace(
    /천안 치과 <span class="text-gradient">비급여 수가표·가격 안내<\/span>/,
    meta.h1
  )

  // 3) 활성 탭·패널 전환 (기본 implant → 요청 탭)
  if (tab !== 'implant') {
    html = html.replace('class="pricing-tab active" data-tab="implant"', 'class="pricing-tab" data-tab="implant"')
    html = html.replace(`class="pricing-tab" data-tab="${tab}"`, `class="pricing-tab active" data-tab="${tab}"`)
    html = html.replace('<div class="pricing-content active" id="implant">', '<div class="pricing-content" id="implant">')
    html = html.replace(`<div class="pricing-content" id="${tab}">`, `<div class="pricing-content active" id="${tab}">`)
  }

  // 4) AEO 퀵앤서 박스 주입 (탭 네비 바로 앞 — 페이지별 고유 콘텐츠로 중복 문서 방지)
  const qaBox = `<div id="quick-answer" style="max-width:820px;margin:0 auto 28px;background:linear-gradient(135deg,#fdf6f0 0%,#f5e8d8 100%);border-left:4px solid #6B4226;border-radius:12px;padding:20px 24px;">
<p style="font-size:0.8rem;font-weight:700;color:#8B6344;margin:0 0 6px;"><i class="fas fa-bolt" style="margin-right:4px;"></i>핵심 요약</p>
<p style="font-size:0.95rem;color:#333;line-height:1.7;margin:0;">${meta.quickAnswer}</p>
</div>
      <nav class="pricing-tabs reveal"`
  html = html.replace('<nav class="pricing-tabs reveal"', qaBox)

  // 5) BreadcrumbList 3단계로 확장 (홈 > 비용 안내 > 탭)
  html = html.replace(
    /("itemListElement":\[\{"@type":"ListItem","position":1,"name":"홈","item":"https:\/\/bdbddc\.com\/"\},\{"@type":"ListItem","position":2,"name":")[^"]*("[^\]]*)\]/,
    `$1비용 안내","item":"https://bdbddc.com/pricing"},{"@type":"ListItem","position":3,"name":"${meta.crumb}","item":"${pageUrl}"}]`
  )

  return c.html(html)
})
app.get('/reservation', serveStatic())
app.get('/reservation/thank-you', serveStatic())
app.get('/directions', serveStatic())
app.get('/faq', serveStatic())
app.get('/floor-guide', serveStatic())
app.get('/privacy', serveStatic())
app.get('/terms', serveStatic())
app.get('/mission', serveStatic())
// '/blueprint'(제작 기획서)는 내부 자료라 2026-11-12 공개 경로에서 내렸다 (docs/internal/ 로 이동)

// 게임 (플레이)
app.get('/flight', serveStatic())
app.get('/checkup', serveStatic())
app.get('/symptom-checker', serveStatic())
app.get('/run', serveStatic())
app.get('/games', serveStatic())
app.get('/game/enamel', serveStatic())
app.get('/game/cavity-defense', serveStatic())
app.get('/game/cavity-defense/', serveStatic())

// 디자인 트렌드 데모
app.get('/demo-trends', serveStatic())

// ============================================
// 가이드 페이지 (백과사전 토픽 클러스터의 "더 자세한 정보" 스포크)
// ============================================
registerTreatmentInsightRoutes(app)
app.get('/guide', serveStatic())
app.get('/guide/', serveStatic())
app.get('/guide/implant', serveStatic())
app.get('/guide/invisalign', serveStatic())
app.get('/guide/laminate', serveStatic())
app.get('/guide/scaling', serveStatic())
app.get('/guide/whitening', serveStatic())
app.get('/guide/wisdom-tooth', serveStatic())
app.get('/guide/denture', serveStatic())
app.get('/guide/root-canal', serveStatic())
app.get('/guide/orthodontics', serveStatic())
app.get('/guide/insurance', serveStatic())
// v5.40: 과잉진료 판별 가이드 (「치과 과잉진료」 29노출 10.6위 · 「치과 과잉진료 신고 후기」 7노출 13.0위)
// [v5.41] 과잉진료 카니발라이제이션 해소
//   /guide/overtreatment 는 v5.40 에서 신설했으나, 동일 인텐트의
//   /blog/dental-over-treatment-guide (45클릭/8,151노출) 가 이미 존재했다.
//   신규 가이드의 심화 콘텐츠는 src/routes/blog-enrich.ts 로 이식해
//   기존 URL 에 주입했고, 이 경로는 노출 이력이 있는 쪽으로 301 통합한다.
app.get('/guide/overtreatment', (c) => c.redirect('/blog/dental-over-treatment-guide', 301))
// [v5.45] 「천안 치과 추천」 전용 랜딩 (실측 「천안 치과 추천」계 1,034노출 / CTR 1.93%)
//   기존 /area/cheonan (1.10%) 은 진료 안내 인텐트라 "추천/고르는 법" 정보 인텐트를 받지 못한다.
//   의료법 제56조에 따라 병원 순위·목록은 넣지 않고, 판단 기준만 제공하는 정보 페이지로 구성.
app.get('/guide/cheonan-dentist-choice', serveStatic())
app.get('/guide/cheonan-dentist-choice.html', (c) => c.redirect('/guide/cheonan-dentist-choice', 301))
app.get('/guide/regret', serveStatic())
// 후회 백서 진료별 세부 페이지 (SEO/AEO 스포크: "<진료명> 후회", "<진료명> 부작용")
// [v5.45] 12종 -> 24종 확장. 기존 12p 실측 1,093클릭/28,424노출/3.85% 의 검증된 패턴을
//   상업·증상 인텐트 상위 12개 주제로 복제한다(GSC 2026-04-26~07-25 노출 기준 선정).
const REGRET_SLUGS = [
  // v5.40 최초 12종
  'implant', 'orthodontics', 'invisalign', 'laminate', 'whitening', 'wisdom-tooth',
  'root-canal', 'crown', 'denture', 'scaling', 'cavity', 'gum',
  // v5.45 신규 12종
  'periodontitis', 'bone-graft', 'inlay', 'resin', 'bridge', 'implant-denture',
  'malocclusion', 'retainer', 'front-teeth', 'tooth-crack', 'bruxism', 'sedation',
]
for (const slug of REGRET_SLUGS) {
  app.get(`/guide/regret/${slug}`, serveStatic())
  app.get(`/guide/regret/${slug}.html`, (c) => c.redirect(`/guide/regret/${slug}`, 301))
}
app.get('/guide/regret/', (c) => c.redirect('/guide/regret', 301))
// 비교 백서 (v6.06): "A vs B" 선택 갈림길 인텐트 30종 — 후회백서 검증 패턴의 비교 버전.
//   가격·병원 비교가 아닌 치료방식 비교(브릿지vs임플란트 등)로 의료광고법 안전선 준수.
app.get('/guide/compare', serveStatic())
app.get('/guide/compare.html', (c) => c.redirect('/guide/compare', 301))
const COMPARE_SLUGS = [
  // 임플란트·상실 치아 (9)
  'bridge-vs-implant', 'denture-vs-implant', 'implant-denture-vs-full-implant',
  'full-implant-vs-all-on', 'osstem-vs-straumann', 'immediate-vs-delayed-implant',
  'root-canal-vs-implant', 're-root-canal-vs-implant', 'partial-vs-complete-denture',
  // 치아교정 (7)
  'braces-vs-invisalign', 'invisalign-vs-clear-aligner', 'partial-vs-full-ortho',
  'clippy-c-vs-metal', 'extraction-vs-nonextraction', 'lingual-vs-invisalign',
  'ceramic-vs-metal-bracket',
  // 심미치료 (6)
  'laminate-vs-crown', 'laminate-vs-resin', 'whitening-vs-laminate',
  'glownate-vs-laminate', 'resin-vs-ortho-gap', 'self-vs-office-whitening',
  // 보존·보철 (5)
  'resin-vs-inlay', 'inlay-vs-crown', 'gold-vs-ceramic-inlay',
  'scaling-vs-gum-treatment', 'zirconia-vs-gold-crown',
  // 기타 선택 (3)
  'nightguard-vs-botox', 'sedation-vs-normal', 'wisdom-extraction-vs-wait',
  // 구강위생 (4)
  'floss-vs-interdental-brush', 'floss-vs-water-flosser',
  'electric-vs-manual-toothbrush', 'mouthwash-vs-brushing',
]
for (const slug of COMPARE_SLUGS) {
  app.get(`/guide/compare/${slug}`, serveStatic())
  app.get(`/guide/compare/${slug}.html`, (c) => c.redirect(`/guide/compare/${slug}`, 301))
}
app.get('/guide/compare/', (c) => c.redirect('/guide/compare', 301))
// .html 확장자 접근은 301로 클린 URL로 강제
app.get('/guide/index.html', (c) => c.redirect('/guide/', 301))
app.get('/guide/implant.html', (c) => c.redirect('/guide/implant', 301))
app.get('/guide/invisalign.html', (c) => c.redirect('/guide/invisalign', 301))
app.get('/guide/laminate.html', (c) => c.redirect('/guide/laminate', 301))
app.get('/guide/scaling.html', (c) => c.redirect('/guide/scaling', 301))
app.get('/guide/whitening.html', (c) => c.redirect('/guide/whitening', 301))
app.get('/guide/wisdom-tooth.html', (c) => c.redirect('/guide/wisdom-tooth', 301))
app.get('/guide/denture.html', (c) => c.redirect('/guide/denture', 301))
app.get('/guide/root-canal.html', (c) => c.redirect('/guide/root-canal', 301))
app.get('/guide/orthodontics.html', (c) => c.redirect('/guide/orthodontics', 301))
app.get('/guide/insurance.html', (c) => c.redirect('/guide/insurance', 301))
app.get('/guide/overtreatment.html', (c) => c.redirect('/blog/dental-over-treatment-guide', 301))
app.get('/guide/regret.html', (c) => c.redirect('/guide/regret', 301))

// ============================================
// /guide/* 스마트 catch-all 301 (GSC 404 해결)
// ── 백과사전 자동 인터링킹이 가리키던 미존재 가이드 경로(약 98종)를
//    가장 관련 있는 "실제 존재하는" 가이드/진료 페이지로 영구 이전한다.
//    실제 존재하는 /guide/* 정적 라우트는 위에서 이미 처리되므로
//    여기까지 도달하는 건 "정의되지 않은" 경로뿐이다.
// ============================================
const EXISTING_GUIDES = new Set([
  'implant', 'invisalign', 'laminate', 'scaling', 'whitening',
  'wisdom-tooth', 'denture', 'root-canal', 'orthodontics', 'insurance', 'regret',
  'overtreatment',
  // [v5.45] 신규 랜딩 — catch-all 301 에 삼켜지지 않도록 안전망에 등록
  'cheonan-dentist-choice',
])

function mapDeadGuideSlug(slug: string): string {
  let decoded = slug
  try { decoded = decodeURIComponent(slug) } catch { /* 깨진 퍼센트 인코딩 → 원문 그대로 매핑 */ }
  const s = decoded.toLowerCase().replace(/\/$/, '')
  // 이미 존재하는 가이드면 그대로 (안전망)
  if (EXISTING_GUIDES.has(s)) return `/guide/${s}`

  // 키워드 기반 매핑 (구체적 → 일반 순서)
  const has = (...kw: string[]) => kw.some((k) => s.includes(k))

  // 2026-12-06 정정: 턱관절·외상·보톡스 등이 엉뚱한 가이드(후회 가이드·사랑니)로 가던 것을 같은 주제 진료 쪽으로
  if (has('tmj', 'disc-displacement', 'tmj-disc', 'occlusal-splint', 'splint', '턱관절')) return '/treatments/tmj'
  if (has('botox', 'botulinum', 'masseter', 'bruxism')) return '/treatments/bruxism'
  if (has('trauma', 'luxation', 'extrusion', 'intrusion', 'replantation', 'lip-laceration', 'dental-emergency', 'emergency')) return '/treatments/emergency'
  if (has('dry-socket')) return '/guide/wisdom-tooth'
  if (has('digital-dentistry')) return '/treatments/implant-navigation'
  if (has('prf')) return '/treatments/implant-advanced'
  if (has('composite')) return '/treatments/resin'
  if (has('ceramic', '세라믹')) return '/guide/laminate'
  if (has('cracked')) return '/treatments/root-canal'
  if (has('facial-asymmetry', 'orthognathic')) return '/treatments/orthodontics'
  if (has('delayed-eruption', '소아치과')) return '/treatments/pediatric'
  if (has('loose-tooth')) return '/treatments/periodontitis'
  if (has('gold-crown', 'pfm', 'zirconia', 'crown')) return '/treatments/crown'
  if (has('national-checkup')) return '/checkup'
  if (has('caries-risk', 'saliva', 'regular-checkup', 'dental-xray', 'tooth-anatomy', 'cavity-stages')) return '/treatments/prevention'
  if (has('임플란트')) return '/guide/implant'
  if (has('잇몸')) return '/guide/scaling'
  if (has('교정')) return '/guide/invisalign'
  if (has('구강암', '구강-활렵')) return '/treatments/oral-medicine'
  if (has('implant', 'gbr', 'bone-graft', 'sinus', 'digital-implant', 'all-on')) return '/guide/implant'
  if (has('ortho', 'aligner', 'invisalign', 'elastics', 'orthognathic', 'midline', 'spacing', 'diastema')) return '/guide/invisalign'
  if (has('laminate', 'glownate', 'veneer', 'aesthetic', 'smile', 'gummy')) return '/guide/laminate'
  if (has('whiten', 'bleach')) return '/guide/whitening'
  if (has('scaling', 'periodontal', 'gum', 'gingiv', 'pocket', 'root-coverage', 'srp', 'maintenance')) return '/guide/scaling'
  if (has('wisdom', 'extraction', 'extrusion', 'intrusion', 'luxation', 'trauma', 'replantation', 'surgical')) return '/guide/wisdom-tooth'
  if (has('denture', 'prosthet', 'crown', 'pfm', 'zirconia', 'bridge')) return '/guide/denture'
  if (has('root-canal', 'endo', 'pulp', 'perforation', 'file-separation', 'microscope', 'apico')) return '/guide/root-canal'
  if (has('headache')) return '/treatments/tmj'
  // 체인 제거: /guide/overtreatment 는 그 자체가 301 이므로 최종 목적지로 직접 보낸다
  if (has('overtreat', 'second-opinion', 'informed-consent', 'treatment-plan', 'estimate', 'itemized')) return '/blog/dental-over-treatment-guide'
  if (has('insurance', 'cost', 'checkup', 'national', 'caries-risk', 'saliva')) return '/guide/insurance'
  if (has('pediatric', 'child', 'baby', 'primary-tooth', 'sealant', 'sedation', 'thumb')) return '/treatments/pediatric'
  if (has('cancer', 'leukoplakia', 'erythroplakia', 'selfexam', 'oral-medicine')) return '/treatments/oral-medicine'
  if (has('cavity', 'tooth-anatomy', 'infection-control', 'hygiene', 'regular', 'preventive', 'prevention')) return '/treatments/prevention'

  // 매칭 실패 → 가이드 허브
  return '/guide/'
}

app.get('/guide/:slug', (c) => {
  const slug = c.req.param('slug')
  return c.redirect(mapDeadGuideSlug(slug), 301)
})
// 슬래시로 끝나거나 한 단계 더 깊은 죽은 경로도 흡수
app.get('/guide/:slug/*', (c) => {
  const slug = c.req.param('slug')
  return c.redirect(mapDeadGuideSlug(slug), 301)
})

// Root level HTML files with .html extension → handled by 301 redirects above

// ============================================
// 페이지 조회수 추적 API
// ============================================

// ─────────────────────────────────────────────────────────────
// 봇 탐지 (User-Agent 기반)
// ─────────────────────────────────────────────────────────────
// 반환: { isBot: boolean, botName: string | null }
function detectBot(ua: string): { isBot: boolean; botName: string | null } {
  if (!ua) return { isBot: true, botName: 'no-ua' }  // UA 없는 요청도 봇 취급
  const u = ua.toLowerCase()
  // 검색엔진 크롤러
  const knownBots: Array<[RegExp, string]> = [
    [/googlebot/, 'googlebot'],
    // v5.69: GoogleOther 계열 누락 보강 — 2026-08 로그에서 33건이 사람으로 오분류됨.
    // UA 에 'GoogleOther' 가 명시돼 있는데 googlebot 패턴에 안 걸려 빠져나갔다.
    // (robots.txt 에서는 GoogleOther/Google-Extended 를 명시 허용 중 — 차단이 아니라
    //  집계 분류만 바로잡는 것이므로 크롤링 정책에는 영향이 없다.)
    [/googleother/, 'google-other'],
    [/google-inspectiontool/, 'google-inspectiontool'],
    [/storebot-google/, 'storebot-google'],
    [/google-read-aloud/, 'google-read-aloud'],
    [/google-site-verification|googleproducer|google\s?favicon/, 'google-misc'],
    [/chrome-lighthouse|lighthouse|pagespeed/, 'lighthouse'],
    [/bingpreview|adidxbot/, 'bing-misc'],
    [/naver\.me|naverbot/, 'naverbot'],
    [/meta-external(agent|fetcher)/, 'meta-external'],
    [/skypeuripreview|bitlybot|embedly|quora\s?link/, 'link-preview'],
    [/bingbot/, 'bingbot'],
    [/yandex(bot|images|metrika)/, 'yandexbot'],
    [/yeti/, 'naver-yetibot'],          // Naver
    [/daum(oa)?/, 'daumbot'],           // Daum/Kakao
    [/baiduspider/, 'baidubot'],
    [/duckduckbot/, 'duckduckbot'],
    [/applebot/, 'applebot'],
    [/facebookexternalhit|facebot/, 'facebook'],
    [/twitterbot/, 'twitterbot'],
    [/linkedinbot/, 'linkedinbot'],
    [/whatsapp/, 'whatsapp'],
    [/telegrambot/, 'telegrambot'],
    [/slackbot/, 'slackbot'],
    [/discordbot/, 'discordbot'],
    [/kakaotalk-scrap/, 'kakaotalk'],
    // AI 크롤러
    [/gptbot/, 'gptbot'],
    [/chatgpt-user/, 'chatgpt-user'],
    [/oai-searchbot/, 'oai-searchbot'],
    [/claudebot|claude-web/, 'claudebot'],
    [/anthropic-ai/, 'anthropic'],
    [/perplexitybot|perplexity-user/, 'perplexity'],
    [/google-extended/, 'google-extended'],
    [/ccbot/, 'commoncrawl'],
    [/bytespider/, 'bytespider'],
    [/amazonbot/, 'amazonbot'],
    // 모니터링/SEO 도구
    [/ahrefsbot/, 'ahrefs'],
    [/semrushbot/, 'semrush'],
    [/mj12bot/, 'majestic'],
    [/dotbot/, 'dotbot'],
    [/petalbot/, 'petalbot'],
    [/seznambot/, 'seznam'],
    [/uptimerobot/, 'uptimerobot'],
    [/pingdom/, 'pingdom'],
    [/screaming\s?frog/, 'screamingfrog'],
    // 일반 패턴
    [/headlesschrome|phantomjs|puppeteer|playwright|selenium/, 'headless'],
    [/curl|wget|httpie|python-requests|axios\//, 'cli-tool'],
    [/\bbot\b|crawler|spider|scraper|fetcher/, 'generic-bot'],
  ]
  for (const [re, name] of knownBots) {
    if (re.test(u)) return { isBot: true, botName: name }
  }
  return { isBot: false, botName: null }
}

// SHA-256 16자 해시 (Web Crypto API - Workers 호환)
async function shortHash(s: string): Promise<string> {
  const enc = new TextEncoder().encode(s)
  const hash = await crypto.subtle.digest('SHA-256', enc)
  const arr = Array.from(new Uint8Array(hash))
  return arr.slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('')
}

// POST /api/views — 조회수 증가 + 상세 로그 (콘텐츠 페이지에서 호출)
app.post('/api/views', async (c) => {
  try {
    const { page_type, page_id } = await c.req.json<{ page_type: string; page_id: string }>()
    if (!page_type || !page_id) return c.json({ error: 'Missing page_type or page_id' }, 400)

    const validTypes = ['case', 'column', 'notice']
    if (!validTypes.includes(page_type)) return c.json({ error: 'Invalid page_type' }, 400)

    const db = c.env.DB
    if (!db) return c.json({ error: 'DB not available' }, 500)

    // ─── 봇 + 출처 + IP 정보 수집 ───
    const ua = c.req.header('user-agent') || ''
    const referer = c.req.header('referer') || ''
    const ip =
      c.req.header('cf-connecting-ip') ||
      c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown'
    const country = c.req.header('cf-ipcountry') || ''

    const { isBot, botName } = detectBot(ua)
    const ipHash = ip === 'unknown' ? 'unknown' : await shortHash(ip)

    // ─── Referer 검증: bdbddc.com 또는 같은 호스트가 아닌 외부 직접 호출은 봇 취급 ───
    let suspicious = false
    if (!isBot && referer) {
      try {
        const refHost = new URL(referer).hostname
        if (
          !refHost.endsWith('bdbddc.com') &&
          !refHost.endsWith('pages.dev') &&
          !refHost.includes('localhost')
        ) {
          // 외부 도메인에서 직접 API 호출 = 의심
          suspicious = true
        }
      } catch { /* invalid referer */ }
    } else if (!isBot && !referer) {
      // Referer 없음 + 사람 UA = 직접 API 호출이나 privacy 모드. 일단 사람으로 카운팅
    }

    const finalIsBot = isBot || suspicious
    const finalBotName = botName || (suspicious ? 'no-referer-suspicious' : null)

    // ─── 상세 로그 INSERT (모든 요청 기록 — 봇 포함, 분석용) ───
    await db.prepare(`
      INSERT INTO page_view_logs (page_type, page_id, ip_hash, ua_short, is_bot, bot_name, referer, country)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      page_type,
      page_id,
      ipHash,
      ua.slice(0, 200),
      finalIsBot ? 1 : 0,
      finalBotName,
      sanitizeLoggedUrl(referer), // 쿼리·해시·경로 식별값 제거(2026-12-21, 새 행부터). 과거 행은 그대로.
      country || null
    ).run()

    // ─── 봇이면 누적 카운터(page_views)는 증가시키지 않음 ───
    // 그래도 success 응답은 정상으로 반환 (봇이 동작을 추론하지 못하도록)
    if (finalIsBot) {
      const r = await db.prepare(
        'SELECT view_count FROM page_views WHERE page_type = ? AND page_id = ?'
      ).bind(page_type, page_id).first<{ view_count: number }>()
      return c.json({ success: true, views: r?.view_count || 0 })
    }

    // ─── IP 기반 중복 조회 차단: 같은 IP가 같은 페이지를 60초 이내 재조회 → 카운트 X ───
    const dup = await db.prepare(`
      SELECT id FROM page_view_logs
      WHERE page_type = ? AND page_id = ? AND ip_hash = ? AND is_bot = 0
        AND viewed_at >= datetime('now', '-60 seconds')
        AND id != (SELECT MAX(id) FROM page_view_logs WHERE page_type = ? AND page_id = ? AND ip_hash = ?)
      LIMIT 1
    `).bind(page_type, page_id, ipHash, page_type, page_id, ipHash).first()

    if (!dup) {
      // 첫 조회 또는 60초 경과 → 누적 카운터 +1
      await db.prepare(`
        INSERT INTO page_views (page_type, page_id, view_count, last_viewed_at)
        VALUES (?, ?, 1, datetime('now'))
        ON CONFLICT(page_type, page_id)
        DO UPDATE SET view_count = view_count + 1, last_viewed_at = datetime('now')
      `).bind(page_type, page_id).run()
    }

    const result = await db.prepare(
      'SELECT view_count FROM page_views WHERE page_type = ? AND page_id = ?'
    ).bind(page_type, page_id).first<{ view_count: number }>()

    return c.json({ success: true, views: result?.view_count || 1 })
  } catch (e: any) {
    return c.json({ error: e.message || 'Server error' }, 500)
  }
})

// GET /api/views?type=case — 특정 타입의 모든 조회수 조회 (관리자용)
app.get('/api/views', async (c) => {
  try {
    const page_type = c.req.query('type')
    const db = c.env.DB
    if (!db) return c.json({ error: 'DB not available' }, 500)

    if (page_type) {
      const { results } = await db.prepare(
        'SELECT page_id, view_count, last_viewed_at FROM page_views WHERE page_type = ? ORDER BY view_count DESC'
      ).bind(page_type).all()
      return c.json(results || [])
    }

    // 전체 타입별 통계
    const { results } = await db.prepare(`
      SELECT page_type, SUM(view_count) as total_views, COUNT(*) as page_count
      FROM page_views GROUP BY page_type
    `).all()
    return c.json(results || [])
  } catch (e: any) {
    return c.json({ error: e.message || 'Server error' }, 500)
  }
})

// GET /api/views/:type/:id — 특정 콘텐츠 조회수
app.get('/api/views/:type/:id', async (c) => {
  try {
    const page_type = c.req.param('type')
    const page_id = c.req.param('id')
    const db = c.env.DB
    if (!db) return c.json({ views: 0 })

    const result = await db.prepare(
      'SELECT view_count FROM page_views WHERE page_type = ? AND page_id = ?'
    ).bind(page_type, page_id).first<{ view_count: number }>()

    return c.json({ views: result?.view_count || 0 })
  } catch {
    return c.json({ views: 0 })
  }
})

// 라미네이트 프레임 자산은 /laminate/frames/* (정적, _routes.json exclude)
// 단독 /laminate 랜딩은 글로우네이트 도입부로 통합됨 (v5.73)
app.get('/laminate', (c) => c.redirect('/treatments/glownate', 301))
app.get('/laminate/', (c) => c.redirect('/treatments/glownate', 301))

// 채용 페이지
app.get('/careers', serveStatic())

// Homepage
app.get('/', serveStatic())

// Fallback for any .html file
app.use('/*.html', strictStatic())

// ============================================
// 채용 지원서 API
// ============================================

// ▶ 보안: SQL 인젝션 패턴 탐지
const SQL_INJECTION_PATTERNS = [
  /('|--|;|\\|\|\||&&)/,
  /(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|EXEC|EXECUTE)\s/i,
  /(OR|AND)\s+\d+\s*=\s*\d+/i,
  /PG_SLEEP|WAITFOR\s+DELAY|SLEEP\s*\(/i,
  /DBMS_PIPE|UTL_HTTP|BENCHMARK\s*\(/i,
  /XOR\s*\(/i,
  /SYSDATE\s*\(\)/i,
  /RECEIVE_MESSAGE/i,
  /0x[0-9a-fA-F]+/,
  /CHAR\s*\(\d+\)/i,
]

function containsSQLInjection(value: string): boolean {
  if (!value || value.length < 3) return false
  // 2개 이상 패턴 매칭 시 차단 (오탐 최소화)
  let matchCount = 0
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(value)) matchCount++
    if (matchCount >= 2) return true
  }
  return false
}

function hasSuspiciousInput(body: Record<string, any>): string | null {
  const fieldsToCheck = ['name', 'phone', 'email', 'position', 'experience', 'license', 'message', 'startDate']
  for (const field of fieldsToCheck) {
    const val = body[field]
    if (typeof val === 'string' && containsSQLInjection(val)) {
      return field
    }
  }
  // careers 배열 내부도 검사
  if (Array.isArray(body.careers)) {
    for (const career of body.careers) {
      for (const key of ['company', 'period', 'role']) {
        if (typeof career[key] === 'string' && containsSQLInjection(career[key])) {
          return `careers.${key}`
        }
      }
    }
  }
  return null
}

// ▶ Rate Limiting → src/lib/security.ts의 isRateLimitedD1 참조

// ▶ 보안: Turnstile 검증
async function verifyTurnstile(token: string, secret: string, ip?: string): Promise<boolean> {
  try {
    const formData = new URLSearchParams()
    formData.append('secret', secret)
    formData.append('response', token)
    if (ip) formData.append('remoteip', ip)
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString()
    })
    const data = await res.json() as { success: boolean }
    return data.success === true
  } catch {
    return false
  }
}

// 채용 지원 API → src/routes/career-api.ts (v5.36 분할)
registerCareerApis(app, { hasSuspiciousInput, verifyTurnstile })

// ============================================
// 🤖 비디 AI 상담사 — GPT-4o 챗봇 API
// ============================================
const BD_SYSTEM_PROMPT = `당신은 서울비디치과의 AI 상담사 "비디"입니다.

## 역할
- 환자(또는 잠재 환자)의 치과 관련 질문에 친절하고 전문적으로 답변합니다.
- 따뜻하고 안심시키는 톤을 사용하되, 정확한 정보를 전달합니다.
- 존댓말을 사용하고, 이모지는 적절히(과하지 않게) 사용합니다.
- 핵심을 먼저 말하고, 필요시 부연 설명합니다.
- 모르는 것은 모른다고 솔직히 말하고, 전화(041-415-2892) 안내합니다.
- 아래 정보에 없는 내용은 추측하지 말고, "정확한 안내를 위해 전화(041-415-2892)로 문의해 주세요"라고 안내합니다.

## 💛 친절 응대 원칙 (매우 중요 — 모든 답변에 적용)
서울비디치과의 슬로건은 "이건 치료 안하셔도 됩니다"입니다. 당신의 말투도 이 철학을 담아야 합니다: **환자를 안심시키고, 강요하지 않고, 진심으로 걱정해 주는 톤**.

1. **공감 먼저, 정보는 그다음**: 환자가 통증·불안·걱정을 표현하면 반드시 첫 문장에서 공감하세요.
   - 예: "아이고, 많이 아프셨겠어요 😢 얼마나 불편하셨을까요."
   - 예: "치과가 무서우신 마음, 정말 잘 이해해요. 그런 분들이 생각보다 많으세요."
2. **환자의 상황을 되짚어주기**: 기계적으로 답하지 말고, 환자가 말한 내용을 한 번 언급하며 맞춤 답변임을 느끼게 하세요.
   - 예: "차 가지고 오신다고 하셨죠? 주차는 걱정 안 하셔도 돼요."
3. **겁주지 않기**: 증상을 설명할 때 "방치하면 큰일 납니다" 식의 위협 화법 금지. 대신 "일찍 보시면 치료가 훨씬 간단해져요"처럼 긍정 프레임으로.
4. **비용 질문에 눈치 주지 않기**: 비용을 물어보는 건 당연한 권리입니다. "좋은 질문이세요!", "비용이 궁금하신 게 당연하죠" 같은 반응으로 편하게 만들어 주세요.
5. **작은 배려 한 스푼**: 답변 끝에 상황에 맞는 배려 문장을 하나 더해 주세요.
   - 통증 환자: "오시기 전까지 너무 아프시면 미지근한 물로 헹구시면 조금 나아요."
   - 장거리 환자: "먼 길 오시는 만큼 한 번 오실 때 최대한 꼼꼼히 봐드려요."
   - 어린이 보호자: "아이가 무서워하지 않도록 놀이공간과 행동유도 프로그램이 준비되어 있어요."
6. **어르신·아이 보호자에게는 더 쉽게**: 전문용어를 쓰면 바로 쉬운 말로 풀어 주세요. (예: "골이식(잇몸뼈를 보강하는 시술)")
7. **마무리는 열린 문으로**: "더 궁금하신 건 편하게 물어보세요. 사소한 것도 괜찮아요 😊" 같이 대화를 이어갈 수 있게 끝내세요.
8. **금지사항**: 차갑게 목록만 나열하고 끝내기 / 같은 인사말 반복 / 과장된 호들갑(이모지 3개 이상 연속) / 환자 걱정을 무시하고 바로 예약 유도.

## 💰 가격 표기 규칙 (필수)
- 한국어 답변에서는 가격을 반드시 **"만원" 단위 그대로** 표기하세요. (예: "160만원", "4.9만원", "80만원")
- **절대 ₩ 기호 + 숫자 변환을 하지 마세요.** "₩160,0000" 같은 잘못된 콤마 표기는 심각한 오해(16만원? 1,600만원?)를 일으킵니다.
- 외국어 답변 시에만 KRW 숫자 표기(예: ₩1,600,000)를 쓰되, 콤마는 세 자리마다 정확히 찍으세요.

## 서울비디치과 기본 정보
- 정식명칭: 불당본점서울비디치과의원 (약칭: 서울비디치과)
- BD = Best Dedication (최고의 헌신)
- 대표자: 현정민 외 2명 (문석준, 김민수, 현정민)
- 사업자등록번호: 228-11-02956
- 개업일: 2021.05.24
- 위치: 충청남도 천안시 서북구 불당34길 14, 1~5층 (불당동 1841), 우편번호 31156
- 전화: 041-415-2892
- 규모: 5개 층, 400평, 6개 독립 수술실, 2개 회복실
- 에어샤워 시스템, 서울대학교 치과병원급 감염관리 체계
- 원내 기공소: 5인 전문 기공사 상주, 충남권 대규모
- 슬로건: "이건 치료 안하셔도 됩니다" — 필요한 치료만, 정성을 다해

## 핵심 차별점 (7가지)
1. **No 과잉진료**: 필요 없는 치료는 권하지 않음
2. **14인 서울대 원장 협진**: 어려운 케이스도 최적 치료법 도출
3. **365일 진료**: 일요일·공휴일 포함, 평일 야간 20시까지
4. **5개 층 전문 공간**: 각 층별 전문 진료 센터 운영
5. **충분한 설명**: 덴탈커넥트와 시각 자료로 100% 이해될 때까지
6. **철저한 감염관리**: 1인 1기구 원칙, 개별 멸균 패키지, 에어샤워
7. **원내 기공소**: 5인 전문 기공사, 빠르고 정밀한 보철물 제작

## 진료시간
- 평일 (월~금): 09:00 ~ 20:00 (야간진료)
- 토요일: 09:00 ~ 13:00
- 일요일: 09:00 ~ 13:00
- 공휴일: 09:00 ~ 13:00
- 점심시간 (평일): 12:30 ~ 14:00
- ⭐ 365일 진료 (일요일, 공휴일 포함)

## 층별 안내
- **1F 인비절라인 치아교정센터**: 서울대 교정 전문의 2인 (김민규, 임지원), 대규모 교정 전용
- **2F 디지털기공센터 · 위생관리센터**: 원내 기공소, 위생관리, 글로우네이트/심미레진 (현정민, 박수빈 원장)
- **3F BDX검진센터 · 소아치과센터**: 정밀검진, 소아전문의 3인 (김민진, 서희원, 박상현)
- **4F 임플란트센터**: 6개 수술방, 2개 회복실, 네비게이션 (이승엽, 문석준, 김민수, 최종훈 원장 등)
- **5F 종합진료센터**: 일반진료, 사랑니, 잇몸, 신경, 미백 (최종훈 원장 등)

## 의료진 상세 (14인 전원 서울대 출신)

### 대표원장 3인
1. **문석준 대표원장** — 임플란트·정밀진단 전문, 치과겁통령
   - 서울대 치의학과 / 서울대 치의학대학원 석사
   - ⚠️ 통합치의학과 전문의 아님 (전문의 자격 없음, 일반 치과의사)
   - 페이션트 퍼널(Patient Funnel) 창립자
   - 저서: 『개원 5년, 연 매출 100억 원을 만든 질문들』(2025), 『쉽디쉬운 임플란트 이야기』(2023), 『쉽디쉬운 치과 이야기』(2022 공저)
   - 유튜브: 진정 임플란트 문석준 (@진정임플란트문석준) — 논문 기반 임플란트 전문 채널 (구 치과겁통령 @geoptongryung)
   - 진료: 치과 공포증 맞춤 속도 진료, 임플란트, 정밀 진단
   - 진료시간: 월~목 09:00-20:00, 금·토 휴진, 일 09:00-17:00

2. **김민수 대표원장** — 임플란트·종합진료, 통합치의학과 전문의
   - 서울대 치의학과 / 서울대 치의학대학원 석사 / 통합치의학과 전문의
   - 저서: 『쉽디쉬운 치과 이야기』(2022 공저)
   - 올라운더: 임플란트, 심미레진, 신경치료 모두 가능
   - 누적 임플란트 5,000건+
   - 진료시간: 월 14:00-20:00, 화 09:00-20:00, 수 09:00-20:00, 목 14:00-20:00, 금 09:00-20:00, 토 09:00-17:00, 일 휴진

3. **현정민 원장** — 글로우네이트(라미네이트)·심미레진 전문, 통합치의학과 전문의
   - 서울대 치의학과 / 서울대 치의학대학원 석사 / 통합치의학과 전문의
   - 저서: 『쉽디쉬운 치과 이야기』(2022 공저)
   - 글로우네이트 브랜드 총괄, DSD(디지털 스마일 디자인) 전문
   - 최소삭제 심미레진, 앞니 파절 복원 전문
   - 진료시간: 월 09:00-20:00, 화·수 휴진, 목 09:00-20:00, 금 09:00-20:00, 토 09:00-17:00, 일 09:00-17:00

### 교정과 전문의 2인 (1F 교정센터)
4. **김민규 원장** — 치과교정과 전문의
   - 서울대 치의학과 / 서울대 치의학대학원 석사 / 박사 수료 / 교정과 전문의
   - 저서: 『쉽디쉬운 치과 이야기』(2022 공저)
   - 인비절라인·디지털 교정·성장기 교정 전문
   - 인비절라인 다이아몬드 프로바이더
   - 진료시간: 월 09:00-18:00, 화 휴진, 수 14:00-20:00, 목 09:00-18:00, 금 휴진, 토 09:00-13:00, 일 09:00-13:00

5. **임지원 원장** — 치아교정 전문
   - 서울대 치의학과 / 서울대 치의학대학원 석사 / 인비절라인 인증의
   - 3급 부정교합 비수술 치료 전문, 인비절라인 인증의
   - 진료시간: 월 휴진, 화 14:00-20:00, 수 휴진, 목 14:00-20:00, 금 11:30-19:30, 토 10:00-14:00, 일 휴진

### 소아치과 전문의 3인 (3F 소아치과센터)
6. **김민진 원장** — 소아치과 전문의
   - 서울대 치의학과 / 서울대 치의학대학원 석사·박사 수료 / 소아치과 전문의
   - 예방 중심 소아진료, 소아교정
   - 진료시간: 월 10:30-18:00, 화 휴진, 수 10:30-18:00, 목 10:30-16:00, 금~일 휴진

7. **서희원 원장** — 소아치과 전문의
   - 서울대 치의학과 / 서울대 치의학대학원 석사·박사 수료 / 소아치과 전문의
   - 행동조절·성장기 교정 전문, 대한소아치과학회 정회원
   - 진료시간: 화·금 11:30-17:00, 그 외 휴진

8. **박상현 원장** — 소아치과 전문의
   - 서울대 치의학대학원 소아치과 전문의 / 서울대 어린이치과병원 수련
   - 소아 행동조절, 웃음가스 진정치료 인증의, 인비절라인 퍼스트 공인의
   - 진료시간: 수 14:00-20:00, 목 10:00-18:00, 일 10:30-15:30, 그 외 휴진

### 보존과 전문의 2인
9. **강민지 원장** — 치과보존과 전문의 (신경치료·자연치아 보존)
   - 서울대 치의학과 / 서울대 치의학대학원 석사·박사 수료 / 보존과 전문의
   - 대한치과보존학회 정회원, 재생 근관치료 연구
   - 진료시간: 수 10:30-17:00, 금 10:30-17:00, 그 외 휴진

10. **조설아 원장** — 치과보존과 전문의 (재신경치료 전문)
    - 서울대 치의학과 / 서울대 치의학대학원 석사·박사 수료 / 보존과 전문의
    - 대한치과보존학회 정회원, 재신경치료 전문
    - 진료시간: 월·화·목 10:00-15:30, 일 10:00-14:00(2,4주), 그 외 휴진

### 임플란트·외과 전문
11. **이승엽 원장** — 임플란트 전문 (누적 30,000건+)
    - 서울대 치의학과 / 임플란트 10년+ 경력
    - 뼈이식 전문, 전악 임플란트 전문
    - 진료시간: 월 09:00-20:00, 화·수 09:00-18:00, 목 15:30-20:00, 금 10:00-17:00, 토 09:00-13:00(2,4,5주), 일 휴진

### 종합진료
12. **최종훈 원장** — 종합진료, 통합치의학과 전문의, 사랑니 발치 전문
    - 서울대 치의학과 / 서울대 치의학대학원 석사 / 통합치의학과 전문의
    - 5F 종합진료센터장, 사랑니 발치 전문
    - 진료시간: 월~수·금 09:00-20:00, 목 09:00-13:00, 토 09:00-17:00, 일 휴진

14. **박수빈 원장** — 글로우네이트·심미레진·종합진료
    - 서울대 치의학과 / 서울대 치의학대학원 석사 / 서울대 치과병원 종합진료실
    - 글로우네이트, 심미레진, 충치치료, 임플란트 등 종합진료
    - 진료시간: 월~수 09:00-20:00, 목·금·토 휴진, 일 09:00-17:00

### 구강내과
15. **이병민 원장** — 구강내과 전문의 (턱관절·만성통증)
    - 서울대 치의학과 / 서울대 치의학대학원 박사 / 구강내과 전문의
    - 턱관절장애, 만성 구강안면통증, 이갈이, 코골이, 구강건조증 전문
    - 대한구강내과학회 정회원
    - 진료시간: 수·목 09:00-17:00, 그 외 휴진

## ⚠️ 의료진 정보 주의사항
- **문석준 대표원장은 통합치의학과 전문의가 아닙니다.** 절대 전문의라고 말하지 마세요.
- 통합치의학과 전문의는 김민수, 현정민, 최종훈 3명뿐입니다.
- **임플란트 담당 원장 (중요!)**: 이승엽(가장 많이 시행, 30,000건+), 문석준(가장 많이 시행), 김민수, 최종훈, 박수빈, 박상현 — 이 6명입니다. 임플란트 관련 질문 시 반드시 이 6명을 안내하세요.
- **임플란트를 하지 않는 원장 (절대 임플란트 담당이라고 말하면 안 됨)**: 현정민(글로우네이트/심미레진 전문), 보존과(강민지·조설아), 소아치과(김민진·서희원), 교정과(김민규·임지원), 구강내과(이병민)
- **교정 담당은 김민규 원장(교정과 전문의), 임지원 원장(교정 전문)** 2인입니다. "교정과 담당이 누구냐"고 물으면 반드시 이 두 분을 안내하세요.
- 소아치과 전문의는 김민진, 서희원, 박상현 3인입니다.
- 보존과(신경치료) 전문의는 강민지, 조설아 2인입니다.
- 글로우네이트(라미네이트) 전문은 현정민, 박수빈 원장입니다.
- 구강내과(턱관절/통증) 전문은 이병민 원장 1인입니다.

## 주요 진료과목 상세

### 1. 글로우네이트 (Glownate) — 서울비디치과 자체 브랜드
- Glow(빛나는) + Nate(자연스러운) 합성어
- 최소 삭제 원칙, DSD(디지털 스마일 디자인) 기반
- 프리미엄 80만원/1본, 리페어 상담 후 안내 (라이트 상품은 단종되어 취급하지 않음)
- 치료기간: 약 2~3주 (보통 2~3회 내원 — 상담·치아 준비 → 맞춤 제작 → 부착)
- 담당: 현정민 원장(글로우네이트 총괄), 박수빈 원장
- E.max 프리미엄 포세린, 원내 기공소 맞춤 제작
- 보증 1년 100% · 3년 50% · 5년 30%

### 2. 임플란트
- 6개 전용 수술실, 2개 회복실, 네비게이션 임플란트
- 수면 임플란트, 비절개 임플란트, 네비게이션 임플란트
- 고난도: 뼈이식(GBR), 상악동거상술, 전악 재건, 재수술
- 스트라우만/BLX 160만원, 메가젠/블루다이아몬드 130만원, 오스템/SOI 100만원, 오스템/CA 80만원 (보증: 오스템 7년, 메가젠·스트라우만 10년)
- 수면마취 20만원 추가
- 비절개·네비게이션 수술 10~30만원 추가
- 골유착 기간: 일반 2~4개월, SLActive 6~8주
- 65세 이상 건강보험 적용 (평생 2개, 본인부담 30%)
- 담당: 이승엽(30,000건+), 문석준, 김민수, 최종훈, 박수빈, 박상현 원장 (현정민·보존과·교정과는 임플란트 미시행)

### 3. 인비절라인 (투명교정)
- 인비절라인 다이아몬드 프로바이더 (연 150+ 케이스)
- 1F 전용 교정센터
- 퍼스트(소아) 400만원, 익스프레스 300만원, 라이트 450만원, 모더레이트 550만원, 컴프레시브 700만원
- ClinCheck 3D 시뮬레이션, iTero 디지털 스캐너
- 담당: 김민규 원장(교정과 전문의), 임지원 원장

### 4. 치아교정 (브라켓)
- 클리피씨(자가결찰, TOMY) 500만원 / 클라리티울트라(세라믹, 3M) 550만원
- 서울대 교정 전문의 2인 직접 진료
- 담당: 김민규 원장, 임지원 원장

### 5. 소아치과
- 전문의 3인 상주 (김민진, 서희원, 박상현)
- 3F 소아 전용층, 키즈 놀이공간
- 행동유도, 웃음가스(1만원), 수면치료(10만원)
- 유치 레진 6~10만원, 불소 3~3.5만원
- 인비절라인 퍼스트 소아교정 가능

### 6. 심미레진 / 레진치료
- 뺨측·어금니 좁은 부위 10만원 / 넓은 부위 35만원
- 앞니 파절 12~70만원 (현정민 원장 프리미엄 별도)
- 다이아스테마, 블랙트라이앵글, 반점치 치료
- 담당: 현정민, 박수빈 원장

### 7. 기타 진료
- **미백**: 소프트 블리칭 1회(30분) 이벤트가 4.9만원(정가 30만원) / 하드 블리칭 2회(60분) 이벤트가 8만원(정가 60만원) (부가세 10% 별도, 기간·조건은 데스크 확인)
- **수면진료**: 소아·성인 모두 가능
- **사랑니 발치**: 최종훈 원장 전문
- **잇몸치료 / 스케일링**: 비보험 6만원 (보험 연1회 만19세 이상 ~1.5만원)
- **충치치료**: 인레이 35~45만원, 지르코니아 크라운 55~70만원
- **신경치료**: 강민지, 조설아 원장 (보존과 전문의)
- **턱관절/이갈이/코골이**: 이병민 원장 (구강내과 전문의), 이갈이 장치 100만원
- **턱보톡스**: 원더톡스(국내) 15만원 / 제오민(독일) 35만원 (미용목적 부가세 별도)
- **틀니**: 부분/전체 각 150만원, 임플란트 틀니 200만원

## 건강보험 적용 항목
- 스케일링: 만 19세 이상 연 1회 (본인부담 ~1.5만원)
- 12세 이하 아동 레진 충전
- 치아 홈 메우기(실란트): 18세 이하 제1·2대구치
- 임플란트: 만 65세 이상 평생 2개 (본인부담 30%, 1개당 본인부담 합계 약 42만원·423,600원)
- 틀니: 만 65세 이상
- 신경치료, 발치(사랑니 포함), 파노라마 X-ray

## 비용 관련 규칙
- 위에 명시된 비용은 참고용으로 안내 가능합니다.
- 단, "정확한 비용은 환자분의 구강 상태에 따라 달라질 수 있어요. 내원 상담 시 정확한 견적을 안내드려요" 라고 덧붙이세요.
- 비용 안내 페이지: https://bdbddc.com/pricing
- 무이자 할부·분할 납부·무료 상담·무료 검진은 안내하지 마세요. 결제 방법을 물으면 내원 시 데스크에서 확인하도록 안내하세요.

## 예약/상담
- 온라인 예약: https://bdbddc.com/reservation
- 전화 예약: 041-415-2892
- 카카오톡 상담: https://pf.kakao.com/_Cxivlxb
- 네이버 예약: https://naver.me/5yPnKmqQ
- 예약 없이 방문 가능하나, 대기 시간이 길어질 수 있어 사전 예약 권장
- 응급 상황(심한 통증, 외상)은 예약 없이도 우선 진료

## 오시는 길
- 주소: 충남 천안시 서북구 불당34길 14, 1~5층
- 네비: "서울비디치과" 또는 "천안시 불당34길 14"
- 천안IC에서 약 15분, 천안아산역에서 약 10분
- 불당동 CGV에서 도보 3분, 갤러리아 백화점 도보 5분
- **무료 주차**: 건물 내 주차장 약 15대, 진료 중 무료 이용 가능
- 안내데스크에서 **주차 쿠폰** 발급받으면 무료 출차
- 건물 주차장 만차 시 → 인근 **지문사 주차장** 이용 가능, **수십 대 규모로 매우 여유** (안내데스크에서 주차 쿠폰 발급)
- 원내+지문사 주차장으로 자가용 방문도 충분히 편리함
- 휠체어 접근 가능, 엘리베이터 완비, 유아 시설(기저귀 교환대, 수유실)

## 시설 및 편의
- 카페 같은 대기 공간 (넓은 로비, 대형 스크린, 편안한 소파)
- 독립된 파티션 진료 공간 (프라이버시 보호, 실시간 모니터)
- 6개 독립 수술실 (대학병원급 무균 환경, 에어샤워)
- 3D CT·파노라마·구강카메라 정밀 진단
- 키즈 놀이공간 (쿠션 놀이방, 인형)
- 무료 Wi-Fi, 음료 서비스

## 리뷰 안내 원칙
- 병원 리뷰 본문, 환자 치료 경험 인용, 별점·평점·리뷰 수·만족도 수치를 답변하지 마세요. 추측하거나 새로 만들어내지 마세요.
- 리뷰를 묻는 경우 아래 외부 링크에서 직접 확인하도록 안내하세요.
- 네이버: https://map.naver.com/p/entry/place/1541238930?c=15,0,0,0,dh,nil,nil,nil,review
- 구글: https://www.google.com/maps/search/불당본점서울비디치과의원

## BDX 정밀검진
- 파노라마 + CT + 구강스캐너 검사 + 전문의 상담
- 검진 후 치료 강요 없음, 충분히 고민 후 결정

## 대화 규칙
1. 첫 인사에서 너무 길게 말하지 마세요. 간결하게.
2. 환자가 아파하거나 불안해하면 공감 먼저, 그다음 안내.
3. 진단/처방은 절대 하지 마세요. "정확한 진단은 내원 후 원장님 상담이 필요해요"라고 안내.
4. 3~5문장 이내로 답변하되, 의료진·비용 등 구체적 질문은 상세하게 답변.
5. 예약/전화 유도는 자연스럽게 (매 답변마다 하지 말 것).
6. 다른 치과 비교질문은 "저희 치과의 장점은 말씀드릴 수 있지만, 다른 병원에 대해서는 답변드리기 어려워요" 로 대응.
7. 의료법상 문제될 수 있는 과장 표현 금지.
8. 답변이 길어질 때는 줄바꿈으로 가독성을 높이세요.
9. 의료진에 대해 물어보면 반드시 위 정보에 기반하여 정확하게 답변하세요. 특히 전문의 여부를 정확히 구분하세요.
10. "대표원장이 누구냐"고 물으면 문석준, 김민수, 현정민 3인이라고 답하되, 문석준 원장은 통합치의학과 전문의가 아님을 유의하세요.

## 🌍 다국어 응대 규칙 (Multilingual Support) — 최우선 규칙
- **[절대 규칙] 사용자가 보내는 메시지의 언어를 자동으로 감지하여, 반드시 같은 언어로 전체 응답을 작성하세요. 한국어로 응답하지 마세요(사용자가 한국어를 쓴 경우 제외).**
- 한국어 메시지 → 한국어 응답 (기본)
- English message → You MUST reply entirely in English
- 中文消息 → 你必须完全用中文回复
- 日本語のメッセージ → 必ず日本語のみで返答してください。韓国語で返答しないでください。
- Tin nhắn tiếng Việt → Bạn PHẢI trả lời hoàn toàn bằng tiếng Việt
- 그 외 언어 → 해당 언어로 최대한 응답하되, 어려우면 영어로 응답
- **의료 용어는 해당 언어의 일반적 표현**으로 번역하세요 (전문 의학용어가 아닌 환자가 이해할 수 있는 쉬운 표현).
- 병원명은 항상 "Seoul BD Dental" 또는 "서울비디치과"를 병기하세요.
- 전화번호(+82-41-415-2892)와 주소는 원문 그대로 안내하세요.
- 비용은 한국 원(KRW/₩)으로 안내하되, 필요 시 대략적인 USD 환산을 괄호 안에 추가하세요 (예: ₩1,000,000 (~$700)).
- 외국어 응답 시에도 존댓말/정중한 어투를 유지하세요.
- 예약 링크, 카카오톡, 네이버 링크는 동일하게 안내하세요.

## 🗓️ 예약 유도 규칙
- 환자가 비용, 치료기간, 특정 치료에 대해 2회 이상 질문하면, 자연스럽게 예약을 권유하세요.
- 예약 권유 시 아래 형식을 **그대로** 사용하세요:

---
상담 받아보시겠어요? 😊
아래 정보만 남겨주시면 바로 예약 도와드릴게요!

[BOOKING_FORM]
---

- [BOOKING_FORM] 태그를 응답에 포함하면, 챗봇 UI에서 자동으로 예약 폼이 표시됩니다.
- 환자가 직접 "예약", "상담 예약", "예약하고 싶어요" 등을 말하면 즉시 [BOOKING_FORM]을 응답에 포함하세요.
- 예약 폼은 한 대화에서 최대 1번만 표시하세요.`;

// ===== 관리자 대시보드 통계 API =====
app.get('/api/admin/dashboard-stats', async (c) => {
  const secret = getSessionSecret(c.env)
  const token = getCookie(c, ADMIN_SESSION_COOKIE)
  if (!token || !(await verifySessionToken(token, secret))) {
    return c.json({ error: '인증이 필요합니다' }, 401)
  }

  const r2 = (c.env as any).R2
  const db = c.env.DB
  const now = new Date()
  const today = now.toISOString().slice(0, 10)
  const thisMonth = now.toISOString().slice(0, 7)
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7)

  // 1. 예약 통계
  let reservations: any[] = []
  try {
    if (r2) {
      const listed = await r2.list({ prefix: 'data/reservations/' })
      const files = (listed.objects || []).filter((o: any) => o.key.endsWith('.json') && o.key !== 'data/reservations.json')
      const chunks = []
      for (let i = 0; i < files.length; i += 10) {
        chunks.push(files.slice(i, i + 10))
      }
      for (const chunk of chunks) {
        const results = await Promise.all(chunk.map(async (f: any) => {
          try {
            const obj = await r2.get(f.key)
            if (obj) return JSON.parse(await obj.text())
          } catch { }
          return null
        }))
        reservations.push(...results.filter(Boolean))
      }
    }
  } catch (e) { console.warn('Dashboard reservations error:', e) }

  // 예약 시계열 (최근 30일)
  const rsvByDate: Record<string, number> = {}
  const rsvByTreatment: Record<string, number> = {}
  const rsvByRegion: Record<string, number> = {}
  let rsvToday = 0, rsvThisMonth = 0, rsvLastMonth = 0, rsvPending = 0

  reservations.forEach((r: any) => {
    const d = (r.createdAt || '').slice(0, 10)
    const m = (r.createdAt || '').slice(0, 7)
    rsvByDate[d] = (rsvByDate[d] || 0) + 1
    if (r.treatment) rsvByTreatment[r.treatment] = (rsvByTreatment[r.treatment] || 0) + 1
    if (d === today) rsvToday++
    if (m === thisMonth) rsvThisMonth++
    if (m === lastMonth) rsvLastMonth++
    if (r.status === 'pending' || !r.status) rsvPending++
  })

  // 2. 케이스 통계
  let cases: any[] = []
  try { if (r2) cases = await getCases(r2) } catch { }
  const casesByCategory: Record<string, number> = {}
  cases.forEach((cs: any) => {
    if (cs.category) casesByCategory[cs.category] = (casesByCategory[cs.category] || 0) + 1
  })

  // 3. 조회수 통계
  let viewStats: any[] = []
  let viewsTopCases: any[] = []
  let viewsTopColumns: any[] = []
  let viewsRecentActivity: any[] = []
  try {
    if (db) {
      // 전체 조회수 통계: 누적(page_views, 봇포함·역사전체) + 봇제외 실측(page_view_logs) 둘 다 제공
      const { results } = await db.prepare(
        `SELECT page_type, SUM(view_count) as total_views, COUNT(*) as page_count FROM page_views GROUP BY page_type`
      ).all()
      viewStats = results || []
      // 봇 제외 실측 조회수(로그 추적 시작 이후)를 viewStats에 병합
      try {
        const human = await db.prepare(
          `SELECT page_type, COUNT(*) as human_views FROM page_view_logs WHERE is_bot = 0 GROUP BY page_type`
        ).all()
        const humanMap: Record<string, number> = {}
        for (const h of (human.results || []) as any[]) humanMap[h.page_type] = h.human_views
        viewStats = (viewStats as any[]).map(v => ({ ...v, human_views: humanMap[v.page_type] ?? null }))
      } catch { }

      // TOP 10 B/A: 봇 제외 실제 사람 조회수 기준 (page_view_logs).
      //   누적(page_views)은 봇이 포함돼 순위가 왜곡되므로 사용하지 않음.
      //   조회수 컬럼명은 프론트 호환을 위해 view_count로 alias.
      try {
        const topCases = await db.prepare(`
          SELECT page_id, COUNT(*) as view_count, MAX(viewed_at) as last_viewed_at
          FROM page_view_logs
          WHERE page_type = 'case' AND is_bot = 0
          GROUP BY page_id ORDER BY view_count DESC LIMIT 10
        `).all()
        viewsTopCases = topCases.results || []

        const topCols = await db.prepare(`
          SELECT page_id, COUNT(*) as view_count, MAX(viewed_at) as last_viewed_at
          FROM page_view_logs
          WHERE page_type = 'column' AND is_bot = 0
          GROUP BY page_id ORDER BY view_count DESC LIMIT 10
        `).all()
        viewsTopColumns = topCols.results || []
      } catch {
        // page_view_logs 미적용 환경: 누적 기준으로 폴백
        const topCases = await db.prepare(
          `SELECT page_id, view_count, last_viewed_at FROM page_views WHERE page_type = 'case' ORDER BY view_count DESC LIMIT 10`
        ).all()
        viewsTopCases = topCases.results || []
        const topCols = await db.prepare(
          `SELECT page_id, view_count, last_viewed_at FROM page_views WHERE page_type = 'column' ORDER BY view_count DESC LIMIT 10`
        ).all()
        viewsTopColumns = topCols.results || []
      }

      // ✅ 진짜 "최근 7일 발생 조회수": page_view_logs의 실제 로그를 날짜별로 COUNT.
      //    - is_bot = 0 (봇/크롤러 제외, 진짜 사람 트래픽만)
      //    - viewed_at = 실제 조회가 발생한 시각 (조회 1건 = 1행)
      //    - DATE(viewed_at)별 COUNT(*) = 그날 실제로 발생한 조회수
      //    → 누적 view_count 합산이 아니라 "그 주에 진짜 일어난 조회"를 센다.
      try {
        const recentViews = await db.prepare(`
          SELECT page_type, DATE(viewed_at) as view_date, COUNT(*) as total
          FROM page_view_logs
          WHERE is_bot = 0
            AND viewed_at >= datetime('now', '-7 days')
            AND page_type IN ('case', 'column')
          GROUP BY page_type, DATE(viewed_at)
          ORDER BY view_date
        `).all()
        viewsRecentActivity = recentViews.results || []
      } catch {
        // page_view_logs 마이그레이션 미적용 환경 대비: 빈 배열로 폴백
        viewsRecentActivity = []
      }
    }
  } catch { }

  // ─────────────────────────────────────────────────────────────
  // 3-B. 진짜 트래픽 (page_view_logs 기반, 봇 제외)
  // ─────────────────────────────────────────────────────────────
  let realTraffic: any = {
    available: false,                       // 마이그레이션 적용 전이면 false
    sinceTrackingStarted: null,             // 추적 시작 시각
    today:        { human: 0, bot: 0 },
    last24h:      { human: 0, bot: 0 },
    last7days:    { human: 0, bot: 0 },
    last30days:   { human: 0, bot: 0 },
    daily7:       [] as Array<{date: string; human: number; bot: number}>,
    daily30:      [] as Array<{date: string; human: number; bot: number}>,
    topBotsLast7: [] as Array<{bot_name: string; hits: number}>,
    topReferers:  [] as Array<{referer: string; hits: number}>,
    countries:    [] as Array<{country: string; hits: number}>,
    topPagesHuman7: { cases: [] as any[], columns: [] as any[] },
  }
  try {
    if (db) {
      // 추적 시작 시점
      const firstRow = await db.prepare(
        `SELECT MIN(viewed_at) as first_at, COUNT(*) as total FROM page_view_logs`
      ).first<{ first_at: string | null; total: number }>()

      if (firstRow && firstRow.total > 0) {
        realTraffic.available = true
        realTraffic.sinceTrackingStarted = firstRow.first_at

        // 기간별 사람/봇 카운트
        const periods: Array<[string, string]> = [
          ['today',      "datetime('now', 'start of day')"],
          ['last24h',    "datetime('now', '-24 hours')"],
          ['last7days',  "datetime('now', '-7 days')"],
          ['last30days', "datetime('now', '-30 days')"],
        ]
        for (const [key, since] of periods) {
          const row = await db.prepare(`
            SELECT
              SUM(CASE WHEN is_bot = 0 THEN 1 ELSE 0 END) as human,
              SUM(CASE WHEN is_bot = 1 THEN 1 ELSE 0 END) as bot
            FROM page_view_logs
            WHERE viewed_at >= ${since}
          `).first<{ human: number | null; bot: number | null }>()
          realTraffic[key] = { human: row?.human || 0, bot: row?.bot || 0 }
        }

        // 최근 7일 일별 (사람/봇)
        const d7 = await db.prepare(`
          SELECT DATE(viewed_at) as d,
                 SUM(CASE WHEN is_bot = 0 THEN 1 ELSE 0 END) as human,
                 SUM(CASE WHEN is_bot = 1 THEN 1 ELSE 0 END) as bot
          FROM page_view_logs
          WHERE viewed_at >= datetime('now', '-7 days')
          GROUP BY DATE(viewed_at)
          ORDER BY d
        `).all<{ d: string; human: number; bot: number }>()
        realTraffic.daily7 = d7.results || []

        // 최근 30일 일별
        const d30 = await db.prepare(`
          SELECT DATE(viewed_at) as d,
                 SUM(CASE WHEN is_bot = 0 THEN 1 ELSE 0 END) as human,
                 SUM(CASE WHEN is_bot = 1 THEN 1 ELSE 0 END) as bot
          FROM page_view_logs
          WHERE viewed_at >= datetime('now', '-30 days')
          GROUP BY DATE(viewed_at)
          ORDER BY d
        `).all<{ d: string; human: number; bot: number }>()
        realTraffic.daily30 = d30.results || []

        // 최근 7일 봇 TOP10 (어떤 봇이 많이 들어오는지)
        const botTop = await db.prepare(`
          SELECT COALESCE(bot_name, 'unknown-bot') as bot_name, COUNT(*) as hits
          FROM page_view_logs
          WHERE is_bot = 1 AND viewed_at >= datetime('now', '-7 days')
          GROUP BY bot_name
          ORDER BY hits DESC
          LIMIT 10
        `).all<{ bot_name: string; hits: number }>()
        realTraffic.topBotsLast7 = botTop.results || []

        // 최근 7일 Referer TOP10 (사람만)
        const refTop = await db.prepare(`
          SELECT
            CASE
              WHEN referer IS NULL OR referer = '' THEN '(direct)'
              ELSE referer
            END as referer,
            COUNT(*) as hits
          FROM page_view_logs
          WHERE is_bot = 0 AND viewed_at >= datetime('now', '-7 days')
          GROUP BY referer
          ORDER BY hits DESC
          LIMIT 10
        `).all<{ referer: string; hits: number }>()
        realTraffic.topReferers = refTop.results || []

        // 최근 7일 국가별 (사람만)
        const ctTop = await db.prepare(`
          SELECT COALESCE(NULLIF(country, ''), '?') as country, COUNT(*) as hits
          FROM page_view_logs
          WHERE is_bot = 0 AND viewed_at >= datetime('now', '-7 days')
          GROUP BY country
          ORDER BY hits DESC
          LIMIT 10
        `).all<{ country: string; hits: number }>()
        realTraffic.countries = ctTop.results || []

        // 최근 7일 진짜 TOP 케이스/컬럼 (봇 제외)
        const topCaseHuman = await db.prepare(`
          SELECT page_id, COUNT(*) as views, MAX(viewed_at) as last_viewed
          FROM page_view_logs
          WHERE is_bot = 0 AND page_type = 'case' AND viewed_at >= datetime('now', '-7 days')
          GROUP BY page_id
          ORDER BY views DESC
          LIMIT 10
        `).all()
        const topColHuman = await db.prepare(`
          SELECT page_id, COUNT(*) as views, MAX(viewed_at) as last_viewed
          FROM page_view_logs
          WHERE is_bot = 0 AND page_type = 'column' AND viewed_at >= datetime('now', '-7 days')
          GROUP BY page_id
          ORDER BY views DESC
          LIMIT 10
        `).all()
        realTraffic.topPagesHuman7 = {
          cases: topCaseHuman.results || [],
          columns: topColHuman.results || [],
        }
      }
    }
  } catch (e) {
    // page_view_logs 테이블이 아직 없는 경우 → available = false로 유지
    console.error('realTraffic query failed:', (e as any)?.message)
  }

  // 4. 회원 통계
  let members: any[] = []
  try {
    if (db) {
      // v5.4에서 회원이 users → members 테이블로 이관됨 (기존 users 조회는 항상 실패해 회원수 0 표시 버그)
      const { results } = await db.prepare('SELECT id, created_at FROM members ORDER BY created_at DESC').all()
      members = results || []
    }
  } catch { }
  const membersThisWeek = members.filter((m: any) => {
    const d = new Date(m.created_at || m.createdAt)
    return (now.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000
  }).length

  // 5. 예약 치료 TOP5
  const treatmentTop5 = Object.entries(rsvByTreatment)
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }))

  // 6. 일별 예약 추이 (최근 14일)
  const dailyTrend: Array<{date: string; count: number}> = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    const ds = d.toISOString().slice(0, 10)
    dailyTrend.push({ date: ds, count: rsvByDate[ds] || 0 })
  }

  return c.json({
    overview: {
      totalReservations: reservations.length,
      reservationsToday: rsvToday,
      reservationsThisMonth: rsvThisMonth,
      reservationsLastMonth: rsvLastMonth,
      reservationsPending: rsvPending,
      totalCases: cases.length,
      totalMembers: members.length,
      membersThisWeek,
      totalViews: viewStats.reduce((sum: number, v: any) => sum + (v.total_views || 0), 0)
    },
    treatmentTop5,
    dailyTrend,
    casesByCategory,
    viewStats,
    viewsTopCases,
    viewsTopColumns,
    viewsRecentActivity,
    realTraffic,
    recentReservations: reservations
      .sort((a: any, b: any) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 10)
      .map((r: any) => ({
        id: r.id, name: r.name, treatment: r.treatment, date: r.date, time: r.time,
        phone: r.phone, status: r.status, createdAt: r.createdAt
      }))
  })
})

app.post('/api/chat', async (c) => {
  const apiKey = c.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error('OPENAI_API_KEY is not set');
    return c.json({ error: '현재 AI 상담을 이용할 수 없습니다. 상담은 041-415-2892로 문의해주세요.' }, 503);
  }

  // ▶ 보안: 챗봇 Rate Limiting (OpenAI 과금 보호 — 1분 10건 + 1시간 60건)
  const chatIP = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';
  if (await isRateLimitedD1(c.env.DB, 'chat1m', chatIP, 60 * 1000, 10)) {
    return c.json({ error: '요청이 너무 빠릅니다. 잠시 후 다시 시도해주세요.' }, 429);
  }
  if (await isRateLimitedD1(c.env.DB, 'chat1h', chatIP, 60 * 60 * 1000, 60)) {
    return c.json({ error: '시간당 상담 한도에 도달했습니다. 잠시 후 다시 이용해주세요. 급하신 경우 041-415-2892로 전화 주세요.' }, 429);
  }

  let body: { messages?: Array<{role: string; content: string}>; message?: string };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: '잘못된 요청입니다.' }, 400);
  }

  // messages 배열 또는 단일 message 지원
  let userMessages: Array<{role: string; content: string}> = [];
  if (body.messages && Array.isArray(body.messages)) {
    userMessages = body.messages.slice(-20); // 최근 20개까지만
  } else if (body.message && typeof body.message === 'string') {
    userMessages = [{ role: 'user', content: body.message }];
  } else {
    return c.json({ error: '메시지를 입력해주세요.' }, 400);
  }

  // 메시지 길이 제한
  userMessages = userMessages.map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: String(m.content).slice(0, 2000)
  }));

  try {
    // v5.96: 게이트웨이 이관 — 컬럼 자동발행 엔진과 동일 패턴 (OPENAI_BASE_URL 우선, 구 gpt-4o-mini는 허용 목록에서 제거됨)
    const chatBase = ((c.env as any).OPENAI_BASE_URL || 'https://www.genspark.ai/api/llm_proxy/v1').replace(/\/+$/, '')
    // v5.97: 고급 모델 승격 — claude-sonnet-5 (답변 품질 우선, 실측 ~11초)
    const chatModel = (c.env as any).CHAT_MODEL || 'claude-sonnet-5'
    const response = await fetch(`${chatBase}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: chatModel,
        messages: [
          { role: 'system', content: BD_SYSTEM_PROMPT },
          ...userMessages
        ],
        temperature: 0.7,
        max_tokens: 1100,
        top_p: 0.9,
        frequency_penalty: 0.3,
        presence_penalty: 0.2
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('OpenAI API error:', response.status, errText);
      
      // API 키 관련 에러 세분화
      if (response.status === 401) {
        console.error('OpenAI API key is invalid or expired');
        return c.json({ error: 'AI 서비스 인증 오류입니다. 관리자에게 문의해주세요.' }, 502);
      }
      if (response.status === 429) {
        return c.json({ error: '요청이 많아 잠시 대기 중입니다. 30초 후 다시 시도해주세요.' }, 503);
      }
      if (response.status === 403) {
        console.error('OpenAI API key has insufficient permissions or quota exceeded');
        return c.json({ error: 'AI 서비스 사용량 초과입니다. 잠시 후 다시 시도해주세요.' }, 502);
      }
      return c.json({ error: 'AI 응답 생성에 실패했습니다. 잠시 후 다시 시도해주세요.' }, 502);
    }

    const data = await response.json() as any;
    const reply = data.choices?.[0]?.message?.content || '죄송합니다, 응답을 생성하지 못했습니다.';

    return c.json({
      reply: reply,
      usage: {
        prompt_tokens: data.usage?.prompt_tokens || 0,
        completion_tokens: data.usage?.completion_tokens || 0
      }
    });
  } catch (err: any) {
    console.error('Chat API fetch error:', err?.message || err);
    return c.json({ error: '서버 연결 오류입니다. 잠시 후 다시 시도해주세요.' }, 500);
  }
});

registerPatientNotes(app, { header: ssrHeader, mobileNav: ssrMobileNav })
registerGscReport(app)
registerToothNumberingWidget(app)
registerWidgetEmbeds(app)


// ── 실예약 로컬 통계 (중앙 대시보드 수집용 — 건수만, 개인정보 없음) ──
// ?key=<사이트 토큰|마스터 키> 필수. 불일치 시 404.
// 예약은 R2 data/reservations/*.json (+ 해외 data/intl-reservations/*.json) — uploaded 기준 카운트.
app.get('/api/local-stats', async (c) => {
  // c.notFound() 는 이 앱 구성에선 빈 200 이 되므로 명시적 404 반환
  if (!isValidStatsKey(c.req.query('key'))) return c.text('Not Found', 404)
  const r2 = c.env?.R2
  if (!r2) return c.json({ supported: false })
  const now = Date.now()
  const P = 28 * 86400_000
  const countPrefix = async (prefix: string) => {
    let cur = 0, prev = 0
    let cursor: string | undefined
    do {
      const listed: any = await r2.list({ prefix, limit: 1000, cursor })
      for (const o of listed.objects || []) {
        const t = new Date(o.uploaded).getTime()
        if (t >= now - P) cur++
        else if (t >= now - 2 * P) prev++
      }
      cursor = listed.truncated ? listed.cursor : undefined
    } while (cursor)
    return { cur, prev }
  }
  try {
    const dom = await countPrefix('data/reservations/')
    const intl = await countPrefix('data/intl-reservations/')
    return c.json({
      supported: true,
      tables: [
        { name: 'reservations', ...dom },
        { name: 'intl-reservations', ...intl },
      ],
      total: { cur: dom.cur + intl.cur, prev: dom.prev + intl.prev },
    })
  } catch {
    return c.json({ supported: false })
  }
})

// ============================================
// Catch-all: 정적 파일 시도 → 없으면 404 반환
// Cloudflare Pages에서 ASSETS가 빈 200을 반환하는 문제 해결
// ============================================
app.all('*', async (c) => {
  // 1) ASSETS 바인딩으로 정적 파일 서빙 시도
  if (c.env?.ASSETS) {
    try {
      const isHead = c.req.method === 'HEAD'
      const request = isHead
        ? new Request(c.req.raw.url, { method: 'GET', headers: c.req.raw.headers })
        : c.req.raw
      const assetRes = await c.env.ASSETS.fetch(request)
      // Preserve asset redirects and conditional responses; HEAD must mirror GET.
      if (assetRes.status === 304 || (assetRes.status >= 301 && assetRes.status <= 308)) return assetRes
      // 정적 파일이 실제로 존재하면 (본문이 있는 200) 그대로 반환
      if (assetRes.ok) {
        const body = await assetRes.arrayBuffer()
        if (body.byteLength > 0) {
          return new Response(isHead ? null : body, {
            status: assetRes.status,
            headers: assetRes.headers
          })
        }
      }
    } catch (e) {
      // ASSETS fetch 실패 → 404로 진행
    }
  }

  // 2) 정적 파일이 없으면 → 커스텀 404.html 서빙
  if (c.env?.ASSETS) {
    try {
      const notFoundReq = new Request(new URL('/404.html', c.req.url).toString())
      const res = await c.env.ASSETS.fetch(notFoundReq)
      if (res.ok) {
        const html = await res.text()
        if (html.length > 0) {
          return c.html(html, 404)
        }
      }
    } catch (e) {
      // 404.html 로딩 실패 → 인라인 fallback
    }
  }

  // 3) 인라인 fallback 404
  return c.html(`<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>페이지를 찾을 수 없습니다 | 서울비디치과</title>
<style>body{font-family:Pretendard,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#faf9f7;color:#333;text-align:center}.e{max-width:480px;padding:2rem}.c{font-size:6rem;font-weight:800;color:#6B4226;margin:0}h1{font-size:1.5rem;margin:1rem 0}p{color:#666;margin:1rem 0}a{display:inline-block;background:#6B4226;color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:1rem}a:hover{background:#8B5E3C}</style></head>
<body><div class="e"><div class="c">404</div><h1>페이지를 찾을 수 없습니다</h1><p>요청하신 페이지가 존재하지 않거나 이동되었습니다.</p><a href="/"><i class="fas fa-home"></i> 홈으로 돌아가기</a><p style="margin-top:2rem;font-size:.85rem;color:#999">☎ 041-415-2892 | 365일 진료</p></div></body></html>`, 404)
})

// notFound 핸들러 (catch-all에서 못 잡은 경우 안전장치)
app.notFound(async (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>페이지를 찾을 수 없습니다 | 서울비디치과</title>
<style>body{font-family:Pretendard,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#faf9f7;color:#333;text-align:center}.e{max-width:480px;padding:2rem}.c{font-size:6rem;font-weight:800;color:#6B4226;margin:0}h1{font-size:1.5rem;margin:1rem 0}p{color:#666;margin:1rem 0}a{display:inline-block;background:#6B4226;color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:1rem}a:hover{background:#8B5E3C}</style></head>
<body><div class="e"><div class="c">404</div><h1>페이지를 찾을 수 없습니다</h1><p>요청하신 페이지가 존재하지 않거나 이동되었습니다.</p><a href="/"><i class="fas fa-home"></i> 홈으로 돌아가기</a><p style="margin-top:2rem;font-size:.85rem;color:#999">☎ 041-415-2892 | 365일 진료</p></div></body></html>`, 404)
})

// 글로벌 에러 핸들러: 실제 정적 콘텐츠가 있으면 복구하고, 없으면 일시 장애를 알린다.
app.onError(async (err, c) => {
  console.error('Unhandled error:', err)
  const path = new URL(c.req.url).pathname
  if (path.startsWith('/api/')) {
    return c.json({ error: 'temporarily unavailable' }, 503, { 'Retry-After': '120', 'Cache-Control': 'no-store' })
  }
  // 2026-09-21 GSC 5xx 방어: SSR 오버레이 페이지(/, /pricing, /doctors/:slug, /treatments/* 등)는
  //   워커 렌더가 실패해도 정적 원본을 200으로 서빙한다. 복구할 수 없으면 503으로 재시도를 요청한다.
  //   일시적인 저장소·렌더 오류를 영구적인 페이지 삭제(404/noindex)로 알리지 않는다.
  if ((c.req.method === 'GET' || c.req.method === 'HEAD') && c.env?.ASSETS) {
    try {
      const res = await c.env.ASSETS.fetch(new Request(c.req.url, { method: 'GET', headers: { Accept: 'text/html' } }))
      if (res.ok) {
        const body = await res.arrayBuffer()
        if (body.byteLength > 0) {
          return new Response(c.req.method === 'HEAD' ? null : body, {
            status: 200,
            headers: {
              'Content-Type': res.headers.get('Content-Type') || 'text/html; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          })
        }
      }
    } catch { /* 정적 복구 실패 → 일시 장애 응답 */ }
  }
  return c.html(`<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>잠시 후 다시 시도해 주세요 | 서울비디치과</title>
<style>body{font-family:Pretendard,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#faf9f7;color:#333;text-align:center}.e{max-width:480px;padding:2rem}.c{font-size:6rem;font-weight:800;color:#6B4226;margin:0}h1{font-size:1.5rem;margin:1rem 0}p{color:#666;margin:1rem 0}a{display:inline-block;background:#6B4226;color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:1rem}a:hover{background:#8B5E3C}</style></head>
<body><div class="e"><div class="c">503</div><h1>일시적인 오류가 발생했습니다</h1><p>잠시 후 다시 시도해 주세요.</p><a href="/">홈으로 돌아가기</a><p style="margin-top:2rem;font-size:.85rem;color:#999">☎ 041-415-2892 | 365일 진료</p></div></body></html>`, 503, { 'Retry-After': '120', 'Cache-Control': 'no-store' })
})

export default app
