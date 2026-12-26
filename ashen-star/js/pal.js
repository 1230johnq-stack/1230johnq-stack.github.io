'use strict';
// 말랑이(전투에는 안 나서는 개그 담당), 저절로 써지는 별지기 일지, 장사하는 바르도
Object.assign(NAMES, { malang: '말랑이', malang0: '수상한 이슬방울' });
// 모자: [이름, 친밀도 단계, 그림(왼쪽을 보는 몸통, 머리 꼭대기 높이 y)]
const HATS = [
  ['단추 왕관', 0, (p, y) => p.rect(8, y - 1, 9, 2, '#ffd75a').rect(8, y - 3, 2, 2, '#ffd75a').rect(11, y - 4, 3, 3, '#ffe98a').rect(15, y - 3, 2, 2, '#e8b03a').rect(12, y - 2, 1, 1, '#e0506a').rect(8, y + 1, 9, 1, '#b8802a')],
  ['들꽃', 1, (p, y) => p.rect(13, y - 1, 1, 3, '#3a8a4a').rect(12, y - 7, 3, 3, '#ff9ac0').rect(9, y - 5, 3, 3, '#ff9ac0').rect(15, y - 5, 3, 3, '#ff9ac0').rect(10, y - 2, 3, 2, '#e87aa8').rect(14, y - 2, 3, 2, '#e87aa8').rect(12, y - 4, 3, 2, '#ffe98a').rect(9, y + 1, 3, 1, '#5ab86a')],
  ['도른의 냄비', 2, (p, y) => p.rect(6, y - 1, 14, 2, '#8c93a5').rect(7, y - 5, 12, 4, '#6d7488').rect(8, y - 5, 3, 3, '#b8c0d0').rect(20, y - 4, 4, 2, '#5a4030').rect(12, y - 6, 2, 1, '#4a5060')],
  ['잠옷 모자', 3, (p, y) => p.rect(7, y, 12, 2, '#f4f0ff').rect(8, y - 3, 10, 3, '#6a7ae0').rect(11, y - 5, 8, 2, '#6a7ae0').rect(17, y - 4, 4, 2, '#5464c4').rect(20, y - 3, 3, 3, '#fff').rect(10, y - 2, 1, 1, '#ffe98a').rect(14, y - 3, 1, 1, '#ffe98a')],
  ['별 고깔', 4, (p, y) => p.rect(7, y, 12, 2, '#ffe08a').rect(9, y - 3, 8, 3, '#8a4bd0').rect(11, y - 6, 4, 3, '#a86aee').rect(12, y - 8, 2, 2, '#fff3b0').rect(11, y - 2, 2, 2, '#ffe98a').rect(14, y - 4, 1, 1, '#ffe98a')]
];
MON.malang = (f, hat = 0) => {
  const p = new Px(26, 28), q = f ? 1 : 0, t = ['#2f8a74', '#4fb898', '#7fdcb4', '#aef0cc', '#e4fff0'];
  p.ball(13, 18.5 + q * .5, 11 + q * .6, 8 - q * .5, t).ball(13, 13.5 + q, 7, 5.5, t).rect(12, 8 + q, 3, 2, t[2]); const y = 17 + q;
  for (const x of [5, 13]) p.rect(x, y - 2, 4, 5, '#1c1636').rect(x, y - 2, 2, 2, '#fff').rect(x + 2, y + 1, 1, 1, '#8a9aff'); // 큰 눈
  p.rect(3, y + 3, 3, 2, '#ff9aa8').rect(17, y + 3, 3, 2, '#ff9aa8').rect(10, y + 3, 1, 1, '#1c1636').rect(9, y + 2, 1, 1, '#1c1636').rect(11, y + 2, 1, 1, '#1c1636').rect(18, 11 + q, 2, 1, t[4]); HATS[hat][2](p, 9 + q); return p.outline();
};
{ const b = buildSprites; buildSprites = () => { b(); HATS.forEach((_, i) => { SPR['malang' + (i || '')] = monster('malang', i); }); SPR.malang0 = SPR.malang; }; const f = buildFaces; buildFaces = () => { f(); petFace(); }; }
const petSpr = () => 'malang' + (G?.pet?.h || '');
function petFace() { const c = mkCanvas(56, 56), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(SPR[petSpr()].frames[1][0], 0, 0, 26, 28, 2, 0, 52, 56); FACE.malang = FACE.malang0 = c; }
// ── 일지 ── n: 구석의 숫자, was: 바뀌기 전 숫자(보는 앞에서 넘어간다)
async function logPage(s, n = null, was = null, title = '별지기 일지') {
  if (FAST) return; const t0 = now, l = wrap(s, W - 66); let done = was == null; Snd.fx('cur');
  do await panel(() => {
    const t = now - t0; if (!done && t > 1100) { done = true; Snd.fx('bell0'); shakeT = .3; }
    g.fillStyle = 'rgba(10,6,18,.86)'; g.fillRect(0, 0, W, H); const x = 16, w = W - 32, h = l.length * 18 + (n == null ? 62 : 98), y = Math.round(H * .4 - h / 2); g.fillStyle = '#120a1e'; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = '#f0e2c0'; g.fillRect(x, y, w, h); g.fillStyle = '#d8c498'; g.fillRect(x, y, 4, h); g.fillRect(x, y + h - 4, w, 4);
    const o = { sh: 0 }; let q = Math.floor((now - t0) / 40); txt(title, W / 2, y + 10, '#8a5a2a', { ...o, al: 'center', f: FB }); l.forEach((v, i) => { txt(v.slice(0, Math.max(0, q)), x + 17, y + 36 + i * 18, '#3a2a30', o); q -= v.length; });
    if (n != null) { const v = done ? n : was, k = done && was != null ? Math.max(0, 1 - (t - 1100) / 300) : 0; g.fillStyle = '#d8c498'; g.fillRect(x + 14, y + h - 44, w - 28, 1); txt(v.toLocaleString('en-US'), W / 2, y + h - 36 - Math.round(k * 5), k > .5 ? '#ff5a4a' : '#b02a2a', { ...o, al: 'center', f: FT }); }
  }); while (!done);
}
// ── 졸졸 따라오기 ── 맨 뒤 동료의 바로 뒤
let pet = null;
const petHome = () => { pet = { x: P.x, y: P.y, fx: P.x, fy: P.y, dir: P.dir }; petFace(); };
// ── 키우기 ── a: 친밀도, h: 모자, t: 마지막으로 쓰다듬은 때, w: 물어 올 때까지 남은 걸음
const PETLV = [0, 12, 30, 60, 100], PETNM = ['짐의 신하', '쓸 만한 신하', '아끼는 신하', '짐의 벗', '짐의 가족'], petOn = () => !!F('sera');
const petD = () => G.pet ||= { a: 0, h: 0, t: -99, w: 60 }, petLv = () => PETLV.filter(v => petD().a >= v).length - 1;
const PATS = [['무, 무엄하다!', '짐의 몸에 손을… 거기 말고 조금 왼쪽.', '왕을 쓰다듬는 신하가 어디 있느냐.'], ['흠. 손길이 나쁘지 않구나.', '멈추라고는 하지 않았다.', '용은 턱 밑이 약하다. 짐은 턱이 없다.'], ['꾸륵. …방금 건 짐이 낸 소리가 아니다.', '하루 한 번은 의무로 정하겠다.', '옳지, 옳지. …짐이 할 말이 아니구나.'], ['꾸르륵.', '오늘은 짐이 너를 쓰다듬어 주마. 손이 없구나.', '졸리다. 계속해라.'], ['…따뜻하다.', '짐은 숲에서 혼자였을 때가 생각이 안 난다. 잘된 일이다.', '드라 뭐시기보다 말랑이가 낫다. 비밀이다.']];
const FOOD = { herb: [3, '쓰다. 몸에 좋은 맛이다.'], anti: [2, '이건 약이잖느냐! …먹긴 먹겠다.'], dew: [5, '친척의 맛이 난다.'], herb2: [6, '꽃향기다. 짐에게 어울린다.'], bread: [12, '바르도의 빵! 짐은 이걸 위해 산다!'], herb3: [10, '은하의 맛이다. 은하를 먹어 본 적은 없다.'], dew2: [10, '많다! 짐이 두 배가 되겠다!'] };
async function petGain(n) { const d = petD(), a = petLv(); d.a += n; const b = petLv(); Snd.fx('heal'); if (b <= a) return; Snd.fx('level'); await notice(`말랑이와 더 친해졌다! 「${PETNM[b]}」`, 'malang'); await notice(`새 모자 「${HATS[b][0]}」${j(HATS[b][0], '을', '를').slice(-1)} 얻었다. 이제 더 좋은 물건을 물어 온다.`, 'malang'); }
async function petMenu() {
  if (!petOn() || FAST) return; let line = pick(['왜 부르느냐, 신하여.', '짐을 찾았느냐?', '짐은 바쁘다. 5분만이다.']), sel = 0, beat = 0;
  for (; ;) {
    const d = petD(), v = petLv(), nx = PETLV[v + 1], under = () => {
      dim(); box(8, 8, W - 16, 124); txt('말랑이', 18, 15, '#ffe08a', { f: FB }); txt(PETNM[v], W - 18, 16, '#cfe0ff', { al: 'right' }); const k = clamp((now - beat) / 900, 0, 1), up = k < 1 ? Math.abs(Math.sin(k * 9)) * 10 * (1 - k) : 0;
      drawSpr(g, petSpr(), W / 2, 100, 2, Math.floor(now / 400) % 2, { scale: 2, lift: up }); if (k < 1 && beat) for (let i = 0; i < 3; i++) heart(W / 2 - 40 + i * 38, 60 - k * 18 - i % 2 * 8, 1 - k);
      for (let i = 0; i < 5; i++) heart(20 + i * 12, 118, i <= v ? 1 : .2); txt(nx ? `${d.a}/${nx}` : 'MAX', W - 18, 113, '#fdf6e3', { al: 'right' });
      const l = wrap(line, W - 40), h = l.length * 15 + 14; box(8, 136, W - 16, h); l.forEach((s, i) => txt(s, 20, 143 + i * 15));
    };
    sel = await menu(['쓰다듬기', '먹이 주기', '모자 바꾸기', '그만 놀기'].map(t => ({ t })), { w: 120, y: 190, under, sel }); if (sel < 0 || sel === 3) return;
    if (sel === 0) { beat = now; line = pick(PATS[v]); if (G.time - d.t > 60) { d.t = G.time; await petGain(2); } else Snd.fx('cur'); }
    if (sel === 1) { const l = Object.keys(FOOD).filter(has); if (!l.length) { line = '먹을 것이 없구나. 나라 꼴이 말이 아니다.'; continue; } const r = await menu(l.map(k => ({ ic: k, t: IT[k].n, r: '×' + G.inv[k] })), { title: '무엇을 줄까?', w: 170, under: dim }); if (r >= 0) { give(l[r], -1); beat = now; line = FOOD[l[r]][1]; await petGain(FOOD[l[r]][0]); } }
    if (sel === 2) { const r = await menu(HATS.map((h, i) => ({ t: i <= v ? h[0] : '???', r: i === d.h ? '착용 중' : i <= v ? '' : PETNM[i], off: i > v })), { title: '모자', w: 200, under: dim, sel: d.h }); if (r >= 0) { d.h = r; petFace(); beat = now; line = ['역시 짐에게는 왕관이다.', '꽃이라니! …예쁘냐?', '냄비를 쓰니 국이 된 기분이다.', '벌써 졸리다…', '짐이 빛난다! 보아라, 빛난다!'][r]; } }
  }
}
function heart(x, y, a = 1) { x = Math.round(x); y = Math.round(y); g.globalAlpha = a; for (const [c, o] of [['#4a1024', 1], ['#ff6a8a', 0]]) { g.fillStyle = c; g.fillRect(x - 4 + 0, y - 3 + o, 3, 3); g.fillRect(x + 1, y - 3 + o, 3, 3); g.fillRect(x - 4, y - 2 + o, 8, 2); g.fillRect(x - 3, y + o, 6, 1); g.fillRect(x - 2, y + 1 + o, 4, 1); g.fillRect(x - 1, y + 2 + o, 2, 1); } g.globalAlpha = 1; }
// 걷다 보면 뭔가를 물어 온다. 친할수록 자주, 좋은 것을
const FINDS = [['herb'], ['herb', 'dew'], ['herb2', 'dew'], ['herb2', 'dew', 'dew2'], ['herb3', 'dew2', 'herb2']];
const FINDSAY = ['짐의 전리품이다', '주웠다. 훔친 게 아니다', '입에 넣었던 건 비밀이다', '선물이다. 아니, 하사품이다'];
function petStep() {
  if (!petOn() || FAST) return; const d = petD(); if (--d.w > 0) return; const v = petLv(); d.w = 150 - v * 15 + Math.floor(Math.random() * 60); const gold = Math.random() < .4, id = pick(FINDS[v]), n = 5 + avgLv() * 2; if (gold) G.gold += n; else give(id); pet.love = now; Snd.fx('coin'); toast(`${pick(FINDSAY)}! (${gold ? n + ' G' : IT[id].n})`, 2400);
}
// 말랑이가 앞에 있을 때 확인을 누르면 쓰다듬는다
{ const b = interact; interact = (...a) => { const [dx, dy] = DV[P.dir], x = P.x + dx, y = P.y + dy; return petOn() && pet && pet.x === x && pet.y === y && !M.npcs.some(n => n.x === x && n.y === y) ? run(petMenu) : b(...a); }; }
// ── 한마디 ── 이긴 뒤 가끔
const BRAG = ['짐의 눈빛에 쓰러졌군.', '숨은 게 아니다. 매복이다.', '경험치는 짐의 것이다.', '방금 건 연습이었다.', '짐이 다 봤다. 멀리서.', '…끝났느냐?', '짐은 배가 고프다.', '지금 짐을 비웃었느냐?', '적이 짐을 무서워했다.', '박수는 짐에게 쳐라.'];
const brag = () => F('sera') && Math.random() < .4 ? pick(BRAG) : null;
function drawBrag(s, y) { const w = tw(s) + 40, x = Math.round((W - w) / 2); box(x, y, w, 26); drawSpr(g, petSpr(), x + 17, y + 23, 2, Math.floor(now / 250) % 2, { noShadow: 1, scale: .85 }); txt(s, x + 31, y + 7); }
// ── 바르도의 장사 ── 챕터마다 업종이 바뀐다
wrapMap('belport', m => { if (!F('ch1') || F('ch2')) return; clear(m, 12, 13); m.npc('baker', 12, 13, async () => {
  if (F('candy')) return convo([['baker', '환불은 안 돼. 간판에 써 놨어. 아주 작게.']]); await convo([['baker', '별사탕 사세요, 별사탕! 별의 기운이 담긴… 헉, 너희냐!'], ['rian', '바르도? 도적은 그만뒀어?'], ['baker', '착하게 산다고 했잖아! 이제 장사꾼이야. 하나에 5 G!'], ['malang', '이것은 그냥 돌이다.'], ['baker', '…별도 멀리서 보면 돌이야!']]);
  if (await ask('baker', '하나 살래? 5 G야.', ['산다', '안 산다'], 1) === 0 && G.gold >= 5) { G.gold -= 5; G.F.candy = 1; Snd.fx('coin'); await convo([['pio', '진짜 샀어?! 돌을?!'], ['baker', '고, 고마워… 첫 손님이야. 이거 덤이다. 약초는 진짜야.']].filter(q => q[0] !== 'pio' || F('pio'))); await getItem('herb2', 2); } else await say('baker', '괜찮아. 어제도 아무도 안 샀어. 그제도.');
}, { fix: 1 }); });
wrapMap('hailen', m => { if (!F('ch2') || F('p2')) return; clear(m, 9, 15); m.npc('baker', 9, 15, async () => { if (F('ice')) return convo([['baker', '눈은 공짜라며 다들 바닥에서 퍼 먹어… 시럽은 내가 뿌렸는데…']]); G.F.ice = 1; await convo([['baker', '빙수 사세요, 빙수! 시원한… 또 너희냐!'], ['dorn', '눈밭에서 빙수를 파는 거냐.'], ['baker', '재료비가 0이라고! 천재적이지!'], ['sera', '손님도 0이네요.'], ['baker', '…다음엔 따뜻한 걸 팔아 볼까. 빵이라든가.'], ['malang', '빵! 짐은 찬성이다. 대찬성이다.']]); }, { fix: 1 }); });
