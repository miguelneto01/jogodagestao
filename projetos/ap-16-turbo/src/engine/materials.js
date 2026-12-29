// Materiais PBR com texturas procedurais (sem arquivos externos).
import * as THREE from 'three';

function noiseTexture({ size = 128, base = 128, spread = 90, streaks = false, repeat = 4 }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  const img = g.createImageData(size, size);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < size; y++) {
    const line = streaks ? (rnd() - 0.5) * spread : 0;
    for (let x = 0; x < size; x++) {
      const v = base + line + (rnd() - 0.5) * (streaks ? spread * 0.3 : spread);
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

let cache = null;

/** Biblioteca base; cada componente clona o que usa (para destaque e transparência). */
export function baseMaterials() {
  if (cache) return cache;
  const cast = noiseTexture({ base: 190, spread: 110, repeat: 6 });
  const brushed = noiseTexture({ base: 170, spread: 80, streaks: true, repeat: 2 });
  const fine = noiseTexture({ base: 200, spread: 70, repeat: 3 });
  const std = (color, metalness, roughness, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

  cache = {
    castIron: std(0x4a4d52, 0.65, 0.75, { roughnessMap: cast, bumpMap: cast, bumpScale: 0.6 }),
    exhaustIron: std(0x6a5448, 0.6, 0.7, { roughnessMap: cast, bumpMap: cast, bumpScale: 0.6 }),
    aluminum: std(0xb4bac1, 0.75, 0.55, { roughnessMap: fine, bumpMap: fine, bumpScale: 0.35 }),
    machined: std(0xd5d9de, 0.9, 0.3, { roughnessMap: brushed }),
    steel: std(0x8d939b, 0.9, 0.35, { roughnessMap: brushed }),
    darkSteel: std(0x44484e, 0.85, 0.42, { roughnessMap: brushed }),
    polished: std(0xe4e7ea, 1.0, 0.16),
    bronze: std(0xb98a4a, 0.85, 0.35),
    brass: std(0xc9a54e, 0.9, 0.3),
    copper: std(0xb87350, 0.85, 0.35),
    rubber: std(0x17181a, 0.0, 0.85),
    silicone: std(0x9c1f24, 0.1, 0.55),
    plastic: std(0x202226, 0.1, 0.5),
    whitePlastic: std(0xd8d8d0, 0.0, 0.45),
    red: std(0xb3121f, 0.45, 0.35),
    blue: std(0x1f5fa8, 0.45, 0.4),
    ceramic: std(0xf1eee6, 0.0, 0.25),
    paper: std(0xc98a3a, 0.0, 0.9),
    gasket: std(0x2f6f73, 0.35, 0.6),
    core: std(0x6c7177, 0.7, 0.6),
    water: std(0x2fc7a0, 0.0, 0.2, { transparent: true, opacity: 0.22, depthWrite: false }),
    tank: std(0xdfe6d8, 0.0, 0.35, { transparent: true, opacity: 0.55 }),
    oilFill: std(0xc8941c, 0.1, 0.3, { transparent: true, opacity: 0.4, depthWrite: false }),
    engaged: std(0x46d160, 0.2, 0.4),
    white: std(0xe9ebee, 0.1, 0.35),
    yellow: std(0xf2c230, 0.1, 0.45),
    carbon: std(0x24272c, 0.35, 0.45),
    primer: std(0x7d8f6a, 0.35, 0.55),
    hotAlloy: std(0x9a7f6c, 0.8, 0.45, { roughnessMap: fine }),
    oilTube: std(0xc8941c, 0.3, 0.4),
  };
  return cache;
}
