// 전투에서 졌을 때와 스킬 성장: node test/defeat.js [그림 폴더]
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? '통과' : '실패', n); };
  for (const [w, h] of [[393, 852], [320, 568]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => { bad++; console.log('실패', e.stack); });
    await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
    const shot = n => out && p.screenshot({ path: `${out}/${n}_${w}.png` }), key = async k => { await p.keyboard.press(k); await p.waitForTimeout(150); };
    // 화면이 실제로 보이는지: 게임 화면 가운데에 배경보다 밝은 점이 있어야 한다
    const lit = () => p.evaluate(() => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 300) n++; return n > 200; });
    const lose = () => p.evaluate(() => { layers.length = 0; busy = false; newGame(); push(Field); for (const k of ['intro', 'start', 'sera']) G.F[k] = 1; opt.m = opt.s = 0; opt.auto = 1; opt.spd = 2; G.party = [newHero('rian', 1, {})]; loadMap('solmir', 12, 9, 0); save(); G.gold = 777; loadMap('forest', 18, 20, 0); G.party[0].hp = 9; run(() => battle(['wolf', 'wolf', 'wolf'], 'grass', { lvl: 20 })); });
    const over = async () => { await p.waitForFunction(() => !B && fadeA === 0 && top_() !== Field, null, { timeout: 30000 }); await p.waitForTimeout(150); };
    await lose(); await over(); ok('GAME OVER 화면이 보임', await lit()); await shot('over'); await key('z'); ok('메뉴가 보임', await lit() && await p.evaluate(() => !B)); await shot('overmenu');
    await key('z'); await p.waitForTimeout(700); ok('저장한 곳에서 이어짐', await p.evaluate(() => !B && G.map === 'solmir' && G.gold !== 777 && top_() === Field && !busy && fadeA === 0 && G.party[0].hp > 9));
    await lose(); await over(); await key('z'); await key('ArrowDown'); await key('z'); await p.waitForFunction(() => B && fadeA === 0, null, { timeout: 8000 }); ok('골랐을 때만 다시 싸움', true); await over(); await key('z'); await key('ArrowDown'); await key('ArrowDown'); await key('z'); await p.waitForTimeout(400); ok('타이틀로', await p.evaluate(() => !B && layers[0] !== Field && fadeA === 0));
    if (w === 393) {
      const r = await p.evaluate(async () => {
        const o = []; newGame(); const h = newHero('rian', 1, {}); for (const [lv, n] of [[1, 1], [8, 2], [15, 3], [22, 4], [29, 5], [50, 5]]) { h.lv = lv; if (skRank(h, 'starcut') !== n) o.push(lv); }
        for (const k in HERO) { const q = HERO[k].sk; for (const [, s] of q) for (let n = 2; n < 6; n++) { const a = skAt(s, n), z = skAt(s, n - 1); if (a.p && a.p <= z.p || a.mp !== z.mp) o.push(s + n); } }
        FAST = true; layers.length = 0; push(Field); loadMap('solmir', 12, 9, 0); G.party = [newHero('rian', 12, {}), newHero('sera', 12, {})]; G.party[0].hp = 10; G.party[1].mp = 0; G.inv = { herb: 9 }; await tidy(); if (G.party[0].hp < stat(G.party[0]).max * .6 || G.inv.herb >= 9) o.push('약'); opt.mp = 0; G.party[0].hp = 10; await tidy(); if (G.party[0].hp !== 10) o.push('끔'); opt.mp = 1; FAST = false; return o;
      }); ok('스킬 성장과 전투 뒤 회복 ' + r, !r.length);
      await p.evaluate(() => { layers.length = 0; push(Field); opt.auto = 0; G.party = ['rian', 'sera', 'dorn', 'pio'].map(h => newHero(h, 32, {})); loadMap('solmir', 12, 9, 0); G.F.q_rian = 2; mainMenu(); }); await key('ArrowDown'); await key('ArrowDown'); await key('z'); await key('z'); await shot('skills');
      await p.evaluate(() => { layers.length = 1; busy = false; opt.auto = 1; for (const h of G.party) { h.lv = 14; h.exp = needExp(14) - 1; h.hp = stat(h).max; } run(() => battle(['slime'], 'grass')); });
      await p.waitForFunction(() => B && !alive(1).length && top_().draw !== drawBattle, null, { timeout: 30000 }); await key('z'); ok('스킬 성장 알림', await p.evaluate(() => G.party[0].lv === 15 && skRank(G.party[0], 'starcut') === 3 && skRank(G.party[0], 'dash') === 2)); await shot('grow'); 
    } await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
