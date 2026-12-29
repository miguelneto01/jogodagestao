// Volume de gás de cada cilindro (cor = tempo do ciclo) e centelha.
// SIMPLIFICAÇÃO DIDÁTICA: não há cálculo de combustão, pressão ou frente de chama.
import * as THREE from 'three';

export class CylinderGas {
  /** cfg: { cylZ, radius, compressionHeight, faceY, spark:[x,y], kin } */
  constructor(parent, cfg) {
    this.cfg = cfg;
    this.group = new THREE.Group();
    this.geo = new THREE.CylinderGeometry(cfg.radius, cfg.radius, 1, 32);
    this.sparkGeo = new THREE.IcosahedronGeometry(cfg.radius * 0.22, 0);
    this.cyls = cfg.cylZ.map((z) => {
      const gas = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
      gas.position.z = z;
      const spark = new THREE.Mesh(this.sparkGeo, new THREE.MeshBasicMaterial({ color: 0xe8f6ff }));
      spark.position.set(...cfg.spark, z);
      this.group.add(gas, spark);
      return { gas, spark };
    });
    this.tmp = new THREE.Color();
    parent.add(this.group);
  }

  update({ theta, visible: allowed, focusCyl, stage, view }) {
    const visible = allowed && stage <= this.cfg.maxStage && !this.cfg.hiddenIn.includes(view);
    this.group.visible = visible;
    if (!visible) return;
    const { kin, compressionHeight, faceY } = this.cfg;
    this.cyls.forEach(({ gas, spark }, cyl) => {
      const a = kin.cycleAngle(theta, cyl);
      const crown = kin.sliderCrank(theta, cyl).pinY + compressionHeight;
      const h = Math.max(1.5, faceY - crown);
      gas.scale.y = h;
      gas.position.y = crown + h / 2;
      const stroke = kin.strokeOf(theta, cyl);
      this.tmp.setHex(stroke.color);
      let opacity = 0.2;
      if (stroke.key === 'compression') opacity = 0.18 + 0.4 * ((a - 540) / 180);
      if (stroke.key === 'expansion') {
        const flash = Math.max(0, 1 - a / 70);
        this.tmp.lerp(new THREE.Color(0xfff0a0), flash);
        opacity = 0.22 + 0.65 * flash + 0.2 * (1 - a / 180);
      }
      if (focusCyl !== null && focusCyl !== cyl) opacity *= 0.2;
      gas.material.color.copy(this.tmp);
      gas.material.opacity = opacity;
      spark.visible = a > 705 || a < 14; // avanço de ignição ilustrativo (15°)
      spark.rotation.x = a;
    });
  }

  dispose() {
    this.geo.dispose();
    this.sparkGeo.dispose();
    this.cyls.forEach((c) => { c.gas.material.dispose(); c.spark.material.dispose(); });
    this.group.removeFromParent();
  }
}
