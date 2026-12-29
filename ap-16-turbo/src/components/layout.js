// Posições de montagem (mm). Eixo do virabrequim = eixo Z na origem; +Z = frente (correia),
// +Y = cilindros, +X = lado dos coletores. Posições externas são ESTIMADAS.
import { CYL_Z, valveZ } from '../data/components.js';

export const CAM_Y = 346;
export const HEAD_FACE_Y = 232; // face da sede das válvulas (câmara rasa)
export const INT_SHAFT = { x: -62, y: 105 };
export const TENSIONER = { x: 74, y: 172, r: 30 };

export const PULLEY = {
  crank: { x: 0, y: 0, r: 33.34 }, // 22 dentes, passo 9,525
  int: { x: INT_SHAFT.x, y: INT_SHAFT.y, r: 66.69 }, // 44 dentes
  cam: { x: 0, y: CAM_Y, r: 66.69 },
  tensioner: { x: TENSIONER.x, y: TENSIONER.y, r: TENSIONER.r },
};
export const BELT_Z = 215;

export const V_PULLEY = {
  crank: { x: 0, y: 0, r: 68 },
  alternator: { x: -195, y: 140, r: 38 },
  water: { x: 135, y: 95, r: 48 },
};
export const V_BELT_Z = 250;

export const TURBO = { x: 232, y: 150, compressorZ: 58, turbineZ: -50 };

export const exhaustRunner = (cyl) => {
  const z = valveZ(cyl, 'ex');
  return [[85, 268, z], [125, 266, z], [160, 232, z * 0.45 - 28], [177, 196, -50]];
};
export const intakeRunner = (cyl) => {
  const z = valveZ(cyl, 'in');
  return [[228, 345, z], [176, 345, z], [126, 304, z], [85, 288, z]];
};
export const port = (cyl, kind) => {
  const z = valveZ(cyl, kind);
  const y = kind === 'in' ? 288 : 268;
  return [[2, 238, z], [28, 250, z], [52, y - 4, z], [85, y, z]];
};

export const PATHS = {
  intakeDuct: [[232, 150, 90], [234, 154, 150], [258, 185, 205], [268, 196, 250]],
  chargeHot: [[174, 150, 58], [174, 82, 72], [196, 42, 170], [252, 50, 320], [252, 90, 420], [218, 90, 440]],
  chargeCold: [[-218, 90, 440], [-262, 150, 430], [-250, 340, 410], [-90, 432, 370], [80, 440, 345], [205, 400, 280], [235, 350, 222], [235, 345, 180]],
  plenum: [[235, 345, 180], [235, 345, -140]],
  turbineFeed: [[177, 196, -50], [177, 150, -50]],
  downpipe: [[232, 150, -76], [232, 140, -140], [226, 30, -185], [196, -110, -265], [165, -150, -360], [160, -150, -460]],
  exhaust: [[160, -150, -460], [160, -150, -600], [160, -150, -790]],
  oilFeed: [[84, 62, -150], [150, 90, -170], [240, 215, -100], [234, 222, -8], [232, 180, 4]],
  oilDrain: [[232, 122, 4], [228, 40, 4], [165, -70, 0], [92, -105, 0]],
  hoseUpper: [[-86, 300, -165], [-170, 322, -150], [-222, 332, 60], [-196, 305, 285], [-140, 285, 333]],
  hoseLower: [[140, -32, 345], [196, -30, 300], [190, 20, 255], [150, 42, 232]],
  hoseTank: [[-250, 300, 300], [-215, 270, 335], [-185, 270, 345]],
  fuelSupplyA: [[-420, -5, -365], [-385, 30, -300], [-360, 45, -270]],
  fuelSupplyB: [[-360, 95, -250], [-330, 110, -170], [-300, 100, -140]],
  fuelSupplyC: [[-300, 180, -140], [-240, 390, -200], [-40, 430, -240], [110, 372, -215], [135, 336, -168]],
  fuelReturn: [[135, 336, -205], [120, 370, -250], [-80, 445, -275], [-285, 380, -300], [-455, 40, -405]],
};

export { CYL_Z, valveZ };
