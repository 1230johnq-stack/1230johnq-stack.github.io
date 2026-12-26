'use strict';
// 지도와 이야기
const NAMES = { rian: '리안', sera: '세라', dorn: '도른', pio: '피오', hark: '잿빛 기사', harkf: '하르크', belkas: '벨카스', marta: '마르타', bardo: '바르도', yura: '유라', elder: '촌장', man: '마을 사람', man2: '여행자', woman: '마을 사람', woman2: '마을 사람', merchant: '상인', smith: '대장장이', boy: '아이', girl: '아이', miner: '광부', sailor: '어부', guard: '경비병', snowman: '설원 주민', ashman: '재의 병사', ashmage: '재의 사제', king: '재의 왕' };
const F = k => G.F[k];
const NIGHT = 'rgba(18,14,58,.62)', CAVE = 'rgba(14,8,24,.54)';
const talk = (...l) => async n => { for (const s of l) await say(n.s, s); };
async function convo(l) { for (const [w, s, ...r] of l) w === 'em' ? await emote(s) : w === 'log' ? await logPage(s, ...r) : await say(w, s); }
async function lampOn(o) { Snd.play(''); Snd.fx('lamp'); if (!FAST) { fadeC = '#fff6d8'; await fade(.95, 900); } M.rm(o); M.lamp(o.x, o.y); await fade(0, 900); fadeC = '#0a0612'; if (!FAST) spark(o.x * T + 8 - cam.x, o.y * T - 20 - cam.y, 60, ['#ffe98a', '#fff', '#ffc23c'], { v: 80, l: 1.4 }); }
function goalText() {
  if (!F('start')) return '목표: 마을 광장에서 촌장을 만나자.'; if (!F('sera')) return '목표: 누가 내 글씨로 일지를 썼을까? 남쪽 숲에서 도둑의 흔적을 찾자.'; if (!F('bardo')) return '목표: 숲 동쪽의 낡은 망루에서 별씨앗을 되찾자.'; if (!F('ch1')) return '목표: 솔미르의 별등에 별씨앗을 돌려놓자.';
  if (!F('dorn')) return '목표: 숲 남쪽 길로 항구 마을 벨포트에 가자. 대장간을 찾자.'; if (!F('golem')) return F('gate') ? '목표: 폐광 깊은 곳을 조사하자.' : '목표: 벨포트 서쪽, 붉은 협곡 너머 폐광으로 가자.'; if (!F('ch2')) return '목표: 벨포트 광장의 별등을 밝히자.';
  if (!F('yura')) return '목표: 벨포트 동쪽 설원을 지나 하일렌의 유라에게 줄어드는 숫자에 대해 묻자.'; if (!F('raid')) return '목표: 하일렌의 별등을 지키자.'; if (!F('hark')) return '목표: 남은 밤은 둘. 설원 북쪽, 재의 신전으로 가자.'; if (!F('end')) return '목표: 신전 꼭대기에서 모든 것을 끝내자.'; return '이야기를 모두 마쳤다. 세상을 자유롭게 둘러보자.';
}
const room = (w, h, theme = 'wood') => [w, h, 'W', theme];
const inner = m => { m.fill(1, 2, m.w - 2, m.h - 3, 'f'); m.fill(m.w >> 1, m.h - 1, 1, 1, 'f'); m.warp(m.w >> 1, m.h - 1, 1, 1, 'back'); return m; };

