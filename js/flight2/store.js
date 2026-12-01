/* ============================================================
 * 치석 플라이트 2 — 저장 · 점수 API · 분석 이벤트 · 공유
 * 점수 API(/api/flight/result)와 분석 이벤트 이름('chistone_flight')은 옛 게임과 같다.
 * 옛 게임은 localStorage 를 쓰지 않았다 — 여기 키는 새로 만든 것.
 * ============================================================ */
const SAVE_KEY = 'fl2_save';     // { best, bestGrade, plays, howto }
const PREF_KEY = 'fl2_prefs';    // { sound, quality }
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 불가(비공개 창 등) */ } return v; };
export const loadSave = () => read(SAVE_KEY);
export const save = (patch) => write(SAVE_KEY, Object.assign(read(SAVE_KEY), patch));
export const loadPrefs = () => read(PREF_KEY);
export const savePrefs = (patch) => write(PREF_KEY, Object.assign(read(PREF_KEY), patch));

// ---------- 분석: 옛 게임과 같은 함수·이름·시점 ----------
const GAME = 'chistone_flight';
const A = () => window.bdAnalytics;
export const track = {
  start() { const a = A(); if (a && a.trackGameStart) a.trackGameStart(GAME); },
  restart(lastScore) { const a = A(); if (a && a.trackGameRestart) a.trackGameRestart(GAME, lastScore); },
  over(score, grade, sec, extra) { const a = A(); if (a && a.trackGameOver) a.trackGameOver(GAME, score, grade, sec, extra); },
  share(method, score, grade) { const a = A(); if (a && a.trackGameShare) a.trackGameShare(GAME, method, { score, grade }); }
};

// ---------- 점수 저장(옛 요청·응답 형식 그대로) ----------
// 보냄: { score: number, grade: string } → 받음: { success, total_players, avg_score, rank, top_percent }
export async function postResult(score, grade) {
  const res = await fetch('/api/flight/result', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ score, grade })
  });
  return res.json();
}

// ---------- 공유 ----------
const URL0 = 'https://bdbddc.com/flight';
const KAKAO_KEY = 'c5e7b6f82aaa722b63b2fb6e42cec872';
const num = (n) => (n || 0).toLocaleString('ko-KR');
// 돌려주는 값: 'kakao' | 'share' | 'copied' | 'none'
export async function shareKakao(r) {
  const text = `나는 ${num(r.score)}점 ${r.grade}!\n너는 몇 점이야?\n#치석플라이트 #서울비디치과`;
  try {
    if (window.Kakao) {
      if (!window.Kakao.isInitialized()) window.Kakao.init(KAKAO_KEY);
      track.share('kakao', r.score, r.grade);
      window.Kakao.Share.sendDefault({
        objectType: 'feed',
        content: {
          title: `${num(r.score)}점 — ${r.grade}`,
          description: '치석 플라이트에서 내 치아 등급은? 너는 몇 점?',
          imageUrl: 'https://bdbddc.com/images/og-checkup.jpg',
          link: { mobileWebUrl: URL0, webUrl: URL0 }
        },
        buttons: [{ title: '나도 도전하기', link: { mobileWebUrl: URL0, webUrl: URL0 } }]
      });
      return 'kakao';
    }
  } catch (e) { /* 아래 방법으로 넘어간다 */ }
  return fallbackShare(`치석 플라이트 ${num(r.score)}점!`, text);
}
export async function shareLink(r) {
  track.share('link_copy', r.score, r.grade);
  return fallbackShare('치석 플라이트!', `치석 플라이트 ${num(r.score)}점! ${r.grade}\n너는 몇 점?`);
}
async function fallbackShare(title, text) {
  try {
    if (navigator.share) { await navigator.share({ title, text, url: URL0 }); return 'share'; }
  } catch (e) { if (e && e.name === 'AbortError') return 'none'; }
  try {
    if (navigator.clipboard) { await navigator.clipboard.writeText(text + '\n' + URL0); return 'copied'; }
  } catch (e) { /* 무시 */ }
  return 'none';
}
