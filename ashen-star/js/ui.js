'use strict';
// 입력, 층(layer) 스택, 글자, 창, 대화, 목록
const layers = [];
let now = 0, SPEED = 1, FAST = false;
const top_ = () => layers[layers.length - 1];
const push = l => (layers.push(l), l), drop = l => { const i = layers.indexOf(l); if (i >= 0) layers.splice(i, 1); };
const held = new Set();
function key(k) { const l = top_(); if (l && l.key) l.key(k); }
const F11 = '12px G11', F9 = '10px G9', FB = '12px G11B', FT = '24px G11B';
function txt(s, x, y, c = '#fdf6e3', o = {}) {
  g.font = o.f || F11; g.textAlign = o.al || 'left'; g.textBaseline = 'alphabetic'; x = Math.round(x); y = Math.round(y) + (o.f === F9 ? 9 : o.f === FT ? 21 : 10);
  if (o.sh !== 0) { g.fillStyle = o.sh || 'rgba(12,6,24,.75)'; g.fillText(s, x + 1, y + 1); if (o.ol) { g.fillText(s, x - 1, y); g.fillText(s, x + 1, y); g.fillText(s, x, y - 1); g.fillText(s, x, y + 1); } }
  g.fillStyle = c; g.fillText(s, x, y);
}
const tw = (s, f = F11) => { g.font = f; return g.measureText(s).width; };
function wrap(s, w, f = F11) {
  const out = [];
  for (const para of s.split('\n')) {
    let l = '';
    for (const word of para.split(' ')) {
      const t = l ? l + ' ' + word : word;
      if (tw(t, f) <= w) { l = t; continue; }
      if (l) out.push(l); l = word;
      while (tw(l, f) > w) { let i = l.length; while (i > 1 && tw(l.slice(0, i), f) > w) i--; out.push(l.slice(0, i)); l = l.slice(i); }
    }
    out.push(l);
  }
  return out;
}
function box(x, y, w, h, a = .94) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  g.fillStyle = '#120a1e'; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  g.fillStyle = '#efe0b4'; g.fillRect(x + 2, y + 1, w - 4, h - 2); g.fillRect(x + 1, y + 2, w - 2, h - 4);
  g.fillStyle = '#9a7a44'; g.fillRect(x + 2, y + 2, w - 4, h - 4);
  const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#3a3f86'); q.addColorStop(1, '#231f4e'); g.fillStyle = q; g.fillRect(x + 3, y + 3, w - 6, h - 6);
}
function bar(x, y, w, v, m, c, h = 4) { g.fillStyle = '#120a1e'; g.fillRect(x, y, w, h); const r = clamp(v / m, 0, 1), q = Math.max(v > 0 ? 1 : 0, Math.round((w - 2) * r)); g.fillStyle = c; g.fillRect(x + 1, y + 1, q, h - 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 1, y + 1, q, 1); }
const hpc = u => u.hp / u.max > .5 ? '#5fd068' : u.hp / u.max > .25 ? '#f2c14b' : '#e8504a';
const curs = (x, y) => { const o = Math.floor(now / 180) % 2; g.fillStyle = '#120a1e'; g.beginPath(); g.moveTo(x - 1 + o, y - 2); g.lineTo(x + 7 + o, y + 4); g.lineTo(x - 1 + o, y + 10); g.fill(); g.fillStyle = '#ffd75a'; g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + 5 + o, y + 4); g.lineTo(x + o, y + 8); g.fill(); };

// ── 애니메이션 ──
const tweens = [];
function anim(ms, fn) { if (FAST) { fn && fn(1); return Promise.resolve(); } return new Promise(r => tweens.push({ t: 0, d: ms / SPEED, fn, r })); }
const wait = ms => anim(ms);
function stepTweens(dt) { for (const t of tweens.slice()) { t.t += dt; const p = Math.min(1, t.t / t.d); t.fn && t.fn(p); if (p >= 1) { tweens.splice(tweens.indexOf(t), 1); t.r(); } } }
const parts = [];
function spark(x, y, n, c, o = {}) { if (FAST) return; for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), v = rnd(.2, 1) * (o.v || 50); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), g: o.g || 0, l: rnd(.4, 1) * (o.l || .6), t: 0, c: Array.isArray(c) ? pick(c) : c, s: o.s || 2 }); } }
function stepParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.l) parts.splice(i, 1); } }
function drawParts() { for (const p of parts) { g.globalAlpha = clamp((1 - p.t / p.l) * 1.6, 0, 1); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } g.globalAlpha = 1; }
let fadeA = 0, fadeC = '#0a0612', shakeT = 0, toastS = null;
const fade = (to, ms = 260) => { const f = fadeA; return anim(ms, p => { fadeA = f + (to - f) * p; }); };
const toast = (s, ms = 1900) => { toastS = { s, t: now + ms }; };

