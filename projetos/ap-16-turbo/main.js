// Composição da aplicação: estado, laço de animação e interação.
import * as THREE from 'three';
import { createViewport } from './src/core/viewport.js';
import * as storage from './src/core/storage.js';
import { buildEngine, applyView } from './src/engine/assembly.js';
import { createDisassembly } from './src/animations/disassembly.js';
import { FlowSystem, FLOW_TYPES } from './src/systems/flows.js';
import { CylinderGas } from './src/systems/cylinderGas.js';
import { createRig, PRESETS } from './src/camera/rig.js';
import { SimulationController } from './src/simulation/controller.js';
import { createThumbnail } from './src/interface/thumbnail.js';
import { VIEWS, STROKE_TEXT } from './src/interface/content.js';
import { viewHtml, partHtml, fillLibrary } from './src/interface/panels.js';
import { BY_ID, COMPONENTS, STAGES } from './src/data/components.js';
import { cycleAngle, strokeOf, FIRING_OFFSET, STROKES, mod, DEG } from './src/engine/kinematics.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const saved = storage.load();

const state = {
  view: VIEWS.some((v) => v.id === saved.view) ? saved.view : 'motor',
  xray: false, cut: false, cutX: 0, peripherals: saved.peripherals ?? true, flows: true, heat: false,
  explode: 0, keepRemoved: saved.keepRemoved ?? false,
  selected: null, isolate: null, spotlight: null, focusCyl: null,
  paused: false, theta: 0, turboAngle: 0, timeScale: saved.timeScale ?? 0.05,
  seen: new Set((saved.seen ?? []).filter((id) => BY_ID.has(id))),
};

function fail(err) {
  console.error(err);
  $('#loading').hidden = false;
  $('#loading .spinner').hidden = true;
  $('#loading-text').textContent = `Não foi possível iniciar o visualizador 3D: ${err.message}. Use um navegador atualizado com WebGL 2.`;
}

