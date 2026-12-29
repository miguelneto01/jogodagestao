// Cinemática biela-manivela e sincronismo de válvulas, para qualquer motor 4 tempos.
// Funções puras, mm e graus. theta = 0 é o PMS de combustão do cilindro 1.
export const DEG = Math.PI / 180;
export const mod = (a, n) => ((a % n) + n) % n;

export const STROKES = [
  { key: 'expansion', name: 'Combustão e expansão', color: 0xff5a1f },
  { key: 'exhaust', name: 'Escape', color: 0xff9a3c },
  { key: 'intake', name: 'Admissão', color: 0x2f8cff },
  { key: 'compression', name: 'Compressão', color: 0x8a5cff },
];

export function createFourStroke(geo) {
  const interval = 720 / geo.firingOrder.length;
  // PMS de combustão de cada cilindro (índice 0..n-1) pela ordem de ignição
  const FIRING_OFFSET = geo.firingOrder.map((_, cyl) => geo.firingOrder.indexOf(cyl + 1) * interval);

  /** Ângulo dentro do ciclo de 720° do cilindro; 0 = PMS de combustão. */
  const cycleAngle = (theta, cyl) => mod(theta - FIRING_OFFSET[cyl], 720);
  const strokeOf = (theta, cyl) => STROKES[Math.floor(cycleAngle(theta, cyl) / 180)];

  /** Posição do moente e do pino (plano XY, eixo do virabrequim na origem). */
  function sliderCrank(theta, cyl) {
    const phi = (theta - FIRING_OFFSET[cyl]) * DEG;
    const r = geo.crankRadius;
    const l = geo.rodLength;
    const sin = Math.sin(phi);
    return {
      crankPin: { x: r * sin, y: r * Math.cos(phi) },
      pinY: r * Math.cos(phi) + Math.sqrt(l * l - r * r * sin * sin),
      rodAngle: Math.asin((r * sin) / l), // rotação Z da biela a partir da vertical
    };
  }

  // janelas de abertura no ciclo do cilindro (graus de virabrequim)
  const VALVE_WINDOW = {
    ex: { open: 180 - geo.evo, close: 360 + geo.evc },
    in: { open: 360 - geo.ivo, close: 540 + geo.ivc },
  };

  /** Levante (mm) em função do ângulo de ciclo. Perfil senoidal simplificado. */
  function liftAtCycle(angle, kind) {
    const { open, close } = VALVE_WINDOW[kind];
    if (angle <= open || angle >= close) return 0;
    return geo.valveLift * Math.sin((Math.PI * (angle - open)) / (close - open)) ** 2;
  }
  const valveLift = (theta, cyl, kind) => liftAtCycle(cycleAngle(theta, cyl), kind);

  return { FIRING_OFFSET, cycleAngle, strokeOf, sliderCrank, VALVE_WINDOW, liftAtCycle, valveLift };
}
