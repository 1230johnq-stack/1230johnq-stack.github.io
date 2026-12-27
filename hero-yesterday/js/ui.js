'use strict';
const $ = i => document.getElementById(i), el$ = (t, cl, tx) => { const e = document.createElement(t); if (cl) e.className = cl; if (tx != null) e.textContent = tx; return e; };
const CAST = { maru: ['마루', 'maru'], hero: ['용사님', 'hero'], chief: ['촌장', 'chief'], jumo: ['여관 아주머니', 'jumo'], kid: ['순이', 'kid'], kid2: ['돌이', 'kid2'], oil: ['기름집 주인', 'oil'], wood: ['나무꾼', 'wood'], gran: ['떡 할머니', 'gran'], fake: ['마루', 'fake'], red: ['마족', 0, 'red'], blue: ['마족', 0, 'blue'], grn: ['마족', 0, 'grn'], boss: ['마족 대장', 0, 'boss'], gulp: ['꿀꺽이', 0, 0, 1], dog: ['누렁이', 0, 0, 0, 1] };
const G = { step: 0, coin: 0, own: [], bag: [], notes: [], lies: [], sus: 0, f: {}, perf: 0 };
const save = () => { try { localStorage.setItem('heroY', JSON.stringify(G)); } catch { } }, load = () => { try { return JSON.parse(localStorage.getItem('heroY')); } catch { return null; } };
const P = { clear() { $('p').replaceChildren(); $('p').className = ''; $('p').onclick = null; P.key = null; } };
function portrait(who, ex) { const [, L, D, gu, dg] = CAST[who], k = el$('canvas', 'pt'); k.width = k.height = 152; const o = c, b = boil; c = k.getContext('2d'); c.scale(2, 2); c.fillStyle = '#efe2c0'; c.fillRect(0, 0, 76, 76); STILL = true; ji = 0;
  if (L) { const l = LOOK[L], s = 1.42, h = l.h || 1; at(33, 40 + 90 * h * s, () => person({ ...l, sc: 0 }, { ...ex, seed: 0 }), 0, s); } else if (D) at(43, 44 + 95 * 1.1, () => { c.scale(1, 1); dok(DOK[D], { e: 'open', ...ex }); }, 0, 1.12); else if (gu) at(38, 62, () => gulp({ lx: 0, ...ex }), 0, 1.25); else if (dg) at(22, 86, () => dog({}), 0, 1.5);
  STILL = false; c = o; boil = b; return k; }
