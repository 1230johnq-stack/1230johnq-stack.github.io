'use strict';
// 조작 단추 그림: 게임 화면처럼 도트로 그려 배경 그림으로 쓴다. 한 점은 화면의 3픽셀.
(() => {
  const root = document.documentElement.style, OUT = '#0d0820', GOLD = ['#fff0b0', '#f0c860', '#c9923c', '#8a5a2a'];
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); f((x, y, s, a = 1, b = 1) => { k.fillStyle = s; k.fillRect(x, y, a, b); }); return `url(${c.toDataURL()})`; };
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const ramp = (c, t, x, y) => c[Math.max(0, Math.min(c.length - 1, Math.floor(t * (c.length - 1) + ((x + y) % 2 ? .3 : .7))))]; // 두 색 사이는 점을 섞어 잇는다

  // ── 십자 단추 ── 별자리 접시 위의 남색 십자, 가운데는 별등 보석
  const pad = dir => paint(58, 58, p => {
    const C = 28.5, D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    for (let y = 0; y < 58; y++) for (let x = 0; x < 58; x++) {
      const dx = x - C, dy = y - C, r = Math.hypot(dx, dy); if (r > 28.8) continue;
      p(x, y, r > 27.6 ? OUT : r > 25.6 ? ramp(GOLD, .5 + (dx + dy) / 76, x, y) : r > 24.6 ? OUT : ramp(['#0f0b28', '#17123a', '#221b50'], .5 + dy / 50, x, y));
    }
    for (const [a, b, s] of [[13, 12, 1], [17, 16, 0], [11, 17, 0], [44, 13, 1], [41, 17, 0], [46, 18, 0], [12, 43, 0], [16, 41, 1], [43, 44, 1], [40, 41, 0], [46, 40, 0]]) { p(a, b, '#ffe9a0'); if (s) for (const [q, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p(a + q, b + w, '#7a6a9a'); }
    const inX = (x, y) => { const a = Math.abs(x - C), b = Math.abs(y - C), l = 22.6, w = 7.6; return (a < w && b < l || b < w && a < l) && !(Math.max(a, b) > l - 1 && Math.min(a, b) > w - 1); };
    const depth = (x, y) => { for (let d = 1; d < 4; d++) for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) if (Math.abs(a) + Math.abs(b) <= d && !inX(x + a, y + b)) return d; return 4; };
    const arm = (x, y) => { const a = x - C, b = y - C; return dir && a * D[dir][0] + b * D[dir][1] > 7.6; }; // 누른 쪽 팔
    for (let y = 0; y < 58; y++) for (let x = 0; x < 58; x++) if (inX(x, y)) { p(x, y + 1, OUT); p(x, y + 2, '#1a1440'); p(x, y + 3, OUT); }
    for (let y = 0; y < 58; y++) for (let x = 0; x < 58; x++) { if (!inX(x, y)) continue; const on = arm(x, y), o = on ? 1 : -1, d = depth(x, y), t = .5 + (y - C) / 50; p(x, y + o, d === 1 ? OUT : d === 2 ? ramp(GOLD, .5 + (x - C + y - C) / 60, x, y) : d === 3 ? (on ? '#9a8ae8' : '#2a2560') : ramp(on ? ['#8f84e0', '#7468cc', '#6258b8'] : ['#5a54a8', '#474190', '#38327a'], t, x, y)); }
    for (const k in D) { const [a, b] = D[k], on = dir === k, cx = 28.5 + a * 16, cy = 28.5 + b * 16 + (on ? 1 : -1); for (let i = 0; i < 5; i++) for (let j = -i; j <= i; j++) { const X = Math.round(cx - a * (i - 2) + (b ? j : 0) - .5), Y = Math.round(cy - b * (i - 2) + (a ? j : 0) - .5); p(X, Y + 1, OUT); } for (let i = 0; i < 5; i++) for (let j = -i; j <= i; j++) p(Math.round(cx - a * (i - 2) + (b ? j : 0) - .5), Math.round(cy - b * (i - 2) + (a ? j : 0) - .5), on ? '#fffbe0' : i < 2 ? GOLD[0] : i < 4 ? GOLD[1] : GOLD[2]); }
    for (let y = 21; y < 36; y++) for (let x = 21; x < 37; x++) { const dx = x - C, dy = y - C + 1, r = Math.hypot(dx, dy); if (r < 6.3) p(x, y, r > 5.4 ? OUT : r > 4.2 ? ramp(GOLD, .5 + (dx + dy) / 12, x, y) : dir ? '#ffd75a' : '#2a6ab0'); }
    const g = dir ? ['#fff', '#fff6c8'] : ['#ffffff', '#9ae0ff']; p(28, 24, g[1], 2, 7); p(25, 27, g[1], 8, 1); p(27, 26, g[1], 4, 3); p(28, 26, g[0], 2, 3);
  });

  // ── 둥근 단추 ── 금테에 박힌 보석
  const gem = (c, on) => paint(26, 29, p => {
    const C = 12.5, o = on ? 2 : 0;
    const disc = (cy, R, f) => { for (let y = 0; y < 29; y++) for (let x = 0; x < 26; x++) { const dx = x - C, dy = y - cy, r = Math.hypot(dx, dy); if (r <= R) p(x, y, f(dx, dy, r, x, y)); } };
    disc(15.5, 12.9, () => OUT); if (!on) disc(14.5, 12, () => '#6a4420');
    disc(12.5 + o, 12.9, (dx, dy, r, x, y) => r > 12 ? OUT : r > 9.9 ? ramp(GOLD, .5 + (dx + dy) / 30, x, y) : r > 9.1 ? OUT : (() => { const t = .5 + dy / 18, e = r > 7.8; if (e) return dy > 2 ? c[on ? 1 : 2] : c[1]; return ramp(on ? [c[2], c[1], c[2], c[3]] : [c[1], c[2], c[3], c[2]], t, x, y); })());
    for (const [x, y, w, h] of [[8, 5, 6, 1], [7, 6, 5, 1], [6, 7, 3, 1], [6, 8, 2, 1]]) p(x, y + o, on ? c[1] : c[0], w, h); p(17, 19 + o, c[1], 2, 1); p(19, 17 + o, c[1], 1, 2);
  });
  const RUBY = ['#ffd8d0', '#f0707a', '#c8344c', '#8c1c3a'], SAPH = ['#d8f0ff', '#6aa8f0', '#3468c0', '#223f8c'];

  // ── 메뉴 단추 ── 작은 금테 명패
  const plate = on => paint(28, 15, p => {
    const o = on ? 1 : 0, box = (x, y, w, h, c) => { p(x + 1, y, c, w - 2, h); p(x, y + 1, c, w, h - 2); };
    box(0, 2, 28, 13, OUT); if (!on) box(1, 2, 26, 12, '#6a4420'); box(0, o, 28, 13, OUT);
    for (let y = 1; y < 12; y++) for (let x = 1; x < 27; x++) { const e = x === 1 || x === 26 || y === 1 || y === 11; if (e && (x === 1 || x === 26) && (y === 1 || y === 11)) continue; p(x, y + o, e ? ramp(GOLD, .5 + (x - 13 + (y - 6) * 2) / 44, x, y) : ramp(on ? ['#7468cc', '#6258b8'] : ['#4a4494', '#38327a', '#2a2560'], y / 11, x, y)); }
  });

  // ── 바탕 ── 별이 드문드문한 밤하늘
  const sky = paint(64, 64, p => {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) p(x, y, '#1b1540');
    let s = 77; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) p(Math.floor(R() * 64), Math.floor(R() * 64), ['#2c2460', '#3a3078', '#2c2460', '#6a5a9a'][i % 4]);
    for (const [x, y] of [[12, 40], [49, 14]]) { p(x - 1, y, '#5a4a8a', 3, 1); p(x, y - 1, '#5a4a8a', 1, 3); p(x, y, '#ffe9a0'); }
  });

  root.setProperty('--sky', sky); for (const d of ['', 'up', 'down', 'left', 'right']) root.setProperty('--pad' + (d && '-' + d), pad(d));
  for (const [n, f] of [['a', on => gem(RUBY, on)], ['b', on => gem(SAPH, on)], ['m', plate]]) { root.setProperty('--' + n, f(0)); root.setProperty('--' + n + '-on', f(1)); }
  window.padArt = [...document.documentElement.style].map(k => { const i = new Image(); i.src = root.getPropertyValue(k).slice(4, -1).replace(/"/g, ''); return i; }); // 처음 누를 때 깜빡이지 않게 미리 풀어 둔다
})();
