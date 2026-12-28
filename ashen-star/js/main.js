'use strict';
// 시작, 제목 화면, 입력 연결, 주 반복
let skyC = null;
function drawSky(lit = 6, warm) {
  if (!skyC || skyC.w !== W || skyC.h !== H) {
    const c = mkCanvas(W, H), k = c.getContext('2d'), R = seeded(4242), bands = ['#140f3a', '#1b1650', '#2a1f66', '#43307a', '#6a4486', '#9a5c86', '#c97f7c'];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 1) { const v = y / H * 6.4 + ((x + y) % 2 ? .22 : -.22) + ((x % 4) === (y % 4) ? .12 : 0); k.fillStyle = bands[clamp(Math.floor(v), 0, 6)]; k.fillRect(x, y, 1, 1); }
    for (let i = 0; i < 110; i++) { k.fillStyle = R() < .2 ? '#ffe9b0' : R() < .5 ? '#cfd8ff' : '#8f8ad0'; k.fillRect(Math.floor(R() * W), Math.floor(R() * R() * H * .8), 1, 1); }
    const hill = (b, a, f, p, c) => { k.fillStyle = c; for (let x = 0; x < W; x++) { const y = H * b - Math.sin(x * f + p) * a - Math.sin(x * f * 2.3 + p) * a * .4; k.fillRect(x, y, 1, H); } };
    hill(.8, 14, .022, 1, '#4a3170'); hill(.87, 10, .03, 3, '#2f2054'); for (let x = 0; x < W; x += 7) { const h = 7 + R() * 9, y = H * .9 - Math.sin(x * .03 + 3) * 10; k.fillStyle = '#241844'; k.beginPath(); k.moveTo(x - 5, y + 6); k.lineTo(x, y - h); k.lineTo(x + 5, y + 6); k.fill(); } hill(.94, 5, .018, 5, '#160e2e'); skyC = { c, w: W, h: H };
  }
  g.drawImage(skyC.c, 0, 0); const pos = [[.14, .3], [.29, .15], [.46, .07], [.63, .11], [.78, .22], [.88, .36], [.52, .24]];
  pos.forEach(([a, b], i) => { const x = Math.round(W * a), y = Math.round(H * b * .75 + 6), on = i < lit, q = .75 + Math.sin(now / 500 + i * 1.8) * .25; if (on) { g.globalAlpha = .4 * q; g.drawImage(glow('#ffe08a'), x - 14, y - 14, 28, 28); g.globalAlpha = 1; g.fillStyle = '#ffe9a0'; g.fillRect(x - 1, y - 4, 2, 8); g.fillRect(x - 4, y - 1, 8, 2); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); } else { g.fillStyle = '#5f587c'; g.fillRect(x - 1, y - 3, 2, 6); g.fillRect(x - 3, y - 1, 6, 2); } });
  const lx = Math.round(W * .76), ly = Math.round(H * .93); g.drawImage(OBJ[warm || lit > 5 ? 'lamp' : 'lampOff'].c, lx - 12, ly - 38); if (warm || lit > 5) { g.globalAlpha = .55; g.drawImage(glow('#ffc86a'), lx - 40, ly - 68, 80, 80); g.globalAlpha = 1; } drawSpr(g, 'rian', lx - 24, ly + 1, 3, 0); if (warm) { drawSpr(g, 'sera', lx + 20, ly + 2, 3); drawSpr(g, 'dorn', lx - 44, ly + 3, 3); drawSpr(g, 'pio', lx + 38, ly + 4, 3); }
}
function logo(y) {
  g.font = '12px G11B'; const s = GAME.title; const q = W / 2; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 3], [-1, -1], [1, 1], [0, 4]]) { g.font = '36px G11B'; g.textAlign = 'center'; g.fillStyle = '#1b0f2e'; g.fillText('잿빛별', q + a, y + b); }
  const gr = g.createLinearGradient(0, y - 32, 0, y + 2); gr.addColorStop(0, '#fffbe6'); gr.addColorStop(.5, '#ffd75a'); gr.addColorStop(.52, '#e08a2c'); gr.addColorStop(1, '#ffe9a0'); g.fillStyle = gr; g.fillText('잿빛별', q, y); txt('이 야 기', q, y + 9, '#fdf6e3', { al: 'center', f: FB, ol: 1 });
}
async function toTitle() {
  layers.length = 0; tweens.length = 0; parts.length = 0; B = null; busy = false; fadeA = 0; fadeC = '#0a0612'; Snd.play('title');
  const under = () => { drawSky(6); logo(H * .36); txt(`v${GAME.ver}`, W - 6, H - 13, '#8f8ad0', { f: F9, al: 'right' }); };
  for (; ;) {
    const l = stories(), test = !Native.on, r = await menu([{ t: '이어하기', off: !l.length, r: l.length > 1 ? `${l.length}개` : '' }, { t: '새로 시작' }, { t: '설정' }, ...(test ? [{ t: '챕터 선택', c: '#a8b4e0' }] : [])], { y: H * .52, w: 116, sel: l.length ? 0 : 1, under, noCancel: true });
    const open = async (d, slot) => { G = JSON.parse(JSON.stringify(d)); G.slot = slot; layers.length = 0; push(Field); fadeA = 1; loadMap(G.map, G.x, G.y, G.dir); await fade(0, 400); if (G.map === 'home' && !F('intro')) await M.d.enter(); };
    if (r === 0) { const q = l.length === 1 ? 0 : await menu(l.map(storyRow), { title: '어느 이야기를 이어 할까?', w: W - 14, y: 8, under, info: storyInfo(l) }); if (q < 0) continue; return open(l[q].d, l[q].slot); }
    if (r === 1) { const slot = await pickSlot(under); if (!slot) continue; newGame(); G.slot = slot; layers.length = 0; await fade(1, 300); fadeA = 0; await prologue(); fadeA = 1; push(Field); loadMap('home', 4, 4, 0); await fade(0, 500); await M.d.enter(); return; }
    if (r === 3) { const q = await menu(CHAPTERS.map(c => ({ t: c[0], r: 'Lv' + c[1].party[0].lv })), { title: '챕터 선택', w: 206, under, info: infoBar(() => '시험용 메뉴. 새 이야기로 저장되며, 하던 이야기는 그대로 남는다.') }); if (q < 0) continue; const slot = await pickSlot(under); if (!slot) continue; await open(CHAPTERS[q][1], slot); save(); return; }
    if (r === 2) await optMenu();
  }
}

