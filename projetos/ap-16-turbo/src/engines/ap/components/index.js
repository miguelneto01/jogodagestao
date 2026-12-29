// Mapa `type` → construtor. Novas peças: exporte a função em um dos módulos abaixo.
import * as block from './block.js';
import * as rotating from './rotating.js';
import * as head from './head.js';
import * as timing from './timing.js';
import * as turbo from './turbo.js';
import * as peripherals from './peripherals.js';

export const BUILDERS = { ...block, ...rotating, ...head, ...timing, ...turbo, ...peripherals };
