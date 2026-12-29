// Cadastro de peças do motor de moto (mesmo formato do AP). remove/explode em mm.
import { GEARS, gearRatio } from './specs.js';

export const STAGES = [
  { name: 'Motor completo', text: 'Todos os componentes montados.' },
  { name: 'Retirada dos periféricos', text: 'Escapamento, admissão, bobina, vela, partida e transmissão final.' },
  { name: 'Retirada do cabeçote', text: 'Tampa, engrenagem do comando, comando, balancins, válvulas e cabeçote.' },
  { name: 'Retirada do cilindro e pistão', text: 'O cilindro sobe pelos prisioneiros e deixa o pistão à mostra.' },
  { name: 'Retirada das tampas laterais', text: 'Lado do magneto e lado da embreagem, com corrente de comando e bomba de óleo.' },
  { name: 'Abertura das carcaças', text: 'A carcaça direita sai e expõe virabrequim e câmbio.' },
  { name: 'Retirada do câmbio', text: 'Eixos, pares de engrenagens, garfos e tambor seletor.' },
  { name: 'Retirada do virabrequim', text: 'Virabrequim com biela e rolamentos.' },
  { name: 'Carcaça vazia', text: 'Resta a carcaça esquerda.' },
];
export const SYSTEMS = {
  estrutura: 'Estrutura', movel: 'Conjunto móvel', valvulas: 'Cabeçote e válvulas', transmissao: 'Embreagem e câmbio',
  alimentacao: 'Admissão e injeção', ignicao: 'Elétrica e ignição', lubrificacao: 'Lubrificação', escape: 'Escape',
};

const list = [];
const d = (label, value, fid) => ({ label, value, fid });
/** [função, localização, como funciona, importância, defeito] */
function add(id, type, name, systems, stage, order, remove, explode, material, text, connections, extra = {}) {
  const [fn, location, how, importance, failure] = text;
  list.push({
    id, type, name, systems, stage, order, remove, explode, material, connections,
    function: fn, location, how, importance, failure,
    params: {}, origin: systems.includes('transmissao') ? 'transmissao' : 'motor', casing: false, external: false, dimensions: [], ...extra,
  });
}

// ── estrutura ──
add('case-left', 'caseLeft', 'Carcaça esquerda', ['estrutura'], 8, 0, [0, 0, 0], [0, 0, -190], 'Alumínio fundido sob pressão',
  ['Metade da carcaça: apoia virabrequim e câmbio e fixa o motor no quadro.', 'Lado do magneto.', 'As duas metades se unem num plano vertical, com alojamentos de rolamento alinhados.', 'Mantém os eixos paralelos.', 'Trinca ou rosca espanada: vazamento e desalinhamento.'],
  ['case-right', 'crankshaft', 'main-shaft'], { casing: true });
add('case-right', 'caseRight', 'Carcaça direita', ['estrutura'], 5, 1, [0, 0, 420], [0, 0, 190], 'Alumínio fundido sob pressão',
  ['Fecha a carcaça e apoia a outra ponta dos eixos.', 'Lado da embreagem.', 'É parafusada à esquerda com junta ou selante.', 'Mantém óleo e alinhamento.', 'Vazamento na união, rolamento girando no alojamento.'],
  ['case-left', 'crankshaft', 'clutch-basket'], { casing: true });
add('cover-right', 'coverRight', 'Tampa da embreagem', ['estrutura'], 4, 0.3, [0, 0, 560], [0, 0, 560], 'Alumínio',
  ['Fecha o compartimento da embreagem e da bomba de óleo.', 'Lateral direita.', 'Recebe o bocal de óleo e o acionamento da embreagem.', 'Retém o óleo da primária.', 'Junta danificada: vazamento.'],
  ['case-right', 'clutch-basket', 'oil-pump'], { casing: true });
