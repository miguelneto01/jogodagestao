// Fluxos de partículas (ilustrativos: mostram caminho e sentido, não calculam escoamento).
import * as THREE from 'three';

export const FLOW_TYPES = {
  air: { label: 'Ar de admissão (frio)', color: 0x35b4ff },
  boost: { label: 'Ar comprimido', color: 0x2b5cff },
  exhaust: { label: 'Gases de escape', color: 0xff8a1f },
  oil: { label: 'Óleo', color: 0xffc81f },
  coolant: { label: 'Líquido de arrefecimento', color: 0x21d7a4 },
  fuel: { label: 'Combustível', color: 0xd44cff },
  wind: { label: 'Ar de arrefecimento', color: 0x9fe8ff },
  power: { label: 'Caminho da força', color: 0x7dff5a },
  spark: { label: 'Alta tensão', color: 0xbfe3ff },
};

export class FlowSystem {
  constructor(parent, definitions, speed = 180) {
    this.speed = speed;
    const geo = new THREE.SphereGeometry(1, 8, 6);
    const mats = Object.fromEntries(Object.entries(FLOW_TYPES).map(([k, v]) => [
      k, new THREE.MeshBasicMaterial({ color: v.color, transparent: true, opacity: 0.95, depthWrite: false, depthTest: k !== 'power' }), // a força aparece através das peças
    ]));
    this.group = new THREE.Group();
    this.flows = definitions.map((def) => {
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
      f.phase = (f.phase + (dt * f.rate(state) * this.speed) / f.length) % 1;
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
