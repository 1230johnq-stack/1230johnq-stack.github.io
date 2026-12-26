'use strict';
// 낚시: 물가에서 「확인」. 기다리기 → 입질에 맞춰 챔질 → 줄의 힘을 초록 칸에 맞춰 당기기
// 물고기: 이름, 물가, 드문 정도(클수록 흔함), 크기 범위 cm, 힘(1~5), 회복량, 값, 설명, 모습 [종류, 등, 배, 무늬]
const FISH = {
  f1: ['버들붕어', 'pond', 10, 6, 14, 1, 30, 14, '버들잎처럼 날씬하다. 구우면 고소하다', ['fish', '#6a8a4a', '#e0e0a0', '#4a6a3a']], f2: ['은비늘 잉어', 'pond', 6, 25, 60, 2, 70, 44, '비늘에 별빛이 비친다', ['fish', '#8a9ab8', '#f0f4ff', '#c8d4ea']], f3: ['달빛 메기', 'pond', 2, 50, 110, 4, 160, 180, '보름밤에만 웃는다는 메기', ['cat', '#4a4a7a', '#d8d0a0', '#ffe08a']],
  f4: ['벨포트 고등어', 'sea', 10, 20, 40, 1, 50, 24, '항구 아침 식탁의 주인공', ['fish', '#2f6a9a', '#e8f0f4', '#1a3a5a']], f5: ['줄무늬 도미', 'sea', 6, 25, 65, 3, 100, 70, '잔칫날이면 값이 두 배로 뛴다', ['deep', '#d86a6a', '#ffe0d0', '#a03a4a']], f6: ['문어 선장', 'sea', 2, 40, 120, 4, 220, 240, '여덟 다리로 배를 몰았다는 소문이 있다', ['octo', '#c84a5a', '#f0a0a0', '#ffe0d0']],
  f7: ['얼음 빙어', 'ice', 10, 5, 12, 1, 40, 22, '속이 훤히 비친다', ['fish', '#8ac8e8', '#ffffff', '#c8f0ff']], f8: ['눈꽃 송어', 'ice', 6, 25, 55, 3, 120, 84, '비늘마다 눈꽃 무늬가 다르다', ['fish', '#a8b8d8', '#ffffff', '#e87a9a']], f9: ['서리 뱀장어', 'ice', 2, 60, 150, 4, 240, 270, '잡으면 손이 시리다', ['eel', '#5a7ab8', '#d0e8ff', '#a0d0ff']],
  f10: ['안개 가자미', 'mist', 10, 18, 40, 2, 70, 40, '두 눈이 한쪽에 몰려 있다', ['deep', '#8a8a70', '#d8d4b8', '#6a6a54']], f11: ['유리 해파리', 'mist', 6, 10, 35, 2, 60, 95, '먹으면 혀가 저릿하다', ['jelly', '#b8a0f0', '#e8e0ff', '#ffffff']], f12: ['이름표 물고기', 'mist', 2, 30, 80, 4, 260, 320, '지느러미에 누군가의 이름이 적혀 있다', ['deep', '#4a8a8a', '#f0e8c0', '#ffd75a']],
  f13: ['사막 복어', 'oasis', 10, 10, 25, 2, 80, 50, '놀라면 모래를 뿜는다', ['puff', '#c89a4a', '#fff0d0', '#8a5a2a']], f14: ['무지개 구피', 'oasis', 6, 4, 9, 3, 110, 120, '꼬리가 노을을 닮았다', ['fish', '#e8704a', '#ffe08a', '#7a5ad0']], f15: ['모래시계 장어', 'oasis', 2, 70, 160, 5, 300, 380, '뒤집으면 하루가 되돌아간다나', ['eel', '#d8b050', '#fff0c0', '#8a5a2a']],
  f16: ['별물고기', 'any', .6, 30, 99, 5, 400, 777, '여덟 번째 별이 뜬 뒤로 물속에도 별이 산다', ['star', '#ffd75a', '#fffbe0', '#ff9a4a']]
};
const WATERS = { solmir: 'pond', forest: 'pond', belport: 'sea', snow: 'ice', isle: 'mist', oasis: 'oasis' }, WATER_N = { pond: '솔미르의 연못과 숲', sea: '벨포트 부두', ice: '하일렌 설원의 얼음 구멍', mist: '안개섬 바닷가', oasis: '오아시스', any: '어디에서나, 아주 드물게' };
for (const k in FISH) { const [n, , , , , , hp, price, d] = FISH[k]; IT[k] = { n, t: 'use', hp, price, d: `${d} (HP ${hp} 회복)` }; }
IT.rod = { n: '낡은 낚싯대', t: 'k', d: '물가에서 물을 바라보고 「확인」을 누르면 낚시를 한다' };
IT.hook = { n: '은빛 낚싯바늘', t: 'c', spd: 3, hp: 20, price: 0, d: '물고기 여덟 종을 만난 증표' }; IT.scale = { n: '별물고기 비늘', t: 'c', def: 12, res: 16, hp: 90, spd: 4, price: 0, d: '모든 물고기를 만난 이에게 주는 증표' };
const kinds = () => Object.keys(G.fish || {}).length;

