'use strict';
// 수집: 몬스터 도감, 별조각 서른 개, 지워진 일기 열두 쪽, 사당 기록
Object.assign(IT, {
  starpin: { n: '별조각 머리띠', t: 'c', price: 0, spd: 5, res: 7, hp: 25, d: '별조각 스무 개로 엮었다' }, stardust: { n: '은하수 목걸이', t: 'c', price: 0, atk: 11, mag: 11, hp: 45, d: '별조각 서른 개가 반짝인다' }, hunter: { n: '탐험가의 수첩', t: 'c', price: 0, atk: 5, mag: 5, hp: 20, d: '몬스터를 스무 종 넘게 적은 수첩' }, scholar: { n: '박물학자의 훈장', t: 'c', price: 0, atk: 10, mag: 10, def: 8, res: 8, d: '몬스터 서른여덟 종을 기록한 증표' }
});
{ const b = buildObjects; buildObjects = () => { b(); defObj('bit', 12, 12, p => p.poly([[6, 0], [8, 4], [12, 6], [8, 8], [6, 12], [4, 8], [0, 6], [4, 4]], '#ffe98a').rect(5, 5, 2, 2, '#fff'), { solid: false, raw: 1, light: [6, 6, 20, '#ffe98a'] }); defObj('page', 14, 14, p => p.poly([[2, 3], [11, 1], [13, 11], [4, 13]], '#f4ead0').line(4, 5, 10, 4, '#a8987a').line(5, 7, 11, 6, '#a8987a').line(5, 10, 9, 9, '#a8987a'), { solid: false, light: [7, 7, 22, '#fff3d0'] }); }; }
HIDE.add('bit'); HIDE.add('page');
// ── 별조각 ──
const BITS = { solmir: [[23, 21], [2, 21]], forest: [[24, 21], [15, 26], [11, 11]], tower: [[7, 3], [19, 19]], belport: [[31, 21], [2, 2]], canyon: [[2, 14], [14, 10], [26, 8]], mine: [[10, 3], [24, 14], [25, 24]], snow: [[30, 21], [6, 16], [20, 19]], hailen: [[23, 21], [2, 2]], temple: [[20, 10], [6, 17], [21, 28]], isle: [[5, 12], [36, 16]], lib: [[24, 4]], dune: [[38, 10], [18, 17]], hgt: [[18, 22]], back: [[25, 7]] };
const bits = () => Object.keys(G.bits || {}).length, BITMAX = Object.values(BITS).flat().length;
for (const map in BITS) wrapMap(map, m => BITS[map].forEach(([x, y], i) => { const k = map + i; if (G.bits?.[k]) return; clear(m, x, y); const o = m.obj('bit', x, y); m.trig(x, y, 1, 1, () => !G.bits?.[k], async () => { (G.bits ||= {})[k] = 1; m.rm(o); Snd.fx('light'); if (!FAST) spark(x * T + 8 - cam.x, y * T + 6 - cam.y, 26, ['#ffe98a', '#fff'], { v: 55 }); await notice(`별조각을 주웠다! (${bits()}/${BITMAX})`); await prize('bits'); }); }));
// ── 지워진 일기 ── 재의 왕이 되기 전, 막내 별지기 온이 쓴 글
const DIARY = [
  ['solmir', 23, 6, '첫날. 등불을 받았다. 여덟 가운데 내 별이 제일 작다. 그래도 내 별이다.'], ['forest', 5, 22, '숲을 지나는 나그네에게 인사했다. 좋은 밤이에요! 그 사람은 내 등불을 보고 길을 찾았다고 했다. 하루 종일 기뻤다.'], ['tower', 15, 11, '별에게 이름을 지어 주기로 했다. 그런데 좋은 이름이 안 떠오른다. 내일 다시 생각해야지.'], ['bobs', 9, 3, '다들 피곤해 보인다. 오늘은 내가 대신 볼 테니 자고 오라고 했다. 나는 아직 안 졸리니까.'],
  ['canyon', 12, 20, '이제 등이 세 개. 부지런히 뛰어다니면 혼자서도 할 수 있다. 별 이름은 내일 생각해야지.'], ['mine', 21, 3, '손끝이 조금 하얗다. 재가 묻은 줄 알았는데 씻어도 그대로다.'], ['snow', 25, 28, '모두 잘 잔다. 불 꺼진 창문을 세면 기쁘다. 나도 자고 싶다고는 말하지 못했다.'], ['temple', 8, 28, '등이 여덟 개. 이제 전부 내 등이다. 오늘이 며칠인지 모르겠다.'],
  ['isle', 36, 28, '별이 보이지 않는다. 구름 때문일 거야. 별아, 거기 있지?'], ['lib', 2, 22, '사람들이 나를 보고 도망쳤다. 좋은 밤이에요, 하고 인사했을 뿐인데.'], ['hgt', 17, 3, '춥다. 어둡다. 다 어두워지면 나도 잘 수 있을까.'], ['back', 3, 19, '생각났다! 별의 이름이 생각났다. 내일 꼭 알려 주러 가야지. 이름은…']
];
const pages = () => Object.keys(G.diary || {}).length;
async function readPage(i) { const l = wrap(DIARY[i][3], W - 62); if (FAST) return; Snd.fx('cur'); await panel(() => { dim(); const h = l.length * 18 + 62 + (i === 11 ? 20 : 0), y = Math.max(8, H * .42 - h / 2), x = 16, w = W - 32; g.fillStyle = '#120a1e'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = '#f0e2c0'; g.fillRect(x, y, w, h); g.fillStyle = '#d8c498'; g.fillRect(x, y, 4, h); g.fillRect(x, y + h - 4, w, 4); const o = { sh: 0 }; txt(`지워진 일기  ${i + 1}쪽`, W / 2, y + 10, '#8a5a2a', { ...o, al: 'center', f: FB }); l.forEach((s, q) => txt(s, x + 15, y + 34 + q * 18, '#3a2a30', o)); if (i === 11) txt(F('diaryEnd') ? `「${starName()}」` : '(뒷부분이 타 버렸다)', x + 15, y + 34 + l.length * 18, F('diaryEnd') ? '#b8641c' : '#a08a70', { ...o, f: F('diaryEnd') ? FB : F11 }); txt('▼', W / 2, y + h - 17 + Math.floor(now / 300) % 2, '#8a5a2a', { ...o, al: 'center', f: F9 }); }); }
DIARY.forEach(([map, x, y], i) => wrapMap(map, m => { if (G.diary?.[i]) return; clear(m, x, y); const o = m.obj('page', x, y); m.trig(x, y, 1, 1, () => !G.diary?.[i], async () => { const first = !pages(); (G.diary ||= {})[i] = 1; m.rm(o); Snd.fx('chest'); await notice(`낡은 종이를 주웠다. 「지워진 일기」 ${i + 1}쪽 (${pages()}/12)`); await readPage(i); if (first) await say('rian', '누가 쓴 걸까? 쓴 사람의 이름이 긁혀서 안 보여.'); if (pages() === 12 && !F('diaryEnd')) await narr(F('end2') ? '열두 쪽이 모두 모였다. 솔미르에 있는 별에게 보여 주자.' : '열두 쪽이 모두 모였다. 마지막 한 줄은 타 버려 읽을 수 없다.'); }); }));
async function diaryEnd() {
  G.F.diaryEnd = 1; await convo([['rian', '이 일기, 온이 쓴 거야. 너한테 보여 주고 싶었어.'], ['noa', '…글씨가 삐뚤빼뚤해. 온이다. 온 글씨야.'], ['noa', '마지막 줄은 타 버렸네. 잠깐만. 내 빛으로 비춰 볼게.']]); Snd.fx('lamp'); await readPage(11);
  await convo([['rian', '…같은 이름이야. 내가 지어 준 거랑.'], ['noa', `온도 「${starName()}」${j(starName(), '이', '').slice(starName().length)}라고 부르려고 했구나. 칠백 년 전에, 벌써.`], ['noa', '있지. 나는 이름을 두 번 받은 별이야. 세상에 나밖에 없을걸.']]); await getItem('dew2', 5); await getGold(3000); save('a');
}
// ── 몬스터 도감 ── [사는 곳, 설명]
const DEX = {
  slime: ['속삭임 숲', '아침마다 풀잎에서 굴러떨어져 태어난다. 말랑하다.'], slime2: ['속삭임 숲', '모닥불 곁에서 잠든 이슬방울. 손대면 뜨겁다.'], mush: ['속삭임 숲', '모자를 벗겨 보려던 사람은 모두 사흘을 앓았다.'], wolf: ['속삭임 숲', '달이 없는 밤에는 별을 보고 운다.'], bandit: ['낡은 망루', '별이 꺼진 뒤로 일거리가 늘었다고 투덜댄다.'], archer: ['낡은 망루', '바르도에게 월급을 석 달 못 받았다.'], bat: ['낡은 망루', '거꾸로 매달려 자는 까닭은 하늘이 보이기 때문이다.'], bardo: ['낡은 망루', '한때 도적, 지금은 빵집 주인. 도끼 솜씨로 반죽을 한다.'],
  scorp: ['붉은 협곡', '사막에서 걸어왔다. 신발 속을 좋아한다.'], rock: ['붉은 협곡', '백 년에 한 번 하품한다. 그때는 조심할 것.'], vbat: ['붉은 협곡', '바람길을 외우고 다닌다.'], crybat: ['벨포트 폐광', '수정을 먹어서 날개가 비친다.'], ghost: ['벨포트 폐광', '아직도 퇴근 종을 기다리고 있다.'], golem: ['벨포트 폐광', '별씨앗이 가슴에 박혀 있었다. 많이 아팠을 것이다.'],
  icewolf: ['하일렌 설원', '발자국 위로 눈꽃이 핀다.'], spirit: ['하일렌 설원', '눈사람을 만들면 밤에 몰래 구경하러 온다.'], ashman: ['재의 신전', '갑옷 속은 비어 있다. 명령만 남았다.'], ashmage: ['재의 신전', '왕의 이름을 부르려 하지만 아무도 모른다.'], ashghost: ['재의 신전', '타다 남은 기도가 떠돈다.'], ashwolf: ['재의 신전', '꼬리 끝에 불씨가 하나 남아 있다.'], hark: ['재의 신전', '별을 끄던 기사. 투구 안에서 울고 있었다.'], belkas: ['재의 신전', '별을 사랑했고, 별보다 오래 살고 싶어 했다.'], king: ['재의 신전', '몇 밤 남았느냐고 물었다. 아주 피곤한 목소리로.'],
  crab: ['안개섬', '집게로 조개를 까서 이웃과 나눠 먹는다.'], wisp: ['안개섬', '누군가 부르다 만 이름이 안개가 되었다.'], book: ['가라앉은 도서관', '읽어 주는 사람이 없어 사나워졌다.'], inkb: ['가라앉은 도서관', '지워진 글자가 뭉쳐 생겼다.'], owl: ['가라앉은 도서관', '연체료는 받지 않는다. 대신 아주 오래 노려본다.'], cactus: ['유리사막', '일 년에 한 번 꽃이 피면 춤을 춘다.'], worm: ['유리사막', '모래를 먹고 유리를 뱉는다.'], mirage: ['유리사막', '보고 싶은 것을 보여 준다. 그래서 위험하다.'], glass: ['모래시계탑', '스스로 비치는 모습을 자랑스러워한다.'], sandman: ['모래시계탑', '밤마다 무너지고 아침마다 다시 쌓인다.'], djinn: ['모래시계탑', '칠백 년 전의 그 밤을 멈추지 않은 것을 후회한다.'],
  eye: ['별의 뒤편', '한 번이라도 눈을 맞춰 주기를 바란다.'], vghost: ['별의 뒤편', '이름을 불러 주면 잠깐 웃는다.'], shade: ['별의 뒤편', '별빛이 닿지 않은 자리에서 태어난 기사.'], sh_rian: ['별의 뒤편', '십 년을 더 혼자 밤을 새운 리안.'], sh_sera: ['별의 뒤편', '별을 보고도 적어 두지 않은 세라.'], sh_dorn: ['별의 뒤편', '이름을 새기지 않은 도른.'], sh_pio: ['별의 뒤편', '집으로 돌아가지 않은 피오.'], void: ['별의 뒤편', '이름이 없어서 이름을 먹었다.'], void2: ['별의 뒤편', '칠백 년 동안 한 사람을 기다린 별.'],
  kslime: ['벨포트 게시판', '금화를 삼키고 자랐다. 흔들면 짤랑거린다.'], kwolf: ['벨포트 게시판', '늑대들이 형님이라 부른다.'], kscorp: ['벨포트 게시판', '그림자를 등에 지고 다닌다.'], kmush: ['벨포트 게시판', '신하는 전부 버섯이다. 회의가 아주 조용하다.'], bug: ['???', '이 세계의 것이 아니다. 고치면 고칠수록 늘어난다.']
};
let DEXMAX = Object.keys(DEX).length;
const dexN = () => Object.keys(G.dex || {}).filter(k => DEX[k]).length;
{ const r = reward; reward = async ids => { for (const i of ids) if (DEX[i]) (G.dex ||= {})[i] = (G.dex[i] || 0) + 1; await r(ids); if (dexN() >= 10 && !G.F.dexTip) { G.F.dexTip = 1; await notice('몬스터 도감에 열 종이 채워졌다! 「메뉴 → 컬렉션」에서 볼 수 있다.'); } }; }
// 도감이 생기기 전에 이미 쓰러뜨린, 다시 만날 수 없는 상대를 채워 준다
const DEX_OLD = { bardo: 'bardo', golem: 'golem', hark: 'hark', end: 'belkas king', owl: 'owl', djinn: 'djinn', shadow: 'sh_rian sh_sera sh_dorn sh_pio', end2: 'void void2', medal: 'bug' };
{ const l = loadMap; loadMap = (...a) => { for (const f in DEX_OLD) if (F(f)) for (const k of DEX_OLD[f].split(' ')) if (!G.dex?.[k]) (G.dex ||= {})[k] = 1; return l(...a); }; }
async function dexMenu() {
  const l = Object.keys(DEX); let sel = 0; const c = mkCanvas(72, 64), k2 = c.getContext('2d');
  await menu(l.map((k, i) => { const n = G.dex?.[k]; return { t: `${String(i + 1).padStart(2, '0')} ${n ? EN[k].n : '???'}`, r: n ? '×' + n : '', c: n ? 0 : '#8a86a8' }; }), { title: `몬스터 도감 ${dexN()}/${DEXMAX}`, w: 196, y: 4, max: Math.floor((H - 134) / 17), under: dim, sel, info: i => {
    const k = l[i], n = G.dex?.[k], e = EN[k], y = H - 96, s = SPR[e.s], q = Math.min(1.6, 60 / s.h, 64 / s.w); box(4, y, W - 8, 92); g.save(); g.beginPath(); g.rect(10, y + 7, 72, 64); g.clip(); g.fillStyle = '#17123a'; g.fillRect(10, y + 7, 72, 64); g.fillStyle = '#2a2458'; g.fillRect(10, y + 56, 72, 15); k2.clearRect(0, 0, 72, 64); k2.imageSmoothingEnabled = false; drawSpr(k2, e.s, 36, 58, s.kind === 'person' ? 0 : 1, s.kind === 'mon' ? Math.floor(now / 400) % 2 : 0, { scale: s.kind === 'person' ? 1.5 : q, noShadow: 1, full: 1 }); if (!n) { k2.globalCompositeOperation = 'source-in'; k2.fillStyle = '#4a4288'; k2.fillRect(0, 0, 72, 64); k2.globalCompositeOperation = 'source-over'; } g.drawImage(c, 10, y + 7); g.restore();
    txt(n ? e.n : '아직 만나지 못했다', 90, y + 9, '#ffe08a', { f: FB }); txt(DEX[k][0] + (n ? `  Lv${e.lv}` : ''), 90, y + 26, '#cfe0ff', { f: F9 }); if (n) { txt('약점 ' + (EL[e.weak] || '없음'), 90, y + 39, '#ffb86a', { f: F9 }); wrap(DEX[k][1], W - 104, F9).slice(0, 3).forEach((t, a) => txt(t, 90, y + 52 + a * 12, '#fdf6e3', { f: F9 })); }
  } });
}
// ── 상 ── 저절로 받는다
const PRIZE = { bits: [[10, 'bt1', async () => { await getGold(400); await getItem('dew', 3); }], [20, 'bt2', () => getItem('starpin')], [30, 'bt3', () => getItem('stardust')]], dex: [[12, 'dx1', async () => { await getGold(300); await getItem('herb2', 3); }], [22, 'dx2', () => getItem('hunter')], [38, 'dx3', () => getItem('scholar')], [53, 'dx4', () => getGold(10000)]] };
async function prize(k) { for (const [n, f, fn] of PRIZE[k]) if ((k === 'bits' ? bits() : dexN()) >= n && !F(f)) { G.F[f] = 1; await notice(k === 'bits' ? `별조각 ${n}개를 모았다! 별조각이 한데 모여 빛난다.` : `몬스터 ${n}종을 기록했다! 세라가 상을 챙겨 준다.`); await fn(); } }
async function collectMenu() {
  await prize('dex'); let sel = 0; for (; ;) {
    const nx = (k, v) => { const p = PRIZE[k].find(p => !F(p[1])); return p ? `다음 상까지 ${p[0] - v}${k === 'dex' ? '종' : '개'}.` : '상을 모두 받았다.'; };
    sel = await menu([{ t: '몬스터 도감', r: `${dexN()}/${DEXMAX}` }, { t: '물고기 도감', r: kinds() + '/16' }, { t: '별조각', r: `${bits()}/${BITMAX}` }, { t: '지워진 일기', r: pages() + '/12' }, { t: '별그늘 사당', r: shrineN() + '/6' }], { title: '컬렉션', w: 184, under: dim, sel, info: infoBar(i => ['쓰러뜨린 몬스터를 기록한다. ' + nx('dex', dexN()), '솔미르 연못가의 낚시꾼이 낚싯대를 준다.', '길 구석에서 작게 반짝인다. ' + nx('bits', bits()), '누군가의 일기. 구석진 곳에 떨어져 있다.', '지역마다 하나씩 숨어 있는 수수께끼의 방.'][i]) }); if (sel < 0) return;
    if (sel === 0) await dexMenu(); if (sel === 1) await fishBook();
    if (sel === 2) await menu(Object.keys(BITS).map(m => { const n = BITS[m].filter((_, i) => G.bits?.[m + i]).length, s = canGo(m); return { t: s ? mapName(m) : '???', r: `${n}/${BITS[m].length}`, c: n === BITS[m].length ? '#ffe08a' : s ? 0 : '#8a86a8' }; }), { title: `별조각 ${bits()}/${BITMAX}`, w: 184, under: dim });
    if (sel === 3) { let q = 0; while ((q = await menu(DIARY.map(([m], i) => ({ t: i + 1 + '쪽', r: G.diary?.[i] ? '읽기' : canGo(placeOf(m)) ? mapName(m) : '???', c: G.diary?.[i] ? 0 : '#8a86a8', off: !G.diary?.[i] })), { title: `지워진 일기 ${pages()}/12`, w: 196, under: dim, sel: q })) >= 0) await readPage(q); }
    if (sel === 4) await menu(SHRINES.map(([n, m], i) => ({ t: F('sz' + (i + 1)) || canGo(m) ? n : '???', r: F('sz' + (i + 1)) ? '풀었다' : canGo(m) ? mapName(m) : '', c: F('sz' + (i + 1)) ? '#ffe08a' : canGo(m) ? 0 : '#8a86a8' })), { title: `별그늘 사당 ${shrineN()}/6`, w: 196, under: dim, info: (i) => { const l = F('sz' + (i + 1)) ? wrap(SHRINES[i][4], W - 32) : ['아직 풀지 못했다.']; box(4, H - 66, W - 8, 62); l.slice(0, 3).forEach((s, q) => txt(s, 14, H - 58 + q * 16)); } });
  }
}
