// Admissão/combustível, ignição, lubrificação e arrefecimento.
import * as G from '../engine/geo.js';
import { GEO } from '../data/specs.js';
import { DEG } from '../engine/kinematics.js';
import { PATHS, intakeRunner, valveZ, CYL_Z, INT_SHAFT } from './layout.js';

const hose = (m, pts, r, key = 'rubber', opts = {}) =>
  G.pipe(pts, r, m(key), { flange: 1.8, flangeMat: m('polished'), segments: 80, ...opts });

export function intakeManifold({ m }) {
  const al = m('aluminum');
  const g = G.group();
  g.add(G.cyl(40, 40, 320, al, 'z', 235, 345, 10, 40));
  g.add(G.cyl(40, 26, 20, al, 'z', 235, 345, -160));
  for (let cyl = 0; cyl < 4; cyl++) {
    const pts = intakeRunner(cyl);
    g.add(G.pipe(pts, 16, al, { flange: 2.5, segments: 40 }));
    g.add(G.box(8, 40, 42, al, 90, 288, pts[3][2]));
    g.add(G.bolts([[96, 304, pts[3][2] + 14], [96, 274, pts[3][2] - 14]], 3.6, 20, m('steel'), [0, 0, -Math.PI / 2]));
  }
  for (const z of [-90, 0, 90]) g.add(G.torus(40.5, 2.4, m('machined'), 'z', 235, 345, z));
  return { object: g };
}

export function throttleBody({ m }) {
  const g = G.group(
    G.cyl(34, 34, 30, m('machined'), 'z', 235, 345, 170, 36, true),
    G.torus(34, 4, m('machined'), 'z', 235, 345, 182),
    G.cyl(4, 4, 92, m('brass'), 'x', 235, 345, 170),
    G.cyl(16, 16, 6, m('darkSteel'), 'x', 282, 345, 170),
    G.box(26, 24, 24, m('plastic'), 190, 345, 170), // sensor de posição
  );
  const plate = G.cyl(29, 29, 2.5, m('brass'), 'z', 0, 0, 0, 32);
  const flap = G.group(plate);
  flap.position.set(235, 345, 170);
  g.add(flap);
  return { object: g, update: ({ throttle }) => { flap.rotation.x = 0.12 + throttle * 1.35; } };
}

export function fuelRail({ m }) {
  const g = G.group(G.cyl(11, 11, 340, m('machined'), 'z', 135, 336, -5));
  for (let cyl = 0; cyl < 4; cyl++) g.add(G.cyl(9, 9, 16, m('machined'), 'y', 134, 326, valveZ(cyl, 'in')));
  for (const z of [-90, 90]) g.add(G.box(34, 6, 12, m('steel'), 150, 345, z));
  return { object: g };
}

export function injector({ m }, { cyl }) {
  const inj = G.group(
    G.cyl(4, 2.5, 14, m('brass'), 'y', 0, 7, 0),
    G.cyl(7.5, 7.5, 24, m('steel'), 'y', 0, 24, 0),
    G.cyl(8.5, 8.5, 14, m('blue'), 'y', 0, 40, 0),
    G.box(10, 10, 14, m('plastic'), 8, 40, 0),
    G.torus(7, 1.5, m('silicone'), 'y', 0, 13, 0),
  );
  inj.position.set(108, 296, valveZ(cyl, 'in'));
  inj.quaternion.setFromUnitVectors(G.V(0, 1, 0), G.V(26, 36, 0).normalize());
  return { object: G.group(inj) };
}

export function fuelRegulator({ m }) {
  return {
    object: G.group(
      G.cyl(22, 22, 22, m('machined'), 'z', 135, 336, -187),
      G.cyl(14, 22, 10, m('red'), 'z', 135, 336, -203),
      G.pipe([[135, 352, -188], [180, 372, -170], [225, 372, -140]], 3, m('rubber')),
    ),
  };
}

export function fuelTank({ m }) {
  const body = G.extrude(G.rectShape(-535, -95, -325, 5, 28), 170, m('darkSteel'), 'z', 8);
  body.position.z = -420;
  return { object: G.group(body, G.cyl(24, 24, 14, m('steel'), 'y', -490, 12, -420)) };
}

