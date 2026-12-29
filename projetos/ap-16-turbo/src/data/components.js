// Cadastro central de componentes. Sem dependência de Three.js (testável em Node).
// Para adicionar uma peça: registre aqui e crie o construtor `type` em src/components/.
//
// remove  = deslocamento (mm) ao ser retirada na desmontagem
// explode = deslocamento (mm) na vista explodida com fator 1
// stage   = etapa em que sai (8 = permanece: bloco vazio)
import { GEO } from './specs.js';

export const STAGES = [
  { name: 'Motor completo', text: 'Todos os componentes montados.' },
  { name: 'Retirada dos acessórios', text: 'Correia em V, alternador, bomba d’água, arrefecimento externo, ignição e alimentação externa.' },
  { name: 'Retirada do sistema turbo', text: 'Linhas de óleo, tubulações, intercooler, turbocompressor e escapamento.' },
  { name: 'Retirada dos coletores', text: 'Flauta, bicos, corpo de borboleta e coletores de admissão e escape.' },
  { name: 'Retirada da distribuição', text: 'Capas, correia dentada, tensor e engrenagens. Precisa sair ANTES do cabeçote.' },
  { name: 'Retirada do cabeçote', text: 'Tampa de válvulas, comando, tuchos, válvulas, parafusos, cabeçote e junta.' },
  { name: 'Retirada dos pistões e bielas', text: 'Cárter e bomba de óleo saem para dar acesso às capas de biela.' },
  { name: 'Retirada do virabrequim', text: 'Volante, capas dos mancais, bronzinas, virabrequim e eixo intermediário.' },
  { name: 'Bloco vazio', text: 'Resta o bloco com suas galerias de óleo e água.' },
];

export const SYSTEMS = {
  estrutura: 'Estrutura',
  movel: 'Conjunto móvel',
  valvulas: 'Cabeçote e válvulas',
  distribuicao: 'Distribuição',
  turbo: 'Sistema turbo',
  lubrificacao: 'Lubrificação',
  arrefecimento: 'Arrefecimento',
  alimentacao: 'Alimentação',
  ignicao: 'Ignição',
  escape: 'Escape',
};

/** z (mm) do centro de cada cilindro; cilindro 1 na frente (lado da correia). */
export const CYL_Z = [1.5, 0.5, -0.5, -1.5].map((k) => k * GEO.boreSpacing);
export const EXHAUST_SIDE = [1, -1, 1, -1]; // ordem E-A-A-E-E-A-A-E (estimada)
export const valveZ = (cyl, kind) =>
  CYL_Z[cyl] + (kind === 'ex' ? 20.5 : -18) * EXHAUST_SIDE[cyl];
export const MAIN_Z = [2, 1, 0, -1, -2].map((k) => k * GEO.boreSpacing);

const list = [];

function add(def) {
  list.push({
    params: {},
    order: 0,
    remove: [0, 0, 0],
    explode: def.remove ?? [0, 0, 0],
    origin: 'original',
    casing: false,
    external: false,
    dimensions: [],
    ...def,
  });
}

const d = (label, value, fid) => ({ label, value, fid });

// ───────────────────────── ESTRUTURA ─────────────────────────
add({
  id: 'block', type: 'block', name: 'Bloco do motor', systems: ['estrutura'], stage: 8, casing: true,
  material: 'Ferro fundido cinzento',
  dimensions: [d('Diâmetro dos cilindros', '81,0 mm', 'doc'), d('Entre-centros', '88 mm', 'doc'), d('Altura (deck)', '220 mm', 'est')],
  function: 'Estrutura principal: aloja os quatro cilindros, apoia o virabrequim e recebe o cabeçote.',
  location: 'Centro do motor, entre o cabeçote e o cárter.',
  connections: ['head-gasket', 'crankshaft', 'oil-pan', 'water-pump'],
  how: 'Os pistões deslizam nas paredes dos cilindros. Ao redor deles circula água; furos internos levam óleo aos mancais.',
  importance: 'Define a cilindrada e suporta todas as forças da combustão — no turbo, bem maiores que no motor aspirado.',
  failure: 'Trinca, ovalização ou riscos nos cilindros: perda de compressão, consumo de óleo, mistura de água e óleo.',
});
add({
  id: 'oil-galleries', type: 'oilGalleries', name: 'Galerias de lubrificação', systems: ['lubrificacao'], stage: 8,
  material: 'Canais usinados no ferro fundido (mostrados como tubos)',
  function: 'Distribuem óleo sob pressão aos mancais, ao eixo intermediário, ao cabeçote e ao turbo.',
  location: 'Interior da parede lateral do bloco; traçado esquemático.',
  connections: ['oil-filter', 'crankshaft', 'camshaft', 'turbo-oil-feed'],
  how: 'O óleo filtrado entra na galeria principal e segue por furos até cada ponto lubrificado.',
  importance: 'Sem pressão de óleo os mancais fundem em segundos.',
  failure: 'Entupimento por borra: falta localizada de óleo e bronzinas danificadas.',
});
add({
  id: 'water-jacket', type: 'waterJacket', name: 'Galerias de arrefecimento', systems: ['arrefecimento'], stage: 8,
  material: 'Cavidades fundidas (volume do líquido mostrado translúcido)',
  function: 'Envolvem os cilindros com líquido de arrefecimento.',
  location: 'Entre os cilindros e a parede externa do bloco.',
  connections: ['water-pump', 'head', 'block'],
  how: 'A bomba empurra o líquido pelo bloco; ele sobe pela junta até o cabeçote e sai para o radiador.',
  importance: 'Evita deformação e detonação.',
  failure: 'Corrosão e depósitos reduzem a troca de calor: superaquecimento.',
});

// ───────────────────────── CONJUNTO MÓVEL ─────────────────────────
add({
  id: 'crankshaft', type: 'crankshaft', name: 'Virabrequim', systems: ['movel'], stage: 7, order: 3,
  remove: [0, -520, 0], explode: [0, -330, 0],
  material: 'Ferro nodular / aço (conforme versão)',
  dimensions: [d('Curso', '77,4 mm', 'doc'), d('Raio da manivela', '38,7 mm', 'doc'), d('Munhões', '54,0 mm', 'fraca'), d('Moentes', '47,8 mm', 'fraca')],
  function: 'Converte o movimento alternado dos pistões em rotação.',
  location: 'Parte inferior do bloco, apoiado em 5 mancais.',
  connections: ['rod-1', 'rod-2', 'rod-3', 'rod-4', 'flywheel', 'sprocket-crank', 'crank-pulley'],
  how: 'Os moentes 1-4 e 2-3 ficam defasados em 180°. Cada biela empurra seu moente, gerando torque.',
  importance: 'Transmite toda a potência ao câmbio e sincroniza o motor.',
  failure: 'Folga nos mancais (batida), empeno ou trinca; vibração e queda de pressão de óleo.',
});

