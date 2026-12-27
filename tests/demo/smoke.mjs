import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import path from 'node:path';
import { existsSync } from 'node:fs';
const file = path.resolve(process.argv[2] || 'demo/index.html');
assert.ok(existsSync(file), 'Missing playable offline demo');
mkdirSync('test-results', { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: [
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
    '--disable-background-timer-throttling',
  ],
});
const page = await browser.newPage({ offline: true, viewport: { width: 1366, height: 768 } });
const errors = [];
page.on('pageerror', (e) => {
  errors.push(String(e));
  console.log(String(e));
});
page.on('console', (e) => {
  if (e.type() === 'error') {
    console.log(e.text());
    errors.push(e.text());
  }
});
page.on('request', (r) => {
  if (/^http/.test(r.url())) errors.push(r.url());
});
page.setDefaultTimeout(6000);
const click = (id) => page.locator('#' + id).click();
const shot = async (name) => {
  await page.waitForTimeout(280);
  await page.screenshot({ path: 'test-results/' + name + '.png' });
};
const state = () => page.evaluate(() => window.lab?.read());
try {
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => window.lab?.read().d > 1);
  await shot('run3');
  assert.equal((await state()).mode, 3);
  assert.equal((await state()).auto, true);
  await click('play');
  assert.equal((await state()).auto, false);
  await page.keyboard.press('ArrowRight');
  assert.equal((await state()).lane, 1);
  await page.keyboard.down('Space');
  await page.waitForFunction(() => window.lab.read().speed > 27);
  await shot('boost');
  await page.keyboard.up('Space');
  await click('pause');
  const frozen = await state();
  await page.waitForTimeout(180);
  assert.equal((await state()).d, frozen.d);
  await page.keyboard.press('e');
  assert.equal((await state()).enabled, false);
  assert.equal((await state()).d, frozen.d);
  await page.keyboard.press('e');
  await click('pause');
  await click('view2');
  assert.equal((await state()).mode, 2);
  await click('reset');
  await shot('run2');
  await click('picker');
  await shot('menu');
  assert.equal(await page.locator('[data-cue]').count(), 21);
  await page.locator('[data-cue="5"]').click();
  assert.equal((await state()).cue, 5);
  await shot('wheel');
  for (let i = 1; i <= 19; i++) {
    await page.evaluate((n) => window.lab.select(n), i);
    await page.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
    const got = await state();
    assert.equal(got.cue, i);
    assert.equal(got.mode, i <= 8 ? 2 : 3);
  }
  await click('view3');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('phone');
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  await click('picker');
  await shot('phone-menu');
  assert.deepEqual(errors, []);
  console.log(
    'PASS offline WebGL, 19 selections, 2 views, boost, steering, pause, FX, narrow viewport.',
  );
} finally {
  await browser.close();
}