add('cover-left', 'coverLeft', 'Tampa do magneto', ['estrutura'], 4, 0, [0, 0, -480], [0, 0, -470], 'Alumínio',
  ['Protege o magneto e a corrente de comando.', 'Lateral esquerda.', 'Suporta o estator pelo lado interno.', 'Evita entrada de água no gerador.', 'Vazamento ou contato com o rotor se deformada.'],
  ['case-left', 'magneto', 'stator'], { casing: true });
add('cylinder', 'cylinder', 'Cilindro aletado', ['estrutura'], 3, 0, [0, 420, 0], [0, 210, 0], 'Alumínio com camisa de ferro fundido',
  ['Guia o pistão e dissipa o calor para o ar.', 'Entre a carcaça e o cabeçote.', 'As aletas multiplicam a área em contato com o vento.', 'É o “radiador” deste motor.', 'Risco ou ovalização: fumaça e perda de compressão. Aletas sujas: superaquecimento.'],
  ['case-left', 'piston', 'head'], { casing: true, dimensions: [d('Diâmetro interno', '57,3 mm', 'doc')] });
add('head-gasket', 'headGasket', 'Junta do cabeçote', ['estrutura'], 2, 3.2, [0, 500, 0], [0, 300, 0], 'Metálica',
  ['Veda a câmara entre cilindro e cabeçote.', 'Topo do cilindro.', 'É comprimida pelos prisioneiros.', 'Garante a compressão.', 'Queimada: perda de compressão e vazamento de óleo.'], ['cylinder', 'head']);
add('studs', 'studs', 'Prisioneiros do cabeçote', ['estrutura'], 2, 2, [0, 700, 0], [150, 560, 0], 'Aço',
  ['Prendem cabeçote e cilindro à carcaça.', 'Quatro cantos do cilindro.', 'Atravessam o conjunto e são apertados em cruz.', 'Uniformizam o aperto da junta.', 'Espanados ou frouxos: vazamento de compressão.'], ['head', 'cylinder', 'case-left'],
  { dimensions: [d('Quantidade', '4', 'eng')] });

// ── cabeçote ──
add('head', 'head', 'Cabeçote aletado', ['valvulas'], 2, 3, [0, 600, 0], [0, 390, 0], 'Alumínio',
  ['Forma a câmara e abriga comando, balancins e válvulas.', 'Topo do cilindro.', 'O duto de admissão fica atrás e o de escape na frente, onde bate mais vento.', 'Define a respiração do motor.', 'Empeno por calor, sede de vela espanada.'],
  ['cylinder', 'camshaft', 'spark-plug', 'exhaust-pipe'], { casing: true, dimensions: [d('Válvulas', '2 (inclinação de 22° estimada)', 'est')] });
add('head-cover', 'headCover', 'Tampa do cabeçote', ['valvulas'], 2, 0, [0, 760, 0], [0, 720, 0], 'Alumínio pintado',
  ['Fecha o cabeçote.', 'Topo do motor.', 'Vedada por anel de borracha.', 'Retém o óleo e dá acesso à regulagem de válvulas.', 'Vazamento de óleo sobre as aletas.'], ['head', 'camshaft'], { casing: true });
add('camshaft', 'camshaft', 'Comando de válvulas', ['valvulas'], 2, 2.4, [0, 660, 0], [0, 560, 0], 'Aço com cames endurecidos',
  ['Aciona os balancins no momento certo.', 'Dentro do cabeçote.', 'Dois cames, um para cada válvula; gira à metade do virabrequim.', 'Controla enchimento e escape.', 'Came gasto: ruído e perda de potência.'],
  ['cam-sprocket', 'rocker-in', 'rocker-ex'], { dimensions: [d('Rotação', '½ da do virabrequim', 'eng'), d('Levante', '7 mm', 'est')] });
