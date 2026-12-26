'use strict';
// 지도 만들기, 이동, 조사, 필드 몬스터
const WIDE = { table: 2, shelf: 2, stove: 2, well: 2, boat: 3, gate: 2, log: 3, rug: 3, cave: 2, gateA: 2, gateB: 2, fog: 3, board: 2, pc: 2 };
let M = null, P = { x: 0, y: 0, dir: 0, t: 1, fx: 0, fy: 0, wk: 0 }, busy = false, trail = [], route = null, goal_ = null, grace = 0;
class World {
  constructor(d, w, h, base, theme) { this.w = w; this.h = h; this.base = base; this.theme = theme; this.gr = new Array(w * h).fill(base); this.sol = new Uint8Array(w * h); this.free = new Uint8Array(w * h); this.objs = []; this.houses = []; this.npcs = []; this.warps = []; this.trigs = []; this.acts = {}; this.mons = []; this.lights = []; this.R = seeded(w * 31 + h * 7 + d.length * 131); }
  i(x, y) { return x + y * this.w; } in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; } at(x, y) { return this.in(x, y) ? this.gr[this.i(x, y)] : null; }
  fill(x, y, w, h, t) { for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) if (this.in(a, b)) { this.gr[this.i(a, b)] = t; this.free[this.i(a, b)] = 1; } return this; }
  path(t, w, pts) { for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [X, Y] = pts[i]; this.fill(x, y, w, w, t); while (x !== X || y !== Y) { const dx = X - x, dy = Y - y; if (Math.abs(dx) >= Math.abs(dy)) x += Math.sign(dx); else y += Math.sign(dy); this.fill(x, y, w, w, t); } } return this; }
  obj(o, x, y, e = {}) { const n = WIDE[o] || 1, q = OBJ[o], r = { o, x, y, n, ...e }; this.objs.push(r); if (q.solid && !e.pass) for (let i = 0; i < n; i++) { this.sol[this.i(x + i, y)] = 1; if (o === 'bed') this.sol[this.i(x, y - 1)] = 1; } if (e.act) for (let i = 0; i < n; i++) { this.acts[this.i(x + i, y)] = e.act; if (o === 'bed') this.acts[this.i(x, y - 1)] = e.act; } return r; }
  rm(r) { const k = this.objs.indexOf(r); if (k < 0) return; this.objs.splice(k, 1); for (let i = 0; i < r.n; i++) { this.sol[this.i(r.x + i, r.y)] = 0; delete this.acts[this.i(r.x + i, r.y)]; } }
  house(x, y, w, h, o = {}) { const d = o.door ?? (w >> 1); this.houses.push({ x, y, w, h, o }); for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) { this.sol[this.i(a, b)] = 1; this.free[this.i(a, b)] = 1; } const X = x + d, Y = y + h - 1; if (o.to) { this.sol[this.i(X, Y)] = 0; this.warp(X, Y, 1, 1, o.to, null, null, 3); } for (const c of [1, w - 2]) this.lights.push([(x + c) * T + 8, Y * T + 4, 26, '#ffce70']); return this; }
  warp(x, y, w, h, to, tx, ty, dir, cond) { this.warps.push({ x, y, w, h, to, tx, ty, dir, cond }); return this; }
  trig(x, y, w, h, cond, run) { this.trigs.push({ x, y, w, h, cond, run }); return this; }
  npc(s, x, y, talk, o = {}) { if (o.if && !o.if()) return this; const n = { s, x, y, dir: 0, talk, t: rnd(0, 3), px: x, py: y, ...o }; n.hx = x; n.hy = y; this.npcs.push(n); return this; }
  forest(objs, t = this.base) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = this.i(x, y); if (!this.free[i] && !this.sol[i] && this.gr[i] === t) this.obj(objs[Math.floor(this.R() * objs.length)], x, y); } return this; }
  border(objs, n = 2) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if ((x < n || y < n || x >= this.w - n || y >= this.h - n) && !this.free[this.i(x, y)] && !this.sol[this.i(x, y)] && this.gr[this.i(x, y)] === this.base) this.obj(objs[Math.floor(this.R() * objs.length)], x, y); return this; }
  scatter(objs, p, x0 = 1, y0 = 1, w = this.w - 2, h = this.h - 2) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { if (this.R() > p || this.at(x, y) !== this.base) continue; let ok = 1; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!this.in(x + a, y + b) || this.sol[this.i(x + a, y + b)] || GROUND[this.at(x + a, y + b)].solid || this.npcs.some(n => n.x === x + a && n.y === y + b) || this.warps.some(q => x + a >= q.x && x + a < q.x + q.w && y + b >= q.y && y + b < q.y + q.h)) ok = 0; if (ok) this.obj(objs[Math.floor(this.R() * objs.length)], x, y); } return this; }
  chest(id, x, y, item, n = 1) { const k = 'c_' + id; let r = null; const open = async () => { if (G.F[k]) return; G.F[k] = 1; this.rm(r); r = this.obj('chestO', x, y); item === 'gold' ? await getGold(n) : await getItem(item, n); }; r = this.obj(G.F[k] ? 'chestO' : 'chest', x, y, G.F[k] ? {} : { act: open }); return this; }
  lamp(x, y) { return this.obj('lamp', x, y, { act: async () => { healAll(); Snd.fx('lamp'); if (!FAST) spark(x * T + 8 - cam.x, y * T - 20 - cam.y, 30, ['#ffe98a', '#fff'], { v: 50 }); (G.lamps ||= {})[M.id] = [x, y]; save('a'); await notice('별등의 온기가 온몸을 감싼다. HP와 MP가 모두 회복되었다. (자동 저장)'); await lampTalk(); await lampTravel(); } }); }
  mon(x, y, ids, s, e) { this.mons.push({ x, y, px: x, py: y, hx: x, hy: y, ids, s: s || EN[ids[0]].s, dir: 1, t: rnd(0, 1), ...e }); return this; }
  solid(x, y) { return !this.in(x, y) || !!this.sol[this.i(x, y)] || !!GROUND[this.at(x, y)].solid; }
  blocked(x, y) { return this.solid(x, y) || this.npcs.some(n => n.x === x && n.y === y); }
}
function renderGround(m) {
  const c = mkCanvas(m.w * T, m.h * T), k = c.getContext('2d'), R = seeded(99), wl = WALLS[m.theme] || WALLS.tower;
  const f = (x, y, w, h, col) => { k.fillStyle = col; k.fillRect(x, y, w, h); };
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const t = m.at(x, y), X = x * T, Y = y * T;
    if (t === 'W') {
      const s = m.at(x, y + 1), face = s && s !== 'W' && s !== 'v'; f(X, Y, T, T, wl[0]);
      if (face) { f(X, Y + 3, T, 13, wl[1]); f(X, Y + 3, T, 1, lt(wl[1], .3)); if (m.theme === 'canyon' || m.theme === 'mine' || m.theme === 'dune') { for (let i = 0; i < 4; i++) { const a = Math.floor(R() * 13), b = 5 + Math.floor(R() * 9); f(X + a, Y + b, 3, 1, dk(wl[1], .3)); f(X + a, Y + b - 1, 2, 1, lt(wl[1], .2)); } } else if (m.theme === 'wood') { f(X, Y + 11, T, 5, wl[2]); f(X, Y + 11, T, 1, lt(wl[2], .3)); f(X + 7, Y + 12, 1, 4, dk(wl[2])); } else { f(X, Y + 7, T, 1, dk(wl[1], .4)); f(X, Y + 12, T, 1, dk(wl[1], .4)); f(X + (x % 2 ? 5 : 11), Y + 4, 1, 3, dk(wl[1], .4)); f(X + (x % 2 ? 11 : 4), Y + 8, 1, 4, dk(wl[1], .4)); f(X + (x % 2 ? 3 : 9), Y + 13, 1, 3, dk(wl[1], .4)); } f(X, Y + 15, T, 1, dk(wl[1], .55)); }
      else { for (let i = 0; i < 2; i++) f(X + Math.floor(R() * 14), Y + Math.floor(R() * 15), 2, 1, lt(wl[0], .1)); }
      const nw = (a, b) => m.at(a, b) && m.at(a, b) !== 'W'; if (nw(x, y - 1)) f(X, Y, T, 2, lt(wl[0], .3)); if (nw(x - 1, y)) f(X, Y, 2, T, lt(wl[0], .22)); if (nw(x + 1, y)) f(X + 14, Y, 2, T, dk(wl[0], .3)); continue;
    }
    if (t === 'v') { f(X, Y, T, T, '#0d0914'); if (m.theme === 'void') for (let i = 0; i < 3; i++) f(X + Math.floor(R() * 15), Y + Math.floor(R() * 15), 1, 1, R() < .3 ? '#cfc4ff' : '#4a3f7a'); continue; }
    paintGround(k, t, X, Y, R);
    if (t === 'w') { const e = (a, b) => m.at(a, b) && m.at(a, b) !== 'w' && m.at(a, b) !== 'd'; if (e(x, y - 1)) { f(X, Y, T, 4, dk(GROUND[m.at(x, y - 1)].c || '#777', .45)); f(X, Y + 4, T, 1, '#a8d8f0'); } if (e(x - 1, y)) f(X, Y, 1, T, '#a8d8f0'); if (e(x + 1, y)) f(X + 15, Y, 1, T, '#a8d8f0'); if (e(x, y + 1)) f(X, Y + 15, T, 1, '#a8d8f0'); }
    const fam = FAMILY[t]; if (fam && t !== 'i') { const b = GROUND[fam].c; const e = (a, c) => { const q = m.at(a, c); return q === fam; }; for (let i = 0; i < T; i++) { const n = () => 1 + Math.floor(R() * 2.6); if (e(x, y - 1)) f(X + i, Y, 1, n(), b); if (e(x, y + 1)) { const v = n(); f(X + i, Y + T - v, 1, v, b); } if (e(x - 1, y)) f(X, Y + i, n(), 1, b); if (e(x + 1, y)) { const v = n(); f(X + T - v, Y + i, v, 1, b); } } }
    if (m.at(x, y - 1) === 'W') { k.fillStyle = 'rgba(12,6,24,.35)'; k.fillRect(X, Y, T, 4); }
    if (t === 'd' && m.at(x, y + 1) === 'w') f(X, Y + 14, T, 2, '#4a2e1c');
  }
  m.hc = m.houses.map(h => { const c = mkCanvas(h.w * T + 4, h.h * T + 6); drawHouse(c.getContext('2d'), 0, 0, h.w, h.h, h.o); return c; });
  return c;
}

