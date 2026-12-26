// 저장 시험: 메뉴를 열거나 앱을 벗어나면 자동 저장되고, 새 이야기는 확인 뒤에만 기록을 바꾸며, 예전 1~3번 기록도 불러와진다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log(e.stack); }); const ok = (n, v) => { if (!v) bad++; console.log(v ? '통과' : '실패', n); };
  const ready = () => p.waitForFunction(() => layers.length > 0), k = async (...l) => { for (const c of l) { await p.keyboard.press(c); await p.waitForTimeout(250); } }, at = () => p.evaluate(() => { const d = peek('a'); return d && [d.map, d.x, d.y] + ''; });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await ready();
  const put = (x, y) => p.evaluate(([x, y]) => { layers.length = 0; newGame(); G.F.intro = G.F.start = 1; push(Field); loadMap('solmir', x, y, 0); M.npcs = []; busy = false; }, [x, y]);
  await put(12, 12); await k('c'); ok('메뉴를 열면 저장', await at() === 'solmir,12,12');
  await k('x'); await put(12, 14); await p.evaluate(() => dispatchEvent(new Event('pagehide'))); ok('앱을 벗어나면 저장', await at() === 'solmir,12,14');
  await put(12, 13); await p.evaluate(() => { busy = true; dispatchEvent(new Event('pagehide')); }); ok('대화 중에는 저장하지 않음', await at() === 'solmir,12,14');
  await p.evaluate(() => { busy = false; }); await put(12, 15); await k('c', 'ArrowUp', 'z', 'z'); await p.waitForTimeout(300); ok('처음으로 → 저장하고 제목 화면', await at() === 'solmir,12,15' && await p.evaluate(() => layers[0] !== Field));
  await k('ArrowDown', 'z', 'z'); ok('새 이야기 취소 → 기록 유지', await at() === 'solmir,12,15' && await p.evaluate(() => layers[0] !== Field));
  await p.reload(); await ready(); await k('z'); await p.waitForTimeout(600); ok('이어하기 한 번에 시작', await p.evaluate(() => layers[0] === Field && P.x === 12 && P.y === 15));
  await p.evaluate(() => { G.x = 11; G.y = 9; store.set(SK_(2), JSON.stringify(G)); }); await p.reload(); await ready(); await k('z', 'ArrowDown', 'ArrowDown', 'z'); await p.waitForTimeout(600); ok('예전 2번 기록 불러오기', await p.evaluate(() => layers[0] === Field && P.x === 11 && P.y === 9));
  await p.evaluate(() => { for (const id in MAPS) { if (id === 'stower') { G.tseed = 3; G.tf = 1; } loadMap(id); areaArt(); worldFog(200, 280); } }); ok('모든 지도 그리기', !bad);
  // 「세계」의 안개가 진행을 가로막는 거짓말을 하지 않는지: 다음 목적지는 항상 갈 수 있는 곳
  ok('다음 목적지는 안개 밖', await p.evaluate(() => { newGame(); for (const f of 'intro start sera bardo ch1 dorn golem ch2 yura raid hark end p2 yura2 sail fog owl ch4 jam djinn ch5 sky end2'.split(' ')) { G.F[f] = 1; const g = goalPlace(); if (g && OPENS[g] && !G.F[OPENS[g]]) return false; } return true; }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
