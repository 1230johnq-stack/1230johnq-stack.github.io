// 완주 시험 봇의 공통 도구. 게임 페이지 안에서 불러 쓴다.
function makeBot() {
      const log = [], sleep = () => new Promise(r => setTimeout(r)), idle = async () => { let i = 0; do { await sleep(); if (++i > 20000) throw Error('멈춤 ' + G.map); } while (busy); };
      const ob = battle; let fights = 0; battle = async (ids, k, o = {}) => { fights++; const lv = G.party.map(h => h.lv).join('/'), g0 = JSON.stringify(G); let r = await ob(ids, k, o), tries = 1; while (r === 'lose' && tries < 6) { G = JSON.parse(g0); healAll(); r = await ob(ids, k, o); tries++; } if (o.boss || tries > 1) log.push(`${ids.join('+')} Lv${lv} ${r} ${tries}회`); const low = G.party.reduce((s, h) => s + h.hp / stat(h).max, 0) / G.party.length; if (o.boss) log[log.length - 1] += ` 남은체력 ${Math.round(low * 100)}%`; return r; };
      const heal = () => { for (const h of G.party) { let s = stat(h); while (h.hp < s.max * .6 && (has('herb') || has('herb2') || has('herb3'))) { const k = ['herb', 'herb2', 'herb3'].find(has); give(k, -1); h.hp = Math.min(s.max, h.hp + IT[k].hp); } } };
      const go = async (x, y, near) => { const m0 = G.map; for (let i = 0; i < 900; i++) { if (G.map !== m0) return; if (near ? dist(P, { x, y }) === 1 : P.x === x && P.y === y) { if (near) { P.dir = dirTo(P, { x, y }); interact(x, y); await idle(); } return; } const r = findPath(x, y, near); if (!r) throw Error(`길 없음 ${G.map} ${P.x},${P.y} → ${x},${y}`); if (!r.length) continue; const ok = step(r[0]); P.t = 1; if (ok) arrive(); await idle(); heal(); } throw Error(`도착 못함 ${G.map} ${x},${y}`); };
      const buy = l => { for (const k of l) for (const h of G.party) { const i = IT[k]; if (i.t === 'use') { while (G.gold > i.price + 60 && has(k) < 6) { G.gold -= i.price; give(k); } continue; } if (!canWear(h.id, k)) continue; const cur = h.eq[i.t]; if (cur && (IT[cur].atk || IT[cur].def || 0) >= (i.atk || i.def || 0)) continue; if (has(k)) { give(k, -1); if (cur) give(cur); h.eq[i.t] = k; } else if (G.gold >= i.price && i.price) { G.gold -= i.price; if (cur) give(cur); h.eq[i.t] = k; } } };
      const own = () => buy(Object.keys(G.inv).filter(k => 'wa'.includes(IT[k].t)));
      const every = async () => { // 이 지도에서 갈 수 있는 모든 사람·사물·입구에 길이 닿는지
        for (const n of M.npcs) if (!findPath(n.x, n.y, true) && !M.objs.some(o => o.o === 'counter' && o.x === n.x && o.y === n.y + 1)) log.push(`닿지 않는 인물 ${G.map} ${n.s} ${n.x},${n.y}`);
      };
      const chests = async (skip = []) => { for (const o of M.objs.filter(o => o.o === 'chest')) { if (!findPath(o.x, o.y, true)) { log.push(`아직 닿지 않는 상자 ${G.map} ${o.x},${o.y}`); continue; } await go(o.x, o.y, true); } own(); };
      const lamp = async () => { const l = M.objs.find(o => o.o === 'lamp'); await go(l.x, l.y, true); };
      const hunt = async () => { for (let k = 0; k < 3000 && M.mons.length; k++) { grace = 0; const c = M.mons.map(m => findPath(m.x, m.y)).filter(r => r && r.length).sort((a, b) => a.length - b.length)[0]; if (!c) { await sleep(); continue; } const ok = step(c[0]); P.t = 1; if (ok) arrive(); await idle(); heal(); } };
      const st = s => { (window.snaps ||= {})[s] = JSON.stringify(G); log.push(`· ${s}: Lv${G.party.map(h => h.lv).join('/')} 은화 ${G.gold} 전투 ${fights}`); };
      return { log, sleep, idle, heal, go, buy, own, every, chests, lamp, hunt, st };
}
