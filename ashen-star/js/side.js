'use strict';
// 동료 이야기: 네 사람의 짧은 이야기. 저마다 작은 던전과 퍼즐, 바닥에 공격을 예고하는 보스, 전용 장신구와 스킬이 있다.
// 진행 표시 G.F.q_이름: 1 시작, 2 끝. q_이름0~3: 조사한 곳, q_이름g: 문이 열림
Object.assign(SK, {
  lanterns: { n: '삼천육백 등불', mp: 24, kind: 'phys', p: 1.35, area: 'all', el: 'light', far: 1, fx: 'light', sfx: 'lanterns', d: '지켜 온 밤의 등불로 적 전체를 비춘다' }, zodiac: { n: '세라의 별자리', mp: 24, kind: 'mag', p: 2, r: 4, area: 'aoe', rad: 2, el: 'light', fx: 'light', sfx: 'zodiac', d: '새 별자리를 그려 넓은 범위를 맞힌다' },
  blades: { n: '이름 있는 검들', mp: 15, kind: 'phys', p: 1.5, r: 4, area: 'aoe', rad: 1, far: 1, fx: 'light', sfx: 'blades', d: '이름을 찾은 무기들이 쏟아진다' }, crows: { n: '까마귀 떼', mp: 14, kind: 'phys', p: 1, area: 'all', far: 1, fx: 'arrow', sfx: 'crows', d: '까마귀 친구들이 적 전체를 덮친다' },
  peck: { n: '반짝이 쪼기', mp: 0, kind: 'phys', p: 1.3, r: 1, fx: 'slash' }, caw: { n: '깃털 바람', mp: 0, kind: 'phys', p: .85, r: 4, area: 'aoe', rad: 1, fx: 'arrow' }, slag: { n: '쇳물 튀기기', mp: 0, kind: 'phys', p: 1, r: 3, area: 'aoe', rad: 1, el: 'fire', fx: 'fire' }, press: { n: '무거운 주먹', mp: 0, kind: 'phys', p: 1.45, r: 1, fx: 'quake' },
  still: { n: '멈춘 별빛', mp: 0, kind: 'mag', p: 1, r: 5, el: 'light', fx: 'ice' }, orbit: { n: '거꾸로 도는 하늘', mp: 0, kind: 'mag', p: .7, area: 'all', fx: 'dark' }, awake: { n: '눈을 떠라', mp: 0, kind: 'mag', p: 1.05, r: 4, st: 'stun', ch: .25, turns: 1, el: 'dark', fx: 'dark' }, gloom: { n: '긴긴 새벽', mp: 0, kind: 'mag', p: .75, area: 'all', el: 'dark', fx: 'dark' }
});
const OWNSK = { rian: 'lanterns', sera: 'zodiac', dorn: 'blades', pio: 'crows' };
Object.assign(EN, {
  crowl: { n: '심부름 까마귀', s: 'crowl', lv: 12, hp: .6, atk: .85, spd: 1.5, mov: 5, fly: 1, weak: 'light' },
  crowk: { n: '반짝이 까마귀 대왕', s: 'crowk', lv: 12, hp: 11.5, atk: 1.7, def: 1, spd: 1.4, mov: 5, fly: 1, boss: 1, weak: 'light', sk: [['peck', .4], ['caw', .4]], call: { at: [.65, .3], id: 'crowl', n: 2, s: '까악! 얘들아, 이리 와!' }, mk: { every: 3, shape: 'rows', p: 2, n: '활강', s: '대왕이 높이 난다! 줄에서 피하자', c: ['#2a2438', '#6a5a8a', '#fff'] } },
  kiln: { n: '불가마 거인', s: 'kiln', lv: 18, hp: 17, atk: 1.6, def: 1.2, spd: .8, mov: 3, boss: 1, scale: 1.15, weak: 'ice', sk: [['press', .4], ['slag', .45]], mk: { every: 3, shape: 'around', p: 2.3, el: 'fire', n: '쇳물 폭발', s: '가마가 달아오른다! 거리를 두자', c: ['#d8502a', '#ff9a3c', '#ffe98a'] } },
  zodi: { n: '멈춘 별자리', s: 'zodi', lv: 21, hp: 19, atk: 1.9, mag: 2.9, def: 1.05, spd: 1.2, mov: 3, r: [1, 2], fly: 1, boss: 1, weak: 'dark', sk: [['still', .5], ['orbit', .25]], call: { at: [.5], id: 'mirage', n: 2, s: '별 두 개가 떨어져 나온다!' }, mk: { every: 3, shape: 'cross', p: 2.1, mag: 1, n: '별자리 못박기', s: '발밑에 별이 새겨진다! 피하자', c: ['#c89aff', '#fff', '#8ac8ff'] } },
  nightm: { n: '잠들지 못한 밤', s: 'nightm', lv: 24, hp: 20, atk: 1.95, mag: 2.45, def: 1.1, spd: 1.3, mov: 4, r: [1, 2], fly: 1, boss: 1, weak: 'light', sk: [['awake', .4], ['gloom', .25]], mk: { every: 2, shape: 'stripe', p: 1.9, mag: 1, el: 'dark', n: '밀려오는 새벽', s: '어둠이 밀려온다! 빈 줄로 옮기자', c: ['#3a2a6a', '#8a7ae8', '#0a0614'] } }
});
Object.assign(DEX, { crowl: ['버려진 종탑', '반짝이는 것을 물어 오면 칭찬을 받는다.'], crowk: ['버려진 종탑', '피오에게 받은 단추를 가장 아낀다.'], kiln: ['옛 대장간', '이름 없이 버려진 쇠붙이가 뭉쳐 일어섰다.'], zodi: ['별자리 방', '영원히 멈춘 하늘. 아름답지만 숨을 쉬지 않는다.'], nightm: ['리안의 꿈', '자면 모두 떠난다고 속삭이던 밤. 이제 조용하다.'] });
DEXMAX = Object.keys(DEX).length;
Object.assign(NAMES, { anna: '안나 원장', gobel: '고벨', krian: '어린 리안', crowk: '까마귀 대왕', kiln: '불가마 거인', zodi: '멈춘 별자리', nightm: '잠들지 못한 밤' });
Object.assign(LOOK, { anna: { hair: '#c8c0b8', cloth: '#5a7a9a', acc: '#fff', st: 'long dress apron' }, gobel: { hair: '#8a8a94', cloth: '#5a3a4a', acc: '#d9b44a', hat: '#3a2a38', st: 'hat beard' }, krian: { hair: '#8a4b2a', cloth: '#5a8ab8', acc: '#e8d9a8', pants: '#8a7a5a', st: 'spiky' } });
Object.assign(HOME_OF, { orph: 'belport', q_pio: 'belport', q_dorn: 'mine', q_sera: 'belport', q_rian: 'solmir' });

