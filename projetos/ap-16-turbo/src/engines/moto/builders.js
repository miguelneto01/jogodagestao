// Geometria do motor de moto. Eixo do virabrequim = Z; +X = frente da moto; +Y = cilindro;
// +Z = lado da embreagem; -Z = lado do magneto e da corrente de comando.
import * as THREE from 'three';
import * as G from '../../engine/geo.js';
import { beltPath, ribbon } from '../../engine/belts.js';
import { GEO, KIN, VALVES, PRIMARY, PRIMARY_RATIO, GEARS, gearRatio, FINAL, DEG } from './specs.js';

const R = GEO.bore / 2;
const L = GEO.rodLength;
export const MAIN = { x: -76.2, y: 18 }; // eixo primário
export const COUNTER = { x: -118.5, y: 4 }; // eixo secundário
const CD = Math.hypot(MAIN.x - COUNTER.x, MAIN.y - COUNTER.y);
export const GEAR_Z = [-30, -15, 0, 15, 30];
export const CAM = { x: 0, y: 228 };
const CHAIN_Z = -50;
const SPROCKET = { crank: { x: 0, y: 0, r: 17.3 }, cam: { ...CAM, r: 34.4 } };
export const DRIVE_Z = -62;
const FRONT = { ...COUNTER, r: 30.5 };
const REAR = { x: -440, y: 0, r: 87 };

const spin = (obj, rate) => ({ theta }) => { obj.rotation.z = theta * rate * DEG; };
const toShape = (pts) => new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
const hullPath = (circles) => beltPath(circles, 5);
const hull = (circles) => hullPath(circles).points;

/** Parede da carcaça aberta em cima (|x| < gap) para a passagem do cilindro. */
function openWall(circles, thick, depth, mat, gap = 40) {
  const out = hull(circles);
  const inn = hull(circles.map((c) => ({ ...c, r: c.r - thick })));
  const cut = (pts) => {
    const keep = (p) => !(p[1] > 20 && p[0] > -gap && p[0] < gap);
    const n = pts.length;
    const start = pts.findIndex((p, i) => keep(p) && !keep(pts[(i + n - 1) % n]));
    const res = [];
    for (let i = 0; i < n; i++) { const p = pts[(start + i) % n]; if (!keep(p)) break; res.push(p); }
    return res;
  };
  return G.extrude(toShape([...cut(out), ...cut(inn).reverse()]), depth, mat);
}

const CASE = [{ x: COUNTER.x, y: COUNTER.y, r: 46 }, { x: 0, y: 0, r: 60 }, { x: -50, y: -46, r: 38 }];

function caseHalf(m, side) {
  const al = m('aluminum');
  const wall = openWall(CASE, 6, 45, al);
  wall.position.z = side * 22.5;
  const s = toShape(hull(CASE));
  s.holes.push(G.circlePath(0, 0, 25), G.circlePath(MAIN.x, MAIN.y, 13), G.circlePath(COUNTER.x, COUNTER.y, 15));
  const plate = G.extrude(s, 5, al);
  plate.position.z = side * 42.5;
  const g = G.group(wall, plate);
  const at = (o) => o;
  for (const [c, r] of [[{ x: 0, y: 0 }, 25], [MAIN, 13], [COUNTER, 15]]) {
    const ring = G.torus(r + 2, 3, m('machined'), 'z', c.x, c.y, side * 40);
    g.add(at(ring));
  }
  const edge = [[-150, 38], [-158, -14], [-95, -70], [-20, -86], [45, -48], [66, 6]];
  for (const [x, y] of edge) g.add(G.cyl(6, 6, 45, al, 'z', x, y, side * 22.5, 16));
  if (side > 0) g.add(G.bolts(edge.map(([x, y]) => [x, y, 46]), 3, 60, m('steel'), [Math.PI / 2, 0, 0]));
  else for (const x of [-140, 40]) g.add(G.box(26, 26, 30, al, x, x < 0 ? 58 : -64, -22)); // fixação ao quadro
  return { object: g };
}
const caseLeft = ({ m }) => caseHalf(m, -1);
const caseRight = ({ m }) => caseHalf(m, 1);

