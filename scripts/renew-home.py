#!/usr/bin/env python3
"""리뉴얼 홈 이식 (2026-11). 시안(demo/bdbddc-renewal)의 본문을 운영 홈 틀(head·헤더·푸터·추적 코드)에 끼운다.
사용: python3 scripts/renew-home.py <시안 폴더>   → index.html, css/home-renew.css, js/home-renew.js 를 다시 쓴다.
운영 홈의 head(제목·설명·JSON-LD)와 헤더·푸터·모바일 메뉴는 그대로 둔다."""
import re, sys, os, subprocess, html as H
demo = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(p, encoding='utf8').read()
mock, css, js = rd(demo + '/index.html'), rd(demo + '/bd.css'), rd(demo + '/bd.js')
live = subprocess.check_output(['git', 'show', 'main:index.html'], cwd=root).decode('utf8')  # 항상 운영 원본에서 시작

# ── 본문 ──
main = mock[mock.index('<main id="main">') + len('<main id="main">'):mock.index('</main>')]
intro = re.search(r'<div class="intro".*?</div></div>', mock, re.S).group(0)
cur = '<div class="cur" aria-hidden="true"><i></i><b></b></div>'
body = '<!-- BD-RENEW-HOME -->\n' + intro + '\n' + cur + '\n' + main
# 진료 6개는 빌드(scripts/subpage-cards.cjs)가 사진 카드로 끼운다 — 그 자리를 표시하는 aside 를 둔다
body = re.sub(r'<ul class="tx-list">.*?</ul>', '<aside id="home-symptom-checker" class="tx-sym"><p>어떤 진료인지 모르겠다면, 증상으로 찾아보세요.</p><a class="xb btn-line mag" href="/symptom-checker"><span>내 증상으로 진료 찾기</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a></aside>', body, flags=re.S)
body = re.sub(r'<a class="btn btn-line mag" href="https://bdbddc.com/symptom-checker">.*?</a>\s*', '', body, flags=re.S)
body = re.sub(r'<div class="tx-float".*?</div>', '', body, flags=re.S)

def paths(t):
    t = t.replace('https://bdbddc.com/', '/')
    for a, b in [('img/cs/', '/images/renew/cs/'), ('img/hr/', '/images/renew/hr/'), ('img/rm/', '/images/referral-map/'), ('img/dr/', '/images/doctors/'), ('img/fl/', '/images/floors3d/'), ('img/tx/', '/images/subpage-cards/'),
                 ('img/clinic-intro.mp4', '/videos/clinic-intro.mp4'), ('img/doctor-consultation.jpg', '/images/clinic/doctor-consultation.jpg'), ('img/doctor-surgery.jpg', '/images/clinic/doctor-surgery.jpg'),
                 ('img/clinic-interior.jpg', '/images/clinic-interior.jpg'), ('img/logo-168.webp', '/images/renew/logo-bd-full-light.svg?v=3'), ('img/logo-96.webp', '/images/renew/logo-96.webp')]:
        t = t.replace(a, b)
    return re.sub(r'(["\'(])img/([a-z-]+\.webp)', r'\1/images/facility/\2', t)

# ── 운영 스타일과 이름이 겹치는 것만 바꾼다: btn→xb, hero*→xhero*, 상태 표시 mx→bx ──
body = paths(body).replace('class="btn ', 'class="xb ').replace('class="hero"', 'class="xhero"').replace('"hero-', '"xhero-').replace(' hero-', ' xhero-')
css = paths(css)
css = re.sub(r'\.btn(?![\w-])', '.xb', css); css = re.sub(r'\.hero(?=[\w-]*)', '.xhero', css); css = re.sub(r'\.mx(?![\w-])', '.bx', css)
css = css.replace("url('fonts/suit-sub.woff2')", "url('/css/fonts/suit-sub.woff2')")
css += '''
/* 빌드가 끼우는 진료 사진 카드 6장 */
#home-treatment-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(10px,1.6vw,24px);margin:0 0 clamp(28px,4vw,56px)}
#home-treatment-cards .subpage-card{position:relative;border:0;border-radius:var(--r-lg);overflow:hidden;background:var(--night);color:#fff;aspect-ratio:4/5;display:block;isolation:isolate}
#home-treatment-cards .subpage-card>img{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;object-fit:cover;transition:transform 1.4s var(--ease)}
#home-treatment-cards .subpage-card:hover>img{transform:scale(1.07)}
#home-treatment-cards .subpage-card::after{content:"";position:absolute;inset:30% 0 0;z-index:0;background:linear-gradient(180deg,transparent,rgba(16,12,8,.86))}
#home-treatment-cards .subpage-card-copy{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:clamp(14px,2vw,30px);display:grid;gap:6px}
#home-treatment-cards .subpage-card-copy h3{margin:0;color:#fff;font-family:var(--disp);font-weight:800;font-size:clamp(1.15rem,2.6vw,2.4rem);letter-spacing:-.045em;line-height:1.15}
#home-treatment-cards .subpage-card-copy p{margin:0;color:rgba(255,255,255,.8);font-size:clamp(.8rem,1.1vw,1rem);line-height:1.5}
#home-treatment-cards .subpage-card-more{margin-top:8px;color:var(--g-2);font-family:var(--mono);font-size:.68rem;letter-spacing:.06em;justify-content:flex-start}
#home-treatment-cards .subpage-card:hover{box-shadow:0 0 0 3px var(--g)}
@media(min-width:1000px){#home-treatment-cards{grid-template-columns:repeat(3,minmax(0,1fr))}#home-treatment-cards .subpage-card{aspect-ratio:1/1}}
.tx-sym{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 28px;padding:clamp(20px,2.4vw,32px);border:1px solid var(--line-2);border-radius:var(--r-lg);background:var(--bg-2)}
.tx-sym p{font-family:var(--disp);font-weight:800;font-size:clamp(1.1rem,1.8vw,1.5rem);letter-spacing:-.04em}
'''
css += '\n/* 운영 틀 안에서 */\n.header-spacer{display:none}\n#main-content{overflow:clip}\nbody{overflow-x:clip}\n.mobile-bottom-cta{z-index:9800}\n'
js = paths(js)
js = re.sub(r"\.btn(?![\w-])", '.xb', js); js = re.sub(r"\.hero(?=[\w-]*)", '.xhero', js); js = js.replace("'mx'", "'bx'")
js = re.sub(r"\n  menuBtn\.addEventListener[^\n]*", "\n  /* 메뉴는 운영 헤더가 맡는다 */", js)
js = re.sub(r"\n  d\.addEventListener\('keydown', function \(e\) \{ if \(e\.key === 'Escape'\) setDrawer\(false\) \}\)", "", js)
js = re.sub(r"\n  window\.addEventListener\('scroll', onScroll, \{ passive: true \}\); onScroll\(\)", "\n  /* 헤더·진행선은 운영 헤더와 공통 테마(renew.js)가 맡는다 */", js)
assert "menuBtn.addEventListener" not in js and "onScroll, { passive" not in js

