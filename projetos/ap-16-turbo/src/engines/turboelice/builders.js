// Geometria do turboélice (mm). Eixo Z; +Z = hélice (frente); -Z = entrada de ar e acessórios.
import * as THREE from 'three';
import * as G from '../../engine/geo.js';
import { STAGE1, STAGE2, REDUCTION, NG_100, DEG, ratio } from './specs.js';

const TAU = Math.PI * 2;
const polar = (r, a, z = 0) => [Math.cos(a) * r, Math.sin(a) * r, z];
const ringBolts = (m, n, r, z, size = 4, dir = 1) => G.bolts([...Array(n)].map((_, i) => polar(r, (i / n) * TAU, z)), size, 14, m('steel'), [dir * Math.PI / 2, 0, 0]);

// Todos os rotores usam a mesma câmera lenta: a hélice gira a θ, a turbina livre a 15θ.
const withProp = (o, k = 1) => ({ theta }) => { o.rotation.z = theta * k * DEG; };
const withGas = (o, k = -1) => ({ turboAngle }) => { o.rotation.z = turboAngle * k; };
const gasRotor = (...parts) => { const o = G.group(...parts); return { object: o, update: withGas(o) }; };
const powerRotor = (...parts) => { const o = G.group(...parts); return { object: o, update: withProp(o, REDUCTION) }; };
/** Meia-seção oca: perfil externo + interno fechados. */
const shell = (outer, t, mat, seg = 72) => G.latheZ([...outer, ...[...outer].reverse().map(([r, z]) => [r - t, z]), outer[0]], mat, seg);

// ── hélice ──
const HUB_Z = 800;
function propBlade({ m }, { index }) {
  const secs = [[70, 40, 40, 38], [130, 60, 34, 26], [230, 116, 24, 17], [380, 140, 15, 13], [540, 132, 8, 10], [690, 112, 3, 7], [775, 84, 0, 5], [800, 40, -1, 3]];
  const body = secs.map(([r, chord, tw, thick]) => ({ r, chord, angle: tw * DEG, thick, camber: r > 150 ? 4 : 0 }));
  const black = m('carbon');
  const yellow = m('yellow');
  black.side = yellow.side = THREE.DoubleSide;
  const blade = G.group(G.mesh(G.bladeGeometry(body.slice(0, 6), 10), black), G.mesh(G.bladeGeometry(body.slice(5), 10), yellow),
    G.cyl(24, 30, 44, m('machined'), 'y', 0, 62, 0));
  const arm = G.group(blade);
  arm.rotation.z = (index / 4) * TAU;
  const o = G.group(arm);
  o.position.z = HUB_Z;
  return { object: o, update: ({ theta, beta = 84 }) => { o.rotation.z = theta * DEG; blade.rotation.y = beta * DEG; } };
}
function propHub({ m }) {
  const o = G.group(G.latheZ([[0, 735], [58, 735], [58, 752], [66, 762], [66, 838], [52, 852], [0, 852]], m('machined'), 48));
  for (let i = 0; i < 4; i++) {
    const s = G.cyl(36, 36, 34, m('machined'), 'y', 0, 58, HUB_Z);
    const g = G.group(s, G.torus(36, 4, m('steel'), 'y', 0, 74, HUB_Z));
    g.rotation.z = (i / 4) * TAU;
    o.add(g);
  }
  o.add(ringBolts(m, 8, 48, 733, 5, -1));
  return { object: o, update: withProp(o) };
}
function pitchPiston({ m }) {
  const cylinder = G.latheZ([[0, 852], [40, 852], [40, 905], [30, 918], [0, 918]], m('blue'), 40);
  const rodPart = G.group(G.cyl(9, 9, 60, m('polished'), 'z', 0, 0, 935), G.cyl(16, 16, 8, m('steel'), 'z', 0, 0, 962));
  const spring = G.spring(26, 40, 5, 3, m('steel'));
  spring.rotation.x = Math.PI / 2;
  spring.position.z = 918;
  const o = G.group(cylinder, rodPart, spring);
  return {
    object: o,
    update: ({ theta, beta = 84 }) => {
      o.rotation.z = theta * DEG;
      const k = (84 - beta) / 70; // óleo empurra: passo diminui
      rodPart.position.z = k * 14;
      spring.scale.z = 1;
      spring.scale.y = 1 - k * 0.25;
    },
  };
}
function spinner({ m }) {
  const p = [[128, 738], [130, 770], [126, 820], [112, 880], [86, 940], [48, 985], [0, 1005]];
  const mat = m('white');
  mat.side = THREE.DoubleSide;
  const o = G.group(G.latheZ(p, mat, 56), G.latheZ([[129.5, 742], [131, 742], [131, 752], [129.5, 752]], m('red'), 56));
  return { object: o, update: withProp(o) };
}
const propShaft = ({ m }) => {
  const o = G.group(G.latheZ([[0, 598], [30, 598], [30, 640], [36, 645], [36, 700], [58, 716], [58, 733], [0, 733]], m('polished'), 48));
  return { object: o, update: withProp(o) };
};

