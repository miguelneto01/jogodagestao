// Sistema turbo e escape.
import * as G from '../../../engine/geo.js';
import { PATHS, TURBO, exhaustRunner } from './layout.js';

const { x: TX, y: TY, compressorZ: CZ, turbineZ: HZ } = TURBO;

const ductPipe = (m, pts, r, key, extra = {}) =>
  G.pipe(pts, r, m(key), { flange: 3, flangeMat: m('polished'), ...extra });

export function airFilter({ m }) {
  const g = G.group();
  const cone = G.group();
  cone.add(G.cyl(48, 66, 110, m('paper'), 'y', 0, 55, 0, 40, true));
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    const fold = G.box(3, 110, 5, m('red'), Math.cos(a) * 58, 55, Math.sin(a) * 58);
    fold.rotation.y = -a;
    fold.rotation.z = 0.001;
    cone.add(fold);
  }
  cone.add(G.cyl(48, 48, 12, m('polished'), 'y', 0, 115, 0));
  cone.add(G.cyl(68, 68, 12, m('rubber'), 'y', 0, 0, 0));
  cone.position.set(268, 196, 250);
  cone.scale.setScalar(0.85);
  cone.quaternion.setFromUnitVectors(G.V(0, 1, 0), G.V(12, 9, 40).normalize());
  g.add(cone);
  return { object: g };
}

export function intakeDuct({ m }) {
  return { object: ductPipe(m, PATHS.intakeDuct, 30, 'rubber') };
}

export function chargePipeHot({ m }) {
  const g = ductPipe(m, PATHS.chargeHot, 23, 'machined', { segments: 90 });
  g.add(G.cyl(26, 26, 28, m('silicone'), 'y', 174, 110, 60));
  return { object: g };
}

export function chargePipeCold({ m }) {
  const g = ductPipe(m, PATHS.chargeCold, 24, 'machined', { segments: 140 });
  g.add(G.cyl(27, 27, 30, m('silicone'), 'z', 235, 346, 196));
  g.add(G.cyl(12, 12, 30, m('aluminum'), 'y', 80, 466, 345));
  return { object: g };
}

export function intercooler({ m }) {
  const g = G.group();
  for (const x of [-195, 195]) {
    g.add(G.box(48, 188, 62, m('aluminum'), x, 90, 440));
  }
  for (let i = 0; i < 12; i++) g.add(G.box(342, 7, 56, m('core'), 0, 8 + i * 15, 440));
  for (let i = 0; i < 57; i++) g.add(G.box(1.2, 172, 50, m('steel'), -168 + i * 6, 90, 440));
  for (const y of [-2, 182]) g.add(G.box(342, 5, 62, m('machined'), 0, y, 440));
  return { object: g };
}

export function blowOff({ m }) {
  const base = G.group(
    G.cyl(22, 18, 24, m('machined'), 'y', 80, 484, 345),
    G.cyl(34, 34, 24, m('blue'), 'y', 80, 506, 345),
    G.cyl(12, 12, 10, m('polished'), 'y', 80, 522, 345),
    G.cyl(13, 13, 36, m('machined'), 'z', 80, 484, 374),
    G.pipe([[80, 522, 345], [150, 505, 270], [215, 392, 150]], 3.5, m('rubber')),
  );
  const plunger = G.cyl(9, 9, 6, m('red'), 'y', 80, 529, 345);
  base.add(plunger);
  return { object: base, update: ({ blowOff: b }) => { plunger.position.y = 529 + b * 9; } };
}

export function compressorHousing({ m }) {
  const al = m('aluminum');
  const g = G.group();
  const v = G.volute(46, 9, 23, al, { start: Math.PI - Math.PI * 1.9 });
  v.position.set(TX, TY, CZ);
  g.add(v);
  const inlet = G.lathe([[37, 0], [40, 12], [32, 40], [36, 40], [37, 37], [46, 12], [42, 0]], al, TX, TY, CZ);
  inlet.rotation.x = Math.PI / 2;
  g.add(inlet);
  const back = G.lathe([[14, 0], [62, 0], [62, 6], [14, 6]], al, TX, TY, CZ - 22);
  back.rotation.x = Math.PI / 2;
  g.add(back);
  return { object: g };
}

export function turbineHousing({ m }) {
  const iron = m('exhaustIron');
  const g = G.group();
  const v = G.volute(42, 10, 24, iron, { start: Math.PI + Math.PI * 1.9, clockwise: true });
  v.position.set(TX, TY, HZ);
  g.add(v);
  const out = G.lathe([[30, 0], [31, 28], [40, 28], [40, 20], [36, 18], [38, 0]], iron, TX, TY, HZ);
  out.rotation.x = -Math.PI / 2;
  g.add(out);
  const back = G.lathe([[14, 0], [56, 0], [56, 6], [14, 6]], iron, TX, TY, HZ + 16);
  back.rotation.x = Math.PI / 2;
  g.add(back);
  g.add(G.box(48, 10, 52, iron, TX - 55, TY + 6, HZ)); // flange de entrada (T2 genérica)
  g.add(G.bolts([[TX - 72, TY + 14, HZ - 18], [TX - 38, TY + 14, HZ - 18], [TX - 72, TY + 14, HZ + 18], [TX - 38, TY + 14, HZ + 18]], 4, 18, m('steel')));
  return { object: g };
}

function wheel(rotor) {
  return ({ turboAngle }) => { rotor.rotation.z = turboAngle; };
}

export function compressorWheel({ m }) {
  const rotor = G.impeller(35, 34, 11, m('polished'), 1, 1.0);
  const nut = G.cyl(6, 6, 10, m('steel'), 'z', 0, 0, 38, 6);
  const spin = G.group(rotor, nut);
  spin.position.set(TX, TY, CZ - 14);
  return { object: spin, update: wheel(spin) };
}

