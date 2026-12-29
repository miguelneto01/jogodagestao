// Conjunto móvel. Os grupos internos são animados pela cinemática real (mm).
import * as G from '../engine/geo.js';
import { CYL_Z, MAIN_Z } from '../data/components.js';
import { GEO } from '../data/specs.js';
import { sliderCrank, FIRING_OFFSET, DEG } from '../engine/kinematics.js';

const r = GEO.crankRadius;
const L = GEO.rodLength;
const PIN_PHASE = FIRING_OFFSET.map((o) => (o % 360) * DEG);

/** Bochecha com contrapeso: moente em +Y local. */
function web(mat) {
  const s = new G.Shape2();
  s.moveTo(-24, r);
  s.absarc(0, r, 26, Math.PI, 0, true);
  s.lineTo(32, 0);
  s.lineTo(58, -26);
  s.absarc(0, 0, 63, -0.42, -Math.PI + 0.42, true);
  s.lineTo(-32, 0);
  s.closePath();
  return G.extrude(s, 12, mat, 'z', 2);
}

export function crankshaft({ m }) {
  const mat = m('steel');
  const pol = m('polished');
  const spin = G.group();
  for (const z of MAIN_Z) spin.add(G.cyl(GEO.mainJournalR, GEO.mainJournalR, 37, pol, 'z', 0, 0, z, 40));
  CYL_Z.forEach((z, cyl) => {
    const throwGroup = G.group();
    throwGroup.rotation.z = -PIN_PHASE[cyl];
    for (const dz of [-19.5, 19.5]) {
      const w = web(mat);
      w.position.z = z + dz;
      throwGroup.add(w);
    }
    throwGroup.add(G.cyl(GEO.rodJournalR, GEO.rodJournalR, 27, pol, 'z', 0, r, z, 40));
    throwGroup.add(G.cyl(4, 4, 28, m('darkSteel'), 'z', 0, r, z, 12)); // furo de óleo
    spin.add(throwGroup);
  });
  spin.add(G.cyl(20, 20, 66, mat, 'z', 0, 0, 225)); // ponta dianteira
  spin.add(G.cyl(14, 14, 8, mat, 'z', 0, 0, 262));
  spin.add(G.box(6, 5, 30, m('darkSteel'), 0, 20, 218)); // chaveta
  spin.add(G.cyl(46, 46, 14, mat, 'z', 0, 0, -201)); // flange do volante
  return { object: spin, update: ({ theta }) => { spin.rotation.z = -theta * DEG; } };
}

function followPin(cyl, motion) {
  return ({ theta }) => { motion.position.y = sliderCrank(theta, cyl).pinY; };
}

export function piston({ m }, { cyl }) {
  const motion = G.group();
  motion.position.z = CYL_Z[cyl];
  motion.add(G.lathe(
    [[0, 22], [36, 18], [37, -30], [40.3, -30], [40.3, 16.5], [37.5, 16.5], [37.5, 20], [40.2, 20], [40.2, 24],
      [38, 24], [38, 26], [40.2, 26], [40.2, 29], [38, 29], [38, 31], [40.2, 31], [40.2, 35], [39.4, 37.3],
      [30, 37.3], [23, 32.5], [0, 31.5]], m('aluminum'), 0, 0, 0, 48));
  for (const z of [-34, 34]) motion.add(G.torus(13, 4, m('machined'), 'z', 0, 0, z)); // cubos do pino
  return { object: motion, update: followPin(cyl, motion) };
}

export function rings({ m }, { cyl }) {
  const motion = G.group();
  motion.position.z = CYL_Z[cyl];
  const gap = Math.PI * 1.97;
  [[30, 1.0], [25, 1.0], [18.25, 1.7]].forEach(([y, t], i) => {
    const ring = G.torus(39.7, t, m(i === 2 ? 'darkSteel' : 'polished'), 'y', 0, y, 0, gap);
    ring.rotation.z = i * 2.1; // aberturas defasadas
    motion.add(ring);
  });
  return { object: motion, update: followPin(cyl, motion) };
}

export function pin({ m }, { cyl }) {
  const motion = G.group(G.lathe([[6.5, -32], [GEO.pinR, -32], [GEO.pinR, 32], [6.5, 32], [6.5, -32]], m('polished')));
  motion.children[0].rotation.x = Math.PI / 2;
  motion.position.z = CYL_Z[cyl];
  return { object: motion, update: followPin(cyl, motion) };
}

function followRod(cyl, motion) {
  return ({ theta }) => {
    const k = sliderCrank(theta, cyl);
    motion.position.set(k.crankPin.x, k.crankPin.y, CYL_Z[cyl]);
    motion.rotation.z = k.rodAngle;
  };
}