function cover(m, circles, z0, z1, side, key) {
  const depth = Math.abs(z1 - z0);
  const mat = m(key);
  // lado do magneto: aberta em cima para a corrente de comando
  const wall = side < 0 ? openWall(circles, 5, depth, mat) : ribbon(hullPath(circles), -5, 0, depth, mat, 0);
  wall.position.z = (z0 + z1) / 2;
  const face = G.extrude(toShape(hull(circles)), 6, mat, 'z', 2);
  face.position.z = z1;
  return G.group(wall, face);
}
function coverRight({ m }) {
  const g = cover(m, [{ ...MAIN, r: 70 }, { x: 0, y: 0, r: 60 }, { x: -20, y: -30, r: 52 }], 45, 102, 1, 'darkSteel');
  g.add(G.torus(48, 3, m('steel'), 'z', MAIN.x, MAIN.y, 105), G.cyl(12, 12, 14, m('plastic'), 'z', 40, 20, 108));
  return { object: g };
}
function coverLeft({ m }) {
  const g = cover(m, [{ x: -6, y: -2, r: 66 }, { x: 4, y: 2, r: 66 }], -45, -114, -1, 'darkSteel');
  g.add(G.torus(40, 3, m('steel'), 'z', 0, 0, -117), G.cyl(14, 14, 6, m('steel'), 'z', 0, 0, -118, 6));
  return { object: g };
}

// ── cilindro e cabeçote ──
const TUNNEL = [-38, -63, 38, -38];
function outline(hx, z0, z1, r, bore) {
  const s = G.rectShape(-hx, z0, hx, z1, r);
  s.holes.push(G.circlePath(0, 0, bore), G.rectShape(...TUNNEL, 6));
  return s;
}
const slab = (shape, y0, y1, mat) => {
  const o = G.extrude(shape, y1 - y0, mat, 'y');
  o.position.y = y0;
  return o;
};
const STUDS = [[-39, -32], [39, -32], [-39, 32], [39, 32]];

function cylinder({ m }) {
  const al = m('aluminum');
  const g = G.group(slab(outline(44, -68, 40, 10, 33), 62, 157, al), slab(outline(48, -69, 44, 10, 33), 58, 64, al));
  for (let y = 70; y < 154; y += 8.5) g.add(slab(outline(66, -76, 66, 16, 33), y, y + 2.6, al));
  g.add(slab(outline(48, -70, 44, 10, R), 154, GEO.deck, m('machined')));
  g.add(G.lathe([[R, 52], [33, 52], [33, 157], [R, 157]], m('castIron'), 0, 0, 0, 56));
  return { object: g };
}

function head({ m }) {
  const al = m('aluminum');
  const g = G.group(slab(outline(48, -70, 44, 10, R), 160, 166, m('machined')));
  // câmara (calota)
  g.add(G.lathe([[R, 162], [R, 166], [22, 170.5], [11, 176], [0, 178], [0, 181], [12, 179.5], [24, 173.5], [32, 167]], al, 0, 0, 0, 48));
  const wall = G.rectShape(-46, -69, 46, 40, 10);
  wall.holes.push(G.rectShape(-40, -63, 40, 34, 8));
  g.add(slab(wall, 166, 250, al));
  for (let y = 169; y < 206; y += 8.5) {
    const f = G.rectShape(-68, -78, 68, 66, 16);
    f.holes.push(G.rectShape(-44, -66, 44, 37, 8));
    g.add(slab(f, y, y + 2.6, al));
  }
  g.add(G.pipe([[-16, 176, 0], [-34, 192, 0], [-74, 206, 0]], 12, al, { flange: 3, flangeMat: m('machined') }));
  g.add(G.pipe([[15.5, 175, 0], [36, 184, 0], [74, 180, 0]], 10.5, al, { flange: 3, flangeMat: m('machined') }));
  for (const z of [-30, 27]) {
    const s = G.rectShape(-40, 206, 40, 228, 0);
    const bridge = G.extrude(s, 8, al);
    bridge.position.z = z;
    g.add(bridge, G.torus(11, 3, m('machined'), 'z', CAM.x, CAM.y, z));
  }
  return { object: g };
}

function headCover({ m }) {
  const mat = m('red');
  const s = G.rectShape(-46, -69, 46, 40, 10);
  s.holes.push(G.rectShape(-41, -64, 41, 35, 8));
  const top = G.extrude(G.rectShape(-46, -69, 46, 40, 10), 8, mat, 'y', 3);
  top.position.y = 266;
  const g = G.group(slab(s, 250, 268, mat), top);
  for (const x of [-22, -8, 8, 22]) g.add(G.box(4, 5, 86, mat, x, 276, -14));
  g.add(G.bolts([[-38, 275, -58], [38, 275, -58], [-38, 275, 30], [38, 275, 30]], 3, 26, m('steel')));
  return { object: g };
}
const headGasket = ({ m }) => ({ object: G.group(slab(outline(48, -70, 44, 10, R + 0.6), 158.6, 159.8, m('gasket'))) });
const studs = ({ m }) => ({ object: G.group(G.bolts(STUDS.map(([x, z]) => [x, 210, z]), 3.6, 160, m('steel'))) });

