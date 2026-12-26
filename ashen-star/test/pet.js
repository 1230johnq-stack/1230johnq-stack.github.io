// 말랑이: 따라오기, 키우기, 물어 오기, 저절로 써지는 일지, 바르도의 장사: node test/pet.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 393, height: 852 } }); let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? '통과' : '실패', n); };
  p.on('pageerror', e => { bad++; console.log('실패', e.stack); }); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
  const base = f => p.evaluate(f => { layers.length = 0; tweens.length = 0; busy = false; fadeA = 0; newGame(); push(Field); opt.m = opt.s = 0; for (const k of f) G.F[k] = 1; G.party = ['rian', 'sera'].map(h => newHero(h, 9, {})); loadMap('belport', 17, 8, 0); }, f);
  await base(['intro', 'start']); ok('만나기 전에는 메뉴와 물어 오기가 없음', await p.evaluate(() => { for (let i = 0; i < 5; i++) step(i % 2 ? 1 : 2); return !petOn() && !G.pet; }));
  await base(['intro', 'start', 'sera', 'bardo', 'ch1']);
  ok('두 칸 뒤를 따라옴', await p.evaluate(() => { for (let i = 0; i < 5; i++) step(1); return pet.x === P.x + 2 && pet.y === P.y; }));
  ok('물건을 물어 옴', await p.evaluate(() => { const v = G.gold + Object.values(G.inv).reduce((a, c) => a + c, 0); petD().w = 1; step(1); return G.gold + Object.values(G.inv).reduce((a, c) => a + c, 0) > v && petD().w > 50; }));
  ok('먹이로 친해지고 모자가 열리며 저장됨', await p.evaluate(async () => { G.pet.a = 10; const t = setInterval(() => key('a'), 30); await petGain(12); clearInterval(t); G.pet.h = 1; petFace(); save('a'); const d = peek('a'); return petLv() === 1 && petSpr() === 'malang1' && d.pet.a === 22 && d.pet.h === 1; }));
  ok('일지는 숫자가 넘어가기 전에 닫히지 않음', await p.evaluate(async () => { const t0 = performance.now(), t = setInterval(() => key('a'), 30); await logPage('불을 켰다.', 5, 7); clearInterval(t); return performance.now() - t0 > 1000; }));
  ok('바르도가 벨포트와 하일렌에서 장사함', await p.evaluate(() => { const at = m => { loadMap(m, m === 'belport' ? 17 : 3, m === 'belport' ? 8 : 11, 0); return M.npcs.filter(n => n.s === 'baker').length; }; const a = at('belport'); G.F.ch2 = 1; const c = at('hailen'); G.F.p2 = 1; return a === 1 && c === 1 && at('belport') === 1 && at('hailen') === 0; }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