const rodSystems = ['movel'];
for (let i = 0; i < 4; i++) {
  const n = i + 1;
  const side = i < 2 ? 1 : -1;
  const zx = (1.5 - i) * 70;
  add({
    id: `piston-${n}`, type: 'piston', params: { cyl: i }, name: `Pistão ${n}`, systems: rodSystems, stage: 6, order: 3 + i * 0.6,
    remove: [0, 500, zx], explode: [0, 330, zx * 0.3], origin: 'substituido',
    material: 'Liga de alumínio (forjado na preparação)',
    dimensions: [d('Diâmetro nominal', '81,0 mm', 'doc'), d('Altura de compressão', '37,3 mm', 'est'), d('Rebaixo na cabeça', 'reduz taxa p/ turbo', 'prep')],
    function: `Recebe a pressão da combustão no cilindro ${n}.`,
    location: `Cilindro ${n} (1 = lado da correia dentada).`,
    connections: [`pin-${n}`, `rings-${n}`, `rod-${n}`],
    how: 'Sobe e desce duas vezes a cada ciclo de 720°, executando admissão, compressão, expansão e escape.',
    importance: 'É a parede móvel da câmara. No turbo, folga e taxa corretas evitam detonação.',
    failure: 'Furo ou trinca por detonação, engripamento por superaquecimento.',
  });
  add({
    id: `rings-${n}`, type: 'rings', params: { cyl: i }, name: `Anéis de segmento ${n}`, systems: rodSystems, stage: 6, order: 3 + i * 0.6,
    remove: [0, 500, zx], explode: [0, 430, zx * 0.3], origin: 'substituido',
    material: 'Ferro fundido / aço com revestimento',
    dimensions: [d('Quantidade', '2 de compressão + 1 de óleo', 'eng')],
    function: 'Vedam a câmara, transferem calor ao cilindro e raspam o excesso de óleo.',
    location: `Canaletas do pistão ${n}.`,
    connections: [`piston-${n}`, 'block'],
    how: 'A tensão do anel e a pressão dos gases o pressionam contra a parede.',
    importance: 'Sem vedação não há compressão.',
    failure: 'Fumaça azulada, consumo de óleo, pressurização do cárter.',
  });
  add({
    id: `pin-${n}`, type: 'pin', params: { cyl: i }, name: `Pino do pistão ${n}`, systems: rodSystems, stage: 6, order: 3 + i * 0.6,
    remove: [260, 500, zx], explode: [190, 250, zx * 0.3],
    material: 'Aço cementado',
    dimensions: [d('Diâmetro', '20 mm', 'fraca'), d('Comprimento', '64 mm', 'est')],
    function: 'Articula o pistão com o pé da biela.',
    location: `Cubos do pistão ${n}.`,
    connections: [`piston-${n}`, `rod-${n}`],
    how: 'Permite a biela oscilar enquanto o pistão se move em linha reta.',
    importance: 'Transmite toda a força do pistão.',
    failure: 'Folga causa batida metálica; trava solta risca o cilindro.',
  });
  add({
    id: `rod-${n}`, type: 'rod', params: { cyl: i }, name: `Biela ${n}`, systems: rodSystems, stage: 6, order: 3 + i * 0.6,
    remove: [0, 380, zx], explode: [0, 90, zx * 0.3], origin: 'substituido',
    material: 'Aço forjado (perfil I)',
    dimensions: [d('Centro a centro', '144 mm', 'fraca')],
    function: 'Liga o pistão ao moente do virabrequim.',
    location: `Entre o pistão ${n} e o moente ${n}.`,
    connections: [`pin-${n}`, `rodcap-${n}`, 'crankshaft'],
    how: 'A cabeça gira com o moente e o pé oscila no pino.',
    importance: 'Suporta compressão na expansão e tração no ponto morto superior em alta rotação.',
    failure: 'Empeno por calço hidráulico ou excesso de pressão; quebra destrói o bloco.',
  });
  add({
    id: `rodcap-${n}`, type: 'rodCap', params: { cyl: i }, name: `Capa e bronzina de biela ${n}`, systems: rodSystems, stage: 6, order: 1 + i * 0.3,
    remove: [0, -420, zx], explode: [0, -130, zx * 0.3],
    material: 'Aço (capa) + bronzina trimetálica',
    function: 'Fecha a cabeça da biela sobre o moente, com filme de óleo.',
    location: `Parte inferior da biela ${n}.`,
    connections: [`rod-${n}`, 'crankshaft'],
    how: 'Dois parafusos apertados com torque controlado; a bronzina trabalha sobre uma película de óleo.',
    importance: 'Ponto de maior carga de lubrificação do motor.',
    failure: 'Bronzina “rodada”: batida forte e perda do virabrequim.',
  });
}
const mainZName = ['dianteiro', '2º', 'central', '4º', 'traseiro'];
for (let i = 0; i < 5; i++) {
  add({
    id: `maincap-${i + 1}`, type: 'mainCap', params: { index: i }, name: `Capa de mancal ${i + 1}`, systems: ['movel', 'estrutura'], stage: 7, order: 1 + i * 0.15,
    remove: [0, -760, (2 - i) * 40], explode: [0, -520, (2 - i) * 25],
    material: 'Ferro fundido',
    function: `Prende o virabrequim no mancal ${mainZName[i]}.`,
    location: 'Sob o virabrequim, parafusada ao bloco.',
    connections: ['block', 'crankshaft', `mainbearing-${i + 1}`],
    how: 'Usinada junto com o bloco: a posição e o sentido não podem ser trocados.',
    importance: 'Mantém o alinhamento do virabrequim.',
    failure: 'Aperto errado ou inversão: travamento ou folga excessiva.',
  });
  add({
    id: `mainbearing-${i + 1}`, type: 'mainBearing', params: { index: i }, name: `Bronzinas de mancal ${i + 1}`, systems: ['movel', 'lubrificacao'], stage: 7, order: 2 + i * 0.15,
    remove: [240, -620, (2 - i) * 40], explode: [210, -420, (2 - i) * 25],
    material: 'Aço revestido com liga antifricção',
    dimensions: [d('Diâmetro de trabalho', '54,0 mm', 'fraca')],
    function: 'Superfície de deslizamento do virabrequim.',
    location: `Mancal ${mainZName[i]}.`,
    connections: ['crankshaft', `maincap-${i + 1}`, 'oil-galleries'],
    how: 'Flutuam o munhão sobre óleo pressurizado (lubrificação hidrodinâmica).',
    importance: 'Evitam contato metal com metal.',
    failure: 'Desgaste reduz a pressão de óleo e gera batida grave.',
  });
}
add({
  id: 'flywheel', type: 'flywheel', name: 'Volante do motor', systems: ['movel'], stage: 7, order: 0,
  remove: [0, 0, -520], explode: [0, 0, -360],
  material: 'Ferro fundido com cremalheira de aço',
  dimensions: [d('Diâmetro externo', '≈ 260 mm', 'est')],
  function: 'Armazena energia de rotação, suaviza o funcionamento e recebe a embreagem e o motor de partida.',
  location: 'Traseira do virabrequim.',
  connections: ['crankshaft'],
  how: 'A inércia mantém o giro entre os tempos de combustão. Embreagem não modelada.',
  importance: 'Sem ele a marcha lenta seria instável.',
  failure: 'Cremalheira gasta (partida patina) ou superfície de atrito empenada.',
});