add('cam-sprocket', 'camSprocket', 'Engrenagem do comando', ['valvulas'], 2, 0.8, [0, 640, -260], [0, 560, -160], 'Aço',
  ['Recebe a corrente e gira o comando.', 'Lado esquerdo do comando.', 'Tem o dobro de dentes do pinhão do virabrequim.', 'Suas marcas definem o ponto.', 'Dentes gastos: ruído e ponto adiantado ou atrasado.'], ['cam-chain', 'camshaft'],
  { dimensions: [d('Dentes', '34 (17 no virabrequim)', 'est')] });
add('cam-chain', 'camChain', 'Corrente de comando', ['valvulas'], 4, 1.4, [0, 0, -330], [0, 0, -250], 'Aço',
  ['Liga virabrequim e comando.', 'Túnel no lado esquerdo do cilindro.', 'Trabalha banhada em óleo, sem troca programada como a correia.', 'Mantém o sincronismo 2:1.', 'Esticada: barulho metálico no lado do cilindro; pode pular dente.'], ['crankshaft', 'cam-sprocket', 'chain-guides']);
add('chain-guides', 'chainGuides', 'Guias e tensor da corrente', ['valvulas'], 4, 1.2, [-220, 0, -330], [-190, 0, -250], 'Polímero e aço',
  ['Guiam e tensionam a corrente de comando.', 'Túnel da corrente.', 'O tensor empurra a guia traseira e compensa o desgaste.', 'Evita chicoteio.', 'Tensor travado: corrente barulhenta.'], ['cam-chain', 'cylinder']);
for (const [k, label, sx] of [['in', 'admissão', -1], ['ex', 'escape', 1]]) {
  const params = { kind: k };
  add(`rocker-${k}`, 'rocker', `Balancim de ${label}`, ['valvulas'], 2, 1.6, [sx * 200, 680, 0], [sx * 100, 620, 0], 'Aço com rolete',
    ['Transfere o movimento do came à válvula.', 'Acima do comando.', 'Oscila num eixo: o came levanta o rolete e a outra ponta empurra a haste.', 'Permite válvulas inclinadas com um só comando.', 'Folga errada: batida (tec-tec) ou válvula presa aberta.'], ['camshaft', `valve-${k}`], { params });
  add(`spring-${k}`, 'valveSpring', `Mola, prato e guia da válvula de ${label}`, ['valvulas'], 2, 3, [0, 600, 0], [sx * 140, 520, 0], 'Aço mola e bronze',
    ['Fecha a válvula e guia a haste.', 'Em volta da haste.', 'A mola é comprimida pelo balancim e devolve a válvula à sede.', 'Evita flutuação em alta rotação.', 'Mola fraca: falha em alta. Guia gasta: consumo de óleo.'], [`valve-${k}`, `rocker-${k}`, 'head'], { params });
  add(`valve-${k}`, 'valve', `Válvula de ${label}`, ['valvulas'], 2, 3, [0, 600, 0], [sx * 60, 335, 0], 'Aço',
    [k === 'in' ? 'Admite a mistura de ar e combustível.' : 'Libera os gases queimados.', k === 'in' ? 'Lado de trás da câmara.' : 'Lado da frente da câmara.', 'Abre quando o balancim empurra a haste.', 'Precisa vedar totalmente na compressão.', k === 'in' ? 'Carbonização e vedação ruim.' : 'Sede queimada por folga insuficiente.'], [`rocker-${k}`, `spring-${k}`, 'head'],
    { params, dimensions: [d('Diâmetro', k === 'in' ? '27 mm' : '23 mm', 'est')] });
}

// ── conjunto móvel ──
add('crankshaft', 'crankshaft', 'Virabrequim', ['movel'], 7, 0.4, [320, 0, 260], [160, -240, 0], 'Aço forjado, montado por interferência',
  ['Transforma o vaivém do pistão em rotação.', 'Centro da carcaça.', 'Dois volantes unidos pelo moente; os contrapesos compensam parte da massa do pistão.', 'Fornece torque à primária.', 'Folga na biela: batida grave. Desalinhado: vibração.'],
  ['rod', 'crank-bearings', 'primary-gear', 'magneto'], { dimensions: [d('Curso', '63,0 mm', 'doc')] });
