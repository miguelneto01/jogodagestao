// Primitivas de geometria reutilizadas pelos construtores (unidades em mm).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const Shape2 = THREE.Shape;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export const group = (...children) => {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
};

export const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);

/** Cilindro/cone ao longo do eixo pedido ('x' | 'y' | 'z'). */
export function cyl(rTop, rBottom, len, mat, axis = 'y', x = 0, y = 0, z = 0, seg = 32, open = false) {
  const g = new THREE.CylinderGeometry(rTop, rBottom, len, seg, 1, open);
  if (axis === 'x') g.rotateZ(-Math.PI / 2);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  return mesh(g, mat, x, y, z);
}

export function torus(r, tube, mat, axis = 'y', x = 0, y = 0, z = 0, arc = Math.PI * 2) {
  const g = new THREE.TorusGeometry(r, tube, 10, 48, arc);
  if (axis === 'y') g.rotateX(Math.PI / 2);
  if (axis === 'x') g.rotateY(Math.PI / 2);
  return mesh(g, mat, x, y, z);
}

/** Sólido de revolução a partir de pares [raio, y]. */
export function lathe(profile, mat, x = 0, y = 0, z = 0, seg = 40) {
  const pts = profile.map(([r, h]) => new THREE.Vector2(r, h));
  return mesh(new THREE.LatheGeometry(pts, seg), mat, x, y, z);
}

export function rectShape(x0, y0, x1, y1, r = 0) {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  if (r) s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  if (r) s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1);
  if (r) s.quadraticCurveTo(x0, y1, x0, y1 - r);
  s.lineTo(x0, y0 + r);
  if (r) s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}

export function circlePath(cx, cy, r) {
  const p = new THREE.Path();
  p.absarc(cx, cy, r, 0, Math.PI * 2, true);
  return p;
}

/**
 * Extrusão de um Shape. axis 'z': shape em XY, centrado em z.
 * axis 'y': shape em (x, z), extrudado de y=0 para cima.
 */
export function extrude(shape, depth, mat, axis = 'z', bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 24,
  });
  if (axis === 'z') g.translate(0, 0, -(depth - bevel * 2) / 2);
  if (axis === 'y') {
    // shape (x, v) -> mundo (x, y=profundidade, z=v)
    g.translate(0, 0, -(depth - bevel));
    g.rotateX(Math.PI / 2);
  }
  return mesh(g, mat);
}

/** Tubo suave passando pelos pontos. */
export function pipe(points, radius, mat, { segments = 64, flange = 0, flangeMat = mat, tension = 0.4 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => V(...p)), false, 'catmullrom', tension);
  const g = group(mesh(new THREE.TubeGeometry(curve, segments, radius, 18, false), mat));
  for (const t of [0, 1]) {
    const tangent = curve.getTangentAt(t);
    const at = curve.getPointAt(t);
    const ring = mesh(new THREE.TorusGeometry(radius, flange || radius * 0.12, 8, 28), flangeMat);
    ring.position.copy(at);
    ring.quaternion.setFromUnitVectors(V(0, 0, 1), tangent);
    g.add(ring);
  }
  return g;
}

/** Parafuso sextavado com arruela e rosca aparente; cabeça em +Y na origem. */
function boltGeometry(r, len) {
  const parts = [];
  const head = new THREE.CylinderGeometry(r * 1.6, r * 1.6, r * 1.3, 6).toNonIndexed();
  head.translate(0, r * 0.85, 0);
  const washer = new THREE.CylinderGeometry(r * 1.9, r * 1.9, r * 0.35, 20).toNonIndexed();
  const shank = new THREE.CylinderGeometry(r * 0.85, r * 0.85, len, 12).toNonIndexed();
  shank.translate(0, -len / 2, 0);
  parts.push(head, washer, shank);
  const turns = Math.min(10, Math.floor((len * 0.45) / (r * 0.45)));
  for (let i = 0; i < turns; i++) {
    const t = new THREE.TorusGeometry(r * 0.88, r * 0.14, 4, 12).toNonIndexed();
    t.rotateX(Math.PI / 2);
    t.translate(0, -len + r * 0.3 + i * r * 0.45, 0);
    parts.push(t);
  }
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Conjunto instanciado de parafusos. positions: [[x,y,z]], rot: Euler da cabeça. */
export function bolts(positions, r, len, mat, rot = [0, 0, 0]) {
  const inst = new THREE.InstancedMesh(boltGeometry(r, len), mat, positions.length);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot));
  const m = new THREE.Matrix4();
  positions.forEach((p, i) => inst.setMatrixAt(i, m.compose(V(...p), q, V(1, 1, 1))));
  inst.castShadow = true;
  return inst;
}

/** Mola helicoidal de eixo Y começando em y=0. */
export function spring(radius, height, coils, wire, mat) {
  const pts = [];
  const steps = coils * 18;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * coils * Math.PI * 2;
    pts.push(V(Math.cos(a) * radius, (i / steps) * height, Math.sin(a) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return mesh(new THREE.TubeGeometry(curve, steps, wire, 7, false), mat);
}

/** Engrenagem/polia dentada no plano XY. */
export function gear(teeth, rPitch, toothH, width, mat, holes = 6, bore = 9) {
  const s = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [a, rPitch - toothH / 2], [a + step * 0.22, rPitch + toothH / 2],
      [a + step * 0.55, rPitch + toothH / 2], [a + step * 0.77, rPitch - toothH / 2],
    ];
    for (const [ang, r] of pts) {
      const p = [Math.cos(ang) * r, Math.sin(ang) * r];
      if (i === 0 && ang === 0) s.moveTo(...p);
      else s.lineTo(...p);
    }
  }
  s.holes.push(circlePath(0, 0, bore));
  if (holes) {
    const hr = rPitch * 0.2;
    for (let i = 0; i < holes; i++) {
      const a = (i / holes) * Math.PI * 2;
      s.holes.push(circlePath(Math.cos(a) * rPitch * 0.56, Math.sin(a) * rPitch * 0.56, hr));
    }
  }
  return extrude(s, width, mat, 'z', 1);
}