// ── 입력 ──
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyZ: 'a', Enter: 'a', Space: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b', KeyC: 'menu', KeyM: 'menu' };
addEventListener('keydown', e => { const k = KEYS[e.code]; if (!k || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (e.repeat && (k === 'a' || k === 'b' || k === 'menu')) return; held.add(k); key(k); });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) held.delete(k); }); addEventListener('blur', () => held.clear());
cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), l = top_(); if (l && l.tap) l.tap((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); });
for (const b of document.querySelectorAll('[data-k]')) { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); key(k); }); for (const v of ['pointerup', 'pointercancel']) b.addEventListener(v, () => b.classList.remove('on')); }
{ // 십자 단추: 누른 채 미끄러져도 방향이 바뀐다
  const pad = document.getElementById('pad'); let cur = null, rep = 0; const set = k => { if (k === cur) return; if (cur) held.delete(cur); clearInterval(rep); cur = k; pad.dataset.d = k || ''; if (k) { held.add(k); key(k); rep = setInterval(() => { if (top_() !== Field) key(k); }, 170); } };
  const at_ = e => { const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) < r.width * .09) return cur; return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down'); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pad.setPointerCapture(e.pointerId); set(at_(e)); }); pad.addEventListener('pointermove', e => { if (cur) set(at_(e)); }); for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(v, () => set(null));
}
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

// 앱을 벗어날 때 자동 저장. 대화나 전투 도중이면 직전 자동 저장을 그대로 둔다.
const leave = () => { if (layers[0] === Field && top_() === Field && !busy && !B && M) save('a'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); }); addEventListener('pagehide', leave);

// ── 주 반복 ──
let last = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; now = t; SPEED = B ? opt.spd : 1; tick_(dt); render();
}
function tick_(dt) { stepTweens(dt * 1000); stepParts(dt); if (B) stepBattle(dt); else if (layers[0] === Field && M && top_() === Field) Field.update(dt); shakeT = Math.max(0, shakeT - dt); }
function render() {
  g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#0a0612'; g.fillRect(0, 0, W, H); if (shakeT > 0) g.translate(Math.round(rnd(-2, 2)), Math.round(rnd(-2, 2)));
  const bi = B ? layers.findIndex(l => l.draw === drawBattle) : 0; for (const l of layers.slice(Math.max(0, bi))) l.draw(); drawParts(); g.setTransform(S, 0, 0, S, 0, 0);
  if (toastS && now < toastS.t) { const w = tw(toastS.s) + 26; box(W / 2 - w / 2, 26, w, 22); txt(toastS.s, W / 2, 31, '#fff3c8', { al: 'center' }); }
  if (fadeA > 0) { g.globalAlpha = Math.min(1, fadeA); g.fillStyle = fadeC; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
}
async function boot() {
  buildSprites(); buildObjects(); buildFaces(); fit(); addEventListener('resize', fit); try { new ResizeObserver(fit).observe(cv.parentElement); } catch { }
  try { await Promise.all(['12px G11', '12px G11B', '10px G9'].map(f => document.fonts.load(f, '가나다 abc'))); } catch { }
  await Native.boot(); try { Object.assign(opt, JSON.parse(store.get('ashenstar.opt')) || {}); } catch { } applyOpt(); requestAnimationFrame(frame); toTitle(); setTimeout(Ads.boot, 1200);
}
boot();
