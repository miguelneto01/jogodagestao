// Modelo DIDÁTICO de parâmetros do motor. Não é dinâmica de fluidos nem termodinâmica
// de combustão: são curvas plausíveis com atraso de 1ª ordem. Valores SIMULADOS.

export const DEFAULT_CONFIG = {
  idleRpm: 900,
  redlineRpm: 6500,
  boostTarget: 0.7, // bar (mola da wastegate simulada)
  ambient: 25, // °C
  compressorEff: 0.70,
  intercoolerEff: 0.70,
  thermostatOpen: 80, // °C
};

export const initialState = (cfg = DEFAULT_CONFIG) => ({
  running: false,
  rpm: 0,
  targetRpm: cfg.idleRpm,
  throttle: 0,
  boost: 0, // bar relativo (negativo = vácuo)
  turboRpm: 0,
  coolantTemp: cfg.ambient,
  intakeTemp: cfg.ambient,
  compressorOutTemp: cfg.ambient,
  oilTemp: cfg.ambient,
  oilPressure: 0,
  wastegate: 0, // 0..1
  blowOff: 0, // 0..1
  thermostat: 0, // 0..1
});

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const approach = (cur, target, dt, tau) => cur + (target - cur) * (1 - Math.exp(-dt / tau));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Temperatura de saída do compressor (compressão adiabática com eficiência). */
export function compressorOutletTemp(ambientC, boostBar, eff) {
  const t1 = ambientC + 273.15;
  const pr = 1 + Math.max(0, boostBar);
  return t1 * (1 + (pr ** 0.2857 - 1) / eff) - 273.15;
}

export function step(s, dt, cfg = DEFAULT_CONFIG) {
  const n = { ...s };
  const free = cfg.idleRpm + s.throttle * (cfg.redlineRpm - cfg.idleRpm);
  // alvo = maior entre o regime ajustado nos botões e o pedido pelo acelerador
  const target = s.running ? clamp(Math.max(s.targetRpm, free), cfg.idleRpm, cfg.redlineRpm) : 0;
  n.rpm = approach(s.rpm, target, dt, s.running ? 0.6 : 0.45);
  if (!s.running && n.rpm < 5) n.rpm = 0;

  // carga: acelerador ou regime imposto pelos botões (como se houvesse carga)
  const rpmLoad = clamp((s.targetRpm - cfg.idleRpm) / (cfg.redlineRpm - cfg.idleRpm), 0, 1);
  const load = s.running ? Math.max(s.throttle, rpmLoad * 0.8) : 0;
  const spool = smooth(1600, 3600, n.rpm) * smooth(0.15, 0.8, load);
  const vacuum = n.rpm > 300 ? -0.6 * (1 - smooth(0, 0.35, load)) : 0;
  const boostGoal = spool > 0.02 ? cfg.boostTarget * spool : vacuum;
  n.boost = approach(s.boost, boostGoal, dt, boostGoal > s.boost ? 0.9 : 0.25);

  // válvula de alívio: acelerador fechado de repente com pressão na linha
  const lifted = s.boost > 0.2 && load < 0.1;
  n.blowOff = lifted ? 1 : approach(s.blowOff, 0, dt, 0.3);
  if (lifted) n.boost = approach(s.boost, vacuum, dt, 0.08);

  n.wastegate = approach(s.wastegate, smooth(cfg.boostTarget * 0.8, cfg.boostTarget * 0.99, n.boost), dt, 0.15);

  const turboGoal = n.rpm < 300 ? 0 : 12000 + n.rpm * 4 + 120000 * Math.sqrt(Math.max(0, n.boost));
  n.turboRpm = approach(s.turboRpm, turboGoal, dt, turboGoal > s.turboRpm ? 0.8 : 2.2);

  n.compressorOutTemp = compressorOutletTemp(cfg.ambient, n.boost, cfg.compressorEff);
  const afterIc = n.compressorOutTemp - cfg.intercoolerEff * (n.compressorOutTemp - cfg.ambient);
  n.intakeTemp = approach(s.intakeTemp, afterIc, dt, 2.5);

  n.thermostat = smooth(cfg.thermostatOpen - 2, cfg.thermostatOpen + 6, s.coolantTemp);
  const coolantGoal = n.rpm > 300 ? 89 + 9 * load : cfg.ambient;
  n.coolantTemp = approach(s.coolantTemp, coolantGoal, dt, n.rpm > 300 ? 28 : 90);
  const oilGoal = n.rpm > 300 ? 90 + 25 * load : cfg.ambient;
  n.oilTemp = approach(s.oilTemp, oilGoal, dt, n.rpm > 300 ? 45 : 120);

  // óleo frio é mais viscoso: mais pressão; a válvula de alívio limita em 5 bar
  const viscosity = 1 + clamp((90 - n.oilTemp) / 90, 0, 1) * 0.8;
  const oilGoalP = n.rpm < 100 ? 0 : clamp((0.8 + n.rpm / 1100) * viscosity, 0, 5);
  n.oilPressure = approach(s.oilPressure, oilGoalP, dt, 0.25);
  return n;
}
