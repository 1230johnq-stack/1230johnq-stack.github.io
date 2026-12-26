'use strict';
// 별그늘 사당 여섯 곳: 지역마다 하나씩 있는 퍼즐 방. 풀면 상자가 나타난다. M.push(밀기), M.onStep(밟기), M.under·M.over(덧그리기)를 쓴다.
Object.assign(IT, {
  leafpin: { n: '숲지기의 머리핀', t: 'c', price: 0, spd: 2, hp: 15, d: '첫째 별지기의 머리핀' }, prism: { n: '빛 조각 목걸이', t: 'c', price: 0, atk: 4, mag: 5, d: '빛을 꺾던 거울의 조각' }, icebell: { n: '얼음 방울', t: 'c', price: 0, res: 9, hp: 30, d: '흔들면 눈 오는 소리가 난다' },
  flute: { n: '소라 피리', t: 'c', price: 0, mag: 9, spd: 4, d: '네 종의 가락이 들어 있다' }, sunpin: { n: '해달 브로치', t: 'c', price: 0, atk: 9, def: 6, d: '한쪽은 해, 한쪽은 달' }, onlamp: { n: '작은 등잔', t: 'c', price: 0, hp: 50, atk: 9, mag: 9, def: 7, res: 7, d: '가장 어린 별지기가 쓰던 등잔' }
});
{
  const b = buildObjects; buildObjects = () => {
    b(); const S = tone('#8f9ab8');
    defObj('shrine', 28, 32, p => p.rect(3, 9, 22, 22, S[1]).rect(3, 9, 3, 22, S[2]).rect(22, 9, 3, 22, S[0]).poly([[14, 0], [27, 9], [1, 9]], S[1]).poly([[14, 0], [27, 9], [14, 9]], S[0]).rect(8, 14, 12, 17, '#0d0a24').ell(14, 14, 6, 4, '#0d0a24').rect(13, 3, 2, 5, '#ffe08a').rect(11, 5, 6, 1, '#ffe08a').rect(13, 17, 2, 6, '#7ac0ff').rect(11, 19, 6, 2, '#7ac0ff').rect(6, 30, 16, 1, S[2]), { solid: false, light: [14, 20, 40, '#8ac8ff'] });
    defObj('stone', 16, 18, p => p.ell(8, 9.5, 7, 7, tone('#8c96b4')).rect(7, 5, 2, 8, '#ffe08a').rect(4, 8, 8, 2, '#ffe08a'));
    defObj('plate', 16, 16, p => p.rect(2, 2, 12, 12, '#3a3464').rect(3, 3, 10, 10, '#5a5290').rect(7, 4, 2, 8, '#b8a8f0').rect(4, 7, 8, 2, '#b8a8f0'), { solid: false, raw: 1 });
    const mir = f => p => { p.rect(3, 12, 10, 4, '#6d6872').rect(4, 11, 8, 1, '#9a94a4'); const X = x => f ? 15 - x : x; p.line(X(3), 12, X(12), 1, '#c9923c', 4).line(X(4), 11, X(12), 2, '#d8f4ff', 2); }; defObj('mirA', 16, 18, mir(0)); defObj('mirB', 16, 18, mir(1));
    defObj('emit', 16, 20, p => p.rect(3, 8, 10, 11, S[1]).rect(3, 8, 2, 11, S[2]).ell(8, 8, 6, 6, tone('#e8b84a')).ell(10, 8, 3, 3, '#fffbe0'), { light: [10, 8, 26, '#ffe08a'] });
    defObj('sbell', 18, 24, p => p.rect(2, 2, 2, 21, '#7a5230').rect(14, 2, 2, 21, '#7a5230').rect(1, 1, 16, 3, '#a87446').ell(9, 11, 4.5, 5.5, tone('#e0b040')).rect(4, 14, 10, 2, '#f4d070').rect(8, 16, 2, 2, '#8a5a20'));
    defObj('lever', 14, 20, p => p.rect(3, 13, 8, 6, S[1]).line(7, 13, 11, 4, '#a87446', 2).ell(11, 3, 2.5, 2.5, '#e0485a'));
    defObj('tileOff', 16, 16, p => p.rect(1, 1, 14, 14, '#2c2560').rect(2, 2, 12, 12, '#3c3480'), { solid: false, raw: 1 }); defObj('tileOn', 16, 16, p => p.rect(1, 1, 14, 14, '#c9923c').rect(2, 2, 12, 12, '#ffe08a').rect(7, 4, 2, 8, '#fff').rect(4, 7, 8, 2, '#fff'), { solid: false, raw: 1 });
    defObj('goal', 16, 16, p => p.ell(8, 8, 7, 7, '#c9923c').ell(8, 8, 6, 6, '#ffe08a').rect(7, 3, 2, 10, '#fff').rect(3, 7, 10, 2, '#fff'), { solid: false, raw: 1, light: [8, 8, 30, '#ffe08a'] });
  };
}
// [이름, 놓인 지도, 문 x, y, 비석 글, 방법, 상]
const SHRINES = [
  ['숲의 사당', 'forest', 22, 25, '첫째 별지기는 무거운 것을 말없이 옮겼다. 막내는 그 뒤를 졸졸 따라다녔다.', '별이 새겨진 돌 세 개를 밀어 빛나는 판 위에 올리자. 돌은 밀 수만 있다.', 'leafpin'],
  ['거울의 사당', 'canyon', 22, 18, '둘째 별지기는 빛이 꺾여도 사라지지 않는다고 했다. 막내는 거울마다 얼굴을 비춰 보았다.', '거울을 조사하면 방향이 바뀐다. 빛이 수정 두 개를 모두 지나게 하자.', 'prism'],
  ['얼음의 사당', 'snow', 25, 10, '셋째 별지기는 미끄러져도 웃었다. 막내는 백 번 넘어지고 백한 번째에 별에 닿았다.', '얼음 위에서는 무언가에 부딪힐 때까지 미끄러진다. 금빛 별 위에 멈춰 보자.', 'icebell'],
  ['종소리 사당', 'isle', 14, 9, '넷째 별지기는 밤마다 종을 쳤다. 막내가 졸지 않도록. 아니, 졸아도 된다고.', '가운데 악보대를 조사하면 가락이 들린다. 같은 순서로 종을 울리자.', 'flute'],
  ['해달의 사당', 'dune', 24, 10, '다섯째 별지기가 말했다. 등을 하나 켜면 옆의 등도 흔들린다고. 막내는 전부 켜고 싶어 했다.', '화로를 조사하면 그 화로와 상하좌우 이웃이 함께 바뀐다. 아홉 개를 모두 켜자.', 'sunpin'],
  ['막내의 사당', 'back', 35, 28, '마지막 방에는 비석의 이름이 긁혀 있다. 「___는 오늘도 여덟 언덕을 혼자 한 바퀴 돌았다.」', '한 번 밟은 칸은 다시 밟을 수 없다. 모든 칸에 불을 켜자.', 'onlamp']
];
const shrineN = () => SHRINES.filter((_, i) => F('sz' + (i + 1))).length;
SHRINES.forEach(([n, map, x, y], i) => wrapMap(map, m => { clear(m, x, y); clear(m, x, y + 1); m.obj('shrine', x, y, { shr: i + 1 }); m.warp(x, y, 1, 1, 'sz' + (i + 1)); }));
// 글자 지도: # 벽, D 나가는 문, B 되돌리는 손잡이, L 비석, C 상자가 나올 자리. 나머지 글자는 방마다 따로 쓴다.
function shrineRoom(i, rows, theme, tile, put) {
  const h = rows.length, w = rows[0].length, [n, , , , stone, how, prize] = SHRINES[i - 1], k = 'sz' + i;
  MAPS[k] = { n, size: [w, h, 'W', theme], music: 'title', tint: 'rgba(16,14,54,.34)', fx: 'fly', arena: 'temple', build(m) {
    const at = {}; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '#') m.fill(x, y, 1, 1, tile); (at[c] ||= []).push([x, y]); }));
    const done = !!F(k), [cx, cy] = at.C[0], chest = () => m.chest(k, cx, cy, prize); if (done) chest();
    m.warp(...at.D[0], 1, 1, 'back'); m.obj('lect', ...at.L[0], { act: async () => { await narr(stone); await narr(how); } });
    if (at.B && !done) m.obj('lever', ...at.B[0], { act: async () => { if (F(k)) return; Snd.fx('door'); loadMap(k, P.x, P.y, P.dir); if (!FAST) toast('처음 모습으로 돌아왔다'); } });
    m.win = async () => { if (F(k)) return; G.F[k] = 1; Snd.fx('lamp'); shakeT = .3; chest(); if (!FAST) spark(cx * T + 8 - cam.x, cy * T - cam.y, 40, ['#ffe98a', '#fff', '#8ac8ff'], { v: 70, l: 1.2 }); await notice(`${n}의 수수께끼를 풀었다! 상자가 나타났다. (사당 ${shrineN()}/6)`); save('a'); };
    put(m, at, done);
  } };
  HOME_OF[k] = SHRINES[i - 1][1];
}
// 1 돌 밀기
shrineRoom(1, ['###########', '#....L....#', '#.o##..xo.#', '#.ox#.x...#', '#..#.#..#.#', '#.........#', '#.......B.#', '#.C.......#', '#####D#####'], 'tower', 't', (m, at, done) => {
  at.x.forEach(q => m.obj('plate', ...q)); const st = (done ? at.x : at.o).map(q => m.obj('stone', ...q));
  m.push = (x, y, d) => { const k = st.findIndex(o => o.x === x && o.y === y), X = x + DV[d][0], Y = y + DV[d][1]; if (k < 0 || done || F('sz1') || m.blocked(X, Y) || m.warps.some(w => inR(w, X, Y))) { if (k >= 0) Snd.fx('no'); return; } const o = st[k]; run(async () => { m.rm(o); const q = st[k] = m.obj('stone', X, Y); Snd.fx('swing'); await anim(170, p => { q.dx = -DV[d][0] * (1 - p); q.dy = -DV[d][1] * (1 - p); }); if (at.x.some(a => a[0] === X && a[1] === Y)) Snd.fx('light'); if (st.every(s => at.x.some(a => a[0] === s.x && a[1] === s.y))) await m.win(); }); };
});
// 2 거울
const MIRRORS = [[6, 4], [3, 4], [6, 1], [1, 0], [3, 0], [1, 2]], MIR0 = 39;
shrineRoom(2, ['############', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..C....L..#', '######D#####'], 'canyon', 't', (m, at, done) => {
  let st = done ? 9 : MIR0; const crs = [[3, 2], [7, 2]].map(([x, y]) => [x + 2, y + 1]), ms = MIRRORS.map(([x, y]) => [x + 2, y + 1]), ob = [], co = []; m.obj('emit', 1, 2);
  const trace = () => { let x = 2, y = 2, dx = 1, dy = 0, c = 0; const pts = [[1, 2]], hit = new Set(); while (m.in(x, y) && m.at(x, y) !== 'W' && c++ < 90) { const i = ms.findIndex(q => q[0] === x && q[1] === y); if (i >= 0) { pts.push([x, y]); [dx, dy] = st >> i & 1 ? [-dy, -dx] : [dy, dx]; } const k = crs.findIndex(q => q[0] === x && q[1] === y); if (k >= 0) hit.add(k); x += dx; y += dy; } pts.push([x - dx * .5, y - dy * .5]); return [pts, hit]; };
  let beam = trace(); const show = () => { beam = trace(); crs.forEach((q, i) => { if (co[i]) m.rm(co[i]); co[i] = m.obj(beam[1].has(i) ? 'crystal' : 'crystalOff', ...q, { act: () => narr('빛을 기다리는 수정이다.') }); }); };
  const put = i => { if (ob[i]) m.rm(ob[i]); ob[i] = m.obj(st >> i & 1 ? 'mirA' : 'mirB', ...ms[i], { act: async () => { if (F('sz2')) return; st ^= 1 << i; Snd.fx('door'); put(i); show(); if (beam[1].size === 2) await m.win(); else if (beam[1].size) Snd.fx('light'); } }); }; ms.forEach((_, i) => put(i)); show();
  m.over = () => { const q = ([x, y]) => [x * T + 8 - cam.x, y * T + 5 - cam.y]; for (const [w, c, a] of [[6, '#ffd75a', .25 + Math.sin(now / 200) * .06], [2, '#fffbe0', .95]]) { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); beam[0].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...q(p))); g.stroke(); } g.globalAlpha = 1; };
});
// 3 얼음
shrineRoom(3, ['###########', '#.........#', '#..G.R....#', '#.R......R#', '#.....R...#', '#R....R.R.#', '#....R....#', '#......R..#', '#........R#', '#####.#####', '#.L......C#', '#.........#', '#####D#####'], 'snow', 't', (m, at, done) => {
  m.fill(1, 1, 9, 8, 'i'); at.R.forEach(q => m.obj('rockS', ...q)); const [gx, gy] = at.G[0]; m.fill(gx, gy, 1, 1, 't'); m.obj('goal', gx, gy);
  m.onStep = (x, y) => { if (x === gx && y === gy && !F('sz3')) { run(async () => { await m.win(); if (!FAST) await fade(1, 250); loadMap('sz3', 5, 10, 0); await fade(0, 250); }); return true; } if (m.at(x, y) === 'i') { route = null; if (step(P.dir)) { if (!FAST && P.t < 1) Snd.fx('step'); return true; } } };
});
// 4 종
shrineRoom(4, ['###########', '#.........#', '#.1.....2.#', '#.........#', '#....S....#', '#.........#', '#.3.....4.#', '#.........#', '#.L.....C.#', '#####D#####'], 'tower', 't', (m, at, done) => {
  const bells = [1, 2, 3, 4].map(k => at[k][0]), hot = [0, 0, 0, 0], ring = k => { hot[k] = now; Snd.fx('bell' + k); }; let rd = 0, seq = null, i = 0; m.bells = { seq: () => seq, i: () => i, at: bells };
  const tune = async () => { while (!seq || seq.length < 3 + rd) (seq ||= []).push(Math.floor(Math.random() * 4)); i = 0; await wait(300); for (const k of seq) { ring(k); await wait(560); } if (!FAST) toast('따라서 종을 울리자'); };
  m.obj('sign', ...at.S[0], { act: async () => { if (F('sz4')) return narr('네 종이 고요히 빛난다.'); await narr(`가락이 흘러나온다. 잘 듣고 기억하자. (${rd + 1}/3)`); await tune(); } });
  bells.forEach((q, k) => m.obj('sbell', ...q, { act: async () => { ring(k); if (F('sz4') || !seq) return; if (seq[i] !== k) { i = 0; Snd.fx('no'); await narr('가락이 흐트러졌다. 한 번 더 들어 보자.'); return tune(); } if (++i < seq.length) return; if (++rd === 3) return m.win(); Snd.fx('light'); await wait(500); await narr(`맞았다! 가락이 조금 길어진다. (${rd + 1}/3)`); await tune(); } }));
  m.over = () => bells.forEach(([x, y], k) => { const a = 1 - (now - hot[k]) / 480; if (!hot[k] || a <= 0) return; g.globalAlpha = a; g.drawImage(glow(['#ff8a8a', '#8ac8ff', '#a8f08a', '#ffe08a'][k]), x * T + 8 - 30 - cam.x, y * T - 34 - cam.y, 60, 60); g.globalAlpha = 1; });
});
// 5 화로 아홉
shrineRoom(5, ['###########', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.L..B..C.#', '#.........#', '#####D#####'], 'sand', 'h', (m, at, done) => {
  const q = [...Array(9)].map((_, i) => [3 + i % 3 * 2, 2 + Math.floor(i / 3) * 2]), on = Array(9).fill(true), ob = [], flip = i => [i, i % 3 && i - 1, i % 3 < 2 && i + 1, i > 2 && i - 3, i < 6 && i + 3].filter((k, n) => !n || k || k === 0 && [1, 3].includes(i)).filter(k => k !== false).filter((k, n, a) => a.indexOf(k) === n);
  const put = i => { if (ob[i]) m.rm(ob[i]); ob[i] = m.obj(on[i] ? 'torch' : 'torchOff', ...q[i], { act: async () => { if (F('sz5')) return; press(i); Snd.fx('fire'); if (on.every(Boolean)) await m.win(); } }); }, press = i => flip(i).forEach(k => { on[k] = !on[k]; put(k); }); on.forEach((_, i) => put(i)); if (!done) [0, 2, 4, 7].forEach(press); m.fires = q;
});
// 6 한붓그리기
shrineRoom(6, ['########', '#******#', '#***##*#', '#*#****#', '#***#**#', '#******#', '###.####', '#.L..C.#', '#......#', '####D###'], 'void', 'z', (m, at, done) => {
  const lit = new Map(), all = at['*']; const set = (x, y, on) => { m.rm(lit.get(x + ',' + y)); lit.set(x + ',' + y, m.obj(on ? 'tileOn' : 'tileOff', x, y)); }; all.forEach(([x, y]) => lit.set(x + ',' + y, m.obj(done ? 'tileOn' : 'tileOff', x, y))); let n = 0, last = null; if (done) return;
  m.onStep = (x, y) => { const o = lit.get(x + ',' + y); if (F('sz6')) return; if (last) m.sol[m.i(...last)] = 1; if (!o) return; set(x, y, 1); m.sol[m.i(3, 6)] = 1; last = [x, y]; n++; route = null; Snd.fx('coin'); if (n === all.length) { run(async () => { await m.win(); await fade(1, 250); loadMap('sz6', 3, 7, 0); await fade(0, 250); }); return true; } if (DV.every(([a, b]) => m.blocked(x + a, y + b))) { run(async () => { Snd.fx('no'); if (!FAST) toast('갈 곳이 없다. 다시 해 보자'); await wait(500); await fade(1, 200); loadMap('sz6', 3, 7, 3); await fade(0, 200); }); return true; } };
});
