'use strict';
// 게임 진행 상태, 능력치, 저장, 앱 다리(기기 저장소와 광고)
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

// ── 네이티브 앱 다리 ── 웹에서는 아무 일도 하지 않는다.
const Native = (() => {
  const C = window.Capacitor, on = !!(C && C.isNativePlatform && C.isNativePlatform()), P = on ? C.Plugins : {};
  return {
    on, P,
    mirror(k, v) { if (on && P.Preferences) P.Preferences.set({ key: k, value: v }).catch(() => { }); },
    async boot() {
      if (!on) return;
      try { // 웹 저장소가 비워졌으면 기기 저장소에서 되살린다
        const { keys } = await P.Preferences.keys();
        for (const k of keys) { const { value } = await P.Preferences.get({ key: k }); if (value && !localStorage.getItem(k)) localStorage.setItem(k, value); }
      } catch (e) { console.warn(e); }
    }
  };
})();

// ── 하단 배너 광고 하나 ── 앱에서만 뜬다. 광고 번호와 크기는 app/ads.json 에서 정하고, 앱을 만들 때 window.ADS 로 들어온다.
// 배너는 게임 화면 위에 덮이므로, 뜬 높이만큼 --ad 로 게임을 위로 밀어 단추를 가리지 않게 한다.
const Ads = (() => {
  const A = Native.P.AdMob, cfg = window.ADS; let npa = true, w = 0, t = 0, seq = 0;
  const space = h => { h = Math.min(120, Math.max(0, Math.round(+h || 0))); document.documentElement.style.setProperty('--ad', h ? h + 8 + 'px' : '0px'); document.body.classList.toggle('ads', h > 0); };
  const show = async () => { clearTimeout(t); const n = ++seq; w = innerWidth; try { await A.removeBanner(); } catch { } if (n !== seq) return; try { await A.showBanner({ adId: cfg.banner, adSize: cfg.size, position: 'BOTTOM_CENTER', margin: 0, npa }); } catch (e) { console.warn(e); again(); } };
  const again = () => { clearTimeout(t); t = setTimeout(show, 60000); };
  return {
    space,
    async boot() {
      if (!A || !cfg) return;
      try { // 추적 동의를 먼저 묻고, 답을 받은 뒤에야 광고를 부른다. 거절하면 맞춤이 아닌 광고만 부른다.
        let s = (await A.trackingAuthorizationStatus()).status;
        if (s === 'notDetermined' && cfg.ask !== false) { await A.requestTrackingAuthorization(); s = (await A.trackingAuthorizationStatus()).status; }
        npa = s !== 'authorized';
      } catch (e) { console.warn(e); }
      try {
        await A.initialize({ maxAdContentRating: 'ParentalGuidance' });
        A.addListener('bannerAdSizeChanged', q => space(q.height)); A.addListener('bannerAdFailedToLoad', () => { space(0); again(); });
        addEventListener('resize', () => { if (Math.abs(innerWidth - w) > 40) { w = innerWidth; clearTimeout(t); t = setTimeout(show, 400); } });
        await show();
      } catch (e) { console.warn(e); }
    }
  };
})();
