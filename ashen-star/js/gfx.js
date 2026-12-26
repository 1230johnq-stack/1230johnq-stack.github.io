'use strict';
// 화면, 픽셀 래스터라이저, 캐릭터·몬스터·타일 그림. 모든 그림은 코드로 그린다(외부 이미지 없음).
const T = 16;
const cv = document.getElementById('screen'), g = cv.getContext('2d');
let W = 240, H = 256, S = 2;
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function seeded(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return ((s >>> 8) & 0xffffff) / 0x1000000; }; }

function fit() {
  const r = cv.parentElement.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  const dw = r.width * d, dh = r.height * d;
  const v = Math.min(dw / 216, dh / 240);
  S = v < 3 ? Math.max(.5, Math.floor(v * 4) / 4) : Math.floor(v);
  W = Math.min(300, Math.floor(dw / S)); H = Math.min(384, Math.floor(dh / S));
  cv.width = Math.floor(W * S); cv.height = Math.floor(H * S);
  cv.style.width = cv.width / d + 'px'; cv.style.height = cv.height / d + 'px';
}

// ── 색 ──
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const toHex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const dk = (c, t = .3) => mix(c, '#1a1030', t), lt = (c, t = .3) => mix(c, '#fff6d8', t);
const tone = c => [dk(c, .32), c, lt(c, .32)];

class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  ell(cx, cy, rx, ry, c) {
    const t = Array.isArray(c) ? c : null;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry;
      if (nx * nx + ny * ny > 1) continue;
      const l = -nx * .55 - ny * .8;
      this.set(x, y, t ? (l > .42 ? t[2] : l < -.38 ? t[0] : t[1]) : c);
    }
    return this;
  }
  poly(p, c) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      let k = false; const px = x + .5, py = y + .5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) k = !k;
      }
      if (k) this.set(x, y, c);
    }
    return this;
  }
  line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w, c);
    return this;
  }
  rows(rs, pal, ox = 0, oy = 0) {
    rs.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = pal[r[x]]; if (c) this.set(ox + x, oy + y, c); } });
    return this;
  }
  outline(c = '#1b1226') {
    const o = this.d.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!this.d[y * this.w + x] && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) o[y * this.w + x] = c;
    this.d = o; return this;
  }
  flip() { const o = new Px(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) o.d[y * this.w + x] = this.d[y * this.w + this.w - 1 - x]; return o; }
  cv() {
    const c = mkCanvas(this.w, this.h), k = c.getContext('2d');
    this.d.forEach((v, i) => { if (v) { k.fillStyle = v; k.fillRect(i % this.w, Math.floor(i / this.w), 1, 1); } });
    return c;
  }
}

// ── 사람 스프라이트 ── 방향: 0 아래, 1 왼쪽, 2 오른쪽, 3 위
const BODY = {
  down: ['....HHHHHH....', '..HHHhhHHHHH..', '.HHHhhHHHHHHH.', '.HHhHHHHHHHHH.', '.HHSHHSSHHSHH.', '.HHSSSSSSSSHH.', '.HSSESSSSESSH.', '.HSSESSSSESSH.', '..SSSSSSSSSS..', '...sSSSSSSs...',
    '..CCCAAAACCC..', '.CCCCCAACCCCC.', '.CcCCCCCCCCcC.', '.SscCCCCCCcsS.', '...AAAGGAAA...', '...cCCCCCCc...'],
  up: ['....HHHHHH....', '..HHHhhHHHHH..', '.HHHhhHHHHHHH.', '.HHhHHHHHHHHH.', '.HHHHHHHHHHHH.', '.HHHHHHHHHHHH.', '.HHHHHHHHHHHH.', '.HHHHHHHHHHHH.', '..HHHHHHHHHH..', '...jHHHHHHj...',
    '..CCCCCCCCCC..', '.CCCCCCCCCCCC.', '.CcCCCCCCCCcC.', '.SscCCCCCCcsS.', '...AAAAAAAA...', '...cCCCCCCc...'],
  left: ['....HHHHHH....', '..HHHhhHHHHH..', '..HHhhHHHHHHH.', '.HHHHHHHHHHHH.', '.HSSHHHHHHHHH.', '.SSSSHHSHHHHH.', '.SESSSHSHHHHH.', '.SESSSSSHHHH..', '..SSSSSSHHH...', '...SSSSSs.....',
    '....CCCCCC....', '...CCCCCCCC...', '...CCcCCCCc...', '...CCsSCCCc...', '...AAAAAAAA...', '...CCCCCCCc...']
};
const LEGS = {
  down: [['...PPP..PPP...', '...PPP..PPP...', '...BBB..BBB...'], ['...PPP..PPP...', '...BBB..PPP...', '........BBB...'], ['...PPP..PPP...', '...PPP..BBB...', '...BBB........']],
  left: [['....PPPPPP....', '....PPPPPP....', '....BBBBB.....'], ['...PPP..PPP...', '..PPP....PPP..', '..BBB....BBB..'], ['....PPPPP.....', '.....PPPP.....', '....BBBB......']]
};
LEGS.up = LEGS.down;

function person(o) {
  const pal = { H: o.hair, h: lt(o.hair, .35), j: dk(o.hair, .3), S: o.skin || '#f4c69c', s: dk(o.skin || '#f4c69c', .22), E: o.eye || '#2b1c3a', C: o.cloth, c: dk(o.cloth, .28), A: o.acc || dk(o.cloth, .5), G: '#f2cf5b', P: o.pants || '#4a4260', B: o.boots || '#5a3626' };
  const st = o.st || '';
  const has = k => st.includes(k);
  const frames = [];
  for (let d = 0; d < 4; d++) {
    const nm = ['down', 'left', 'left', 'up'][d], fr = [];
    for (let f = 0; f < 3; f++) {
      let p = new Px(18, 24);
      const by = f && nm !== 'left' ? 0 : 0;
      if (has('cape')) {
        const c = o.cape || '#8f2f3f';
        if (nm === 'down') p.rect(2, 13, 2, 7, dk(c)).rect(14, 13, 2, 7, dk(c));
        if (nm === 'left') p.poly([[10, 11], [14, 12], [16, 21], [10, 21]], dk(c));
      }
      p.rows(BODY[nm], pal, 2, 2 + by); p.rows(LEGS[nm][f], pal, 2, 18);
      if (has('dress')) { p.rect(4, 17, 10, 1, pal.C).rect(3, 18, 12, 2, pal.C).rect(3, 20, 12, 1, pal.A); p.rect(f === 1 ? 5 : 6, 21, 2, 1, pal.B).rect(f === 2 ? 11 : 10, 21, 2, 1, pal.B); }
      if (has('long')) {
        if (nm === 'down') p.rect(2, 8, 2, 7, pal.H).rect(14, 8, 2, 7, pal.H).set(2, 15, pal.j).set(15, 15, pal.j);
        if (nm === 'left') p.rect(10, 9, 5, 7, pal.H).rect(11, 16, 3, 1, pal.j).rect(13, 9, 1, 6, pal.j);
        if (nm === 'up') p.rect(3, 9, 12, 7, pal.H).rect(4, 16, 10, 1, pal.j).rect(8, 10, 1, 6, pal.j).rect(11, 11, 1, 4, pal.h);
      }
      if (has('spiky')) { p.set(4, 2, pal.H).set(5, 1, pal.H).set(8, 1, pal.h).set(9, 1, pal.H).set(12, 1, pal.H).set(13, 2, pal.H).set(2, 5, pal.H).set(15, 5, pal.H); }
      if (has('band') && nm !== 'x') { p.rect(3, 5, 12, 1, o.band || '#c23b46'); if (nm === 'left') p.rect(15, 5, 2, 1, o.band || '#c23b46').set(16, 6, o.band || '#c23b46'); }
      if (has('beard')) {
        const b = o.beard || o.hair;
        if (nm === 'down') p.rect(4, 9, 10, 1, b).rect(4, 10, 10, 3, b).rect(6, 13, 6, 1, dk(b)).rect(7, 10, 4, 1, dk(b));
        if (nm === 'left') p.rect(4, 10, 6, 3, b).rect(4, 13, 4, 1, dk(b));
      }
      if (has('hat')) {
        const c = o.hat || '#6b4a2f';
        p.rect(4, 1, 10, 4, c).rect(4, 1, 4, 1, lt(c)).rect(1, 5, 16, 1, dk(c)).rect(4, 4, 10, 1, o.acc || '#d9b44a');
      }
      if (has('witch')) {
        const c = o.hat || '#4d3a86';
        p.rect(6, 0, 5, 2, c).rect(5, 2, 8, 3, c).rect(1, 5, 16, 1, dk(c)).rect(5, 4, 8, 1, '#f2cf5b').set(6, 1, lt(c)).set(6, 2, lt(c));
      }
      if (has('helm')) {
        const c = o.helm || '#9aa3b5';
        p.rect(4, 2, 10, 2, c).rect(3, 4, 12, 3, c).rect(5, 2, 4, 1, lt(c)).rect(3, 6, 12, 1, dk(c));
        if (nm === 'down') p.rect(3, 7, 2, 4, c).rect(13, 7, 2, 4, c).rect(8, 6, 2, 3, dk(c));
        if (nm === 'left') p.rect(9, 7, 6, 4, c).rect(9, 7, 1, 4, dk(c));
        if (nm === 'up') p.rect(3, 7, 12, 4, c).rect(3, 10, 12, 1, dk(c));
        if (has('plume')) p.rect(8, 0, 2, 2, o.acc || '#c23b46').rect(9, 1, 4, 1, o.acc || '#c23b46');
      }
      if (has('full')) { // 투구 전체 가림
        const c = o.helm || '#4b4a58', e = o.glow || '#ff6a3c';
        p.rect(4, 2, 10, 1, c).rect(3, 3, 12, 8, c).rect(4, 11, 10, 1, dk(c)).rect(4, 3, 4, 1, lt(c));
        if (nm === 'down') p.rect(4, 7, 10, 2, '#120c18').rect(5, 7, 2, 1, e).rect(11, 7, 2, 1, e);
        if (nm === 'left') p.rect(3, 7, 6, 2, '#120c18').rect(4, 7, 2, 1, e);
        p.rect(3, 1, 1, 3, lt(c)).rect(14, 1, 1, 3, lt(c));
      }
      if (has('hood')) {
        const c = o.hood || o.cloth;
        p.rect(5, 1, 8, 1, c).rect(3, 2, 12, 3, c).rect(2, 4, 2, 7, c).rect(14, 4, 2, 7, dk(c)).rect(5, 1, 3, 1, lt(c));
        if (nm === 'up') p.rect(2, 4, 14, 8, c).rect(3, 11, 12, 1, dk(c));
        if (nm === 'left') p.rect(9, 4, 6, 8, c);
      }
      if (has('cape') && nm === 'up') { const c = o.cape || '#8f2f3f'; p.rect(4, 12, 10, 9, c).rect(4, 12, 1, 9, lt(c)).rect(8, 13, 1, 8, dk(c)).rect(13, 12, 1, 9, dk(c)); }
      if (has('apron') && nm !== 'up') p.rect(nm === 'left' ? 5 : 6, 14, nm === 'left' ? 4 : 6, 5, '#efe6d2');
      if (has('mask') && nm !== 'up') p.rect(nm === 'left' ? 3 : 4, 9, nm === 'left' ? 6 : 10, 2, o.mask || '#3b3446');
      if (has('glass') && nm === 'down') p.rect(5, 8, 3, 1, '#bfe6ff').rect(10, 8, 3, 1, '#bfe6ff').rect(8, 8, 2, 1, '#3a3040');
      if (d === 2) p = p.flip();
      fr.push(p.outline().cv());
    }
    frames.push(fr);
  }
  return { kind: 'person', w: 18, h: 24, frames };
}