// ── 그림 ──
Object.assign(MON, {
  crowk(f) {
    const p = new Px(58, 50), q = f, a = ['#120e1c', '#241e36', '#3e3658'], y = tone('#f0b83a'); p.poly([[30, 20], [56, 6 + q * 3], [57, 26 + q * 3], [46, 38], [30, 36]], a[1]); for (let i = 0; i < 5; i++) p.line(34 + i * 4, 22 + i, 54 - i, 12 + i * 5 + q * 3, a[2]).line(35 + i * 4, 25 + i, 55 - i, 16 + i * 5 + q * 3, a[0]);
    p.poly([[40, 32], [56, 42], [50, 46], [36, 40]], a[0]).ell(28, 29, 14, 12, a).ell(18, 15 + q, 10.5, 9.5, a).poly([[9, 12 + q], [0, 18 + q], [2, 21 + q], [11, 20 + q]], y[1]).poly([[0, 18 + q], [2, 21 + q], [11, 20 + q], [10, 17 + q]], y[0]).rect(13, 11 + q, 5, 5, '#fff').rect(13, 12 + q, 3, 4, '#c0304a').rect(12, 9 + q, 8, 2, a[0]);
    p.poly([[11, 6 + q], [10, -1 + q], [15, 3 + q], [19, -2 + q], [22, 3 + q], [27, 0 + q], [26, 7 + q]], '#ffd24a').rect(11, 5 + q, 15, 2, '#d8982a').rect(18, 5 + q, 2, 2, '#e0485a').ell(24, 32, 4, 4, tone('#ffe08a')).rect(22, 26, 4, 3, '#8a5a2a').rect(23, 31, 2, 3, '#fff'); p.line(24, 40, 22, 47, y[1], 2).line(33, 40, 34, 47, y[0], 2).rect(18, 47, 7, 2, y[1]).rect(31, 47, 7, 2, y[0]); return p.outline('#07050c');
  },
  zodi(f) {
    const p = new Px(64, 54), q = f, S = [[8, 20], [14, 10], [26, 12], [38, 16], [52, 14], [58, 26], [52, 44], [44, 34], [28, 34], [22, 46], [14, 32], [6, 28]].map(([x, y], i) => [x, y + (i % 2 ? q : 0)]); p.poly(S, '#1c1450').poly([S[1], S[2], S[3], S[7], S[8], S[10]], '#2c2070').poly([S[3], S[4], S[5], S[7]], '#241a60'); for (let i = 0; i < 30; i++) { const x = 8 + (i * 37) % 48, y = 14 + (i * 23) % 28; p.set(x, y, i % 3 ? '#5a4ac0' : '#a898f0'); }
    S.forEach((a, i) => { const b = S[(i + 1) % S.length]; p.line(...a, ...b, '#c8b8ff'); }); for (const [a, b] of [[2, 8], [3, 7], [1, 10]]) p.line(...S[a], ...S[b], '#8a7ae0'); for (const [x, y] of S) p.rect(x - 1, y - 1, 3, 3, '#fff6c8').rect(x - 2, y, 5, 1, '#fff').rect(x, y - 2, 1, 5, '#fff'); p.rect(11, 17 + q, 3, 3, '#ffe98a').rect(17, 17 + q, 3, 3, '#ffe98a').rect(12, 18 + q, 1, 1, '#c0304a').rect(18, 18 + q, 1, 1, '#c0304a'); return p.outline('#0a0624');
  },
  nightm(f) {
    const p = new Px(60, 62), q = f, a = ['#0c0820', '#1a1440', '#2e2566']; p.poly([[30, 1 + q], [44, 8 + q], [50, 26], [58, 50 - q], [52, 56], [46, 51], [40, 60], [32, 54], [25, 61], [18, 53], [10, 57], [2, 49 - q], [10, 26], [16, 8 + q]], a[1]).poly([[30, 1 + q], [16, 8 + q], [10, 26], [2, 49 - q], [10, 57], [16, 40], [20, 18]], a[2]).poly([[44, 8 + q], [50, 26], [58, 50 - q], [52, 56], [44, 40], [40, 18]], a[0]).ell(30, 17 + q, 11, 11, '#05030f');
    for (const [x, y, w] of [[22, 14, 6], [33, 14, 6], [27, 21, 6]]) p.rect(x, y + q, w, 4, '#f4f0ff').rect(x + 1, y + q, 3, 4, '#c0304a').rect(x, y + q, w, 1, '#8a7ae8'); for (const [x, y] of [[14, 34], [42, 32], [28, 42], [20, 47], [46, 46]]) p.rect(x, y, 4, 3, '#cfc4ff').rect(x + 1, y, 2, 3, '#3a1a5a').rect(x, y - 1, 4, 1, a[0]);
    p.line(44, 28 + q, 52, 24 + q, a[2], 3).rect(50, 25 + q, 1, 4, '#8a6a4a').rect(47, 29 + q, 8, 10, '#5a4630').rect(48, 30 + q, 6, 8, '#4a5a8a').rect(50, 32 + q, 2, 4, '#8ab0ff'); return p.outline('#04020c');
  }
});
{ const b = buildSprites; buildSprites = () => { b(); Object.assign(SPR, { crowk: monster('crowk'), zodi: monster('zodi'), nightm: monster('nightm'), crowl: monster('bat', '#3a3450'), kiln: monster('golem', '#5a4038', '#ff8a2c') }); }; }

