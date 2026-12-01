/* ============================================================
 * TOOTH RUN 2 — 저장 · 기록 API · 분석 · 공유
 * 옛 게임(run.html 인라인 스크립트)과 같은 키·형식·이벤트를 쓴다.
 * ============================================================ */
import { parseUnlocks, serializeUnlocks } from './data.js';

// ---------- 해금·최고 기록(옛 키 그대로) : { bestTime, selectedChar } ----------
const KEY = 'toothrun_unlocks';
export function loadUnlocks() { let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { /* 저장 불가 */ } return parseUnlocks(raw); }
export function saveUnlocks(bestTime, selectedChar) { try { localStorage.setItem(KEY, serializeUnlocks(bestTime, selectedChar)); } catch (e) { /* 저장 불가(비공개 창 등) */ } }

// ---------- 새 게임 전용 설정(옛 저장과 섞지 않는다) ----------
const PREF = 'run2_prefs';
export function loadPrefs() { try { return JSON.parse(localStorage.getItem(PREF)) || {}; } catch (e) { return {}; } }
export function savePrefs(patch) { const p = Object.assign(loadPrefs(), patch); try { localStorage.setItem(PREF, JSON.stringify(p)); } catch (e) { /* 무시 */ } return p; }

// ---------- 기록 API : POST /api/run/result { time:number(초, 소수 1자리), grade:string } ----------
// 응답 { success, rank, total_players, top_percent, avg_time }
export async function postResult(time, grade) {
  const res = await fetch('/api/run/result', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ time, grade }) });
  return res.json();
}

// ---------- 분석: 공통 analytics.js 의 bdAnalytics (이름·시점은 옛 게임과 같다) ----------
export const track = {
  start() { try { if (window.bdAnalytics && bdAnalytics.trackGameStart) bdAnalytics.trackGameStart('tooth_run'); } catch (e) { /* 무시 */ } },
  over(time, grade, extra) { try { if (window.bdAnalytics && bdAnalytics.trackGameOver) bdAnalytics.trackGameOver('tooth_run', time, grade, time, extra); } catch (e) { /* 무시 */ } },
  share(method, r) { try { if (window.bdAnalytics && bdAnalytics.trackGameShare) bdAnalytics.trackGameShare('tooth_run', method, { time: r.time, grade: r.grade }); } catch (e) { /* 무시 */ } }
};

// ---------- 공유(문구·주소·카카오 키는 옛 게임과 같다) ----------
const URL_RUN = 'https://bdbddc.com/run';
export function shareKakao(r) {
  try {
    if (window.Kakao) {
      if (!Kakao.isInitialized()) Kakao.init('c5e7b6f82aaa722b63b2fb6e42cec872');
      track.share('kakao', r);
      Kakao.Share.sendDefault({
        objectType: 'feed',
        content: { title: r.emoji + ' TOOTH RUN ' + r.time + '초 생존!', description: '나 ' + r.time + '초 생존했어! 너는 30초 버틸 수 있어? 👀', imageUrl: 'https://bdbddc.com/images/og-checkup.jpg', link: { mobileWebUrl: URL_RUN, webUrl: URL_RUN } },
        buttons: [{ title: '나도 도전하기 🏃', link: { mobileWebUrl: URL_RUN, webUrl: URL_RUN } }]
      });
      return Promise.resolve('kakao');
    }
  } catch (e) { console.log('Kakao share failed:', e); }
  const text = r.emoji + ' TOOTH RUN ' + (r.time || 0) + '초 생존!\n너는 30초 버틸 수 있어? 👀\n#투쓰런 #서울비디치과';
  if (navigator.share) return navigator.share({ title: 'TOOTH RUN', text, url: URL_RUN }).then(() => 'shared', () => 'cancel');
  if (navigator.clipboard) return navigator.clipboard.writeText(text + '\n' + URL_RUN).then(() => 'copied', () => 'fail');
  return Promise.resolve('fail');
}
export function shareLink(r) {
  track.share('link_copy', r);
  const text = r.emoji + ' TOOTH RUN ' + (r.time || 0) + '초 생존!\n너는 30초 버틸 수 있어? 👀\n' + URL_RUN;
  if (navigator.share) return navigator.share({ title: 'TOOTH RUN!', text, url: URL_RUN }).then(() => 'shared', () => 'cancel');
  if (navigator.clipboard) return navigator.clipboard.writeText(text).then(() => 'copied', () => 'fail');
  return Promise.resolve('fail');
}