// ── 대화 ──
function faceOf(who) { return who && FACE[who]; }
function say(who, text, o = {}) {
  if (FAST) return Promise.resolve();
  const nm = o.n || (NAMES[who] ?? ''), lines = wrap(text, W - 30), pages = []; for (let i = 0; i < lines.length; i += 3) pages.push(lines.slice(i, i + 3));
  return new Promise(res => {
    let pg = 0, ch = 0, t0 = now; const len = () => pages[pg].join('').length;
    const adv = () => { if (ch < len()) { ch = 999; t0 = -1e9; return; } if (++pg >= pages.length) { drop(l); res(); } else { ch = 0; t0 = now; Snd.fx('cur'); } };
    const l = push({
      talk: 1, draw() {
        const bh = 62, y = H - bh - 4, f = faceOf(who); ch = Math.min(len(), Math.floor((now - t0) / 22));
        if (f) { box(5, y - 62, 64, 66); g.save(); g.beginPath(); g.rect(8, y - 59, 58, 60); g.clip(); g.fillStyle = '#6d78b4'; g.fillRect(8, y - 59, 58, 60); g.fillStyle = '#8e9bd0'; g.fillRect(8, y - 59, 58, 26); g.drawImage(f, 9, y - 55); g.restore(); }
        box(4, y, W - 8, bh);
        if (nm) { const nw = tw(nm, FB) + 16; box(f ? 68 : 10, y - 13, nw, 20); txt(nm, (f ? 68 : 10) + 8, y - 9, '#ffe08a', { f: FB }); }
        let n = ch; pages[pg].forEach((s, i) => { txt(s.slice(0, n), 15, y + 11 + i * 15); n = Math.max(0, n - s.length); });
        if (ch >= len()) { const b = Math.floor(now / 250) % 2; g.fillStyle = '#ffd75a'; g.beginPath(); g.moveTo(W - 20, H - 15 + b); g.lineTo(W - 12, H - 15 + b); g.lineTo(W - 16, H - 11 + b); g.fill(); }
      }, key(k) { if (k === 'a' || k === 'b') adv(); }, tap: adv
    });
  });
}
const narr = s => say('', s);