// ── 던전 ── spots: 조사할 곳, 모두 마치면 문이 열린다
const sideLv = b => Math.max(b, avgLv());
const DUNG = {};
function dungeon(id, d) {
  const q = 'q_' + id; DUNG[id] = d;
  MAPS[q] = { n: d.n, size: d.size, music: d.music, arena: d.arena, tint: d.tint, fx: d.fx, build(m) {
    d.lay(m); const lv = () => ({ o: { lvl: Math.max(d.lv, avgLv() - 1), big: d.big || 0 } }), [gx, gy] = d.gate; let gate = null; if (!F(q + 'g')) gate = m.obj(d.gateObj || 'gate', gx, gy, { act: () => narr(d.shut) });
    const put = (i, a) => { const [x, y] = d.spots[i], on = F(q + i); if (a) m.rm(a); const r = m.obj(on ? d.on : d.off, x, y, { act: async () => { if (F(q + i)) return narr(d.spots[i][3]); if (d.order && d.order.findIndex((_, k) => !F(q + d.order[k])) !== d.order.indexOf(i)) { await narr(`${d.spots[i][3]} 빛이 켜지다가 모두 꺼져 버렸다.`); Snd.fx('no'); d.spots.forEach((_, k) => { G.F[q + k] = 0; put(k, L[k]); }); return; }
      G.F[q + i] = 1; put(i, r); Snd.fx('light'); if (!FAST) spark(x * T + 8 - cam.x, y * T - 8 - cam.y, 24, ['#ffe98a', '#fff'], { v: 55 }); await d.spots[i][2](); if (d.spots.every((_, k) => F(q + k)) && !F(q + 'g')) { G.F[q + 'g'] = 1; Snd.fx('quake'); shakeT = .5; if (gate) m.rm(gate); await d.open(); save('a'); } } }); L[i] = r; }, L = []; d.spots.forEach((_, i) => put(i));
    m.warp(...d.out, ...d.home); d.mons.forEach(([x, y, l]) => m.mon(x, y, l, null, lv())); d.chests.forEach(([x, y, k, n], i) => m.chest(q + i, x, y, k, n || 1));
    if (F(q) !== 2) { const [bx, by] = d.boss, go = () => sideBoss(id); m.npc(d.foe, bx, by, go, { fix: 1, dir: 0 }); m.trig(d.trig[0], d.trig[1], 2, 1, () => F(q) !== 2, go); } d.more?.(m);
  } };
}
async function sideBoss(id) {
  const q = 'q_' + id, d = DUNG[id]; healAll(); await d.before(); await battle([d.foe], d.arena, { boss: 1, big: d.big || 0, lvl: sideLv(d.lv) }); G.F[q] = 2; healAll(); M.npcs = M.npcs.filter(n => n.s !== d.foe); Snd.play('sad'); await d.after();
  await getItem(d.prize); Snd.fx('level'); await notice(`${HERO[id].n}의 전용 스킬 「${SK[OWNSK[id]].n}」${j(SK[OWNSK[id]].n, '을', '를').slice(-1)} 익혔다!`, id); save('a'); await goMap(d.home[0], d.home[1], d.home[2], 3); await d.end();
  const left = d.chests.map((c, i) => [c, 'c_' + q + i]).filter(c => !G.F[c[1]]); if (left.length) { await narr('급히 나오느라 못 연 상자들을 피오가 챙겨 왔다.'); for (const [[, , k, n], c] of left) { G.F[c] = 1; k === 'gold' ? await getGold(n) : await getItem(k, n || 1); } } save('a');
}

