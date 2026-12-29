import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { COMPONENTS, BY_ID, STAGES, SYSTEMS } from '../src/data/components.js';
import { ORIGIN, FIDELITY, SPEC_SHEET } from '../src/data/specs.js';
import { BUILDERS } from '../src/components/index.js';
import { beltPath } from '../src/components/timing.js';
import { PULLEY } from '../src/components/layout.js';
import { VIEWS } from '../src/interface/content.js';

test('ids únicos e metadados completos', () => {
  assert.equal(BY_ID.size, COMPONENTS.length);
  for (const c of COMPONENTS) {
    for (const key of ['name', 'material', 'function', 'location', 'how', 'importance', 'failure']) {
      assert.ok(c[key], `${c.id}: falta ${key}`);
    }
    assert.ok(ORIGIN[c.origin], `${c.id}: origem`);
    assert.ok(c.stage >= 1 && c.stage < STAGES.length, `${c.id}: etapa`);
    assert.ok(c.systems.every((s) => SYSTEMS[s]), `${c.id}: sistema`);
    assert.ok(c.dimensions.every((d) => FIDELITY[d.fid]), `${c.id}: fidelidade`);
  }
  assert.ok(SPEC_SHEET.every(([, , f]) => FIDELITY[f]));
});

test('conexões e referências da interface apontam para peças existentes', () => {
  for (const c of COMPONENTS) for (const id of c.connections) assert.ok(BY_ID.has(id), `${c.id} -> ${id}`);
  for (const v of VIEWS) {
    for (const id of v.extra ?? []) assert.ok(BY_ID.has(id), `${v.id}: ${id}`);
    for (const [, , id] of v.steps ?? []) assert.ok(BY_ID.has(id), `${v.id}: ${id}`);
  }
});

test('todo componente constrói geometria própria, finita e anima sem erro', () => {
  const material = () => new THREE.MeshStandardMaterial();
  for (const c of COMPONENTS) {
    const built = BUILDERS[c.type]({ m: material }, c.params);
    for (const theta of [0, 137, 555]) {
      built.update?.({ theta, turboAngle: 1, wastegate: 1, blowOff: 1, thermostat: 1, throttle: 1, coolantTemp: 95, dt: 0.016 });
    }
    built.object.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(built.object);
    assert.ok(!box.isEmpty(), `${c.id}: vazio`);
    for (const v of [...box.min.toArray(), ...box.max.toArray()]) assert.ok(Number.isFinite(v), `${c.id}: NaN`);
  }
});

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
