// Definição do motor de moto 160 cc.
import { COMPONENTS, STAGES, SYSTEMS } from './components.js';
import { SPECS, ORIGIN, GEO, KIN } from './specs.js';
import { BUILDERS } from './builders.js';
import { VIEWS, STROKE_TEXT, SIMPLIFICATIONS } from './content.js';
import { flowDefs } from './flows.js';
import * as model from './model.js';

export default {
  id: 'moto',
  name: 'Motor de moto 160 cc',
  scale: 0.018,
  components: COMPONENTS, stages: STAGES, systems: SYSTEMS, origins: ORIGIN, builders: BUILDERS, views: VIEWS,
  simplifications: SIMPLIFICATIONS,
  stageNote: 'Na oficina, separar virabrequim e biela exige prensa; aqui eles saem juntos.',
  specs: SPECS,
  hot: { 'exhaust-pipe': 1, muffler: 0.45, 'valve-ex': 0.8, head: 0.35, cylinder: 0.18, lambda: 0.5 },
  heatLevel: (s) => Math.min(1, Math.max(0, (s.headTemp - 25) / 170)),
  liftFirst: new Set(['piston', 'rings', 'pin']),
  clip: { axis: 'z', min: -115, max: 110, extra: ['head-gasket'] },
  camera: {
    home: [-1.3, 0.9, 0], distance: 17, gridY: -3.2,
    labels: { front: 'Lado embreagem', back: 'Lado magneto', right: 'Frente', left: 'Traseira' },
  },
  timeScale: { def: 0.03, min: 0.003, max: 0.12, step: 0.003 },
  controls: { lever: 'RPM', nudge: 500, crank: 'Virabrequim', crankMax: 719 },
  choice: { key: 'gear', label: 'Marcha', def: 0, options: [[0, 'Neutro'], [1, '1ª'], [2, '2ª'], [3, '3ª'], [4, '4ª'], [5, '5ª']] },
  tuning: [
    ['idleRpm', 1000, 1800, 50, 'Marcha lenta (rpm)'],
    ['redlineRpm', 7000, 10000, 100, 'Limite (rpm)'],
    ['ambient', -5, 45, 1, 'Ar ambiente (°C)'],
    ['wind', 0, 2, 0.1, 'Vento nas aletas'],
    ['wheel', 1.6, 2.1, 0.05, 'Circunf. do pneu (m)'],
  ],
  gauges: [
    ['rpm', 'Rotação', 'rpm', 10000, (s) => s.rpm, 0],
    ['gear', 'Marcha', '(0 = N)', 5, (s) => s.gear, 0],
    ['speed', 'Velocidade', 'km/h', 130, (s) => s.speed, 0],
    ['headTemp', 'Temp. cabeçote', '°C', 220, (s) => s.headTemp, 0],
    ['oilTemp', 'Temp. óleo', '°C', 150, (s) => s.oilTemp, 0],
    ['oilPressure', 'Pressão óleo', 'bar', 5, (s) => s.oilPressure, 1],
  ],
  model,
  operation: { kin: KIN, text: STROKE_TEXT, note: 'Um só cilindro: uma combustão a cada duas voltas.' },
  motorFlows: ['air', 'exhaust'],
  flowDefs, flowSpeed: 150,
  rotorRate: () => 0,
  gas: { cylZ: [0], radius: 28, compressionHeight: GEO.compressionHeight, faceY: 172, spark: [0, 171], kin: KIN, maxStage: 1, hiddenIn: ['lubrication', 'gearbox', 'cooling', 'ignition'] },
};