// ── 피오: 스물네 번째 이름표 ──
dungeon('pio', {
  n: '버려진 종탑', size: [22, 28, 'W', 'tower'], music: 'dungeon', arena: 'tower', tint: CAVE, lv: 12, foe: 'crowk', prize: 'tag24', home: ['orph', 6, 7, 3], out: [10, 27, 2, 1], gate: [10, 10], boss: [10, 4], trig: [10, 8], shut: '나뭇가지와 숟가락이 문을 단단히 막고 있다. 까마귀가 훔쳐 온 물건을 되찾으면 길이 보일지도 모른다.',
  lay(m) { m.fill(8, 22, 6, 5, 't').path('t', 2, [[10, 27], [10, 24]]).path('t', 2, [[10, 22], [10, 17]]).fill(6, 13, 10, 5, 't').path('t', 2, [[6, 15], [3, 15]]).fill(1, 11, 4, 7, 't').path('t', 2, [[15, 15], [18, 15]]).fill(17, 11, 4, 7, 't').path('t', 2, [[13, 24], [17, 24]]).fill(16, 21, 5, 5, 't').path('t', 2, [[8, 24], [3, 24]]).fill(1, 21, 5, 5, 't').path('t', 2, [[10, 13], [10, 8]]).fill(5, 2, 12, 7, 't'); for (const [x, y] of [[8, 22], [13, 22], [6, 13], [15, 13], [5, 2], [16, 2]]) m.obj('torch', x, y); m.obj('crate', 5, 21); m.obj('barrel', 20, 25); m.obj('barrel', 1, 17); m.obj('crate', 20, 17); },
  off: 'pot', on: 'stairs', mons: [[10, 19, ['bat', 'archer']], [3, 16, ['crybat', 'bandit']], [18, 14, ['archer', 'bandit', 'bat']], [18, 24, ['crybat', 'crybat']]], chests: [[2, 22, 'herb2', 2], [2, 24, 'dew', 2], [15, 17, 'gold', 260]],
  spots: [
    [2, 11, () => convo([['pio', '둥지잖아. …어, 양말 한 짝. 우리 막내 거야.'], ['pio', '한 짝만 없어졌다고 사흘을 울었는데. 찾았다, 요 녀석.']]), '비어 있는 둥지다.'],
    [19, 11, () => convo([['pio', '원장님 안경이다! 그래서 요즘 자꾸 나를 다른 애랑 헷갈리셨구나.'], ['sera', '그건 그냥 피오가 너무 오래 안 가서 그런 거 아닐까요?'], ['pio', '……그럴지도.']]), '비어 있는 둥지다.'],
    [19, 22, () => convo([['pio', '고벨 아저씨 지갑이다. 돈은… 한 푼도 없네. 처음부터 없었어, 이거.'], ['pio', '대신 이게 들어 있어. 나무 이름표. 「스물넷. 고벨」'], ['dorn', '우물 정자로 테두리를 판 솜씨가 네 목에 걸린 것과 똑같구먼.'], ['pio', '…응. 이거, 우리 고아원 이름표야.']]), '비어 있는 둥지다.']
  ],
  open: () => narr('위쪽에서 커다란 날갯짓 소리가 들리더니, 막혀 있던 나뭇가지가 와르르 무너졌다.'),
  before: () => convo([['crowk', '까악! 거기 노란 머리! 내 보물에 손대지 마라!'], ['pio', '저 등은 우리 고아원 거야. 돌려줘.'], ['crowk', '반짝이는 건 전부 내 거다. 잃어버린 쪽이 바보지, 까악!'], ['pio', '…나도 전에 똑같이 말했어. 그런데 잃어버린 쪽은 밤마다 울더라.']]),
  after: () => convo([['crowk', '까악… 졌다. 다 가져가라. 그런데… 하나만. 하나만 남겨 주면 안 되냐…'], ['pio', '왜 그렇게 반짝이는 게 좋은데?'], ['crowk', '…둥지가 어두우면 새끼들이 못 잔다, 까악.'], ['pio', '……'], ['pio', '자, 내 단추. 제일 반짝이는 거야. 대신 다음부터는 훔치지 말고 빌려 달라고 해.'], ['crowk', '까악! 너, 좋은 놈이구나! 무슨 일 생기면 불러라. 떼로 간다!']]),
  end: () => convo([['anna', '지붕에 등이 켜졌어! 얘들아, 이제 자도 된다!'], ['pio', '아저씨. 이거, 지갑. …안에 있는 거 봤어.'], ['gobel', '……봤느냐.'], ['pio', '아저씨도 여기서 자랐어? 그런데 왜 그런 말을 했어. 불 켜 놓고 자면 되지 않냐고.'], ['gobel', '나는 정말로 켜 놓고 잤다. 그런데 불이 켜져 있으면, 다들 저 방은 괜찮은 줄 알더구나.'], ['gobel', '아무도 끄러 와 주지 않는 불이 얼마나 긴지 너는 모를 게다.'], ['pio', '…알아. 그래서 이제 우리는 한 명씩 이름을 불러. 다 부르면 불을 끄고.'], ['anna', '스물넷, 고벨. …창가 자리에서 자던 아이로구나. 내가 처음 온 해에 떠난.'], ['gobel', '……아직 기억하십니까.'], ['pio', '좋아. 오늘부터 자기 전에 부르는 이름이 하나 늘었다. 늦으면 안 기다려 줄 거야, 고벨 아저씨!'], ['gobel', '…이 이름표는 네가 가지고 있거라. 돌려받으러 올 핑계가 있어야지.']])
});
MAPS.orph = { n: '벨포트 고아원', size: room(13, 9), music: () => F('q_pio') === 2 ? 'village' : 'sad', build(m) {
  inner(m); for (const x of [2, 4, 9, 11]) m.obj('bed', x, 4); m.obj('shelf', 6, 2); m.obj('table', 1, 7); m.obj('rug', 8, 6); m.npc('anna', 6, 4, () => sideTalk('pio'), { fix: 1 });
  if (F('ch2')) m.npc('gobel', 10, 6, () => F('q_pio') === 2 ? say('gobel', '흠, 흠. 지나가던 길이다. 빵이 남아서 가져온 것뿐이야.') : say('gobel', '내 지갑을 훔쳐 간 녀석이 여기 산다기에 사흘째 기다리는 중이다.'), { fix: 1, dir: 1 });
  m.npc('girl', 3, 6, async () => { if (F('q_pio') === 2) return convo([['girl', '이제 이름이 스물넷이야! 고벨 아저씨는 맨날 졸다가 대답 늦게 해.']]); await say('girl', F('ch2') ? '엄청 큰 까마귀가 우리 등을 물고 갔어. 북쪽 종탑으로!' : '피오 오빠는 언제 와?'); }, { wander: 1 }); m.npc('boy', 8, 5, () => say('boy', F('q_pio') === 2 ? '막내가 양말 두 짝 다 신고 잔대! 더운데!' : '나는 안 울어. 막내가 우니까 옆에 있어 주는 거야.'), { wander: 1 });
} };
wrapMap('belport', m => { for (let y = 12; y < 16; y++) clear(m, 11, y, 5); m.npcs.forEach(n => { if (n.s === 'baker') { n.x = n.px = n.hx = 10; } }); m.house(11, 12, 5, 4, { to: 'orph', roof: '#c08a3a', wall: '#efe2c8' }); clear(m, 13, 16, 1); });