// ───────────────────────── CABEÇOTE ─────────────────────────
add({
  id: 'head-gasket', type: 'headGasket', name: 'Junta do cabeçote', systems: ['estrutura'], stage: 5, order: 3,
  remove: [0, 500, 0], explode: [0, 540, 0], origin: 'substituido',
  material: 'Metálica multicamada (preparação)',
  dimensions: [d('Espessura', '≈ 1,5 mm (pode reduzir a taxa)', 'prep')],
  function: 'Veda combustão, óleo e água entre bloco e cabeçote.',
  location: 'Sobre o deck do bloco.',
  connections: ['block', 'head'],
  how: 'É esmagada pelo aperto dos parafusos em sequência.',
  importance: 'Ponto crítico em motores turbo.',
  failure: 'Queima: fumaça branca, bolhas no reservatório, superaquecimento.',
});
add({
  id: 'head', type: 'head', name: 'Cabeçote', systems: ['valvulas'], stage: 5, order: 2, casing: true,
  remove: [0, 620, 0], explode: [0, 660, 0],
  material: 'Liga de alumínio',
  dimensions: [d('Válvulas por cilindro', '2', 'doc'), d('Dutos', 'admissão e escape do mesmo lado', 'eng')],
  function: 'Fecha os cilindros, forma as câmaras e abriga o comando e as válvulas.',
  location: 'Sobre o bloco.',
  connections: ['head-gasket', 'camshaft', 'intake-manifold', 'exhaust-manifold', 'spark-plug-1'],
  how: 'Os dutos levam o ar às válvulas de admissão e retiram os gases pelas de escape.',
  importance: 'Determina o quanto o motor “respira”.',
  failure: 'Empeno ou trinca por superaquecimento: perda de vedação.',
});
add({
  id: 'head-bolts', type: 'headBolts', name: 'Parafusos do cabeçote', systems: ['estrutura'], stage: 5, order: 1,
  remove: [0, 780, 0], explode: [-260, 700, 0], origin: 'substituido',
  material: 'Aço de alta resistência (prisioneiros opcionais no turbo)',
  dimensions: [d('Quantidade', '10', 'eng')],
  function: 'Prendem o cabeçote ao bloco.',
  location: 'Duas fileiras ao longo do cabeçote.',
  connections: ['head', 'block'],
  how: 'Apertados por torque + ângulo, do centro para as pontas.',
  importance: 'Mantêm a junta vedada contra a pressão do turbo.',
  failure: 'Esticados ou frouxos: junta queimada.',
});
add({
  id: 'valve-cover', type: 'valveCover', name: 'Tampa de válvulas', systems: ['valvulas'], stage: 5, order: 0, casing: true,
  remove: [0, 930, 0], explode: [0, 1120, 0],
  material: 'Chapa de aço / alumínio',
  function: 'Protege o comando e retém o óleo do cabeçote.',
  location: 'Topo do motor.',
  connections: ['head', 'camshaft'],
  how: 'Vedada por junta; tem o bocal de abastecimento de óleo.',
  importance: 'Evita vazamentos e contaminação.',
  failure: 'Junta ressecada: vazamento de óleo sobre o coletor de escape.',
});
add({
  id: 'camshaft', type: 'camshaft', name: 'Comando de válvulas', systems: ['valvulas', 'distribuicao'], stage: 5, order: 0.6,
  remove: [0, 860, 0], explode: [0, 980, 0], origin: 'opcional',
  material: 'Ferro fundido com cames endurecidos',
  dimensions: [d('Cames', '8', 'eng'), d('Levante', '10 mm', 'est'), d('Rotação', '½ da do virabrequim', 'doc')],
  function: 'Abre cada válvula no momento certo.',
  location: 'No topo do cabeçote, apoiado em 5 mancais.',
  connections: ['sprocket-cam', 'lifter-in-1', 'lifter-ex-1', 'cam-caps'],
  how: 'Cada came empurra um tucho; a mola fecha a válvula quando o came passa.',
  importance: 'Define o enchimento dos cilindros e o sincronismo.',
  failure: 'Cames gastos: perda de potência e ruído.',
});
add({
  id: 'cam-caps', type: 'camCaps', name: 'Capas do comando', systems: ['valvulas'], stage: 5, order: 0.4,
  remove: [0, 900, 0], explode: [260, 1000, 0],
  material: 'Alumínio',
  function: 'Prendem o comando ao cabeçote.',
  location: 'Sobre os 5 mancais do comando.',
  connections: ['camshaft', 'head'],
  how: 'Usinadas junto com o cabeçote e numeradas.',
  importance: 'Folga correta mantém o filme de óleo.',
  failure: 'Aperto fora de sequência pode trincar o comando.',
});
for (let i = 0; i < 4; i++) {
  for (const kind of ['in', 'ex']) {
    const n = i + 1;
    const label = kind === 'in' ? 'admissão' : 'escape';
    const z = (valveZ(i, kind) - CYL_Z[i]) * 2;
    const p = { cyl: i, kind };
    const base = { params: p, systems: ['valvulas'], stage: 5, order: 2 };
    const move = (y, x = 0) => ({ remove: [0, 620, 0], explode: [x, y, z * 0.8] });
    add({
      ...base, ...move(880, kind === 'in' ? 40 : -40), id: `lifter-${kind}-${n}`, type: 'lifter', name: `Tucho de ${label} ${n}`, origin: 'opcional',
      material: 'Aço (copo)',
      dimensions: [d('Diâmetro', '35 mm', 'est'), d('Tipo', 'mecânico ou hidráulico conforme o ano', 'eng')],
      function: 'Transmite o movimento do came à válvula.',
      location: `Entre o came e a haste da válvula de ${label} do cilindro ${n}.`,
      connections: ['camshaft', `valve-${kind}-${n}`],
      how: 'Desliza em seu alojamento; o came atua direto sobre ele, sem balancins.',
      importance: 'Mantém a folga de válvulas sob controle.',
      failure: 'Batida de tucho, folga fora do especificado, perda de abertura.',
    });
    add({
      ...base, ...move(810), id: `spring-${kind}-${n}`, type: 'spring', name: `Mola e prato da válvula de ${label} ${n}`, origin: 'substituido',
      material: 'Aço mola (reforçada na preparação)',
      function: 'Fecha a válvula e mantém o contato com o came.',
      location: `Em volta da haste, cilindro ${n}.`,
      connections: [`valve-${kind}-${n}`, `lifter-${kind}-${n}`, `seal-${kind}-${n}`],
      how: 'É comprimida pelo came e devolve a válvula à sede; travas cônicas prendem o prato.',
      importance: 'Em alta rotação ou pressão, mola fraca deixa a válvula “flutuar”.',
      failure: 'Flutuação de válvulas, contato com o pistão, quebra.',
    });
    add({
      ...base, ...move(740, kind === 'in' ? 55 : -55), id: `seal-${kind}-${n}`, type: 'valveSeal', name: `Retentor da válvula de ${label} ${n}`,
      material: 'Elastômero (FKM)',
      function: 'Impede o óleo de descer pela haste.',
      location: 'No topo da guia.',
      connections: [`guide-${kind}-${n}`, `valve-${kind}-${n}`],
      how: 'Um lábio raspa o excesso de óleo da haste.',
      importance: 'Controla o consumo de óleo.',
      failure: 'Fumaça azul na partida.',
    });
    add({
      ...base, ...move(700, kind === 'in' ? 75 : -75), id: `guide-${kind}-${n}`, type: 'valveGuide', name: `Guia da válvula de ${label} ${n}`,
      material: 'Liga de bronze / ferro fundido',
      function: 'Guia a haste e conduz calor ao cabeçote.',
      location: 'Prensada no cabeçote.',
      connections: ['head', `valve-${kind}-${n}`],
      how: 'A haste desliza dentro dela com folga mínima.',
      importance: 'Garante que a válvula assente alinhada.',
      failure: 'Folga: consumo de óleo e sede queimada.',
    });
    add({
      ...base, ...move(540), id: `valve-${kind}-${n}`, type: 'valve', name: `Válvula de ${label} ${n}`,
      origin: kind === 'ex' ? 'substituido' : 'original',
      material: kind === 'ex' ? 'Aço inoxidável / liga para alta temperatura' : 'Aço',
      dimensions: [d('Diâmetro da cabeça', kind === 'in' ? '38 mm' : '33 mm', 'fraca'), d('Haste', '7 mm', 'est')],
      function: kind === 'in' ? 'Permite a entrada de ar (e combustível) no cilindro.' : 'Permite a saída dos gases queimados.',
      location: `Câmara do cilindro ${n}.`,
      connections: [`lifter-${kind}-${n}`, `spring-${kind}-${n}`, `guide-${kind}-${n}`],
      how: kind === 'in' ? 'Abre pouco antes do PMS e fecha depois do PMI.' : 'Abre antes do PMI de expansão e fecha logo após o PMS.',
      importance: 'Vedação perfeita é indispensável à compressão.',
      failure: kind === 'ex' ? 'Queima da sede por calor ou mistura pobre.' : 'Carbonização, empeno por contato com o pistão.',
    });
  }
}