let hurry = null;
// 대사. who가 없으면 해설
function say(who, tx, ex) {
  const p = $('p'); P.clear(); p.className = 'talk' + (who ? '' : ' nar'); if (who === 'maru' && St.actors.some(a => a.id === 'fake')) who = 'fake'; const a = St.actors.find(a => a.id === who || who === 'maru' && a.id === 'fake'); if (a) a.talk = T + tx.length * .045;
  if (who) { p.append(portrait(who, ex)); } const b = el$('div', 'tx'); if (who) b.append(el$('b', 'nm', CAST[who][0])); const s = el$('p'); s.setAttribute('aria-live', 'polite'); b.append(s, el$('i', 'nx', '▼')); p.append(b); window.LOG?.push((who || '-') + ': ' + tx);
  if (FAST) { s.textContent = tx; return new Promise(r => setTimeout(r, 0)); }
  return new Promise(r => { let i = 0, t0 = performance.now(), end = 0; const up = () => { if (end) return; i = Math.min(tx.length, Math.floor((performance.now() - t0) / 24)); s.textContent = tx.slice(0, i); if (i < tx.length) requestAnimationFrame(up); else fin(); }, fin = () => { end = 1; s.textContent = tx; p.classList.add('end'); }; up(); const go = () => { if (!end) { fin(); return; } Snd.sfx('tap'); $('st').onclick = null; P.key = null; p.onclick = null; if (a) a.talk = 0; r(); }; p.onclick = go; hurry = go; P.key = go; });
}
const talk = async L => { for (const l of L) await say(...l); };
function choose(q, opts, who, ex) { P.clear(); const p = $('p'); p.className = 'pick'; if (q) { const h = el$('div', 'q'); if (who) h.append(portrait(who, ex)); h.append(el$('p', '', q)); p.append(h); } hurry = null; return new Promise(r => { opts.forEach((o, i) => { const b = el$('button', 'op', o); b.onclick = () => { Snd.sfx('ok'); r(i); }; p.append(b); }); if (window.BOT) setTimeout(() => r(window.BOT(q, opts) ?? 0), 0); }); }
function button(tx, sub, cl = 'big') { P.clear(); const p = $('p'); p.className = 'one'; if (sub) p.append(el$('p', 'sub', sub)); const b = el$('button', cl, tx); p.append(b); hurry = null; return b; }
const press = (tx, sub) => new Promise(r => { const b = button(tx, sub); b.onclick = () => { Snd.sfx('ok'); r(); }; P.key = b.onclick; if (FAST) setTimeout(r, 0); });
// 자유롭게 걷기. goal: 할 일, until: 끝났는지
function roam(goal, until) {
  const me = St.follow; let busy = 0; St.free = 1; return new Promise(res => {
    const panel = () => { P.clear(); const p = $('p'); p.className = 'walk'; p.append(el$('p', 'goal', typeof goal === 'function' ? goal() : goal)); const r = el$('div', 'row'); for (const [t, f] of [['장부', () => ledger()], ['배낭 보기', () => pack(1)]]) { const b = el$('button', 'sm', t); b.onclick = async () => { if (busy) return; busy = 1; St.free = 0; Snd.sfx('page'); await f(); busy = 0; St.free = 1; panel(); }; r.append(b); } p.append(r, el$('p', 'hint', '그림을 누르면 그쪽으로 걸어갑니다. 말풍선이 뜬 사람을 누르면 말을 겁니다.')); };
    const use = async s => { if (busy) return; busy = 1; const x = s.a ? s.a.x : s.x, d = me.x < x ? -1 : 1; await me.walk(clamp(x + d * (s.gap || 46), 24, St.w - 24)); me.dir = -d; if (s.a && !s.fix) s.a.dir = me.x > s.a.x ? 1 : -1; St.free = 0; await s.fn(); busy = 0; if (until()) { St.tap = null; St.free = 0; res(); return; } St.free = 1; panel(); };
    St.tap = x => { if (busy) return; const s = St.spots.filter(s => !s.off?.()).map(s => [Math.abs((s.a ? s.a.x : s.x) - x), s]).sort((a, b) => a[0] - b[0])[0]; if (s && s[0] < 34) use(s[1]); else me.walk(clamp(x, 24, St.w - 24)); }; panel();
    if (window.ROAM) { const step = async () => { while (!until()) { const s = St.spots.filter(s => !s.off?.()); const n = s.find(s => !s.seen && !s.must) || s.find(s => s.must) || s[0]; if (!n) { await new Promise(r => setTimeout(r, 5)); continue; } n.seen = 1; await use(n); } }; step(); }
  });
}
function ledger() { return new Promise(r => { const o = el$('div', 'sheet'); o.append(el$('h2', '', '마루의 장부')); const u = el$('ol'); for (const n of G.notes) u.append(el$('li', '', n)); if (!G.notes.length) u.append(el$('li', '', '아직 적은 것이 없다.')); o.append(u, el$('p', 'cn', `가진 돈 ${G.coin}닢`)); const b = el$('button', 'big', '장부 덮기'); b.onclick = () => { Snd.sfx('page'); o.remove(); r(); }; o.append(b); $('g').append(o); if (FAST) setTimeout(() => { o.remove(); r(); }, 0); }); }
async function note(tx) { G.notes.push(tx); Snd.sfx('page'); P.clear(); const p = $('p'); p.className = 'note'; p.append(el$('b', '', '장부에 적었다'), el$('p', '', tx)); hurry = null; await new Promise(r => { if (FAST) return setTimeout(r, 0); const f = () => { Snd.sfx('tap'); p.onclick = null; r(); }; p.onclick = f; P.key = f; }); }
async function card(big, small, ms = 2300) { St.card = () => { c.fillStyle = '#1d1613'; c.fillRect(0, 0, SW, SH); big.split('\n').forEach((l, i) => word(l, SW / 2, 190 + i * 62, i ? 60 : 48, i ? '#dc6a4c' : '#f3e6c6', 0, null)); if (small) { c.font = '15px Batang,serif'; c.fillStyle = '#c9b48a'; c.textAlign = 'center'; small.split('\n').forEach((l, i) => c.fillText(l, SW / 2, 250 + i * 24)); } }; P.clear(); await wait(ms); St.card = null; }

