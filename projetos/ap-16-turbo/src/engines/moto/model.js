// Modelo DIDÁTICO do motor de moto: curvas plausíveis com atraso. Valores SIMULADOS.
import { PRIMARY_RATIO, gearRatio, FINAL } from './specs.js';

export const DEFAULT_CONFIG = {
  idleRpm: 1400, redlineRpm: 9000, ambient: 25,
  wind: 1, // fator de vento sobre as aletas
  wheel: 1.9, // m, circunferência do pneu traseiro (estimada)
};

export const initialState = (cfg = DEFAULT_CONFIG) => ({
  running: false, rpm: 0, targetRpm: cfg.idleRpm, throttle: 0, gear: 0,
  speed: 0, headTemp: cfg.ambient, oilTemp: cfg.ambient, oilPressure: 0,
});

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const approach = (cur, target, dt, tau) => cur + (target - cur) * (1 - Math.exp(-dt / tau));

/** Velocidade (km/h) com a embreagem acoplada. */
export function roadSpeed(rpm, gear, wheel) {
  if (!gear) return 0;
  return (rpm / PRIMARY_RATIO / gearRatio(gear) / (FINAL.rear / FINAL.front)) * wheel * 60 / 1000;
}

export function step(s, dt, cfg = DEFAULT_CONFIG) {
  const n = { ...s };
  const asked = cfg.idleRpm + s.throttle * (cfg.redlineRpm - cfg.idleRpm);
  const target = s.running ? clamp(Math.max(s.targetRpm, asked), cfg.idleRpm, cfg.redlineRpm) : 0;
  // marcha mais alta = mais inércia vista pelo motor
  n.rpm = approach(s.rpm, target, dt, s.running ? 0.35 + s.gear * 0.25 : 0.3);
  if (!s.running && n.rpm < 5) n.rpm = 0;
  n.speed = approach(s.speed, roadSpeed(n.rpm, s.gear, cfg.wheel), dt, s.gear ? 0.15 : 1.5);

  const load = clamp((n.rpm - cfg.idleRpm) / (cfg.redlineRpm - cfg.idleRpm), 0, 1);
  const cooling = cfg.wind * (0.4 + n.speed / 80);
  const headGoal = n.rpm > 300 ? cfg.ambient + (95 + 110 * load) / (0.75 + 0.35 * cooling) : cfg.ambient;
  n.headTemp = approach(s.headTemp, headGoal, dt, n.rpm > 300 ? 25 : 70);
  n.oilTemp = approach(s.oilTemp, cfg.ambient + (n.headTemp - cfg.ambient) * 0.65, dt, 45);
  const oilGoal = n.rpm < 100 ? 0 : clamp((0.3 + n.rpm / 2600) * (1 + clamp((90 - n.oilTemp) / 130, 0, 0.6)), 0, 4);
  n.oilPressure = approach(s.oilPressure, oilGoal, dt, 0.25);
  return n;
}
