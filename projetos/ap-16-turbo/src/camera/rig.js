// Câmera orbital com vistas predefinidas e enquadramento de peças.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const gsap = globalThis.gsap;

export const PRESETS = {
  iso: { label: '3/4', dir: [0.85, 0.5, 1] },
  front: { label: 'Frente', dir: [0, 0.05, 1] },
  back: { label: 'Traseira', dir: [0, 0.05, -1] },
  right: { label: 'Lado turbo', dir: [1, 0.08, 0] },
  left: { label: 'Lado velas', dir: [-1, 0.08, 0] },
  top: { label: 'Cima', dir: [0.001, 1, 0.001] },
  bottom: { label: 'Baixo', dir: [0.001, -1, 0.001] },
};

export function createRig(camera, dom, view) {
  const controls = new OrbitControls(camera, dom);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.minDistance = 1.5;
  controls.maxDistance = 90;
  const home = new THREE.Vector3(...view.home);
  controls.target.copy(home);
  camera.position.set(11, 7.5, 13);

  const move = (target, position) => {
    gsap.killTweensOf([camera.position, controls.target]);
    gsap.to(controls.target, { ...target, duration: 0.8, ease: 'power2.inOut' });
    gsap.to(camera.position, { x: position.x, y: position.y, z: position.z, duration: 0.8, ease: 'power2.inOut' });
  };
  // em telas estreitas afasta a câmera para o motor caber
  const fitScale = () => Math.max(1, 1.25 / Math.max(camera.aspect, 0.4));

  return {
    controls,
    preset(name, distance = view.distance) {
      const d = new THREE.Vector3(...PRESETS[name].dir).normalize().multiplyScalar(distance * fitScale());
      move(home, home.clone().add(d));
    },
    focus(object) {
      object.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(object);
      if (box.isEmpty()) return;
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      const dist = Math.max(3, sphere.radius * 4.2) * fitScale();
      const dir = camera.position.clone().sub(controls.target).normalize();
      move(sphere.center, sphere.center.clone().add(dir.multiplyScalar(dist)));
    },
    update: () => controls.update(),
    dispose: () => controls.dispose(),
  };
}
