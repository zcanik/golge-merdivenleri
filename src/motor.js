/* Gölge Merdivenleri — saf oyun motoru (metin yok, çizim yok). Node ve tarayıcıda çalışır. */
(function (root) {
  'use strict';
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const mod4 = r => ((r % 4) + 4) % 4;
  function rotOff(dx, dy, r) { for (let i = 0; i < mod4(r); i++) { const t = dx; dx = -dy; dy = t; } return [dx, dy]; }

  // Özgün odalar. x,y zemin ızgarası, z yükseklik.
  // Grup türleri: 'rot' (px,py çevresinde 90° döner) ve 'slide' (axis yönünde min..max arası kayar).
  // tile: g grup, up merdiven yönü (D indeksi), plate şalter, hidden şalterle açılır, optic mercek taşı.
  const ODALAR = [
    { id: 'kopru', tema: 'safak', start: 0,
      groups: { g1: { kind: 'rot', px: 3, py: 2, v: 1, hx: 0.6, hy: 4.4, hz: 0 } },
      tiles: [
        { x: 0, y: 2, z: 0 }, { x: 1, y: 2, z: 0 },
        { x: 2, y: 2, z: 0, g: 'g1' }, { x: 3, y: 2, z: 0, g: 'g1', pivot: 1 }, { x: 4, y: 2, z: 0, g: 'g1' },
        { x: 5, y: 2, z: 0 }, { x: 6, y: 2, z: 0, goal: 1 }] },
    { id: 'salter', tema: 'gece', start: 0, groups: {},
      tiles: [
        { x: 0, y: 4, z: 0 }, { x: 1, y: 4, z: 0 }, { x: 2, y: 4, z: 0 }, { x: 3, y: 4, z: 0 }, { x: 4, y: 4, z: 0, plate: 's1' },
        { x: 2, y: 3, z: 0, hidden: 's1', up: 3 }, { x: 2, y: 2, z: 1, hidden: 's1', up: 3 },
        { x: 2, y: 1, z: 2 }, { x: 3, y: 1, z: 2 }, { x: 4, y: 1, z: 2, goal: 1, pillar: 1 }] },
    { id: 'optik', tema: 'deniz', start: 0,
      groups: { g3: { kind: 'rot', px: 6, py: 3, v: 0, hx: 8.4, hy: 1.0, hz: 0 } },
      tiles: [
        { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 3, y: 0, z: 0, optic: 1 },
        { x: 5, y: 3, z: 2, g: 'g3', optic: 1 }, { x: 6, y: 3, z: 2, g: 'g3', pivot: 1, pillar: 1 }, { x: 7, y: 3, z: 2, g: 'g3', optic: 1 },
        { x: 6, y: 5, z: 2 }, { x: 6, y: 6, z: 2, goal: 1, pillar: 1 }] },
    { id: 'kayan', tema: 'gul', start: 0,
      groups: { g4: { kind: 'slide', axis: 0, min: 0, max: 1, v: 1, hx: 2.5, hy: 5.2, hz: 0 } },
      tiles: [
        { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 },
        { x: 2, y: 1, z: 0, g: 'g4' }, { x: 2, y: 2, z: 0, g: 'g4' }, { x: 2, y: 3, z: 0, g: 'g4' },
        { x: 4, y: 3, z: 0 }, { x: 5, y: 3, z: 0, plate: 's4' },
        { x: 5, y: 2, z: 0, hidden: 's4', up: 3 }, { x: 5, y: 1, z: 1, hidden: 's4', up: 3 },
        { x: 5, y: 0, z: 2 }, { x: 4, y: 0, z: 2, goal: 1, pillar: 1 }] },
    { id: 'avlu', tema: 'mor', start: 0,
      groups: { g5: { kind: 'slide', axis: 0, min: 1, max: 2, v: 2, hx: 10.6, hy: 1.6, hz: 0 } },
      tiles: [
        { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 3, y: 0, z: 0, optic: 1 },
        { x: 1, y: 1, z: 0, plate: 's5' },
        { x: 5, y: 2, z: 2, g: 'g5', optic: 1 }, { x: 5, y: 3, z: 2, g: 'g5' }, { x: 5, y: 4, z: 2, g: 'g5' },
        { x: 8, y: 4, z: 2, hidden: 's5' }, { x: 9, y: 4, z: 2, goal: 1, pillar: 1 }] },
    { id: 'kule', tema: 'safak', start: 0,
      groups: {
        g6a: { kind: 'rot', px: 4, py: 5, v: 1, hx: 6.6, hy: 8.4, hz: 0 },
        g6b: { kind: 'slide', axis: 3, min: 0, max: 2, v: 0, hx: 12.2, hy: 2.8, hz: 0 } },
      tiles: [
        { x: 0, y: 5, z: 0 }, { x: 1, y: 5, z: 0 }, { x: 2, y: 5, z: 0 }, { x: 1, y: 6, z: 0, plate: 's6' },
        { x: 3, y: 5, z: 0, g: 'g6a' }, { x: 4, y: 5, z: 0, g: 'g6a', pivot: 1 }, { x: 5, y: 5, z: 0, g: 'g6a' },
        { x: 6, y: 5, z: 0 },
        { x: 6, y: 4, z: 0, hidden: 's6', up: 3 }, { x: 6, y: 3, z: 1, hidden: 's6', up: 3 },
        { x: 6, y: 2, z: 2, pillar: 1 },
        { x: 7, y: 2, z: 2, g: 'g6b' }, { x: 8, y: 2, z: 2, g: 'g6b' }, { x: 9, y: 2, z: 2, g: 'g6b' },
        { x: 10, y: 0, z: 2 }, { x: 11, y: 0, z: 2, goal: 1, pillar: 1 }] }
  ];

  function createWorld(level, opt) {
    opt = opt || {};
    const w = { level, val: {}, anim: {}, pressed: {}, pending: null, done: false, events: [],
      rotDur: opt.rotDur || 0.45, speed: opt.speed || 3.2,
      player: { at: level.start, path: [], step: null, target: null } };
    for (const g in level.groups) w.val[g] = level.groups[g].v || 0;
    w.rot = w.val; // eski ad
    return w;
  }
  function groupPos(G, t, v) {
    if (G.kind === 'slide') { const d = D[G.axis]; return { x: t.x + d[0] * v, y: t.y + d[1] * v }; }
    const [dx, dy] = rotOff(t.x - G.px, t.y - G.py, v); return { x: G.px + dx, y: G.py + dy };
  }
  function pos(w, i) {
    const t = w.level.tiles[i];
    if (t.g) { const p = groupPos(w.level.groups[t.g], t, w.val[t.g]); return { x: p.x, y: p.y, z: t.z }; }
    return { x: t.x, y: t.y, z: t.z };
  }
  function isActive(w, i) {
    const t = w.level.tiles[i];
    if (t.hidden && !w.pressed[t.hidden]) return false;
    if (t.g && w.anim[t.g]) return false; // hareketli parça yerine oturana kadar bağlantı yok
    return true;
  }
  function stairRule(s, sp, o, op) {
    if (s.up == null) return false;
    const d = D[mod4(s.up)];
    if (op.x === sp.x + d[0] && op.y === sp.y + d[1] && op.z === sp.z + 1) return true;
    if (o.up == null && op.x === sp.x - d[0] && op.y === sp.y - d[1] && op.z === sp.z) return true;
    return false;
  }
  // Komşuluk listesi; her liste artan sırada => yol bulma deterministik.
  function links(w) {
    const T = w.level.tiles, n = T.length, adj = Array.from({ length: n }, () => []);
    const P = T.map((_, i) => isActive(w, i) ? pos(w, i) : null);
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const A = P[a], B = P[b]; if (!A || !B) continue;
      const ta = T[a], tb = T[b];
      let ok = false;
      if (ta.up != null || tb.up != null) ok = stairRule(ta, A, tb, B) || stairRule(tb, B, ta, A);
      else ok = A.z === B.z && Math.abs(A.x - B.x) + Math.abs(A.y - B.y) === 1;
      if (!ok && ta.optic && tb.optic) { // izometrik izdüşümde kenar kenara gelen mercek taşları
        const du = (B.x - B.y) - (A.x - A.y), dv = (B.x + B.y - 2 * B.z) - (A.x + A.y - 2 * A.z);
        ok = Math.abs(du) === 1 && Math.abs(dv) === 1;
      }
      if (ok) { adj[a].push(b); adj[b].push(a); }
    }
    adj.forEach(l => l.sort((p, q) => p - q));
    return adj;
  }
  function reachable(w, from) {
    const adj = links(w), seen = new Set([from]), q = [from];
    while (q.length) { const c = q.shift(); for (const nb of adj[c]) if (!seen.has(nb)) { seen.add(nb); q.push(nb); } }
    return seen;
  }
  function findPath(w, from, to) {
    if (from === to) return [];
    if (!isActive(w, from) || !isActive(w, to)) return null;
    const adj = links(w), prev = new Array(adj.length).fill(-1), q = [from]; prev[from] = from;
    while (q.length) { const c = q.shift(); if (c === to) break; for (const nb of adj[c]) if (prev[nb] < 0) { prev[nb] = c; q.push(nb); } }
    if (prev[to] < 0) return null;
    const p = []; for (let c = to; c !== from; c = prev[c]) p.unshift(c);
    return p;
  }
  const anyAnim = w => Object.keys(w.anim).length > 0;
  // Dokunma: ulaşılamazsa durum DEĞİŞMEZ.
  function tap(w, i) {
    if (w.done) return 'done';
    if (anyAnim(w) || w.pending) return 'busy';
    const pl = w.player, from = pl.step ? pl.step.to : pl.at;
    const p = findPath(w, from, i);
    if (p === null) return 'unreachable';
    pl.path = p; pl.target = p.length ? i : null;
    return p.length || pl.step ? 'ok' : 'here';
  }
  function canMove(w, g, dir) {
    const G = w.level.groups[g]; if (!G) return false;
    if (G.kind !== 'slide') return true;
    const v = w.val[g] + dir; return v >= G.min && v <= G.max;
  }
  function startRot(w, g, dir) { w.anim[g] = { from: w.val[g], to: w.val[g] + dir, t: 0 }; w.player.path = []; w.events.push({ type: 'rotStart', g }); }
  function requestRotate(w, g, dir) {
    if (w.done || !(g in w.val) || w.anim[g] || w.pending) return 'busy';
    if (!canMove(w, g, dir)) { w.events.push({ type: 'blocked', g }); return 'blocked'; }
    if (w.player.step) { w.pending = { g, dir }; w.events.push({ type: 'rotQueued', g }); return 'queued'; }
    startRot(w, g, dir); return 'started';
  }
  function arrive(w, i) {
    const t = w.level.tiles[i];
    w.events.push({ type: 'step', at: i });
    if (t.plate && !w.pressed[t.plate]) { w.pressed[t.plate] = true; w.events.push({ type: 'switch', id: t.plate }); }
    if (t.goal && !w.done) { w.done = true; w.player.path = []; w.player.target = null; w.events.push({ type: 'complete', id: w.level.id }); }
  }
  function repath(w) {
    const pl = w.player; if (pl.target == null) return;
    const p = findPath(w, pl.at, pl.target);
    if (p === null) { pl.path = []; pl.target = null; w.events.push({ type: 'rerouteStop', at: pl.at }); }
    else pl.path = p;
  }
  function update(w, dt) {
    dt = Math.max(0, Math.min(dt, 0.1));
    for (const g of Object.keys(w.anim)) {
      const a = w.anim[g]; a.t += dt / w.rotDur;
      if (a.t >= 1) {
        w.val[g] = w.level.groups[g].kind === 'slide' ? a.to : mod4(a.to);
        delete w.anim[g]; w.events.push({ type: 'locked', g }); if (!anyAnim(w)) repath(w);
      }
    }
    const pl = w.player;
    if (pl.step) {
      pl.step.t += dt * w.speed;
      if (pl.step.t >= 1) { pl.at = pl.step.to; pl.step = null; arrive(w, pl.at); }
    }
    if (!pl.step && w.pending) { const r = w.pending; w.pending = null; startRot(w, r.g, r.dir); }
    if (!pl.step && !w.pending && !anyAnim(w) && pl.path.length && !w.done) {
      const nx = pl.path[0];
      if (links(w)[pl.at].includes(nx)) { pl.path.shift(); pl.step = { from: pl.at, to: nx, t: 0 }; }
      else repath(w);
    }
    if (!pl.step && !pl.path.length) pl.target = null;
  }
  // Durum uzayında arama: oda çözülebilir mi, en az kaç yapı hamlesi gerekir? (test ve tasarım aracı)
  function solve(level, limit) {
    limit = limit || 20000;
    const goal = level.tiles.findIndex(t => t.goal), gs = Object.keys(level.groups);
    const w0 = createWorld(level);
    const key = w => [w.player.at, gs.map(g => w.val[g]).join(','), Object.keys(w.pressed).sort().join(',')].join('|');
    const clone = w => { const c = createWorld(level); c.player.at = w.player.at; Object.assign(c.val, w.val); Object.assign(c.pressed, w.pressed); return c; };
    const q = [[w0, 0]], seen = new Set([key(w0)]);
    while (q.length && seen.size < limit) {
      const [w, moves] = q.shift();
      const r = reachable(w, w.player.at);
      if (r.has(goal)) return { moves };
      const next = [];
      for (const i of r) if (level.tiles[i].plate && !w.pressed[level.tiles[i].plate]) { const c = clone(w); c.player.at = i; c.pressed[level.tiles[i].plate] = true; next.push([c, moves]); }
      for (const i of r) for (const g of gs) for (const dir of [1, -1]) if (canMove(w, g, dir)) {
        const c = clone(w); c.player.at = i; c.val[g] = level.groups[g].kind === 'slide' ? c.val[g] + dir : mod4(c.val[g] + dir); next.push([c, moves + 1]);
      }
      for (const n of next) { const k = key(n[0]); if (!seen.has(k)) { seen.add(k); if (n[1] === moves) q.unshift(n); else q.push(n); } }
    }
    return null;
  }
  const emptySave = () => ({ v: 1, done: [], azHareket: false, ses: true, muzik: true });
  function parseSave(raw) {
    try { const s = JSON.parse(raw); if (!s || s.v !== 1 || !Array.isArray(s.done)) return emptySave();
      return { v: 1, done: s.done.filter(id => ODALAR.some(o => o.id === id)), azHareket: !!s.azHareket, ses: s.ses !== false, muzik: s.muzik !== false }; } catch (e) { return emptySave(); }
  }
  function completeRoom(save, id) {
    if (save.done.includes(id)) return { save, changed: false };
    return { save: Object.assign({}, save, { done: save.done.concat(id) }), changed: true };
  }
  const unlocked = (save, idx) => idx === 0 || save.done.includes(ODALAR[idx - 1].id);

  const E = { D, ODALAR, rotOff, groupPos, createWorld, pos, isActive, links, reachable, findPath, tap, canMove, requestRotate, update, solve, emptySave, parseSave, completeRoom, unlocked };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.MotorGM = E;
})(this);
