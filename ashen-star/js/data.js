'use strict';
const GAME = { title: '잿빛별 이야기', ver: '1.0.0', product: 'com.wongiok.ashenstar.full' };

// kind: phys 물리 / mag 마법 / heal / buff · area: one 한 명, aoe 폭발, around 주위, all 전체 · fx: 연출
const SK = {
  starcut: { n: '별빛 베기', mp: 3, kind: 'phys', p: 1.45, r: 1, el: 'light', fx: 'light', sfx: 'starcut', d: '별빛을 두른 검. 빛 속성' },
  spin: { n: '회전 베기', mp: 6, kind: 'phys', p: 1.15, area: 'around', rad: 1, fx: 'slash', sfx: 'whirl', d: '주위의 모든 적을 벤다' },
  dash: { n: '유성 찌르기', mp: 7, kind: 'phys', p: 1.7, r: 2, fx: 'slash', sfx: 'dash', d: '두 칸 앞의 적까지 찌른다' },
  oath: { n: '별지기의 맹세', mp: 10, kind: 'buff', area: 'all', st: 'atkUp', turns: 3, fx: 'buff', d: '아군 전체 공격 강화 3턴' },
  dawn: { n: '새벽 가르기', mp: 14, kind: 'phys', p: 2.5, r: 1, el: 'light', fx: 'light', sfx: 'dawn', d: '어둠을 가르는 필살의 검' },
  fire: { n: '불꽃', mp: 3, kind: 'mag', p: 1, r: 3, el: 'fire', fx: 'fire', sfx: 'ember', d: '작은 불꽃을 던진다' },
  heal: { n: '치유', mp: 4, kind: 'heal', p: 1, r: 3, fx: 'heal', d: '아군 한 명을 회복' },
  ice: { n: '얼음창', mp: 6, kind: 'mag', p: 1.4, r: 4, el: 'ice', fx: 'ice', sfx: 'lance', d: '먼 곳까지 닿는 얼음창' },
  starrain: { n: '별비', mp: 10, kind: 'mag', p: 1.2, r: 3, area: 'aoe', rad: 1, el: 'light', fx: 'stars', sfx: 'starrain', d: '십자 범위에 별이 쏟아진다' },
  healall: { n: '은하수', mp: 13, kind: 'heal', p: .85, area: 'all', fx: 'heal', d: '아군 전체를 회복' },
  meteor: { n: '유성우', mp: 19, kind: 'mag', p: 1.75, r: 4, area: 'aoe', rad: 2, el: 'fire', fx: 'meteor', sfx: 'meteor', d: '넓은 범위를 불태운다' },
  smash: { n: '망치 강타', mp: 5, kind: 'phys', p: 1.3, r: 1, st: 'stun', ch: .45, turns: 1, fx: 'quake', sfx: 'smash', d: '가끔 적을 기절시킨다' },
  toss: { n: '망치 던지기', mp: 2, kind: 'phys', p: .95, r: 3, rmin: 1, fx: 'arrow', sfx: 'toss', d: '세 칸 떨어진 적에게 망치를 던진다' },
  iron: { n: '철벽', mp: 5, kind: 'buff', area: 'all', st: 'defUp', turns: 3, fx: 'buff', d: '아군 전체 방어 강화 3턴' },
  quake: { n: '대지 울림', mp: 9, kind: 'phys', p: 1.2, area: 'around', rad: 2, fx: 'quake', sfx: 'crack', d: '두 칸 안의 적을 뒤흔든다' },
  forge: { n: '용광로', mp: 13, kind: 'phys', p: 2.3, r: 1, el: 'fire', fx: 'fire', sfx: 'forge', d: '달아오른 망치의 일격' },
  twin: { n: '연속 화살', mp: 5, kind: 'phys', p: 1.5, hits: 2, r: 4, fx: 'arrow', sfx: 'twin', d: '화살 두 발을 잇달아 쏜다' },
  venom: { n: '독화살', mp: 5, kind: 'phys', p: 1, r: 4, st: 'poison', ch: .8, turns: 4, fx: 'arrow', sfx: 'venom', d: '맞은 적은 독에 걸린다' },
  steal: { n: '슬쩍하기', mp: 2, kind: 'phys', p: .7, r: 1, steal: 1, fx: 'slash', sfx: 'steal', d: '때리면서 은화를 훔친다' },
  volley: { n: '폭우 사격', mp: 13, kind: 'phys', p: 1.2, r: 4, area: 'aoe', rad: 1, fx: 'arrow', sfx: 'gale', d: '화살비를 퍼붓는다' },
  // 18레벨 무렵에 익히는 스킬
  trine: { n: '세 갈래 별빛', mp: 12, kind: 'phys', p: 2.2, hits: 3, r: 2, el: 'light', fx: 'light', sfx: 'trine', d: '별빛 검격을 세 번 잇달아 날린다' },
  bind: { n: '은하 결박', mp: 11, kind: 'mag', p: 1.7, r: 4, st: 'stun', ch: .5, turns: 1, el: 'light', fx: 'light', sfx: 'bind', d: '별빛 고리로 묶어 절반 확률로 기절시킨다' },
  cinder: { n: '불똥 회오리', mp: 11, kind: 'phys', p: 1.45, area: 'around', rad: 1, el: 'fire', fx: 'fire', sfx: 'cinder', d: '달군 망치를 돌려 주위를 모두 태운다' },
  shade3: { n: '그림자 춤', mp: 11, kind: 'phys', p: 2.1, hits: 3, r: 3, far: 1, fx: 'slash', sfx: 'shade3', d: '그림자처럼 파고들어 세 번 벤다' },
  // 적
  spore: { n: '독 포자', mp: 0, kind: 'phys', p: .8, r: 1, st: 'poison', ch: .6, turns: 3, fx: 'dark' }, sting: { n: '독침', mp: 0, kind: 'phys', p: 1.1, r: 1, st: 'poison', ch: .6, turns: 3, fx: 'slash' },
  howl: { n: '울부짖기', mp: 0, kind: 'buff', area: 'all', st: 'atkUp', turns: 2, fx: 'buff' }, whirl: { n: '도끼 회오리', mp: 0, kind: 'phys', p: 1.15, area: 'around', rad: 1, fx: 'slash' }, knife: { n: '단검 던지기', mp: 0, kind: 'phys', p: .9, r: 3, fx: 'arrow' },
  wail: { n: '망령의 통곡', mp: 0, kind: 'mag', p: .9, r: 3, el: 'dark', fx: 'dark' }, shard: { n: '수정 파편', mp: 0, kind: 'mag', p: .85, r: 4, area: 'aoe', rad: 1, fx: 'ice' }, stomp: { n: '대지 강타', mp: 0, kind: 'phys', p: 1.1, area: 'around', rad: 2, fx: 'quake' },
  blizz: { n: '눈보라', mp: 0, kind: 'mag', p: .8, r: 3, area: 'aoe', rad: 1, el: 'ice', fx: 'ice' }, ember: { n: '잿불', mp: 0, kind: 'mag', p: 1, r: 3, el: 'fire', fx: 'fire' }, mend: { n: '재의 기도', mp: 0, kind: 'heal', p: .8, r: 3, fx: 'heal' },
  ashcut: { n: '잿빛 베기', mp: 0, kind: 'phys', p: 1.45, r: 1, el: 'dark', fx: 'dark' }, ashwave: { n: '재의 검풍', mp: 0, kind: 'phys', p: 1.1, r: 3, area: 'aoe', rad: 1, el: 'dark', fx: 'dark' },
  comet: { n: '검은 혜성', mp: 0, kind: 'mag', p: 1.1, r: 4, area: 'aoe', rad: 1, el: 'dark', fx: 'meteor' }, drain: { n: '별빛 흡수', mp: 0, kind: 'mag', p: 1.1, r: 4, drain: 1, el: 'dark', fx: 'dark' },
  night: { n: '별 없는 밤', mp: 0, kind: 'mag', p: .75, area: 'all', el: 'dark', fx: 'dark' }, claw: { n: '재의 손아귀', mp: 0, kind: 'phys', p: 1.35, r: 2, fx: 'dark' }
};

