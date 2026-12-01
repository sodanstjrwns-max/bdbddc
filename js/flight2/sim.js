/* ============================================================
 * 치석 플라이트 2 — 규칙(화면과 분리된 순수 모듈)
 * DOM·three.js 를 모른다. node 에서 그대로 돌릴 수 있다(scripts/test-flight2.mjs).
 *
 * 좌표: x 좌우, y 위아래(가운데가 0), z 앞쪽 거리. 주인공은 z=0 평면에서만 움직이고
 * 적은 z=spawnZ 에서 생겨 주인공 쪽(z 감소)으로 날아온다.
 * ============================================================ */
import { RULES, ENEMIES, SECTORS, ITEM_ORDER } from './data.js';

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function createSim({ seed = 1, mobile = false, ax = 12, ay = 6.4 } = {}) {
  const rnd = mulberry32(seed);
  let uid = 1;
  const s = {
    t: 0, over: false, mobile,
    ax, ay,
    // 주인공
    px: 0, py: -ay * 0.25, tx: 0, ty: -ay * 0.25, pvx: 0, pvy: 0,
    hp: RULES.maxHp, maxHp: RULES.maxHp, inv: 0, shield: 0, power: 0, fireT: 0.3,
    // 점수
    score: 0, combo: 0, maxCombo: 0, mult: 1, dodge: 0, itemCount: 0, kills: 0,
    // 충격파
    pulse: 100, pulseUses: 0, aimId: 0,
    // 진행
    sector: 0, loop: 0, phase: 'lead', phaseT: 0, sectorT: 0, spawnT: 0, itemT: mobile ? 6 : 8, bossCount: 0,
    enemies: [], shots: [], items: [], boss: null,
    events: []
  };
  const ev = (type, o) => { if (s.events.length < 400) s.events.push(Object.assign({ type }, o)); };
  const sectorDef = () => SECTORS[s.sector];

  function difficulty() {
    const L = s.loop * 3 + s.sector, p = Math.min(1, s.sectorT / sectorDef().dur);
    return {
      L, p,
      speed: Math.min(2.8, 1.2 + 0.2 * L + 0.25 * p) * (mobile ? 0.96 : 1),
      interval: Math.max(0.28, 0.95 - 0.12 * L - 0.3 * p) * (mobile ? 1.12 : 1)
    };
  }

  // ---------- 적 ----------
  function makeEnemy(type, x, y, z, speedMult, o = {}) {
    const d = ENEMIES[type];
    const e = {
      id: uid++, type, x: clamp(x, -s.ax, s.ax), y: clamp(y, -s.ay, s.ay), z,
      vx: o.vx || 0, vy: o.vy || 0, vz: d.speed * speedMult * (o.speedK || 1),
      hp: d.hp, maxHp: d.hp, r: d.r, dmg: d.dmg,
      zigzag: !!d.zigzag && !o.straight, homing: !!d.homing && !o.straight, split: !!d.split,
      zp: rnd() * Math.PI * 2, zs: 2 + rnd() * 3, za: 1.6 + rnd() * 2.6,
      passed: false, flash: 0, fromBoss: !!o.fromBoss, seed: rnd()
    };
    s.enemies.push(e);
    return e;
  }
  const randX = (k = 0.95) => (rnd() * 2 - 1) * s.ax * k;
  const randY = (k = 0.9) => (rnd() * 2 - 1) * s.ay * k;

  function spawn() {
    const d = difficulty(), def = sectorDef();
    let pool = def.pool;
    if (d.p > 0.45 || s.loop > 0) pool = pool.concat(def.late);
    const pick = () => pool[Math.floor(rnd() * pool.length)];
    const z = RULES.spawnZ;

    // 주인공 자리를 노리고 오는 적(옛 「킹받는 포인트」)
    if (s.t > 6 && rnd() < (mobile ? 0.24 : 0.3)) {
      makeEnemy(pick(), s.px + (rnd() - 0.5) * 2.4, s.py + (rnd() - 0.5) * 2.4, z, d.speed);
    }
    const r = rnd();
    // V 편대
    if ((d.L >= 1 || d.p > 0.5) && r < (mobile ? 0.06 : 0.12)) {
      const cx = randX(0.6), cy = randY(0.6);
      for (let i = 0; i < 3; i++) makeEnemy('tartar', cx + (i - 1) * 2.8, cy + (i === 1 ? 0 : 1.3), z + (i === 1 ? 0 : 9), d.speed);
      return;
    }
    // 가로 벽 — 한 칸은 비워 둔다
    if ((d.L >= 1 || d.p > 0.6) && r < (mobile ? 0.14 : 0.26)) {
      const n = mobile ? 3 : Math.min(5, 3 + Math.floor(d.L / 2)), gap = Math.floor(rnd() * (n + 1));
      const cy = clamp(s.py + (rnd() - 0.5) * 3, -s.ay * 0.85, s.ay * 0.85), type = d.L >= 2 ? 'cavity' : 'tartar';
      for (let i = 0; i <= n; i++) {
        if (i === gap) continue;
        makeEnemy(type, -s.ax * 0.9 + (i / n) * s.ax * 1.8, cy, z, d.speed, { speedK: 0.8, straight: true });
      }
      return;
    }
    let count = 1;
    if (rnd() < (mobile ? 0.2 : 0.34) + 0.06 * d.L) count++;
    if (d.L >= 3 && rnd() < 0.3) count++;
    for (let i = 0; i < count; i++) {
      // 절반은 주인공이 있는 쪽으로 — 넓은 하늘에서 적이 헛돌지 않게
      const near = rnd() < 0.5;
      const x = near ? s.px + (rnd() - 0.5) * s.ax * 0.9 : randX();
      const y = near ? s.py + (rnd() - 0.5) * s.ay * 0.9 : randY();
      makeEnemy(pick(), x, y, z + rnd() * 10, d.speed);
    }
  }

  function addScore(base) { const v = Math.round(base * s.mult); s.score += v; return v; }
  function bumpCombo() {
    s.combo++; if (s.combo > s.maxCombo) s.maxCombo = s.combo;
    if (s.combo >= RULES.comboStep && s.combo % RULES.comboStep === 0) {
      const was = s.mult; s.mult = RULES.multiplier;
      ev('mult', { combo: s.combo, fresh: was !== s.mult });
    }
  }
  function removeEnemy(e) { const i = s.enemies.indexOf(e); if (i >= 0) s.enemies.splice(i, 1); }

  function destroy(e, cause) {
    const got = addScore(ENEMIES[e.type].score);
    s.kills++; bumpCombo();
    if (cause !== 'pulse') s.pulse = Math.min(100, s.pulse + RULES.pulseKill);
    removeEnemy(e);
    ev('kill', { kind: e.type, x: e.x, y: e.y, z: e.z, score: got, combo: s.combo, cause });
    if (e.split) {
      const sp = difficulty().speed;
      for (const dx of [-1.1, 1.1]) {
        const c = makeEnemy('sugar', e.x + dx, e.y, e.z, sp, { speedK: 1.3, vx: dx * 1.6 });
        c.fromBoss = e.fromBoss;
      }
    }
  }

  function hurt(dmg, e) {
    s.hp -= dmg; s.combo = 0; s.mult = 1; s.inv = RULES.invincible;
    ev('hurt', { hp: Math.max(0, s.hp), dmg, kind: e ? e.type : '', x: s.px, y: s.py });
    if (s.hp <= 0) { s.hp = 0; s.over = true; ev('over', {}); }
  }

  // ---------- 보스 ----------
  function startBoss() {
    const b = sectorDef().boss;
    const hp = Math.round(b.hp * (1 + 0.5 * s.loop));
    s.boss = { id: uid++, key: b.key, name: b.name, x: 0, y: s.ay * 0.15, z: RULES.spawnZ + 20, r: b.r, hp, maxHp: hp, t: 0, atkT: 1.4, n: 0, flash: 0, entering: true };
    s.phase = 'boss'; s.phaseT = 0;
    ev('bossIn', { key: b.key, name: b.name });
  }
  function aimed(type, b, tx, ty, o = {}) {
    const d = ENEMIES[type], sm = difficulty().speed * (o.speedK || 1);
    const tt = b.z / (d.speed * sm);
    return makeEnemy(type, b.x + (o.ox || 0), b.y + (o.oy || 0), b.z - 2, sm / (o.speedK || 1), {
      vx: (tx - b.x - (o.ox || 0)) / tt, vy: (ty - b.y - (o.oy || 0)) / tt, speedK: o.speedK || 1, straight: !o.wild, fromBoss: true
    });
  }
  function bossAttack(b) {
    const half = b.hp < b.maxHp * 0.5;
    b.n++;
    if (b.key === 'tartarKing') {
      if (b.n % 3 === 0) {
        const n = mobile ? 3 : 5, gap = Math.floor(rnd() * (n + 1));
        for (let i = 0; i <= n; i++) if (i !== gap) aimed('sugar', b, -s.ax * 0.9 + (i / n) * s.ax * 1.8, s.py, { speedK: 0.8 });
      } else {
        for (const dx of half ? [-4.4, 0, 4.4] : [-4.4, 0]) aimed('tartar', b, s.px + dx * (rnd() < 0.5 ? 1 : -1), s.py + (rnd() - 0.5) * 2, { speedK: 1.25 });
      }
      return half ? 1.7 : 2.3;
    }
    if (b.key === 'sodaTyrant') {
      const n = (half ? 8 : 6) - (mobile ? 2 : 0), rad = 3.6 + (b.n % 2) * 2.2, rot = rnd() * 6.28;
      for (let i = 0; i < n; i++) aimed('sugar', b, s.px + Math.cos(rot + i / n * 6.283) * rad, s.py + Math.sin(rot + i / n * 6.283) * rad, { speedK: 0.8 });
      if (b.n % 2 === 0) aimed('sugar', b, s.px, s.py, { speedK: 0.95 });
      if (b.n % 3 === 0) for (const ox of [-3, 3]) aimed('plaque', b, s.px, s.py, { ox, wild: true, speedK: 0.9 });
      return half ? 1.5 : 2.0;
    }
    // coffeeKing
    if (b.n % 2 === 1) {
      for (const dx of [-2.3, 2.3]) aimed('coffee', b, s.px + dx, s.py, { speedK: 1.2 });
    } else {
      const n = mobile ? 3 : 5;
      for (let i = 0; i < n; i++) aimed('cavity', b, s.px + (i - (n - 1) / 2) * 3.6, s.py + (rnd() - 0.5) * 1.5, { speedK: 1.0, wild: i % 2 === 0 });
    }
    if (half && b.n % 4 === 0) aimed('soda', b, s.px, s.py, { speedK: 1.4 });
    return half ? 1.55 : 2.1;
  }
  function killBoss(b) {
    const def = sectorDef().boss;
    const got = addScore(def.score);
    s.kills++; s.bossCount++; bumpCombo();
    ev('bossDown', { key: b.key, name: b.name, x: b.x, y: b.y, z: b.z, score: got });
    for (const e of s.enemies) ev('wipe', { kind: e.type, x: e.x, y: e.y, z: e.z });
    s.enemies.length = 0;
    s.items.push({ id: uid++, type: s.hp < s.maxHp ? 'fluoride' : 'toothbrush', x: clamp(b.x, -s.ax * 0.7, s.ax * 0.7), y: clamp(b.y, -s.ay * 0.7, s.ay * 0.7), z: b.z, vz: 30 });
    s.boss = null; s.phase = 'clear'; s.phaseT = 0;
  }
  function damageBoss(b, n, cause) {
    if (b.entering) return;
    b.hp -= n; b.flash = 0.12;
    ev('bossHit', { x: b.x, y: b.y, z: b.z, n, cause, left: Math.max(0, b.hp) / b.maxHp });
    if (b.hp <= 0) killBoss(b);
  }

  // ---------- 탄 ----------
  function pickTarget(x, y, skip) {
    let best = null, bd = 1e9;
    for (const e of s.enemies) {
      if (e.z < 3 || e.z > 125 || e.id === skip) continue;
      const d = Math.hypot(e.x - x, e.y - y), lim = RULES.aimBase + e.z * RULES.aimGrow + e.r;
      if (d > lim) continue;
      const w = d + e.z * 0.03;
      if (w < bd) { bd = w; best = e; }
    }
    const b = s.boss;
    if (!best && b && !b.entering && b.id !== skip && Math.hypot(b.x - x, b.y - y) < b.r + 3.4) best = b;
    return best;
  }
  function fire() {
    const lanes = s.power > 0 ? [0, -1, 1] : [0];
    let first = 0;
    for (const lane of lanes) {
      const t = pickTarget(s.px + lane * 2.2, s.py, lane ? first : 0);
      if (!lane) { first = t ? t.id : 0; s.aimId = first; }
      s.shots.push({ id: uid++, x: s.px + lane * 0.5, y: s.py + 0.1, z: 1.2, vx: lane * 9, vy: 0, tid: t ? t.id : 0, life: RULES.bulletLife });
    }
    ev('fire', { n: lanes.length, x: s.px, y: s.py });
  }
  function stepShots(dt) {
    const V = RULES.bulletSpeed, b = s.boss;
    for (let i = s.shots.length - 1; i >= 0; i--) {
      const m = s.shots[i];
      let t = null;
      if (m.tid) {
        if (b && b.id === m.tid) t = b; else for (const e of s.enemies) if (e.id === m.tid) { t = e; break; }
        if (!t || t.z < m.z - 1) { m.tid = 0; t = null; }
      }
      if (t) {
        const tt = Math.max(0.02, (t.z - m.z) / (V + (t.vz || 0)));
        let wx = (t.x - m.x) / tt, wy = (t.y - m.y) / tt;
        const mag = Math.hypot(wx, wy);
        if (mag > RULES.aimTurn) { wx *= RULES.aimTurn / mag; wy *= RULES.aimTurn / mag; }
        m.vx = wx; m.vy = wy;
      } else { m.vx *= 1 - Math.min(1, dt * 3); m.vy *= 1 - Math.min(1, dt * 3); }
      const z0 = m.z;
      m.x += m.vx * dt; m.y += m.vy * dt; m.z += V * dt; m.life -= dt;
      let hit = false;
      for (let k = s.enemies.length - 1; k >= 0; k--) {
        const e = s.enemies[k];
        if (e.z < z0 - e.r - 1 || e.z > m.z + e.r + 1) continue;
        if (Math.hypot(e.x - m.x, e.y - m.y) > e.r + 0.42) continue;
        e.hp -= RULES.shotDamage; hit = true;
        if (e.hp <= 0) destroy(e, 'shot'); else { e.flash = 0.15; ev('hit', { kind: e.type, x: m.x, y: m.y, z: e.z }); }
        break;
      }
      if (!hit && b && !b.entering && b.z >= z0 - 2 && b.z <= m.z + 2 && Math.hypot(b.x - m.x, b.y - m.y) < b.r * 0.92) {
        hit = true; damageBoss(b, RULES.shotDamage, 'shot');
      }
      if (hit || m.life <= 0 || m.z > RULES.spawnZ + 20) s.shots.splice(i, 1);
    }
  }

  // ---------- 충격파 ----------
  function firePulse() {
    if (s.over || s.pulse < 100) return false;
    s.pulse = 0; s.pulseUses++;
    s.shield = Math.max(s.shield, RULES.pulseShield);
    const targets = s.enemies.filter((e) => e.z < RULES.pulseZ && Math.hypot(e.x - s.px, e.y - s.py) <= RULES.pulseR + e.z * 0.12);
    ev('pulse', { x: s.px, y: s.py, n: targets.length });
    // 먼저 대상 목록을 굳힌다 — 커피가 터져 나온 당분은 같은 충격파에 다시 맞지 않는다(옛 규칙)
    for (const e of targets) {
      if (s.enemies.indexOf(e) < 0) continue;
      e.hp -= RULES.pulseDamage; e.flash = 0.15;
      if (e.hp <= 0) destroy(e, 'pulse');
    }
    if (s.boss && !s.boss.entering && s.boss.z < RULES.pulseZ + 4) damageBoss(s.boss, RULES.pulseBossDamage, 'pulse');
    return true;
  }

  // ---------- 아이템 ----------
  function spawnItem() {
    let type;
    const r = rnd();
    if (s.hp < s.maxHp && r < 0.42) type = 'fluoride';
    else type = ITEM_ORDER[Math.floor(rnd() * ITEM_ORDER.length)];
    s.items.push({ id: uid++, type, x: randX(0.7), y: randY(0.7), z: RULES.spawnZ, vz: 30 });
  }
  function collect(it) {
    s.itemCount++;
    const got = addScore(RULES.itemScore);
    if (it.type === 'toothbrush') {
      s.power = RULES.powerTime; s.shield = Math.max(s.shield, RULES.powerShield); s.fireT = 0;
    } else if (it.type === 'floss') {
      for (const e of s.enemies) { addScore(RULES.flossScore); s.kills++; ev('wipe', { kind: e.type, x: e.x, y: e.y, z: e.z, scored: true }); }
      s.enemies.length = 0;
      if (s.boss) damageBoss(s.boss, 15, 'floss');
    } else if (it.type === 'fluoride') {
      s.hp = Math.min(s.maxHp, s.hp + 1);
    }
    ev('item', { kind: it.type, x: it.x, y: it.y, score: got, hp: s.hp });
  }

  // ---------- 한 걸음 ----------
  function step(dt, input) {
    if (s.over) return;
    dt = Math.min(dt, 0.05);
    s.t += dt;
    s.score += RULES.timeScore * dt * s.mult;

    // 주인공
    if (input) {
      if (input.kx || input.ky) { s.tx += input.kx * 24 * dt; s.ty += input.ky * 20 * dt; }
      if (input.tx != null) { s.tx = input.tx; s.ty = input.ty; }
    }
    s.tx = clamp(s.tx, -s.ax, s.ax); s.ty = clamp(s.ty, -s.ay, s.ay);
    const k = 1 - Math.exp(-dt * 13), ox = s.px, oy = s.py;
    s.px += (s.tx - s.px) * k; s.py += (s.ty - s.py) * k;
    s.pvx = (s.px - ox) / dt; s.pvy = (s.py - oy) / dt;

    if (s.inv > 0) s.inv = Math.max(0, s.inv - dt);
    if (s.shield > 0) s.shield = Math.max(0, s.shield - dt);
    if (s.power > 0) { s.power = Math.max(0, s.power - dt); if (s.power === 0) ev('powerEnd', {}); }

    // 구간 진행
    s.phaseT += dt;
    if (s.phase === 'lead') {
      if (s.phaseT >= RULES.leadIn) { s.phase = 'cruise'; s.phaseT = 0; ev('sector', { index: s.sector, loop: s.loop, first: true }); }
    } else if (s.phase === 'cruise') {
      s.sectorT += dt; s.spawnT += dt;
      const d = difficulty();
      while (s.spawnT >= d.interval) { s.spawnT -= d.interval; spawn(); }
      if (s.sectorT >= sectorDef().dur) { s.phase = 'warn'; s.phaseT = 0; ev('warn', { key: sectorDef().boss.key, name: sectorDef().boss.name }); }
    } else if (s.phase === 'warn') {
      if (s.phaseT >= RULES.warnTime) startBoss();
    } else if (s.phase === 'clear') {
      if (s.phaseT >= RULES.clearTime) {
        s.sector++; if (s.sector >= SECTORS.length) { s.sector = 0; s.loop++; }
        s.sectorT = 0; s.spawnT = 0; s.phase = 'cruise'; s.phaseT = 0;
        ev('sector', { index: s.sector, loop: s.loop, first: false });
      }
    }

    // 보스
    const b = s.boss;
    if (b) {
      b.t += dt; if (b.flash > 0) b.flash -= dt;
      if (b.entering) {
        b.z -= (RULES.spawnZ + 20 - RULES.bossZ) / 2.4 * dt;
        if (b.z <= RULES.bossZ) { b.z = RULES.bossZ; b.entering = false; b.t = 0; ev('bossReady', { key: b.key }); }
      } else {
        b.x = Math.sin(b.t * 0.62) * s.ax * 0.55; b.y = s.ay * 0.12 + Math.sin(b.t * 0.97 + 1) * s.ay * 0.38;
        b.atkT -= dt * (b.t > 35 ? 1.4 : 1);
        if (b.atkT <= 0) b.atkT = bossAttack(b);
      }
    }

    // 적
    const PR = RULES.playerR;
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      const e = s.enemies[i];
      e.z -= e.vz * dt; e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.flash > 0) e.flash -= dt;
      if (e.zigzag) { e.zp += e.zs * dt; e.x += Math.sin(e.zp) * e.za * dt; }
      if (e.homing && e.z > 10) {
        const h = (mobile ? 0.45 : 1.1) * dt;
        e.x += (s.px - e.x) * h; e.y += (s.py - e.y) * h;
      }
      if (!e.fromBoss || e.zigzag) { e.x = clamp(e.x, -s.ax - 1, s.ax + 1); e.y = clamp(e.y, -s.ay - 1, s.ay + 1); }
      if (!e.passed && e.z <= 1.3) {
        const d = Math.hypot(e.x - s.px, e.y - s.py);
        if (d < e.r + PR) {
          if (s.shield > 0) {
            const got = addScore(RULES.shieldScore);
            s.enemies.splice(i, 1); ev('shieldKill', { kind: e.type, x: e.x, y: e.y, z: e.z, score: got });
            continue;
          }
          if (s.inv <= 0) { s.enemies.splice(i, 1); hurt(e.dmg, e); if (s.over) return; continue; }
        }
        if (e.z < -1.3) {
          e.passed = true;
          if (d < e.r + PR + RULES.nearR && d >= e.r + PR) {
            s.dodge++;
            const got = addScore(RULES.nearScore);
            bumpCombo();
            ev('near', { x: s.px, y: s.py, score: got, combo: s.combo });
          }
        }
      }
      if (e.z < -16) s.enemies.splice(i, 1);
    }

    // 연사
    s.fireT -= dt;
    if (s.fireT <= 0) { s.fireT += s.power > 0 ? RULES.powerInterval : RULES.fireInterval; if (s.fireT < 0) s.fireT = 0; fire(); }
    stepShots(dt);
    if (s.over) return;

    // 아이템
    if (s.phase === 'cruise' || s.phase === 'boss') {
      s.itemT -= dt;
      if (s.itemT <= 0) { s.itemT = (mobile ? 7.5 : 10) + rnd() * 4; spawnItem(); }
    }
    for (let i = s.items.length - 1; i >= 0; i--) {
      const it = s.items[i];
      it.z -= it.vz * dt;
      const dx = s.px - it.x, dy = s.py - it.y, d = Math.hypot(dx, dy);
      if (it.z < 34 && d < 6 && d > 0.01) { const pull = Math.min(d, 5.5 * dt); it.x += dx / d * pull; it.y += dy / d * pull; }
      if (it.z <= 1.8 && it.z >= -2.2 && d < 2.1) { s.items.splice(i, 1); collect(it); continue; }
      if (it.z < -14) s.items.splice(i, 1);
    }

    // 충격파 충전
    if (s.pulse < 100) { s.pulse = Math.min(100, s.pulse + 100 / RULES.pulseTime * dt); if (s.pulse >= 100) ev('pulseReady', {}); }
  }

  return {
    state: s, step, firePulse, difficulty,
    setBounds(ax2, ay2) { s.ax = ax2; s.ay = ay2; },
    // 검사·개발 확인용
    _spawn: makeEnemy, _item(type, x, y, z) { s.items.push({ id: uid++, type, x, y, z, vz: 30 }); },
    _toBoss() { if (s.phase === 'lead' || s.phase === 'cruise') { s.phase = 'cruise'; s.sectorT = sectorDef().dur; } },
    _hurt: (n = 1) => hurt(n, null)
  };
}