// ── 도른: 버린 검들 ──
const nameIt = async (k, text, a) => { const r = await ask('dorn', text, a); G.F['q_dornn' + k] = a[Math.max(0, r)]; };
const dornName = k => G.F['q_dornn' + k] || ['갈대', '덧니', '거북이'][k];
dungeon('dorn', {
  n: '옛 대장간', size: [26, 30, 'W', 'mine'], music: 'dungeon', arena: 'mine', tint: CAVE, big: 1, lv: 18, foe: 'kiln', prize: 'coal', home: ['bsmith', 5, 6, 3], out: [0, 25, 1, 2], gate: [6, 10], boss: [6, 4], trig: [6, 8], shut: '뜨거운 철문이다. 안쪽에서 쇠 우는 소리가 난다.',
  lay(m) { m.fill(0, 25, 1, 2, 'm').fill(1, 23, 7, 6, 'm').path('m', 2, [[7, 25], [18, 25]]).fill(17, 22, 8, 7, 'm').path('m', 2, [[20, 22], [20, 17]]).fill(16, 12, 9, 6, 'm').path('m', 2, [[16, 14], [10, 14]]).fill(3, 12, 8, 7, 'm').path('m', 2, [[6, 12], [6, 8]]).fill(2, 2, 11, 7, 'm'); for (const [x, y] of [[1, 23], [7, 23], [17, 22], [16, 12], [24, 12], [3, 12], [2, 2], [12, 2]]) m.obj('torch', x, y); m.obj('anvil', 10, 6); m.obj('stove', 9, 2); m.obj('crate', 24, 28); m.obj('barrel', 1, 28); m.obj('rockM', 12, 25); m.obj('rockM', 10, 18); },
  off: 'grave', on: 'anvil', mons: [[11, 26, ['rock', 'ghost']], [21, 26, ['ghost', 'crybat', 'rock']], [20, 19, ['rock', 'rock']], [13, 14, ['ghost', 'ghost', 'crybat']], [7, 15, ['rock', 'rock', 'ghost']]], chests: [[18, 28, 'dew', 3], [23, 16, 'gold', 600], [3, 18, 'herb2', 3]],
  spots: [
    [23, 23, async () => { await convo([['dorn', '…스무 살에 만든 검이다. 담금질을 서둘러서 휘었지. 그날로 여기 던졌다.'], ['rian', '휜 게 꼭 바람에 눕는 풀 같아요.']]); await nameIt(0, '풀이라… 그럼 네 이름은…', ['갈대', '초승달']); await narr(`도른이 「${dornName(0)}」라고 부르자 검이 낮게 울렸다.`); }, '이름을 새긴 검이 놓여 있다.'],
    [23, 13, async () => { await convo([['dorn', '이 빠진 도끼로군. 쇠를 아끼려다 망쳤지. 손님 앞에서 이가 빠졌어.'], ['pio', '웃는 것 같은데? 앞니 빠진 우리 막내 같아.']]); await nameIt(1, '…웃는 도끼라. 좋다. 네 이름은…', ['덧니', '껄껄이']); await narr(`도른이 「${dornName(1)}」라고 부르자 도끼가 달그락거렸다.`); }, '이름을 새긴 도끼가 놓여 있다.'],
    [4, 13, async () => { await convo([['dorn', '너무 무거워서 아무도 못 든 방패다. 튼튼하면 다인 줄 알았지.'], ['sera', '못 드는 게 아니라, 여기 놓고 뒤에 숨으면 되는 거 아니에요?']]); await nameIt(2, '하하! 그 말이 맞다. 네 이름은…', ['거북이', '문짝']); await narr(`도른이 「${dornName(2)}」라고 부르자 방패가 묵직하게 울렸다.`); }, '이름을 새긴 방패가 놓여 있다.']
  ],
  open: () => narr('쇠 우는 소리가 잠시 멎고, 달아오른 철문이 천천히 열렸다.'),
  before: () => convo([['kiln', '……이름도……없이……버렸다……'], ['kiln', '……녹지도……못하고……식지도……못했다……'], ['dorn', '그래. 내가 버렸다. 못났다고 이름도 안 새기고.'], ['dorn', '못난 건 너희가 아니라 나였는데 말이다. 실컷 화내라. 다 받아 주마!']]),
  after: () => convo([['kiln', '……이름을……불러……주는가……'], ['dorn', `${dornName(0)}, ${dornName(1)}, ${dornName(2)}. 그리고 나머지도 하나씩 다 지어 주마. 오늘 밤을 새워서라도.`], ['kiln', '……따뜻……하다……'], ['', '거인이 무너진 자리에 작은 불씨 하나가 남았다. 삼십 년 전 스승이 붙인 그 불이었다.']]),
  end: async () => { await narr('도른이 불씨를 옮기자, 대장간의 화로가 크게 한 번 숨을 쉬고 타올랐다.'); await say('boy', '살아났다! 아저씨, 불이 살아났어요!', { n: '토리' }); await say('dorn', '토리. 네가 처음 만든 못 있지. 휘어진 거.'); await say('boy', '그거요? 버렸는데요…. 너무 못생겨서.', { n: '토리' }); await say('dorn', '내가 주웠다. 자. 이름 지어 줘라. 처음 만든 건 버리는 게 아니다.'); await say('boy', '…꼬부랑이요. 꼬부랑이로 할래요!', { n: '토리' }); await say('dorn', '좋은 이름이다. 나는 그걸 배우는 데 삼십 년이 걸렸구먼.'); }
});

