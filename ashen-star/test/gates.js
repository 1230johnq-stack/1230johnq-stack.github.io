// 철문 시험: 문이 닫혀 있으면 문 너머로 갈 수 없고, 열리면 갈 수 있어야 한다. 열쇠와 장치는 문 앞쪽에 있어야 한다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
  const r = await p.evaluate(() => [['tower', 10, 25, 'tgate', [[10, 9], [10, 13]], [[4, 10, 1]]], ['mine', 15, 30, 'gate', [[15, 10], [15, 13]], [[3, 20, 1], [28, 20, 1], [7, 11, 1]]], ['temple', 14, 33, 'pgate', [[14, 8], [14, 1], [14, 18]], [[20, 25, 1], [12, 28, 1], [9, 25, 1], [12, 23, 1]]]].map(([m, x, y, f, beyond, need]) => {
    const go = open => { newGame(); if (open) G.F[f] = 1; loadMap(m, x, y, 3); return q => !!findPath(...q); }; let c = go(0); const leak = beyond.filter(c), miss = need.filter(q => !c(q)); c = go(1); const dead = beyond.filter(q => !c(q));
    return { m, ok: !leak.length && !miss.length && !dead.length, 돌아서통과: leak, 장치못감: miss, 열어도막힘: dead };
  })); r.forEach(x => console.log(x.ok ? '통과' : '실패', JSON.stringify(x))); await b.close(); process.exit(r.every(x => x.ok) ? 0 : 1);
})();