const MAPS = {
  // ── 1장 ──
  home: { n: '마르타의 집', size: room(9, 8), music: () => F('ch1') ? 'village' : 'sad', build(m) {
      inner(m).obj('rug', 3, 5); m.obj('stove', 1, 2); m.obj('shelf', 5, 2, { act: async () => { await narr('낡은 별자리 책이 가득하다. 스승 하르크의 글씨가 군데군데 남아 있다.'); if (!F('book')) { G.F.book = 1; await narr('책갈피 사이에서 무언가 떨어졌다.'); await getItem('dew'); } } }); m.obj('bed', 7, 5, { act: async () => { await narr('내 침대다. 잠깐 눈을 붙이자.'); await fade(1, 400); healAll(); save('a'); await wait(400); await fade(0, 400); } }); m.obj('table', 1, 5); m.obj('pot', 7, 2);
      m.npc('marta', 3, 3, async () => { if (!F('start')) return convo([['marta', '리안, 광장으로 가 보렴. 촌장님이 널 찾으신다.']]); if (F('end')) return convo([['marta', '이제는 온 마을이 돌아가며 불을 밝힌단다. 오늘은 네 차례 아니니? 호호.']]); if (F('ch1')) return convo([['marta', '몸조심하거라. 끼니는 꼭 챙겨 먹고. 하르크 그 양반처럼 훌쩍 사라지지는 말고.']]); return convo([['marta', '숲에는 요즘 들늑대가 돌아다닌단다. 약초는 넉넉히 챙겼니?'], ['marta', '다치면 언제든 돌아와 쉬거라.']]).then(healAll); });
    }, async enter() { if (F('intro')) return; G.F.intro = 1; busy = true; const n = npc('marta'); await convo([['marta', '리안! 리안, 일어나 보거라!'], ['rian', '으음… 안 잤어요. 눈꺼풀을 잠깐 쉬게 한 거예요.'], ['marta', '눈꺼풀이 세 시간을 쉬었단다. 창밖을 보렴. 별등이 꺼졌어!'], ['em', P], ['rian', '제가 밤에… 잤다고요? 십 년 동안 한 번도 안 잤는데. 하필 오늘!'], ['marta', '그나저나 그 담요는 어디서 났니? 처음 보는 건데.'], ['rian', '…할머니가 덮어 주신 거 아니에요?'], ['marta', '나는 방금 들어왔단다.'], ['rian', '……그럼 누가, 우리 집에 들어와서, 저한테 담요를 덮어 주고 갔다는 거예요?'], ['marta', '예의 바른 도둑이구나. 어서 가 보거라. 촌장님이 너를 찾으신다. …표정이 좀 무서우시더라.']]); busy = false; } },
  solmir: { n: '솔미르 마을', size: [26, 24, 'g', 'tower'], music: () => F('ch1') ? 'village' : 'sad', tint: () => F('ch1') ? 0 : NIGHT, fx: 'fly', arena: 'grass', build(m) {
      m.path('p', 2, [[12, 6], [12, 23]]).path('p', 2, [[5, 8], [20, 8]]).path('p', 1, [[5, 16], [5, 17], [19, 17]]); m.fill(8, 12, 3, 3, 'w'); m.fill(10, 5, 6, 3, 'p');
      m.house(3, 4, 5, 4, { to: 'home', roof: '#b5483c' }).house(17, 4, 6, 4, { to: 'sshop', roof: '#3f7a5a', sign: 'potion' }).house(17, 13, 5, 4, { to: 'sinn', roof: '#4a62a0', sign: 'bed' }).house(3, 12, 5, 4, { to: 'shouse', roof: '#a5702e' });
      m.obj('sign', 14, 20, { act: () => narr('솔미르. 별이 가장 가까운 마을.\n남쪽: 속삭임 숲') }); m.obj('well', 16, 10); m.obj('barrel', 23, 7); m.obj('crate', 23, 8); m.obj('grave', 21, 20, { act: () => narr('「별지기 하르크를 기리며」 시신은 없다. 마을 사람들이 십 년 전에 세운 빈 무덤이다.') }); for (const x of [18, 19, 20]) m.obj('fence', x, 21); m.obj('fence', 22, 21);
      if (F('ch1')) m.lamp(12, 5); else { const L = m.obj('lampOff', 12, 5, { act: async () => { if (!F('bardo')) return narr('별등이 싸늘하게 식어 있다. 별씨앗이 있던 자리가 텅 비었다.'); await ch1End(L); } }); }
      m.npc('elder', 14, 6, async () => { if (F('end')) return convo([['elder', '자네 스승도 어디선가 웃고 있을 걸세.']]); if (F('ch1')) return convo([['elder', '벨포트는 숲 남쪽일세. …왜 그렇게 보나. 찢긴 장? 쥐라니까, 쥐!']]); if (F('bardo')) return convo([['elder', '오오, 되찾았는가! 어서 별등에 별씨앗을 넣어 주게!']]); if (F('start')) return convo([['elder', '도둑의 발자국은 남쪽 숲으로 이어져 있네. 부탁하네, 리안.']]); await ch1Start(); });
      m.npc('woman', 9, 10, async () => convo(F('ch1') ? [['woman', '하늘이 다시 맑아졌어! 빨래가 얼마나 잘 마르는지 몰라.']] : [['woman', '리안… 네가 끈 거 아니지? 일지 글씨가 네 글씨라던데. 아니, 나는 믿어. 믿는데… 빨래는 걷어 둘게.']]), { wander: 1 });
      m.npc('girl', 7, 18, async () => { if (F('cat') === 2) return convo([['girl', '나비가 이제 집에만 있어! 고마워, 리안 오빠!']]); if (F('cat') === 1) { G.F.cat = 2; await convo([['girl', '나비야! 어디 갔었어, 이 바보야!'], ['girl', '고마워! 이거 나비가 물고 온 방울인데, 오빠 줄게. 달고 있으면 발이 빨라지는 기분이야!']]); await getItem('bell'); return; } G.F.catq = 1; await convo([['girl', '우리 고양이 나비가 숲에서 안 돌아와… 노란 고양이인데, 혹시 보면 데려와 줄래?']]); });
      m.npc('man', 15, 15, talk('전투에서는 적의 등 뒤를 노려! 옆에서 치면 조금 더 아프고, 뒤에서 치면 훨씬 아프거든.', '반대로 네 등은 바위나 동료에게 맡기는 게 좋아.'), { wander: 1 });
      if (F('cat') === 2) m.npc('cat', 8, 19, async () => convo([['cat', '야옹.']]), { fix: 1 });
      m.warp(12, 23, 2, 1, 'forest', 17, 1, 0, async () => { if (F('start')) return true; await narr('먼저 광장의 별등을 살펴보자.'); return false; }); m.border(['tree', 'tree2'], 2); m.scatter(['bush', 'tree2', 'tree'], .05);
    } },
  sshop: { n: '솔미르 잡화점', size: room(9, 8), music: 'village', build(m) { inner(m); for (let x = 1; x < 6; x++) m.obj('counter', x, 4); m.obj('shelf', 1, 2); m.obj('shelf', 5, 2); m.obj('barrel', 7, 3); m.obj('crate', 7, 5); m.npc('merchant', 3, 3, () => shop('merchant', ['herb', 'anti', 'dew', 'sw2', 'st2', 'ar2', 'rb2']), { fix: 1 }); } },
  sinn: { n: '솔미르 여관', size: room(10, 8), music: 'village', build(m) { inner(m); m.obj('counter', 1, 4); m.obj('counter', 2, 4); m.obj('counter', 3, 4); m.obj('bed', 6, 4); m.obj('bed', 8, 4); m.obj('table', 7, 6); m.obj('pot', 4, 2); m.npc('woman2', 2, 3, () => inn('woman2', 8), { fix: 1 }); m.npc('man2', 6, 6, async () => { await convo([['man2', '나는 온 대륙을 걸어 다니는 여행자라네. 별등 앞에서 쉬면 몸이 낫고 여정도 기록되지.'], ['man2', '등불 앞에서 쉬는 밤이면 동료들이 속마음을 털어놓기도 하지. 그게 여행의 맛이라네.']]); }, { fix: 1, dir: 2 }); } },
  shouse: { n: '약초꾼의 집', size: room(8, 8), music: 'village', build(m) { inner(m); m.obj('pot', 1, 2); m.obj('pot', 2, 2); m.obj('stove', 4, 2); m.obj('table', 1, 5); m.npc('man', 5, 4, async () => { if (!F('gift')) { G.F.gift = 1; await convo([['man', '숲에 간다고? 맨손으로 보낼 순 없지. 이걸 가져가렴.']]); await getItem('herb', 3); return; } await convo([['man', '독버섯의 포자를 맞으면 해독초를 쓰렴. 불에는 아주 약하단다.']]); }); } },
  forest: { n: '속삭임 숲', size: [34, 32, 'g', 'tower'], music: 'field', fx: 'fly', arena: 'grass', tint: () => F('ch1') ? 0 : 'rgba(18,14,58,.42)', build(m) {
      const c = [[[17, 0], [17, 6], [9, 8], [7, 16], [15, 19], [25, 15], [28, 8], [28, 5]], [[15, 19], [17, 26], [17, 31]], [[7, 16], [3, 20]], [[18, 25], [26, 23]], [[25, 15], [30, 14]]]; for (const p of c) m.path('g', 3, p); for (const p of c.slice(0, 2)) m.path('p', 1, p.map(([x, y]) => [x + 1, y])); m.fill(17, 0, 2, 1, 'p'); m.fill(11, 12, 3, 2, 'w');
      m.house(27, 2, 5, 4, { to: 'tower', roof: '#6a6878', wall: '#a8a4ac' }); m.obj('sign', 27, 7, { act: () => narr('낡은 망루. 위험! 출입 금지.\n(아래에 삐뚤빼뚤한 글씨로 「바르도 님은 빼고」)') });
      m.warp(17, 0, 3, 1, 'solmir', 12, 22, 3); m.lamp(27, 14); m.obj('sign', 15, 21, { act: () => narr('동쪽: 낡은 망루 · 남쪽: 벨포트 · 북쪽: 솔미르') });
      m.chest('f1', 3, 21, 'herb', 2).chest('f2', 28, 23, 'gold', 80).chest('f3', 32, 14, 'ar2');
      if (F('catq') && !F('cat')) m.npc('cat', 26, 24, async n => { await convo([['cat', '…야옹?'], ['rian', '노란 고양이. 네가 나비구나? 동생이 걱정하고 있어.']]); G.F.cat = 1; M.npcs.splice(M.npcs.indexOf(n), 1); await notice('나비가 가방 속으로 쏙 들어왔다.'); }, { fix: 1 });
      if (!F('sera')) { m.npc('sera', 8, 17, () => { }, { fix: 1 }); m.npc('slime', 7, 16, () => { }, { fix: 1, dir: 2 }); m.npc('slime', 9, 16, () => { }, { fix: 1 }); m.trig(6, 13, 6, 2, () => !F('sera'), meetSera); }
      m.trig(17, 27, 3, 1, () => !F('ch1'), async () => { await narr('아직 솔미르의 별등이 꺼져 있다. 마을을 두고 떠날 수는 없다.'); step(3); P.t = 1; });
      m.warp(17, 31, 3, 1, 'belport', 17, 1, 0, () => paywall());
      m.forest(['tree', 'tree', 'tree2']);
      m.mon(12, 8, ['slime', 'slime']).mon(9, 11, ['slime', 'mush']).mon(18, 20, ['mush', 'slime', 'slime']).mon(21, 17, ['wolf', 'slime2']).mon(27, 11, ['wolf', 'wolf']).mon(17, 24, ['mush', 'mush', 'slime2']).mon(24, 24, ['wolf', 'mush']).mon(4, 19, ['slime2', 'slime2']);
    } },
  tower: { n: '낡은 망루', size: [22, 27, 'W', 'tower'], music: 'dungeon', tint: CAVE, arena: 'tower', build(m) {
      m.path('t', 2, [[10, 26], [10, 21]]).fill(6, 17, 11, 5, 't').path('t', 2, [[7, 18], [3, 18], [3, 13]]).fill(2, 10, 6, 5, 't').path('t', 2, [[10, 17], [10, 12]]).path('t', 2, [[16, 18], [18, 18], [18, 13]]).fill(15, 10, 5, 4, 't').fill(6, 3, 10, 6, 't').fill(10, 4, 2, 8, 'c');
      m.warp(10, 26, 2, 1, 'forest', 29, 6, 0); m.lamp(15, 17); m.chest('t1', 4, 10, 'towerkey').chest('t2', 17, 10, 'sw2').chest('t3', 18, 10, 'rb2');
      for (const [x, y] of [[7, 17], [13, 17], [6, 10], [6, 3], [15, 3], [15, 10]]) m.obj('torch', x, y); m.obj('barrel', 6, 21); m.obj('crate', 16, 21); m.obj('crate', 15, 21); m.obj('barrel', 2, 14); m.obj('table', 13, 4); m.obj('bed', 6, 7);
      if (!F('tgate')) { const q = m.obj('gate', 10, 15, { act: async () => { if (!has('towerkey')) return narr('단단히 잠겨 있다. 근처에 열쇠가 있을 것이다.'); give('towerkey', -1); G.F.tgate = 1; Snd.fx('door'); M.rm(q); await narr('철컥. 녹슨 자물쇠가 열렸다.'); } }); }
      if (!F('bardo')) { m.npc('bardo', 10, 5, () => bossBardo(), { fix: 1 }); m.trig(10, 9, 2, 1, () => !F('bardo'), bossBardo); }
      m.mon(5, 13, ['bat', 'bandit']).mon(9, 19, ['bandit', 'bat']).mon(18, 12, ['bandit', 'archer', 'bat']).mon(4, 16, ['archer', 'bandit']);
    } },
  // ── 2장 ──
  belport: { n: '항구 마을 벨포트', size: [34, 28, 'g', 'tower'], music: 'town', arena: 'road', build(m) {
      m.fill(0, 22, 34, 6, 'w'); m.fill(2, 20, 30, 2, 'd'); m.fill(8, 22, 2, 4, 'd'); m.fill(24, 22, 2, 4, 'd'); m.path('p', 2, [[17, 0], [17, 19]]).path('p', 2, [[7, 8], [26, 8]]).path('p', 1, [[7, 16], [17, 16]]).path('p', 1, [[17, 17], [25, 17]]).path('p', 2, [[0, 10], [33, 10]]);
      m.house(4, 4, 6, 4, { to: 'binn', roof: '#4a62a0', sign: 'bed' }).house(12, 4, 5, 4, { to: 'bsmith', roof: '#7a4a3a', sign: 'sword', wall: '#cfc6b8' }).house(23, 4, 6, 4, { to: 'bshop', roof: '#3f7a5a', sign: 'potion' }).house(22, 12, 7, 5, { to: 'bobs', roof: '#4d3a86', sign: 'star', wall: '#e4e0ea' }).house(4, 12, 6, 4, { to: 'btav', roof: '#a5702e', sign: 'mug' });
      m.obj('boat', 11, 24); m.obj('boat', 27, 25); m.obj('barrel', 4, 20); m.obj('barrel', 5, 20); m.obj('crate', 28, 20); m.obj('crate', 29, 20); m.obj('crate', 29, 21); m.obj('sign', 16, 2, { act: () => narr('벨포트. 바다와 쇠의 마을.\n서쪽: 붉은 협곡, 폐광 · 동쪽: 하일렌 설원') });
      if (F('ch2')) m.lamp(20, 14); else { const L = m.obj('lampOff', 20, 14, { act: async () => { if (!F('golem')) return narr('벨포트의 별등도 꺼져 있다. 바닥에 잿가루가 떨어져 있다.'); await ch2End(L); } }); }
      m.warp(17, 0, 2, 1, 'forest', 18, 30, 3).warp(0, 10, 1, 2, 'canyon', 32, 11, 1, async () => { if (F('dorn')) return true; await say('guard', '협곡은 위험합니다. 폐광에 가시려거든 대장장이 도른 씨와 함께 가세요.'); return false; }).warp(33, 10, 1, 2, 'snow', 1, 28, 2, async () => { if (F('ch2')) return true; await say('guard', '별등이 꺼진 뒤로 설원 길은 막아 두었습니다.'); return false; });
      m.npc('guard', 1, 9, talk('요즘 폐광에서 이상한 소리가 울립니다. 광부들도 여럿 돌아오지 않았어요.'), { fix: 1, dir: 2 }); m.npc('guard', 32, 9, async () => convo(F('ch2') ? [['guard', '설원 길이 열렸습니다. 옷을 단단히 여미세요.']] : [['guard', '설원 길은 별등이 다시 켜질 때까지 닫혀 있습니다.']]), { fix: 1, dir: 1 });
      if (!F('dorn')) m.npc('dorn', 14, 9, meetDorn, { fix: 1 });
      m.npc('sailor', 24, 21, async () => { if (F('ring') === 2) return convo([['sailor', '아내가 얼마나 좋아하던지! 자네는 우리 배의 은인이야.']]); if (has('lost')) { G.F.ring = 2; give('lost', -1); await convo([['sailor', '그, 그 반지! 「파도에게」… 아내가 내게 준 결혼반지야!'], ['sailor', '협곡에서 전갈에 쫓기다 잃어버렸거든. 이건 바다에서 건진 건데, 자네가 가져 주게.']]); await getItem('ring'); return; } await convo([['sailor', '큰일이야… 붉은 협곡에서 은반지를 잃어버렸어. 아내가 알면 난 배에서 자야 해!']]); });
      m.npc('woman', 10, 10, talk('광부들이 폐광에서 돌아오지 않아요. 도른 씨네 견습 토리도 거기 있다던데…'), { wander: 1 }); m.npc('boy', 21, 18, async () => convo(F('pio') ? [['boy', '우아, 피오 형이다! 형, 이번엔 뭐 훔쳤어?'], ['pio', '훔치긴! 나 이제 정의의 편이거든?']] : [['boy', '노란 머리 형이 아까 엄청 빨리 뛰어갔어! 주머니를 쨍그랑거리면서.']]), { wander: 1 }); m.npc('man2', 13, 18, talk('불에 약한 놈에겐 불을, 어둠의 무리에겐 빛을. 전투 화면 아래에 약점이 보인다네.'), { wander: 1 });
      m.trig(17, 5, 2, 1, () => !F('purse'), stolenPurse);
      m.border(['tree', 'tree2'], 2); m.scatter(['bush', 'tree2', 'tree'], .045, 2, 2, 30, 17);
    }, async enter() { } },
  binn: { n: '벨포트 여관', size: room(11, 8), music: 'town', build(m) { inner(m); for (let x = 1; x < 4; x++) m.obj('counter', x, 4); m.obj('bed', 7, 4); m.obj('bed', 9, 4); m.obj('pot', 5, 2); m.obj('table', 8, 6); m.npc('woman', 2, 3, () => inn('woman', 20), { fix: 1 }); } },
  bsmith: { n: '도른의 대장간', size: room(10, 8, 'tower'), music: 'town', build(m) { inner(m); m.obj('stove', 6, 2); m.obj('anvil', 7, 5); m.obj('counter', 1, 4); m.obj('counter', 2, 4); m.obj('counter', 3, 4); m.obj('barrel', 8, 6); m.obj('crate', 1, 6);
      m.npc('boy', 6, 5, async () => { const t = x => say('boy', x, { n: '토리' }); if (F('end')) { await t('아저씨가 만든 등잔 백 개가 전부 나갔어요! 또 백 개나 주문이 들어왔는데, 언제 만드실 거예요?'); return say('dorn', '돌아와서 만들면 된다! 불 꺼뜨리지 말고 잘 지키고 있어라, 토리.'); } await t('도른 아저씨! 가게는 제가 잘 지키고 있어요!'); await say('dorn', '폐광에서 울던 녀석이 다 컸구먼.'); await t('저, 저 안 울었다니까요!'); }, { n: '토리', fix: 1, dir: 2, if: () => F('golem') }); m.npc('smith', 2, 3, () => shop('smith', F('ch2') ? ['sw3', 'st3', 'hm2', 'bw2', 'ar3', 'lt3', 'rb3', 'belt', 'lens'] : ['sw3', 'st3', 'hm2', 'ar3', 'lt3', 'rb3', 'belt', 'lens']), { fix: 1 }); } },
  bshop: { n: '벨포트 잡화점', size: room(9, 8), music: 'town', build(m) { inner(m); for (let x = 1; x < 6; x++) m.obj('counter', x, 4); m.obj('shelf', 1, 2); m.obj('shelf', 4, 2); m.obj('barrel', 7, 5); m.npc('merchant', 3, 3, () => shop('merchant', ['herb', 'herb2', 'dew', 'anti', 'feather']), { fix: 1 }); } },
  btav: { n: '갈매기 주점', size: room(11, 9), music: 'town', build(m) {
      inner(m); for (let x = 1; x < 6; x++) m.obj('counter', x, 4); m.obj('shelf', 1, 2); m.obj('shelf', 4, 2); m.obj('table', 7, 5); m.obj('table', 1, 6); m.obj('barrel', 9, 2); m.obj('barrel', 8, 2);
      m.npc('man', 3, 3, talk('갈매기 주점에 온 걸 환영하네! 애들은 우유, 어른은 사과주!'), { fix: 1 }); m.npc('sailor', 7, 4, talk('잿빛 갑옷을 입은 기사를 봤어. 별등 앞에 한참 서 있더니… 울고 있더군. 갑옷이 우는 건 처음 봤지.'), { fix: 1 }); m.npc('miner', 3, 7, talk('폐광의 수정은 두드리면 빛이 나. 옛날엔 세 개를 모두 울려야 깊은 문이 열렸지.'), { fix: 1, dir: 1 });
    } },
  bobs: { n: '왕립 천문대 분관', size: room(11, 9, 'temple'), music: 'town', build(m) {
      inner(m).fill(1, 2, 9, 6, 't'); m.fill(5, 2, 1, 7, 'c'); m.obj('shelf', 1, 2); m.obj('shelf', 8, 2); m.obj('scope', 8, 5, { act: () => narr('망원경으로 하늘을 보았다. 일곱 개의 지킴별 가운데 아직 빛나는 별은 몇 남지 않았다.') }); m.obj('table', 1, 5);
      if (!F('ch2')) m.npc('belkas', 5, 3, async () => { if (F('belkas')) return convo([['belkas', '폐광의 별씨앗을 부탁하네. 찾거든 꼭 내게 먼저 보여 주게나.']]); G.F.belkas = 1; await convo([['sera', '스승님! 벨카스 스승님! 왕도에 계신 줄 알았어요!'], ['belkas', '오오, 세라. 무사했구나. 그리고 자네가… 솔미르의 별지기로군.'], ['belkas', '하르크의 제자라. 그래, 고집스러운 눈매가 꼭 닮았어.'], ['rian', '스승님을 아세요?'], ['belkas', '오랜 벗이었지. 별을 누구보다 사랑하던 사람이었는데… 안타까운 일이야.'], ['belkas', '그런데 자네, 일지의 숫자는 지금 몇인가?'], ['rian', '다섯이요. …왜 다들 숫자부터 물어보죠?'], ['belkas', '하하, 별지기끼리 하는 인사 같은 걸세. 이 렌즈를 가져가게. 폐광에서 도움이 될 게야.'], ['malang', '저 자는 웃는데 눈이 안 웃는다.']]); await getItem('lens'); await convo([['belkas', '별씨앗을 찾거든 꼭 내게 먼저 보여 주게나. 꼭.']]); }, { fix: 1 });
      else m.npc('woman2', 5, 3, talk('벨카스 님은 며칠 전 북쪽으로 떠나셨어요. 짐도 없이, 밤중에요.'), { fix: 1 });
    } },
  canyon: { n: '붉은 협곡', size: [34, 24, 'W', 'canyon'], music: 'field', fx: 'dust', arena: 'canyon', build(m) {
      const c = [[33, 11], [24, 11], [20, 4], [12, 6], [8, 12], [4, 12]]; m.path('s', 3, c); m.fill(2, 9, 6, 6, 's').path('s', 3, [[24, 11], [25, 18], [15, 18]]).path('s', 3, [[8, 12], [10, 18]]).fill(8, 17, 5, 4, 's').fill(18, 3, 6, 5, 's'); m.path('q', 1, c.map(([x, y]) => [x, y + 1]));
      m.warp(33, 11, 1, 3, 'belport', 1, 10, 2); m.obj('cave', 3, 9); m.warp(3, 9, 2, 1, 'mine', 15, 30, 3); m.obj('sign', 6, 9, { act: () => narr('벨포트 제3폐광. 관계자 외 출입 금지.') }); m.lamp(22, 3);
      m.chest('c1', 14, 19, 'lost').chest('c2', 9, 20, 'herb2', 2).chest('c3', 19, 3, 'gold', 180); m.obj('dead', 11, 17); m.obj('dead', 26, 18); m.obj('rockR', 5, 14); m.scatter(['rockR', 'dead'], .05);
      m.mon(28, 12, ['scorp', 'vbat']).mon(22, 6, ['scorp', 'scorp']).mon(15, 6, ['rock', 'scorp']).mon(9, 10, ['rock', 'vbat', 'vbat']).mon(25, 16, ['scorp', 'vbat', 'vbat']).mon(18, 19, ['rock', 'rock']).mon(10, 18, ['scorp', 'scorp', 'vbat']);
    } },
  mine: { n: '벨포트 폐광', size: [32, 32, 'W', 'mine'], music: 'dungeon', tint: CAVE, arena: 'mine', build(m) {
      m.path('m', 2, [[15, 31], [15, 26]]).fill(9, 21, 14, 6, 'm').path('m', 2, [[9, 22], [4, 22]]).fill(2, 19, 5, 6, 'm').path('m', 2, [[22, 22], [27, 22]]).fill(25, 19, 5, 6, 'm').path('m', 2, [[4, 19], [4, 14]]).fill(2, 10, 6, 5, 'm').path('m', 2, [[27, 19], [27, 14]]).fill(24, 10, 6, 5, 'm').path('m', 2, [[15, 21], [15, 12]]).fill(9, 3, 14, 10, 'm');
      m.warp(15, 31, 2, 1, 'canyon', 4, 11, 0); m.lamp(12, 21); m.chest('m1', 28, 11, 'hm2').chest('m2', 25, 11, 'dew', 2).chest('m3', 29, 24, 'ar3').chest('m4', 2, 24, 'gold', 220);
      for (const [x, y] of [[9, 21], [22, 21], [5, 10], [27, 10], [9, 3], [22, 3]]) m.obj('torch', x, y); m.obj('crate', 21, 26); m.obj('barrel', 22, 26); m.obj('barrel', 9, 26);
      const cs = [[3, 20, 'k1'], [28, 20, 'k2'], [7, 11, 'k3']]; let gate = null; const put = ([x, y, k]) => { let r = m.obj(F(k) ? 'crystal' : 'crystalOff', x, y, F(k) ? {} : { act: async () => { G.F[k] = 1; m.rm(r); r = m.obj('crystal', x, y); Snd.fx('light'); const n = cs.filter(c => F(c[2])).length; await narr(`수정을 두드리자 맑은 소리가 울리며 빛이 켜졌다. (${n}/3)`); if (n === 3) { G.F.gate = 1; Snd.fx('quake'); shakeT = .6; if (gate) m.rm(gate); await narr('쿠구궁… 깊은 곳에서 문이 열리는 소리가 들린다.'); } } }); }; cs.forEach(put);
      if (!F('gate')) gate = m.obj('gate', 15, 17, { act: () => narr('무거운 철문이다. 옆에 세 개의 수정 그림이 새겨져 있다.') });
      m.npc('boy', 3, 12, async () => { if (F('tori')) return convo([['boy', '수정은 전부 세 개예요. 저는 여기서 숨어 있을게요!']]); G.F.tori = 1; await convo([['dorn', '토리! 이 녀석, 살아 있었구나!'], ['boy', '도른 아저씨! 훌쩍… 저, 저 안 울었어요!'], ['boy', '잿빛 기사가 깊은 곳에 뭔가를 넣었어요. 그 뒤로 수정들이 막 움직여요. 수정 세 개를 두드려야 문이 열려요.'], ['dorn', '잘했다. 여기서 꼼짝 말고 있어라. 내가 이 망치로 다 부수고 오마.'], ['boy', '이거 광부 아저씨들이 두고 간 거예요!']]); await getItem('herb2', 2); }, { n: '토리', fix: 1, if: () => !F('golem') });
      if (!F('golem')) { m.npc('golem', 15, 6, () => bossGolem(), { fix: 1 }); m.trig(15, 10, 2, 1, () => !F('golem'), bossGolem); }
      m.mon(13, 24, ['crybat', 'rock']).mon(19, 23, ['ghost', 'crybat']).mon(4, 17, ['ghost', 'rock']).mon(27, 17, ['crybat', 'crybat', 'rock']).mon(27, 12, ['ghost', 'ghost', 'crybat']).mon(6, 13, ['rock', 'crybat', 'crybat']).mon(15, 14, ['ghost', 'crybat', 'rock']);
    } },
  // ── 3장 ──
  snow: { n: '하일렌 설원', size: [36, 36, 'n', 'snow'], music: 'snow', fx: 'snow', arena: 'snow', build(m) {
      const c = [[[0, 28], [8, 28], [14, 22], [10, 14], [18, 10], [26, 14], [35, 14]], [[18, 10], [20, 0]], [[14, 22], [25, 26]], [[10, 14], [3, 10]], [[26, 14], [28, 22]]]; for (const p of c) m.path('n', 3, p); for (const p of c.slice(0, 2)) m.path('r', 1, p.map(([x, y]) => [x, y + 1])); m.path('r', 1, [[21, 3], [21, 0]]); m.fill(17, 17, 4, 3, 'i'); m.path('n', 2, [[14, 20], [17, 18]]);
      m.warp(0, 28, 1, 3, 'belport', 32, 10, 1).warp(35, 14, 1, 3, 'hailen', 1, 11, 2).warp(20, 0, 3, 1, 'temple', 14, 32, 3, async () => { if (F('raid')) return true; await narr('북쪽 하늘이 잿빛으로 끓고 있다. 먼저 하일렌의 유라를 만나야 한다.'); return false; });
      m.lamp(21, 11); m.obj('sign', 27, 13, { act: () => narr('동쪽: 하일렌 마을 · 북쪽: 옛 신전 (폐쇄)') }); m.chest('s1', 27, 27, 'feather', 2).chest('s2', 29, 24, 'bw2').chest('s3', 19, 17, 'boots');
      if (F('flq') && !F('fl')) { const r = m.obj('flower', 3, 11, { act: async () => { G.F.fl = 1; M.rm(r); await getItem('snowf'); } }); }
      m.forest(['pineS', 'pineS', 'pineS', 'rockS']);
      m.mon(6, 29, ['icewolf', 'icewolf']).mon(12, 24, ['spirit', 'icewolf']).mon(12, 17, ['icewolf', 'icewolf', 'spirit']).mon(14, 13, ['spirit', 'spirit']).mon(23, 13, ['icewolf', 'spirit', 'icewolf']).mon(22, 25, ['icewolf', 'icewolf', 'icewolf']).mon(28, 19, ['spirit', 'spirit', 'icewolf']).mon(6, 12, ['spirit', 'icewolf']).mon(20, 5, ['ashman', 'spirit', 'icewolf']);
    } },
  hailen: { n: '눈의 마을 하일렌', size: [26, 24, 'n', 'snow'], music: 'snow', fx: 'snow', arena: 'snow', tint: () => F('yura') && !F('raid') ? 'rgba(70,16,20,.4)' : 0, build(m) {
      m.path('r', 2, [[0, 11], [20, 11]]).path('r', 1, [[6, 7], [6, 11]]).path('r', 1, [[14, 7], [14, 11]]).path('r', 1, [[20, 7], [20, 16], [19, 16]]);
      m.house(4, 3, 5, 4, { to: 'hinn', roof: '#4a62a0', snow: 1, sign: 'bed' }).house(11, 3, 6, 4, { to: 'hshop', roof: '#7a4a3a', snow: 1, sign: 'sword' }).house(18, 3, 5, 4, { to: 'yura', roof: '#4d3a86', snow: 1, sign: 'star' }).house(17, 12, 5, 4, { to: 'hhouse', roof: '#3f7a5a', snow: 1 });
      m.lamp(12, 13); m.obj('sign', 3, 10, { act: () => narr('하일렌. 마지막 별지기의 마을.') }); m.obj('well', 7, 14); m.warp(0, 11, 1, 2, 'snow', 34, 15, 1);
      m.npc('snowman', 9, 13, talk('여긴 대륙에서 가장 오래된 별등이 있는 곳이라오. 유라 님이 칠십 년째 지키고 계시다오.'), { wander: 1 }); m.npc('girl', 15, 14, async () => { if (F('amul')) return convo([['girl', '엄마가 벌떡 일어나서 청소를 시작했어! 도망쳐!']]); if (has('snowf')) { G.F.amul = 1; give('snowf', -1); await convo([['girl', '눈물꽃이다! 이걸로 엄마 약을 만들 수 있어!'], ['girl', '고마워요! 이거, 내가 접은 부적이에요. 진짜로 효과 있어요!']]); await getItem('amul'); return; } G.F.flq = 1; await convo([['girl', '엄마가 열이 나요… 설원 서쪽 끝에 피는 눈물꽃이 있으면 약을 만들 수 있는데.']]); });
      if (F('yura') && !F('raid')) { m.npc('ashmage', 14, 11, () => raid(), { fix: 1, dir: 1 }); m.npc('ashman', 13, 11, () => raid(), { fix: 1, dir: 1 }); m.trig(17, 11, 4, 2, () => !F('raid'), raid); m.trig(15, 11, 2, 2, () => !F('raid'), raid); }
      m.border(['pineS', 'pineS', 'rockS'], 2); m.scatter(['pineS', 'rockS'], .05);
    } },
  hinn: { n: '하일렌 여관', size: room(10, 8), music: 'snow', build(m) { inner(m); m.obj('counter', 1, 4); m.obj('counter', 2, 4); m.obj('stove', 4, 2); m.obj('bed', 7, 4); m.obj('bed', 8, 6); m.npc('woman2', 2, 3, () => inn('woman2', 40), { fix: 1 }); } },
  hshop: { n: '하일렌 상점', size: room(10, 8), music: 'snow', build(m) { inner(m); for (let x = 1; x < 8; x++) m.obj('counter', x, 4); m.obj('shelf', 1, 2); m.obj('stove', 6, 2); m.npc('smith', 3, 3, () => shop('smith', ['sw4', 'st4', 'hm3', 'bw3', 'ar4', 'lt4', 'rb4', 'belt', 'lens']), { fix: 1 }); m.npc('merchant', 5, 3, () => shop('merchant', ['herb2', 'dew', 'anti', 'feather']), { fix: 1 }); } },
  hhouse: { n: '눈물꽃을 기다리는 집', size: room(8, 8), music: 'snow', build(m) { inner(m); m.obj('stove', 1, 2); m.obj('bed', 6, 4); m.obj('table', 1, 5); m.npc('woman', 5, 4, async () => convo(F('amul') ? [['woman', '덕분에 다 나았어요. 이제 밀린 청소를 해야죠!']] : [['woman', '콜록… 손님 대접도 못 해서 미안해요.']])); } },
  yura: { n: '유라의 집', size: room(10, 8), music: () => F('yura') ? 'snow' : 'sad', build(m) { inner(m); m.obj('stove', 6, 2); m.obj('shelf', 1, 2); m.obj('table', 1, 5); m.obj('scope', 8, 5); m.obj('rug', 4, 5); m.npc('yura', 5, 3, async () => { if (!F('yura')) return yuraTruth(); if (F('end')) return convo([['yura', '어젯밤엔 푹 잤단다. 칠십 년 만에 처음으로 말이야.']]); return convo([['yura', '재의 신전은 설원 북쪽에 있다. 빛의 힘이 너희를 지켜 줄 게다.']]); }, { fix: 1 }); } },
  temple: { n: '재의 신전', size: [30, 35, 'W', 'temple'], music: 'dungeon', tint: CAVE, fx: 'ash', arena: 'temple', build(m) {
      m.path('t', 2, [[14, 34], [14, 28]]).fill(8, 22, 14, 7, 't').path('t', 2, [[14, 22], [14, 17]]).fill(10, 13, 10, 5, 't').path('t', 2, [[10, 14], [5, 14]]).fill(2, 12, 5, 6, 't').path('t', 2, [[19, 14], [24, 14]]).fill(23, 12, 5, 6, 't').path('t', 2, [[14, 13], [14, 10]]).fill(8, 3, 14, 8, 't').fill(14, 2, 2, 33, 'c'); m.fill(14, 1, 2, 1, 'c');
      m.warp(14, 34, 2, 1, 'snow', 21, 2, 0); m.lamp(12, 13); m.chest('p1', 3, 12, 'ar5').chest('p2', 26, 12, 'feather', 2).chest('p3', 24, 12, 'herb2', 4).chest('p4', 5, 12, 'dew', 4).chest('p5', 2, 17, 'rb5').chest('p6', 27, 17, 'lt5');
      for (const [x, y] of [[10, 17], [19, 17], [8, 10], [21, 10], [8, 4], [21, 4]]) m.obj('pillar', x, y);
      m.obj('sign', 16, 27, { act: () => narr('「별은 동쪽에서 떠올라 남쪽을 지나 서쪽으로 진다. 북쪽 별은 마지막까지 남는다.」') });
      const ord = ['e', 's', 'w', 'n'], pos = { n: [12, 23], e: [20, 25], s: [12, 28], w: [9, 25] }, r = {}; let k = 0, gate = null; const lit = q => { m.rm(r[q]); r[q] = m.obj('torch', ...pos[q]); }, un = q => { if (r[q]) m.rm(r[q]); r[q] = m.obj('torchOff', ...pos[q], { act: async () => { lit(q); Snd.fx('fire'); if (ord[k] === q) { k++; if (k === 4) { G.F.pgate = 1; Snd.fx('quake'); shakeT = .6; m.rm(gate); await narr('네 개의 화로가 타오르자 북쪽 문이 천천히 열렸다.'); } } else { await narr('화로의 불이 모두 꺼졌다. 순서가 있는 것 같다. 근처의 비석을 읽어 보자.'); k = 0; ord.forEach(un); } } }); };
      if (F('pgate')) for (const q of ord) m.obj('torch', ...pos[q]); else { ord.forEach(un); gate = m.obj('gate', 14, 20, { act: () => narr('문은 굳게 닫혀 있다. 방 안의 화로 네 개가 차갑게 식어 있다.') }); }
      if (!F('hark')) { m.npc('hark', 14, 5, () => bossHark(), { fix: 1 }); m.trig(14, 8, 2, 1, () => !F('hark'), bossHark); } m.warp(14, 1, 2, 1, 'altar', 8, 16, 3);
      m.mon(11, 26, ['ashman', 'ashmage']).mon(18, 24, ['ashghost', 'ashwolf']).mon(5, 15, ['ashman', 'ashman', 'ashmage']).mon(25, 15, ['ashwolf', 'ashwolf', 'ashghost']).mon(17, 15, ['ashman', 'ashghost', 'ashwolf']).mon(15, 11, ['ashmage', 'ashman', 'ashghost']);
    } },
  altar: { n: '별이 진 제단', size: [18, 19, 'W', 'altar'], music: () => F('end') ? 'ending' : 'boss', tint: 'rgba(30,6,14,.45)', fx: 'ash', arena: 'altar', build(m) {
      m.path('t', 2, [[8, 18], [8, 14]]).fill(2, 3, 14, 12, 't').fill(8, 3, 2, 16, 'c'); for (const [x, y] of [[4, 5], [13, 5], [4, 10], [13, 10]]) m.obj('pillar', x, y); m.fill(2, 3, 2, 2, 'k').fill(14, 3, 2, 2, 'k'); for (const [x, y] of [[6, 3], [11, 3]]) m.obj('torch', x, y);
      m.warp(8, 18, 2, 1, 'temple', 14, 2, 0); m.obj(F('end') ? 'lamp' : 'lampOff', 8, 4, { act: () => narr(F('end') ? '일곱 번째 별등이 조용히 타오른다. 스승의 온기가 느껴진다.' : '차갑게 식은 일곱 번째 별등이다.') }); if (!F('end')) { m.npc('belkas', 8, 6, () => finale(), { fix: 1 }); m.trig(8, 9, 2, 1, () => !F('end'), finale); }
    } }
};