add('crank-bearings', 'crankBearings', 'Rolamentos do virabrequim', ['movel'], 7, 0, [320, 180, 260], [240, -240, 0], 'Aço, de esferas',
  ['Apoiam o virabrequim nas carcaças.', 'Um em cada carcaça.', 'Esferas rolam entre duas pistas, lubrificadas por salpico.', 'Suportam a carga da combustão.', 'Ronco que cresce com a rotação.'], ['crankshaft', 'case-left', 'case-right']);
add('rod', 'rod', 'Biela', ['movel'], 7, 0.4, [320, 0, 260], [160, -60, 0], 'Aço forjado, peça única',
  ['Liga o pistão ao virabrequim.', 'Entre os dois volantes.', 'Gira sobre roletes no moente; por isso o virabrequim é desmontável só em prensa.', 'Transmite a força da combustão.', 'Folga na cabeça: batida (“bateu biela”).'], ['crankshaft', 'pin'], { dimensions: [d('Centro a centro', '100 mm', 'est')] });
add('piston', 'piston', 'Pistão', ['movel'], 3, 1.6, [0, 330, 0], [160, 100, 0], 'Liga de alumínio',
  ['Recebe a pressão da combustão.', 'Dentro do cilindro.', 'Tem rebaixos para não tocar as válvulas.', 'Parede móvel da câmara.', 'Engripamento por falta de óleo ou calor; ruído a frio por folga.'], ['pin', 'rings', 'cylinder'], { dimensions: [d('Diâmetro nominal', '57,3 mm', 'doc')] });
add('rings', 'rings', 'Anéis de segmento', ['movel'], 3, 1.6, [0, 330, 0], [160, 160, 0], 'Aço e ferro fundido',
  ['Vedam a compressão e controlam o óleo.', 'Canaletas do pistão.', 'Dois de compressão e um raspador de óleo.', 'Mantêm potência e baixo consumo de óleo.', 'Fumaça azul e perda de força.'], ['piston', 'cylinder']);
add('pin', 'pin', 'Pino do pistão', ['movel'], 3, 1.6, [0, 330, 180], [160, 100, 110], 'Aço cementado',
  ['Articula pistão e biela.', 'Atravessa o pistão.', 'Fica preso por travas nas pontas.', 'Suporta toda a carga do pistão.', 'Trava solta risca o cilindro.'], ['piston', 'rod']);
add('magneto', 'magneto', 'Rotor do magneto (volante)', ['ignicao', 'movel'], 4, 0.7, [0, 0, -420], [0, 0, -360], 'Aço com ímãs permanentes',
  ['Gera energia e mantém a inércia do motor.', 'Ponta esquerda do virabrequim.', 'Os ímãs giram em volta das bobinas; um ressalto informa a posição à central.', 'Faz o papel do volante do carro e do alternador.', 'Chaveta cisalhada: ponto errado. Ímã solto: ruído.'], ['crankshaft', 'stator']);

// ── transmissão ──
add('primary-gear', 'primaryGear', 'Engrenagem primária', ['transmissao'], 4, 1.8, [220, 0, 420], [130, 0, 330], 'Aço',
  ['Leva o torque do virabrequim à embreagem.', 'Ponta direita do virabrequim.', 'Engrena direto na campana e reduz a rotação.', 'Primeira redução do conjunto.', 'Dente gasto: zumbido.'], ['crankshaft', 'clutch-basket', 'oil-pump'], { dimensions: [d('Dentes', '20', 'est')] });
add('clutch-basket', 'clutchBasket', 'Campana da embreagem', ['transmissao'], 4, 1.8, [0, 0, 420], [0, 0, 300], 'Aço e alumínio',
  ['Recebe o torque e arrasta os discos de fricção.', 'Eixo primário, lado direito.', 'As abas dos discos encaixam nas ranhuras da campana.', 'Gira sempre com o motor.', 'Ranhuras marcadas: embreagem com trancos.'], ['primary-gear', 'clutch-discs', 'main-shaft'], { dimensions: [d('Relação primária', '67/20 = 3,35:1', 'est')] });