// ── 몬스터 ── f: 0/1 숨쉬기 프레임, 왼쪽을 보는 그림
const MON = {
  slime(f, c = '#4fa8d8') {
    const p = new Px(24, 20), t = tone(c), q = f ? 1 : 0;
    p.ell(12, 13 + q * .5, 9 + q, 6.5 - q * .6, t).ell(12, 9 + q, 5, 4, t);
    p.rect(11, 3 + q, 2, 3, t[1]).rect(8, 11 + q, 2, 3, '#20183a').rect(13, 11 + q, 2, 3, '#20183a').set(8, 11 + q, '#fff').set(13, 11 + q, '#fff');
    p.rect(9, 15, 5, 1, t[0]).set(7, 8 + q, '#fff').set(8, 7 + q, '#fff'); return p.outline();
  },
  mush(f, c = '#c04a5c') {
    const p = new Px(24, 24), q = f;
    p.rect(8, 13, 8, 8, '#f0dfbe').rect(14, 13, 2, 8, '#cbb28c').rect(7, 20, 4, 2, '#a98a62').rect(13, 20, 4, 2, '#a98a62');
    p.ell(12, 9 + q, 10, 7.5, tone(c)).rect(2, 13 + q, 20, 2, null).rect(4, 12 + q, 16, 1, dk(c, .5));
    p.ell(8, 6 + q, 2, 1.6, '#ffe9b8').ell(15, 5 + q, 2.4, 1.8, '#ffe9b8').ell(18, 10 + q, 1.5, 1.4, '#ffe9b8').ell(11, 10 + q, 1.4, 1.2, '#ffe9b8');
    p.rect(9, 15, 1, 3, '#241832').rect(13, 15, 1, 3, '#241832').line(8, 14, 10, 15, '#241832').line(13, 15, 14, 14, '#241832').rect(10, 19, 3, 1, '#8a4a4a'); return p.outline();
  },
  wolf(f, c = '#7d7f92', e = '#ffcf4a') {
    const p = new Px(28, 22), t = tone(c), q = f;
    p.line(23, 9, 26, 4 + q, t[1], 2);
    p.ell(16, 11, 8, 4.5, t).rect(9, 14, 2, 6, t[1]).rect(12, 14, 2, 5 + q, t[0]).rect(19, 13, 3, 7, t[1]).rect(22, 13, 2, 6 - q, t[0]);
    p.ell(8, 9 + q, 5, 4.2, t).poly([[4, 7 + q], [5, 1 + q], [8, 5 + q]], t[1]).poly([[8, 6 + q], [11, 1 + q], [12, 7 + q]], t[0]);
    p.rect(1, 10 + q, 5, 3, t[2]).rect(1, 10 + q, 2, 1, '#241832').rect(5, 8 + q, 2, 1, e).rect(2, 13 + q, 4, 1, '#fff').set(3, 13 + q, '#8a2a3a');
    p.line(11, 6, 20, 7, t[0]); return p.outline();
  },
  bat(f, c = '#6a4a8c') {
    const p = new Px(28, 20), t = tone(c), y = f ? 3 : 0;
    p.poly([[11, 9], [6, 3 + y * 2], [1, 5 + y * 2], [2, 12 + y], [5, 10 + y], [7, 13], [10, 12]], t[0]).poly([[17, 9], [22, 3 + y * 2], [27, 5 + y * 2], [26, 12 + y], [23, 10 + y], [21, 13], [18, 12]], t[0]);
    p.ell(14, 10, 4.5, 5, t).poly([[10, 7], [10, 2], [13, 6]], t[1]).poly([[15, 6], [18, 2], [18, 7]], t[1]);
    p.rect(11, 9, 2, 2, '#ffdf5a').rect(15, 9, 2, 2, '#ffdf5a').set(12, 13, '#fff').set(15, 13, '#fff'); return p.outline();
  },
  scorp(f, c = '#b8492f') {
    const p = new Px(28, 24), t = tone(c), q = f;
    p.line(20, 15, 24, 10, t[1], 3).line(24, 10, 22, 4 + q, t[1], 3).line(21, 4 + q, 16, 3 + q, t[2], 2).rect(14, 4 + q, 2, 3, '#f5e6a0');
    p.ell(15, 16, 7, 4, t).line(12, 14, 12, 19, t[0]).line(16, 13, 16, 19, t[0]);
    for (const x of [11, 15, 19]) p.line(x, 19, x - 2 + q, 22, t[0]);
    p.line(8, 15, 4, 11 + q, t[1], 2).ell(4, 9 + q, 3, 2.6, t).rect(1, 8 + q, 3, 1, null).line(9, 18, 5, 18 - q, t[1], 2).ell(4, 18 - q, 3, 2.4, t).rect(1, 18 - q, 3, 1, null);
    p.set(9, 14, '#ffe36a').set(11, 13, '#ffe36a'); return p.outline();
  },
  rock(f, c = '#9a7f6a') {
    const p = new Px(26, 24), t = tone(c), q = f;
    p.poly([[6, 6 + q], [13, 2 + q], [20, 5 + q], [22, 14], [18, 19], [8, 19], [4, 14]], t[1]).poly([[6, 6 + q], [13, 2 + q], [12, 8 + q], [7, 11]], t[2]).poly([[20, 5 + q], [22, 14], [18, 19], [15, 12]], t[0]);
    p.rect(1, 11 + q, 5, 6, t[1]).rect(1, 11 + q, 3, 1, t[2]).rect(21, 11 - q, 4, 6, t[0]).rect(7, 19, 4, 3, t[0]).rect(15, 19, 4, 3, t[0]);
    p.rect(8, 10 + q, 3, 2, '#ffe36a').rect(13, 10 + q, 3, 2, '#ffe36a').line(9, 15, 14, 15, '#2a1c2a'); return p.outline();
  },
  ghost(f, c = '#8fd0c8') {
    const p = new Px(24, 26), t = tone(c), q = f;
    p.ell(12, 9 + q, 7, 7.5, t).poly([[5, 9 + q], [19, 9 + q], [21, 22], [17, 19 + q], [14, 24], [11, 20 - q], [7, 24], [6, 18]], t[1]).rect(16, 10 + q, 2, 8, t[0]);
    p.rect(8, 8 + q, 2, 4, '#17122a').rect(13, 8 + q, 2, 4, '#17122a').ell(11.5, 15 + q, 1.6, 2, '#17122a').line(5, 14, 1, 16 + q, t[2], 2).line(19, 14, 22, 12 + q, t[0], 2);
    p.rect(6, 2 + q, 12, 2, '#d9a23a').rect(8, 0 + q, 8, 2, '#d9a23a').rect(10, 1 + q, 3, 2, '#fff3b0'); return p.outline('#143038');
  },
  spirit(f, c = '#9fdcf5') {
    const p = new Px(26, 26), t = tone(c), q = f;
    p.poly([[13, 1 + q], [18, 9], [25, 8 + q], [19, 14], [22, 23], [13, 18], [4, 23], [7, 14], [1, 8 + q], [8, 9]], t[1]).poly([[13, 1 + q], [13, 18], [4, 23], [7, 14], [1, 8 + q], [8, 9]], t[2]);
    p.ell(13, 12, 4.5, 4.5, ['#5fa8dc', '#eafcff', '#ffffff']).rect(10, 11, 2, 3, '#23407a').rect(14, 11, 2, 3, '#23407a'); return p.outline('#23407a');
  },
  golem(f, c = '#7a7488', k = '#e25fc0') {
    const p = new Px(52, 50), t = tone(c), q = f, r = tone(k);
    p.rect(14, 38, 9, 10, t[1]).rect(29, 38, 9, 10, t[0]).rect(12, 46, 12, 3, t[0]).rect(28, 46, 12, 3, t[0]);
    p.poly([[10, 14 + q], [26, 8 + q], [42, 14 + q], [40, 32], [32, 40], [20, 40], [12, 32]], t[1]).poly([[10, 14 + q], [26, 8 + q], [24, 24], [14, 30]], t[2]).poly([[42, 14 + q], [40, 32], [32, 40], [32, 22]], t[0]);
    p.ell(7, 20 + q, 6, 7, t).ell(45, 20 + q, 6, 7, t).rect(2, 26 + q, 9, 13, t[1]).rect(41, 26 + q, 9, 13, t[0]).ell(6, 40 + q, 6, 5, t).ell(46, 40 + q, 6, 5, t);
    p.ell(26, 9 + q, 8, 7, t).rect(20, 8 + q, 4, 3, '#fff0a0').rect(28, 8 + q, 4, 3, '#fff0a0').rect(18, 6 + q, 16, 2, t[0]);
    p.poly([[26, 18 + q], [32, 25], [26, 34], [20, 25]], r[1]).poly([[26, 18 + q], [26, 34], [20, 25]], r[2]);
    for (const [x, y, h] of [[6, 4, 11], [12, 1, 10], [42, 1, 11], [47, 5, 10]]) p.poly([[x, y + q], [x + 3, y + h + q], [x - 3, y + h + q]], r[1]).line(x, y + 2 + q, x - 1, y + h - 1 + q, r[2]);
    return p.outline();
  },
  king(f) {
    const p = new Px(64, 60), a = tone('#4a4456'), q = f, em = ['#c23a1c', '#ff7a2c', '#ffd35a'];
    p.poly([[20, 16], [44, 16], [58, 58], [48, 54], [42, 59], [32, 54], [22, 59], [16, 54], [6, 58]], a[0]).poly([[22, 18], [40, 18], [46, 56], [32, 52], [18, 56]], a[1]);
    p.ell(14, 23 + q, 9, 7, a).ell(50, 23 + q, 9, 7, a).poly([[6, 20 + q], [2, 8 + q], [14, 17 + q]], a[2]).poly([[58, 20 + q], [62, 8 + q], [50, 17 + q]], a[1]);
    p.line(9, 28 + q, 5, 42 + q, a[1], 5).line(53, 28 + q, 57, 42 + q, a[0], 5).ell(7, 44 + q, 4, 4, a).ell(58, 44 + q, 4, 4, a);
    p.ell(32, 13 + q, 9, 9.5, a).rect(25, 11 + q, 14, 6, '#0e0914').rect(26, 13 + q, 4, 2, em[2]).rect(34, 13 + q, 4, 2, em[2]).set(26, 12 + q, em[1]).set(37, 12 + q, em[1]);
    for (const [x, h] of [[23, 7], [27, 10], [32, 13], [36, 10], [40, 7]]) p.poly([[x - 2, 7 + q], [x, 7 - h * .55 + q], [x + 2, 7 + q]], em[1]).set(x, 6 + q, em[2]);
    p.ell(32, 32, 6, 7, em).ell(32, 32, 3, 4, ['#ffd35a', '#fff3b0', '#ffffff']);
    p.line(32, 40, 30, 52, em[0]).line(24, 30, 20, 46, em[0]).line(40, 30, 45, 47, em[0]).line(26, 26, 20, 20, em[1]).line(38, 26, 44, 20, em[1]);
    return p.outline('#140a16');
  },
  cat(f) {
    const p = new Px(18, 16), c = tone('#e8963c');
    p.ell(10, 10, 5, 3.6, c).ell(5, 6, 3.8, 3.4, c).poly([[2, 5], [2, 1], [5, 4]], c[1]).poly([[5, 4], [8, 1], [8, 5]], c[1]).line(14, 9, 16, 4 + f, c[1], 1).rect(7, 12, 1, 3, c[1]).rect(12, 12, 1, 3, c[0]).set(3, 6, '#20183a').set(6, 6, '#20183a').set(4, 7, '#f7a7a0'); return p.outline();
  }
};
function monster(name, ...a) {
  const l = [0, 1].map(f => MON[name](f, ...a));
  return { kind: 'mon', w: l[0].w, h: l[0].h, frames: [l.map(p => p.cv()), l.map(p => p.flip().cv())] };
}