/** Voluta de turbo: tubo em espiral (eixo Z) com seção crescente. */
export function volute(rPath, rMin, rMax, mat, { start = 0, sweep = Math.PI * 1.9, clockwise = false } = {}) {
  const nu = 90;
  const nv = 20;
  const pos = [];
  const idx = [];
  const uv = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    const a = start + (clockwise ? -1 : 1) * u * sweep;
    const tube = rMin + (rMax - rMin) * u;
    const R = rPath + tube * 0.55;
    for (let j = 0; j <= nv; j++) {
      const v = (j / nv) * Math.PI * 2;
      const rr = R + Math.cos(v) * tube;
      pos.push(Math.cos(a) * rr, Math.sin(a) * rr, Math.sin(v) * tube);
      uv.push(u * 3, j / nv);
    }
  }
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = a + nv + 1;
      if (clockwise) idx.push(a, a + 1, b, b, a + 1, b + 1);
      else idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(g, mat);
}

/** Rotor radial: cubo cônico + pás curvas (eixo Z, ponta em +Z se dir=1). */
export function impeller(rOuter, height, blades, mat, dir = 1, twist = 0.9) {
  const g = new THREE.Group();
  const hub = lathe(
    [[0, 0], [rOuter * 0.95, 0], [rOuter * 0.9, height * 0.1], [rOuter * 0.42, height * 0.45],
      [rOuter * 0.2, height * 0.95], [0, height]], mat);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  const nu = 10;
  for (let k = 0; k < blades; k++) {
    const pos = [];
    const idx = [];
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const z = height * (0.92 - 0.84 * u);
      const rIn = rOuter * (0.2 + 0.7 * u * u);
      const rOut = rOuter * (0.55 + 0.45 * Math.sin((u * Math.PI) / 2));
      const a = twist * u * u;
      pos.push(Math.cos(a) * rIn * 0.9, Math.sin(a) * rIn * 0.9, z);
      pos.push(Math.cos(a + 0.12) * rOut, Math.sin(a + 0.12) * rOut, z);
    }
    for (let i = 0; i < nu; i++) {
      const a = i * 2;
      // duas faces para a pá ter espessura visual sem material DoubleSide
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    bg.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((v, i) => (i % 3 === 2 ? [] : [v / rOuter])), 2));
    bg.setIndex(idx);
    const flat = bg.toNonIndexed();
    flat.computeVertexNormals();
    bg.dispose();
    const blade = mesh(flat, mat);
    blade.rotation.z = (k / blades) * Math.PI * 2;
    g.add(blade);
  }
  if (dir < 0) g.rotation.y = Math.PI;
  return group(g);
}

/**
 * Pá aerodinâmica em +Y por seções { r, chord, angle, thick, camber }.
 * angle (rad) gira a corda a partir de X em torno de Y. Serve a hélices, compressores e turbinas.
 */
export function bladeGeometry(sections, k = 8) {
  const ring = 2 * k;
  const pos = [];
  const uv = [];
  const idx = [];
  sections.forEach((s, i) => {
    for (let j = 0; j < ring; j++) {
      const upper = j < k;
      const u = upper ? j / k : 1 - (j - k) / k; // 0 = bordo de ataque
      const t = Math.sin(Math.PI * Math.sqrt(u)) * s.thick * 0.5;
      const c = (u - 0.4) * s.chord;
      const h = Math.sin(Math.PI * u) * s.camber + (upper ? t : -t);
      const cos = Math.cos(s.angle);
      const sin = Math.sin(s.angle);
      pos.push(c * cos + h * sin, s.r, -c * sin + h * cos);
      uv.push(j / ring, i / sections.length);
    }
  });
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j;
      const b = i * ring + ((j + 1) % ring);
      idx.push(a, a + ring, b, b, a + ring, b + ring);
    }
  }
  const top = (sections.length - 1) * ring;
  for (let j = 1; j < ring - 1; j++) idx.push(top, top + j + 1, top + j);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Coroa de palhetas em torno do eixo Z. stagger/camber com sinal definem o sentido. */
export function bladeRing(n, rIn, rOut, chord, stagger, camber, mat, twist = 0.35) {
  const mid = { chord, thick: chord * 0.13, camber };
  const geo = bladeGeometry([{ ...mid, r: rIn, angle: stagger - twist / 2 }, { ...mid, r: (rIn + rOut) / 2, angle: stagger },
    { ...mid, r: rOut, angle: stagger + twist / 2, chord: chord * 0.9 }]);
  mat.side = THREE.DoubleSide;
  const inst = new THREE.InstancedMesh(geo, mat, n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) inst.setMatrixAt(i, m.makeRotationZ((i / n) * Math.PI * 2));
  return inst;
}

/** Sólido de revolução em torno de Z: perfil em pares [raio, z]. */
export function latheZ(profile, mat, seg = 64) {
  const o = lathe(profile, mat, 0, 0, 0, seg);
  o.geometry.rotateX(Math.PI / 2);
  return o;
}
