// 겹침 감시기: 화면에 그리는 글자, 막대, 물건 그림의 자리를 모두 적어 두고 한 장면이 끝날 때 서로 겹치거나 상자·화면 밖으로 나간 것을 모은다.
// 다른 시험에서 page.addScriptTag 로 넣는다. 결과는 window.OVER (무엇 → 처음 본 곳)
(() => {
  window.OVER = {}; window.WHERE = ''; let L = [], bx = []; const hit = (a, b, m = 1) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > m && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > m;
  const norm = s => s.replace(/\d+/g, '0'), rep = (k, d) => { if (!OVER[k]) OVER[k] = `${WHERE} ${W}×${H} ${d}`; }, wipe = r => { L = L.filter(q => !hit(q, r, 0)); };
  const T0 = txt, B0 = box, R0 = bar, I0 = itemPic, N0 = render, F0 = g.fillRect.bind(g);
  g.fillRect = (x, y, w, h) => { if (x <= 0 && y <= 0 && w >= W && h >= H && g.globalAlpha > .5) { L = []; bx = []; } F0(x, y, w, h); };
  txt = (s, x, y, c, o = {}) => { T0(s, x, y, c, o); s = String(s); if (!s.trim() || '▲▼'.includes(s) || g.globalAlpha < .3) return; const f = o.f || F11, w = tw(s, f), h = f === FT ? 24 : f === F9 ? 10 : 12, r = { t: 't', s, pop: o.ol, x: o.al === 'center' ? x - w / 2 : o.al === 'right' ? x - w : x, y: y + 1, w, h: h - 1 };
    if (typeof B !== 'undefined' && B?.shout?.s === s) { const q = { x: r.x - 8, y: r.y - 5, w: w + 16, h: 20 }; wipe(q); bx.push(q); } // 말풍선은 불투명해서 뒤를 가린다
    if (r.x < -1 || r.x + w > W + 1 || r.y < -1 || r.y + h > H + 2) rep('화면 밖: ' + norm(s), `${Math.round(r.x)}~${Math.round(r.x + w)}, ${Math.round(r.y)}`);
    const b = bx.findLast(b => r.x + w / 2 > b.x && r.x + w / 2 < b.x + b.w && r.y + h / 2 > b.y && r.y + h / 2 < b.y + b.h); if (b && !r.pop && (r.x < b.x + 1 || r.x + w > b.x + b.w - 1 || r.y + h > b.y + b.h + 1)) rep('상자 밖: ' + norm(s), `글자 ${Math.round(r.x)}~${Math.round(r.x + w)},${r.y} 상자 ${Math.round(b.x)}~${Math.round(b.x + b.w)},${Math.round(b.y + b.h)}`); L.push(r); };
  box = (x, y, w, h, a) => { wipe({ x, y, w, h }); bx.push({ x, y, w, h }); B0(x, y, w, h, a); };
  bar = (x, y, w, v, m, c, h = 4) => { L.push({ t: 'b', s: '막대', x, y, w, h, small: h < 4 }); R0(x, y, w, v, m, c, h); };
  itemPic = (id, x, y, s = 1) => { if (ITEMPIC[id]) L.push({ t: 'i', s: '그림 ' + id, x: x + 1, y: y + 1, w: 16 * s - 2, h: 16 * s - 2 }); I0(id, x, y, s); };
  render = (...a) => { L = []; bx = []; const r = N0(...a); for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) { const p = L[i], q = L[k]; if (p.t !== 't' && q.t !== 't') continue; if ((p.pop && q.t !== 't') || (q.pop && p.t !== 't')) continue; if (hit(p, q)) rep(`겹침: ${norm(p.s)} ↔ ${norm(q.s)}`, `${Math.round(p.x)},${Math.round(p.y)} / ${Math.round(q.x)},${Math.round(q.y)}`); } return r; };
})();
