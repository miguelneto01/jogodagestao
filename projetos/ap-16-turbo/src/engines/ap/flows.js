// Caminhos dos fluxos do AP 1.6 turbo.
import { PATHS, TURBO, exhaustRunner, intakeRunner, port, valveZ, CYL_Z } from './components/layout.js';
import { valveLift } from './kinematics.js';

const rev = (a) => [...a].reverse();

function spiral(z, r0, r1, a0, sweep, n = 14) {
  return [...Array(n + 1)].map((_, i) => {
    const t = i / n;
    const a = a0 + sweep * t;
    const r = r0 + (r1 - r0) * t;
    return [TURBO.x + Math.cos(a) * r, TURBO.y + Math.sin(a) * r, z];
  });
}

export function flowDefinitions() {
  const defs = [];
  const add = (type, path, opts = {}) => defs.push({ type, path, count: 14, size: 5.5, speed: 1, ...opts });
  const running = (s) => s.rpm > 100;
  const flowSpeed = (s) => 0.5 + s.rpm / 2500;

  // ar: filtro → compressor → intercooler → plenum
  add('air', [[298, 219, 352], ...rev(PATHS.intakeDuct), [232, 150, 66]], { need: 2, on: running, rate: flowSpeed, count: 22 });
  add('boost', [...spiral(TURBO.compressorZ, 30, 58, Math.PI - Math.PI * 1.9, Math.PI * 1.9), ...PATHS.chargeHot.slice(1)],
    { need: 2, on: running, rate: flowSpeed, count: 36 });
  add('boost', [[218, 90, 440], [-218, 90, 440]], { need: 2, on: running, rate: flowSpeed, count: 14 });
  add('boost', [...PATHS.chargeCold, ...PATHS.plenum.slice(1)], { need: 2, on: running, rate: flowSpeed, count: 46 });

  for (let cyl = 0; cyl < 4; cyl++) {
    const zc = CYL_Z[cyl];
    const zi = valveZ(cyl, 'in');
    const ze = valveZ(cyl, 'ex');
    add('boost', [[235, 345, zi], ...intakeRunner(cyl).slice(1), ...rev(port(cyl, 'in')).slice(1), [0, 222, zi], [-10, 196, zc]], {
      need: 3, cyl, kind: 'in', count: 12, on: (s) => running(s) && valveLift(s.theta, cyl, 'in') > 0.6, rate: flowSpeed,
    });
    add('exhaust', [[10, 196, zc], [0, 226, ze], ...port(cyl, 'ex'), ...exhaustRunner(cyl).slice(1), ...PATHS.turbineFeed], {
      need: 3, cyl, kind: 'ex', count: 14, on: (s) => running(s) && valveLift(s.theta, cyl, 'ex') > 0.6, rate: flowSpeed,
    });
  }
  // gases na turbina (espiral para dentro) e saída até o escapamento
  add('exhaust', [...spiral(TURBO.turbineZ, 55, 24, Math.PI, Math.PI * 1.9), [232, 150, -76]], { need: 2, on: running, rate: flowSpeed, count: 20 });
  add('exhaust', [[232, 150, -76], ...PATHS.downpipe.slice(1), ...PATHS.exhaust.slice(1)], { need: 2, on: running, rate: flowSpeed, count: 34, size: 7 });

  // óleo
  const oil = { on: running, rate: (s) => 0.25 + s.oilPressure / 5, size: 4 };
  add('oil', [[10, -165, 80], [-10, -148, 30], [-45, -132, -35], [-62, -125, -60], [-90, 10, -110], [-100, 45, -120], [-72, 48, -110]], { ...oil, need: 6 });
  add('oil', [[-72, 48, -110], [-72, 48, 178]], { ...oil, need: 6 });
  add('oil', [[-72, 48, -110], [-72, 48, -178]], { ...oil, need: 6, count: 5 });
  for (const z of [176, 88, 0, -88, -176]) add('oil', [[-72, 48, z], [-48, 46, z], [-22, 24, z], [0, 0, z]], { ...oil, need: 6, count: 5 });
  add('oil', [[-72, 48, 150], [-74, 140, 160], [-70, 216, 160], [-55, 330, 176], [0, 350, 176], [0, 350, -176]], { ...oil, need: 5, count: 30 });
  add('oil', [[-72, 48, -150], [-20, 58, -160], [40, 62, -156], [84, 62, -150], ...PATHS.oilFeed.slice(1)], { ...oil, need: 2, count: 26 });
  add('oil', [...PATHS.oilDrain, [40, -160, 0]], { ...oil, need: 2, count: 16 });

  // arrefecimento
  const cool = { rate: (s) => 0.3 + s.rpm / 3500, size: 6, on: running };
  add('coolant', [[150, 30, 224], [135, 95, 195], [80, 110, 190], [55, 110, 150], [55, 120, -150], [50, 215, -170], [55, 290, -170], [20, 295, -175], [-60, 300, -170], [-90, 300, -165]], { ...cool, need: 6, count: 34 });
  add('coolant', [[55, 110, 150], [-55, 130, 100], [-55, 160, -120], [-55, 250, -160], [-90, 300, -165]], { ...cool, need: 6, count: 20 });
  const hot = (s) => running(s) && s.thermostat > 0.05;
  add('coolant', [...PATHS.hoseUpper, [-60, 302, 352]], { ...cool, need: 1, on: hot, count: 26 });
  add('coolant', [[-60, 300, 352], [-10, 190, 352], [30, 60, 352], [120, -30, 352]], { ...cool, need: 1, on: hot, count: 18 });
  add('coolant', [...PATHS.hoseLower, [150, 30, 224]], { ...cool, need: 1, on: hot, count: 16 });
  // circuito curto (bypass) com termostato fechado
  add('coolant', [[-90, 300, -165], [-105, 270, 40], [-60, 180, 190], [60, 120, 205], [135, 95, 195]], { ...cool, need: 1, on: (s) => running(s) && s.thermostat <= 0.05, count: 18 });

  // combustível
  const fuel = { on: running, rate: () => 1, size: 5, need: 1 };
  add('fuel', [...PATHS.fuelSupplyA, ...PATHS.fuelSupplyB, ...PATHS.fuelSupplyC, [135, 336, 150]], { ...fuel, count: 50 });
  add('fuel', PATHS.fuelReturn, { ...fuel, count: 24 });
  for (let cyl = 0; cyl < 4; cyl++) {
    const z = valveZ(cyl, 'in');
    add('fuel', [[136, 332, z], [112, 302, z], [86, 290, z]], {
      need: 3, cyl, count: 4, size: 3.5, rate: () => 2, on: (s) => running(s) && valveLift(s.theta, cyl, 'in') > 0.6,
    });
  }
  // alta tensão: bobina → distribuidor
  add('spark', [[-215, 342, -170], [-222, 345, -160], [-200, 310, -90], [-152, 252, -60]], { need: 1, on: running, rate: () => 2.4, count: 6, size: 4 });
  return defs;
}