// ── 물고기 그림 ── 40×24 도트
const fishC = {};
function fishArt(id, dark) {
  const key = id + (dark ? 'd' : ''); if (fishC[key]) return fishC[key]; const [kind, A, B, C] = FISH[id][9], c = mkCanvas(42, 26), k = c.getContext('2d'), P_ = new Map(), set = (x, y, s) => { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < 41 && y < 25) P_.set(x + y * 42, s); };
  const oval = (cx, cy, rx, ry, f) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / (rx + .3)) ** 2 + (y / (ry + .3)) ** 2 <= 1) set(cx + x, cy + y, f(x / rx, y / ry, x, y)); };
  const tail = (x, y, n, col) => { for (let i = 0; i < n; i++) for (let q = -i; q <= i; q++) if (!(i > n - 3 && Math.abs(q) < i - n + 4)) set(x + i, y + q, (i + q) % 3 ? col : C); };
  const eye = (x, y) => { set(x, y, '#fff'); set(x + 1, y, '#fff'); set(x, y + 1, '#fff'); set(x, y, '#120a1e'); };
  const body = (u, v, x, y) => v > .35 ? B : v < -.45 ? C : (x + y * 2) % 5 === 0 ? C : A;
  if (kind === 'fish') { tail(30, 13, 7, A); for (let i = 0; i < 8; i++) for (let q = 0; q < 4 - Math.abs(i - 3) / 1.4; q++) set(16 + i, 6 - q + 1, C); oval(19, 13, 13, 6, body); for (let i = 0; i < 4; i++) set(18 + i, 14 + (i >> 1), C); eye(10, 11); }
  if (kind === 'deep') { tail(29, 13, 7, A); for (let i = 0; i < 16; i++) for (let q = 0; q < 3; q++) { set(12 + i, 4 - q + Math.abs(i - 8) / 3, C); set(13 + i * .9, 22 + q - Math.abs(i - 8) / 3, C); } oval(19, 13, 12, 9, (u, v, x, y) => v > .5 ? B : Math.floor((x + 12) / 3) % 3 === 0 ? C : A); eye(11, 10); }
  if (kind === 'cat') { tail(30, 13, 7, A); oval(18, 14, 14, 6, (u, v, x, y) => v > .4 ? B : (x * 3 + y * 5) % 11 === 0 ? C : A); for (let i = 0; i < 6; i++) { set(5 - i * .5, 15 + i, C); set(9 - i * .3, 17 + i * .9, C); } eye(8, 11); }
  if (kind === 'eel') { for (let i = 0; i < 34; i++) { const y = 13 + Math.sin(i / 4.6) * 5, r = i < 4 ? 2 + i / 3 : i > 26 ? (34 - i) / 3 : 3; for (let q = -r; q <= r; q++) set(4 + i, y + q, q > r * .4 ? B : i % 5 === 0 ? C : A); } eye(6, 12); }
  if (kind === 'octo') { for (let a = 0; a < 6; a++) for (let i = 0; i < 9; i++) for (let q = 0; q < 2; q++) set(9 + a * 4.4 + Math.sin(i / 2 + a) * 1.6 + q, 14 + i, i % 3 === 2 ? C : A); oval(20, 9, 10, 8, (u, v, x, y) => u < -.3 && v < -.3 ? B : A); eye(16, 10); eye(23, 10); for (let x = 12; x < 29; x++) { set(x, 3, '#2a2f66'); set(x, 2, x % 4 ? '#3a4490' : '#ffd75a'); } for (let x = 15; x < 26; x++) set(x, 1, '#2a2f66'); }
  if (kind === 'jelly') { for (let a = 0; a < 6; a++) for (let i = 0; i < 11; i++) set(12 + a * 3.4 + Math.sin(i / 1.8 + a) * 1.5, 13 + i, i % 2 ? A : C); oval(20, 9, 11, 7, (u, v) => v > .55 ? A : u < -.2 && v < -.2 ? C : B); eye(16, 9); eye(23, 9); }
  if (kind === 'puff') { tail(29, 13, 6, A); oval(19, 13, 11, 9, (u, v, x, y) => v > .15 ? B : (x * 3 + y) % 7 === 0 ? C : A); for (let a = 0; a < 14; a++) { const t = a / 14 * 6.28; set(19 + Math.cos(t) * 13, 13 + Math.sin(t) * 11, C); set(19 + Math.cos(t) * 12, 13 + Math.sin(t) * 10, C); } eye(11, 10); }
  if (kind === 'star') { tail(29, 13, 8, C); oval(18, 13, 12, 7, (u, v, x, y) => Math.abs(x) + Math.abs(y) < 5 && (x === 0 || y === 0 || Math.abs(x) + Math.abs(y) < 3) ? B : v > .5 ? B : v < -.5 ? C : A); for (let i = 0; i < 6; i++) for (let q = 0; q < 6 - i; q++) set(15 + i, 6 - q, C); eye(9, 11); }
  for (const p of [...P_.keys()]) for (const d of [1, -1, 42, -42]) if (!P_.has(p + d)) P_.set(p + d, '#120a1e'); for (const [p, s] of P_) { k.fillStyle = dark ? '#1a1638' : s; k.fillRect(p % 42, Math.floor(p / 42), 1, 1); } return fishC[key] = c;
}

