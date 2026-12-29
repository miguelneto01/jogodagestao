import { test } from 'node:test';
import assert from 'node:assert/strict';
import { step, initialState, DEFAULT_CONFIG as C, compressorOutletTemp } from '../src/engines/ap/model.js';

const run = (s, seconds) => {
  for (let t = 0; t < seconds; t += 0.05) s = step(s, 0.05);
  return s;
};

test('desligado permanece zerado', () => {
  const s = run(initialState(), 10);
  assert.equal(s.rpm, 0);
  assert.equal(s.oilPressure, 0);
  assert.equal(s.coolantTemp, C.ambient);
});

test('marcha lenta com vácuo, carga com pressão limitada pelo alvo', () => {
  let s = run({ ...initialState(), running: true }, 10);
  assert.ok(Math.abs(s.rpm - C.idleRpm) < 10);
  assert.ok(s.boost < -0.4);
  s = run({ ...s, throttle: 1 }, 15);
  assert.ok(s.boost > 0.6 && s.boost <= C.boostTarget + 0.01, String(s.boost));
  assert.ok(s.wastegate > 0.8);
  assert.ok(s.turboRpm > 90000);
  assert.ok(s.oilPressure <= 5);
});

test('soltar o acelerador aciona a válvula de alívio', () => {
  let s = run({ ...initialState(), running: true, throttle: 1 }, 10);
  s = step({ ...s, throttle: 0 }, 0.05);
  assert.equal(s.blowOff, 1);
  assert.ok(run(s, 3).boost < 0);
});

test('motor aquece e o termostato abre', () => {
  const s = run({ ...initialState(), running: true }, 200);
  assert.ok(s.coolantTemp > 85 && s.thermostat > 0.9);
});

test('compressão esquenta o ar e o intercooler resfria', () => {
  assert.ok(Math.abs(compressorOutletTemp(25, 0, 0.7) - 25) < 1e-9);
  assert.ok(compressorOutletTemp(25, 0.7, 0.7) > 80);
  const s = run({ ...initialState(), running: true, throttle: 1 }, 30);
  assert.ok(s.intakeTemp < s.compressorOutTemp && s.intakeTemp > C.ambient);
});
