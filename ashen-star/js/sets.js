'use strict';
// 세트 장비: 같은 세트의 무기와 갑옷을 함께 착용하면 효과가 붙는다. 여덟 별 세트에 개인 이야기의 장신구까지 갖추면 전용 효과가 더해진다.
Object.assign(IT, {
  ar8: { n: '여덟 별의 갑옷', t: 'a', who: ['rian', 'dorn'], def: 45, res: 35, price: 0 }, rb8: { n: '여덟 별의 로브', t: 'a', who: ['sera'], def: 37, res: 47, mag: 20, price: 0 }, lt8: { n: '여덟 별의 외투', t: 'a', who: ['pio'], def: 39, res: 34, spd: 9, price: 0 },
  lamp9: { n: '아홉 살의 등불', t: 'c', who: ['rian'], price: 0, hp: 40, atk: 10, def: 8, d: '어린 리안이 두 손으로 들던 등불' }, scope9: { n: '벨카스의 망원경', t: 'c', who: ['sera'], price: 0, mag: 14, res: 8, d: '둘이서 함께 보던 작은 망원경' },
  coal: { n: '첫 불씨 목걸이', t: 'c', who: ['dorn'], price: 0, hp: 60, atk: 8, spd: 4, d: '삼십 년 동안 꺼지지 않은 불씨' }, tag24: { n: '스물네 번째 이름표', t: 'c', who: ['pio'], price: 0, atk: 6, spd: 6, hp: 20, d: '나무를 깎아 만든 고아원 이름표' }
});
for (const k of ['ar8', 'rb8', 'lt8']) { const i = IT[k]; i.d = [['def', '방어'], ['res', '저항'], ['mag', '마력'], ['spd', '속도']].filter(a => i[a[0]]).map(a => a[1] + ' +' + i[a[0]]).join('  '); }
const SETS = [
  { n: '항구 장인 세트', l: 'sw3 st3 hm2 bw2 ar3 rb3 lt3', st: { hp: 20, spd: 2 }, d: 'HP +20, 속도 +2' },
  { n: '서리 세트', l: 'sw4 st4 hm3 bw3 ar4 rb4 lt4', cut: .08, d: '받는 대미지 8% 감소' },
  { n: '별지기의 유산 세트', l: 'sw5 ar5', st: { atk: 6, def: 4 }, d: '공격 +6, 방어 +4' },
  { n: '산호 세트', l: 'sw6 st5 hm4 bw4 ar6 rb6 lt6', hpr: .05, d: '턴마다 HP 5% 회복' },
  { n: '태양 세트', l: 'sw7 st6 hm5 bw5 ar7 rb7 lt7', mpr: .06, d: '턴마다 MP 6% 회복' },
  { n: '여덟 별 세트', l: 'sw8 sw9 st7 hm6 bw6 ar8 rb8 lt8', st: { hp: 40, spd: 4 }, crit: .1, d: 'HP +40, 속도 +4, 크리티컬 10% 증가' }
].map(s => ({ ...s, l: s.l.split(' ') }));
const OWNSET = { lamp9: '별지기 세트', scope9: '천문술사 세트', coal: '대장장이 세트', tag24: '밤도둑 세트' };
for (const s of SETS) for (const k of s.l) { IT[k].set = s; IT[k].d += ` [${s.n}]`; }
const setPair = eq => { const s = IT[eq.w]?.set; return s && IT[eq.a]?.set === s ? s : null; };
function setOf(eq) {
  const s = setPair(eq); if (!s) return null; const r = { st: { ...s.st }, cut: s.cut || 0, hpr: s.hpr || 0, mpr: s.mpr || 0, crit: s.crit || 0, boss: 0 };
  if (s === SETS[5] && OWNSET[eq.c]) { r.boss = .15; r.hpr += .04; r.mpr += .04; } return r;
}
const setInfo = eq => { const s = setPair(eq); if (!s) return ['무기와 갑옷을 같은 세트로 맞추면 세트 효과가 생긴다.']; const o = s === SETS[5] && OWNSET[eq.c]; return [`${s.n}: ${s.d}`, ...(o ? [`${o}: 보스 대미지 15% 증가, 턴마다 HP와 MP 4% 회복`] : [])]; };
