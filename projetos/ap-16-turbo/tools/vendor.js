// Copia as bibliotecas de node_modules para vendor/ (app roda sem build e sem CDN).
import { cp, mkdir } from 'node:fs/promises';

const files = [
  ['three/build/three.module.js', 'three/three.module.js'],
  ['three/build/three.core.js', 'three/three.core.js'],
  ['three/build/three.webgpu.js', 'three/three.webgpu.js'],
  ['three/build/three.nodes.js', 'three/three.nodes.js'],
  ['three/examples/jsm/controls/OrbitControls.js', 'three/addons/controls/OrbitControls.js'],
  ['three/examples/jsm/environments/RoomEnvironment.js', 'three/addons/environments/RoomEnvironment.js'],
  ['three/examples/jsm/loaders/GLTFLoader.js', 'three/addons/loaders/GLTFLoader.js'],
  ['three/examples/jsm/utils/BufferGeometryUtils.js', 'three/addons/utils/BufferGeometryUtils.js'],
  ['three/examples/jsm/utils/SkeletonUtils.js', 'three/addons/utils/SkeletonUtils.js'],
  ['three/LICENSE', 'three/LICENSE'],
  ['gsap/dist/gsap.min.js', 'gsap/gsap.min.js'],
  ['gsap/README.md', 'gsap/README.md'],
  ['lil-gui/dist/lil-gui.esm.min.js', 'lil-gui/lil-gui.esm.min.js'],
  ['lil-gui/README.md', 'lil-gui/README.md'],
];

for (const [from, to] of files) {
  const dest = new URL(`../vendor/${to}`, import.meta.url);
  await mkdir(new URL('.', dest), { recursive: true });
  await cp(new URL(`../node_modules/${from}`, import.meta.url), dest);
}
console.log(`${files.length} arquivos copiados para vendor/`);
