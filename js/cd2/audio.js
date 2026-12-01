/* 충치 디펜스 2 — 소리(WebAudio 합성, 파일 없음). 기본은 꺼짐. */
let AC = null, master = null, muted = true, bgm = null, step = 0, lastAt = {};

function ctx() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createDynamicsCompressor(); master.threshold.value = -16; master.ratio.value = 6;
      const g = AC.createGain(); g.gain.value = 0.9; master.connect(g).connect(AC.destination);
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
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur, vol = 0.06, delay = 0, cutoff = 2200, type = 'lowpass') {
  if (muted) return; const c = ctx(); if (!c) return;
  const t0 = c.currentTime + delay, len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const g = c.createGain(); g.gain.value = vol;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = cutoff;
  src.connect(f).connect(g).connect(master); src.start(t0);
}
const SFX = {
  click: () => tone(620, 0.05, 'triangle', 0.06),
  build: () => { tone(392, 0.1, 'triangle', 0.12); tone(523, 0.12, 'triangle', 0.12, 0.07); tone(784, 0.2, 'sine', 0.08, 0.14); },
  upgrade: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'triangle', 0.11, i * 0.06)); },
  sell: () => { tone(880, 0.07, 'triangle', 0.08); tone(660, 0.1, 'triangle', 0.08, 0.06); },
  melee: () => noise(0.07, 0.03, 0, 3800, 'bandpass'),
  snipe: () => tone(1500, 0.09, 'sawtooth', 0.04, 0, 420),
  nova: () => { noise(0.35, 0.06, 0, 1400); tone(190, 0.32, 'sine', 0.09, 0, 80); },
  kill: () => tone(620 + Math.random() * 380, 0.07, 'square', 0.035, 0, 260),
  coin: () => { tone(1320, 0.06, 'triangle', 0.06); tone(1760, 0.1, 'triangle', 0.05, 0.05); },
  leak: () => { tone(130, 0.3, 'sawtooth', 0.14, 0, 55); noise(0.2, 0.09); },
  wave: () => { tone(196, 0.22, 'triangle', 0.1); tone(294, 0.3, 'triangle', 0.1, 0.12); },
  clearWave: () => { tone(659, 0.1, 'triangle', 0.09); tone(988, 0.2, 'triangle', 0.09, 0.09); },
  boss: () => { tone(82, 0.9, 'sawtooth', 0.13, 0, 41); tone(82, 0.9, 'sawtooth', 0.13, 0.9, 41); noise(1.2, 0.05, 0, 500); },
  bossDown: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.1)); noise(0.6, 0.05, 0, 5000, 'highpass'); },
  brush: () => { noise(1.6, 0.08, 0, 5200, 'bandpass'); tone(660, 0.6, 'sine', 0.07, 0, 1500); tone(880, 0.8, 'sine', 0.06, 0.2, 1900); },
  acid: () => tone(320, 0.25, 'sawtooth', 0.06, 0, 110),
  win: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, i * 0.12)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'sine', 0.12, i * 0.22)); }
};
export function sfx(name, gap = 0.04) {
  if (muted || !SFX[name]) return;
  const now = performance.now() / 1000;
  if (lastAt[name] && now - lastAt[name] < gap) return;      // 같은 소리가 한 프레임에 겹쳐 울리지 않게
  lastAt[name] = now; SFX[name]();
}
// 느린 단조 아르페지오
const NOTES = [146.8, 174.6, 220, 261.6, 220, 174.6, 130.8, 164.8, 196, 246.9, 196, 164.8];
function startBgm() {
  stopBgm(); if (muted) return;
  bgm = setInterval(() => {
    if (muted || document.hidden) return;
    const n = NOTES[step % NOTES.length];
    tone(n, 1.1, 'sine', 0.04); tone(n * 2, 0.5, 'triangle', 0.018, 0.04);
    if (step % 6 === 0) tone(n / 2, 2.4, 'sine', 0.05);
    step++;
  }, 560);
}
function stopBgm() { if (bgm) { clearInterval(bgm); bgm = null; } }
export function setMuted(m) { muted = m; if (!m) { ctx(); startBgm(); sfx('click'); } else stopBgm(); }
export function isMuted() { return muted; }
