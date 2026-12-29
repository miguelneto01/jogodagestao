// HTML das seções e da ficha de peça. Só usa dados do projeto (sem entrada de terceiros).
import { COMPONENTS, BY_ID, STAGES, SYSTEMS } from '../data/components.js';
import { SPEC_SHEET, FIDELITY, ORIGIN, PREP_NOTES, SOURCES, REFERENCE_CONFIG } from '../data/specs.js';
import { STROKES } from '../engine/kinematics.js';
import { VIEWS, SIMPLIFICATIONS } from './content.js';

export const fid = (k) => `<span class="fid fid-${k}" title="${FIDELITY[k].hint}">${FIDELITY[k].label}</span>`;
const chip = (id) => `<button data-part="${id}">${BY_ID.get(id)?.name ?? id}</button>`;
const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
const list = (ids, seen) => `<div class="list">${ids
  .map((id) => `<button data-part="${id}" class="${seen.has(id) ? 'seen' : ''}">${BY_ID.get(id).name}</button>`).join('')}</div>`;

function overview() {
  return `<h2>VW AP 1.6 Turbo</h2>
  <p>${REFERENCE_CONFIG}</p>
  <p class="muted"><b>Isto é uma demonstração visual e didática</b>, não uma réplica CAD nem uma simulação mecânica.
  A cinemática biela-manivela e o sincronismo são calculados; formas e posições externas são aproximadas.</p>
  <h3>Legenda de fidelidade</h3>
  ${Object.keys(FIDELITY).map((k) => `<p>${fid(k)} ${FIDELITY[k].hint}</p>`).join('')}
  <h3>Ficha de referência</h3>
  <table>${SPEC_SHEET.map(([a, b, f]) => `<tr><th>${a}</th><td>${b}<br>${fid(f)}</td></tr>`).join('')}</table>
  <h3>Original × preparação</h3>
  ${Object.entries(PREP_NOTES).map(([k, v]) => `<p><b>${ORIGIN[k]}:</b> ${v.join(' ')}</p>`).join('')}
  <h3>O que é cada coisa</h3>
  <table>
    <tr><th>Calculado</th><td>Posição de pistões e bielas, ordem de ignição, fase de comando 2:1.</td></tr>
    <tr><th>Estimado</th><td>Formas externas, posições de periféricos, galerias e diagrama de comando.</td></tr>
    <tr><th>Didático</th><td>Fluxos, gases, temperaturas, pressões e rotação do turbo.</td></tr>
  </table>
  <h3>Fontes consultadas</h3>
  <ul>${SOURCES.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a></li>`).join('')}</ul>
  <p class="muted">Consultadas por busca; nenhuma é manual oficial VW. Não use estes dados para montar um motor real.</p>`;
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
  A distribuição vem antes do cabeçote porque a correia precisa sair primeiro.</p>`;
}

function operation() {
  return `<h2>Ciclo de quatro tempos</h2>
  <div id="stroke-now" class="stroke-now"></div>
  <p id="stroke-text"></p>
  <h3>Cilindros (clique para acompanhar)</h3>
  <div class="cycle">${[0, 1, 2, 3].map((c) => `
    <div class="cycle-row" data-cyl="${c}"><span>Cil ${c + 1}</span>
      <div class="strip" data-strip="${c}">${STROKES.map((s) => `<span style="background:${hex(s.color)}"></span>`).join('')}<i class="cursor"></i></div>
    </div>`).join('')}</div>
  <p class="muted">Cada faixa: expansão · escape · admissão · compressão (0° = PMS de combustão daquele cilindro). Ordem 1-3-4-2.</p>
  <div class="actions">
    <button data-action="stroke-intake">1. Admissão</button><button data-action="stroke-compression">2. Compressão</button>
    <button data-action="stroke-expansion">3. Expansão</button><button data-action="stroke-exhaust">4. Escape</button>
    <button data-action="focus-all">Ver os 4</button>
  </div>
  <h3>Simplificações usadas</h3>
  <ul>${SIMPLIFICATIONS.map((t) => `<li>${t}</li>`).join('')}</ul>`;
}

function system(view) {
  const ids = COMPONENTS.filter((c) => c.systems.some((s) => view.systems.includes(s))).map((c) => c.id);
  return `<h2>${view.title}</h2>
  <ol>${view.steps.map(([t, d, id]) => `<li><b>${t}.</b> ${d} ${chip(id)}</li>`).join('')}</ol>
  <p class="muted">${view.note}</p>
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

export function fillLibrary(root, seen) {
  const norm = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const q = norm(root.querySelector('#lib-search').value);
  const sys = root.querySelector('#lib-system').value;
  const found = COMPONENTS.filter((c) => (!sys || c.systems.includes(sys)) && norm(`${c.name} ${c.function}`).includes(q));
  root.querySelector('#lib-count').textContent = `${found.length} de ${COMPONENTS.length} componentes`;
  root.querySelector('#lib-list').innerHTML = list(found.map((c) => c.id), seen).replace(/^<div class="list">|<\/div>$/g, '');
}

export function viewHtml(id, ctx) {
  const view = VIEWS.find((v) => v.id === id);
  if (view.steps) return system(view);
  return { overview, motor, disassembly, operation, library }[id](ctx);
}

export function partHtml(def) {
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