// ── 배낭 ── 4칸 x 4칸. 위에 있는 짐이 먼저 쏟아진다
const BW = 4, BH = 4, cells = b => { const I = ITEM[b.t], o = []; for (let y = 0; y < I.h; y++) for (let x = 0; x < I.w; x++) o.push((b.y + y) * BW + b.x + x); return o; };
const fits = (b, bag) => { const I = ITEM[b.t]; if (b.x < 0 || b.y < 0 || b.x + I.w > BW || b.y + I.h > BH) return false; const u = new Set(bag.filter(o => o !== b).flatMap(cells)); return cells(b).every(k => !u.has(k)); };
const place = (t, bag) => { for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const b = { t, x, y }; if (fits(b, bag)) { bag.push(b); return b; } } return null; };
const oily = (b, bag) => b.t !== 'oil' && bag.some(o => o.t === 'oil' && cells(o).some(k => cells(b).some(m => Math.abs(k - m) === BW || Math.abs(k - m) === 1 && (k / BW | 0) === (m / BW | 0))));
const kg = bag => bag.reduce((s, b) => s + ITEM[b.t].kg, 0), power = bag => bag.reduce((s, b) => s + ITEM[b.t].kg + (oily(b, bag) ? 1 : 0), 0);
const rest = () => { const l = G.own.slice(); for (const b of G.bag) { const i = l.indexOf(b.t); if (i >= 0) l.splice(i, 1); } return l; };
const autoPack = () => { G.bag = []; for (const t of ['pot', 'wheel', 'wood', 'oil', 'mirror', 'bun', 'shiny', 'armor', 'bun', 'mirror']) if (rest().includes(t)) place(t, G.bag); for (const t of rest()) place(t, G.bag); };
const repack = t => { const n = []; for (const x of [...G.bag.map(b => b.t), t].sort((a, b) => ITEM[b].w * ITEM[b].h - ITEM[a].w * ITEM[a].h || ITEM[b].h - ITEM[a].h)) if (!place(x, n)) return false; G.bag = n; return true; };
function pack(look, sub) {
  if (FAST) { if (!look) autoPack(); return new Promise(r => setTimeout(r, 0)); }
  return new Promise(res => {
    const o = el$('div', 'sheet bag'), h = el$('h2', '', look ? '꿀꺽이 배 속' : '무엇을 넣을까'), k = el$('canvas'), inf = el$('p', 'inf', sub || '짐을 끌어다 넣거나 눌러 보세요. 넣은 짐을 누르면 도로 나옵니다.'), st = el$('p', 'cn'), row = el$('div', 'row'); o.append(h, k, inf, st, row); $('g').append(o);
    const W = 340, C = 40, GX = 8, GY0 = 26, H = 262, z = Math.min(2.5, devicePixelRatio || 1) * 1.3; k.width = W * z; k.height = H * z; let drag = null, raf, seats = [];
    const upd = () => { const w = kg(G.bag); st.textContent = `무게 ${w} (${w < 5 ? '가뿐하다. 피하기 쉽다' : w < 9 ? '적당하다' : '무겁다. 피하는 때를 맞추기 어렵다'}), 다 쏟으면 힘 ${power(G.bag)}`; };
    const tray = () => { seats = []; let x = 184, y = 24, rowH = 0; rest().forEach((t, i) => { const I = ITEM[t], w = Math.max(34, I.w * 27 + 6), hh = I.h * 27 + 6; if (x + w > W) { x = 184; y += rowH + 4; rowH = 0; } seats.push({ t, i, x, y, w, h: hh }); x += w + 4; rowH = Math.max(rowH, hh); }); };
    const draw = () => { const oc = c; c = k.getContext('2d'); c.setTransform(z, 0, 0, z, 0, 0); c.clearRect(0, 0, W, H); STILL = true; ji = 0; const top = GY0;
      blob([[0, top - 4], [GX + 160 + 8, top - 4], [GX + 160 + 6, top + 168], [2, top + 168]], '#7a3a30', 2.2); for (let i = 0; i < 8; i++) { poly([[4 + i * 21, top - 7], [22 + i * 21, top - 7], [13 + i * 21, top + 6]], '#fff8e6', 1.3); poly([[4 + i * 21, top + 172], [22 + i * 21, top + 172], [13 + i * 21, top + 160]], '#fff8e6', 1.3); }
      for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { c.fillStyle = 'rgba(255,240,214,.16)'; c.fillRect(GX + x * C + 1.5, top + 4 + y * C + 1.5 - 2, C - 3, C - 3); }
      const it = (t, x, y, w, h2, s, gl) => { if (gl) { c.fillStyle = 'rgba(233,196,90,.42)'; c.fillRect(x + 2, y + 2, w - 4, h2 - 4); } at(x + w / 2, y + h2 / 2, () => ITEM[t].f(), 0, s); };
      for (const b of G.bag) if (b !== drag?.b) { const I = ITEM[b.t]; it(b.t, GX + b.x * C, top + 2 + b.y * C, I.w * C, I.h * C, I.w * C / (I.w === 1 ? 30 : 58) * (I.h === 3 && I.w === 1 ? .95 : 1), oily(b, G.bag)); }
      c.font = '14px Batang,serif'; c.fillStyle = '#6d5a44'; c.textAlign = 'left'; c.fillText(seats.length ? '바닥에 둔 짐' : '짐을 다 넣었다', 186, 16); for (const s of seats) if (s !== drag?.s) it(s.t, s.x, s.y, s.w, s.h, .92);
      if (drag) { const I = ITEM[drag.t], gx = Math.round((drag.x - GX - I.w * C / 2) / C), gy = Math.round((drag.y - top - I.h * C / 2) / C), n = { t: drag.t, x: gx, y: gy }, ok = fits(n, G.bag.filter(b => b !== drag.b)); if (drag.mv && gx >= 0 && gy >= 0 && gx + I.w <= BW && gy + I.h <= BH) { c.fillStyle = ok ? 'rgba(150,200,110,.5)' : 'rgba(230,90,60,.45)'; c.fillRect(GX + gx * C, top + 2 + gy * C, I.w * C, I.h * C); } at(drag.x, drag.y, () => ITEM[drag.t].f(), 0, 1.35); }
      STILL = false; c = oc; raf = requestAnimationFrame(draw); };
    const pt = e => { const r = k.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }, tell = t => { inf.textContent = `${ITEM[t].n} (무게 ${ITEM[t].kg}). ${ITEM[t].d}.`; };
    k.onpointerdown = e => { const [x, y] = pt(e); const b = G.bag.find(b => { const I = ITEM[b.t]; return x >= GX + b.x * C && x < GX + (b.x + I.w) * C && y >= GY0 + b.y * C && y < GY0 + (b.y + I.h) * C; }), s = seats.find(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h); if (!b && !s) return; tell(b ? b.t : s.t); if (look) return; drag = { b, s, t: b ? b.t : s.t, x, y, sx: x, sy: y }; try { k.setPointerCapture(e.pointerId); } catch { } };
    k.onpointermove = e => { if (!drag) return; [drag.x, drag.y] = pt(e); if (Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 7) drag.mv = 1; };
    k.onpointerup = k.onpointercancel = () => { if (!drag) return; const d = drag, I = ITEM[d.t], w = G.bag.filter(b => b !== d.b); drag = null; if (!d.mv) { if (d.b) G.bag = w; else if (!place(d.t, G.bag) && !repack(d.t)) { inf.textContent = '자리가 모자라다. 다른 짐을 빼야 한다.'; Snd.sfx('no'); return; } } else { const n = { t: d.t, x: Math.round((d.x - GX - I.w * C / 2) / C), y: Math.round((d.y - GY0 - I.h * C / 2) / C) }; if (fits(n, w)) G.bag = [...w, n]; else if (d.b && d.x > 178) G.bag = w; else { Snd.sfx('no'); return; } } Snd.sfx('wood'); tray(); upd(); };
    if (!look) { const a = el$('button', 'sm', '알아서 넣기'); a.onclick = () => { autoPack(); Snd.sfx('wood'); tray(); upd(); }; row.append(a); } const b = el$('button', look ? 'big' : 'sm go', look ? '뚜껑 닫기' : '다 됐다'); b.onclick = () => { if (!look && !G.bag.length && !b.w) { b.w = 1; inf.textContent = '빈 배낭으로 가면 던질 것이 없다. 그래도 괜찮으면 한 번 더 누르자.'; Snd.sfx('no'); return; } cancelAnimationFrame(raf); o.remove(); Snd.sfx('gulp'); save(); res(); }; row.append(b); tray(); upd(); draw();
  });
}
