import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEO, displacementCc } from '../src/engines/ap/data/specs.js';
import { sliderCrank, valveLift, cycleAngle, strokeOf, liftAtCycle, FIRING_OFFSET } from '../src/engines/ap/kinematics.js';

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('cilindrada de 81 x 77,4 mm', () => near(displacementCc(), 1595.5, 1));

test('curso do pino = 77,4 mm e biela com comprimento constante', () => {
  let min = Infinity;
  let max = -Infinity;
  for (let theta = 0; theta < 720; theta += 0.5) {
    for (let cyl = 0; cyl < 4; cyl++) {
      const k = sliderCrank(theta, cyl);
      near(Math.hypot(k.crankPin.x, k.pinY - k.crankPin.y), GEO.rodLength);
      min = Math.min(min, k.pinY);
      max = Math.max(max, k.pinY);
    }
  }
  near(max - min, GEO.stroke, 1e-3);
  near(max + GEO.compressionHeight, GEO.deckHeight, 1e-6);
});

test('pistões 1-4 e 2-3 andam juntos, em oposição entre os pares', () => {
  for (let theta = 0; theta < 720; theta += 7) {
    near(sliderCrank(theta, 0).pinY, sliderCrank(theta, 3).pinY);
    near(sliderCrank(theta, 1).pinY, sliderCrank(theta, 2).pinY);
  }
  near(sliderCrank(0, 0).pinY - sliderCrank(0, 1).pinY, GEO.stroke);
});

test('ordem de ignição 1-3-4-2', () => {
  const order = [0, 180, 360, 540].map((theta) => [0, 1, 2, 3].find((c) => cycleAngle(theta, c) === 0) + 1);
  assert.deepEqual(order, [1, 3, 4, 2]);
});

test('cada instante tem um cilindro em cada tempo', () => {
  for (let theta = 5; theta < 720; theta += 30) {
    assert.equal(new Set([0, 1, 2, 3].map((c) => strokeOf(theta, c).key)).size, 4);
  }
});

test('válvulas fechadas no PMS de combustão e abertas nos tempos corretos', () => {
  assert.equal(liftAtCycle(0, 'in'), 0);
  assert.equal(liftAtCycle(0, 'ex'), 0);
  assert.ok(liftAtCycle(270, 'ex') > 9);
  assert.ok(liftAtCycle(460, 'in') > 9);
  assert.ok(liftAtCycle(360, 'in') > 0 && liftAtCycle(360, 'ex') > 0, 'cruzamento');
});

test('nenhuma válvula toca o pistão em todo o ciclo', () => {
  const FACE = 232; // face da válvula fechada (components/layout.js)
  for (let theta = 0; theta < 720; theta += 0.25) {
    for (let cyl = 0; cyl < 4; cyl++) {
      const crown = sliderCrank(theta, cyl).pinY + GEO.compressionHeight;
      for (const kind of ['in', 'ex']) {
        assert.ok(FACE - valveLift(theta, cyl, kind) > crown, `interferência cil ${cyl + 1} ${kind} em ${theta}°`);
      }
    }
  }
  assert.equal(new Set(FIRING_OFFSET).size, 4);
});
