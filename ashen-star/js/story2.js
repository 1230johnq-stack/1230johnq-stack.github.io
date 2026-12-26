'use strict';
// 2부: 이름 없는 별 (4~6장), 별의 탑, 수배, 숨은 이야기
Object.assign(NAMES, { noa0: '별에서 온 아이', noa: '노아', haein: '해인 선장', sora: '소라', jamila: '자밀라', desert: '사막 주민', desertw: '사막 주민', dboy: '오아시스 아이', baker: '바르도', owl: '사서 부엉이', djinn: '시간의 정령 자르', void: '이름 없는 별', void2: '외톨이별', sh_rian: '그림자 리안', sh_sera: '그림자 세라', sh_dorn: '그림자 도른', sh_pio: '그림자 피오' });
Object.assign(Snd.TUNES, {
  sea: { bpm: 98, ch: 'F C Dm Bb F C Bb C', arp: .05, drum: 'k...h...', mel: 'a4.3 c5.1 f5.4 e5.3 d5.1 c5.4 d5.2 f5.2 a5.4 g5.2 f5.2 d5.4 c5.3 f5.1 a5.4 g5.3 e5.1 c5.4 d5.2 f5.2 bb5.2 a5.2 g5.6 r.2' },
  desert: { bpm: 112, ch: 'Em Em F Em Em Am F E', arp: .05, drum: 'k.hk.sh.', mel: 'e5.2 f5.1 e5.1 d#5.2 e5.2 b4.4 r.4 a5.2 g5.1 f5.1 e5.2 f5.2 e5.6 r.2 g5.2 a5.1 b5.1 e6.2 b5.2 c6.2 b5.1 a5.1 e5.4 f5.2 g5.1 a5.1 g5.2 f5.2 g#4.2 b4.2 e5.4' },
  void: { bpm: 74, ch: 'Dm Bb Gm A Dm F Gm A', arp: .055, hi: 1, mel: 'd5.6 a4.2 bb4.4 f5.4 g5.3 f5.1 e5.2 d5.2 c#5.6 r.2 d5.4 f5.4 a5.6 c6.2 bb5.4 g5.4 a5.4 e5.4' }
});
defObj2();
function defObj2() { const b = buildObjects; buildObjects = () => { b(); defObj('portal', 28, 30, p => p.ell(14, 26, 12, 3, '#6a4ac8').ell(14, 26, 9, 2, '#c8b4ff').poly([[6, 26], [22, 26], [18, 2], [10, 2]], '#8f7ae8').poly([[9, 26], [19, 26], [16, 4], [12, 4]], '#e8e0ff'), { raw: 1, solid: false, light: [14, 18, 48, '#c8b4ff'] }); defObj('lect', 16, 22, p => p.rect(6, 9, 4, 11, '#7a5230').rect(3, 19, 10, 2, '#5a3a20').poly([[1, 6], [15, 6], [13, 12], [3, 12]], '#a87446').rect(3, 4, 5, 5, '#f4ead0').rect(8, 4, 5, 5, '#dccfae').rect(4, 6, 3, 1, '#a8987a').rect(9, 6, 3, 1, '#a8987a'), { light: [8, 6, 26, '#ffe08a'] }); defObj('hole', 32, 22, p => p.ell(16, 12, 15, 9, '#3a3048').ell(16, 12, 12, 7, '#0a0614'), { solid: false }); }; }

const wrapMap = (id, fn) => { const b = MAPS[id].build; MAPS[id].build = m => { b(m); fn(m); }; };
const clear = (m, x, y, w = 1) => { for (const o of m.objs.slice()) if (o.y === y && x < o.x + o.n && x + w > o.x) m.rm(o); };
const retalk = (m, s, fn) => { for (const n of m.npcs) if (n.s === s) n.talk = fn; };
const starName = () => G.F.star || '노아';

// ── 목표 ──
{
  const base = goalText; goalText = () => {
    if (!F('end')) return base(); if (!F('p2')) return '목표: 솔미르의 촌장과 이야기하자.'; if (!F('yura2')) return '목표: 하일렌의 유라에게 여덟 번째 별에 대해 묻자. (별등에서 다른 별등으로 이동할 수 있다)'; if (!F('sail')) return '목표: 벨포트 부두에서 안개섬으로 가는 배를 찾자.';
    if (!F('fog')) return `목표: 안개섬의 등대불 세 개를 켜서 안개를 걷자. (${[1, 2, 3].filter(i => F('lt' + i)).length}/3)`; if (!F('owl')) return F('lgate') ? '목표: 가라앉은 도서관의 가장 깊은 방으로 가자.' : '목표: 안개섬 북동쪽, 가라앉은 도서관을 조사하자.'; if (!F('ch4')) return '목표: 안개섬 부두의 해인 선장에게 이름을 찾아 주자.';
    if (!F('jam')) return '목표: 해인 선장의 배를 타고 유리사막으로 가서 자밀라를 만나자.'; if (!F('djinn')) return F('hgate') ? '목표: 모래시계탑 꼭대기로 가자.' : `목표: 사막 북쪽 모래시계탑에서 황금 톱니 세 개를 찾자. (${has('gearp')}/3)`; if (!F('ch5')) return '목표: 오아시스의 자밀라에게 돌아가자.';
    if (!F('sky')) return '목표: 재의 신전 위, 별이 진 제단에서 하늘길을 열자.'; if (!F('mgate')) return `목표: 별의 뒤편에서 잃어버린 기억 네 개를 찾자. (${[1, 2, 3, 4].filter(i => F('mem' + i)).length}/4)`; if (!F('end2')) return '목표: 이름 없는 별을 만나자.';
    return `이야기를 모두 마쳤다. 솔미르의 ${j(starName(), '이', '가')} 별의 탑으로 안내해 준다. 벨포트 게시판에는 수배 전단이 붙어 있다. (최고 기록 ${G.F.best || 0}층)`;
  };
}
// ── 느낌표 ── 말을 걸어야 이야기가 진행되는 사람: [인물, 지도, 조건]
const TALKS = [
  ['elder', 'solmir', () => !F('start') || F('end') && !F('p2')], ['dorn', 'belport', () => F('ch1') && !F('dorn')], ['yura', 'yura', () => F('ch2') && !F('yura') || F('p2') && !F('yura2')],
  ['haein', 'belport', () => F('yura2') && !F('isleIn') || F('ch4') && !F('oasisIn')], ['haein', 'isle', () => F('owl') && !F('oasisIn')], ['jamila', 'ojam', () => F('ch4') && !F('jam') || F('djinn') && !F('ch5')], ['noa', 'altar', () => F('ch5') && !F('backIn')]
];
const mustTalk = n => TALKS.some(([s, m, c]) => s === n.s && m === G.map && c());
const mustEnter = map => TALKS.some(([, m, c]) => m === map && c()); // 그 사람이 있는 집
// ── 별등 사이 이동 ── 벨포트의 별등을 되살린 뒤(2장 끝)부터. 하일렌이 습격당하는 동안에는 떠날 수 없다
async function lampTravel() {
  if (FAST || !F('ch2') || G.map === 'stower' || G.map === 'hailen' && F('yura') && !F('raid')) return; G.lamps = { solmir: [12, 5], belport: [20, 14], ...G.lamps }; const l = Object.keys(G.lamps).filter(k => k !== G.map && MAPS[k] && k !== 'stower'); if (!l.length) return;
  if (await menu([{ t: '여기 머문다' }, { t: '다른 별등으로 간다' }], { title: '별등이 속삭인다', w: 180 }) !== 1) return;
  const go = lampGoal(l); if (go) l.sort((a, b) => (b === go) - (a === go)); const mh = Math.round(clamp(H * .42, 96, 150)), r = await menu(l.map(k => ({ t: MAPS[k].n, mark: k === go, c: k === go ? '#ffd98a' : 0 })), { title: '어디로 갈까?', w: 190, y: 6, max: Math.floor((H - mh - 46) / 17), under: dim, info: i => miniWorld(placeOf(l[i]), H - mh - 4, mh) }); if (r < 0) return; const [x, y] = G.lamps[l[r]]; Snd.fx('light'); fadeC = '#fff6d8'; await fade(1, 500); loadMap(l[r], x, y + 1, 0); save('a'); await fade(0, 500); fadeC = '#0a0612';
}
// ── 배 ──
async function sail() {
  const all = { belport: ['벨포트', 24, 23], isle: ['안개섬', 11, 30], oasis: ['유리사막', 14, 22] }, ord = F('ch4') ? ['oasis', 'isle', 'belport'] : ['isle', 'belport'], l = ord.filter(k => k !== G.map); if (F('ch4') && G.map === 'oasis') l.reverse();
  const r = await ask('haein', '어디로 모실까요?', [...l.map(k => all[k][0]), '그만두기'], l.length); if (r >= l.length) return; const [n, x, y] = all[l[r]]; await fade(1, 500); if (!FAST) { const f = fadeA; fadeA = 0; await panel(() => { drawSky(7, 0); txt(`${n}까지 물결을 따라…`, W / 2, H * .62, '#fdf6e3', { al: 'center' }); }); fadeA = f; } await goMap(l[r], x, y, 3);
}

