import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ENGINES, loadEngine, currentEngineId } from '../src/engines/index.js';
import { FIDELITY } from '../src/engine/fidelity.js';
import { FLOW_TYPES } from '../src/systems/flows.js';
import { createPanels } from '../src/interface/panels.js';
import { beltPath } from '../src/engine/belts.js';
import { PULLEY } from '../src/engines/ap/components/layout.js';

test('seletor: id inválido ou ausente abre o AP', () => {
  assert.equal(currentEngineId(''), 'ap');
  assert.equal(currentEngineId('?motor=xyz'), 'ap');
  assert.equal(currentEngineId('?motor=moto'), 'moto');
});

for (const { id: engineId } of ENGINES) {
  const machine = await loadEngine(engineId);
  const { components, stages, systems, origins, builders, views } = machine;
  const byId = new Map(components.map((c) => [c.id, c]));

  test(`${engineId}: ids únicos e metadados completos`, () => {
    assert.equal(byId.size, components.length);
    for (const c of components) {
      for (const key of ['name', 'material', 'function', 'location', 'how', 'importance', 'failure']) assert.ok(c[key], `${c.id}: falta ${key}`);
      assert.ok(origins[c.origin], `${c.id}: origem`);
      assert.ok(c.stage >= 1 && c.stage < stages.length, `${c.id}: etapa`);
      assert.ok(c.systems.length && c.systems.every((s) => systems[s]), `${c.id}: sistema`);
      assert.ok(c.dimensions.every((d) => FIDELITY[d.fid]), `${c.id}: fidelidade`);
      for (const v of [c.remove, c.explode]) assert.ok(v.length === 3 && v.every(Number.isFinite), `${c.id}: deslocamento`);
    }
    assert.ok(machine.specs.sheet.every(([, , f]) => FIDELITY[f]));
    for (let s = 1; s < stages.length; s++) assert.ok(components.some((c) => c.stage === s), `etapa ${s} vazia`);
  });

  test(`${engineId}: conexões, seções e fluxos apontam para coisas existentes`, () => {
    for (const c of components) for (const id of c.connections) assert.ok(byId.has(id), `${c.id} -> ${id}`);
    for (const id of [...Object.keys(machine.hot), ...machine.clip.extra]) assert.ok(byId.has(id), id);
    for (const v of views) {
      for (const id of v.extra ?? []) assert.ok(byId.has(id), `${v.id}: ${id}`);
      for (const [, , id] of v.steps ?? []) assert.ok(byId.has(id), `${v.id}: ${id}`);
      for (const f of v.flows ?? []) assert.ok(FLOW_TYPES[f], `${v.id}: ${f}`);
    }
    const state = { ...machine.model.initialState(), theta: 100, gear: 1 };
    for (const f of machine.flowDefs()) {
      assert.ok(FLOW_TYPES[f.type] && f.path.length > 1 && f.path.flat().every(Number.isFinite));
      assert.ok(Number.isFinite(f.rate(state)));
      assert.ok(!f.on(state), 'fluxo ativo com motor desligado');
    }
  });

  test(`${engineId}: painéis geram HTML sem "undefined"`, () => {
    const panels = createPanels(machine);
    for (const v of views) {
      const html = panels.viewHtml(v.id, { stage: 1, seen: new Set(), partsOf: (s) => components.filter((c) => c.stage === s).map((def) => ({ def })) });
      assert.ok(!/undefined|NaN/.test(html), v.id);
      if (v.live) assert.ok(!/undefined|NaN/.test(JSON.stringify(v.live(machine.model.initialState()))));
    }
    for (const c of components) assert.ok(!/undefined|NaN/.test(panels.partHtml(c)), c.id);
  });

  test(`${engineId}: todo componente constrói geometria finita e anima`, () => {
    const material = () => new THREE.MeshStandardMaterial();
    for (const c of components) {
      const built = builders[c.type]({ m: material }, c.params);
      for (const theta of [0, 137, 555, 1300]) {
        built.update?.({ ...machine.model.initialState(), theta, turboAngle: 1, wastegate: 1, blowOff: 1, thermostat: 1, throttle: 1, coolantTemp: 95, gear: 3, beta: 30, ng: 80, dt: 0.016 });
      }
      built.object.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(built.object);
      assert.ok(!box.isEmpty(), `${c.id}: vazio`);
      for (const v of [...box.min.toArray(), ...box.max.toArray()]) assert.ok(Number.isFinite(v), `${c.id}: NaN`);
    }
  });
}

test('correia dentada: caminho fechado e polias sem sobreposição', () => {
  const pulleys = Object.values(PULLEY);
  for (let i = 0; i < pulleys.length; i++) {
    for (let j = i + 1; j < pulleys.length; j++) {
      const a = pulleys[i];
      const b = pulleys[j];
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r);
    }
  }
  const path = beltPath([PULLEY.crank, PULLEY.int, PULLEY.cam, PULLEY.tensioner]);
  assert.ok(path.length > 800 && path.length < 1600, String(path.length));
  assert.ok(Math.abs(PULLEY.cam.r / PULLEY.crank.r - 2) < 0.01, 'relação 2:1');
});
