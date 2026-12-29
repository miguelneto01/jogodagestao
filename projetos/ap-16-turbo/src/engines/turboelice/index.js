// Definição do turboélice de turbina livre (classe PT6A).
import { COMPONENTS, STAGES, SYSTEMS } from './components.js';
import { SPECS, ORIGIN, NG_100, DEG } from './specs.js';
import { BUILDERS } from './builders.js';
import { VIEWS, SIMPLIFICATIONS } from './content.js';
import { flowDefs, Flame } from './flows.js';
import * as model from './model.js';

const SLOW = 0.006; // câmera lenta padrão (1:167): a turbina ainda é legível

export default {
  id: 'turboelice',
  name: 'Turboélice de avião',
  scale: 0.0075,
  components: COMPONENTS, stages: STAGES, systems: SYSTEMS, origins: ORIGIN, builders: BUILDERS, views: VIEWS,
  simplifications: SIMPLIFICATIONS,
  stageNote: 'Na manutenção real, a “inspeção de seção quente” separa o motor nessa mesma união, sem tirar o compressor.',
  specs: SPECS,
  hot: { liner: 1, 'exit-duct': 1, 'ct-vane': 1, 'ct-disk': 0.9, 'power-vanes': 0.7, 'power-disk-1': 0.7, 'power-disk-2': 0.55, 'exhaust-case': 0.4, 'exhaust-r': 0.35, 'exhaust-l': 0.35 },
  heatLevel: (s) => Math.min(1, Math.max(0, (s.itt - 100) / 650)),
  liftFirst: new Set(),
  clip: { axis: 'x', min: -240, max: 240, extra: ['diffuser', 'stators', 'ring-gear-1', 'ring-gear-2', 'ct-vane', 'power-vanes', 'fuel-nozzles'] },
  camera: { home: [0, -0.2, 1.1], distance: 24, gridY: -6.6, labels: { right: 'Perfil direito', left: 'Perfil esquerdo', front: 'Hélice', back: 'Entrada de ar' } },
  timeScale: { def: SLOW, min: 0.001, max: 0.05, step: 0.001 },
  controls: { lever: 'Potência', nudge: 7, crank: 'Hélice', crankMax: 359 },
  setpoint: { key: 'npTarget', label: 'Rotação da hélice', min: 1600, max: 1900, step: 25, format: (v) => `${v} rpm` },
  tuning: [
    ['ambient', -30, 45, 1, 'Ar externo (°C)'],
    ['pressureRatio', 5, 10, 0.5, 'Razão de pressão'],
    ['compressorEff', 0.65, 0.88, 0.01, 'Efic. compressor'],
  ],
  gauges: [
    ['torque', 'Torque', '%', 110, (s) => s.torque, 0],
    ['rpm', 'Hélice (Np)', 'rpm', 2000, (s) => s.rpm, 0],
    ['itt', 'Temp. ITT', '°C', 850, (s) => s.itt, 0],
    ['ng', 'Gerador (Ng)', '%', 104, (s) => s.ng, 1],
    ['beta', 'Ângulo das pás', '°', 90, (s) => s.beta, 0],
    ['oilPressure', 'Pressão óleo', 'bar', 8, (s) => s.oilPressure, 1],
    ['oilTemp', 'Temp. óleo', '°C', 110, (s) => s.oilTemp, 0],
  ],
  model,
  operation: null,
  motorFlows: ['air', 'exhaust'],
  flowDefs, flowSpeed: 330,
  rotorRate: (s) => (s.ng / 100) * NG_100 * 6 * DEG * SLOW,
  createEffects: (root) => new Flame(root),
};