const HERO = {
  rian: { n: '리안', job: '별지기', base: { hp: 46, mp: 12, atk: 10, def: 6, mag: 4, res: 4, spd: 8 }, gr: { hp: 9.5, mp: 2.1, atk: 2.2, def: 1.5, mag: .8, res: 1.1, spd: .55 }, mov: 4, r: [1, 1], fx: 'slash', w: 'sword', sk: [[1, 'starcut'], [4, 'spin'], [8, 'dash'], [12, 'oath'], [16, 'dawn'], [18, 'trine']] },
  sera: { n: '세라', job: '천문술사', base: { hp: 34, mp: 22, atk: 5, def: 4, mag: 11, res: 7, spd: 7 }, gr: { hp: 6.6, mp: 3.8, atk: 1.1, def: 1, mag: 2.4, res: 1.6, spd: .5 }, mov: 3, r: [1, 1], fx: 'slash', w: 'staff', sk: [[1, 'fire'], [1, 'heal'], [5, 'ice'], [9, 'starrain'], [12, 'healall'], [16, 'meteor'], [18, 'bind']] },
  dorn: { n: '도른', job: '대장장이', base: { hp: 58, mp: 10, atk: 11, def: 9, mag: 3, res: 3, spd: 6 }, gr: { hp: 12, mp: 1.9, atk: 2.4, def: 1.9, mag: .5, res: .8, spd: .42 }, mov: 4, r: [1, 1], fx: 'slash', w: 'hammer', sk: [[1, 'smash'], [1, 'toss'], [8, 'iron'], [11, 'quake'], [15, 'forge'], [18, 'cinder']] },
  pio: { n: '피오', job: '도적', base: { hp: 38, mp: 12, atk: 9, def: 5, mag: 5, res: 5, spd: 11 }, gr: { hp: 7.6, mp: 2.2, atk: 2.1, def: 1.15, mag: 1, res: 1.2, spd: .75 }, mov: 5, r: [2, 4], fx: 'arrow', w: 'bow', sk: [[1, 'twin'], [1, 'steal'], [11, 'venom'], [15, 'volley'], [18, 'shade3']] }
};

