// Instancia cada componente do cadastro como objeto independente e controla sua aparência.
import * as THREE from 'three';
import { COMPONENTS } from '../data/components.js';
import { BUILDERS } from '../components/index.js';
import { baseMaterials } from './materials.js';

export const MM = 0.01; // 1 unidade de cena = 100 mm

const HOT = { 'exhaust-manifold': 1, 'turbine-housing': 1, downpipe: 0.6, 'turbine-wheel': 0.8, wastegate: 0.8, head: 0.12 };
const LIFT_FIRST = new Set(['piston', 'rings', 'pin', 'rod']);

/** Substitui o modelo procedural por um GLB/CAD listado em assets/models/manifest.json. */
async function loadOverrides() {
  try {
    const res = await fetch(new URL('../../assets/models/manifest.json', import.meta.url));
    const { overrides = {} } = await res.json();
    if (!Object.keys(overrides).length) return new Map();
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const loader = new GLTFLoader();
    const out = new Map();
    for (const [id, entry] of Object.entries(overrides)) {
      try {
        const url = new URL(`../../assets/models/${entry.file}`, import.meta.url).href;
        const gltf = await loader.loadAsync(url);
        gltf.scene.scale.setScalar(entry.scale ?? 1);
        gltf.scene.position.fromArray(entry.position ?? [0, 0, 0]);
        gltf.scene.rotation.fromArray(entry.rotation ?? [0, 0, 0]);
        out.set(id, gltf.scene);
      } catch (err) {
        console.warn(`Modelo externo de "${id}" falhou; usando o procedural.`, err);
      }
    }
    return out;
  } catch {
    return new Map();
  }
}

export async function buildEngine({ onProgress } = {}) {
  const base = baseMaterials();
  const overrides = await loadOverrides();
  const root = new THREE.Group();
  root.scale.setScalar(MM);
  const items = new Map();
  const errors = [];

  for (let i = 0; i < COMPONENTS.length; i++) {
    const def = COMPONENTS[i];
    const local = new Map();
    const m = (key) => {
      if (!local.has(key)) local.set(key, base[key].clone());
      return local.get(key);
    };
    let built;
    try {
      built = BUILDERS[def.type]({ m }, def.params);
    } catch (err) {
      console.error(`Falha ao construir ${def.id}`, err);
      errors.push(def.id);
      continue;
    }
    const external = overrides.get(def.id);
    if (external) {
      built.object.clear();
      built.object.add(external);
    }
    const holder = new THREE.Group();
    holder.name = def.id;
    holder.userData.componentId = def.id;
    holder.add(built.object);
    root.add(holder);

    const materials = new Set();
    holder.traverse((o) => {
      if (o.isMesh) for (const mat of [o.material].flat()) materials.add(mat);
    });
    for (const mat of materials) {
      mat.userData.base = { opacity: mat.opacity, transparent: mat.transparent, depthWrite: mat.depthWrite };
    }
    items.set(def.id, {
      def, holder, update: built.update, materials: [...materials],
      removal: { r: 0 }, pull: { p: 0 }, userHidden: false, look: '',
    });
    if (i % 25 === 24) {
      onProgress?.(i / COMPONENTS.length);
      await new Promise((ok) => setTimeout(ok));
    }
  }
  return { root, items, errors };
}

const lerp = (a, b, t) => a + (b - a) * t;

/** Posição e aparência de todas as peças a partir do estado de visualização. */
export function applyView(items, view) {
  for (const item of items.values()) {
    const { def, holder, removal, pull } = item;
    const r = removal.r;
    // pistões e bielas sobem para fora do cilindro antes de se afastarem
    const first = LIFT_FIRST.has(def.type) ? Math.min(1, r * 1.6) : r;
    const later = LIFT_FIRST.has(def.type) ? Math.max(0, r * 1.6 - 0.6) : r;
    const e = view.explode;
    const len = Math.hypot(...def.explode) || 1;
    const pulled = pull.p * 240;
    holder.position.set(
      lerp(def.explode[0] * e, def.remove[0], later) + (def.explode[0] / len) * pulled,
      lerp(def.explode[1] * e, def.remove[1], first) + (def.explode[1] / len) * pulled,
      lerp(def.explode[2] * e, def.remove[2], later) + (def.explode[2] / len) * pulled,
    );

    const isolated = view.isolate && view.isolate !== def.id;
    const gone = !view.keepRemoved && r > 0.985;
    const peripheral = def.external && !view.peripherals && !view.focusSet?.has(def.id);
    holder.visible = !(item.userHidden || isolated || gone || peripheral);

    let opacity = 1;
    if (view.focusSet && !view.focusSet.has(def.id)) opacity = 0.05;
    else if (view.xray && def.casing) opacity = 0.17;
    if (!view.keepRemoved && r > 0.7) opacity *= Math.max(0, 1 - (r - 0.7) / 0.285);
    const selected = view.selected === def.id;
    if (selected) opacity = Math.max(opacity, 0.9);
    const heat = view.heat ? (HOT[def.id] ?? 0) * view.heatLevel : 0;

    const clip = view.clipPlanes && (def.casing || ['timing-cover', 'head-gasket', 'water-jacket'].includes(def.id))
      ? view.clipPlanes : null;
    const look = `${opacity.toFixed(3)}|${selected}|${heat.toFixed(2)}|${clip ? 1 : 0}`;
    if (look === item.look) continue;
    item.look = look;
    item.ghost = opacity < 0.1;
    for (const mat of item.materials) {
      const b = mat.userData.base;
      const transparent = b.transparent || opacity < 0.999;
      if (mat.transparent !== transparent) {
        mat.transparent = transparent;
        mat.needsUpdate = true;
      }
      mat.opacity = b.opacity * opacity;
      mat.depthWrite = b.depthWrite && opacity > 0.6;
      if (mat.emissive) {
        if (selected) mat.emissive.setRGB(0.55, 0.06, 0.03);
        else mat.emissive.setRGB(0.9 * heat, 0.06 * heat, 0);
      }
      if ((mat.clippingPlanes?.length ?? 0) !== (clip?.length ?? 0)) {
        mat.clippingPlanes = clip;
        mat.side = clip ? THREE.DoubleSide : THREE.FrontSide;
        mat.needsUpdate = true;
      }
    }
  }
}
