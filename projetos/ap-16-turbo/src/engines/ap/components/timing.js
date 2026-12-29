// Distribuição, correia em V e polias.
import * as THREE from 'three';
import * as G from '../../../engine/geo.js';
import { beltPath, ribbon } from '../../../engine/belts.js';
import { GEO } from '../data/specs.js';
import { DEG } from '../kinematics.js';
import { PULLEY, BELT_Z, V_PULLEY, V_BELT_Z, TENSIONER, INT_SHAFT, CAM_Y } from './layout.js';

const timingCircles = () => [PULLEY.crank, PULLEY.int, PULLEY.cam, PULLEY.tensioner];

export function timingBelt({ m }) {
  const path = beltPath(timingCircles());
  const g = G.group(ribbon(path, 1.2, 4.6, 22, m('rubber'), BELT_Z));
  const pitch = 9.525;
  const count = Math.floor(path.length / pitch);
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(4.4, 3.4, 22), m('plastic'), count);
  teeth.frustumCulled = false;
  const marker = G.box(9, 3.6, 23, m('whitePlastic'));
  g.add(teeth, marker);
  const q = new THREE.Quaternion();
  const mtx = new THREE.Matrix4();
  const up = G.V(0, 0, 1);
  const one = G.V(1, 1, 1);
  const place = (travel) => {
    for (let i = 0; i < count; i++) {
      const p = path.at(travel + (i * path.length) / count);
      q.setFromAxisAngle(up, p.angle);
      // dentes para dentro da correia
      teeth.setMatrixAt(i, mtx.compose(G.V(p.x + Math.sin(p.angle) * 0.2, p.y - Math.cos(p.angle) * 0.2, BELT_Z), q, one));
    }
    teeth.instanceMatrix.needsUpdate = true;
    const p = path.at(travel);
    marker.position.set(p.x - Math.sin(p.angle) * 4, p.y + Math.cos(p.angle) * 4, BELT_Z);
    marker.rotation.z = p.angle;
  };
  place(0);
  return { object: g, update: ({ theta }) => place(theta * DEG * PULLEY.crank.r) };
}

export function sprocket({ m }, { which }) {
  const spec = PULLEY[which];
  const teeth = which === 'crank' ? 22 : 44;
  const ratio = which === 'crank' ? 1 : 0.5;
  const spin = G.group();
  spin.position.set(spec.x, spec.y, BELT_Z);
  spin.add(G.gear(teeth, spec.r - 1, 3.4, 24, m(which === 'crank' ? 'steel' : 'darkSteel'), which === 'crank' ? 0 : 6, 8));
  spin.add(G.torus(spec.r + 1, 1.6, m('steel'), 'z', 0, 0, -13));
  spin.add(G.cyl(14, 14, 32, m('steel'), 'z'));
  spin.add(G.bolts([[0, 0, 16]], 7, 16, m('polished'), [Math.PI / 2, 0, 0]));
  spin.add(G.box(3, 9, 2, m('whitePlastic'), 0, spec.r - 8, 13)); // marca de sincronismo
  return { object: spin, update: ({ theta }) => { spin.rotation.z = -theta * ratio * DEG; } };
}

export function tensioner({ m }) {
  const spin = G.group(
    G.cyl(TENSIONER.r - 1, TENSIONER.r - 1, 24, m('polished'), 'z'),
    G.cyl(18, 18, 26, m('darkSteel'), 'z'),
    G.box(6, 26, 2, m('red'), 0, 0, 13),
  );
  spin.position.set(TENSIONER.x, TENSIONER.y, BELT_Z);
  const bracket = G.box(34, 58, 8, m('castIron'), TENSIONER.x, TENSIONER.y - 14, BELT_Z - 18);
  const bolt = G.bolts([[TENSIONER.x, TENSIONER.y, BELT_Z + 15]], 6, 30, m('steel'), [Math.PI / 2, 0, 0]);
  const ratio = PULLEY.crank.r / TENSIONER.r;
  return { object: G.group(bracket, spin, bolt), update: ({ theta }) => { spin.rotation.z = -theta * ratio * DEG; } };
}

export function intermediateShaft({ m }) {
  const spin = G.group(
    G.cyl(12, 12, 296, m('steel'), 'z', 0, 0, 65),
    G.cyl(17, 17, 24, m('polished'), 'z', 0, 0, 150),
    G.cyl(17, 17, 24, m('polished'), 'z', 0, 0, -20),
  );
  const helical = G.gear(18, 18, 4, 22, m('darkSteel'), 0, 6);
  helical.position.z = -60;
  spin.add(helical);
  spin.position.set(INT_SHAFT.x, INT_SHAFT.y, 0);
  return { object: spin, update: ({ theta }) => { spin.rotation.z = (-theta / 2) * DEG; } };
}

