// Modelo DIDÁTICO do turboélice: curvas plausíveis com atraso. Valores SIMULADOS.
// `rpm` é a rotação da hélice (Np); `ng` é a do gerador de gases em %.
import { NP_MAX } from './specs.js';

export const DEFAULT_CONFIG = {
  idleRpm: 52, redlineRpm: 101, // faixa da alavanca de potência, em % de Ng
  npTarget: NP_MAX, ambient: 15, pressureRatio: 7, compressorEff: 0.78,
};

export const initialState = (cfg = DEFAULT_CONFIG) => ({
  running: false, lit: false, targetRpm: cfg.idleRpm, throttle: 0,
  ng: 0, rpm: 0, itt: cfg.ambient, p3: 1, t3: cfg.ambient, power: 0, torque: 0, beta: 84,
  oilPressure: 0, oilTemp: cfg.ambient,
});

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const approach = (cur, target, dt, tau) => cur + (target - cur) * (1 - Math.exp(-dt / tau));

export function step(s, dt, cfg = DEFAULT_CONFIG) {
  const n = { ...s };
  // partida: o starter gira o gerador; a chama só acende com rotação suficiente
  if (!s.running) n.lit = false;
  else if (s.ng > 13) n.lit = true;
  const lever = clamp(Math.max(s.targetRpm, cfg.idleRpm + s.throttle * (cfg.redlineRpm - cfg.idleRpm)), cfg.idleRpm, cfg.redlineRpm);
  const ngGoal = !s.running ? 0 : n.lit ? lever : 20;
  n.ng = approach(s.ng, ngGoal, dt, !s.running ? 3.5 : n.lit ? (s.ng < 50 ? 2.6 : 1.6) : 2.2);
  if (!s.running && n.ng < 0.2) n.ng = 0;

  const x = clamp((n.ng - 45) / 56, 0, 1);
  const powerGoal = n.lit ? 100 * x ** 1.8 : 0;
  n.power = approach(s.power, powerGoal, dt, 0.5);

  // hélice: abaixo do governo a rotação cresce com o gás; acima, o governador segura
  const npFree = n.lit && n.ng > 30 ? 700 + 1800 * x ** 0.8 : 0;
  n.rpm = approach(s.rpm, Math.min(npFree, cfg.npTarget), dt, n.lit ? 1.4 : 3);
  if (!n.lit && n.rpm < 5) n.rpm = 0;
  // sem pressão de óleo a hélice vai para bandeira (~84°)
  const betaGoal = n.oilPressure > 2 ? 14 + 26 * (n.power / 100) * (NP_MAX / cfg.npTarget) : 84;
  n.beta = approach(s.beta, betaGoal, dt, 1.1);
  n.torque = clamp(n.power * (NP_MAX / Math.max(n.rpm, 600)), 0, 110);

  const ittGoal = !n.lit ? cfg.ambient + n.ng * 2 : n.ng < 48 ? 800 : 500 + 260 * x ** 1.6 + (cfg.ambient - 15) * 2;
  n.itt = approach(s.itt, ittGoal, dt, n.lit ? 0.9 : 5);
  n.p3 = 1 + (cfg.pressureRatio - 1) * (n.ng / 100) ** 3;
  n.t3 = (cfg.ambient + 273.15) * (1 + (n.p3 ** 0.2857 - 1) / cfg.compressorEff) - 273.15;

  n.oilPressure = approach(s.oilPressure, clamp((n.ng / 72) * 6.2, 0, 6.5), dt, 0.6);
  n.oilTemp = approach(s.oilTemp, n.ng > 10 ? 55 + 25 * x : cfg.ambient, dt, 25);
  return n;
}