// ── 1부 지도에 더해지는 것 ──
wrapMap('home', m => { if (F('p2') && !F('owl')) retalk(m, 'marta', () => convo([['marta', '얘야, 밥은 먹었니? 그런데… 네 이름이 뭐였더라?'], ['rian', '할머니… 리안이에요.'], ['marta', '그래, 그래. 내 정신 좀 보게. 이 이름을 잊을 리가 없는데.']]).then(healAll)); if (F('end2')) retalk(m, 'marta', () => convo([['marta', '리안! 우리 리안, 밥 먹고 가거라. 이 이름은 백 번을 불러도 좋구나.']]).then(healAll)); });
wrapMap('solmir', m => {
  if (F('end') && !F('p2')) retalk(m, 'elder', () => p2Start()); else if (F('p2') && !F('owl')) { retalk(m, 'elder', () => convo([['elder', '유라 님이라면 여덟 번째 별을 아실 걸세. 별등에 손을 얹으면 다른 별등으로 갈 수 있다네.']])); retalk(m, 'woman', () => convo([['woman', '우리 딸을 부르려는데 이름이 안 떠올라서… 한참을 「얘야」 하고 불렀어. 무서워.']])); retalk(m, 'man', () => convo([['man', '적의 뒤를… 어, 자네 이름이 뭐였지? 분명 아는 얼굴인데.']])); }
  if (F('end2')) { clear(m, 10, 6); m.npc('noa', 10, 6, towerMenu, { fix: 1, n: starName() }); }
  const w = m.objs.find(o => o.o === 'well'); if (w && F('end')) { const act = wellAct; m.acts[m.i(w.x, w.y)] = act; m.acts[m.i(w.x + 1, w.y)] = act; }
});
async function wellAct() {
  const n = G.F.well = (G.F.well || 0) + 1, l = ['우물이다. 깊은 곳에서 물소리가 들린다.', '우물이다. 정말로 그냥 우물이다.', '우물 안에 얼굴이 비친다. 조금 피곤해 보인다.', '…계속 들여다볼 셈이야?', '우물이 슬슬 부담스러워하는 것 같다.', '저 아래에서 무언가 네모난 것이 반짝였다!'];
  if (n <= 6) return narr(l[n - 1]); if (has('disk') || F('disk')) return narr('우물은 다시 평범한 우물이 되었다.'); G.F.disk = 1; await narr('팔을 힘껏 뻗자 손끝에 납작하고 네모난 물건이 걸렸다.'); await getItem('disk'); await convo([['sera', '이런 재질은 처음 봐요. 책도 아니고, 과자도 아니고…'], ['pio', '바다에서 이상한 상자를 건졌다는 사람 이야기를 들은 적 있는데. 혹시 거기 들어가는 거 아냐?']]);
}
wrapMap('yura', m => { if (F('p2') && !F('yura2')) retalk(m, 'yura', yuraStar); else if (F('p2') && !F('end2')) retalk(m, 'yura', () => convo([['yura', '이름은 불러 주는 사람이 있을 때 비로소 이름이 된단다. 잊지 말거라.']])); else if (F('end2')) retalk(m, 'yura', () => convo([['yura', `「${starName()}」. 좋은 이름이구나. 칠십 년 만에 새 별의 이름을 불러 보는구나.`]])); });
wrapMap('belport', m => {
  if (!F('p2')) return; m.npc('haein', 24, 24, async () => { if (!F('sail')) return meetHaein(); await sail(); }, { fix: 1, dir: 3 });
  clear(m, 19, 12, 2); clear(m, 19, 13, 2); m.obj('board', 19, 12, { act: huntBoard }); clear(m, 12, 13); m.npc('baker', 12, 13, bakerTalk, { fix: 1 });
});
const HUNTS = [['kslime', 'forest', 24, 16, '속삭임 숲에서 번쩍이는 이슬방울이 나타났다. 도적들이 쫓다가 도리어 털렸다고 한다.', 'gbell', 1200], ['kwolf', 'snow', 22, 25, '하일렌 설원 동쪽 숲에 붉은 갈기의 늑대가 산다. 눈 위에 발자국이 남지 않는다.', 'fang', 1600], ['kscorp', 'canyon', 21, 6, '붉은 협곡에 밤처럼 새까만 전갈이 나온다. 낮에도 그 주위만 어둡다.', 'stinger', 2000], ['kmush', 'mine', 27, 22, '폐광 깊은 곳에서 버섯이 왕국을 세웠다. 임금님은 농담을 싫어한다.', 'bcap', 2600]];
for (const [id, map, x, y, , item, gold] of HUNTS) wrapMap(map, m => { if (G.F['h_' + id] !== 1) return; m.mon(x, y, [id], null, { o: { boss: 1 }, win: async () => { G.F['h_' + id] = 2; await notice(`수배 몬스터 「${EN[id].n}」을(를) 쓰러뜨렸다!`.replace('을(를)', j(EN[id].n, '을', '를').slice(-1))); await getGold(gold); await getItem(item); save('a'); } }); });
async function huntBoard() {
  if (FAST) return;
  for (; ;) { const r = await menu(HUNTS.map(([id]) => ({ t: EN[id].n, r: ['Lv' + EN[id].lv, '추적 중', '완료'][G.F['h_' + id] || 0], c: G.F['h_' + id] === 2 ? '#a8a4c0' : 0 })), { title: '현상수배', w: 190, y: 40, under: dim, info: i => { const l = wrap(HUNTS[i][4], W - 32); box(4, H - 22 - l.length * 14, W - 8, l.length * 14 + 18); l.forEach((s, q) => txt(s, 14, H - 13 - (l.length - q) * 14)); } }); if (r < 0) return; const [id, map] = HUNTS[r], k = 'h_' + id; if (G.F[k]) { await notice(G.F[k] === 1 ? `${mapName(map)}에 있다.` : '이미 해결한 수배다.'); continue; } if (await menu([{ t: '맡는다' }, { t: '그만두기' }], { title: EN[id].n, under: dim, w: 150 }) === 0) { G.F[k] = 1; Snd.fx('save'); await notice(`수배를 맡았다. ${mapName(map)}에서 찾아보자.`); } }
}
async function bakerTalk() {
  if (F('bread')) return shop('baker', ['bread', 'herb3', 'dew2']); if (has('honey')) { give('honey', -1); G.F.bread = 1; await convo([['baker', '이거야! 이 꿀이 필요했어! 잠깐만 기다려!'], ['baker', '자, 바르도 특제 꿀빵이다. 이제 매일 구울 테니 언제든 사러 와!'], ['pio', '…뭐야, 진짜 맛있잖아.']]); await getItem('bread', 5); return; }
  await convo(F('baker') ? [['baker', '유리사막에 피는 선인장 꿀이 있으면 빵이 완성될 텐데.']] : [['baker', '어서 옵쇼! …어, 너희냐?'], ['rian', '망루의 바르도? 여기서 뭐 하는 거야?'], ['baker', '착하게 산다고 했잖아! 빵집을 차렸다고. 그런데 빵이 영 퍽퍽해서 말이야.'], ['baker', '유리사막에 피는 선인장 꿀만 있으면 완벽할 텐데. 혹시 보면 가져다줘!']]); G.F.baker = 1;
}
wrapMap('altar', m => { if (!F('end')) return; if (F('ch5')) { m.obj('portal', 9, 7); m.npc('noa', 7, 7, () => F('sky') ? skyGo() : openSky(), { fix: 1, if: () => !F('end2') }); m.trig(9, 7, 1, 1, () => F('ch5'), () => F('sky') ? skyGo() : openSky()); } });
const skyGo = () => goMap('back', 19, 38, 3);