// ── conjunto móvel ──
function crankshaft({ m }) {
  const st = m('steel');
  const s = new G.Shape2();
  s.moveTo(-20, 31);
  s.absarc(0, 31.5, 17, Math.PI, 0, true);
  s.lineTo(30, 6);
  s.absarc(0, 0, 49, 0.05, -Math.PI - 0.05, true);
  s.lineTo(-30, 6);
  s.closePath();
  const body = G.group();
  for (const z of [-17.5, 17.5]) { const w = G.extrude(s, 17, st, 'z', 2); w.position.z = z; body.add(w); }
  body.add(G.cyl(14, 14, 20, m('polished'), 'z', 0, GEO.crankRadius, 0));
  body.add(G.cyl(12.5, 12.5, 40, m('polished'), 'z', 0, 0, 45), G.cyl(12.5, 12.5, 40, m('polished'), 'z', 0, 0, -45));
  body.add(G.cyl(9, 9, 36, st, 'z', 0, 0, 82), G.cyl(9, 9, 48, st, 'z', 0, 0, -88));
  return { object: body, update: spin(body, -1) };
}
function ballBearing(m, r, rIn, width, balls, x, y, z) {
  const g = G.group();
  for (const [a, b] of [[r - 3, r], [rIn, rIn + 3]]) {
    const ring = G.lathe([[a, -width / 2], [b, -width / 2], [b, width / 2], [a, width / 2], [a, -width / 2]], m('polished'));
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }
  for (let i = 0; i < balls; i++) {
    const a = (i / balls) * Math.PI * 2;
    g.add(G.mesh(new THREE.SphereGeometry((r - rIn - 5) / 2, 12, 8), m('machined'), Math.cos(a) * (r + rIn) / 2, Math.sin(a) * (r + rIn) / 2, 0));
  }
  g.position.set(x, y, z);
  return g;
}
const crankBearings = ({ m }) => ({ object: G.group(...[-38, 38].map((z) => ballBearing(m, 25, 12.6, 14, 9, 0, 0, z))) });

const followPin = (o) => ({ theta }) => { o.position.y = KIN.sliderCrank(theta, 0).pinY; };
function piston({ m }) {
  const o = G.group(G.lathe([[0, 16], [25, 13], [25.5, -20], [28.4, -20], [28.4, 9], [26.4, 9], [26.4, 11.5], [28.3, 11.5], [28.3, 14.5],
    [26.4, 14.5], [26.4, 16.3], [28.3, 16.3], [28.3, 19], [26.4, 19], [26.4, 20.8], [28.3, 20.8], [28.3, 25.5], [27, 27], [0, 27]], m('aluminum'), 0, 0, 0, 48));
  for (const x of [-14, 14]) o.add(G.box(13, 0.6, 20, m('darkSteel'), x, 26.9, 0)); // rebaixo das válvulas
  return { object: o, update: followPin(o) };
}
function rings({ m }) {
  const o = G.group(...[[19.9, 0.8], [15.4, 0.8], [10.2, 1.2]].map(([y, t], i) => {
    const r = G.torus(28, t, m(i === 2 ? 'darkSteel' : 'polished'), 'y', 0, y, 0, Math.PI * 1.96);
    r.rotation.z = 0;
    return r;
  }));
  return { object: o, update: followPin(o) };
}
function pin({ m }) {
  const p = G.cyl(7, 7, 48, m('polished'), 'z');
  const o = G.group(p);
  return { object: o, update: followPin(o) };
}
function rod({ m }) {
  const st = m('steel');
  const eye = (y, rO, rI, w) => {
    const s = new G.Shape2();
    s.absarc(0, y, rO, 0, Math.PI * 2, false);
    s.holes.push(G.circlePath(0, y, rI));
    return G.extrude(s, w, st, 'z', 1);
  };
  const beam = new G.Shape2();
  beam.moveTo(-13, 17); beam.lineTo(-7, L - 10); beam.lineTo(7, L - 10); beam.lineTo(13, 17); beam.closePath();
  const o = G.group(eye(0, 21, 17, 15), eye(L, 12, 7.2, 15), G.extrude(beam, 6, st, 'z', 1));
  for (const x of [-7.5, 7.5]) { const f = G.box(3.5, L - 32, 13, st, x, L / 2 + 3, 0); f.rotation.z = x > 0 ? 0.07 : -0.07; o.add(f); }
  for (let i = 0; i < 14; i++) o.add(G.cyl(1.4, 1.4, 13, m('polished'), 'z', Math.cos(i * 0.4488) * 15.5, Math.sin(i * 0.4488) * 15.5, 0, 8)); // roletes
  return {
    object: o,
    update: ({ theta }) => {
      const k = KIN.sliderCrank(theta, 0);
      o.position.set(k.crankPin.x, k.crankPin.y, 0);
      o.rotation.z = k.rodAngle;
    },
  };
}
function magneto({ m }) {
  const cup = G.lathe([[10, -98], [52, -98], [56, -94], [56, -70], [51, -70], [51, -92], [10, -92]], m('darkSteel'), 0, 0, 0, 56);
  cup.rotation.x = Math.PI / 2;
  // lathe em Y → Z: y negativo vira z negativo
  const o = G.group(cup);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const mag = G.box(4, 26, 18, m('copper'), Math.cos(a) * 49, Math.sin(a) * 49, -81);
    mag.rotation.z = a;
    o.add(mag);
  }
  o.add(G.box(10, 3, 12, m('whitePlastic'), 0, 57, -82));
  return { object: o, update: spin(o, -1) };
}
function stator({ m }) {
  const g = G.group(G.cyl(20, 20, 14, m('core'), 'z', 0, 0, -80));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const c = G.box(17, 9, 14, m('copper'), Math.cos(a) * 31, Math.sin(a) * 31, -80);
    const t = G.box(4, 13, 14, m('core'), Math.cos(a) * 42, Math.sin(a) * 42, -80);
    c.rotation.z = t.rotation.z = a;
    g.add(c, t);
  }
  g.add(G.pipe([[0, -20, -88], [-40, -40, -100], [-70, -20, -100]], 3, m('plastic')));
  return { object: g };
}

