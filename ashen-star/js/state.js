'use strict';
// 게임 진행 상태, 능력치, 저장, 결제 다리
let G = null;
const newHero = (id, lv, eq) => { const h = { id, lv, exp: 0, hp: 1, mp: 1, eq: { w: null, a: null, c: null, ...eq } }; const s = stat(h); h.hp = s.max; h.mp = s.mmax; return h; };
function stat(h) {
  const d = HERO[h.id], s = {}; for (const k in d.base) s[k] = Math.floor(d.base[k] + d.gr[k] * (h.lv - 1));
  s.mov = d.mov; for (const k in h.eq) { const i = IT[h.eq[k]]; if (i) for (const q of ['hp', 'atk', 'def', 'mag', 'res', 'spd', 'mov']) if (i[q]) s[q] += i[q]; }
  const z = setOf(h.eq); if (z) for (const q in z.st) s[q] += z.st[q];
  s.max = s.hp; s.mmax = s.mp; return s;
}
// 옛 저장 기록에서 이제 못 입는 장비는 같은 등급의 직업 장비로 바꿔 준다. 짝이 없으면 가방에 넣는다.
function fixGear() {
  const swap = { sera: { ar2: 'rb2', ar3: 'rb3', ar4: 'rb4', ar5: 'rb5' }, pio: { ar3: 'lt3', ar4: 'lt4', ar5: 'lt5' } };
  for (const h of G.party) for (const k in h.eq) { const id = h.eq[k]; if (!id || canWear(h.id, id)) continue; h.eq[k] = swap[h.id]?.[id] || null; if (!h.eq[k]) give(id); const s = stat(h); h.hp = Math.min(h.hp, s.max); h.mp = Math.min(h.mp, s.mmax); }
}
const skillList = h => [...HERO[h.id].sk, ...(G?.F['q_' + h.id] === 2 ? [[1, OWNSK[h.id]]] : [])]; // 개인 이야기를 마치면 전용 스킬이 더해진다
// 스킬은 익힌 뒤 7레벨마다 자란다(최고 Lv5). Lv3부터는 사거리, 연타, 지속 턴이나 확률도 늘어난다
const RANKED = {}, skRank = (h, k) => { const q = skillList(h).find(s => s[1] === k), at = k === OWNSK[h.id] ? 20 : q ? q[0] : 99; return clamp(1 + Math.floor((h.lv - at) / 7), 1, 5); };
const skAt = (k, n) => n < 2 ? SK[k] : RANKED[k + n] ||= (() => {
  const s = { ...SK[k], n: `${SK[k].n} Lv${n}`, rank: n }, up = (t, f) => { f(); s.d += ` · ${t}`; }; if (s.p) s.p *= 1 + (n - 1) * .08;
  if (n >= 3) { if (s.kind === 'buff') up('1턴 더', () => s.turns++); else if (s.hits) up('한 번 더', () => s.hits++); else if (s.st) up('확률 증가', () => s.ch = Math.min(1, s.ch + .15)); else if (s.r > 1 && !s.area) up('사거리 +1', () => s.r++); }
  return s;
})();
const skOf = (h, k) => skAt(k, skRank(h, k));
const skillsOf = h => skillList(h).filter(s => s[0] <= h.lv).map(s => s[1]);
function newGame() {
  G = { v: 1, party: [newHero('rian', 1, { a: 'ar1' })], inv: { herb: 3 }, gold: 40, F: {}, map: 'home', x: 4, y: 4, dir: 0, time: 0, seen: {} };
}
const give = (id, n = 1) => { G.inv[id] = (G.inv[id] || 0) + n; if (G.inv[id] <= 0) delete G.inv[id]; };
const has = id => G.inv[id] || 0;
const healAll = () => G.party.forEach(h => { const s = stat(h); h.hp = s.max; h.mp = s.mmax; });
const avgLv = () => Math.max(...G.party.map(h => h.lv));
async function join(id, lv, eq) { if (G.party.some(h => h.id === id)) return; G.party.push(newHero(id, Math.max(lv, avgLv()), eq)); Snd.fx('level'); await notice(j(HERO[id].n, '이', '가') + ' 동료가 되었다!', id); }
async function notice(s, face, pic) { // face: 얼굴, pic: 두 배로 보여 줄 물건
  if (FAST) return; await panel(() => { const l = wrap(s, W - 60), up = face ? 58 : pic ? 38 : 0, h = l.length * 16 + 18 + up, y = (H - h) / 2 - 14; box(18, y, W - 36, h); if (face) g.drawImage(FACE[face], W / 2 - 28, y + 6); if (pic) { g.globalAlpha = .55; g.drawImage(glow('#ffe08a'), W / 2 - 30, y - 5, 60, 60); g.globalAlpha = 1; itemPic(pic, W / 2 - 16, y + 9, 2); } l.forEach((t, i) => txt(t, W / 2, y + 9 + up + i * 16, '#fff3c8', { al: 'center' })); });
}
async function getItem(id, n = 1) { give(id, n); Snd.fx('chest'); await notice(`「${IT[id].n}」${n > 1 ? ' ' + n + '개' : ''}${n > 1 ? '를' : (j(IT[id].n, '을', '를').slice(-1))} 얻었다!`, null, id); }
async function getGold(n) { G.gold += n; Snd.fx('coin'); await notice(`${n} G를 얻었다!`); }

