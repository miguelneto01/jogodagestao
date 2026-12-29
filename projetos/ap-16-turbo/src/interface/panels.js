// HTML das seções e da ficha de peça. Só usa dados do projeto (sem entrada de terceiros).
import { FIDELITY } from '../engine/fidelity.js';
import { STROKES } from '../engine/fourStroke.js';

export const fid = (k) => `<span class="fid fid-${k}" title="${FIDELITY[k].hint}">${FIDELITY[k].label}</span>`;

/** Funções de HTML para um motor (machine = definição em src/engines). */
export function createPanels(machine) {
  const { components: COMPONENTS, stages: STAGES, systems: SYSTEMS, views: VIEWS, origins: ORIGIN } = machine;
  const BY_ID = new Map(COMPONENTS.map((c) => [c.id, c]));
  const usedFidelity = new Set([...machine.specs.sheet.map((r) => r[2]), ...COMPONENTS.flatMap((c) => c.dimensions.map((x) => x.fid)), 'est']);
  const chip = (id) => `<button data-part="${id}">${BY_ID.get(id)?.name ?? id}</button>`;
  const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
  const list = (ids, seen) => `<div class="list">${ids
  .map((id) => `<button data-part="${id}" class="${seen.has(id) ? 'seen' : ''}">${BY_ID.get(id).name}</button>`).join('')}</div>`;

  function overview() {
    const { specs } = machine;
    return `<h2>${machine.name}</h2>
  <p>${specs.reference}</p>
  <p class="muted"><b>Isto é uma demonstração visual e didática</b>, não uma réplica CAD nem uma simulação mecânica. ${specs.disclaimer}</p>
  <h3>Legenda de fidelidade</h3>
  ${Object.keys(FIDELITY).filter((k) => usedFidelity.has(k)).map((k) => `<p>${fid(k)} ${FIDELITY[k].hint}</p>`).join('')}
  <h3>Ficha de referência</h3>
  <table>${specs.sheet.map(([a, b, f]) => `<tr><th>${a}</th><td>${b}<br>${fid(f)}</td></tr>`).join('')}</table>
  ${specs.notes ? `<h3>${specs.notesTitle}</h3>${specs.notes.map(([k, v]) => `<p><b>${k}:</b> ${v}</p>`).join('')}` : ''}
  <h3>O que é cada coisa</h3>
  <table>${specs.truth.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table>
  <h3>Fontes consultadas</h3>
  <ul>${specs.sources.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a></li>`).join('')}</ul>
  <p class="muted">Consultadas por busca; não use estes dados para montar, reparar ou operar um motor real.</p>`;
  }

  function motor(ctx) {
  const groups = Object.entries(SYSTEMS).map(([key, label]) => {
    const ids = COMPONENTS.filter((c) => c.systems[0] === key).map((c) => c.id);
    return ids.length ? `<details><summary>${label} (${ids.length})</summary>${list(ids, ctx.seen)}</details>` : '';
  }).join('');
  return `<h2>Motor 3D</h2>
  <p>Arraste para girar, role para aproximar, botão direito para deslocar. Clique numa peça para ver a ficha.</p>
  <p class="muted">Atalhos: X raio-x · C corte · espaço pausa · A acelera · Esc limpa a seleção.</p>
  <div class="actions"><button data-action="show-all">Mostrar tudo</button><button data-action="reset">Restaurar visualização</button></div>
  <h3>Árvore de componentes</h3>${groups}`;
  }

  function disassembly(ctx) {
  const parts = ctx.partsOf(ctx.stage).map((it) => it.def.id);
  return `<h2>Desmontagem</h2>
  <p>Avance etapa por etapa. A remontagem percorre a mesma linha do tempo ao contrário.</p>
  <div class="list">${STAGES.map((s, i) =>
    `<button data-stage="${i}" class="${i === ctx.stage ? 'active' : ''}">${i + 1}. ${s.name}</button>`).join('')}</div>
  <h3>Etapa atual</h3><p>${STAGES[ctx.stage].text}</p>
  ${parts.length ? `<h3>Ordem de retirada (${parts.length} peças)</h3>${list(parts, ctx.seen)}` : ''}
  <p class="muted">A sequência é didática e não substitui o manual de oficina (travas, torques e juntas não são detalhados).
  ${machine.stageNote}</p>`;
  }

  function operation() {
  return `<h2>Ciclo de quatro tempos</h2>
  <div id="stroke-now" class="stroke-now"></div>
  <p id="stroke-text"></p>
  <h3>${machine.operation.kin.FIRING_OFFSET.length > 1 ? 'Cilindros (clique para acompanhar)' : 'Posição no ciclo de 720°'}</h3>
  <div class="cycle">${machine.operation.kin.FIRING_OFFSET.map((_, c) => `
    <div class="cycle-row" data-cyl="${c}"><span>Cil ${c + 1}</span>
      <div class="strip" data-strip="${c}">${STROKES.map((s) => `<span style="background:${hex(s.color)}"></span>`).join('')}<i class="cursor"></i></div>
    </div>`).join('')}</div>
  <p class="muted">Cada faixa: expansão · escape · admissão · compressão (0° = PMS de combustão daquele cilindro). ${machine.operation.note}</p>
  <div class="actions">
    <button data-action="stroke-intake">1. Admissão</button><button data-action="stroke-compression">2. Compressão</button>
    <button data-action="stroke-expansion">3. Expansão</button><button data-action="stroke-exhaust">4. Escape</button>
    ${machine.operation.kin.FIRING_OFFSET.length > 1 ? '<button data-action="focus-all">Ver todos</button>' : ''}
  </div>
  <h3>Simplificações usadas</h3>
  <ul>${machine.simplifications.map((t) => `<li>${t}</li>`).join('')}</ul>`;
  }

  function system(view) {
  const ids = view.systems.length ? COMPONENTS.filter((c) => c.systems.some((s) => view.systems.includes(s))).map((c) => c.id) : view.extra;
  return `<h2>${view.title}</h2>
  <ol>${view.steps.map(([t, d, id]) => `<li><b>${t}.</b> ${d} ${chip(id)}</li>`).join('')}</ol>
  <p class="muted">${view.note}</p>
  ${view.live ? '<h3>Valores ao vivo (simulados)</h3><table id="live"></table>' : ''}
  ${view.id === 'operation' ? `<h3>Simplificações usadas</h3><ul>${machine.simplifications.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
  <h3>Componentes do sistema (${ids.length})</h3>
  <div class="chips">${ids.map(chip).join('')}</div>`;
  }

  function library() {
  return `<h2>Biblioteca de componentes</h2>
  <input type="search" id="lib-search" placeholder="Buscar peça ou função…" aria-label="Buscar peça">
  <select id="lib-system" aria-label="Filtrar por sistema"><option value="">Todos os sistemas</option>
    ${Object.entries(SYSTEMS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
  <p class="muted" id="lib-count"></p><div class="list" id="lib-list"></div>`;
  }

  function fillLibrary(root, seen) {
  const norm = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const q = norm(root.querySelector('#lib-search').value);
  const sys = root.querySelector('#lib-system').value;
  const found = COMPONENTS.filter((c) => (!sys || c.systems.includes(sys)) && norm(`${c.name} ${c.function}`).includes(q));
  root.querySelector('#lib-count').textContent = `${found.length} de ${COMPONENTS.length} componentes`;
  root.querySelector('#lib-list').innerHTML = list(found.map((c) => c.id), seen).replace(/^<div class="list">|<\/div>$/g, '');
  }

  function viewHtml(id, ctx) {
  const view = VIEWS.find((v) => v.id === id);
  if (view.steps) return system(view);
  return { overview, motor, disassembly, operation, library }[id](ctx);
  }

  function partHtml(def) {
  return `<h2>${def.name}</h2>
  <p><span class="pill">${def.systems.map((s) => SYSTEMS[s]).join(' · ')}</span></p>
  <p class="muted">${ORIGIN[def.origin]}</p>
  <div class="actions">
    <button data-action="focus">Aproximar</button><button data-action="pull">Afastar peça</button>
    <button data-action="isolate">Isolar</button><button data-action="hide">Ocultar</button>
    <button data-action="show-all">Mostrar tudo</button>
  </div>
  <h3>Função</h3><p>${def.function}</p>
  <h3>Localização</h3><p>${def.location}</p>
  <h3>Como funciona</h3><p>${def.how}</p>
  <h3>Importância</h3><p>${def.importance}</p>
  <h3>Quando apresenta defeito</h3><p>${def.failure}</p>
  <h3>Especificações</h3>
  <table><tr><th>Material</th><td>${def.material}</td></tr>
    ${def.dimensions.map((d) => `<tr><th>${d.label}</th><td>${d.value} ${fid(d.fid)}</td></tr>`).join('')}
    <tr><th>Geometria 3D</th><td>Representação procedural, não é CAD ${fid('est')}</td></tr>
    <tr><th>Sai na etapa</th><td>${STAGES[def.stage].name}</td></tr>
  </table>
  <h3>Componentes conectados</h3><div class="chips">${def.connections.map(chip).join('')}</div>`;
  }

  return { viewHtml, partHtml, fillLibrary };
}
