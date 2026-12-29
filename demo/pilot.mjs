import * as T from 'three';
import model from '../film/player.json' with { type: 'json' };
import { clamp } from './game.mjs';

const smooth = (v) => v * v * (3 - 2 * v);
const pulse = (phase, width) => smooth(clamp(1 - Math.abs(phase) / width));

export class Pilot extends T.Group {
  constructor() {
    super();
    const art = (this.art = new T.Group());
    art.name = model.source;
    this.add(art);

    const material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    const color = new T.Color();
    const parts = new Map();
    for (const part of model.parts) {
      const colors = new Float32Array(part.xyz.length);
      for (const [i, code] of part.colors.entries()) {
        color.setHex(code);
        for (let j = 0; j < 3; j++) color.toArray(colors, i * 9 + j * 3);
      }
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(part.xyz, 3));
      geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
      const mesh = new T.Mesh(geometry, material);
      mesh.name = part.name;
      parts.set(mesh.name, mesh);
      art.add(mesh);
    }

    const hull = parts.get('Pilot').geometry;
    hull.computeBoundingBox();
    const bounds = hull.boundingBox;
    art.scale.fromArray(model.scale).multiplyScalar(1 / ((bounds.max.y - bounds.min.y) * model.scale[1]));
    art.position.y = -bounds.getCenter(new T.Vector3()).y * art.scale.y;
    this.hull = hull.attributes.position.array;
    this.hullMatrix = new T.Matrix4();
    this.eyes = ['L', 'R'].map((side) => ({
      eye: parts.get('PlayerEye_' + side),
      lid: parts.get('PlayerLid_' + side),
      brow: parts.get('PlayerBrow_' + side),
    }));
    this.smile = parts.get('PlayerSmile');
  }

  pose(g, yaw) {
    this.art.rotation.y = yaw;
    const brake = g.skid;
    const flight = clamp(g.y / 1.4);
    const smile = clamp(0.25 + 0.52 * (g.hit / 0.4) + 0.15 * flight - 0.22 * brake);
    const focus = clamp(g.speed / 39 + 0.22 * g.boost) * (1 - 0.72 * smile);
    const lift = 0.16 + 0.55 * brake + 0.29 * flight;
    const gaze = g.mode === 3 ? clamp(g.lean * 0.056, -0.13, 0.13) : 0.055 + 0.048 * g.boost;
    const blink = pulse((g.t + 1.4) % 3.1 - 1.55, 0.12);
    for (const [i, { eye, lid, brow }] of this.eyes.entries()) {
      const sign = i * 2 - 1;
      const x = 0.043 + sign * 0.373 + gaze;
      const y = 1.16 + 0.049 * smile + 0.046 * lift - 0.024 * focus;
      eye.position.set(x, y, 0);
      eye.scale.set(1 - 0.13 * blink, (1 - blink) * (1 - 0.235 * focus + 0.069 * lift), 1);
      eye.visible = blink < 0.99;
      lid.visible = blink > 0;
      lid.position.set(x, y - 0.049, 0);
      lid.scale.set(blink, blink, 1);
      brow.position.set(x - 0.013 * sign, 1.414 + 0.146 * lift - 0.042 * focus, 0);
      brow.scale.y = 0.72 + 0.47 * lift + 0.12 * smile;
      brow.rotation.z = sign * (0.32 * focus - 0.19 * smile);
    }
    this.smile.position.set(0.043 + gaze, 0.958 + 0.02 * lift, 0);
    this.smile.scale.set(smile, smile, 1);
  }

  groundAt(y) {
    // Set the lowest point of the beveled shell on the route even as the pilot leans.
    this.updateMatrix();
    this.art.updateMatrix();
    const m = this.hullMatrix.multiplyMatrices(this.matrix, this.art.matrix).elements;
    let bottom = Infinity;
    for (let i = 0; i < this.hull.length; i += 3)
      bottom = Math.min(bottom, m[1] * this.hull[i] + m[5] * this.hull[i + 1] + m[9] * this.hull[i + 2]);
    this.position.y += y - (bottom + m[13]);
  }
}
