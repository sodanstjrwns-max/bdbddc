/* ============================================================
 * 충치 디펜스 2 — 효과: 파티클 · 고리 · 광선 · 탄 · 떠오르는 숫자
 * 전부 풀(pool)로 돌려 쓰고, 프레임마다 새 객체를 만들지 않는다.
 * ============================================================ */
import * as THREE from '../arcade/vendor/three.module.min.js';

const N = 1500;

export class FX {
  constructor(scene) {
    this.scene = scene;
    // ----- 파티클 -----
    this.pos = new Float32Array(N * 3); this.col = new Float32Array(N * 4); this.size = new Float32Array(N);
    this.vel = new Float32Array(N * 3); this.life = new Float32Array(N); this.max = new Float32Array(N);
    this.grav = new Float32Array(N); this.drag = new Float32Array(N); this.base = new Float32Array(N * 4);
    this.cursor = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    this.pMat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 600 } },
      vertexShader: 'attribute float size; attribute vec4 color; varying vec4 vC; uniform float uScale; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*uScale/max(0.1,-mv.z); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec4 vC; void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.12,d)*vC.a; gl_FragColor=vec4(vC.rgb*a,a); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    this.points = new THREE.Points(g, this.pMat);
    this.points.frustumCulled = false; this.points.renderOrder = 10;
    scene.add(this.points);

    // ----- 고리 -----
    this.rings = [];
    const rg = new THREE.RingGeometry(0.86, 1, 64); rg.rotateX(-Math.PI / 2);
    const rgThin = new THREE.RingGeometry(0.965, 1, 64); rgThin.rotateX(-Math.PI / 2);
    this.ringGeo = [rg, rgThin];
    for (let i = 0; i < 30; i++) {
      const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.visible = false; m.renderOrder = 8; scene.add(m);
      this.rings.push({ m, t: 0, dur: 0 });
    }
    // ----- 광선 -----
    this.beams = [];
    const bg = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); bg.rotateX(Math.PI / 2); bg.translate(0, 0, 0.5);
    this.beamGeo = bg;
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.visible = false; m.renderOrder = 9; scene.add(m);
      this.beams.push({ m, t: 0, dur: 0, w: 0.1 });
    }
    // ----- 탄 -----
    this.shots = [];
    const sg = new THREE.SphereGeometry(0.16, 10, 8); this.shotGeo = sg;
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.0, 3.0, 0.6) }));
      m.visible = false; scene.add(m);
      this.shots.push({ m, t: 0, dur: 0, a: new THREE.Vector3(), b: new THREE.Vector3() });
    }
    // ----- 떠오르는 글자(2D 덧그림에서 그린다) -----
    this.texts = [];
    this._c = new THREE.Color();
  }

  setViewport(hPx, fovDeg) { this.pMat.uniforms.uScale.value = hPx / (2 * Math.tan((fovDeg * Math.PI) / 360)); }

  /* 한 알 */
  emit(x, y, z, vx, vy, vz, life, size, r, g, b, grav = 0, drag = 0) {
    const i = this.cursor; this.cursor = (i + 1) % N;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = life; this.max[i] = life; this.size[i] = size;
    this.base[i * 4] = r; this.base[i * 4 + 1] = g; this.base[i * 4 + 2] = b; this.base[i * 4 + 3] = 1;
    this.grav[i] = grav; this.drag[i] = drag;
  }
  /* 사방으로 터지는 묶음. colors: [[r,g,b], …] (1 을 넘기면 번짐에 잡힌다) */
  burst(x, y, z, o) {
    const n = o.count || 10, sp = o.speed || 3, cols = o.colors;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, e = (o.flat ? 0.15 : 1) * (Math.random() * 0.9 + 0.1), s = sp * (0.35 + Math.random() * 0.65);
      const c = cols[(Math.random() * cols.length) | 0];
      this.emit(x + (Math.random() - 0.5) * (o.spread || 0.2), y, z + (Math.random() - 0.5) * (o.spread || 0.2),
        Math.cos(a) * s, (o.up || 0) + e * s * 0.9, Math.sin(a) * s,
        (o.life || 0.6) * (0.6 + Math.random() * 0.6), (o.size || 0.22) * (0.6 + Math.random() * 0.8), c[0], c[1], c[2], o.grav == null ? 7 : o.grav, o.drag == null ? 1.5 : o.drag);
    }
  }
  ring(x, y, z, r0, r1, dur, color, o = {}) {
    let best = this.rings[0];
    for (const r of this.rings) { if (!r.m.visible) { best = r; break; } if (r.t / r.dur > best.t / best.dur) best = r; }
    best.m.visible = true; best.m.geometry = this.ringGeo[o.thin ? 1 : 0];
    best.m.position.set(x, y, z); best.t = 0; best.dur = dur; best.r0 = r0; best.r1 = r1; best.op = o.opacity == null ? 1 : o.opacity;
    best.m.material.color.setRGB(color[0], color[1], color[2]);
    best.m.scale.setScalar(r0); best.m.material.opacity = best.op;
  }
  beam(a, b, width, dur, color) {
    let best = this.beams[0];
    for (const r of this.beams) { if (!r.m.visible) { best = r; break; } }
    best.m.visible = true; best.t = 0; best.dur = dur; best.w = width;
    best.m.position.copy(a); best.m.lookAt(b);
    best.len = a.distanceTo(b); best.m.scale.set(width, width, best.len);
    best.m.material.color.setRGB(color[0], color[1], color[2]); best.m.material.opacity = 1;
  }
  shot(a, b, dur) {
    for (const s of this.shots) if (!s.m.visible) { s.m.visible = true; s.t = 0; s.dur = dur; s.a.copy(a); s.b.copy(b); return; }
  }
  text(x, y, z, str, color, size = 14) {
    if (this.texts.length > 40) this.texts.shift();
    this.texts.push({ x, y, z, str, color, size, t: 0, dur: 0.95 });
  }

  update(dt) {
    const { pos, vel, life, max, col, base, grav, drag } = this;
    for (let i = 0; i < N; i++) {
      if (life[i] <= 0) { if (col[i * 4 + 3] !== 0) col[i * 4 + 3] = 0; continue; }
      life[i] -= dt;
      const k = Math.max(0, 1 - drag[i] * dt), j = i * 3;
      vel[j] *= k; vel[j + 2] *= k; vel[j + 1] = vel[j + 1] * k - grav[i] * dt;
      pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt;
      if (pos[j + 1] < 0.04 && grav[i] > 0) { pos[j + 1] = 0.04; vel[j + 1] *= -0.3; }
      const f = Math.max(0, life[i] / max[i]);
      col[i * 4] = base[i * 4]; col[i * 4 + 1] = base[i * 4 + 1]; col[i * 4 + 2] = base[i * 4 + 2];
      col[i * 4 + 3] = f < 0.5 ? f * 2 : 1;
    }
    const a = this.points.geometry.attributes;
    a.position.needsUpdate = true; a.color.needsUpdate = true; a.size.needsUpdate = true;

    for (const r of this.rings) {
      if (!r.m.visible) continue;
      r.t += dt; const f = Math.min(1, r.t / r.dur), e = 1 - Math.pow(1 - f, 3);
      r.m.scale.setScalar(r.r0 + (r.r1 - r.r0) * e); r.m.material.opacity = r.op * (1 - f);
      if (f >= 1) r.m.visible = false;
    }
    for (const b of this.beams) {
      if (!b.m.visible) continue;
      b.t += dt; const f = Math.min(1, b.t / b.dur);
      const w = b.w * (1 - f * 0.8); b.m.scale.set(w, w, b.len); b.m.material.opacity = 1 - f;
      if (f >= 1) b.m.visible = false;
    }
    for (const s of this.shots) {
      if (!s.m.visible) continue;
      s.t += dt; const f = Math.min(1, s.t / s.dur);
      s.m.position.lerpVectors(s.a, s.b, f); s.m.position.y += Math.sin(f * Math.PI) * 1.6;
      this.emit(s.m.position.x, s.m.position.y, s.m.position.z, 0, 0.2, 0, 0.3, 0.2, 0.6, 2.0, 0.4, 0, 0);
      if (f >= 1) s.m.visible = false;
    }
    for (let i = this.texts.length - 1; i >= 0; i--) { const t = this.texts[i]; t.t += dt; if (t.t >= t.dur) this.texts.splice(i, 1); }
  }

  clear() {
    this.life.fill(0); this.col.fill(0);
    this.rings.forEach((r) => { r.m.visible = false; });
    this.beams.forEach((r) => { r.m.visible = false; });
    this.shots.forEach((r) => { r.m.visible = false; });
    this.texts.length = 0;
  }
  dispose() {
    this.points.geometry.dispose(); this.pMat.dispose();
    this.ringGeo.forEach((g) => g.dispose()); this.beamGeo.dispose(); this.shotGeo.dispose();
    [...this.rings, ...this.beams, ...this.shots].forEach((r) => { r.m.material.dispose(); this.scene.remove(r.m); });
    this.scene.remove(this.points);
  }
}
