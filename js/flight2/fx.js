/* 치석 플라이트 2 — 입자·고리·빛 번짐 */
import * as THREE from '../arcade/vendor/three.module.min.js';

const TMP = new THREE.Color();

// 한 번의 그리기로 처리하는 입자 묶음(더하기 합성)
export class Particles {
  constructor(n) {
    this.n = n; this.head = 0;
    this.pos = new Float32Array(n * 3); this.vel = new Float32Array(n * 3); this.col = new Float32Array(n * 3);
    this.size = new Float32Array(n); this.alpha = new Float32Array(n); this.life = new Float32Array(n); this.max = new Float32Array(n); this.drag = new Float32Array(n); this.base = new Float32Array(n);
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uScale: { value: 600 } },
      vertexShader: 'attribute vec3 aColor; attribute float aSize; attribute float aAlpha; uniform float uScale; varying vec4 vC; void main(){ vC = vec4(aColor, aAlpha); vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = aAlpha > 0.0 ? clamp(aSize*uScale/max(0.5,-mv.z), 1.0, 70.0) : 0.0; }',
      fragmentShader: 'varying vec4 vC; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p)*2.0; float a = pow(max(0.0, 1.0 - d), 1.6); gl_FragColor = vec4(vC.rgb*a*vC.a*1.5, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
    });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 4;
  }
  emit(x, y, z, vx, vy, vz, color, life, size, drag = 2.2) {
    const i = this.head; this.head = (i + 1) % this.n;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    TMP.set(color); this.col[i * 3] = TMP.r; this.col[i * 3 + 1] = TMP.g; this.col[i * 3 + 2] = TMP.b;
    this.life[i] = this.max[i] = life; this.base[i] = size; this.size[i] = size; this.alpha[i] = 1; this.drag[i] = drag;
  }
  burst(x, y, z, n, color, speed, life, size) {
    for (let k = 0; k < n; k++) {
      const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u), sp = speed * (0.25 + Math.random() * 0.85);
      this.emit(x, y, z, Math.cos(a) * r * sp, Math.sin(a) * r * sp, u * sp * 0.6 + 6, color, life * (0.5 + Math.random() * 0.6), size * (0.5 + Math.random() * 0.9));
    }
  }
  update(dt) {
    const { pos, vel, life, max, alpha, size, base, drag } = this;
    for (let i = 0; i < this.n; i++) {
      if (life[i] <= 0) continue;
      life[i] -= dt;
      if (life[i] <= 0) { alpha[i] = 0; continue; }
      const d = Math.max(0, 1 - drag[i] * dt), j = i * 3;
      vel[j] *= d; vel[j + 1] *= d; if (drag[i] > 0) vel[j + 2] = vel[j + 2] * d + 8 * dt;
      pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt;
      const k = life[i] / max[i];
      alpha[i] = Math.min(1, k * 2.2) * Math.min(1, (1 - k) * 12 + 0.25); size[i] = base[i] * (0.35 + k * 0.65);
    }
    const a = this.geo.attributes; a.position.needsUpdate = true; a.aSize.needsUpdate = true; a.aAlpha.needsUpdate = true; a.aColor.needsUpdate = true;
  }
  setScale(pxHeight, fovDeg) { this.mat.uniforms.uScale.value = pxHeight / (2 * Math.tan(fovDeg * Math.PI / 360)) * 0.36; }
  clear() { this.life.fill(0); this.alpha.fill(0); }
}

// 퍼지는 고리(격파·아슬아슬·충격파)
export class Rings {
  constructor(n) {
    this.group = new THREE.Group(); this.items = [];
    const g = new THREE.RingGeometry(0.95, 1, 56, 1);
    this.thick = g; this.thin = new THREE.RingGeometry(0.986, 1, 96, 1);
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.visible = false; m.frustumCulled = false; m.renderOrder = 3; this.group.add(m); this.items.push({ m, t: 0, life: 0, r0: 1, r1: 2, k: 1 });
    }
    this.head = 0;
  }
  spawn(x, y, z, r0, r1, life, color, intensity = 1, thin = false) {
    const it = this.items[this.head]; this.head = (this.head + 1) % this.items.length;
    it.m.geometry = thin ? this.thin : this.thick;
    it.t = 0; it.life = life; it.r0 = r0; it.r1 = r1; it.k = intensity;
    it.m.position.set(x, y, z); it.m.material.color.set(color).multiplyScalar(intensity); it.m.visible = true;
  }
  update(dt, camera) {
    for (const it of this.items) {
      if (!it.m.visible) continue;
      it.t += dt; const k = it.t / it.life;
      if (k >= 1) { it.m.visible = false; continue; }
      const e = 1 - Math.pow(1 - k, 3);
      it.m.scale.setScalar(it.r0 + (it.r1 - it.r0) * e); it.m.material.opacity = (1 - k) * (1 - k);
      it.m.quaternion.copy(camera.quaternion);
    }
  }
  clear() { this.items.forEach((it) => { it.m.visible = false; }); }
}

// 둥근 빛 번짐 한 장(카메라를 보게 돌려서 쓴다)
const SPRITE_GEO = new THREE.PlaneGeometry(1, 1);
export function glowSprite(color, alpha = 1) {
  return new THREE.Mesh(SPRITE_GEO, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uColor: { value: color.clone ? color.clone() : new THREE.Color(color) }, uA: { value: alpha } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 uColor; uniform float uA; varying vec2 vUv; void main(){ float d = length(vUv - 0.5)*2.0; float a = pow(max(0.0, 1.0 - d), 2.4); gl_FragColor = vec4(uColor*a*uA, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
  }));
}