// ───────────────────────── DISTRIBUIÇÃO ─────────────────────────
add({
  id: 'timing-cover', type: 'timingCover', name: 'Capas da correia dentada', systems: ['distribuicao'], stage: 4, order: 0, casing: true,
  remove: [0, 60, 620], explode: [-420, 120, 520],
  material: 'Plástico reforçado (mostrado translúcido)',
  function: 'Protege a correia de poeira, óleo e objetos.',
  location: 'Frente do motor.',
  connections: ['timing-belt'],
  how: 'Encaixada e parafusada sobre a distribuição.',
  importance: 'Aumenta a vida da correia.',
  failure: 'Ausente ou quebrada: contaminação da correia.',
});
add({
  id: 'timing-belt', type: 'timingBelt', name: 'Correia dentada', systems: ['distribuicao'], stage: 4, order: 1.5,
  remove: [0, 0, 560], explode: [0, 0, 470],
  material: 'Borracha HNBR com cordonéis de fibra',
  dimensions: [d('Passo', '9,525 mm', 'est'), d('Dentes das polias', '22 (virabrequim) / 44 (comando)', 'est')],
  function: 'Sincroniza virabrequim, eixo intermediário e comando.',
  location: 'Frente do motor.',
  connections: ['sprocket-crank', 'sprocket-int', 'sprocket-cam', 'tensioner'],
  how: 'Os dentes impedem escorregamento: comando e eixo intermediário giram à metade do virabrequim.',
  importance: 'O sincronismo evita colisão de válvulas e pistões. Troca periódica obrigatória.',
  failure: 'Rompimento: motor para e pode haver empeno de válvulas.',
});
add({
  id: 'tensioner', type: 'tensioner', name: 'Tensor da correia', systems: ['distribuicao'], stage: 4, order: 1,
  remove: [260, 0, 520], explode: [200, 0, 420],
  material: 'Aço com rolamento',
  function: 'Mantém a tensão correta da correia.',
  location: 'No lado frouxo da correia. Posição estimada.',
  connections: ['timing-belt', 'block'],
  how: 'Polia sobre excêntrico ajustável.',
  importance: 'Tensão errada encurta a vida ou permite salto de dente.',
  failure: 'Rolamento ruidoso ou travado; correia salta.',
});
add({
  id: 'sprocket-crank', type: 'sprocket', params: { which: 'crank' }, name: 'Engrenagem do virabrequim', systems: ['distribuicao'], stage: 4, order: 3,
  remove: [0, -140, 450], explode: [0, -100, 350],
  material: 'Aço sinterizado',
  dimensions: [d('Dentes', '22', 'est')],
  function: 'Aciona a correia dentada.', location: 'Ponta dianteira do virabrequim.',
  connections: ['crankshaft', 'timing-belt'],
  how: 'Chavetada: sua posição define o ponto do motor.',
  importance: 'Referência de sincronismo.', failure: 'Chaveta cisalhada: motor fora de ponto.',
});
add({
  id: 'sprocket-cam', type: 'sprocket', params: { which: 'cam' }, name: 'Engrenagem do comando', systems: ['distribuicao', 'valvulas'], stage: 4, order: 2.5,
  remove: [0, 180, 470], explode: [0, 1000, 320],
  material: 'Aço sinterizado',
  dimensions: [d('Dentes', '44 (dobro do virabrequim)', 'est'), d('Relação', '2:1', 'doc')],
  function: 'Gira o comando à metade da rotação do motor.', location: 'Ponta dianteira do comando.',
  connections: ['camshaft', 'timing-belt'],
  how: 'Marcas de sincronismo devem coincidir com as do virabrequim.',
  importance: 'Define a abertura das válvulas.', failure: 'Fora de marca: falhas, perda de potência, colisão.',
});
add({
  id: 'sprocket-int', type: 'sprocket', params: { which: 'int' }, name: 'Engrenagem do eixo intermediário', systems: ['distribuicao'], stage: 4, order: 2.7,
  remove: [-300, 0, 470], explode: [-230, 0, 360],
  material: 'Aço sinterizado',
  dimensions: [d('Relação', '2:1', 'eng')],
  function: 'Gira o eixo que aciona distribuidor e bomba de óleo.', location: 'Lateral dianteira do bloco.',
  connections: ['intermediate-shaft', 'timing-belt'],
  how: 'Gira à metade da rotação do virabrequim.',
  importance: 'O ponto de ignição depende dela.', failure: 'Montagem errada: ponto de ignição deslocado.',
});
add({
  id: 'intermediate-shaft', type: 'intermediateShaft', name: 'Eixo intermediário', systems: ['distribuicao', 'lubrificacao'], stage: 7, order: 4,
  remove: [-420, 0, 260], explode: [-380, 0, 0],
  material: 'Aço com engrenagem helicoidal',
  function: 'Transmite movimento ao distribuidor e à bomba de óleo.',
  location: 'Lateral do bloco, paralelo ao virabrequim.',
  connections: ['sprocket-int', 'distributor', 'oil-pump'],
  how: 'Uma engrenagem helicoidal muda o eixo de rotação para a vertical.',
  importance: 'Sem ele não há pressão de óleo nem faísca.',
  failure: 'Desgaste da engrenagem: ponto instável e queda de pressão.',
});

