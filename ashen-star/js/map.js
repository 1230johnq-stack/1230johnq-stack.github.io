'use strict';
// 지도 보기: 「이 지역」(지금 있는 곳 전체)과 「세계」(모든 곳과 다음 목적지)
const PLACES = { solmir: ['솔미르', .3, .13], forest: ['속삭임 숲', .3, .27], tower: ['망루', .48, .34], belport: ['벨포트', .42, .48], canyon: ['붉은 협곡', .2, .43], mine: ['폐광', .1, .32], snow: ['설원', .69, .26], hailen: ['하일렌', .87, .33], temple: ['재의 신전', .64, .1], isle: ['안개섬', .17, .72], lib: ['도서관', .33, .64], oasis: ['오아시스', .66, .89], dune: ['유리사막', .72, .75], hgt: ['모래시계탑', .83, .63], back: ['별의 뒤편', .87, .07] };
const ROADS = ['solmir forest', 'forest tower', 'forest belport', 'belport canyon', 'canyon mine', 'belport snow', 'snow hailen', 'snow temple', 'oasis dune', 'dune hgt', 'isle lib'], SEAWAY = ['belport isle', 'belport oasis'];
const HOME_OF = { home: 'solmir', sshop: 'solmir', sinn: 'solmir', shouse: 'solmir', stower: 'solmir', binn: 'belport', bsmith: 'belport', bshop: 'belport', btav: 'belport', bobs: 'belport', hinn: 'hailen', hshop: 'hailen', hhouse: 'hailen', yura: 'hailen', altar: 'temple', iinn: 'isle', ishop: 'isle', ihouse: 'isle', room94: 'isle', oinn: 'oasis', oshop: 'oasis', ojam: 'oasis', core: 'back' };
const placeOf = m => PLACES[m] ? m : HOME_OF[m] || 'solmir';
const SEEN_BY = { solmir: 'intro', forest: 'sera', tower: 'bardo', belport: 'purse', canyon: 'golem', mine: 'golem', snow: 'yura', hailen: 'yura', temple: 'hark', isle: 'isleIn', lib: 'owl', oasis: 'oasisIn', dune: 'djinn', hgt: 'djinn', back: 'backIn' }; // 이 기능이 없던 때의 저장 기록용
const visited = p => !!(G.vis && G.vis[p]) || F(SEEN_BY[p]) || placeOf(G.map) === p;
// 이야기가 여기까지 와야 갈 수 있다. 그 전에는 안개로 덮는다.
const OPENS = { solmir: null, forest: 'start', tower: 'start', belport: 'ch1', canyon: 'dorn', mine: 'dorn', snow: 'ch2', hailen: 'ch2', temple: 'raid', isle: 'sail', lib: 'fog', oasis: 'ch4', dune: 'ch4', hgt: 'ch4', back: 'sky' };
const canGo = p => !OPENS[p] || !!F(OPENS[p]) || visited(p);
const FOGC = ['#c3cbdc', '#d3dae7', '#e4e9f2'];
function goalPlace() {
  for (const [f, p] of [['start', 'solmir'], ['sera', 'forest'], ['bardo', 'tower'], ['ch1', 'solmir'], ['dorn', 'belport'], ['golem', 'mine'], ['ch2', 'belport'], ['yura', 'hailen'], ['raid', 'hailen'], ['end', 'temple'], ['p2', 'solmir'], ['yura2', 'hailen'], ['sail', 'belport'], ['fog', 'isle'], ['owl', 'lib'], ['ch4', 'isle'], ['jam', 'oasis'], ['djinn', 'hgt'], ['ch5', 'oasis'], ['sky', 'temple'], ['end2', 'back']]) if (!F(f)) return p; return null;
}
let worldC = null;
function worldArt(w, h) {
  if (worldC && worldC.width === w && worldC.height === h) return worldC; const c = mkCanvas(w, h), k = c.getContext('2d'), R = seeded(777), N = Array.from({ length: 400 }, () => R()), nz = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, n = (a, b) => N[((a * 7 + b * 31) % 400 + 400) % 400]; return (n(X, Y) * (1 - u) + n(X + 1, Y) * u) * (1 - v) + (n(X, Y + 1) * (1 - u) + n(X + 1, Y + 1) * u) * v; };
  const el = (x, y, a, b, r, s) => Math.hypot((x - a) / r, (y - b) / s);
  for (let py = 0; py < h; py += 2) for (let px = 0; px < w; px += 2) {
    const x = px / w, y = py / h, n = nz(px / 13, py / 13) * .26 + nz(px / 5, py / 5) * .1, main = Math.min(el(x, y, .42, .26, .5, .3), el(x, y, .75, .22, .32, .24)) + n, sand = el(x, y, .74, .77, .27, .22) + n, isle = Math.min(el(x, y, .18, .73, .18, .08), el(x, y, .33, .67, .1, .06)) + n; let col;
    if (main < 1.06) { const e = main > .98; if (x + n * .5 > .69 - (y - .1) * .15 && x > .5) col = e ? '#c4d4e4' : n > .2 ? '#e6eff7' : '#d6e2ee'; else if (x < .25 + n * .1 && y > .27) col = e ? '#d09a68' : n > .2 ? '#c58258' : '#b9744c'; else col = e ? '#d8c890' : n > .2 ? '#6aa854' : '#5b9a48'; }
    else if (sand < 1.02) col = sand > .95 ? '#f0dca8' : n > .2 ? '#e2c484' : '#d4b270'; else if (isle < 1.02) col = isle > .9 ? '#e2d4a0' : '#7f9a86'; else col = Math.min(main - 1.06, sand - 1.02, isle - 1.02) < .07 ? '#5a98d4' : (py / 2 + Math.floor(px / 14)) % 9 === 0 && n > .19 ? '#4a88c8' : '#3a78b8'; k.fillStyle = col; k.fillRect(px, py, 2, 2);
  }
  const tree = (x, y, a, b) => { k.fillStyle = a; k.fillRect(x - 3, y - 4, 7, 4); k.fillRect(x - 2, y - 6, 5, 2); k.fillStyle = b; k.fillRect(x - 1, y - 5, 2, 2); k.fillStyle = '#5a3a20'; k.fillRect(x, y, 1, 2); }, mt = (x, y, a, b) => { for (let i = 0; i < 9; i++) { k.fillStyle = a; k.fillRect(x - i, y - 9 + i, i, 1); k.fillStyle = b; k.fillRect(x, y - 9 + i, i, 1); } };
  const put = (n, a, b, r, s, f) => { n = Math.ceil(n * Math.min(1, h / 240)); for (let i = 0; i < n; i++) { const x = Math.round((a + (R() * 2 - 1) * r) * w), y = Math.round((b + (R() * 2 - 1) * s) * h); if (Object.values(PLACES).some(p => Math.abs(p[1] * w - x) < 11 && y > p[2] * h - 9 && y < p[2] * h + 18)) continue; f(x, y); } };
  put(34, .36, .28, .17, .09, (x, y) => tree(x, y, '#2f6a34', '#5a9a50')); put(9, .16, .4, .1, .08, (x, y) => mt(x, y, '#d09a68', '#8a4a30')); put(12, .72, .18, .16, .09, (x, y) => mt(x, y, '#ffffff', '#9ab0c8')); put(10, .78, .3, .1, .06, (x, y) => tree(x, y, '#6a8a94', '#f4faff')); put(9, .74, .78, .17, .1, (x, y) => { k.fillStyle = '#b8924e'; k.fillRect(x - 5, y, 11, 1); k.fillRect(x - 3, y - 1, 6, 1); });
  return worldC = c;
}
let fogC = null, fogK = '';
function worldFog(w, h) { // 갈 수 없는 곳이 더 가까운 땅과 바다를 안개로 덮는다
  const ps = Object.keys(PLACES).filter(p => p !== 'back'), key = w + 'x' + h + ps.filter(canGo); if (fogK === key) return fogC; fogK = key; const c = mkCanvas(w, h), k = c.getContext('2d'), a = w / h, L = ps.map(p => [PLACES[p][1] * a, PLACES[p][2], canGo(p)]), nz = (x, y) => Math.sin(x / 7 + Math.sin(y / 9) * 1.7) + Math.sin(y / 6 + Math.sin(x / 11) * 1.9);
  if (L.every(l => l[2])) return fogC = c;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { let o = 9, z = 9; for (const [X, Y, ok] of L) { const d = Math.hypot(x / w * a - X, y / h - Y - .02); if (ok) o = Math.min(o, d); else z = Math.min(z, d); } const n = nz(x, y), v = o - z + n * .012; if (v < -.012) continue; if (v < .012 && (x + y) % 4) continue; k.fillStyle = FOGC[n > .5 ? 2 : n > -.6 ? 1 : 0]; k.fillRect(x, y, 2, 2); }
  return fogC = c;
}
// 별등 이동: 이야기의 다음 목적지에 가장 가까운 별등(지금 있는 곳이 가장 가까우면 없음)
function lampGoal(l) {
  const go = goalPlace(); if (!go) return null; const E = [...ROADS, ...SEAWAY, 'isle oasis', 'temple back'].map(e => e.split(' ')), d = { [go]: 0 }, q = [go]; for (const p of q) for (const [a, b] of E) { const n = a === p ? b : b === p ? a : null; if (n && d[n] == null && canGo(n)) { d[n] = d[p] + 1; q.push(n); } }
  const D = m => d[placeOf(m)] ?? 99; let r = null, m = D(G.map); for (const k of l) if (D(k) < m) { m = D(k); r = k; } return r;
}
// 작은 월드맵: 고른 곳(to)이 반짝이고, 지금 위치는 화살표, 다음 목적지는 느낌표로 보인다
function miniWorld(to, y0, bh) {
  const w = W - 14, h = bh - 6, q = p => [Math.round(7 + PLACES[p][1] * w), Math.round(y0 + 3 + PLACES[p][2] * h)], here = placeOf(G.map), go = goalPlace(), on = Math.floor(now / 260) % 2;
  box(4, y0, W - 8, bh); g.save(); g.beginPath(); g.rect(7, y0 + 3, w, h); g.clip(); g.drawImage(worldArt(w, h), 7, y0 + 3); g.drawImage(worldFog(w, h), 7, y0 + 3);
  for (const p in PLACES) { if (!visited(p) && p !== go) continue; const [x, y] = q(p); g.fillStyle = '#120a1e'; g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = p === here ? '#ffd75a' : p === go ? '#ff8a5a' : '#fdf6e3'; g.fillRect(x - 2, y - 2, 4, 4); }
  const [x, y] = q(to), r = 5 + now / 70 % 9; g.globalAlpha = .95; g.drawImage(glow('#ffe08a'), x - 17, y - 17, 34, 34); g.globalAlpha = clamp((14 - r) / 7, 0, 1); g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(x - r + .5, y - r + .5, r * 2 - 1, r * 2 - 1); g.globalAlpha = 1;
  g.fillStyle = '#120a1e'; g.fillRect(x - 5, y - 5, 10, 10); g.fillStyle = on ? '#fff' : '#ff6a5a'; g.fillRect(x - 4, y - 4, 8, 8);
  if (here !== to) { const [a, b] = q(here); g.fillStyle = '#120a1e'; g.beginPath(); g.moveTo(a - 5, b - 11); g.lineTo(a + 5, b - 11); g.lineTo(a, b - 2); g.fill(); g.fillStyle = '#ffd75a'; g.beginPath(); g.moveTo(a - 3, b - 10); g.lineTo(a + 3, b - 10); g.lineTo(a, b - 4); g.fill(); }
  const s = PLACES[to][0], tw1 = tw(s, F9) + 6, X = Math.round(clamp(x - tw1 / 2, 9, W - 9 - tw1)), Y = y + 20 > y0 + bh - 4 ? y - 19 : y + 7; g.fillStyle = 'rgba(18,10,30,.85)'; g.fillRect(X, Y, tw1, 12); txt(s, X + 3, Y + 1, '#ffe08a', { f: F9, sh: 0 });
  if (go) { const [a, b] = q(go); txt('!', a + (go === here || go === to ? 10 : 0), b - (go === here || go === to ? 6 : 16), '#ffb04a', { al: 'center', f: FB, ol: 1 }); } g.restore();
}
function reached() { // 지금 걸어서 갈 수 있는 칸
  const r = new Uint8Array(M.w * M.h), q = [[P.x, P.y]]; r[M.i(P.x, P.y)] = 1; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of DV) { const X = x + a, Y = y + b; if (M.in(X, Y) && !r[M.i(X, Y)] && !M.solid(X, Y)) { r[M.i(X, Y)] = 1; q.push([X, Y]); } } } return r;
}
function areaFog(k, r) { // 닫힌 문 너머. 나무 틈 같은 작은 빈칸은 빼고, 집 안은 가리지 않는다. 덮인 칸을 돌려준다.
  const N = M.w * M.h, far = new Uint8Array(N), seen = r.slice(); if (!PLACES[G.map] && G.map !== 'core') return far;
  for (let i = 0; i < N; i++) { const x = i % M.w, y = Math.floor(i / M.w); if (seen[i] || M.solid(x, y)) continue; const g_ = [i]; seen[i] = 1; for (let j_ = 0; j_ < g_.length; j_++) for (const [a, b] of DV) { const X = g_[j_] % M.w + a, Y = Math.floor(g_[j_] / M.w) + b, q = M.i(X, Y); if (M.in(X, Y) && !seen[q] && !M.solid(X, Y)) { seen[q] = 1; g_.push(q); } } if (g_.length >= 10) g_.forEach(q => { far[q] = 1; }); }
  const near = (s, x, y, m) => { let d = m + 1; for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) if (M.in(x + a, y + b) && s[M.i(x + a, y + b)]) d = Math.min(d, Math.max(Math.abs(a), Math.abs(b))); return d; }, cov = new Uint8Array(N);
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const f = near(far, x, y, 2); if (f > 2 || f >= near(r, x, y, 2)) continue; cov[M.i(x, y)] = 1; for (let b = -2; b < T + 2; b += 4) for (let a = -2; a < T + 2; a += 4) { const X = x * T + a, Y = y * T + b, n = Math.sin(X / 19 + Math.sin(Y / 23) * 1.7) + Math.sin(Y / 17 + Math.sin(X / 29) * 1.9); k.fillStyle = FOGC[n > .5 ? 2 : n > -.6 ? 1 : 0]; k.fillRect(X, Y, 4, 4); } } return cov;
}
const HIDE = new Set(['chest', 'chestO', 'shell', 'gear', 'flower', 'rug']); // 찾는 재미가 있는 것은 지도에 표시하지 않는다
function areaArt() {
  const c = mkCanvas(M.w * T, M.h * T), k = c.getContext('2d'); k.drawImage(M.bg, 0, 0); const L = M.houses.map((h, i) => [(h.y + h.h) * T, () => k.drawImage(M.hc[i], h.x * T, h.y * T)]);
  for (const o of M.objs) { if (HIDE.has(o.o)) continue; const q = OBJ[o.o]; L.push([(o.y + 1) * T, () => k.drawImage(q.c, Math.round(o.x * T + o.n * 8 - q.w / 2), (o.y + 1) * T - q.h)]); } L.sort((a, b) => a[0] - b[0]).forEach(a => a[1]()); const cov = areaFog(k, reached()); c.dark = (x, y) => !!cov[M.i(clamp(Math.floor(x), 0, M.w - 1), clamp(Math.floor(y), 0, M.h - 1))]; return c;
}
const SIGN = { bed: '여관', potion: '잡화', sword: '무기', mug: '주점' };
async function mapMenu(tab = 0) {
  Snd.fx('ok'); const area = areaArt(), t0 = now, tabs = ['이 지역', '세계', '닫기'], tw_ = (W - 8) / 3, y0 = 28, ah = H - y0 - 24;
  const pill = (s, x, y, c = '#fff', bg = 'rgba(18,10,30,.78)') => { const w = tw(s, F9) + 6, X = Math.round(clamp(x - w / 2, 7, W - 7 - w)), Y = Math.round(clamp(y, y0 + 3, y0 + ah - 15)); g.fillStyle = bg; g.fillRect(X, Y, w, 12); txt(s, X + 3, Y + 1, c, { f: F9, sh: 0 }); };
  const me = (x, y) => { const b = Math.floor((now - t0) / 260) % 2; g.fillStyle = '#120a1e'; g.beginPath(); g.moveTo(x - 6, y - 12 - b); g.lineTo(x + 6, y - 12 - b); g.lineTo(x, y - 1 - b); g.fill(); g.fillStyle = b ? '#ff6a5a' : '#ffd75a'; g.beginPath(); g.moveTo(x - 4, y - 11 - b); g.lineTo(x + 4, y - 11 - b); g.lineTo(x, y - 3 - b); g.fill(); };
  const drawArea = () => {
    const s = Math.min((W - 14) / area.width, (ah - 6) / area.height, 1), w = area.width * s, h = area.height * s, X = Math.round((W - w) / 2), Y = Math.round(y0 + (ah - h) / 2); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(area, X, Y, w, h); g.imageSmoothingEnabled = false; const q = (x, y) => [X + x * T * s, Y + y * T * s];
    for (const o of M.objs) if (o.o === 'lamp' && !area.dark(o.x, o.y)) { const [x, y] = q(o.x + .5, o.y); g.globalAlpha = .6; g.drawImage(glow('#ffe08a'), x - 11, y - 14, 22, 22); g.globalAlpha = 1; }
    for (const e of M.houses) { if (!e.o.to || area.dark(e.x + (e.w >> 1), e.y + e.h - 1)) continue; const [x, y] = q(e.x + e.w / 2, e.y); pill(SIGN[e.o.sign] || (PLACES[e.o.to] ? PLACES[e.o.to][0] : MAPS[e.o.to].n.replace(/^(솔미르|벨포트|하일렌) /, '')), x, y - 1, '#ffe9b8'); }
    for (const e of M.warps) { if (e.to === 'back' && !PLACES[G.map] || M.houses.some(h => h.o.to === e.to)) continue; const p = PLACES[e.to]?.[0] || MAPS[e.to]?.n; if (!p || area.dark(e.x, e.y)) continue; const [x, y] = q(e.x + e.w / 2, e.y + e.h / 2); pill((e.y <= 1 ? '↑ ' : e.y >= M.h - 2 ? '↓ ' : e.x <= 1 ? '← ' : e.x >= M.w - 2 ? '→ ' : '') + (PLACES[e.to] && !canGo(e.to) ? '???' : p), x, y - 6, '#bfe6ff'); }
    me(...q(P.x + .5, P.y + .5));
  };
  const drawWorld = () => {
    const w = W - 14, h = ah - 6, c = worldArt(w, h); g.drawImage(c, 7, y0 + 3); g.drawImage(worldFog(w, h), 7, y0 + 3); const q = p => [Math.round(7 + PLACES[p][1] * w), Math.round(y0 + 3 + PLACES[p][2] * h)], here = placeOf(G.map), go = goalPlace();
    const line = (l, col) => { const [a, b] = l.split(' '); if (!visited(a) || !visited(b)) return; const [x, y] = q(a), [X, Y] = q(b), n = Math.hypot(X - x, Y - y) / 6; g.fillStyle = col; for (let i = 1; i < n; i++) g.fillRect(Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n), 2, 2); }; ROADS.forEach(l => line(l, '#6a4426')); SEAWAY.forEach(l => line(l, '#e8f4ff'));
    for (const p in PLACES) { const v = visited(p), t = go === p; if (!v && !t) { if (!canGo(p)) continue; const [x, y] = q(p); pill('?', x, y - 6, '#b8b0d0'); continue; } const [x, y] = q(p); g.fillStyle = '#120a1e'; g.fillRect(x - 4, y - 4, 9, 9); g.fillStyle = t ? '#ff8a5a' : p === here ? '#ffd75a' : '#fdf6e3'; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = '#120a1e'; g.fillRect(x - 1, y - 1, 3, 3); pill(PLACES[p][0], x, y + 6, t ? '#ffb86a' : '#fff'); }
    if (go) { const [x, y] = q(go); if (Math.floor((now - t0) / 320) % 2 || go === here) txt('!', x + (go === here ? 10 : 0), y - 18, '#ffb04a', { al: 'center', f: FB, ol: 1 }); } me(q(here)[0], q(here)[1] - 3);
  };
  await new Promise(res => {
    const end = () => { Snd.fx('no'); drop(l); res(); }, set = i => { if (i === 2) return end(); if (i !== tab) Snd.fx('cur'); tab = i; };
    const l = push({
      draw() {
        g.fillStyle = '#17101f'; g.fillRect(0, 0, W, H); tabs.forEach((s, i) => { const x = 4 + i * tw_; box(x, 3, tw_ - 2, 22); if (i === tab) { g.fillStyle = 'rgba(255,224,138,.25)'; g.fillRect(x + 3, 6, tw_ - 8, 16); } txt(s, x + tw_ / 2 - 1, 8, i === tab ? '#ffe08a' : '#cfe0ff', { al: 'center', f: i === tab ? FB : F11 }); });
        box(4, y0, W - 8, ah); g.save(); g.beginPath(); g.rect(7, y0 + 3, W - 14, ah - 6); g.clip(); tab ? drawWorld() : drawArea(); g.restore(); txt(tab ? (goalPlace() ? '▼ 지금 위치    ! 다음 목적지' : '▼ 지금 위치') : `▼ 지금 위치    ${M.d.n}`, W / 2, H - 17, '#fff3c8', { al: 'center' });
      }, key(k) { if (k === 'b' || k === 'menu') end(); else if (k === 'left' || k === 'right' || k === 'a') set(tab ? 0 : 1); }, tap(x, y) { if (y < 26) set(clamp(Math.floor((x - 4) / tw_), 0, 2)); }
    });
  });
}