export function fuelPump({ m }) {
  return {
    object: G.group(
      G.cyl(24, 24, 60, m('machined'), 'y', -360, 68, -255),
      G.cyl(20, 20, 10, m('plastic'), 'y', -360, 103, -255),
      G.torus(27, 4, m('rubber'), 'y', -360, 68, -255),
    ),
  };
}

export function fuelFilter({ m }) {
  return {
    object: G.group(
      G.cyl(30, 30, 70, m('steel'), 'y', -300, 140, -140),
      G.cyl(8, 30, 12, m('steel'), 'y', -300, 181, -140),
      G.cyl(30, 8, 12, m('steel'), 'y', -300, 99, -140),
      G.torus(31, 2, m('red'), 'y', -300, 140, -140),
    ),
  };
}

export function fuelLines({ m }) {
  return {
    object: G.group(...['fuelSupplyA', 'fuelSupplyB', 'fuelSupplyC', 'fuelReturn']
      .map((k) => hose(m, PATHS[k], 5.5))),
  };
}

// ── Ignição ──
const PLUG_DIR = G.V(-75, 52, 0).normalize();

export function sparkPlug({ m }, { cyl }) {
  const p = G.group(
    G.box(1.4, 5, 1.4, m('steel'), 0, -1, 0),
    G.cyl(7, 7, 20, m('darkSteel'), 'y', 0, 11, 0),
    G.cyl(10, 10, 12, m('steel'), 'y', 0, 28, 0, 6),
    G.lathe([[0, 34], [7, 34], [5.5, 40], [6.5, 44], [5, 48], [6.5, 52], [4.5, 66], [0, 66]], m('ceramic')),
    G.cyl(3, 3, 10, m('brass'), 'y', 0, 71, 0),
  );
  for (let i = 0; i < 6; i++) p.add(G.torus(7.1, 0.7, m('steel'), 'y', 0, 4 + i * 3, 0));
  p.position.set(-30, 234, CYL_Z[cyl]);
  p.quaternion.setFromUnitVectors(G.V(0, 1, 0), PLUG_DIR);
  return { object: G.group(p) };
}

const CAP = [-152, 226, -60];
const terminal = (i) => {
  const a = (i / 4) * Math.PI * 2 + 0.4;
  return [CAP[0] + Math.cos(a) * 24, CAP[1] + 14, CAP[2] + Math.sin(a) * 24];
};

export function distributor({ m }) {
  const base = [INT_SHAFT.x - 6, INT_SHAFT.y, -60];
  const dir = G.V(CAP[0] - base[0], CAP[1] - base[1], 0);
  const len = dir.length();
  const body = G.group(
    G.cyl(9, 9, len * 0.55, m('steel'), 'y', 0, len * 0.27, 0),
    G.cyl(24, 20, len * 0.38, m('aluminum'), 'y', 0, len * 0.66, 0),
    G.cyl(36, 36, 8, m('aluminum'), 'y', 0, len * 0.86, 0),
    G.cyl(32, 38, 30, m('plastic'), 'y', 0, len * 0.99, 0),
    G.cyl(7, 7, 20, m('plastic'), 'y', 0, len * 1.18, 0),
  );
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    body.add(G.cyl(6, 6, 18, m('plastic'), 'y', Math.cos(a) * 23, len * 1.14, Math.sin(a) * 23));
  }
  const rotor = G.box(34, 6, 10, m('red'), 10, 0, 0);
  const spin = G.group(rotor);
  spin.position.y = len * 0.93;
  body.add(spin);
  body.position.set(...base);
  body.quaternion.setFromUnitVectors(G.V(0, 1, 0), dir.normalize());
  return { object: G.group(body), update: ({ theta }) => { spin.rotation.y = (theta / 2) * DEG; } };
}

