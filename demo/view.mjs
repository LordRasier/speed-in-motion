import * as T from 'three';
import { clamp, mix, lanes, spacing } from './game.mjs';
const { sin, cos, PI, abs, min, max, floor, pow } = Math,
  tau = 2 * PI;
const rnd = (i) => {
  const v = sin(i * 846.18 + 128.32) * 9867.1;
  return v - floor(v);
};
const wrap = (x, n) => x - n * floor(x / n);
const bend = (s) => 9 * sin(s * 0.023) + 3.8 * sin(s * 0.041 + 0.7);
const slope = (s) => 0.207 * cos(s * 0.023) + 0.1558 * cos(s * 0.041 + 0.7);
function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let j = 2; j < points.length; j += 2) ctx.lineTo(points[j], points[j + 1]);
  ctx.closePath();
  ctx.fill();
}
function oval(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}
function landscape(w, h) {
  const b = document.createElement('canvas');
  b.width = Math.ceil(w * 2.6);
  b.height = h;
  const ctx = b.getContext('2d'),
    W = b.width,
    horizon = h * 0.53,
    unit = min(w, h * 2.2);
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.54);
  sky.addColorStop(0, '#85cce7');
  sky.addColorStop(0.69, '#daeeeb');
  sky.addColorStop(1, '#fff2cc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, h);
  const sx = W * 0.5 + w * 0.245,
    sy = h * 0.215;
  oval(ctx, sx, sy, unit * 0.055, unit * 0.055, '#fff7cc');
  for (let i = 0; i < 26; i++) {
    const x = W * rnd(i + 2),
      y = h * (0.07 + 0.215 * rnd(i + 8)),
      r = unit * (0.015 + 0.04 * rnd(i - 2));
    ctx.fillStyle = '#fffdf0a8';
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.bezierCurveTo(x - r * 0.55, y - r * 0.11, x - r * 0.45, y - r * 0.06, x - r * 0.3, y - r * 0.18);
    ctx.bezierCurveTo(
      x - r * 0.11,
      y - r * 0.41,
      x + 0.15 * r,
      y - r * 0.42,
      x + 0.34 * r,
      y - r * 0.18,
    );
    ctx.lineTo(x + 0.57 * r, y - r * 0.15);
    ctx.lineTo(x + 0.92 * r, y - r * 0.04);
    ctx.lineTo(x + 1.55 * r, y);
    ctx.fill();
  }
  // Layered alpine ridges with separate sunlit and shaded facets.
  for (let j = 0; j < 3; j++) {
    let step = h * (j === 0 ? 0.36 : 0.27);
    for (let i = -2; i < W / step + 3; i++) {
      const x = i * step + step * rnd(i * 33 + j * 0.46) * 0.54;
      const center = clamp(abs(x - W * 0.5) / (0.32 * w));
      const peak =
        h * (0.275 + j * 0.083 - (0.06 + 0.104 * center) * rnd(i + j * 71 + 12)) +
        0.037 * h * (1 - center);
      const size = horizon - peak,
        wide = size * (1.12 + 0.52 * rnd(50 + i)),
        px = wide * 0.12;
      const a = ['#92b7c7', '#739cab', '#578795'][j],
        d = ['#779eb7', '#59849a', '#406d82'][j];
      const pts = [
        x - wide,
        horizon,
        x - 0.64 * wide,
        peak + 0.56 * size,
        x - 0.48 * wide,
        peak + 0.47 * size,
        x - 0.19 * wide,
        peak + 0.19 * size,
        x - 0.13 * wide,
        peak + 0.16 * size,
        x,
        peak,
        x + wide * 0.23,
        peak + size * 0.26,
        x + wide * 0.31,
        peak + size * 0.275,
        x + wide * 0.62,
        peak + size * 0.66,
        x + wide,
        horizon,
      ];
      poly(ctx, pts, a);
      poly(
        ctx,
        pts
          .slice(10)
          .concat([x + px, horizon, x - px * 0.42, peak + size * 0.5, x + px * 0.3, peak + 0.21 * size]),
        d,
      );
      if (j === 0) {
        const snow = [
          x - 0.28 * wide,
          peak + 0.285 * size,
          x - 0.19 * wide,
          peak + 0.19 * size,
          x - 0.13 * wide,
          peak + 0.16 * size,
          x,
          peak,
          x + wide * 0.23,
          peak + size * 0.26,
          x + wide * 0.09,
          peak + size * 0.19,
          x + 0.08 * wide,
          peak + 0.26 * size,
          x - 0.015 * wide,
          peak + 0.17 * size,
          x - 0.075 * wide,
          peak + 0.28 * size,
          x - 0.103 * wide,
          peak + 0.205 * size,
        ];
        poly(ctx, snow, '#f3f6e9');
        poly(
          ctx,
          [
            x,
            peak,
            x + 0.23 * wide,
            peak + size * 0.26,
            x + 0.09 * wide,
            peak + size * 0.19,
            x + 0.08 * wide,
            peak + 0.26 * size,
            x - 0.015 * wide,
            peak + 0.17 * size,
          ],
          '#d9e8ee',
        );
      }
    }
  }
  for (let j = 0; j < 2; j++) {
    for (let x = 0; x < W; x += 3) {
      const y = h * (0.405 + j * 0.049 + 0.025 * sin(x * 0.009) + 0.015 * cos(x * 0.017)),
        r = (0.007 + rnd(x) * 0.027) * h;
      const m = j ? '#30696c' : '#427b80';
      poly(ctx, [x - r * 0.32, y + r, x, y - r, x + r * 0.32, y + r, x + 4, horizon, x - 4, horizon], m);
    }
  }
  return b;
}
const ink = 0x161f28,
  cream = 0xfffce9,
  lime = 0xd3ff42;
