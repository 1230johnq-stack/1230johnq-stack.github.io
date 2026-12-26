// 인물 시험: 이야기 단계마다 모든 지도를 만들어, 함께 다니는 동료가 마을에 또 있거나 한 사람이 두 곳에 있지 않은지 확인한다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
  const r = await p.evaluate(() => {
    const out = new Set(), ONE = { marta: 'marta', elder: 'elder', bardo: 'bardo', baker: 'bardo', yura: 'yura', belkas: 'belkas', hark: 'hark', harkf: 'hark', jamila: 'jamila', sora: 'sora', owl: 'owl', djinn: 'djinn', noa: 'noa' }; newGame(); G.tseed = 3; G.tf = 1;
    const look = st => { const at = {}; for (const id in MAPS) { if (id === 'stower') continue; loadMap(id); for (const n of M.npcs) { // 제단은 3장에야 갈 수 있다
        if (G.party.some(h => h.id === n.s)) out.add(`동료가 또 있음: ${n.s} @${id} (${st}부터)`.replace(/ \(.*/, '')); const k = n.n === '토리' ? 'tori' : ONE[n.s]; if (k && !(id === 'altar' && !G.F.raid)) (at[k] ||= new Set()).add(id); } } for (const k in at) if (at[k].size > 1) out.add(`두 곳에 있음: ${k} @${[...at[k]]}`); };
    look('처음'); const J = { sera: 'sera', dorn: 'dorn', pio: 'pio' }; for (const f of 'intro start sera bardo tgate ch1 purse dorn tori gate golem pio ch2 yura raid pgate hark end p2 yura2 sail isleIn soraT fog lgate owl ch4 jam hgate djinn ch5 sky mgate shadow end2 bread medal'.split(' ')) { G.F[f] = 1; if (J[f]) G.party.push(newHero(J[f], 5)); look(f); }
    return [...out];
  }); r.forEach(x => console.log(x)); console.log(r.length ? '실패' : '통과'); await b.close(); process.exit(r.length ? 1 : 0);
})();
