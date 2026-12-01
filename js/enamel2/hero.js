// 주인공: 아이보리 치아 모험가 (코드로 빚은 형상 + 절차적 동작)
import { T } from './gfx.js';
import { rimMat } from './world.js';

const ease = t => t * t * (3 - 2 * t);
const sat = v => Math.max(0, Math.min(1, v));
const win = (t, a, b) => ease(sat((t - a) / (b - a)));

export function createHero(scene) {
  const root = new T.Group(), tilt = new T.Group(), model = new T.Group();
  tilt.position.y = .9; model.position.y = -.9; root.add(tilt); tilt.add(model); scene.add(root);
  const ivory = rimMat({ color: 0xf4ecdb, roughness: .55, metalness: 0 }, 0xffd9a0, 2.6, .32);
  const ivN = new T.Color(0xa19987), ivD = new T.Color(0xe6dcc8);
  const scarfM = rimMat({ color: 0xc9482a, roughness: .7 }, 0xff9a6a, 2.2, .35);
  const dark = new T.MeshStandardMaterial({ color: 0x1b120c, roughness: .12 });
  const brown = new T.MeshStandardMaterial({ color: 0x6b4226, roughness: .6 });
  const gold = new T.MeshStandardMaterial({ color: 0xd8b47a, roughness: .28, metalness: .9, emissive: 0x7a5420, emissiveIntensity: .5 });
  const bladeM = new T.MeshStandardMaterial({ color: 0x3a2a14, emissive: 0xffc46a, emissiveIntensity: 2.4, roughness: .3 });
  const mk = (geo, mat, x, y, z, parent = model) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

  // 몸통(치관): 둥근 네모 + 윗면의 얕은 골 + 아래로 살짝 좁아짐
  const bg = new T.SphereGeometry(.5, 36, 26), bp = bg.attributes.position, v = new T.Vector3();
  for (let i = 0; i < bp.count; i++) {
    v.fromBufferAttribute(bp, i).normalize();
    let x = Math.sign(v.x) * Math.pow(Math.abs(v.x), .78) * .52, z = Math.sign(v.z) * Math.pow(Math.abs(v.z), .78) * .45, y;
    if (v.y > 0) {
      y = Math.pow(v.y, .7) * .47;
      const rr = (x * x + z * z); y -= .085 * Math.exp(-rr / .035) * v.y;          // 가운데 골
      y += .05 * Math.abs(Math.sin(Math.atan2(z, x) * 2)) * sat(v.y * 1.6) * sat(rr * 9); // 네 귀의 교두
    } else {
      const k = 1 - .2 * ease(-v.y); x *= k; z *= k; y = -Math.pow(-v.y, .85) * .47;
    }
    bp.setXYZ(i, x, y, z);
  }
  bg.computeVertexNormals();
  const body = mk(bg, ivory, 0, .98, 0);
  // 뿌리(다리)
  const legG = new T.LatheGeometry([[0, .04], [.17, 0], [.19, -.1], [.15, -.3], [.085, -.44], [0, -.47]].map(p => new T.Vector2(p[0], p[1])).reverse(), 14);
  const legs = [-1, 1].map(s => {
    const g = new T.Group(); g.position.set(s * .21, .6, 0); g.rotation.z = s * .06; model.add(g);
    mk(legG, ivory, 0, 0, 0, g); const shoe = mk(new T.SphereGeometry(.13, 12, 8), brown, 0, -.5, .05, g); shoe.scale.set(1, .62, 1.45);
    return g;
  });
  // 얼굴
  const eyes = [-1, 1].map(s => { const e = mk(new T.SphereGeometry(.095, 14, 10), dark, s * .165, 1.06, .4); e.scale.set(1, 1.4, .55); const h = mk(new T.SphereGeometry(.028, 6, 5), new T.MeshBasicMaterial({ color: 0xffffff }), s * .165 + .03, 1.115, .455); h.castShadow = false; e.castShadow = false; return e; });
  [-1, 1].forEach(s => { const c = mk(new T.CircleGeometry(.07, 14), new T.MeshBasicMaterial({ color: 0xee9c80, transparent: true, opacity: .55 }), s * .315, .93, .375); c.rotation.y = s * .62; c.castShadow = false; });
  const mouth = mk(new T.TorusGeometry(.045, .012, 5, 10, Math.PI), dark, 0, .955, .445); mouth.rotation.z = Math.PI; mouth.castShadow = false;
  // 목도리
  const sc = mk(new T.TorusGeometry(.43, .095, 10, 28), scarfM, 0, .66, 0); sc.rotation.x = Math.PI / 2; sc.scale.set(1, .9, 1.25);
  const knot = mk(new T.SphereGeometry(.12, 10, 8), scarfM, .2, .66, -.4);
  // 손
  const hands = [-1, 1].map(s => mk(new T.SphereGeometry(.118, 12, 10), ivory, s * .6, .78, .05));
  // 검 (손잡이가 원점, 날은 +y)
  const sword = new T.Group(); model.add(sword);
  const blade = new T.CylinderGeometry(.012, .085, 1.12, 4, 1); blade.translate(0, .72, 0); blade.scale(1, 1, .32);
  mk(blade, bladeM, 0, 0, 0, sword); mk(new T.BoxGeometry(.4, .06, .1), gold, 0, .14, 0, sword); mk(new T.CylinderGeometry(.034, .034, .24, 8), brown, 0, 0, 0, sword); mk(new T.SphereGeometry(.055, 8, 6), gold, 0, -.14, 0, sword);
  const swordLight = new T.PointLight(0xffc878, 0, 6, 2); swordLight.position.y = .8; sword.add(swordLight);
  // 글라이더
  const glider = new T.Group(); glider.position.y = 2.3; glider.rotation.x = -.42; model.add(glider);
  const cg = new T.PlaneGeometry(3.4, 1.9, 12, 4); cg.rotateX(-Math.PI / 2);
  { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, -x * x * .16 - z * z * .12 + Math.sin(x * 4.2) * .04); p.setZ(i, z * (1 - Math.abs(x) * .16) - Math.abs(x) * .12); } cg.computeVertexNormals(); }
  const cloth = mk(cg, new T.MeshStandardMaterial({ color: 0xc9482a, roughness: .8, side: T.DoubleSide, emissive: 0x4a140a, emissiveIntensity: .5 }), 0, 0, 0, glider);
  for (const x of [-1, 0, 1]) { const rib = mk(new T.BoxGeometry(.05, .04, 1.45), gold, x * .95, -x * x * .15 + .02, -Math.abs(x) * .1, glider); rib.rotation.z = -x * .3; }
  mk(new T.CylinderGeometry(.03, .03, 1.5, 6), brown, 0, -.5, 0, glider).rotation.z = Math.PI / 2;
  glider.scale.setScalar(.001); glider.visible = false;

  // 목도리 자락 (세계 좌표에서 흩날림)
  const TAIL = 7, tails = [0, 1].map(k => {
    const pos = new Float32Array(TAIL * 2 * 3), idx = []; for (let i = 0; i < TAIL - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: 0xc9482a, side: T.DoubleSide, emissive: 0x3a0f06 })); m.frustumCulled = false; m.castShadow = true; scene.add(m);
    return { k, pos, g, m, nodes: Array.from({ length: TAIL }, () => new T.Vector3()), prev: Array.from({ length: TAIL }, () => new T.Vector3()), init: false };
  });
  const anchor = new T.Vector3(), tmp = new T.Vector3(), side = new T.Vector3();
  function updateTails(dt, time) {
    knot.getWorldPosition(anchor);
    for (const t of tails) {
      if (!t.init) { for (let i = 0; i < TAIL; i++) { t.nodes[i].copy(anchor).y -= i * .16; t.prev[i].copy(t.nodes[i]); } t.init = true; }
      t.nodes[0].copy(anchor);
      for (let i = 1; i < TAIL; i++) {
        const n = t.nodes[i], p = t.prev[i]; tmp.copy(n).sub(p).multiplyScalar(.9); p.copy(n);
        n.add(tmp); n.y -= 5.5 * dt * dt * 3; n.x += Math.sin(time * 3.1 + i * .9 + t.k * 2) * dt * .35; n.z += Math.cos(time * 2.3 + i * .7 + t.k) * dt * .3; n.y += Math.sin(time * 4 + i + t.k * 3) * dt * .12;
      }
      for (let it = 0; it < 2; it++) for (let i = 1; i < TAIL; i++) { tmp.copy(t.nodes[i]).sub(t.nodes[i - 1]); const l = tmp.length() || 1e-4; if (l > 5) { t.nodes[i].copy(t.nodes[i - 1]); continue; } t.nodes[i].copy(t.nodes[i - 1]).addScaledVector(tmp, .2 / l); }
      for (let i = 0; i < TAIL; i++) {
        const a = t.nodes[Math.max(0, i - 1)], b = t.nodes[Math.min(TAIL - 1, i + 1)]; tmp.copy(b).sub(a); side.set(-tmp.z, .25 * (t.k ? 1 : -1), tmp.x).normalize().multiplyScalar(.085 * (1 - i / TAIL * .55));
        const n = t.nodes[i], o = t.k ? .05 : -.05; t.pos.set([n.x - side.x, n.y - side.y + o, n.z - side.z, n.x + side.x, n.y + side.y + o, n.z + side.z], i * 6);
      }
      t.g.attributes.position.needsUpdate = true; t.g.computeVertexNormals();
    }
  }

  const pose = { lean: 0, roll: 0, twist: 0, bob: 0, sy: 1, legL: 0, legR: 0, hl: new T.Vector3(.6, .78, .05), hr: new T.Vector3(-.6, .78, .05), bd: new T.Vector3(-.2, .6, -.75), spin: 0, glide: 0, down: 0, blink: 0 };
  const tgt = { hl: new T.Vector3(), hr: new T.Vector3(), bd: new T.Vector3() };
  const up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), wb = new T.Vector3(), wt = new T.Vector3();
  let phase = 0, blinkT = 2;
  const hero = {
    root, body, sword, flash: 0,
    // s: {dt,time,speed(0..1),onGround,vy,gliding,attack:{step,t}|null,dodge(0..1)|null,hurt(0..1),dead(0..1),land(0..1),yaw}
    update(s) {
      const dt = s.dt, k = Math.min(1, dt * 16);
      phase += dt * (5 + s.speed * 9);
      let lean = 0, twist = 0, bob = 0, sy = 1, legL = 0, legR = 0, roll = 0, spin = 0, direct = false;
      tgt.hl.set(.6, .78, .05); tgt.hr.set(-.58, .74, .12); tgt.bd.set(-.28, .62, -.72);
      const run = s.speed;
      if (s.onGround) {
        const sw = Math.sin(phase);
        legL = sw * 1.05 * run; legR = -sw * 1.05 * run; bob = Math.abs(Math.cos(phase)) * .09 * run + Math.sin(s.time * 2.2) * .018 * (1 - run);
        lean = .2 * run; twist = sw * .1 * run;
        tgt.hl.z += -sw * .34 * run; tgt.hl.y += Math.abs(sw) * .06 * run; tgt.hr.z += sw * .2 * run;
        sy = 1 + Math.sin(s.time * 2.2) * .018 * (1 - run);
      } else if (s.gliding) {
        lean = .5; legL = .75 + Math.sin(s.time * 5) * .08; legR = .75 - Math.sin(s.time * 5) * .08;
        tgt.hl.set(.5, 1.72, .08); tgt.hr.set(-.5, 1.72, .08); bob = Math.sin(s.time * 3) * .03;
      } else {
        const up = sat(s.vy / 9), dn = sat(-s.vy / 12);
        sy = 1 + up * .12 - dn * .03; legL = -.5 * up + .35 * dn; legR = .35 * up - .2 * dn; lean = .12 * up - .1 * dn;
        tgt.hl.y += .3 * dn + .1 * up; tgt.hl.x += .12 * dn; tgt.hr.y += .22 * dn;
      }
      if (s.land > 0) { sy *= 1 - .2 * s.land; bob -= .1 * s.land; }
      if (s.attack) {
        direct = true; const t = s.attack.t, st = s.attack.step;
        if (st < 2) {
          const dir = st === 0 ? 1 : -1, a = (-2.1 + 3.9 * win(t, .12, .52)) * dir, R = .82;
          tgt.hr.set(Math.sin(a) * R, .92 + (st ? .16 * win(t, .12, .5) : -.06 * win(t, .12, .5)), Math.cos(a) * R);
          tgt.bd.set(Math.sin(a), st ? .22 : .05, Math.cos(a)); twist = a * .28; lean = .22; legL = .5 * dir; legR = -.45 * dir;
          tgt.hl.set(.55, .85, -.2 * dir);
        } else {
          spin = win(t, .16, .62) * Math.PI * 2; const lift = Math.sin(sat((t - .1) / .55) * Math.PI);
          tgt.hr.set(-.95, .95 + lift * .2, .25); tgt.bd.set(-1, .12 - lift * .1, .2); tgt.hl.set(.7, 1 + lift * .2, -.1);
          bob += lift * .5; lean = .1; legL = -.4 * lift; legR = .5 * lift; sy = 1 + lift * .08 - win(t, .62, .75) * .18 * (1 - win(t, .75, 1));
        }
      }
      if (s.dodge != null) { direct = true; roll = ease(s.dodge) * Math.PI * 2; sy = .86; legL = legR = 1.1; tgt.hl.set(.45, .7, .25); tgt.hr.set(-.45, .7, .25); bob = -.12; }
      if (s.hurt > 0) { lean = -.4 * s.hurt; tgt.hl.y += .3 * s.hurt; tgt.hr.y += .25 * s.hurt; }
      const dead = ease(sat(s.dead));
      if (dead > 0) { lean = -dead * 1.5; bob = -dead * .32; legL = .3 * dead; legR = -.2 * dead; tgt.hl.set(.75, .9, -.2); tgt.hr.set(-.75, .7, -.1); tgt.bd.set(-.9, 0, -.4); }
      const kk = direct ? 1 : k;
      pose.lean += (lean - pose.lean) * k; pose.twist += (twist - pose.twist) * kk; pose.bob += (bob - pose.bob) * kk; pose.sy += (sy - pose.sy) * k;
      pose.legL += (legL - pose.legL) * k; pose.legR += (legR - pose.legR) * k; pose.roll = roll; pose.spin = spin;
      pose.hl.lerp(tgt.hl, kk); pose.hr.lerp(tgt.hr, direct ? .75 : k); pose.bd.lerp(tgt.bd.normalize(), direct ? .75 : k).normalize();
      pose.glide += ((s.gliding ? 1 : 0) - pose.glide) * Math.min(1, dt * 12);

      root.rotation.y = s.yaw + pose.spin;
      tilt.rotation.set(pose.lean + pose.roll, pose.twist, 0); tilt.position.y = .9 + pose.bob;
      model.scale.set(1 + (1 - pose.sy) * .6, pose.sy, 1 + (1 - pose.sy) * .6);
      legs[0].rotation.x = pose.legL; legs[1].rotation.x = pose.legR;
      hands[1].position.copy(pose.hl); hands[0].position.copy(pose.hr);
      sword.position.copy(pose.hr); q.setFromUnitVectors(up, pose.bd); sword.quaternion.copy(q);
      sword.visible = pose.glide < .5; bladeM.emissiveIntensity = s.attack ? 5 : 2.4; swordLight.intensity = s.attack ? 5 : 1.2;
      glider.visible = pose.glide > .02; glider.scale.setScalar(Math.max(.001, ease(pose.glide))); cloth.rotation.x = Math.sin(s.time * 6) * .03;
      blinkT -= dt; if (blinkT < 0) blinkT = 2 + Math.random() * 3;
      const ey = dead > .5 ? .12 : s.hurt > .3 ? .5 : blinkT < .11 ? .1 : 1; for (const e of eyes) e.scale.y = 1.4 * ey;
      ivory.color.copy(ivN).lerp(ivD, s.dawn || 0); ivory.userData.u.uRimS.value = .34 * (1 - .8 * (s.dawn || 0)); hero.flash = Math.max(0, hero.flash - dt * 5); ivory.userData.u.uFlash.value = hero.flash * .8;
      root.updateMatrixWorld(true); updateTails(dt, s.time);
    },
    // 검날의 세계 좌표 (궤적용)
    bladeWorld() { sword.localToWorld(wb.set(0, .25, 0)); sword.localToWorld(wt.set(0, 1.3, 0)); return [wb, wt]; },
    resetTails() { for (const t of tails) t.init = false; },
    setVisible(v) { root.visible = v; for (const t of tails) t.m.visible = v; },
  };
  return hero;
}