export function ignitionCables({ m }) {
  const mat = m('silicone');
  const g = G.group();
  const order = GEO.firingOrder; // terminais seguem a ordem 1-3-4-2
  order.forEach((n, i) => {
    const z = CYL_Z[n - 1];
    const tip = G.V(-30, 234, z).addScaledVector(PLUG_DIR, 74);
    const t = terminal(i);
    g.add(G.pipe([t, [t[0] - 20, t[1] + 75, t[2]], [-150, 320, z], [tip.x - 18, tip.y + 20, z], tip.toArray()], 4.2, mat, { segments: 48 }));
    g.add(G.cyl(8, 8, 22, m('plastic'), 'x', tip.x, tip.y, z));
  });
  g.add(G.pipe([[CAP[0], CAP[1] + 26, CAP[2]], [-200, 310, -90], [-222, 345, -160], [-215, 342, -170]], 4.5, m('plastic')));
  return { object: g };
}

export function ignitionCoil({ m }) {
  return {
    object: G.group(
      G.cyl(30, 30, 90, m('steel'), 'y', -215, 278, -170),
      G.cyl(24, 30, 14, m('plastic'), 'y', -215, 330, -170),
      G.cyl(8, 8, 16, m('plastic'), 'y', -215, 344, -170),
      G.box(14, 30, 70, m('darkSteel'), -246, 270, -170),
    ),
  };
}

export function ecu({ m }) {
  const g = G.group(G.box(40, 130, 190, m('darkSteel'), -330, 270, 40));
  for (let i = 0; i < 9; i++) g.add(G.box(8, 120, 6, m('steel'), -354, 270, -40 + i * 20));
  g.add(G.box(34, 30, 90, m('plastic'), -330, 190, 40));
  g.add(G.box(2, 30, 110, m('red'), -309, 290, 40));
  g.add(G.pipe([[-330, 172, 40], [-250, 210, -30], [-165, 210, -60]], 6, m('plastic')));
  return { object: g };
}

// ── Lubrificação ──
export function oilPan({ m }) {
  const mat = m('darkSteel');
  const g = G.group();
  const rim = G.rectShape(-88, -192, 88, 192, 20);
  rim.holes.push(G.rectShape(-82, -186, 82, 186, 18));
  const wall = G.extrude(rim, 70, mat, 'y');
  wall.position.y = -133;
  const flangeShape = G.rectShape(-96, -200, 96, 200, 20);
  flangeShape.holes.push(G.rectShape(-84, -188, 84, 188, 18));
  const flange = G.extrude(flangeShape, 5, mat, 'y');
  flange.position.y = -68;
  const bottomShallow = G.box(172, 6, 180, mat, 0, -133, -96);
  const sumpRim = G.rectShape(-86, -4, 86, 190, 18);
  sumpRim.holes.push(G.rectShape(-80, 2, 80, 184, 14));
  const sump = G.extrude(sumpRim, 44, mat, 'y');
  sump.position.y = -175;
  const bottom = G.box(170, 6, 192, mat, 0, -176, 93);
  g.add(wall, flange, bottomShallow, sump, bottom);
  g.add(G.cyl(9, 9, 14, m('brass'), 'x', 90, -160, 60));
  g.add(G.cyl(13, 13, 14, m('machined'), 'x', 90, -105, 0));
  const pts = [-170, -90, 0, 90, 170].flatMap((z) => [[-91, -68, z], [91, -68, z]]);
  g.add(G.bolts(pts, 3.6, 16, m('steel'), [Math.PI, 0, 0]));
  const oil = G.box(160, 24, 182, m('oilTube').clone(), 0, -159, 93);
  oil.material.transparent = true;
  oil.material.opacity = 0.35;
  oil.material.depthWrite = false;
  g.add(oil);
  return { object: g };
}

export function oilPickup({ m }) {
  const g = G.group(
    G.pipe([[10, -156, 80], [-10, -148, 30], [-45, -132, -35]], 7, m('steel')),
    G.cyl(34, 28, 12, m('steel'), 'y', 10, -163, 80),
  );
  for (let i = -3; i <= 3; i++) g.add(G.box(56, 1.5, 1.5, m('darkSteel'), 10, -170, 80 + i * 7));
  return { object: g };
}

