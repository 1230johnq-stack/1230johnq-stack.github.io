// 연출 시험: 모든 이야기 장면을 실제 화면·실제 속도로 재생하며 확인 단추를 누른다.
const { chromium } = require('playwright'), path = require('path');
const J = [['ch1Start', 'solmir', 13, 7, 1], ['meetSera', 'forest', 8, 14, 1], ['bossBardo', 'tower', 10, 9, 2], ['stolenPurse', 'belport', 17, 5, 2], ['meetDorn', 'belport', 14, 10, 2], ['bossGolem', 'mine', 15, 10, 3], ['yuraTruth', 'yura', 5, 4, 4], ['raid', 'hailen', 16, 11, 4], ['bossHark', 'temple', 14, 8, 4], ['finale', 'altar', 8, 9, 4]];
(async () => {
  const b = await chromium.launch(); let bad = 0; const q = J.slice();
  await Promise.all([1, 2, 3, 4].map(async () => { for (let j; j = q.shift();) {
    const p = await b.newPage({ viewport: { width: 320, height: 568 } }), errs = []; p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
    await p.evaluate(([f, m, x, y, n]) => { layers.length = 0; tweens.length = 0; newGame(); G.F.intro = 1; if (f !== 'ch1Start') G.F.start = 1; G.party = ['rian', 'sera', 'dorn', 'pio'].slice(0, n).map(i => newHero(i, 26, { w: { rian: 'sw5', sera: 'st4', dorn: 'hm3', pio: 'bw3' }[i], a: 'ar5' })); push(Field); if (f === 'raid') G.F.yura = 1; loadMap(m, x, y, 3); opt.auto = 1; opt.spd = 4; opt.m = opt.s = 0; const s = window[f]; window.fin = 0; run(async () => { await s(); fin = 1; }); setInterval(() => { if (top_() !== Field && !(B && top_().draw === drawBattle)) key('a'); }, 40); }, j);
    const t = Date.now(); const ok = await p.waitForFunction(() => window.fin && !busy, null, { timeout: 75000 }).then(() => 1, () => 0); console.log(ok && !errs.length ? '통과' : '실패', j[0], ((Date.now() - t) / 1000).toFixed(0) + '초', errs[0] || ''); if (!ok || errs.length) { bad++; console.log(await p.evaluate(() => `${G.map} 층 ${layers.length} B ${!!B} ${B && B.round}`)); } await p.close();
  } })); await b.close(); process.exit(bad ? 1 : 0);
})();
