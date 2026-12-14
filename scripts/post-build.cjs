const fs = require('fs');
const path = require('path');
const cp = require('child_process');

// ============================================================
// 자동 탐색 방식 post-build
// - 루트의 배포 대상 파일/디렉토리를 자동으로 찾아 dist로 복사
// - "새 파일 만들었는데 목록에 안 넣어서 배포 누락" 사고 원천 차단
// ============================================================

// 배포에서 제외할 루트 항목 (이외는 전부 자동 복사)
const EXCLUDE = new Set([
  'node_modules', 'dist', 'src', 'scripts', 'migrations', 'docs', 'public',
  '.git', '.wrangler', '.dev.vars', '.gitignore', '.cloudflare-token',
  'package.json', 'package-lock.json', 'tsconfig.json', 'vite.config.ts',
  'wrangler.jsonc', 'ecosystem.config.cjs', 'README.md',
]);

// 배포 대상 파일 확장자 (루트 파일 중)
const FILE_ALLOW = /\.(html|txt|xml|json|js|ico|png|svg|webmanifest)$|^_redirects$|^_headers$/;

let copiedFiles = 0, copiedDirs = 0;
for (const entry of fs.readdirSync('.', { withFileTypes: true })) {
  const name = entry.name;
  if (EXCLUDE.has(name) || name.startsWith('.')) continue;

  if (entry.isFile()) {
    if (!FILE_ALLOW.test(name)) continue;
    fs.copyFileSync(name, path.join('dist', name));
    copiedFiles++;
  } else if (entry.isDirectory()) {
    cp.execSync(`mkdir -p dist/${name} && cp -r ${name}/. dist/${name}/`);
    copiedDirs++;
  }
}

// public/ 하위는 dist 루트로 병합 (vite publicDir 미사용 항목 포함 안전망)
for (const sub of ['data', 'images', 'videos', 'report', 'js', 'static']) {
  const src = path.join('public', sub);
  if (fs.existsSync(src)) {
    cp.execSync(`mkdir -p dist/${sub} && cp -r ${src}/. dist/${sub}/`);
  }
}

// ============================================================
// ★ v5.67 트래킹 태그 자동 주입 (2026-08-07)
// ------------------------------------------------------------
// 문제: 다국어(/en /jp /cn /vi /th /ru)와 /blog 는 정적 HTML 파일이라
//   src/lib/layout.ts 의 TRACKING_HEAD 를 못 쓴다. 그래서 47개 중
//   GTM 보유 3개 / gtag 3개 / Clarity 1개 / Pixel 1개 뿐이었다.
//   (GA4 관리화면 "태그되지 않음" 의 실제 원인)
// 해법: 파일 47개에 손으로 복붙하지 않는다. 빌드 때 dist 의 모든
//   정적 HTML <head> 에 공통 파셜(scripts/tracking-head.html)을 주입한다.
//   → 앞으로 새 정적 페이지를 추가해도 자동으로 태그가 붙는다.
// 원칙:
//   · 원본 소스 파일은 수정하지 않는다(dist 만 가공).
//   · 블록 단위로 판단한다. 파일 전체를 스킵하지 않는다.
//     (jp/index.html 은 GTM 은 있었으나 Clarity·Pixel 이 없었다.
//      파일 단위 스킵이면 그 반쪽 상태가 그대로 남는다.)
//   · 지문 문자열 유무로 판단하므로 재빌드해도 중복 주입이 없다.
//   · Worker SSR 페이지는 대상이 아니다(이미 TRACKING_HEAD 사용 중).
// ============================================================
const TRACKING_HEAD_PARTIAL = fs.readFileSync(
  path.join(__dirname, 'tracking-head.html'), 'utf8'
);

