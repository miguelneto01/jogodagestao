// Gera docs/motores/<id>.md (ficha técnica + lista de peças) a partir dos dados usados pelo app.
import { mkdir, writeFile } from 'node:fs/promises';
import { ENGINES, loadEngine } from '../src/engines/index.js';
import { FIDELITY } from '../src/engine/fidelity.js';

const dir = new URL('../docs/motores/', import.meta.url);
await mkdir(dir, { recursive: true });
for (const { id } of ENGINES) {
  const m = await loadEngine(id);
  const lines = [
    '<!-- Gerado por `npm run docs`. Edite src/engines/, não este arquivo. -->', `# ${m.name}`, '', m.specs.reference, '',
    '## Ficha de referência', '', '| Item | Valor | Fidelidade |', '|---|---|---|',
    ...m.specs.sheet.map(([a, b, f]) => `| ${a} | ${b} | ${FIDELITY[f].label} |`), '',
    `## ${m.specs.notesTitle}`, '', ...m.specs.notes.map(([a, b]) => `- **${a}:** ${b}`), '',
    '## O que é calculado, estimado e didático', '', ...m.specs.truth.map(([a, b]) => `- **${a}:** ${b}`), '',
    '## Simplificações', '', ...m.simplifications.map((t) => `- ${t}`), '',
    `## Componentes (${m.components.length})`, '',
    ...Object.entries(m.systems).flatMap(([key, label]) => {
      const list = m.components.filter((c) => c.systems[0] === key);
      return [`### ${label} (${list.length})`, '', '| id | Nome | Origem | Sai na etapa |', '|---|---|---|---|',
        ...list.map((c) => `| \`${c.id}\` | ${c.name} | ${m.origins[c.origin]} | ${m.stages[c.stage].name} |`), ''];
    }),
    '## Fontes', '', 'Consultadas por busca na web, sem leitura integral das páginas. Nenhuma é manual oficial.', '',
    ...m.specs.sources.map(([n, u]) => `- [${n}](${u})`),
  ];
  await writeFile(new URL(`${id}.md`, dir), `${lines.join('\n')}\n`);
}
console.log('docs/motores atualizado');
