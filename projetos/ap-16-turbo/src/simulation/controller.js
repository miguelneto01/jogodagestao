// Fachada da simulação: usa Web Worker e cai para a thread principal se não houver.
export class SimulationController {
  /** model: { DEFAULT_CONFIG, initialState, step } do motor; id: pasta em src/engines. */
  constructor(id, model, extraInputs = {}) {
    this.model = model;
    this.config = { ...model.DEFAULT_CONFIG };
    this.state = { ...model.initialState(this.config), ...extraInputs };
    this.inputs = { running: false, targetRpm: this.config.idleRpm, throttle: 0, ...extraInputs };
    this.worker = null;
    this.busy = false;
    this.pendingDt = 0;
    try {
      this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data }) => {
        this.state = data;
        this.busy = false;
      };
      this.worker.onerror = () => this.fallback();
      this.busy = true;
      this.worker.postMessage({ engine: id, input: this.inputs });
    } catch {
      this.worker = null;
    }
  }

  fallback() {
    console.warn('Web Worker indisponível; simulando na thread principal.');
    this.worker?.terminate();
    this.worker = null;
    this.busy = false;
  }

  update(dt) {
    this.pendingDt = Math.min(this.pendingDt + dt, 0.25);
    if (this.worker) {
      if (this.busy) return;
      this.busy = true;
      this.worker.postMessage({ dt: this.pendingDt, input: this.inputs, config: this.config });
    } else {
      this.state = this.model.step({ ...this.state, ...this.inputs }, this.pendingDt, this.config);
    }
    this.pendingDt = 0;
  }

  dispose() {
    this.worker?.terminate();
  }
}
