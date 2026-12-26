'use strict';
// 칩튠 음악과 효과음. 전부 이 게임을 위해 새로 쓴 곡이다.
const Snd = (() => {
  let ac, master, mus, fx, cur = '', timer = 0, pos = 0, next = 0, tr = null, waves = {}, noise;
  const vol = { m: .7, s: .8 };
  const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const midi = s => { const m = /^([a-g])([#b]?)(\d)$/.exec(s); return m ? NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 : null; };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const chord = c => { const m = /^([A-G])([#b]?)(m?)(7?)$/.exec(c), r = NOTE[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return [r, r + (m[3] ? 3 : 4), r + 7, r + 12]; };
  // mel: "음.길이" (8분음표 단위), 한 화음 = 8분음표 8개
  const TUNES = {
    title: { bpm: 84, ch: 'Am F C G Am F Dm E Am F C G F G Am Am', arp: .05, mel: 'a4.3 b4.1 c5.2 e5.2 d5.3 c5.1 a4.4 g4.3 a4.1 c5.2 e5.2 d5.6 r.2 e5.3 d5.1 c5.2 a4.2 f5.3 e5.1 c5.4 d5.2 c5.2 a4.2 f4.2 g#4.6 r.2 a5.3 g5.1 e5.2 c5.2 a4.2 c5.2 f5.4 e5.3 d5.1 c5.2 g4.2 d5.6 e5.1 f5.1 a5.3 g5.1 f5.2 c5.2 b4.2 d5.2 g5.4 e5.3 d5.1 c5.2 b4.2 a4.6 r.2' },
    village: { bpm: 104, ch: 'C G Am F C G F G C G Am Em F C Dm G', arp: .045, mel: 'e5.2 g5.2 c5.2 e5.2 d5.3 e5.1 b4.4 c5.2 e5.2 a4.2 c5.2 a4.3 b4.1 c5.4 e5.2 g5.2 c6.2 g5.2 f5.2 d5.2 b4.4 a4.2 c5.2 f5.2 a5.2 g5.6 r.2 c6.3 b5.1 g5.4 b5.3 a5.1 g5.4 a5.2 e5.2 c5.2 e5.2 g5.6 r.2 f5.2 a5.2 c6.2 a5.2 g5.2 e5.2 c5.4 d5.2 f5.2 a5.2 f5.2 d5.2 g5.2 b5.4' },
    field: { bpm: 128, ch: 'Dm Dm Bb C Dm F Gm A Bb C Am Dm Bb C Dm Dm', arp: .05, drum: 'k..hs..h', mel: 'd5.3 e5.1 f5.2 a5.2 g5.2 f5.2 e5.2 d5.2 f5.3 e5.1 d5.2 bb4.2 c5.2 e5.2 g5.4 a5.3 g5.1 f5.2 d5.2 c5.2 f5.2 a5.4 bb5.3 a5.1 g5.2 d5.2 e5.4 c#5.2 e5.2 f5.2 bb5.2 d6.4 c6.2 g5.2 e5.4 c5.2 e5.2 a5.2 g5.2 f5.4 d5.4 d5.2 f5.2 bb5.2 a5.2 g5.2 e5.2 c5.2 e5.2 d5.8 r.4 a4.2 c5.2' },
    town: { bpm: 112, ch: 'G D Em C G D C D Em Bm C G Am D G G', arp: .045, drum: 'k.h.s.h.', mel: 'b4.1 d5.1 g5.2 d5.2 b4.2 a4.1 d5.1 f#5.2 d5.4 g5.2 b5.2 e5.2 g5.2 e5.3 d5.1 c5.4 b4.1 d5.1 g5.2 b5.2 d6.2 a5.4 f#5.4 e5.2 g5.2 c6.2 b5.2 a5.6 r.2 g5.3 f#5.1 e5.2 b4.2 d5.3 e5.1 f#5.4 e5.2 g5.2 c5.2 e5.2 d5.2 b4.2 g4.4 c5.2 e5.2 a5.2 g5.2 f#5.2 a5.2 d5.4 g5.8 r.8' },
    dungeon: { bpm: 92, ch: 'Em Em C B Em Em Am B', arp: .05, mel: 'e4.4 r.2 g4.2 f#4.6 r.2 e4.3 g4.1 c5.4 b4.8 e5.4 r.2 d5.2 b4.4 g4.4 a4.2 c5.2 e5.4 d#5.8' },
    snow: { bpm: 80, ch: 'F G Em Am F G C C Dm Em F G Am F G Am', arp: .06, hi: 1, mel: 'a5.4 c6.2 a5.2 b5.4 d6.2 b5.2 g5.4 b5.4 a5.6 r.2 f5.2 a5.2 c6.4 b5.2 g5.2 d5.4 e5.8 r.8 f5.4 a5.4 g5.4 b5.4 a5.2 c6.2 f6.4 d6.6 r.2 e6.4 c6.2 a5.2 c6.4 a5.2 f5.2 g5.4 b5.4 a5.8' },
    battle: { bpm: 156, ch: 'Am Am F G Am Am Dm E F G Em Am Dm F E E', arp: .05, drum: 'k.hks.hh', drive: 1, mel: 'a4.2 c5.1 e5.1 a5.2 g5.2 e5.2 c5.2 d5.2 e5.2 f5.3 e5.1 c5.2 a4.2 b4.2 d5.2 g5.4 a5.2 e5.1 c5.1 a4.2 e5.2 c6.3 b5.1 a5.4 f5.2 a5.2 d5.2 f5.2 e5.4 g#5.4 a5.3 g5.1 f5.2 c5.2 b4.2 d5.2 g5.2 b5.2 g5.2 e5.2 b4.2 e5.2 a5.6 r.2 d5.1 e5.1 f5.2 a5.2 f5.2 c6.2 a5.2 f5.2 a5.2 g#5.4 b5.4 e5.2 g#5.2 b5.2 d6.2' },
    boss: { bpm: 168, ch: 'Cm Cm Ab Bb Cm Cm Fm G Ab Bb Gm Cm Fm Ab G G', arp: .055, drum: 'kkhksshk', drive: 1, mel: 'c5.1 eb5.1 g5.2 c6.2 g5.2 f#5.2 g5.2 eb5.4 ab5.3 g5.1 eb5.2 c5.2 d5.2 f5.2 bb5.4 c6.2 bb5.1 g5.1 eb5.2 g5.2 c5.2 eb5.2 d5.2 c5.2 f5.2 ab5.2 c6.2 ab5.2 b5.4 g5.4 c6.3 bb5.1 ab5.2 eb5.2 f5.2 bb5.2 d6.4 d6.2 bb5.2 g5.2 d5.2 eb5.4 c5.4 f5.1 g5.1 ab5.2 c6.4 eb6.3 d6.1 c6.2 ab5.2 g5.4 b5.4 d6.4 g5.4' },
    sad: { bpm: 70, ch: 'Am Em F C Dm Am F E', arp: .05, mel: 'e5.4 c5.2 a4.2 b4.4 g4.4 a4.2 c5.2 f5.4 e5.6 r.2 f5.3 e5.1 d5.4 c5.2 b4.2 a4.4 c5.2 a4.2 f4.4 g#4.8' },
    ending: { bpm: 88, ch: 'C G Am Em F C F G C G Am Em F G C C', arp: .055, mel: 'g5.4 e5.2 g5.2 d5.6 b4.2 c5.3 d5.1 e5.2 a5.2 g5.6 r.2 a5.3 g5.1 f5.2 a5.2 g5.2 e5.2 c5.4 a4.2 c5.2 f5.2 e5.2 d5.6 r.2 c6.4 g5.2 e5.2 b5.4 d5.4 a5.2 c6.2 e6.2 c6.2 b5.6 g5.2 a5.3 b5.1 c6.2 f5.2 g5.2 d6.2 b5.4 c6.8 r.8' }
  };
  // 아이폰은 화면을 끄거나 전화를 받거나 다른 앱에 다녀오면 소리 장치가 멈춘 채 되살아나지 않을 때가 있다.
  // 터치할 때마다 장치의 시계가 가는지 보고, 멈춰 있으면 새로 만든다.
  let born = 0, seen = 0, moved = 0, ran = false, away = false;
  const touch = matchMedia('(pointer: coarse)').matches;
  const pulse = () => { if (ac && ac.currentTime !== seen) { seen = ac.currentTime; moved = performance.now(); if (ac.state === 'running') ran = true; } };
  function init() {
    if (ac) {
      const t = performance.now(), dead = ac.state !== 'running' || t - moved > 500; if (t - born < 700 || !dead && !(away && touch)) { if (ac.state !== 'running') ac.resume().catch(() => { }); return; }
      if (!ran && ac.state === 'suspended' && t - born < 1500) { ac.resume().catch(() => { }); return; }
      try { ac.close().catch(() => { }); } catch { } ac = null;
    }
    away = false; ran = false;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // 아이폰 무음 스위치가 켜져 있어도 들리게
    try { ac = new A(); } catch (e) { ac = null; console.warn(e); return; } born = moved = performance.now(); seen = 0; if (ac.state !== 'running') ac.resume().catch(() => { }); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
    mus = ac.createGain(); fx = ac.createGain(); mus.connect(master); fx.connect(master); apply();
    for (const [n, d] of [['p25', .25], ['p12', .125], ['p50', .5]]) { const r = new Float32Array(24), im = new Float32Array(24); for (let i = 1; i < 24; i++) im[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * d); waves[n] = ac.createPeriodicWave(r, im); }
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    if (tr) next = ac.currentTime + .08; else { const c = cur; cur = ''; if (c) play(c); } // 듣던 곡은 멈춘 자리부터 잇는다
    if (!timer) timer = setInterval(() => { pulse(); tick(); }, 60);
  }
  const apply = () => { if (ac) { mus.gain.value = vol.m * .8; fx.gain.value = vol.s; } };
  function tone(w, f, t, d, v, out = mus, slide) {
    const o = ac.createOscillator(), k = ac.createGain();
    if (waves[w]) o.setPeriodicWave(waves[w]); else o.type = w;
    o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + .008); k.gain.setTargetAtTime(v * .6, t + .02, d * .4); k.gain.setTargetAtTime(0, t + d * .85, .03);
    o.connect(k).connect(out); o.start(t); o.stop(t + d + .2);
  }
  function hiss(t, d, v, fq, out = mus, type = 'highpass') {
    const s = ac.createBufferSource(), k = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; q.type = type; q.frequency.value = fq;
    k.gain.setValueAtTime(v, t); k.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(k).connect(out); s.start(t, Math.random() * .5); s.stop(t + d);
  }
  function load(n) {
    const q = TUNES[n], ch = q.ch.split(' ').map(chord), len = ch.length * 8, ev = {};
    let p = 0; for (const m of q.mel.split(' ')) { const [a, b] = m.split('.'); if (a !== 'r') ev[p] = [midi(a), +b]; p += +b; }
    if (p !== len) console.warn('tune length', n, p, len);
    return { q, ch, len, ev };
  }
  function play(n) {
    if (n === cur) return; cur = n; if (!ac) return;
    tr = n ? load(n) : null; pos = 0; next = ac.currentTime + .08;
  }
  function tick() {
    if (!tr || !ac || document.hidden || ac.state !== 'running') return;
    if (next < ac.currentTime - .5) next = ac.currentTime + .05;
    const e = 30 / tr.q.bpm;
    while (next < ac.currentTime + .22) {
      const i = pos % tr.len, c = tr.ch[i >> 3], b = i & 7, q = tr.q, m = tr.ev[i], alt = Math.floor(pos / tr.len) % 2;
      if (m) { tone(alt ? 'p50' : 'p25', hz(m[0]), next, m[1] * e * .95, .13); tone('p12', hz(m[0]) * 1.004, next + e * .5, m[1] * e * .8, .035); }
      const a = [0, 1, 2, 3, 2, 1, 2, 1][b]; tone('p12', hz(c[a] + (q.hi ? 72 : 60)), next, e * .8, q.arp);
      if (q.drive) tone('triangle', hz(c[b === 6 ? 2 : 0] + 36 + (b % 2 ? 12 : 0)), next, e * .8, .24); else if (b % 4 === 0 || b === 6) tone('triangle', hz(c[b === 6 ? 2 : 0] + 36), next, e * (b === 0 ? 3 : 1.6), .24);
      const d = q.drum && q.drum[b]; if (d === 'k') tone('sine', 130, next, .12, .4, mus, 40); if (d === 's') hiss(next, .13, .16, 1800); if (d === 'h') hiss(next, .04, .07, 7000);
      next += e; pos++;
    }
  }
  const FX = {
    cur: t => tone('p25', 880, t, .04, .1, fx), ok: t => { tone('p25', 660, t, .05, .13, fx); tone('p25', 990, t + .05, .08, .13, fx); }, no: t => tone('p25', 220, t, .12, .13, fx, 150),
    hit: t => { hiss(t, .14, .5, 900, fx, 'lowpass'); tone('p50', 200, t, .1, .2, fx, 70); }, crit: t => { hiss(t, .25, .7, 1400, fx, 'lowpass'); tone('p50', 320, t, .2, .28, fx, 50); },
    swing: t => hiss(t, .09, .2, 3000, fx), bow: t => { tone('triangle', 900, t, .09, .25, fx, 300); hiss(t, .05, .12, 5000, fx); },
    fire: t => { hiss(t, .5, .5, 700, fx, 'lowpass'); tone('sawtooth', 120, t, .4, .1, fx, 50); }, ice: t => [1400, 1900, 2400, 1700].forEach((f, i) => tone('triangle', f, t + i * .05, .16, .16, fx)), light: t => [784, 1047, 1319, 1568].forEach((f, i) => tone('p12', f, t + i * .06, .2, .12, fx)), dark: t => { tone('sawtooth', 200, t, .6, .16, fx, 45); hiss(t, .5, .3, 400, fx, 'lowpass'); }, quake: t => { hiss(t, .7, .8, 220, fx, 'lowpass'); tone('sine', 70, t, .5, .4, fx, 30); },
    heal: t => [523, 659, 784, 1047].forEach((f, i) => tone('sine', f, t + i * .08, .25, .2, fx)), buff: t => [330, 440, 660].forEach((f, i) => tone('p25', f, t + i * .07, .15, .1, fx)),
    die: t => { tone('p50', 300, t, .35, .18, fx, 40); hiss(t + .05, .3, .25, 1200, fx, 'lowpass'); }, step: t => hiss(t, .03, .05, 2500, fx), bell0: t => tone('sine', 523, t, .7, .3, fx), bell1: t => tone('sine', 659, t, .7, .3, fx), bell2: t => tone('sine', 784, t, .7, .3, fx), bell3: t => tone('sine', 1047, t, .7, .3, fx), splash: t => { hiss(t, .28, .4, 1100, fx, 'lowpass'); hiss(t + .04, .2, .12, 4200, fx); }, reel: t => { tone('p12', 1300, t, .02, .1, fx); hiss(t, .02, .08, 3500, fx); }, door: t => { hiss(t, .1, .2, 500, fx, 'lowpass'); tone('p50', 140, t, .1, .1, fx, 90); },
    chest: t => [523, 659, 784, 1047, 1319].forEach((f, i) => tone('p25', f, t + i * .07, .13, .13, fx)), coin: t => { tone('p25', 988, t, .06, .13, fx); tone('p25', 1319, t + .06, .2, .13, fx); }, alert: t => { tone('p25', 700, t, .07, .16, fx); tone('p25', 1050, t + .08, .14, .16, fx); },
    save: t => [659, 784, 988].forEach((f, i) => tone('sine', f, t + i * .1, .22, .18, fx)), level: t => [523, 523, 523, 698, 880, 1047].forEach((f, i) => tone('p25', f, t + [0, .1, .2, .3, .45, .6][i], i === 5 ? .5 : .12, .15, fx)),
    win: t => [[392, 0], [523, .12], [659, .24], [784, .36], [659, .54], [784, .66]].forEach(([f, d], i) => { tone('p25', f, t + d, i === 5 ? .6 : .13, .17, fx); tone('triangle', f / 2, t + d, i === 5 ? .6 : .13, .2, fx); }), lose: t => [392, 370, 349, 262].forEach((f, i) => tone('p25', f, t + i * .25, .3, .15, fx)),
    lamp: t => [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone('sine', f, t + i * .11, .7, .16, fx))
  };
  // 터치 기기는 손을 뗄 때(pointerup·touchend·click)에만 소리 재생을 허락한다. 누를 때 켜면 계속 멈춰 있다.
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, init, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { away = true; ac.suspend().catch(() => { }); } else ac.resume().catch(() => { }); });
  addEventListener('pageshow', e => { if (e.persisted) away = true; });
  return { init, play, vol, apply, TUNES, load, get cur() { return cur; }, fx: n => { if (ac && ac.state === 'running' && FX[n]) FX[n](ac.currentTime + .005); } };
})();
