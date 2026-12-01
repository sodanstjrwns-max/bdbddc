// 소리: 전부 WebAudio 합성, 기본은 꺼짐
export function createAudio() {
  let ctx = null, master = null, musicGain = null, noiseBuf = null, on = false, stage = 0, nextAt = 0, step = 0, danger = false;
  const au = { get on() { return on; } };
  function init() {
    if (ctx) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = .5; musicGain.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  au.set = v => { on = v; if (v) { init(); ctx?.resume(); } if (master) master.gain.setTargetAtTime(v ? .55 : 0, ctx.currentTime, .08); };
  au.suspend = () => { if (ctx && ctx.state === 'running') ctx.suspend(); };
  au.resume = () => { if (ctx && on) ctx.resume(); };
  au.setStage = s => { stage = s; }; au.setDanger = v => { danger = v; };
  function tone(f, dur, { type = 'sine', vol = .2, to = null, at = 0, dest = master, attack = .005 } = {}) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, { vol = .2, f = 1200, to = null, q = 1, type = 'bandpass', at = 0 } = {}) {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  const SFX = {
    swing: () => noise(.16, { vol: .16, f: 700, to: 2600, q: 1.4 }),
    heavy: () => { noise(.3, { vol: .22, f: 400, to: 2400, q: 1.2 }); tone(180, .25, { type: 'triangle', vol: .1, to: 90 }); },
    hit: () => { tone(210, .09, { type: 'square', vol: .12, to: 90 }); noise(.07, { vol: .22, f: 3200, q: .6 }); tone(1320, .12, { vol: .06 }); },
    kill: () => { tone(520, .35, { vol: .12, to: 1560 }); tone(780, .4, { vol: .08, at: .05 }); },
    jump: () => tone(280, .13, { type: 'triangle', vol: .1, to: 520 }),
    land: () => noise(.09, { vol: .12, f: 300, type: 'lowpass' }),
    dodge: () => noise(.22, { vol: .15, f: 1800, to: 500, q: .8 }),
    glide: () => noise(.3, { vol: .08, f: 900, to: 1500, q: .5 }),
    hurt: () => { tone(220, .28, { type: 'sawtooth', vol: .16, to: 70 }); noise(.12, { vol: .16, f: 900 }); },
    down: () => { tone(330, .9, { type: 'triangle', vol: .16, to: 55 }); },
    shard: () => { tone(1175, .22, { vol: .12 }); tone(1568, .35, { vol: .1, at: .07 }); },
    heal: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .3, { vol: .09, at: i * .06 })),
    lantern: () => { tone(660, .9, { vol: .13 }); tone(1320, .7, { vol: .05 }); },
    wrong: () => { tone(196, .4, { type: 'triangle', vol: .13 }); tone(208, .4, { type: 'triangle', vol: .11 }); },
    warn: () => tone(880, .08, { type: 'square', vol: .045 }),
    thud: () => { tone(110, .16, { vol: .2, to: 50 }); noise(.08, { vol: .1, f: 500, type: 'lowpass' }); },
    slam: () => { tone(80, .5, { vol: .32, to: 32 }); noise(.3, { vol: .22, f: 260, type: 'lowpass' }); },
    spit: () => tone(520, .2, { type: 'sawtooth', vol: .06, to: 180 }),
    charge: () => tone(90, .9, { type: 'sawtooth', vol: .1, to: 300 }),
    dash: () => noise(.5, { vol: .26, f: 300, to: 1800, q: .7 }),
    ui: () => tone(660, .06, { vol: .06 }),
    beacon: () => { [146.8, 220, 293.7, 440, 587.3, 880].forEach((f, i) => tone(f, 3.4, { type: i % 2 ? 'triangle' : 'sine', vol: .11, at: i * .16, attack: .5 })); noise(1.6, { vol: .12, f: 500, to: 5000, q: .6 }); },
    stones: () => [196, 247, 294, 392].forEach((f, i) => tone(f, 1.2, { type: 'triangle', vol: .1, at: i * .14, attack: .1 })),
    dawn: () => [196, 293.7, 392, 493.9, 587.3, 784, 987.8].forEach((f, i) => tone(f, 5, { type: i % 2 ? 'sine' : 'triangle', vol: .1, at: i * .22, attack: .8 })),
  };
  au.sfx = name => { if (!on || !ctx || ctx.state !== 'running') return; try { SFX[name]?.(); } catch { /* 소리 실패는 놀이를 막지 않는다 */ } };
  // 배경: 단계가 오를수록 화음이 밝아지고 선율이 붙는다
  const CH = [[110, 164.8, 220], [98, 146.8, 246.9], [130.8, 196, 261.6], [146.8, 220, 293.7]];
  const MEL = [[440, 0, 523.3, 0, 659.3, 0, 587.3, 0], [392, 0, 493.9, 587.3, 0, 0, 493.9, 0], [523.3, 0, 659.3, 0, 784, 0, 659.3, 587.3], [587.3, 0, 440, 0, 587.3, 740, 0, 880]];
  au.tick = () => {
    if (!on || !ctx || ctx.state !== 'running') return;
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + .05;
    while (nextAt < ctx.currentTime + .3) {
      const bar = Math.floor(step / 8) % 4, at = nextAt - ctx.currentTime, s = Math.min(4, stage);
      if (step % 8 === 0) CH[bar].forEach((f, i) => tone(f * (danger ? .5 : 1), 4.4, { type: i ? 'sine' : 'triangle', vol: (.045 + s * .008) * (danger ? 1.5 : 1), at, dest: musicGain, attack: 1.2 }));
      if (danger && step % 2 === 0) tone(55, .22, { type: 'sawtooth', vol: .08, at, dest: musicGain, to: 45 });
      const n = MEL[bar][step % 8]; if (n && s >= 1 && !danger && (s >= 3 || step % 2 === 0)) tone(n * (s >= 3 ? 1 : .5), 1.1, { type: 'triangle', vol: .028 + s * .008, at, dest: musicGain, attack: .02 });
      step++; nextAt += danger ? .28 : .52;
    }
  };
  return au;
}