// ── redução planetária ──
export const Z1 = 505;
export const Z2 = 585;
function internalRing(spec, width, mat) {
  const r = (spec.ring * spec.mod) / 2;
  const s = new G.Shape2();
  s.absarc(0, 0, r + 14, 0, TAU, false);
  const hole = new THREE.Path();
  const n = spec.ring;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    const st = TAU / n;
    for (const [f, d] of [[0, -0.9], [0.25, 1], [0.5, 1], [0.75, -0.9]]) {
      const q = r + d * spec.mod * 0.9;
      const p = [Math.cos(a + f * st) * q, Math.sin(a + f * st) * q];
      if (i === 0 && f === 0) hole.moveTo(...p); else if (i < n) hole.lineTo(...p);
    }
  }
  s.holes.push(hole);
  return G.extrude(s, width, mat);
}
const sunRadius = (s) => (s.sun * s.mod) / 2;
const gearOf = (teeth, mod, w, mat, holes, bore) => G.gear(teeth, (teeth * mod) / 2, mod * 1.8, w, mat, holes, bore);

/** Porta-planetas: planetas giram em torno do próprio eixo enquanto orbitam. */
function planetStage(m, spec, z, carrierRate) {
  const carrier = G.group();
  const rc = ((spec.sun + spec.planet) * spec.mod) / 2;
  const planets = [];
  for (let i = 0; i < spec.count; i++) {
    const a = (i / spec.count) * TAU;
    const p = G.group(gearOf(spec.planet, spec.mod, 26, m('machined'), spec.planet > 20 ? 5 : 0, 9), G.box(3, 8, 1.5, m('red'), 0, (spec.planet * spec.mod) / 2 - 8, 13.6));
    p.position.set(...polar(rc, a, 0));
    carrier.add(p, G.cyl(8.5, 8.5, 44, m('polished'), 'z', ...polar(rc, a, 2)));
    planets.push(p);
  }
  const plate = new G.Shape2();
  plate.absarc(0, 0, rc + 16, 0, TAU, false);
  plate.holes.push(G.circlePath(0, 0, 18));
  for (let i = 0; i < spec.count; i++) plate.holes.push(G.circlePath(...polar(rc, ((i + 0.5) / spec.count) * TAU).slice(0, 2), 13));
  const pl = G.extrude(plate, 8, m('steel'));
  pl.position.z = 21;
  carrier.add(pl);
  carrier.position.z = z;
  const sunRate = carrierRate * ratio(spec);
  return {
    object: G.group(carrier),
    update: ({ theta }) => {
      carrier.rotation.z = theta * carrierRate * DEG;
      const rel = -(sunRate - carrierRate) * (spec.sun / spec.planet) * theta * DEG;
      for (const p of planets) p.rotation.z = rel;
    },
  };
}
const ringGear1 = ({ m }) => { const r = internalRing(STAGE1, 30, m('steel')); r.position.z = Z1; return { object: G.group(r) }; };
const ringGear2 = ({ m }) => { const r = internalRing(STAGE2, 30, m('steel')); r.position.z = Z2; return { object: G.group(r) }; };
const planets1 = ({ m }) => planetStage(m, STAGE1, Z1, ratio(STAGE2));
const planets2 = ({ m }) => planetStage(m, STAGE2, Z2, 1);
const sun1 = ({ m }) => { const g = gearOf(STAGE1.sun, STAGE1.mod, 30, m('polished'), 0, 8); g.position.z = Z1; return powerRotor(g, G.cyl(11, 11, 40, m('steel'), 'z', 0, 0, 478)); };
function sun2({ m }) {
  const g = gearOf(STAGE2.sun, STAGE2.mod, 30, m('polished'), 0, 14);
  g.position.z = Z2;
  const o = G.group(g, G.cyl(sunRadius(STAGE2) * 0.45, 20, 46, m('steel'), 'z', 0, 0, 552));
  return { object: o, update: withProp(o, ratio(STAGE2)) };
}
function gearboxCase({ m }) {
  const mat = m('primer');
  const o = G.group(shell([[158, 440], [158, 462], [140, 470], [138, 545], [136, 612], [104, 655], [62, 690], [60, 712]], 8, mat));
  for (let i = 0; i < 12; i++) { const r = G.box(6, 14, 120, mat, 0, 143, 540); const g = G.group(r); g.rotation.z = (i / 12) * TAU; o.add(g); }
  o.add(ringBolts(m, 20, 150, 464));
  return { object: o };
}
const governor = ({ m }) => ({
  object: G.group(G.cyl(26, 30, 60, m('machined'), 'y', 0, 182, 580), G.cyl(20, 20, 36, m('darkSteel'), 'y', 0, 228, 580), G.box(60, 8, 8, m('steel'), 20, 250, 580),
    G.pipe([[26, 176, 580], [70, 150, 640], [48, 70, 700]], 5, m('steel'))),
});