async function main() {
  const viewport = await createViewport($('#viewport'));
  const { renderer, scene, camera } = viewport;
  $('#backend').textContent = viewport.backend;

  const engine = await buildEngine({
    onProgress: (p) => { $('#loading-text').textContent = `Construindo componentes… ${Math.round(p * 100)}%`; },
  });
  scene.add(engine.root);
  const { items } = engine;
  if (engine.errors.length) console.error('Componentes com erro:', engine.errors.join(', '));

  const flows = new FlowSystem(engine.root);
  const gas = new CylinderGas(engine.root);
  const rig = createRig(camera, renderer.domElement);
  const sim = new SimulationController();
  const thumb = createThumbnail($('#thumb'));
  const disassembly = createDisassembly(items, { onStage: onStage });
  const clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const clipPlanes = [clipPlane];
  if (viewport.backend !== 'WebGL 2') $('[data-toggle="cut"]').hidden = true;

  sim.config.boostTarget = saved.boost ?? sim.config.boostTarget;
  $('#boost').value = sim.config.boostTarget;
  $('#timescale').value = state.timeScale;

  // ── seções ──
  $('#menu').innerHTML = VIEWS.map((v) => `<button data-view="${v.id}"><span>${v.icon}</span>${v.label}</button>`).join('');
  $('#camera-presets').innerHTML = Object.entries(PRESETS).map(([k, v]) => `<button data-camera="${k}">${v.label}</button>`).join('');

  const viewDef = () => VIEWS.find((v) => v.id === state.view);

  function renderView() {
    const el = $('#view-content');
    el.innerHTML = viewHtml(state.view, { stage: disassembly.stage, partsOf: disassembly.partsOf, seen: state.seen });
    if (state.view === 'library') fillLibrary(el, state.seen);
    updateStrokePanel(true);
  }

  function focusSet() {
    if (state.spotlight) return new Set([state.spotlight]);
    const v = viewDef();
    if (!v.systems) return null;
    const set = new Set(COMPONENTS.filter((c) => c.systems.some((s) => v.systems.includes(s))).map((c) => c.id));
    v.extra?.forEach((id) => set.add(id));
    if (state.selected) set.add(state.selected);
    return set;
  }

  function setView(id, { moveCamera = true } = {}) {
    state.view = id;
    const v = viewDef();
    state.xray = Boolean(v.xray || v.faint);
    state.heat = Boolean(v.heat);
    if (v.flows) state.flows = true;
    state.isolate = null;
    state.spotlight = null;
    state.focusCyl = null;
    if (v.systems || v.id === 'operation') {
      select(null);
      disassembly.goTo(0);
      state.explode = 0;
      $('#explode').value = 0;
    }
    $$('#menu button').forEach((b) => b.classList.toggle('active', b.dataset.view === id));
    showTab('view');
    renderView();
    if (moveCamera && v.camera) rig.preset(v.camera);
    document.body.classList.remove('menu-open');
    storage.save({ view: id });
    syncToggles();
  }

  function showTab(tab) {
    $$('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    $('#view-content').hidden = tab !== 'view';
    $('#part-content').hidden = tab !== 'part';
  }

  function select(id, { focus = false } = {}) {
    const previous = items.get(state.selected);
    if (previous && state.selected !== id) gsap.to(previous.pull, { p: 0, duration: 0.5 });
    state.selected = id;
    // escolhida por lista: o resto fica translúcido para a peça interna aparecer
    state.spotlight = focus ? id : null;
    if (!id) {
      state.isolate = null;
      $('#part-info').innerHTML = '<p class="muted">Clique em uma peça do motor ou escolha na biblioteca.</p>';
      return;
    }
    const item = items.get(id);
    if (!item) return;
    item.userHidden = false;
    if (state.isolate) state.isolate = id;
    // peça já retirada: passa a mostrá-la na bancada
    if (item.removal.r > 0.9 && !state.keepRemoved) setKeepRemoved(true);
    if (item.def.external && !state.peripherals) state.peripherals = true;
    state.seen.add(id);
    storage.save({ seen: [...state.seen] });
    updateProgress();
    $('#part-info').innerHTML = partHtml(item.def);
    showTab('part');
    thumb.show(item.holder);
    if (focus) {
      applyView(items, viewState());
      rig.focus(item.holder);
      document.body.classList.remove('panel-open');
    }
    syncToggles();
  }

  function updateProgress() {
    $('#progress').textContent = `${state.seen.size}/${COMPONENTS.length} peças exploradas`;
  }

  function onStage(stage) {
    $('#stage-name').textContent = `Etapa ${stage + 1}/${STAGES.length} · ${STAGES[stage].name}`;
    $('#stage-text').textContent = STAGES[stage].text;
    $('#stage-prev').disabled = stage === 0;
    $('#stage-next').disabled = stage === STAGES.length - 1;
    storage.save({ stage });
    if (state.view === 'disassembly') queueMicrotask(renderView);
  }

  function setKeepRemoved(v) {
    state.keepRemoved = v;
    $('#keep-removed').checked = v;
    storage.save({ keepRemoved: v });
  }

  function syncToggles() {
    $$('[data-toggle]').forEach((b) => {
      b.classList.toggle('active', state[b.dataset.toggle]);
      b.setAttribute('aria-pressed', state[b.dataset.toggle]);
    });
    $('#cut-range').hidden = !state.cut;
  }

  function showAll() {
    items.forEach((it) => { it.userHidden = false; gsap.to(it.pull, { p: 0, duration: 0.4 }); });
    state.isolate = null;
    state.spotlight = null;
    state.focusCyl = null;
  }

  function reassemble() {
    showAll();
    disassembly.goTo(0, { speed: 2.2 });
    gsap.to(state, { explode: 0, duration: 1.2, onUpdate: () => { $('#explode').value = state.explode; } });
  }

  const partActions = {
    focus: () => rig.focus(items.get(state.selected).holder),
    pull: () => {
      const it = items.get(state.selected);
      gsap.to(it.pull, { p: it.pull.p > 0.5 ? 0 : 1, duration: 0.7, ease: 'power2.inOut' });
    },
    isolate: () => {
      state.isolate = state.isolate ? null : state.selected;
      if (state.isolate) rig.focus(items.get(state.selected).holder);
    },
    hide: () => { items.get(state.selected).userHidden = true; },
    'show-all': showAll,
    reset: () => {
      reassemble();
      select(null);
      state.xray = state.cut = state.heat = false;
      state.flows = state.peripherals = true;
      rig.preset('iso');
      syncToggles();
    },
    'focus-all': () => { state.focusCyl = null; },
  };
  for (const stroke of STROKES) {
    partActions[`stroke-${stroke.key}`] = () => {
      // posiciona o virabrequim no meio daquele tempo para o cilindro escolhido
      const cyl = state.focusCyl ?? 0;
      state.theta = mod(FIRING_OFFSET[cyl] + STROKES.indexOf(stroke) * 180 + 90, 720);
      state.paused = true;
      $('#pause').textContent = 'Continuar';
    };
  }

  // ── painel de 4 tempos ──
  let lastStroke = '';
  function updateStrokePanel(force) {
    if (state.view !== 'operation') return;
    const cyl = state.focusCyl ?? 0;
    $$('[data-strip]').forEach((strip) => {
      const c = Number(strip.dataset.strip);
      strip.querySelector('.cursor').style.left = `${(cycleAngle(state.theta, c) / 720) * 99}%`;
      strip.parentElement.classList.toggle('focus', state.focusCyl === c);
    });
    const stroke = strokeOf(state.theta, cyl);
    const key = `${cyl}-${stroke.key}`;
    if (!force && key === lastStroke) return;
    lastStroke = key;
    const now = $('#stroke-now');
    if (!now) return;
    now.textContent = `Cilindro ${cyl + 1}: ${stroke.name}`;
    now.style.borderColor = `#${stroke.color.toString(16).padStart(6, '0')}`;
    $('#stroke-text').textContent = STROKE_TEXT[stroke.key];
  }

  // ── indicadores ──
  const gauges = [
    ['rpm', 'Rotação', 'rpm', 7000, (s) => s.rpm, 0],
    ['boost', 'Pressão turbo', 'bar', 1.2, (s) => s.boost, 2],
    ['coolantTemp', 'Temp. motor', '°C', 130, (s) => s.coolantTemp, 0],
    ['intakeTemp', 'Temp. admissão', '°C', 120, (s) => s.intakeTemp, 0],
    ['oilPressure', 'Pressão óleo', 'bar', 6, (s) => s.oilPressure, 1],
    ['oilTemp', 'Temp. óleo', '°C', 150, (s) => s.oilTemp, 0],
    ['turboRpm', 'Turbina', 'mil rpm', 170, (s) => s.turboRpm / 1000, 0],
  ];
  $('#gauges').innerHTML = gauges.map(([k, label, unit, max]) =>
    `<div class="gauge"><label>${label} (sim.)</label><b id="g-${k}">0</b><small>${unit}</small><meter id="m-${k}" min="0" max="${max}" value="0"></meter></div>`).join('');
  const gaugeEls = gauges.map(([k, , , , get, digits]) => ({ b: $(`#g-${k}`), m: $(`#m-${k}`), get, digits }));

  // ── controles do motor ──
  const throttle = (v) => { sim.inputs.throttle = v; };
  function start() {
    sim.inputs.running = true;
    sim.inputs.targetRpm = sim.config.idleRpm;
    state.paused = false;
    $('#pause').textContent = 'Pausar';
  }
  function stop() {
    sim.inputs.running = false;
    throttle(0);
  }
  const nudge = (d) => {
    if (!sim.inputs.running) start();
    sim.inputs.targetRpm = Math.min(sim.config.redlineRpm, Math.max(sim.config.idleRpm, sim.inputs.targetRpm + d));
  };
  $('#start').onclick = start;
  $('#stop').onclick = stop;
  $('#rpm-up').onclick = () => nudge(500);
  $('#rpm-down').onclick = () => nudge(-500);
  const accel = $('#accel');
  const press = () => { if (!sim.inputs.running) start(); throttle(1); accel.classList.add('active'); };
  const release = () => { throttle(0); accel.classList.remove('active'); };
  accel.addEventListener('pointerdown', (e) => { accel.setPointerCapture(e.pointerId); press(); });
  accel.addEventListener('pointerup', release);
  accel.addEventListener('pointercancel', release);
  accel.addEventListener('keydown', (e) => { if (e.key === 'Enter') press(); });
  accel.addEventListener('keyup', release);
  $('#decel').onclick = () => { release(); sim.inputs.targetRpm = sim.config.idleRpm; };
  $('#pause').onclick = () => {
    state.paused = !state.paused;
    $('#pause').textContent = state.paused ? 'Continuar' : 'Pausar';
  };
  $('#step').onclick = () => {
    if (!state.paused) $('#pause').click();
    state.theta = mod(state.theta + 10, 720);
  };
  $('#crank').oninput = (e) => {
    if (!state.paused) $('#pause').click();
    state.theta = Number(e.target.value);
  };
  $('#boost').oninput = (e) => { sim.config.boostTarget = Number(e.target.value); storage.save({ boost: sim.config.boostTarget }); };
  $('#timescale').oninput = (e) => { state.timeScale = Number(e.target.value); storage.save({ timeScale: state.timeScale }); };

  // ── desmontagem ──
  $('#stage-next').onclick = () => disassembly.goTo(disassembly.stage + 1);
  $('#stage-prev').onclick = () => disassembly.goTo(disassembly.stage - 1);
  $('#reassemble').onclick = reassemble;
  $('#explode').oninput = (e) => { state.explode = Number(e.target.value); };
  $('#keep-removed').checked = state.keepRemoved;
  $('#keep-removed').onchange = (e) => setKeepRemoved(e.target.checked);
  $('#cut-range').oninput = (e) => { state.cutX = Number(e.target.value); };

  // ── cliques delegados ──
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, .cycle-row');
    if (!t) return;
    const d = t.dataset;
    if (d.view) setView(d.view);
    else if (d.camera) rig.preset(d.camera);
    else if (d.toggle) {
      state[d.toggle] = !state[d.toggle];
      if (d.toggle === 'peripherals') storage.save({ peripherals: state.peripherals });
      syncToggles();
    } else if (d.tab) showTab(d.tab);
    else if (d.part) select(d.part, { focus: true });
    else if (d.stage) disassembly.goTo(Number(d.stage));
    else if (d.action) partActions[d.action]?.();
    else if (d.cyl) state.focusCyl = state.focusCyl === Number(d.cyl) ? null : Number(d.cyl);
    if (d.cyl || d.action?.startsWith('stroke-') || d.action === 'focus-all') updateStrokePanel(true);
  });
  $('#view-content').addEventListener('input', (e) => {
    if (e.target.id?.startsWith('lib-')) fillLibrary($('#view-content'), state.seen);
  });
  $('#menu-toggle').onclick = () => { document.body.classList.toggle('menu-open'); document.body.classList.remove('panel-open'); };
  $('#panel-toggle').onclick = () => { document.body.classList.toggle('panel-open'); document.body.classList.remove('menu-open'); };

  addEventListener('keydown', (e) => {
    if (e.target.matches('input, select, button') || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); $('#pause').click(); }
    if (k === 'x') { state.xray = !state.xray; syncToggles(); }
    if (k === 'c' && viewport.backend === 'WebGL 2') { state.cut = !state.cut; syncToggles(); }
    if (k === 'a' && !e.repeat) press();
    if (k === 'escape') { select(null); showAll(); showTab('view'); document.body.classList.remove('menu-open', 'panel-open'); }
  });
  addEventListener('keyup', (e) => { if (e.key.toLowerCase() === 'a') release(); });
  addEventListener('blur', release);

  // ── seleção por raycast ──
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dom = renderer.domElement;
  function pick(e) {
    const rect = dom.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const targets = [];
    items.forEach((it) => { if (it.holder.visible && !it.ghost) targets.push(it.holder); });
    const hits = raycaster.intersectObjects(targets, true);
    let ghostHit = null;
    for (const hit of hits) {
      let o = hit.object;
      while (o && !o.userData.componentId) o = o.parent;
      if (!o) continue;
      const def = BY_ID.get(o.userData.componentId);
      // parte cortada não conta; carcaça translúcida deixa passar para o interior
      if (state.cut && def.casing && hit.point.x > clipPlane.constant) continue;
      if (state.xray && def.casing) { ghostHit ??= o.userData.componentId; continue; }
      return o.userData.componentId;
    }
    return ghostHit;
  }
  let down = null;
  dom.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  dom.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const id = pick(e);
    select(id);
    if (!id) showTab('view');
  });
  let hoverAt = 0;
  dom.addEventListener('pointermove', (e) => {
    const tip = $('#tooltip');
    if (e.pointerType !== 'mouse' || e.buttons) { tip.hidden = true; return; }
    if (e.timeStamp - hoverAt < 60) return;
    hoverAt = e.timeStamp;
    const id = pick(e);
    tip.hidden = !id;
    dom.style.cursor = id ? 'pointer' : 'grab';
    if (!id) return;
    const rect = dom.getBoundingClientRect();
    tip.textContent = BY_ID.get(id).name;
    tip.style.left = `${e.clientX - rect.left + 14}px`;
    tip.style.top = `${e.clientY - rect.top + 12}px`;
  });
  dom.addEventListener('pointerleave', () => { $('#tooltip').hidden = true; });
  dom.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(new Error('o contexto gráfico foi perdido; recarregue a página')); });

  // ── parâmetros técnicos ──
  let gui = null;
  $('#tuning-toggle').onclick = async () => {
    if (gui) { gui.show(gui._hidden); return; }
    const { default: GUI } = await import('./vendor/lil-gui/lil-gui.esm.min.js');
    gui = new GUI({ title: 'Parâmetros (simulados)', container: $('#stage-area') });
    const c = sim.config;
    gui.add(c, 'idleRpm', 700, 1200, 50).name('Marcha lenta (rpm)');
    gui.add(c, 'redlineRpm', 5000, 7000, 100).name('Limite (rpm)');
    gui.add(c, 'ambient', -5, 45, 1).name('Ar ambiente (°C)');
    gui.add(c, 'compressorEff', 0.55, 0.78, 0.01).name('Efic. compressor');
    gui.add(c, 'intercoolerEff', 0, 0.9, 0.05).name('Efic. intercooler');
    gui.add(c, 'thermostatOpen', 70, 92, 1).name('Termostato (°C)');
    gui.add({ reset: () => { storage.clear(); location.reload(); } }, 'reset').name('Apagar progresso salvo');
  };

  // ── laço principal ──
  const viewState = () => ({
    xray: state.xray, explode: state.explode, keepRemoved: state.keepRemoved, selected: state.selected,
    isolate: state.isolate, peripherals: state.peripherals, focusSet: focusSet(), heat: state.heat,
    heatLevel: 0.25 + 0.75 * Math.min(1, sim.state.rpm / 4000 + Math.max(0, sim.state.boost)),
    clipPlanes: state.cut ? clipPlanes : null,
  });

  let last = performance.now();
  let slow = 0;
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!state.paused) sim.update(dt);
    const s = sim.state;
    const animDt = state.paused ? 0 : dt;
    state.theta = mod(state.theta + s.rpm * 6 * animDt * state.timeScale, 720);
    // rotação visual do turbo reduzida (a real causaria efeito estroboscópico)
    state.turboAngle += (s.turboRpm / 150000) * 14 * animDt * (state.timeScale / 0.05);

    const frame = {
      ...s, theta: state.theta, turboAngle: state.turboAngle, throttle: sim.inputs.throttle, dt: animDt,
    };
    items.forEach((it) => it.update?.(frame));

    clipPlane.constant = state.cutX * 0.01;
    applyView(items, viewState());

    const engaged = s.rpm > 50 || state.paused || state.view === 'operation';
    const focusedOut = ['lubrication', 'cooling', 'ignition'].includes(state.view);
    const headOn = disassembly.stage <= 4 && state.explode < 0.02 && !state.isolate;
    gas.update(state.theta, { visible: engaged && headOn && !focusedOut && (state.xray || state.cut), focusCyl: state.focusCyl });

    const enabled = new Set(state.flows && !state.isolate && !state.spotlight ? (viewDef().flows ?? ['boost', 'air', 'exhaust']) : []);
    flows.update(animDt * (state.timeScale / 0.05), { ...s, theta: state.theta }, enabled, disassembly.stage, state.explode);

    rig.update();
    renderer.render(scene, camera);
    if (!$('#part-content').hidden) thumb.render(dt);

    slow += dt;
    if (slow > 0.08) {
      slow = 0;
      for (const g of gaugeEls) {
        const v = g.get(s);
        g.b.textContent = v.toFixed(g.digits).replace(/^-(0\.?0*)$/, '$1');
        g.m.value = Math.max(0, v);
      }
      $('#engine-state').textContent = s.running ? 'MOTOR LIGADO' : 'MOTOR DESLIGADO';
      $('#engine-state').classList.toggle('on', s.running);
      $('#boost-out').textContent = `${sim.config.boostTarget.toFixed(2)} bar`;
      $('#timescale-out').textContent = `1:${Math.round(1 / state.timeScale)}`;
      $('#crank').value = Math.round(state.theta);
      $('#crank-out').textContent = `${Math.round(state.theta)}°`;
      const apart = disassembly.stage > 0 || state.explode > 0.02;
      $('#mode-badge').hidden = !(apart && (s.rpm > 50));
      $('#mode-badge').textContent = 'CINEMÁTICA DEMONSTRATIVA — motor desmontado não funcionaria';
      updateStrokePanel(false);
      $('#legend').innerHTML = [...(s.rpm > 100 ? enabled : [])].map((k) =>
        `<span><i style="background:#${FLOW_TYPES[k].color.toString(16).padStart(6, '0')}"></i>${FLOW_TYPES[k].label}</span>`).join('');
    }
  });

  addEventListener('pagehide', (e) => {
    if (e.persisted) return;
    sim.dispose();
    flows.dispose();
    gas.dispose();
    thumb.dispose();
    rig.dispose();
    viewport.dispose();
  });

  updateProgress();
  setView(state.view, { moveCamera: false });
  disassembly.goTo(Number.isInteger(saved.stage) ? saved.stage : 0, { instant: true });
  rig.preset(viewDef().camera ?? 'iso');
  $('#loading').hidden = true;

  // gancho para testes automatizados e depuração
  window.ap16 = { state, sim, items, disassembly, select, setView, camera, rig, errors: engine.errors, DEG };
}

main().catch(fail);