// ───────────────────────── TURBO ─────────────────────────
const turbo = { systems: ['turbo'], stage: 2, origin: 'adicional' };
add({
  ...turbo, id: 'air-filter', type: 'airFilter', name: 'Filtro de ar', order: 0,
  remove: [420, 250, 420], explode: [380, 120, 330],
  material: 'Papel/algodão plissado',
  function: 'Retém partículas antes do compressor.', location: 'Entrada de ar, à frente do turbo. Posição estimada.',
  connections: ['intake-duct'],
  how: 'O ar atravessa o elemento filtrante; no esportivo, formato cônico.',
  importance: 'Areia destrói as pás do compressor.', failure: 'Sujo: perda de potência. Rasgado: desgaste do compressor.',
});
add({
  ...turbo, id: 'intake-duct', type: 'intakeDuct', name: 'Duto do filtro ao compressor', order: 0.3,
  remove: [460, 180, 300], explode: [330, 90, 260],
  material: 'Silicone / alumínio', function: 'Leva o ar filtrado ao compressor.', location: 'Entre filtro e turbo.',
  connections: ['air-filter', 'compressor-housing'], how: 'Duto liso de grande diâmetro para pouca restrição.',
  importance: 'Depressão aqui: precisa ser rígido.', failure: 'Colapso ou furo: entrada de sujeira.',
});
add({
  ...turbo, id: 'charge-pipe-hot', type: 'chargePipeHot', name: 'Tubulação compressor → intercooler', order: 0.6,
  remove: [520, -80, 360], explode: [360, -200, 260],
  material: 'Alumínio/aço com mangotes de silicone', function: 'Conduz o ar comprimido e quente.',
  location: 'Saída do compressor até o intercooler.', connections: ['compressor-housing', 'intercooler'],
  how: 'Unida por mangotes e abraçadeiras.', importance: 'Precisa vedar sob pressão.',
  failure: 'Mangote solto: queda súbita de pressão.',
});
add({
  ...turbo, id: 'intercooler', type: 'intercooler', name: 'Intercooler ar-ar', order: 1, external: true,
  remove: [0, -100, 620], explode: [0, -60, 520],
  material: 'Alumínio aletado', dimensions: [d('Núcleo', '≈ 420 × 180 × 60 mm', 'est')],
  function: 'Resfria o ar comprimido, aumentando sua densidade.', location: 'À frente do radiador.',
  connections: ['charge-pipe-hot', 'charge-pipe-cold'],
  how: 'O ar comprimido passa por canais cujas aletas trocam calor com o vento externo.',
  importance: 'Ar mais frio = mais massa de ar e menos risco de detonação.',
  failure: 'Vazamento ou aletas obstruídas: menor potência e detonação.',
});
add({
  ...turbo, id: 'charge-pipe-cold', type: 'chargePipeCold', name: 'Tubulação intercooler → admissão', order: 1.2,
  remove: [-200, 560, 460], explode: [-100, 420, 420],
  material: 'Alumínio com mangotes', function: 'Leva o ar resfriado ao corpo de borboleta.',
  location: 'Do intercooler ao coletor de admissão.', connections: ['intercooler', 'throttle-body', 'blow-off'],
  how: 'Fica pressurizada quando há carga.', importance: 'Menor volume = resposta mais rápida.',
  failure: 'Vazamento: mistura errada e turbo sobregirando.',
});
add({
  ...turbo, id: 'blow-off', type: 'blowOff', name: 'Válvula de alívio (blow-off)', order: 1.3,
  remove: [380, 520, 320], explode: [320, 430, 350],
  material: 'Alumínio', function: 'Alivia a pressão quando o acelerador é fechado.',
  location: 'Na tubulação antes da borboleta.', connections: ['charge-pipe-cold', 'intake-manifold'],
  how: 'Um diafragma ligado ao vácuo do coletor abre a válvula ao soltar o pedal.',
  importance: 'Evita surto do compressor (compressor surge).',
  failure: 'Travada aberta: não enche. Travada fechada: surto e desgaste dos mancais.',
});
add({
  ...turbo, id: 'compressor-housing', type: 'compressorHousing', name: 'Carcaça fria (compressor)', order: 3, casing: true,
  remove: [430, 120, 330], explode: [430, 0, 260],
  material: 'Alumínio fundido em voluta', function: 'Coleta o ar acelerado pelo rotor e o converte em pressão.',
  location: 'Lado dianteiro do turbo.', connections: ['compressor-wheel', 'intake-duct', 'charge-pipe-hot'],
  how: 'A seção crescente da voluta reduz a velocidade e aumenta a pressão.',
  importance: 'Define o mapa de eficiência.', failure: 'Riscos internos indicam eixo com folga.',
});
add({
  ...turbo, id: 'compressor-wheel', type: 'compressorWheel', name: 'Rotor compressor', order: 4,
  remove: [430, 0, 210], explode: [430, -20, 160],
  material: 'Alumínio usinado', dimensions: [d('Diâmetro', '≈ 70 mm', 'est'), d('Rotação', 'até ~150.000 rpm', 'est')],
  function: 'Aspira e acelera o ar.', location: 'Na ponta fria do eixo.', connections: ['turbo-shaft', 'compressor-housing'],
  how: 'As pás curvas lançam o ar radialmente.', importance: 'Produz a sobrealimentação.',
  failure: 'Pás lascadas por objeto aspirado: vibração e assobio.',
});
add({
  ...turbo, id: 'center-housing', type: 'centerHousing', name: 'Carcaça central', order: 4, casing: true,
  remove: [430, 0, 0], explode: [430, 0, 0],
  material: 'Ferro fundido', function: 'Sustenta mancais e eixo, com passagens de óleo.',
  location: 'Entre as carcaças quente e fria.', connections: ['turbo-bearings', 'turbo-oil-feed', 'turbo-oil-drain'],
  how: 'Óleo entra por cima e retorna por gravidade por baixo.', importance: 'Isola o calor da turbina.',
  failure: 'Retorno obstruído: óleo vaza para admissão/escape.',
});
add({
  ...turbo, id: 'turbo-bearings', type: 'turboBearings', name: 'Mancais do turbo', order: 4,
  remove: [430, 200, 0], explode: [430, 190, 0],
  material: 'Bronze (mancais flutuantes + escora)', function: 'Apoiam o eixo em filme de óleo.',
  location: 'Dentro da carcaça central.', connections: ['turbo-shaft', 'center-housing'],
  how: 'Buchas flutuantes giram sobre óleo, sem contato metálico em regime.',
  importance: 'Suportam rotações altíssimas.', failure: 'Falta de óleo ou desligamento a quente: folga, fumaça e quebra.',
});
add({
  ...turbo, id: 'turbo-shaft', type: 'turboShaft', name: 'Eixo central do turbo', order: 4,
  remove: [430, -190, 0], explode: [430, -190, 0],
  material: 'Aço', function: 'Transmite a rotação da turbina ao compressor.',
  location: 'Atravessa a carcaça central.', connections: ['turbine-wheel', 'compressor-wheel', 'turbo-bearings'],
  how: 'Turbina e compressor giram solidários, na mesma rotação.', importance: 'É a ligação mecânica do turbo.',
  failure: 'Empeno ou quebra: turbo inoperante.',
});
add({
  ...turbo, id: 'turbine-wheel', type: 'turbineWheel', name: 'Rotor da turbina', order: 4,
  remove: [430, 0, -210], explode: [430, -20, -160],
  material: 'Superliga de níquel (Inconel)', dimensions: [d('Diâmetro', '≈ 58 mm', 'est')],
  function: 'Extrai energia dos gases de escape.', location: 'Na ponta quente do eixo.',
  connections: ['turbo-shaft', 'turbine-housing'],
  how: 'Os gases entram pela periferia e saem pelo centro, girando o rotor.',
  importance: 'É o “motor” do compressor.', failure: 'Pás erodidas ou trincadas por temperatura excessiva.',
});
add({
  ...turbo, id: 'turbine-housing', type: 'turbineHousing', name: 'Carcaça quente (turbina)', order: 3, casing: true,
  remove: [430, -60, -330], explode: [430, 0, -270],
  material: 'Ferro fundido nodular', function: 'Direciona os gases ao rotor.',
  location: 'Lado traseiro do turbo, no coletor de escape.', connections: ['exhaust-manifold', 'turbine-wheel', 'downpipe', 'wastegate'],
  how: 'A voluta de seção decrescente acelera os gases contra as pás.', importance: 'A relação A/R define quando o turbo “enche”.',
  failure: 'Trincas térmicas e vazamentos.',
});
add({
  ...turbo, id: 'wastegate', type: 'wastegate', name: 'Wastegate (válvula)', order: 2.5,
  remove: [580, -150, -200], explode: [620, -120, -180],
  material: 'Aço inoxidável', function: 'Desvia gases da turbina para limitar a pressão.',
  location: 'Na saída da carcaça quente.', connections: ['wastegate-actuator', 'turbine-housing'],
  how: 'Aberta, parte do escape contorna o rotor.', importance: 'Protege o motor contra excesso de pressão.',
  failure: 'Travada fechada: sobrepressão. Aberta: turbo não enche.',
});
add({
  ...turbo, id: 'wastegate-actuator', type: 'actuator', name: 'Atuador da wastegate', order: 2.2,
  remove: [620, 150, 120], explode: [640, 170, 100],
  material: 'Aço, diafragma e mola', dimensions: [d('Pressão de mola', 'define o alvo (0,3–1,0 bar)', 'prep')],
  function: 'Abre a wastegate quando a pressão atinge o alvo.', location: 'Preso à carcaça fria.',
  connections: ['wastegate', 'compressor-housing'],
  how: 'A pressão do compressor empurra o diafragma contra a mola e move a haste.',
  importance: 'Controla a pressão máxima.', failure: 'Diafragma furado: pressão descontrolada.',
});
add({
  ...turbo, id: 'turbo-oil-feed', type: 'oilFeed', name: 'Linha de alimentação de óleo do turbo', order: 0, systems: ['turbo', 'lubrificacao'],
  remove: [300, 420, -180], explode: [220, 300, -160],
  material: 'Malha de aço trançado', function: 'Leva óleo sob pressão aos mancais do turbo.',
  location: 'Do bloco ao topo da carcaça central.', connections: ['oil-galleries', 'center-housing'],
  how: 'Deriva de uma tomada de pressão do motor.', importance: 'Sem óleo o turbo dura segundos.',
  failure: 'Entupida: mancais queimados. Rompida: vazamento sobre o escape (risco de incêndio).',
});
add({
  ...turbo, id: 'turbo-oil-drain', type: 'oilDrain', name: 'Linha de retorno de óleo do turbo', order: 0, systems: ['turbo', 'lubrificacao'],
  remove: [300, -320, 0], explode: [220, -340, 0],
  material: 'Tubo de grande diâmetro', function: 'Devolve o óleo ao cárter por gravidade.',
  location: 'Sob a carcaça central até o cárter.', connections: ['center-housing', 'oil-pan'],
  how: 'Sem pressão: precisa descer sem sifões.', importance: 'Evita afogar os mancais.',
  failure: 'Obstruída: fumaça azul e vazamento pelos selos.',
});

