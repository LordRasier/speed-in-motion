import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import path from 'node:path';
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
const page = await browser.newPage({ offline: true, viewport: { width: 800, height: 520 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text());
});
await page.addInitScript(() => {
  let fn, t;
  window.requestAnimationFrame = (f) => {
    fn = f;
  };
  window.step = (dt = 0) => {
    t = (t ?? performance.now()) + dt;
    fn(t);
  };
});
try {
  await page.goto(pathToFileURL(path.resolve(process.argv[2] || 'demo/index.html')).href);
  const results = await page.evaluate(() => {
    let can = document.createElement('canvas');
    can.width = 800;
    can.height = document.getElementById('stage').clientHeight;
    const ctx = can.getContext('2d', { willReadFrequently: true });
    function capture() {
      step(0);
      for (let n of ['sky', 'scene', 'overlay'])
        ctx.drawImage(document.getElementById(n), 0, 0, can.width, can.height);
      return ctx.getImageData(0, 0, can.width, can.height).data;
    }
    const diff = (a, b) => {
      let count = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 12)
          count++;
      }
      return count;
    };
    let out = [];
    step(0);
    for (let i = 1; i <= 19; i++) {
      lab.select(i);
      if (i === 1 || i === 9) for (let t = 0; t < 6; t++) step(100);
      if (i === 8) {
        document.getElementById('play').click();
        document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', bubbles: true }));
        step(110);
      }
      const a = capture(),
        s = lab.read();
      document.getElementById('fx').click();
      let b = capture(),
        s2 = lab.read();
      out.push({
        cue: i,
        diff: diff(a, b),
        unchanged: s.d === s2.d && s.speed === s2.speed && s.score === s2.score,
      });
    }
    return out;
  });
  console.table(results);
  assert.deepEqual(errors, []);
  assert.ok(results.every((r) => r.diff > 0 && r.unchanged));
} finally {
  await browser.close();
}
