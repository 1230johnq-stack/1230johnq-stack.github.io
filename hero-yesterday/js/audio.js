'use strict';
// 류트, 나무 피리, 북과 탬버린. 곡은 모두 이 게임을 위해 새로 썼다. 한 마디는 12칸(지그 춤곡 박자)
const Snd = (() => {
  let ac, master, mus, fx, cur = '', timer = 0, pos = 0, next = 0, tr = null, noise, born = 0, seen = 0, moved = 0, ran = false, away = false;
  const vol = { m: .7, s: .8 }, N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, hz = n => 440 * 2 ** ((n - 69) / 12), midi = s => N[s[0]] + (s[1] === '#' ? 1 : 0) + (+s.at(-1) + 1) * 12;
  const TUNES = {
    village: { u: .165, bs: 'g2 d2 g2 d2 c3 g2 d2 g2', dr: 'D..t.tD.tt..', mel: 'g4.2 a4.1 b4.2 c5.1 d5.3 b4.3 c5.2 b4.1 a4.2 g4.1 a4.3 d4.3 g4.2 a4.1 b4.2 c5.1 d5.3 g5.3 f#5.2 e5.1 d5.2 c5.1 d5.6 e5.3 c5.2 e5.1 d5.3 b4.3 c5.2 b4.1 c5.2 a4.1 b4.3 g4.3 a4.2 b4.1 c5.2 a4.1 f#4.3 a4.3 g4.6 g4.3 r.3' },
    road: { u: .15, bs: 'd2 a2 b2 a2 d2 g2 a2 d2', dr: 'D.tt.tD.tt.t', mel: 'd5.3 d5.2 e5.1 f#5.3 a5.3 g5.2 f#5.1 e5.2 c#5.1 d5.3 a4.3 b4.3 b4.2 c#5.1 d5.3 f#5.3 e5.6 e5.3 a4.3 d5.3 d5.2 e5.1 f#5.3 a5.3 b5.2 a5.1 g5.2 e5.1 f#5.3 d5.3 g5.2 f#5.1 e5.2 d5.1 c#5.3 e5.3 d5.9 r.3' },
    fight: { u: .098, bs: 'e2 e2 a2 b2 c3 a2 b2 e2', dr: 'D.tK.tD.tKtt', hard: 1, mel: 'e5.2 f#5.1 g5.3 f#5.2 e5.1 d#5.3 e5.2 b4.1 e5.3 g5.6 a5.2 g5.1 f#5.3 g5.2 f#5.1 e5.3 f#5.2 d#5.1 b4.3 b4.6 c5.3 e5.2 c5.1 b4.3 e5.3 a4.2 b4.1 c5.3 b4.2 a4.1 g4.3 f#4.3 a4.3 b4.3 d#5.3 e5.9 r.3' },
    boss: { u: .092, bs: 'a2 d2 e2 a2 d2 a2 e2 a2', dr: 'D.tKtKD.tKtK', hard: 1, mel: 'a5.3 e5.2 a5.1 g#5.3 e5.3 f5.3 d5.2 f5.1 e5.6 a5.2 b5.1 c6.3 b5.2 a5.1 g#5.3 a5.6 e5.6 d5.3 f5.2 a5.1 g5.3 f5.3 e5.3 c5.2 e5.1 d5.3 c5.3 b4.3 d5.3 g#4.3 b4.3 a4.9 r.3' },
    dead: { u: .23, bs: 'a2 r2 e2 r2 f2 r2 e2 r2', dr: 'K...........', soft: 1, mel: 'e5.3 r.3 d#5.3 r.3 e5.3 c5.3 a4.6 e5.3 r.3 f5.3 r.3 e5.6 r.6 a4.3 c5.3 f5.3 e5.3 d5.3 c5.3 a4.6 b4.3 r.3 g#4.3 r.3 a4.9 r.3' },
    feast: { u: .112, bs: 'g2 d2 c3 d2 g2 c3 d2 g2', dr: 'D.tt.tD.tttt', mel: 'g5.2 d5.1 b4.2 d5.1 g5.2 a5.1 b5.3 a5.2 g5.1 f#5.2 e5.1 d5.6 e5.2 f#5.1 g5.2 e5.1 d5.2 b4.1 g4.3 a4.2 b4.1 c5.2 b4.1 a4.3 d5.3 g5.2 d5.1 b4.2 d5.1 g5.2 a5.1 b5.3 c6.2 b5.1 a5.2 g5.1 a5.2 f#5.1 d5.3 e5.2 g5.1 f#5.2 a5.1 g5.2 e5.1 f#5.3 g5.6 g5.3 r.3' },
    night: { u: .25, bs: 'e2 d2 c3 b2 a2 e2 b2 e2', dr: 'k...........', soft: 1, mel: 'e4.3 g4.3 b4.6 a4.3 f#4.3 d4.6 e4.3 g4.3 c5.3 b4.3 b4.9 r.3 c5.3 b4.3 a4.6 b4.3 a4.3 g4.6 f#4.3 a4.3 d#4.6 e4.9 r.3' },
    warm: { u: .27, bs: 'c3 g2 a2 e2 f2 c3 d3 g2', dr: '............', soft: 1, mel: 'e5.3 g5.3 a5.6 g5.3 e5.3 d5.6 c5.3 d5.3 e5.6 g4.3 a4.3 b4.6 a4.3 c5.3 f5.6 e5.3 d5.3 c5.6 d5.3 e5.3 a4.6 b4.3 d5.3 g4.6' }
  };
  const pulse = () => { if (ac && ac.currentTime !== seen) { seen = ac.currentTime; moved = performance.now(); if (ac.state === 'running') ran = true; } };
  // 아이폰은 다른 앱에 다녀오면 소리 장치가 멈춰 있을 때가 있어, 누를 때마다 살피고 새로 만든다
  function init() {
    if (ac) { const t = performance.now(), dead = ac.state !== 'running' || t - moved > 500; if (t - born < 700 || !dead && !away) { if (ac.state !== 'running') ac.resume().catch(() => { }); return; } if (!ran && ac.state === 'suspended' && t - born < 1500) { ac.resume().catch(() => { }); return; } try { ac.close().catch(() => { }); } catch { } ac = null; }
    away = false; ran = false; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
    try { ac = new A(); } catch { ac = null; return; } born = moved = performance.now(); seen = 0; if (ac.state !== 'running') ac.resume().catch(() => { });
    master = ac.createDynamicsCompressor(); master.connect(ac.destination); mus = ac.createGain(); fx = ac.createGain(); mus.connect(master); fx.connect(master); apply();
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (tr) next = ac.currentTime + .08; else { const c = cur; cur = ''; if (c) play(c); } if (!timer) timer = setInterval(() => { pulse(); tick(); }, 60);
  }
  const apply = () => { if (ac) { mus.gain.value = vol.m * .8; fx.gain.value = vol.s; } };
  function tone(w, f, t, d, v, out, slide, vib) { const o = ac.createOscillator(), k = ac.createGain(); o.type = w; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); if (vib) { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 5.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * .012, t + d); l.connect(g).connect(o.frequency); l.start(t); l.stop(t + d + .1); } k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + (vib ? .05 : .004)); if (vib) { k.gain.setValueAtTime(v, t + d * .8); k.gain.linearRampToValueAtTime(0, t + d); } else k.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(k).connect(out); o.start(t); o.stop(t + d + .05); }
  function hiss(t, d, v, fq, out, type = 'bandpass') { const s = ac.createBufferSource(), k = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; q.type = type; q.frequency.value = fq; k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(k).connect(out); s.start(t, Math.random() * .5); s.stop(t + d); }
  const pluck = (n, t, d, v) => { const f = hz(n); tone('triangle', f, t, Math.max(.5, d * 1.6), v, mus); tone('sine', f * 3, t, .3, v * .12, mus); tone('sawtooth', f * 2, t, .12, v * .16, mus); hiss(t, .02, v * .5, 3000, mus); };
  const kung = (t, v) => { tone('sine', 128, t, .24, v, mus, 62); hiss(t, .03, v * .3, 400, mus); }, deok = (t, v) => { hiss(t, .06, v * .8, 6500, mus, 'highpass'); for (const f of [5200, 7100]) tone('sine', f, t, .07, v * .12, mus); };
  function play(n) { if (n === cur) return; cur = n; if (!ac) return; tr = null; if (!n) return; const q = TUNES[n], ev = {}; let p = 0; for (const m of q.mel.split(' ')) { const [a, b] = m.split('.'); if (a !== 'r') ev[p] = [midi(a), +b]; p += +b; } if (p !== 96) console.warn('곡 길이', n, p); tr = { q, ev, bs: q.bs.split(' ') }; pos = 0; next = ac.currentTime + .08; }
  function tick() {
    if (!ac || !tr || ac.state !== 'running') return; if (next < ac.currentTime - .5) next = ac.currentTime + .05;
    while (next < ac.currentTime + .22) {
      const q = tr.q, i = pos % 96, b = i % 12, bar = i / 12 | 0, m = tr.ev[i], t = next, turn = Math.floor(pos / 96) % 2, B = tr.bs[bar];
      if (m) { const L = m[1] * q.u; if (turn && !q.hard || q.soft) tone('sine', hz(m[0]), t, L * .97, .13, mus, 0, 1); if (!(turn && !q.hard)) pluck(m[0], t, L, q.soft ? .1 : .2); if (q.hard) { pluck(m[0] - 12, t, L, .12); tone('square', hz(m[0]), t, L * .8, .025, mus); } }
      if (B[0] !== 'r' && (b === 0 || b === 6 || q.hard && b % 3 === 0)) pluck(midi(B) + (b === 6 ? 7 : 0), t, q.u * 5, .22);
      if (!q.soft && B[0] !== 'r' && (b === 3 || b === 9)) for (const k of [12, 19, 24]) pluck(midi(B) + k, t + (k - 12) * .0015, q.u * 2, .05);
      const d = q.dr[b], h = Math.random() * .03; if (d === 'D') { kung(t, .42); deok(t, .16); } else if (d === 'K') kung(t, .34 + h); else if (d === 'k') kung(t, .2); else if (d === 't') deok(t, .1 + h);
      if (bar === 7 && b > 8 && !q.soft) deok(t + q.u / 2, .1); pos++; next += q.u;
    }
  }
  const S = {
    tap: t => tone('triangle', 660, t, .05, .1, fx), ok: t => { tone('triangle', 523, t, .09, .18, fx); tone('triangle', 784, t + .07, .16, .18, fx); }, no: t => tone('triangle', 220, t, .16, .22, fx, 150), step: t => hiss(t, .04, .05, 700, fx),
    slap: t => { hiss(t, .09, .8, 1800, fx, 'highpass'); tone('sine', 300, t, .06, .3, fx, 120); }, swing: t => hiss(t, .22, .25, 900, fx), hit: t => { hiss(t, .14, .7, 500, fx); tone('sine', 160, t, .2, .6, fx, 50); },
    thud: t => { tone('sine', 95, t, .5, .9, fx, 32); hiss(t, .3, .5, 180, fx, 'lowpass'); }, clang: t => { for (const f of [523, 787, 1310, 1977]) tone('triangle', f, t, .7, .12, fx); hiss(t, .05, .5, 4000, fx); }, wood: t => { tone('triangle', 330, t, .07, .4, fx, 240); hiss(t, .04, .3, 1400, fx); },
    glass: t => { for (let i = 0; i < 6; i++) tone('sine', 1800 + i * 370, t + i * .025, .25, .08, fx); hiss(t, .2, .3, 6000, fx, 'highpass'); }, slip: t => tone('sine', 500, t, .35, .25, fx, 1500), splash: t => { hiss(t, .4, .45, 900, fx); tone('sine', 400, t, .12, .2, fx, 900); },
    gulp: t => { tone('sine', 260, t, .1, .5, fx, 90); tone('sine', 120, t + .11, .14, .5, fx, 240); }, burp: t => { for (let i = 0; i < 9; i++) tone('sawtooth', 95 - i * 3 + (i % 2) * 22, t + i * .045, .06, .13, fx); }, wow: t => { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, t + i * .07, .3, .16, fx)); }, perfect: t => { tone('triangle', 1047, t, .1, .2, fx); tone('triangle', 1568, t + .06, .3, .2, fx); },
    lose: t => [440, 392, 330, 262].forEach((f, i) => tone('triangle', f, t + i * .16, .3, .22, fx)), knock: t => { for (const d of [0, .16, .32]) tone('triangle', 200, t + d, .08, .5, fx, 140); }, dig: t => { hiss(t, .16, .4, 700, fx); tone('sine', 140, t, .08, .3, fx, 90); }, page: t => hiss(t, .16, .14, 3500, fx), bell: t => { for (const f of [330, 662, 995]) tone('sine', f, t, 1.6, .15, fx); }, uh: t => tone('sine', 700, t, 1.1, .12, fx, 180), snore: t => { hiss(t, .5, .14, 260, fx); tone('sine', 85, t, .5, .16, fx, 70); }, coin: t => { tone('triangle', 1318, t, .08, .16, fx); tone('triangle', 1760, t + .07, .25, .16, fx); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { away = true; ac?.suspend().catch(() => { }); } else ac?.resume().catch(() => { }); });
  return { init, play, sfx: n => { if (ac && ac.state === 'running' && S[n]) S[n](ac.currentTime + .005); }, vol, apply, TUNES, S, state: () => ({ cur, on: ac?.state }) };
})();