// ───────────────────────── COLETORES / ALIMENTAÇÃO ─────────────────────────
add({
  id: 'intake-manifold', type: 'intakeManifold', name: 'Coletor de admissão', systems: ['alimentacao', 'turbo'], stage: 3, order: 1.5, casing: true,
  remove: [520, 260, 0], explode: [560, 260, 0], origin: 'substituido',
  material: 'Alumínio com plenum', function: 'Distribui o ar pressurizado aos quatro cilindros.',
  location: 'Lado direito na tela frontal (+X), acima do escape.', connections: ['head', 'throttle-body', 'injector-1'],
  how: 'O plenum estabiliza a pressão e os condutos alimentam cada duto.',
  importance: 'Equaliza o enchimento entre cilindros.', failure: 'Vazamento: marcha lenta irregular e mistura pobre.',
});
add({
  id: 'throttle-body', type: 'throttleBody', name: 'Corpo de borboleta', systems: ['alimentacao', 'turbo'], stage: 3, order: 1,
  remove: [520, 300, 330], explode: [560, 300, 300], origin: 'substituido',
  material: 'Alumínio e latão', function: 'Controla a quantidade de ar admitido.',
  location: 'Na entrada do plenum.', connections: ['charge-pipe-cold', 'intake-manifold'],
  how: 'A borboleta gira conforme o pedal.', importance: 'É o comando de carga do motor.',
  failure: 'Suja ou com eixo folgado: marcha lenta instável.',
});
add({
  id: 'fuel-rail', type: 'fuelRail', name: 'Flauta de combustível', systems: ['alimentacao'], stage: 3, order: 0.3,
  remove: [380, 540, 0], explode: [420, 620, 0], origin: 'adicional',
  material: 'Alumínio', function: 'Alimenta os quatro bicos com pressão uniforme.',
  location: 'Sobre o coletor de admissão.', connections: ['injector-1', 'fuel-regulator', 'fuel-lines'],
  how: 'Recebe da bomba e devolve o excedente pelo regulador.', importance: 'Evita cilindro com mistura pobre.',
  failure: 'Vazamento: risco de incêndio.',
});
add({
  id: 'fuel-regulator', type: 'fuelRegulator', name: 'Regulador de pressão', systems: ['alimentacao'], stage: 3, order: 0,
  remove: [380, 500, -220], explode: [420, 620, -220], origin: 'adicional',
  material: 'Aço/alumínio com diafragma', dimensions: [d('Relação', '1:1 com a pressão do coletor', 'prep')],
  function: 'Mantém a diferença de pressão nos bicos constante.', location: 'Ponta traseira da flauta.',
  connections: ['fuel-rail', 'intake-manifold', 'fuel-lines'],
  how: 'A pressão do turbo soma-se à mola: a pressão de combustível sobe junto.',
  importance: 'Sem compensação o motor empobrece sob pressão.', failure: 'Diafragma furado: mistura errada.',
});
for (let i = 0; i < 4; i++) {
  add({
    id: `injector-${i + 1}`, type: 'injector', params: { cyl: i }, name: `Bico injetor ${i + 1}`, systems: ['alimentacao'], stage: 3, order: 0.6,
    remove: [330, 460, (1.5 - i) * 40], explode: [390, 470, (1.5 - i) * 30], origin: 'adicional',
    material: 'Aço e polímero', function: 'Pulveriza combustível no duto de admissão.',
    location: `Conduto do cilindro ${i + 1}.`, connections: ['fuel-rail', 'ecu', 'intake-manifold'],
    how: 'Um solenoide abre por milissegundos, comandado pela central.',
    importance: 'No turbo precisam de maior vazão.', failure: 'Entupido: mistura pobre e pistão furado.',
  });
}
add({
  id: 'exhaust-manifold', type: 'exhaustManifold', name: 'Coletor de escape', systems: ['escape', 'turbo'], stage: 3, order: 2,
  remove: [620, -80, 0], explode: [260, -30, 0], origin: 'substituido',
  material: 'Ferro fundido ou aço inox', function: 'Junta os gases dos cilindros e suporta o turbo.',
  location: 'Mesmo lado da admissão, abaixo dela.', connections: ['head', 'turbine-housing'],
  how: 'Condutos curtos preservam a energia dos pulsos até a turbina.',
  importance: 'Peça mais quente do motor.', failure: 'Trincas térmicas: assobio e perda de pressão.',
});

// ───────────────────────── ESCAPE ─────────────────────────
add({
  id: 'downpipe', type: 'downpipe', name: 'Downpipe', systems: ['escape'], stage: 2, order: 2, origin: 'adicional',
  remove: [460, -420, -260], explode: [360, -300, -300],
  material: 'Aço inoxidável', function: 'Leva os gases da turbina ao escapamento.',
  location: 'Saída da carcaça quente.', connections: ['turbine-housing', 'lambda', 'exhaust-pipe'],
  how: 'Grande diâmetro reduz a contrapressão após a turbina.', importance: 'Facilita o turbo encher.',
  failure: 'Junta furada: ruído e leitura errada da sonda.',
});
add({
  id: 'lambda', type: 'lambda', name: 'Sonda lambda', systems: ['escape', 'alimentacao'], stage: 2, order: 1, origin: 'adicional',
  remove: [620, -360, -320], explode: [520, -260, -340],
  material: 'Sensor cerâmico em corpo de aço', function: 'Mede o oxigênio residual para controlar a mistura.',
  location: 'No downpipe.', connections: ['downpipe', 'ecu'],
  how: 'Gera um sinal elétrico usado pela central (banda larga na preparação).',
  importance: 'Protege contra mistura pobre.', failure: 'Lenta ou defeituosa: consumo alto ou risco ao motor.',
});
add({
  id: 'exhaust-pipe', type: 'exhaustPipe', name: 'Tubulação e silencioso', systems: ['escape'], stage: 2, order: 2.2, external: true,
  remove: [0, -520, -520], explode: [0, -420, -480],
  material: 'Aço inoxidável / aluminizado', function: 'Conduz os gases para a traseira e reduz o ruído.',
  location: 'Sob o veículo (encurtado na ilustração).', connections: ['downpipe'],
  how: 'Câmaras internas atenuam as ondas sonoras.', importance: 'Segurança: afasta gases da cabine.',
  failure: 'Furos: ruído e entrada de monóxido de carbono.',
});

