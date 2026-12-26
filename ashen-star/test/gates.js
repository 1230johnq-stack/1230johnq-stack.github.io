// 철문 시험: 문이 닫혀 있으면 문 너머로 갈 수 없고, 열리면 갈 수 있어야 한다. 열쇠와 장치는 문 앞쪽에 있어야 한다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
  const r = await p.evaluate(() => [['tower', 10, 25, 'tgate', [[10, 9], [10, 13]], [[4, 10, 1]]], ['mine', 15, 30, 'gate', [[15, 10], [15, 13]], [[3, 20, 1], [28, 20, 1], [7, 11, 1]]], ['temple', 14, 33, 'pgate', [[14, 8], [14, 1], [14, 18]], [[20, 25, 1], [12, 28, 1], [9, 25, 1], [12, 23, 1]]], ['isle', 11, 30, 'fog', [[33, 5]], [[34, 25, 1], [7, 8, 1], [35, 14, 1], [5, 6, 1]]], ['lib', 16, 34, 'lgate', [[16, 8], [16, 11]], [[4, 28, 1], [29, 28, 1], [30, 18, 1]]], ['back', 19, 38, 'mgate', [[19, 12], [19, 8]], [[5, 30, 1], [34, 30, 1], [5, 16, 1], [34, 16, 1]]]].map(([m, x, y, f, beyond, need]) => {
    const go = open => { newGame(); G.F.end = G.F.p2 = 1; if (open) G.F[f] = 1; loadMap(m, x, y, 3); return q => !!findPath(...q); }; let c = go(0); const leak = beyond.filter(c), miss = need.filter(q => !c(q)); c = go(1); const dead = beyond.filter(q => !c(q));
    return { m, ok: !leak.length && !miss.length && !dead.length, 돌아서통과: leak, 장치못감: miss, 열어도막힘: dead };
  }));
  // 모래시계탑: 해·달 문을 어떤 순서로 바꿔도 갇히지 않고, 톱니 셋에 모두 닿고, 톱니 문을 돌아갈 수 없어야 한다.
  r.push(await p.evaluate(() => {
    newGame(); const seen = new Set(), st = [[14, 32, 0]], back = {}, HG = [[12, 28], [7, 21], [22, 21]], M0 = [0, 1].map(s => { G.F.hg = s; loadMap('hgt', 14, 32, 3); return M; }); const id = (x, y, s) => `${x},${y},${s}`; seen.add(id(...st[0])); const near = (x, y, a, b) => Math.abs(x - a) + Math.abs(y - b) === 1;
    while (st.length) { const [x, y, s] = st.pop(), nx = DV.map(([a, b]) => [x + a, y + b, s]).filter(([a, b]) => M0[s].in(a, b) && !M0[s].solid(a, b)); if (HG.some(h => near(x, y, ...h))) nx.push([x, y, 1 - s]); for (const q of nx) { (back[id(...q)] ||= []).push(id(x, y, s)); if (!seen.has(id(...q))) { seen.add(id(...q)); st.push(q); } } }
    const home = new Set(), q = [id(14, 32, 0)]; home.add(q[0]); while (q.length) for (const k of back[q.pop()] || []) if (!home.has(k)) { home.add(k); q.push(k); } const all = [...seen].map(k => k.split(',').map(Number)), stuck = all.filter(a => !home.has(id(...a))), miss = [[5, 9], [25, 9], [26, 21], [2, 23], [27, 13], [8, 13], [12, 21]].filter(g => !all.some(a => near(a[0], a[1], ...g))), leak = all.filter(a => a[1] < 14 && a[0] > 10 && a[0] < 19);
    return { m: 'hgt', ok: !stuck.length && !miss.length && !leak.length, 갇힘: stuck.slice(0, 3), 장치못감: miss, 돌아서통과: leak.slice(0, 3) };
  })); r.forEach(x => console.log(x.ok ? '통과' : '실패', JSON.stringify(x))); await b.close(); process.exit(r.every(x => x.ok) ? 0 : 1);
})();
