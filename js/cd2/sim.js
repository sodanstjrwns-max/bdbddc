/* ============================================================
 * 충치 디펜스 2 — 규칙 엔진 (순수 모듈)
 * DOM·three.js 를 쓰지 않는다. 화면은 state 를 읽고 events 를 비워 가며 그린다.
 * node 에서 그대로 돌릴 수 있다 → scripts/test-cd2.mjs
 * ============================================================ */
import { LW, LH, TOWERS, STAGES, buildWaves, enemyScale, BRUSH_TIME, RULES, COPY, unitDef } from './data.js';

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* 정규 좌표 꺾은선 → 부드러운 길(캣멀-롬) + 거리로 위치 찾기 */
export function makePath(norm) {
  const P = norm.map(([x, y]) => [x * LW, y * LH]);
  const pts = [];
  const SUB = 14;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let s = 0; s < SUB; s++) {
      const t = s / SUB, t2 = t * t, t3 = t2 * t;
      pts.push([
        0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
      ]);
    }
  }
  pts.push(P[P.length - 1].slice());
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1];
  function at(d) {
    d = Math.max(0, Math.min(total, d));
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
    const seg = cum[hi] - cum[lo] || 1, f = (d - cum[lo]) / seg;
    const ax = pts[lo][0], ay = pts[lo][1], bx = pts[hi][0], by = pts[hi][1];
    const dx = (bx - ax) / seg, dy = (by - ay) / seg;
    return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f, dx, dy };
  }
  return { pts, total, at };
}