// ── 세라: 책에 없는 별자리 ──
dungeon('sera', {
  n: '벨카스의 별자리 방', size: [24, 27, 'v', 'void'], music: 'void', arena: 'void', lv: 21, big: 2, foe: 'zodi', prize: 'scope9', home: ['bobs', 5, 6, 3], out: [11, 26, 2, 1], gate: [11, 8], gateObj: 'gateB', boss: [11, 3], trig: [11, 6], shut: '별빛으로 짠 문이다. 네 계절의 별이 차례대로 켜져야 열린다고 적혀 있다.',
  lay(m) { m.fill(8, 10, 8, 8, 'z').path('z', 2, [[8, 13], [4, 13]]).fill(1, 11, 5, 6, 'z').path('z', 2, [[15, 13], [18, 13]]).fill(18, 11, 5, 6, 'z').path('z', 2, [[8, 16], [4, 16], [4, 20]]).fill(2, 19, 5, 5, 'z').path('z', 2, [[14, 16], [19, 16], [19, 20]]).fill(17, 19, 5, 5, 'z').fill(9, 21, 6, 5, 'z').path('z', 2, [[11, 26], [11, 16]]).path('z', 2, [[11, 10], [11, 6]]).fill(6, 1, 12, 6, 'z'); },
  off: 'crystalOff', on: 'crystal', order: [2, 0, 3, 1], mons: [[9, 12, ['mirage', 'wisp']], [3, 15, ['book', 'wisp', 'book']], [20, 15, ['mirage', 'mirage']], [19, 22, ['wisp', 'book', 'mirage']]], chests: [[2, 23, 'dew2', 2], [21, 23, 'gold', 1200], [15, 10, 'herb3', 2]],
  spots: [
    [3, 12, () => narr('여름의 별, 백조자리가 켜졌다. 천장에 은하수가 흐른다.'), '여름의 별, 백조자리다.'], [20, 12, () => narr('겨울의 별, 사냥꾼자리가 켜졌다. 허리띠의 별 셋이 나란히 빛난다.'), '겨울의 별, 사냥꾼자리다.'],
    [4, 20, () => narr('봄의 별, 사자자리가 켜졌다. 바닥이 따뜻해졌다.'), '봄의 별, 사자자리다.'], [19, 20, () => narr('가을의 별, 천마자리가 켜졌다. 어디선가 말발굽 소리가 난다.'), '가을의 별, 천마자리다.']
  ],
  more(m) { m.obj('lect', 11, 13, { act: () => convo([['', '「세라, 여덟 살. 첫 관측 일지.」\n봄에는 사자. 여름에는 백조. 가을에는 천마. 겨울에는 사냥꾼.'], ['', '「졸면서도 순서는 틀리지 않았다. 하품은 열일곱 번.」'], ['sera', '…이런 걸 왜 적어 두셨어요.']]) }); },
  open: () => convo([['', '네 계절의 별이 이어지자 문이 소리 없이 열렸다.'], ['sera', '이 방, 기억나요. 제가 별 이름을 다 외운 날 스승님이 만들어 준다고 약속하신 방이에요.']]),
  before: () => convo([['zodi', '멈추어라. 별도, 밤도, 너도. 그러면 아무것도 잃지 않는다.'], ['sera', '…스승님이 갖고 싶어 하던 하늘이네요. 아무것도 지지 않는 하늘.'], ['zodi', '영원히 볼 수 있다. 무엇이 모자라느냐.'], ['sera', '이건 별을 보는 게 아니에요. 그림을 보는 거지. 별은 지니까 다음 날 또 보러 가는 거예요!']]),
  after: () => convo([['', '멈춰 있던 별들이 하나둘 움직이기 시작했다. 바닥에 접힌 편지 한 장이 떨어져 있다.'], ['', '「세라. 네가 하품하던 밤이 내가 본 가장 좋은 별이었다. 나는 오래 보고 싶어서, 함께 보는 법을 잊었구나.」'], ['', '「답을 찾거든, 나 대신 적어 다오.」'], ['sera', '……'], ['pio', '…울어도 돼. 나는 저쪽 보고 있을게.'], ['sera', '안 울어요. 관측 일지가 젖으면 안 되니까요.']]),
  end: () => convo([['sera', '적었어요. 「별은 오래 보는 것이 아니라 같이 보는 것이다.」'], ['rian', '용서하는 거야?'], ['sera', '아니요. 아직은요.'], ['sera', '…「아직은」이라고도 적어 둘게요. 정확해야 하니까요.'], ['dorn', '좋은 천문술사로구먼.'], ['sera', '당연하죠. 열일곱 번 하품하면서 배웠는걸요.']])
});

