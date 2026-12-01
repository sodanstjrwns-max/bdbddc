// 어둠의 무리와 유적의 수호자: 형상·공격 예고·패턴
import { T } from './gfx.js';
import { lumpy } from './world.js';
import { groundAt, SPOTS, height } from './terrain.js';
import { BOSS_HP, bossPhase, wrapAngle, approachAngle } from './rules.js';

function shadeMat(rim = 0x9a5cff, strength = .8) {
  const m = new T.MeshStandardMaterial({ color: 0x140d1a, roughness: .55 }), u = { uT: { value: 0 }, uRim: { value: new T.Color(rim) }, uRimS: { value: strength }, uFlash: { value: 0 }, uFade: { value: 0 } };
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=normal*(sin(position.y*5.+uT*3.1)+sin(position.x*6.+uT*2.3)+sin(position.z*5.5-uT*2.7))*.035;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;uniform float uRimS,uFlash;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat rimF=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.4);totalEmissiveRadiance+=uRim*rimF*uRimS+vec3(1.6,1.4,1.1)*uFlash;');
  };
  return m;
}
const eyeMat = (c = 0xf2e6ff, i = 5) => new T.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i });
const stoneM = () => new T.MeshStandardMaterial({ color: 0x7a7064, roughness: .95, flatShading: true });
const mk = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

const GEO = {};
function geos() {
  if (GEO.blob) return GEO;
  GEO.blob = new T.SphereGeometry(.72, 22, 16); GEO.eye = new T.SphereGeometry(.1, 10, 8); GEO.spike = new T.ConeGeometry(.16, .55, 6);
  GEO.orb = new T.SphereGeometry(.28, 12, 10); GEO.shard = new T.OctahedronGeometry(.16, 0);
  GEO.spit = new T.LatheGeometry([[0, 1.25], [.3, 1], [.52, .5], [.42, .05], [.2, -.4], [0, -.95]].map(p => new T.Vector2(p[0], p[1])), 16);
  GEO.mask = lumpy(new T.BoxGeometry(1.3, 1.1, .35, 3, 3, 1), .12, 1.4, 5); GEO.fist = lumpy(new T.IcosahedronGeometry(.5, 1), .3, 1.6, 2); GEO.horn = new T.ConeGeometry(.2, .9, 5);
  return GEO;
}
const SPEC = {
  blob: { hp: 4, r: .75, speed: 3.5, aggro: 15, name: '그림자 덩이' },
  spitter: { hp: 3, r: .65, speed: 2.5, aggro: 21, name: '그림자 등불' },
  brute: { hp: 10, r: 1.35, speed: 2.3, aggro: 17, name: '큰 그림자' },
};
// group: 봉화 번호(그 봉화의 수호자) · -1 떠돌이 · 3 보스가 부른 무리
const SPAWNS = [
  { type: 'blob', x: -17, z: 61, group: -1 }, { type: 'blob', x: 7, z: 47, group: -1 }, { type: 'blob', x: -3, z: -6, group: -1 }, { type: 'blob', x: -19, z: -19, group: -1 }, { type: 'spitter', x: 3, z: -38, group: -1 },
  { type: 'blob', x: -47, z: 31, group: 0, wave: 0 }, { type: 'blob', x: -57, z: 33, group: 0, wave: 0 }, { type: 'blob', x: -53, z: 43, group: 0, wave: 0 },
  { type: 'brute', x: -52, z: 30, group: 0, wave: 1 }, { type: 'spitter', x: -60, z: 39, group: 0, wave: 1 }, { type: 'spitter', x: -44, z: 40, group: 0, wave: 1 },
  { type: 'spitter', x: 62, z: -31, group: 1, wave: 0 }, { type: 'spitter', x: 52, z: -33, group: 1, wave: 0 }, { type: 'blob', x: 59, z: -22, group: 1, wave: 0 },
  { type: 'brute', x: -45, z: -41, group: 2, wave: 0, gated: true }, { type: 'blob', x: -39, z: -35, group: 2, wave: 0, gated: true }, { type: 'blob', x: -48, z: -33, group: 2, wave: 0, gated: true },
];

