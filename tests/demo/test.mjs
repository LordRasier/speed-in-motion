import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, cues, selection } from '../../demo/game.mjs';
const run = (g, t, hz = 60, k = {}) => {
  for (let i = 0; i < Math.round(t * hz); i++) g.update(1 / hz, k);
};
test('19 original cues and the correct two combinations', () => {
  assert.equal(cues.length, 19);
  for (let i = 1; i <= 19; i++) assert.deepEqual(selection(i <= 8 ? 2 : 3, i, true), [i]);
  assert.deepEqual(
    [...selection(2, 0, true), ...selection(3, 0, true)],
    Array.from({ length: 19 }, (_, i) => i + 1),
  );
  assert.deepEqual(selection(3, 0, false), []);
});
test('manual controls, pause, rest, capped lanes and reset', () => {
  const g = new Game(3);
  assert.ok(g.auto);
  g.play();
  g.move(-1);
  g.move(-1);
  run(g, 1);
  assert.ok(Math.abs(g.x + 3) < 0.01);
  g.move(1);
  run(g, 0.7);
  assert.ok(Math.abs(g.x) < 0.01);
  const cruise = g.speed;
  run(g, 1, 60, { boost: true });
  assert.ok(g.speed > cruise);
  run(g, 2, 60, { brake: true });
  assert.equal(g.speed, 0);
  run(g, 1);
  const d = g.d;
  g.paused = true;
  run(g, 1);
  assert.equal(g.d, d);
  g.reset();
  assert.equal(g.d, 0);
  assert.equal(g.score, 0);
  assert.equal(g.paused, false);
});
test('side jump lands, cannot double jump and can score', () => {
  const g = new Game(2);
  g.play();
  g.jump();
  run(g, 0.25);
  assert.ok(g.y > 1.25);
  let v = g.vy;
  g.jump();
  assert.equal(g.vy, v);
  run(g, 1);
  assert.equal(g.y, 0);
  for (let i = 0; i < 1500; i++) {
    if ((g.next - g.d) / g.speed < 0.31) g.jump();
    g.update(1 / 60, {});
  }
  assert.equal(g.score, 10);
  assert.ok(g.won);
});
test('collect 10 hoops by steering, freeze on win, retry', () => {
  const g = new Game(3);
  g.play();
  for (let i = 0; i < 2400; i++) {
    if (g.goalLane !== g.lane) g.move(Math.sign(g.goalLane - g.lane));
    g.update(1 / 60, {});
  }
  assert.equal(g.score, 10);
  assert.ok(g.won);
  const d = g.d;
  run(g, 0.2);
  assert.equal(d, g.d);
  g.play();
  assert.equal(g.won, false);
  assert.equal(g.score, 0);
});
test('auto mode illustrates all phases without ending', () => {
  for (let mode of [2, 3]) {
    let g = new Game(mode);
    let high = 0,
      low = 999,
      jump = 0;
    for (let i = 0; i < 2400; i++) {
      g.update(1 / 60, {});
      high = Math.max(high, g.speed);
      low = Math.min(low, g.speed);
      jump = Math.max(jump, g.y);
    }
    assert.ok(high > 32 && low < 8);
    assert.ok(!g.won);
    if (mode === 2) assert.ok(jump > 1);
  }
});
test('same timeline, travel and score with 30 and 120 fps', () => {
  let a = new Game(3),
    b = new Game(3);
  a.play();
  b.play();
  run(a, 1, 30, { boost: true });
  run(b, 1, 120, { boost: true });
  run(a, 0.8, 30, { brake: true });
  run(b, 0.8, 120, { brake: true });
  assert.ok(Math.abs(a.d - b.d) < 1e-6);
  assert.equal(a.score, b.score);
});
