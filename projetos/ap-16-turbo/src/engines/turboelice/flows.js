// Caminhos dos fluxos do turboélice (fluxo reverso) e chama da câmara.
import * as THREE from 'three';
import { FUEL_LINE, OIL_LINE, STUB_Z, Z1, Z2, LINER } from './builders.js';
import { STAGE1, STAGE2 } from './specs.js';

const at = (a) => ([r, z]) => [Math.cos(a) * r, Math.sin(a) * r, z];

export function flowDefs() {
  const defs = [];
  const add = (type, path, opts = {}) => defs.push({ type, path, count: 14, size: 5, need: 5, on: (s) => s.ng > 8, rate: (s) => 0.4 + s.ng / 45, ...opts });
  for (let i = 0; i < 8; i++) {
    const p = at(((i + 0.5) / 8) * Math.PI * 2);
    add('air', [[330, -345], [230, -335], [165, -325], [110, -300], [74, -262], [74, -215], [76, -110]].map(p), { need: 6, count: 16 });
    add('boost', [[76, -110], [82, -92], [104, -66], [128, -52], [165, -50], [192, -34], [200, 0], [201, 120], [200, 205]].map(p), { count: 18 });
    add('exhaust', [[166, 205], [160, 130], [156, 40], [140, 6], [104, 6], [84, 26], [82, 56], [84, 150], [90, 205], [104, 250], [112, 300]].map(p), { need: 4, count: 24, size: 6, on: (s) => s.lit });
    // dali os gases se dividem para os dois escapes
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const side = Math.cos(a) > 0 ? 1 : -1;
    add('exhaust', [p([112, 300]), [side * 130, Math.sin(a) * 60, STUB_Z], [side * 225, 6 + Math.sin(a) * 30, STUB_Z], [side * 285, 14 + Math.sin(a) * 30, STUB_Z - 30], [side * 330, 20 + Math.sin(a) * 30, STUB_Z - 100], [side * 400, 40 + Math.sin(a) * 40, STUB_Z - 280]],
      { need: 4, count: 14, size: 7, on: (s) => s.lit });
  }
  for (let i = 0; i < 10; i++) {
    const p = at((i / 10) * Math.PI * 2);
    for (const r of [330, 560]) add('wind', [[r * 1.1, 1500], [r, 900], [r * 0.95, 600], [r * 0.9, -500]].map(p), { need: 1, count: 14, size: 5, on: (s) => s.rpm > 100, rate: (s) => 0.5 + s.power / 25 });
  }
  add('fuel', FUEL_LINE, { need: 2, count: 26, size: 4.5, on: (s) => s.lit, rate: (s) => 0.4 + s.ng / 80 });
  const ring = [...Array(25)].map((_, i) => at((i / 24) * Math.PI * 2 - 0.42)([228, 193]));
  add('fuel', ring, { need: 5, count: 40, size: 4.5, on: (s) => s.lit, rate: (s) => 0.4 + s.ng / 80 });
  const oil = { need: 2, size: 4.5, on: (s) => s.ng > 5, rate: (s) => 0.3 + s.oilPressure / 5 };
  add('oil', OIL_LINE, { ...oil, count: 40 });
  add('oil', [[-60, -140, 540], [-90, -205, 420], [-96, -212, 100], [-92, -205, -300], [-80, -160, -440]], { ...oil, count: 32 });
  add('oil', [[-66, -58, -540], [-20, -20, -470], [0, 14, -256], [0, 16, 22]], { ...oil, count: 18 });
  add('oil', [[0, 0, 500], [0, 0, 700], [0, 0, 870]], { ...oil, need: 1, count: 12 });
  // força: turbina livre → planetários → hélice
  const pw = { size: 6, need: 3, on: (s) => s.rpm > 50, rate: (s) => 0.6 + s.power / 40 };
  const c1 = ((STAGE1.sun + STAGE1.planet) * STAGE1.mod) / 2;
  const c2 = ((STAGE2.sun + STAGE2.planet) * STAGE2.mod) / 2;
  add('power', [[60, 0, 146], [14, 0, 160], [0, 0, 220], [0, 0, 440], [0, 0, Z1]], { ...pw, count: 22 });
  for (let i = 0; i < 3; i++) {
    const p = at((i / 3) * Math.PI * 2 + 0.3);
    add('power', [[0, Z1], [c1, Z1], [c1, Z1 + 24], [20, Z1 + 40], [0, Z2], [c2, Z2], [c2, Z2 + 24], [24, Z2 + 40], [0, 660], [0, 800]].map(p), { ...pw, count: 18 });
  }
  return defs;
}

/** Chama anular: cones que tremulam junto aos bicos. Puramente visual. */
export class Flame {
  constructor(parent) {
    this.group = new THREE.Group();
    this.geo = new THREE.ConeGeometry(20, 110, 12, 1, true).rotateX(-Math.PI / 2);
    this.outer = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.inner = new THREE.MeshBasicMaterial({ color: 0x6fb4ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
    this.cones = [];
    for (let i = 0; i < 14; i++) {
      const a = ((i + 0.5) / 14) * Math.PI * 2;
      const r = (LINER.rIn + LINER.rOut) / 2;
      const o = new THREE.Mesh(this.geo, this.outer);
      const n = new THREE.Mesh(this.geo, this.inner);
      n.scale.setScalar(0.45);
      n.position.z = 28;
      const g = new THREE.Group();
      g.add(o, n);
      g.position.set(Math.cos(a) * r, Math.sin(a) * r, 140);
      this.group.add(g);
      this.cones.push(g);
    }
    this.t = 0;
    parent.add(this.group);
  }

  update({ s, dt, visible, stage, view }) {
    this.group.visible = Boolean(s.lit) && visible && stage < 5 && !['lubrication', 'gearbox', 'propeller'].includes(view);
    if (!this.group.visible) return;
    this.t += dt * 9;
    const size = 0.55 + 0.45 * (s.ng / 100);
    this.cones.forEach((c, i) => c.scale.set(size, size, size * (0.85 + 0.2 * Math.sin(this.t + i * 2.4) + 0.1 * Math.sin(this.t * 2.3 + i))));
  }

  dispose() {
    this.geo.dispose();
    this.outer.dispose();
    this.inner.dispose();
    this.group.removeFromParent();
  }
}
