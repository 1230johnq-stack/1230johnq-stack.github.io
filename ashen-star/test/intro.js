// 여는 이야기 시험: 새 이야기를 고르면 여섯 장면이 차례로 나오고 리안의 집에서 시작한다. 취소를 누르면 건너뛴다. 글이 화면을 넘지 않는다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? '통과' : '실패', n); };
  await Promise.all([[393, 852, 0], [320, 568, 0], [852, 393, 1]].map(async ([w, h, skip]) => {
    const n = w + 'x' + h, p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.2 }); p.on('pageerror', e => { bad++; console.log(e.stack); }); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0); await p.keyboard.press('z'); await p.waitForFunction(() => top_()?.intro === 0);
    ok(n + ' 글 길이', await p.evaluate(() => INTRO.every(([, s]) => wrap(s, W - 34).length <= 6 && H - Math.max(4, wrap(s, W - 34).length) * 17 - 66 > 90)));
    for (let i = 0; i < 6; i++) { await p.waitForFunction(i => top_()?.intro === i, i, { timeout: 5000 }); await p.waitForTimeout(i ? 3600 : 2600); if (process.env.SHOT) await p.locator('#bez').screenshot({ path: `${process.env.SHOT}i${w}_${i}.png` }); await p.keyboard.press(skip ? 'x' : 'z'); if (skip) break; }
    await p.waitForFunction(() => layers[0] === Field && G.map === 'home', null, { timeout: 5000 }).catch(() => { }); ok(n + (skip ? ' 건너뛰기' : ' 여섯 장면 뒤 시작'), await p.evaluate(() => layers[0] === Field && G.map === 'home')); await p.close();
  })); await b.close(); process.exit(bad ? 1 : 0);
})();