const IT = {
  herb: { n: '약초', t: 'use', hp: 35, price: 12, d: 'HP 35 회복' }, herb2: { n: '별꽃 연고', t: 'use', hp: 110, price: 55, d: 'HP 110 회복' }, dew: { n: '별이슬', t: 'use', mp: 25, price: 40, d: 'MP 25 회복' },
  anti: { n: '해독초', t: 'use', cure: 1, hp: 10, price: 10, d: '독을 풀고 HP 10 회복' }, feather: { n: '새벽 깃털', t: 'use', rev: 1, price: 90, d: '쓰러진 동료를 일으킨다' },
  sw1: { n: '낡은 검', t: 'w', w: 'sword', atk: 4, price: 30 }, sw2: { n: '강철검', t: 'w', w: 'sword', atk: 10, price: 160 }, sw3: { n: '벨포트 장검', t: 'w', w: 'sword', atk: 17, price: 420 }, sw4: { n: '서리날 검', t: 'w', w: 'sword', atk: 25, price: 900 }, sw5: { n: '별지기의 검', t: 'w', w: 'sword', atk: 34, price: 0, d: '스승 하르크가 남긴 검' },
  st1: { n: '견습 지팡이', t: 'w', w: 'staff', atk: 2, mag: 4, price: 30 }, st2: { n: '참나무 지팡이', t: 'w', w: 'staff', atk: 4, mag: 9, price: 170 }, st3: { n: '수정 지팡이', t: 'w', w: 'staff', atk: 6, mag: 16, price: 440 }, st4: { n: '오로라 지팡이', t: 'w', w: 'staff', atk: 9, mag: 24, price: 920 },
  hm1: { n: '대장간 망치', t: 'w', w: 'hammer', atk: 12, price: 100 }, hm2: { n: '광부의 큰망치', t: 'w', w: 'hammer', atk: 19, price: 460 }, hm3: { n: '빙하 분쇄자', t: 'w', w: 'hammer', atk: 28, price: 950 },
  bw1: { n: '사냥활', t: 'w', w: 'bow', atk: 12, price: 100 }, bw2: { n: '물푸레 장궁', t: 'w', w: 'bow', atk: 18, price: 450 }, bw3: { n: '눈매의 활', t: 'w', w: 'bow', atk: 26, price: 930 },
  ar1: { n: '여행복', t: 'a', def: 2, res: 1, price: 25 }, ar2: { n: '가죽 갑옷', t: 'a', who: ['rian', 'dorn', 'pio'], def: 6, res: 3, price: 130 }, ar3: { n: '사슬 갑옷', t: 'a', who: ['rian', 'dorn'], def: 12, res: 6, price: 380 }, ar4: { n: '서리 강철 갑옷', t: 'a', who: ['rian', 'dorn'], def: 18, res: 12, price: 820 }, ar5: { n: '별무늬 갑옷', t: 'a', who: ['rian', 'dorn'], def: 24, res: 17, price: 0 },
  rb2: { n: '견습 로브', t: 'a', who: ['sera'], def: 4, res: 6, mag: 1, price: 120 }, rb3: { n: '천문술사 로브', t: 'a', who: ['sera'], def: 9, res: 11, mag: 3, price: 360 }, rb4: { n: '오로라 로브', t: 'a', who: ['sera'], def: 14, res: 18, mag: 5, price: 800 }, rb5: { n: '은하수 로브', t: 'a', who: ['sera'], def: 19, res: 24, mag: 8, price: 0 },
  lt3: { n: '징 박은 가죽옷', t: 'a', who: ['rian', 'pio'], def: 10, res: 6, spd: 1, price: 350 }, lt4: { n: '설원 사냥꾼 외투', t: 'a', who: ['rian', 'pio'], def: 15, res: 12, spd: 2, price: 780 }, lt5: { n: '그림자 외투', t: 'a', who: ['pio'], def: 20, res: 17, spd: 4, price: 0 },
  bell: { n: '고양이 방울', t: 'c', spd: 3, price: 0, d: '나비가 물어 온 방울' }, ring: { n: '어부의 반지', t: 'c', def: 4, hp: 25, price: 0, d: '바다의 가호가 깃든 반지' }, amul: { n: '눈꽃 부적', t: 'c', res: 10, mag: 5, price: 0, d: '아이가 접어 준 부적' }, belt: { n: '힘의 허리띠', t: 'c', who: ['rian', 'dorn', 'pio'], atk: 5, price: 300 }, lens: { n: '천문 렌즈', t: 'c', who: ['sera'], mag: 6, price: 300 }, boots: { n: '바람 장화', t: 'c', spd: 4, mov: 1, price: 0 },
  towerkey: { n: '망루 열쇠', t: 'k', d: '녹슨 열쇠' }, seed: { n: '별씨앗', t: 'k', d: '별등을 밝히는 씨앗. 따뜻하다' }, lost: { n: '은빛 반지', t: 'k', d: '안쪽에 「파도에게」라고 새겨져 있다' }, snowf: { n: '눈물꽃', t: 'k', d: '눈 속에서만 피는 꽃' }, map: { n: '잿빛 지도', t: 'k', d: '북쪽 신전이 표시되어 있다' }
};
for (const k in IT) if (!IT[k].d) { const i = IT[k], s = []; for (const [a, b] of [['atk', '공격'], ['mag', '마력'], ['def', '방어'], ['res', '저항'], ['spd', '속도']]) if (i[a]) s.push(b + ' +' + i[a]); IT[k].d = s.join('  '); }

