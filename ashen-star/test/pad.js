// 조작 단추 시험: 화면 크기마다 단추가 화면 안에 있고 겹치지 않으며, 터치로 누르고 미끄러뜨리는 동작이 된다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? '통과' : '실패', n); };
  await Promise.all([[393, 852], [375, 667], [320, 568], [360, 640], [430, 932], [852, 393], [667, 375], [820, 1180]].map(async ([w, h]) => {
    const n = w + 'x' + h, p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); p.on('pageerror', e => { bad++; console.log(e.stack); }); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
    ok(n + ' 배치', await p.evaluate(async () => {
      await Promise.all(padArt.map(i => i.decode())); if (padArt.length !== 12) return false; const R = s => document.querySelector(s).getBoundingClientRect(), P = R('#pad'), pr = P.width / 2 + -parseFloat(getComputedStyle(pad, '::before').top), pc = [P.x + P.width / 2, P.y + P.height / 2], cs = ['#ab .a', '#ab .b'].map(R).map(r => [r.x + r.width / 2, r.y + r.width / 2, r.width / 2]), m = R('#mn');
      const rd = ([x, y, r], q) => Math.hypot(x - Math.max(q.left, Math.min(x, q.right)), y - Math.max(q.top, Math.min(y, q.bottom))) >= r - 2, cc = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) >= a[2] + b[2] - 2, all = [[...pc, pr], ...cs]; const inside = all.every(([x, y, r]) => x - r >= -1 && x + r <= innerWidth + 1 && y - r >= -1 && y + r <= innerHeight + 1) && m.right <= innerWidth && m.bottom <= innerHeight; return inside && cc(all[0], all[1]) && cc(all[0], all[2]) && cc(all[1], all[2]) && all.every(c => rd(c, m));
    }));
    await p.evaluate(() => { layers.length = 0; newGame(); G.F.intro = G.F.start = 1; push(Field); loadMap('solmir', 12, 12, 0); M.npcs = []; busy = false; });
    const c = await p.context().newCDPSession(p), at = await p.evaluate(() => { const r = pad.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), T = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await T('touchStart', at[0], at[1] + 50); await p.waitForTimeout(350); const d1 = await p.evaluate(() => [pad.dataset.d, P.y > 12, getComputedStyle(pad, '::before').backgroundImage.replace(/"/g, '') === document.documentElement.style.getPropertyValue('--pad-down').replace(/"/g, '')]); await T('touchMove', at[0], at[1] - 50); await p.waitForTimeout(100); const d2 = await p.evaluate(() => pad.dataset.d); await T('touchEnd'); await p.waitForTimeout(250);
    ok(n + ' 누르고 미끄러뜨리기', d1 + '' === 'down,true,true' && d2 === 'up' && await p.evaluate(() => !pad.dataset.d && !held.size));
    const tap = async s => { const q = await p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s); await T('touchStart', ...q); const on = await p.evaluate(s => document.querySelector(s).classList.contains('on'), s); await T('touchEnd'); await p.waitForTimeout(250); return on; };
    const m = await tap('#mn'), open = await p.evaluate(() => layers.length); const x = await tap('#ab .b'), shut = await p.evaluate(() => layers.length); await tap('#mn'); const a = await tap('#ab .a'); ok(n + ' 메뉴·취소·확인', m && x && a && open === 2 && shut === 1 && await p.evaluate(() => layers.length) > 1); await p.close();
  })); await b.close(); process.exit(bad ? 1 : 0);
})();