add('clutch-discs', 'clutchDiscs', 'Discos de embreagem', ['transmissao'], 4, 1.1, [0, 0, 480], [0, 0, 400], 'Fricção (papel/cortiça) e aço',
  ['Conectam e desconectam motor e câmbio.', 'Dentro da campana.', 'Discos de fricção e de aço alternados, comprimidos por molas, banhados em óleo.', 'Permitem arrancar e trocar de marcha.', 'Gastos: a moto patina, o giro sobe e a velocidade não.'], ['clutch-basket', 'clutch-plate'], { dimensions: [d('Discos mostrados', '5 fricção + 4 aço', 'est')] });
add('clutch-plate', 'clutchPlate', 'Platô, cubo e molas da embreagem', ['transmissao'], 4, 0.8, [0, 0, 520], [0, 0, 480], 'Alumínio e aço mola',
  ['Comprime os discos.', 'Face externa da embreagem.', 'Ao puxar o manete, o platô se afasta e solta os discos.', 'Define a capacidade de torque.', 'Mola cansada: patinação.'], ['clutch-discs', 'main-shaft']);
add('main-shaft', 'mainShaft', 'Eixo primário do câmbio', ['transmissao'], 6, 2, [-160, 340, 200], [-110, 230, 0], 'Aço',
  ['Leva o torque da embreagem às engrenagens.', 'Atrás do virabrequim.', 'Gira sempre que a embreagem está acoplada.', 'Entrada do câmbio.', 'Rolamento gasto: ronco.'], ['clutch-basket', 'gear-1', 'gear-bearings']);
add('counter-shaft', 'counterShaft', 'Eixo secundário do câmbio', ['transmissao'], 6, 2.2, [-420, 0, 200], [-280, -110, 0], 'Aço',
  ['Recebe a marcha engatada e gira o pinhão.', 'Atrás do eixo primário.', 'Só é arrastado pelo par de engrenagens engatado; em neutro fica parado.', 'Saída do câmbio.', 'Estrias gastas: folga na transmissão.'], ['main-shaft', 'front-sprocket', 'gear-bearings']);
GEARS.forEach(([a, b], i) => {
  const n = i + 1;
  add(`gear-${n}`, 'gearPair', `Par de engrenagens da ${n}ª marcha`, ['transmissao'], 6, 1 + i * 0.15, [-300, 260, (i - 2) * 70 + 160], [-300, 70, (i - 2) * 42], 'Aço cementado',
    [`Define a relação da ${n}ª marcha.`, 'Uma engrenagem em cada eixo do câmbio.', 'Todos os pares ficam sempre engrenados; só o par engatado (anel verde) transmite torque ao eixo de saída.', n < 3 ? 'Relação curta: mais força e menos velocidade.' : 'Relação longa: mais velocidade e menos força.', 'Engates arredondados: a marcha escapa.'],
    ['main-shaft', 'counter-shaft', 'shift-drum'], { params: { gear: n }, dimensions: [d('Dentes', `${a} / ${b}`, 'est'), d('Relação', `${gearRatio(n).toFixed(2)}:1`, 'est')] });
});
add('shift-drum', 'shiftDrum', 'Tambor seletor e garfos', ['transmissao'], 6, 0.4, [-120, -380, 160], [-60, -250, 0], 'Aço e bronze',
  ['Seleciona a marcha.', 'Abaixo dos eixos do câmbio.', 'O pedal gira o tambor; os sulcos deslocam os garfos para os lados.', 'Impede engatar duas marchas ao mesmo tempo.', 'Garfo empenado: marcha não entra ou escapa.'], ['gear-1', 'gear-3', 'case-left']);