// ── turbinas e escape ──
export const TURB = { ct: 86, pt1: 146, pt2: 192 };
function turbineDisc(m, z, rTip, blades, stagger, mat = 'hotAlloy') {
  const disc = G.latheZ([[13, z - 14], [30, z - 13], [46, z - 6], [62, z - 9], [66, z - 9], [66, z + 9], [62, z + 9], [46, z + 6], [30, z + 13], [13, z + 14], [13, z - 14]], m('darkSteel'), 56);
  const ring = G.bladeRing(blades, 65, rTip, 24, stagger, 4 * Math.sign(stagger), m(mat));
  ring.position.z = z;
  return [disc, ring];
}
const ctDisk = ({ m }) => gasRotor(...turbineDisc(m, TURB.ct, 97, 42, 0.95), ringBolts(m, 6, 22, TURB.ct + 14, 3));
const ptDisk1 = ({ m }) => powerRotor(...turbineDisc(m, TURB.pt1, 105, 38, 2.2));
const ptDisk2 = ({ m }) => powerRotor(...turbineDisc(m, TURB.pt2, 112, 36, 2.2));
function vane(m, z, r, n, stagger) {
  const ring = G.bladeRing(n, 66, r, 24, stagger, -4 * Math.sign(stagger), m('hotAlloy'), 0.1);
  ring.position.z = z;
  return G.group(ring, G.latheZ([[r, z - 12], [r + 5, z - 12], [r + 5, z + 12], [r, z + 12], [r, z - 12]], m('exhaustIron')), G.latheZ([[60, z - 9], [66, z - 9], [66, z + 9], [60, z + 9], [60, z - 9]], m('exhaustIron')));
}
const ctVane = ({ m }) => ({ object: vane(m, 56, 97, 14, 2.3) });
const ptVanes = ({ m }) => ({ object: G.group(vane(m, 118, 102, 19, 0.85), vane(m, 169, 109, 19, 0.85)) });
const ptShaft = ({ m }) => powerRotor(G.latheZ([[0, 130], [13, 130], [13, 205], [18, 215], [18, 430], [12, 440], [12, 466], [0, 466]], m('polished'), 40), G.box(4, 4, 180, m('red'), 0, 18, 320));