export function createFoes(scene, layout, fx, api) {
  const G = geos(), list = [], shots = [], foes = { list, boss: null };
  const hero = api.hero;
  const gy = (x, z, y) => groundAt(layout, x, z, y + 1.2);

  function build(type) {
    const g = new T.Group(), body = shadeMat(type === 'brute' ? 0xc060ff : 0x9a5cff, type === 'brute' ? 1.3 : 1.1), eyes = eyeMat();
    const inner = new T.Group(); g.add(inner);
    if (type === 'blob') {
      mk(inner, G.blob, body, 0, .68, 0).scale.set(1, .9, 1);
      for (const s of [-1, 1]) { const e = mk(inner, G.eye, eyes, s * .25, .82, .58); e.scale.set(1.3, .75, .5); e.rotation.z = s * .5; e.castShadow = false; }
      for (let i = 0; i < 4; i++) { const a = i * 1.57 + .6, sp = mk(inner, G.spike, body, Math.cos(a) * .3, 1.32, Math.sin(a) * .3 - .1); sp.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); }
    } else if (type === 'spitter') {
      inner.position.y = 1.2; mk(inner, G.spit, body, 0, 0, 0);
      const e = mk(inner, G.eye, eyes, 0, .5, .5); e.scale.set(2.1, 2.1, .6); e.castShadow = false;
      g.userData.orbit = [0, 1, 2].map(i => mk(inner, G.shard, body, 0, 0, 0));
    } else {
      mk(inner, G.blob, body, 0, 1.25, 0).scale.set(1.75, 1.7, 1.65);
      const mask = mk(inner, G.mask, stoneM(), 0, 1.55, 1.08); mask.rotation.x = -.12;
      for (const s of [-1, 1]) { const e = mk(inner, G.eye, eyes, s * .3, 1.6, 1.3); e.scale.set(1.6, .5, .5); e.rotation.z = s * .35; e.castShadow = false; const h = mk(inner, G.horn, stoneM(), s * .75, 2.55, .1); h.rotation.z = -s * .55; }
      g.userData.fists = [-1, 1].map(s => mk(inner, G.fist, stoneM(), s * 1.6, .9, .5));
    }
    g.userData.body = body; g.userData.inner = inner; g.userData.eyes = eyes;
    scene.add(g); return g;
  }
  function spawn(def, appear = false) {
    const sp = SPEC[def.type], y = gy(def.x, def.z, 200);
    const e = { ...def, spec: sp, hp: sp.hp, x: def.x, z: def.z, y, home: { x: def.x, z: def.z }, vx: 0, vz: 0, yaw: Math.random() * 6, state: 'idle', t: Math.random() * 2, cd: 1 + Math.random(), alive: true, active: !def.gated && !(def.wave > 0), g: build(def.type), flash: 0, tele: null, hopT: 0, wob: Math.random() * 9, born: appear ? 0 : 1, dying: 0 };
    e.g.visible = e.active; e.g.position.set(e.x, e.y, e.z); list.push(e);
    if (appear) activate(e);
    return e;
  }
  function activate(e) { e.active = true; e.g.visible = true; e.born = 0; e.state = 'idle'; e.t = .6; fx.burst({ x: e.x, y: e.y + 1, z: e.z }, { n: 16, color: 'violet', speed: 3, size: .35, life: .7, grav: -1 }); fx.puff({ x: e.x, y: e.y, z: e.z }, { n: 6, color: 'dark', size: 1.2, alpha: .6 }); }
  function reset(run) {
    for (const e of list) { scene.remove(e.g); fx.cancelTelegraph(e.tele); } list.length = 0; shots.forEach(s => { scene.remove(s.m); fx.cancelTelegraph(s.tele); }); shots.length = 0;
    for (const d of SPAWNS) { if (d.group >= 0 && run.lit[d.group]) continue; spawn(d); }
    if (run.puzzle) for (const e of list) if (e.gated) activate(e);
    boss.reset(run);
  }
  foes.guardsLeft = group => list.filter(e => e.group === group && e.alive).length;
  foes.openGate = () => { for (const e of list) if (e.gated && !e.active && e.alive) activate(e); };
  foes.heal = () => { for (const e of list) if (e.alive) { e.hp = e.spec.hp; e.state = 'idle'; e.t = 1; fx.cancelTelegraph(e.tele); e.tele = null; if (e.group !== 3) { e.x = e.home.x; e.z = e.home.z; e.y = gy(e.x, e.z, 200); } } for (const s of shots) { scene.remove(s.m); fx.cancelTelegraph(s.tele); } shots.length = 0; };
  foes.clearAdds = () => { for (const e of list) if (e.group === 3 && e.alive) kill(e, true); };

  function kill(e, quiet) {
    e.alive = false; e.dying = .0001; fx.cancelTelegraph(e.tele); e.tele = null;
    const p = { x: e.x, y: e.y + (e.type === 'spitter' ? 1.3 : .8), z: e.z };
    fx.burst(p, { n: e.type === 'brute' ? 34 : 18, color: 'violet', speed: 6, size: .4, life: .7 }); fx.burst(p, { n: e.type === 'brute' ? 18 : 9, color: 'gold', speed: 3.5, size: .3, life: 1.1, grav: -2.5, up: 2.5 });
    fx.puff(p, { n: 7, color: 'dark', size: 1.3, alpha: .55 });
    if (!quiet) api.onKill(e);
    // 다음 무리 등장
    if (e.group >= 0 && e.group < 3 && !list.some(o => o.alive && o.group === e.group && o.active)) for (const o of list) if (o.alive && o.group === e.group && !o.active && !o.gated) activate(o);
  }
  // 주인공의 베기: 맞은 수를 돌려줌
  foes.strike = (px, py, pz, yaw, cfg, swing) => {
    let hits = 0;
    const test = (o, r, oy, h) => {
      if (swing.has(o)) return false; const dx = o.x - px, dz = o.z - pz, d = Math.hypot(dx, dz);
      if (d > cfg.range + r || py > oy + h + .6 || py + 1.6 < oy - .3) return false;
      if (d > 1.3 + r && Math.abs(wrapAngle(Math.atan2(dx, dz) - yaw)) > cfg.arc / 2) return false;
      swing.add(o); return true;
    };
    for (const e of list) {
      if (!e.alive || !e.active || e.born < .5) continue;
      if (!test(e, e.spec.r, e.y, e.type === 'spitter' ? 2.6 : e.spec.r * 2)) continue;
      hits++; e.hp -= cfg.dmg; e.flash = 1;
      const dx = e.x - px, dz = e.z - pz, d = Math.hypot(dx, dz) || 1, kb = (e.type === 'brute' ? 2.2 : 7) * (cfg.dmg > 1 ? 1.5 : 1);
      e.vx = dx / d * kb; e.vz = dz / d * kb;
      fx.burst({ x: e.x - dx / d * e.spec.r * .6, y: e.y + (e.type === 'spitter' ? 1.4 : .9), z: e.z - dz / d * e.spec.r * .6 }, { n: cfg.dmg > 1 ? 16 : 9, color: 'white', speed: 6, size: .3, life: .32, grav: 3 });
      if (e.hp <= 0) kill(e);
      else if (e.type !== 'brute' || cfg.dmg > 1) { fx.cancelTelegraph(e.tele); e.tele = null; e.state = 'hurt'; e.t = e.type === 'brute' ? .45 : .32; }
    }
    const b = boss;
    if (b.fighting && b.hp > 0 && test(b, 2.4, b.y, 5)) {
      hits++; const dmg = cfg.dmg * (b.state === 'tired' ? 2 : 1); b.hp = Math.max(0, b.hp - dmg); b.flash = 1;
      const dx = b.x - px, dz = b.z - pz, d = Math.hypot(dx, dz) || 1;
      fx.burst({ x: b.x - dx / d * 2, y: b.y + 1.8, z: b.z - dz / d * 2 }, { n: b.state === 'tired' ? 22 : 10, color: b.state === 'tired' ? 'gold' : 'white', speed: 7, size: .36, life: .4, grav: 4 });
      if (b.hp <= 0) boss.die();
    }
    return hits;
  };
  foes.nearest = (px, pz, max) => { let best = null, bd = max; for (const e of list) { if (!e.alive || !e.active) continue; const d = Math.hypot(e.x - px, e.z - pz) - e.spec.r; if (d < bd) { bd = d; best = e; } } if (boss.fighting && boss.hp > 0) { const d = Math.hypot(boss.x - px, boss.z - pz) - 2.4; if (d < bd) best = boss; } return best; };

  const hitHero = (x, z, r, dmg, yTol = 1.6, y = null) => { const d = Math.hypot(hero.pos.x - x, hero.pos.z - z); if (d < r + .35 && (y == null || Math.abs(hero.pos.y - y) < yTol + 1)) return api.hurt(dmg, x, z); return false; };

  function updateEnemy(e, dt, time) {
    const sp = e.spec, hx = hero.pos.x, hz = hero.pos.z, dx = hx - e.x, dz = hz - e.z, d = Math.hypot(dx, dz), u = e.g.userData;
    e.born = Math.min(1, e.born + dt * 2.2); e.flash = Math.max(0, e.flash - dt * 6); e.cd -= dt; e.t -= dt; e.wob += dt;
    u.body.userData.u.uT.value = e.wob; u.body.userData.u.uFlash.value = e.flash;
    const seen = hero.alive && d < sp.aggro && Math.abs(hero.pos.y - e.y) < 7;
    const face = (rate = 6) => { e.yaw = approachAngle(e.yaw, Math.atan2(dx, dz), rate * dt); };
    const move = (mx, mz, s) => { const l = Math.hypot(mx, mz) || 1; e.x += mx / l * s * dt; e.z += mz / l * s * dt; };
    let squash = 1, lift = 0;
    // 밀려남
    e.x += e.vx * dt; e.z += e.vz * dt; e.vx *= Math.max(0, 1 - dt * 7); e.vz *= Math.max(0, 1 - dt * 7);
    if (e.state === 'hurt') { squash = 1 + Math.sin(e.t * 30) * .12; if (e.t <= 0) { e.state = 'chase'; e.cd = Math.max(e.cd, .35); } }
    else if (e.type === 'blob') {
      if (e.state === 'idle') { e.hopT += dt * 2; lift = Math.abs(Math.sin(e.hopT)) * .12; if (seen) e.state = 'chase'; else if (e.t < 0) { e.t = 2 + Math.random() * 3; e.yaw += Math.random() * 2 - 1; } else if (Math.hypot(e.x - e.home.x, e.z - e.home.z) < 4) move(Math.sin(e.yaw), Math.cos(e.yaw), .5); }
      else if (e.state === 'chase') {
        e.hopT += dt * 7; const hop = Math.abs(Math.sin(e.hopT)); lift = hop * .45; squash = 1 + (hop - .5) * .22; face();
        if (!seen) { e.state = 'idle'; e.t = 1; } else if (d > 3.4) move(dx, dz, sp.speed); else if (e.cd <= 0) {
          e.state = 'windup'; e.t = .68; const l = Math.min(d + .6, 5.2); e.tx = e.x + dx / d * l; e.tz = e.z + dz / d * l; e.ty = gy(e.tx, e.tz, e.y);
          e.tele = fx.telegraph(e.tx, e.ty, e.tz, 1.75, .68 + .3); e.sx = e.x; e.sz = e.z; api.sfx('warn');
        }
      } else if (e.state === 'windup') { squash = .72 + .1 * Math.sin(e.t * 40); face(3); if (e.t <= 0) { e.state = 'leap'; e.t = .3; } }
      else if (e.state === 'leap') {
        const k = 1 - Math.max(0, e.t) / .3; e.x = e.sx + (e.tx - e.sx) * k; e.z = e.sz + (e.tz - e.sz) * k; lift = Math.sin(k * Math.PI) * 1.9; squash = 1.25;
        if (e.t <= 0) { hitHero(e.tx, e.tz, 1.75, 1, 1.6, e.ty); fx.puff({ x: e.x, y: e.ty, z: e.z }, { n: 7, color: 'dark', size: 1, alpha: .5 }); fx.burst({ x: e.x, y: e.ty + .2, z: e.z }, { n: 8, color: 'violet', speed: 4, up: .5, life: .35 }); api.sfx('thud'); e.state = 'recover'; e.t = .75; e.cd = 1.3; e.tele = null; }
      } else if (e.state === 'recover') { squash = .8 + (1 - e.t / .75) * .2; if (e.t <= 0) e.state = 'chase'; }
    } else if (e.type === 'spitter') {
      lift = Math.sin(time * 2 + e.wob) * .15;
      if (seen) {
        face(4);
        if (e.state !== 'windup') { if (d < 7) move(-dx, -dz, sp.speed); else if (d > 13) move(dx, dz, sp.speed); }
        if (e.state !== 'windup' && e.cd <= 0) { e.state = 'windup'; e.t = .8; e.tx = hx + hero.vel.x * .35; e.tz = hz + hero.vel.z * .35; e.ty = gy(e.tx, e.tz, hero.pos.y); e.tele = fx.telegraph(e.tx, e.ty, e.tz, 1.9, 1.75, { color: [1.5, .5, 1.6] }); api.sfx('warn'); }
        else if (e.state === 'windup') {
          squash = 1 + (1 - e.t / .8) * .25;
          if (e.t <= 0) {
            const m = new T.Mesh(G.orb, eyeMat(0xb070ff, 4)); scene.add(m);
            shots.push({ m, sx: e.x, sy: e.y + 1.9, sz: e.z, tx: e.tx, ty: e.ty, tz: e.tz, t: 0, dur: .95, tele: e.tele }); e.tele = null; e.state = 'idle'; e.cd = 3 + Math.random(); api.sfx('spit');
          }
        }
      } else if (e.state === 'windup') { fx.cancelTelegraph(e.tele); e.tele = null; e.state = 'idle'; }
      u.orbit.forEach((o, i) => { const a = time * 2.4 + i * 2.09; o.position.set(Math.cos(a) * .85, .2 + Math.sin(a * 1.3) * .2, Math.sin(a) * .85); o.rotation.y = a; });
    } else { // brute
      if (e.state === 'idle') { if (seen) e.state = 'chase'; }
      else if (e.state === 'chase') {
        e.hopT += dt * 4; lift = Math.abs(Math.sin(e.hopT)) * .18; face(3.5);
        if (!seen) e.state = 'idle'; else if (d > 4) move(dx, dz, sp.speed); else if (e.cd <= 0) { e.state = 'windup'; e.t = 1; e.tx = e.x + Math.sin(e.yaw) * 1.6; e.tz = e.z + Math.cos(e.yaw) * 1.6; e.ty = gy(e.tx, e.tz, e.y); e.tele = fx.telegraph(e.tx, e.ty, e.tz, 4.3, 1); api.sfx('warn'); }
      } else if (e.state === 'windup') {
        const k = 1 - e.t; u.fists.forEach((f, i) => f.position.set((i ? 1 : -1) * 1.3, .9 + k * 2.4, .6)); squash = 1 + k * .12;
        if (e.t <= 0) { hitHero(e.tx, e.tz, 4.3, 1, 1.4, e.ty); fx.shake(.5); fx.puff({ x: e.tx, y: e.ty, z: e.tz }, { n: 12, color: 'dark', size: 1.6, speed: 4, alpha: .55 }); fx.burst({ x: e.tx, y: e.ty + .2, z: e.tz }, { n: 20, color: 'violet', speed: 8, up: 1, life: .45 }); api.sfx('slam'); e.state = 'recover'; e.t = 1.35; e.cd = 1.4; e.tele = null; }
      } else if (e.state === 'recover') { const k = Math.min(1, (1.35 - e.t) * 6); u.fists.forEach((f, i) => f.position.set((i ? 1 : -1) * 1.4, Math.max(.35, 3.3 - k * 3), 1.1)); squash = .88; if (e.t <= 0) { e.state = 'chase'; } }
      if (e.state === 'chase' || e.state === 'idle') u.fists.forEach((f, i) => { f.position.x += ((i ? 1 : -1) * 1.6 - f.position.x) * dt * 5; f.position.y += (.9 + Math.sin(time * 2 + i * 3) * .15 - f.position.y) * dt * 5; f.position.z += (.5 - f.position.z) * dt * 5; });
    }
    // 집에서 너무 멀어지지 않게 · 섬에서 떨어지지 않게
    const hd = Math.hypot(e.x - e.home.x, e.z - e.home.z), lim = e.group === 1 ? 9.5 : e.group === 2 ? 8 : e.group === 3 ? 99 : 24;
    if (hd > lim) { e.x = e.home.x + (e.x - e.home.x) / hd * lim; e.z = e.home.z + (e.z - e.home.z) / hd * lim; }
    if (e.group === 3) { const A = SPOTS.arena, ad = Math.hypot(e.x - A.x, e.z - A.z); if (ad > A.r - 1) { e.x = A.x + (e.x - A.x) / ad * (A.r - 1); e.z = A.z + (e.z - A.z) / ad * (A.r - 1); } }
    if (height(e.x, e.z) < .3 && e.group !== 1) { e.x -= e.vx * dt * 2; e.z -= e.vz * dt * 2; const b = Math.hypot(e.x - e.home.x, e.z - e.home.z) || 1; e.x += (e.home.x - e.x) / b * dt * 4; e.z += (e.home.z - e.z) / b * dt * 4; }
    e.y += (gy(e.x, e.z, e.y) - e.y) * Math.min(1, dt * 12);
    const s = e.born * (2 - e.born);
    e.g.position.set(e.x, e.y + lift, e.z); e.g.rotation.y = e.yaw; e.g.scale.set(s * (2 - squash), s * squash, s * (2 - squash));
  }

  // ───────── 유적의 수호자
  const A = SPOTS.arena;
  const boss = { x: A.x, z: A.z - 4, y: 9, hp: BOSS_HP, maxHp: BOSS_HP, fighting: false, state: 'dormant', t: 0, yaw: 0, flash: 0, phase: 1, queue: [], summoned: 0, hover: 0, spec: { r: 2.4 }, alive: true };
  foes.boss = boss;
  {
    const g = new T.Group(), core = shadeMat(0xb060ff, 1.5), stone = stoneM(), eyes = eyeMat(0xd9b8ff, 6), heart = new T.MeshStandardMaterial({ color: 0x1a0f08, emissive: 0xffb050, emissiveIntensity: 0 });
    const inner = new T.Group(); g.add(inner);
    mk(inner, new T.SphereGeometry(1.55, 26, 20), core, 0, 2.3, 0).scale.set(1.15, 1.25, 1);
    mk(inner, new T.SphereGeometry(.62, 16, 12), heart, 0, 2.1, 1.1).castShadow = false;
    const mask = mk(inner, lumpy(new T.BoxGeometry(2.3, 2, .6, 4, 4, 1), .14, .9, 8), stone, 0, 3.6, 1.15); mask.rotation.x = -.15;
    for (const s of [-1, 1]) { const e = mk(inner, G.eye, eyes, s * .55, 3.75, 1.5); e.scale.set(2.6, .8, .6); e.rotation.z = s * .3; e.castShadow = false; const h = mk(inner, new T.ConeGeometry(.42, 2, 5), stone, s * 1.25, 4.9, .5); h.rotation.z = -s * .5; }
    const shoulders = [-1, 1].map(s => mk(inner, lumpy(new T.BoxGeometry(1.5, 1.2, 1.4, 2, 2, 2), .22, .8, s + 3), stone, s * 2.3, 3.5, 0));
    const fists = [-1, 1].map(s => mk(inner, lumpy(new T.IcosahedronGeometry(1.05, 1), .28, .9, s + 6), stone, s * 3, 1.6, .8));
    const skirt = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, c = mk(inner, lumpy(new T.ConeGeometry(.5, 1.7, 5), .2, 1, i), stone, Math.cos(a) * 1.5, .8, Math.sin(a) * 1.5); c.rotation.x = Math.PI; skirt.push(c); }
    const crown = []; for (let i = 0; i < 5; i++) crown.push(mk(inner, lumpy(new T.OctahedronGeometry(.42, 0), .2, 1, i + 20), stone, 0, 0, 0));
    scene.add(g); Object.assign(boss, { g, inner, core, eyes, heart, fists, shoulders, skirt, crown, fp: [new T.Vector3(-3, 1.6, .8), new T.Vector3(3, 1.6, .8)] });
  }
  boss.reset = run => {
    Object.assign(boss, { x: A.x, z: A.z - 4, hp: BOSS_HP, fighting: false, state: run.bossDown ? 'gone' : 'dormant', t: 0, yaw: 0, phase: 1, queue: [], summoned: 0, hover: 0, wave: null }); boss.y = height(boss.x, boss.z);
    boss.g.visible = !run.bossDown; fx.cancelTelegraph(boss.tele); boss.tele = null; for (const w of fx.waves) { w.on = false; w.m.visible = false; }
  };
  boss.begin = () => { boss.fighting = true; boss.state = 'idle'; boss.t = 1.2; boss.queue = []; };
  boss.die = () => { boss.state = 'dying'; boss.t = 2.6; boss.fighting = false; fx.cancelTelegraph(boss.tele); boss.tele = null; for (const w of fx.waves) { w.on = false; w.m.visible = false; } foes.clearAdds(); api.onBossDying(); };
  function plan() {
    const p = boss.phase;
    if (p === 1) return ['slam', 'slam', 'wave', 'tired'];
    if (p === 2) return [...(boss.summoned < 1 ? ['summon'] : []), 'slam', 'slam', 'slam', 'wave', 'wave', 'tired'];
    return [...(boss.summoned < 2 ? ['summon'] : []), 'charge', 'slam', 'slam', 'wave', 'charge', 'wave', 'tired'];
  }
  function updateBoss(dt, time) {
    const b = boss; if (b.state === 'gone') return;
    b.flash = Math.max(0, b.flash - dt * 6); b.t -= dt; b.core.userData.u.uT.value = time; b.core.userData.u.uFlash.value = b.flash;
    const dx = hero.pos.x - b.x, dz = hero.pos.z - b.z, d = Math.hypot(dx, dz) || 1;
    const ground = height(b.x, b.z); let hov = 1.1, eye = 6, heart = 0, fl = [null, null], spinCrown = 1;
    const face = r => { b.yaw = approachAngle(b.yaw, Math.atan2(dx, dz), r * dt); };
    const clampArena = () => { const ad = Math.hypot(b.x - A.x, b.z - A.z); if (ad > A.r - 3.2) { b.x = A.x + (b.x - A.x) / ad * (A.r - 3.2); b.z = A.z + (b.z - A.z) / ad * (A.r - 3.2); } };
    if (b.state === 'dormant') { hov = -.9; eye = 0; spinCrown = 0; }
    else if (b.state === 'wake') { hov = -.9 + (1 - Math.max(0, b.t) / 2.4) * 2; eye = 6 * (1 - Math.max(0, b.t) / 2.4); }
    else if (b.state === 'idle') {
      face(3); if (d > 7) { b.x += dx / d * 2.6 * dt; b.z += dz / d * 2.6 * dt; } clampArena();
      if (b.t <= 0) {
        b.phase = bossPhase(b.hp / b.maxHp); if (!b.queue.length) b.queue = plan();
        const n = b.queue.shift(), fast = b.phase === 3 ? .8 : 1;
        if (n === 'slam') { b.state = 'slam'; b.t = 1.05 * fast; b.tx = hero.pos.x + hero.vel.x * .25; b.tz = hero.pos.z + hero.vel.z * .25; const ad = Math.hypot(b.tx - A.x, b.tz - A.z); if (ad > A.r - 1) { b.tx = A.x + (b.tx - A.x) / ad * (A.r - 1); b.tz = A.z + (b.tz - A.z) / ad * (A.r - 1); } b.ty = height(b.tx, b.tz); b.dur = b.t; b.hand = (b.hand || 0) ^ 1; b.tele = fx.telegraph(b.tx, b.ty, b.tz, 4.2, b.t); api.sfx('warn'); }
        else if (n === 'wave') { b.state = 'wave'; b.t = .95 * fast; b.dur = b.t; api.sfx('charge'); }
        else if (n === 'charge') { b.state = 'aim'; b.t = 1.05; b.cyaw = Math.atan2(dx, dz); b.yaw = b.cyaw; b.tele = fx.telegraph(b.x, ground, b.z, 0, 1.05, { line: { w: 4.6, len: 26, yaw: b.cyaw } }); api.sfx('warn'); }
        else if (n === 'summon') { b.state = 'summon'; b.t = 1.2; b.summoned++; api.sfx('charge'); }
        else { b.state = 'tired'; b.t = 3; api.onBossTired(); }
      }
    } else if (b.state === 'slam') {
      face(2); const k = 1 - Math.max(0, b.t) / b.dur, f = new T.Vector3(b.tx - b.x, 0, b.tz - b.z).applyAxisAngle(new T.Vector3(0, 1, 0), -b.yaw);
      fl[b.hand] = k < .8 ? new T.Vector3(f.x * k, 6.5 + k * 2, f.z * k) : new T.Vector3(f.x, 8.5 - (k - .8) / .2 * 8, f.z);
      if (b.t <= 0) { hitHero(b.tx, b.tz, 4.2, 1, 1.5, b.ty); fx.shake(.7); fx.puff({ x: b.tx, y: b.ty, z: b.tz }, { n: 14, size: 1.8, speed: 5, alpha: .5 }); fx.burst({ x: b.tx, y: b.ty + .3, z: b.tz }, { n: 26, color: 'violet', speed: 9, up: 1.5, life: .5 }); api.sfx('slam'); b.state = 'slamRest'; b.t = b.queue[0] === 'slam' ? .28 : .7; b.tele = null; b.rest = f; }
    } else if (b.state === 'slamRest') { fl[b.hand] = new T.Vector3(b.rest.x, .3, b.rest.z); if (b.t <= 0) { b.state = 'idle'; b.t = .05; } }
    else if (b.state === 'wave') {
      const k = 1 - Math.max(0, b.t) / b.dur; hov = 1.1 + k * 2.6; fl = [new T.Vector3(-2.2, 4 + k * 2, .6), new T.Vector3(2.2, 4 + k * 2, .6)]; eye = 6 + k * 8;
      if (b.t <= 0) { fx.wave(b.x, ground, b.z, 10, 30); fx.shake(.6); fx.puff({ x: b.x, y: ground, z: b.z }, { n: 14, size: 2, speed: 6, alpha: .5 }); api.sfx('slam'); b.state = 'waveRest'; b.t = b.queue[0] === 'wave' ? .75 : 1.1; }
    } else if (b.state === 'waveRest') { hov = .15; fl = [new T.Vector3(-2.6, .2, 1), new T.Vector3(2.6, .2, 1)]; if (b.t <= 0) { b.state = 'idle'; b.t = .05; } }
    else if (b.state === 'aim') { hov = .7; fl = [new T.Vector3(-1.6, 2.2, 2), new T.Vector3(1.6, 2.2, 2)]; eye = 14; if (b.t <= 0) { b.state = 'dash'; b.t = .62; b.tele = null; api.sfx('dash'); } }
    else if (b.state === 'dash') {
      hov = .5; fl = [new T.Vector3(-1.4, 2, 2.6), new T.Vector3(1.4, 2, 2.6)]; b.x += Math.sin(b.cyaw) * 34 * dt; b.z += Math.cos(b.cyaw) * 34 * dt; clampArena();
      if (hitHero(b.x, b.z, 2.9, 1, 3, b.y)) fx.shake(.5);
      if (Math.random() < .7) fx.puff({ x: b.x, y: ground, z: b.z }, { n: 2, size: 1.6, alpha: .4 });
      if (b.t <= 0) { b.state = 'idle'; b.t = .8; }
    } else if (b.state === 'summon') {
      hov = 2.2; fl = [new T.Vector3(-3, 5, 0), new T.Vector3(3, 5, 0)];
      if (b.t <= 0) { for (const s of [-1, 1]) { const a = b.yaw + s * 1.4; spawn({ type: 'blob', x: b.x + Math.sin(a) * 6, z: b.z + Math.cos(a) * 6, group: 3 }, true); } b.state = 'idle'; b.t = .6; }
    } else if (b.state === 'tired') { hov = -.5; eye = 1.2; heart = 5 + Math.sin(time * 8) * 2; spinCrown = .15; fl = [new T.Vector3(-3.2, .1, .4), new T.Vector3(3.2, .1, .4)]; if (b.t <= 0) { b.state = 'idle'; b.t = .9; } }
    else if (b.state === 'dying') {
      hov = .4 + Math.sin(time * 30) * .08; eye = 3; heart = 12 * (1 - b.t / 2.6) + 4; b.flash = Math.max(b.flash, .3 + .5 * Math.sin(time * 25));
      if (Math.random() < .5) fx.burst({ x: b.x + (Math.random() - .5) * 3, y: b.y + 1 + Math.random() * 3, z: b.z + (Math.random() - .5) * 3 }, { n: 5, color: 'gold', speed: 5, life: .7, grav: -2 });
      if (b.t <= 0) { b.state = 'gone'; b.g.visible = false; const p = { x: b.x, y: b.y + 2.4, z: b.z }; fx.burst(p, { n: 110, color: 'gold', speed: 14, size: .55, life: 1.5, grav: 2, up: 4 }); fx.burst(p, { n: 50, color: 'white', speed: 9, size: .5, life: .9 }); fx.puff(p, { n: 16, color: 'dark', size: 2.4, speed: 6, alpha: .6 }); fx.shake(1); api.onBossDown(); return; }
    }
    // 고리 충격파 판정: 뛰어넘거나 회피로 통과
    for (const w of fx.waves) if (w.on && !w.hit && b.fighting) { const hd = Math.hypot(hero.pos.x - w.x, hero.pos.z - w.z); if (Math.abs(hd - w.r) < .85 && hero.pos.y - hero.ground < .85 && Math.hypot(hero.pos.x - A.x, hero.pos.z - A.z) < A.r + 2) { if (api.hurt(1, w.x, w.z)) w.hit = true; } }
    b.hover += (hov - b.hover) * Math.min(1, dt * 5); b.y = ground + Math.max(0, b.hover);
    b.g.position.set(b.x, ground + b.hover, b.z); b.g.rotation.y = b.yaw;
    b.eyes.emissiveIntensity += (eye - b.eyes.emissiveIntensity) * Math.min(1, dt * 8); b.heart.emissiveIntensity += (heart - b.heart.emissiveIntensity) * Math.min(1, dt * 6);
    b.fists.forEach((f, i) => { const t = fl[i] || new T.Vector3((i ? 1 : -1) * 3, 1.6 + Math.sin(time * 1.8 + i * 2) * .3, .8); if (fl[i]) t.y -= b.hover; b.fp[i].lerp(t, Math.min(1, dt * (b.state === 'slam' ? 22 : 9))); f.position.copy(b.fp[i]); f.rotation.x += dt * .6; });
    b.shoulders.forEach((s, i) => { s.position.y = 3.5 + Math.sin(time * 1.5 + i * 2) * .12; });
    b.crown.forEach((c, i) => { const a = time * .9 * spinCrown + i / 5 * 6.283; c.position.set(Math.cos(a) * 2.4, 5.6 + Math.sin(time * 2 + i) * .25 * spinCrown - (1 - spinCrown) * 1.2 * (b.state === 'dormant' ? 4 : 1), Math.sin(a) * 2.4 - .4); c.rotation.set(a, a * 1.3, 0); });
    b.skirt.forEach((c, i) => { c.position.y = .8 + Math.sin(time * 2.2 + i * 1.4) * .12; });
  }

  foes.update = (dt, time) => {
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i];
      if (!e.alive) { e.dying += dt * 3.2; e.g.scale.multiplyScalar(Math.max(0, 1 - dt * 9)); if (e.dying > 1) { scene.remove(e.g); list.splice(i, 1); } continue; }
      if (e.active) updateEnemy(e, dt, time);
    }
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.t += dt; const k = Math.min(1, s.t / s.dur);
      s.m.position.set(s.sx + (s.tx - s.sx) * k, s.sy + (s.ty - s.sy) * k + Math.sin(k * Math.PI) * 4.2, s.sz + (s.tz - s.sz) * k); s.m.scale.setScalar(1 + Math.sin(time * 20) * .15);
      if (Math.random() < .6) fx.glow.spawn(s.m.position.x, s.m.position.y, s.m.position.z, 0, 0, 0, .35, .3, .9, .45, 1.7, .8, 0, 0);
      if (k >= 1) { hitHero(s.tx, s.tz, 1.9, 1, 1.6, s.ty); fx.burst({ x: s.tx, y: s.ty + .3, z: s.tz }, { n: 16, color: 'violet', speed: 6, life: .45 }); api.sfx('thud'); scene.remove(s.m); shots.splice(i, 1); }
    }
    updateBoss(dt, time);
  };
  foes.reset = reset; foes.updateBoss = updateBoss;
  foes.purge = g => { for (const e of [...list]) if (e.group === g && e.alive) { e.active = true; e.g.visible = true; kill(e); } };
  return foes;
}