add('gear-bearings', 'gearBearings', 'Rolamentos do câmbio', ['transmissao'], 6, 2.6, [-420, 220, 200], [-420, 180, 0], 'Aço',
  ['Apoiam os eixos do câmbio.', 'Nas duas carcaças.', 'Rolam sobre esferas banhadas em óleo.', 'Mantêm a distância entre eixos.', 'Ronco em movimento.'], ['main-shaft', 'counter-shaft', 'case-left']);
add('front-sprocket', 'frontSprocket', 'Pinhão', ['transmissao'], 1, 1.8, [-120, -120, -360], [-60, -60, -330], 'Aço',
  ['Leva a força do câmbio à corrente.', 'Ponta esquerda do eixo secundário.', 'Encaixado por estrias.', 'Junto com a coroa define a relação final.', 'Dentes em forma de gancho: trocar o kit relação.'], ['counter-shaft', 'final-drive'], { dimensions: [d('Dentes', '15', 'est')] });
add('final-drive', 'finalDrive', 'Corrente e coroa', ['transmissao'], 1, 0.6, [-420, -40, -260], [-260, -40, -220], 'Aço',
  ['Leva a força à roda traseira.', 'Do pinhão à roda (distância encurtada na ilustração).', 'A coroa maior multiplica o torque na última redução.', 'Precisa de folga e lubrificação corretas.', 'Seca ou frouxa: estalos, desgaste rápido e risco de travar a roda.'], ['front-sprocket'], { external: true, origin: 'externo', dimensions: [d('Coroa', '43 dentes', 'est')] });

// ── lubrificação ──
add('oil-pump', 'oilPump', 'Bomba de óleo trocoidal', ['lubrificacao'], 4, 1.8, [160, -240, 420], [130, -190, 300], 'Aço sinterizado e polímero',
  ['Pressuriza o óleo do motor.', 'Lado direito, movida pela primária.', 'Um rotor de 4 lóbulos gira dentro de outro com 5; o volume entre eles aspira e empurra o óleo.', 'Lubrifica biela, comando e câmbio.', 'Rotor riscado: pressão baixa e comando seco.'], ['primary-gear', 'oil-screen'], { dimensions: [d('Tipo', 'trocoidal', 'doc')] });
add('oil-screen', 'oilScreen', 'Tela, bujão e reservatório de óleo', ['lubrificacao'], 5, 0.2, [0, -380, 160], [0, -280, 60], 'Aço (óleo translúcido)',
  ['Filtra e guarda o óleo.', 'Fundo da carcaça.', 'O mesmo óleo serve ao motor, à embreagem e ao câmbio.', 'Volume pequeno: troca frequente.', 'Tela entupida ou nível baixo: desgaste acelerado.'], ['oil-pump', 'case-left']);

// ── admissão ──
add('air-filter', 'airFilter', 'Caixa e filtro de ar', ['alimentacao'], 1, 0, [-360, 160, 0], [-280, 150, 0], 'Polímero e papel',
  ['Limpa o ar.', 'Atrás do motor.', 'O ar atravessa o elemento de papel e segue pelo duto.', 'Protege cilindro e anéis.', 'Sujo: consumo alto e falta de força.'], ['throttle-body'], { external: true, origin: 'externo' });
add('throttle-body', 'throttleBody', 'Corpo de borboleta', ['alimentacao'], 1, 0.4, [-260, 260, 0], [-180, 230, 0], 'Alumínio',
  ['Dosa o ar conforme o acelerador.', 'Entre o filtro e o coletor.', 'O cabo do punho gira a borboleta.', 'Comando de carga.', 'Sujo: marcha lenta irregular.'], ['air-filter', 'intake-manifold']);
