export const cues = [
  ['Stretch', 'The cube stretches at launch and compresses as it brakes.'],
  ['Motion blur', 'A soft trailing edge grows with ground speed.'],
  ['Secondary motion', 'The flexible antenna follows the cube with a delay.'],
  ['Dust trail', 'Fine dust lingers after the heavier grains fall.'],
  ['Rotational smearing', 'The spokes blur in an arc while the rim stays sharp.'],
  ['Foreground motion', 'Near markers slide past faster than the track.'],
  ['Object wake', 'Loose debris lifts as the cube passes.'],
  ['Momentum & skidding', 'Brake to see the lean and skid marks. Stopping distance stays fixed.'],
  ['Low camera', 'A lower viewpoint brings the track closer.'],
  ['Dynamic FOV', 'The lens opens as the cube gains speed.'],
  ['Camera lag', 'The cube pulls away before the camera catches up.'],
  ['Progressive spacing', 'The gaps between edge markings shrink along the course.'],
  ['Radial streaks', 'Speed lines expand from the vanishing point.'],
  ['Dynamic camera shake', 'Subtle vibration builds at speed and fades under braking.'],
  ['Camera banking', 'The horizon leans through each bend.'],
  ['Peripheral blur', 'Passing scenery softens at the edges. The cube stays sharp.'],
  ['Environmental compression', 'The walls close in without changing the playable lanes.'],
  ['Relative velocity', 'Compare your speed with the slower blue pace car.'],
  ['Oncoming traffic', 'Opposing vehicles rush past on the outer lane.'],
];
export const selection = (mode, id, enabled) =>
  !enabled
    ? []
    : id
      ? [id]
      : mode === 2
        ? [1, 2, 3, 4, 5, 6, 7, 8]
        : [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
export const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(x, hi));
export const mix = (x, y, k) => x + (y - x) * k;
export const ease = (x, y, rate, dt) => mix(x, y, 1 - Math.exp(-rate * dt));
export const lanes = [0, -1, 0, 1, 0, 1, 0, -1, 0, -1, 0, 1];
export const spacing = (m) => (m === 3 ? 43 : 33);
const step = 1 / 120;
export class Game {
  constructor(mode) {
    this.mode = mode;
    this.auto = true;
    this.reset();
  }
  reset() {
    Object.assign(this, {
      speed: 22,
      d: 0,
      t: 0,
      x: 0,
      y: 0,
      vy: 0,
      lane: 0,
      phase: 0,
      score: 0,
      won: false,
      paused: false,
      hit: 0,
      skid: 0,
      boost: 0,
      remainder: 0,
      lag: 0,
      antenna: 0,
      spin: 0,
      lean: 0,
      accel: 0,
    });
  }
  get next() {
    return (this.mode === 3 ? 31 : 23) + this.phase * spacing(this.mode);
  }
  get goalLane() {
    return lanes[this.phase % lanes.length];
  }
  play() {
    this.auto = false;
    this.reset();
  }
  move(dir) {
    if (this.mode === 3 && !this.paused && !this.won) this.lane = clamp(this.lane + dir, -1, 1);
  }
  jump() {
    if (this.mode === 2 && this.y === 0 && !this.paused && !this.won) this.vy = 10;
  }
  update(dt, keys = {}) {
    if (this.paused || this.won) return;
    this.remainder += Math.min(dt, 0.12);
    while (this.remainder + 1e-10 >= step && !this.won) {
      this.remainder -= step;
      this.tick(step, keys);
    }
  }
  tick(dt, k) {
    this.t += dt;
    let p = this.t % 8.8,
      boost = this.auto ? p > 1.7 && p < 4.9 : k.boost,
      brake = this.auto ? p > 5.4 && p < 6.7 : k.brake;
    if (this.auto) {
      if (this.mode === 3 && this.next - this.d < 25) this.lane = this.goalLane;
      if (this.mode === 2 && (this.next - this.d) / Math.max(0.01, this.speed) < 0.31) this.jump();
    }
    let target = brake ? 0 : boost ? 39 : 22;
    let dv = clamp(target - this.speed, -(brake ? 24 : 15) * dt, 23 * dt);
    this.speed += dv;
    this.accel = ease(this.accel, dv / dt, 12, dt);
    this.skid = ease(this.skid, brake && this.speed > 1 ? 1 : 0, 11, dt);
    this.boost = ease(this.boost, boost && !brake ? 1 : 0, 8, dt);
    this.x = ease(this.x, this.lane * 3, 10, dt);
    this.lag = ease(this.lag, this.speed / 39, 3.7, dt);
    this.lean = ease(this.lean, this.lane * 3 - this.x, 14, dt);
    this.vy -= 32 * dt;
    this.y = Math.max(0, this.y + this.vy * dt);
    if (!this.y) this.vy = 0;
    const bend = clamp(-this.speed * 0.015 - this.accel * 0.032, -1.18, 0.6);
    this.spin += (250 * (bend - this.antenna) - 12 * this.spin) * dt;
    this.antenna += this.spin * dt;
    this.hit = Math.max(0, this.hit - dt);
    this.d += this.speed * dt;
    if (this.d >= this.next) {
      if (this.mode === 3 ? Math.abs(this.x - this.goalLane * 3) < 1.27 : this.y > 0.73) {
        this.hit = 0.4;
        this.score++;
        if (this.score >= 10) {
          if (this.auto) this.score = 0;
          else this.won = true;
        }
      }
      this.phase++;
    }
  }
}