export function turbineWheel({ m }) {
  const rotor = G.impeller(29, 30, 11, m('exhaustIron'), 1, -0.9);
  rotor.children[0].rotation.y = Math.PI; // ponta voltada para a saída (-Z)
  const spin = G.group(rotor);
  spin.position.set(TX, TY, HZ + 12);
  return { object: spin, update: wheel(spin) };
}

export function turboShaft({ m }) {
  const spin = G.group(
    G.cyl(6, 6, CZ - HZ + 10, m('polished'), 'z', 0, 0, (CZ + HZ) / 2),
    G.cyl(12, 12, 4, m('steel'), 'z', 0, 0, -16),
    G.box(2, 2, 40, m('red'), 0, 6, 4), // marca para visualizar a rotação
  );
  spin.position.set(TX, TY, 0);
  return { object: spin, update: wheel(spin) };
}

export function turboBearings({ m }) {
  const g = G.group();
  for (const z of [-12, 22]) {
    const b = G.lathe([[6.2, -8], [11, -8], [11, 8], [6.2, 8]], m('bronze'), TX, TY, z);
    b.rotation.x = Math.PI / 2;
    g.add(b);
  }
  g.add(G.torus(12, 3, m('brass'), 'z', TX, TY, 33));
  return { object: g };
}

export function centerHousing({ m }) {
  const iron = m('castIron');
  const body = G.lathe(
    [[13, -26], [40, -26], [40, -20], [28, -16], [25, 0], [28, 18], [46, 24], [46, 34], [13, 34]], iron, TX, TY, 0);
  body.rotation.x = Math.PI / 2;
  return {
    object: G.group(body, G.cyl(9, 9, 12, m('brass'), 'y', TX, TY + 29, 4), G.cyl(13, 13, 12, iron, 'y', TX, TY - 28, 4)),
  };
}

export function wastegate({ m }) {
  const pivot = G.group();
  pivot.position.set(TX + 34, TY - 6, HZ - 34);
  const flap = G.cyl(13, 13, 5, m('exhaustIron'), 'z', -10, -10, 0);
  const arm = G.box(8, 34, 6, m('steel'), 6, 0, 0);
  pivot.add(flap, arm, G.cyl(4, 4, 24, m('steel'), 'z', 0, 0, 6));
  const port = G.cyl(17, 17, 26, m('exhaustIron'), 'z', TX + 24, TY - 16, HZ - 20, 24, true);
  return { object: G.group(pivot, port), update: ({ wastegate: w }) => { pivot.rotation.z = -w * 0.6; } };
}

export function actuator({ m }) {
  const can = G.group(
    G.cyl(27, 27, 30, m('brass'), 'z', 296, 180, 30),
    G.torus(27, 3, m('steel'), 'z', 296, 180, 30),
    G.box(34, 8, 34, m('steel'), 275, 180, 44),
    G.pipe([[296, 206, 34], [270, 222, 70], [200, 182, 62]], 3, m('rubber')),
  );
  const rod = G.pipe([[296, 176, 14], [286, 166, -40], [272, 160, -84]], 3.4, m('polished'));
  can.add(rod);
  return { object: can, update: ({ wastegate: w }) => { rod.position.z = -w * 9; } };
}

export function oilFeed({ m }) {
  return { object: G.pipe(PATHS.oilFeed, 4, m('steel'), { flange: 2.5, segments: 80 }) };
}

export function oilDrain({ m }) {
  return { object: G.pipe(PATHS.oilDrain, 9, m('machined'), { flange: 3 }) };
}

export function exhaustManifold({ m }) {
  const iron = m('exhaustIron');
  const g = G.group();
  for (let cyl = 0; cyl < 4; cyl++) {
    const pts = exhaustRunner(cyl);
    g.add(G.pipe(pts, 17, iron, { flange: 3.5, segments: 48 }));
    g.add(G.box(8, 44, 42, iron, 90, 268, pts[0][2]));
    g.add(G.bolts([[96, 284, pts[0][2] + 12], [96, 252, pts[0][2] - 12]], 4, 20, m('steel'), [0, 0, -Math.PI / 2]));
  }
  g.add(G.pipe(PATHS.turbineFeed, 24, iron, { flange: 4 }));
  g.add(G.box(48, 9, 52, iron, 177, TY + 16, HZ));
  return { object: g };
}

export function downpipe({ m }) {
  return { object: ductPipe(m, PATHS.downpipe, 29, 'steel', { segments: 90 }) };
}

export function lambda({ m }) {
  const g = G.group(
    G.cyl(11, 11, 18, m('brass'), 'x', 0, 0, 0, 6),
    G.cyl(8, 8, 30, m('polished'), 'x', 22, 0, 0),
    G.cyl(6, 6, 16, m('plastic'), 'x', 45, 0, 0),
  );
  g.position.set(222, -110, -266);
  const wire = G.pipe([[275, -110, -266], [290, -30, -230], [260, 110, -200], [80, 250, -240], [-290, 270, 40]], 2.5, m('plastic'), { segments: 80 });
  return { object: G.group(g, wire) };
}

export function exhaustPipe({ m }) {
  const g = ductPipe(m, PATHS.exhaust, 27, 'steel');
  const muffler = G.cyl(62, 62, 200, m('darkSteel'), 'z', 160, -150, -660);
  muffler.scale.x = 1.25;
  g.add(muffler, G.torus(62, 4, m('steel'), 'z', 160, -150, -565), G.torus(62, 4, m('steel'), 'z', 160, -150, -755));
  return { object: g };
}