add('intake-manifold', 'intakeManifold', 'Coletor de admissão', ['alimentacao'], 1, 0.9, [-240, 180, 0], [-90, 260, 0], 'Borracha com flanges',
  ['Liga a borboleta ao cabeçote.', 'Traseira do cabeçote.', 'Isola o corpo de borboleta do calor e da vibração.', 'Precisa vedar.', 'Rachado: entrada falsa de ar.'], ['throttle-body', 'head', 'injector']);
add('injector', 'injector', 'Bico injetor', ['alimentacao'], 1, 0.6, [-160, 340, 0], [-80, 360, 0], 'Aço e polímero',
  ['Pulveriza o combustível no duto.', 'Sobre o coletor.', 'Abre por milissegundos a cada ciclo.', 'Ajusta a mistura.', 'Entupido: falhas e partida difícil.'], ['intake-manifold']);

// ── elétrica ──
add('stator', 'stator', 'Estator', ['ignicao'], 4, 0.4, [0, 160, -440], [0, 0, -420], 'Cobre e aço laminado',
  ['Produz corrente alternada.', 'Dentro do rotor, preso à tampa.', 'O campo dos ímãs em movimento induz corrente nas bobinas.', 'Alimenta bateria, injeção e ignição.', 'Bobina queimada: bateria não carrega.'], ['magneto', 'cover-left']);
add('spark-plug', 'sparkPlug', 'Vela de ignição', ['ignicao'], 1, 0.5, [0, 200, 340], [0, 420, 230], 'Aço, cerâmica e níquel',
  ['Inflama a mistura.', 'Lateral direita do cabeçote.', 'A faísca salta pouco antes do PMS.', 'Uma única vela: qualquer falha apaga o motor.', 'Carbonizada: partida difícil.'], ['ignition-coil', 'head']);
add('ignition-coil', 'ignitionCoil', 'Bobina e cachimbo', ['ignicao'], 1, 0.2, [0, 340, 260], [0, 520, 260], 'Cobre, resina e borracha',
  ['Gera a alta tensão da vela.', 'Sob o tanque (posição ilustrativa).', 'Interrompe a corrente do primário e induz alta tensão.', 'Garante faísca forte.', 'Falha a quente.'], ['spark-plug'], { external: true, origin: 'externo' });
add('starter', 'starter', 'Motor de partida', ['ignicao'], 1, 1.4, [-240, 240, 0], [-200, 330, 0], 'Aço, cobre e ímãs',
  ['Gira o motor na partida.', 'Atrás do cilindro, sobre a carcaça.', 'Aciona o virabrequim por engrenagens e roda livre (não mostradas).', 'Partida elétrica.', 'Escova gasta: gira devagar ou não gira.'], ['case-left', 'magneto']);

// ── escape ──
add('exhaust-pipe', 'exhaustPipe', 'Curva de escape', ['escape'], 1, 0.9, [320, -160, 0], [260, -120, 0], 'Aço',
  ['Leva os gases ao silencioso.', 'Sai pela frente do cabeçote.', 'O comprimento influencia o retorno das ondas de pressão.', 'Peça mais quente por fora: cuidado com queimadura.', 'Junta queimada: estalos na desaceleração.'], ['head', 'lambda', 'muffler']);
add('lambda', 'lambda', 'Sonda lambda', ['escape'], 1, 0.4, [380, 80, 0], [330, 60, 0], 'Cerâmica em corpo de aço',
  ['Mede o oxigênio dos gases.', 'Na curva de escape.', 'Informa à central se a mistura está rica ou pobre.', 'Reduz emissões e consumo.', 'Consumo alto e luz de injeção acesa.'], ['exhaust-pipe']);
add('muffler', 'muffler', 'Silencioso com catalisador', ['escape'], 1, 0.6, [-120, -340, 260], [-60, -260, 160], 'Aço',
  ['Reduz ruído e emissões.', 'Lado direito da moto.', 'Câmaras internas e catalisador tratam os gases.', 'Exigência legal.', 'Furado ou oco: ruído e multa.'], ['exhaust-pipe'], { external: true, origin: 'externo' });

export const COMPONENTS = list;