// ── comando e válvulas ──
const ROLLER = { in: { a: 117, z: 10 }, ex: { a: 63, z: -10 } };
const CAM_R = 13;
const PIVOT = { x: 27, y: 247 };
const ARM = 18.4;

function camshaft({ m }) {
  const o = G.group(G.cyl(8, 8, 88, m('steel'), 'z', 0, 0, -12));
  for (const kind of ['in', 'ex']) {
    const s = new G.Shape2();
    for (let i = 0; i <= 120; i++) {
      const psi = i * 3;
      const r = CAM_R + KIN.valveLift(2 * (psi - ROLLER[kind].a), 0, kind) * 1.04;
      const p = [Math.cos(psi * DEG) * r, Math.sin(psi * DEG) * r];
      if (i) s.lineTo(...p); else s.moveTo(...p);
    }
    const lobe = G.extrude(s, 10, m('darkSteel'), 'z', 1);
    lobe.position.z = ROLLER[kind].z;
    o.add(lobe);
  }
  for (const z of [-30, 27]) o.add(G.cyl(10.5, 10.5, 8, m('polished'), 'z', 0, 0, z));
  o.position.set(CAM.x, CAM.y, 0);
  return { object: o, update: spin(o, -0.5) };
}
function camSprocket({ m }) {
  const g = G.gear(34, SPROCKET.cam.r - 1, 3, 5, m('steel'), 5, 8);
  const o = G.group(g, G.box(2, 7, 1.5, m('red'), 0, 26, 3.2));
  o.position.set(CAM.x, CAM.y, CHAIN_Z);
  return { object: o, update: spin(o, -0.5) };
}
/** Corrente: elos instanciados que percorrem o caminho. */
function chain(m, path, z, pitch, width, height, key = 'steel') {
  const count = Math.round(path.length / pitch);
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(pitch * 0.82, height, width), m(key), count);
  inst.frustumCulled = false;
  const g = G.group(inst, ribbon(path, -height * 0.25, height * 0.25, width * 0.5, m('darkSteel'), z));
  const mt = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = G.V(0, 0, 1);
  const one = G.V(1, 1, 1);
  const place = (travel) => {
    for (let i = 0; i < count; i++) {
      const p = path.at(travel + (i * path.length) / count);
      inst.setMatrixAt(i, mt.compose(G.V(p.x, p.y, z), q.setFromAxisAngle(up, p.angle), one));
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  place(0);
  return { g, place };
}
function camChain({ m }) {
  const { g, place } = chain(m, beltPath([SPROCKET.crank, SPROCKET.cam], 3), CHAIN_Z, 6.35, 7, 4.5);
  const sp = G.gear(17, SPROCKET.crank.r - 1, 3, 5, m('steel'), 0, 9);
  const s = G.group(sp);
  s.position.z = CHAIN_Z;
  g.add(s);
  return { object: g, update: ({ theta }) => { place(theta * DEG * SPROCKET.crank.r); s.rotation.z = -theta * DEG; } };
}
const chainGuides = ({ m }) => ({
  object: G.group(
    G.pipe([[-24, 35, CHAIN_Z], [-26, 110, CHAIN_Z], [-33, 190, CHAIN_Z]], 2.6, m('plastic')),
    G.pipe([[24, 35, CHAIN_Z], [28, 110, CHAIN_Z], [36, 190, CHAIN_Z]], 2.6, m('plastic')),
    G.cyl(6, 6, 26, m('steel'), 'x', -48, 130, CHAIN_Z), G.cyl(9, 9, 10, m('machined'), 'x', -62, 130, CHAIN_Z, 6),
  ),
});

function rocker({ m }, { kind }) {
  const v = VALVES[kind];
  const a = ROLLER[kind].a * DEG;
  const st = m('steel');
  const pivot = [v.side * PIVOT.x, PIVOT.y];
  const roller = [CAM.x + Math.cos(a) * 19 - pivot[0], CAM.y + Math.sin(a) * 19 - pivot[1]];
  const t = VALVES.tilt * DEG;
  const tip = [v.x + v.side * Math.sin(t) * VALVES.stem - pivot[0], VALVES.y + Math.cos(t) * VALVES.stem - pivot[1]];
  const bar = (to, z, w) => {
    const b = G.box(Math.hypot(...to) + 4, 7, w, st, to[0] / 2, to[1] / 2, z);
    b.rotation.z = Math.atan2(to[1], to[0]);
    return b;
  };
  const z = ROLLER[kind].z;
  const o = G.group(G.cyl(7.5, 7.5, 34, st, 'z'), bar(roller, z, 7), bar(tip, 0, 9),
    G.cyl(6, 6, 9, m('polished'), 'z', ...roller, z), G.cyl(3, 3, 12, m('brass'), 'y', tip[0], tip[1] + 5, 0));
  o.position.set(...pivot, 0);
  const shaft = G.cyl(4.5, 4.5, 74, m('polished'), 'z', ...pivot, -2);
  return {
    object: G.group(o, shaft),
    update: ({ theta }) => { o.rotation.z = (-v.side * KIN.valveLift(theta, 0, kind)) / ARM; },
  };
}
/** Grupo no referencial da válvula: y ao longo da haste, origem no centro da cabeça. */
function valveFrame(kind, ...objs) {
  const v = VALVES[kind];
  const f = G.group(...objs);
  f.position.set(v.x, VALVES.y, 0);
  f.rotation.z = -v.side * VALVES.tilt * DEG;
  return f;
}
function valve({ m }, { kind }) {
  const r = VALVES[kind].r;
  const o = G.group(G.lathe([[0, 0], [r - 0.6, 0], [r, 1], [r, 2], [r * 0.4, 6], [2.6, 12], [2.5, 68], [0, 68]], m(kind === 'in' ? 'polished' : 'exhaustIron')));
  return { object: G.group(valveFrame(kind, o)), update: ({ theta }) => { o.position.y = -KIN.valveLift(theta, 0, kind); } };
}
function valveSpring({ m }, { kind }) {
  const coil = G.spring(8.5, 27, 6, 1.4, m('blue'));
  coil.position.y = 35;
  const ret = G.lathe([[2.7, 62], [10.5, 62], [10.5, 64], [5, 66], [2.7, 66]], m('steel'));
  const guide = G.lathe([[2.7, 14], [5, 14], [5, 34], [2.7, 34]], m('bronze'));
  return {
    object: G.group(valveFrame(kind, coil, ret, guide)),
    update: ({ theta }) => { const l = KIN.valveLift(theta, 0, kind); coil.scale.y = (27 - l) / 27; ret.position.y = -l; },
  };
}

// ── transmissão ──
function primaryGear({ m }) {
  const o = G.group(G.gear(PRIMARY.crank, 18, 3.4, 13, m('steel'), 0, 9), G.cyl(13, 13, 10, m('darkSteel'), 'z', 0, 0, 12, 6));
  o.position.z = 52;
  return { object: o, update: spin(o, -1) };
}
const onMain = (o) => { o.position.set(MAIN.x, MAIN.y, 0); return { object: o, update: spin(o, 1 / PRIMARY_RATIO) }; };
function clutchBasket({ m }) {
  const g = G.gear(PRIMARY.clutch, 60.2, 3.4, 11, m('steel'), 6, 14);
  g.position.z = 52;
  const o = G.group(g, G.cyl(56, 56, 3, m('aluminum'), 'z', 0, 0, 59, 48));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const f = G.box(4, 20, 30, m('aluminum'), Math.cos(a) * 54, Math.sin(a) * 54, 74);
    f.rotation.z = a;
    o.add(f);
  }
  return onMain(o);
}
function clutchDiscs({ m }) {
  const o = G.group();
  for (let i = 0; i < 9; i++) {
    const friction = i % 2 === 0;
    const d = G.lathe([[34, -1.2], [friction ? 51 : 48, -1.2], [friction ? 51 : 48, 1.2], [34, 1.2], [34, -1.2]], m(friction ? 'paper' : 'steel'), 0, 0, 0, 48);
    d.rotation.x = Math.PI / 2;
    d.position.z = 62.5 + i * 2.7;
    o.add(d);
  }
  return onMain(o);
}
function clutchPlate({ m }) {
  const o = G.group(G.cyl(48, 48, 4, m('aluminum'), 'z', 0, 0, 87.5, 48), G.cyl(30, 30, 24, m('aluminum'), 'z', 0, 0, 73, 32));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const s = G.spring(6, 12, 4, 1.2, m('blue'));
    s.rotation.x = Math.PI / 2;
    s.position.set(Math.cos(a) * 22, Math.sin(a) * 22, 85);
    o.add(s, G.cyl(3, 3, 14, m('steel'), 'z', Math.cos(a) * 22, Math.sin(a) * 22, 92));
  }
  return onMain(o);
}
function mainShaft({ m }) {
  return onMain(G.group(G.cyl(9.5, 9.5, 138, m('polished'), 'z', 0, 0, 26), G.gear(12, 9, 2, 60, m('steel'), 0, 3)));
}
/** Ângulo acumulado do eixo secundário: muda de relação sem dar salto ao trocar de marcha. */
function counterSpin(...objs) {
  let last = 0;
  let angle = 0;
  return ({ theta, gear = 0 }) => {
    if (gear) angle += (theta - last) / PRIMARY_RATIO / gearRatio(gear);
    last = theta;
    for (const o of objs) o.rotation.z = -angle * DEG;
    return angle;
  };
}
function counterShaft({ m }) {
  const o = G.group(G.cyl(11, 11, 122, m('polished'), 'z', 0, 0, -14), G.gear(12, 11, 2, 64, m('steel'), 0, 3), G.box(3, 6, 8, m('red'), 0, 12, -70));
  o.position.set(COUNTER.x, COUNTER.y, 0);
  return { object: o, update: counterSpin(o) };
}
function gearPair({ m }, { gear }) {
  const [za, zb] = GEARS[gear - 1];
  const mod = (2 * CD) / (za + zb);
  const z = GEAR_Z[gear - 1];
  const a = G.group(G.gear(za, (za * mod) / 2, mod * 1.8, 10, m('steel'), 0, 9.8));
  const b = G.group(G.gear(zb, (zb * mod) / 2, mod * 1.8, 10, m('machined'), zb > 26 ? 5 : 0, 11.3));
  a.position.set(MAIN.x, MAIN.y, z);
  b.position.set(COUNTER.x, COUNTER.y, z);
  // anel verde: marcha engatada
  const mark = G.torus((zb * mod) / 2 - 4, 1.6, m('engaged'), 'z', COUNTER.x, COUNTER.y, z + 5.4);
  return {
    object: G.group(a, b, mark),
    update: ({ theta, gear: g }) => {
      a.rotation.z = (theta / PRIMARY_RATIO) * DEG;
      b.rotation.z = (-theta / PRIMARY_RATIO / (zb / za)) * DEG;
      mark.visible = g === gear;
    },
  };
}
const SHIFT = [[0, 0, 0], [0, 4, 0], [0, 0, -4], [4, 0, 0], [0, -4, 0], [-4, 0, 0]];
function shiftDrum({ m }) {
  const drum = G.group(G.cyl(12, 12, 78, m('steel'), 'z'));
  for (const [z, ph] of [[-22, 0], [0, 2], [22, 4]]) {
    const pts = [...Array(33)].map((_, i) => {
      const a = (i / 32) * Math.PI * 2;
      return G.V(Math.cos(a) * 12.2, Math.sin(a) * 12.2, z + Math.sin(a * 2 + ph) * 4);
    });
    drum.add(G.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 1.3, 6, false), m('rubber')));
  }
  drum.position.set(-64, -34, 0);
  const rail = G.cyl(4.5, 4.5, 84, m('polished'), 'z', -92, -36, 0);
  const forks = [[-22, COUNTER], [0, MAIN], [22, COUNTER]].map(([z, c]) => {
    const dir = Math.atan2(-36 - c.y, -92 - c.x);
    const arc = G.torus(24, 2.6, m('brass'), 'z', c.x, c.y, 0, Math.PI);
    arc.rotation.z = dir - Math.PI / 2;
    const f = G.group(arc, G.pipe([[-92, -36, 0], [c.x + Math.cos(dir) * 24, c.y + Math.sin(dir) * 24, 0]], 3.4, m('brass'), { segments: 4 }));
    f.position.z = z;
    f.userData.z = z;
    return f;
  });
  return {
    object: G.group(drum, rail, ...forks),
    update: ({ gear = 0, dt = 0 }) => {
      const k = Math.min(1, dt * 10);
      drum.rotation.z += (gear * 60 * DEG - drum.rotation.z) * k;
      forks.forEach((f, i) => { f.position.z += (f.userData.z + SHIFT[gear][i] - f.position.z) * k; });
    },
  };
}
const gearBearings = ({ m }) => ({
  object: G.group(...[-41, 41].flatMap((z) => [ballBearing(m, 13, 9.6, 6, 0, MAIN.x, MAIN.y, z), ballBearing(m, 15, 11.1, 6, 0, COUNTER.x, COUNTER.y, z)])),
});
const drivePath = beltPath([REAR, FRONT], 6);
function frontSprocket({ m }) {
  const o = G.group(G.gear(FINAL.front, FRONT.r - 1, 7, 6, m('steel'), 0, 11));
  o.position.set(FRONT.x, FRONT.y, DRIVE_Z);
  return { object: o, update: counterSpin(o) };
}
function finalDrive({ m }) {
  const { g, place } = chain(m, drivePath, DRIVE_Z, 12.7, 13, 9);
  const o = G.group(G.gear(FINAL.rear, REAR.r - 1, 7, 6, m('steel'), 6, 24));
  o.position.set(REAR.x, REAR.y, DRIVE_Z);
  g.add(o);
  const acc = counterSpin();
  return {
    object: g,
    update: (f) => {
      const a = acc(f);
      o.rotation.z = ((-a * FINAL.front) / FINAL.rear) * DEG;
      place(a * DEG * FRONT.r);
    },
  };
}