export const STUB_Z = 335;
function exhaustCase({ m }) {
  const mat = m('hotAlloy');
  mat.side = THREE.DoubleSide;
  const o = G.group(shell([[122, 212], [150, 236], [182, 275], [190, 335], [180, 395], [158, 438]], 4, mat));
  o.add(G.latheZ([[60, 212], [50, 250], [42, 330], [44, 400], [60, 436], [154, 438]], mat)); // cone interno, em volta do eixo
  o.add(ringBolts(m, 24, 146, 443));
  return { object: o };
}
function exhaustStub({ m }, { side }) {
  const mat = m('hotAlloy');
  mat.side = THREE.DoubleSide;
  const curve = new THREE.CatmullRomCurve3([[168, 0, STUB_Z], [225, 6, STUB_Z], [285, 14, STUB_Z - 30], [330, 20, STUB_Z - 100]].map((p) => G.V(p[0] * side, p[1], p[2])));
  const tube = G.mesh(new THREE.TubeGeometry(curve, 30, 62, 32, false), mat);
  const lip = G.torus(62, 3, m('steel'), 'z');
  lip.position.copy(curve.getPointAt(1));
  lip.quaternion.setFromUnitVectors(G.V(0, 0, 1), curve.getTangentAt(1));
  return { object: G.group(tube, lip) };
}

// ── câmara de combustão ──
export const LINER = { rIn: 126, rOut: 190, z0: 22, z1: 215 };
function gasCase({ m }) {
  const mat = m('aluminum');
  const o = G.group(shell([[150, -72], [172, -66], [206, -34], [212, -14], [212, 236], [204, 244], [152, 246]], 5, mat));
  o.add(G.latheZ([[211, 232], [224, 232], [224, 246], [211, 246], [211, 232]], m('machined')), ringBolts(m, 28, 218, 247), ringBolts(m, 24, 160, -76, 4, -1));
  return { object: o };
}
function liner({ m }) {
  const mat = m('hotAlloy');
  mat.side = THREE.DoubleSide;
  const { rIn, rOut, z0, z1 } = LINER;
  const o = G.group(G.latheZ([[rIn, z0 + 16], [rIn, z1 - 18], [rIn + 12, z1], [rOut - 12, z1], [rOut, z1 - 18], [rOut, z0 + 10]], mat, 80));
  // furos de ar de diluição/refrigeração
  const holes = [];
  for (const [r, zs] of [[rOut + 0.6, [55, 95, 135, 175]], [rIn - 0.6, [70, 120, 170]]]) {
    zs.forEach((z, j) => { for (let i = 0; i < 28; i++) holes.push([r, ((i + (j % 2) / 2) / 28) * TAU, z]); });
  }
  const inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(4, 4, 1.6, 12), m('rubber'), holes.length);
  const q = new THREE.Quaternion();
  const mt = new THREE.Matrix4();
  holes.forEach(([r, a, z], i) => inst.setMatrixAt(i, mt.compose(G.V(...polar(r, a, z)), q.setFromUnitVectors(G.V(0, 1, 0), G.V(...polar(1, a))), G.V(1, 1, 1))));
  o.add(inst);
  return { object: o };
}
function exitDuct({ m }) {
  const mat = m('exhaustIron');
  mat.side = THREE.DoubleSide;
  // dobra de 180°: os gases vêm para trás, viram para dentro e seguem para a frente
  return { object: G.group(G.latheZ([[190, 30], [188, 8], [172, -8], [140, -14], [100, -10], [74, 6], [66, 30], [66, 46]], mat, 80), G.latheZ([[126, 38], [122, 28], [112, 26], [104, 32], [102, 46]], mat, 80)) };
}
function nozzles({ m }) {
  const o = G.group(G.torus(228, 4.5, m('steel'), 'z', 0, 0, 200), G.torus(228, 3.5, m('steel'), 'z', 0, 0, 186));
  for (let i = 0; i < 14; i++) {
    const g = G.group(G.cyl(7, 7, 46, m('machined'), 'y', 0, 203, 193), G.cyl(11, 11, 8, m('steel'), 'y', 0, 217, 193, 6), G.cyl(4, 6, 10, m('brass'), 'y', 0, 176, 193));
    g.rotation.z = ((i + 0.5) / 14) * TAU;
    o.add(g);
  }
  return { object: o };
}
function igniters({ m }) {
  const o = G.group();
  for (const a of [-0.55, Math.PI + 0.55]) {
    const g = G.group(G.cyl(6, 6, 50, m('ceramic'), 'x', 208, 0, 150), G.cyl(12, 12, 14, m('steel'), 'x', 224, 0, 150, 6),
      G.pipe([[232, 0, 150], [252, 0, 120], [246, 0, -60], [200, 30, -400]], 4, m('silicone')));
    g.rotation.z = a;
    o.add(g);
  }
  return { object: o };
}