Object.assign(MAPS, {
  // ── 4장 ──
  isle: { n: '안개섬', size: [40, 34, 'w', 'tower'], music: 'sea', arena: 'isle', tint: () => F('fog') ? 0 : 'rgba(120,140,160,.28)', build(m) {
      m.fill(3, 17, 20, 14, 'a').fill(4, 18, 18, 11, 'e').fill(10, 29, 2, 4, 'd'); m.path('e', 4, [[20, 20], [26, 20], [26, 12], [31, 12]]).path('e', 4, [[26, 20], [32, 23]]).path('e', 4, [[26, 13], [16, 9], [9, 9]]).path('e', 3, [[32, 13], [32, 5]]).fill(29, 22, 8, 7, 'e').fill(5, 6, 8, 7, 'e').fill(30, 12, 7, 5, 'e'); m.fill(29, 28, 8, 2, 'a').fill(5, 13, 6, 1, 'a');
      m.path('p', 1, [[11, 28], [11, 23], [27, 23]]).path('p', 1, [[7, 23], [11, 23]]);
      m.house(5, 18, 5, 4, { to: 'iinn', roof: '#4a62a0', sign: 'bed' }).house(13, 18, 6, 4, { to: 'ishop', roof: '#3f7a5a', sign: 'sword' }).house(14, 24, 5, 4, { to: 'ihouse', roof: '#a5702e' }).house(30, 2, 7, 4, { to: 'lib', roof: '#5a3a6a', wall: '#b8a890', sign: 'star' });
      m.lamp(12, 26); m.obj('boat', 7, 31); m.obj('barrel', 9, 28); m.obj('sign', 23, 21, { act: () => narr('북동쪽: 가라앉은 도서관\n(글씨 아래 이름을 적는 칸이 전부 비어 있다)') });
      m.npc('haein', 11, 32, async () => { if (F('owl') && !F('ch4')) return ch4End(); await sail(); }, { fix: 1, dir: 3 });
      m.npc('girl', 20, 27, async () => { if (F('pearl')) return convo([['girl', '내 이름은 산호야! 이제 절대 안 잊어버릴 거야!']]); if (has('shell') >= 5) { give('shell', -5); G.F.pearl = 1; await convo([['girl', '다섯 개다! 언니가 목걸이 만들어 줄게. 어, 언니 아닌가?'], ['girl', '아무튼 이거! 조개 안에 들어 있던 진주도 넣었어!']]); return getItem('pearl'); } await convo([['girl', `분홍 조개를 다섯 개 모으면 잊어버린 게 생각날 것 같아. 바닷가에 있을 텐데… (${has('shell')}/5)`]]); }, { wander: 1 });
      m.npc('sailor', 10, 25, async () => convo(F('owl') ? [['sailor', '이름이 돌아왔어! 내 이름은 만복이야, 만복이!']] : [['sailor', '이 섬 사람들은 서로를 「거기」라고 부른다네. 이름이 하나씩 사라졌거든.'], ['sailor', '작은 등대불 세 개만 켜면 안개가 걷힐 텐데, 이상한 게 돌아다녀서 다들 무서워해.']]), { wander: 1 });
      for (const [i, x, y] of [[1, 34, 25], [2, 7, 8], [3, 35, 14]]) if (F('lt' + i)) m.obj('torch', x, y); else { const r = m.obj('torchOff', x, y, { act: async () => { G.F['lt' + i] = 1; m.rm(r); m.obj('torch', x, y); Snd.fx('fire'); const n = [1, 2, 3].filter(q => F('lt' + q)).length; await narr(`등대불을 켰다. 주위의 안개가 조금 옅어졌다. (${n}/3)`); if (n === 3) { G.F.fog = 1; Snd.fx('light'); for (const o of m.objs.filter(o => o.o === 'fog')) m.rm(o); await convo([['pio', '와, 안개가 걷힌다! 저기 북동쪽에 큰 건물이 있어!'], ['sera', '지도에 없는 건물이에요. 설마 전설의 가라앉은 도서관?']]); } } }); }
      if (!F('fog')) for (const y of [8, 9]) m.obj('fog', 32, y, { act: () => narr('짙은 안개가 길을 막고 있다. 들어가면 자꾸 제자리로 돌아온다.') });
      for (const [i, x, y] of [[1, 3, 29], [2, 22, 30], [3, 36, 29], [4, 10, 13], [5, 5, 13]]) if (!F('sh' + i)) { const r = m.obj('shell', x, y, { act: async () => { G.F['sh' + i] = 1; m.rm(r); await getItem('shell'); } }); }
      m.chest('i1', 5, 6, 'compass').chest('i2', 36, 22, 'dew2', 2).chest('i3', 36, 12, 'gold', 700); m.scatter(['bush', 'tree2', 'rock'], .05, 13, 2, 26, 24); m.scatter(['bush', 'rock'], .05, 4, 5, 9, 9);
      m.mon(25, 21, ['crab', 'crab']).mon(27, 15, ['wisp', 'crab']).mon(18, 11, ['crab', 'wisp', 'wisp']).mon(9, 10, ['crab', 'crab', 'wisp']).mon(32, 25, ['wisp', 'wisp', 'crab']).mon(34, 27, ['crab', 'crab', 'crab']).mon(33, 14, ['wisp', 'crab', 'wisp']);
    }, async enter() { if (F('isleIn')) return; G.F.isleIn = 1; busy = true; await convo([['haein', '다 왔습니다. 여기가 안개섬… 그런데 이상하군요. 왜 가슴이 이렇게 답답한지.'], ['pio', '저 사람들 봐. 서로 이름을 안 부르고 「거기」라고 해.'], ['noa', '이 안개… 나, 알아. 외로울 때 나오는 숨이야.'], ['rian', '누군가가 이 섬에서 이름을 거두어 가고 있어. 안개부터 걷어 보자.']]); busy = false; } },
  iinn: { n: '안개섬 여관', size: room(10, 8), music: 'sea', build(m) { inner(m); m.obj('counter', 1, 4); m.obj('counter', 2, 4); m.obj('counter', 3, 4); m.obj('bed', 6, 4); m.obj('bed', 8, 4); m.obj('pot', 4, 2); m.npc('sora', 2, 3, async () => { if (!F('soraT') && !F('owl')) { G.F.soraT = 1; await convo([['sora', '어서 오세요. 저는… 죄송해요, 이름이 생각나지 않아요.'], ['sora', '매일 저녁 부두에 나가 누군가를 기다려요. 누구를 기다리는지도 모르면서요.']]); } await inn('sora', 60); }, { fix: 1 }); } },
  ishop: { n: '안개섬 상점', size: room(10, 8), music: 'sea', build(m) { inner(m); for (let x = 1; x < 8; x++) m.obj('counter', x, 4); m.obj('shelf', 1, 2); m.obj('shelf', 6, 2); m.npc('smith', 3, 3, () => shop('smith', ['sw6', 'st5', 'hm4', 'bw4', 'ar6', 'lt6', 'rb6']), { fix: 1 }); m.npc('merchant', 5, 3, () => shop('merchant', ['herb2', 'herb3', 'dew', 'dew2', 'anti', 'feather']), { fix: 1 }); } },
  ihouse: { n: '등대지기의 집', size: room(9, 8), music: 'sea', build(m) { inner(m); m.obj('shelf', 1, 2); m.obj('table', 1, 5); m.obj('pot', 7, 2); m.obj('pc', 5, 3, { act: pcAct }); m.npc('man2', 3, 4, async () => convo(F('medal') ? [['man2', '그 상자, 이젠 불이 꺼졌어. 그런데 밤이면 가끔 노랫소리가 들린다네.']] : [['man2', '저 상자는 바다에서 건졌다네. 유리판이 달렸는데 거울도 아니고 창문도 아니야.'], ['man2', '앞에 납작하고 네모난 걸 넣는 구멍이 있던데. 그런 물건이 세상에 있을까?']])); } },
  lib: { n: '가라앉은 도서관', size: [34, 36, 'W', 'library'], music: 'dungeon', tint: CAVE, arena: 'lib', build(m) {
      m.path('f', 2, [[16, 35], [16, 33]]).fill(10, 26, 14, 8, 'f').path('f', 2, [[10, 29], [5, 29]]).fill(2, 26, 6, 7, 'f').path('f', 2, [[23, 29], [28, 29]]).fill(26, 26, 6, 7, 'f').path('f', 2, [[16, 26], [16, 22]]).fill(8, 16, 18, 7, 'f').path('f', 2, [[8, 19], [4, 19]]).fill(2, 16, 4, 7, 'f').path('f', 2, [[25, 19], [29, 19]]).fill(28, 16, 4, 7, 'f').path('f', 2, [[16, 16], [16, 10]]).fill(9, 3, 16, 8, 'f').fill(16, 3, 2, 33, 'c');
      m.warp(16, 35, 2, 1, 'isle', 33, 6, 0); m.lamp(13, 28); for (const [x, y] of [[10, 26], [13, 26], [19, 26], [22, 26], [8, 16], [11, 16], [20, 16], [23, 16], [9, 3], [12, 3], [20, 3], [23, 3], [2, 26], [30, 26]]) m.obj('shelf', x, y); for (const [x, y] of [[15, 26], [18, 26], [14, 16], [19, 16], [15, 3], [18, 3]]) m.obj('torch', x, y); m.obj('table', 20, 31); m.obj('table', 11, 21); m.obj('crate', 25, 22);
      m.chest('l1', 2, 32, 'herb3', 3).chest('l2', 31, 32, 'rb6').chest('l3', 2, 16, 'gold', 900).chest('l4', 31, 22, 'feather', 2);
      const gate = F('lgate') ? null : m.obj('gate', 16, 13, { act: () => narr('문에 글씨가 떠오른다. 「이름을 기억하는 자만 지나가라. 세 권의 책에 답하라.」') });
      LECT.forEach(([k, x, y, qs]) => m.obj('lect', x, y, { act: async () => { if (F(k)) return narr('책은 만족한 듯 덮여 있다.'); await narr('책이 저절로 펼쳐지며 글씨가 나타났다.'); for (const [q, right, ...bad] of qs) if (!await quiz(q, right, bad)) { await narr('「…틀렸다.」 책장이 날카롭게 펄럭인다!'); await battle(['book', 'inkb', 'book'], 'lib', { boss: 0 }); await narr('책이 다시 조용해졌다. 한 번 더 답해 보자.'); return; } G.F[k] = 1; Snd.fx('light'); const n = LECT.filter(l => F(l[0])).length; await narr(`「그 이름을 기억하고 있구나.」 책이 빛나며 덮였다. (${n}/3)`); if (n === 3) { G.F.lgate = 1; Snd.fx('quake'); shakeT = .6; if (gate) m.rm(gate); await narr('어딘가에서 문이 열리는 소리가 들린다.'); } } }));
      if (!F('owl')) { m.npc('owl', 16, 5, bossOwl, { fix: 1 }); m.trig(16, 8, 2, 1, () => !F('owl'), bossOwl); } else m.npc('owl', 13, 6, talk('부엉. 이름책은 네가 가지고 있거라. 빈 쪽이 아직 하나 남았으니.'), { fix: 1 });
      m.mon(20, 29, ['book', 'inkb']).mon(4, 30, ['book', 'book']).mon(29, 30, ['inkb', 'inkb', 'book']).mon(12, 20, ['book', 'wisp', 'inkb']).mon(22, 18, ['inkb', 'book', 'book']).mon(4, 21, ['wisp', 'wisp', 'book']).mon(29, 21, ['inkb', 'inkb', 'inkb']);
    } },
  // ── 5장 ──
  oasis: { n: '오아시스 마을', size: [30, 27, 'a', 'sand'], music: 'desert', fx: 'dust', arena: 'desert', build(m) {
      m.fill(0, 23, 30, 4, 'w').fill(13, 23, 3, 3, 'd').path('y', 2, [[14, 0], [14, 21]]).path('y', 1, [[6, 8], [23, 8]]).path('y', 1, [[6, 17], [23, 17]]).fill(17, 11, 5, 4, 'w'); m.house(4, 4, 5, 4, { to: 'oinn', roof: '#4a9a9a', wall: '#e8d4a8', sign: 'bed' }).house(20, 4, 6, 4, { to: 'oshop', roof: '#a83a5a', wall: '#e8d4a8', sign: 'sword' }).house(4, 13, 5, 4, { to: 'ojam', roof: '#7a5ac8', wall: '#f0e0b8', sign: 'star' });
      m.lamp(11, 11); m.obj('boat', 17, 25); m.npc('haein', 14, 24, sail, { fix: 1, dir: 3 }); m.obj('sign', 12, 3, { act: () => narr('북쪽: 유리사막, 모래시계탑') }); for (const [x, y] of [[16, 11], [22, 13], [18, 10], [17, 15], [22, 16]]) m.obj('palm', x, y);
      const loop = !F('djinn'); m.npc('desert', 11, 16, async () => { if (!loop) return convo([['desert', '어제 심은 씨앗이 오늘 싹을 틔웠다네! 내일이 있다는 건 굉장한 일이야!']]); const n = G.F.loop = (G.F.loop || 0) + 1; await convo([['desert', '어서 오시오! 처음 뵙는 분들이구려!'], ...(n > 1 ? [['pio', `…${['두', '세', '네', '다섯'][Math.min(n - 2, 3)]} 번째인데요.`]] : [])]); }, { wander: 1 });
      m.npc('dboy', 20, 18, async () => convo(loop ? [['dboy', '내일이 내 생일이야! 어제도 내일이 생일이었는데… 그 전날도…']] : [['dboy', '나 드디어 아홉 살이 됐어! 백 번쯤 기다린 것 같아!']]), { wander: 1 }); m.npc('desertw', 9, 10, async () => convo(loop ? [['desertw', '북쪽 탑에서 종이 울리면 해가 다시 떠요. 원래 그런 거 아니었나요?']] : [['desertw', '밤하늘의 별이 어제와 다른 자리에 있어요. 이렇게 기쁜 일이었다니.']]));
      m.warp(14, 0, 2, 1, 'dune', 20, 34, 3); m.border(['palm', 'cact'], 2); m.scatter(['cact', 'palm', 'glassy'], .05, 2, 2, 26, 18);
    }, async enter() { if (F('oasisIn')) return; G.F.oasisIn = 1; busy = true; await convo([['dorn', '덥구먼… 투구에 달걀을 깨면 익겠어.'], ['noa', '저 탑. 저기 시간이 멈춰 있어. 내가 떨어지던 날부터.'], ['sera', '이 마을의 지도자는 점술가 자밀라 님이래요. 먼저 찾아가 봐요.']]); busy = false; } },
  oinn: { n: '오아시스 여관', size: room(10, 8, 'sand'), music: 'desert', build(m) { inner(m); m.obj('counter', 1, 4); m.obj('counter', 2, 4); m.obj('counter', 3, 4); m.obj('bed', 6, 4); m.obj('bed', 8, 4); m.obj('pot', 5, 2); m.npc('desertw', 2, 3, () => inn('desertw', 80), { fix: 1 }); } },
  oshop: { n: '오아시스 상점', size: room(10, 8, 'sand'), music: 'desert', build(m) { inner(m); for (let x = 1; x < 8; x++) m.obj('counter', x, 4); m.obj('shelf', 1, 2); m.obj('shelf', 6, 2); m.npc('smith', 3, 3, () => shop('smith', ['sw7', 'st6', 'hm5', 'bw5', 'ar7', 'lt7', 'rb7']), { fix: 1 }); m.npc('merchant', 5, 3, () => shop('merchant', ['herb3', 'dew2', 'anti', 'feather']), { fix: 1 }); } },
  ojam: { n: '자밀라의 집', size: room(9, 8, 'sand'), music: 'desert', build(m) { inner(m); m.obj('rug', 3, 5); m.obj('shelf', 1, 2); m.obj('scope', 7, 3); m.obj('table', 6, 5); m.npc('jamila', 4, 3, async () => { if (F('djinn') && !F('ch5')) return ch5End(); if (F('ch5')) return convo([['jamila', '잘 다녀오게. 오늘 자네들이 떠난 것도, 내일이면 어제가 되겠지.']]); await jamilaTalk(); }, { fix: 1 }); } },
  dune: { n: '유리사막', size: [42, 37, 'W', 'dune'], music: 'desert', fx: 'dust', arena: 'desert', build(m) {
      const c = [[20, 36], [20, 28], [10, 24], [8, 14], [18, 10], [30, 12], [35, 6]]; m.path('a', 4, c).path('a', 4, [[20, 28], [33, 27]]).path('a', 3, [[8, 14], [3, 8]]).path('a', 3, [[18, 10], [17, 3]]).path('a', 3, [[30, 12], [36, 18]]).path('y', 1, c.map(([x, y]) => [x + 1, Math.min(36, y + 1)]));
      m.fill(36, 5, 1, 1, 'a'); m.house(33, 2, 6, 4, { to: 'hgt', roof: '#c8a060', wall: '#d8b878', sign: 'star' }); m.warp(20, 36, 4, 1, 'oasis', 14, 1, 0); m.lamp(33, 8); m.chest('d1', 3, 7, 'herb3', 4).chest('d2', 18, 3, 'gold', 1500).chest('d3', 38, 18, 'hm5');
      if (!F('honey')) { const r = m.obj('flower', 35, 28, { act: async () => { G.F.honey = 1; m.rm(r); await narr('선인장 꽃에서 달콤한 꿀이 흘러나온다.'); await getItem('honey'); } }); }
      m.base = 'a'; m.scatter(['cact', 'glassy', 'rockR', 'glassy', 'cact'], .13);
      m.mon(21, 31, ['cactus', 'cactus']).mon(14, 26, ['worm', 'cactus']).mon(28, 28, ['mirage', 'cactus', 'worm']).mon(9, 19, ['worm', 'worm']).mon(14, 12, ['mirage', 'mirage', 'cactus']).mon(24, 12, ['worm', 'mirage', 'worm']).mon(33, 15, ['cactus', 'worm', 'cactus']).mon(5, 10, ['mirage', 'worm', 'mirage']);
    } },
  hgt: { n: '모래시계탑', size: [30, 34, 'W', 'sand'], music: 'dungeon', tint: CAVE, arena: 'hourglass', build(m) {
      m.path('h', 2, [[14, 33], [14, 31]]).fill(10, 26, 10, 6, 'h').path('h', 2, [[10, 29], [4, 29], [4, 23]]).fill(2, 18, 7, 6, 'h').path('h', 2, [[19, 29], [24, 29], [24, 23]]).fill(21, 18, 7, 6, 'h').path('h', 2, [[14, 26], [14, 22]]).fill(11, 17, 8, 6, 'h').path('h', 2, [[4, 18], [4, 13]]).fill(2, 8, 7, 6, 'h').path('h', 2, [[24, 18], [24, 13]]).fill(21, 8, 7, 6, 'h').path('h', 2, [[14, 17], [14, 12]]).fill(11, 3, 8, 10, 'h');
      m.warp(14, 33, 2, 1, 'dune', 36, 6, 0); m.lamp(17, 20); for (const [x, y] of [[10, 26], [19, 26], [11, 17], [18, 17], [2, 18], [27, 18], [2, 8], [27, 8], [11, 3], [18, 3]]) m.obj('torch', x, y); for (const [x, y] of [[12, 6], [17, 6], [12, 10], [17, 10]]) m.obj('pillar', x, y);
      m.obj('sign', 17, 30, { act: () => narr('「모래가 위에 있으면 해의 문이, 아래에 있으면 달의 문이 열린다. 세 톱니를 모은 자만 시간을 만나리라.」') });
      const A = [[4, 26], [24, 15]], B2 = [[24, 26], [4, 15]], H3 = [[12, 28], [7, 21], [22, 21]]; let doors = [], glass = [];
      const put = () => { [...doors, ...glass].forEach(o => m.rm(o)); const s = F('hg') ? 1 : 0; doors = (s ? A : B2).map(([x, y]) => m.obj(s ? 'gateA' : 'gateB', x, y, { act: () => narr(s ? '해가 새겨진 문이다. 모래가 아래에 있는 동안은 열리지 않는다.' : '달이 새겨진 문이다. 모래가 위에 있는 동안은 열리지 않는다.') })); glass = H3.map(([x, y]) => m.obj(s ? 'hg1' : 'hg0', x, y, { act: async () => { G.F.hg = s ? 0 : 1; Snd.fx('door'); put(); await narr(s ? '모래시계를 뒤집었다. 해의 문이 열리고 달의 문이 닫혔다.' : '모래시계를 뒤집었다. 달의 문이 열리고 해의 문이 닫혔다.'); } })); }; put();
      for (const [i, x, y] of [[1, 5, 9], [2, 25, 9], [3, 26, 21]]) if (!F('gr' + i)) { const r = m.obj('gear', x, y, { act: async () => { G.F['gr' + i] = 1; m.rm(r); await getItem('gearp'); } }); }
      if (!F('hgate')) { const q = m.obj('gate', 14, 15, { act: async () => { if (has('gearp') < 3) return narr(`톱니바퀴 세 개가 빠져 있다. 탑 어딘가에 있을 것이다. (${has('gearp')}/3)`); give('gearp', -3); G.F.hgate = 1; Snd.fx('quake'); shakeT = .6; m.rm(q); await narr('톱니를 끼우자 탑 전체가 째깍거리기 시작했다. 문이 열렸다!'); } }); }
      m.chest('h1', 2, 23, 'sw7').chest('h2', 27, 13, 'dew2', 3).chest('h3', 8, 13, 'bw5').chest('h4', 12, 21, 'feather', 3);
      if (!F('djinn')) { m.npc('djinn', 14, 6, bossDjinn, { fix: 1 }); m.trig(14, 9, 2, 1, () => !F('djinn'), bossDjinn); }
      m.mon(17, 28, ['sandman', 'glass']).mon(5, 20, ['glass', 'mirage']).mon(24, 20, ['sandman', 'sandman']).mon(14, 20, ['glass', 'sandman', 'mirage']).mon(6, 11, ['glass', 'glass', 'sandman']).mon(24, 11, ['sandman', 'mirage', 'sandman']);
    } },
  // ── 6장 ──
  back: { n: '별의 뒤편', size: [40, 40, 'v', 'void'], music: 'void', arena: 'void', build(m) {
      m.path('z', 2, [[19, 39], [19, 29]]).fill(15, 22, 10, 8, 'z').path('z', 2, [[15, 27], [9, 30]]).fill(3, 28, 7, 6, 'z').path('z', 2, [[24, 27], [30, 30]]).fill(30, 28, 7, 6, 'z').path('z', 2, [[15, 23], [9, 16]]).fill(3, 14, 7, 6, 'z').path('z', 2, [[24, 23], [30, 16]]).fill(30, 14, 7, 6, 'z').path('z', 2, [[19, 22], [19, 14]]).fill(13, 7, 14, 8, 'z');
      m.warp(19, 39, 2, 1, 'altar', 8, 10, 0); m.lamp(17, 26); m.lamp(15, 12); for (const [x, y] of [[13, 7], [26, 7], [13, 14], [26, 14], [15, 22], [24, 22], [24, 29]]) m.obj('pillar', x, y);
      MEMS.forEach(([x, y, who, fn], i) => { const k = 'mem' + (i + 1); const r = m.obj(F(k) ? 'crystal' : 'crystalOff', x, y, F(k) ? {} : { act: async () => { G.F[k] = 1; Snd.fx('light'); await fn(); m.rm(r); m.obj('crystal', x, y); const n = [1, 2, 3, 4].filter(q => F('mem' + q)).length; await narr(`${HERO[who].n}의 기억이 돌아왔다. (${n}/4)`); if (n === 4) { G.F.mgate = 1; Snd.fx('quake'); shakeT = .6; if (gate) m.rm(gate); await narr('북쪽 길을 막던 어둠이 걷혔다.'); } } }); });
      const gate = F('mgate') ? null : m.obj('gateB', 19, 18, { act: () => narr('문 너머에서 네 사람의 목소리가 들린다. 「너희는 누구지? 기억나지 않아.」') });
      m.chest('b1', 3, 33, 'sw8').chest('b2', 36, 33, 'hm6').chest('b3', 3, 14, 'bw6').chest('b4', 36, 14, 'st7').chest('b5', 23, 28, 'herb3', 4);
      m.obj('portal', 19, 8); m.warp(19, 8, 2, 1, 'core', 9, 15, 3, async () => { if (F('shadow')) return true; await bossShadow(); return false; });
      m.mon(22, 25, ['eye', 'vghost']).mon(6, 31, ['shade', 'eye']).mon(33, 31, ['vghost', 'vghost', 'eye']).mon(6, 17, ['shade', 'vghost', 'eye']).mon(33, 17, ['shade', 'shade', 'vghost']).mon(12, 28, ['eye', 'eye', 'eye']).mon(27, 20, ['vghost', 'shade', 'eye']);
    }, async enter() { if (F('backIn')) return; G.F.backIn = 1; busy = true; await convo([['pio', '발밑에 하늘이 있어… 아래를 보지 마, 아래를 보지 마…'], ['noa', '여기가 내가 있던 곳이야. 별의 뒤편. 아무도 보지 않는 쪽.'], ['sera', '머리가… 어라? 우리 고향이 어디였죠? 생각이 안 나요.'], ['dorn', '나도 그래. 기억이 새어 나가고 있어!'], ['noa', '흩어진 기억은 수정이 돼. 네 개를 전부 찾아야 해!']]); busy = false; } },
  core: { n: '이름 없는 별', size: [20, 18, 'v', 'void'], music: 'void', arena: 'void', build(m) { m.path('z', 2, [[9, 16], [9, 12]]).fill(4, 3, 12, 10, 'z'); m.warp(9, 16, 2, 1, 'back', 19, 10, 0); for (const [x, y] of [[4, 4], [15, 4], [4, 12], [15, 12]]) m.obj('pillar', x, y); if (!F('end2')) { m.npc('void', 9, 6, finale2, { fix: 1 }); m.trig(9, 10, 2, 1, () => !F('end2'), finale2); } } },
  // ── 별의 탑 ──
  stower: { get n() { return `별의 탑 ${G?.tf || 1}층`; }, size: [28, 28, 'v', 'void'], music: 'void', arena: 'void', build(m) {
      const p = towerPlan(), lv = 28 + Math.round(G.tf * 1.3), R = p.R; for (const [a, b] of p.links) m.path('z', 2, [p.mid[a], p.mid[b]]); for (const r of p.rooms) m.fill(r.x, r.y, r.w, r.h, 'z');
      const [sx, sy] = p.mid[p.start], [ex, ey] = p.mid[p.end], up = async () => { G.tf++; G.F.best = Math.max(G.F.best || 0, G.tf); const q = towerPlan(); Snd.fx('light'); healSome(); await goMap('stower', ...q.mid[q.start], 3); };
      m.npc('noa', sx - 1, sy - 1, async () => { if (await ask('noa', '더 올라갈래? 아니면 마을로 돌아갈까?', ['계속 오르자', '마을로 돌아가자'], 0) === 1) await goMap('solmir', 11, 7, 0); }, { fix: 1, n: starName() });
      const pool = ['eye', 'vghost', 'shade', 'glass', 'sandman', 'mirage', 'book', 'inkb', 'wisp', 'ashman', 'ashwolf', 'spirit'], boss = G.tf % 5 === 0 ? TBOSS[(G.tf / 5 - 1) % TBOSS.length] : null;
      if (boss) { const win = async () => { G.F['tb'] = Math.max(G.F.tb || 0, G.tf); const r = TPRIZE[G.tf]; m.npcs = m.npcs.filter(n => n.s !== EN[boss].s); m.obj('portal', ex, ey); if (r && !F('tp' + G.tf)) { G.F['tp' + G.tf] = 1; await getItem(r); } else await getGold(500 + G.tf * 120); healAll(); save('a'); }; m.npc(EN[boss].s, ex, ey, async () => { await say('noa', '탑이 기억하는 강한 상대야. 조심해!', { n: starName() }); await battle([boss], 'void', { boss: 1, lvl: lv + 6 }); await win(); }, { fix: 1 }); m.trig(ex, ey, 2, 1, () => !m.npcs.some(n => n.s === EN[boss].s), up); }
      else { m.obj('portal', ex, ey); m.trig(ex, ey, 1, 1, null, up); }
      p.rooms.forEach((r, i) => { if (i === p.start || (boss && i === p.end)) return; const [x, y] = p.mid[i]; if (i !== p.end && R() < .85) m.mon(x, y, Array.from({ length: 2 + Math.floor(R() * 2) }, () => pool[Math.floor(R() * pool.length)]), null, { o: { lvl: lv } }); if (i !== p.end && R() < .4) { const it = [['herb3', 1], ['dew2', 1], ['feather', 1], ['gold', 200 + G.tf * 40]][Math.floor(R() * 4)]; m.chest(`t${G.tseed}_${G.tf}_${i}`, r.x, r.y, ...it); } });
    } },
  // ── 숨은 방 ──
  room94: { n: '1994년의 어느 밤', size: room(9, 8), music: 'sad', tint: 'rgba(10,10,40,.55)', build(m) { inner(m); m.obj('rug', 3, 5); m.obj('shelf', 1, 2); m.obj('bed', 7, 5); m.obj('pc', 4, 2); m.npc('boy', 4, 3, kidTalk, { fix: 1, dir: 3, n: '컴퓨터를 켠 아이' }); m.warps.length = 0; m.warp(4, 7, 1, 1, 'ihouse', 5, 5, 0); }, async enter() { if (F('room94')) return; G.F.room94 = 1; busy = true; await convo([['sera', '여기는… 어디죠? 저 상자, 빛나고 있어요.'], ['pio', '쉿. 누가 있어. 꼬마가 몰래 뭔가 하고 있는데?']]); busy = false; } }
});