// 필드의 물속을 오가는 물고기 그림자. 낚시할 수 있는 물이라는 표시다.
function fishShadows() {
  if (!WATERS[M.id]) return; if (!M.shoal) { const l = []; for (let y = 1; y < M.h; y++) for (let x = 1; x < M.w - 1; x++) if ([-1, 0, 1].every(d => M.at(x + d, y) === 'w') && M.at(x, y - 1) === 'w') l.push([x, y]); const R = seeded(M.w * 7 + l.length); M.shoal = l.filter(() => R() < Math.max(.045, 1 / l.length)).slice(0, 24); }
  g.fillStyle = 'rgba(12,20,60,.38)'; M.shoal.forEach(([x, y], i) => { const t = now / 1500 + i * 1.9, X = Math.round(x * T + 8 + Math.sin(t) * 12 - cam.x), Y = Math.round(y * T + 6 + Math.sin(t * .7) * 3 - cam.y), d = Math.cos(t) > 0 ? 1 : -1; if (X < -12 || X > W + 12 || Y < -8 || Y > H + 8) return; g.fillRect(X - 4, Y - 1, 8, 3); g.fillRect(X - 3, Y - 2, 6, 5); g.fillRect(X + (d > 0 ? -7 : 4), Y - 2, 3, 2); g.fillRect(X + (d > 0 ? -7 : 4), Y + 1, 3, 2); });
}

