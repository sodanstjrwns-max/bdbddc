/* 치석 플라이트 2 — 소리(WebAudio 합성, 파일 없음). 기본은 꺼짐. */
let AC = null, master = null, muted = true, lastAt = {}, bgmTimer = null, step = 0;

function ctx() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createDynamicsCompressor(); master.threshold.value = -18; master.ratio.value = 6;
      const g = AC.createGain(); g.gain.value = 0.85; master.connect(g).connect(AC.destination);
    } catch (e) { AC = null; }
  }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(freq, dur, type = 'sine', vol = 0.1, delay = 0, slide = 0) {
  if (muted) return; const c = ctx(); if (!c) return;
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur, vol = 0.06, delay = 0, cutoff = 2200, type = 'lowpass', sweep = 0) {
  if (muted) return; const c = ctx(); if (!c) return;
  const t0 = c.currentTime + delay, len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = vol;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(cutoff, t0);
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t0 + dur);
  src.connect(f).connect(g).connect(master); src.start(t0);
}
const SFX = {
  click: () => tone(620, 0.05, 'triangle', 0.06),
  go: () => { noise(0.7, 0.07, 0, 400, 'bandpass', 3800); tone(196, 0.5, 'sawtooth', 0.05, 0, 587); },
  shot: () => tone(1250, 0.06, 'square', 0.014, 0, 520),
  hit: () => tone(380 + Math.random() * 120, 0.04, 'triangle', 0.03),
  kill: () => { tone(540 + Math.random() * 300, 0.09, 'square', 0.04, 0, 180); noise(0.12, 0.04, 0, 2600); },
  big: () => { noise(0.4, 0.09, 0, 900); tone(140, 0.35, 'sawtooth', 0.09, 0, 50); },
  near: () => { tone(880, 0.07, 'triangle', 0.06); tone(1320, 0.12, 'triangle', 0.05, 0.05); },
  mult: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.12, 'triangle', 0.08, i * 0.05)); },
  hurt: () => { tone(150, 0.32, 'sawtooth', 0.15, 0, 50); noise(0.25, 0.1); },
  item: () => { [784, 1047, 1319].forEach((f, i) => tone(f, 0.14, 'triangle', 0.09, i * 0.06)); },
  heal: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'sine', 0.09, i * 0.07)); },
  wipe: () => { noise(0.6, 0.08, 0, 6000, 'bandpass', 600); tone(1400, 0.5, 'sine', 0.06, 0, 300); },
  pulse: () => { noise(0.8, 0.12, 0, 300, 'lowpass', 5000); tone(90, 0.7, 'sine', 0.2, 0, 40); tone(660, 0.5, 'triangle', 0.06, 0.02, 1800); },
  ready: () => { tone(988, 0.08, 'triangle', 0.06); tone(1319, 0.16, 'triangle', 0.06, 0.08); },
  warn: () => { for (let i = 0; i < 3; i++) { tone(330, 0.22, 'square', 0.06, i * 0.42); tone(247, 0.22, 'square', 0.06, i * 0.42 + 0.2); } },
  boss: () => { tone(70, 1.2, 'sawtooth', 0.14, 0, 38); noise(1.2, 0.06, 0, 500); },
  bossHit: () => tone(210 + Math.random() * 60, 0.05, 'square', 0.03),
  bossDown: () => { noise(1.4, 0.14, 0, 3000, 'lowpass', 200); [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, 0.5 + i * 0.1)); },
  sector: () => { [392, 587, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, i * 0.12)); },
  over: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'sine', 0.12, i * 0.22)); }
};
export function sfx(name, gap = 0.04) {
  if (muted || !SFX[name]) return;
  const now = performance.now() / 1000;
  if (lastAt[name] && now - lastAt[name] < gap) return;      // 같은 소리가 한 프레임에 겹쳐 울리지 않게
  lastAt[name] = now; SFX[name]();
}
// 낮게 깔리는 박동(비행 중)
const BASS = [73.4, 73.4, 87.3, 73.4, 65.4, 65.4, 98, 82.4];
function tick() {
  if (muted) return;
  const n = BASS[step % BASS.length]; step++;
  tone(n, 0.24, 'triangle', 0.07); if (step % 2 === 0) tone(n * 4, 0.1, 'sine', 0.022, 0.12);
  if (step % 4 === 2) noise(0.05, 0.02, 0, 7000, 'highpass');
}
export function music(on) {
  if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  if (on && !muted) { step = 0; bgmTimer = setInterval(tick, 260); }
}
export function setMuted(m) { muted = m; if (m) music(false); else ctx(); }
export const isMuted = () => muted;
