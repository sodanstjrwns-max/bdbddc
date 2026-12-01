// 손맛: 입자·검 궤적·바닥 예고 표시·충격파·화면 흔들림
import { T } from './gfx.js';

class Pool {
  constructor(scene, n, additive) {
    this.n = n; this.cursor = 0; this.live = 0;
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.size = new Float32Array(n);
    this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.grav = new Float32Array(n); this.drag = new Float32Array(n); this.s0 = new Float32Array(n); this.a0 = new Float32Array(n);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('aCol', new T.BufferAttribute(this.col, 4).setUsage(T.DynamicDrawUsage));
    g.setAttribute('aSize', new T.BufferAttribute(this.size, 1).setUsage(T.DynamicDrawUsage));
    this.u = { uPx: { value: 600 } };
    this.mesh = new T.Points(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, uniforms: this.u,
      vertexShader: 'attribute vec4 aCol;attribute float aSize;uniform float uPx;varying vec4 vC;void main(){vC=aCol;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aSize*uPx/max(-mv.z,.5);}',
      fragmentShader: additive ? 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(0.,.5,d));gl_FragColor=vec4(vC.rgb*a*a*vC.a,1.);}'
        : 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.15,.5,d));gl_FragColor=vec4(vC.rgb,a*vC.a);}',
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; scene.add(this.mesh);
  }
  spawn(x, y, z, vx, vy, vz, life, size, r, g, b, a = 1, grav = 0, drag = 0) {
    const i = this.cursor; this.cursor = (i + 1) % this.n;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = this.max[i] = life; this.s0[i] = size; this.a0[i] = a; this.grav[i] = grav; this.drag[i] = drag;
    this.col[i * 4] = r; this.col[i * 4 + 1] = g; this.col[i * 4 + 2] = b; this.col[i * 4 + 3] = a; this.size[i] = size;
  }
  update(dt) {
    let live = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      if (this.life[i] <= 0) { this.size[i] = 0; this.col[i * 4 + 3] = 0; continue; }
      live++;
      const k = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i * 3] *= k; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * k - this.grav[i] * dt; this.vel[i * 3 + 2] *= k;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const t = this.life[i] / this.max[i];
      this.col[i * 4 + 3] = this.a0[i] * Math.min(1, t * 2.2); this.size[i] = this.s0[i] * (.35 + .65 * t);
    }
    const a = this.mesh.geometry.attributes;
    if (live || this.live) { a.position.needsUpdate = a.aCol.needsUpdate = a.aSize.needsUpdate = true; }
    this.live = live;
  }
}

