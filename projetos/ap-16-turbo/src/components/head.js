// Cabeçote, comando e trem de válvulas.
import * as G from '../engine/geo.js';
import { CYL_Z, MAIN_Z, valveZ } from '../data/components.js';
import { GEO } from '../data/specs.js';
import { valveLift, DEG } from '../engine/kinematics.js';
import { CAM_Y, HEAD_FACE_Y, port } from './layout.js';

const CAM_BASE_R = 18;
const ALL_VALVES = [0, 1, 2, 3].flatMap((cyl) => ['in', 'ex'].map((kind) => ({ cyl, kind, z: valveZ(cyl, kind) })));

function horizontal(shape, y0, y1, mat) {
  const m = G.extrude(shape, y1 - y0, mat, 'y');
  m.position.y = y0;
  return m;
}

export function head({ m }) {
  const al = m('aluminum');
  const mach = m('machined');
  const g = G.group();

  const deck = G.rectShape(-83, -190, 83, 190, 14);
  for (const z of CYL_Z) deck.holes.push(G.circlePath(0, z, 40));
  g.add(horizontal(deck, 222.2, 236, al));
  for (const z of CYL_Z) g.add(G.cyl(40.5, 40.5, 4, mach, 'y', 0, HEAD_FACE_Y + 3.6, z, 40));
  for (const { kind, z } of ALL_VALVES) {
    g.add(G.torus(kind === 'in' ? GEO.intakeValveR - 1 : GEO.exhaustValveR - 1, 1.5, m('darkSteel'), 'y', 0, HEAD_FACE_Y + 1, z));
  }

  const wall = G.rectShape(-84, -190, 84, 190, 14);
  wall.holes.push(G.rectShape(-70, -178, 70, 178, 20));
  g.add(horizontal(wall, 236, 342, al));
  const lip = G.rectShape(-86, -192, 86, 192, 14);
  lip.holes.push(G.rectShape(-70, -178, 70, 178, 20));
  g.add(horizontal(lip, 340, CAM_Y, mach));

  // dutos (lado +X) e flanges
  for (const { cyl, kind } of ALL_VALVES) {
    const pts = port(cyl, kind);
    g.add(G.pipe(pts, kind === 'in' ? 15 : 14, al, { segments: 24, flange: 2.4, flangeMat: mach }));
  }
  // alojamentos dos tuchos
  for (const { z } of ALL_VALVES) g.add(G.lathe([[18.2, 306], [22, 306], [22, 328], [18.2, 328]], mach, 0, 0, z, 32));
  for (const x of [-46, 46]) g.add(G.box(48, 8, 356, al, x, 309, 0));
  // cavaletes dos mancais do comando
  for (const z of MAIN_Z) {
    const s = new G.Shape2();
    s.moveTo(-70, 312);
    s.lineTo(70, 312);
    s.lineTo(70, 324);
    s.lineTo(30, CAM_Y);
    s.lineTo(17, CAM_Y);
    s.absarc(0, CAM_Y, 17, 0, Math.PI, true);
    s.lineTo(-30, CAM_Y);
    s.lineTo(-70, 324);
    s.closePath();
    const tower = G.extrude(s, 13, al);
    tower.position.z = z;
    g.add(tower);
  }
  g.add(G.cyl(24, 24, 18, al, 'x', -90, 300, -165)); // saída de água
  return { object: g };
}

export function valveCover({ m }) {
  const mat = m('red');
  const s = new G.Shape2();
  s.moveTo(-72, CAM_Y);
  s.lineTo(-72, 376);
  s.quadraticCurveTo(-72, 408, -36, 408);
  s.lineTo(36, 408);
  s.quadraticCurveTo(72, 408, 72, 376);
  s.lineTo(72, CAM_Y);
  s.lineTo(68, CAM_Y);
  s.lineTo(68, 375);
  s.quadraticCurveTo(68, 403, 34, 403);
  s.lineTo(-34, 403);
  s.quadraticCurveTo(-68, 403, -68, 375);
  s.lineTo(-68, CAM_Y);
  s.closePath();
  const shell = G.extrude(s, 372, mat);
  const g = G.group(shell);
  for (const z of [-187, 187]) {
    const cap = G.rectShape(-72, CAM_Y, 72, 400, 20);
    cap.holes.push(G.circlePath(0, CAM_Y, 15));
    const e = G.extrude(cap, 5, mat);
    e.position.z = z;
    g.add(e);
  }
  for (const x of [-26, 0, 26]) g.add(G.box(8, 4, 250, m('machined'), x, 409, -30));
  g.add(G.cyl(24, 26, 16, m('plastic'), 'y', 0, 415, 130)); // tampa de óleo
  g.add(G.bolts([[-60, 399, 160], [60, 399, 160], [-60, 399, 0], [60, 399, 0], [-60, 399, -160], [60, 399, -160]], 4, 20, m('steel')));
  return { object: g };
}