// ── 리안: 삼천육백 번째 밤 ──
dungeon('rian', {
  n: '리안의 꿈, 등불 언덕', size: [24, 31, 'g', 'tower'], music: 'sad', arena: 'grass', tint: NIGHT, fx: 'fly', lv: 24, big: 2, foe: 'nightm', prize: 'lamp9', home: ['home', 4, 5, 3], out: [11, 30, 2, 1], gate: [11, 9], gateObj: 'fog', boss: [11, 4], trig: [11, 7], shut: '짙은 졸음 같은 안개가 길을 막고 있다. 꺼진 등을 모두 켜야 걷힐 것 같다.',
  lay(m) { m.path('p', 2, [[11, 30], [11, 25], [5, 25], [5, 18], [17, 18], [17, 12], [11, 12], [11, 7]]).fill(2, 20, 7, 7, 'g').fill(14, 15, 7, 6, 'g').fill(8, 24, 8, 4, 'g').fill(7, 11, 7, 4, 'g').fill(16, 22, 6, 5, 'g').path('p', 1, [[13, 25], [17, 25]]).path('p', 2, [[5, 25], [5, 18], [17, 18], [17, 12], [11, 12], [11, 7]]).fill(6, 2, 12, 6, 'g'); m.obj('flower', 7, 3); m.obj('flower', 16, 6); m.obj('flower', 3, 25); m.forest(['tree', 'tree2', 'pine']); },
  off: 'lampOff', on: 'lamp', mons: [[13, 26, ['vghost', 'wisp']], [4, 23, ['shade', 'vghost']], [11, 18, ['icewolf', 'shade']], [18, 16, ['vghost', 'vghost', 'shade']], [18, 13, ['shade', 'shade']]], chests: [[20, 23, 'dew2', 3], [17, 23, 'gold', 1800], [2, 20, 'feather', 3]],
  spots: [
    [3, 21, () => convo([['rian', '아홉 살. 첫날 밤이야. 스승님의 등불이 언덕을 내려가는 걸 봤어.'], ['rian', '금방 온다는 말을 안 하셨거든. 그래서 내가 안 자고 있으면 될 줄 알았어.']]), '아홉 살의 밤이 환하게 켜져 있다.'],
    [19, 15, () => convo([['rian', '열네 살. 마을 축제 날. 다들 춤추는데 나는 여기 있었어. 그래도 음악은 잘 들렸어.'], ['sera', '다음 축제 때는 같이 가요. 저는 춤을 못 추니까, 같이 못 추면 되겠네요.']]), '열네 살의 밤이 환하게 켜져 있다.'],
    [8, 12, () => convo([['rian', '열아홉. …딱 한 번 눈을 감은 그날 밤.'], ['dorn', '나는 그날 밤이 고맙다. 네가 안 잤으면 우리는 못 만났어.'], ['pio', '맞아. 네 지갑도 못 훔쳤을 거고.']]), '열아홉 살의 밤이 환하게 켜져 있다.']
  ],
  more(m) { if (F('q_rian') !== 2) m.npc('krian', 14, 5, () => sideBoss('rian'), { fix: 1, dir: 1, scale: .85 }); },
  open: () => narr('세 개의 등불이 이어지자 안개가 하품처럼 길게 걷혔다.'),
  before: () => convo([['krian', '형은 누구야? 조용히 해 줘. 나 자면 안 돼. 스승님이 아직 안 왔어.'], ['nightm', '……그래……눈을 떠라……자면 꺼진다……자면 모두 떠난다……'], ['rian', '십 년 동안 매일 밤 들은 목소리야. 나를 지켜 주는 목소리인 줄 알았는데.'], ['noa', '저건 별이 아니야. 그냥 아주 무서웠던 마음이야.'], ['rian', '이제 됐어. 이 아이를 재워야 하니까, 비켜 줘.']]),
  after: () => convo([['krian', '…형. 스승님은 와?'], ['rian', '와. 조금 오래 걸리지만 꼭 와. 그동안 등불은 내가 볼게.'], ['krian', '형은 안 졸려?'], ['rian', '졸려. 그래서 넷이서 나눠 보기로 했어.'], ['krian', '그럼… 조금만 잘게. 조금만이야.'], ['', '아이는 등불을 리안의 손에 쥐여 주고, 눕자마자 잠들었다.']]),
  end: async () => { if (!FAST) { await fade(1, 700); await wait(900); } healAll(); await fade(0, 700); await convo([['marta', '리안, 해가 중천이다! 세상에, 점심때까지 자는 건 처음 보는구나.'], ['rian', '…꿈을 하나도 안 꿨어요.'], ['pio', '코 골더라.'], ['rian', '내가?!'], ['sera', '네. 관측 일지에 적어 뒀어요. 「별지기, 아홉 시간 취침. 하늘 이상 없음.」']]); }
});