// 파셜을 <!--BD-BLOCK 이름 지문--> 기준으로 여러 블록으로 자른다.
// 지문이 대상 HTML 에 이미 있으면 그 블록만 건너뛴다.
// → GTM 만 있고 Clarity/Pixel 은 없는 파일도 빠진 것만 정확히 채운다.
const TRACKING_BLOCKS = (function () {
  const out = [];
  const re = /<!--BD-BLOCK\s+(\S+)\s+([^>]*?)-->/g;
  const marks = [];
  let m;
  while ((m = re.exec(TRACKING_HEAD_PARTIAL)) !== null) {
    marks.push({ name: m[1], needle: m[2].trim(), start: m.index, after: m.index + m[0].length });
  }
  for (let i = 0; i < marks.length; i++) {
    const end = i + 1 < marks.length ? marks[i + 1].start : TRACKING_HEAD_PARTIAL.length;
    out.push({
      name: marks[i].name,
      needle: marks[i].needle,
      html: TRACKING_HEAD_PARTIAL.slice(marks[i].after, end).trim()
    });
  }
  return out;
})();

const gaContext = require('./ga-context.cjs');
// 서버 렌더링 쪽(src/lib/layout.ts)에도 같은 꼬리표 코드가 있어야 한다. 어긋나면 빌드를 멈춘다.
if (!fs.readFileSync(path.join(__dirname, '..', 'src/lib/layout.ts'), 'utf8').includes("c.version='20261111'")) {
  throw new Error('src/lib/layout.ts 의 GA 꼬리표 코드가 scripts/ga-context.cjs 와 다릅니다.');
}

