// 소리 시험: 터치 한 번 뒤 음악이 실제로 흘러나오는지 출력 파형으로 확인한다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] }), p = await b.newPage({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true });
  await p.addInitScript(() => { const A = window.AudioContext; window.AudioContext = class extends A { constructor(...a) { super(...a); window.__ac = this; const r = this.createAnalyser(); r.fftSize = 32768; window.__an = r; r.connect(super.destination); } get destination() { return window.__an || super.destination; } }; });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForFunction(() => layers.length > 0);
  const rms = () => p.evaluate(() => { if (!window.__an) return ['소리 장치 없음', 0]; const d = new Float32Array(__an.fftSize); __an.getFloatTimeDomainData(d); return [__ac.state, Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length)]; });
  await p.touchscreen.tap(196, 60); await p.waitForTimeout(2500); const one = await rms(); console.log('첫 터치 뒤', one);
  let ok = one[0] === 'running' && one[1] > .01;
  for (const t of await p.evaluate(() => Object.keys(Snd.TUNES))) { await p.evaluate(t => Snd.play(t), t); await p.waitForTimeout(1300); const r = await rms(); console.log(t, r[1].toFixed(3)); if (r[1] < .01) ok = false; }
  await b.close(); console.log(ok ? '통과' : '실패'); process.exit(ok ? 0 : 1);
})();