export function createFx(scene) {
  const glow = new Pool(scene, 1400, true), dust = new Pool(scene, 300, false);
  const fx = { trauma: 0, reduce: false, glow, dust };
  const rr = () => Math.random() * 2 - 1;
  const COLORS = { gold: [1.6, 1.05, .45], white: [1.6, 1.5, 1.25], violet: [.9, .45, 1.7], coral: [1.8, .55, .3], dark: [.05, .03, .07], dust: [.5, .43, .34], water: [.6, .75, .9] };
  fx.burst = (p, { n = 12, speed = 4, color = 'gold', size = .28, life = .6, grav = 6, up = 1.5, spread = 1, drag = 1.5 } = {}) => {
    const c = COLORS[color] || COLORS.gold;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, e = Math.random(), s = speed * (.35 + .65 * Math.random());
      glow.spawn(p.x + rr() * .2 * spread, p.y + rr() * .2 * spread, p.z + rr() * .2 * spread, Math.cos(a) * s * (1 - e * .5), up + e * s * .8, Math.sin(a) * s * (1 - e * .5), life * (.5 + Math.random() * .7), size * (.5 + Math.random()), c[0], c[1], c[2], 1, grav, drag);
    }
  };
  fx.puff = (p, { n = 5, color = 'dust', size = .7, speed = 1.5, life = .55, alpha = .4 } = {}) => {
    const c = COLORS[color] || COLORS.dust;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; dust.spawn(p.x + rr() * .3, p.y + .1 + Math.random() * .2, p.z + rr() * .3, Math.cos(a) * speed, .5 + Math.random(), Math.sin(a) * speed, life * (.6 + Math.random() * .6), size * (.6 + Math.random() * .7), c[0], c[1], c[2], alpha, -.6, 2.2); }
  };
  fx.rise = (x, y, z, r, color = 'white') => { const c = COLORS[color], a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; glow.spawn(x + Math.cos(a) * d, y, z + Math.sin(a) * d, 0, 5 + Math.random() * 4, 0, 1.6, .16 + Math.random() * .12, c[0], c[1], c[2], .8, -1, 0); };
  fx.ember = (x, y, z, s = 1) => glow.spawn(x + rr() * .7 * s, y, z + rr() * .7 * s, rr() * .7, 2 + Math.random() * 3.5, rr() * .7, 1.2 + Math.random() * 1.6, (.1 + Math.random() * .14) * s, 1.7, .9, .32, 1, -.5, .3);

  // ── 검 궤적
  const TN = 16, tPos = new Float32Array(TN * 2 * 3), tUv = new Float32Array(TN * 2 * 2), tIdx = [];
  for (let i = 0; i < TN; i++) { tUv[i * 4] = i / (TN - 1); tUv[i * 4 + 1] = 0; tUv[i * 4 + 2] = i / (TN - 1); tUv[i * 4 + 3] = 1; if (i < TN - 1) tIdx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(tPos, 3).setUsage(T.DynamicDrawUsage)); tg.setAttribute('uv', new T.BufferAttribute(tUv, 2)); tg.setIndex(tIdx);
  const tU = { uAmt: { value: 0 }, uHeavy: { value: 0 } };
  const trail = new T.Mesh(tg, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: tU,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vUv;uniform float uAmt,uHeavy;void main(){float a=pow(1.-vUv.x,1.7)*smoothstep(0.,.35,vUv.y)*(.35+.65*smoothstep(.55,1.,vUv.y));vec3 c=mix(vec3(1.,.62,.22),vec3(1.,.95,.75),smoothstep(.7,1.,vUv.y)*(1.-vUv.x));gl_FragColor=vec4(c*a*uAmt*(2.2+uHeavy*1.6),1.);}',
  }));
  trail.frustumCulled = false; trail.renderOrder = 7; scene.add(trail);
  const samples = []; let trailOn = 0;
  fx.trailPush = (base, tip, heavy) => { samples.unshift([base.x, base.y, base.z, tip.x, tip.y, tip.z]); if (samples.length > TN) samples.pop(); trailOn = 1; tU.uHeavy.value = heavy ? 1 : 0; };
  fx.trailClear = () => { samples.length = 0; };

  // ── 베기 호: 주인공 둘레로 매끈하게 그려지는 금빛 궤적
  const arcG = new T.RingGeometry(.7, 1, 56, 1).rotateX(-Math.PI / 2);
  const arcU = { uFrom: { value: 0 }, uSweep: { value: 0 }, uDir: { value: 1 }, uAmt: { value: 0 }, uHeavy: { value: 0 } };
  const arc = new T.Mesh(arcG, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: arcU,
    vertexShader: 'varying float vA;varying float vR;void main(){vA=atan(position.x,position.z);vR=(length(position.xz)-.7)/.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying float vA;varying float vR;uniform float uFrom,uSweep,uDir,uAmt,uHeavy;void main(){float d=mod((vA-uFrom)*uDir,6.2832);float t=d/max(uSweep,.001);float on=step(d,uSweep);
      float tail=pow(clamp(t,0.,1.),2.2);float edge=smoothstep(0.,.5,vR)*(1.-smoothstep(.86,1.,vR));float core=smoothstep(.62,.9,vR)*(1.-smoothstep(.92,1.,vR));
      vec3 c=mix(vec3(1.,.55,.16),vec3(1.,.93,.7),core*tail);gl_FragColor=vec4(c*on*tail*(edge*.5+core*1.6)*uAmt*(2.+uHeavy*1.2),1.);}`,
  }));
  arc.frustumCulled = false; arc.renderOrder = 7; arc.visible = false; scene.add(arc);
  let arcHold = 0;
  fx.arc = (x, y, z, yaw, from, sweep, dir, radius, tiltZ, heavy) => { arc.position.set(x, y, z); arc.rotation.set(0, yaw, tiltZ, 'YXZ'); arc.scale.setScalar(radius); arcU.uFrom.value = from; arcU.uSweep.value = sweep; arcU.uDir.value = dir; arcU.uHeavy.value = heavy ? 1 : 0; arcU.uAmt.value = 1; arcHold = .06; arc.visible = sweep > .02; };

  // ── 바닥 예고 표시 (원·직선)
  const teleG = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const teles = [];
  const teleMat = () => new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { uP: { value: 0 }, uCol: { value: new T.Color(1.9, .5, .28) }, uShape: { value: 0 }, uA: { value: 1 }, uAsp: { value: 1 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv;uniform float uP,uShape,uA,uAsp;uniform vec3 uCol;void main(){vec2 q=vUv*2.-1.;float a=0.;
      if(uShape<.5){float r=length(q);a=(1.-smoothstep(.985,1.,r))*smoothstep(.9,.95,r)+step(r,uP)*.32+(1.-smoothstep(0.,.06,abs(r-uP)))*.8*step(r,1.);a*=step(r,1.);}
      else{vec2 e=abs(q);float edge=max(smoothstep(.9,.97,e.x),smoothstep(1.-.08/uAsp,1.-.03/uAsp,e.y));float y=1.-vUv.y;a=edge*.9+step(y,uP)*.3+(1.-smoothstep(0.,.03,abs(y-uP)))*.8;}
      gl_FragColor=vec4(uCol*a*uA,1.);}`,
  });
  for (let i = 0; i < 14; i++) { const m = new T.Mesh(teleG, teleMat()); m.visible = false; m.renderOrder = 4; scene.add(m); teles.push({ m, t: 0, dur: 0, on: false }); }
  // 반환: 표시 핸들. 지형 기울기 위에서도 보이도록 살짝 띄움
  fx.telegraph = (x, y, z, radius, dur, { line = null, color = null } = {}) => {
    const t = teles.find(t => !t.on) || teles[0]; t.on = true; t.t = 0; t.dur = dur; t.m.visible = true;
    t.m.position.set(x, y + .14, z); const u = t.m.material.uniforms; u.uP.value = 0; u.uA.value = 1;
    if (line) { t.m.scale.set(line.w / 2, 1, line.len / 2); t.m.rotation.y = line.yaw; t.m.position.x += Math.sin(line.yaw) * line.len / 2; t.m.position.z += Math.cos(line.yaw) * line.len / 2; u.uShape.value = 1; u.uAsp.value = line.len / line.w; }
    else { t.m.scale.set(radius, 1, radius); t.m.rotation.y = 0; u.uShape.value = 0; }
    u.uCol.value.setRGB(...(color || [1.9, .5, .28]));
    return t;
  };
  fx.cancelTelegraph = t => { if (t) { t.on = false; t.m.visible = false; } };

  // ── 바닥을 훑는 충격파 고리
  const waves = [];
  const waveMat = () => new T.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uA: { value: 1 }, uCol: { value: new T.Color(1.6, .5, 1.9) } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vUv;uniform float uA;uniform vec3 uCol;void main(){float a=pow(1.-vUv.y,2.)*(.55+.45*sin(vUv.x*180.));gl_FragColor=vec4(uCol*a*uA*1.6,1.);}',
  });
  const waveG = new T.CylinderGeometry(1, 1, 1, 72, 1, true);
  for (let i = 0; i < 4; i++) { const m = new T.Mesh(waveG, waveMat()); m.visible = false; m.renderOrder = 5; scene.add(m); waves.push({ m, on: false, r: 0, speed: 0, max: 0, x: 0, y: 0, z: 0 }); }
  fx.wave = (x, y, z, speed, max, color) => { const w = waves.find(w => !w.on) || waves[0]; Object.assign(w, { on: true, r: 1.5, speed, max, x, y, z, hit: false }); w.m.visible = true; w.m.material.uniforms.uCol.value.setRGB(...(color || [1.6, .5, 1.9])); return w; };
  fx.waves = waves;

  fx.shake = a => { fx.trauma = Math.min(1, fx.trauma + a * (fx.reduce ? .25 : 1)); };
  const off = new T.Vector3();
  fx.shakeOffset = time => { const s = fx.trauma * fx.trauma * .55; return off.set(Math.sin(time * 71) * s, Math.sin(time * 93 + 2) * s, Math.sin(time * 57 + 4) * s * .5); };
  fx.setPixelScale = px => { glow.u.uPx.value = px; dust.u.uPx.value = px; };

  fx.update = (dt, rdt) => {
    glow.update(dt); dust.update(dt);
    fx.trauma = Math.max(0, fx.trauma - rdt * 1.8);
    if (arcHold > 0) arcHold -= dt; else { arcU.uAmt.value = Math.max(0, arcU.uAmt.value - dt * 7); if (arcU.uAmt.value <= 0) arc.visible = false; }
    trailOn = Math.max(0, trailOn - dt * 5.5); tU.uAmt.value = trailOn;
    trail.visible = samples.length > 1 && trailOn > .01;
    if (trail.visible) {
      for (let i = 0; i < TN; i++) { const s = samples[Math.min(i, samples.length - 1)]; tPos.set(s, i * 6); }
      tg.attributes.position.needsUpdate = true;
    }
    if (trailOn <= 0 && samples.length) samples.length = 0;
    for (const t of teles) if (t.on) {
      t.t += dt; const u = t.m.material.uniforms; u.uP.value = Math.min(1, t.t / t.dur);
      if (t.t > t.dur) { u.uA.value = Math.max(0, 1 - (t.t - t.dur) * 5) * 2.2; if (t.t > t.dur + .2) { t.on = false; t.m.visible = false; } }
      else u.uA.value = .75 + .25 * Math.sin(t.t * 16);
    }
    for (const w of waves) if (w.on) {
      w.r += w.speed * dt; w.m.position.set(w.x, w.y + .55, w.z); w.m.scale.set(w.r, 1.1, w.r);
      w.m.material.uniforms.uA.value = Math.min(1, (w.max - w.r) / 4);
      if (w.r >= w.max) { w.on = false; w.m.visible = false; }
    }
  };
  return fx;
}
