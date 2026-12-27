'use strict';
// 먹선과 한지. 모든 그림은 손으로 그은 듯 조금씩 떨리는 선으로 그린다.
const INK = '#2b2320', PAL = { red: '#b8432f', blue: '#2f5f80', yel: '#d9a441', grn: '#64804c', wht: '#f3ead6', skin: '#eac39c', brn: '#7d5433', gry: '#8d8f8c' };
let c, ji = 0, boil = 0, STILL = false;
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const J = (k = .55) => STILL ? 0 : (hash(++ji + boil * 71) - .5) * 2 * k;
const at = (x, y, f, r = 0, sx = 1, sy = sx) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (sx !== 1 || sy !== 1) c.scale(sx, sy); f(); c.restore(); };
function trace(p, close, sharp) {
  const q = p.map(([x, y]) => [x + J(), y + J()]), n = q.length; c.beginPath();
  if (sharp) { q.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); if (close) c.closePath(); return; }
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (close) { c.moveTo(...m(q[n - 1], q[0])); for (let i = 0; i < n; i++) c.quadraticCurveTo(...q[i], ...m(q[i], q[(i + 1) % n])); c.closePath(); }
  else { c.moveTo(...q[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...q[i], ...m(q[i], q[i + 1])); c.lineTo(...q[n - 1]); }
}
const paint = (fill, lw, st) => { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = st; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
const blob = (p, fill, lw = 1.8, st = INK) => { trace(p, true); paint(fill, lw, st); };
const poly = (p, fill, lw = 1.8, st = INK) => { trace(p, true, true); paint(fill, lw, st); };
const line = (p, lw = 1.8, st = INK, sharp) => { trace(p, false, sharp); paint(null, lw, st); };
const box = (x, y, w, h, fill, lw = 1.8, st = INK) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, lw, st);
function el(x, y, rx, ry, fill, lw = 1.8, st = INK, rot = 0) { const p = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, X = cos(a) * rx * 1.085, Y = sin(a) * ry * 1.085; p.push([x + X * cos(rot) - Y * sin(rot), y + X * sin(rot) + Y * cos(rot)]); } blob(p, fill, lw, st); }
const dot = (x, y, r, f = INK) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
function limb(p, w, fill, lw = 3.4) { trace(p, false, p.length < 3); c.lineCap = c.lineJoin = 'round'; c.lineWidth = w + lw; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = fill; c.stroke(); }
const wash = (x, y, r, col, a = .3) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
function word(s, x, y, size, col = INK, rot = 0, edge = '#f7efdc') { c.save(); c.translate(x, y); c.rotate(rot); c.font = size + 'px Yeon,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (edge) { c.lineWidth = size * .22; c.strokeStyle = edge; c.strokeText(s, 0, 0); } c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }

// ── 얼굴 ── 오른쪽을 비스듬히 본다. e: 눈, m: 입
function face(x, y, k, p) {
  const e = p.e || 'open', m = p.m || 'flat', bl = e === 'open' && !STILL && (T * .9 + (p.seed || 0)) % 3.4 < .13;
  at(x, y, () => {
    for (const [ex, s] of [[-4, .9], [9, 1]]) {
      if (e === 'dead') { line([[ex - 3, -3], [ex + 3, 3]], 1.8); line([[ex + 3, -3], [ex - 3, 3]], 1.8); }
      else if (e === 'shut' || bl) line([[ex - 3.4, 0], [ex, 1.6], [ex + 3.4, 0]], 1.7);
      else if (e === 'joy') line([[ex - 3.6, 1.6], [ex, -2.6], [ex + 3.6, 1.6]], 1.9);
      else if (e === 'wide') { el(ex, 0, 4.4 * s, 5 * s, '#fffdf4', 1.6); dot(ex + 1, .4, 1.5); }
      else if (e === 'cry') { line([[ex - 3.4, 0], [ex, 1.6], [ex + 3.4, 0]], 1.7); blob([[ex - 2, 3], [ex + 2, 3], [ex + 2.6, 13], [ex, 15], [ex - 2.6, 13]], '#9fc6d8', 1); }
      else { c.beginPath(); c.ellipse(ex + .6, 0, 2.1 * s, 3.1 * s, 0, 0, TAU); c.fillStyle = INK; c.fill(); dot(ex + 1.3, -1.2, .8, '#fff'); }
      const b = p.brow ?? 0; line([[ex - 4, -7.4 - b * (ex < 0 ? 1 : -1)], [ex + 4, -7.4 + b * (ex < 0 ? 1 : -1)]], p.bw || 1.9);
    }
    line([[3.6, 2.4], [5.4, 5.4], [3, 6]], 1.3);
    if (m === 'flat') line([[-.6, 10], [6.4, 10]], 1.6); else if (m === 'smile') line([[-3, 8.6], [2.6, 12], [8.6, 8.4]], 1.7);
    else if (m === 'sad') line([[-1.6, 11.6], [2.6, 9.4], [7.4, 11.6]], 1.7); else if (m === 'o') el(3, 11, 2.6, 3.4, '#7a2c22', 1.4);
    else if (m === 'yell') { el(3, 11.5, 5.4, 5.6, '#7a2c22', 1.6); el(3, 14, 3, 1.8, '#d88474', 0); } else if (m === 'wave') line([[-3, 10], [0, 8.6], [3, 10.6], [6, 9], [9, 10.4]], 1.6);
    else if (m === 'grin') { blob([[-4, 8], [3, 9.4], [10, 7.6], [6, 13], [0, 13]], '#fffdf4', 1.5); }
    if (p.blush !== 0) { wash(-9, 6, 6, '#d8604a', .5); wash(14, 5, 5, '#d8604a', .45); }
    if (p.sweat) blob([[17, -10], [19.6, -4], [17, -2], [14.6, -4]], '#9fc6d8', 1.1);
  }, 0, k);
}
// ── 사람 ── 발끝이 원점, 오른쪽을 본다. L: 생김새, p: 자세
function person(L, p) {
  if (L.sc && !p.sc) { at(0, 0, () => person(L, { ...p, sc: 1 }), 0, L.sc); return; }
  const w = p.w || 0, go = p.go || 0, sw = sin(w) * .55 * go, bob = Math.abs(cos(w)) * 2.4 * go + (go ? 0 : sin(T * 2.1 + (L.seed || 0)) * .7), cr = p.crouch || 0, H = L.h || 1, hip = -33 * H + cr * 17, sh = hip - 35 * H + cr * 5, hy = sh - 21, lean = p.lean || 0;
  const leg = (s, col) => { const kx = sin(s) * 13 + cr * 11, fx = sin(s) * 24 - Math.max(0, -s) * 4, fy = -Math.max(0, cos(w + (s === sw ? 0 : Math.PI))) * 5 * go; limb([[s === sw ? -4 : 4, hip], [kx, hip / 2 - 1], [fx, -4 + fy]], 9, col); at(fx + 2, -3 + fy, () => blob([[-6, -4], [3, -4], [10, 0], [9, 4], [-6, 4]], L.shoe || '#5b4634', 1.6)); };
  leg(-sw, L.pants2 || L.pants || '#b9ad94');
  c.save(); c.translate(0, hip - bob); c.rotate(lean); c.translate(0, -hip);
  const arm = (a, b, col, back) => { const x0 = back ? 5 : -5, y0 = sh + 6, x1 = x0 + sin(a) * 17, y1 = y0 + cos(a) * 17, x2 = x1 + sin(a + b) * 15, y2 = y1 + cos(a + b) * 15; limb([[x0, y0], [x1, y1], [x2, y2]], back ? 8.5 : 9.5, col); el(x2, y2, 5, 5, L.glove || L.skin || PAL.skin, 1.7); const h = back ? p.h2 : p.h1; if (h) at(x2, y2, h, p.hr ?? -(a + b)); };
  L.back?.(p, sh, hy, hip); p.back?.(sh, hy, hip);
  arm(p.a2 ?? sw * 1.2 + .12, p.b2 ?? .3, L.top2 || L.top, true);
  leg(sw, L.pants || '#c9bda2');
  const lo = L.robe ? -10 * L.robe : 5, wd = L.fat || 0;
  blob([[-10 - wd * .4, sh], [10 + wd * .3, sh], [14 + wd, hip - 14], [15 + wd, hip + lo * .3], [16 + wd + (L.robe ? sw * 8 : 0), hip + (L.robe ? 24 * L.robe : 6)], [0, hip + (L.robe ? 26 * L.robe : 8)], [-16 - wd - (L.robe ? sw * 6 : 0), hip + (L.robe ? 24 * L.robe : 6)], [-15 - wd, hip], [-13 - wd * .8, hip - 14]], L.top);
  L.body?.(p, sh, hip);
  at(2, hy + 6, () => {
    L.hairB?.(p); el(0, 0, 20, 19, L.skin || PAL.skin); if (!L.noear) el(-10, 3, 3.6, 5, L.skin || PAL.skin, 1.5);
    if (!L.noface && !p.away) face(3, 1, 1, { ...L.fc, ...p }); L.hair?.(p); if (p.away) { const hc = L.hc || '#2b2220'; blob([[-20, -6], [0, -13], [20, -6], [21, 4], [15, 16], [0, 20], [-15, 16], [-21, 4]], hc, 1.6); for (const x of [-9, 0, 9]) line([[x * .6, -8], [x, 13]], 1, '#0d0a09'); }
  }, (p.head || 0) - lean * .5);
  arm(p.a1 ?? -sw * 1.2 - .05, p.b1 ?? .3, L.top, false);
  p.front?.(sh, hy, hip); c.restore();
}
const bun = (col = INK) => { el(-3, -24, 6, 6, col, 1.4); };
const cap = (col = INK, o = 0) => blob([[-21, 2 + o], [-22, -10], [-12, -21], [4, -22], [18, -15], [21, -4], [15, -9], [6, -12], [-4, -9], [-12, -6], [-16, 4 + o]], col, 1.6);
const shine = '#c9d3d6', shade = '#8f9ea6', gold = '#d9ab4a';
const plate = (sh, hip) => { blob([[-13, sh + 1], [0, sh - 2], [13, sh + 1], [16, hip - 14], [11, hip], [-11, hip], [-16, hip - 14]], shine); line([[0, sh + 2], [1, hip - 2]], 1.3, shade); line([[-9, sh + 9], [-10, hip - 10]], 2.4, '#f5fbfb'); blob([[-13, hip - 1], [13, hip - 1], [18, hip + 11], [0, hip + 14], [-18, hip + 11]], shade); el(-13, sh + 5, 8, 7, shine); el(13, sh + 5, 7, 6, shine); el(0, hip - 18, 4.6, 4.6, gold, 1.4); };
// ── 꿀꺽이 ── 살아 있는 궤짝. o: 입 벌린 정도 0~1
function gulp(p = {}) {
  const o = p.o || 0, b = sin(T * 2.6) * .8, W = 23, e = p.e || 'open';
  poly([[-W, -26], [W, -26], [W - 2, 0], [-W + 2, 0]], '#8a5c34'); for (const y of [-18, -9]) line([[-W + 1, y], [W - 1, y]], 1.1, '#5b3a1f'); box(-W - 1, -26, 7, 26, '#5f6b70', 1.5); box(W - 6, -26, 7, 26, '#5f6b70', 1.5);
  if (o > .05) { blob([[-W + 2, -26], [W - 2, -26], [W - 5, -26 - o * 17], [-W + 5, -26 - o * 17]], '#4c1d1a', 1.4); blob([[-9, -25], [10, -25], [13 + sin(T * 7) * 2, -29 - o * 5], [3, -31 - o * 6], [-8, -28]], '#cf6a5c', 1.4); }
  for (let i = 0; i < 6; i++) poly([[-W + 3 + i * 7, -26], [-W + 10 + i * 7, -26], [-W + 6.5 + i * 7, -33]], '#fff8e6', 1.1);
  at(-W, -26, () => { blob([[-2, 0], [-2, -9], [4, -17], [W, -20], [W * 2 - 4, -17], [W * 2 + 2, -9], [W * 2 + 2, 0], [W, 1]], '#a06f42'); box(3, -14, 5, 13, '#5f6b70', 1.3); box(W * 2 - 8, -14, 5, 13, '#5f6b70', 1.3);
    if (o > .05) for (let i = 0; i < 6; i++) poly([[3 + i * 7, 0], [10 + i * 7, 0], [6.5 + i * 7, 6]], '#fff8e6', 1.1);
    at(W, -9, () => { for (const s of [-1, 1]) { if (e === 'shut') line([[s * 8 - 4, 0], [s * 8, 2], [s * 8 + 4, 0]], 1.8); else if (e === 'joy') line([[s * 8 - 4, 1], [s * 8, -3], [s * 8 + 4, 1]], 1.9); else { el(s * 8, 0, 5.2, 5.6, '#fffdf4', 1.5); const lx = p.lx ?? sin(T * .7) * 1.6, ly = p.ly ?? 0; dot(s * 8 + lx, ly, 2.3); } } });
  }, -o * .5, 1, 1 + b * .015);
}
// ── 도깨비 ── 왼쪽을 본다고 치고 그린다. st: 자세(idle, up, side, bull, swing 0~1)
function dok(D, p) {
  const b = sin(T * 2.4 + (D.seed || 0)), st = p.st || 'idle', k = p.k || 0, skin = D.skin, bull = st === 'bull', w = p.w || 0, go = p.go || 0;
  c.save(); if (bull) c.rotate(-.18 - k * .3);
  for (const s of [1, -1]) { const q = sin(w + (s > 0 ? 0 : Math.PI)) * go; limb([[s * 13, -30], [s * 15 + q * 10, -14], [s * 16 + q * 18, -5]], 15, skin); at(s * 16 + q * 18, -3, () => { blob([[9, -7], [-4, -7], [-15, -1], [-14, 5], [9, 5]], skin); for (const t of [-11, -6, -1]) line([[t, 1], [t - 1, 5]], 1.2); }); }
  let a; if (st === 'up') a = lerp(-2.75, .95, k); else if (st === 'side') a = lerp(-1.9, 1.45, k); else if (bull) a = -.7; else a = .55 + b * .05;
  // 팔은 어깨에서 a만큼 돌린다. 0이면 아래, 양수면 앞(왼쪽)
  const arm = (X, Y, A, B, wpn) => { const x1 = X - sin(A) * 21, y1 = Y + cos(A) * 21, x2 = x1 - sin(A + B) * 19, y2 = y1 + cos(A + B) * 19; limb([[X, Y], [x1, y1], [x2, y2]], 14, skin); if (wpn) at(x2, y2, () => D.wpn(p), st === 'up' ? lerp(.5, -1.9, k) : st === 'side' ? lerp(1.9, -1.6, k) : bull ? 1.1 : A + B + 2.35); el(x2, y2, 8, 8, skin); };
  arm(17, -66, st === 'side' ? a * .8 : bull ? -.9 : .15, .5, false);
  blob([[-20, -76], [20, -76], [31, -52], [29, -30], [16, -22], [-16, -22], [-30, -30], [-32, -52]], skin); el(-4, -44, 17, 15, D.belly, 0); line([[-7, -40], [-5, -38], [-3, -40]], 1.4);
  blob([[-29, -36], [0, -31], [29, -36], [30, -18], [20, -12], [9, -20], [0, -10], [-9, -20], [-20, -12], [-30, -18]], '#d8a040'); for (const [x, y] of [[-20, -30], [-8, -26], [6, -27], [19, -30]]) line([[x - 3, y - 2], [x, y + 3], [x + 4, y]], 2.2);
  D.chest?.(p);
  at(-5, -92 + b * .8, () => {
    blob([[14, -22], [27, -14], [30, 6], [22, 16], [24, 4], [16, 8]], D.hair); el(0, 0, 25, 22, skin); el(18, 2, 5, 7, skin);
    blob([[-24, -6], [-22, -18], [-12, -25], [4, -28], [20, -22], [26, -6], [18, -12], [10, -8], [4, -15], [-4, -9], [-10, -15], [-16, -8]], D.hair);
    if (D.horn2) for (const s of [-13, 9]) blob([[s - 5, -20], [s + 5, -22], [s + 1, -39], [s - 2, -40]], '#f2e2b8'); else blob([[-9, -20], [5, -22], [-1, -42], [-5, -42]], '#f2e2b8');
    at(-7, 0, () => { c.scale(-1, 1); const e = p.e || 'open';
      for (const ex of [-9, 8]) { if (e === 'dizzy') { line([[ex - 5, 0], [ex, -4], [ex + 4, 0], [ex, 3], [ex - 2, 0]], 1.6); } else if (e === 'shut') line([[ex - 5, 0], [ex, 2], [ex + 5, 0]], 2); else { el(ex, 0, 6, e === 'wide' ? 7.4 : 5.6, '#fffbe8', 1.7); dot(ex + 1.6, .6, e === 'wide' ? 1.7 : 2.4); } if (e !== 'wide') line([[ex - 6, ex < 0 ? -9 : -6], [ex + 6, ex < 0 ? -6 : -9]], 3.2); else line([[ex - 5, -11], [ex + 5, -11]], 2.6); }
      el(1, 5, 6, 4.4, D.nose || skin, 1.6);
      if (p.m === 'o') el(0, 15, 5, 5, '#5e1f1a', 1.6); else { blob([[-13, 10], [0, 13], [13, 9], [8, 18], [-8, 18]], '#5e1f1a', 1.6); poly([[-9, 12], [-4, 13], [-7, 7]], '#fff8e6', 1.2); poly([[5, 13], [10, 11], [8, 6]], '#fff8e6', 1.2); } });
    if (D.hat) D.hat(p);
  }, (p.head || 0) + (bull ? .3 : 0));
  arm(-19, -66, a, st === 'idle' ? .9 : st === 'up' ? .2 : .1, true); D.front?.(p);
  c.restore();
}
const club = () => { blob([[-4, 8], [4, 8], [5, -14], [10, -34], [6, -52], [-6, -52], [-10, -34], [-5, -14]], '#8a5c34'); for (const [x, y] of [[-6, -44], [4, -47], [6, -34], [-6, -30], [0, -38], [2, -24]]) el(x, y, 2.4, 2.4, '#e9d9b0', 1.2); };
const axe = () => { limb([[0, 14], [0, -58]], 4.6, '#7d5433'); blob([[-1, -62], [4, -66], [26, -72], [32, -52], [27, -32], [4, -40], [-1, -42]], '#a9b7bb'); line([[27, -68], [31, -52], [26, -36]], 2.6, '#f2f7f5'); blob([[-2, -60], [-12, -56], [-12, -46], [-2, -42]], '#7f8d92', 1.6); };
const DOK = {
  red: { skin: '#c4583f', belly: '#dc8465', hair: '#33262a', wpn: club, seed: 1 }, blue: { skin: '#4d7d94', belly: '#7ba6b4', hair: '#3a2a22', wpn: club, horn2: 1, seed: 3 }, grn: { skin: '#6d8a4f', belly: '#98ae72', hair: '#4a2b1d', wpn: club, seed: 5 },
  boss: { skin: '#b3452f', belly: '#d2795a', hair: '#2a1f24', wpn: axe, horn2: 1, seed: 2, chest: () => { line([[-24, -70], [4, -52], [24, -34]], 6, '#4b3423'); line([[24, -72], [2, -54], [-24, -36]], 6, '#4b3423'); el(1, -53, 7, 7, gold, 1.6); } }
};
// ── 생김새 ──
const LOOK = {
  maru: { seed: 1, top: '#d8b878', top2: '#c4a263', pants: '#8f9689', pants2: '#7c8478', shoe: '#c9a566', body: (p, sh, hip) => { line([[-7, sh + 1], [3, sh + 13], [-2, hip]], 1.8, '#8a6b3b'); line([[8, sh + 1], [3, sh + 13]], 1.8, '#8a6b3b'); line([[-14, hip - 6], [14, hip - 6]], 4.6, '#8c4a34'); }, hair: () => { cap('#3a2b24'); line([[-22, -7], [-6, -13], [10, -14], [21, -8]], 4.6, PAL.red); line([[-20, -8], [-30, -3], [-34, 5]], 3.6, PAL.red); blob([[-2, -20], [2, -33], [9, -28], [7, -20]], '#3a2b24', 1.5); } },
  hero: { seed: 2, h: 1.16, top: shine, top2: shade, pants: '#a9b5ba', pants2: '#8d9ba2', shoe: shade, glove: shine, fc: { brow: 1.2, blush: 0 }, back: (p, sh, hy, hip) => { const f = sin(T * 2) * 3; blob([[-8, sh], [6, sh], [-6, hip + 20], [-20 + f, hip + 28], [-34 + f, hip + 24], [-22, sh + 22]], '#34608a'); }, body: (p, sh, hip) => plate(sh, hip), hairB: () => { const f = sin(T * 1.6) * 2; blob([[-10, 10], [16, 8], [19, 17], [11, 25], [1, 23]], PAL.skin); blob([[-6, -20], [-24, -12], [-30 + f, 10], [-26 + f, 34], [-12 + f, 30], [-8, 8]], '#e4b84e'); }, hair: () => { blob([[-21, 4], [-23, -10], [-13, -23], [5, -26], [20, -18], [23, -4], [18, 5], [17, -7], [8, -13], [-2, -8], [-12, -7], [-15, 6]], '#ecc25a'); line([[-14, -16], [0, -20], [12, -17]], 1.4, '#fff0b8'); line([[8, 19], [12, 21], [16, 18]], 1.6); } },
  chief: { seed: 4, hc: '#d6d2c8', top: '#f1ead9', top2: '#ddd3bd', robe: 1, pants: '#ddd3bd', fc: { bw: 2.6 }, body: (p, sh, hip) => { line([[-6, sh], [3, sh + 13], [0, hip + 18]], 1.5); line([[-14, hip - 8], [14, hip - 8]], 3, '#5f7d8c'); }, hair: () => { cap('#d6d2c8'); blob([[-6, 14], [4, 16], [14, 13], [11, 34], [4, 42], [-2, 32]], '#f4f1e8', 1.5); poly([[-34, -10], [34, -14], [30, -9], [-30, -5]], '#2f2a28', 1.4); poly([[-12, -11], [12, -13], [10, -35], [-10, -33]], '#3b3532', 1.4); line([[-13, -8], [-9, 14], [-2, 22]], 1.2); } },
  jumo: { seed: 6, top: '#b8432f', top2: '#a03825', robe: 1, fat: 4, pants: '#eee3cb', body: (p, sh, hip) => { blob([[-15, hip - 12], [15, hip - 12], [22, hip + 24], [0, hip + 28], [-22, hip + 24]], '#4f6f86'); blob([[-7, hip - 10], [13, hip - 10], [15, hip + 14], [-7, hip + 15]], '#f3ead6', 1.5); line([[-6, sh], [3, sh + 13], [10, sh]], 3, '#f3ead6'); }, hair: () => { cap('#2b2220'); el(-20, 4, 8, 7, '#2b2220', 1.5); line([[-30, 2], [-10, 6]], 3, gold); } },
  kid: { seed: 8, sc: .66, h: .82, top: '#e0a63d', top2: '#c98f2c', pants: '#6d8a4f', hair: () => { cap('#2b2220'); blob([[-20, 0], [-30, 6], [-33, 16], [-27, 18], [-20, 10]], '#2b2220', 1.5); el(-31, 18, 3, 3, PAL.red, 1.2); } },
  kid2: { seed: 9, sc: .66, h: .82, top: '#7ba6b4', top2: '#5f8b9a', pants: '#eee3cb', hair: () => { cap('#33241d'); blob([[-3, -20], [0, -30], [6, -20]], '#33241d', 1.5); } },
  oil: { seed: 11, fat: 8, top: '#6d8a4f', top2: '#587440', pants: '#d5c9ad', fc: { bw: 3 }, body: (p, sh, hip) => { line([[-6, sh], [3, sh + 13], [8, sh]], 2, '#f3ead6'); line([[-20, hip - 5], [22, hip - 5]], 4, '#3b2d24'); }, hair: () => { line([[-21, -6], [-6, -12], [10, -13], [21, -7]], 7, '#f3ead6'); bun(); cap('#2b2220', -4); line([[-21, -6], [-6, -12], [10, -13], [21, -7]], 6, '#f3ead6'); line([[-6, 8], [1, 6], [4, 7], [8, 6], [14, 8]], 2.6); } },
  wood: { seed: 13, h: 1.06, top: '#9a8f78', top2: '#857a64', pants: '#6b6252', fc: { bw: 3.4 }, body: (p, sh, hip) => line([[-15, hip - 5], [15, hip - 5]], 4.5, '#4b3423'), hair: () => { cap('#2b2220'); bun(); blob([[-14, 7], [-6, 15], [4, 17], [14, 13], [18, 6], [13, 22], [2, 26], [-9, 21]], '#2b2220', 1.4); } },
  gran: { seed: 15, h: .82, top: '#c9b9d0', top2: '#b3a1bb', robe: .9, pants: '#eee3cb', fc: { e: 'joy' }, hair: () => { cap('#ddd8cd'); el(-19, 5, 7, 6, '#ddd8cd', 1.5); line([[-27, 4], [-12, 7]], 2.6, '#8c4a34'); } }
};
const helm = (tw = 0) => at(0, 0, () => { blob([[-22, 14], [-25, -6], [-17, -23], [2, -28], [19, -21], [25, -4], [23, 14], [10, 21], [-10, 20]], shine); line([[-17, -10], [-12, -19], [-2, -23]], 2.6, '#f5fbfb'); blob([[-6, -5], [24, -7], [24, 1], [-6, 3]], '#26201e', 1.5); for (const y of [7, 11, 15]) line([[6, y], [20, y - 1]], 1.7); blob([[-6, -25], [-18, -40], [-34, -38], [-40, -22], [-28, -28], [-14, -20]], PAL.red); line([[2, -27], [4, -6]], 1.6, shade); }, tw);
LOOK.fake = { ...LOOK.maru, h: 1.02, top: shine, top2: shade, pants: '#a9b5ba', pants2: '#8d9ba2', shoe: shade, glove: shine, noface: 1, noear: 1, back: undefined, body: (p, sh, hip) => at(0, 0, () => plate(sh, hip), 0, 1.12, 1), hair: p => { helm(p.tw || 0); if (!p.hideEyes) { const ex = p.lx || 0; for (const x of [6, 16]) { el(x + ex, -2, 2.6, 2.8, '#fffdf4', .8); dot(x + ex + .8, -2, 1.2); } } } };
LOOK.corpse = { ...LOOK.hero, back: undefined, top: '#e8dcc0', top2: '#d8caa9', glove: PAL.skin, pants: '#c9bda2', pants2: '#b9ad94', shoe: PAL.skin, body: (p, sh, hip) => { line([[-6, sh], [3, sh + 13], [0, hip]], 1.5); line([[-14, hip - 5], [14, hip - 5]], 3, '#8d7a58'); } };
function dog(p) { const w = p.w || 0, g = p.go || 0; for (const [x, s] of [[-13, 0], [-8, 3], [9, 3], [14, 0]]) limb([[x, -14], [x + sin(w + s) * 7 * g, -3]], 5, '#c8934f'); blob([[-19, -27], [12, -28], [19, -20], [14, -11], [-16, -11], [-21, -18]], '#d8a65f'); limb([[-19, -24], [-26, -32 + sin(T * 12) * 4], [-23, -40 + sin(T * 12) * 3]], 4.4, '#d8a65f'); at(19, -32, () => { el(0, 0, 12, 11, '#d8a65f'); blob([[-9, -7], [-12, -19], [-1, -11]], '#a8713a', 1.6); blob([[4, 1], [16, 1], [18, 6], [8, 9]], '#f1dcb0', 1.5); dot(17, 2, 2.4); dot(4, -3, 1.9); if (p.bark) line([[9, 9], [15, 12]], 1.6); }); }
