// Fluxos de partículas (ilustrativos: mostram caminho e sentido, não calculam escoamento).
import * as THREE from 'three';
import { PATHS, TURBO, exhaustRunner, intakeRunner, port, valveZ, CYL_Z } from '../components/layout.js';
import { valveLift } from '../engine/kinematics.js';

export const FLOW_TYPES = {
  air: { label: 'Ar de admissão (frio)', color: 0x35b4ff },
  boost: { label: 'Ar comprimido', color: 0x2b5cff },
  exhaust: { label: 'Gases de escape', color: 0xff8a1f },
  oil: { label: 'Óleo', color: 0xffc81f },
  coolant: { label: 'Líquido de arrefecimento', color: 0x21d7a4 },
  fuel: { label: 'Combustível', color: 0xd44cff },
  spark: { label: 'Alta tensão', color: 0xbfe3ff },
};

const rev = (a) => [...a].reverse();

function spiral(z, r0, r1, a0, sweep, n = 14) {
  return [...Array(n + 1)].map((_, i) => {
    const t = i / n;
    const a = a0 + sweep * t;
    const r = r0 + (r1 - r0) * t;
    return [TURBO.x + Math.cos(a) * r, TURBO.y + Math.sin(a) * r, z];
  });
}

function definitions() {
  const defs = [];
  const add = (type, path, opts = {}) => defs.push({ type, path, count: 14, size: 5.5, speed: 1, ...opts });
  const running = (s) => s.rpm > 100;
  const flowSpeed = (s) => 0.5 + s.rpm / 2500;

  // ar: filtro → compressor → intercooler → plenum
  add('air', [[298, 219, 352], ...rev(PATHS.intakeDuct), [232, 150, 66]], { need: 2, on: running, rate: flowSpeed, count: 22 });
  add('boost', [...spiral(TURBO.compressorZ, 30, 58, Math.PI - Math.PI * 1.9, Math.PI * 1.9), ...PATHS.chargeHot.slice(1)],
    { need: 2, on: running, rate: flowSpeed, count: 36 });
  add('boost', [[218, 90, 440], [-218, 90, 440]], { need: 2, on: running, rate: flowSpeed, count: 14 });
  add('boost', [...PATHS.chargeCold, ...PATHS.plenum.slice(1)], { need: 2, on: running, rate: flowSpeed, count: 46 });

  for (let cyl = 0; cyl < 4; cyl++) {
    const zc = CYL_Z[cyl];
    const zi = valveZ(cyl, 'in');
    const ze = valveZ(cyl, 'ex');
    add('boost', [[235, 345, zi], ...intakeRunner(cyl).slice(1), ...rev(port(cyl, 'in')).slice(1), [0, 222, zi], [-10, 196, zc]], {
      need: 3, cyl, kind: 'in', count: 12, on: (s) => running(s) && valveLift(s.theta, cyl, 'in') > 0.6, rate: flowSpeed,
    });
    add('exhaust', [[10, 196, zc], [0, 226, ze], ...port(cyl, 'ex'), ...exhaustRunner(cyl).slice(1), ...PATHS.turbineFeed], {
      need: 3, cyl, kind: 'ex', count: 14, on: (s) => running(s) && valveLift(s.theta, cyl, 'ex') > 0.6, rate: flowSpeed,
    });
  }
  // gases na turbina (espiral para dentro) e saída até o escapamento
  add('exhaust', [...spiral(TURBO.turbineZ, 55, 24, Math.PI, Math.PI * 1.9), [232, 150, -76]], { need: 2, on: running, rate: flowSpeed, count: 20 });
  add('exhaust', [[232, 150, -76], ...PATHS.downpipe.slice(1), ...PATHS.exhaust.slice(1)], { need: 2, on: running, rate: flowSpeed, count: 34, size: 7 });

  // óleo
  const oil = { on: running, rate: (s) => 0.25 + s.oilPressure / 5, size: 4 };
  add('oil', [[10, -165, 80], [-10, -148, 30], [-45, -132, -35], [-62, -125, -60], [-90, 10, -110], [-100, 45, -120], [-72, 48, -110]], { ...oil, need: 6 });
  add('oil', [[-72, 48, -110], [-72, 48, 178]], { ...oil, need: 6 });
  add('oil', [[-72, 48, -110], [-72, 48, -178]], { ...oil, need: 6, count: 5 });
  for (const z of [176, 88, 0, -88, -176]) add('oil', [[-72, 48, z], [-48, 46, z], [-22, 24, z], [0, 0, z]], { ...oil, need: 6, count: 5 });
  add('oil', [[-72, 48, 150], [-74, 140, 160], [-70, 216, 160], [-55, 330, 176], [0, 350, 176], [0, 350, -176]], { ...oil, need: 5, count: 30 });
  add('oil', [[-72, 48, -150], [-20, 58, -160], [40, 62, -156], [84, 62, -150], ...PATHS.oilFeed.slice(1)], { ...oil, need: 2, count: 26 });
  add('oil', [...PATHS.oilDrain, [40, -160, 0]], { ...oil, need: 2, count: 16 });

  // arrefecimento
  const cool = { rate: (s) => 0.3 + s.rpm / 3500, size: 6, on: running };
  add('coolant', [[150, 30, 224], [135, 95, 195], [80, 110, 190], [55, 110, 150], [55, 120, -150], [50, 215, -170], [55, 290, -170], [20, 295, -175], [-60, 300, -170], [-90, 300, -165]], { ...cool, need: 6, count: 34 });
  add('coolant', [[55, 110, 150], [-55, 130, 100], [-55, 160, -120], [-55, 250, -160], [-90, 300, -165]], { ...cool, need: 6, count: 20 });
  const hot = (s) => running(s) && s.thermostat > 0.05;
  add('coolant', [...PATHS.hoseUpper, [-60, 302, 352]], { ...cool, need: 1, on: hot, count: 26 });
  add('coolant', [[-60, 300, 352], [-10, 190, 352], [30, 60, 352], [120, -30, 352]], { ...cool, need: 1, on: hot, count: 18 });
  add('coolant', [...PATHS.hoseLower, [150, 30, 224]], { ...cool, need: 1, on: hot, count: 16 });
  // circuito curto (bypass) com termostato fechado
  add('coolant', [[-90, 300, -165], [-105, 270, 40], [-60, 180, 190], [60, 120, 205], [135, 95, 195]], { ...cool, need: 1, on: (s) => running(s) && s.thermostat <= 0.05, count: 18 });

  // combustível
  const fuel = { on: running, rate: () => 1, size: 5, need: 1 };
  add('fuel', [...PATHS.fuelSupplyA, ...PATHS.fuelSupplyB, ...PATHS.fuelSupplyC, [135, 336, 150]], { ...fuel, count: 50 });
  add('fuel', PATHS.fuelReturn, { ...fuel, count: 24 });
  for (let cyl = 0; cyl < 4; cyl++) {
    const z = valveZ(cyl, 'in');
    add('fuel', [[136, 332, z], [112, 302, z], [86, 290, z]], {
      need: 3, cyl, count: 4, size: 3.5, rate: () => 2, on: (s) => running(s) && valveLift(s.theta, cyl, 'in') > 0.6,
    });
  }
  // alta tensão: bobina → distribuidor
  add('spark', [[-215, 342, -170], [-222, 345, -160], [-200, 310, -90], [-152, 252, -60]], { need: 1, on: running, rate: () => 2.4, count: 6, size: 4 });
  return defs;
}