// 능력치 = 레벨 곡선 × 배율
const EN = {
  slime: { n: '이슬방울', s: 'slime', lv: 1, hp: .85, atk: .85, def: .6, weak: 'fire' }, slime2: { n: '불방울', s: 'slime2', lv: 3, hp: .9, weak: 'ice', sk: [['ember', .3]] }, mush: { n: '독버섯', s: 'mush', lv: 2, hp: 1, atk: .85, mov: 2, weak: 'fire', sk: [['spore', .4]] }, wolf: { n: '들늑대', s: 'wolf', lv: 3, hp: .9, atk: 1, spd: 1.4, mov: 5, sk: [['howl', .12]] },
  bandit: { n: '도적', s: 'bandit', lv: 4, hp: 1, atk: 1 }, archer: { n: '도적 궁수', s: 'archer', lv: 4, hp: .75, atk: .85, r: [2, 4], fx: 'arrow' }, bat: { n: '동굴박쥐', s: 'bat', lv: 4, hp: .65, atk: .85, spd: 1.6, mov: 5, fly: 1, weak: 'light' },
  bardo: { n: '두목 바르도', s: 'bardo', lv: 5, hp: 2.2, atk: .94, def: 1, boss: 1, scale: 1.25, sk: [['whirl', .35], ['knife', .4]] },
  scorp: { n: '붉은 전갈', s: 'scorp', lv: 7, hp: 1, atk: 1, weak: 'ice', sk: [['sting', .4]] }, rock: { n: '바위정령', s: 'rock', lv: 8, hp: 1.15, atk: 1.05, def: 1.3, spd: .6, mov: 3, weak: 'ice' }, vbat: { n: '협곡박쥐', s: 'bat', lv: 7, hp: .7, atk: .9, spd: 1.5, mov: 5, fly: 1, weak: 'light' },
  crybat: { n: '수정박쥐', s: 'crybat', lv: 10, hp: .75, atk: .95, spd: 1.5, mov: 5, fly: 1, weak: 'light' }, ghost: { n: '탄광 망령', s: 'ghost', lv: 10, hp: .9, atk: .8, def: .8, mag: 1.05, fly: 1, weak: 'light', sk: [['wail', .7]] },
  golem: { n: '수정 골렘', s: 'golem', lv: 12, hp: 6.5, atk: 1.22, def: 1.25, spd: .7, mov: 3, boss: 1, weak: 'fire', sk: [['stomp', .35], ['shard', .45]] },
  icewolf: { n: '서리늑대', s: 'icewolf', lv: 13, hp: .95, atk: 1, spd: 1.4, mov: 5, weak: 'fire', sk: [['howl', .12]] }, spirit: { n: '눈보라 정령', s: 'spirit', lv: 13, hp: .85, atk: .7, mag: 1, fly: 1, weak: 'fire', sk: [['blizz', .55]] },
  ashman: { n: '재의 병사', s: 'ashman', lv: 15, hp: 1.1, atk: 1.02, def: 1.15, weak: 'light', sk: [['ashcut', .2]] }, ashmage: { n: '재의 사제', s: 'ashmage', lv: 15, hp: .85, atk: .7, mag: 1.05, r: [1, 1], weak: 'light', sk: [['ember', .65], ['mend', .5]] }, ashghost: { n: '재 망령', s: 'ashghost', lv: 16, hp: .85, atk: .8, mag: 1.02, fly: 1, weak: 'light', sk: [['wail', .6]] }, ashwolf: { n: '잿불늑대', s: 'ashwolf', lv: 16, hp: .95, atk: 1.02, spd: 1.35, mov: 5, weak: 'ice' },
  hark: { n: '잿빛 기사', s: 'hark', lv: 18, hp: 6.4, atk: 1.36, def: 1.1, spd: 1.25, mov: 5, boss: 1, scale: 1.25, weak: 'light', sk: [['ashcut', .4], ['ashwave', .35]] },
  belkas: { n: '대천문관 벨카스', s: 'belkas', lv: 18, hp: 6, atk: .95, mag: 1.42, def: .95, spd: 1.1, boss: 1, scale: 1.25, weak: 'light', sk: [['comet', .6], ['drain', .45]] },
  king: { n: '재의 왕', s: 'king', lv: 20, hp: 11, atk: 1.4, mag: 1.3, def: 1.1, spd: 1.5, mov: 3, r: [1, 2], boss: 1, weak: 'light', sk: [['night', .3], ['claw', .4], ['comet', .35]] }
};
// 직업별 착용: 무기는 종류(w), 갑옷과 장신구는 who(없으면 누구나)
const canWear = (hid, id) => { const i = IT[id]; return i.t === 'w' ? HERO[hid].w === i.w : (i.t === 'a' || i.t === 'c') && (!i.who || i.who.includes(hid)); };
const wearers = id => { const l = Object.keys(HERO).filter(h => canWear(h, id)); return !l.length ? '' : '착용: ' + (l.length === 4 ? '모두' : l.map(h => HERO[h].n).join(', ')); };
const needExp = lv => Math.round(16 * lv ** 1.45);
const EL = { fire: '불', ice: '얼음', light: '빛', dark: '어둠' };
const j = (s, a, b) => { const c = s.charCodeAt(s.length - 1) - 0xAC00; return s + (c >= 0 && c < 11172 && c % 28 ? a : b); };
