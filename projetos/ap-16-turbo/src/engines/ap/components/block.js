// Bloco, galerias, junta e parafusos.
import * as G from '../../../engine/geo.js';
import { CYL_Z, MAIN_Z } from '../data/components.js';
import { GEO } from '../data/specs.js';
import { INT_SHAFT } from './layout.js';

const R = GEO.bore / 2;
const HEAD_BOLTS = MAIN_Z.flatMap((z) => [[-61, z], [61, z]]);

/** Placa horizontal (plano XZ) com furos, da cota y0 até y1. */
function plate(mat, y0, y1, hx, hz, holes, r = 8) {
  const s = G.rectShape(-hx, -hz, hx, hz, r);
  for (const [x, z, rad] of holes) s.holes.push(G.circlePath(x, z, rad));
  const m = G.extrude(s, y1 - y0, mat, 'y');
  m.position.y = y0;
  return m;
}

const bores = (r) => CYL_Z.map((z) => [0, z, r]);

function walls(mat, y0, y1) {
  const s = G.rectShape(-82, -190, 82, 190, 16);
  s.holes.push(G.rectShape(-68, -178, 68, 178, 30));
  const m = G.extrude(s, y1 - y0, mat, 'y');
  m.position.y = y0;
  return m;
}

export function block({ m }) {
  const iron = m('castIron');
  const mach = m('steel');
  const g = G.group();

  const deckHoles = [
    ...bores(R),
    ...HEAD_BOLTS.map(([x, z]) => [x, z, 6]),
    ...MAIN_Z.slice(1, 4).flatMap((z) => [[-44, z, 7], [44, z, 7]]),
  ];
  g.add(plate(iron, 211, 219.4, 82, 190, deckHoles, 16));
  g.add(plate(mach, 219.4, GEO.deckHeight, 80, 188, deckHoles, 16)); // face usinada

  // paredes dos cilindros (siamesas: centros a 88 mm)
  for (const z of CYL_Z) {
    g.add(G.lathe([[R, 45], [44, 45], [44, 211], [R, 211]], iron, 0, 0, z, 48));
    g.add(G.lathe([[R + 0.05, 219], [R + 0.05, 46]], mach, 0, 0, z, 48)); // camisa brunida
  }
  g.add(walls(iron, 70, 211));
  g.add(plate(iron, 70, 80, 70, 180, bores(44)));

  // cárter superior (saia): laterais, extremidades e nervuras
  for (const x of [-76, 76]) {
    g.add(G.box(12, 132, 380, iron, x, 4, 0));
    for (const z of MAIN_Z) g.add(G.box(7, 180, 8, iron, x + Math.sign(x) * 7, 40, z));
    g.add(G.box(22, 9, 390, iron, x + Math.sign(x) * 6, -59, 0)); // flange do cárter
  }
  for (const z of [-184, 184]) {
    const s = new G.Shape2();
    s.moveTo(-82, 70);
    s.lineTo(-82, -62);
    s.lineTo(-44, -62);
    s.lineTo(-44, 0);
    s.absarc(0, 0, 44, Math.PI, 0, true);
    s.lineTo(44, -62);
    s.lineTo(82, -62);
    s.lineTo(82, 70);
    const end = G.extrude(s, 11, iron);
    end.position.z = z;
    g.add(end);
  }
  // apoios dos mancais principais
  for (const z of MAIN_Z) {
    const s = new G.Shape2();
    s.moveTo(-70, 0);
    s.lineTo(-30, 0);
    s.absarc(0, 0, 30, Math.PI, 0, true);
    s.lineTo(70, 0);
    s.lineTo(70, 40);
    s.lineTo(34, 68);
    s.lineTo(-34, 68);
    s.lineTo(-70, 40);
    const b = G.extrude(s, 20, iron);
    b.position.z = z;
    g.add(b);
  }
  // selos (core plugs), coxins, flanges e tomadas
  for (const z of [110, 0, -88]) {
    g.add(G.cyl(19, 19, 4, mach, 'x', 83, 145, z));
    g.add(G.cyl(19, 19, 4, mach, 'x', -83, 165, z));
  }
  for (const z of [95, -40]) g.add(G.box(16, 46, 58, iron, -88, 180, z));
  g.add(G.cyl(46, 46, 14, mach, 'x', -87, 45, -120)); // flange do filtro de óleo
  g.add(G.cyl(8, 8, 16, m('brass'), 'x', 86, 62, -150)); // tomada de óleo do turbo
  g.add(G.cyl(19, 19, 190, iron, 'z', INT_SHAFT.x - 6, INT_SHAFT.y, 80, 24, true));
  // furos roscados do deck
  for (const [x, z] of HEAD_BOLTS) g.add(G.torus(6.4, 1.1, m('darkSteel'), 'y', x, 220.2, z));
  g.add(G.bolts([[-93, 75, -92], [-93, 75, -148], [-93, 15, -92], [-93, 15, -148]], 4, 16, mach, [0, 0, Math.PI / 2]));
  return { object: g };
}

export function oilGalleries({ m }) {
  const mat = m('oilTube');
  const g = G.group(G.pipe([[-72, 48, 178], [-72, 48, -178]], 5, mat));
  for (const z of MAIN_Z) g.add(G.pipe([[-72, 48, z], [-48, 46, z], [-22, 24, z]], 3, mat));
  g.add(G.pipe([[-72, 48, -120], [-92, 45, -120]], 5, mat));
  g.add(G.pipe([[-72, 48, 150], [-74, 140, 160], [-70, 216, 160]], 3.5, mat));
  g.add(G.pipe([[-72, 48, -150], [-20, 58, -160], [40, 62, -156], [84, 62, -150]], 3.5, mat));
  g.add(G.pipe([[-72, 48, -60], [-62, 75, -60], [-62, 105, -60]], 3, mat));
  return { object: g };
}

export function waterJacket({ m }) {
  const mat = m('water');
  const s = G.rectShape(-67, -177, 67, 177, 30);
  for (const z of CYL_Z) s.holes.push(G.circlePath(0, z, 46));
  const j = G.extrude(s, 126, mat, 'y');
  j.position.y = 82;
  j.castShadow = false;
  return { object: G.group(j) };
}

export function headGasket({ m }) {
  const holes = [
    ...bores(R + 1),
    ...HEAD_BOLTS.map(([x, z]) => [x, z, 7]),
    ...MAIN_Z.slice(1, 4).flatMap((z) => [[-44, z, 6], [44, z, 6]]),
  ];
  const g = G.group(plate(m('gasket'), 220.2, 221.8, 83, 190, holes, 14));
  for (const z of CYL_Z) g.add(G.torus(R + 2, 0.9, m('polished'), 'y', 0, 222, z)); // anéis de fogo
  return { object: g };
}

export function headBolts({ m }) {
  return { object: G.group(G.bolts(HEAD_BOLTS.map(([x, z]) => [x, 318, z]), 5.5, 130, m('darkSteel'))) };
}