// ── 시작과 안내 ── [동료, 열리는 때, 말을 걸 사람, 그 사람의 지도, 있는 곳, 던전 시작 칸, 시작 대화, 별등 앞 대화]
const SIDES = [
  ['pio', () => F('ch2') && F('pio'), 'anna', 'orph', '벨포트 고아원', [10, 25, 3], () => convo([['anna', '피오! 이 녀석아, 살아 있으면 편지라도 하지!'], ['pio', '글씨 못 쓰는 거 알면서.'], ['anna', '벨포트 별등은 돌아왔는데 아이들이 여전히 못 잔단다. 우리 지붕의 등이 없어졌거든.'], ['girl', '까마귀가 가져갔어! 엄청 큰 까마귀!'], ['gobel', '내 지갑도 돌려다오. 「불을 켜 놓고 자면 되지 않느냐」고 했다고 지갑을 훔쳐 가는 녀석이 어디 있어!'], ['pio', '…그 지갑도 까마귀가 가져갔어. 고리가 반짝였거든.'], ['rian', '그럼 둘 다 까마귀 둥지에 있겠네. 북쪽의 버려진 종탑이래.']]), [['pio', '있잖아. 고아원에 잠깐 들러도 돼? 벨포트 등이 켜졌으니까, 애들도 이제 잘 자는지 보고 싶어서.'], ['rian', '당연하지. 약속했잖아.']]],
  ['dorn', () => F('p2') && F('golem'), 'boy', 'bsmith', '도른의 대장간', [2, 25, 2], async () => { await say('boy', '아저씨! 큰일이에요. 화로가 꺼졌는데 아무리 불을 붙여도 안 살아나요!', { n: '토리' }); await convo([['dorn', '…그건 내 스승이 붙인 불이다. 삼십 년 동안 한 번도 안 꺼졌어.']]); await say('boy', '처음 불씨가 폐광 밑 옛 대장간에 남아 있대요. 그런데 거기서 쇠 우는 소리가 난대요.', { n: '토리' }); await convo([['dorn', '……알고 있다. 내가 버린 것들이 거기 있거든.'], ['rian', '같이 가요, 아저씨.']]); }, [['dorn', '벨포트에 가게 되면 대장간에 좀 들르자. 토리 녀석한테서 이상한 편지가 왔어.'], ['pio', '뭐라고 썼는데?'], ['dorn', '「불이 안 켜저요 빨리오새요」. 맞춤법은 내가 안 가르쳤다.']]],
  ['sera', () => F('ch4'), 'woman2', 'bobs', '벨포트 천문대', [11, 24, 3], () => convo([['woman2', '세라 씨, 벨카스 님의 방을 정리하다가 이걸 찾았어요. 「세라가 답을 찾거든 열 것」이라고 적혀 있어서…'], ['sera', '…안 열래요. 별을 다 꺼 버린 사람이 무슨 말을 하겠어요.'], ['pio', '그럼 내가 열까? 여는 건 잘하는데.'], ['sera', '……아니요. 제가 열게요.'], ['', '상자 안에는 작은 망원경이 들어 있었다. 눈을 대자 발밑이 별빛으로 가득 찼다.']]), [['sera', '벨포트 천문대에서 연락이 왔어요. 스승님 물건이 나왔대요.'], ['dorn', '가 볼 테냐?'], ['sera', '…모르겠어요. 가면, 같이 가 주실 거예요?'], ['rian', '물론이지.']]],
  ['rian', () => F('ch5'), 'marta', 'home', '솔미르 마르타의 집', [11, 28, 3], () => convo([['marta', '리안, 또 못 잤구나. 눈이 토끼처럼 빨갛다.'], ['rian', '자도 된다는 건 아는데요. 누우면 등불 꺼지는 소리가 들려요.'], ['noa', '그거 꿈이 문을 잠가서 그래. 같이 들어가 줄까? 나 별이라서 할 수 있어.'], ['dorn', '남의 꿈에 신발 신고 들어가도 되나?'], ['pio', '재밌겠다! 나 먼저!']]), [['pio', '리안, 너 요즘 또 안 자지. 새벽에 봤어.'], ['rian', '…잠이 안 와서. 솔미르 집에서라면 잘 수 있을까.'], ['dorn', '그럼 집에 가자. 할머니 얼굴도 뵙고.']]]
];
const sideOpen = s => s[1]() && F('q_' + s[0]) !== 2 && G.party.some(h => h.id === s[0]);
const sideTalkTo = n => SIDES.some(s => n.s === s[2] && G.map === s[3] && sideOpen(s)), sideEnter = map => SIDES.some(s => s[3] === map && sideOpen(s));
async function sideTalk(id) {
  const s = SIDES.find(s => s[0] === id), q = 'q_' + id; if (id === 'pio' && !sideOpen(s)) return say('anna', F(q) === 2 ? '이제 다들 이름 한 번씩 부르고 나면 금방 잠든단다. 고맙다, 피오.' : '우리 피오를 만나거든 밥은 먹고 다니라고 전해 주게나.');
  if (!F(q)) { await s[6](); G.F[q] = 1; } if (await ask('', `${MAPS[q].n}${MAPS[q].n.endsWith('방') || MAPS[q].n.endsWith('간') || MAPS[q].n.endsWith('탑') || MAPS[q].n.endsWith('덕') ? '으로' : '로'} 갈까? (권하는 레벨 ${DUNG[id].lv})`, ['가자', '나중에'], 1) === 0) await goMap(q, ...s[5]);
}
for (const s of SIDES) if (s[0] !== 'pio') wrapMap(s[3], m => { for (const n of m.npcs) if (n.s === s[2]) { const t = n.talk; n.talk = async n => sideOpen(s) ? sideTalk(s[0]) : t(n); } });
async function starWear(s) { G.F.set8 = 1; await narr(s); await getItem('ar8', 2); await getItem('rb8'); await getItem('lt8'); }
{ const b = lampTalk; lampTalk = async () => { if (F('shadow') && !F('set8')) { await starWear('별등 아래에 별빛으로 짠 옷이 개켜져 있다. 별의 뒤편에 두고 온 옷이다.'); save('a'); } const s = G.map === 'stower' ? null : SIDES.find(s => sideOpen(s) && !F('q_' + s[0]) && !F('qa_' + s[0])); if (!s) return b(); G.F['qa_' + s[0]] = 1; if (FAST) return; await convo(s[7]); await notice(`${HERO[s[0]].n}의 이야기가 열렸다! ${s[4]}에 가 보자. (파란 느낌표)`, s[0]); save('a'); }; }
{ const b = goalText; goalText = () => { const s = SIDES.find(sideOpen); return b() + (s ? ` [동료 이야기] ${HERO[s[0]].n}: ${s[4]}` : ''); }; }
