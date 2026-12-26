// 겹침 시험: 화면 크기 네 가지로 모든 메뉴와 전투 화면을 돌며 글자끼리 겹치거나 상자·화면 밖으로 나가는 곳을 찾는다. (이야기 장면은 scenes.js 가 같은 감시기로 본다)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), all = {};
  await Promise.all([[320, 568], [375, 667], [393, 852], [430, 932]].flatMap(z => [[...z, 0], [...z, 1]]).map(async ([width, height, part]) => { // 메뉴와 전투를 나눠 동시에
    const p = await b.newPage({ viewport: { width, height } }); p.on('pageerror', e => { all['오류 ' + e.stack.slice(0, 300)] = ''; }); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0); await p.addScriptTag({ path: path.resolve(__dirname, 'watch.js') });
    const r = await p.evaluate(async part => {
      const fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), nap = ms => new Promise(r => setTimeout(r, ms)); opt.m = opt.s = 0;
      const base = (lv, late) => { layers.length = 0; tweens.length = 0; B = null; busy = false; fadeA = 0; newGame(); G.F.intro = G.F.start = 1; if (late) for (const f of 'sera bardo tgate ch1 purse dorn gate golem pio ch2 yura raid pgate hark end p2 yura2 sail isleIn fog lgate owl ch4 oasisIn jam hgate djinn ch5 sky backIn mgate shadow end2 bread'.split(' ')) G.F[f] = 1; const W_ = late ? ['sw9', 'st7', 'hm6', 'bw6'] : ['sw1', 'st1', 'hm1', 'bw1'], A = late ? ['ar7', 'rb7', 'ar7', 'lt7'] : ['ar1', 'rb2', 'ar1', 'ar1']; G.party = ['rian', 'sera', 'dorn', 'pio'].map((h, i) => newHero(h, lv, { w: W_[i], a: A[i], c: late ? 'scholar' : null })); G.gold = late ? 99999 : 40; G.time = 359999; push(Field); loadMap('solmir', 12, 9, 0); };
      const kill = () => { layers.length = 1; busy = false; fadeA = 0; }, items = () => layers.at(-1)?.items;
      // 메뉴를 열고 모든 줄을 지나가며, 깊이만큼 각 줄의 아래 메뉴에도 들어간다
      const crawl = async (name, fn, way = []) => { WHERE = name + (way.length ? '>' + way.join('>') : ''); kill(); fn(); await nap(30); for (const w of way) { for (let i = 0; i < 12 && !items(); i++) { key('a'); await fr(); } for (let i = 0; i < w; i++) key('down'); key('a'); await nap(30); await fr(); } await fr(); const it = items(); if (!it) return 0; for (let i = 0; i < Math.min(it.length, 60); i++) { await fr(); key('down'); } return it.length; };
      if (!part) for (const [lv, late] of [[3, 0], [50, 1]]) {
        base(lv, late); if (late) for (const k in IT) give(k, 99); G.dex = {}; G.fish = {}; G.bits = {}; G.diary = {}; if (late) { for (const k in EN) G.dex[k] = 999; for (const k in FISH) G.fish[k] = { n: 9, b: 123.4 }; for (const m in BITS) BITS[m].forEach((_, i) => G.bits[m + i] = 1); DIARY.forEach((_, i) => G.diary[i] = 1); for (let i = 1; i < 7; i++) G.F['sz' + i] = 1; for (const k in PRIZE) for (const q of PRIZE[k]) G.F[q[1]] = 1; G.lamps = { solmir: [12, 5], belport: [20, 14], hailen: [12, 13], temple: [12, 13], isle: [11, 28], ojam: [4, 5], back: [19, 30] }; }
        await crawl('메뉴', mainMenu); await crawl('지도', mapMenu); await crawl('지도 2', () => mapMenu(1)); await crawl('도구', itemMenu); await crawl('설정', optMenu); await crawl('물고기 도감', fishBook); await crawl('수배', huntBoard); await crawl('별등', lampTravel); await crawl('몬스터 도감', dexMenu);
        for (let h = 0; h < 4; h++) { await crawl('스킬', skillMenu, [h]); await crawl('상태', statMenu, [h]); await crawl('장비', equipMenu, [h]); for (let k = 0; k < 3; k++) await crawl('장비', equipMenu, [h, k]); }
        await crawl('수집', collectMenu); for (let i = 0; i < 5; i++) await crawl('수집', collectMenu, [i]); for (let i = 0; i < 12; i++) await crawl('일기', () => readPage(i));
        const stock = [['merchant', ['herb', 'anti', 'dew', 'sw2', 'st2', 'ar2', 'rb2']], ['smith', ['sw3', 'st3', 'hm2', 'bw2', 'ar3', 'lt3', 'rb3']], ['smith', ['sw4', 'st4', 'hm3', 'bw3', 'ar4', 'lt4', 'rb4', 'belt', 'lens']], ['baker', ['bread', 'herb3', 'dew2']], ['smith', ['sw6', 'st5', 'hm4', 'bw4', 'ar6', 'lt6', 'rb6']], ['smith', ['sw7', 'st6', 'hm5', 'bw5', 'ar7', 'lt7', 'rb7']]];
        for (const s of stock) { const n = await crawl('상점 사기', () => shop(...s), [0]); if (G.gold > 999) for (let i = 0; i < s[1].length; i++) { await crawl('상점 확인', () => shop(...s), [0, i]); if (s === stock[5]) await crawl('바로 착용', () => shop(...s), [0, i, 0]); } } await crawl('상점 팔기', () => shop(...stock[0]), [1]); if (late) for (let i = 0; i < 24; i += 3) await crawl('판매 확인', () => shop(...stock[0]), [1, i]);
        for (const k in IT) { WHERE = '획득'; kill(); getItem(k, 12); await fr(); }
      }
      // 저장 칸, 처음 화면 메뉴
      base(50, 1); for (const s of SLOTS) { G.slot = s; save(); } await crawl('저장 칸', () => pickSlot(() => {}));
      if (!part) return OVER;
      // 전투: 모든 적의 이름과 체력 칸, 상태 표시, 겹쳐 뜨는 글자
      for (const lv of [3, 50]) { base(lv, lv > 9); battle(['slime', 'slime'], 'grass'); await nap(1500); for (const id in EN) { WHERE = '전투 적 ' + id; B.u = B.u.filter(u => !u.side); const f = foe(id, 6, 3); f.hp = f.max; B.u.push(f); B.sel = { x: 6, y: 3 }; await fr(); }
        for (const [x, y] of [[0, 0], [3, 3], [8, 0], [8, 6]]) for (const boss of [0, 1]) for (const set of [['9999', 'CRITICAL!'], ['CRITICAL!', '9999', '중독'], ['+180', 'MP +35'], ['999', '999', '999', '999', 'BACK!']]) { WHERE = `전투 글자 ${x},${y} ${set}`; const f = foe(boss ? 'king' : 'slime', x, y), e = foe('slime', x + (x ? -1 : 1), y); B.u = [...B.u.filter(u => !u.side), f, e]; B.fx = []; for (const s of set) { pop(f, s, '#fff'); if (set.length > 3) await fr(); } pop(e, '공격 UP', '#fff'); for (let i = 0; i < 6; i++) await nap(50); }
        for (const [hi] of [[0]]) { WHERE = '전투 예상'; const u = B.u[0], f = foe('djinn', u.x + 1, u.y); B.u = [...B.u.filter(q => !q.side), f]; for (const k of ['guard', 'poison', 'stun', 'atkUp', 'defUp']) f.st[k] = 3; B.sel = { x: f.x, y: f.y }; for (const [, sk] of HERO[u.s].sk) { B.hi = { u, s: SK[sk], range: [], col: '#fff' }; await fr(); } B.hi = null; } }
      // 진짜 전투를 자동으로 몇 판
      const real = async (ids, o) => { base(30, 1); opt.auto = 1; opt.spd = 4; WHERE = '자동 전투 ' + ids; let end = 0; battle(ids, 'grass', o).then(() => end = 1); for (let i = 0; i < 400 && !end; i++) { await nap(30); if (top_() && top_().draw !== drawBattle && top_() !== Field) key('a'); } }; await real(['slime', 'wolf', 'mush']); await real(['owl', 'book', 'book'], { boss: 1 }); await real(['sh_rian', 'sh_pio', 'sh_sera', 'sh_dorn'], { boss: 1 });
      return OVER;
    }, part); for (const k in r) (all[k] ||= []).push(r[k]); await p.close();
  })); await b.close(); const l = Object.entries(all); for (const [k, v] of l) console.log('실패', k, '\n     ', Array.isArray(v) ? v[0] : ''); console.log(l.length ? `${l.length}곳` : '통과 겹치거나 벗어난 글자 없음'); process.exit(l.length ? 1 : 0);
})();
