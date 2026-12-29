// Integra o modelo do motor escolhido fora da thread principal.
let model = null;
let config = null;
let state = null;

self.onmessage = async ({ data }) => {
  if (data.engine) {
    model = await import(`../engines/${data.engine}/model.js`);
    config = { ...model.DEFAULT_CONFIG };
    state = model.initialState(config);
  }
  if (!model) return;
  if (data.config) config = { ...config, ...data.config };
  if (data.input) state = { ...state, ...data.input };
  if (data.dt) state = model.step(state, data.dt, config);
  self.postMessage(state);
};
