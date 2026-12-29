// Renderizador, cena, iluminação e piso. WebGL por padrão; WebGPU experimental (?renderer=webgpu).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export async function createViewport(container) {
  const wantsGpu = new URLSearchParams(location.search).get('renderer') === 'webgpu';
  let renderer = null;
  let backend = 'WebGL 2';
  let Pmrem = THREE.PMREMGenerator;
  if (wantsGpu && navigator.gpu) {
    try {
      const gpu = await import('three/webgpu');
      renderer = new gpu.WebGPURenderer({ antialias: true });
      await renderer.init();
      Pmrem = gpu.PMREMGenerator;
      // o próprio three recua para WebGL 2 quando não há adaptador de GPU
      backend = renderer.backend.isWebGPUBackend ? 'WebGPU (experimental)' : 'WebGL 2 (via WebGPURenderer)';
    } catch (err) {
      console.warn('WebGPU falhou, usando WebGL.', err);
      renderer = null;
    }
  }
  renderer ??= new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  if (renderer.isWebGLRenderer) renderer.localClippingEnabled = true;
  renderer.domElement.setAttribute('aria-label', 'Visualizador 3D do motor');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x121418);
  const pmrem = new Pmrem(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.75;

  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  key.position.set(8, 12, 9);
  const rim = new THREE.DirectionalLight(0xff4a4a, 0.9);
  rim.position.set(-10, 4, -8);
  const fill = new THREE.DirectionalLight(0x9db8ff, 0.5);
  fill.position.set(-6, -6, 8);
  scene.add(key, rim, fill, new THREE.HemisphereLight(0xdfe6f0, 0x1b1c20, 0.35));

  const grid = new THREE.GridHelper(60, 60, 0x7a1f26, 0x2a2e35);
  grid.position.y = -4.4;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  scene.add(grid);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 400);
  const resize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  return {
    renderer, scene, camera, grid, backend,
    dispose() {
      observer.disconnect();
      env.dispose();
      pmrem.dispose();
      renderer.setAnimationLoop(null);
      renderer.dispose();
    },
  };
}
