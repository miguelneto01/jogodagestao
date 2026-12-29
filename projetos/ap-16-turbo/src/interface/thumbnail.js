// Destaque 3D da peça selecionada: clone isolado girando em um canvas próprio.
import * as THREE from 'three';

export function createThumbnail(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    console.warn('Sem contexto para a miniatura.', err);
    return { show() {}, render() {}, dispose() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth || 280, canvas.clientHeight || 160, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 280 / 160, 0.1, 100000);
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(3, 5, 4);
  scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x303038, 2.2));
  let pivot = null;

  const clear = () => {
    pivot?.traverse((o) => {
      if (o.isMesh) o.material.dispose();
      if (o.isInstancedMesh) o.dispose();
    });
    pivot?.removeFromParent();
    pivot = null;
  };

  return {
    show(holder) {
      clear();
      const copy = holder.clone(true);
      copy.position.set(0, 0, 0);
      copy.visible = true;
      copy.traverse((o) => {
        o.visible = true;
        if (!o.isMesh) return;
        const mat = o.material.clone();
        const base = o.material.userData.base ?? { opacity: 1, transparent: false, depthWrite: true };
        Object.assign(mat, base, { clippingPlanes: null });
        mat.emissive?.setRGB(0, 0, 0);
        if (mat.metalness !== undefined) mat.metalness *= 0.55; // sem mapa de ambiente aqui
        o.material = mat;
      });
      copy.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(copy);
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      copy.position.sub(sphere.center);
      pivot = new THREE.Group();
      pivot.add(copy);
      scene.add(pivot);
      const dist = sphere.radius / Math.sin((camera.fov * Math.PI) / 360);
      camera.position.set(dist * 0.6, dist * 0.4, dist * 0.7);
      camera.lookAt(0, 0, 0);
      camera.near = dist / 50;
      camera.far = dist * 4;
      camera.updateProjectionMatrix();
    },
    render(dt) {
      if (!pivot) return;
      pivot.rotation.y += dt * 0.6;
      renderer.render(scene, camera);
    },
    dispose() {
      clear();
      renderer.dispose();
    },
  };
}
