import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import path from 'node:path';
mkdirSync('test-results', { recursive: true });
const chrome = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
const page = await chrome.newPage({ offline: true, viewport: { width: 1024, height: 620 } });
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
  const snap = async (label) => {
    let shot = await page.screenshot({ path: 'test-results/' + label + '.png' });
    return page.evaluate(async (d) => {
      let im = new Image();
      im.src = 'data:image/png;base64,' + d;
      await im.decode();
      let c = document.createElement('canvas');
      c.width = innerWidth;
      c.height = innerHeight;
      let ctx = c.getContext('2d');
      ctx.drawImage(im, 0, 0);
      const a = ctx.getImageData(240, 205, 148, 178).data;
      let dark = 0,
        green = 0,
        pilot = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (a[i] < 35 && a[i + 1] < 43 && a[i + 2] < 52) dark++;
        if (a[i] > 165 && a[i + 1] > 220 && a[i + 2] < 105) green++;
        if (a[i] === 0x17 && a[i + 1] === 0x2b && a[i + 2] === 0x37) pilot++;
      }
      return { dark, green, pilot };
    }, shot.toString('base64'));
  };
  await page.evaluate(() => {
    lab.select(1);
    step(0);
    step(90);
  });
  const actor = await snap('flat');
  console.log({ actor });
  await page.evaluate(() => {
    lab.select(5);
    document.querySelector('#fx').click();
    step(40);
  });
  const wheel = await snap('wheelBase');
  console.log({ wheel });
  assert.ok(actor.dark > 1000 && actor.green > 12, 'Side actor should be dark with lime lights');
  assert.ok(actor.pilot > 100, 'Side actor should render the original PlayerArt shell');
  assert.ok(
    wheel.green > 20 && wheel.green < 130,
    'Wheel remains visible with its small hub when blur is off',
  );
  await page.evaluate(() => {
    lab.select(0, 2);
    step(40);
    for (let n = 0; n < 5; n++) step(90);
  });
  await snap('combo2');
  await page.evaluate(() => {
    lab.select(0, 3);
    step(40);
    step(90);
  });
  await snap('combo3');
  const before = await page.evaluate(() => lab.read());
  await page.evaluate(() => {
    document.querySelector('#fx').click();
    step(0);
  });
  const after = await page.evaluate(() => lab.read());
  assert.equal(before.d, after.d);
  assert.equal(before.speed, after.speed);
  const untreated = await page.evaluate(() => {
    const scene = document.querySelector('#scene');
    const canvas = document.createElement('canvas');
    canvas.width = scene.width;
    canvas.height = scene.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const shell = (x, y, width, height) => {
      step(0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(scene, 0, 0);
      const { data } = ctx.getImageData(x, y, width, height);
      return Array.from({ length: data.length / 4 }, (_, i) => (
        data[i * 4] === 0x17 && data[i * 4 + 1] === 0x2b && data[i * 4 + 2] === 0x37
      ));
    };
    const input = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code }));
    const describePose = (action) => {
      document.querySelector('#reset').click();
      const chaseIdle = shell(430, 225, 165, 210);
      input('keydown', action);
      for (let i = 0; i < 6; i++) step(100);
      const chaseActive = shell(430, 225, 165, 210);
      const speed = lab.read().speed;
      input('keyup', action);

      lab.select(0, 2, false);
      input('keydown', action);
      for (let i = 0; i < 6; i++) step(100);
      const face = shell(240, 205, 148, 178);
      const top = [];
      for (let x = 0; x < 148; x++) {
        let y = 0;
        while (y < 178 && !face[y * 148 + x]) y++;
        if (y < 178) top.push([x, y]);
      }
      const edge = top.slice(8, -8);
      const [first, last] = [edge[0], edge.at(-1)];
      const measured = Math.atan2(last[1] - first[1], last[0] - first[0]);
      const d = lab.read().d * 0.54;
      const slope = Math.atan(0.32 * 0.175 * Math.cos(d * 0.175) + 0.17 * 0.28 * Math.cos(d * 0.28));
      input('keyup', action);
      lab.select(0, 3, false);
      return {
        speed,
        chaseDiff: chaseActive.filter((pixel, i) => pixel !== chaseIdle[i]).length,
        sideExtraTilt: Math.abs(measured - slope),
      };
    };
    return [describePose('Space'), describePose('ArrowDown')];
  });
  assert.ok(untreated[0].speed > 22 && untreated[1].speed < 22, 'The samples must include acceleration and braking');
  for (const pose of untreated) {
    assert.equal(pose.chaseDiff, 0, 'Chase shell keeps the same pose with effects off');
    assert.ok(pose.sideExtraTilt < 0.045, 'Side shell follows the terrain slope with effects off');
  }
  const beforeInk = await page.evaluate(() => lab.read());
  const inkMode = await page.evaluate(() => {
    document.querySelector('#ink')?.click();
    step(0);
    return lab.read();
  });
  assert.ok(inkMode.ink, 'Activate ink mode');
  assert.equal(inkMode.d, beforeInk.d);
  await snap('ink3');
  await page.evaluate(() => {
    lab.select(0, 2);
    step(40);
    for (let j = 0; j < 5; j++) step(90);
  });
  await snap('ink2');
  assert.ok(await page.evaluate(() => lab.read().ink));
  assert.deepEqual(errors, []);
  console.log('Visual checks passed');
} finally {
  await chrome.close();
}
