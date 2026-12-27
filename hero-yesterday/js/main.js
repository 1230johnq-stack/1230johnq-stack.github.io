'use strict';
async function runFrom(i) { St.card = null; for (; i < CH1.length; i++) { St.under = null; await CH1[i](); } }
function reset() { Object.assign(G, { step: 0, coin: 0, own: [], bag: [], notes: [], lies: [], sus: 0, f: {}, perf: 0, done: 0 }); }
function title() {
  setScene('road'); St.lock = 440; St.cam = 440; St.dim = 0; St.z = St.zt = 1; const m = mk('maru', 520), h = mk('hero', 650); m.p.back = bag(); m.go = h.go = 1; const w = () => { if (St.actors.includes(m) && St.title) { m.w += .09; h.w += .085; m.go = h.go = 1; requestAnimationFrame(w); } }; St.title = 1; St.card = () => { word('용사님은', SW / 2, 62, 46, INK, -.03); word('어제 죽었습니다', SW / 2, 116, 42, PAL.red, -.03); }; if (!FAST) w(); Snd.play('village');
  P.clear(); const p = $('p'); p.className = 'pick ttl'; const s = load(), go = i => { St.title = 0; St.card = null; Snd.init(); fade(1, 300).then(() => runFrom(i)); }; const add = (t, f, cl = 'op') => { const b = el$('button', cl, t); b.onclick = () => { Snd.init(); Snd.sfx('ok'); f(); }; p.append(b); return b; };
  if (s && s.step > 0 && !s.done) add('이어서 하기', () => { Object.assign(G, s); go(G.step); }); add(s && s.step > 0 ? '처음부터 하기' : '시작하기', async () => { if (s && s.step > 0 && !s.done && await choose('처음부터 하면 지금까지 한 이야기가 지워집니다.', ['그만둔다', '처음부터 한다']) === 0) return title(); reset(); go(0); });
  add('소리: ' + (Snd.vol.m ? '켬' : '끔'), () => { const on = !Snd.vol.m; Snd.vol.m = on ? .7 : 0; Snd.vol.s = on ? .8 : 0; Snd.apply(); try { localStorage.setItem('heroYs', on ? 1 : 0); } catch { } title(); }, 'sm');
}
function fit() { const side = innerWidth > innerHeight && innerHeight < 600, w = side ? innerHeight * SW / SH : Math.min(innerWidth, innerHeight * (innerHeight < 620 ? .5 : .6) * SW / SH, 620), R = document.documentElement; R.style.setProperty('--w', w + 'px'); R.classList.toggle('side', side); DPR = Math.min(2.5, Math.max(1.5, (devicePixelRatio || 1) * w / SW)); cv.width = Math.round(SW * DPR); cv.height = Math.round(SH * DPR); }
(async () => {
  cv = $('s'); main = cv.getContext('2d'); fit(); mkPaper(); addEventListener('resize', fit); try { if (localStorage.getItem('heroYs') === '0') Snd.vol.m = Snd.vol.s = 0; } catch { }
  await Promise.all(['16px Batang', '30px Yeon'].map(f => document.fonts.load(f, '가나다').catch(() => { }))); if (!window.MANUAL) title();
  $('st').addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = SW / 2 + ((e.clientX - r.left) * SW / r.width - SW / 2) / St.z + St.cam; if (St.tap) St.tap(x); else if (hurry) hurry(); }); addEventListener('pointerdown', Snd.init, true);
  addEventListener('keydown', e => { Snd.init(); if (e.code === 'Space' || e.code === 'Enter') { if (document.activeElement?.tagName === 'BUTTON') return; e.preventDefault(); P.key?.(); } if (/^Digit[123]$/.test(e.code)) document.querySelectorAll('.dg .op')[e.code[5] - 1]?.click(); if (St.tap && St.free && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) St.tap(St.follow.x + (e.code === 'ArrowLeft' ? -70 : 70)); });
  let last = performance.now(); const loop = n => { const dt = Math.min(.05, (n - last) / 1000); last = n; T += dt; tickStage(dt); drawStage(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
})();
