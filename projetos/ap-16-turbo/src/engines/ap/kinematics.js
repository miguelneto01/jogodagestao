// Cinemática do AP 1.6 (4 cilindros, ordem 1-3-4-2).
import { GEO } from './data/specs.js';
import { createFourStroke } from '../../engine/fourStroke.js';

export { DEG, mod, STROKES } from '../../engine/fourStroke.js';
export const KIN = createFourStroke(GEO);
export const { FIRING_OFFSET, cycleAngle, strokeOf, sliderCrank, VALVE_WINDOW, liftAtCycle, valveLift } = KIN;
