// Ficha técnica de referência. Toda cota usada na cinemática e na modelagem sai daqui.
// fid (fidelidade): 'doc' = encontrado em fonte | 'fraca' = fonte comercial/blog ou divergente
//                   'eng' = arquitetura conhecida, NÃO verificada nesta pesquisa
//                   'est' = estimativa de modelagem | 'prep' = valor típico de preparação turbo

export const FIDELITY = {
  doc: { label: 'DOCUMENTADO', hint: 'Encontrado em fonte consultada (não é manual oficial VW).' },
  fraca: { label: 'FONTE FRACA', hint: 'Fonte comercial/blog ou fontes divergentes. Confirmar em manual.' },
  eng: { label: 'NÃO VERIFICADO', hint: 'Arquitetura conhecida da família EA827/AP, sem fonte nesta pesquisa.' },
  est: { label: 'ESTIMADO', hint: 'Cota arbitrada para a modelagem. Não usar em oficina.' },
  prep: { label: 'PREPARAÇÃO', hint: 'Escolha típica de preparação turbo, não é especificação de fábrica.' },
};

// Geometria em milímetros.
export const GEO = {
  bore: 81.0,
  stroke: 77.4,
  crankRadius: 38.7,
  rodLength: 144,
  boreSpacing: 88,
  deckHeight: 220,
  compressionHeight: 37.3, // = deck - (r + l): consequência das cotas acima
  mainJournalR: 27,
  rodJournalR: 23.9,
  pinR: 10,
  intakeValveR: 19,
  exhaustValveR: 16.5,
  valveLift: 10,
  firingOrder: [1, 3, 4, 2],
  // Diagrama de comando (graus de virabrequim) — genérico, ESTIMADO.
  ivo: 10, ivc: 50, evo: 50, evc: 10,
};

export const displacementCc = () =>
  (Math.PI / 4) * GEO.bore ** 2 * GEO.stroke * 4 / 1000;

export const REFERENCE_CONFIG =
  'VW AP 1.6 (EA827) a gasolina, 4 em linha, 8 válvulas, comando único no cabeçote, ' +
  'montagem longitudinal (família Gol/Voyage/Parati), cabeçote com admissão e escape do ' +
  'mesmo lado (contrafluxo), distribuidor acionado pelo eixo intermediário. ' +
  'Preparação turbo com injeção eletrônica programável e intercooler ar-ar.';

export const SPEC_SHEET = [
  ['Arquitetura', '4 cilindros em linha, 4 tempos', 'doc'],
  ['Diâmetro × curso', '81,0 × 77,4 mm', 'doc'],
  ['Cilindrada calculada', `${displacementCc().toFixed(0)} cm³`, 'doc'],
  ['Distância entre cilindros', '88 mm', 'doc'],
  ['Ordem de ignição', '1-3-4-2', 'doc'],
  ['Comprimento da biela', '144 mm (há versões antigas com 136 mm)', 'fraca'],
  ['Relação r/l', (38.7 / 144).toFixed(3), 'fraca'],
  ['Válvulas admissão / escape', '38 mm / 33 mm', 'fraca'],
  ['Munhões / moentes', '54,0 / 47,8 mm (dado de EA827 16V)', 'fraca'],
  ['Pino do pistão', '20 mm (dado de EA827 16V)', 'fraca'],
  ['Taxa de compressão original', '8,5:1 carburado · 10,0:1 injetado (gasolina)', 'fraca'],
  ['Altura do bloco (deck)', '220 mm', 'est'],
  ['Mancais principais', '5', 'eng'],
  ['Comando de válvulas', 'Único, no cabeçote, tuchos tipo copo (sem balancins)', 'eng'],
  ['Eixo intermediário', 'Aciona distribuidor e bomba de óleo', 'eng'],
  ['Correia dentada', 'Virabrequim → eixo intermediário → comando, com tensor', 'eng'],
  ['Correia em V', 'Alternador e bomba d’água', 'eng'],
  ['Diagrama de comando', 'AA 10° · FA 50° · AE 50° · FE 10°', 'est'],
  ['Levante de válvula', '10 mm', 'est'],
  ['Taxa de compressão turbo', '8,0 a 8,5:1', 'prep'],
  ['Pressão de turbo de referência', '0,3 a 1,0 bar', 'prep'],
];

export const ORIGIN = {
  original: 'Original do AP 1.6',
  substituido: 'Substituído/modificado na preparação turbo',
  adicional: 'Adicionado pela preparação turbo',
  opcional: 'Opcional / varia com ano e versão',
  externo: 'Periférico do veículo (ilustrativo)',
};

export const PREP_NOTES = {
  original: ['Bloco, virabrequim, comando, distribuição, lubrificação e arrefecimento base.'],
  substituido: [
    'Pistões com cabeça rebaixada (menor taxa), bielas reforçadas, junta de cabeçote.',
    'Coletor de escape tubular/fundido para turbina, coletor de admissão com plenum.',
    'Carburador (se houver) trocado por injeção programável e flauta de maior vazão.',
  ],
  adicional: [
    'Turbocompressor, intercooler, válvula de prioridade (blow-off), wastegate/atuador,',
    'tubulação de pressurização, linhas de óleo do turbo, downpipe, sonda lambda.',
  ],
  opcional: [
    'Tucho mecânico ou hidráulico conforme ano; distribuidor x ignição estática;',
    'carburador x injeção de fábrica. Esta aplicação mostra UMA configuração.',
  ],
};

export const SOURCES = [
  ['Wikipédia — Volkswagen EA827', 'https://en.wikipedia.org/wiki/Volkswagen_EA827_engine'],
  ['AutoEntusiastas — história do AP', 'https://autoentusiastas.com.br/?p=144738'],
  ['Blog Luciano Preparação — ficha do motor AP', 'http://lucianopreparacao.blogspot.com/p/ficha-tecnica-motor-ap.html'],
  ['Coffee Motors — guia do motor AP (ordem 1-3-4-2)', 'https://coffeemotors.com.br/motor-ap-guia-completo/'],
  ['Diário de um Fusca AP — medidas dos motores AP', 'https://diariodeumfuscaap.blogspot.com/2012/08/medidas-dos-motores-ap.html'],
  ['AMC4 — anúncio de válvulas (38 / 33 mm)', 'https://amc4distribuidora.com.br/produtos/valvula-admissao-esc-guias-p-saveiro-1-6-8v-motor-ap-03-09/'],
  ['RWC Motorsport — EA827 16V (munhões, moentes, pino)', 'https://www.rwcmotorsport.com/motors/ea827-16v.php'],
];