// ── 도서관 문제 ──
const LECT = [
  ['q1', 4, 28, [['솔미르의 별씨앗을 훔친 도적 두목의 이름은?', '바르도', '도른', '벨카스'], ['십 년 전 별을 찾아 떠난 솔미르의 별지기는?', '하르크', '유라', '토리']]],
  ['q2', 29, 28, [['도른이 폐광에서 찾던 견습의 이름은?', '토리', '피오', '나비'], ['칠십 년 동안 하일렌의 등불을 지킨 별지기는?', '유라', '마르타', '세라']]],
  ['q3', 30, 18, [['재의 왕을 깨우려 한 대천문관의 이름은?', '벨카스', '바르도', '하르크'], ['마지막 질문이다. 지금 이 책을 읽는 별지기의 이름은?', '리안', '꼬마', '…기억나지 않는다']]]
];
async function quiz(q, right, bad) { if (FAST) return true; const l = [right, ...bad].sort(() => Math.random() - .5); return l[await ask('', q, l)] === right; }

// ── 기억 ──
const MEMS = [
  [5, 30, 'rian', () => convo([['boy', '아저씨는 왜 매일 별등을 켜요?'], ['harkf', '누군가 길을 잃었을 때, 돌아올 곳이 보여야 하니까.'], ['boy', '나는 돌아올 곳이 없는데. 이름도 없고.'], ['harkf', '그럼 오늘부터 리안이라고 하자. 옛말로 「등불이 있는 언덕」이라는 뜻이다.'], ['rian', '…맞아. 내 이름은 스승님이 지어 주셨어. 그날부터 나한테 집이 생겼지.']])],
  [34, 30, 'dorn', () => convo([['dorn', '이보게 하르크, 이런 못난 검을 받아 가겠다고?'], ['harkf', '자네가 처음 벼린 검 아닌가. 이름은 새겼나?'], ['dorn', '부끄러워서 못 새겼네. 다음에 더 잘 만들면 새기지.'], ['harkf', '못난 것에도 이름은 필요해. 그래야 아껴 주지.'], ['dorn', '…그래서 그 뒤로 만든 것에는 전부 내 이름을 새겼다. 잊을 뻔했군.']])],
  [5, 16, 'pio', () => convo([['girl', '피오 오빠, 이거 어디서 났어? 빵이 이렇게 많아!'], ['pio', '형이 일해서 샀지! 자, 하나씩. 순무, 모래, 보리, 콩알!'], ['girl', '오빠는 우리 이름을 다 외워?'], ['pio', '당연하지. 스물세 명 전부. 자기 전에 한 번씩 불러 보거든.'], ['pio', '…맞아. 내가 훔친 건 전부 그 애들 거였어. 이름을 잊으면 안 돼. 순무, 모래, 보리, 콩알…']])],
  [34, 16, 'sera', () => convo([['belkas', '세라, 저 별의 이름을 아느냐?'], ['sera', '아뇨, 스승님. 책에 안 나와 있어요.'], ['belkas', '그렇다면 아직 아무도 부르지 않은 별이로구나. 언젠가 네가 지어 주렴.'], ['sera', '스승님은 나쁜 사람이 되었지만… 그날 저한테 별을 보여 주신 것도 진짜였어요.'], ['noa', '…그 별, 나야. 그날 너희가 나를 봤어. 딱 한 번.']])]
];

