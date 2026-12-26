'use strict';
// 격자 턴제 전투
let BW = 9, BH = 8, C = 24;
// 전장 크기: 이야기가 뒤로 갈수록 넓어지고(칸은 작아진다), 넓은 곳에서는 모두 한 걸음씩 더 간다
const FIELD = { isle: 1, lib: 1, desert: 1, hourglass: 1, void: 2 }, FSIZE = [[9, 8, 24], [10, 9, 22], [11, 10, 20]];
const DV = [[0, 1], [-1, 0], [1, 0], [0, -1]];
const dirTo = (a, b) => { const x = b.x - a.x, y = b.y - a.y; return Math.abs(x) >= Math.abs(y) ? (x < 0 ? 1 : 2) : (y < 0 ? 3 : 0); };
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
let B = null;
// 일반 적의 체력과 공격 곡선. 초반은 짧게 끝나고, 후반은 길어지는 만큼 한 대가 덜 아프다. [레벨, 배율]
const HPC = [[1, .75], [5, .85], [8, 1.1], [13, 2.1], [18, 3.9], [24, 6], [30, 7.5]], ATC = [[1, .85], [5, .92], [8, .92], [15, .7], [24, .52], [30, .48]];
const HPB = [[5, 1], [12, 1], [18, 1.35], [24, 1.7], [32, 1.9]], ATB = [[5, 1], [10, .85], [18, .85], [24, .8], [32, .76]]; // 보스
const curve = (l, c) => { const i = c.findIndex(q => q[0] >= l); if (i < 0) return c.at(-1)[1]; if (!i) return c[0][1]; const [a, b] = [c[i - 1], c[i]]; return a[1] + (b[1] - a[1]) * (l - a[0]) / (b[0] - a[0]); };
function foe(id, x, y) {
  const e = EN[id], l = B.lvl || e.lv, m = k => e[k] ?? 1, aq = curve(l, e.boss ? ATB : ATC);
  const max = Math.round((17 + l * 9) * m('hp') * curve(l, e.boss ? HPB : HPC));
  return { side: 1, id, n: e.n, s: e.s, lv: l, x, y, dir: 1, hp: max, max, mp: 999, atk: Math.round((7 + l * 2.9) * m('atk') * aq), def: Math.round((3 + l * 1.75) * m('def')), mag: Math.round((6 + l * 2.7) * (e.mag ?? .5) * aq), res: Math.round(3 + l * 1.2), spd: (6 + l * .55) * m('spd'), mov: (e.mov || 4) + (B.big ? 1 : 0), r: e.r || [1, 1], fx: e.fx || 'slash', sk: e.sk || [], fly: e.fly, boss: e.boss, scale: e.scale || 1, weak: e.weak, st: {} };
}
function ally(h, x, y) { const s = stat(h), d = HERO[h.id]; return { side: 0, h, n: d.n, s: h.id, lv: h.lv, x, y, dir: 2, hp: h.hp, max: s.max, mp: h.mp, mmax: s.mmax, atk: s.atk, def: s.def, mag: s.mag, res: s.res, spd: s.spd, mov: s.mov + (B.big ? 1 : 0), set: setOf(h.eq), r: d.r, fx: d.fx, sk: skillsOf(h).map(k => [k, 1]), scale: 1, st: {} }; }
const alive = s => B.u.filter(u => u.hp > 0 && (s == null || u.side === s));
const at = (x, y) => B.u.find(u => u.hp > 0 && u.x === x && u.y === y);
const inB = (x, y) => x >= 0 && y >= 0 && x < BW && y < BH;
function reach(u, mv = u.mov) {
  const D = new Map([[u.x + u.y * BW, { x: u.x, y: u.y, d: 0, p: null }]]), q = [D.get(u.x + u.y * BW)];
  while (q.length) { const c = q.shift(); if (c.d >= mv) continue; for (const [dx, dy] of DV) { const x = c.x + dx, y = c.y + dy, k = x + y * BW; if (!inB(x, y) || D.has(k)) continue; if (B.ob[k] && !u.fly) continue; const o = at(x, y); if (o && o.side !== u.side) continue; const n = { x, y, d: c.d + 1, p: c }; D.set(k, n); q.push(n); } }
  for (const [k, c] of D) { const o = at(c.x, c.y); if ((o && o !== u) || (B.ob[k] && c.d)) c.no = 1; }
  return D;
}
const BASIC = u => ({ n: '공격', kind: 'phys', p: 1, r: u.r[1], rmin: u.r[0], fx: u.fx, mp: 0, basic: 1 });
function facing(a, t) { if (a.x === t.x && a.y === t.y) return 1; const v = DV[t.dir], dx = a.x - t.x, dy = a.y - t.y, m = Math.max(Math.abs(dx), Math.abs(dy)), k = (v[0] * dx + v[1] * dy) / m; return k <= -.99 && Math.abs(dx) !== Math.abs(dy) ? 1.35 : k < .5 ? 1.15 : 1; }
function dmg(a, t, s, from) {
  let v;
  if (s.kind === 'heal') return Math.round((a.mag * 1.9 + 14) * s.p);
  if (s.kind === 'mag') v = a.mag * 1.75 * s.p - t.res * .75; else v = a.atk * 1.6 * s.p - t.def * (s.p > 1 ? 1.1 : 1);
  if (s.kind === 'phys') v *= facing(from || a, t);
  if (a.st.atkUp) v *= 1.3; if (t.st.defUp) v *= .7; if (t.st.guard) v *= .55; if (a.set?.boss && t.boss) v *= 1 + a.set.boss; if (t.set?.cut) v *= 1 - t.set.cut; if (s.el && t.weak === s.el) v *= 1.4;
  return Math.max(1, Math.round(v)) * (s.hits || 1);
}
// 스킬 중심칸 c에서 맞는 대상
function targets(u, s, c, from = u) {
  const side = s.kind === 'heal' || s.kind === 'buff' ? u.side : 1 - u.side, l = alive(side);
  if (s.area === 'all') return l; if (s.area === 'around') return l.filter(t => dist(t === u ? from : t, from) <= s.rad && t !== u);
  if (s.area === 'aoe') return l.filter(t => dist(t, c) <= s.rad); return l.filter(t => (t === u ? from.x === c.x && from.y === c.y : t.x === c.x && t.y === c.y));
}
function centers(u, s, from = u) {
  if (s.area === 'all' || s.area === 'around') return [{ x: from.x, y: from.y }];
  const o = []; for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const d = Math.abs(x - from.x) + Math.abs(y - from.y); if (d <= s.r && d >= (s.rmin || (s.kind === 'heal' || s.area ? 0 : 1))) o.push({ x, y }); } return o;
}
const scr = (x, y) => [B.ox + x * C + C / 2, B.oy + y * C + C - 3];

// ── 배경 ──
const ARENA = { grass: ['g', ['bush', 'rock', 'tree']], road: ['g', ['bush', 'rock']], tower: ['t', ['crate', 'barrel', 'rockM']], canyon: ['s', ['rockR', 'rockR', 'dead']], mine: ['m', ['rockM', 'crystalOff', 'crate']], snow: ['n', ['rockS', 'pineS', 'rockS']], temple: ['t', ['pillar', 'rockM', 'grave']], altar: ['t', ['pillar', 'torch']], isle: ['e', ['rock', 'bush', 'rock']], lib: ['f', ['barrel', 'crate', 'pillar']], desert: ['a', ['cact', 'glassy', 'rockR']], hourglass: ['h', ['pillar', 'glassy', 'rockR']], void: ['z', ['crystal', 'crystalOff', 'pillar']] };
function arena(kind, seed) {
  const [gr, obs] = ARENA[kind], R = seeded(seed), c = mkCanvas(BW * C, BH * C), k = c.getContext('2d'); B.ob = {}; B.obs = [];
  for (let y = 0; y < BH * C; y += T) for (let x = 0; x < BW * C; x += T) paintGround(k, gr, x, y, R);
  k.fillStyle = 'rgba(20,10,30,.13)'; for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { if ((x + y) % 2) k.fillRect(x * C, y * C, C, C); k.fillRect(x * C, y * C, C, 1); k.fillRect(x * C, y * C, 1, C); }
  const n = (B.boss ? 3 : 4 + Math.floor(R() * 3)) + B.big;
  for (let i = 0; i < n; i++) { const x = 3 + Math.floor(R() * (BW - 6)), y = Math.floor(R() * BH), q = x + y * BW; let near = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (B.ob[q + a + b * BW]) near = 1; if (near || B.ob[q]) continue; B.ob[q] = 1; B.obs.push({ x, y, o: obs[Math.floor(R() * obs.length)] }); }
  B.bg = c;
}

