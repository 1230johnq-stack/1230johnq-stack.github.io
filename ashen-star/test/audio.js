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
  // 화면을 벗어났다 돌아왔는데 소리 장치가 다시 켜지지 않는 경우(아이폰): 터치하면 되살아나야 한다
  const c1 = await p.evaluate(async () => { const old = __ac; Object.defineProperty(document, 'hidden', { get: () => window.__h, configurable: true }); __h = true; document.dispatchEvent(new Event('visibilitychange')); await new Promise(r => setTimeout(r, 200)); old.resume = () => new Promise(() => { }); __h = false; document.dispatchEvent(new Event('visibilitychange')); await new Promise(r => setTimeout(r, 600)); return old.state; });
  await p.touchscreen.tap(196, 60); await p.waitForTimeout(1500); const back = await rms(); console.log('돌아온 뒤', c1, '→ 터치', back); if (back[0] !== 'running' || back[1] < .01) ok = false;
  // 쓰는 도중에 장치가 멈춘 경우(전화, 알람)
  await p.evaluate(async () => { const old = __ac; await old.suspend(); old.resume = () => new Promise(() => { }); }); await p.waitForTimeout(700); await p.touchscreen.tap(196, 60); await p.waitForTimeout(1500); const call = await rms(); console.log('도중에 멈춘 뒤 터치', call); if (call[0] !== 'running' || call[1] < .01) ok = false;
  // 멀쩡할 때는 터치해도 장치를 새로 만들지 않는다
  if (!await p.evaluate(() => { window.__keep = __ac; return true; })) ok = false; for (let i = 0; i < 5; i++) { await p.touchscreen.tap(196, 60); await p.waitForTimeout(300); } if (!await p.evaluate(() => __keep === __ac)) { ok = false; console.log('멀쩡한 장치를 다시 만듦'); }
  await b.close(); console.log(ok ? '통과' : '실패'); process.exit(ok ? 0 : 1);
})();