// ── lubrificação ──
export const PUMP = { x: 16, y: -39 };
function oilPump({ m }) {
  const lobes = (n, r, e) => {
    const s = new G.Shape2();
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const q = r + e * Math.cos(n * a);
      if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    return s;
  };
  const outerShape = new G.Shape2();
  outerShape.absarc(0, 0, 18, 0, Math.PI * 2, false);
  outerShape.holes.push(new THREE.Path(lobes(5, 11.6, 1.9).getPoints()));
  const outer = G.group(G.extrude(outerShape, 9, m('brass')));
  const inner = G.group(G.extrude(lobes(4, 9.2, 1.9), 9.4, m('polished')));
  const gear = G.group(G.gear(27, 24, 3.4, 5, m('plastic'), 5, 4));
  outer.position.set(PUMP.x, PUMP.y, 76);
  inner.position.set(PUMP.x, PUMP.y - 2, 76);
  gear.position.set(PUMP.x, PUMP.y, 54);
  const body = G.lathe([[18.4, -7], [22, -7], [22, 7], [18.4, 7]], m('aluminum'), PUMP.x, PUMP.y, 76);
  body.rotation.x = Math.PI / 2;
  return {
    object: G.group(outer, inner, gear, body, G.cyl(3.5, 3.5, 34, m('steel'), 'z', PUMP.x, PUMP.y, 66)),
    update: ({ theta }) => {
      const a = theta * (PRIMARY.crank / 27) * DEG;
      gear.rotation.z = inner.rotation.z = a;
      outer.rotation.z = a * 0.8; // 4 lóbulos no interno, 5 no externo
    },
  };
}
function oilScreen({ m }) {
  const g = G.group(G.box(44, 3, 50, m('steel'), -46, -72, 0));
  for (let i = 0; i < 9; i++) g.add(G.box(44, 1, 1.4, m('darkSteel'), -46, -69.5, -22 + i * 5.5));
  g.add(G.pipe([[-46, -68, 26], [-20, -62, 50], [PUMP.x - 12, PUMP.y - 6, 72]], 4, m('steel')), G.cyl(11, 11, 12, m('brass'), 'y', -46, -88, 0, 6));
  // volume de óleo: segmento do fundo arredondado da carcaça
  const s = new G.Shape2();
  s.absarc(-50, -46, 31, Math.PI * 1.1, Math.PI * 1.9, false);
  s.closePath();
  g.add(G.extrude(s, 78, m('oilFill')));
  return { object: g };
}