// ── 저장 ── 이야기마다 칸을 하나씩 쓰고, 자동 저장은 지금 하는 이야기의 칸(G.slot)에만 남는다. 새 이야기가 다른 이야기를 덮지 않는다.
const SLOTS = ['a', 1, 2, 3, 4, 5];
const mem = {};
const store = { get(k) { try { return localStorage.getItem(k) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } }, set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch { } Native.mirror(k, v); } };
const SK_ = s => 'ashenstar.save.' + s;
function save() { if (FAST) return; G.when = Date.now(); store.set(SK_(G.slot || 'a'), JSON.stringify(G)); }
function peek(slot) { try { const d = JSON.parse(store.get(SK_(slot))); return d && d.v === 1 && MAPS[d.map] ? d : null; } catch { return null; } }
const opt = { m: .7, s: .8, spd: 1, auto: 0, mp: 1 };
function saveOpt() { store.set('ashenstar.opt', JSON.stringify(opt)); applyOpt(); }
function applyOpt() { Snd.vol.m = opt.m; Snd.vol.s = opt.s; Snd.apply(); }
const mapName = m => MAPS[m]?.n || '';
const hms = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;

// ── 네이티브 앱 다리 ── 웹에서는 결제 없이 시험용으로 열린다.
const Native = (() => {
  const C = window.Capacitor, on = !!(C && C.isNativePlatform && C.isNativePlatform()), P = on ? C.Plugins : {};
  let price = '';
  const owns = async () => { const r = await P.NativePurchases.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true }); return r.purchases.some(t => t.productIdentifier === GAME.product && !t.revocationDate); };
  return {
    on, get price() { return price; },
    mirror(k, v) { if (on && P.Preferences) P.Preferences.set({ key: k, value: v }).catch(() => { }); },
    async boot() {
      if (!on) return;
      try { // 웹 저장소가 비워졌으면 기기 저장소에서 되살린다
        const { keys } = await P.Preferences.keys();
        for (const k of keys) { const { value } = await P.Preferences.get({ key: k }); if (value && !localStorage.getItem(k)) localStorage.setItem(k, value); }
      } catch (e) { console.warn(e); }
      try { const { product } = await P.NativePurchases.getProduct({ productIdentifier: GAME.product, productType: 'inapp' }); price = product.priceString; } catch (e) { console.warn(e); }
      try { store.set('ashenstar.full', await owns() ? '1' : '0'); } catch (e) { console.warn(e); }
    },
    full: () => store.get('ashenstar.full') === '1',
    async buy() {
      if (!on) { store.set('ashenstar.full', '1'); return 'ok'; }
      try { const t = await P.NativePurchases.purchaseProduct({ productIdentifier: GAME.product, productType: 'inapp', quantity: 1 }); if (t && t.transactionId) { store.set('ashenstar.full', '1'); return 'ok'; } return 'fail'; }
      catch (e) { return /cancel/i.test(String(e && e.message)) ? 'cancel' : 'fail'; }
    },
    async restore() {
      if (!on) return this.full();
      try { await P.NativePurchases.restorePurchases(); if (await owns()) { store.set('ashenstar.full', '1'); return true; } } catch (e) { console.warn(e); }
      return false;
    }
  };
})();
const TXT = '챕터 1은 무료입니다. 유료 버전을 구매하면 챕터 2부터 6까지, 그리고 별의 탑까지 모두 열립니다. 새로운 동료 도른과 피오를 만나고, 잿빛 기사의 비밀을 밝혀 보세요. 한 번만 구매하면 광고 없이 끝까지 즐길 수 있습니다.';
async function paywall() {
  if (Native.full() || FAST) return true;
  for (; ;) {
    const L = wrap(TXT, W - 40), bh = 100 + L.length * 14, y = Math.max(4, Math.floor((H - bh - 74) / 2));
    const under = () => { g.fillStyle = 'rgba(10,6,18,.8)'; g.fillRect(0, 0, W, H); box(8, y, W - 16, bh); txt('TO BE CONTINUED', W / 2, y + 10, '#ffe08a', { f: FB, al: 'center' }); ['dorn', 'pio', 'yura'].forEach((f, i) => g.drawImage(FACE[f], W / 2 - 88 + i * 60, y + 26)); L.forEach((s, i) => txt(s, 20, y + 88 + i * 14)); };
    const r = await menu([{ t: '유료 버전 구매하기', r: Native.on ? Native.price : '시험판 무료' }, { t: '이전 구매 내역 불러오기' }, { t: '나중에' }], { y: y + bh + 4, w: W - 16, under });
    if (r === 0) { const s = await Native.buy(); if (s === 'ok') { Snd.fx('lamp'); await notice('구매가 완료되었습니다. 이제 마지막 이야기까지 모두 즐길 수 있습니다. 고맙습니다!'); return true; } if (s === 'fail') await notice('구매가 완료되지 않았습니다. 잠시 후 다시 시도해 주세요.'); }
    else if (r === 1) { if (await Native.restore()) { await notice('이전 구매를 확인했습니다. 모든 이야기가 열렸습니다.'); return true; } await notice('이전에 구매한 내역이 없습니다.'); }
    else return false;
  }
}