// ── 스프라이트 등록 ──
const SPR = {};
const LOOK = {
  rian: { hair: '#8a4b2a', cloth: '#2f6fae', acc: '#e8d9a8', pants: '#e3d7bd', cape: '#b3323f', st: 'spiky cape' },
  sera: { hair: '#c9a5e8', cloth: '#6a4bb0', acc: '#f2cf5b', hat: '#4d3a86', st: 'long dress witch', eye: '#3a2a80' },
  dorn: { hair: '#b8622c', cloth: '#7b5a3a', acc: '#3b2c26', pants: '#4b4b5a', skin: '#e0a67c', helm: '#8c93a5', st: 'beard helm' },
  pio: { hair: '#f0c24a', cloth: '#3f8a4e', acc: '#7a4b2a', pants: '#6a5236', st: 'spiky band', band: '#e2733a' },
  hark: { hair: '#5a5a68', cloth: '#5b5668', acc: '#8f2f2a', pants: '#3a3644', boots: '#2a2632', helm: '#57536a', cape: '#6d2a2a', st: 'full cape' },
  harkf: { hair: '#9a9aa6', cloth: '#5b5668', acc: '#8f2f2a', pants: '#3a3644', cape: '#6d2a2a', st: 'cape beard', beard: '#8a8a96' },
  belkas: { hair: '#dcdce8', cloth: '#ece7dc', acc: '#a5822e', skin: '#ecd0b8', st: 'long dress glass', eye: '#a03030' },
  marta: { hair: '#d8d4d0', cloth: '#8a4f6a', acc: '#efe6d2', st: 'dress' },
  bardo: { hair: '#30283a', cloth: '#7a2f34', acc: '#2a2028', skin: '#d99c74', st: 'beard band', band: '#d9b44a' },
  bandit: { hair: '#4a3a34', cloth: '#6b5a48', acc: '#2f2620', st: 'band mask', band: '#8f2f2a', mask: '#8f2f2a' },
  archer: { hair: '#3a4a34', cloth: '#4e6b48', acc: '#2f2620', st: 'hood mask', mask: '#2f3b2c' },
  ashman: { hair: '#444', cloth: '#6b6474', acc: '#a33a24', pants: '#3f3a48', boots: '#2a2632', helm: '#7a7486', st: 'full' },
  ashmage: { hair: '#444', cloth: '#7a3230', acc: '#e08a3c', skin: '#8a8494', eye: '#ffb03c', st: 'hood dress' },
  man: { hair: '#5a3a24', cloth: '#8a6a3c', st: '' }, man2: { hair: '#2e2a38', cloth: '#4d7a80', st: 'hat' },
  woman: { hair: '#a8552c', cloth: '#c4694f', acc: '#efe6d2', st: 'long dress apron' }, woman2: { hair: '#3a2c48', cloth: '#4f8a6a', st: 'long dress' },
  merchant: { hair: '#6a4a2a', cloth: '#a5822e', hat: '#8f2f3f', st: 'hat apron' }, smith: { hair: '#4a3024', cloth: '#5a5a68', skin: '#d99c74', st: 'beard apron' },
  elder: { hair: '#e4e0d8', cloth: '#5b6a8a', st: 'beard' }, yura: { hair: '#e8eef8', cloth: '#5c8ab8', acc: '#f0f6ff', st: 'long dress hood', hood: '#8fb4d8' },
  boy: { hair: '#c8842c', cloth: '#d25a4a', st: 'spiky' }, girl: { hair: '#6a3a24', cloth: '#e8a0b0', st: 'long dress' },
  miner: { hair: '#4a3a30', cloth: '#a56a34', helm: '#d9a23a', st: 'helm' }, sailor: { hair: '#2e2a38', cloth: '#e8e4da', acc: '#2f6fae', pants: '#2f4a7a', st: 'band', band: '#2f6fae' },
  guard: { hair: '#4a3a30', cloth: '#7d3040', acc: '#d9b44a', helm: '#a8b0c0', st: 'helm plume' }, snowman: { hair: '#6a5a4a', cloth: '#7a94b0', hood: '#b8c8d8', st: 'hood' }
};
function buildSprites() {
  for (const k in LOOK) SPR[k] = person(LOOK[k]);
  Object.assign(SPR, {
    slime: monster('slime'), slime2: monster('slime', '#d86a5a'), mush: monster('mush'), wolf: monster('wolf'), icewolf: monster('wolf', '#a9c8e4', '#e0405a'), ashwolf: monster('wolf', '#5a4a58', '#ff7a2c'),
    bat: monster('bat'), crybat: monster('bat', '#c25aa8'), scorp: monster('scorp'), rock: monster('rock'), ghost: monster('ghost'), ashghost: monster('ghost', '#a8909a'), spirit: monster('spirit'),
    golem: monster('golem'), king: monster('king'), cat: monster('cat')
  });
}
// 발밑 중앙(x,y) 기준으로 그린다
function drawSpr(k, name, x, y, dir = 0, frame = 0, opt = {}) {
  const s = SPR[name]; if (!s) return;
  const c = s.kind === 'person' ? s.frames[dir][frame % 3] : s.frames[dir === 2 ? 1 : 0][frame % 2];
  const sc = opt.scale || 1, w = s.w * sc, h = s.h * sc;
  if (!opt.noShadow) { k.fillStyle = 'rgba(16,8,28,.3)'; k.beginPath(); k.ellipse(x, y - 1, w * .36, w * .13, 0, 0, 7); k.fill(); }
  const dx = Math.round(x - w / 2), dy = Math.round(y - h + 1 - (opt.lift || 0));
  if (opt.alpha != null) k.globalAlpha = opt.alpha;
  k.drawImage(opt.white ? whiten(c) : c, dx, dy, w, h);
  k.globalAlpha = 1;
}
const wh = new Map();
function whiten(c) {
  if (!wh.has(c)) { const o = mkCanvas(c.width, c.height), k = o.getContext('2d'); k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff'; k.fillRect(0, 0, o.width, o.height); wh.set(c, o); }
  return wh.get(c);
}

// ── 초상화 56x56 ──
const FACE = {};
function portrait(o) {
  const p = new Px(56, 56), sk = o.skin || '#f7cda6', sd = dk(sk, .2), h = tone(o.hair), c = tone(o.cloth);
  if (o.back) o.back(p, h, c);
  p.poly([[6, 56], [9, 46], [20, 42], [36, 42], [47, 46], [50, 56]], c[1]).poly([[36, 42], [47, 46], [50, 56], [40, 56]], c[0]).poly([[9, 46], [20, 42], [18, 46], [10, 49]], c[2]);
  p.rect(23, 36, 10, 9, sd).poly([[22, 42], [34, 42], [28, 49]], sd);
  if (o.collar) p.poly([[17, 43], [23, 41], [28, 50], [24, 52]], o.collar).poly([[39, 43], [33, 41], [28, 50], [32, 52]], dk(o.collar, .15));
  p.ell(14, 27, 2.6, 4, sd).ell(42, 27, 2.6, 4, sd);
  p.ell(28, 24, 13.5, 14, sk).poly([[15, 26], [41, 26], [38, 35], [31, 41], [25, 41], [18, 35]], sk).poly([[41, 24], [38, 35], [31, 41], [35, 34], [38, 26]], sd);
  const e = o.eye || '#3a6ea8', ey = o.ey || 26, sm = o.small;
  for (const s of [-1, 1]) {
    const x = 28 + s * 7.5 - 2.5, eh = sm ? 4 : 7;
    p.rect(x, ey, 5, eh, '#fffaf0').rect(x + (s < 0 ? 1 : 1), ey, 3, eh, e).rect(x + 1, ey, 3, Math.ceil(eh / 2) - 1, dk(e, .5)).rect(x + 1, ey + 1, 1, 2, '#fff').rect(x - (s < 0 ? 1 : 0), ey - 1, 6, 1, '#2a1a2e').set(s < 0 ? x - 1 : x + 5, ey, '#2a1a2e').set(x + 3, ey + eh - 1, lt(e, .5));
    const by = ey - 4, q = o.brow || 0;
    p.line(x - (s < 0 ? 1 : 0), by + (s < 0 ? 0 : q), x + (s < 0 ? 4 : 5), by + (s < 0 ? q : 0), dk(o.hair, .45));
  }
  p.set(28, 34, sd).set(29, 34, sd).set(28, 33, sd);
  if (o.mouth === 'grin') p.rect(24, 36, 8, 1, '#8a3a3a').rect(25, 37, 6, 1, '#fff').set(23, 35, '#8a3a3a'); else if (o.mouth === 'smile') p.rect(26, 37, 5, 1, '#a34a44').set(25, 36, '#a34a44').set(31, 36, '#a34a44'); else p.rect(26, 37, 5, 1, '#a34a44');
  if (o.blush) p.rect(16, 33, 3, 1, '#f0958a').rect(37, 33, 3, 1, '#f0958a');
  if (o.front) o.front(p, h, c, sk);
  return p.outline().cv();
}
const bangs = (p, h, pts) => pts.forEach((q, i) => p.poly(q, i % 3 === 2 ? h[2] : h[1]));
function buildFaces() {
  const cap = (p, h, y = 7) => { p.ell(28, 19, 16, 14, h[1]); for (let j = 24; j < 40; j++) for (let i = 16; i < 40; i++) p.set(i, j, p.get(i, j)); };
  const hairTop = (p, h) => { for (let y = 3; y < 24; y++) for (let x = 10; x < 46; x++) { const nx = (x + .5 - 28) / 16.5, ny = (y + .5 - 20) / 16; if (nx * nx + ny * ny <= 1 && !(Math.abs(nx) < .72 && y > 17)) p.set(x, y, nx < -.1 && ny < -.45 && ny > -.7 ? h[2] : nx > .62 ? h[0] : h[1]); } };
  FACE.rian = portrait({
    hair: '#8a4b2a', cloth: '#2f6fae', collar: '#e8d9a8', eye: '#2f74b8', brow: 1,
    back: (p, h) => p.poly([[2, 56], [8, 44], [48, 44], [54, 56]], '#b3323f'),
    front: (p, h) => { hairTop(p, h); bangs(p, h, [[[14, 14], [24, 12], [18, 27]], [[20, 13], [32, 12], [26, 25]], [[29, 12], [40, 13], [35, 26]], [[36, 12], [43, 14], [41, 29]], [[12, 14], [18, 14], [12, 31]], [[17, 8], [26, 7], [19, 14]]]); p.poly([[14, 12], [7, 8], [18, 6]], h[1]).poly([[18, 7], [17, 0], [26, 5]], h[1]).poly([[26, 5], [31, 0], [34, 6]], h[2]).poly([[34, 6], [43, 2], [41, 11]], h[1]).poly([[42, 11], [50, 11], [43, 19]], h[0]).poly([[11, 14], [5, 17], [12, 22]], h[1]); }
  });
  FACE.sera = portrait({
    hair: '#c9a5e8', cloth: '#6a4bb0', collar: '#f2cf5b', eye: '#7a4bc8', mouth: 'smile', blush: 1,
    back: (p, h) => p.poly([[10, 16], [46, 16], [50, 52], [41, 55], [38, 40], [18, 40], [15, 55], [6, 52]], h[0]).poly([[10, 18], [18, 18], [15, 54], [7, 51]], h[1]),
    front: (p, h) => { hairTop(p, h); bangs(p, h, [[[14, 14], [30, 13], [17, 26]], [[26, 12], [36, 13], [30, 24]], [[33, 12], [43, 14], [40, 26]], [[11, 16], [16, 16], [11, 42]], [[40, 16], [45, 16], [45, 42]]]); const c = tone('#4d3a86'); p.poly([[2, 14], [28, 9], [54, 14], [50, 18], [28, 14], [6, 18]], c[1]).poly([[13, 12], [18, 1], [34, 0], [43, 12], [28, 10]], c[1]).poly([[13, 12], [18, 1], [24, 1], [20, 11]], c[2]).poly([[14, 10], [28, 7], [42, 10], [43, 13], [28, 10], [13, 13]], '#f2cf5b').poly([[28, 5], [30, 8], [33, 9], [30, 10], [28, 13], [26, 10], [23, 9], [26, 8]], '#fff3b0'); }
  });
  FACE.dorn = portrait({
    hair: '#b8622c', cloth: '#7b5a3a', skin: '#e0a67c', eye: '#5a4a2a', small: 1, ey: 25, brow: 2,
    front: (p, h) => { const m = tone('#8c93a5'); p.poly([[13, 28], [18, 33], [28, 34], [38, 33], [43, 28], [44, 42], [36, 53], [28, 55], [20, 53], [12, 42]], h[1]).poly([[34, 36], [44, 36], [42, 44], [36, 53], [30, 54]], h[0]).line(22, 40, 23, 49, h[2]).line(28, 41, 28, 51, h[0]).line(17, 38, 19, 46, h[2]).rect(24, 38, 9, 1, '#7a3030').poly([[19, 34], [28, 32], [37, 34], [35, 38], [28, 36], [21, 38]], h[2]); p.ell(28, 34, 3, 2.4, ['#b87050', '#e09a70', '#f4bc94']); hairTop(p, m); p.rect(11, 18, 34, 3, m[0]).rect(12, 18, 32, 1, m[2]).rect(26, 3, 4, 18, m[0]).rect(26, 3, 1, 18, m[2]); for (const x of [15, 20, 34, 39]) p.rect(x, 19, 2, 1, '#e8d9a8'); p.poly([[12, 14], [3, 9], [2, 2], [8, 6], [15, 8]], '#efe3c8').poly([[44, 14], [53, 9], [54, 2], [48, 6], [41, 8]], '#d8c8a4'); }
  });
  FACE.pio = portrait({
    hair: '#f0c24a', cloth: '#3f8a4e', collar: '#7a4b2a', eye: '#3a9a58', mouth: 'grin', blush: 1,
    front: (p, h) => { hairTop(p, h); bangs(p, h, [[[13, 13], [22, 14], [14, 25]], [[20, 13], [30, 14], [22, 24]], [[30, 13], [42, 13], [38, 25]], [[40, 14], [45, 15], [43, 30]], [[11, 14], [15, 14], [12, 30]]]); p.poly([[11, 13], [28, 10], [45, 13], [45, 17], [28, 14], [11, 17]], '#e2733a').poly([[44, 13], [54, 17], [52, 24], [44, 17]], '#c25a2a'); p.poly([[14, 10], [8, 4], [19, 5]], h[1]).poly([[19, 6], [22, 0], [28, 5]], h[2]).poly([[28, 5], [36, 0], [37, 7]], h[1]).poly([[37, 7], [48, 5], [43, 13]], h[0]); p.rect(20, 32, 1, 1, '#c98a60').rect(35, 32, 1, 1, '#c98a60').rect(18, 31, 1, 1, '#c98a60').rect(37, 31, 1, 1, '#c98a60'); }
  });
  FACE.harkf = portrait({
    hair: '#8a8a98', cloth: '#5b5668', collar: '#6d2a2a', skin: '#e4b48e', eye: '#6a7a8a', small: 1, brow: 1,
    front: (p, h) => { hairTop(p, h); bangs(p, h, [[[14, 14], [22, 13], [15, 28]], [[34, 13], [42, 14], [41, 28]], [[22, 12], [31, 12], [24, 20]]]); p.poly([[16, 34], [22, 36], [28, 35], [34, 36], [40, 34], [36, 42], [28, 45], [20, 42]], h[1]).rect(24, 38, 8, 1, '#7a4a44').line(37, 22, 33, 32, '#b0604c'); }
  });
  FACE.hark = portrait({
    hair: '#57536a', cloth: '#4b475a', collar: '#6d2a2a', skin: '#57536a',
    front: (p) => { const m = tone('#5f5b72'); p.ell(28, 24, 16, 19, m).rect(13, 22, 30, 8, '#120c18').poly([[28, 20], [31, 44], [25, 44]], m[2]).rect(17, 25, 7, 2, '#ff6a3c').rect(32, 25, 7, 2, '#ff6a3c').rect(19, 25, 3, 1, '#ffe08a').rect(34, 25, 3, 1, '#ffe08a').poly([[26, 1], [30, 1], [31, 20], [25, 20]], '#8f2f2a').rect(26, 1, 1, 18, '#c2503f').poly([[13, 20], [8, 8], [16, 12]], m[2]).poly([[43, 20], [48, 8], [40, 12]], m[0]); for (const y of [34, 37, 40]) p.rect(18, y, 6, 1, m[0]).rect(33, y, 5, 1, m[0]); }
  });
  FACE.belkas = portrait({
    hair: '#dcdce8', cloth: '#ece7dc', collar: '#a5822e', skin: '#f0d6c0', eye: '#a03030', small: 1, mouth: 'smile', brow: 0,
    back: (p, h) => p.poly([[11, 14], [45, 14], [48, 50], [8, 50]], h[0]),
    front: (p, h) => { hairTop(p, h); bangs(p, h, [[[27, 10], [15, 13], [13, 30]], [[28, 10], [42, 13], [43, 30]], [[25, 9], [16, 14], [19, 21]]]); p.rect(16, 25, 10, 1, '#c8a03c').rect(16, 31, 10, 1, '#c8a03c').rect(16, 25, 1, 6, '#c8a03c').rect(25, 25, 1, 6, '#c8a03c').rect(31, 25, 10, 1, '#c8a03c').rect(31, 31, 10, 1, '#c8a03c').rect(31, 25, 1, 6, '#c8a03c').rect(40, 25, 1, 6, '#c8a03c').rect(26, 27, 5, 1, '#c8a03c'); }
  });
  FACE.marta = portrait({ hair: '#d8d4d0', cloth: '#8a4f6a', collar: '#efe6d2', skin: '#eec09a', eye: '#6a5a4a', small: 1, mouth: 'smile', back: (p, h) => p.ell(28, 6, 8, 6, h), front: (p, h) => { hairTop(p, h); bangs(p, h, [[[28, 11], [14, 14], [14, 26]], [[28, 11], [42, 14], [42, 26]]]); p.line(18, 32, 21, 34, '#cf9a78').line(38, 32, 35, 34, '#cf9a78'); } });
  FACE.bardo = portrait({ hair: '#30283a', cloth: '#7a2f34', skin: '#d99c74', eye: '#5a2a2a', small: 1, brow: 2, front: (p, h) => { hairTop(p, h); p.rect(12, 15, 32, 5, '#d9b44a').rect(12, 19, 32, 1, '#9a7a2a').poly([[15, 30], [20, 35], [36, 35], [41, 30], [40, 42], [28, 50], [16, 42]], h[1]).rect(23, 38, 10, 2, '#fff').rect(26, 38, 2, 2, '#f2cf5b').line(34, 21, 38, 33, '#a34a44'); } });
  FACE.yura = portrait({ hair: '#e8eef8', cloth: '#5c8ab8', collar: '#f0f6ff', eye: '#4a8ac8', mouth: 'smile', skin: '#fbe2d0', back: (p, h) => p.ell(28, 26, 23, 25, tone('#8fb4d8')), front: (p, h) => { hairTop(p, h); bangs(p, h, [[[14, 13], [29, 12], [16, 28]], [[27, 12], [42, 13], [40, 28]]]); p.poly([[8, 22], [12, 6], [28, 1], [44, 6], [48, 22], [43, 14], [28, 7], [13, 14]], '#8fb4d8'); } });
  // 일반 주민은 도트 얼굴을 확대해 쓴다
  for (const k in LOOK) if (!FACE[k]) { const c = mkCanvas(56, 56), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(SPR[k].frames[0][0], 0, 0, 18, 18, 1, 2, 54, 54); FACE[k] = c; }
}

// ── 지면 타일 ──
const GROUND = {
  g: { c: '#5b9a48' }, p: { c: '#c9a873' }, w: { c: '#3a78b8', solid: 1 }, s: { c: '#b9744c' }, q: { c: '#d09a68' }, n: { c: '#dfe9f3' }, r: { c: '#b9cbdc' }, i: { c: '#9fd0e8' },
  f: { c: '#a87446' }, m: { c: '#6a5a62' }, t: { c: '#5a5264' }, c: { c: '#8f2f3f' }, d: { c: '#9a7048' }, W: { solid: 1 }, v: { c: '#0d0914', solid: 1 }, k: { c: '#b04a24', solid: 1 }
};
const WALLS = { mine: ['#4a3d4a', '#7d6a70', '#2e2430'], temple: ['#3c3548', '#7a7088', '#231d2c'], tower: ['#4c5058', '#8b8f94', '#2c2f36'], canyon: ['#7a3d30', '#5a2a26', '#c97a50'], wood: ['#3a2a30', '#d8b888', '#8a5c38'], snow: ['#eef5fb', '#7f93ab', '#c4d4e4'], altar: ['#2a1a28', '#6a3a40', '#1a0e18'] };
const FAMILY = { p: 'g', q: 's', r: 'n', i: 'n' };
function paintGround(k, t, px, py, R, sz = T) {
  const c = GROUND[t].c || '#000', f = (x, y, w, h, col) => { k.fillStyle = col; k.fillRect(px + x, py + y, w, h); };
  f(0, 0, sz, sz, c);
  const n = m => Math.floor(R() * m), many = (q, fn) => { for (let i = 0; i < q * sz * sz / 256; i++) fn(n(sz - 1), n(sz - 1)); };
  if (t === 'g') { many(5, (x, y) => f(x, y, 2, 1, '#4f8a40')); many(4, (x, y) => { f(x, y, 1, 2, '#74b356'); f(Math.min(sz - 1, x + 1), y + 1, 1, 1, '#467c3a'); }); if (R() < .1) { const cc = pick(['#ffe9a0', '#f5a8b8', '#fff']); const x = 2 + n(sz - 5), y = 2 + n(sz - 5); f(x + 1, y, 1, 3, cc); f(x, y + 1, 3, 1, cc); f(x + 1, y + 1, 1, 1, '#e08a2c'); } }
  else if (t === 'p' || t === 's' || t === 'q') { many(6, (x, y) => f(x, y, 2, 1, dk(c, .1))); many(4, (x, y) => f(x, y, 1, 1, lt(c, .3))); if (R() < .15) { const x = n(sz - 4), y = n(sz - 3); f(x, y, 3, 2, dk(c, .22)); f(x, y, 2, 1, lt(c, .35)); } }
  else if (t === 'n' || t === 'r') { many(4, (x, y) => f(x, y, 2, 1, mix(c, '#a9c0d8', .35))); many(3, (x, y) => f(x, y, 1, 1, '#ffffff')); }
  else if (t === 'i') { many(3, (x, y) => f(x, y, 2, 1, '#d8f2fc')); f(3, 4, 4, 1, '#e8faff'); f(8, 10, 5, 1, '#7ab4d4'); }
  else if (t === 'f' || t === 'd') { for (let y = 0; y < sz; y += 4) { f(0, y + 3, sz, 1, dk(c, .3)); f(0, y, sz, 1, lt(c, .12)); f((n(4) * 4 + y) % sz, y, 1, 3, dk(c, .3)); } }
  else if (t === 'm') { many(7, (x, y) => f(x, y, 2, 1, dk(c, .22))); many(4, (x, y) => f(x, y, 1, 1, lt(c, .2))); }
  else if (t === 't') { f(0, 0, sz, 1, lt(c, .18)); f(0, 0, 1, sz, lt(c, .12)); f(0, sz - 1, sz, 1, dk(c, .45)); f(sz - 1, 0, 1, sz, dk(c, .4)); if (R() < .2) { const x = 3 + n(8); f(x, 4, 1, 4, dk(c, .4)); f(x + 1, 7, 1, 4, dk(c, .4)); } }
  else if (t === 'c') { many(3, (x, y) => f(x, y, 1, 1, lt(c, .15))); f(0, 0, 1, sz, '#d9b44a'); f(sz - 1, 0, 1, sz, '#b8923a'); }
  else if (t === 'k') { f(0, 0, sz, sz, '#d8602a'); many(5, (x, y) => f(x, y, 3, 1, '#ffb84a')); many(4, (x, y) => f(x, y, 3, 2, '#8a2f20')); }
}

// ── 사물 스프라이트 (한 칸 폭 이상, 바닥 정렬) ──
const OBJ = {};
function defObj(n, w, h, fn, o = {}) { const p = new Px(w, h); fn(p); if (!o.raw) p.outline(o.line); OBJ[n] = { c: p.cv(), w, h, solid: o.solid !== false, light: o.light, off: o.off || 0 }; }
function buildObjects() {
  const leaf = (p, c) => { const t = tone(c); p.rect(11, 25, 4, 7, '#6b4630').rect(14, 25, 1, 7, '#4a2e22').ell(13, 19, 10.5, 8, t).ell(8, 14, 7, 6.5, t).ell(18, 14, 6.5, 6, t).ell(13, 9, 7.5, 7, t); for (const [x, y] of [[6, 13], [10, 7], [14, 11], [18, 13], [9, 19], [15, 20], [20, 19], [12, 15]]) p.rect(x, y, 3, 1, t[2]).rect(x + 1, y + 2, 3, 1, t[0]); };
  defObj('tree', 26, 33, p => leaf(p, '#3f8242')); defObj('tree2', 26, 33, p => leaf(p, '#5a8f3a')); defObj('treeR', 26, 33, p => leaf(p, '#c2662e'));
  const pine = (p, c, sn) => { const t = tone(c); p.rect(11, 29, 4, 5, '#5a3a2a'); for (const [y, w, h] of [[13, 10, 18], [7, 8, 14], [1, 5.5, 11]]) { p.poly([[13, y], [13 + w, y + h - 2], [13, y + h], [13 - w, y + h - 2]], t[1]).poly([[13, y], [13 + w, y + h - 2], [15, y + h]], t[0]); if (sn) p.poly([[13, y], [13 + w * .55, y + h * .5], [14, y + h * .4], [11, y + h * .6], [13 - w * .7, y + h * .65]], '#f4faff'); } };
  defObj('pine', 26, 35, p => pine(p, '#2f6a52')); defObj('pineS', 26, 35, p => pine(p, '#3b6f78', 1)); defObj('dead', 22, 30, p => p.line(11, 29, 11, 10, '#5a4a4a', 3).line(11, 16, 4, 8, '#5a4a4a', 2).line(12, 13, 18, 5, '#5a4a4a', 2).line(5, 9, 2, 9, '#5a4a4a').line(16, 8, 20, 9, '#5a4a4a'));
  const rock = c => p => { const t = tone(c); p.ell(8, 10, 6.5, 5.5, t).ell(5, 12, 4, 3, t).rect(6, 7, 3, 1, t[2]).line(9, 9, 11, 13, t[0]); };
  defObj('rock', 16, 17, rock('#8f8a90')); defObj('rockR', 16, 17, rock('#a8603e')); defObj('rockS', 16, 17, rock('#a9bccf')); defObj('rockM', 16, 17, rock('#5f525e'));
  defObj('bush', 16, 15, p => p.ell(8, 9, 6.5, 5, tone('#4a8f42')).set(5, 8, '#e0485a').set(9, 6, '#e0485a').set(11, 10, '#e0485a'));
  defObj('fence', 16, 14, p => p.rect(0, 5, 16, 2, '#a87c4c').rect(0, 9, 16, 2, '#8c6238').rect(3, 2, 3, 11, '#c09058').rect(11, 2, 3, 11, '#c09058').rect(5, 2, 1, 11, '#7a5230').rect(13, 2, 1, 11, '#7a5230'));
  defObj('sign', 16, 18, p => p.rect(7, 9, 2, 8, '#7a5230').rect(2, 3, 12, 7, '#c09058').rect(2, 9, 12, 1, '#8c6238').rect(4, 5, 8, 1, '#5a3a24').rect(4, 7, 6, 1, '#5a3a24'));
  const chest = o => p => { p.rect(2, 7, 12, 7, '#a5652c').rect(2, 13, 12, 1, '#6e3f1c'); if (o) p.rect(2, 2, 12, 5, '#6e3f1c').rect(3, 5, 10, 3, '#1c1220'); else p.rect(2, 3, 12, 5, '#c47e38').rect(2, 3, 12, 1, '#e0a45c').rect(2, 8, 12, 1, '#5a3418'); p.rect(3, 3, 1, 11, '#e8c04c').rect(12, 3, 1, 11, '#e8c04c'); if (!o) p.rect(7, 7, 2, 3, '#ffe48a'); };
  defObj('chest', 16, 16, chest(0)); defObj('chestO', 16, 16, chest(1));
  defObj('barrel', 16, 18, p => p.ell(8, 10, 6, 7, tone('#a06a38')).rect(2, 6, 12, 1, '#5a5a68').rect(2, 13, 12, 1, '#5a5a68').ell(8, 4, 4.5, 1.6, '#6e4424'));
  defObj('crate', 16, 17, p => p.rect(1, 2, 14, 13, '#b58148').rect(1, 2, 14, 2, '#d3a468').rect(1, 13, 14, 2, '#7d5228').line(2, 4, 12, 12, '#8c6238', 2));
  defObj('table', 32, 20, p => p.rect(3, 12, 3, 7, '#6e4424').rect(26, 12, 3, 7, '#6e4424').rect(1, 5, 30, 8, '#b07a44').rect(1, 5, 30, 2, '#d09c62').rect(1, 12, 30, 1, '#6e4424').ell(9, 7, 3, 2, '#f0ead8').rect(20, 3, 3, 4, '#d8e4ea'));
  defObj('bed', 18, 28, p => p.rect(1, 3, 16, 24, '#8a5c38').rect(2, 5, 14, 6, '#f6f0e2').rect(2, 11, 14, 14, '#4a7ab0').rect(2, 11, 14, 3, '#f0e2c0').rect(2, 24, 14, 1, '#35588a').rect(1, 1, 16, 3, '#a87446'));
  defObj('shelf', 32, 28, p => { p.rect(1, 1, 30, 26, '#7a5230').rect(3, 3, 26, 6, '#33202a').rect(3, 11, 26, 6, '#33202a').rect(3, 19, 26, 6, '#33202a'); const cs = ['#c23b46', '#3a78b8', '#d9a23a', '#4a8f42', '#8a5ab8', '#e8dcc0']; let i = 0; for (const y of [4, 12, 20]) for (let x = 4; x < 27; x += 3) if (i++ % 7 !== 5) p.rect(x, y, 2, 5, cs[(i * 5 + y) % 6]); });
  defObj('counter', 16, 20, p => p.rect(0, 4, 16, 15, '#8a5c38').rect(0, 3, 16, 4, '#c49058').rect(0, 7, 16, 1, '#5a3a24').rect(7, 9, 1, 9, '#6e4424'), { raw: 1 });
  defObj('pot', 16, 18, p => p.rect(5, 11, 6, 6, '#b5603a').rect(4, 10, 8, 2, '#d07a4c').ell(8, 6, 5, 5, tone('#4a9a4a')));
  defObj('stove', 32, 30, p => p.rect(1, 4, 30, 25, '#8b8590').rect(1, 4, 30, 3, '#aaa4ae').rect(8, 12, 16, 16, '#241822').poly([[11, 27], [13, 19], [16, 23], [18, 16], [22, 27]], '#e8642c').poly([[14, 27], [17, 21], [19, 27]], '#ffd35a').rect(3, 9, 3, 2, '#6d6872').rect(26, 14, 3, 2, '#6d6872').rect(3, 20, 3, 2, '#6d6872'), { light: [16, 20, 46, '#ff9a4a'] });
  defObj('anvil', 16, 15, p => p.rect(3, 4, 11, 4, '#7c8494').rect(1, 4, 3, 2, '#7c8494').rect(3, 4, 11, 1, '#b8c0d0').rect(6, 8, 5, 3, '#5a6070').rect(4, 11, 9, 3, '#5a6070'));
  defObj('crystal', 18, 26, p => p.poly([[9, 0], [14, 10], [12, 24], [6, 24], [4, 10]], '#e07ad0').poly([[9, 0], [9, 24], [6, 24], [4, 10]], '#ffc0f0').poly([[2, 12], [5, 17], [4, 24], [1, 24]], '#c25aa8').poly([[15, 12], [17, 17], [17, 24], [13, 24]], '#b048a0'), { light: [9, 14, 34, '#ff9aea'] });
  defObj('crystalOff', 18, 26, p => p.poly([[9, 0], [14, 10], [12, 24], [6, 24], [4, 10]], '#6a6078').poly([[9, 0], [9, 24], [6, 24], [4, 10]], '#8a8098'));
  defObj('torch', 16, 26, p => p.rect(7, 12, 2, 13, '#6e4424').rect(5, 11, 6, 2, '#8b8590').ell(8, 7, 3.4, 5, ['#d8502a', '#ff9a3c', '#ffd35a']).ell(8, 8, 1.6, 2.6, '#fff3b0'), { light: [8, 7, 52, '#ffb04a'] });
  defObj('torchOff', 16, 26, p => p.rect(7, 12, 2, 13, '#6e4424').rect(5, 10, 6, 3, '#6d6872').rect(6, 9, 4, 1, '#3a3440'));
  const lamp = on => p => { const m = tone('#8b8fa0'); p.rect(4, 34, 16, 4, m[1]).rect(4, 34, 16, 1, m[2]).rect(7, 30, 10, 4, m[0]).rect(10, 18, 4, 13, m[1]).rect(10, 18, 1, 13, m[2]).rect(6, 16, 12, 2, m[0]).rect(6, 5, 1, 11, m[1]).rect(17, 5, 1, 11, m[0]).poly([[4, 5], [12, 0], [20, 5]], m[1]); const c = on ? ['#fff', '#ffe98a', '#ffc23c'] : ['#8a8494', '#5a5464', '#474252']; p.poly([[12, 5], [13.5, 9], [17, 10.5], [13.5, 12], [12, 16], [10.5, 12], [7, 10.5], [10.5, 9]], c[1]).rect(11, 9, 2, 3, c[0]); };
  defObj('lamp', 24, 39, lamp(1), { light: [12, 10, 76, '#ffe08a'] }); defObj('lampOff', 24, 39, lamp(0));
  defObj('well', 32, 32, p => p.ell(16, 23, 14, 7, tone('#9a949c')).ell(16, 21, 10, 4, '#1e3050').rect(4, 6, 2, 16, '#7a5230').rect(26, 6, 2, 16, '#7a5230').poly([[0, 9], [16, 0], [32, 9]], '#a8483c').poly([[0, 9], [16, 0], [16, 4], [4, 10]], '#c8685a'));
  defObj('boat', 48, 30, p => p.poly([[1, 14], [47, 14], [41, 27], [8, 27]], '#8a5430').poly([[1, 14], [47, 14], [46, 17], [2, 17]], '#c88a52').rect(23, 0, 2, 15, '#6e4424').poly([[25, 1], [40, 12], [25, 12]], '#f0e6d0').poly([[22, 3], [22, 12], [12, 12]], '#ddd0b4'));
  defObj('grave', 16, 18, p => p.rect(3, 5, 10, 11, '#9a98a6').ell(8, 6, 5, 4, '#9a98a6').rect(7, 6, 2, 7, '#6a6878').rect(5, 8, 6, 2, '#6a6878').rect(3, 5, 1, 11, '#c0bfca'));
  defObj('pillar', 16, 34, p => { const m = tone('#8a8098'); p.rect(3, 4, 10, 26, m[1]).rect(4, 4, 2, 26, m[2]).rect(11, 4, 2, 26, m[0]).rect(1, 1, 14, 4, m[1]).rect(1, 1, 14, 1, m[2]).rect(1, 29, 14, 4, m[0]).rect(1, 29, 14, 1, m[2]); });
  defObj('gate', 32, 30, p => { for (let x = 1; x < 31; x += 5) p.rect(x, 1, 3, 28, '#7c7888').rect(x, 1, 1, 28, '#b0acba'); p.rect(0, 6, 32, 3, '#5a5666').rect(0, 20, 32, 3, '#5a5666').rect(14, 12, 5, 6, '#d9a23a').rect(16, 14, 1, 3, '#2a1c2a'); }, { raw: 1 });
  defObj('log', 48, 18, p => p.ell(24, 10, 22, 6, tone('#7a5232')).ell(5, 10, 4, 5.5, '#d3a468').ell(5, 10, 2, 3, '#a87c4c').rect(20, 1, 2, 5, '#7a5232').ell(22, 2, 3, 2, tone('#4a8f42')));
  defObj('stairs', 16, 16, p => { for (let i = 0; i < 4; i++) p.rect(0, i * 4, 16, 3, mix('#b0a8bc', '#4a4258', i / 4)).rect(0, i * 4 + 3, 16, 1, '#231b2e'); }, { raw: 1, solid: false });
  defObj('cave', 32, 32, p => p.ell(16, 18, 15, 17, tone('#7d6a70')).ell(16, 21, 10, 13, '#120c18').rect(0, 30, 32, 2, null).rect(5, 8, 3, 22, '#8a5c38').rect(24, 8, 3, 22, '#6e4424').rect(4, 7, 24, 3, '#a87446'), { solid: false });
  defObj('gem', 14, 16, p => p.poly([[7, 1], [8.6, 5.4], [13, 7], [8.6, 8.6], [7, 14], [5.4, 8.6], [1, 7], [5.4, 5.4]], '#ffd75a').rect(6, 6, 2, 2, '#fff'), { light: [7, 7, 34, '#ffe08a'] });
  defObj('flower', 14, 16, p => p.rect(6, 8, 2, 7, '#4a8a6a').ell(7, 6, 5, 4.5, tone('#a8d8f8')).rect(6, 5, 2, 2, '#fff3b0'), { solid: true });
  defObj('rug', 48, 32, p => p.rect(0, 0, 48, 32, '#8f3a4a').rect(2, 2, 44, 28, '#d9b47a').rect(4, 4, 40, 24, '#a84a54').ell(24, 16, 10, 7, '#d9b47a').ell(24, 16, 6, 4, '#8f3a4a'), { raw: 1, solid: false });
  defObj('scope', 24, 30, p => p.line(12, 18, 5, 28, '#7a5230', 2).line(12, 18, 19, 28, '#7a5230', 2).line(12, 18, 12, 28, '#7a5230', 2).line(4, 16, 18, 5, '#c8a03c', 5).line(4, 16, 18, 5, '#f0d078', 2));
}

// ── 집: 통째로 그린다 ──
function drawHouse(k, x, y, w, h, o) {
  const X = x * T, Y = y * T, PW = w * T, PH = h * T, rf = tone(o.roof || '#b5483c'), wall = o.wall || '#ecdcb8', wh = 26, rh = PH - wh + 4;
  const f = (a, b, c, d, col) => { k.fillStyle = col; k.fillRect(X + a, Y + b, c, d); };
  k.fillStyle = 'rgba(16,8,28,.28)'; k.fillRect(X + 2, Y + PH - 2, PW + 1, 5);
  f(2, rh - 4, PW - 4, wh, wall); f(2, PH - 4, PW - 4, 4, '#8b8590'); for (let i = 4; i < PW - 6; i += 7) f(i, PH - 3, 1, 3, '#6d6872');
  const bm = '#7a5230'; f(2, rh - 2, 3, wh - 2, bm); f(PW - 5, rh - 2, 3, wh - 2, bm); f(2, rh + 1, PW - 4, 2, bm); f(1, rh - 1, PW - 2, 3, dk(wall, .4));
  for (let r = 0; r < rh; r++) { const ins = r < 3 ? 3 - r : 0; f(ins, r, PW - ins * 2, 1, r < 2 ? rf[2] : rf[1]); }
  for (let r = 4; r < rh - 2; r += 5) { f(0, r + 4, PW, 1, rf[0]); for (let c = (r / 5 | 0) % 2 ? 0 : 5; c < PW; c += 10) { f(c, r, 1, 4, rf[0]); f(c + 1, r, Math.min(4, PW - c - 1), 1, rf[2]); } }
  f(0, 2, 1, rh - 2, rf[0]); f(PW - 1, 2, 1, rh - 2, rf[0]); f(0, rh - 2, PW, 2, dk(rf[0], .35)); f(0, rh - 3, PW, 1, rf[2]);
  if (o.snow) { for (let r = 0; r < 9; r++) f(r < 3 ? 3 - r : 0, r, PW - (r < 3 ? 6 - r * 2 : 0), 1, '#f4faff'); for (let c = 0; c < PW; c += 6) f(c, 9, Math.min(4, PW - c), 2 + (c % 5), '#f4faff'); f(0, rh - 4, PW, 2, '#f4faff'); }
  f(PW - 17, 1, 8, 9, '#8b8590'); f(PW - 17, 1, 8, 2, '#b0aab6'); f(PW - 11, 3, 2, 7, '#6d6872');
  const dx = (o.door ?? (w >> 1)) * T;
  f(dx + 1, PH - 21, 14, 21, '#4a2e1c'); f(dx + 2, PH - 20, 12, 20, '#8a5430'); f(dx + 7, PH - 20, 1, 20, '#5e381e'); f(dx + 11, PH - 11, 2, 2, '#f2cf5b');
  for (let c = 0; c < w; c++) { const a = c * T; if (Math.abs(a - dx) < T || (c !== 0 && c !== w - 1 && w > 5 && c % 2)) continue; f(a + 3, PH - 19, 10, 10, '#5e381e'); f(a + 4, PH - 18, 8, 8, '#ffd982'); f(a + 7, PH - 18, 1, 8, '#5e381e'); f(a + 4, PH - 14, 8, 1, '#5e381e'); f(a + 3, PH - 9, 10, 2, '#a87446'); }
  if (o.sign) { f(dx + 17, PH - 24, 12, 11, '#5e381e'); f(dx + 18, PH - 23, 10, 9, '#f0e2c0'); k.save(); k.translate(X + dx + 23, Y + PH - 18); ICON[o.sign](k); k.restore(); }
}
const ICON = {
  sword(k) { k.fillStyle = '#5a6478'; k.fillRect(-1, -4, 2, 6); k.fillStyle = '#a5652c'; k.fillRect(-3, 1, 6, 1); k.fillRect(-1, 2, 2, 2); },
  potion(k) { k.fillStyle = '#c23b46'; k.fillRect(-3, -1, 6, 4); k.fillRect(-1, -4, 2, 3); k.fillStyle = '#fff'; k.fillRect(-2, 0, 1, 1); },
  bed(k) { k.fillStyle = '#3a78b8'; k.fillRect(-4, 0, 8, 3); k.fillStyle = '#8a5430'; k.fillRect(-4, -3, 1, 6); k.fillStyle = '#fff'; k.fillRect(-3, -1, 2, 1); },
  star(k) { k.fillStyle = '#d99a1c'; k.fillRect(-1, -4, 2, 8); k.fillRect(-4, -1, 8, 2); k.fillRect(-2, -2, 4, 4); },
  mug(k) { k.fillStyle = '#d9a23a'; k.fillRect(-3, -2, 5, 5); k.fillRect(2, -1, 2, 1); k.fillRect(3, 0, 1, 2); k.fillStyle = '#fff'; k.fillRect(-3, -3, 5, 1); }
};

// 빛 번짐
const glowC = {};
function glow(col) {
  if (!glowC[col]) { const c = mkCanvas(64, 64), k = c.getContext('2d'), q = k.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, col); q.addColorStop(.45, col + '88'); q.addColorStop(1, col + '00'); k.fillStyle = q; k.fillRect(0, 0, 64, 64); glowC[col] = c; }
  return glowC[col];
}
