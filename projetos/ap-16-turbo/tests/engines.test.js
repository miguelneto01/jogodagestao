// Coerência mecânica da moto e do turboélice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEO, KIN, VALVES, GEARS, gearRatio } from '../src/engines/moto/specs.js';
import * as moto from '../src/engines/moto/model.js';
import { STAGE1, STAGE2, REDUCTION } from '../src/engines/turboelice/specs.js';
import * as turbo from '../src/engines/turboelice/model.js';

const run = (model, s, seconds) => {
  for (let t = 0; t < seconds; t += 0.05) s = model.step(s, 0.05);
  return s;
};

test('moto: cilindrada 162,7 cm³ e topo do pistão no deck', () => {
  assert.ok(Math.abs((Math.PI / 4) * GEO.bore ** 2 * GEO.stroke / 1000 - 162.5) < 0.5);
  assert.equal(GEO.stroke, GEO.crankRadius * 2);
  assert.ok(Math.abs(KIN.sliderCrank(0, 0).pinY + GEO.compressionHeight - GEO.deck) < 1e-9);
});

test('moto: válvulas inclinadas não tocam o pistão nem uma à outra', () => {
  const t = (VALVES.tilt * Math.PI) / 180;
  for (let theta = 0; theta < 720; theta += 0.5) {
    const crown = KIN.sliderCrank(theta, 0).pinY + GEO.compressionHeight;
    const edge = {};
    for (const kind of ['in', 'ex']) {
      const v = VALVES[kind];
      const l = KIN.valveLift(theta, 0, kind);
      const low = VALVES.y - l * Math.cos(t) - v.r * Math.sin(t);
      assert.ok(low > crown, `${kind} em ${theta}°: ${low.toFixed(1)} x ${crown.toFixed(1)}`);
      edge[kind] = Math.abs(v.x) - l * Math.sin(t) - v.r * Math.cos(t);
    }
    assert.ok(edge.in + edge.ex > 0, `válvulas se tocam em ${theta}°`);
  }
});

test('moto: marchas progressivas, pares com a mesma distância entre eixos', () => {
  for (let g = 1; g < 5; g++) assert.ok(gearRatio(g) > gearRatio(g + 1));
  assert.equal(new Set(GEARS.map(([a, b]) => a + b)).size, 1);
});

test('moto: velocidade depende da marcha; neutro não anda', () => {
  const at = (gear) => run(moto, { ...moto.initialState(), running: true, targetRpm: 8000, gear }, 20).speed;
  assert.equal(at(0), 0);
  assert.ok(at(1) > 20 && at(1) < at(3) && at(3) < at(5) && at(5) < 130, `${at(5)}`);
});

test('turboélice: planetários montáveis e redução de 15:1', () => {
  for (const s of [STAGE1, STAGE2]) {
    assert.equal(s.ring, s.sun + 2 * s.planet, 'raios');
    assert.equal((s.sun + s.ring) % s.count, 0, 'planetas igualmente espaçados');
    const rc = ((s.sun + s.planet) * s.mod) / 2;
    assert.ok(2 * rc * Math.sin(Math.PI / s.count) > (s.planet + 2) * s.mod, 'planetas não se tocam');
  }
  assert.equal(REDUCTION, 15);
});

test('turboélice: partida acende, governador segura a hélice e potência aumenta o passo', () => {
  let s = run(turbo, { ...turbo.initialState(), running: true }, 0.5);
  assert.equal(s.lit, false, 'não acende antes da rotação mínima');
  assert.equal(s.rpm, 0, 'hélice parada enquanto só o starter gira');
  s = run(turbo, s, 30);
  assert.ok(s.lit && Math.abs(s.ng - 52) < 1);
  const mid = run(turbo, { ...s, targetRpm: 85 }, 25);
  const max = run(turbo, { ...s, targetRpm: 101 }, 25);
  assert.ok(Math.abs(mid.rpm - max.rpm) < 5, 'rotação constante');
  assert.ok(max.beta > mid.beta + 5 && max.torque > mid.torque);
  assert.ok(Math.abs(max.p3 - 7) < 0.4 && max.itt < 800);
  const off = run(turbo, { ...max, running: false, targetRpm: 52 }, 60);
  assert.ok(off.rpm === 0 && off.beta > 80, 'apagado: para e embandeira');
});