// ── 지도 이동 ──
let cam = { x: 0, y: 0 }, banner = null;
function loadMap(id, x, y, dir) {
  fixGear(); const d = MAPS[id]; G.map = id; (G.vis ||= {})[id] = 1; M = new World(id, ...d.size); M.id = id; M.d = d; d.build(M);
  if (x == null) { x = M.w >> 1; y = M.h - 2; }
  if (M.blocked(x, y)) { let q = null; for (let b = 0; b < M.h; b++) for (let a = 0; a < M.w; a++) if (!M.blocked(a, b) && (!q || dist(q, { x, y }) > dist({ x: a, y: b }, { x, y }))) q = { x: a, y: b }; x = q.x; y = q.y; } // 지도가 바뀐 옛 저장 기록이 벽 속에서 시작하지 않게
  P = { x, y, dir: dir ?? 0, t: 1, fx: x, fy: y, wk: 0 }; G.x = x; G.y = y; G.dir = P.dir; for (const m of M.mons) if (M.blocked(m.x, m.y)) { let best = null; for (let b = 0; b < M.h; b++) for (let a = 0; a < M.w; a++) if (!M.blocked(a, b)) { const q = dist(m, { x: a, y: b }); if (!best || q < best.q) best = { a, b, q }; } m.x = m.px = m.hx = best.a; m.y = m.py = m.hy = best.b; }
  trail = G.party.slice(1).map(() => ({ x, y, fx: x, fy: y, dir: P.dir })); petHome(); route = null; goal_ = null; grace = 1.2; M.bg = renderGround(M);
  Snd.play(typeof d.music === 'function' ? d.music() : d.music); if (banner?.s !== d.n) banner = { s: d.n, t: now }; parts.length = 0;
}
async function goMap(id, x, y, dir) {
  Snd.fx('door'); await fade(1, 200); const from = { map: G.map, x: P.x, y: P.y }; if (x == null) G.back = { map: from.map, x: from.x, y: from.y + 1 }; loadMap(id, x, y, dir); save('a'); await fade(0, 220); if (M.d.enter) await M.d.enter();
}
async function run(fn) { if (busy) return; busy = true; route = null; try { await fn(); } catch (e) { if (e instanceof Restart) { busy = false; if (e.back) { const d = peek(G.slot || 'a'); if (d) { G = d; healAll(); layers.length = 0; push(Field); loadMap(G.map, G.x, G.y, G.dir); await fade(0, 400); return; } } toTitle(); return; } console.error(e); if (FAST) throw e; } finally { busy = false; } }
const npc = s => M.npcs.find(n => n.s === s);
async function moveNpc(n, x, y, ms = 130) { while (n.x !== x || n.y !== y) { const dx = Math.sign(x - n.x), dy = dx ? 0 : Math.sign(y - n.y); n.dir = dx < 0 ? 1 : dx > 0 ? 2 : dy < 0 ? 3 : 0; const a = n.x, b = n.y; n.x += dx; n.y += dy; n.wk = 1; await anim(ms, p => { n.px = a + dx * p; n.py = b + dy * p; }); } n.px = n.x; n.py = n.y; n.wk = 0; }
const emote = async (n, s = '!') => { const o = n || P; Snd.fx('alert'); o.em = { s, t: now }; await wait(550); o.em = null; };
function step(d) {
  P.dir = d; const x = P.x + DV[d][0], y = P.y + DV[d][1]; if (M.blocked(x, y)) { M.push?.(x, y, d); return false; }
  const m = M.mons.find(m => m.x === x && m.y === y); if (m && grace <= 0) { route = null; hitMon(m); return false; }
  let px = P.x, py = P.y; for (const t of trail) { const a = t.x, b = t.y; t.fx = a; t.fy = b; if (a !== px || b !== py) t.dir = dirTo(t, { x: px, y: py }); t.x = px; t.y = py; px = a; py = b; }
  if (pet) { pet.fx = pet.x; pet.fy = pet.y; if (pet.x !== px || pet.y !== py) pet.dir = dirTo(pet, { x: px, y: py }); pet.x = px; pet.y = py; }
  petStep();
  P.fx = P.x; P.fy = P.y; P.x = x; P.y = y; P.t = 0; G.x = x; G.y = y; G.dir = d; return true;
}
const inR = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
function arrive() {
  if (M.onStep?.(P.x, P.y)) return true;
  const t = M.trigs.find(t => inR(t, P.x, P.y) && (!t.cond || t.cond())); if (t) { run(t.run); return true; }
  const w = M.warps.find(w => inR(w, P.x, P.y)); if (w) { run(async () => { if (w.cond && !(await w.cond())) { const b = [3, 2, 1, 0][P.dir]; step(b); P.t = 1; return; } if (w.to === 'back') { const b = G.back || { map: 'solmir', x: 12, y: 9 }; await goMap(b.map, b.x, b.y, 0); } else await goMap(w.to, w.tx, w.ty, w.dir); }); return true; }
  const m = M.mons.find(m => m.x === P.x && m.y === P.y); if (m && grace <= 0) { hitMon(m); return true; }
}
const hitMon = m => run(async () => { const r = await battle(m.ids, M.d.arena, m.o); if (r === 'win') { M.mons.splice(M.mons.indexOf(m), 1); if (m.win) await m.win(); } grace = 2; });
function interact(x = P.x + DV[P.dir][0], y = P.y + DV[P.dir][1]) {
  let n = M.npcs.find(n => n.x === x && n.y === y), a = M.acts[M.i(x, y)];
  if (!n && a === undefined && M.objs.some(o => o.o === 'counter' && o.x === x && o.y === y)) { const X = x + DV[P.dir][0], Y = y + DV[P.dir][1]; n = M.npcs.find(n => n.x === X && n.y === Y); }
  if (n) { if (!n.fix) n.dir = [3, 2, 1, 0][P.dir]; run(() => n.talk(n)); return true; } if (a) { run(a); return true; } if (!FAST && M.in(x, y) && M.at(x, y) === 'w' && WATERS[M.id]) { run(() => fishSpot()); return true; } return false;
}
function findPath(tx, ty, near) {
  const q = [[P.x, P.y]], D = new Map([[M.i(P.x, P.y), null]]), ok = (x, y) => near ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty;
  while (q.length) { const [x, y] = q.shift(); if (ok(x, y)) { const r = []; let k = M.i(x, y); while (D.get(k) != null) { const [pk, d] = D.get(k); r.unshift(d); k = pk; } return r; } DV.forEach(([a, b], d) => { const X = x + a, Y = y + b, k = M.i(X, Y); if (!M.blocked(X, Y) && !D.has(k)) { if (!(X === tx && Y === ty) && M.warps.some(w => inR(w, X, Y))) return; D.set(k, [M.i(x, y), d]); q.push([X, Y]); } }); }
  return null;
}
const Field = {
  key(k) { if (busy) return; if (k === 'a') { route = null; if (P.t >= 1) interact(); } else if (k === 'menu' || k === 'b') run(mainMenu); },
  tap(sx, sy) {
    if (busy) return; if (sx > W - 34 && sy < 24) return run(mainMenu); if (sx > W - 66 && sy < 24) return run(mapMenu);
    const x = Math.floor((sx + cam.x) / T), y = Math.floor((sy + cam.y) / T), sol = n => M.in(n[0], n[1]) && M.blocked(n[0], n[1]);
    let c = [x, y]; for (const n of [[x, y], [x, y + 1]]) if (M.npcs.some(q => q.x === n[0] && q.y === n[1]) || M.acts[M.i(...n)]) { c = n; break; }
    if (!M.in(...c)) return; const near = sol(c); let r = findPath(...c, near); if (!r && near) for (let d = 2; d < 4 && !r; d++) if (M.objs.some(o => o.o === 'counter' && o.x === c[0] && o.y === c[1] + 1)) r = findPath(c[0], c[1] + 1, true), c = [c[0], c[1] + 1];
    route = r; goal_ = near && r ? c : null; Snd.fx('cur'); if (r) M.mark = { x: c[0], y: c[1], t: now };
  },
  update(dt) {
    G.time += dt; grace = Math.max(0, grace - dt);
    if (P.t < 1) { P.t = Math.min(1, P.t + dt / (FAST ? .001 : .15)); P.wk += dt; if (P.t >= 1) { if (!busy && arrive()) return; } }
    if (P.t >= 1 && !busy) {
      const d = ['down', 'left', 'right', 'up'].findIndex(k => held.has(k));
      if (d >= 0) { route = null; step(d); if (P.t < 1) P.t = .001; }
      else if (route) { if (route.length) { const n = route.shift(); if (!step(n)) route = null; } else { route = null; if (goal_) { const q = goal_; goal_ = null; P.dir = dirTo(P, { x: q[0], y: q[1] }); interact(q[0], q[1]); } } }
    }
    if (busy) return;
    for (const n of M.npcs) { if (!n.wander) continue; n.t -= dt; if (n.t <= 0 && n.px === n.x && n.py === n.y) { n.t = rnd(1.2, 3.6); const d = Math.floor(rnd(0, 4)), x = n.x + DV[d][0], y = n.y + DV[d][1]; n.dir = d; if (!M.blocked(x, y) && Math.abs(x - n.hx) + Math.abs(y - n.hy) <= 2 && !(x === P.x && y === P.y) && !M.warps.some(w => inR(w, x, y))) { n.x = x; n.y = y; } } glide(n, dt, 3); }
    for (const m of M.mons) { m.t -= dt; glide(m, dt, m.alert ? Math.min(4.5, 1.9 / chaseTime(m)) : 4.5); if (m.t <= 0) { const dd = dist(m, P), ch = dd <= 5 && grace <= 0; m.t = ch ? chaseTime(m) : rnd(.7, 1.8); let d = Math.floor(rnd(0, 4)); if (ch) { m.alert = 1; const dx = P.x - m.x, dy = P.y - m.y; const o = Math.abs(dx) > Math.abs(dy) ? [dx < 0 ? 1 : 2, dy < 0 ? 3 : 0] : [dy < 0 ? 3 : 0, dx < 0 ? 1 : 2]; d = M.blocked(m.x + DV[o[0]][0], m.y + DV[o[0]][1]) ? o[1] : o[0]; } else m.alert = 0; const x = m.x + DV[d][0], y = m.y + DV[d][1]; if (d === 1 || d === 2) m.dir = d; if (!M.blocked(x, y) && !M.mons.some(q => q !== m && q.x === x && q.y === y) && (ch || dist({ x, y }, { x: m.hx, y: m.hy }) <= 4) && !M.warps.some(w => inR(w, x, y))) { m.x = x; m.y = y; if (x === P.x && y === P.y && grace <= 0 && P.t >= 1) { hitMon(m); return; } } } }
  },
  draw() { drawField(); }
};
// 내 레벨(동료 중 최고)보다 낮은 몬스터는 한 레벨 차이마다 쫓아오는 걸음이 느려진다. 한 칸에 걸리는 초.
const chaseTime = m => Math.min(1.5, .42 + .18 * Math.max(0, avgLv() - (m.o?.lvl || Math.max(...m.ids.map(i => EN[i].lv)))));
const glide = (n, dt, v) => { for (const [a, b] of [['px', 'x'], ['py', 'y']]) n[a] += clamp(n[b] - n[a], -dt * v, dt * v); n.wk = n.px !== n.x || n.py !== n.y; };
let dark = null;
function drawField() {
  const e = P.t, px = (P.fx + (P.x - P.fx) * e) * T, py = (P.fy + (P.y - P.fy) * e) * T, mw = M.w * T, mh = M.h * T;
  cam.x = Math.round(mw <= W ? (mw - W) / 2 : clamp(px + 8 - W / 2, 0, mw - W)); cam.y = Math.round(mh <= H ? (mh - H) / 2 : clamp(py + 4 - H / 2, 0, mh - H));
  g.fillStyle = '#0d0914'; g.fillRect(0, 0, W, H); g.drawImage(M.bg, -cam.x, -cam.y); fishShadows();
  const x0 = Math.max(0, Math.floor(cam.x / T)), x1 = Math.min(M.w, x0 + Math.ceil(W / T) + 1), y0 = Math.max(0, Math.floor(cam.y / T)), y1 = Math.min(M.h, y0 + Math.ceil(H / T) + 1);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (M.at(x, y) === 'w') { const X = x * T - cam.x, Y = y * T - cam.y, q = Math.floor(now / 380 + x * 3 + y * 5) % 8; g.fillStyle = '#5a98d4'; g.fillRect(X + q, Y + 6 + (x % 3), 5, 1); g.fillRect(X + (q * 3 + 7) % 12, Y + 12, 4, 1); if (q === 3) { g.fillStyle = '#bfe6ff'; g.fillRect(X + 9, Y + 8, 2, 1); } }
  if (M.mark && now - M.mark.t < 400) { g.strokeStyle = '#ffe08a'; g.lineWidth = 1; g.globalAlpha = 1 - (now - M.mark.t) / 400; const r = 5 + (now - M.mark.t) / 60; g.strokeRect(M.mark.x * T - cam.x + 8 - r, M.mark.y * T - cam.y + 8 - r, r * 2, r * 2); g.globalAlpha = 1; }
  const L = []; M.houses.forEach((h, i) => L.push({ y: (h.y + h.h) * T - 3, d: () => g.drawImage(M.hc[i], h.x * T - cam.x, h.y * T - cam.y) }));
  for (const o of M.objs) { const q = OBJ[o.o], X = (o.x + (o.dx || 0)) * T + o.n * 8 - q.w / 2 - cam.x, Y = (o.y + (o.dy || 0) + 1) * T - q.h + (q.h > 17 && o.o !== 'rug' ? 0 : 0) - cam.y; if (X > W || X + q.w < 0 || Y > H || Y + q.h < 0) continue; L.push({ y: q.solid || o.o === 'cave' || o.o === 'shrine' ? (o.y + 1) * T - 2 : -1, d: () => { if (o.a != null) g.globalAlpha = o.a; g.drawImage(q.c, Math.round(X), Math.round(Y)); g.globalAlpha = 1; } }); }
  const em = (o, x, y) => { if (o.em) { box(x - 8, y - 48, 16, 17); txt(o.em.s, x, y - 46, '#ffe08a', { al: 'center', f: FB }); } };
  for (const n of M.npcs) { const X = n.px * T + 8 - cam.x, Y = n.py * T + 14 - cam.y; L.push({ y: n.py * T + 14, d: () => { drawSpr(g, n.s, X, Y, n.dir, n.wk ? 1 + Math.floor(now / 140) % 2 : SPR[n.s].kind === 'mon' ? Math.floor(now / 420) % 2 : 0, { scale: n.scale || 1, alpha: n.a }); em(n, X, Y); } }); }
  for (const m of M.mons) { const X = m.px * T + 8 - cam.x, Y = m.py * T + 14 - cam.y; L.push({ y: m.py * T + 14, d: () => { drawSpr(g, m.s, X, Y, m.dir, SPR[m.s].kind === 'mon' ? Math.floor(now / 300) % 2 : m.wk ? 1 + Math.floor(now / 140) % 2 : 0, { lift: EN[m.ids[0]].fly ? 5 : 0 }); if (m.alert) txt('!', X, Y - 39, '#ff8a5a', { al: 'center', f: FB, ol: 1 }); } }); }
  const wf = e < 1 ? 1 + Math.floor(P.wk / .11) % 2 : 0; if (!P.hide) { trail.slice(0, G.party.length - 1).forEach((t, i, l) => { if ([P, ...l.slice(0, i)].some(q => q.x === t.x && q.y === t.y) && (e >= 1 || t.fx === t.x && t.fy === t.y)) return; const X = (t.fx + (t.x - t.fx) * e) * T + 8, Y = (t.fy + (t.y - t.fy) * e) * T + 14; L.push({ y: Y - .5 - i * .1, d: () => drawSpr(g, G.party[i + 1].id, X - cam.x, Y - cam.y, t.dir, wf) }); }); if (pet && F('sera') && !([P, ...trail].some(q => q.x === pet.x && q.y === pet.y) && (e >= 1 || pet.fx === pet.x && pet.fy === pet.y))) { const X = (pet.fx + (pet.x - pet.fx) * e) * T + 8, Y = (pet.fy + (pet.y - pet.fy) * e) * T + 14, hop = e < 1 ? Math.round(Math.sin(e * Math.PI) * 4) : 0; L.push({ y: Y - 3, d: () => { drawSpr(g, petSpr(), X - cam.x, Y - cam.y, pet.dir, Math.floor(now / 350) % 2, { scale: .8, lift: hop }); const v = (now - (pet.love ?? -9999)) / 1500; if (v < 1) heart(X - cam.x, Y - cam.y - 24 - v * 8, 1 - v * v); } }); } L.push({ y: py + 14, d: () => { drawSpr(g, 'rian', px + 8 - cam.x, py + 14 - cam.y, P.dir, wf); em(P, px + 8 - cam.x, py + 14 - cam.y); } }); }
  L.sort((a, b) => a.y - b.y).forEach(o => o.d());
  for (const o of M.objs) if (o.o === 'bit' || o.o === 'page') { const a = Math.sin(now / 420 + o.x * 2 + o.y), X = o.x * T + 8 - cam.x, Y = o.y * T + 6 - cam.y, r = 1 + Math.round(a * 3); if (a > .1) { g.fillStyle = o.o === 'bit' ? '#fff6c0' : '#ffffff'; g.fillRect(X - r, Y, r * 2 + 1, 1); g.fillRect(X, Y - r, 1, r * 2 + 1); } }
  M.over?.(); weather(); lighting(px, py);
  if (!busy) { // 말을 걸어야 이야기가 진행되는 사람과, 그 사람이 있는 집 문 위의 느낌표
    const mark = (x, y, c = '#ffb04a') => { const b = Math.round(Math.abs(Math.sin(now / 260)) * 3); x = Math.round(x - cam.x); y = Math.round(y - cam.y) - b; if (x < 9 || x > W - 9 || y < 18 || y > H) return; box(x - 8, y - 17, 16, 17); txt('!', x, y - 15, c, { al: 'center', f: FB }); }, BLUE = '#8ad8ff';
    for (const n of M.npcs) if (mustTalk(n) || sideTalkTo(n)) mark(n.px * T + 8, n.py * T - 14, mustTalk(n) ? undefined : BLUE); for (const h of M.houses) if (h.o.to && (mustEnter(h.o.to) || sideEnter(h.o.to))) mark((h.x + (h.o.door ?? (h.w >> 1))) * T + 8, (h.y + h.h) * T - 25, mustEnter(h.o.to) ? undefined : BLUE);
  }
  if (banner && now - banner.t < 2400) { const a = (now - banner.t) / 2400, s = a < .12 ? a / .12 : a > .85 ? (1 - a) / .15 : 1, w = tw(banner.s, FB) + 34; g.globalAlpha = s; box(W / 2 - w / 2, 25, w, 22); txt(banner.s, W / 2, 30, '#ffe08a', { f: FB, al: 'center' }); g.globalAlpha = 1; }
  if (!busy) { g.globalAlpha = .85; box(W - 30, 3, 27, 18); for (let i = 0; i < 3; i++) { g.fillStyle = '#ffe08a'; g.fillRect(W - 22, 8 + i * 3, 11, 1); } box(W - 60, 3, 27, 18); g.fillStyle = '#ffe08a'; g.fillRect(W - 53, 8, 4, 8); g.fillRect(W - 49, 9, 5, 8); g.fillRect(W - 44, 8, 4, 8); g.fillStyle = '#8a5a2a'; g.fillRect(W - 49, 9, 1, 8); g.fillRect(W - 44, 8, 1, 8); g.fillStyle = '#c23b46'; g.fillRect(W - 47, 12, 2, 2); g.globalAlpha = 1; }
}
function weather() {
  const w = M.d.fx; if (!w) return; const n = { snow: 46, ash: 34, fly: 14, leaf: 9, dust: 16 }[w], t = now / 1000;
  for (let i = 0; i < n; i++) { const a = (i * 73.13) % 1 + i * 37.7, sp = 12 + (i * 7) % 16; let x, y, c, s = 1 + i % 2; if (w === 'fly') { x = (a * 41 + Math.sin(t * .6 + i) * 24 - cam.x * .9) % W; y = (a * 67 + Math.cos(t * .5 + i * 2) * 18 - cam.y * .9) % H; c = '#d8ff9a'; g.globalAlpha = .5 + .5 * Math.sin(t * 2 + i * 1.7); s = 2; } else { x = (a * 41 + Math.sin(t + i) * 9 + (w === 'dust' ? t * 40 : t * 7) - cam.x) % W; y = (a * 67 + (w === 'ash' ? -t * sp * .7 : w === 'dust' ? Math.sin(t + i) * 4 : t * sp) - cam.y) % H; c = w === 'snow' ? '#fff' : w === 'ash' ? (i % 3 ? '#8a8494' : '#ff8a4a') : w === 'leaf' ? '#a8d05a' : '#e8c090'; g.globalAlpha = w === 'dust' ? .4 : .85; if (w === 'leaf') s = 2; } x = (x + W) % W; y = (y + H) % H; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), s, w === 'dust' ? 1 : s); } g.globalAlpha = 1;
}
function lighting(px, py) {
  const tn = typeof M.d.tint === 'function' ? M.d.tint() : M.d.tint; if (!tn) return; if (!dark || dark.width !== W || dark.height !== H) dark = mkCanvas(W, H);
  const k = dark.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, W, H); k.fillStyle = tn; k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'destination-out';
  const ls = [[px + 8, py, 58, '#ffe8b0'], ...M.lights, ...M.objs.filter(o => OBJ[o.o].light).map(o => { const q = OBJ[o.o], l = q.light; return [o.x * T + o.n * 8 - q.w / 2 + l[0], (o.y + 1) * T - q.h + l[1], l[2], l[3]]; })];
  for (const [x, y, r] of ls) { const R = r + Math.sin(now / 160 + x) * 1.5; k.drawImage(glow('#ffffff'), x - R - cam.x, y - R - cam.y, R * 2, R * 2); }
  g.drawImage(dark, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16; for (const [x, y, r, c] of ls.slice(1)) g.drawImage(glow(c), x - r - cam.x, y - r - cam.y, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ── 필드 메뉴 ──
function partyPanel(x, y, w, sel) {
  G.party.forEach((h, i) => { const s = stat(h), yy = y + i * 46; box(x, yy, w, 45); if (sel === i) { g.fillStyle = 'rgba(255,224,138,.16)'; g.fillRect(x + 4, yy + 4, w - 8, 37); } g.save(); g.beginPath(); g.rect(x + 5, yy + 5, 35, 35); g.clip(); g.fillStyle = '#6d78b4'; g.fillRect(x + 5, yy + 5, 35, 35); g.drawImage(FACE[h.id], x + 1, yy + 3, 44, 44); g.restore(); const X = x + 45; txt(HERO[h.id].n, X, yy + 6, '#ffe08a', { f: FB }); txt('Lv' + h.lv, x + w - 8, yy + 7, '#cfe0ff', { al: 'right', f: F9 }); const bw = w - 98; bar(X, yy + 20, bw, h.hp, s.max, hpc({ hp: h.hp, max: s.max })); bar(X, yy + 32, bw, h.mp, s.mmax, '#5aa8ff'); txt(`${h.hp}/${s.max}`, x + w - 8, yy + 18, '#fff', { f: F9, al: 'right', ol: 1 }); txt(`${h.mp}/${s.mmax}`, x + w - 8, yy + 30, '#fff', { f: F9, al: 'right', ol: 1 }); });
}
const dim = () => { g.fillStyle = 'rgba(10,6,18,.72)'; g.fillRect(0, 0, W, H); };
async function pickHero(title, filt = () => true) { const l = G.party.filter(filt); if (!l.length) return null; if (l.length === 1 && G.party.length === 1) return l[0]; const r = await menu(l.map(h => { const s = stat(h); return { t: HERO[h.id].n, r: `${h.hp}/${s.max}  ${h.mp}/${s.mmax}` }; }), { title, w: 176, under: dim }); return r < 0 ? null : l[r]; }
async function mainMenu() {
  Snd.fx('ok'); save('a'); let sel = 0; const L = ['지도', '아이템', '스킬', '장비', '상태', '컬렉션', ...(petOn() ? ['말랑이'] : []), '설정', '타이틀로'];
  for (; ;) {
    const gl = wrap(goalText(), W - 28), under = () => { dim(); partyPanel(82, 4, W - 86); const y = H - 22 - gl.length * 14; box(4, y, W - 8, gl.length * 14 + 18); gl.forEach((s, i) => txt(s, 14, y + 9 + i * 14, '#fff3c8')); box(4, 155, 76, 38); txt(G.gold + ' G', 73, 160, '#ffe08a', { al: 'right' }); txt(hms(G.time), 73, 175, '#cfe0ff', { al: 'right' }); };
    sel = await menu(L.map(t => ({ t })), { x: 4, y: 4, w: 76, rh: L.length > 8 ? 15 : 17, under, sel }); if (sel < 0) return; const on = L[sel];
    if (sel === 0) await mapMenu(); if (sel === 1) await itemMenu(); if (sel === 2) await skillMenu(); if (sel === 3) await equipMenu(); if (sel === 4) await statMenu(); if (sel === 5) await collectMenu(); if (on === '말랑이') await petMenu(); if (on === '설정') await optMenu();
    save('a');
    if (on === '타이틀로' && await menu([{ t: '타이틀로 가기' }, { t: '계속 플레이하기' }], { title: '지금까지의 진행은 저장되었습니다', under: dim, w: 216 }) === 0) throw new Restart();
  }
}
const infoBar = (f, pic) => i => { // pic(i): 왼쪽에 두 배로 보여 줄 물건
  const id = pic && pic(i), X = id ? 50 : 14; let l = wrap(f(i), W - 18 - X), sm = pic && l.length > 3; l = sm ? wrap(f(i), W - 18 - X, F9).slice(0, 5) : l.slice(0, pic ? 3 : 2); const lh = sm ? 12 : 14, h = Math.max(40, l.length * lh + 12), y = H - h - 4; box(4, y, W - 8, h); if (id) itemPic(id, 12, y + (h - 32) / 2, 2); l.forEach((s, q) => txt(s, X, y + (id && l.length === 1 ? 14 : 7) + q * lh, '#fdf6e3', { f: sm ? F9 : F11 })); };
async function itemMenu() {
  let sel = 0; for (; ;) {
    const l = Object.keys(G.inv).sort((a, b) => 'usewack'.indexOf(IT[a].t) - 'usewack'.indexOf(IT[b].t)); if (!l.length) { await notice('가방이 비어 있다.'); return; }
    sel = await menu(l.map(k => ({ ic: k, t: IT[k].n, r: '×' + G.inv[k], c: IT[k].t === 'use' ? 0 : '#cfcbe8' })), { title: '아이템', w: 180, y: 8, max: Math.floor((H - 112) / 17), under: dim, sel, info: infoBar(i => IT[l[i]].d + cd(l[i]) + (wearers(l[i]) ? '\n' + wearers(l[i]) : ''), i => l[i]) }); if (sel < 0) return; const id = l[sel], it = IT[id];
    if (it.t !== 'use') { await notice(it.t === 'k' ? '여기서는 쓸 수 없다.' : '「장비」 메뉴에서 착용할 수 있다.'); continue; } if (it.rev) { await notice('전투 중에 쓰러진 동료에게만 쓸 수 있다.'); continue; }
    const h = await pickHero(it.n + ', 누구에게 쓸까?'); if (!h) continue; const s = stat(h); if ((it.hp && !it.mp && h.hp >= s.max) || (it.mp && h.mp >= s.mmax)) { await notice('지금은 쓸 필요가 없다.'); continue; } h.hp = Math.min(s.max, h.hp + (it.hp || 0)); h.mp = Math.min(s.mmax, h.mp + (it.mp || 0)); give(id, -1); Snd.fx('heal');
  }
}
async function skillMenu() {
  const h = await pickHero('누구의 스킬을 볼까?'); if (!h) return; for (; ;) {
    const l = skillList(h), r = await menu(l.map(([lv, k]) => lv <= h.lv ? { t: skOf(h, k).n, r: 'MP ' + SK[k].mp } : { t: '???', r: 'Lv' + lv, off: 1 }), { title: `${HERO[h.id].n}  MP ${h.mp}/${stat(h).mmax}`, w: 180, y: 20, under: dim, info: infoBar(i => l[i][0] <= h.lv ? skOf(h, l[i][1]).d : '아직 익히지 못했다') }); if (r < 0) return; const s = skOf(h, l[r][1]);
    if (s.kind !== 'heal') { await notice('전투 중에만 쓸 수 있는 스킬이다.'); continue; } if (h.mp < s.mp) { await notice('MP가 모자란다.'); continue; }
    const ts = s.area === 'all' ? G.party : [await pickHero('누구를 치유할까?')]; if (!ts[0]) continue; h.mp -= s.mp; const v = dmg(stat(h), {}, s); ts.forEach(t => { t.hp = Math.min(stat(t).max, t.hp + v); }); Snd.fx('heal');
  }
}
async function equipMenu() {
  const h = await pickHero('누구의 장비를 바꿀까?'); if (!h) return; const nm = { w: '무기', a: '갑옷', c: '장신구' }; for (; ;) {
    const ks = ['w', 'a', 'c'], r = await menu(ks.map(k => ({ ic: h.eq[k] || '', t: nm[k], r: h.eq[k] ? IT[h.eq[k]].n : '없음' })), { title: HERO[h.id].n + '의 장비', w: 180, y: 12, under: () => { dim(); statBox(h, 88); }, info: infoBar(i => h.eq[ks[i]] ? IT[h.eq[ks[i]]].d + (IT[h.eq[ks[i]]].t === 'c' ? cd(h.eq[ks[i]]) : '') : '비어 있다', i => h.eq[ks[i]]) }); if (r < 0) return; const k = ks[r];
    const l = Object.keys(G.inv).filter(i => IT[i].t === k && canWear(h.id, i)); if (!l.length) { await notice(`${j(HERO[h.id].n, '이', '가')} 착용할 수 있는 다른 ${j(nm[k], '이', '가')} 없다.`); continue; }
    const q = await menu([...l.map(i => ({ ic: i, t: IT[i].n, r: cmp(h, k, i) })), { ic: '', t: '벗기', off: !h.eq[k] || k === 'w' }], { title: nm[k], w: 212, y: 12, max: Math.floor((H - 116) / 17), under: () => { dim(); statBox(h, 88); }, info: infoBar(i => l[i] ? IT[l[i]].d + cd(l[i]) + '\n' + wearers(l[i]) : '장비를 벗는다', i => l[i]) }); if (q < 0) continue;
    if (h.eq[k]) give(h.eq[k]); if (l[q]) { h.eq[k] = l[q]; give(l[q], -1); } else h.eq[k] = null; const s = stat(h); h.hp = Math.min(h.hp, s.max); h.mp = Math.min(h.mp, s.mmax); Snd.fx('buff');
  }
}
const cd = id => { const i = IT[id]; if (i.t !== 'c' || i.price) return ''; return ' (' + [['atk', '공격'], ['mag', '마력'], ['def', '방어'], ['res', '저항'], ['spd', '속도'], ['hp', 'HP'], ['mov', '이동']].filter(a => i[a[0]]).map(a => a[1] + ' +' + i[a[0]]).join(' ') + ')'; };
function cmp(h, k, id) { const a = stat(h), b = stat({ ...h, eq: { ...h.eq, [k]: id } }), o = []; for (const [q, n] of [['atk', '공격'], ['mag', '마력'], ['def', '방어'], ['res', '저항'], ['spd', '속도'], ['max', 'HP']]) if (a[q] !== b[q]) o.push(n + (b[q] > a[q] ? '+' : '') + (b[q] - a[q])); return o.slice(0, 2).join(' ') || '변화 없음'; }
function statBox(h, y) { const s = stat(h); box(4, y, W - 8, 84); g.drawImage(FACE[h.id], 10, y + 12); txt(`${HERO[h.id].n}  ${HERO[h.id].job}  Lv${h.lv}`, 74, y + 8, '#ffe08a', { f: FB }); const l = [['HP', `${h.hp}/${s.max}`], ['MP', `${h.mp}/${s.mmax}`], ['공격', s.atk], ['방어', s.def], ['마력', s.mag], ['저항', s.res], ['속도', s.spd], ['이동', s.mov]]; const c = (W - 88) / 2; l.forEach(([a, b], i) => { const X = 74 + (i % 2) * c, Y = y + 24 + (i >> 1) * 13; txt(a, X, Y, '#cfe0ff', { f: F9 }); txt(String(b), X + c - (i % 2 ? 6 : 3), Y, '#fff', { f: F9, al: 'right' }); }); }
async function statMenu() { const h = await pickHero('누구의 상태를 볼까?'); if (!h) return; await panel(() => { dim(); statBox(h, 30); box(4, 118, W - 8, 94); txt(`다음 레벨까지 EXP ${needExp(h.lv) - h.exp}`, 14, 127); bar(14, 143, W - 28, h.exp, needExp(h.lv), '#f2c14b', 5);['w', 'a', 'c'].forEach((k, i) => { itemPic(h.eq[k], 13, 152 + i * 18); txt(['무기', '갑옷', '장신구'][i], 34, 155 + i * 18, '#cfe0ff'); txt(h.eq[k] ? IT[h.eq[k]].n : '없음', 74, 155 + i * 18); }); const z = setInfo(h.eq).flatMap(s => wrap(s, W - 28)); box(4, 214, W - 8, z.length * 14 + 14); z.forEach((s, i) => txt(s, 14, 221 + i * 14, setPair(h.eq) ? '#a8f0c0' : '#a8b4e0')); }); }
// 저장된 이야기들, 최근에 한 것부터
const stories = () => SLOTS.map(slot => ({ slot, d: peek(slot) })).filter(s => s.d).sort((a, b) => (b.d.when || 0) - (a.d.when || 0));
const storyRow = ({ d }) => ({ t: mapName(d.map), r: `Lv${Math.max(...d.party.map(h => h.lv))}  ${hms(d.time)}` });
function storyInfo(l) { return i => { const d = l[i].d, keep = G; G = d; const s = wrap(goalText(), W - 32).slice(0, 2); G = keep; const w = d.when ? new Date(d.when) : null; box(4, H - 68, W - 8, 64); txt(d.party.map(h => HERO[h.id].n).join(', '), 14, H - 61, '#ffe08a', { f: FB }); if (w) txt(`${w.getMonth() + 1}월 ${w.getDate()}일`, W - 14, H - 60, '#a8b4e0', { f: F9, al: 'right' }); s.forEach((q, n) => txt(q, 14, H - 43 + n * 15, '#fdf6e3')); }; }
async function pickSlot(under) { // 새 이야기를 담을 칸. 빈칸이 없을 때만 지울 이야기를 고른다.
  const free = SLOTS.find(s => !peek(s)); if (free) return free; const l = stories(), r = await menu(l.map(storyRow), { title: '칸이 가득 찼다. 어느 것을 지울까?', w: W - 14, y: 8, under, info: storyInfo(l), sel: l.length - 1 }); if (r < 0) return null;
  return await menu([{ t: '취소' }, { t: '지우고 새로 시작' }], { title: '정말 이 이야기를 지울까요?', under, w: 200 }) === 1 ? l[r].slot : null;
}
async function optMenu() { let sel = 0; const pct = v => '■'.repeat(Math.round(v * 5)) + '□'.repeat(5 - Math.round(v * 5)); for (; ;) { sel = await menu([{ t: '음악', r: pct(opt.m) }, { t: '효과음', r: pct(opt.s) }, { t: '전투 속도', r: opt.spd + '배' }, { t: '항상 자동 전투', r: opt.auto ? 'ON' : 'OFF' }, { t: '자동 전투 회복', r: opt.mp !== 0 ? 'ON' : 'OFF' }, { t: '유료 버전 구매 여부', r: Native.full() ? '구매 완료' : '구매 전' }, { t: '돌아가기' }], { title: '설정', w: 210, under: dim, sel }); if (sel < 0 || sel === 6) return; if (sel === 0) opt.m = opt.m >= .99 ? 0 : Math.round(opt.m * 5 + 1) / 5; if (sel === 1) opt.s = opt.s >= .99 ? 0 : Math.round(opt.s * 5 + 1) / 5; if (sel === 2) opt.spd = opt.spd === 1 ? 1.5 : opt.spd === 1.5 ? 2 : 1; if (sel === 3) opt.auto = opt.auto ? 0 : 1; if (sel === 4) opt.mp = opt.mp !== 0 ? 0 : 1; if (sel === 5) { if (Native.full()) await notice('유료 버전을 구매하셨습니다. 마지막 이야기까지 모두 즐길 수 있습니다.'); else await paywall(); } saveOpt(); Snd.fx('ok'); } }

// ── 상점·여관 ──
// 파는 값: 상점 물건은 산 값의 절반, 상자나 보상으로 얻은 장비는 종류와 등급에 따라 정한다.
const sellPrice = k => { const i = IT[k]; return i.price ? Math.floor(i.price / 2) : i.t === 'c' ? 400 : { 5: 700, 6: 1300, 7: 1500, 8: 1700, 9: 2000 }[k.slice(-1)] || 0; };
const sellable = () => Object.keys(G.inv).filter(k => IT[k].t !== 'k' && sellPrice(k)).sort((a, b) => (IT[a].t === 'use') - (IT[b].t === 'use')); // 장비 먼저, 약은 뒤에
// 이 장비를 끼면 지금보다 강해지는 동료들. 마법사는 마력을, 나머지는 공격을 중요하게 본다.
const gearScore = (h, k, id) => { const s = stat({ ...h, eq: { ...h.eq, [k]: id } }), m = h.id === 'sera'; return s.atk * (m ? .2 : 1) + s.mag * (m ? 1 : .2) + s.def + s.res * .8 + s.spd + s.max / 5 + s.mov * 5; };
const betterFor = id => { const k = IT[id].t; return k === 'use' || k === 'k' ? [] : G.party.filter(h => canWear(h.id, id) && h.eq[k] !== id && gearScore(h, k, id) > gearScore(h, k, h.eq[k]) + .01); };
async function shop(who, stock) {
  if (FAST) return; for (; ;) {
    const m = await ask(who, '어서 와요! 무엇을 도와드릴까요?', ['구매', '판매', '나가기'], 2); if (m === 2) return; let sel = 0;
    for (; ;) {
      const l = m === 0 ? stock : sellable(); if (!l.length) { await notice('팔 물건이 없다. 착용 중인 장비는 벗어야 팔 수 있다.'); break; }
      let show; const pr = k => m === 0 ? IT[k].price : sellPrice(k), under = () => { dim(); box(W - 84, 4, 80, 22); txt(G.gold + ' G', W - 14, 10, '#ffe08a', { al: 'right' }); };
      sel = await menu(l.map(k => ({ ic: k, t: IT[k].n + (m && G.inv[k] > 1 ? ' ×' + G.inv[k] : ''), r: pr(k) + ' G', c: m === 0 && pr(k) > G.gold ? '#a8a4c0' : m && betterFor(k).length ? '#ffb04a' : 0 })), { title: m === 0 ? '무엇을 살까?' : '무엇을 팔까?', w: 190, y: 30, max: Math.floor((H - 144) / 17), under, sel, info: show = i => { const k = l[i], it = IT[k]; let dl = wrap(it.d + cd(k), W - 68); const sm = dl.length > 2; if (sm) dl = wrap(it.d + cd(k), W - 68, F9).slice(0, 3); box(4, H - 78, W - 8, 74); itemPic(k, 12, H - 71, 2); dl.forEach((s, q) => txt(s, 50, H - (dl.length > 1 ? 70 : 62) + q * (sm ? 11 : 15), '#fdf6e3', { f: sm ? F9 : F11 })); const who = it.t === 'use' ? [] : G.party.filter(h => canWear(h.id, k)); if (it.t === 'use') txt(`가진 수 ${has(k)}`, 14, H - 30, '#cfe0ff'); else if (!who.length) txt(wearers(k) + ' (아직 동료가 아님)', 14, H - 30, '#cfe0ff'); else { const two = who.length > 2; who.forEach((h, q) => { let s = `${HERO[h.id].n} ${h.eq[it.t] === k ? '착용 중' : cmp(h, it.t, k)}`; if (two && tw(s, F9) > W / 2 - 14) s = s.slice(0, s.lastIndexOf(' ')); txt(s, 14 + (two ? q % 2 * (W / 2 - 10) : 0), H - 35 + (two ? q >> 1 : q) * 13, '#cfe0ff', { f: F9 }); }); } } });
      if (sel < 0) break; const k = l[sel];
      if (m === 0) { if (G.gold < pr(k)) { await notice('돈이 모자란다.'); continue; } if (await menu([{ t: '예', r: pr(k) + ' G' }, { t: '아니요' }], { title: '구매하시겠습니까?', w: 190, under: () => { under(); box(W / 2 - 95, 34, 190, 24); txt(IT[k].n, W / 2 + 9, 41, '#fff3c8', { al: 'center' }); itemPic(k, W / 2 - 11 - tw(IT[k].n) / 2, 38); }, info: () => show(sel) }) !== 0) continue; G.gold -= pr(k); give(k); Snd.fx('coin'); const w = IT[k].t !== 'use' && G.party.filter(h => canWear(h.id, k) && h.eq[IT[k].t] !== k); if (w && w.length) { const q = await menu([...w.map(h => ({ t: HERO[h.id].n, r: cmp(h, IT[k].t, k) })), { t: '가방에 넣기' }], { title: '바로 착용할까?', w: 190, under }); if (q >= 0 && w[q]) { const h = w[q]; if (h.eq[IT[k].t]) give(h.eq[IT[k].t]); h.eq[IT[k].t] = k; give(k, -1); Snd.fx('buff'); } } }
      else { const up = betterFor(k); if (await menu([{ t: '예', r: pr(k) + ' G' }, { t: '아니요' }], { title: IT[k].price ? '판매하시겠습니까?' : '다시 구할 수 없습니다. 팔까요?', w: 190, sel: IT[k].price && !up.length ? 0 : 1, under: () => { under(); box(W / 2 - 95, 34, 190, up.length ? 54 : 24); txt(IT[k].n, W / 2 + 9, 41, '#fff3c8', { al: 'center' }); itemPic(k, W / 2 - 11 - tw(IT[k].n) / 2, 38); if (up.length) { txt('지금 착용한 것보다 좋습니다!', W / 2, 56, '#ffb04a', { al: 'center' }); txt('강해지는 동료: ' + up.map(h => HERO[h.id].n).join(', '), W / 2, 72, '#cfe0ff', { al: 'center', f: F9 }); } }, info: () => show(sel) }) !== 0) continue; give(k, -1); G.gold += pr(k); Snd.fx('coin'); }
    }
  }
}
async function inn(who, price) { if (await ask(who, `하룻밤에 ${price} G예요. 쉬어 가시겠어요?`, ['쉰다', '괜찮아요'], 1) !== 0) return; if (G.gold < price) return say(who, '저런, 돈이 모자라네요.'); G.gold -= price; await fade(1, 500); healAll(); save('a'); Snd.fx('heal'); await wait(700); await fade(0, 500); await say(who, '푹 쉬셨나요? 조심히 다녀오세요.'); }
