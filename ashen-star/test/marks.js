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
    // 별등 이동: 다음 목적지(또는 그곳에 가장 가까운 별등)에 느낌표가 붙고, 줄을 옮기면 월드맵에서 그곳이 반짝인다
    const LG = { p2: 'hailen', yura2: 'belport', sail: 'belport', isleIn: 'isle', fog: 'isle', lgate: 'isle', owl: 'isle', ch4: 'belport', oasisIn: 'oasis', jam: 'oasis', hgate: 'oasis', djinn: 'oasis', ch5: 'temple', sky: 'temple', backIn: 'back', shadow: 'back', end2: null }, LK = { solmir: [12, 5], belport: [20, 14], hailen: [12, 13], temple: [12, 13] };
    const lamps = f => ({ ...LK, ...(ORDER.indexOf(f) >= ORDER.indexOf('isleIn') && { isle: [11, 28] }), ...(ORDER.indexOf(f) >= ORDER.indexOf('oasisIn') && { oasis: [14, 12] }), ...(ORDER.indexOf(f) >= ORDER.indexOf('backIn') && { back: [17, 26] }) });
    for (const f in LG) { at(ORDER.indexOf(f)); loadMap('solmir', 12, 9, 0); const l = Object.keys(lamps(f)).filter(k => k !== 'solmir'), r = lampGoal(l); if (r !== LG[f]) out.push(`별등 ${f}: ${r} (기대 ${LG[f]})`); if (r) { loadMap(r); const q = lampGoal(Object.keys(lamps(f)).filter(k => k !== r)); if (q) out.push(`별등 ${f}: 가장 가까운 ${r}에 있는데 ${q}에 느낌표`); } }
    at(ORDER.indexOf('sky')); loadMap('solmir', 12, 9, 0); G.lamps = lamps('sky'); FAST = false; const seen = [], mw = miniWorld, nap = ms => new Promise(r => setTimeout(r, ms)); miniWorld = (p, ...a) => { if (seen.at(-1) !== p) seen.push(p); mw(p, ...a); };
    busy = true; const tr = lampTravel(); await nap(100); key('down'); key('a'); await nap(150); const it = layers.at(-1).items; if (it.filter(i => i.mark).map(i => i.t).join() !== MAPS.temple.n) out.push('별등 메뉴 느낌표: ' + JSON.stringify(it)); for (let i = 1; i < it.length; i++) { key('down'); await nap(80); } if (seen.join() !== 'temple,belport,hailen,isle,oasis') out.push('반짝이는 곳: ' + seen); key('b'); await tr;
    // 2장이 끝나면 열린다(그 전과 하일렌 습격 중에는 회복만)
    const opens = async (f, map) => { layers.length = 0; push(Field); at(ORDER.indexOf(f)); G.lamps = {}; loadMap(map); FAST = false; const t = lampTravel(); await nap(100); const o = layers.length > 1; if (o) { key('down'); key('a'); await nap(120); const n = layers.at(-1).items.map(i => i.t); if (n.length !== (map === 'belport' ? 1 : 2) || !n.includes(MAPS.solmir.n)) out.push('이동 목록 ' + f + n); key('b'); } await t; FAST = true; return o; };
    for (const [f, m, v] of [['pio', 'belport', false], ['ch2', 'belport', true], ['ch2', 'hailen', true], ['yura', 'hailen', false], ['raid', 'hailen', true]]) if (await opens(f, m) !== v) out.push(`별등 이동 ${f}@${m}: ${v}여야 함`);
    return out;
  }); r.forEach(x => console.log(x)); console.log(r.length ? '실패' : '통과'); await b.close(); process.exit(r.length ? 1 : 0);
})();