export class FlowSystem {
  constructor(parent) {
    const geo = new THREE.SphereGeometry(1, 8, 6);
    const mats = Object.fromEntries(Object.entries(FLOW_TYPES).map(([k, v]) => [
      k, new THREE.MeshBasicMaterial({ color: v.color, transparent: true, opacity: 0.95, depthWrite: false }),
    ]));
    this.group = new THREE.Group();
    this.flows = definitions().map((def) => {
      const curve = new THREE.CatmullRomCurve3(def.path.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.3);
      const length = curve.getLength();
      const mesh = new THREE.InstancedMesh(geo, mats[def.type], def.count);
      mesh.frustumCulled = false;
      mesh.visible = false;
      this.group.add(mesh);
      return { ...def, points: curve.getSpacedPoints(160), length, mesh, phase: 0 };
    });
    this.matrix = new THREE.Matrix4();
    parent.add(this.group);
    this.geo = geo;
    this.mats = mats;
  }

  /** enabled: Set de tipos; stage: etapa de desmontagem (esconde o que já saiu). */
  update(dt, state, enabled, stage, explode) {
    for (const f of this.flows) {
      const visible = enabled.has(f.type) && explode < 0.02 && stage < f.need && f.on(state);
      f.mesh.visible = visible;
      if (!visible) continue;
      f.phase = (f.phase + (dt * f.rate(state) * 180) / f.length) % 1;
      for (let i = 0; i < f.count; i++) {
        const u = (f.phase + i / f.count) % 1;
        const x = u * (f.points.length - 1);
        const k = Math.floor(x);
        const a = f.points[k];
        const b = f.points[Math.min(k + 1, f.points.length - 1)];
        const t = x - k;
        this.matrix.makeScale(f.size, f.size, f.size);
        this.matrix.setPosition(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
        f.mesh.setMatrixAt(i, this.matrix);
      }
      f.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose() {
    this.geo.dispose();
    Object.values(this.mats).forEach((m) => m.dispose());
    this.flows.forEach((f) => f.mesh.dispose());
    this.group.removeFromParent();
  }
}
