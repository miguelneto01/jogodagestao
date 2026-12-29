// Ficha do motor de moto e cotas de modelagem (mm).
import { createFourStroke } from '../../engine/fourStroke.js';

export { DEG } from '../../engine/fourStroke.js';

export const GEO = {
  bore: 57.3, stroke: 63, crankRadius: 31.5, rodLength: 100, compressionHeight: 27,
  deck: 158.5, // = r + l + altura de compressão
  firingOrder: [1], valveLift: 7, ivo: 10, ivc: 40, evo: 45, evc: 8,
};
export const KIN = createFourStroke(GEO);

export const VALVES = {
  in: { x: -14.5, side: -1, r: 13.5 },
  ex: { x: 14, side: 1, r: 11.5 },
  y: 171, tilt: 22, stem: 68,
};

export const PRIMARY = { crank: 20, clutch: 67 };
export const PRIMARY_RATIO = PRIMARY.clutch / PRIMARY.crank;
/** Dentes [eixo primário, eixo secundário] de cada marcha (estimados; soma constante). */
export const GEARS = [[11, 31], [15, 27], [18, 24], [20, 22], [22, 20]];
export const gearRatio = (g) => GEARS[g - 1][1] / GEARS[g - 1][0];
export const FINAL = { front: 15, rear: 43 };

export const ORIGIN = {
  motor: 'Motor',
  transmissao: 'Transmissão (integrada ao motor)',
  externo: 'Periférico da moto (ilustrativo)',
};

export const SPECS = {
  reference: 'Monocilíndrico 4 tempos de rua, ~160 cm³, comando no cabeçote (OHC), 2 válvulas, arrefecido a ar, ' +
    'injeção eletrônica e câmbio de 5 marchas. Usa como referência as cotas divulgadas da Honda CG 160; ' +
    'é um motor genérico dessa classe, não um modelo da Honda.',
  disclaimer: 'Biela-manivela, comando 2:1, primária e câmbio são calculados; as formas e os números de dentes são estimados.',
  sheet: [
    ['Arquitetura', '1 cilindro, 4 tempos, OHC, arrefecido a ar', 'doc'],
    ['Diâmetro × curso', '57,3 × 63,0 mm', 'doc'],
    ['Cilindrada', '162,7 cm³', 'doc'],
    ['Taxa de compressão', '9,5:1', 'doc'],
    ['Potência / torque (gasolina, 2025)', '14,4 cv a 8.000 rpm · 1,41 kgf·m a 6.750 rpm', 'doc'],
    ['Lubrificação', 'Forçada, bomba trocoidal, óleo comum a motor, embreagem e câmbio', 'doc'],
    ['Câmbio', '5 marchas', 'doc'],
    ['Embreagem', 'Multidisco em banho de óleo', 'eng'],
    ['Balancins', 'Um por válvula, entre came e haste', 'eng'],
    ['Comprimento da biela', '100 mm', 'est'],
    ['Válvulas admissão / escape', '27 / 23 mm', 'est'],
    ['Primária', '67/20 = 3,35:1', 'est'],
    ['Marchas (1ª a 5ª)', GEARS.map(([a, b]) => (b / a).toFixed(2).replace('.', ',')).join(' · '), 'est'],
    ['Final (corrente)', '43/15 = 2,87:1', 'est'],
  ],
  notesTitle: 'Diferenças em relação ao AP',
  notes: [
    ['Um cilindro só', 'há uma combustão a cada duas voltas; o volante magnético mantém o giro.'],
    ['Arrefecido a ar', 'as aletas trocam calor com o vento; não há radiador nem bomba d’água.'],
    ['Câmbio no mesmo bloco', 'virabrequim, embreagem e marchas dividem a carcaça e o óleo.'],
    ['Corrente de comando', 'no lugar da correia dentada; balancins no lugar dos tuchos.'],
  ],
  truth: [
    ['Calculado', 'Pistão, biela, comando, balancins, rotação de cada marcha e velocidade final.'],
    ['Estimado', 'Formas, dentes das engrenagens, válvulas e posições.'],
    ['Didático', 'Fluxos, temperaturas, pressões. A embreagem está sempre acoplada e a troca é instantânea. O cilindro está na vertical.'],
  ],
  sources: [
    ['Luna — ficha CG 160 Fan 2016 (57,3 × 63 mm, 9,5:1)', 'https://luna.ac/ficha-tecnica/honda/cg_160_fan_2016'],
    ['MotorAgora — CG 160 Start', 'https://www.motoragora.com.br/?p=21828'],
    ['iCarros — motor da CG', 'https://www.icarros.com.br/noticias/motos/o-que-voce-precisa-saber-do-motor-da-cg-2016/19307.html'],
    ['Garagem360 — CG 160 Start 2025', 'https://garagem360.com.br/honda-cg-160-start-2025'],
  ],
};