// ── 장면 ──
async function ch1Start() {
  await convo([['elder', '왔는가, 리안. 별등 속 별씨앗이 사라졌네. 하늘을 보게. 솔미르의 별이 잿빛이야.'], ['rian', '도둑이에요. 누가 제 방에도 들어왔어요. 담요까지 덮어 주고 갔다고요.'], ['elder', '담요를 덮어 주는 도둑이라… 그보다, 이걸 좀 보게. 별등 옆에 있던 자네 일지일세.']]);
  await logPage('오늘 밤, 이 불을 끈다. 용서하지 마라.', 7);
  await convo([['em', P], ['rian', '…이거, 제 글씨예요.'], ['elder', '그래. 자네 글씨지. 마을 사람들도 다 봤네.'], ['rian', '저는 이런 걸 쓴 적이 없어요! …없을 거예요. 아마도.'], ['elder', '사람들이 수군거리고 있네. 십 년을 못 자면 사람이 이상해진다고 말이야.']]);
  const r = await ask('rian', '(뭐라고 대답할까?)', ['제가 한 게 아니에요', '제가 했을지도 몰라요', '숫자는 뭐죠?']);
  if (r === 1) await say('elder', '그렇게 순순히 인정하면 내가 뭐가 되나. 조금은 우겨 보게.'); else if (r === 2) await say('elder', '…숫자? 쪽수 아닌가. 신경 쓰지 말게.'); else await say('elder', '나도 믿고 싶네. 그러니 증거를 가져오게.');
  await convo([['rian', '(구석에 빨간 숫자 「7」. 어제는 「8」이었는데. 쪽수가 왜 거꾸로 가지?)'], ['rian', '그런데 촌장님, 여기 한 장이 찢겨 있어요.'], ['elder', '……쥐가 먹었나 보군.'], ['rian', '쥐가 이렇게 반듯하게요?'], ['elder', '깔끔한 쥐인가 보지! 자, 발자국은 남쪽 숲으로 이어져 있네. 이걸 받게. 하르크가 쓰던 검일세.']]);
  G.party[0].eq.w = 'sw1'; Snd.fx('chest'); await notice('「낡은 검」을 손에 쥐었다!'); G.F.start = 1; await getItem('herb', 2); await say('elder', '진짜 범인을 찾아 오게. 자네가 범인이 아니라면 말일세. …서쪽 약초꾼에게도 들러 보고.');
}
async function meetSera() {
  const s = npc('sera'); await convo([['sera', '오, 오지 마! 난 맛없어! 맨날 책만 봐서 살도 퍽퍽하다고!'], ['em', P], ['malang0', '걱정 마라. 짐은 가리지 않고 먹는다!'], ['sera', '거기 검 든 사람! 구경만 하지 말고 좀 도와줘요! 관람료 받기 전에!']]);
  G.party.push(newHero('sera', Math.max(2, avgLv()), { w: 'st1', a: 'ar1' })); trail.push({ x: P.x, y: P.y, fx: P.x, fy: P.y, dir: 0 }); M.npcs = M.npcs.filter(n => n.s !== 'slime' && n !== s);
  const r = await battle(['slime', 'slime', 'slime'], 'grass', { boss: 0, intro: () => notice('파란 칸을 누르면 이동하고, 적을 누르면 다가가서 공격합니다. 적의 등 뒤를 노리면 더 큰 피해를 줍니다!') }); if (r === 'run') { G.party.pop(); trail.pop(); loadMap('forest', 9, 10, 3); return; }
  G.F.sera = 1; if (!FAST) petHome(); await convo([['sera', '휴… 살았다. 저는 세라, 왕립 천문대의 견습 천문술사예요. 별이 꺼지는 걸 보고 달려왔어요.'], ['rian', '리안. 솔미르의 별지기야. 지금은… 용의자고.'], ['sera', '별지기! 그럼 혹시 일지 있죠? 숫자는 지금 몇이에요?'], ['rian', '일곱. …그런데 일지에 숫자가 있는 건 어떻게 알아?'], ['sera', '네? 아, 책에는 원래 다 쪽수가 있잖아요! 하하! 하하하!'], ['malang0', '하하하!'], ['em', P], ['rian', '…방금 누가 같이 웃었는데.']]);
  await convo([['malang0', '멈춰라! 짐은 진 것이 아니다. 져 준 것이다.'], ['rian', '이슬방울이 말을 하네.'], ['malang0', '무엄하다! 짐은 위대한 용왕 드라그노스 13세다. 저주에 걸려 잠시 이런 모습일 뿐이야.'], ['sera', '아무리 봐도 이슬방울인데요.'], ['malang0', '잠시라고 하였다!'], ['malang0', '너희를 짐의 신하로 삼으마. 첫 번째 명령이다. …데려가 다오. 여기 밤에 춥다.']]);
  const q = await ask('malang0', '대답하라, 신하여!', ['그래, 같이 가자', '못 본 척한다', '한 대 더 때린다']);
  await convo(q === 1 ? [['malang0', '못 본 척하는 것을 못 본 척하고 따라가겠다.']] : q === 2 ? [['malang0', '아야! …좋다. 짐을 때릴 만한 힘이 있구나. 합격이다.']] : [['malang0', '훌륭한 신하로다. 벌써 마음에 든다.']]);
  await convo([['sera', '말랑말랑하네요. 부르기 힘드니까 말랑이라고 해요.'], ['malang', '말랑이라니! 용왕에게 말랑이라니!'], ['malang', '…한 번만 더 불러 보아라.'], ['sera', '말랑이.'], ['malang', '흠. …무엄하지만, 허락한다.']]);
  Snd.fx('level'); await notice('세라가 동료가 되었다!', 'sera'); await notice('말랑이가 멋대로 따라온다. 전투에는 도움이 되지 않는다.', 'malang'); await say('sera', '도둑들은 빛나는 씨앗을 들고 동쪽 망루로 갔어요. 가요, 용의자 씨!');
}
async function bossBardo() {
  await convo([['bardo', '어이쿠, 손님이네. 꼬맹이 둘에 이슬방울 하나?'], ['malang', '하나가 아니라 한 분이다!'], ['rian', '별씨앗을 돌려줘. 그리고 말해 줘. 별등을 끈 사람, 혹시 나처럼 생겼어?'], ['bardo', '…뭐? 네가 껐는지를 왜 나한테 물어봐?'], ['sera', '사정이 좀 복잡해요.'], ['bardo', '난 복잡한 거 싫어! 얘들아, 손님들 쫓아내라!']]);
  await battle(['bardo', 'bandit', 'archer'], 'tower', { boss: 1 }); G.F.bardo = 1; const n = npc('bardo'); await convo([['bardo', '으윽… 알았어, 가져가! 어차피 저거 때문에 잠을 못 자. 너무 밝아서!'], ['rian', '누가 시켰어?'], ['bardo', '잿빛 갑옷을 입은 기사야. 원래는 자기가 끄겠다고 언덕까지 올라갔어. 책에 뭘 적기까지 하고.'], ['bardo', '그런데 등불 앞에서 손을 벌벌 떨더라고. 한참 그러더니 금화 백 닢을 주면서 나더러 끄래.'], ['sera', '책에 적었다고요? 그럼 그 글씨는…!'], ['rian', '내 글씨였어. 어떻게 기사가 내 글씨를 써?'], ['bardo', '그건 모르겠고, 제일 이상한 건 따로 있어. 돌아가는 길에 자는 꼬마를 보더니, 자기 담요를 덮어 주더라.'], ['bardo', '세상에, 도둑질하러 와서 이불 덮어 주고 가는 놈은 내 평생 처음 봤다!'], ['em', P], ['bardo', '난 이제 착하게 살 거야. 장사나 할래. 진짜로!']]); Snd.fx('step'); await anim(500, p => { n.a = 1 - p; }); M.npcs.splice(M.npcs.indexOf(n), 1); await getItem('seed'); await convo([['malang', '봤느냐? 짐의 눈빛에 겁먹고 도망쳤다.'], ['sera', '말랑이는 아까 통 뒤에 숨어 있었잖아요.'], ['malang', '매복이었다.'], ['rian', '일단 별등부터 켜자. 다들 기다릴 거야.']]);
  if (await ask('sera', '바로 마을로 돌아갈까요?', ['돌아가자', '조금 더 둘러보자']) === 0) await goMap('solmir', 12, 9, 3);
}
async function ch1End(L) {
  await narr('리안은 별씨앗을 별등에 가만히 올려놓았다.'); give('seed', -1); await lampOn(L); G.F.ch1 = 1; Snd.play('village'); healAll();
  await convo([['elder', '오오… 별이, 별이 돌아왔다!'], ['marta', '거 봐라! 내가 뭐랬어, 우리 리안은 아니랬지!'], ['malang', '모두 짐의 공이다. 절은 한 줄로 서서 하도록.'], ['rian', '다행이다… 그런데 왜 이렇게 졸리지. 눈이…'], ['', '펼쳐 둔 일지에서 사각, 하고 소리가 났다. 아무도 펜을 들고 있지 않았다.']]);
  await logPage('불을 켰다.', 5, 7); await convo([['rian', '……7이었는데. 방금까지 분명히 7이었어.'], ['sera', '다섯…'], ['elder', '리, 리안! 벨포트의 별도 꺼졌다고 하네. 어서 가 봐야 하지 않겠나? 자, 노잣돈일세! 어서!'], ['malang', '저 노인은 거짓말을 못하는구나.']]); await getGold(150);
  if (!FAST) { await fade(1, 700); await narr('그날 밤. 모두가 잠든 뒤, 세라가 종이로 새를 접었다.'); await logPage('스승님. 말씀하신 별지기를 찾았습니다. 숫자는 오늘 7에서 5로 줄었어요. 이 숫자가 무엇인지, 언제 알려 주실 건가요?', null, null, '세라의 편지'); await convo([['malang', '무엇을 하느냐.'], ['sera', '꺅! 이, 일기예요!'], ['malang', '일기에 날개가 달려 있구나.'], ['sera', '…리안한테는 비밀로 해 줄래요? 빵 줄게요.'], ['malang', '짐은 뇌물 따위에 넘어가지 않는다.'], ['malang', '…두 개.']]); fadeA = 0; }
  await chapterCard('CHAPTER 1 CLEAR', '이불 덮어 주는 도둑'); save('a');
}
async function chapterCard(a, b) { if (FAST) return; await fade(1, 500); const t0 = now; const f = fadeA; fadeA = 0; await panel(() => { drawSky(2); txt(a, W / 2, H * .6, '#cfe0ff', { al: 'center' }); txt(b, W / 2, H * .6 + 18, '#ffe08a', { al: 'center', f: FT }); }); fadeA = f; await fade(0, 500); }
async function stolenPurse() {
  G.F.purse = 1; await convo([['em', P], ['pio', '앗, 미안! 급해서!']]); Snd.fx('coin'); const q = Math.floor(G.gold / 3); G.gold -= q; G.F.stolen = q; await convo([['sera', '노란 머리에 주황 두건… 엄청 빠르네요. 다친 데는 없어요?'], ['rian', '응, 괜찮… 잠깐. 주머니가 가벼워졌어.'], ['sera', '소매치기잖아요!!'], ['malang', '짐은 다 보고 있었다.'], ['rian', '그럼 말을 해 줬어야지!'], ['malang', '솜씨가 훌륭하여 방해할 수 없었다.']]); await notice(`${q} G를 도둑맞았다!`); await say('rian', '…일단 대장간부터 가 보자. 이 검을 만든 사람이 있을 거야.');
}
async function meetDorn() {
  await convo([['dorn', '비켜라. 폐광에 가야 한다. 견습 녀석이 심부름을 가서 사흘째 안 온다. 내가 보냈으니 내가 데려와야지.'], ['rian', '저희도 같이 갈게요. 꺼진 별등의 씨앗이 거기 있을지도 몰라요.'], ['dorn', '…그 검. 내가 처음 벼린 거다. 못나서 이름도 못 새겼는데 하르크 녀석이 굳이 그걸 골라 갔지.'], ['rian', '스승님을 아세요?'], ['dorn', '알다마다. 글씨를 예쁘게 써서 우리 가게 간판도 그 녀석이 썼다. 저기 봐라.'], ['em', P], ['rian', '…저 간판. 제 글씨예요.'], ['dorn', '무슨 소리냐. 삼십 년 된 간판이다. 너는 태어나지도 않았어.'], ['malang', '간판이 너를 따라 썼나 보구나.'], ['rian', '아니야. 나는 스승님 글씨를 따라 쓰면서 글을 배웠어. 그러니까… 거꾸로야. 내 글씨가 스승님 글씨인 거야.'], ['sera', '그럼 일지에 글을 남긴 기사는…'], ['dorn', '하르크는 십 년 전에 죽었다. 솔미르에 무덤도 있지 않느냐.'], ['rian', '빈 무덤이에요.'], ['dorn', '…가자. 가면서 듣자. 나는 도른. 이 망치로 못 부수는 건 없다.'], ['malang', '짐은 부수지 마라.'], ['dorn', '이건 뭐냐. 도시락이냐?']]); M.npcs = M.npcs.filter(n => n.s !== 'dorn'); G.F.dorn = 1; await join('dorn', 7, { w: 'hm1', a: 'ar2' }); trail.push({ x: P.x, y: P.y, fx: P.x, fy: P.y, dir: 0 }); await say('dorn', '협곡은 마을 서쪽이다. 장비는 내 가게에서 챙기고. 동료라고 깎아 주지는 않는다.');
}
async function bossGolem() {
  await convo([['sera', '저 수정… 한가운데 별씨앗이 박혀 있어요!'], ['dorn', '우는 것처럼 들리는데.'], ['malang', '짐이다. 짐이 우는 것이다. 무섭다.'], ['rian', '저 골렘도 울고 있어. 꺼내 주자!']]); await battle(['golem', 'crybat', 'crybat'], 'mine', { boss: 1 }); G.F.golem = 1; M.npcs = M.npcs.filter(n => n.s !== 'golem'); Snd.play('sad'); await getItem('seed');
  M.npc('hark', 15, 4, () => { }, { fix: 1 }); const h = npc('hark'); if (!FAST) { h.a = 0; await anim(600, p => { h.a = p; }); } await convo([['em', P], ['hark', '…숫자가 몇이냐.'], ['rian', '뭐?'], ['hark', '일지의 숫자 말이다. 몇이 남았느냐!'], ['rian', '…다섯.'], ['hark', '벌써… 불을 켰구나. 켜지 말라고 그렇게 막았는데.'], ['dorn', '저 자세… 왼발을 반걸음 뒤로 빼는 버릇. 설마.'], ['rian', '담요를 덮어 준 것도 당신이죠? …스승님?'], ['hark', '……'], ['hark', '그 별씨앗을 켜지 마라. 더는 하나도 켜지 마. 부탁이다.']]);
  Snd.fx('dark'); shakeT = 1; await say('hark', '…다음에 만나면, 베어서라도 말리겠다.'); await anim(500, p => { h.a = 1 - p; }); M.npcs.splice(M.npcs.indexOf(h), 1); Snd.fx('quake'); shakeT = 1.2; await convo([['dorn', '무너진다! 뛰어!'], ['malang', '짐은 다리가 없다!'], ['pio', '이쪽이야, 이쪽! 멍하니 서 있지 말고!']]);
  await fade(1, 400); loadMap('canyon', 5, 12, 0); G.party.forEach(() => { }); M.npc('pio', 5, 14, () => { }, { fix: 1, dir: 3 }); await fade(0, 500); await convo([['sera', '헉, 헉… 어? 너, 그 소매치기!'], ['pio', '생명의 은인한테 너무하네. 자, 주머니 돌려줄게.']]); await getGold(G.F.stolen || 0); await convo([['rian', '…다 돌려줬네? 한 푼도 안 빠졌어.'], ['pio', '생각보다 너무 적어서 미안해지더라고. 나는 피오. 실은 그 기사 뒤를 밟고 있었어. 품에서 이걸 슬쩍했지!']]); await getItem('map'); await convo([['pio', '북쪽 끝에 「재의 신전」이라고 적혀 있어. 그리고 이 지도, 그 기사 글씨가 아니야. 훨씬 잘난 척하는 글씨지.'], ['sera', '……'], ['rian', '세라? 왜 그래?'], ['sera', '아, 아니에요. 처음 보는 글씨네요.'], ['pio', '흐응. 그래? …아무튼 그 기사가 우리 고아원 별등도 껐어. 동생 스물세 명이 밤마다 울어. 그러니까 나도 끼워 줘.'], ['rian', '좋아. 대신 우리 주머니는 건드리지 마.'], ['pio', '노력은 해 볼게!'], ['malang', '짐의 왕관도 건드리지 마라.'], ['pio', '이거? 단추잖아.'], ['malang', '돌려다오!!']]);
  G.F.pio = 1; M.npcs = M.npcs.filter(n => n.s !== 'pio'); await join('pio', 11, { w: 'bw1', a: 'ar2' }); trail = G.party.slice(1).map(() => ({ x: P.x, y: P.y, fx: P.x, fy: P.y, dir: 0 })); await say('dorn', '토리와 광부들도 무사히 빠져나왔다는군. 벨포트로 돌아가자. …별등을 켤지 말지는 가서 정하고.'); if (await ask('dorn', '바로 벨포트로 갈까?', ['돌아가자', '걸어가자']) === 0) await goMap('belport', 18, 15, 2);
}
async function ch2End(L) {
  await convo([['rian', '스승님은 켜지 말라고 했어. 그런데 이걸 안 켜면…'], ['pio', '우리 동생들이 오늘 밤도 못 자.']]);
  while (!FAST && await ask('rian', '(별씨앗을 올려놓을까?)', ['불을 켠다', '조금 더 생각한다']) !== 0) await convo(pick([[['dorn', '이유도 말하지 않고 하지 말라는 놈은 믿지 마라. 그게 하르크라도.']], [['malang', '짐이 대신 켜 주마. …손이 없구나.']], [['sera', '리안… 저, 할 말이… 아니에요. 아무것도.']]]));
  await narr('리안은 별씨앗을 벨포트의 별등에 올려놓았다.'); give('seed', -1); await lampOn(L); G.F.ch2 = 1; Snd.play('town'); healAll();
  await convo([['pio', '우아… 바다가 전부 반짝거려. 고아원에서 애들 소리 지르는 거 들려?'], ['rian', '다행… 이…'], ['', '털썩. 리안이 선 채로 잠들었다.'], ['dorn', '리안? 리안!']]); await logPage('불을 켰다.', 3, 5);
  await convo([['malang', '일어나라, 신하여! 이틀이나 자는 신하가 어디 있느냐!'], ['rian', '…이틀? 나 이틀이나 잤어?'], ['dorn', '숨소리가 너무 조용해서 거울을 대 봤다. 이건 졸린 게 아니야.'], ['rian', '숫자가 줄어들 때마다 이래. 이게 대체 뭘 세고 있는 거지?'], ['dorn', '북쪽 하일렌에 유라라는 별지기가 있다. 제일 오래 산 별지기지. 그 사람이라면 알 거다.'], ['sera', '…별등이 속삭여요. 솔미르의 불빛이 바로 곁에 있는 것 같아요. 두 별등이 다시 이어졌어요.']]); await notice('별등에서 별등으로 이동할 수 있게 되었다! 별등을 조사하면 다녀온 별등으로 갈 수 있다.');
  if (!FAST) { await fade(1, 700); await narr('그날 밤. 지붕 위에서 종이 새 한 마리가 날아올랐다.'); await logPage('스승님. 숫자는 이제 3입니다. 리안이 자꾸 쓰러져요. 이건 정말 관측 기록이 맞나요? 제발 답장해 주세요.', null, null, '세라의 편지'); await convo([['pio', '…세라. 밤마다 어디에 편지를 보내는 거야?'], ['malang', '말하지 마라, 세라. 짐도 빵을 받은 몸이다.'], ['pio', '너는 또 뭘 받은 거야.']]); fadeA = 0; }
  await chapterCard('CHAPTER 2 CLEAR', '간판과 글씨'); save('a');
}
async function yuraTruth() {
  await convo([['yura', '어서 오렴, 하르크의 제자야. 거기 용왕님도 앉으시고.'], ['malang', '드디어 알아보는 자가 있구나!'], ['rian', '유라 님… 저랑 나이가 비슷해 보이시는데요?'], ['yura', '올해로 아흔둘이란다. 별등을 지키면 겉은 늙지 않거든. 부러워할 건 없다. 이유를 들으면.'], ['rian', '이 숫자에 대해 여쭤보러 왔어요.'], ['yura', '……셋. 가엾어라. 벌써 셋이구나.'], ['yura', '별등은 별지기의 시간을 태워서 켜진단다. 그 숫자는 쪽수가 아니야.']]); await logPage('남은 밤', 3);
  await convo([['yura', '네게 남은 밤이란다.'], ['em', P], ['pio', '…잠깐만. 그럼 불을 켤 때마다 줄어든 게…'], ['dorn', '우리가 옆에서 박수를 쳤단 말이냐. 저 녀석이 닳는 줄도 모르고.'], ['rian', '스승님은… 알고 계셨구나. 그래서 별을 끄고 다닌 거야. 켤 등불이 없으면 나는 안 닳으니까.'], ['yura', '십 년 전, 하르크가 찾아와 묻더구나. 아이를 살릴 방법이 없느냐고. 나는 없다고 했다. 그런데 누군가는 있다고 했나 보구나.'], ['yura', '솔미르 촌장에게도 편지를 보냈는데, 끝내 답이 없었지.'], ['rian', '촌장님한테… 편지를요?'], ['pio', '그보다, 세라. 네가 말할래, 내가 말할까?'], ['sera', '……']]);
  await convo([['sera', '저는… 우연히 만난 게 아니에요. 스승님이 별지기를 찾아서 숫자를 적어 보내라고 하셨어요.'], ['sera', '무슨 숫자인지는 몰랐어요! 묻기만 하고, 답을 못 들었는데도… 계속 보냈어요. 지도 글씨도 알아봤어요. 벨카스 스승님 글씨예요.'], ['rian', '…처음 만났을 때 숫자부터 물었지.'], ['sera', '네.'], ['malang', '짐도 알고 있었다. 빵 두 개에 입을 다물었다. …맛있지도 않았다.']]);
  const r = await ask('rian', '(세라에게 뭐라고 할까?)', ['왜 말 안 했어', '몰랐잖아', '(아무 말도 하지 않는다)']);
  await convo(r === 0 ? [['sera', '말하면… 같이 못 다닐 것 같아서요. 비겁했어요.']] : r === 1 ? [['sera', '몰랐다는 말은 핑계예요. 이상하다는 건 알았으니까요.']] : [['sera', '…화내도 돼요. 화내 줘요.']]);
  await convo([['yura', '벨카스가 하르크를 속였구나. 별이 모두 꺼지면 이 아이는 산다. 하지만 땅속의 왕이 깨어나지.'], ['guard', '유라 님! 재의 병사들이 몰려옵니다! 곧장 별등으로 가고 있어요!'], ['pio', '곧장? 우리가 여기 있는 걸 어떻게 알고?'], ['sera', '……제가, 어젯밤에 보냈어요. 「하일렌에 도착했습니다」라고.']]); G.F.yura = 1; save('a');
}
async function raid() {
  if (F('raid')) return; await convo([['ashmage', '별등을 꺼라! 왕께서 깨어나실 때가 되었다!'], ['ashman', '저, 사제님. 저 오늘 첫 출근인데요. 끄는 법을 아직 못 배웠습니다.'], ['ashmage', '후 불면 되잖아!'], ['ashman', '투구를 써서 입김이 안 나갑니다.'], ['dorn', '…싸워도 되나? 좀 미안한데.'], ['sera', '제가 부른 거예요. 제가 막을게요!']]); await battle(['ashmage', 'ashman', 'ashman', 'ashwolf'], 'snow', { boss: 1, lvl: 17 }); G.F.raid = 1; M.npcs = M.npcs.filter(n => n.s !== 'ashmage' && n.s !== 'ashman');
  await convo([['pio', '안 돼, 불이 꺼지려고 해! 바람 앞의 촛불이야!'], ['rian', '비켜 봐.'], ['sera', '안 돼요! 리안, 하지 마요! 제발!'], ['', '리안은 웃고, 꺼져 가는 등불에 손을 얹었다.']]); Snd.fx('lamp'); await logPage('불을 켰다.', 2, 3);
  await convo([['pio', '이 바보야! 왜 웃어, 왜!'], ['rian', '손이 따뜻해서. …그리고 세라가 울면 내가 나쁜 사람 같잖아.'], ['sera', '저는… 여기 남을게요. 같이 갈 자격이 없어요.'], ['pio', '웃기네. 도망가게 둘 줄 알아? 네 스승님한테 가서 따져야지. 네 입으로.'], ['malang', '빵값을 돌려주러 가자, 세라. 짐과 함께.'], ['sera', '…네. 가요. 가서 따질래요.'], ['rian', '설원 북쪽, 재의 신전. 스승님도 거기 있어. 두 밤이면 충분해.']]); save('a');
}
async function bossHark() {
  await convo([['hark', '…몇이냐.'], ['rian', '둘이요.'], ['hark', '둘. …삼천육백에서, 둘.'], ['rian', '왜 말 안 했어요? 십 년 동안 매일 줄어드는 걸 알면서, 왜 아무 말도 안 하고 갔어요!'], ['hark', '말하면 너는 웃으면서 계속 켤 테니까.'], ['pio', '…정확하네.'], ['hark', '남은 별만 끄면 너는 산다. 벨카스가 약속했다.'], ['sera', '그건 거짓말이에요! 별이 다 꺼지면 재의 왕이 깨어나요. 저도 속았어요. 저도 똑같이 편지를 보냈어요!'], ['hark', '…세상이 어두워져도, 너 하나는 살겠지. 나는 그거면 된다.'], ['rian', '저는 안 돼요.'], ['hark', '그럼 베어서라도 재우겠다. 덤벼라, 리안!'], ['malang', '짐은 뒤에서 응원하겠다!']]);
  await battle(['hark', 'ashghost', 'ashghost'], 'temple', { boss: 1 }); G.F.hark = 1; const n = npc('hark'); n.s = 'harkf'; Snd.play('sad'); await convo([['harkf', '…왼발은 반걸음 뒤로. 잊지 않았구나.'], ['rian', '매일 연습했어요. 스승님이 돌아오시면 보여 드리려고요.'], ['rian', '그리고 이거. 돌려드릴게요.'], ['harkf', '……그 담요를, 여기까지 들고 왔느냐.'], ['rian', '그날 밤 추웠잖아요. 스승님은 뭐 덮고 가셨어요?'], ['harkf', '……'], ['malang', '갑옷 안에서 물 새는 소리가 난다. 고장 났느냐?'], ['dorn', '조용히 해라, 도시락.'], ['harkf', '벨카스는 제단에 있다. 내 검을 가져가거라. 이제 네 것이다.']]); await getItem('sw5'); await convo([['harkf', '나는 숨을 고르고 뒤따라가마. 리안. 거기서는… 불을 켜지 마라. 하나는 남겨 둬라.'], ['sera', '별등 앞에서 쉬고 가요. 쉬는 건 숫자가 안 줄어요. 확인했어요.']]); n.x = n.px = 11; n.y = n.py = 5; n.talk = () => convo([['harkf', '앞만 보고 가거라. 등은 내가 지키마.']]); save('a');
}
async function finale() {
  await convo([['belkas', '왔구나, 세라. 편지는 잘 받았다. 글씨가 많이 늘었더구나.'], ['sera', '스승님. 저 따지러 왔어요. 그 숫자, 사람 목숨인 거 알고 계셨죠?'], ['belkas', '물론이지. 그 아이의 숫자가 0이 되는 날을 정확히 알아야 했거든.'], ['rian', '0이 되면 어떻게 되는데?'], ['belkas', '죽는 줄 알았느냐? 하하. 죽는 거라면 차라리 다행이지.'], ['belkas', '저 아래 계신 왕을 보면 알게 될 게다. 나는 그분을 받아들여 영원히 별을 볼 것이다.'], ['pio', '별을 다 꺼 놓고 뭘 보게?'], ['belkas', '……'], ['malang', '이 자, 거기까지는 생각을 안 했구나.'], ['belkas', '시, 시끄럽다! 이슬방울 주제에!']]);
  await battle(['belkas', 'ashmage', 'ashman'], 'altar', { boss: 1 }); healAll(); Snd.play(''); await convo([['belkas', '하, 하하… 늦었다. 왕이시여, 이 몸을…!'], ['sera', '스승님!!']]); Snd.fx('dark'); shakeT = 1.6; const n = npc('belkas'); fadeC = '#3a0a10'; await fade(.8, 600); n.s = 'king'; await fade(0, 600); fadeC = '#0a0612'; Snd.play('boss'); await convo([['king', '……별이…… 보이지 않는구나……'], ['king', '……거기…… 등불을 든 아이야……'], ['king', '……너는…… 몇 밤…… 남았느냐……'], ['em', P], ['rian', '…그걸 네가 어떻게 알아?'], ['king', '……나는…… 다…… 썼다……'], ['malang', '지, 짐은 급한 일이 생각났다.'], ['dorn', '나도 생각났다. 저놈을 때리는 일이다.'], ['harkf', '리안! 듣지 마라. 내게 남은 별빛을 너희에게 주마!']]); Snd.fx('heal'); await notice('하르크의 별빛이 모두를 감싼다. HP와 MP가 가득 찼다!'); healAll();
  await battle(['king'], 'altar', { boss: 1 }); G.F.end = 1; M.npcs = M.npcs.filter(q => q !== n); healAll(); await ending();
}
async function ending() {
  Snd.play('sad'); M.npc('harkf', 7, 6, () => { }, { fix: 1, dir: 2 }); await convo([['king', '……아직도…… 누가…… 불을 켜고 있느냐……'], ['king', '……이제…… 자도…… 되느냐……'], ['rian', '…저 말. 내가 매일 밤 속으로 하던 말이야.'], ['sera', '왕이 다시 잠들어요! 별씨앗들이 제 별로 날아가고 있어요!'], ['pio', '우리 고아원 별도 켜졌어! 저기 봐, 저기!'], ['sera', '하지만 이 일곱 번째 등은… 누군가 직접 켜야 해요.'], ['rian', '두 밤 남았으니까, 내가…'], ['harkf', '하나만 써라. 나머지는 내가 채우마. 별을 그렇게 껐으니 하나쯤은 켜고 가야지.'], ['rian', '안 돼요! 이제 겨우 만났는데!'], ['harkf', '리안. 우리 둘 다 바보였다. 말도 안 하고 혼자 하려고 했지. 한 사람이 평생을 태우는 등불은 여기서 끝내자.'], ['harkf', '모두가 하룻밤씩 나누어 밝히는 거다. 하룻밤쯤은 하품 한 번이면 돌아온다.'], ['malang', '짐도 하룻밤 하겠다. …반나절만.'], ['harkf', '하하. 남은 한 밤은 네가 정말 쓰고 싶은 날에 써라. 그리고 이제 밤에는 자도 된다.'], ['rian', '…네. 스승님. 왼발은 반걸음 뒤로, 등불은 두 손으로.'], ['harkf', '담요는, 이번엔 내가 가져가마. 춥거든.']]);
  const h = npc('harkf'), L = M.objs.find(o => o.o === 'lampOff'); if (h) await anim(1800, p => { h.a = 1 - p; }); M.npcs = M.npcs.filter(q => q !== h); if (L) await lampOn(L); await logPage('둘이서 불을 켰다.', 1, 2); save('a'); if (FAST) return;
  await fade(1, 1200); fadeA = 0; Snd.play('ending');
  const ps = ['그날 밤, 일곱 개의 별이 모두 하늘에 떴다.', '사람들은 돌아가며 하룻밤씩 등불을 지켰다. 빵집 주인도, 어부도, 글을 막 뗀 아이도.', '첫 출근 날 직장을 잃은 재의 병사는 하일렌에서 눈을 치우는 일을 얻었다. 투구는 아직 못 벗었다.', '말랑이는 순번표 맨 앞에 제 이름을 열세 글자로 적었다가, 자리가 모자라 지웠다.', '그리고 솔미르의 별지기는, 십 년 만에 처음으로 밤에 잤다.'];
  for (const [i, s] of ps.entries()) await panel(() => { drawSky(7, 1); wrap(s, W - 50).forEach((l, q) => txt(l, W / 2, H * .6 + q * 17, '#fdf6e3', { al: 'center' })); txt('▼', W / 2, H - 22, '#ffd75a', { al: 'center', f: F9 }); });
  await panel(() => { drawSky(7, 1); txt('CHAPTER 3 CLEAR', W / 2, H * .6, '#cfe0ff', { al: 'center' }); txt('남은 밤', W / 2, H * .6 + 18, '#ffe08a', { al: 'center', f: FT }); });
  Snd.play(''); fadeA = 1; await narr('며칠 뒤, 하늘 한가운데에 아무도 모르는 여덟 번째 별이 떴다.'); await narr('그날 밤, 덮어 둔 일지가 저절로 펼쳐졌다. 처음 보는, 아주 작은 글씨였다.'); fadeA = 0; Snd.fx('dark');
  await logPage('내가 대신 볼게요. 자고 오세요.', -259880, 1); await panel(() => { drawSky(7, 1); star8(); txt('TO BE CONTINUED…', W / 2, H * .48 + 62, '#ffe08a', { al: 'center', f: FB }); }); fadeA = 1; loadMap('solmir', 12, 9, 0); save('a'); await fade(0, 800);
}