export function oilPump({ m }) {
  const g = G.group(
    G.box(58, 30, 70, m('castIron'), -50, -130, -50),
    G.cyl(7, 7, 220, m('steel'), 'y', INT_SHAFT.x, -10, -60),
  );
  const a = G.gear(10, 17, 6, 8, m('polished'), 0, 3);
  const b = G.gear(10, 17, 6, 8, m('polished'), 0, 3);
  a.rotation.x = b.rotation.x = Math.PI / 2;
  const ga = G.group(a);
  const gb = G.group(b);
  ga.position.set(-50, -149, -68);
  gb.position.set(-50, -149, -33);
  const worm = G.gear(14, 14, 3, 18, m('darkSteel'), 0, 4);
  worm.rotation.x = Math.PI / 2;
  const w = G.group(worm);
  w.position.set(INT_SHAFT.x, 92, -60);
  g.add(ga, gb, w);
  return {
    object: g,
    update: ({ theta }) => {
      const ang = (theta / 2) * DEG;
      ga.rotation.y = ang;
      gb.rotation.y = -ang + 0.31;
      w.rotation.y = ang;
    },
  };
}

export function oilFilter({ m }) {
  const g = G.group(
    G.cyl(40, 40, 82, m('blue'), 'x', -137, 45, -120),
    G.cyl(34, 40, 8, m('darkSteel'), 'x', -182, 45, -120),
    G.cyl(16, 16, 8, m('darkSteel'), 'x', -189, 45, -120, 6),
    G.torus(40, 2.5, m('steel'), 'x', -98, 45, -120),
  );
  return { object: g };
}

// ── Arrefecimento ──
export function thermostat({ m }) {
  const disc = G.cyl(17, 17, 3, m('brass'), 'y', 150, 46, 224);
  const g = G.group(
    G.cyl(27, 27, 28, m('aluminum'), 'y', 150, 34, 224, 32, true),
    G.torus(20, 3, m('brass'), 'y', 150, 46, 224),
    disc,
    G.cyl(8, 8, 22, m('copper'), 'y', 150, 30, 224),
  );
  return { object: g, update: ({ thermostat: t }) => { disc.position.y = 46 - t * 9; } };
}

export function radiator({ m }) {
  const g = G.group();
  for (const y of [-42, 302]) g.add(G.box(384, 30, 40, m('plastic'), 0, y, 352));
  for (const x of [-188, 188]) g.add(G.box(10, 316, 36, m('steel'), x, 130, 352));
  for (let i = 0; i < 46; i++) g.add(G.box(1.4, 314, 24, m('core'), -176 + i * 7.8, 130, 352));
  for (let i = 0; i < 11; i++) g.add(G.box(366, 3, 22, m('darkSteel'), 0, -10 + i * 28, 352));
  g.add(G.cyl(14, 14, 16, m('steel'), 'y', 120, 325, 352));
  const fan = G.group(G.cyl(28, 28, 22, m('plastic'), 'z'));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const blade = G.box(30, 96, 3, m('plastic'), Math.cos(a + Math.PI / 2) * 70, Math.sin(a + Math.PI / 2) * 70, 0);
    blade.rotation.z = a;
    blade.rotation.y = 0.35;
    fan.add(blade);
  }
  fan.position.set(0, 130, 316);
  g.add(fan, G.torus(128, 5, m('plastic'), 'z', 0, 130, 316));
  let angle = 0;
  return {
    object: g,
    update: ({ coolantTemp, dt }) => {
      if (coolantTemp > 92) angle += (dt ?? 0) * 14;
      fan.rotation.z = angle;
    },
  };
}

export function hoseUpper({ m }) {
  return { object: hose(m, PATHS.hoseUpper, 19) };
}
export function hoseLower({ m }) {
  return { object: hose(m, PATHS.hoseLower, 19) };
}
export function expansionTank({ m }) {
  return {
    object: G.group(
      G.extrude(G.rectShape(-295, 275, -225, 355, 18), 70, m('tank'), 'z', 8).translateZ(300),
      G.cyl(18, 18, 14, m('blue'), 'y', -260, 362, 300),
      hose(m, PATHS.hoseTank, 7),
    ),
  };
}
