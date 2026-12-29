// Caminhos dos fluxos do motor de moto.
import { KIN } from './specs.js';
import { PATHS, MAIN, COUNTER, GEAR_Z, CAM, DRIVE_Z, PUMP } from './builders.js';

const rev = (a) => [...a].reverse();
export function flowDefs() {
  const defs = [];
  const add = (type, path, opts = {}) => defs.push({ type, path, count: 14, size: 3.6, need: 1, on: (s) => s.rpm > 100, rate: (s) => 0.5 + s.rpm / 3500, ...opts });
  const lift = (kind) => (s) => s.rpm > 100 && KIN.valveLift(s.theta, 0, kind) > 0.4;
  add('air', [[-345, 232, 0], [-280, 232, 0], ...rev(PATHS.duct), ...rev(PATHS.intake)], { count: 26 });
  add('air', [[-74, 206, 0], [-34, 192, 0], [-18, 172, 0], [-10, 140, 0]], { count: 9, need: 2, on: lift('in') });
  add('exhaust', [[8, 140, 0], [16, 172, 0], [36, 184, 0], [74, 180, 0]], { count: 9, need: 2, on: lift('ex') });
  add('exhaust', [...PATHS.exhaust, PATHS.muffler[1], [-520, -30, 100]], { count: 44 });
  add('fuel', [[-72, 282, 10], [-84, 262, 0], [-98, 214, 0], [-60, 202, 0], [-24, 184, 0]], { count: 10, size: 2.6, on: lift('in') });
  add('spark', [[-60, 318, 34], [-10, 300, 80], [0, 230, 92], [0, 186, 44], [0, 174, 16]], { count: 6, size: 3, rate: () => 2 });
  const oil = { size: 2.8, rate: (s) => 0.3 + s.oilPressure / 4 };
  add('oil', [[-46, -76, 0], [-46, -68, 26], [-20, -62, 50], [PUMP.x, PUMP.y, 76]], { ...oil, need: 4, count: 10 });
  add('oil', [[PUMP.x, PUMP.y, 76], [10, -8, 92], [0, 0, 84], [0, 0, 30], [0, 0, 0]], { ...oil, need: 4, count: 12 });
  add('oil', [[PUMP.x, PUMP.y, 76], [50, 0, 42], [42, 60, 34], [39, 150, 32], [39, 215, 30], [CAM.x, CAM.y, 27], [CAM.x, CAM.y, -40]], { ...oil, need: 2, count: 24 });
  add('oil', [[CAM.x, CAM.y, -40], [0, 200, -54], [0, 90, -54], [-10, -30, -46], [-40, -66, -20]], { ...oil, need: 2, count: 18 });
  // vento sobre as aletas, dos dois lados
  for (const y of [82, 116, 150, 184]) {
    for (const z of [-1, 1]) add('wind', [[240, y, z * 30], [100, y, z * 46], [40, y, z * 78 - 6], [-40, y, z * 78 - 6], [-110, y, z * 50], [-240, y, z * 40]], { need: 2, count: 12, size: 3.2, rate: (s) => 0.5 + s.speed / 40 });
  }
  // caminho da força: muda com a marcha
  const power = { size: 4.4, rate: (s) => 0.5 + s.rpm / 4000 };
  add('power', [[0, 31, 0], [0, 10, 24], [0, 0, 52], [-30, 7, 54], [MAIN.x, MAIN.y, 62]], { ...power, need: 4 });
  GEAR_Z.forEach((z, i) => add('power', [[MAIN.x, MAIN.y, 62], [MAIN.x, MAIN.y, z + 8], [MAIN.x, MAIN.y, z], [COUNTER.x, COUNTER.y, z], [COUNTER.x, COUNTER.y, z - 8], [COUNTER.x, COUNTER.y, DRIVE_Z]],
    { ...power, need: 4, count: 16, on: (s) => s.rpm > 100 && s.gear === i + 1 }));
  add('power', [[COUNTER.x, COUNTER.y + 30, DRIVE_Z], [-440, 87, DRIVE_Z]], { ...power, count: 16, on: (s) => s.rpm > 100 && s.gear > 0 });
  return defs;
}