function injectTrackingFile(full, stats) {
  let html = fs.readFileSync(full, 'utf8');
  const beforeVersions = html;
  html = html.replace(/((?:src=["'])(?:\.\.\/)*\/?js\/(?:main|analytics)\.js)(?:\?[^"']*)?/g, '$1?v=20261111');
  html = html.replace(/((?:src=["'])\/static\/bd-smart-cta\.js)(?:\?[^"']*)?/g, '$1?v=20261110c');
  html = html.replace(/((?:src=["'])\/static\/chatbot\.js)(?:\?[^"']*)?/g, '$1?v=20260923-consent');
  html = html.replace(/((?:src=["'])\/static\/bd-conversions\.js)(?:\?[^"']*)?/g, '$1?v=20261127a');
  html = gaContext.applyContext(html); // 페이지 유형·진료 분야 꼬리표 (scripts/ga-context.cjs)
  // 내원 환자 개인정보 안내(/privacy-visit) 링크를 한국어 바닥글의 '개인정보 처리방침' 바로 뒤에 붙인다(2026-12-14).
  //  원본 HTML·생성 스크립트 수백 곳을 따로 고치지 않기 위해 dist 에서 한 번에 넣는다. 이미 있으면 건너뛴다.
  html = html.replace(/(<a href="(?:\/privacy|(?:\.\.\/)+privacy\.html)">개인정보 ?처리방침<\/a>)(\s*<span>\|<\/span>| \| )(?!\s*<a href="\/privacy-visit")/g,
    function (all, link, sep) { return link + sep + '<a href="/privacy-visit" style="white-space:nowrap">내원 환자 개인정보 안내</a>' + sep; });
  // 링크가 하나 늘어 좁은 화면에서 글자 중간이 끊기므로, 링크가 들어간 바닥글 줄만 통째로 줄바꿈되게 한다.
  if (html.indexOf('href="/privacy-visit" style="white-space:nowrap"') !== -1) {
    html = html.replace(/<div class="legal-links">/g, '<div class="legal-links" style="flex-wrap:wrap;justify-content:center;row-gap:2px">');
  }
  // gtag/js 직접 로더 제거(2026-11-22): GTM 보다 먼저 도착하면 그 페이지의 page_view 가 나가지 않았다.
  // 원본 HTML·생성 스크립트에 남아 있어도 dist 에서는 항상 지운다. 로더는 GTM 의 Google 태그가 불러온다.
  html = html.replace(/[ \t]*(?:<!-- Google 태그 로더 \(GA4\) -->\s*)?<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-[A-Z0-9]+"><\/script>[ \t]*\r?\n?/g, '');
  if (html !== beforeVersions) fs.writeFileSync(full, html);
  stats.scanned++;

  // <head> 가 없는 조각 파일(리다이렉트 stub 등)은 건너뛴다
  const m = /<head[^>]*>/i.exec(html);
  if (!m) { stats.noHead++; return; }

  // 지문 기준으로 빠진 블록만 골라낸다 (재빌드해도 중복 주입 없음)
  const missing = TRACKING_BLOCKS.filter(function (b) { return html.indexOf(b.needle) === -1; });
  if (missing.length === 0) { stats.complete++; return; }

  const add = '\n<!-- BD-TRACKING-HEAD:START (\uC790\uB3D9 \uC8FC\uC785 \u2014 scripts/tracking-head.html \uC744 \uACE0\uCE60 \uAC83) -->\n'
    + missing.map(function (b) { return b.html; }).join('\n')
    + '\n<!-- BD-TRACKING-HEAD:END -->\n';

  const at = m.index + m[0].length;
  fs.writeFileSync(full, html.slice(0, at) + add + html.slice(at));
  stats.injected++;
  for (const b of missing) stats.blocks[b.name] = (stats.blocks[b.name] || 0) + 1;
}

function injectTracking(dir, stats, recurse) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (recurse !== false) injectTracking(full, stats, recurse);
      continue;
    }
    if (!/\.html$/i.test(e.name)) continue;
    injectTrackingFile(full, stats);
  }
}

// ★ v5.70: 주입 대상을 dist 전체로 확대 (기존: 다국어+blog+루트만)
//   → area/guide/game/treatments 등 "gtag 로더만 있고 config 없는" 반쪽
//     파일 223개가 사각지대였다. 블록 지문도 로더/config 로 분리했으므로
//     빠진 config 만 정확히 채워진다.
//   제외 목록: 방문자 분석 대상이 아닌 내부/유틸 페이지.
//     admin/report — 내부 운영 페이지 (트래킹 노이즈)
//     auth         — 비번 재설정 등 유틸
//     tables       — GSC 404 수정용 리다이렉트 스텁 (즉시 이동)
const INJECT_SKIP = new Set(['admin', 'report', 'auth', 'tables']);
const trkStats = { scanned: 0, injected: 0, complete: 0, noHead: 0, blocks: {} };
for (const e of fs.readdirSync('dist', { withFileTypes: true })) {
  if (!e.isDirectory() || INJECT_SKIP.has(e.name)) continue;
  injectTracking(path.join('dist', e.name), trkStats);
}
// 루트 정적 HTML(index / pricing / blueprint / symptom-checker 등)도 대상.
injectTracking('dist', trkStats, false);
console.log('[tracking-inject]', JSON.stringify(trkStats));

// 주입 제외 폴더(auth 등)에도 원본에 gtag/js 직접 로더가 남아 있다. 같은 순서 문제가 있으므로 지우고,
// dist 어디에도 직접 로더가 없는지 확인한다(2026-11-22, GTM 보다 먼저 도착하면 page_view 누락).
(function stripDirectGtagLoader(dir) {
  const LOADER_RE = /[ \t]*(?:<!-- Google 태그 로더 \(GA4\) -->\s*)?<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-[A-Z0-9]+"><\/script>[ \t]*\r?\n?/g;
  const left = [], oldBiz = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) { walk(full); continue; }
      if (!/\.html$/i.test(e.name)) continue;
      const html = fs.readFileSync(full, 'utf8');
      // 옛·가짜 사업자 정보가 다시 들어오면 빌드 실패(2026-11-23~24).
      // 올바른 값: 228-11-02956 / 불당34길 14, 1~5층 / 우편번호 31156(우체국 기준, 불당동 1841).
      if (/312-29-72180|만남로|메디캠프|비디메디컬|"postalCode"\s*:\s*"(?!31156")\d+"/.test(html)) oldBiz.push(full);
      if (!html.includes('gtag/js?id=')) continue;
      const next = html.replace(LOADER_RE, '');
      if (next !== html) fs.writeFileSync(full, next);
      if (next.includes('gtag/js?id=')) left.push(full);
    }
  })(dir);
  if (left.length) throw new Error('gtag/js 직접 로더가 남은 페이지: ' + left.slice(0, 5).join(', '));
  if (oldBiz.length) throw new Error('옛 사업자 정보(312-29-72180·만남로·틀린 우편번호)가 남은 페이지: ' + oldBiz.slice(0, 5).join(', '));
})('dist');

// _routes.json 패치
// include /* : 모든 요청이 Worker 경유 (seoulbddc.com → bdbddc.com 리디렉트 필요)
// 정적 자산은 exclude로 Worker 오버헤드 없이 직접 서빙
const routes = {
  version: 1,
  include: ['/*'],
  exclude: [
    '/css/*','/js/*','/images/*','/static/*','/data/*','/assets/*',
    '/manifest.json','/sitemap.xml','/sitemap-main.xml','/sitemap-area.xml','/sitemap-encyclopedia.xml',
    '/sitemap-intl.xml',
    '/favicon.ico','/apple-touch-icon.png',
    '/robots.txt','/6f74445f7ec14eccb522a4d3f253128c.txt','/bdbddc2026indexnow.txt',
    '/llms.txt','/llms-full.txt','/sw.js','/videos/*', // '/report/*' 는 2026-11-12 제외 목록에서 뺌 — 내부 보고서라 워커의 관리자 인증을 거쳐야 한다
    '/laminate/frames/frame_0*',
    '/implant/frames/frame_0*',
    '/invisalign/frames/frame_0*',
    // ⚠️ v5.39: '/en/*' 와일드카드 금지!
    // /en/dictionary/* 는 Worker SSR 라우트이므로 exclude 되면 404 가 된다.
    // 정적 파일이 실제로 존재하는 /en/ 경로만 개별 열거한다.
    // (public/_routes.json 과 동일하게 유지할 것)
    // v5.86: EN 전체 미러 139장 — 레거시 implant/invisalign/laminate.html은
    //        삭제됨(Worker 301 필요하므로 exclude 금지)
    '/en','/en/','/en/index.html',
    '/en/pricing.html','/en/directions.html','/en/reservation.html',
    '/en/checkup','/en/checkup.html',
    '/en/flight','/en/flight.html',
    '/en/floor-guide','/en/floor-guide.html',
    '/en/faq','/en/faq.html','/en/faq/*',
    '/en/guide','/en/guide/*',
    '/en/treatments','/en/treatments/*',
    '/en/doctors','/en/doctors/*',
    // ⚠️ '/jp/*' 와일드카드 금지! (v5.39 '/en/*' 과 같은 함정)
    // /jp/column/* 는 Worker SSR 라우트이므로 exclude 되면 404 가 된다.
    // 정적 파일이 실제로 존재하는 /jp/ 경로만 열거한다.
    // (public/_routes.json 과 동일하게 유지할 것)
    '/jp','/jp/','/jp/index.html',
    '/jp/checkup.html','/jp/directions.html','/jp/faq.html','/jp/flight.html',
    '/jp/floor-guide.html','/jp/pricing.html','/jp/reservation.html',
    '/jp/checkup','/jp/directions','/jp/faq','/jp/flight',
    '/jp/floor-guide','/jp/pricing','/jp/pricing/*','/jp/reservation',
    '/jp/treatments','/jp/treatments/*',
    '/jp/doctors','/jp/doctors/*',
    '/jp/faq/*',
    '/jp/guide','/jp/guide/*',
    '/vi/*','/th/*','/ru/*','/cn/*'
  ]
};
fs.writeFileSync('dist/_routes.json', JSON.stringify(routes, null, 2));

// GSC 404 수정용 정적 리다이렉트 페이지
cp.execSync('mkdir -p dist/tables/treatments/treatments');
const redirectHtml = (url) => `<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0;url=${url}"><link rel="canonical" href="https://bdbddc.com${url}"></head><body>Redirecting...</body></html>`;
fs.writeFileSync('dist/tables/treatments/treatments/gum.html', redirectHtml('/pricing'));
fs.writeFileSync('dist/tables/treatments/implant.html', redirectHtml('/pricing'));

// Promote revision consultations in Korean static menus, including without JS.
console.log('[treatment-navigation]', require('./treatment-navigation.cjs').syncBuiltNavigation('dist'), 'pages updated');
console.log('[treatment-reviewer]', require('./treatment-reviewer.cjs').syncTreatmentReviewer('dist'), 'pages updated');
console.log('[treatment-glance]', JSON.stringify(require('./treatment-glance.cjs').syncTreatmentGlance('dist')));
console.log('[page-dates]', JSON.stringify(require('./page-dates.cjs').syncPageDates('dist')));

// SEO release maintenance + blocking validation; report remains behind /admin/* authentication.
cp.execFileSync(process.execPath, ['--max-old-space-size=256', path.join(__dirname, 'seo-release.cjs')], { stdio: 'inherit' });

// Keep the six visible photo cards and search metadata aligned after SEO normalization.
console.log('[subpage-cards]', require('./subpage-cards.cjs').syncAll(path.resolve('dist')), 'files updated');
// Rebuild every localized scroll explanation from the same page profiles.
console.log('[treatment-scroll]', require('./treatment-scroll.cjs').syncAll(path.resolve('dist')));
// Connect originals/excerpts keep their public-library provenance after each rebuild.
console.log('[treatment-connect-video]', require('./treatment-connect-video.cjs').syncAll({destination:path.resolve('dist')}));
cp.execFileSync(process.execPath, [path.join(__dirname, 'check-treatment-scroll.cjs'), 'dist'], { stdio: 'inherit' });
cp.execFileSync(process.execPath, [path.join(__dirname, 'normalize-favicons.mjs'), path.resolve('dist')], { stdio: 'inherit' });
cp.execFileSync(process.execPath, [path.join(__dirname, 'test-subpage-cards.cjs'), path.resolve('dist')], { stdio: 'inherit' });
cp.execFileSync(process.execPath, [path.join(__dirname, 'test-treatment-editorial-images.cjs'), path.resolve('dist')], { stdio: 'inherit' });

// Keep public doctor-column archives crawlable without opening private routes.
cp.execFileSync(process.execPath, [path.join(__dirname, 'check-robots.cjs'), 'dist/robots.txt'], { stdio: 'inherit' });

// Block embedded patient testimonials/ratings before every deployment.
cp.execFileSync(process.execPath, [path.join(__dirname, 'review-display-check.cjs'), 'dist'], { stdio: 'inherit' });

console.log(`post-build done: ${copiedFiles} files + ${copiedDirs} dirs auto-copied, _routes.json patched`);
console.log(
  `tracking inject: scanned ${trkStats.scanned} / injected ${trkStats.injected} / ` +
  `complete ${trkStats.complete} / noHead ${trkStats.noHead} / ` +
  `blocks ${JSON.stringify(trkStats.blocks)}`
);


// ============================================================
// ★ 리뉴얼 테마 층 주입 (2026-11)
// dist 의 모든 HTML <head> 끝에 공통 테마(css/renew.css, js/renew.js)와 서체를 넣는다.
// 원본은 수정하지 않는다. 지문(BD-RENEW)으로 중복 주입을 막는다.
// ============================================================
{
  const crypto = require('crypto');
  const h = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
  const RENEW = '<!-- BD-RENEW -->'
    + '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500&family=DM+Mono:wght@400;500&display=swap" media="print" onload="this.media=\'all\'">'
    + '<link rel="stylesheet" href="/css/renew.css?v=' + h('css/renew.css') + '">'
    + '<script defer fetchpriority="high" src="/js/renew.js?v=' + h('js/renew.js') + '"></script>';
  // RN-PRELOAD-1125: 쪽마다 renew.js 가 끼우는 첫 화면 사진을 미리 받게 한다(목록은 scripts/renew-hero-manifest.mjs 가 만든다. 없으면 건너뜀)
  const HERO = fs.existsSync('scripts/renew-hero-preload.json') ? JSON.parse(fs.readFileSync('scripts/renew-hero-preload.json', 'utf8')) : {};
  // RN-HOLD-1130: js/renew.js 와 같은 규칙을 미리 넣는 사진 틀에도 적용한다 — 휴대폰은 900 판을 고르게(sizes 60vw), 둘째 사진부터는 주소를 보류했다가 페이지가 뜬 뒤 받는다.
  const SZ_OLD = '(max-width:899px) 100vw, 70vw', SZ_NEW = '(max-width:899px) 60vw, 70vw';
  for (const k of Object.keys(HERO)) {
    const r = HERO[k];
    if (r && typeof r.html === 'string') r.html = r.html.split(SZ_OLD).join(SZ_NEW).replace(/<img loading="lazy" src="(\/images\/renew\/hr\/[^"]+)" srcset="([^"]+)"/g, '<img loading="lazy" data-rn-src="$1" data-rn-srcset="$2"');
    for (const o of [r, r && r.preload, r && r.hp]) if (o && typeof o === 'object') for (const f of Object.keys(o)) if (typeof o[f] === 'string' && f !== 'html') o[f] = o[f].split(SZ_OLD).join(SZ_NEW);
  }
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  // RN-BAKE-1125: 같은 목록으로 사진 틀 자체를 HTML 에 넣는다(scripts/renew-hero-bake.cjs). 성공한 쪽은 본문을 가릴 필요가 없다.
  const { bake } = require('./renew-hero-bake.cjs');
  // RN-ALONE-1130: 공통 틀을 쓰지 않는 독립 페이지(외국어·가이드·로그인·택시·3D 둘러보기)에는 전용 테마 층을 붙인다(scripts/renew-alone.cjs)
  const alone = require('./renew-alone.cjs');
  const naver = require('./renew-naver.cjs');
  const drx = require('./renew-doctors.cjs');
  const prx = require('./renew-pricing.cjs');
  const dix = require('./renew-directions.cjs');
  const ALONE_VER = h('css/renew-alone.css');
  let nAlone = 0;
  let baked = 0, bakeFail = [];
  let n = 0, skipped = 0;
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (!/^(admin|report|tables|assets|node_modules)$/.test(e.name)) walk(full); continue; }
      if (!/\.html$/i.test(e.name)) continue;
      let html = fs.readFileSync(full, 'utf8');
      if (html.indexOf('<!-- BD-RENEW -->') === -1 && html.indexOf('site-v5.css') === -1) {
        const al = alone.apply(html, path.relative('dist', full).split(path.sep).join('/'), ALONE_VER);
        if (al) { fs.writeFileSync(full, al); nAlone++; } else skipped++;
        continue;
      }
      if (html.indexOf('<!-- BD-RENEW -->') !== -1) { skipped++; continue; }
      // RN-NAVER-1201: 네이버 예약 바로가기(하단 탭바·머리줄·모바일 메뉴)
      html = naver.apply(html);
      // RN-DRX-1201: 의료진 목록 새 배치(얼굴 띠·큰 사진 카드)
      if (path.relative('dist', full).split(path.sep).join('/') === 'doctors/index.html') html = drx.apply(html, h('css/renew-drx.css'));
      // RN-PRX-1201: 비용 안내 새 배치(표를 첫 화면 아래로, 줄 단위 표)
      if (path.relative('dist', full).split(path.sep).join('/') === 'pricing.html') html = prx.apply(html, h('css/renew-prx.css'));
      // RN-DIX-1201: 오시는 길 새 배치(큰 지도·밤색 주소 카드, 휴대폰은 주소→지도 앱 버튼→지도 순)
      if (path.relative('dist', full).split(path.sep).join('/') === 'directions.html') html = dix.apply(html, h('css/renew-dix.css'));
      const i = html.search(/<\/head>/i);
      if (i === -1) { skipped++; continue; }
      // 진료 페이지(tg 틀)에는 유형 전용 층을 더한다
      // 대표 진료 5쪽은 main 에 tg 클래스가 없고 구역만 tg 틀을 쓴다 -> 표식 클래스를 붙여 같은 층을 적용한다
      if (!/<main[^>]*class="tg[ "]/.test(html) && html.indexOf('class="tg-hero"') !== -1) html = html.replace(/<main\b(?![^>]*\bclass=)/, '<main class="rn-tgm"');
      // 자체 틀(class 가 이미 있는 main) 안에 tg 구역을 품은 페이지(재수술)도 같은 층을 쓴다
      if (!/<main[^>]*class="(?:tg[ "]|rn-tgm)/.test(html) && html.indexOf('class="tg-hero"') !== -1) html = html.replace(/<main\b([^>]*?)\bclass="/, '<main$1class="rn-tgm ');
      const TG = /<main[^>]*class="(?:tg[ "]|rn-tgm)/.test(html) ? '<link rel="stylesheet" href="/css/renew-tg.css?v=' + h('css/renew-tg.css') + '"><script defer src="/js/renew-tg.js?v=' + h('js/renew-tg.js') + '"></script>' : '';
      // 유형 전용 층: 첫 구역의 틀 표식으로 고른다 (css/renew-<유형>.css)
      const RENEW_TYPES = [
        ['ag', /class="ag-hero/], ['areaold', /class="(?:hero-section|ao-hero)/], ['qa', /class="quick-answer/], ['io', /class="io-hero/],
        ['guide', /class="guide-section|class="hub-cat/], ['faq', /class="faq-sub-hero/], ['jj', /class="jj-hero/],
        ['dr', /class="(?:profile-header|doctors-grid)"/], ['dept', /<section class="treatment-page-hero"/], ['misc', /class="(?:page-hero|mission-hero|cr-hero|play-hero|cb-hero|ir-hero)|implant-revision\.css/],
      ];
      let TYPE = '';
      for (const [t, re] of RENEW_TYPES) if (re.test(html) && fs.existsSync('css/renew-' + t + '.css')) TYPE += '<link rel="stylesheet" href="/css/renew-' + t + '.css?v=' + h('css/renew-' + t + '.css') + '">';
      // 서버가 내용을 채우는 허브(백과·사례·공지·비용)는 정적 껍데기라 여기서 서버용 층을 함께 연결한다
      const SSR_SHELLS = /^dist\/(?:encyclopedia\/index|cases\/index|notice\/index|pricing)\.html$/;
      if (SSR_SHELLS.test(full.split(path.sep).join('/'))) TYPE += '<link rel="stylesheet" href="/css/renew-ssr.css?v=' + h('css/renew-ssr.css') + '">';
      // RN-WAIT-1125: renew.js 가 첫 화면에 사진을 끼워 넣는 유형은, 끼우기 전까지 본문을 가려 화면 밀림(CLS)을 없앤다. 스크립트가 꺼져 있으면 표식이 안 붙고, 3초 뒤에는 무조건 보인다.
      // 지역(신형): 진료공간·수술팀 사진 카드는 빌드 때 큰 틀 표식을 붙여 둔다(renew.js 가 나중에 붙이면 밀림이 생기고 본문을 가려야 해서)
      html = html.replace(/<figure class="ai-hero-media">(\s*<img\b[^>]*\bsrc="\/images\/(?:ortho-gallery|implant-gallery)\/)/, '<figure class="ai-hero-media rn-agbig">$1');
      // 새 홈 구성(home-renew.css)을 쓰는 쪽은 첫 화면이 따로 있으므로 사진 틀·미리 받기를 넣지 않는다(영어·일본어 홈이 새 구성으로 바뀜, 목록에는 예전 항목이 남아 있음)
      const hp = html.indexOf('/css/home-renew.css') !== -1 ? null : HERO[path.relative('dist', full).split(path.sep).join('/')];
      let BAKED = false;
      if (hp && hp.html) { const b2 = bake(html, hp); if (b2) { html = b2; BAKED = true; baked++; } else bakeFail.push(path.relative('dist', full)); }
      const DR = BAKED && hp.dr ? "<script>document.documentElement.classList.add('rn-dr')</script>" : '';
      const WAIT = !BAKED && (/class="(?:treatment-page-hero|faq-sub-hero|guide-hero|guide-hub-hero|hero-section|io-hero|profile-header|doctors-grid|col-hero)[ "]|<section class="hero"|id="galleryGrid"/.test(html) || (/class="ag-hero/.test(html) && !/<figure class="ai-hero-media/.test(html))) && !/^dist\/(?:en\/|jp\/)?index\.html$/.test(full.split(path.sep).join('/'))
        ? "<script>document.documentElement.classList.add('rn-wait');setTimeout(function(){document.documentElement.classList.remove('rn-wait')},3000)</script>" : '';
      // 서체: 굵기마다 750KB 통파일 대신 쓰는 글자 조각만 받는 판(같은 Pretendard, 같은 이름)
      const PRE = hp && hp.src ? '<link rel="preload" as="image" fetchpriority="high" href="' + esc(hp.src) + '"' + (hp.srcset ? ' imagesrcset="' + esc(hp.srcset) + '" imagesizes="' + esc(hp.sizes || '100vw') + '"' : '') + '>' : '';
      // RN-AGPRE-1201: 지역×진료의 큰 대표 사진(rn-agbig)은 스타일을 다 받은 뒤에야 받기 시작해 느린 망에서 첫 화면이 늦었다 → 머리에서 미리 받는다
      const agm = html.match(/<figure class="ai-hero-media rn-agbig">\s*<img\b[^>]*\bsrc="(\/images\/[^"]+)"/);
      const AGPRE = agm ? '<link rel="preload" as="image" fetchpriority="high" href="' + esc(agm[1]) + '">' : '';
      let out = html.slice(0, i) + RENEW + PRE + AGPRE + TG + TYPE + DR + WAIT + '\n' + html.slice(i);
      // RN-HOMEVER-1130: 홈 전용 스크립트·언어별 보정 스타일의 ?v= 도 파일 해시로(하루~1년 캐시에 걸리지 않게). 한국어·영어·일본어 홈이 같은 파일을 쓴다.
      out = out.replace(/\/(js\/home-renew\.js|css\/home-renew-(?:en|jp)\.css)(?:\?v=[0-9A-Za-z]+)?(?=["'])/g, (m0, f) => (fs.existsSync(f) ? '/' + f + '?v=' + h(f) : m0));
      out = out.split('/dist/web/static/pretendard.min.css').join('/dist/web/static/pretendard-dynamic-subset.min.css');
      // 서체 스타일은 첫 표시를 막지 않게 뒤에서 붙인다(글자는 기본 서체로 먼저 보이고 곧 바뀐다 — 원래도 swap 이라 동작은 같다)
      out = out.replace(/<link\b(?![^>]*onload)[^>]*pretendard-dynamic-subset\.min\.css[^>]*>/g, '<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" media="print" onload="this.media=\'all\'">');
      fs.writeFileSync(full, out);
      n++;
    }
  };
  walk('dist');
  // RN-SSRVER-1130: 서버가 끼우는 테마 주소(src/index.tsx RENEW_HEAD)의 ?v= 도 파일 해시로 맞춘다.
  // /css/* 는 1년 고정 캐시라 손으로 적은 문자열이면 이후 수정이 서버 생성 페이지에 반영되지 않는다.
  {
    const wf = path.join('dist', '_worker.js');
    let w = fs.readFileSync(wf, 'utf8'), hit = 0;
    for (const f of ['css/renew.css', 'js/renew.js', 'css/renew-ssr.css']) {
      w = w.replace(new RegExp('/' + f.replace(/\./g, '\\.') + '\\?v=[0-9A-Za-z]+', 'g'), () => { hit++; return '/' + f + '?v=' + h(f); });
    }
    if (hit < 3) throw new Error('RN-SSRVER: _worker.js 에서 테마 주소를 찾지 못했습니다 (' + hit + '/3)');
    fs.writeFileSync(wf, w);
  }
  console.log('[renew] hero photo baked into ' + baked + ' html files, fallback to script: ' + bakeFail.length + (bakeFail.length ? ' (' + bakeFail.slice(0, 12).join(', ') + ')' : ''));
  console.log('[renew] theme layer injected into ' + n + ' html files (' + skipped + ' skipped)');
  console.log('[renew] standalone theme layer injected into ' + nAlone + ' html files');
  if (nAlone < 39) throw new Error('RN-ALONE: 독립 페이지 테마가 ' + nAlone + '쪽에만 붙었습니다(39쪽이어야 함)');
}