async function battle(ids, kind = 'grass', o = {}) {
  const prevMusic = o.prev ?? Snd.cur, snap = JSON.stringify(G);
  if (!FAST) { Snd.fx('alert'); Snd.play(ids.some(i => ['king', 'void', 'void2'].includes(i)) ? 'final' : o.boss ? 'boss' : F('p2') ? 'battle2' : 'battle'); for (let i = 0; i < 3; i++) { fadeC = '#fff6d8'; await fade(.7, 70); await fade(0, 70); } fadeC = '#0a0612'; await fade(1, 160); }
  const big = G.map === 'stower' ? 2 : Math.max(FIELD[kind] || 0, o.big || 0); [BW, BH, C] = FSIZE[big];
  B = { big, u: [], fx: [], round: 0, q: [], msg: '', boss: o.boss, lvl: o.lvl, over: 0, auto: !!opt.auto || FAST, stole: 0, inv0: 1 };
  arena(kind, o.boss ? 77 : Math.floor(Math.random() * 1e6));
  const ap = [[1, 3], [0, 4], [1, 5], [0, 2]], ep = o.boss ? [[['king', 'void', 'void2'].includes(ids[0]) ? 6 : 7, 3], [6, 1], [6, 6], [8, 5], [8, 1]] : [[7, 3], [7, 5], [8, 2], [8, 6], [6, 4]];
  { const dx = BW - 9, dy = (BH - 8) >> 1; for (const q of ap) q[1] += dy; for (const q of ep) { q[0] += dx; q[1] += dy; } }
  G.party.forEach((h, i) => { if (h.hp > 0 || o.boss) { if (h.hp <= 0) h.hp = 1; B.u.push(ally(h, ...ap[i])); } });
  ids.forEach((id, i) => B.u.push(foe(id, ...ep[i])));
  const cnt = {}; for (const u of B.u) if (u.side && ids.filter(i => i === u.id).length > 1) { cnt[u.id] = (cnt[u.id] || 0) + 1; u.n += ' ' + 'ABCDE'[cnt[u.id] - 1]; }
  for (const u of B.u) u.px = u.x, u.py = u.y;
  const L = push({ draw: drawBattle, key(k) { if ((k === 'b' || k === 'a') && B.auto) { B.auto = false; toast('자동 전투를 멈췄습니다'); } }, tap() { if (B.auto) this.key('a'); } });
  await fade(0, 220);
  if (o.intro) await o.intro();
  let end = null;
  while (end === null) {
    if (++B.round > 200) { end = 'win'; break; }
    // 차례: 속도 차이는 완만하게 반영하고, 지난 전투나 지난 바퀴에 나설 기회가 없던 동료가 먼저 움직인다
    B.q = alive().map(u => [(15 + u.spd * .4) * rnd(.86, 1.14) + (!u.side && !u.did && (B.round > 1 || G.idle?.[u.s]) ? 99 : 0), u]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
    while (B.q.length && end === null) {
      const u = B.q[0]; if (u.hp <= 0) { B.q.shift(); continue; }
      B.cur = u; delete u.st.guard;
      if (u.st.poison) { const d = Math.max(1, Math.round(u.max * (u.boss ? .03 : .07))); await hurt(u, d, '#c77af0'); }
      for (const k in u.st) if (k !== 'stun' && --u.st[k] <= 0) delete u.st[k];
      if (u.hp > 0 && u.set) { if (u.set.hpr && u.hp < u.max) { const v = Math.min(u.max - u.hp, Math.round(u.max * u.set.hpr)); u.hp += v; pop(u, '+' + v, '#7af09a'); } if (u.set.mpr) u.mp = Math.min(u.mmax, u.mp + Math.max(1, Math.round(u.mmax * u.set.mpr))); }
      if (u.hp > 0) {
        if (u.st.stun) { delete u.st.stun; pop(u, '기절', '#ffe08a'); await wait(350); }
        else if (u.side || B.auto) await aiTurn(u); else { const r = await playerTurn(u); if (r === 'run') { end = 'run'; break; } }
      }
      B.q.shift(); if (o.boss) Snd.heat(alive(1).some(u => u.boss && u.hp < u.max * .4)); // 보스가 몰리면 곡도 빨라진다
      if (!alive(1).length) end = 'win'; else if (!alive(0).length) end = 'lose';
    }
    if (end === null && B.mark && B.mark.at <= B.round) { await blast(); if (!alive(0).length) end = 'lose'; }
  }
  B.cur = null;
  for (const u of B.u) if (!u.side) { u.h.hp = Math.max(0, u.hp); u.h.mp = u.mp; (G.idle ||= {})[u.s] = u.did ? 0 : 1; }
  if (end === 'win') { await reward(ids); if (B.auto) await tidy(); }
  if (end === 'lose') {
    Snd.play(''); Snd.fx('lose'); await wait(500); await fade(1, 500); drop(L); B = null; if (FAST) return 'lose';
    const under = () => { g.fillStyle = '#0a0612'; g.fillRect(0, 0, W, H); txt('GAME OVER', W / 2, H / 2 - 74, '#e8a0a0', { al: 'center', f: FB }); };
    fadeA = 0; await panel(() => { under(); txt('일행이 모두 쓰러졌다…', W / 2, H / 2 - 48, '#b8a8c8', { al: 'center' }); }); // 막이 걷혀야 화면이 보인다
    const d = peek(G.slot || 'a'), l = [...(d ? [['load', `저장한 곳에서 (${MAPS[d.map].n})`]] : []), ['again', '이 전투 다시 하기'], ['title', '타이틀로']], r = l[await menu(l.map(q => ({ t: q[1] })), { noCancel: true, under })][0];
    if (r === 'again') { G = JSON.parse(snap); if (o.boss) healAll(); fadeA = 1; return battle(ids, kind, { ...o, prev: prevMusic }); }
    const e = new Restart(); e.back = r === 'load'; fadeA = 1; throw e;
  }
  for (const h of G.party) if (h.hp <= 0) h.hp = 1;
  await fade(1, 220); drop(L); B = null; Snd.play(prevMusic); await fade(0, 220); return end;
}
class Restart extends Error { }

// 자동 전투로 이긴 뒤에는 다음 전투를 위해 다친 동료를 돌본다. 세라의 치유가 먼저, 모자라면 약
async function tidy() {
  if (opt.mp === 0) return; const sera = G.party.find(h => h.id === 'sera' && h.hp > 0), used = {}; let healed = 0;
  for (const h of G.party) if (h.hp <= 0) h.hp = 1;
  for (let n = 0; n < 24; n++) {
    const h = G.party.filter(h => h.hp < stat(h).max * .6).sort((a, b) => a.hp / stat(a).max - b.hp / stat(b).max)[0]; if (!h) break; const max = stat(h).max;
    if (sera && sera.mp - SK.heal.mp >= stat(sera).mmax * .3) { sera.mp -= SK.heal.mp; h.hp = Math.min(max, h.hp + Math.round((stat(sera).mag * 1.9 + 14) * skOf(sera, 'heal').p)); healed = 1; continue; }
    const k = (max - h.hp >= 90 ? ['herb2', 'herb3', 'herb'] : ['herb', 'herb2']).find(has); if (!k) break; give(k, -1); h.hp = Math.min(max, h.hp + IT[k].hp); used[k] = (used[k] || 0) + 1;
  }
  if (FAST) return; const l = Object.entries(used).map(([k, n]) => `${IT[k].n} ${n}개`);
  if (G.party.some(h => h.hp < stat(h).max * .4)) toast('회복 아이템이 부족합니다. 별등에서 쉬어 가세요'); else if (l.length) toast(l.join(', ') + ' 사용'); else if (healed) toast('세라가 동료를 치유했습니다');
}
async function reward(ids) {
  const e = ids.map(i => ({ ...EN[i], lv: B.lvl || EN[i].lv })), xp = e.reduce((s, x) => s + Math.round((7 + x.lv * 4.2) * (x.boss ? 4 : 1)), 0), gold = e.reduce((s, x) => s + Math.round((5 + x.lv * 3) * (x.boss ? 6 : 1) * rnd(.85, 1.15)), 0) + B.stole;
  G.gold += gold; const ups = [];
  const drops = {}; for (const x of e) if (Math.random() < .22) { const d = pick(x.lv < 7 ? ['herb', 'herb', 'anti'] : x.lv < 13 ? ['herb', 'herb2', 'dew'] : x.lv < 23 ? ['herb2', 'dew', 'feather'] : ['herb3', 'dew2', 'feather']); drops[d] = (drops[d] || 0) + 1; give(d); }
  for (const h of G.party) { const dead = h.hp <= 0; h.exp += dead ? Math.round(xp / 2) : xp; while (h.lv < 50 && h.exp >= needExp(h.lv)) { h.exp -= needExp(h.lv); const a = stat(h); h.lv++; const b = stat(h); if (!dead) { h.hp += b.max - a.max; h.mp += b.mmax - a.mmax; } ups.push([h, skillList(h).filter(s => skRank(h, s[1]) > skRank({ ...h, lv: h.lv - 1 }, s[1]) || s[0] === h.lv && h.lv > 1).map(s => s[1]), h.lv]); } }
  for (const h of G.party) if (h.hp > 0) { const m = stat(h).mmax; h.mp = Math.min(m, h.mp + Math.round(m * .12)); } // 이기면 숨을 돌려 MP가 조금 찬다
  if (FAST) return;
  Snd.play(''); Snd.fx('win'); await wait(500);
  const l = [`EXP +${xp}   ${gold} G`, ...Object.entries(drops).map(([k, n]) => `${IT[k].n} ${n}개`)], ids_ = Object.keys(drops), say1 = brag();
  await panel(() => { const h = l.length * 18 + 34, y = H / 2 - h / 2; box(24, y, W - 48, h); txt('VICTORY!', W / 2, y + 9, '#ffe08a', { f: FB, al: 'center' }); l.forEach((s, i) => { txt(s, W / 2 + (i ? 9 : 0), y + 28 + i * 18, '#fdf6e3', { al: 'center' }); if (i) itemPic(ids_[i - 1], W / 2 - 11 - tw(s) / 2, y + 25 + i * 18); }); if (say1) drawBrag(say1, y + h + 6); });
  for (const [h, sk, lv] of ups) { Snd.fx('level'); const s = stat(h); await panel(() => { const y = H / 2 - 52 - sk.length * 8, hh = 92 + sk.length * 16; box(20, y, W - 40, hh); g.drawImage(FACE[h.id], 26, y + 10); txt('LEVEL UP!', 90, y + 5, '#ffb86a', { f: F9 }); txt(`${HERO[h.id].n} Lv${lv}`, 90, y + 18, '#ffe08a', { f: FB }); txt(`HP ${s.max}  MP ${s.mmax}`, 90, y + 34); txt(`공격 ${s.atk}  방어 ${s.def}`, 90, y + 48); txt(`마력 ${s.mag}  속도 ${s.spd}`, 90, y + 62); sk.forEach((k, i) => txt(skAt(k, skRank({ ...h, lv }, k)).rank ? `스킬 성장 「${skOf({ ...h, lv }, k).n}」` : `새 스킬 「${SK[k].n}」`, W / 2, y + 78 + i * 16, '#a8f0c0', { al: 'center' })); }); }
}

// ── 행동 ──
// 떠오르는 글자. 떠 있는 다른 글자와 겹치지 않는 자리를 위로, 판 위쪽이 막히면 아래로 찾아 둔다.
function pop(u, s, c) {
  s = String(s); if (FAST || s === '+0' || s === 'MP +0') return; const w = tw(s, FB) + 4, [x0, y0] = scr(u.x, u.y), cx = v => clamp(v, w / 2 + 2, W - w / 2 - 2), top = B.oy + 1, y1 = Math.max(top, Math.round(y0 - 24 * u.scale - 9)), up = B.fx.filter(e => e.k === 'pop' && !e.dead);
  const free = (x, q, r = 0) => !up.some(e => Math.abs(e.x - x) < (e.w + w) / 2 && q + r > e.y - 13 && q < e.y + 13 + (e.t < .18 ? e.rise : 0)); let x = cx(x0), y = null;
  for (const dx of [0, 24, -24, 48, -48]) { const X = cx(x0 + dx); for (let q = y1; q >= top && y == null; q--) if (free(X, q)) y = q; for (let q = y1 + 1; q < H - 16 && y == null; q++) if (free(X, q)) y = q; if (y != null) { x = X; break; } }
  if (y == null) y = y1; B.fx.push({ k: 'pop', u, s, c, t: 0, d: .8, x, y, w, rise: y === y1 && y1 - 13 >= top && free(x, y, 9) ? 9 : 0 });
}
async function hurt(u, d, c = '#fff', big) {
  u.hp = clamp(u.hp - d, 0, u.max); pop(u, d, c, big);
  if (!FAST) { const [x, y] = scr(u.x, u.y); spark(x, y - 10, 8, ['#fff', '#ffd75a', c], { v: 70, l: .4 }); if (big) shakeT = .22; await anim(240, p => { u.hit = p < 1 ? 1 - p : 0; }); }
  if (u.hp <= 0) { Snd.fx('die'); if (!FAST) { const [x, y] = scr(u.x, u.y); spark(x, y - 8, 22, u.side ? ['#6a5a7a', '#a898b8', '#fff'] : ['#ffe08a', '#fff'], { v: 45, up: -30, l: 1 }); await anim(u.boss ? 900 : 320, p => { u.fade = 1 - p; }); } if (!u.side) u.h.hp = 0; }
}
async function walk(u, c) {
  const p = []; for (let q = c; q.p; q = q.p) p.unshift(q);
  for (const s of p) { u.dir = dirTo(u, s); const a = u.x, b = u.y; u.x = s.x; u.y = s.y; if (!FAST) { Snd.fx('step'); await anim(95, t => { u.px = a + (s.x - a) * t; u.py = b + (s.y - b) * t; u.wk = 1; }); } u.px = u.x; u.py = u.y; } u.wk = 0;
}
// 스킬이 닿는 칸
function areaCells(u, s, c) {
  const S = new Set(), o = s.area === 'around' ? u : c, r = s.area === 'aoe' || s.area === 'around' ? s.rad : 0;
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (s.area === 'all' || dist({ x, y }, o) <= r) S.add(x + y * BW); return S;
}
const aimCol = (u, s) => s.kind === 'heal' || s.kind === 'buff' ? '#6af09a' : u.side ? '#ff4a4a' : '#ffb03a';
// 영향권: 칸을 옅게 칠하고 바깥 테두리만 두른다. p(0~1)는 가운데부터 퍼지는 정도
function drawArea(S, col, a, o, p = 1) {
  const on = (x, y) => inB(x, y) && S.has(x + y * BW), far = p * (BW + BH), near = (x, y) => !o || dist({ x, y }, o) <= far;
  for (const k of S) {
    const x = k % BW, y = Math.floor(k / BW), X = B.ox + x * C, Y = B.oy + y * C; if (!near(x, y)) continue; g.globalAlpha = a; g.fillStyle = col; g.fillRect(X, Y, C, C); g.globalAlpha = Math.min(1, a * 2.4);
    for (const [dx, dy, q, w, h] of [[-1, 0, [0, 0], 2, C], [1, 0, [C - 2, 0], 2, C], [0, -1, [0, 0], C, 2], [0, 1, [0, C - 2], C, 2]]) if (!on(x + dx, y + dy)) g.fillRect(X + q[0], Y + q[1], w, h);
  } g.globalAlpha = 1;
}
const SHOUT = { rian: ['#5a8ae0', 'cry0'], sera: ['#a86ae0', 'cry1'], dorn: ['#d0702a', 'cry2'], pio: ['#3a9a5a', 'cry3'] };
function drawShout() {
  const h = B.shout, p = Math.min(1, (now - h.t) / 130 * SPEED), [x0, y0] = scr(h.u.px, h.u.py), w = Math.round(tw(h.s, FB)) + 16, top = y0 - tall(h.u) - 25, up = top >= B.oy - 2, y = Math.round((up ? top : y0 + 9) + (1 - p) * (up ? 6 : -6)), x = Math.round(clamp(x0 - w / 2, 3, W - w - 3)), tx = Math.round(clamp(x0, x + 7, x + w - 7)); g.globalAlpha = p;
  g.fillStyle = '#1a1028'; g.fillRect(x + 1, y - 1, w - 2, 20); g.fillRect(x - 1, y + 1, w + 2, 16); g.fillStyle = h.c; g.fillRect(x + 1, y, w - 2, 18); g.fillRect(x, y + 1, w, 16); g.fillStyle = '#fffaf0'; g.fillRect(x + 2, y + 2, w - 4, 14);
  for (let i = 0; i < 5; i++) { const Y = up ? y + 17 + i : y - i; g.fillStyle = '#1a1028'; g.fillRect(tx - 6 + i, Y, 12 - i * 2, 1); if (i < 4) { g.fillStyle = i < 1 ? '#fffaf0' : h.c; g.fillRect(tx - 4 + i, Y, 8 - i * 2, 1); } }
  txt(h.s, x + w / 2, y + 4, h.d, { al: 'center', f: FB, sh: 0 }); g.globalAlpha = 1;
}
const tall = u => (SPR[u.s].kind === 'person' ? SPR[u.s].vh * PSC : SPR[u.s].h) * u.scale;
async function act(u, s, c) {
  u.did = 1;
  const ts = targets(u, s, c); u.mp -= s.mp; if (ts[0] && ts[0] !== u && !(s.area === 'around' || s.area === 'all')) u.dir = dirTo(u, s.area === 'aoe' ? c : ts[0]);
  if (!s.basic) {
    B.msg = `${u.n}: ${s.n}`;
    if (!FAST) { const [col, cry] = SHOUT[u.s] || ['#c8404a', 'cry4']; B.shout = { u, s: s.n.replace(/ Lv\d$/, '') + '!', c: col, d: u.side ? '#8a1a2a' : '#2a1a4a', t: now }; B.aim = { S: areaCells(u, s, c), c: s.area === 'around' ? u : c, col: aimCol(u, s), all: s.area === 'all', ts, p: 0 }; Snd.fx(cry); await anim(260, p => { if (B.aim) B.aim.p = p; }); await wait(s.area ? 420 : 260); }
  }
  if (!FAST) { const v = DV[u.dir]; if (s.kind === 'phys' && s.fx !== 'arrow' && !s.far) { await anim(110, p => { u.lx = -v[0] * 3 * p; u.ly = -v[1] * 3 * p; }); u.atkT = now + 420 / SPEED; await anim(70, p => { u.lx = v[0] * 9 * p; u.ly = v[1] * 9 * p; }); } else { u.atkT = now + 620 / SPEED; Snd.fx('buff'); const [x, y] = scr(u.x, u.y); if (!s.basic) for (let i = 0; i < 12; i++) spark(x + rnd(-10, 10), y - rnd(0, 6), 1, ['#ffe08a', '#bfe6ff'], { v: 6, up: -40, l: .7 }); await anim(s.basic ? 120 : 300, p => { u.lift = Math.sin(p * 3.14) * 4; }); } await playFx(u, s, c, ts); }
  if (!FAST && s.rank >= 3 && s.kind !== 'buff') for (const t of ts) { const [x, y] = scr(t.x, t.y); spark(x, y - 9, 8 + s.rank * 3, ['#ffe98a', '#fff', '#bfe6ff'], { v: 60 + s.rank * 12, l: .8 }); } // 자란 스킬은 별빛이 더 튄다
  B.shout = null; if (B.aim) B.aim.out = now;
  for (let h = 0; h < (s.hits || 1); h++) {
    const js = [];
    for (const t of ts) {
      if (t.hp <= 0) continue;
      if (s.kind === 'heal') { const v = Math.round(dmg(u, t, s) * rnd(.95, 1.05)); t.hp = Math.min(t.max, t.hp + v); pop(t, '+' + v, '#7af09a'); continue; }
      if (s.kind === 'buff') { t.st[s.st] = s.turns + (t === u ? 1 : 0); pop(t, s.st === 'atkUp' ? '공격 UP' : '방어 UP', '#ffe08a'); continue; }
      let v = dmg(u, t, s) / (s.hits || 1) * rnd(.92, 1.08); const crit = s.kind === 'phys' && Math.random() < (u.side ? .05 : .1 + (u.set?.crit || 0)), wk = s.el && t.weak === s.el; if (crit) v *= 1.5; v = Math.max(1, Math.round(v));
      const f = s.kind === 'phys' ? facing(u, t) : 1; Snd.fx(crit || f > 1.3 ? 'crit' : 'hit');
      js.push(hurt(t, v, u.side ? '#ff8a7a' : '#fff', crit || f > 1.3 || wk).then(() => { if (t.hp > 0 && s.st && Math.random() < s.ch * (t.boss ? .35 : 1)) { t.st[s.st] = s.turns; pop(t, s.st === 'poison' ? '중독' : '기절', '#c77af0'); } }));
      if (!FAST && h === 0) { if (crit) pop(t, 'CRITICAL!', '#ff9a5a'); else if (f > 1.3) pop(t, 'BACK!', '#ffb86a'); else if (wk) pop(t, 'WEAK!', '#ffb86a'); }
      if (s.drain) { u.hp = Math.min(u.max, u.hp + v); pop(u, '+' + v, '#7af09a'); }
      if (s.steal) { const q = Math.round(rnd(4, 9) + t.lv * 2.2); B.stole += q; pop(u, '+' + q + ' G', '#ffe08a'); }
    }
    await Promise.all(js);
  }
  if (!FAST) { await anim(90, p => { u.lx = (u.lx || 0) * (1 - p); u.ly = (u.ly || 0) * (1 - p); }); u.lx = u.ly = u.lift = 0; await wait(s.kind === 'heal' || s.kind === 'buff' ? 480 : 160); } B.msg = ''; B.aim = null;
}
async function playFx(u, s, c, ts) {
  const [ux, uy] = scr(u.x, u.y), one = s.area === 'aoe' ? [c] : ts, ps = one.map(t => scr(t.x, t.y)); if (!ps.length) return;
  const E = (o, ms) => { const e = { ...o, p: 0 }; B.fx.push(e); return anim(ms, p => { e.p = p; if (p >= 1) e.dead = 1; }); };
  const own = s.sfx ? SFX[s.sfx] : s.basic && HIT[u.s] ? nextHit(u) : null;
  if (own) return own({ u, s, c, ts, ps, E, ux, uy, a: Math.atan2(DV[u.dir][1], DV[u.dir][0]), P: (ms, d) => E({ k: 'fn', d }, ms) });
  if (s.fx === 'slash' || (s.fx === 'light' && s.kind === 'phys')) { Snd.fx(s.fx === 'light' ? 'light' : 'swing'); await Promise.all(ps.map(([x, y]) => E({ k: 'arc', x, y: y - 9, c: s.fx === 'light' ? '#ffe98a' : '#fff', r: s.p > 2 ? 26 : 15, dir: u.dir }, s.p > 2 ? 300 : 150))); if (s.fx === 'light') ps.forEach(([x, y]) => spark(x, y - 9, 18, ['#ffe98a', '#fff', '#ffc23c'], { v: 80 })); }
  else if (s.fx === 'arrow') { for (let i = 0; i < (s.hits || 1); i++) { Snd.fx('bow'); if (s.area === 'aoe') { const [x, y] = ps[0]; await Promise.all([...Array(9)].map((_, i) => E({ k: 'arrow', x0: x + rnd(-30, 30) - 20, y0: y - 120, x: x + rnd(-24, 24), y: y + rnd(-22, 10) }, 200 + i * 40))); } else await Promise.all(ps.map(([x, y]) => E({ k: 'arrow', x0: ux, y0: uy - 11, x, y: y - 10 }, 60 + Math.hypot(x - ux, y - uy) * 1.3))); } }
  else if (s.fx === 'fire') { await Promise.all(ps.map(([x, y]) => E({ k: 'ball', x0: ux, y0: uy - 14, x, y: y - 9, c: ['#d8502a', '#ff9a3c', '#ffe98a'] }, 260))); Snd.fx('fire'); ps.forEach(([x, y]) => { for (let i = 0; i < 26; i++) spark(x + rnd(-9, 9), y - rnd(0, 6), 1, ['#d8502a', '#ff9a3c', '#ffe98a'], { v: 14, up: -55, l: .7, s: 3 }); }); await wait(170); }
  else if (s.fx === 'ice') { Snd.fx('ice'); await Promise.all(ps.map(([x, y]) => E({ k: 'ice', x, y, big: s.area === 'aoe' }, 420))); ps.forEach(([x, y]) => spark(x, y - 10, 22, ['#bfe6ff', '#fff', '#7ac0e8'], { v: 80 })); }
  else if (s.fx === 'stars' || s.fx === 'meteor') { const [x, y] = ps[0], R = (s.rad || 1) * C + 6; Snd.fx(s.fx === 'stars' ? 'light' : 'dark'); await Promise.all([...Array(s.fx === 'stars' ? 12 : 8)].map((_, i) => wait(i * 45).then(() => { const X = x + rnd(-R, R), Y = y - 6 + rnd(-R * .8, R * .8); return E({ k: s.fx === 'stars' ? 'star' : 'met', x0: X + 46, y0: Y - 110, x: X, y: Y, dark: s.el === 'dark' }, 280).then(() => { spark(X, Y, 9, s.fx === 'stars' ? ['#fff', '#ffe98a'] : s.el === 'dark' ? ['#6a3a8a', '#b06ae0', '#2a1438'] : ['#d8502a', '#ff9a3c', '#ffe98a'], { v: 60 }); if (s.fx === 'meteor') { shakeT = .15; Snd.fx('hit'); } }); }))); }
  else if (s.fx === 'dark') { Snd.fx('dark'); if (s.area === 'all') await E({ k: 'night' }, 700); else await Promise.all(ps.map(([x, y]) => E({ k: 'dark', x, y: y - 9, r: s.area ? 40 : 18 }, 380))); }
  else if (s.fx === 'quake') { Snd.fx('quake'); shakeT = .4; for (const [x, y] of s.area === 'around' ? [scr(u.x, u.y)] : ps) { E({ k: 'ring', x, y: y - 3, r: s.area ? 56 : 18 }, 380); spark(x, y - 3, 24, ['#a89078', '#6a5a4a', '#d8c4a0'], { v: 90, up: -40, g: 220 }); } await wait(260); }
  else if (s.fx === 'heal') { Snd.fx('heal'); ps.forEach(([x, y]) => { for (let i = 0; i < 16; i++) spark(x + rnd(-10, 10), y - rnd(0, 14), 1, ['#7af09a', '#fff', '#c8ffd8'], { v: 5, up: -34, l: .9 }); }); await wait(330); }
  else { Snd.fx('buff'); ps.forEach(([x, y]) => { for (let i = 0; i < 12; i++) spark(x + rnd(-10, 10), y, 1, ['#ffe08a', '#fff'], { v: 4, up: -50, l: .7 }); }); await wait(280); }
}
function plan(u) {
  const cells = [...reach(u).values()].filter(c => !c.no), acts = [BASIC(u)]; let best = null;
  for (const [k, ch] of u.sk) { const s = u.side ? SK[k] : skOf(u.h, k); if (s.mp <= u.mp && (u.side ? Math.random() < ch : 1)) acts.push(s); }
  const foes = alive(1 - u.side), pals = alive(u.side), turned = u.side || G.party.length < 2;
  for (const s of acts) {
    if (s.kind === 'buff') { const n = pals.filter(p => !p.st[s.st]).length, near = foes.some(f => dist(f, u) <= 5); if (near && n >= Math.min(2, pals.length) && Math.random() < .5) { const v = 9 + u.lv * 1.5 * n; if (!best || v > best.v) best = { v, c: cells[0], s, t: { x: u.x, y: u.y } }; } continue; }
    for (const c of cells) for (const t of centers(u, s, c)) {
      const l = targets(u, s, t, c); if (!l.length) continue; let v = 0;
      for (const q of l) { if (s.kind === 'heal') { const m = q.max - q.hp; if (q.hp / q.max < .55) v += Math.min(m, dmg(u, q, s)) * (q.hp / q.max < .35 ? 2.2 : 1.25); } else { const d = Math.min(q.hp, dmg(u, q, s, c)); v += d + (d >= q.hp ? 14 + q.lv * 3 : 0) + (1 - q.hp / q.max) * 5; } }
      v -= s.mp * (.35 + u.lv * .09); v -= c.d * .12; if (inMark(u, c)) v -= u.max * .5; const nd = Math.min(...foes.map(f => dist(f, c))); if (u.r[1] > 1 || u.s === 'sera') v += Math.min(nd, 3) * 1.2; v += Math.random() * (turned ? 2.5 : .5);
      if (v > 0 && (!best || v > best.v)) best = { v, c, s, t };
    }
  }
  if (best) return best;
  // 닿지 않으면 가장 가까운 상대 쪽으로
  const full = reach(u, 99), goal = [...full.values()].filter(c => foes.some(f => dist(f, c) <= u.r[1])).sort((a, b) => a.d - b.d)[0];
  if (goal) { let c = goal; const ok = new Set(cells.filter(c => !inMark(u, c)).map(c => c.x + c.y * BW)); while (c.p && !(c.d <= u.mov && ok.has(c.x + c.y * BW))) c = c.p; return { c }; }
  return { c: cells.sort((a, b) => Math.min(...foes.map(f => dist(f, a))) - Math.min(...foes.map(f => dist(f, b))))[0] };
}
async function aiTurn(u) {
  await wait(140); if (u.boss && await bossTurn(u)) return;
  if (!u.side) { const down = B.u.find(x => !x.side && x.hp <= 0), low = alive(0).filter(x => x.hp / x.max < .4 && (x === u || dist(x, u) <= 4)).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; // 자동 전투도 도구를 쓴다
    if (down && has('feather')) return useItem(u, 'feather', down); const it = has('herb3') ? 'herb3' : has('herb2') ? 'herb2' : has('herb') ? 'herb' : null; if (low && it && !(u.s === 'sera' && u.mp >= 4)) return useItem(u, it, low); 
    if (opt.mp !== 0 && u.mp < u.mmax * .2) { const lack = u.mmax - u.mp, k = lack >= 45 && has('dew2') ? 'dew2' : ['dew', 'dew2', 'bread'].find(has); if (k) return useItem(u, k, u); if (!B.noMp) { B.noMp = 1; toast('MP를 채울 아이템이 없습니다'); } } }
  const p = plan(u); if (p.c && p.c.d) await walk(u, p.c); if (p.s) await act(u, p.s, p.t); else await wait(80);
}
// ── 보스의 특별한 행동 ── mk: 바닥에 예고한 뒤 다음 바퀴 끝에 터지는 공격, call: 체력이 줄면 부하를 부른다
const inMark = (u, c) => !u.side && !!B.mark && B.mark.cells.has(c.x + c.y * BW);
async function bossTurn(u) {
  const e = EN[u.id], n = u.called || 0;
  if (e.call && n < e.call.at.length && u.hp / u.max <= e.call.at[n]) { u.called = n + 1; let k = 0; for (let r = 1; r < 5 && k < e.call.n; r++) for (const [a, b] of [[-r, 0], [0, -r], [0, r], [r, 0], [-r, -r], [-r, r]]) { const x = u.x + a, y = u.y + b; if (k >= e.call.n || !inB(x, y) || at(x, y) || B.ob[x + y * BW]) continue; const f = foe(e.call.id, x, y); f.px = x; f.py = y; B.u.push(f); k++; if (!FAST) { const [X, Y] = scr(x, y); spark(X, Y - 8, 18, ['#6a5a7a', '#fff'], { v: 50 }); } } B.msg = e.call.s; Snd.fx('dark'); await wait(900); B.msg = ''; return true; }
  if (!e.mk || B.mark || B.round % e.mk.every !== (e.mk.first ?? 1)) return false;
  const S = new Set(), add = (x, y) => { if (inB(x, y)) S.add(x + y * BW); }, l = alive(0), m = e.mk;
  if (m.shape === 'rows') for (const t of l.slice().sort(() => Math.random() - .5).slice(0, 2)) for (let x = 0; x < BW; x++) add(x, t.y);
  if (m.shape === 'around') for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (dist(u, { x, y }) <= 3) add(x, y);
  if (m.shape === 'cross') for (const t of l) { add(t.x, t.y); for (const [a, b] of DV) add(t.x + a, t.y + b); }
  if (m.shape === 'stripe') { const o = B.round % 2 ? 0 : 1; for (let x = 0; x < BW; x++) if (Math.floor(x / 2) % 2 === o) for (let y = 0; y < BH; y++) add(x, y); }
  B.mark = { cells: S, at: B.round + 1, u, m, t: now }; B.msg = m.s; Snd.fx('alert'); await wait(1500); B.msg = ''; return true;
}
async function blast() {
  const { cells, u, m } = B.mark, l = alive(0).filter(t => cells.has(t.x + t.y * BW)); if (u.hp <= 0) { B.mark = null; return; }
  B.msg = `${u.n}: ${m.n}`; Snd.fx('quake'); shakeT = .5; if (!FAST) { const ks = [...cells]; await Promise.all(ks.map(k => wait(Math.random() * 180).then(() => { const [x, y] = scr(k % BW, Math.floor(k / BW)); spark(x, y - 6, 5, m.c, { v: 40, up: -60, l: .7, s: 3 }); }))); }
  B.mark = null; await Promise.all(l.map(t => { const s = { kind: m.mag ? 'mag' : 'phys', p: m.p, el: m.el }, v = Math.round(dmg(u, t, s, { x: t.x, y: t.y }) * rnd(.95, 1.05)); return hurt(t, v, '#ff8a7a', 1).then(() => { if (t.hp > 0 && m.st) t.st[m.st] = 1; }); })); if (!l.length) { B.msg = '모두 피했다!'; await wait(500); } await wait(250); B.msg = '';
}
async function useItem(u, id, t) {
  u.did = 1;
  const i = IT[id]; give(id, -1); B.msg = `${u.n}: ${i.n}`; if (t !== u) u.dir = dirTo(u, t); Snd.fx('heal');
  if (i.rev) { if (at(t.x, t.y)) { const c = [...reach(u, 3).values()].find(c => !c.no && c.d); if (c) { t.x = t.px = c.x; t.y = t.py = c.y; } } t.hp = Math.round(t.max * .4); t.fade = 1; t.st = {}; pop(t, '부활', '#ffe08a'); }
  if (i.hp) { const v = Math.min(i.hp, t.max - t.hp); t.hp += v; pop(t, '+' + v, '#7af09a'); } if (i.mp) { const v = Math.min(i.mp, t.mmax - t.mp); t.mp += v; pop(t, 'MP +' + v, '#8ac8ff'); } if (i.cure) delete t.st.poison;
  const [x, y] = scr(t.x, t.y); for (let k = 0; k < 14; k++) spark(x + rnd(-9, 9), y - rnd(0, 10), 1, ['#7af09a', '#fff'], { v: 5, up: -34, l: .9 }); await wait(520); B.msg = '';
}

// ── 플레이어 차례 ── 칸 고르기: cells=Set, 반환 {x,y} | null | 'menu'
function pickCell(u, o) {
  return new Promise(res => {
    const c = o.start || { x: u.x, y: u.y }; B.sel = c; B.hi = o; const end = v => { drop(l); B.hi = null; B.sel = null; res(v); };
    const ok = () => { if (o.ok(c)) { Snd.fx('ok'); end({ ...c }); } else Snd.fx('no'); };
    const l = push({
      draw() { }, key(k) {
        const d = { down: 0, left: 1, right: 2, up: 3 }[k];
        if (d != null) { if (o.list && o.list.length > 1 && o.snap) { const q = o.list.map(t => ({ t, a: (t.x - c.x) * DV[d][0] + (t.y - c.y) * DV[d][1], b: Math.abs((t.x - c.x) * DV[d][1]) + Math.abs((t.y - c.y) * DV[d][0]) })).filter(z => z.a > 0).sort((m, n) => m.a + m.b * 2 - n.a - n.b * 2)[0]; if (q) { c.x = q.t.x; c.y = q.t.y; Snd.fx('cur'); } } else if (inB(c.x + DV[d][0], c.y + DV[d][1])) { c.x += DV[d][0]; c.y += DV[d][1]; Snd.fx('cur'); } }
        else if (k === 'a') ok(); else if (k === 'b' || k === 'menu') { Snd.fx('no'); end(null); }
      }, tap(x, y) {
        const X = Math.floor((x - B.ox) / C), Y = Math.floor((y - B.oy) / C); if (!inB(X, Y)) { if (y > B.oy + BH * C || y < B.oy) { Snd.fx('no'); end(null); } return; }
        if (o.confirm && !(c.x === X && c.y === Y)) { c.x = X; c.y = Y; Snd.fx('cur'); return; } c.x = X; c.y = Y; ok();
      }
    });
  });
}
async function target(u, s) {
  const cs = centers(u, s), k = new Set(cs.map(c => c.x + c.y * BW)), self = s.area === 'all' || s.area === 'around';
  const good = cs.filter(c => targets(u, s, c).length); if (!good.length) { Snd.fx('no'); toast('사거리 안에 대상이 없습니다', 1100); return null; }
  const score = c => targets(u, s, c).reduce((a, t) => a + (s.kind === 'heal' ? 1 - t.hp / t.max : 1 + 1 / t.hp), 0); good.sort((a, b) => score(b) - score(a));
  return pickCell(u, { range: self ? null : k, col: s.kind === 'heal' || s.kind === 'buff' ? '#6af09a' : '#ff6a5a', list: self ? null : good, snap: !s.area, s, u, confirm: 1, start: { ...good[0] }, ok: c => (self || k.has(c.x + c.y * BW)) && targets(u, s, self ? u : c).length > 0 });
}
async function playerTurn(u) {
  const home = { x: u.x, y: u.y, dir: u.dir }; let moved = false;
  for (; ;) {
    if (B.auto) return aiTurn(u);
    if (!moved) {
      const R = reach(u), k = new Set([...R.values()].filter(c => !c.no).map(c => c.x + c.y * BW)); B.msg = '이동할 칸이나 적을 고르세요';
      const bs = BASIC(u), c = await pickCell(u, { range: k, col: '#6ab0ff', ok: c => k.has(c.x + c.y * BW) || (at(c.x, c.y)?.side === 1 && [...R.values()].some(q => !q.no && dist(q, c) <= bs.r && dist(q, c) >= bs.rmin)) }); B.msg = '';
      if (!c) { const r = await menu([{ t: '자동 전투' }, { t: '턴 넘기기' }, { t: '도망치기', off: B.boss }, { t: '돌아가기' }], { title: '전투' }); if (r === 0) { B.auto = true; toast('자동 전투 중 (누르면 멈춤)'); return aiTurn(u); } if (r === 1) { u.st.guard = 1; return; } if (r === 2) { if (Math.random() < .65) { await notice('무사히 도망쳤다!'); return 'run'; } pop(u, '실패!', '#ff8a7a'); await wait(600); return; } continue; }
      const t = at(c.x, c.y); if (t && t.side) { const q = [...R.values()].filter(q => !q.no && dist(q, t) <= bs.r && dist(q, t) >= bs.rmin).sort((a, b) => facing(b, t) - facing(a, t) || a.d - b.d)[0]; await walk(u, q); u.dir = dirTo(u, t); moved = true; const z = await pickCell(u, { range: new Set([t.x + t.y * BW]), col: '#ff6a5a', s: bs, u, start: { x: t.x, y: t.y }, ok: c => c.x === t.x && c.y === t.y }); if (z) { await act(u, bs, z); return; } }
      else { await walk(u, R.get(c.x + c.y * BW)); moved = true; }
    }
    const [sx, sy] = scr(u.x, u.y), sk = skillsOf(u.h), r = await menu([{ t: '공격' }, { t: '스킬' }, { t: '아이템' }, { t: '방어' }], { x: sx > W / 2 ? sx - 92 : sx + 16, y: sy - 50, w: 72 });
    if (r === -1) { if (u.x === home.x && u.y === home.y) { moved = false; continue; } u.x = u.px = home.x; u.y = u.py = home.y; u.dir = home.dir; moved = false; continue; }
    if (r === 0) { const s = BASIC(u), c = await target(u, s); if (c) { await act(u, s, c); return; } }
    if (r === 1) { const q = await menu(sk.map(k => { const s = skOf(u.h, k); return { t: s.n, r: 'MP ' + s.mp, off: s.mp > u.mp }; }), { title: '스킬', w: 176, y: 8, max: Math.floor((H - 66) / 17), info: i => { box(4, H - 32, W - 8, 28); txt(skOf(u.h, sk[i]).d, 14, H - 25, '#fdf6e3'); } }); if (q >= 0) { const s = skOf(u.h, sk[q]), c = await target(u, s); if (c) { await act(u, s, c); return; } } }
    if (r === 2) { const l = Object.keys(G.inv).filter(k => IT[k].t === 'use'); if (!l.length) { toast('쓸 아이템이 없습니다'); continue; } const q = await menu(l.map(k => ({ ic: k, t: IT[k].n, r: '×' + G.inv[k] })), { title: '아이템', w: 170, y: 8, max: Math.floor((H - 98) / 17), info: infoBar(i => IT[l[i]].d, i => l[i]) }); if (q >= 0) { const it = IT[l[q]], ts = B.u.filter(x => !x.side && (it.rev ? x.hp <= 0 : x.hp > 0)); if (!ts.length) { toast('쓰러진 동료가 없습니다'); continue; } const w = await menu(ts.map(t => ({ t: t.n, r: `${t.hp}/${t.max}` })), { title: '누구에게 쓸까?', w: 150 }); if (w >= 0) { await useItem(u, l[q], ts[w]); return; } } }
    if (r === 3) { u.st.guard = 1; pop(u, '방어', '#8ac8ff'); await wait(300); return; }
  }
}

// ── 그리기 ──
function drawBattle() {
  B.ox = Math.floor((W - BW * C) / 2); B.oy = H < 250 ? 20 : 28;
  const { ox, oy } = B; g.fillStyle = '#17101f'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#efe0b4'; g.fillRect(ox - 2, oy - 2, BW * C + 4, BH * C + 4); g.fillStyle = '#120a1e'; g.fillRect(ox - 1, oy - 1, BW * C + 2, BH * C + 2); g.drawImage(B.bg, ox, oy);
  const cell = (x, y, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(ox + x * C + 1, oy + y * C + 1, C - 2, C - 2); g.globalAlpha = 1; }, frame = (x, y, c) => { g.fillStyle = c; const X = ox + x * C, Y = oy + y * C, q = Math.floor(now / 200) % 2; for (const [a, b, w, h] of [[0, 0, 7, 2], [0, 0, 2, 7], [C - 7, 0, 7, 2], [C - 2, 0, 2, 7], [0, C - 2, 7, 2], [0, C - 7, 2, 7], [C - 7, C - 2, 7, 2], [C - 2, C - 7, 2, 7]]) g.fillRect(X + a + (a ? q : -q), Y + b + (b ? q : -q), w, h); };
  if (B.mark) for (const k of B.mark.cells) { const X = k % BW, Y = Math.floor(k / BW); cell(X, Y, '#ff1a2a', .5 + Math.sin(now / 130) * .16); g.strokeStyle = '#ffd0a0'; g.lineWidth = 1; g.strokeRect(B.ox + X * C + 1.5, B.oy + Y * C + 1.5, C - 3, C - 3); }
  const h = B.hi;
  if (h && h.range) for (const k of h.range) cell(k % BW, Math.floor(k / BW), h.col, .3 + Math.sin(now / 250) * .07);
  let tg = []; if (h && h.s) { tg = targets(h.u, h.s, B.sel); if (h.s.area) drawArea(areaCells(h.u, h.s, B.sel), aimCol(h.u, h.s), .34 + Math.sin(now / 160) * .08); }
  if (B.aim) { const m = B.aim, a = m.out ? .3 * Math.max(0, 1 - (now - m.out) / 350) : .34 + Math.sin(now / 90) * .1; if (a > 0) { drawArea(m.S, m.col, m.all ? a * .6 : a, m.c, m.p); if (!m.out) for (const t of m.all || !m.S.size ? m.ts : [m.c]) frame(t.x, t.y, '#fff3b0'); } }
  if (B.cur && !B.cur.side && B.cur.hp > 0) { g.strokeStyle = '#ffe08a'; g.lineWidth = 1; g.beginPath(); const [x, y] = scr(B.cur.px, B.cur.py); g.ellipse(x, y - 1, 10 + Math.sin(now / 200), 4, 0, 0, 7); g.stroke(); }
  if (B.sel) frame(B.sel.x, B.sel.y, '#fff3b0');
  const ds = [...B.obs.map(o => ({ y: o.y, o })), ...B.u.filter(u => u.hp > 0 || (u.fade > 0 && u.fade < 1)).map(u => ({ y: u.py + .1, u }))].sort((a, b) => a.y - b.y);
  for (const { o, u } of ds) {
    if (o) { const q = OBJ[o.o], [x, y] = scr(o.x, o.y); g.drawImage(q.c, Math.round(x - q.w / 2), Math.round(y - q.h + 2)); continue; }
    const [x, y] = scr(u.px, u.py), fr = u.wk ? 1 + Math.floor(now / 90) % 2 : SPR[u.s].kind === 'mon' ? Math.floor(now / 420 + u.x) % 2 : LOOK[u.s]?.wep ? (u.atkT > now ? 5 : 3 + Math.floor(now / 480 + u.x * .7) % 2) : 0;
    drawSpr(g, u.s, x + (u.lx || 0) + (u.hit ? Math.sin(now / 18) * 2 * u.hit : 0), y + (u.ly || 0), u.dir, fr, { scale: u.scale, lift: (u.lift || 0) + (u.fly ? 4 + Math.sin(now / 300 + u.x) * 2 : 0), alpha: u.hp <= 0 ? u.fade : 1, white: u.hit > .5 });
  }
  for (const { u } of ds) if (u) { const [x, y] = scr(u.px, u.py); // 체력 막대는 앞사람에게 가리지 않게 모두 그린 뒤에
    if (u.hp > 0) { const bw = u.boss ? 30 : 18; bar(x - bw / 2, y + 1, bw, u.hp, u.max, u.side ? '#e8504a' : hpc(u), 3); let i = 0; for (const [k, c] of [['poison', '#b05ae0'], ['stun', '#ffe08a'], ['atkUp', '#ff8a4a'], ['defUp', '#5aa8ff'], ['guard', '#8ac8ff']]) if (u.st[k]) { g.fillStyle = '#120a1e'; g.fillRect(x - 10 + i * 5, y - tall(u) - 4, 4, 4); g.fillStyle = c; g.fillRect(x - 9 + i * 5, y - tall(u) - 3, 2, 2); i++; } }
  }
  if (h && h.s && tg.length) for (const t of tg) { const [x, y] = scr(t.x, t.y); curs(x - 3, y - tall(t) - 12); }
  drawFx(); if (B.shout) drawShout();
  // 위: 차례
  box(2, 1, W - 4, Math.max(18, oy - 3)); let x = 8; const yy = 1 + (Math.max(18, oy - 3) - 14) / 2;
  if (B.msg) txt(B.msg, W / 2, yy + 1, '#ffe08a', { al: 'center' });
  else { txt('턴', x, yy + 3, '#cfe0ff', { f: F9 }); x += 26; const l = [...B.q, ...alive().filter(u => !B.q.includes(u)).sort((a, b) => b.spd - a.spd)]; for (const u of l.slice(0, Math.floor((W - 44) / 20))) { if (u.hp <= 0) continue; g.fillStyle = u.side ? '#8f2f3f' : '#2f6fae'; g.fillRect(x, yy, 18, 14); const s = SPR[u.s], c = (s.kind === 'person' ? s.frames[0][0] : s.frames[0][0]); g.save(); g.beginPath(); g.rect(x, yy, 18, 14); g.clip(); if (s.kind === 'person') g.drawImage(c, x + 9 - (s.w >> 1), yy - 14); else if (s.w > 30) g.drawImage(c, x - 1, yy - 1, 20, 20); else g.drawImage(c, Math.round(x + 9 - s.w / 2), yy + (s.kind === 'person' ? 0 : -3)); g.restore(); if (u === B.cur) { g.strokeStyle = '#ffe08a'; g.strokeRect(x + .5, yy + .5, 17, 13); } x += 20; } }
  // 아래: 상태
  const by = oy + BH * C + 4, full = H - by - 2, rows = full >= 104, bh = rows ? 32 : full; box(2, by, W - 4, bh);
  if (rows) { const y0 = by + bh + 2, w1 = (W - 4) / 2; const hs = B.u.filter(u => !u.side); const ph = Math.floor((H - y0 - 2) / 2); hs.forEach((u, i) => { const X = 2 + (i % 2) * w1, Y = y0 + (i >> 1) * ph; box(X, Y, w1, ph); g.save(); g.beginPath(); g.rect(X + 4, Y + 4, 26, ph - 8); g.clip(); g.fillStyle = u === B.cur ? '#c9a24a' : '#6d78b4'; g.fillRect(X + 4, Y + 4, 26, ph - 8); if (u.hp <= 0) g.globalAlpha = .35; g.drawImage(FACE[u.s], X - 2, Y + (ph - 40) / 2 + 2, 38, 38); g.restore(); txt(u.n, X + 34, Y + 5, u.hp > 0 ? '#ffe08a' : '#a8707a', { f: F9 }); txt(`${u.hp}/${u.max}`, X + w1 - 6, Y + 5, '#fff', { f: F9, al: 'right' }); bar(X + 34, Y + 18, w1 - 41, u.hp, u.max, hpc(u)); bar(X + 34, Y + 24, w1 - 41, u.mp, u.mmax, '#5aa8ff'); }); }
  const f = B.sel && at(B.sel.x, B.sel.y), sh = h && h.s && tg.length ? tg.find(t => t === f) || tg[0] : f || (B.cur && B.cur.hp > 0 ? B.cur : alive(0)[0]); if (!sh) return;
  const cy = by + Math.max(4, (bh - 20) / 2 - 2); txt(sh.n, 10, cy, sh.side ? '#ffb0a0' : '#ffe08a', { f: tw(sh.n, FB) > W / 2 - 28 ? F9 : FB }); txt(`Lv${sh.lv}`, 10, cy + 12, '#cfe0ff', { f: F9 }); if (sh.weak) txt('약점 ' + EL[sh.weak], 44, cy + 12, '#ffb86a', { f: F9 });
  const big = sh.max > 9999 ? 14 : 0; bar(W / 2 - 14, cy + 2, 60 - big, sh.hp, sh.max, sh.side ? '#e8504a' : hpc(sh), 6); txt(`${sh.hp}/${sh.max}`, W / 2 + 50 - big, cy, '#fff', { f: F9 });
  if (h && h.s && sh.side !== undefined && h.s.kind !== 'buff') { const d = dmg(h.u, sh, h.s), fc = h.s.kind === 'phys' ? facing(h.u, sh) : 1; txt((h.s.kind === 'heal' ? '예상 회복 ' : '예상 대미지 ') + d + (fc > 1.3 ? ' 뒤에서' : fc > 1 ? ' 옆에서' : ''), W / 2 - 14, cy + 11, '#ffe08a', { f: F9 }); }
  else if (!sh.side) { bar(W / 2 - 14, cy + 13, 60, sh.mp, sh.mmax, '#5aa8ff', 6); txt(`${sh.mp}/${sh.mmax}`, W / 2 + 50, cy + 11, '#fff', { f: F9 }); }
}
function drawFx() {
  for (const e of B.fx) {
    const p = e.p; if (e.k === 'pop') { const u = Math.min(1, e.t / .18); txt(e.s, e.x, e.y + (1 - Math.sin(u * 1.57)) * e.rise, e.c, { al: 'center', f: FB, ol: 1, sh: '#1b0f26' }); continue; }
    if (e.k === 'fn') { g.save(); g.beginPath(); g.rect(B.ox, B.oy, BW * C, BH * C); g.clip(); e.d(p); g.restore(); continue; }
    if (e.k === 'arc') { const a0 = [1.57, 3.14, 0, -1.57][e.dir]; g.strokeStyle = e.c; g.globalAlpha = 1 - p * .6; g.lineWidth = 4 * (1 - p) + 1; g.beginPath(); g.arc(e.x, e.y, e.r, a0 - 1.5 + p * .6, a0 - 1.5 + p * 3); g.stroke(); g.globalAlpha = 1; }
    if (e.k === 'arrow') { const x = e.x0 + (e.x - e.x0) * p, y = e.y0 + (e.y - e.y0) * p, d = Math.hypot(e.x - e.x0, e.y - e.y0) || 1, ux = (e.x - e.x0) / d, uy = (e.y - e.y0) / d; g.strokeStyle = '#e8d9a8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - ux * 11, y - uy * 11); g.lineTo(x, y); g.stroke(); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 3, 3); }
    if (e.k === 'ball') { const x = e.x0 + (e.x - e.x0) * p, y = e.y0 + (e.y - e.y0) * p - Math.sin(p * 3.14) * 12; e.c.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 6 - i * 2, 0, 7); g.fill(); }); spark(x, y, 1, e.c, { v: 12, l: .4 }); }
    if (e.k === 'ice') { const pts = e.big ? [[0, 0], [-18, 4], [18, 2], [-6, 20], [8, -18]] : [[0, 0], [-7, 2], [7, 1]]; pts.forEach(([a, b], i) => { const h = Math.min(1, Math.max(0, p * 3 - i * .25)) * (i ? 15 : 24); g.fillStyle = '#7ac0e8'; g.beginPath(); g.moveTo(e.x + a - 5, e.y + b); g.lineTo(e.x + a, e.y + b - h); g.lineTo(e.x + a + 5, e.y + b); g.fill(); g.fillStyle = '#e8faff'; g.beginPath(); g.moveTo(e.x + a - 5, e.y + b); g.lineTo(e.x + a, e.y + b - h); g.lineTo(e.x + a, e.y + b); g.fill(); }); }
    if (e.k === 'star' || e.k === 'met') { const x = e.x0 + (e.x - e.x0) * p * p, y = e.y0 + (e.y - e.y0) * p * p; g.strokeStyle = e.k === 'star' ? '#ffe98a' : e.dark ? '#8a4ac0' : '#ff9a3c'; g.globalAlpha = .6; g.lineWidth = e.k === 'star' ? 2 : 5; g.beginPath(); g.moveTo(x + 10, y - 24); g.lineTo(x, y); g.stroke(); g.globalAlpha = 1; g.fillStyle = e.dark ? '#d8a8ff' : '#fff6c8'; const r = e.k === 'star' ? 2 : 4; g.fillRect(x - r, y - r, r * 2, r * 2); if (e.k === 'star') { g.fillRect(x - 5, y - .5, 10, 1); g.fillRect(x - .5, y - 5, 1, 10); } }
    if (e.k === 'dark') { g.globalAlpha = .75 * Math.sin(p * 3.14); g.fillStyle = '#1a0a26'; g.beginPath(); g.arc(e.x, e.y, e.r * (.4 + p * .6), 0, 7); g.fill(); g.strokeStyle = '#c06ae8'; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
    if (e.k === 'night') { g.globalAlpha = .8 * Math.sin(p * 3.14); g.fillStyle = '#0a0414'; g.fillRect(B.ox, B.oy, BW * C, BH * C); g.globalAlpha = 1; }
    if (e.k === 'ring') { g.globalAlpha = 1 - p; g.strokeStyle = '#e8d4a8'; g.lineWidth = 3; g.beginPath(); g.ellipse(e.x, e.y, e.r * p, e.r * p * .6, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  }
}
function stepBattle(dt) { for (const e of B.fx) if (e.k === 'pop') { e.t += dt * SPEED; if (e.t > e.d) e.dead = 1; } B.fx = B.fx.filter(e => !e.dead); }