// ── 장면 ──
async function p2Start() {
  await convo([['elder', '리안, 하늘을 보게. 별이 여덟 개야. 지킴별은 일곱뿐인데.'], ['rian', '일지에도 이상한 글이 나타났어요. 숫자가 마이너스예요. 이십오만 구천팔백팔십.'], ['sera', '계산해 봤어요. 하루에 하나씩이면… 칠백십이 년이에요. 다 쓰고도 칠백 년을 더 켠 사람이 있다는 거예요.'], ['elder', '……리안. 더는 못 숨기겠네. 이걸 받게.']]);
  await logPage('숫자는 리안에게 남은 밤이오. 아이에게는 말하지 마시오. 방법을 찾아 돌아오겠소. — 하르크', null, null, '찢어진 한 장');
  await convo([['em', P], ['rian', '…쥐가 아니었네요.'], ['elder', '내가 찢었네. 유라 님 편지도 내가 숨겼어. 자네가 등을 안 켜면 마을이 어두워지니까… 십 년을 모른 척했네.'], ['elder', '빈 무덤을 세운 것도 나일세. 죽었다고 하면, 아무도 묻지 않을 테니.']]);
  const q = await ask('rian', '(촌장에게 뭐라고 할까?)', ['화가 나요', '괜찮아요', '(말없이 종이를 접는다)']); await convo(q === 1 ? [['elder', '괜찮다고 하지 말게. 그 말에 십 년을 기대 살았으니.']] : q === 0 ? [['elder', '그래. 화내 주게. 이제야 숨을 쉬겠구먼.']] : [['elder', '…미안하네. 미안하네, 리안.']]);
  await convo([['malang', '짐은 화났다! 이 자를 하루 종일 등불지기로 임명한다!'], ['elder', '…오늘 밤부터 하겠네. 내일도, 모레도.'], ['marta', '얘야, 거기 있었구나. 음… 네 이름이… 이름이 뭐였더라?'], ['em', P], ['rian', '할머니? 저예요, 리안!'], ['malang', '한심하구나! 짐처럼 위대한 이름이면 잊을 리 없다. 짐은 용왕 드라… 드라… …드라 뭐였느냐?'], ['pio', '…말랑아?'], ['malang', '그래, 말랑이. 그건 생각난다. 이상하구나. 짐이 지은 이름만 사라졌다.']]);
  if (!FAST) { fadeC = '#fff6d8'; Snd.fx('lamp'); shakeT = .8; await fade(1, 500); } M.npc('noa', 13, 9, () => { }, { fix: 1 }); await fade(0, 700); fadeC = '#0a0612';
  await convo([['pio', '하늘에서 사람이 떨어졌어!'], ['noa0', '…여기, 밝다. 너희가 불을 켰어?'], ['rian', '괜찮아? 너, 이름이 뭐야?'], ['noa0', '없어. 아무도 불러 준 적 없어.'], ['pio', '없으면 불편한데. 음, 「노아」 어때? 우리 고아원 막내한테 지어 주려던 이름이야.'], ['noa', '노아. …노아. 응. 잠깐만 빌릴게.'], ['malang', '반납 기한은 있느냐?'], ['noa', '저 여덟 번째 별이 이름을 먹고 있어. 전부 먹으면, 아무도 서로를 부르지 못하게 돼.'], ['noa', '…그 글씨. 나, 그 글씨 알아. 아주 좋아하는 글씨야. 누구 건지는 모르겠어.'], ['elder', '유라 님께 가 보게. 일곱 별이 모두 켜졌으니 이제 어느 마을의 별등으로든 갈 수 있을 걸세.']]);
  G.F.p2 = 1; G.lamps = { solmir: [12, 5], belport: [20, 14], hailen: [12, 13], temple: [12, 13], ...G.lamps }; M.npcs = M.npcs.filter(n => n.s !== 'noa'); await notice('일곱 별등이 모두 이어졌다! 하일렌과 재의 신전으로도 바로 이동할 수 있다.'); await chapterCard('CHAPTER 4', '마이너스의 별지기'); loadMap('solmir', P.x, P.y, P.dir); save('a');
}
async function yuraStar() {
  await convo([['yura', '여덟 번째 별이라… 결국 떠올랐구나.'], ['rian', '유라 님, 숫자가 0보다 작아질 수도 있어요?'], ['yura', '…0이 되면 별지기는 쉬어야 한다. 그런데 쉬지 않고 계속 켠다면… 글쎄다. 그런 사람이 있었다는 말은 못 들었구나.'], ['yura', '대신 별지기들끼리만 전해 오는 말이 있지. 「여덟째를 묻지 마라. 부끄러우니.」'], ['sera', '무섭다도 아니고, 부끄럽다고요?'], ['dorn', '부끄러운 놈들은 증거를 숨기지. 촌장처럼.'], ['yura', '이름 없는 것은 이름을 부러워한단다. 그 별이 사람들의 이름을 거두어 가는 게야.'], ['malang', '…짐은 부러워한 적 없다. 전혀.'], ['pio', '아무도 안 물어봤어.'], ['yura', '모든 이름을 적어 두는 도서관이 있었다. 백 년 전 안개섬과 함께 가라앉았는데, 요즘 다시 떠올랐다더구나.'], ['yura', '벨포트 부두에서 해인이라는 선장을 찾거라. 안개섬에 갈 배는 그 사람 것뿐이야.']]); G.F.yura2 = 1; save('a');
}
async function meetHaein() {
  await convo([['haein', '안개섬요? 그 섬에 가려는 사람은 저뿐인 줄 알았는데.'], ['rian', '선장님은 왜 그 섬에 가세요?'], ['haein', '누군가 저를 기다리고 있습니다. 그런데 누구인지… 이름도, 얼굴도 떠오르지 않아요.'], ['haein', '그래도 가야 한다는 것만은 압니다. 타시겠습니까?'], ['dorn', '나는 물이 싫다. 가라앉거든.'], ['malang', '짐은 물이 좋다. 짐이 물이거든.'], ['haein', '…이슬방울은 뱃삯을 반만 받습니다.'], ['malang', '용이다!']]); G.F.sail = 1; await sail();
}
async function bossOwl() {
  await convo([['owl', '부엉! 조용히! 도서관에서는 조용히!'], ['sera', '당신이 사람들의 이름을 가져간 거예요?'], ['owl', '가져가다니! 별이 먹기 전에 책에 옮겨 적었지. 책 속에 있으면 안전하다. 아무도 부르지 않아도, 영원히!'], ['malang', '거기 용왕 드라 뭐시기도 있느냐? 찾아 다오!'], ['owl', '…그런 이름은 적힌 적이 없다. 단 한 번도.'], ['malang', '……그, 그럴 리가. 책이 낡았구나.'], ['rian', '아무도 부르지 않으면 그건 이름이 아니에요. 돌려주세요!'], ['owl', '부엉… 반납 기한이 지난 손님이로군!']]);
  await battle(['owl', 'book', 'book'], 'lib', { boss: 1 }); G.F.owl = 1; await convo([['owl', '부엉… 네 목소리, 크고 또렷하구나. 이름은 그렇게 불러야 하는 것이었지.'], ['owl', '이름책을 가져가 모두에게 돌려주거라. 그리고 이 마지막 쪽을 보렴.'], ['sera', '두 줄이 칼로 긁혀 있어요. 여덟 번째 별의 이름, 그리고… 그 별을 지키던 별지기의 이름.'], ['rian', '세라. 이 아래 남은 글씨. 일지에 나타난 그 글씨야.'], ['sera', '…같아요. 획이 끝나는 데가 똑같아요. 그럼 칠백 년 전 사람이, 지금 일지에 글을 쓰고 있다는 거예요?'], ['owl', '원년에 사람들이 지웠다. 미워서가 아니야. 부끄러워서 지웠지. 나는 그날 처음으로 책이 우는 소리를 들었다.'], ['rian', '그 별지기는 어떻게 됐는데?'], ['owl', '…너희는 이미 만났을 텐데.'], ['em', P], ['owl', '더는 말하지 않으마. 나도 부끄러우니. 시간을 지켜본 자, 유리사막의 자르에게 묻거라. 별에게 갈 「시간의 모래」도 거기 있다.'], ['noa', '유리사막… 거기, 내가 처음 떨어진 곳이야.']]); await getItem('namebook'); loadMap('lib', P.x, P.y, P.dir); save('a');
  if (await ask('noa', '섬으로 돌아갈까? 다들 기다릴 거야.', ['돌아가자', '조금 더 둘러보자']) === 0) await goMap('isle', 11, 27, 0);
}
async function ch4End() {
  M.npc('sora', 10, 31, () => { }, { fix: 1, dir: 2 }); await convo([['rian', '선장님, 이 책에 선장님이 찾던 이름이 있어요. 읽어 보세요.'], ['haein', '…소라. 소라! 내 딸, 소라!'], ['sora', '아빠…? 아빠! 매일 부두에 나왔는데, 누구를 기다리는지 생각이 안 났어요!'], ['haein', '미안하다. 이름도 잊은 채 십 년을 떠돌았구나. 소라야, 소라야…'], ['malang', '짐은 우는 게 아니다. 새는 것이다.'], ['noa', '이름을 부르니까 울어. 그런데 웃고 있어. 왜?'], ['rian', '불러 줄 사람이 있다는 건 그런 거야.'], ['noa', '…좋겠다.'], ['haein', '여러분 덕분입니다. 이 배는 이제 여러분 것이나 다름없어요. 유리사막이라고 하셨죠? 언제든 말씀만 하세요!']]);
  await convo([['haein', '이 책은 여러분이 가지고 계세요. 마지막 쪽이 아직 비어 있으니까요.']]); G.F.ch4 = 1; healAll(); await getGold(1200); await chapterCard('CHAPTER 4 CLEAR', '이름을 잊은 섬'); loadMap('isle', 11, 30, 0); save('a');
}
async function jamilaTalk() {
  if (F('jam')) return convo([['jamila', '어서 오게, 처음 보는 여행자들. 나는 자밀라라고 하네.'], ['pio', '저희 아까도 왔었는데요…'], ['jamila', '그런가? 그렇다면 탑은 아직 멈춰 있는 모양이군. 북쪽 사막 끝의 모래시계탑일세.']]);
  await convo([['jamila', '어서 오게, 처음 보는 여행자들. 나는 자밀라라고 하네.'], ['rian', '저희는 시간의 모래를 찾고 있어요.'], ['jamila', '모래시계탑에 있지. 그런데 이상하단 말이야. 내 일기장에 자네들 이야기가 벌써 적혀 있어. 오늘 처음 만났는데도.'], ['sera', '…이 마을은 같은 하루를 되풀이하고 있는 거예요!'], ['jamila', '역시 그랬군. 일기에 「오늘도 어제와 같다」는 말이 백 번 넘게 적혀 있더구나.'], ['jamila', '탑의 정령 자르가 시간을 붙잡고 있을 걸세. 탑의 모래시계를 뒤집으면 해의 문과 달의 문이 번갈아 열리지. 톱니 세 개를 찾게.'], ['noa', '내가 떨어진 날이야. 그날에 멈춰 있어.']]); G.F.jam = 1; save('a');
}
async function bossDjinn() {
  await convo([['djinn', '돌아가라, 필멸자여. 오늘은 끝나지 않는다. 끝나서는 안 된다.'], ['malang', '짐은 찬성이다! 오늘 점심이 맛있었다!'], ['rian', '왜 시간을 멈춘 거죠?'], ['djinn', '내일이 오면 그 아이가 사라지기 때문이다. 너, 노아라 불리는 아이.'], ['noa', '나 때문이었어?'], ['djinn', '너는 여덟 번째 별의 심장이다. 별이 이름을 모두 먹으면 너는 녹아 없어지지. 그러니 오늘에 머물러라.'], ['djinn', '나는 한 번 늦은 적이 있다. 두 번 늦지는 않겠다.'], ['noa', '…고마워. 하지만 나, 내일이 보고 싶어. 얘들이랑 같이.'], ['djinn', '그렇다면 증명해 보아라! 내일을 감당할 힘을!']]);
  await battle(['djinn', 'sandman', 'sandman'], 'hourglass', { boss: 1 }); G.F.djinn = 1; await convo([['djinn', '…졌다. 그래, 내일을 볼 자격이 있구나. 무엇을 알고 싶으냐.'], ['rian', '일지에 글을 쓰는 사람. 마이너스 이십오만의 별지기. 그게 누구예요?'], ['djinn', '칠백 년 전, 별지기는 여덟이었다. 여덟째는 가장 어렸고, 가장 작은 별을 맡았지.'], ['djinn', '다른 이들이 지치면 그 아이는 말했다. 「내가 대신 볼게요. 자고 오세요.」'], ['em', P], ['djinn', '하룻밤이 이틀이 되고, 한 등이 여덟 등이 되었다. 모두가 편히 잤다. 아무도 교대하러 오지 않았지.'], ['djinn', '숫자가 0이 되던 날에도 그 아이는 등을 켰다. 다음 날도. 그다음 날도. 다 타서 재가 된 뒤에도.'], ['sera', '재가… 된 뒤에도…'], ['rian', '……「나는 다 썼다」. 「이제 자도 되느냐」.'], ['rian', '재의 왕이야.'], ['djinn', '그렇다. 사람들은 재투성이가 된 아이를 무서워하며 왕이라 불렀다. 일곱 별지기는 울면서 그를 재웠고, 부끄러워 이름을 지웠다.'], ['pio', '…우리가, 그 애를 때린 거야?'], ['djinn', '너도 0이 되었다면 그리되었겠지, 등불지기. 이번에는 늦지 마라. 시간이여, 흘러라!']]); Snd.fx('lamp'); const n = npc('djinn'); if (n) await anim(900, p => { n.a = 1 - p; }); M.npcs = M.npcs.filter(q => q !== n); await getItem('tsand'); await convo([['noa', '어… 내 손, 조금 투명해졌어.'], ['malang', '짐도 원래 투명하다. 걱정 마라. 살 만하다.'], ['noa', '…응. 고마워, 말랑아.'], ['dorn', '…서두르자.']]); save('a');
  if (await ask('noa', '마을로 돌아갈까? 내일이 왔는지 보고 싶어.', ['돌아가자', '걸어가자']) === 0) await goMap('oasis', 6, 18, 3);
}
async function ch5End() {
  await convo([['jamila', '오, 자네들! 어서 오게. 리안, 세라, 도른, 피오. 그리고 노아.'], ['malang', '한 명 빠졌다.'], ['jamila', '아, 용왕님. 실례했소.'], ['malang', '……말랑이다.'], ['pio', '우리를 기억해요?!'], ['jamila', '어제 만났잖나. …어제. 하하, 얼마나 좋은 말인지!'], ['jamila', '별의 뒤편으로 가려거든, 하늘에 가장 가까운 곳에서 시간의 모래를 뿌리게.'], ['rian', '하늘에 가장 가까운 곳… 재의 신전 꼭대기예요. 스승님의 별등이 있는 곳.'], ['jamila', '돌아오면 내일의 이야기를 들려주게나. 일기에 새로 쓸 것이 있어야지.']]); G.F.ch5 = 1; healAll(); await getGold(2000); await chapterCard('CHAPTER 5 CLEAR', '끝나지 않는 하루'); save('a');
}
async function openSky() {
  await convo([['rian', '스승님. 저 왔어요.'], ['noa', '이 별등, 따뜻해. 담요 냄새가 나.'], ['sera', '시간의 모래를 뿌릴게요. 어… 잠깐만요! 이름책이 빛나요. 긁힌 자국이 거꾸로 아물고 있어요!'], ['', '「여덟째 별지기, 온.」'], ['rian', '온. …그 아이 이름이 온이었어.'], ['noa', '온. 온… 알아. 나, 그 이름 알아.'], ['sera', '별의 이름은 돌아오지 않았어요. 지워진 게 아니라, 처음부터 비어 있었나 봐요.'], ['rian', '일지에 써 볼게. 「온, 네 이름 찾았어」라고.']]);
  await logPage('온, 네 이름 찾았어. …… 아, 맞다. 그게 제 이름이었어요. 고마워요. 별한테도 이름을 지어 줘야 하는데. 자꾸 잊어버려요.', -259900); await convo([['dorn', '이번에야말로 마지막 싸움이겠지. 저번에도 그렇게 말했지만.'], ['pio', '돌아오면 바르도네 빵 먹자. 노아 것도 살게.'], ['malang', '짐은 두 개.'], ['noa', '응. 약속.']]); give('tsand', -1); G.F.sky = 1; Snd.fx('lamp'); shakeT = 1; await narr('시간의 모래가 거꾸로 흘러 하늘로 이어지는 길이 되었다.'); save('a'); await skyGo();
}
async function bossShadow() {
  await convo([['sh_rian', '여기까지 왔네. 나는 너야. 이름을 잃은 너.'], ['sh_pio', '이름 같은 거 없으면 편해. 아무도 부르지 않고, 아무도 기대하지 않아.'], ['pio', '웃기지 마. 스물세 명이 내 이름을 부르면서 기다리고 있다고!'], ['sh_sera', '잊힌 별을 바라본 건 단 한 번. 그리고 너도 잊었지.'], ['sera', '…맞아요. 그래서 다시 보러 왔어요.'], ['sh_dorn', '이름을 새겨도 쇠는 녹슨다.'], ['dorn', '그럼 다시 벼리면 되지!'], ['malang', '…짐의 그림자만 없구나. 이름이 없으면 그림자도 없는 것이냐.'], ['pio', '있잖아, 이름. 말랑이. 뒤로 가 있어, 말랑아.']]);
  await battle(['sh_rian', 'sh_pio', 'sh_sera', 'sh_dorn'], 'void', { boss: 1 }); G.F.shadow = 1; await convo([['sh_rian', '…부럽다. 불러 주는 사람이 있어서.'], ['rian', '너희도 우리야. 같이 가자.']]); Snd.fx('light'); healAll(); await notice('그림자들이 빛이 되어 스며들었다. HP와 MP가 가득 찼다!'); await starWear('그림자들이 서 있던 자리에 별빛으로 짠 옷이 남아 있다.'); save('a');
}
async function finale2() {
  await convo([['void', '……시끄러워……이름……이름……전부……내 거야……'], ['noa', '저게 나야. 아주 오래 혼자 있던 나.'], ['void', '……일곱은 이름이 있는데……왜 나만……'], ['void', '……이름……지어 온다고 했는데……내일 온다고……했는데……'], ['rian', '네가 가져간 이름은 다른 사람의 이름이야. 아무리 먹어도 네 이름이 되지 않아.'], ['void', '……그러면……모두 없어지면……똑같아져……']]);
  await battle(['void', 'eye', 'eye'], 'void', { boss: 1 }); healAll(); Snd.play(''); shakeT = 1.4; Snd.fx('dark'); const n = npc('void'); if (n) n.s = 'void2'; await convo([['void2', '……온은……왜 안 와……? 칠백 년이나……기다렸는데……'], ['void2', '……혼자가……되고 싶지 않아!!'], ['noa', '다들, 내 빛을 받아. 나는 저 아이의 심장이니까… 내가 없으면 저 아이도 멈춰.'], ['rian', '그러면 너는!'], ['noa', '괜찮아. 불러 줬잖아. 노아라고. 그거면 돼.'], ['harkf', '리안. 별지기는 등불을 끄는 사람이 아니다. 켜는 사람이지.'], ['rian', '…스승님. 네. 끄지 않을게요. 켤게요!']]); Snd.fx('heal'); await notice('노아와 하르크의 별빛이 모두를 감싼다. HP와 MP가 가득 찼다!'); healAll();
  await battle(['void2'], 'void', { boss: 1 }); healAll(); Snd.play('sad'); await convo([['void2', '……추워……온……'], ['rian', '온은 너를 잊지 않았어. 깨어나자마자 별이 보이지 않는다고 했어. 너부터 찾은 거야.'], ['void2', '……나를……찾았어……?'], ['noa', '…그랬구나. 이제 됐어. 같이 꺼지자.'], ['rian', '아니. 온이 못 한 일이 하나 남았어. 이름책의 마지막 쪽이 아직 비어 있어.'], ['malang', '……짐도, 이름이 없었다.'], ['dorn', '뭐?'], ['malang', '용왕도 아니다. 그냥 이슬방울이다. 아무도 안 불러 줘서 제일 길고 센 걸로 내가 지었다.'], ['malang', '그런데 그건 별이 먹어 버렸고, 너희가 불러 준 건 안 없어졌다. 말랑이. 우습고 짧은데, 안 없어졌다.'], ['malang', '그러니까 저 애한테도 지어 줘라. 짐한테 한 것처럼.'], ['pio', '…들었지, 리안? 용왕님 명령이야.']]);
  const l = ['노아', '새벽', '온별', '하르크'], r = await ask('noa', '…나한테, 진짜 이름을 주는 거야?', l); G.F.star = l[r]; const s = l[r];
  await convo([['rian', `네 이름은 「${s}」${j(s, '이야', '야').slice(s.length)}.`], ...(r === 0 ? [['noa', '노아? 그건 빌린 이름이잖아.'], ['pio', '아니야. 처음부터 네 거였어. 우리가 계속 그렇게 불렀잖아.']] : r === 3 ? [['noa', '그건 네 스승님 이름이잖아.'], ['rian', '응. 내가 아는 가장 따뜻한 이름이야. 그러니까 너한테 줄게.']] : [['noa', `${s}… ${s}.`], ['sera', '예뻐요. 별자리 책에 제일 크게 적을게요.']]), ['noa', '…있지. 한 번만 더 불러 줘.'], ['rian', `${s}.`], ['dorn', `${s}!`], ['pio', `${s}ー!`.replace('ー', '아')], ['sera', `${s}!`]].map(([w, t]) => [w, t.replace(/아아!$/, '아아아!')]));
  if (r === 2) await say('noa', '온의 별이라서 온별이구나. …좋아. 아주 좋아.'); await convo([['rian', '이제 불을 켜야지. 한 밤 남았어. 쓰고 싶은 날에 쓰라고 하셨거든.'], ['sera', '혼자 켜게 둘 줄 알아요?'], ['pio', '손 치워 봐. 나도 얹게.'], ['dorn', '내 손이 제일 크다. 밑에 깔겠다.'], ['malang', '짐은 손이 없다. …머리를 얹겠다.'], ['noa', '…따뜻하다.']]); Snd.fx('lamp'); await logPage(`불을 켰다. 리안, 세라, 도른, 피오, 말랑이, ${s}.`, 1); await narr('숫자는 줄지 않았다. 여섯이서 나누니 한 사람 몫은 하품 한 번이었다.'); await narr('그때, 땅속 깊은 곳에서 누군가 대답했다. 아주 피곤하고, 아주 편안한 목소리였다.'); await say('', '……좋은 밤이다……', { n: '온' }); await convo([['noa', '온이 매일 밤 하던 인사야. …좋은 밤이에요, 온. 잘 자.']]); await logPage('교대해 줘서 고마워요. 이제 잘게요.', 0, -259901); give('namebook', -1);
  G.F.end2 = 1; M.npcs = M.npcs.filter(q => q !== n); Snd.fx('lamp'); if (!FAST) { fadeC = '#fff6d8'; await fade(1, 1400); } save('a'); await ending2(); fadeC = '#0a0612';
}
function star8() { const x = Math.round(W * .5), y = Math.round(H * .34), q = 1 + Math.sin(now / 400) * .2, r = 26 * q; g.drawImage(glow('#ffe08a'), x - r, y - r, r * 2, r * 2); g.fillStyle = '#fff3b0'; g.fillRect(x - 1, y - 7, 3, 15); g.fillRect(x - 7, y - 1, 15, 3); g.fillStyle = '#fff'; g.fillRect(x - 3, y - 3, 7, 7); }
async function ending2() {
  const s = starName(); if (!FAST) {
    fadeA = 0; fadeC = '#0a0612'; Snd.play('ending'); const ps = [`그날 밤, 여덟 번째 별이 하늘 한가운데에 떴다. 이름은 「${s}」.`, '사람들의 이름은 하나씩 집으로 돌아왔다. 마르타는 리안의 이름을 백 번 불렀다.', '해인 선장은 배에 「소라호」라고 새겼고, 오아시스의 아이는 아홉 살이 되었다.', '바르도의 빵집에는 줄이 생겼다. 피오는 스물네 개를 샀다. 하나는 별의 몫이었다.', '할머니들은 조금 다른 옛이야기를 들려준다. 별은 여덟이고, 왕은 나쁜 사람이 아니라 지친 사람이었다고.', '솔미르 별등 옆에는 지키는 순서를 적은 종이가 붙어 있다. 맨 위의 이름은 언제나 「온」. 그 옆에는 작은 글씨로 「쉬는 중」.', '말랑이는 끝내 용으로 돌아가지 못했다. 본인은 안 돌아간 것이라고 한다.', '별이 유난히 밝은 밤이면 푸른 머리의 아이가 언덕에 놀러 온다. 둘은 별을 세다가, 먼저 하품한 사람이 진 것으로 한다.'];
    for (const t of ps) await panel(() => { drawSky(7, 1); star8(); wrap(t, W - 50).forEach((l, q) => txt(l, W / 2, H * .58 + q * 17, '#fdf6e3', { al: 'center' })); txt('▼', W / 2, H - 22, '#ffd75a', { al: 'center', f: F9 }); });
    await panel(() => { drawSky(7, 1); star8(); txt('THE END', W / 2, H * .5, '#ffe08a', { al: 'center', f: FT }); txt(GAME.title, W / 2, H * .5 + 34, '#fdf6e3', { al: 'center' }); txt(`PLAY TIME ${hms(G.time)}`, W / 2, H * .5 + 52, '#cfe0ff', { al: 'center' }); txt('여러분의 이름도 누군가 부르고 있습니다', W / 2, H * .5 + 76, '#fdf6e3', { al: 'center' }); }); fadeA = 1;
  } loadMap('solmir', 11, 7, 1); save('a'); await fade(0, 800); await convo([['noa', '왔어? 내가 별의 탑을 열어 뒀어. 오를 때마다 모양이 바뀌는 탑이야.'], ['noa', '심심하면 나한테 말 걸어 줘. 이름 불러 주는 것도 좋고!']].map(a => a));
}

