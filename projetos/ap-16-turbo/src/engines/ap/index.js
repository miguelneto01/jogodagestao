// Definição do motor VW AP 1.6 turbo.
import { COMPONENTS, STAGES, SYSTEMS, CYL_Z } from './data/components.js';
import { SPEC_SHEET, ORIGIN, PREP_NOTES, SOURCES, REFERENCE_CONFIG, GEO } from './data/specs.js';
import { BUILDERS } from './components/index.js';
import { HEAD_FACE_Y } from './components/layout.js';
import { VIEWS, STROKE_TEXT, SIMPLIFICATIONS } from './content.js';
import { KIN } from './kinematics.js';
import { flowDefinitions } from './flows.js';
import * as model from './model.js';

export default {
  id: 'ap',
  name: 'VW AP 1.6 Turbo',
  scale: 0.01, // 1 unidade de cena = 100 mm
  components: COMPONENTS,
  stages: STAGES,
  systems: SYSTEMS,
  origins: ORIGIN,
  builders: BUILDERS,
  views: VIEWS,
  simplifications: SIMPLIFICATIONS,
  stageNote: 'A distribuição vem antes do cabeçote porque a correia precisa sair primeiro.',
  specs: {
    reference: REFERENCE_CONFIG,
    disclaimer: 'A cinemática biela-manivela e o sincronismo são calculados; formas e posições externas são aproximadas.',
    sheet: SPEC_SHEET,
    notesTitle: 'Original × preparação',
    notes: Object.entries(PREP_NOTES).map(([k, v]) => [ORIGIN[k], v.join(' ')]),
    truth: [
      ['Calculado', 'Posição de pistões e bielas, ordem de ignição, fase de comando 2:1.'],
      ['Estimado', 'Formas externas, posições de periféricos, galerias e diagrama de comando.'],
      ['Didático', 'Fluxos, gases, temperaturas, pressões e rotação do turbo.'],
    ],
    sources: SOURCES,
  },
  hot: { 'exhaust-manifold': 1, 'turbine-housing': 1, downpipe: 0.6, 'turbine-wheel': 0.8, wastegate: 0.8, head: 0.12 },
  heatLevel: (s) => 0.25 + 0.75 * Math.min(1, s.rpm / 4000 + Math.max(0, s.boost)),
  liftFirst: new Set(['piston', 'rings', 'pin', 'rod']),
  clip: { axis: 'x', min: -85, max: 90, extra: ['timing-cover', 'head-gasket', 'water-jacket'] },
  camera: { home: [0.4, 1.3, 0.2], distance: 17.5, gridY: -4.4 },
  timeScale: { def: 0.05, min: 0.005, max: 0.2, step: 0.005 },
  controls: { lever: 'RPM', nudge: 500, crank: 'Virabrequim', crankMax: 719 },
  setpoint: { key: 'boostTarget', label: 'Pressão alvo', min: 0.3, max: 1, step: 0.05, format: (v) => `${v.toFixed(2)} bar` },
  tuning: [
    ['idleRpm', 700, 1200, 50, 'Marcha lenta (rpm)'],
    ['redlineRpm', 5000, 7000, 100, 'Limite (rpm)'],
    ['ambient', -5, 45, 1, 'Ar ambiente (°C)'],
    ['compressorEff', 0.55, 0.78, 0.01, 'Efic. compressor'],
    ['intercoolerEff', 0, 0.9, 0.05, 'Efic. intercooler'],
    ['thermostatOpen', 70, 92, 1, 'Termostato (°C)'],
  ],
  gauges: [
    ['rpm', 'Rotação', 'rpm', 7000, (s) => s.rpm, 0],
    ['boost', 'Pressão turbo', 'bar', 1.2, (s) => s.boost, 2],
    ['coolantTemp', 'Temp. motor', '°C', 130, (s) => s.coolantTemp, 0],
    ['intakeTemp', 'Temp. admissão', '°C', 120, (s) => s.intakeTemp, 0],
    ['oilPressure', 'Pressão óleo', 'bar', 6, (s) => s.oilPressure, 1],
    ['oilTemp', 'Temp. óleo', '°C', 150, (s) => s.oilTemp, 0],
    ['turboRpm', 'Turbina', 'mil rpm', 170, (s) => s.turboRpm / 1000, 0],
  ],
  model,
  operation: { kin: KIN, text: STROKE_TEXT, note: 'Ordem 1-3-4-2.' },
  motorFlows: ['boost', 'air', 'exhaust'],
  flowDefs: flowDefinitions,
  flowSpeed: 180,
  // rotação visual do turbo reduzida (a real causaria efeito estroboscópico)
  rotorRate: (s) => (s.turboRpm / 150000) * 14,
  gas: {
    cylZ: CYL_Z, radius: 39, compressionHeight: GEO.compressionHeight, faceY: HEAD_FACE_Y, spark: [-27, HEAD_FACE_Y - 3], kin: KIN,
    maxStage: 4, hiddenIn: ['lubrication', 'cooling', 'ignition'],
  },
};