export function rod({ m }, { cyl }) {
  const steel = m('steel');
  const motion = G.group();
  // cabeça (metade superior)
  const half = new G.Shape2();
  half.absarc(0, 0, 33, 0, Math.PI, false);
  half.lineTo(-GEO.rodJournalR - 1.5, 0);
  half.absarc(0, 0, GEO.rodJournalR + 1.5, Math.PI, 0, true);
  half.closePath();
  motion.add(G.extrude(half, 22, steel, 'z', 1.5));
  // haste perfil I
  const beam = new G.Shape2();
  beam.moveTo(-19, 28);
  beam.quadraticCurveTo(-10, 52, -8.5, L - 22);
  beam.lineTo(-12, L - 9);
  beam.lineTo(12, L - 9);
  beam.lineTo(8.5, L - 22);
  beam.quadraticCurveTo(10, 52, 19, 28);
  beam.closePath();
  motion.add(G.extrude(beam, 9, steel, 'z', 1));
  for (const x of [-8.5, 8.5]) motion.add(G.box(4, L - 56, 18, steel, x, (L + 10) / 2, 0));
  // pé
  const eye = new G.Shape2();
  eye.absarc(0, L, 17, 0, Math.PI * 2, false);
  eye.holes.push(G.circlePath(0, L, GEO.pinR + 1));
  motion.add(G.extrude(eye, 24, steel, 'z', 1.5));
  motion.add(G.lathe([[10.1, -12], [11.4, -12], [11.4, 12], [10.1, 12]], m('bronze'), 0, L, 0, 28));
  motion.children.at(-1).rotation.x = Math.PI / 2;
  return { object: motion, update: followRod(cyl, motion) };
}

function halfRing(rOut, rIn, width, mat, bevel = 0) {
  const s = new G.Shape2();
  s.absarc(0, 0, rOut, Math.PI, Math.PI * 2, false);
  s.lineTo(rIn, 0);
  s.absarc(0, 0, rIn, 0, Math.PI, true);
  s.closePath();
  return G.extrude(s, width, mat, 'z', bevel);
}

export function rodCap({ m }, { cyl }) {
  const motion = G.group(
    halfRing(33, GEO.rodJournalR + 1.5, 22, m('darkSteel'), 1.5),
    halfRing(GEO.rodJournalR + 1.5, GEO.rodJournalR + 0.2, 20, m('brass')),
    G.bolts([[-29, -14, 0], [29, -14, 0]], 3.6, 28, m('steel'), [Math.PI, 0, 0]),
  );
  return { object: motion, update: followRod(cyl, motion) };
}

export function mainCap({ m }, { index }) {
  const z = MAIN_Z[index];
  const s = new G.Shape2();
  s.moveTo(-58, 0);
  s.lineTo(-31, 0);
  s.absarc(0, 0, 31, Math.PI, Math.PI * 2, false);
  s.lineTo(58, 0);
  s.lineTo(58, -26);
  s.lineTo(34, -44);
  s.lineTo(-34, -44);
  s.lineTo(-58, -26);
  s.closePath();
  const cap = G.extrude(s, 20, m('castIron'), 'z', 1.5);
  cap.position.z = z;
  return {
    object: G.group(cap, G.bolts([[-44, -36, z], [44, -36, z]], 6, 42, m('steel'), [Math.PI, 0, 0])),
  };
}

export function mainBearing({ m }, { index }) {
  const z = MAIN_Z[index];
  const g = G.group();
  for (const flip of [0, Math.PI]) {
    const shell = halfRing(30.6, GEO.mainJournalR + 0.3, 19, m('brass'));
    shell.rotation.z = flip;
    shell.position.z = z;
    g.add(shell);
  }
  return { object: g };
}

export function flywheel({ m }) {
  const steel = m('steel');
  const spin = G.group();
  const z = -218;
  const disc = new G.Shape2();
  disc.absarc(0, 0, 124, 0, Math.PI * 2, false);
  disc.holes.push(G.circlePath(0, 0, 14));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    disc.holes.push(G.circlePath(Math.cos(a) * 62, Math.sin(a) * 62, 9));
  }
  const d = G.extrude(disc, 18, m('castIron'), 'z', 2);
  d.position.z = z;
  const ring = G.gear(120, 130, 6, 11, steel, 0, 120);
  ring.position.z = z + 2;
  const face = G.lathe([[66, 0], [112, 0]], m('machined'), 0, 0, z - 9.2, 64);
  face.rotation.x = -Math.PI / 2;
  const bolts = [...Array(6)].map((_, i) => {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    return [Math.cos(a) * 34, Math.sin(a) * 34, z - 9];
  });
  spin.add(d, ring, face, G.bolts(bolts, 5, 16, steel, [-Math.PI / 2, 0, 0]));
  return { object: spin, update: ({ theta }) => { spin.rotation.z = -theta * DEG; } };
}
