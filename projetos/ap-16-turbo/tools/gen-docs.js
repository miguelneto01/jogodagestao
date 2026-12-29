// Gera docs/FICHA_TECNICA.md e docs/COMPONENTES.md a partir dos dados usados pelo app.
import { writeFile } from 'node:fs/promises';
import { COMPONENTS, STAGES, SYSTEMS } from '../src/data/components.js';
import { SPEC_SHEET, FIDELITY, ORIGIN, PREP_NOTES, SOURCES, REFERENCE_CONFIG } from '../src/data/specs.js';

const out = (name, lines) => writeFile(new URL(`../docs/${name}`, import.meta.url), `${lines.join('\n')}\n`);
const header = '<!-- Gerado por `npm run docs`. Edite src/data/, não este arquivo. -->';

await out('FICHA_TECNICA.md', [
  header, '# Ficha técnica de referência — VW AP 1.6 turbo', '', REFERENCE_CONFIG, '',
  '## Níveis de fidelidade', '', ...Object.values(FIDELITY).map((f) => `- **${f.label}** — ${f.hint}`), '',
  '## Cotas e características', '', '| Item | Valor | Fidelidade |', '|---|---|---|',
  ...SPEC_SHEET.map(([a, b, f]) => `| ${a} | ${b} | ${FIDELITY[f].label} |`), '',
  '## Original × preparação', '', ...Object.entries(PREP_NOTES).map(([k, v]) => `- **${ORIGIN[k]}:** ${v.join(' ')}`), '',
  '## Fontes consultadas', '',
  'Obtidas por busca na web; as páginas não puderam ser abertas na íntegra no ambiente de desenvolvimento.',
  'Nenhuma é manual oficial da Volkswagen.', '', ...SOURCES.map(([n, u]) => `- [${n}](${u})`),
]);

await out('COMPONENTES.md', [
  header, `# Lista de componentes (${COMPONENTS.length})`, '',
  ...Object.entries(SYSTEMS).flatMap(([key, label]) => {
    const list = COMPONENTS.filter((c) => c.systems[0] === key);
    return [`## ${label} (${list.length})`, '', '| id | Nome | Origem | Sai na etapa |', '|---|---|---|---|',
      ...list.map((c) => `| \`${c.id}\` | ${c.name} | ${ORIGIN[c.origin]} | ${STAGES[c.stage].name} |`), ''];
  }),
]);
console.log('docs/FICHA_TECNICA.md e docs/COMPONENTES.md atualizados');