// ── compressor ──
export const AX = [-215, -175, -135];
const HUB_R = [50, 57, 64];
const TIP_R = [96, 93, 90];
function axialRotor({ m }, { stage }) {
  const z = AX[stage];
  const r = HUB_R[stage];
  const ring = G.bladeRing([16, 28, 32][stage], r, TIP_R[stage], [34, 24, 21][stage], 2.25, -3, m('polished'), 0.6);
  ring.position.z = z;
  return gasRotor(G.latheZ([[15, z - 11], [r, z - 11], [r + 3, z + 11], [15, z + 11], [15, z - 11]], m('steel'), 48), ring);
}
function stators({ m }) {
  const o = G.group();
  AX.forEach((z, i) => {
    const s = G.bladeRing([24, 36, 40][i], HUB_R[i] + 4, TIP_R[i] + 2, 17, 1.1, 2, m('aluminum'), 0.1);
    s.position.z = z + 20;
    o.add(s, G.torus(TIP_R[i] + 3, 2, m('steel'), 'z', 0, 0, z + 20));
  });
  return { object: o };
}
function centrifugal({ m }) {
  const w = G.impeller(128, 62, 18, m('machined'), -1, 0.8);
  w.position.z = -42;
  return gasRotor(w);
}
function diffuser({ m }) {
  const o = G.group(G.latheZ([[131, -60], [164, -60], [170, -52], [170, -40], [131, -40], [131, -60]], m('aluminum')));
  for (let i = 0; i < 18; i++) {
    const g = G.pipe([[160, 0, -50], [188, 0, -42], [198, 0, -14], [199, 0, 14]], 7.5, m('steel'), { segments: 18 });
    g.rotation.z = (i / 18) * TAU;
    o.add(g);
  }
  return { object: o };
}
function compressorCase({ m }) {
  return { object: G.group(shell([[108, -240], [104, -228], [101, -150], [100, -112], [112, -96], [138, -74], [152, -70]], 5, m('aluminum')), ringBolts(m, 16, 104, -241, 3.5, -1)) };
}
const bleedValve = ({ m }) => {
  const p = G.cyl(15, 15, 5, m('red'), 'y', 0, 152, -120);
  return {
    object: G.group(G.cyl(22, 22, 40, m('machined'), 'y', 0, 128, -120), p, G.torus(20, 3, m('steel'), 'y', 0, 148, -120)),
    update: ({ ng = 0 }) => { p.position.y = 152 + 9 * Math.min(1, Math.max(0, (80 - ng) / 20)) * (ng > 5 ? 1 : 0); },
  };
};
const gasShaft = ({ m }) => gasRotor(G.latheZ([[0, -500], [11, -500], [11, -262], [14, -256], [14, -100], [18, -40], [18, 40], [13, 60], [13, 102], [0, 102]], m('polished'), 40), G.box(3, 3, 150, m('red'), 0, 12, -350));
function bearings({ m }) {
  const o = G.group();
  for (const [z, rIn, r] of [[-256, 14.5, 30], [22, 18.5, 36], [226, 18.5, 36], [420, 18.5, 34]]) {
    for (const [a, b] of [[r - 5, r], [rIn, rIn + 4]]) o.add(G.latheZ([[a, z - 8], [b, z - 8], [b, z + 8], [a, z + 8], [a, z - 8]], m('polished')));
    for (let i = 0; i < 12; i++) o.add(G.mesh(new THREE.SphereGeometry((r - rIn - 8) / 2, 10, 8), m('machined'), ...polar((r + rIn - 1) / 2, (i / 12) * TAU, z)));
  }
  return { object: o };
}

