// Integra o modelo fora da thread principal.
import { step, initialState, DEFAULT_CONFIG } from './model.js';

let config = { ...DEFAULT_CONFIG };
let state = initialState(config);

self.onmessage = ({ data }) => {
  if (data.config) config = { ...config, ...data.config };
  if (data.input) state = { ...state, ...data.input };
  if (data.dt) state = step(state, data.dt, config);
  self.postMessage(state);
};
