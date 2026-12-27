'use strict';
// 낡은 동화책 삽화. 모든 그림은 손으로 그은 듯 조금씩 떨리는 선으로 그린다.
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
// ── 마족 ── 왼쪽을 본다고 치고 그린다. st: 자세(idle, up, side, bull, swing 0~1)
function dok(D, p) {
  const b = sin(T * 2.4 + (D.seed || 0)), st = p.st || 'idle', k = p.k || 0, skin = D.skin, bull = st === 'bull', w = p.w || 0, go = p.go || 0;
  c.save(); if (bull) c.rotate(-.18 - k * .3);
  limb([[20, -26], [38, -14], [46, -26 + b * 3]], 5, skin); at(47, -28 + b * 3, () => poly([[-6, 2], [2, -12], [8, 4]], skin, 1.6));
  for (const s of [1, -1]) { const q = sin(w + (s > 0 ? 0 : Math.PI)) * go; limb([[s * 13, -30], [s * 15 + q * 10, -14], [s * 16 + q * 18, -5]], 15, skin); at(s * 16 + q * 18, -3, () => { blob([[9, -7], [-4, -7], [-15, -1], [-14, 5], [9, 5]], skin); for (const t of [-11, -6, -1]) line([[t, 1], [t - 1, 5]], 1.2); }); }
  let a; if (st === 'up') a = lerp(-2.75, .95, k); else if (st === 'side') a = lerp(-1.9, 1.45, k); else if (bull) a = -.7; else a = .55 + b * .05;
  // 팔은 어깨에서 a만큼 돌린다. 0이면 아래, 양수면 앞(왼쪽)
  const arm = (X, Y, A, B, wpn) => { const x1 = X - sin(A) * 21, y1 = Y + cos(A) * 21, x2 = x1 - sin(A + B) * 19, y2 = y1 + cos(A + B) * 19; limb([[X, Y], [x1, y1], [x2, y2]], 14, skin); if (wpn) at(x2, y2, () => D.wpn(p), st === 'up' ? lerp(.5, -1.9, k) : st === 'side' ? lerp(1.9, -1.6, k) : bull ? 1.1 : A + B + 2.35); el(x2, y2, 8, 8, skin); };
  arm(17, -66, st === 'side' ? a * .8 : bull ? -.9 : .15, .5, false);
  blob([[-20, -76], [20, -76], [31, -52], [29, -30], [16, -22], [-16, -22], [-30, -30], [-32, -52]], skin); el(-4, -44, 17, 15, D.belly, 0); line([[-7, -40], [-5, -38], [-3, -40]], 1.4);
  blob([[-29, -36], [0, -31], [29, -36], [30, -18], [20, -12], [9, -20], [0, -10], [-9, -20], [-20, -12], [-30, -18]], '#74503a'); for (const x of [-15, 0, 15]) line([[x, -29], [x + 1, -17]], 1.2, '#4b3423'); line([[-29, -35], [0, -30], [29, -35]], 6, '#3f2c22'); for (const x of [-18, 16]) dot(x, -33, 1.8, '#c3cdd0'); el(-1, -31, 6, 5.4, '#c3cdd0', 1.5);
  D.chest?.(p);
  at(-5, -92 + b * .8, () => {
    blob([[14, -22], [27, -14], [30, 6], [22, 16], [24, 4], [16, 8]], D.hair); el(0, 0, 25, 22, skin);
    blob([[-24, -6], [-22, -18], [-12, -25], [4, -28], [20, -22], [26, -6], [18, -12], [10, -8], [4, -15], [-4, -9], [-10, -15], [-16, -8]], D.hair);
    const hk = D.horn2 ? 1.25 : .9; for (const [s, X] of [[-1, -14], [1, 13]]) at(X, -19, () => { blob([[-6, 3], [6, 3], [12 * 1, -6], [13, -22], [9, -25], [5, -12], [-3, -7]], '#efe0bc'); line([[1, -4], [8, -7]], 1, '#a8946c'); line([[6, -12], [12, -13]], 1, '#a8946c'); }, 0, s * hk, hk); poly([[20, -5], [39, -15], [27, 9]], skin);
    at(-7, 0, () => { c.scale(-1, 1); const e = p.e || 'open';
      for (const ex of [-9, 8]) { if (e === 'dizzy') { line([[ex - 5, 0], [ex, -4], [ex + 4, 0], [ex, 3], [ex - 2, 0]], 1.6); } else if (e === 'shut') line([[ex - 5, 0], [ex, 2], [ex + 5, 0]], 2); else { el(ex, 0, 6, e === 'wide' ? 7.4 : 5.6, '#fffbe8', 1.7); dot(ex + 1.6, .6, e === 'wide' ? 1.7 : 2.4); } if (e !== 'wide') line([[ex - 6, ex < 0 ? -9 : -6], [ex + 6, ex < 0 ? -6 : -9]], 3.2); else line([[ex - 5, -11], [ex + 5, -11]], 2.6); }
      el(1, 5, 6, 4.4, D.nose || skin, 1.6);
      if (p.m === 'o') el(0, 15, 5, 5, '#5e1f1a', 1.6); else { blob([[-13, 10], [0, 13], [13, 9], [8, 18], [-8, 18]], '#5e1f1a', 1.6); poly([[-9, 12], [-4, 13], [-7, 7]], '#fff8e6', 1.2); poly([[5, 13], [10, 11], [8, 6]], '#fff8e6', 1.2); } });
    if (D.hat) D.hat(p);
  }, (p.head || 0) + (bull ? .3 : 0));
  arm(-19, -66, a, st === 'idle' ? .9 : st === 'up' ? .2 : .1, true); D.front?.(p);
  c.restore();
}
const club = () => { blob([[-4, 8], [4, 8], [5, -14], [10, -34], [7, -52], [-7, -52], [-10, -34], [-5, -14]], '#8a5c34'); for (const [y, w] of [[-45, 9.4], [-29, 9]]) { line([[-w, y], [0, y + 2], [w, y]], 5.6); line([[-w, y], [0, y + 2], [w, y]], 3.6, '#8d999e'); } for (const [x, y, d] of [[-9, -37, -1], [9, -37, 1], [-8, -50, -1], [8, -50, 1]]) poly([[x, y - 3], [x + 7 * d, y], [x, y + 3]], '#c3cdd0', 1.2); };
const axe = () => { limb([[0, 14], [0, -58]], 4.6, '#7d5433'); blob([[-1, -62], [4, -66], [26, -72], [32, -52], [27, -32], [4, -40], [-1, -42]], '#a9b7bb'); line([[27, -68], [31, -52], [26, -36]], 2.6, '#f2f7f5'); blob([[-2, -60], [-12, -56], [-12, -46], [-2, -42]], '#7f8d92', 1.6); };
const DOK = {
  red: { skin: '#c4583f', belly: '#dc8465', hair: '#33262a', wpn: club, seed: 1 }, blue: { skin: '#4d7d94', belly: '#7ba6b4', hair: '#3a2a22', wpn: club, horn2: 1, seed: 3 }, grn: { skin: '#6d8a4f', belly: '#98ae72', hair: '#4a2b1d', wpn: club, seed: 5 },
  boss: { skin: '#b3452f', belly: '#d2795a', hair: '#2a1f24', wpn: axe, horn2: 1, seed: 2, chest: () => { for (const s of [-1, 1]) { el(s * 24, -70, 13, 10, '#8d999e'); poly([[s * 20, -78], [s * 27, -93], [s * 31, -75]], '#c3cdd0', 1.6); } line([[-24, -70], [4, -52], [24, -34]], 6, '#4b3423'); line([[24, -72], [2, -54], [-24, -36]], 6, '#4b3423'); el(1, -53, 7, 7, gold, 1.6); } }
};
// ── 생김새 ──
const LOOK = {
  maru: { seed: 1, hc: '#5a3d2c', top: '#d8b878', top2: '#c4a263', pants: '#7f8a86', pants2: '#6e7873', shoe: '#7a5236', body: (p, sh, hip) => { blob([[-5, sh - 1], [9, sh - 1], [3, sh + 13]], '#f3ead6', 1.5); for (const k of [3, 7]) line([[-1, sh + k], [6, sh + k + 1]], 1.2, '#8a6b3b'); line([[-14, hip - 6], [14, hip - 6]], 5, '#6e4a31'); box(-1, hip - 10, 7, 7, gold, 1.3); }, hair: () => { cap('#5a3d2c'); for (const [x, h] of [[-9, 8], [-2, 11], [6, 8]]) blob([[x - 6, -17], [x + 3, -22 - h], [x + 7, -17]], '#5a3d2c', 1.5); blob([[-15, -17], [0, -23], [14, -18], [0, -14]], '#5a3d2c', 0); line([[-22, -7], [-6, -13], [10, -14], [21, -8]], 4.6, PAL.red); line([[-20, -8], [-30, -3], [-34, 5]], 3.6, PAL.red); } },
  hero: { seed: 2, h: 1.16, top: shine, top2: shade, pants: '#a9b5ba', pants2: '#8d9ba2', shoe: shade, glove: shine, fc: { brow: 1.2, blush: 0 }, back: (p, sh, hy, hip) => { const f = sin(T * 2) * 3; blob([[-8, sh], [6, sh], [-6, hip + 20], [-20 + f, hip + 28], [-34 + f, hip + 24], [-22, sh + 22]], '#34608a'); }, body: (p, sh, hip) => plate(sh, hip), hairB: () => { const f = sin(T * 1.6) * 2; blob([[-10, 10], [16, 8], [19, 17], [11, 25], [1, 23]], PAL.skin); blob([[-6, -20], [-24, -12], [-30 + f, 10], [-26 + f, 34], [-12 + f, 30], [-8, 8]], '#e4b84e'); }, hair: () => { blob([[-21, 4], [-23, -10], [-13, -23], [5, -26], [20, -18], [23, -4], [18, 5], [17, -7], [8, -13], [-2, -8], [-12, -7], [-15, 6]], '#ecc25a'); line([[-14, -16], [0, -20], [12, -17]], 1.4, '#fff0b8'); line([[8, 19], [12, 21], [16, 18]], 1.6); } },
  chief: { seed: 4, hc: '#d6d2c8', top: '#7c4152', top2: '#673545', robe: .8, pants: '#4d4640', fc: { bw: 2.6 }, body: (p, sh, hip) => { blob([[-4, sh], [9, sh], [8, hip + 16], [-3, hip + 17]], '#e9d9b0', 1.5); for (const k of [22, 30]) dot(2, sh + k, 1.6, '#8a6b3b'); line([[-15, hip - 6], [15, hip - 6]], 4, '#3f2c22'); line([[-11, sh + 3], [-6, sh + 20], [3, sh + 27], [10, sh + 20], [12, sh + 4]], 3.4, gold); el(3, sh + 28, 4.4, 4.4, gold, 1.3); }, hair: () => { cap('#d6d2c8'); blob([[-6, 14], [4, 16], [14, 13], [11, 34], [4, 42], [-2, 32]], '#f4f1e8', 1.5); blob([[-24, -8], [-29, -18], [-16, -30], [6, -31], [24, -22], [25, -13], [12, -13], [-6, -11]], '#34506a'); line([[-23, -9], [0, -13], [24, -13]], 3.4, '#26394c'); blob([[-14, -22], [-26, -40], [-42, -44], [-36, -32], [-24, -22]], '#f3ead6', 1.5); line([[-15, -22], [-36, -39]], 1); } },
  jumo: { seed: 6, hc: '#7a4a2c', top: '#f3ead6', top2: '#ddd3bd', robe: 1, fat: 4, pants: '#eee3cb', body: (p, sh, hip) => { blob([[-15, hip - 12], [15, hip - 12], [22, hip + 24], [0, hip + 28], [-22, hip + 24]], '#4f6f86'); blob([[-12, sh + 13], [13, sh + 13], [15, hip - 9], [-15, hip - 9]], '#a8432f', 1.6); for (const k of [18, 23]) line([[-1, sh + k], [6, sh + k - 2]], 1.3, '#f3ead6'); blob([[-7, hip - 10], [13, hip - 10], [15, hip + 14], [-7, hip + 15]], '#f3ead6', 1.5); }, hair: () => { cap('#7a4a2c'); blob([[-20, 0], [-27, 10], [-22, 18], [-15, 8]], '#7a4a2c', 1.5); blob([[-24, -6], [-28, -18], [-14, -30], [6, -30], [21, -20], [20, -11], [0, -14], [-14, -9]], '#f3ead6'); line([[-23, -7], [-6, -14], [19, -12]], 2.6, '#a8432f'); } },
  kid: { seed: 8, hc: '#a8622f', sc: .66, h: .82, top: '#e0a63d', top2: '#f3ead6', robe: .55, pants: '#f3ead6', body: (p, sh, hip) => blob([[-6, sh + 12], [11, sh + 12], [14, hip + 9], [-9, hip + 10]], '#f3ead6', 1.5), hair: () => { cap('#a8622f'); blob([[-20, 0], [-30, 6], [-33, 16], [-27, 18], [-20, 10]], '#a8622f', 1.5); blob([[-22, 1], [-31, -5], [-31, 6], [-22, 3], [-15, 8], [-15, -4]], PAL.red, 1.2); } },
  kid2: { seed: 9, hc: '#d9a441', sc: .66, h: .82, top: '#7ba6b4', top2: '#f3ead6', pants: '#6e4a31', body: (p, sh, hip) => { line([[-8, sh], [-7, hip - 4]], 2.6, '#6e4a31'); line([[8, sh], [9, hip - 4]], 2.6, '#6e4a31'); }, hair: () => { cap('#d9a441'); blob([[-23, -7], [-22, -20], [-4, -28], [15, -21], [21, -12], [31, -8], [14, -9], [0, -12]], '#7d6a50'); } },
  oil: { seed: 11, hc: '#3a2b24', fat: 8, top: '#6d8a4f', top2: '#587440', pants: '#6e5a45', fc: { bw: 3 }, body: (p, sh, hip) => { line([[-8, sh], [-10, sh + 16]], 2.6, '#e9d9b0'); line([[8, sh], [11, sh + 16]], 2.6, '#e9d9b0'); blob([[-13, sh + 14], [14, sh + 14], [21, hip + 5], [-19, hip + 6]], '#e9d9b0', 1.6); wash(4, hip - 6, 9, '#8a6b3b', .6); }, hair: () => { blob([[-21, 4], [-23, -5], [-14, -9], [-15, 6]], '#3a2b24', 1.5); line([[2, -16], [9, -17]], 2, '#fff6e0'); blob([[3, 7], [-6, 5], [-13, 10], [-15, 4], [-4, 1], [4, 4], [13, 1], [23, 4], [21, 10], [13, 6]], '#3a2b24', 1.4); } },
  wood: { seed: 13, hc: '#6b4326', h: 1.06, top: '#a8432f', top2: '#8c3626', pants: '#5b5a4c', fc: { bw: 3.4 }, body: (p, sh, hip) => { for (const k of [10, 21]) line([[-13, sh + k], [14, sh + k]], 2, '#5e2219'); for (const k of [-6, 5]) line([[k, sh + 1], [k, hip - 6]], 2, '#5e2219'); line([[-15, hip - 5], [15, hip - 5]], 4.5, '#4b3423'); }, hair: () => { cap('#6b4326'); blob([[-14, 7], [-6, 15], [4, 17], [14, 13], [18, 6], [13, 22], [2, 26], [-9, 21]], '#6b4326', 1.4); blob([[-31, -9], [-18, -14], [-14, -30], [4, -34], [16, -24], [18, -15], [33, -12], [18, -8], [-8, -7]], '#64804c'); line([[-17, -14], [0, -17], [17, -15]], 3, '#3f5531'); } },
  gran: { seed: 15, hc: '#c98f9c', h: .82, top: '#8f9fb0', top2: '#7c8c9d', robe: .9, pants: '#eee3cb', fc: { e: 'joy' }, body: (p, sh, hip) => { blob([[-14, sh], [14, sh], [18, sh + 14], [2, sh + 27], [-18, sh + 14]], '#a86a78', 1.6); for (let i = -2; i < 3; i++) line([[i * 6, sh + 21 - Math.abs(i) * 3], [i * 6, sh + 28 - Math.abs(i) * 3]], 1.4, '#a86a78'); }, hair: () => { cap('#ddd8cd'); blob([[-20, 16], [-26, -4], [-18, -24], [2, -29], [18, -21], [23, -7], [8, -15], [-6, -12], [-13, 2], [-10, 16]], '#c98f9c'); for (const [x, y] of [[-17, -8], [-6, -20], [8, -21]]) dot(x, y, 1.7, '#f3ead6'); blob([[-9, 17], [-17, 22], [-14, 28], [-5, 21], [2, 27], [4, 21]], '#c98f9c', 1.4); } }
};
const helm = (tw = 0) => at(0, 0, () => { blob([[-22, 14], [-25, -6], [-17, -23], [2, -28], [19, -21], [25, -4], [23, 14], [10, 21], [-10, 20]], shine); line([[-17, -10], [-12, -19], [-2, -23]], 2.6, '#f5fbfb'); blob([[-6, -5], [24, -7], [24, 1], [-6, 3]], '#26201e', 1.5); for (const y of [7, 11, 15]) line([[6, y], [20, y - 1]], 1.7); blob([[-6, -25], [-18, -40], [-34, -38], [-40, -22], [-28, -28], [-14, -20]], PAL.red); line([[2, -27], [4, -6]], 1.6, shade); }, tw);
LOOK.fake = { ...LOOK.maru, h: 1.02, top: shine, top2: shade, pants: '#a9b5ba', pants2: '#8d9ba2', shoe: shade, glove: shine, noface: 1, noear: 1, back: undefined, body: (p, sh, hip) => at(0, 0, () => plate(sh, hip), 0, 1.12, 1), hair: p => { helm(p.tw || 0); if (!p.hideEyes) { const ex = p.lx || 0; for (const x of [6, 16]) { el(x + ex, -2, 2.6, 2.8, '#fffdf4', .8); dot(x + ex + .8, -2, 1.2); } } } };
LOOK.corpse = { ...LOOK.hero, back: undefined, top: '#e8dcc0', top2: '#d8caa9', glove: PAL.skin, pants: '#c9bda2', pants2: '#b9ad94', shoe: PAL.skin, body: (p, sh, hip) => { line([[2, sh + 2], [2, sh + 20]], 1.4); for (const k of [5, 11, 17]) line([[-2, sh + k], [6, sh + k + 1]], 1.2, '#8d7a58'); blob([[-9, sh], [0, sh + 5], [10, sh], [5, sh - 4], [-4, sh - 4]], '#f7f0dd', 1.4); } };
function dog(p) { const w = p.w || 0, g = p.go || 0; for (const [x, s] of [[-13, 0], [-8, 3], [9, 3], [14, 0]]) limb([[x, -14], [x + sin(w + s) * 7 * g, -3]], 5, '#c8934f'); blob([[-19, -27], [12, -28], [19, -20], [14, -11], [-16, -11], [-21, -18]], '#d8a65f'); limb([[-19, -24], [-26, -32 + sin(T * 12) * 4], [-23, -40 + sin(T * 12) * 3]], 4.4, '#d8a65f'); at(19, -32, () => { el(0, 0, 12, 11, '#d8a65f'); blob([[-9, -7], [-12, -19], [-1, -11]], '#a8713a', 1.6); blob([[4, 1], [16, 1], [18, 6], [8, 9]], '#f1dcb0', 1.5); dot(17, 2, 2.4); dot(4, -3, 1.9); if (p.bark) line([[9, 9], [15, 12]], 1.6); }); }