// ── admissão, escape, elétrica ──
export const PATHS = {
  intake: [[-74, 206, 0], [-100, 214, 0], [-128, 222, 0]],
  duct: [[-172, 226, 0], [-200, 230, 0], [-226, 232, 0]],
  exhaust: [[74, 180, 0], [112, 172, 4], [136, 110, 20], [120, -20, 50], [40, -104, 78], [-120, -112, 88], [-190, -100, 92]],
  muffler: [[-190, -100, 92], [-440, -46, 98]],
};
const intakeManifold = ({ m }) => ({ object: G.pipe(PATHS.intake, 15, m('rubber'), { flange: 3, flangeMat: m('steel') }) });
function throttleBody({ m }) {
  const flap = G.group(G.cyl(12.5, 12.5, 1.6, m('brass'), 'x'));
  flap.position.set(-150, 224, 0);
  return {
    object: G.group(G.cyl(18, 18, 44, m('machined'), 'x', -150, 224, 0, 32, true), flap, G.cyl(2.5, 2.5, 50, m('brass'), 'z', -150, 224, 0),
      G.cyl(14, 14, 5, m('darkSteel'), 'z', -150, 224, -26), G.box(26, 24, 12, m('plastic'), -150, 224, 24)),
    update: ({ throttle }) => { flap.rotation.z = 0.12 + throttle * 1.35; },
  };
}
function injector({ m }) {
  const o = G.group(G.cyl(3, 2.4, 12, m('brass'), 'y', 0, 6), G.cyl(6.5, 6.5, 22, m('steel'), 'y', 0, 22), G.cyl(8, 8, 14, m('blue'), 'y', 0, 40),
    G.pipe([[0, 47, 0], [-14, 66, 6], [-60, 80, 10]], 4, m('rubber')));
  o.position.set(-98, 220, 0);
  o.rotation.z = -0.35;
  return { object: G.group(o) };
}
function airFilter({ m }) {
  const g = G.group(G.pipe(PATHS.duct, 19, m('rubber'), { flange: 2.5 }), G.extrude(G.rectShape(-350, 172, -226, 292, 16), 96, m('plastic'), 'z', 6));
  for (let i = 0; i < 9; i++) g.add(G.box(3, 96, 3, m('paper'), -351, 232, -36 + i * 9));
  return { object: g };
}
const exhaustPipe = ({ m }) => ({ object: G.pipe(PATHS.exhaust, 14, m('exhaustIron'), { flange: 3.5, flangeMat: m('steel'), segments: 110 }) });
function muffler({ m }) {
  const g = G.pipe(PATHS.muffler, 40, m('darkSteel'), { segments: 20, flange: 4, flangeMat: m('steel') });
  g.add(G.cyl(12, 12, 40, m('steel'), 'x', -452, -44, 98), G.box(120, 40, 5, m('machined'), -310, -72, 140).rotateZ(-0.21));
  return { object: g };
}
const lambda = ({ m }) => {
  const o = G.group(G.cyl(8, 8, 12, m('brass'), 'x', 0, 0, 0, 6), G.cyl(6, 6, 24, m('polished'), 'x', 16, 0, 0), G.pipe([[28, 0, 0], [34, 60, 0], [-40, 190, 20], [-200, 224, 6]], 2, m('plastic')));
  o.position.set(142, 90, 24);
  return { object: G.group(o) };
};
function sparkPlug({ m }) {
  const p = G.group(G.box(1.2, 4, 1.2, m('steel'), 0, -1, 0), G.cyl(5, 5, 16, m('darkSteel'), 'y', 0, 9), G.cyl(8, 8, 9, m('steel'), 'y', 0, 21, 0, 6),
    G.lathe([[0, 25], [5.5, 25], [4.6, 32], [3.8, 48], [0, 48]], m('ceramic')), G.cyl(2.4, 2.4, 8, m('brass'), 'y', 0, 52));
  p.position.set(0, 172, 14);
  p.quaternion.setFromUnitVectors(G.V(0, 1, 0), G.V(0, 0.42, 0.9).normalize());
  return { object: G.group(p) };
}
const ignitionCoil = ({ m }) => ({
  object: G.group(G.box(46, 34, 28, m('plastic'), -90, 320, 30), G.box(52, 10, 34, m('core'), -90, 320, 30),
    G.pipe([[-66, 318, 34], [-10, 300, 80], [0, 230, 92], [0, 196, 66]], 4, m('silicone')), G.cyl(8, 8, 26, m('plastic'), 'z', 0, 196, 66)),
});
const starter = ({ m }) => ({
  object: G.group(G.cyl(20, 20, 78, m('darkSteel'), 'z', -104, 74, 2), G.cyl(14, 20, 12, m('machined'), 'z', -104, 74, -43), G.cyl(5, 5, 16, m('steel'), 'z', -104, 74, -56),
    G.box(10, 12, 10, m('copper'), -104, 96, 20)),
});

export const BUILDERS = {
  caseLeft, caseRight, coverRight, coverLeft, cylinder, head, headCover, headGasket, studs, crankshaft, crankBearings, piston, rings, pin, rod,
  magneto, stator, camshaft, camSprocket, camChain, chainGuides, rocker, valve, valveSpring, primaryGear, clutchBasket, clutchDiscs, clutchPlate,
  mainShaft, counterShaft, gearPair, shiftDrum, gearBearings, frontSprocket, finalDrive, oilPump, oilScreen, intakeManifold, throttleBody,
  injector, airFilter, exhaustPipe, muffler, lambda, sparkPlug, ignitionCoil, starter,
};
