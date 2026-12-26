// 물건 아이콘 시험: 모든 물건에 그림이 있고, 서로 똑같은 그림이 없는지
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
  const r = await p.evaluate(() => { const seen = {}, same = []; for (const k in ITEMPIC) { const u = ITEMPIC[k].toDataURL(); if (seen[u]) same.push(IT[seen[u]].n + '=' + IT[k].n); seen[u] = k; } return { n: Object.keys(IT).length, none: Object.keys(IT).filter(k => !ITEMPIC[k]).map(k => IT[k].n), same }; });
  const ok = !r.none.length && !r.same.length; console.log(ok ? '통과' : '실패', JSON.stringify(r)); await b.close(); process.exit(ok ? 0 : 1);
})();
