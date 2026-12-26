// 저장 시험: 메뉴를 열거나 앱을 벗어나면 자동 저장되고, 이야기마다 칸이 따로라서 새 이야기가 하던 이야기를 덮지 않는다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1.2 }); let bad = 0; p.on('pageerror', e => { bad++; console.log(e.stack); }); const ok = (n, v) => { if (!v) bad++; console.log(v ? '통과' : '실패', n); };
  const ready = () => p.waitForFunction(() => layers.length > 0), k = async (...l) => { for (const c of l) { await p.keyboard.press(c); await p.waitForTimeout(250); } }, at = () => p.evaluate(() => { const d = peek('a'); return d && [d.map, d.x, d.y] + ''; });
  const shot = n => process.env.SHOT && p.locator('#bez').screenshot({ path: process.env.SHOT + n + '.png' });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await ready();
  const put = (x, y) => p.evaluate(([x, y]) => { layers.length = 0; newGame(); G.F.intro = G.F.start = 1; push(Field); loadMap('solmir', x, y, 0); M.npcs = []; busy = false; }, [x, y]);
  await put(12, 12); await k('c'); ok('메뉴를 열면 저장', await at() === 'solmir,12,12');
  await k('x'); await put(12, 14); await p.evaluate(() => dispatchEvent(new Event('pagehide'))); ok('앱을 벗어나면 저장', await at() === 'solmir,12,14');
  await put(12, 13); await p.evaluate(() => { busy = true; dispatchEvent(new Event('pagehide')); }); ok('대화 중에는 저장하지 않음', await at() === 'solmir,12,14');
  await p.evaluate(() => { busy = false; }); await put(12, 15); await k('c', 'ArrowUp', 'z', 'z'); await p.waitForTimeout(300); ok('처음으로 → 저장하고 제목 화면', await at() === 'solmir,12,15' && await p.evaluate(() => layers[0] !== Field));
  await p.reload(); await ready(); await k('z'); await p.waitForTimeout(600); ok('이어하기 한 번에 시작', await p.evaluate(() => layers[0] === Field && P.x === 12 && P.y === 15));
  // 새 이야기를 시작해도 하던 이야기는 그대로 남고, 둘 다 골라서 이어 할 수 있다
  await p.reload(); await ready(); const old = await p.evaluate(() => store.get(SK_('a'))); await k('ArrowDown', 'z'); await p.waitForFunction(() => top_()?.intro === 0); await k('x'); await p.waitForFunction(() => layers[0] === Field && G.map === 'home'); await p.waitForTimeout(700);
  ok('새 이야기는 빈칸에', await p.evaluate(() => G.slot === 1)); await p.evaluate(() => { layers.length = 1; busy = false; G.F.start = 1; run(() => goMap('solmir', 12, 10, 0)); }); await p.waitForTimeout(800); ok('하던 이야기는 그대로', await p.evaluate(o => store.get(SK_('a')) === o && peek(1).map === 'solmir', old));
  await p.reload(); await ready(); await k('z'); await shot('v1'); ok('최근 이야기가 먼저', await p.evaluate(() => stories().map(s => s.slot) + '' === '1,a')); await k('ArrowDown', 'z'); await p.waitForTimeout(600); ok('예전 이야기 이어하기', await p.evaluate(() => layers[0] === Field && G.slot === 'a' && P.x === 12 && P.y === 15)); await k('c'); ok('자기 칸에만 저장', await p.evaluate(() => peek(1).y === 10 && peek('a').when > peek(1).when));
  // 칸이 가득 차면 지울 것을 묻고, 취소하면 아무것도 바뀌지 않는다
  await p.evaluate(() => { for (const s of [2, 3, 4, 5]) store.set(SK_(s), JSON.stringify({ ...G, slot: s, when: s })); }); const all = () => p.evaluate(() => SLOTS.map(s => store.get(SK_(s))) + ''), was = await all(); await p.reload(); await ready(); await k('ArrowDown', 'z'); await shot('v2'); await k('z'); await shot('v3'); await k('z'); await p.waitForTimeout(200); ok('가득 찼을 때 취소하면 그대로', await all() === was && await p.evaluate(() => layers[0] !== Field));
  await p.evaluate(() => localStorage.removeItem(SK_(5))); await p.reload(); await ready(); const n = await p.evaluate(() => CHAPTERS.length); let good = 0;
  for (let i = 0; i < n; i++) { await p.reload(); await ready(); await p.evaluate(() => { localStorage.removeItem(SK_(5)); delete mem[SK_(5)]; }); await k('ArrowUp', 'z'); if (!i) await shot('v4'); for (let q = 0; q < i; q++) await p.keyboard.press('ArrowDown'); await k('z'); await p.waitForTimeout(600); good += await p.evaluate(i => layers[0] === Field && G.slot === 5 && peek(5).map === CHAPTERS[i][1].map && !M.blocked(P.x, P.y) && G.party.length === CHAPTERS[i][1].party.length && goalText().length > 5, i); await shot('w' + i); } ok('장 고르기 ' + good + '/' + n, good === n);
  await p.evaluate(() => { for (const id in MAPS) { if (id === 'stower') { G.tseed = 3; G.tf = 1; } loadMap(id); areaArt(); worldFog(200, 280); } }); ok('모든 지도 그리기', !bad);
  // 「세계」의 안개가 진행을 가로막는 거짓말을 하지 않는지: 다음 목적지는 항상 갈 수 있는 곳
  ok('다음 목적지는 안개 밖', await p.evaluate(() => { newGame(); for (const f of 'intro start sera bardo ch1 dorn golem ch2 yura raid hark end p2 yura2 sail fog owl ch4 jam djinn ch5 sky end2'.split(' ')) { G.F[f] = 1; const g = goalPlace(); if (g && OPENS[g] && !G.F[OPENS[g]]) return false; } return true; }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