// ── 별의 탑 ──
const TBOSS = ['golem', 'hark', 'belkas', 'owl', 'djinn', 'king', 'void', 'void2'], TPRIZE = { 5: 'crest', 10: 'crown', 15: 'sw9' };
function healSome() { for (const h of G.party) { const s = stat(h); h.hp = Math.min(s.max, h.hp + Math.round(s.max * .25)); h.mp = Math.min(s.mmax, h.mp + Math.round(s.mmax * .2)); } }
function towerPlan() { // 3×3 칸에 방을 놓고 나무 모양으로 잇는다. 같은 씨앗이면 같은 지도.
  const R = seeded(((G.tseed || 1) * 7919 + (G.tf || 1) * 104729) >>> 0); for (let i = 0; i < 5; i++) R(); const rooms = [], mid = [], links = [], seen = new Set(), n = v => Math.floor(R() * v);
  for (let i = 0; i < 9; i++) { const w = 5 + n(3), h = 5 + n(3), x = (i % 3) * 9 + 1 + n(8 - w), y = Math.floor(i / 3) * 9 + 1 + n(8 - h); rooms.push({ x, y, w, h }); mid.push([x + (w >> 1), y + (h >> 1)]); }
  const start = 6 + n(3), D = { [start]: 0 }, st = [start]; seen.add(start); while (st.length) { const c = st[st.length - 1], o = [c % 3 && c - 1, c % 3 < 2 && c + 1, c > 2 && c - 3, c < 6 && c + 3].filter(v => v !== false && !(v === 0 && c !== 1 && c !== 3) && !seen.has(v)); if (!o.length) { st.pop(); continue; } const q = o[n(o.length)]; seen.add(q); links.push([c, q]); D[q] = D[c] + 1; st.push(q); }
  const end = +Object.keys(D).sort((a, b) => D[b] - D[a])[0]; return { R, rooms, mid, links, start, end };
}
async function towerMenu() {
  const tb = G.F.tb || 0, l = ['1층부터 오른다', ...(tb ? [`${tb + 1}층부터 오른다`] : []), '그냥 이야기한다', '그만두기'], r = await ask('noa', `별의 탑에 갈래? (최고 기록 ${G.F.best || 0}층)`, l, l.length - 1);
  if (r === l.length - 1) return; if (r === l.length - 2) return pages() === 12 && !F('diaryEnd') ? diaryEnd() : convo([[['noa', '별은 매일 밤 너희를 봐. 넘어지는 것도, 하품하는 것도 다 보여.'], ['noa', '온이 쓴 일기가 여기저기 떨어져 있는 것 같아. 다 모으면 나한테도 보여 줘.'], ['noa', '있지, 이름이 있다는 건 좋은 거야. 부르면 돌아보게 되잖아.'], ['noa', '솔미르 우물 말이야. 아래에 뭐가 있는 것 같아. 별이 보기엔 그래.']][Math.floor(Math.random() * 3)]]);
  G.tseed = 1 + Math.floor(Math.random() * 99999); G.tf = r ? tb + 1 : 1; G.F.best = Math.max(G.F.best || 0, G.tf); const p = towerPlan(); Snd.fx('light'); await goMap('stower', ...p.mid[p.start], 3);
}

