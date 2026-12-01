/* ============================================================
 * TOOTH RUN 2 — 소리(WebAudio 합성, 파일 없음). 기본 꺼짐.
 * ============================================================ */
let ctx = null, master = null, muted = true, noiseBuf = null;
function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  try {
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; return false; }
  return true;
}
export const isMuted = () => muted;
export function setMuted(m) { muted = !!m; if (!muted && ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {}); }
export function suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }
export function resume() { if (ctx && !muted && ctx.state === 'suspended') ctx.resume().catch(() => {}); }

function tone(f0, f1, dur, type = 'sine', vol = 0.3, at = 0) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
}
function noise(dur, f0, f1, vol = 0.25, at = 0, q = 1) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.03);
}
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
let shardStep = 0, shardAt = 0;
export function sfx(name, p) {
  if (muted || !ensure()) return;
  if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); }
  try {
    switch (name) {
      case 'click': tone(660, 880, 0.07, 'triangle', 0.16); break;
      case 'jump': tone(300, 620, 0.16, 'triangle', 0.26); break;
      case 'jump2': tone(460, 980, 0.18, 'triangle', 0.26); tone(920, 1500, 0.12, 'sine', 0.1, 0.04); break;
      case 'land': tone(150, 60, 0.12, 'sine', 0.3); noise(0.08, 900, 200, 0.1); break;
      case 'slide': noise(0.32, 2400, 500, 0.2, 0, 0.8); break;
      case 'lane': noise(0.1, 1400, 2600, 0.1, 0, 1.4); break;
      case 'bump': tone(140, 110, 0.07, 'square', 0.08); break;
      case 'shard': {
        const now = ctx.currentTime; shardStep = now - shardAt < 0.5 ? Math.min(SCALE.length - 1, shardStep + 1) : 0; shardAt = now;
        tone(SCALE[shardStep], SCALE[shardStep], 0.14, 'sine', 0.17); tone(SCALE[shardStep] * 2, SCALE[shardStep] * 2, 0.09, 'sine', 0.06, 0.01); break;
      }
      case 'item': [0, 4, 7, 12].forEach((s, i) => tone(440 * Math.pow(2, s / 12), 440 * Math.pow(2, s / 12), 0.22, 'triangle', 0.2, i * 0.06)); break;
      case 'near': noise(0.2, 600, 3600, 0.16, 0, 2); tone(1320, 1760, 0.1, 'sine', 0.09, 0.05); break;
      case 'hit': tone(190, 45, 0.34, 'sawtooth', 0.34); noise(0.22, 1600, 180, 0.32); break;
      case 'shieldBreak': tone(880, 220, 0.3, 'triangle', 0.24); noise(0.18, 3000, 800, 0.16); break;
      case 'section': [0, 7, 12].forEach((s, i) => tone(196 * Math.pow(2, s / 12), 196 * Math.pow(2, s / 12), 0.7, 'triangle', 0.14, i * 0.09)); break;
      case 'count': tone(520, 520, 0.09, 'square', 0.1); break;
      case 'go': tone(520, 1040, 0.22, 'square', 0.12); break;
      case 'over': [0, -3, -7, -12].forEach((s, i) => tone(392 * Math.pow(2, s / 12), 392 * Math.pow(2, s / 12), 0.3, 'triangle', 0.2, i * 0.14)); break;
      case 'unlock': [0, 4, 7, 12, 16].forEach((s, i) => tone(523.25 * Math.pow(2, s / 12), 523.25 * Math.pow(2, s / 12), 0.3, 'triangle', 0.2, i * 0.08)); break;
    }
  } catch (e) { /* 소리 실패는 무시 */ }
}
