// Linha do tempo única de desmontagem. Voltar no tempo = remontar na ordem inversa exata.
import { STAGES } from '../data/components.js';

const gsap = globalThis.gsap;

export function createDisassembly(items, { onStage } = {}) {
  const tl = gsap.timeline({ paused: true });
  tl.addLabel('s0', 0);
  for (let stage = 1; stage < STAGES.length; stage++) {
    const start = tl.duration();
    const parts = [...items.values()]
      .filter((it) => it.def.stage === stage && stage < STAGES.length - 1)
      .sort((a, b) => a.def.order - b.def.order);
    for (const it of parts) {
      tl.fromTo(it.removal, { r: 0 }, { r: 1, duration: 1.2, ease: 'power2.inOut', immediateRender: false },
        start + it.def.order * 0.45);
    }
    if (!parts.length) tl.to({}, { duration: 0.3 }, start);
    tl.addLabel(`s${stage}`, tl.duration());
  }

  let current = 0;
  let tween = null;
  return {
    get stage() { return current; },
    get busy() { return Boolean(tween?.isActive()); },
    /** Lista, em ordem de retirada, as peças de uma etapa. */
    partsOf: (stage) => (stage >= STAGES.length - 1 ? [] : [...items.values()]
      .filter((it) => it.def.stage === stage)
      .sort((a, b) => a.def.order - b.def.order)),
    goTo(stage, { instant = false, speed = 1.6 } = {}) {
      current = Math.max(0, Math.min(STAGES.length - 1, stage));
      tween?.kill();
      const label = `s${current}`;
      if (instant) tl.seek(label, false);
      else {
        const distance = Math.abs(tl.labels[label] - tl.time());
        tween = tl.tweenTo(label, { duration: Math.min(6, distance / speed), ease: 'none' });
      }
      onStage?.(current);
    },
  };
}