// ── 목록 ── items: [{t, r, off, c}] → 고른 번호, 취소 -1
function menu(items, o = {}) {
  const rh = o.rh || 17, w = Math.min(W - 6, Math.max(o.w || 64, ...items.map(i => o.w ? (i.r ? tw(i.t) + tw(i.r, F9) + (i.ic != null ? 54 : 36) : 0) : tw(i.t) + (i.r ? tw(i.r) + 16 : 0) + (i.ic != null ? 53 : 34)))), max = o.max || Math.floor((H - 40) / rh), n = Math.min(items.length, max), th = o.title ? 17 : 0, h = n * rh + 13 + th;
  const x = clamp(o.x ?? (W - w) / 2, 3, W - w - 3), y = clamp(o.y ?? (H - h) / 2, 3, H - h - 3);
  let i = clamp(o.sel || 0, 0, items.length - 1), off = clamp(i - n + 1, 0, 99);
  return new Promise(res => {
    const end = v => { drop(l); res(v); };
    const ok = () => { if (!items[i] || items[i].off) { Snd.fx('no'); return; } Snd.fx('ok'); end(i); };
    const l = push({
      items, draw() {
        o.under && o.under(); box(x, y, w, h);
        if (o.title) txt(o.title, x + 10, y + 7, '#ffe08a', { f: FB });
        for (let q = 0; q < n; q++) {
          const it = items[q + off], yy = y + 7 + th + q * rh; if (!it) continue;
          if (q + off === i) { g.fillStyle = 'rgba(255,224,138,.16)'; g.fillRect(x + 5, yy - 2, w - 10, rh - 1); curs(x + 8, yy + 2); }
          const ix = it.ic != null ? 38 : 20; if (it.ic) itemPic(it.ic, x + 18, yy - 2);
          const rs = it.r && ix + tw(it.t) + tw(it.r) + 14 > w, ts = rs && ix + tw(it.t) + tw(it.r, F9) + 14 > w; // 자리가 모자라면 오른쪽 글자, 그다음 이름을 작게
          txt(it.t, x + ix, yy + 1, it.off ? '#8a86a8' : it.c || '#fdf6e3', { f: ts ? F9 : F11 }); if (it.r) txt(it.r, x + w - 10, yy + 1, it.off ? '#8a86a8' : it.rc || '#cfe0ff', { al: 'right', f: rs ? F9 : F11 });
        }
        for (let q = 0; q < n; q++) if (items[q + off]?.mark) txt('!', x + w - 16, y + 7 + th + q * rh - (Math.floor(now / 260) % 2), '#ffb04a', { al: 'center', f: FB, ol: 1 }); // 다음 목적지
        if (off > 0) txt('▲', x + w - 14, y - 1, '#ffd75a', { f: F9 }); if (off + n < items.length) txt('▼', x + w - 14, y + h - 9, '#ffd75a', { f: F9 });
        o.info && o.info(i, x, y, w, h);
      },
      key(k) {
        if (k === 'up' || k === 'down') { i = (i + (k === 'up' ? -1 : 1) + items.length) % items.length; off = clamp(off, i - n + 1, i); Snd.fx('cur'); }
        else if ((k === 'left' || k === 'right') && items.length > n) { i = clamp(i + (k === 'left' ? -n : n), 0, items.length - 1); off = clamp(off, i - n + 1, i); Snd.fx('cur'); }
        else if ((k === 'left' || k === 'right') && o.tabs) { Snd.fx('cur'); drop(l); res(k === 'left' ? -2 : -3); }
        else if (k === 'a') ok(); else if ((k === 'b' || k === 'menu') && !o.noCancel) { Snd.fx('no'); end(-1); }
      },
      tap(tx, ty) {
        if (tx < x || tx > x + w || ty < y || ty > y + h) { if (!o.noCancel) { Snd.fx('no'); end(-1); } return; }
        if (off > 0 && ty < y + 8 + (o.title ? 0 : 2)) return l.key('left'); if (off + n < items.length && ty > y + h - 8) return l.key('right');
        const q = Math.floor((ty - y - 5 - th) / rh) + off; if (q < off || q >= Math.min(items.length, off + n)) return;
        if (o.info && q !== i) { i = q; Snd.fx('cur'); return; } i = q; ok();
      }
    });
  });
}
const ask = async (who, text, opts, cancel) => { // cancel: 취소 단추를 눌렀을 때 고른 것으로 칠 번호
  if (FAST) return 0;
  let r = 0; const lay = { lines: wrap(text, W - 30).slice(0, 3) }, f = faceOf(who), nm = NAMES[who] ?? '', y = H - 66;
  r = await menu(opts.map(t => ({ t })), {
    x: W - 8, y: y - opts.length * 17 - 16, noCancel: cancel == null, under() {
      if (f) { box(5, y - 62, 64, 66); g.fillStyle = '#6d78b4'; g.fillRect(8, y - 59, 58, 60); g.drawImage(f, 9, y - 55); }
      box(4, y, W - 8, 62); if (nm) { box(f ? 68 : 10, y - 13, tw(nm, FB) + 16, 20); txt(nm, (f ? 68 : 10) + 8, y - 9, '#ffe08a', { f: FB }); } lay.lines.forEach((s, i) => txt(s, 15, y + 11 + i * 15));
    }
  }); return r < 0 ? cancel : r;
};
async function panel(draw) { if (FAST) return; await new Promise(r => { const l = push({ draw, key(k) { if (k === 'a' || k === 'b') { drop(l); r(); } }, tap() { drop(l); r(); } }); }); }
