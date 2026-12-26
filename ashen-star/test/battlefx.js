// 전투 곡 바뀜, 스킬 외치기, 영향권 표시: node test/battlefx.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 393, height: 852 } }); let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? '통과' : '실패', n); };
  p.on('pageerror', e => { bad++; console.log('실패', e.stack); }); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0); await p.keyboard.press('Shift');
  ok('곡마다 길이가 맞음', await p.evaluate(() => Object.keys(Snd.TUNES).every(n => { const q = Snd.load(n), l = q.q.mel.split(' ').reduce((s, m) => s + +m.split('.')[1], 0); return l === q.len && Object.values(q.ev).every(e => e[0] > 40) && (!q.q.rock || ['dr', 'gt', 'bs'].every(k => q.q[k].length === 16)); })));
  const start = (ids, o, f) => p.evaluate(([ids, o, f]) => { layers.length = 0; B = null; busy = false; tweens.length = 0; fadeA = 0; newGame(); push(Field); opt.spd = 2; G.party = ['rian', 'sera', 'dorn', 'pio'].map(h => newHero(h, 33, {})); for (const k of f) G.F[k] = 1; loadMap('solmir', 12, 9, 0); window.__p = playerTurn; playerTurn = aiTurn = () => new Promise(() => { }); battle(ids, 'temple', o); return Snd.cur; }, [ids, o, f]);
  for (const [ids, o, f, t] of [[['wolf'], {}, [], 'battle'], [['wisp'], {}, ['p2'], 'battle2'], [['golem'], { boss: 1 }, [], 'boss'], [['void2'], { boss: 1 }, ['p2'], 'final']]) ok(`${ids[0]} 전투 곡 ${t}`, await start(ids, o, f) === t);
  await start(['ashman', 'ashman'], {}, []); await p.waitForTimeout(900);
  const r = await p.evaluate(async () => {
    const out = [], nap = ms => new Promise(r => setTimeout(r, ms)), e = B.u.filter(u => u.side); e.forEach((u, i) => { u.x = u.px = 5; u.y = u.py = 3 + i; u.hp = u.max = 9999; });
    for (const [i, k, n] of [[1, 'starrain', 5], [2, 'quake', 0], [0, 'starcut', 1], [3, 'comets', 5], [1, 'nebula', BW * BH]]) {
      const u = B.u[i]; u.x = u.px = 4; u.y = u.py = 3; u.mp = 99; const s = skOf(u.h, k), t = act(u, s, { x: 5, y: 3 }); await nap(120); if (!B.shout || B.shout.s !== SK[k].n + '!') out.push(k + ' 외침 ' + B.shout?.s); if (!B.aim || n && B.aim.S.size !== n) out.push(k + ' 칸 ' + B.aim?.S.size);
      const hit = targets(u, s, { x: 5, y: 3 }); if (hit.some(q => !B.aim.S.has(q.x + q.y * BW))) out.push(k + ' 맞는데 표시 안 됨'); await t; if (B.shout || B.aim) out.push(k + ' 안 사라짐'); u.x = u.px = 0; u.y = u.py = i; }
    const u = B.u[0], t = act(u, BASIC(u), { x: 5, y: 3 }); if (B.shout) out.push('기본 공격에 외침'); await t; return out;
  }); ok('외침과 영향권 ' + r.join(', '), !r.length);
  await b.close(); process.exit(bad ? 1 : 0);
})();