const mat = (c) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });
const boxGeo = new T.BoxGeometry();
function block(parent, x, y, z, w, h, d, c) {
  const b = new T.Mesh(boxGeo, mat(c));
  b.scale.set(w, h, d);
  b.position.set(x, y, z);
  parent.add(b);
  return b;
}
class Batch {
  constructor(parent, geo, count) {
    this.m = new T.InstancedMesh(geo, mat(0xffffff), count);
    this.m.frustumCulled = false;
    parent.add(this.m);
    this.p = new T.Object3D();
    this.c = new T.Color();
    this.i = 0;
  }
  put(x, y, z, sx, sy, sz, color, angle = 0, rz = 0) {
    const p = this.p;
    p.position.set(x, y, z);
    p.scale.set(sx, sy, sz);
    p.rotation.set(0, angle, rz);
    p.updateMatrix();
    this.m.setMatrixAt(this.i, p.matrix);
    this.m.setColorAt(this.i++, this.c.set(color));
  }
  flush() {
    this.m.count = this.i;
    this.m.instanceMatrix.needsUpdate = true;
    if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
    this.i = 0;
  }
}
function ribbon(scene, x0, x1, y, color, n = 154) {
  const a = new Float32Array((n + 1) * 6),
    geo = new T.BufferGeometry(),
    ids = [];
  for (let i = 0; i < n; i++) {
    let k = i * 2;
    ids.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  geo.setAttribute('position', new T.BufferAttribute(a, 3));
  geo.setIndex(ids);
  const m = new T.Mesh(geo, mat(color));
  m.frustumCulled = false;
  scene.add(m);
  return (path) => {
    for (let i = 0; i <= n; i++) {
      const z = i - 10,
        x = path(z);
      a.set([x + x0, y, -z, x + x1, y, -z], i * 6);
    }
    geo.attributes.position.needsUpdate = true;
  };
}
function makePlayer() {
  const body = new T.Group();
  const main = new T.Mesh(
    boxGeo,
    [0x242f3b, 0x202b37, 0x394553, 0x111820, 0x111920, 0x0d131a].map((c) => mat(c)),
  );
  body.add(main);
  block(body, 0, 0.053, 0.505, 0.72, 0.23, 0.017, 0x303d49);
  block(body, 0, 0.05, 0.515, 0.64, 0.15, 0.015, 0x050b12);
  for (let i of [-1, 1]) {
    block(body, 0.206 * i, 0.054, 0.53, 0.14, 0.075, 0.012, lime);
    block(body, 0.504 * i, 0.05, 0, 0.012, 0.125, 0.64, lime);
  }
  block(body, 0, -0.38, 0.508, 0.82, 0.05, 0.018, 0x354452);
  for (let i = 0; i < 3; i++) {
    let dash = block(body, -0.18 + i * 0.18, 0.503, 0.05, 0.09, 0.014, 0.42, lime);
    dash.rotation.y = -0.32;
  }
  return body;
}
function hoop() {
  const group = new T.Group();
  for (const [r, t, z, color] of [
    [1.05, 0.154, -0.02, 0xd84b12],
    [1.05, 0.125, 0.048, 0xff7b22],
    [1.05, 0.055, 0.148, 0xffdf76],
  ]) {
    const m = new T.Mesh(new T.TorusGeometry(r, t, 7, 48), mat(color));
    m.position.z = z;
    group.add(m);
  }
  return group;
}
function shadow() {
  const m = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({ color: 0x101925, transparent: true, opacity: 0.36, depthWrite: false }),
  );
  m.rotation.x = -PI / 2;
  return m;
}
export class Renderer {
  constructor($) {
    this.bg = $('sky');
    this.overlay = $('overlay');
    this.canvas = $('scene');
    this.ctx = this.overlay.getContext('2d');
    this.sky = this.bg.getContext('2d');
    this.gl = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      canvas: this.canvas,
      powerPreference: 'high-performance',
    });
    this.gl.setClearColor(0, 0);
    this.gl.autoClear = true;
    this.cam = new T.PerspectiveCamera(53, 1, 0.08, 174);
    this.sideCam = new T.OrthographicCamera(-10, 10, 5, -5, 0.05, 50);
    const s = (this.scene = new T.Scene());
    this.mist = new T.Fog(0xd4e7df, 41, 137);
    this.world = new T.Group();
    s.add(this.world);
    this.standard = makePlayer();
    s.add(this.standard);
    this.inkCube = block(s, 0, 0, 0, 1, 1, 1, 0x07090c);
    this.actor = this.standard;
    this.inkCube.material = [0x202225, 0x151619, 0x37383b, 0x070707, 0x050505, 0x090909].map((col) =>
      mat(col),
    );
    this.shade = shadow();
    s.add(this.shade);
    this.trees = new Batch(this.world, new T.ConeGeometry(1, 1, 6), 560);
    this.boxes = new Batch(this.world, boxGeo, 1500);
    this.rocks = new Batch(this.world, new T.DodecahedronGeometry(1), 180);
    const ground = block(this.world, 0, -0.21, -65, 420, 0.28, 170, 0xa1ba74);
    this.ribbons = [
      [-5.65, 5.65, 0, 0x46505a],
      [-5.36, 5.36, 0.006, 0x545d65],
    ];
    for (let i of [-1, 1]) {
      this.ribbons.push(
        [5.23 * i, 5.32 * i, 0.018, cream],
        [5.65 * i, 6.07 * i, 0.018, cream],
        [6.07 * i, 6.35 * i, 0.011, 0xd1cb9e],
        [6.35 * i, 7.85 * i, 0.008, 0xb7c87a],
      );
    }
    this.ribbons = this.ribbons.map((r) => ribbon(this.world, ...r));
    this.normalWorld = this.world.children.filter((el) => el !== this.boxes.m);
    this.inkWorld = new T.Group();
    this.world.add(this.inkWorld);
    this.edges = [-1, 1].map((i) => ribbon(this.inkWorld, 5.3 * i, 5.35 * i, 0.02, 0x16191b));
    this.rings = Array.from({ length: 4 }, () => {
      let ring = hoop();
      s.add(ring);
      return ring;
    });
    this.resize();
  }
  resize() {
    const w = (this.w = this.canvas.clientWidth),
      h = (this.h = this.canvas.clientHeight);
    if (w < 2 || h < 2) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.65, 1900 / w);
    this.gl.setPixelRatio(ratio);
    this.gl.setSize(w, h, false);
    for (let el of [this.bg, this.overlay]) {
      el.width = w * ratio;
      el.height = h * ratio;
      el.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.mountain = landscape(w, h);
  }
  skyPaint(g, side, roll, shift, base) {
    const { w, h, sky: c, mountain: b } = this;
    if (this.ink) {
      c.fillStyle = 'white';
      c.fillRect(0, 0, w, h);
      return;
    }
    c.save();
    c.fillStyle = '#85cce7';
    c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.rotate(-roll);
    c.drawImage(b, -b.width / 2 + shift, (base - 0.5) * h - h * 0.48);
    if (side) {
      c.fillStyle = '#82ac73';
      c.fillRect(-w / 2, base * h - h * 0.5 - 2, w, h);
    }
    c.restore();
  }
  render(g, fx) {
    const { w, h, ctx: c } = this;
    if (w < 2 || h < 2) return;
    c.clearRect(0, 0, w, h);
    this.world.visible = g.mode === 3;
    this.actor = this.ink ? this.inkCube : this.standard;
    this.standard.visible = !this.ink;
    this.inkCube.visible = !!this.ink;
    this.inkWorld.visible = !!this.ink;
    for (const el of this.normalWorld) el.visible = !this.ink;
    this.mist.color.set(this.ink ? 0xffffff : 0xd4e7df);
    this.scene.fog = g.mode === 3 ? this.mist : null;
    if (g.mode === 3) this.drive(g, fx);
    else this.side(g, fx);
    if (g.hit > 0) {
      const r = 1 - g.hit / 0.4;
      c.save();
      c.globalAlpha = 1 - r;
      c.fillStyle = this.ink ? '#101820' : '#fff6c9';
      c.textAlign = 'center';
      c.font = 'italic 900 ' + Math.round(min(w, h) * 0.06) + 'px Arial';
      c.shadowColor = '#fb6e11';
      c.shadowBlur = 8;
      c.fillText('+1', w * (g.mode === 2 ? 0.3 : 0.5), h * ((g.mode === 2 ? 0.37 : 0.55) - r * 0.16));
      c.restore();
    }
  }
  side(g, fx) {
    const { w, h, sky: b, ctx: c, actor: a, sideCam: cam } = this;
    const travelScale = 0.54,
      d = g.d * travelScale,
      u = g.speed / 39,
      unit = min(w / 20, h / 9) * (w < 600 ? 1.14 : 1);
    const ground = (x) => h * 0.682 + unit * (0.32 * sin((d + x) * 0.175) + 0.17 * sin((d + x) * 0.28));
    const angle = Math.atan(0.32 * 0.175 * cos(d * 0.175) + 0.17 * 0.28 * cos(d * 0.28));
    const px = w * 0.3,
      y0 = ground(0),
      py = y0 - g.y * unit;
    this.skyPaint(g, true, 0, w * 0.24 * sin(d * 0.003), 0.53);
    if (!this.ink)
      for (let row = 0; row < 2; row++) {
        const size = unit * (row ? 0.66 : 0.42),
          dist = d * unit * (row ? 0.49 : 0.25),
          off = wrap(dist, size);
        for (let i = -2; i < w / size + 3; i++) {
          const x = i * size - off,
            mi = floor(dist / size) + i,
            j = rnd(mi + 301 * row);
          const y = h * (0.58 + 0.043 * row) + sin(mi * 0.16) * unit * 0.13,
            r = size * (1.3 + 2.75 * j);
          const color = row ? (j > 0.46 ? '#1f6355' : '#2a7760') : '#568d77';
          b.fillStyle = row ? '#b2c873' : '#80ac74';
          b.fillRect(x, y, size + 2, h);
          b.fillStyle = '#463f32';
          b.fillRect(x - size * 0.055, y - r * 0.23, size * 0.11, r * 0.27);
          for (let n = 0; n < 3; n++) {
            const rw = r * (0.24 - 0.04 * n),
              ty = y - r * (0.12 + 0.2 * n);
            poly(b, [x - rw, ty, x, ty - r * 0.51, x + rw, ty], color);
            poly(b, [x, ty, x, ty - r * 0.51, x + rw, ty], '#0c414327');
          }
        }
      }
    const seg = (offset, depth, color) => {
      let pts = [];
      for (let k = -12; k <= w + 15; k += 10) pts.push(k, ground((k - px) / unit) + offset);
      for (let k = pts.length - 2; k >= 0; k -= 2) pts.push(pts[k], pts[k + 1] + depth);
      poly(b, pts, color);
    };
    if (!this.ink) {
      seg(0, h, '#343e48');
      seg(0, unit * 0.69, '#515c66');
    }
    seg(0, unit * (this.ink ? 0.026 : 0.055), '#151e28');
    if (!this.ink) seg(unit * 0.62, unit * 0.065, '#f9f6df');
    for (let i = -15; i <= 25; i++) {
      let x = i * 3.4 - wrap(d, 3.4),
        p = px + x * unit;
      if (p < -3 * unit || p > w + unit) continue;
      const y = ground(x),
        y2 = ground(x + 1.7);
      if (this.ink)
        poly(
          b,
          [
            p,
            y + 0.21 * unit,
            p + unit * 1.7,
            y2 + 0.21 * unit,
            p + unit * 1.7,
            y2 + 0.232 * unit,
            p,
            y + 0.232 * unit,
          ],
          '#15181b',
        );
      else
        poly(
          b,
          [
            p,
            y + 0.48 * unit,
            p + unit * 1.7,
            y2 + 0.48 * unit,
            p + unit * 1.7,
            y2 + 0.56 * unit,
            p,
            y + 0.56 * unit,
          ],
          '#fff7de',
        );
      if (!this.ink && (floor(d / 3.4) + i) % 3 === 1) {
        b.fillStyle = '#e8ecd6';
        b.fillRect(p, y - 0.6 * unit, 0.085 * unit, 0.61 * unit);
        b.fillStyle = '#f87431';
        b.fillRect(p, y - 0.53 * unit, 0.09 * unit, 0.13 * unit);
      }
    }
    if (fx(7)) {
      for (let i = -22; i <= 22; i++) {
        const n = floor(d / 2.26) + i,
          rel = n * 2.26 - d + 0.84 * rnd(n);
        const age = -rel / max(3, g.speed * travelScale);
        const h1 = age > 0 ? max(0, age * (7 + 6 * rnd(n)) - 19 * age * age) : 0;
        const x = px + rel * unit,
          y = ground(rel) - unit * (0.052 + h1);
        b.save();
        b.translate(x, y);
        b.rotate(n + h1 * 4);
        b.fillStyle = this.ink ? '#17191b' : n % 2 ? '#d47529' : '#444841';
        b.fillRect(-unit * 0.065, -unit * 0.04, 0.13 * unit, 0.08 * unit);
        b.restore();
      }
    }
    const wheel = this.solo === 5;
    const stretch = fx(1) ? 1 + 0.17 * u + 0.016 * g.accel : 1,
      sx = unit * 1.18 * stretch,
      sy = (unit * 1.18) / stretch;
    this.shade.visible = false;
    oval(b, px, y0 + unit * 0.04, sx * 0.66, unit * 0.083, '#0c182957');
    if (fx(8) && g.skid > 0.03 && g.y === 0) {
      b.globalAlpha = g.skid;
      for (let i = 0; i < 2; i++) {
        const dist = 1.2 + g.skid * 2.8,
          offset = unit * (0.085 + i * 0.14);
        poly(
          b,
          [
            px - sx * 0.35,
            y0 + offset,
            px - dist * unit,
            ground(-dist) + offset,
            px - dist * unit,
            ground(-dist) + offset + 3,
            px - sx * 0.35,
            y0 + offset + 3,
          ],
          '#121920',
        );
      }
      b.globalAlpha = 1;
    }
    if (fx(4) && g.y < 0.18) {
      for (let i = 0; i < 73; i++) {
        const t = wrap(rnd(i) + d * 0.094, 1),
          sz = unit * (0.05 + 0.26 * rnd(i + 76)) * (0.48 + t),
          k = unit * (0.5 + u * 6 * t);
        let x = px - k,
          y = ground(-k / unit) - unit * (0.09 + 4 * t * (1 - t) * rnd(i * 7) * 0.76);
        oval(
          b,
          x,
          y,
          sz * 1.45,
          sz,
          (i % 9 === 0 || this.ink ? 'rgba(58,56,49,' : 'rgba(244,226,191,') +
            (1 - t) * u * (this.ink ? 0.28 : 0.61) +
            ')',
        );
      }
    }
    if (fx(2) && u > 0) {
      b.save();
      b.translate(px, py);
      b.rotate(angle);
      const grad = b.createLinearGradient(-sx * (0.44 + 1.3 * u), 0, -sx * 0.32, 0);
      grad.addColorStop(0, '#121b2100');
      grad.addColorStop(1, '#121b21ec');
      b.fillStyle = grad;
      b.fillRect(-sx * (0.44 + 1.3 * u), -sy, sx * (0.14 + 1.3 * u), sy);
      b.restore();
    }
    if (fx(3)) {
      const ax = px,
        ay = py - sy + 3;
      const tipX = ax + sin(g.antenna) * unit * 1.03,
        tipY = ay - cos(g.antenna) * unit * 0.87;
      b.strokeStyle = '#15222b';
      b.lineWidth = max(2, unit * 0.049);
      b.beginPath();
      b.moveTo(ax, ay);
      b.quadraticCurveTo(ax, ay - unit * 0.72, tipX, tipY);
      b.stroke();
      oval(b, tipX, tipY, 0.12 * unit, 0.12 * unit, '#14232b');
      if (!this.ink) oval(b, tipX, tipY, 0.074 * unit, 0.074 * unit, '#cafa43');
    }
    a.visible = !wheel;
    if (wheel) {
      const rad = unit * 0.77;
      b.save();
      b.translate(px, py - rad);
      b.rotate(d / 0.77);
      oval(b, 0, 0, rad, rad, '#131b23');
      oval(b, 0, 0, rad * 0.78, rad * 0.78, '#dfe7db');
      const samples = fx(5) ? 18 : 1;
      for (let k = 0; k < samples; k++) {
        b.save();
        b.rotate(-u * k * 0.078);
        b.fillStyle = 'rgba(14,23,29,' + min(1, 2.1 / samples) + ')';
        for (let j = 0; j < 4; j++) {
          b.fillRect(0, -0.068 * rad, rad * 0.81, 0.136 * rad);
          b.rotate(PI * 0.5);
        }
        b.restore();
      }
      oval(b, 0, 0, rad * 0.21, rad * 0.21, '#151d25');
      oval(b, 0, 0, rad * 0.102, rad * 0.102, '#cafa43');
      b.restore();
    }
    cam.left = -w / 2;
    cam.right = w / 2;
    cam.top = h / 2;
    cam.bottom = -h / 2;
    cam.near = 0.1;
    cam.far = 3000;
    cam.position.set(0, 0, 1000);
    cam.updateProjectionMatrix();
    a.position.set(px - w / 2, h / 2 - py + sy * 0.5, 0);
    a.scale.set(sx, sy, unit);
    a.rotation.set(0, 0, -angle - (fx(8) ? g.skid * 0.22 : 0));
    for (let j = 0; j < 4; j++) {
      let m = this.rings[j],
        dx = (g.next + j * spacing(2) - g.d) * travelScale;
      m.visible = dx * unit < w - px + unit;
      m.scale.setScalar(0.68 * unit);
      m.rotation.set(0, 0, 0);
      m.position.set(px + dx * unit - w / 2, h / 2 - ground(dx) + 2.04 * unit, -unit);
    }
    this.gl.render(this.scene, cam);
    a.visible = true;
    if (fx(6)) {
      let y = h * (this.ink ? 0.785 : 0.86);
      c.fillStyle = this.ink ? '#fff' : '#222f37';
      c.fillRect(0, y, w, h - y);
      c.fillStyle = this.ink ? '#101010' : '#5c6870';
      c.fillRect(0, y, w, 2);
      if (this.ink) c.fillRect(0, y + 0.74 * unit, w, 2);
      for (let i = 0; i < 10; i++) {
        let x = i * unit * 6 - wrap(d * unit * 1.6, unit * 6);
        for (let j = 0; j < 3; j++) {
          let px0 = x + j * unit * 0.47;
          poly(
            c,
            [
              px0,
              y + 3,
              px0 + unit * 0.24,
              y + 3,
              px0 - unit * 0.25,
              y + unit * 0.75,
              px0 - unit * 0.49,
              y + unit * 0.75,
            ],
            this.ink ? '#0a0c10' : '#d2eb68',
          );
        }
      }
    }
  }
  drive(g, fx) {
    const { w, h, cam, ctx: c, actor: a, boxes: b, trees: t, rocks: r } = this;
    const d = g.d,
      u = g.speed / 39,
      sl = slope(d),
      base = bend(d);
    const path = (z) => bend(d + z) - base - z * sl;
    const turn = (slope(d + 14) - sl) * 4.5;
    const shake = fx(14) ? u * u : 0;
    const bank = fx(15) ? clamp(turn, -1, 1) * 0.045 - 0.016 * g.lean : 0;
    const lag = fx(11) ? g.lag : 0;
    const narrow = clamp((1.45 - w / h) / 0.9);
    const eye = 3.94 - (fx(9) ? 1.18 : 0) + 0.7 * narrow,
      back = 6.8 + lag * 1.55 + 3.1 * narrow;
    cam.fov = 50 + (fx(10) ? u * 13 : 0) + narrow * 9;
    const pitch = Math.atan((eye - 0.67) / 6.8) - 0.2 - narrow * 0.092;
    cam.position.set(
      g.x * 0.73 + shake * 0.035 * sin(g.t * 27),
      eye + shake * 0.046 * cos(g.t * 32),
      back,
    );
    cam.rotation.order = 'YXZ';
    cam.rotation.set(-pitch, 0, bank + shake * 0.004 * sin(g.t * 37));
    cam.updateProjectionMatrix();
    const horizon = 0.5 - Math.tan(pitch) / (2 * Math.tan((cam.fov * PI) / 360));
    this.skyPaint(g, false, cam.rotation.z, -sl * w * 0.33, horizon + 0.08);
    for (const f of this.ink ? this.edges : this.ribbons) f(path);
    const cube = 1.43;
    a.scale.setScalar(cube);
    a.position.set(g.x, 0.73, 0);
    a.rotation.set(0, -g.lean * 0.17, -0.023 * g.lean);
    this.shade.scale.set(1.22, 0.89, 1);
    this.shade.position.set(g.x - 0.19, 0.029, 0.02);
    this.shade.visible = true;
    this.shade.material.opacity = this.ink ? 0.13 : 0.36;
    const bar = (x, z, y, sx, sy, sz, col, rz = 0) => {
      const theta = slope(d + z) - sl;
      b.put(path(z) + x, y, -z, sx, sy, sz * Math.sqrt(1 + theta * theta), col, -Math.atan(theta), rz);
    };
    for (let i = 0; i < 19; i++) {
      let z = i * 8 - wrap(d, 8);
      for (let x of [-1.5, 1.5]) bar(x, z, 0.021, 0.104, 0.008, 3.6, this.ink ? ink : cream);
    }
    if (!this.ink)
      for (let i = 0; i < 38; i++) {
        const z = i * 4 - wrap(d, 4) - 4;
        for (let dir of [-1, 1]) bar(5.86 * dir, z, 0.028, 0.42, 0.012, 2, 0xf56837);
      }
    for (let j of [-1, 1]) {
      for (let i = 0; i < 40; i++) {
        let idx = floor(d / 4) + i - 2,
          z = idx * 4 - d;
        let m = idx * 71 + j * 13,
          rand = rnd(m);
        const x = j * (9 + 6 * rand),
          k = 2.6 + 4.5 * rnd(m + 8);
        if (!this.ink) {
          if (rnd(m - 9) > 0.16) {
            b.put(path(z) + x, 0.7, -z, 0.22, 1.65, 0.22, 0x593e31);
            let col =
              rnd(m + 55) > 0.5 ? [0x17473f, 0x226154, 0x39805b] : [0x163d3f, 0x1c544b, 0x2d6d4d];
            for (let l = 0; l < 3; l++)
              t.put(
                path(z) + x,
                k * (0.38 + l * 0.219),
                -z,
                k * (0.264 - l * 0.045),
                k * (0.61 - l * 0.058),
                k * (0.264 - l * 0.045),
                col[l],
                m,
              );
          }
          let x2 = j * (16 + 18 * rnd(m - 3)),
            h2 = 5 + 9 * rnd(m + 21);
          t.put(path(z) + x2, h2 * 0.45, -z, h2 * 0.33, h2 * 1.14, h2 * 0.33, 0x286051, m);
          r.put(
            path(z) + x2,
            0,
            -z,
            6 + rnd(m) * 6,
            1.6 + rnd(m + 3) * 3,
            6,
            rnd(m) > 0.47 ? 0x6f9e62 : 0x89ac63,
            m,
          );
          if (rand < 0.52)
            r.put(path(z) + j * (7.65 + rand * 2.3), 0.05, -z, 1.1, 0.42 + rand, 1.4, 0x879896, m);
          if (idx % 2 === 0) {
            bar(6.42 * j, z, 0.45, 0.14, 0.88, 0.14, cream);
            bar(6.42 * j, z, 0.7, 0.154, 0.23, 0.16, ink);
            bar(6.42 * j, z, 0.7, 0.158, 0.082, 0.165, 0xff8a38);
          }
          if (wrap(idx, 7) === 2) {
            bar(6.97 * j, z, 1.93, 0.066, 3.95, 0.08, ink);
            bar(6.52 * j, z, 3.08, 0.86, 1.85, 0.055, ink);
            for (let q = 0; q < 3; q++)
              bar(6.52 * j, z - 0.048, 3.49 - 0.34 * q, 0.58, 0.14, 0.06, lime, -0.34 * j);
          }
        } else if (fx(16) && idx % 3 === 0) bar(6.4 * j, z, 1.42, 0.32, 2.84, 0.32, 0x292d32);
        if (fx(17)) {
          const amount = clamp((sin(idx * 0.18 - 1.45) - 0.18) * 2.6);
          if (amount > 0) {
            const x = j * (8.8 - 1.2 * amount);
            bar(x, z, 1.58 * amount, 0.55, 3.3 * amount, 4.25, 0x6a7c84);
            bar(x, z, 3.25 * amount, 0.61, 0.16, 4.3, this.ink ? ink : cream);
            bar(x, z, 2.82 * amount, 0.61, 0.16, 4.3, this.ink ? cream : lime);
          }
        }
      }
    }
    if (fx(12)) {
      for (let i = 0; i < 4; i++)
        for (let q = 0; q < 13; q++) {
          const z = 84 * (floor(d / 84) + i) - d + q * 10.7 - q * q * 0.325;
          if (z >= -6 && z < 129)
            for (let j of [-1, 1]) bar(j * 4.86, z, 0.03, 0.64, 0.009, 0.29, this.ink ? ink : cream);
        }
    }
    for (let i = 0; i < 4; i++) {
      let z = g.next + i * spacing(3) - d,
        m = this.rings[i];
      m.visible = z < 128;
      m.position.set(
        path(z) + lanes[(g.phase + i) % lanes.length] * 3,
        1.27 + 0.054 * sin(g.t * 3 + i),
        -z,
      );
      m.rotation.set(0, -Math.atan(slope(d + z) - sl), 0);
      m.scale.setScalar(1.04);
    }
    const traffic = (z, x, col, coming) => {
      bar(x, z, 0.48, 1.04, 0.81, 1.95, col);
      bar(x, z - 0.08, 0.96, 0.94, 0.44, 1.13, 0x26394a);
      bar(x, z - 0.08, 1.2, 1, 0.1, 1.17, col);
      for (let side of [-1, 1]) {
        bar(x + 0.32 * side, z - 0.98, 0.59, 0.22, 0.12, 0.09, coming ? cream : 0xff4a20);
        for (let off of [-0.59, 0.59]) bar(x + 0.45 * side, z + off, 0.24, 0.21, 0.48, 0.44, ink);
      }
    };
    if (fx(18)) traffic(wrap(58 + g.t * 12 - d, 114) - 13, -4.57, 0x46bceb, false);
    if (fx(19)) traffic(wrap(84 - g.t * 19 - d, 135) - 13, 4.6, 0xf5eee4, true);
    t.flush();
    r.flush();
    b.flush();
    this.gl.render(this.scene, cam);
    if (fx(16) && u > 0.08) {
      // A feathered edge pass samples the rendered world before the HUD.
      if (!this.edge) this.edge = document.createElement('canvas');
      const pic = this.edge;
      if (pic.width !== floor(w * 0.52) || pic.height !== floor(h * 0.52)) {
        pic.width = floor(w * 0.52);
        pic.height = floor(h * 0.52);
      }
      const p = pic.getContext('2d');
      p.clearRect(0, 0, pic.width, pic.height);
      for (let q = 0; q < 5; q++) {
        let s = 1 + q * 0.018 * u;
        p.globalAlpha = 1 / (q + 1);
        p.drawImage(
          this.canvas,
          (pic.width * (1 - s)) / 2,
          (pic.height * (1 - s)) / 2,
          pic.width * s,
          pic.height * s,
        );
      }
      const mask = p.createLinearGradient(0, 0, pic.width, 0);
      for (const [k, v] of [
        [0, 0.98],
        [0.27, 0],
        [0.73, 0],
        [1, 0.98],
      ])
        mask.addColorStop(k, 'rgba(0,0,0,' + v + ')');
      p.globalCompositeOperation = 'destination-in';
      p.fillStyle = mask;
      p.fillRect(0, 0, pic.width, pic.height);
      p.globalCompositeOperation = 'source-over';
      p.globalAlpha = 1;
      c.drawImage(pic, 0, 0, w, h);
    }
    if (fx(13)) {
      for (let i = 0; i < 42; i++) {
        let n = wrap(rnd(i) + d * 0.016, 1),
          x = (i % 2 ? 1 : -1) * (0.24 + n * 0.36) * w;
        let y = (rnd(i * 4 + 5) - 0.35) * h * 1.6 * (0.44 + n * 0.63);
        const k = (0.025 + 0.19 * rnd(i + 9)) * u;
        poly(
          c,
          [
            w / 2 + x,
            h * horizon + y,
            w / 2 + x * (1 + k),
            h * horizon + y * (1 + k),
            w / 2 + x * (1 + k),
            h * horizon + y * (1 + k) + (0.7 + 2.7 * u),
          ],
          (this.ink ? 'rgba(20,22,25,' : 'rgba(255,255,243,') + 0.77 * u * sin(n * PI) + ')',
        );
      }
    }
  }
}