// ───────────────────────── IGNIÇÃO ─────────────────────────
for (let i = 0; i < 4; i++) {
  add({
    id: `spark-plug-${i + 1}`, type: 'sparkPlug', params: { cyl: i }, name: `Vela de ignição ${i + 1}`, systems: ['ignicao'], stage: 1, order: 2.5, origin: 'substituido',
    remove: [-420, 220, (1.5 - i) * 40], explode: [-430, 560, (1.5 - i) * 30],
    material: 'Aço, cerâmica, eletrodo de cobre/níquel', dimensions: [d('Grau térmico', 'mais fria no turbo', 'prep')],
    function: 'Produz a faísca que inflama a mistura.', location: `Lado oposto aos coletores, cilindro ${i + 1}.`,
    connections: ['ignition-cables', 'head'],
    how: 'Alta tensão salta entre os eletrodos perto do PMS de compressão.',
    importance: 'Momento e grau térmico corretos evitam pré-ignição.', failure: 'Falhas, dificuldade de partida, detonação.',
  });
}
add({
  id: 'ignition-cables', type: 'ignitionCables', name: 'Cabos de vela e de bobina', systems: ['ignicao'], stage: 1, order: 0, origin: 'opcional',
  remove: [-520, 420, 0], explode: [-520, 620, 0],
  material: 'Cobre/carbono com isolação de silicone', function: 'Levam alta tensão da bobina ao distribuidor e às velas.',
  location: 'Lado esquerdo na vista frontal (-X).', connections: ['distributor', 'ignition-coil', 'spark-plug-1'],
  how: 'Conectados conforme a ordem 1-3-4-2.', importance: 'Ordem trocada causa falha grave.',
  failure: 'Fuga de centelha, falhas em dia úmido.',
});
add({
  id: 'distributor', type: 'distributor', name: 'Distribuidor', systems: ['ignicao'], stage: 1, order: 0.8, origin: 'opcional',
  remove: [-520, 160, -100], explode: [-540, 160, -80],
  material: 'Alumínio e polímero', function: 'Entrega a alta tensão à vela certa; fornece sinal de rotação.',
  location: 'Lateral do bloco, acionado pelo eixo intermediário.', connections: ['intermediate-shaft', 'ignition-cables', 'ecu'],
  how: 'O rotor gira à metade da rotação do motor e aponta para cada terminal na ordem de ignição.',
  importance: 'Define o ponto na configuração com distribuidor.', failure: 'Tampa trincada ou rotor gasto: falhas.',
});
add({
  id: 'ignition-coil', type: 'ignitionCoil', name: 'Bobina de ignição', systems: ['ignicao'], stage: 1, order: 0.6, origin: 'opcional',
  remove: [-520, 340, -300], explode: [-560, 340, -250],
  material: 'Enrolamentos de cobre em carcaça selada', function: 'Eleva 12 V para dezenas de milhares de volts.',
  location: 'Fixada na parede corta-fogo (posição ilustrativa).', connections: ['ignition-cables', 'ecu'],
  how: 'Indução eletromagnética quando a corrente do primário é interrompida.', importance: 'No turbo a faísca precisa ser forte.',
  failure: 'Faísca fraca e falhas sob pressão.',
});
add({
  id: 'ecu', type: 'ecu', name: 'Central eletrônica programável', systems: ['ignicao', 'alimentacao'], stage: 1, order: 0.4, origin: 'adicional', external: true,
  remove: [-620, 420, 260], explode: [-620, 420, 260],
  material: 'Caixa de alumínio', function: 'Calcula injeção e ponto de ignição.',
  location: 'Na cabine (posição ilustrativa).', connections: ['injector-1', 'ignition-coil', 'lambda'],
  how: 'Lê rotação, pressão, temperaturas e sonda e consulta mapas.', importance: 'Acerto é o que mantém um turbo vivo.',
  failure: 'Mapa errado: detonação e quebra.',
});

// ───────────────────────── LUBRIFICAÇÃO ─────────────────────────
add({
  id: 'oil-pan', type: 'oilPan', name: 'Cárter', systems: ['lubrificacao'], stage: 6, order: 0, casing: true,
  remove: [0, -640, 0], explode: [0, -900, 0], origin: 'substituido',
  material: 'Chapa de aço (com niple de retorno do turbo)', function: 'Armazena o óleo e fecha o bloco por baixo.',
  location: 'Parte inferior.', connections: ['block', 'oil-pickup', 'turbo-oil-drain'],
  how: 'O óleo retorna por gravidade e é resfriado pela chapa.', importance: 'Reserva de óleo do motor.',
  failure: 'Amassado ou vazamento: falta de óleo.',
});
add({
  id: 'oil-pickup', type: 'oilPickup', name: 'Pescador de óleo', systems: ['lubrificacao'], stage: 6, order: 0.5,
  remove: [-260, -700, 100], explode: [-80, -780, 140],
  material: 'Aço com tela', function: 'Aspira óleo do fundo do cárter.', location: 'Dentro do cárter.',
  connections: ['oil-pump', 'oil-pan'], how: 'A tela retém partículas grandes.', importance: 'Primeiro ponto do circuito.',
  failure: 'Tela entupida: pressão baixa.',
});
add({
  id: 'oil-pump', type: 'oilPump', name: 'Bomba de óleo', systems: ['lubrificacao'], stage: 6, order: 0.8,
  remove: [-420, -520, -60], explode: [-260, -620, -80],
  material: 'Ferro/alumínio, engrenagens', function: 'Pressuriza o óleo para todo o motor.',
  location: 'Dentro do cárter, acionada pelo eixo intermediário.', connections: ['oil-pickup', 'intermediate-shaft', 'oil-filter'],
  how: 'Duas engrenagens transportam o óleo entre os dentes; uma válvula limita a pressão.',
  importance: 'Vital, ainda mais alimentando o turbo.', failure: 'Desgaste: luz de óleo acesa e motor fundido.',
});
add({
  id: 'oil-filter', type: 'oilFilter', name: 'Filtro de óleo', systems: ['lubrificacao'], stage: 1, order: 1.5,
  remove: [-520, -120, -200], explode: [-460, -100, -180],
  material: 'Carcaça de aço e papel', function: 'Retém partículas do óleo.', location: 'Lateral do bloco.',
  connections: ['oil-pump', 'oil-galleries'], how: 'Todo o óleo passa pelo elemento; há válvula de desvio.',
  importance: 'Protege bronzinas e turbo.', failure: 'Saturado: óleo sem filtrar pelo desvio.',
});