// ── 숨은 이야기 ──
async function pcAct() {
  if (F('medal')) return narr('유리판은 까맣게 꺼져 있다. 그런데 손을 대니 아직 조금 따뜻하다.'); if (!has('disk')) return narr('네모난 상자에 유리판이 달려 있다. 앞면에 얇은 구멍이 있다. 무언가를 넣는 걸까?');
  await narr('디스켓을 구멍에 넣었다. 드르륵, 드르륵.'); if (!FAST) { Snd.play(''); const L = ['C:\\> DIR A:', '', ' 추억    EXE   1994-07-15', ' 여름밤  DAT   1994-07-15', '', 'C:\\> A:\\추억.EXE', '', '기본 메모리가 부족합니다.', '…그래도 실행합니다.'], t0 = now; do await panel(() => { g.fillStyle = '#06100a'; g.fillRect(0, 0, W, H); let n = Math.floor((now - t0) / 45); L.forEach((s, i) => { txt(s.slice(0, Math.max(0, n)), 16, 26 + i * 18, '#5aff9a', { sh: 0 }); n -= s.length + 4; }); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1); if (n > 0 && Math.floor(now / 300) % 2) txt('_', 16, 26 + L.length * 18, '#5aff9a', { sh: 0 }); }); while (now - t0 < 7000); }
  await goMap('room94', 4, 5, 3);
}
async function kidTalk() {
  if (F('medal')) return convo([['boy', '이제 자야 해. 내일 또 하자, 안녕!']]); await convo([['boy', '쉿! 엄마 깨면 큰일 나. 한 판만 더 하고 잘 거야.'], ['boy', '형이 용돈 모아서 사 온 게임이거든. 디스켓이 여섯 장이나 돼.'], ['boy', '…어? 형이랑 누나들, 화면 속 사람들이랑 똑같이 생겼다!'], ['rian', '화면 속에… 우리가 있어.'], ['boy', '큰일 났다, 화면이 이상해! 버그가 나왔어!']]); await battle(['bug'], 'void', { boss: 1, lvl: Math.max(20, avgLv()) }); G.F.medal = 1; give('disk', -1);
  await convo([['boy', '우아, 진짜로 이겼다! 고마워!'], ['boy', '있잖아, 나는 이 게임 끝까지 할 거야. 어른이 돼도 안 잊을 거야.'], ['pio', '어른이 되면 잊어버릴걸?'], ['boy', '그럼 그때 다시 하면 되지!'], ['rian', '…그래. 언제든 다시 와. 별등을 켜 놓고 기다릴게.']]); await getItem('medal'); await narr('화면 구석에 작은 글씨가 떠 있다. 「이 게임을 켜 준 당신에게. 그 시절의 밤을 기억해 줘서 고맙습니다.」'); save('a'); await goMap('ihouse', 5, 5, 0);
}
