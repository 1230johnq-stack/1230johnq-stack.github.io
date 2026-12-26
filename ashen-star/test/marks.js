// 느낌표 시험: 이야기 단계마다 느낌표가 맞는 사람에게만 뜨고, 그 사람과 이야기하면 실제로 진행되는지 확인한다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0); await p.addScriptTag({ path: path.resolve(__dirname, 'bot.js') });
  const r = await p.evaluate(async () => {
    FAST = true; const { go, idle } = makeBot(), out = [], ORDER = 'intro start sera bardo ch1 purse dorn golem gate pio belkas ch2 yura raid hark pgate end p2 yura2 sail isleIn fog lgate owl ch4 oasisIn jam hgate djinn ch5 sky backIn mgate shadow end2'.split(' ');
    // [여기까지 진행된 상태, 느낌표가 떠야 할 '인물@지도', 이야기 뒤에 켜질 표시]
    const WANT = { intro: ['elder@solmir', 'start'], purse: ['dorn@belport', 'dorn'], ch1: ['dorn@belport', 'dorn'], ch2: ['yura@yura', 'yura'], end: ['elder@solmir', 'p2'], p2: ['yura@yura', 'yura2'], yura2: ['haein@belport', 'sail'], sail: ['haein@belport', null], owl: ['haein@isle', 'ch4'], ch4: ['haein@belport,haein@isle,jamila@ojam', null], oasisIn: ['jamila@ojam', 'jam'], djinn: ['jamila@ojam', 'ch5'], ch5: ['noa@altar', 'sky'], sky: ['noa@altar', null] };
    const at = i => { layers.length = 0; newGame(); push(Field); for (const f of ORDER.slice(0, i + 1)) G.F[f] = 1; G.party = ['rian', 'sera', 'dorn', 'pio'].slice(0, i < 2 ? 1 : i < 6 ? 2 : i < 9 ? 3 : 4).map(h => newHero(h, 20)); G.inv.namebook = G.inv.tsand = 1; G.tseed = 3; G.tf = 1; };
    for (let i = 0; i < ORDER.length; i++) {
      const f = ORDER[i], seen = []; at(i); for (const m of Object.keys(MAPS)) { loadMap(m); for (const n of M.npcs) if (mustTalk(n)) seen.push(n.s + '@' + m); } const [w, flag] = WANT[f] || ['', null]; if (seen.sort().join() !== w) out.push(`${f}: ${seen} (기대 ${w})`);
      if (flag) { const [s, m] = w.split('@'); at(i); loadMap(m); await idle(); const n = npc(s); try { const [x, y] = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(d => [n.x + d[0], n.y + d[1]]).find(q => !M.blocked(...q)); P.x = x; P.y = y; P.dir = dirTo(P, n); interact(n.x, n.y); await idle(); } catch (e) { out.push(f + ' ' + e.message); } if (!F(flag)) out.push(`${f}: ${w}와 이야기해도 ${flag} 안 켜짐`); }
    }
    return out;
  }); r.forEach(x => console.log(x)); console.log(r.length ? '실패' : '통과'); await b.close(); process.exit(r.length ? 1 : 0);
})();