// ───────────────────────── ARREFECIMENTO ─────────────────────────
add({
  id: 'water-pump', type: 'waterPump', name: 'Bomba d’água', systems: ['arrefecimento'], stage: 1, order: 2,
  remove: [320, -100, 520], explode: [320, -120, 420],
  material: 'Ferro/alumínio com rotor', function: 'Circula o líquido de arrefecimento.',
  location: 'Frente do bloco, acionada pela correia em V.', connections: ['water-jacket', 'v-belt', 'thermostat'],
  how: 'Rotor centrífugo empurra o líquido para o bloco.', importance: 'Sem circulação há superaquecimento.',
  failure: 'Vazamento pelo selo, rolamento ruidoso, rotor corroído.',
});
add({
  id: 'thermostat', type: 'thermostat', name: 'Válvula termostática', systems: ['arrefecimento'], stage: 1, order: 2.2,
  remove: [420, -300, 420], explode: [420, -300, 420],
  material: 'Latão com elemento de cera', dimensions: [d('Abertura simulada', '80 °C', 'est')],
  function: 'Controla a passagem pelo radiador.', location: 'Na entrada da bomba d’água.',
  connections: ['water-pump', 'hose-lower'], how: 'A cera dilata com o calor e abre a válvula.',
  importance: 'Aquece rápido e estabiliza a temperatura.', failure: 'Travada fechada: ferve. Aberta: motor frio.',
});
add({
  id: 'radiator', type: 'radiator', name: 'Radiador e ventoinha', systems: ['arrefecimento'], stage: 1, order: 1.4, external: true,
  remove: [0, 120, 900], explode: [0, 200, 800],
  material: 'Alumínio/cobre aletado', function: 'Dissipa o calor do líquido para o ar.', location: 'Frente do veículo.',
  connections: ['hose-upper', 'hose-lower', 'expansion-tank'], how: 'Ventoinha elétrica força o ar quando falta vento.',
  importance: 'No turbo, a carga térmica é maior.', failure: 'Vazamento ou entupimento: superaquecimento.',
});
add({
  id: 'hose-upper', type: 'hoseUpper', name: 'Mangueira superior', systems: ['arrefecimento'], stage: 1, order: 0.2, external: true,
  remove: [-500, 480, 200], explode: [-480, 420, 200],
  material: 'Borracha EPDM', function: 'Leva o líquido quente do cabeçote ao radiador.', location: 'Saída traseira do cabeçote.',
  connections: ['head', 'radiator'], how: 'Passa pelo lado do motor até o topo do radiador.', importance: 'Fecha o circuito.',
  failure: 'Ressecada: estouro e perda de água.',
});
add({
  id: 'hose-lower', type: 'hoseLower', name: 'Mangueira inferior', systems: ['arrefecimento'], stage: 1, order: 0.2, external: true,
  remove: [460, -420, 260], explode: [430, -400, 260],
  material: 'Borracha EPDM', function: 'Retorna o líquido frio à bomba.', location: 'Base do radiador ao termostato.',
  connections: ['radiator', 'thermostat'], how: 'Trabalha sob sucção da bomba.', importance: 'Fecha o circuito.',
  failure: 'Colapso ou vazamento.',
});
add({
  id: 'expansion-tank', type: 'expansionTank', name: 'Reservatório de expansão', systems: ['arrefecimento'], stage: 1, order: 1, external: true,
  remove: [-540, 420, 420], explode: [-500, 400, 400],
  material: 'Polímero translúcido', function: 'Acomoda a dilatação do líquido e mantém pressão.',
  location: 'Ao lado do radiador (ilustrativo).', connections: ['radiator'], how: 'Tampa com válvula de pressão.',
  importance: 'Eleva o ponto de ebulição.', failure: 'Tampa fraca: fervura e nível baixo.',
});

// ───────────────────────── ALIMENTAÇÃO EXTERNA ─────────────────────────
add({
  id: 'fuel-tank', type: 'fuelTank', name: 'Tanque de combustível (ilustrativo)', systems: ['alimentacao'], stage: 1, order: 0, external: true,
  remove: [-700, 0, -420], explode: [-520, 0, -380],
  material: 'Chapa / polímero', function: 'Armazena o combustível.', location: 'Na traseira do veículo; aqui aproximado para caber na cena.',
  connections: ['fuel-pump', 'fuel-lines'], how: 'Alimenta a bomba e recebe o retorno.', importance: 'Fonte de combustível.',
  failure: 'Sujeira e água entopem filtro e bicos.',
});
add({
  id: 'fuel-pump', type: 'fuelPump', name: 'Bomba de combustível elétrica', systems: ['alimentacao'], stage: 1, order: 0.3, origin: 'adicional', external: true,
  remove: [-700, 240, -240], explode: [-540, 230, -250],
  material: 'Aço/alumínio', function: 'Fornece vazão e pressão à flauta.', location: 'Próxima ao tanque.',
  connections: ['fuel-tank', 'fuel-filter'], how: 'Motor elétrico aciona elemento de bombeamento.',
  importance: 'Precisa sobrar vazão em pressão máxima.', failure: 'Fraca: mistura pobre em alta — risco grave no turbo.',
});
add({
  id: 'fuel-filter', type: 'fuelFilter', name: 'Filtro de combustível', systems: ['alimentacao'], stage: 1, order: 0.5, external: true,
  remove: [-700, 340, -80], explode: [-520, 340, -100],
  material: 'Aço com papel filtrante', function: 'Retém impurezas antes dos bicos.', location: 'Na linha de pressão.',
  connections: ['fuel-pump', 'fuel-lines'], how: 'Fluxo através do elemento filtrante.', importance: 'Protege os injetores.',
  failure: 'Entupido: falta de combustível.',
});
add({
  id: 'fuel-lines', type: 'fuelLines', name: 'Linhas de alimentação e retorno', systems: ['alimentacao'], stage: 1, order: 0, external: true,
  remove: [-620, 560, -120], explode: [-420, 520, -120],
  material: 'Aço e mangueira para injeção', function: 'Levam combustível à flauta e retornam o excedente.',
  location: 'Do tanque à flauta.', connections: ['fuel-filter', 'fuel-rail', 'fuel-regulator'], how: 'Circuito pressurizado.',
  importance: 'Segurança contra vazamentos.', failure: 'Vazamento: incêndio.',
});

// ───────────────────────── ACESSÓRIOS ─────────────────────────
add({
  id: 'v-belt', type: 'vBelt', name: 'Correia em V (acessórios)', systems: ['arrefecimento'], stage: 1, order: 0.9,
  remove: [0, 0, 760], explode: [0, 0, 700],
  material: 'Borracha reforçada', function: 'Aciona alternador e bomba d’água.', location: 'À frente de tudo.',
  connections: ['crank-pulley', 'alternator', 'water-pump'], how: 'Atrito nos flancos da polia em V.',
  importance: 'Se romper, não há carga nem circulação.', failure: 'Chiado, patinação, superaquecimento.',
});
add({
  id: 'crank-pulley', type: 'crankPulley', name: 'Polia do virabrequim', systems: ['movel'], stage: 1, order: 2.8,
  remove: [0, -180, 700], explode: [0, -100, 600],
  material: 'Aço', function: 'Aciona a correia em V.', location: 'Ponta dianteira do virabrequim.',
  connections: ['crankshaft', 'v-belt'], how: 'Gira com o virabrequim.', importance: 'Move os acessórios.',
  failure: 'Empeno: vibração e correia saltando.',
});
add({
  id: 'alternator', type: 'alternator', name: 'Alternador', systems: ['ignicao'], stage: 1, order: 1.8,
  remove: [-600, 0, 420], explode: [-520, -60, 340],
  material: 'Alumínio e cobre', function: 'Gera energia elétrica e carrega a bateria.', location: 'Lateral dianteira.',
  connections: ['v-belt'], how: 'Campo girante induz corrente no estator, depois retificada.',
  importance: 'Alimenta ignição e injeção.', failure: 'Bateria descarrega e o motor apaga.',
});

export const COMPONENTS = list;
export const BY_ID = new Map(list.map((c) => [c.id, c]));
