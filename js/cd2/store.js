/* ============================================================
 * 충치 디펜스 2 — 저장 · 점수 API · 분석 이벤트
 * 옛 게임(js/cavity-defense/cd-app.js)과 같은 키·형식·이벤트 이름을 쓴다.
 * ============================================================ */

// ---------- 저장(옛 키 그대로: 해금·최고점·닉네임이 이어진다) ----------
// 구조: { clear1, clear2, clear3: true, best1, best2, best3: number, nick: string }
const SAVE_KEY = 'cd_save_v1';
export function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; }
}
export function save(patch) {
  const s = Object.assign(loadSave(), patch);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* 저장 불가(사파리 비공개 등) */ }
  return s;
}
export const isUnlocked = (sv, stageId) => stageId === 1 || sv['clear' + (stageId - 1)] === true;

// ---------- 새 게임 전용 설정(옛 저장과 섞지 않는다) ----------
const PREF_KEY = 'cd2_prefs';
export function loadPrefs() { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; } }
export function savePrefs(patch) { const p = Object.assign(loadPrefs(), patch); try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) { /* 무시 */ } return p; }

// ---------- 분석(GA4) — 이름·파라미터는 옛 게임과 같다 ----------
export function track(name, params) {
  try { if (typeof gtag === 'function') gtag('event', name, Object.assign({ game: 'cavity_defense' }, params || {})); } catch (e) { /* 무시 */ }
}
window.cdTrack = track;

// ---------- 점수 API ----------
export async function fetchBoard() {
  const res = await fetch('/api/cavity-defense/leaderboard');
  return res.json();           // { week, total_players, scores: [{ id, nickname, score, stage, wave, cleared, rank_name, created_at }] }
}
export async function submitScore({ nickname, score, stage, wave, cleared, rank_name }) {
  const res = await fetch('/api/cavity-defense/score', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, score, stage, wave, cleared, rank_name })
  });
  return res.json();           // { success, id, rank, total_players, top_percent, week }
}

export const escapeHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