export function camshaft({ m }) {
  const spin = G.group();
  spin.position.y = CAM_Y;
  spin.add(G.cyl(11.5, 11.5, 420, m('steel'), 'z', 0, 0, 20));
  for (const z of MAIN_Z) spin.add(G.cyl(16.6, 16.6, 12, m('polished'), 'z', 0, 0, z));
  for (const { cyl, kind, z } of ALL_VALVES) {
    // perfil amostrado da própria curva de levante: came e válvula ficam em fase
    const s = new G.Shape2();
    for (let i = 0; i <= 120; i++) {
      const psi = (i / 120) * 360;
      const rad = CAM_BASE_R + valveLift(2 * (psi + 90), cyl, kind);
      const x = Math.cos(psi * DEG) * rad;
      const y = Math.sin(psi * DEG) * rad;
      if (i) s.lineTo(x, y);
      else s.moveTo(x, y);
    }
    const lobe = G.extrude(s, 13, m('darkSteel'), 'z', 1);
    lobe.position.z = z;
    spin.add(lobe);
  }
  return { object: spin, update: ({ theta }) => { spin.rotation.z = (-theta / 2) * DEG; } };
}

export function camCaps({ m }) {
  const g = G.group();
  for (const z of MAIN_Z) {
    const s = new G.Shape2();
    s.absarc(0, CAM_Y, 27, 0, Math.PI, false);
    s.lineTo(-17, CAM_Y);
    s.absarc(0, CAM_Y, 17, Math.PI, 0, true);
    s.closePath();
    const c = G.extrude(s, 12, m('aluminum'), 'z', 1);
    c.position.z = z;
    g.add(c);
  }
  g.add(G.bolts(MAIN_Z.flatMap((z) => [[-22, CAM_Y + 12, z], [22, CAM_Y + 12, z]]), 3.4, 26, m('steel')));
  return { object: g };
}

/** Parte que desce com o came; `base` é a posição fechada. */
function follower(motion, cyl, kind) {
  return ({ theta }) => { motion.position.y = -valveLift(theta, cyl, kind); };
}

export function lifter({ m }, { cyl, kind }) {
  const motion = G.group(G.lathe([[0, 324], [14, 324], [14, 309], [17.6, 309], [17.6, 328], [0, 328]], m('machined'), 0, 0, valveZ(cyl, kind)));
  return { object: motion, update: follower(motion, cyl, kind) };
}

export function valve({ m }, { cyl, kind }) {
  const r = kind === 'in' ? GEO.intakeValveR : GEO.exhaustValveR;
  const motion = G.group(G.lathe(
    [[0, 0], [r - 0.8, 0], [r, 1.5], [r, 2.8], [r * 0.45, 8], [3.6, 17], [3.5, 89], [2.7, 89.5], [2.7, 91], [3.5, 91.5], [3.5, 92], [0, 92]],
    m(kind === 'in' ? 'polished' : 'exhaustIron'), 0, HEAD_FACE_Y, valveZ(cyl, kind)));
  return { object: motion, update: follower(motion, cyl, kind) };
}

export function spring({ m }, { cyl, kind }) {
  const z = valveZ(cyl, kind);
  const seat = 269;
  const free = 47;
  const coil = G.spring(11.5, free, 6, 1.9, m('blue'));
  coil.position.set(0, seat, z);
  const retainer = G.lathe([[4, 316], [14, 316], [14, 319], [8, 322], [6, 323], [4, 323]], m('steel'), 0, 0, z);
  const baseSeat = G.torus(11.5, 2, m('darkSteel'), 'y', 0, seat - 1, z);
  return {
    object: G.group(coil, retainer, baseSeat),
    update: ({ theta }) => {
      const lift = valveLift(theta, cyl, kind);
      coil.scale.y = (free - lift) / free;
      retainer.position.y = -lift;
    },
  };
}

export function valveSeal({ m }, { cyl, kind }) {
  return { object: G.group(G.lathe([[3.8, 263], [7.5, 263], [7.5, 268], [5, 273], [3.8, 273]], m('silicone'), 0, 0, valveZ(cyl, kind))) };
}

export function valveGuide({ m }, { cyl, kind }) {
  return { object: G.group(G.lathe([[3.7, 239], [6.8, 239], [6.8, 263], [3.7, 263]], m('bronze'), 0, 0, valveZ(cyl, kind))) };
}
