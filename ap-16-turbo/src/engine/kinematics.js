// Cinemática biela-manivela e sincronismo de válvulas. Funções puras, mm e graus.
// theta = ângulo do virabrequim; theta = 0 é o PMS de combustão do cilindro 1.
import { GEO } from '../data/specs.js';

export const DEG = Math.PI / 180;
export const mod = (a, n) => ((a % n) + n) % n;

// PMS de combustão de cada cilindro (índice 0..3) pela ordem 1-3-4-2.
export const FIRING_OFFSET = [0, 1, 2, 3].map(
  (cyl) => GEO.firingOrder.indexOf(cyl + 1) * 180,
);

/** Ângulo dentro do ciclo de 720° do cilindro; 0 = PMS de combustão. */
export const cycleAngle = (theta, cyl) => mod(theta - FIRING_OFFSET[cyl], 720);

export const STROKES = [
  { key: 'expansion', name: 'Combustão e expansão', color: 0xff5a1f },
  { key: 'exhaust', name: 'Escape', color: 0xff9a3c },
  { key: 'intake', name: 'Admissão', color: 0x2f8cff },
  { key: 'compression', name: 'Compressão', color: 0x8a5cff },
];

export const strokeOf = (theta, cyl) => STROKES[Math.floor(cycleAngle(theta, cyl) / 180)];

/** Posição do moente e do pino para um cilindro (plano XY, eixo do virabrequim na origem). */
export function sliderCrank(theta, cyl) {
  const phi = (theta - FIRING_OFFSET[cyl]) * DEG; // 1-4 e 2-3 ficam a 180°
  const r = GEO.crankRadius;
  const l = GEO.rodLength;
  const sin = Math.sin(phi);
  const crankPin = { x: r * sin, y: r * Math.cos(phi) };
  const pinY = r * Math.cos(phi) + Math.sqrt(l * l - r * r * sin * sin);
  const rodAngle = Math.asin((r * sin) / l); // rotação Z da biela a partir da vertical
  return { crankPin, pinY, rodAngle };
}

// Janelas de abertura no ciclo do cilindro (graus de virabrequim).
export const VALVE_WINDOW = {
  ex: { open: 180 - GEO.evo, close: 360 + GEO.evc },
  in: { open: 360 - GEO.ivo, close: 540 + GEO.ivc },
};

/** Levante (mm) em função do ângulo de ciclo. Perfil senoidal simplificado. */
export function liftAtCycle(angle, kind) {
  const { open, close } = VALVE_WINDOW[kind];
  if (angle <= open || angle >= close) return 0;
  return GEO.valveLift * Math.sin((Math.PI * (angle - open)) / (close - open)) ** 2;
}

export const valveLift = (theta, cyl, kind) => liftAtCycle(cycleAngle(theta, cyl), kind);

/** theta do virabrequim em que a válvula atinge o levante máximo. */
export function peakTheta(cyl, kind) {
  const { open, close } = VALVE_WINDOW[kind];
  return mod((open + close) / 2 + FIRING_OFFSET[cyl], 720);
}