// ── 낚시 장면 ──
const SCENE = { pond: ['#3a5aa8', '#a8d0e0', '#2f6a34', '#4a8a48', '#2f6fae', '#1c3f78'], sea: ['#4a8ad0', '#f0e0b8', '#4a78a8', '#6a94bc', '#2f78b8', '#184878'], ice: ['#8aa8d0', '#e8f0fa', '#b8cce0', '#ffffff', '#4a90b8', '#1f4a78'], mist: ['#7a8a98', '#c8d0d0', '#8a9a9a', '#a4b0ae', '#4a7a8a', '#24485a'], oasis: ['#e09a5a', '#ffe0a0', '#c89a50', '#e0b868', '#2f98a0', '#17566a'] };
let sceneC = null, sceneK = '';
function fishScene(w, night) {
  const key = [w, night, W, H].join(); if (sceneK === key) return sceneC; sceneK = key; const c = mkCanvas(W, H), k = c.getContext('2d'), [a, b, far, near, w1, w2] = SCENE[w], hz = Math.round(H * .34), R = seeded(w.length * 97 + 5), gr = (y, h, p, q) => { const G_ = k.createLinearGradient(0, y, 0, y + h); G_.addColorStop(0, p); G_.addColorStop(1, q); k.fillStyle = G_; k.fillRect(0, y, W, h); };
  gr(0, hz, a, b); for (let i = 0; i < 5; i++) { const x = R() * W, y = 14 + R() * hz * .45, n = 14 + R() * 26; k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(Math.round(x), Math.round(y), Math.round(n), 3); k.fillRect(Math.round(x + 4), Math.round(y - 3), Math.round(n * .6), 3); }
  for (let x = 0; x < W; x += 2) { const y = hz - 12 - Math.sin(x / 31 + 1) * 6 - Math.sin(x / 13) * 3; k.fillStyle = far; k.fillRect(x, Math.round(y), 2, hz - y); } if (w === 'pond' || w === 'ice') for (let x = 3; x < W; x += 9) { const h = 13 + R() * 12, y = hz + 1; for (let i = 0; i < h; i++) { const q = Math.ceil(i / h * 5); k.fillStyle = w === 'ice' && i % 6 < 2 ? '#fff' : i % 5 ? near : far; if (w === 'ice' && i % 6 > 1) k.fillStyle = '#5a7a8a'; k.fillRect(x - q, Math.round(y - h + i), q * 2, 1); } }
  if (w === 'oasis') for (const x of [W * .2, W * .8, W * .9]) { k.fillStyle = '#7a5428'; k.fillRect(Math.round(x), hz - 26, 3, 27); k.fillStyle = '#3a8a4a'; for (const [p, q, l] of [[-12, -26, 13], [2, -26, 13], [-9, -30, 10], [3, -30, 10], [-3, -33, 9]]) k.fillRect(Math.round(x + p), hz + q, l, 3); }
  gr(hz, H - hz, w1, w2); k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(0, hz, W, 1);
  if (w === 'mist') for (let i = 0; i < 9; i++) { k.fillStyle = 'rgba(230,236,236,.22)'; k.fillRect(Math.round(R() * W - 30), Math.round(hz - 20 + R() * 60), 60 + Math.round(R() * 60), 7); }
  if (w === 'ice') { k.fillStyle = '#e4eef8'; k.fillRect(0, hz, W, 12); k.fillStyle = '#b8cce0'; k.fillRect(0, hz + 12, W, 3); }
  const dy = Math.round(H * .62); for (let i = 0; i < 5; i++) { k.fillStyle = w === 'ice' ? ['#ffffff', '#dce8f4'][i % 2] : ['#a87446', '#96653a'][i % 2]; k.fillRect(0, dy + i * 5, 64 - i, 5); k.fillStyle = 'rgba(30,14,10,.35)'; k.fillRect(0, dy + i * 5 + 4, 64 - i, 1); } k.fillStyle = w === 'ice' ? '#8aa8c8' : '#5a3a20'; k.fillRect(0, dy + 25, 59, 4); if (w !== 'ice') for (const x of [8, 48]) k.fillRect(x, dy + 28, 5, 26);
  if (night) { k.fillStyle = 'rgba(14,10,52,.55)'; k.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { k.fillStyle = i % 4 ? '#cfd8ff' : '#ffe9a0'; k.fillRect(Math.round(R() * W), Math.round(R() * hz * .7), 1, 1); } } return sceneC = c;
}
function fishRoll(w) { const l = Object.keys(FISH).filter(k => FISH[k][1] === w || FISH[k][1] === 'any' && F('end2')); let r = Math.random() * l.reduce((s, k) => s + FISH[k][2], 0); for (const k of l) if ((r -= FISH[k][2]) < 0) return k; return l[0]; }
// 줄 당기기 규칙. 힘(ten) 35~75가 초록 칸. 100이면 끊어지고, 거리(p) 100이면 낚고 0이면 놓친다.
const Reel = {
  make: pw => ({ pw, ten: 35, p: 32, thr: 0, next: rnd(2.2, 3.6), end: '' }),
  step(s, dt) { if (s.end) return; if (s.thr > 0) { s.thr -= dt; s.ten += (6 + s.pw * 1.5) * dt; } else { s.ten -= 27 * dt; if ((s.next -= dt) <= 0) { s.thr = rnd(.7, 1) + s.pw * .06; s.next = rnd(2.4, 4.2) - s.pw * .12; } } s.ten = Math.max(0, s.ten); s.p -= (s.ten < 20 ? 9 : 2 + s.pw * .4) * dt; Reel.check(s); },
  pull(s) { if (s.end) return; s.ten += s.thr > 0 ? 21 : 10; s.p += s.thr > 0 ? 1 : s.ten >= 35 && s.ten <= 75 ? 8 - s.pw * .6 : 3; Reel.check(s); },
  check(s) { if (s.ten >= 100) s.end = 'snap'; else if (s.p >= 100) s.end = 'win'; else if (s.p <= 0) s.end = 'away'; }
};
async function fishing(w) { // 한 번 던지기. 결과: 물고기 번호 또는 이유
  const id = fishRoll(w), pw = FISH[id][5], night = M.id === 'solmir' && !F('ch1'), C = fishScene(w, night); let st = 'cast', t = 0, last_ = now, bite = rnd(1.6, 4.4), nib = rnd(.6, 1.1), win = .95 - pw * .07, s = null, out = '', bob = 0;
  Snd.fx('swing');
  await new Promise(res => {
    const fin = r => { if (out) return; out = r; drop(l); res(); };
    const press = () => { if (st === 'cast') return; if (st === 'wait') return fin('early'); if (st === 'bite') { st = 'reel'; s = Reel.make(pw); t = 0; Snd.fx('splash'); return; } if (st === 'reel' && t > .15) { Reel.pull(s); Snd.fx('reel'); bob = 3; } };
    const l = push({
      fishing: () => ({ st, s, pw, id }),
      draw() {
        const dt = Math.min(.05, (now - last_) / 1000); last_ = now; t += dt; const hz = Math.round(H * .34), dy = Math.round(H * .62);
        if (st === 'cast' && t > .55) { st = 'wait'; t = 0; Snd.fx('splash'); } if (st === 'wait' && t > bite) { st = 'bite'; t = 0; Snd.fx('alert'); } if (st === 'bite' && t > win) return fin('late');
        if (st === 'reel') { const th = s.thr > 0; Reel.step(s, dt); if (!th && s.thr > 0) Snd.fx('splash'); if (s.end) return fin(s.end); }
        g.drawImage(C, 0, 0); for (let i = 0; i < 26; i++) { const y = hz + 16 + (i * 37) % (H - hz - 80), x = (i * 61 + Math.sin(now / 900 + i) * 8 + W) % W; g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(Math.round(x), y, 6 + i % 7, 1); }
        const far = W * .8, by0 = hz + 40, prog = st === 'reel' ? clamp(s.p / 100, 0, 1) : .2; let bx = st === 'cast' ? 84 + (far - 84) * Math.min(1, t / .55) : far - (far - 82) * clamp((prog - .2) / .8, 0, 1), by = by0 + (st === 'reel' ? (prog - .2) * 26 : 0);
        if (st === 'cast') by = by0 - Math.sin(Math.min(1, t / .55) * Math.PI) * 60; if (st === 'wait') { by += Math.sin(now / 320) * 1.4; const q = t % (nib + 1.3); if (q < .16 && t > .8 && t < bite - .5) by += 2; } if (st === 'bite') by += 7; const thr = st === 'reel' && s.thr > 0; if (thr) { bx += Math.sin(now / 38) * 5; by += Math.cos(now / 50) * 3; if (Math.random() < .4) spark(bx, by, 2, ['#fff', '#a8d8f0'], { v: 60, up: -40, g: 160 }); }
        if (st !== 'cast') { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; for (let i = 0; i < 2; i++) { const r = ((now / 900 + i / 2) % 1) * 15; g.globalAlpha = 1 - r / 15; g.beginPath(); g.ellipse(Math.round(bx), Math.round(by0 + (by - by0) * .3 + 5), r + 2, (r + 2) * .3, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
        if (st === 'bite' || st === 'reel') { g.globalAlpha = .45; g.drawImage(fishArt(id, 1), Math.round(bx - 16), Math.round(by + 6 + Math.sin(now / 200) * 2)); g.globalAlpha = 1; }
        const pullA = st === 'reel' ? 6 + s.ten / 9 : st === 'bite' ? 7 : 0, tx = 84 - pullA * .4 - bob, ty = dy - 52 + pullA; bob = Math.max(0, bob - dt * 14);
        drawSpr(g, 'rian', 36, dy + 7, 2, 0, { scale: 2, full: 1 }); g.strokeStyle = '#3a2010'; g.lineWidth = 3; g.beginPath(); g.moveTo(42, dy - 14); g.quadraticCurveTo(64, dy - 46, tx, ty); g.stroke(); g.strokeStyle = '#c89a5a'; g.lineWidth = 1.4; g.stroke();
        g.strokeStyle = thr || st === 'reel' && s.ten > 80 ? '#ff9a8a' : '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + bx) / 2, (ty + by) / 2 + (st === 'reel' ? 8 - s.ten / 12 : 16), bx, by); g.stroke();
        const X = Math.round(bx), Y = Math.round(by); g.fillStyle = '#120a1e'; g.fillRect(X - 3, Y - 5, 7, 9); g.fillStyle = '#e8504a'; g.fillRect(X - 2, Y - 4, 5, 4); g.fillStyle = '#fff'; g.fillRect(X - 2, Y, 5, 3);
        if (st === 'bite') { box(X - 11, Y - 34, 22, 23); txt('!', X, Y - 28, '#ff6a5a', { al: 'center', f: FB }); }
        const uy = H - 66; box(4, uy, W - 8, 62);
        if (st === 'reel') {
          const x = 58, w_ = W - 72, b = (yy, f) => { g.fillStyle = '#120a1e'; g.fillRect(x - 1, yy - 1, w_ + 2, 11); f(yy); }; txt('낚싯줄', 13, uy + 9, '#cfe0ff', { f: F9 }); b(uy + 10, yy => { for (const [p, q, c] of [[0, 20, '#4a6a9a'], [20, 35, '#6a8a6a'], [35, 75, '#4ac860'], [75, 88, '#e0a030'], [88, 100, '#d83a3a']]) { g.fillStyle = c; g.fillRect(x + w_ * p / 100, yy, w_ * (q - p) / 100 + .5, 9); } const m = Math.round(x + w_ * clamp(s.ten, 0, 100) / 100); g.fillStyle = '#120a1e'; g.fillRect(m - 3, yy - 3, 6, 15); g.fillStyle = '#fff'; g.fillRect(m - 2, yy - 2, 4, 13); });
          txt('거리', 13, uy + 25, '#cfe0ff', { f: F9 }); b(uy + 26, yy => { g.fillStyle = '#2a2560'; g.fillRect(x, yy, w_, 9); g.fillStyle = '#ffd75a'; g.fillRect(x, yy, w_ * clamp(s.p, 0, 100) / 100, 9); }); txt(thr ? '날뛴다! 누르지 말고 버티기!' : s.ten < 35 ? '확인을 톡톡 눌러 당기기!' : s.ten > 75 ? '줄이 끊어지겠다. 잠깐 쉬기!' : '좋아, 이대로!', W / 2, uy + 42, thr || s.ten > 75 ? '#ff9a8a' : '#fff3c8', { al: 'center' });
        } else { txt(st === 'bite' ? '지금! 확인을 눌러 낚아채기!' : '찌를 보며 기다리기…', W / 2, uy + 16, st === 'bite' ? '#ffb04a' : '#fff3c8', { al: 'center', f: st === 'bite' ? FB : F11 }); txt('느낌표가 뜨면 확인    취소: 그만두기', W / 2, uy + 36, '#a8b4e0', { al: 'center', f: F9 }); }
      }, key(k) { if (k === 'a') press(); else if (k === 'b' || k === 'menu') { Snd.fx('no'); fin('quit'); } }, tap: press
    });
  });
  if (out !== 'win') { if (out === 'snap') Snd.fx('no'); return out; } return id;
}
async function showCatch(id) {
  const f = FISH[id], cm = Math.round((f[3] + (f[4] - f[3]) * Math.random() ** 1.6) * 10) / 10, old = (G.fish ||= {})[id], first = !old, best = first || cm > old.b; G.fish[id] = { n: (old?.n || 0) + 1, b: best ? cm : old.b }; give(id); Snd.fx(first ? 'level' : 'chest');
  await panel(() => { dim(); const w = 196, h = 146, x = (W - w) / 2, y = Math.max(6, H * .4 - h / 2); box(x, y, w, h); g.fillStyle = '#17123a'; g.fillRect(x + 8, y + 26, w - 16, 62); g.globalAlpha = .4; g.drawImage(glow('#ffe08a'), W / 2 - 50, y + 7, 100, 100); g.globalAlpha = 1; g.drawImage(fishArt(id), W / 2 - 42, y + 31 + Math.round(Math.sin(now / 300) * 2), 84, 52); txt(first ? '새로운 물고기!' : best ? '최고 기록!' : '잡았다!', W / 2, y + 9, first || best ? '#ffb04a' : '#ffe08a', { al: 'center', f: FB }); txt(`${f[0]}  ${cm}cm`, W / 2, y + 94, '#fff', { al: 'center', f: FB }); wrap(f[8], w - 22, F9).slice(0, 2).forEach((s, i) => txt(s, W / 2, y + 112 + i * 12, '#cfe0ff', { al: 'center', f: F9 })); });
}
const BOTTLE = ['「물고기는 배가 고플 때보다 심심할 때 더 잘 문다. 나도 그렇다.」', '「이 편지를 읽는 사람에게. 오늘 하늘에 별이 몇 개인지 세어 줄래요?」', '「우물에게 끈질기게 말을 걸어 본 적 있는가. 세상이 평화로워지면 해 보게.」', '「바르도에게. 빵은 그렇게 까맣게 굽는 게 아닐세.」'];
async function fishSpot(w = WATERS[M.id]) {
  if (FAST) return; if (!has('rod')) return narr('물속에서 물고기 그림자가 어른거린다. 낚싯대가 있으면 좋을 텐데. 솔미르 연못가에 낚시꾼이 있었지.'); let again = false;
  for (; ;) {
    const r = await menu([{ t: again ? '한 번 더 던진다' : '낚시를 한다' }, { t: '물고기 도감', r: kinds() + '/16' }, { t: '그만둔다' }], { title: '낚시하기 좋은 물가다', w: 180 }); if (r === 1) { await fishBook(); continue; } if (r !== 0) return; again = true;
    const id = await fishing(w); if (id === 'quit') continue; if (!FISH[id]) { await notice({ early: '너무 일찍 당겼다. 물고기가 놀라 달아났다.', late: '한발 늦었다. 미끼만 먹고 가 버렸다.', snap: '팅! 줄이 끊어졌다. 빨간 칸까지 당기면 안 된다.', away: '물고기가 멀리 달아났다. 더 부지런히 당기자.' }[id]); continue; }
    if (Math.random() < .07) { if (Math.random() < .5) { await notice('어라, 낡은 장화가 올라왔다! 안에 무언가 들어 있다.'); await getGold(20); } else { await notice('편지가 든 유리병이 올라왔다!'); await narr(pick(BOTTLE)); } continue; }
    await showCatch(id); if (kinds() === 16 && !F('fishAll')) await notice('도감을 모두 채웠다! 솔미르의 낚시꾼에게 알려 주자.'); save('a');
  }
}
async function fishBook() {
  const l = Object.keys(FISH); await menu(l.map(k => { const q = (G.fish || {})[k]; return { t: q ? FISH[k][0] : '???', r: q ? `${q.b}cm` : '', c: q ? 0 : '#8a86a8' }; }), { title: `물고기 도감 ${kinds()}/16`, w: 190, y: 6, max: Math.floor((H - 134) / 17), under: () => { dim(); }, info: i => { const k = l[i], q = (G.fish || {})[k]; box(4, H - 88, W - 8, 84); g.fillStyle = '#17123a'; g.fillRect(10, H - 82, 50, 34); g.drawImage(fishArt(k, !q), 14, H - 78); if (!q) txt('?', 35, H - 72, '#8a86c8', { al: 'center', f: FB }); txt(q ? FISH[k][0] : '아직 만나지 못했다', 68, H - 80, '#ffe08a', { f: FB }); txt(q ? `${q.n}마리 · 최고 ${q.b}cm` : '사는 곳', 68, H - 63, '#cfe0ff', { f: F9 }); (q ? wrap(FISH[k][8], W - 28) : wrap(WATER_N[FISH[k][1]], W - 28)).slice(0, 2).forEach((s, n) => txt(s, 14, H - 43 + n * 15)); } });
}

{ const b = buildObjects; buildObjects = () => { b(); defObj('icehole', 18, 14, p => p.ell(9, 8, 8, 5, '#f4faff').ell(9, 9, 7, 4, '#8ab0d0').ell(9, 9, 6, 3, '#1c3f6a').ell(7, 9, 2, 1, '#3a78a8')); }; }

// ── 낚시꾼 두칠 ── 솔미르 연못가. 낚싯대를 주고, 도감이 차면 상을 준다.
const PRIZES = [[4, 'fish4', async () => { await getGold(150); await getItem('herb2', 2); }], [8, 'fish8', () => getItem('hook')], [16, 'fishAll', async () => { await getGold(3000); await getItem('scale'); }]];
async function anglerTalk() {
  const say_ = s => say('sailor', s, { n: '낚시꾼 두칠' });
  if (!F('rodT')) { G.F.rodT = 1; await say_('쉿! 물고기 놀라네. …자네, 낚시 좋아하나?'); await say_('별이 꺼지든 뜨든 물고기는 문다네. 이 낚싯대를 주지. 나는 하나면 충분하거든.'); await getItem('rod'); await say_('물을 바라보고 「확인」을 누르면 던질 수 있네. 느낌표가 뜨면 바로 낚아채고, 낚싯줄은 초록 칸에 두게.'); await say_('녀석이 날뛸 때는 당기지 말고 버티게. 도감을 채워 오면 상을 주지!'); return; }
  for (const [n, f, fn] of PRIZES) if (kinds() >= n && !F(f)) { G.F[f] = 1; await say_(n === 16 ? '열여섯 종을 전부! 자네가 이 세상 최고의 낚시꾼일세!' : `벌써 ${n}종이나! 약속한 상을 주지.`); await fn(); save('a'); return; }
  const nx = PRIZES.find(p => !F(p[1])); await say_(nx ? `지금까지 ${kinds()}종을 만났군. ${nx[0]}종이 되면 상을 주지. 물고기는 상점에 팔 수도, 먹을 수도 있네.` : '이제 내가 자네에게 배워야겠어. 하하!'); await say_(pick(['바다에는 바다 물고기, 얼음 밑에는 얼음 물고기가 산다네. 여러 물가에 가 보게.', '큰 놈일수록 자주 날뛰지. 그럴 땐 손을 떼는 게 이기는 걸세.', '찌가 살짝 움직이는 건 간만 보는 거라네. 느낌표가 뜰 때까지 참게.'])); if (!FAST) await fishBook();
}
wrapMap('solmir', m => { m.npc('sailor', 11, 14, anglerTalk, { fix: 1, dir: 1, n: '낚시꾼 두칠' }); });
wrapMap('snow', m => { m.obj('icehole', 18, 17, { act: () => fishSpot('ice') }); });