export function timingCover({ m }) {
  const mat = m('plastic');
  const circles = [
    { ...PULLEY.crank, r: PULLEY.crank.r + 14 }, { ...PULLEY.int, r: PULLEY.int.r + 14 },
    { ...PULLEY.cam, r: PULLEY.cam.r + 14 }, { ...PULLEY.tensioner, r: PULLEY.tensioner.r + 14 },
  ];
  const path = beltPath(circles, 6);
  const rim = ribbon(path, -3, 0, 36, mat, BELT_Z + 2);
  const face = new G.Shape2(path.points.map((p) => new THREE.Vector2(...p)));
  for (const c of [PULLEY.crank, PULLEY.cam, PULLEY.int]) face.holes.push(G.circlePath(c.x, c.y, 16));
  const front = G.extrude(face, 3, mat);
  front.position.z = BELT_Z + 21.5;
  const g = G.group(rim, front);
  g.add(G.bolts([[-108, 105, BELT_Z + 24], [52, CAM_Y - 40, BELT_Z + 24], [55, 25, BELT_Z + 24]], 4, 14, m('steel'), [Math.PI / 2, 0, 0]));
  return { object: g };
}

function vPulley(m, r, z, mat) {
  return G.group(
    G.lathe([[10, -11], [r, -11], [r, -7], [r - 9, 0], [r, 7], [r, 11], [10, 11]], mat, 0, 0, 0, 48),
    G.cyl(r * 0.35, r * 0.35, 26, m('darkSteel')),
  );
}

function spinPulley(m, spec, mat) {
  const p = vPulley(m, spec.r, V_BELT_Z, mat);
  p.rotation.x = Math.PI / 2;
  const marks = G.group(
    ...[0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2;
      return G.cyl(spec.r * 0.14, spec.r * 0.14, 24, m('rubber'), 'z', Math.cos(a) * spec.r * 0.58, Math.sin(a) * spec.r * 0.58, 0);
    }),
  );
  const spin = G.group(p, marks);
  spin.position.set(spec.x, spec.y, V_BELT_Z);
  return spin;
}

export function crankPulley({ m }) {
  const spin = spinPulley(m, V_PULLEY.crank, m('steel'));
  spin.add(G.bolts([[0, 0, 15]], 9, 22, m('polished'), [Math.PI / 2, 0, 0]));
  return { object: spin, update: ({ theta }) => { spin.rotation.z = -theta * DEG; } };
}

export function vBelt({ m }) {
  const { crank, alternator, water } = V_PULLEY;
  const path = beltPath([crank, alternator, water].map((c) => ({ ...c, r: c.r - 3 })), 5);
  const g = G.group(ribbon(path, -4, 3, 11, m('rubber'), V_BELT_Z));
  const marker = G.box(16, 8, 12, m('whitePlastic'));
  g.add(marker);
  const place = (travel) => {
    const p = path.at(travel);
    marker.position.set(p.x, p.y, V_BELT_Z);
    marker.rotation.z = p.angle;
  };
  place(0);
  return { object: g, update: ({ theta }) => place(theta * DEG * (crank.r - 3)) };
}

export function alternator({ m }) {
  const { x, y, r } = V_PULLEY.alternator;
  const z = V_BELT_Z - 54;
  const g = G.group();
  g.add(G.cyl(55, 55, 62, m('aluminum'), 'z', x, y, z));
  g.add(G.cyl(42, 55, 14, m('aluminum'), 'z', x, y, z + 38));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const vent = G.box(5, 16, 46, m('darkSteel'), x + Math.cos(a) * 52, y + Math.sin(a) * 52, z);
    vent.rotation.z = a - Math.PI / 2;
    g.add(vent);
  }
  g.add(G.cyl(36, 36, 16, m('plastic'), 'z', x, y, z - 38));
  g.add(G.box(80, 14, 20, m('castIron'), x + 72, y - 48, z));
  const spin = spinPulley(m, V_PULLEY.alternator, m('steel'));
  g.add(spin);
  const ratio = (V_PULLEY.crank.r / r);
  return { object: g, update: ({ theta }) => { spin.rotation.z = -theta * ratio * DEG; } };
}

export function waterPump({ m }) {
  const { x, y, r } = V_PULLEY.water;
  const g = G.group();
  g.add(G.cyl(48, 52, 30, m('aluminum'), 'z', x, y, 206));
  g.add(G.cyl(20, 30, 26, m('aluminum'), 'z', x, y, 232));
  g.add(G.box(60, 70, 24, m('aluminum'), x - 40, y, 201));
  g.add(G.bolts([0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2;
    return [x + Math.cos(a) * 42, y + Math.sin(a) * 42, 222];
  }), 4, 20, m('steel'), [Math.PI / 2, 0, 0]));
  const rotor = G.impeller(30, 16, 7, m('brass'), 1, 0.8);
  rotor.position.set(x, y, 188);
  const spin = spinPulley(m, V_PULLEY.water, m('steel'));
  g.add(rotor, spin);
  const ratio = V_PULLEY.crank.r / r;
  return {
    object: g,
    update: ({ theta }) => {
      spin.rotation.z = -theta * ratio * DEG;
      rotor.rotation.z = -theta * ratio * DEG;
    },
  };
}