// ── entrada e acessórios ──
function inletCase({ m }) {
  const mat = m('aluminum');
  const o = G.group(shell([[176, -262], [150, -256], [122, -247], [108, -241]], 5, mat), shell([[176, -392], [176, -384], [60, -380]], 5, mat));
  o.add(G.latheZ([[60, -384], [40, -360], [34, -310], [40, -262], [48, -230]], mat)); // cone interno
  for (let i = 0; i < 6; i++) { const g = G.group(G.box(6, 12, 128, mat, 0, 168, -322)); g.rotation.z = (i / 6) * TAU; o.add(g); }
  return { object: o };
}
function inletScreen({ m }) {
  const o = G.group();
  for (let i = 0; i < 15; i++) o.add(G.torus(179, 0.8, m('steel'), 'z', 0, 0, -382 + i * 8.4));
  const n = 90;
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 1.2, 120), m('steel'), n);
  const mt = new THREE.Matrix4();
  for (let i = 0; i < n; i++) bars.setMatrixAt(i, mt.makeTranslation(...polar(179, (i / n) * TAU, -323)));
  o.add(bars);
  return { object: o };
}
const oilTank = ({ m }) => ({
  object: G.group(shell([[168, -470], [174, -462], [174, -400], [168, -394]], 6, m('aluminum')), G.latheZ([[90, -464], [160, -464], [160, -400], [90, -400], [90, -464]], m('oilFill')),
    G.cyl(16, 16, 30, m('machined'), 'y', 70, 168, -430), G.cyl(19, 19, 8, m('yellow'), 'y', 70, 185, -430)),
});
const SG = { x: 0, y: 66 };
const FP = { x: 72, y: -48 };
const OP = { x: -66, y: -58 };
const AG_Z = -492;
function accessoryCase({ m }) {
  const s = new G.Shape2();
  s.absarc(0, 0, 150, 0, TAU, false);
  for (const [c, r] of [[SG, 24], [FP, 16], [OP, 14]]) s.holes.push(G.circlePath(c.x, c.y, r));
  const back = G.extrude(s, 10, m('primer'));
  back.position.z = -525;
  return { object: G.group(shell([[150, -526], [166, -510], [168, -472]], 7, m('primer')), back, ringBolts(m, 18, 158, -516, 4, -1)) };
}
function accessoryGears({ m }) {
  const mk = (teeth, c, mat) => { const g = G.group(G.gear(teeth, teeth * 1.0, 3.4, 12, m(mat), teeth > 40 ? 6 : 0, 6)); g.position.set(c.x, c.y, AG_Z); return g; };
  const dist = (c) => Math.hypot(c.x, c.y);
  const pinion = mk(18, { x: 0, y: 0 }, 'polished');
  const wheels = [SG, FP, OP].map((c) => { const teeth = Math.round(dist(c) - 18); return { g: mk(teeth, c, 'steel'), k: 18 / teeth }; });
  return {
    object: G.group(pinion, ...wheels.map((w) => w.g)),
    update: ({ turboAngle }) => { pinion.rotation.z = -turboAngle; for (const w of wheels) w.g.rotation.z = turboAngle * w.k; },
  };
}
const starterGen = ({ m }) => {
  const fan = G.group();
  for (let i = 0; i < 9; i++) { const b = G.box(8, 26, 3, m('steel'), 0, 28, 0); const g = G.group(b); b.rotation.y = 0.6; g.rotation.z = (i / 9) * TAU; fan.add(g); }
  fan.position.set(SG.x, SG.y, -722);
  const o = G.group(G.cyl(54, 54, 150, m('darkSteel'), 'z', SG.x, SG.y, -625), G.cyl(48, 54, 20, m('machined'), 'z', SG.x, SG.y, -540), G.torus(54, 4, m('machined'), 'z', SG.x, SG.y, -560),
    G.cyl(46, 46, 26, m('machined'), 'z', SG.x, SG.y, -722, 40, true), fan, G.box(40, 22, 44, m('plastic'), SG.x, SG.y + 60, -640), G.cyl(6, 6, 12, m('copper'), 'y', SG.x, SG.y + 76, -640));
  return { object: o, update: ({ turboAngle }) => { fan.rotation.z = turboAngle * 0.35; } };
};
const fuelControl = ({ m }) => ({
  object: G.group(G.cyl(30, 34, 50, m('machined'), 'z', FP.x, FP.y, -556), G.box(74, 66, 70, m('aluminum'), FP.x + 6, FP.y, -616), G.cyl(20, 20, 24, m('brass'), 'z', FP.x + 6, FP.y, -662),
    G.box(6, 60, 12, m('steel'), FP.x + 46, FP.y + 20, -616), G.pipe(FUEL_LINE, 5.5, m('steel'), { segments: 80 })),
});
export const FUEL_LINE = [[110, -60, -600], [190, -90, -540], [215, -100, -380], [220, -96, -120], [218, -92, 100], [208, -92, 186]];
export const OIL_LINE = [[-80, -90, -540], [-176, -110, -470], [-206, -100, -300], [-224, -96, 0], [-222, -94, 220], [-190, -90, 420], [-138, -66, 500]];
const oilPump = ({ m }) => ({
  object: G.group(G.cyl(26, 28, 60, m('castIron'), 'z', OP.x, OP.y, -560), G.cyl(22, 22, 50, m('blue'), 'z', OP.x - 34, OP.y - 46, -556), G.pipe(OIL_LINE, 6, m('steel'), { segments: 100 }),
    G.pipe([[-60, -140, 540], [-90, -205, 420], [-96, -212, 100], [-92, -205, -300], [-80, -160, -440]], 7, m('machined'), { segments: 90 })),
});
function engineMount({ m }) {
  const o = G.group(G.torus(232, 8, m('yellow'), 'z', 0, 0, 262));
  for (const a of [0.5, 2.62, -Math.PI / 2]) {
    const g = G.group(G.box(34, 34, 40, m('steel'), 240, 0, 262), G.cyl(10, 10, 30, m('rubber'), 'z', 252, 0, 285), G.pipe([[240, 0, 262], [262, 0, 100], [280, 0, -80]], 8, m('yellow'), { segments: 6 }));
    g.rotation.z = a;
    o.add(g);
  }
  return { object: o };
}

export const BUILDERS = {
  propBlade, propHub, pitchPiston, spinner, propShaft, ringGear1, ringGear2, planets1, planets2, sun1, sun2, gearboxCase, governor,
  ctDisk, ptDisk1, ptDisk2, ctVane, ptVanes, ptShaft, exhaustCase, exhaustStub, gasCase, liner, exitDuct, nozzles, igniters,
  axialRotor, stators, centrifugal, diffuser, compressorCase, bleedValve, gasShaft, bearings, inletCase, inletScreen, oilTank,
  accessoryCase, accessoryGears, starterGen, fuelControl, oilPump, engineMount,
};
export { NG_100 };
