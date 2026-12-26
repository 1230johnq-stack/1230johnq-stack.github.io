// 자동 완주 시험: node test/playthrough.js [횟수]
// 처음부터 엔딩까지 실제 이동 규칙으로 걸어가며, 길 막힘·오류·전투 난이도를 확인한다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (let n = 0; n < (+process.argv[2] || 3); n++) {
    const p = await b.newPage({ viewport: { width: 393, height: 852 } }), errs = [];
    p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
    const r = await p.evaluate(async () => {
      FAST = true; layers.length = 0; newGame(); push(Field); loadMap('home', 4, 4, 0); await M.d.enter(); busy = false;
      const log = [], sleep = () => new Promise(r => setTimeout(r)), idle = async () => { let i = 0; do { await sleep(); if (++i > 20000) throw Error('멈춤 ' + G.map); } while (busy); };
      const ob = battle; let fights = 0; battle = async (ids, k, o = {}) => { fights++; const lv = G.party.map(h => h.lv).join('/'), g0 = JSON.stringify(G); let r = await ob(ids, k, o), tries = 1; while (r === 'lose' && tries < 6) { G = JSON.parse(g0); healAll(); r = await ob(ids, k, o); tries++; } if (o.boss || tries > 1) log.push(`${ids.join('+')} Lv${lv} ${r} ${tries}회`); const low = G.party.reduce((s, h) => s + h.hp / stat(h).max, 0) / G.party.length; if (o.boss) log[log.length - 1] += ` 남은체력 ${Math.round(low * 100)}%`; return r; };
      const heal = () => { for (const h of G.party) { let s = stat(h); while (h.hp < s.max * .6 && (has('herb') || has('herb2'))) { const k = has('herb') ? 'herb' : 'herb2'; give(k, -1); h.hp = Math.min(s.max, h.hp + IT[k].hp); } } };
      const go = async (x, y, near) => { const m0 = G.map; for (let i = 0; i < 900; i++) { if (G.map !== m0) return; if (near ? dist(P, { x, y }) === 1 : P.x === x && P.y === y) { if (near) { P.dir = dirTo(P, { x, y }); interact(x, y); await idle(); } return; } const r = findPath(x, y, near); if (!r) throw Error(`길 없음 ${G.map} ${P.x},${P.y} → ${x},${y}`); if (!r.length) continue; const ok = step(r[0]); P.t = 1; if (ok) arrive(); await idle(); heal(); } throw Error(`도착 못함 ${G.map} ${x},${y}`); };
      const buy = l => { for (const k of l) for (const h of G.party) { const i = IT[k]; if (i.t === 'use') { while (G.gold > i.price + 60 && has(k) < 6) { G.gold -= i.price; give(k); } continue; } if (!canWear(h.id, k)) continue; const cur = h.eq[i.t]; if (cur && (IT[cur].atk || IT[cur].def || 0) >= (i.atk || i.def || 0)) continue; if (has(k)) { give(k, -1); if (cur) give(cur); h.eq[i.t] = k; } else if (G.gold >= i.price && i.price) { G.gold -= i.price; if (cur) give(cur); h.eq[i.t] = k; } } };
      const own = () => buy(Object.keys(G.inv).filter(k => 'wa'.includes(IT[k].t)));
      const every = async () => { // 이 지도에서 갈 수 있는 모든 사람·사물·입구에 길이 닿는지
        for (const n of M.npcs) if (!findPath(n.x, n.y, true) && !M.objs.some(o => o.o === 'counter' && o.x === n.x && o.y === n.y + 1)) log.push(`닿지 않는 인물 ${G.map} ${n.s} ${n.x},${n.y}`);
      };
      const chests = async (skip = []) => { for (const o of M.objs.filter(o => o.o === 'chest')) { if (!findPath(o.x, o.y, true)) { log.push(`아직 닿지 않는 상자 ${G.map} ${o.x},${o.y}`); continue; } await go(o.x, o.y, true); } own(); };
      const lamp = async () => { const l = M.objs.find(o => o.o === 'lamp'); await go(l.x, l.y, true); };
      const hunt = async () => { for (let k = 0; k < 3000 && M.mons.length; k++) { grace = 0; const c = M.mons.map(m => findPath(m.x, m.y)).filter(r => r && r.length).sort((a, b) => a.length - b.length)[0]; if (!c) { await sleep(); continue; } const ok = step(c[0]); P.t = 1; if (ok) arrive(); await idle(); heal(); } };
      const st = s => log.push(`· ${s}: Lv${G.party.map(h => h.lv).join('/')} 은화 ${G.gold} 전투 ${fights}`);
      try {
        await go(4, 7); await every(); await go(14, 6, true); await go(5, 15); await go(5, 4, true); await go(4, 7); await go(7, 18, true); await go(20, 7); await go(4, 7); buy(['herb']); await go(12, 23); await every();
        await go(8, 14); st('세라 합류'); await go(26, 24, true); await chests(); await hunt(); await lamp(); st('숲'); await go(29, 5); await chests(); await go(10, 15, true); await lamp(); await go(10, 9); st('바르도'); if (G.map !== 'solmir') throw Error('귀환 실패');
        await go(12, 5, true); buy(['sw2', 'st2', 'ar2', 'rb2', 'herb']); await go(7, 18, true); st('1장 끝'); await every(); await go(12, 23); await go(18, 31);
        await go(17, 6); await go(25, 16); await go(5, 3, true); await go(5, 8); await go(14, 9, true); await every(); buy(['herb', 'sw3', 'st3', 'hm2', 'ar3', 'lt3', 'rb3', 'herb2']); await go(0, 10); await every(); await chests(); await hunt(); await lamp(); st('협곡'); await go(3, 9);
        await chests(); await go(3, 12, true); await go(3, 20, true); await go(28, 20, true); await go(7, 11, true); await hunt(); await lamp(); await go(15, 10); st('골렘'); await go(20, 14, true); await go(24, 21, true); buy(['sw3', 'st3', 'hm2', 'bw2', 'ar3', 'lt3', 'rb3', 'herb2']); st('2장 끝'); await go(33, 10);
        await lamp(); await hunt(); await lamp(); await chests(); await go(35, 15); st('설원'); buy(['sw4', 'st4', 'hm3', 'bw3', 'ar4', 'lt4', 'rb4', 'herb2']); await every(); await go(15, 14, true); await go(20, 6); await go(5, 3, true); await go(5, 7); await go(15, 11); if (!G.F.raid) throw Error('습격 안 일어남'); st('습격'); await go(0, 11);
        await go(3, 11, true); await go(35, 15); await go(15, 14, true); if (!G.F.amul) throw Error('부적 없음'); buy(['ar4', 'lt4', 'rb4', 'sw4', 'st4', 'hm3', 'bw3', 'herb2', 'feather']); await go(0, 11); await lamp(); await go(21, 0);
        for (const q of [[20, 25], [12, 28], [9, 25], [12, 23]]) await go(...q, true); await chests(); await lamp(); await hunt(); await lamp(); st('신전'); await go(14, 8); own(); st('하르크'); await lamp(); await go(14, 1); await go(8, 9); st('엔딩');
        for (const h of G.party) for (const k in h.eq) if (h.eq[k] && !canWear(h.id, h.eq[k])) throw Error(`착용 불가 장비 ${h.id} ${h.eq[k]}`); log.push('· 장비 ' + G.party.map(h => HERO[h.id].n + ':' + Object.values(h.eq).filter(Boolean).map(i => IT[i].n).join('+')).join(' / ')); const n = Object.keys(MAPS).filter(k => { try { loadMap(k); return false; } catch (e) { log.push(k + e); return true; } }); return { ok: !!G.F.end && !n.length, log };
      } catch (e) { return { ok: false, log: [...log, 'X ' + e.message + ' @' + G.map + ' ' + P.x + ',' + P.y + ' ' + (e.stack || '').split('\n')[1]] }; }
    });
    console.log(`── ${n + 1}회차 ${r.ok ? '완주' : '실패'}\n` + r.log.join('\n')); if (errs.length) console.log('오류:', [...new Set(errs)].slice(0, 5).join('\n')); if (!r.ok || errs.length) bad++; await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
