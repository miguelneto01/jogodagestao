// Correias e correntes: caminho tangente às polias e faixa contínua.
import * as THREE from 'three';
import * as G from './geo.js';

/** Caminho fechado (sentido horário visto de +Z) tangente a um conjunto convexo de polias. */
export function beltPath(circles, step = 4) {
  const n = circles.length;
  const tangents = circles.map((a, i) => {
    const b = circles[(i + 1) % n];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const ang = Math.atan2(dy, dx) + Math.acos((a.r - b.r) / Math.hypot(dx, dy));
    return ang;
  });
  const pts = [];
  circles.forEach((c, i) => {
    const from = tangents[(i + n - 1) % n];
    let sweep = from - tangents[i];
    while (sweep < 0) sweep += Math.PI * 2;
    const arcSteps = Math.max(2, Math.ceil((sweep * c.r) / step));
    for (let k = 0; k <= arcSteps; k++) {
      const a = from - (sweep * k) / arcSteps;
      pts.push([c.x + Math.cos(a) * c.r, c.y + Math.sin(a) * c.r]);
    }
    const next = circles[(i + 1) % n];
    const p0 = pts.at(-1);
    const p1 = [next.x + Math.cos(tangents[i]) * next.r, next.y + Math.sin(tangents[i]) * next.r];
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const lineSteps = Math.ceil(len / step);
    for (let k = 1; k < lineSteps; k++) {
      pts.push([p0[0] + ((p1[0] - p0[0]) * k) / lineSteps, p0[1] + ((p1[1] - p0[1]) * k) / lineSteps]);
    }
  });
  const cum = [0];
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i % pts.length];
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const length = cum.at(-1);
  let cursor = 0;
  const at = (s) => {
    const d = ((s % length) + length) % length;
    if (cum[cursor] > d) cursor = 0;
    while (cum[cursor + 1] < d) cursor++;
    const a = pts[cursor];
    const b = pts[(cursor + 1) % pts.length];
    const t = (d - cum[cursor]) / (cum[cursor + 1] - cum[cursor] || 1);
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  return { points: pts, length, at };
}

/** Faixa contínua entre os deslocamentos normais d0..d1 do caminho. */
export function ribbon(path, d0, d1, width, mat, z) {
  const outer = new G.Shape2();
  const inner = new THREE.Path();
  const n = path.points.length;
  path.points.forEach((p, i) => {
    const a = path.points[(i + n - 1) % n];
    const b = path.points[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len; // esquerda do sentido horário = fora
    const ny = (b[0] - a[0]) / len;
    const o = [p[0] + nx * d1, p[1] + ny * d1];
    const q = [p[0] + nx * d0, p[1] + ny * d0];
    if (i) {
      outer.lineTo(...o);
      inner.lineTo(...q);
    } else {
      outer.moveTo(...o);
      inner.moveTo(...q);
    }
  });
  outer.holes.push(inner);
  const m = G.extrude(outer, width, mat);
  m.position.z = z;
  return m;
}