# ── 운영 홈 틀에 끼우기 ──
a = live.index('<main id="main-content" role="main">') + len('<main id="main-content" role="main">'); b = live.index('</main>', a)
out = live[:a] + '\n' + body + '\n' + live[b:]
out = out.replace('<span class="sr">천안치과 서울비디치과 — </span>', '<span class="sr">천안치과 서울비디치과 | 서울대 출신 치과의사 14인 협진 — </span>')
# RN-H1-1130: 핵심 문구를 숨기지 않고 h1 안의 작은 윗줄로 보이게 한다(기존 윗줄 문단은 대체)
out = re.sub(r'<p class="eyebrow mono"><i></i>[^<]*</p>(\s*<h1 class="xhero-h" id="heroTitle">)<span class="sr">천안치과 서울비디치과 \| 서울대 출신 치과의사 14인 협진 — </span>', r'\1<span class="xhero-kw"><i></i><span class="pb">천안치과 서울비디치과</span> <b>|</b> <span class="pb">서울대 출신 치과의사 14인 협진</span></span><span class="sr"> — </span>', out, count=1)
boot = "<script>(function(){var d=document.documentElement;try{var q=location.search;if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&q.indexOf('static')<0){d.classList.add('bx');if(q.indexOf('nointro')<0&&!sessionStorage.getItem('bdIntro'))d.classList.add('intro-on');var k=function(){if(!window.__mxReady)d.classList.remove('bx','intro-on')};document.addEventListener('DOMContentLoaded',k);setTimeout(k,9000)}if(matchMedia('(pointer:fine)').matches)d.classList.add('fine')}catch(e){}})()</script>"
hours = re.search(r'<script>window\.__HOURS=.*?</script>', mock).group(0)
head_add = boot + '\n<link rel="preload" as="font" type="font/woff2" href="/css/fonts/suit-sub.woff2" crossorigin>\n<link rel="stylesheet" href="/css/home-renew.css?v=__V__">\n' + hours + '\n'
out = re.sub(r'\s*<link rel="stylesheet" href="/css/immersive\.css[^>]*>', '', out)
# 예전 홈 구역 전용 인라인 스타일은 뺀다 (새 구역과 이름이 겹친다)
out = re.sub(r'<style[^>]*>(?:(?!</style>).)*?\.rm-hero(?:(?!</style>).)*?</style>', '', out, flags=re.S)
i = out.index('</head>'); out = out[:i] + head_add + out[i:]
out = re.sub(r'<script src="/js/immersive\.js[^>]*></script>', '<script src="/js/home-renew.js?v=__V__" defer></script>', out)
out = re.sub(r'\s*<script src="/js/micro\.js[^>]*></script>', '', out)
import hashlib
v = hashlib.md5((css + js).encode()).hexdigest()[:8]
out = out.replace('__V__', v)
# 빌드 계약(test-treatment-navigation): 홈에 재수술로 가는 a.treatment-card 가 정확히 하나 있어야 한다
out = out.replace('<a class="tx-card" href="/treatments/implant-revision">', '<a class="tx-card treatment-card" href="/treatments/implant-revision">', 1)
css += '\n.tx-card.treatment-card:hover{transform:none;box-shadow:none}\n'
open(root + '/index.html', 'w', encoding='utf8').write(out)
open(root + '/css/home-renew.css', 'w', encoding='utf8').write(css)
open(root + '/js/home-renew.js', 'w', encoding='utf8').write(js)

# ── 제목 서체: 홈에 실제로 쓰인 글자만 ──
t = H.unescape(re.sub(r'<script.*?</script>|<style.*?</style>', ' ', body + js, flags=re.S))
chars = set(c for c in t if ord(c) > 32) | set('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,·-–—~:;!?()[]/%+“”‘’"\' ')
os.makedirs(root + '/css/fonts', exist_ok=True)
open('/tmp/bd-suit-chars.txt', 'w', encoding='utf8').write(''.join(sorted(chars)))
subprocess.check_call([sys.executable, '-m', 'fontTools.subset', demo + '/fonts/SUIT-Variable.woff2', '--text-file=/tmp/bd-suit-chars.txt', '--flavor=woff2', '--layout-features=*', '--output-file=' + root + '/css/fonts/suit-sub.woff2'])
print('home written', len(out), 'v', v, 'font', os.path.getsize(root + '/css/fonts/suit-sub.woff2'))