export function createSim(stageId, opts = {}) {
  const stageDef = STAGES[stageId - 1];
  if (!stageDef) throw new Error('unknown stage ' + stageId);
  const rng = mulberry32(opts.seed == null ? 20261130 + stageId : opts.seed);
  const paths = stageDef.paths.map(makePath);
  const waves = buildWaves(stageId);
  const total = waves.length;
  let uid = 1;

  const S = {
    stage: stageId, stageDef, paths, totalWaves: total,
    phase: 'ready',            // ready → wave ↔ between → over | clear
    gold: stageDef.gold, lives: stageDef.lives, maxLives: stageDef.lives,
    waveIdx: 0,                // 막아 낸 웨이브 수
    score: 0, kills: 0, time: 0, playSeconds: 0,
    brushCharges: BRUSH_TIME.startCharges, brushProgress: 0,
    brush: null,               // { t, pos, full, id }
    weakenNext: false, waveHpMul: 1,
    autoNext: 0, spawning: false, waveTimer: 0,
    enemies: [], towers: [], zones: [], shots: [],
    spots: stageDef.spots.map(([x, y], i) => ({ id: i, x: x * LW, y: y * LH, tower: null, corrupted: false })),
    base: (() => { const p = paths[0].at(paths[0].total); return { x: p.x, y: p.y }; })(),
    events: []
  };
  const spawnQueue = [];       // { type, at, pathIdx }
  const timers = [];           // { at, fn }
  const warned = {};
  let brushId = 0;

  const emit = (t, d) => { S.events.push(Object.assign({ t }, d)); };
  const toast = (msg, cls) => emit('toast', { msg, cls: cls || 'info' });
  const d2 = (a, b) => { const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy; };
  const lvOf = (t) => t.def.levels[t.level];

  // ---------- 웨이브 ----------
  function nextWaveInfo() {
    const idx = S.waveIdx + (S.phase === 'wave' ? 1 : 0);
    const groups = waves[idx];
    if (!groups) return [];
    const map = new Map();
    groups.forEach(([type, count]) => map.set(type, (map.get(type) || 0) + count));
    return [...map].map(([type, count]) => { const d = unitDef(type); return { type, name: d.name, count, boss: !!d.boss }; });
  }

  function startWave() {
    if (S.phase !== 'ready' && S.phase !== 'between') return { ok: false };
    if (S.waveIdx >= total) return { ok: false };
    let bonus = 0;
    if (S.phase === 'between' && S.autoNext > 0.5) {
      bonus = Math.ceil(S.autoNext) * RULES.earlyBonusPerSec;
      S.gold += bonus;
    }
    S.phase = 'wave'; S.spawning = true; S.waveTimer = 0; S.autoNext = 0;
    S.waveHpMul = S.weakenNext ? BRUSH_TIME.weaken : 1; S.weakenNext = false;
    spawnQueue.length = 0;
    const groups = waves[S.waveIdx];
    let boss = null; const has = {};
    groups.forEach(([type, count, interval, delay]) => {
      const def = unitDef(type);
      if (def.boss) boss = def;
      has[type] = true;
      for (let i = 0; i < count; i++) spawnQueue.push({ type, at: (delay || 0) + i * interval, pathIdx: i % paths.length });
    });
    spawnQueue.sort((a, b) => a.at - b.at);
    emit('waveStart', { wave: S.waveIdx + 1, boss, bonus, weakened: S.waveHpMul < 1 });
    if (!boss) {
      if (has.calculus && S.waveIdx > 0 && !warned.calculus) { warned.calculus = 1; toast(COPY.calculusWarn, 'warn'); }
      else if (has.ninja && !warned.ninja) { warned.ninja = 1; toast(COPY.ninjaWarn, 'warn'); }
      else if (has.bat && !warned.bat) { warned.bat = 1; toast(COPY.batWarn, 'warn'); }
      else toast(COPY.waveWarn[Math.min(Math.floor(S.waveIdx / 4), COPY.waveWarn.length - 1)], 'info');
    }
    return { ok: true, bonus };
  }

  function endWave() {
    S.waveIdx++;
    const g = RULES.waveGold(S.waveIdx);
    S.score += RULES.waveScore(S.waveIdx);
    S.gold += g;
    let charged = false;
    S.brushProgress++;
    if (S.brushProgress >= BRUSH_TIME.chargeWaves) {
      S.brushProgress = 0;
      if (S.brushCharges < BRUSH_TIME.maxCharges) { S.brushCharges++; charged = true; }
    }
    // 고농도 불소(3단계)가 있으면 웨이브를 막을 때마다 성채 HP 1 회복
    let healed = false;
    if (S.lives < S.maxLives && S.towers.some((t) => lvOf(t).regen)) { S.lives++; healed = true; }
    if (S.waveIdx >= total) {
      S.phase = 'clear';
      S.score += S.lives * RULES.lifeScore;
      emit('waveClear', { wave: S.waveIdx, gold: g, charged, healed, last: true });
      emit('clear', {});
    } else {
      S.phase = 'between';
      S.autoNext = RULES.autoNext;
      emit('waveClear', { wave: S.waveIdx, gold: g, charged, healed, last: false });
    }
  }

  // ---------- 적 ----------
  function spawnEnemy(type, pathIdx, from) {
    const def = unitDef(type);
    const sc = enemyScale(stageId, S.waveIdx + 1);
    const mul = sc.hp * (def.boss ? 1 : sc.swarm) * S.waveHpMul * (from ? 0.55 : 1);
    const path = paths[pathIdx % paths.length];
    const e = {
      id: uid++, type, def, boss: !!def.boss,
      hp: def.hp * mul, maxHp: def.hp * mul,
      baseSpeed: def.speed * sc.speed, slowF: 1, stunT: 0,
      dist: from ? Math.max(0, from.dist - 10 - rng() * 30) : 0,
      path, pathIdx: pathIdx % paths.length,
      off: def.boss ? 0 : (rng() - 0.5) * 16,
      x: 0, y: 0, dx: 0, dy: 1,
      gold: Math.round(def.gold * sc.gold),
      alive: true, detected: !def.stealth, hitT: 0,
      shootCd: def.shooter ? 1.2 : 0, skillCd: def.boss ? 3 : 0, brushed: 0
    };
    place(e);
    S.enemies.push(e);
    emit('spawn', { e, summoned: !!from });
    return e;
  }
  function place(e) {
    const p = e.path.at(e.dist);
    e.x = p.x - p.dy * e.off; e.y = p.y + p.dx * e.off; e.dx = p.dx; e.dy = p.dy;
  }

  function damage(e, dmg, by, ignoreArmor) {
    if (!e.alive) return;
    const armor = ignoreArmor ? 0 : (e.def.armor || 0);
    const real = Math.max(1, dmg - armor);
    e.hp -= real; e.hitT = 0.09;
    if (e.hp <= 0) kill(e, by);
  }
  function kill(e, by) {
    e.alive = false; e.hp = 0;
    S.kills++;
    if (by) by.kills++;
    S.gold += e.gold;
    S.score += e.gold * RULES.killScoreMul + (e.boss ? RULES.bossScore : 0);
    if (e.def.corrodeOnDeath) {
      const z = { id: uid++, x: e.x, y: e.y, r: RULES.corrodeRadius, life: RULES.corrodeLife };
      S.zones.push(z); emit('zone', { z });
    }
    emit('kill', { e, by, gold: e.gold });
    if (e.boss) toast(COPY.bossClear[Math.floor(rng() * COPY.bossClear.length)], 'good');
  }

  function bossSkill(e) {
    const sk = e.def.skill;
    if (sk === 'acidRain') {
      const ok = S.towers.filter((t) => t.stunned <= 0);
      if (!ok.length) return;
      const t = ok[Math.floor(rng() * ok.length)];
      t.stunned = 3.2;
      emit('bossSkill', { e, skill: sk, tower: t });
      toast('산성비! 타워가 침식되어 잠시 마비됩니다!', 'warn');
    } else if (sk === 'summon') {
      for (let i = 0; i < 3; i++) timers.push({ at: S.time + i * 0.35, fn: () => { if (e.alive) spawnEnemy('mutans', e.pathIdx, e); } });
      emit('bossSkill', { e, skill: sk });
    } else if (sk === 'corrupt') {
      const free = S.spots.filter((s) => !s.tower && !s.corrupted);
      if (!free.length) return;
      const s = free[Math.floor(rng() * free.length)];
      s.corrupted = true;
      emit('bossSkill', { e, skill: sk, spot: s });
      toast('치주염이 타일을 잠식했습니다! 설치 지점이 줄어듭니다!', 'warn');
    }
  }

  // ---------- 타워 ----------
  function build(spotId, type) {
    const spot = S.spots[spotId], def = TOWERS[type];
    if (!spot || !def) return { ok: false, reason: 'invalid' };
    if (S.phase === 'over' || S.phase === 'clear') return { ok: false, reason: 'ended' };
    if (spot.tower) return { ok: false, reason: 'occupied' };
    if (spot.corrupted) { toast('치주염에 잠식된 타일입니다!', 'warn'); return { ok: false, reason: 'corrupted' }; }
    const cost = def.levels[0].cost;
    if (S.gold < cost) { toast('골드가 부족합니다!', 'warn'); return { ok: false, reason: 'gold' }; }
    S.gold -= cost;
    const t = { id: uid++, type, def, level: 0, spot, x: spot.x, y: spot.y, cd: 0.2, incomeCd: def.levels[0].rate, stunned: 0, slowed: false, kills: 0, aim: Math.PI / 2, spent: cost };
    spot.tower = t; S.towers.push(t);
    emit('build', { tower: t });
    if (!warned['tip_' + type]) { warned['tip_' + type] = 1; toast(def.name + ' 배치! — ' + def.eduTip, 'edu'); }   // 종류마다 처음 한 번만
    return { ok: true, tower: t };
  }
  function upgrade(towerId) {
    const t = S.towers.find((x) => x.id === towerId);
    if (!t) return { ok: false, reason: 'invalid' };
    const next = t.def.levels[t.level + 1];
    if (!next) return { ok: false, reason: 'max' };
    if (S.gold < next.cost) { toast('골드가 부족합니다!', 'warn'); return { ok: false, reason: 'gold' }; }
    S.gold -= next.cost; t.spent += next.cost; t.level++;
    emit('upgrade', { tower: t });
    return { ok: true, tower: t };
  }
  function sellValue(t) { return Math.floor(t.spent * RULES.sellRate); }
  function sell(towerId) {
    const i = S.towers.findIndex((x) => x.id === towerId);
    if (i < 0) return { ok: false, reason: 'invalid' };
    const t = S.towers[i], v = sellValue(t);
    S.gold += v; t.spot.tower = null; t.sold = true; S.towers.splice(i, 1);
    emit('sell', { tower: t, value: v });
    return { ok: true, value: v };
  }

  // ---------- 양치 타임 ----------
  function useBrush() {
    if (S.brushCharges <= 0 || S.brush) return { ok: false };
    if (S.phase === 'over' || S.phase === 'clear') return { ok: false };
    S.brushCharges--;
    const full = S.phase !== 'wave';       // 웨이브 사이 = 다음 웨이브 약화
    S.brush = { t: 0, pos: -40, full, id: ++brushId };
    S.zones.forEach((z) => { z.life = Math.min(z.life, 0.3); });
    let cleansed = 0;
    if (full) {
      S.weakenNext = true;
      S.spots.forEach((s) => { if (s.corrupted) { s.corrupted = false; cleansed++; } });
    }
    emit('brush', { full, cleansed });
    toast(full ? '양치 타임 — 다음 웨이브의 세균이 약해진 채로 등장합니다.' : '양치 타임 — 전장의 세균을 쓸어냅니다!', 'good');
    return { ok: true, full };
  }

  // ---------- 한 걸음 ----------
  function step(dt, realDt) {
    if (S.phase === 'over' || S.phase === 'clear') return;
    S.time += dt;
    if (S.phase === 'wave' || S.phase === 'between') S.playSeconds += (realDt == null ? dt : realDt);

    for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= S.time) { const f = timers[i].fn; timers.splice(i, 1); f(); }

    if (S.phase === 'between' && S.autoNext > 0) { S.autoNext -= dt; if (S.autoNext <= 0) startWave(); }

    if (S.spawning) {
      S.waveTimer += dt;
      while (spawnQueue.length && spawnQueue[0].at <= S.waveTimer) { const s = spawnQueue.shift(); spawnEnemy(s.type, s.pathIdx); }
      if (!spawnQueue.length) S.spawning = false;
    }

    // 양치 타임 파도
    if (S.brush) {
      const b = S.brush;
      b.t += dt; b.pos = -40 + (LH + 80) * (b.t / BRUSH_TIME.duration);
      if (!b.full) {
        for (const e of S.enemies) {
          if (!e.alive || e.brushed === b.id) continue;
          if (Math.abs(e.y - b.pos) < 32) {
            e.brushed = b.id;
            e.stunT = Math.max(e.stunT, e.boss ? BRUSH_TIME.stunBoss : BRUSH_TIME.stun);
            damage(e, BRUSH_TIME.dmgFlat + e.maxHp * (e.boss ? BRUSH_TIME.dmgPctBoss : BRUSH_TIME.dmgPct), null, true);
            emit('brushHit', { e });
          }
        }
      }
      if (b.t >= BRUSH_TIME.duration) { S.brush = null; emit('brushEnd', {}); }
    }

    // 부식 장판
    for (let i = S.zones.length - 1; i >= 0; i--) { S.zones[i].life -= dt; if (S.zones[i].life <= 0) S.zones.splice(i, 1); }

    // 적
    for (let i = S.enemies.length - 1; i >= 0; i--) {
      const e = S.enemies[i];
      if (!e.alive) { S.enemies.splice(i, 1); continue; }
      if (e.hitT > 0) e.hitT -= dt;
      let slow = 1, det = !e.def.stealth;
      for (const t of S.towers) {
        if (t.stunned > 0) continue;
        const lv = lvOf(t);
        if (t.def.type === 'aura' && d2(t, e) <= lv.range * lv.range) slow = Math.min(slow, 1 - lv.slow);
        if (!det) { if (t.def.detectsGlobal) det = true; else if (t.def.detects && d2(t, e) <= lv.range * lv.range) det = true; }
      }
      e.slowF = slow; e.detected = det;
      if (e.boss) { e.skillCd -= dt; if (e.skillCd <= 0) { e.skillCd = e.def.skillRate; bossSkill(e); } }
      if (e.def.shooter) {
        e.shootCd -= dt;
        if (e.shootCd <= 0) {
          let best = null, bd = e.def.shootRange * e.def.shootRange;
          for (const t of S.towers) { if (t.stunned > 0 || t.targeted > S.time) continue; const d = d2(t, e); if (d <= bd) { bd = d; best = t; } }
          if (best) {
            e.shootCd = e.def.shootRate; best.targeted = S.time + 0.5;
            S.shots.push({ tower: best, t: 0.45 });
            emit('acidShot', { e, tower: best, dur: 0.45 });
          }
        }
      }
      if (e.stunT > 0) { e.stunT -= dt; continue; }
      e.dist += e.baseSpeed * slow * dt;
      place(e);
      if (e.dist >= e.path.total - 4) {
        e.alive = false; S.enemies.splice(i, 1);
        S.lives -= e.def.dmgToBase;
        emit('leak', { e, dmg: e.def.dmgToBase });
        if (S.lives <= 0) { S.lives = 0; S.phase = 'over'; emit('over', {}); return; }
      }
    }

    // 날아가는 산성탄
    for (let i = S.shots.length - 1; i >= 0; i--) {
      const s = S.shots[i]; s.t -= dt;
      if (s.t <= 0) { S.shots.splice(i, 1); if (!s.tower.sold) { s.tower.stunned = Math.max(s.tower.stunned, 1.4); emit('stun', { tower: s.tower }); } }
    }

    // 타워
    for (const t of S.towers) {
      const lv = lvOf(t);
      if (t.stunned > 0) { t.stunned -= dt; continue; }
      t.slowed = S.zones.some((z) => d2(z, t) <= z.r * z.r);
      const rate = t.slowed ? (1 - RULES.corrodeSlow) : 1;
      const kind = t.def.type;
      if (kind === 'support') {
        if (S.phase !== 'wave') continue;           // 전투 중에만 수급(대기 중 무한 수급 방지)
        t.incomeCd -= dt;
        if (t.incomeCd <= 0) { t.incomeCd = lv.rate; S.gold += lv.income; emit('income', { tower: t, amount: lv.income }); }
        continue;
      }
      t.cd -= dt * rate;
      if (t.cd > 0) continue;
      const r2 = lv.range * lv.range;
      if (kind === 'aura') {
        let hit = 0;
        for (const e of S.enemies) { if (e.alive && e.detected && d2(t, e) <= r2) { damage(e, lv.dmg, t, true); hit++; } }
        t.cd = lv.rate;
        if (hit) emit('fire', { kind, tower: t, range: lv.range });
      } else if (kind === 'melee') {
        let any = false;
        for (const e of S.enemies) if (e.alive && !e.def.flying && e.detected && d2(t, e) <= r2) { any = true; break; }
        if (!any) continue;
        t.cd = lv.rate;
        for (const e of S.enemies) if (e.alive && !e.def.flying && d2(t, e) <= r2) damage(e, lv.dmg, t);
        emit('fire', { kind, tower: t, range: lv.range });
      } else if (kind === 'nova') {
        let any = false;
        for (const e of S.enemies) if (e.alive && e.detected && d2(t, e) <= r2) { any = true; break; }
        if (!any) continue;
        t.cd = lv.rate;
        for (const e of S.enemies) {
          if (!e.alive || d2(t, e) > r2) continue;
          damage(e, e.def.weakToNova ? lv.dmg * lv.vsArmor : lv.dmg, t, true);
          if (e.alive && !e.boss) { e.dist = Math.max(0, e.dist - RULES.knockback); place(e); }
        }
        emit('fire', { kind, tower: t, range: lv.range });
      } else if (kind === 'snipe') {
        let target = null, best = -1;
        for (const e of S.enemies) {
          if (!e.alive || !e.detected || d2(t, e) > r2) continue;
          const pr = e.dist / e.path.total;
          if (pr > best) { best = pr; target = e; }
        }
        if (!target) continue;
        t.cd = lv.rate;
        t.aim = Math.atan2(target.y - t.y, target.x - t.x);
        const tx = target.x, ty = target.y, pierced = [];
        damage(target, lv.dmg, t);
        if (lv.pierce) {
          const dx = tx - t.x, dy = ty - t.y, dd = dx * dx + dy * dy || 1;
          let n = 0;
          for (const e of S.enemies) {
            if (n >= lv.pierce) break;
            if (!e.alive || e === target) continue;
            const ex = e.x - t.x, ey = e.y - t.y, dot = (ex * dx + ey * dy) / dd;
            if (dot > 0 && dot < 1.4) {
              const px = t.x + dx * dot, py = t.y + dy * dot;
              if ((e.x - px) ** 2 + (e.y - py) ** 2 < 500) { pierced.push({ x: e.x, y: e.y }); damage(e, lv.dmg * 0.7, t); n++; }
            }
          }
        }
        emit('fire', { kind, tower: t, tx, ty, flying: !!target.def.flying, pierced });
      }
    }

    if (S.phase === 'wave' && !S.spawning && S.enemies.length === 0 && !timers.length) endWave();
  }

  function result() {
    return {
      stage: stageId, score: Math.floor(S.score),
      wave: Math.min(S.waveIdx + 1, total), totalWaves: total,
      kills: S.kills, lives: S.lives, playSeconds: Math.floor(S.playSeconds),
      cleared: S.phase === 'clear'
    };
  }
  function remaining() { return spawnQueue.length + S.enemies.reduce((n, e) => n + (e.alive ? 1 : 0), 0); }
  function displayWave() { return Math.min(S.waveIdx + (S.phase === 'wave' ? 1 : 0), total); }

  return { state: S, step, startWave, build, upgrade, sell, sellValue, useBrush, nextWaveInfo, result, displayWave, remaining, spawnEnemy, damage };
}
