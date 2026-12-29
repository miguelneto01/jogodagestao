// Cadastro de peças do turboélice. remove/explode em mm.
import { STAGE1, STAGE2, ratio } from './specs.js';

export const STAGES = [
  { name: 'Motor completo', text: 'Hélice, redução, núcleo e acessórios montados.' },
  { name: 'Retirada da hélice', text: 'Cone, pás, mecanismo de passo e cubo.' },
  { name: 'Retirada dos acessórios', text: 'Arranque-gerador, comando de combustível, bomba de óleo, governador e linhas.' },
  { name: 'Retirada da caixa de redução', text: 'Carcaça e os dois estágios planetários.' },
  { name: 'Retirada do escape e da turbina livre', text: 'A metade dianteira se separa da traseira: só os gases ligam as duas.' },
  { name: 'Abertura da seção quente', text: 'Bicos, câmara de combustão e turbina do compressor.' },
  { name: 'Retirada da entrada de ar', text: 'Caixa de acessórios, tanque de óleo, tela e entrada.' },
  { name: 'Retirada do compressor', text: 'Carcaça, estatores, estágios axiais, rotor centrífugo e eixo.' },
  { name: 'Carcaça do gerador de gases', text: 'Resta a carcaça central.' },
];
export const SYSTEMS = {
  helice: 'Hélice', reducao: 'Caixa de redução', compressor: 'Entrada e compressor', combustao: 'Combustão', turbina: 'Turbinas e escape',
  combustivel: 'Combustível e ignição', lubrificacao: 'Lubrificação', acessorios: 'Acessórios',
};
const list = [];
const d = (label, value, fid) => ({ label, value, fid });
/** [função, localização, como funciona, importância, defeito] */
function add(id, type, name, systems, stage, order, remove, explode, material, text, connections, extra = {}) {
  const [fn, location, how, importance, failure] = text;
  list.push({
    id, type, name, systems, stage, order, remove, explode, material, connections, function: fn, location, how, importance, failure,
    params: {}, casing: false, external: false, dimensions: [],
    origin: systems[0] === 'helice' ? 'helice' : systems[0] === 'acessorios' ? 'acessorio' : 'motor', ...extra,
  });
}

// ── hélice ──
add('spinner', 'spinner', 'Cone da hélice (spinner)', ['helice'], 1, 0, [0, 0, 700], [0, 0, 900], 'Alumínio ou compósito',
  ['Carena o cubo.', 'Ponta dianteira.', 'Gira com a hélice e desvia o ar.', 'Reduz arrasto e protege o mecanismo de passo.', 'Trinca ou desbalanceamento: vibração.'], ['prop-hub', 'pitch-piston'], { casing: true });
for (let i = 0; i < 4; i++) {
  const a = (i / 4) * Math.PI * 2;
  const dir = [-Math.sin(a), Math.cos(a)];
  add(`blade-${i + 1}`, 'propBlade', `Pá ${i + 1}`, ['helice'], 1, 0.5 + i * 0.15, [dir[0] * 700, dir[1] * 700, 300], [dir[0] * 180, dir[1] * 180, 620], 'Alumínio ou compósito',
    ['Transforma torque em tração.', 'Presa ao cubo, livre para girar em torno do próprio eixo.', 'É uma asa em rotação: tem torção porque a ponta anda mais rápido que a raiz.', 'Acelera uma grande massa de ar para trás: é ela que puxa o avião.', 'Amassados no bordo de ataque viram trincas.'],
    ['prop-hub', 'pitch-piston'], { params: { index: i }, dimensions: [d('Ângulo', 'varia; 84° em bandeira (simulado)', 'est')] });
}
add('pitch-piston', 'pitchPiston', 'Pistão de mudança de passo', ['helice', 'lubrificacao'], 1, 1.4, [0, 0, 560], [0, 0, 760], 'Aço e alumínio',
  ['Muda o ângulo das pás.', 'À frente do cubo.', 'Óleo do governador empurra o pistão e diminui o passo; mola e contrapesos aumentam.', 'Sem óleo, a hélice embandeira sozinha e reduz o arrasto.', 'Vazamento: rotação oscila.'], ['prop-hub', 'governor', 'blade-1']);
add('prop-hub', 'propHub', 'Cubo da hélice', ['helice'], 1, 1.8, [0, 0, 440], [0, 0, 560], 'Aço ou alumínio',
  ['Segura as pás.', 'No flange do eixo da hélice.', 'Rolamentos na raiz deixam cada pá girar.', 'Suporta toneladas de força centrífuga.', 'Folga ou vazamento de graxa: retirar de serviço.'], ['prop-shaft', 'blade-1', 'pitch-piston']);

// ── redução ──
add('gearbox-case', 'gearboxCase', 'Carcaça da caixa de redução', ['reducao'], 3, 0, [0, 0, 620], [0, 0, 420], 'Liga de magnésio/alumínio',
  ['Abriga os planetários e apoia a hélice.', 'Entre o escape e a hélice.', 'Fixa as coroas e recebe a tração.', 'Passa a força da hélice à estrutura.', 'Limalha no detector magnético indica desgaste interno.'], ['ring-gear-1', 'ring-gear-2', 'prop-shaft'], { casing: true });
add('prop-shaft', 'propShaft', 'Eixo da hélice', ['reducao', 'helice'], 3, 0.5, [0, 0, 480], [0, 0, 330], 'Aço de alta resistência',
  ['Leva o torque à hélice.', 'Saída da caixa.', 'É girado pelo segundo porta-planetas.', 'Transmite torque e tração.', 'Trinca por batida de hélice.'], ['planets-2', 'prop-hub']);
add('ring-gear-2', 'ringGear2', 'Coroa do 2º estágio', ['reducao'], 3, 0.9, [260, 180, 330], [230, 0, 240], 'Aço nitretado',
  ['Reação do segundo planetário.', 'Fixa na carcaça.', 'Não gira: os planetas rolam por dentro dela.', 'Permite grande redução em pouco espaço.', 'Dente lascado contamina o óleo.'], ['planets-2', 'gearbox-case'], { dimensions: [d('Dentes', String(STAGE2.ring), 'est')] });
add('planets-2', 'planets2', 'Planetas do 2º estágio', ['reducao'], 3, 0.9, [0, 0, 380], [0, 0, 250], 'Aço',
  ['Segunda redução, que move a hélice.', 'Dentro da coroa 2.', 'Cinco planetas giram e orbitam; o porta-planetas é a saída.', 'Divide o torque entre várias engrenagens.', 'Ruído e limalha.'], ['sun-2', 'ring-gear-2', 'prop-shaft'], { dimensions: [d('Relação', `${ratio(STAGE2)}:1`, 'est')] });
add('sun-2', 'sun2', 'Solar do 2º estágio', ['reducao'], 3, 1.2, [0, 0, 300], [0, 0, 190], 'Aço',
  ['Entrada da segunda redução.', 'Centro do segundo estágio.', 'Ligada ao porta-planetas do primeiro.', 'Une os dois estágios.', 'Desgaste de dentes.'], ['planets-1', 'planets-2']);
add('ring-gear-1', 'ringGear1', 'Coroa do 1º estágio', ['reducao'], 3, 1.5, [-260, 180, 240], [-230, 0, 150], 'Aço nitretado',
  ['Reação do primeiro planetário.', 'Fixa na carcaça.', 'Nos motores reais, seu leve deslocamento serve para medir o torque.', 'Dá a leitura de torque ao piloto.', 'Leitura de torque errada.'], ['planets-1', 'gearbox-case'], { dimensions: [d('Dentes', String(STAGE1.ring), 'est')] });
add('planets-1', 'planets1', 'Planetas do 1º estágio', ['reducao'], 3, 1.5, [0, 0, 240], [0, 0, 140], 'Aço',
  ['Primeira redução.', 'Dentro da coroa 1.', 'Três planetas recebem a rotação do solar.', 'Reduz cinco vezes a rotação da turbina.', 'Rolamento gasto gera limalha.'], ['sun-1', 'ring-gear-1', 'sun-2'], { dimensions: [d('Relação', `${ratio(STAGE1)}:1`, 'est')] });
add('sun-1', 'sun1', 'Solar do 1º estágio', ['reducao'], 3, 1.8, [0, 0, 180], [0, 0, 90], 'Aço',
  ['Entrada da caixa.', 'Ponta do eixo da turbina livre.', 'Gira 15 vezes mais rápido que a hélice.', 'Recebe toda a potência.', 'Desgaste do estriado.'], ['power-shaft', 'planets-1']);
add('governor', 'governor', 'Governador da hélice', ['helice', 'acessorios'], 2, 0.4, [0, 480, 120], [0, 300, 420], 'Alumínio e aço',
  ['Mantém a rotação da hélice constante.', 'Sobre a caixa de redução.', 'Contrapesos sentem a rotação e dosam o óleo do pistão de passo.', 'O piloto escolhe a rotação e ele ajusta o ângulo.', 'Hélice disparando ou oscilando.'], ['pitch-piston', 'gearbox-case'], { origin: 'acessorio' });

// ── turbinas e escape ──
for (const [k, side, name] of [['r', 1, 'direito'], ['l', -1, 'esquerdo']]) {
  add(`exhaust-${k}`, 'exhaustStub', `Escape ${name}`, ['turbina'], 4, 0, [side * 420, 0, 60], [side * 260, 0, 60], 'Aço inoxidável',
    ['Lança os gases para fora.', 'Lateral dianteira, perto da hélice.', 'Os gases ainda dão uma pequena parcela de empuxo.', 'Marca registrada do fluxo reverso: escape na frente.', 'Trincas por calor e vibração.'], ['exhaust-case'], { casing: true, params: { side } });
}
add('exhaust-case', 'exhaustCase', 'Duto de escape', ['turbina'], 4, 0.5, [0, 520, 260], [0, 0, 30], 'Liga de níquel',
  ['Recolhe os gases da turbina livre.', 'Entre a turbina e a caixa de redução.', 'Desacelera os gases e os divide para os dois lados.', 'Isola a caixa de redução do calor.', 'Trinca e vazamento de gás quente.'], ['exhaust-r', 'power-disk-2', 'gearbox-case'], { casing: true });
add('power-shaft', 'ptShaft', 'Eixo da turbina livre', ['turbina', 'reducao'], 4, 1, [0, -420, 260], [0, 0, 40], 'Aço',
  ['Leva a potência à caixa de redução.', 'Passa por dentro do escape.', 'Não encosta no eixo do compressor.', 'É o coração do conceito de turbina livre.', 'Desgaste de rolamento: vibração.'], ['power-disk-1', 'power-disk-2', 'sun-1'], { dimensions: [d('Rotação', '15 × a da hélice', 'eng')] });
add('power-disk-2', 'ptDisk2', 'Turbina de potência, 2º estágio', ['turbina'], 4, 1.2, [260, -300, 200], [0, 0, -30], 'Superliga de níquel',
  ['Extrai o restante da energia dos gases.', 'Último estágio.', 'Mesmo eixo do primeiro estágio.', 'Aumenta a potência aproveitada.', 'Erosão e fluência das palhetas.'], ['power-shaft', 'power-vanes', 'exhaust-case']);
add('power-disk-1', 'ptDisk1', 'Turbina de potência, 1º estágio', ['turbina'], 4, 1.2, [-260, -300, 200], [0, 0, -60], 'Superliga de níquel',
  ['Move a hélice.', 'Logo após a turbina do compressor.', 'Gira livre, em sentido contrário ao do gerador de gases.', 'Permite dar partida sem girar a hélice com o starter.', 'Trinca na raiz da palheta.'], ['power-shaft', 'power-vanes', 'ct-disk']);
add('power-vanes', 'ptVanes', 'Estatores da turbina de potência', ['turbina'], 4, 1.5, [0, 400, 160], [0, 260, 0], 'Superliga de níquel',
  ['Direcionam os gases às turbinas livres.', 'Antes de cada estágio.', 'Palhetas fixas aceleram e giram o fluxo.', 'O ângulo certo define a eficiência.', 'Queima por excesso de temperatura.'], ['power-disk-1', 'power-disk-2']);
add('ct-disk', 'ctDisk', 'Turbina do compressor', ['turbina'], 5, 1.8, [340, 160, 240], [0, 0, -40], 'Superliga de níquel',
  ['Gira o compressor.', 'Primeira turbina após a câmara.', 'Retira dos gases a energia para comprimir o ar.', 'Trabalha na região mais quente em rotação.', 'Fluência: palheta estica e raspa na carcaça.'], ['ct-vane', 'gas-shaft'], { dimensions: [d('Estágios', '1', 'doc')] });
add('ct-vane', 'ctVane', 'Estator da turbina do compressor', ['turbina'], 5, 2.1, [-340, 160, 240], [0, 340, -40], 'Superliga de níquel',
  ['Acelera os gases contra a primeira turbina.', 'Saída da câmara.', 'Recebe os gases mais quentes do motor.', 'Item de atenção na inspeção de seção quente.', 'Queima e trinca nas bordas.'], ['exit-duct', 'ct-disk']);

// ── combustão ──
add('fuel-nozzles', 'nozzles', 'Bicos e coletor de combustível', ['combustivel', 'combustao'], 5, 0, [0, 480, 200], [0, 0, 330], 'Aço inoxidável',
  ['Pulverizam querosene na câmara.', 'Em volta da carcaça.', 'Catorze bicos alimentados por anéis.', 'Um jato uniforme evita pontos quentes.', 'Bico carbonizado: risca chama e queima a câmara.'], ['fuel-control', 'liner'], { dimensions: [d('Quantidade', '14', 'eng')] });
add('igniters', 'igniters', 'Ignitores', ['combustivel'], 5, 0, [0, -480, 160], [0, -330, 120], 'Cerâmica e liga metálica',
  ['Acendem a mistura na partida.', 'Dois pontos da câmara.', 'Só trabalham na partida: depois a chama se mantém sozinha.', 'Garantem o acendimento.', 'Partida sem chama (o combustível acumula).'], ['liner'], { dimensions: [d('Quantidade', '2', 'eng')] });
add('liner', 'liner', 'Câmara de combustão anular', ['combustao'], 5, 0.9, [0, 0, 640], [0, -480, 120], 'Superliga com furos de resfriamento',
  ['Queima o combustível continuamente.', 'Em volta das turbinas.', 'Parte do ar queima; o resto entra pelos furos, resfria a parede e dilui os gases.', 'O arranjo reverso encurta o motor.', 'Trinca, deformação e queima da parede.'], ['fuel-nozzles', 'exit-duct', 'gas-case'], { casing: true, dimensions: [d('Tipo', 'anular, fluxo reverso', 'doc')] });
add('exit-duct', 'exitDuct', 'Duto de saída da câmara', ['combustao'], 5, 1.3, [0, 400, 420], [0, 480, 60], 'Superliga',
  ['Vira os gases 180°.', 'Traseira da câmara.', 'Os gases vinham para trás e passam a ir para a frente.', 'Entrega fluxo uniforme à turbina.', 'Deformação por calor.'], ['liner', 'ct-vane'], { casing: true });
add('gas-case', 'gasCase', 'Carcaça do gerador de gases', ['combustao'], 8, 0, [0, 0, 0], [0, 0, -40], 'Aço inoxidável',
  ['Vaso de pressão que envolve a câmara.', 'Centro do motor.', 'O ar comprimido passa entre ela e a câmara.', 'Estrutura principal do motor.', 'Trinca ou corrosão.'], ['liner', 'diffuser', 'engine-mount'], { casing: true });
add('engine-mount', 'engineMount', 'Berço do motor', ['acessorios'], 2, 1.2, [0, -640, 0], [0, -640, 0], 'Aço tubular',
  ['Prende o motor ao avião.', 'Em volta da carcaça central.', 'Coxins absorvem vibração.', 'Transmite tração e peso.', 'Coxim gasto: vibração na cabine.'], ['gas-case']);

// ── compressor ──
add('inlet-screen', 'inletScreen', 'Tela da entrada de ar', ['compressor'], 6, 0.9, [0, 460, -200], [0, 400, -260], 'Aço inoxidável',
  ['Barra objetos.', 'Traseira do motor.', 'O ar entra por toda a volta.', 'Protege as palhetas.', 'Gelo ou sujeira: perda de potência.'], ['inlet-case'], { casing: true });
add('inlet-case', 'inletCase', 'Carcaça de entrada', ['compressor'], 6, 1.3, [0, -460, -200], [0, 0, -240], 'Alumínio/magnésio',
  ['Conduz o ar ao compressor.', 'Atrás do compressor.', 'Faz o ar radial virar axial.', 'Fluxo uniforme evita estol.', 'Corrosão.'], ['inlet-screen', 'axial-1'], { casing: true });
add('compressor-case', 'compressorCase', 'Carcaça do compressor', ['compressor'], 7, 0, [0, 460, -260], [0, 330, -110], 'Aço inoxidável',
  ['Envolve os estágios axiais.', 'Entre entrada e câmara.', 'Folga mínima até a ponta das palhetas.', 'A folga define a eficiência.', 'Roçamento.'], ['stators', 'axial-1'], { casing: true });
for (let i = 0; i < 3; i++) {
  add(`axial-${i + 1}`, 'axialRotor', `Compressor axial, ${i + 1}º estágio`, ['compressor'], 7, 0.9 + i * 0.25, [-300 + i * 60, 0, -480 + i * 60], [0, 0, -190 + i * 30], 'Titânio ou aço',
    ['Comprime o ar em pequenos passos.', 'Sequência axial do gerador de gases.', 'As palhetas aceleram o ar; o estator seguinte transforma velocidade em pressão.', 'Alimenta o estágio centrífugo.', 'Erosão por areia, dano por objeto, estol.'],
    ['gas-shaft', 'stators', i < 2 ? `axial-${i + 2}` : 'centrifugal'], { params: { stage: i } });
}
add('stators', 'stators', 'Estatores do compressor', ['compressor'], 7, 0.5, [320, 200, -300], [0, -330, -110], 'Aço',
  ['Alinham o fluxo entre os estágios.', 'Presos à carcaça.', 'Palhetas fixas recuperam pressão.', 'Preparam o ângulo para o próximo rotor.', 'Trinca por vibração.'], ['axial-1', 'compressor-case']);
add('centrifugal', 'centrifugal', 'Rotor centrífugo', ['compressor'], 7, 1.8, [340, 0, -260], [0, 0, -90], 'Titânio',
  ['Dá a maior parte da compressão.', 'Após os estágios axiais.', 'Lança o ar para fora em alta velocidade.', 'Robusto e curto: ideal para motores pequenos.', 'Erosão na entrada das pás.'], ['axial-3', 'diffuser', 'gas-shaft']);
add('diffuser', 'diffuser', 'Difusor', ['compressor'], 7, 2.1, [-340, 0, -260], [0, 360, 0], 'Aço inoxidável',
  ['Transforma velocidade em pressão.', 'Em volta do rotor centrífugo.', 'Tubos crescentes viram o ar para a frente.', 'Entrega o ar à câmara.', 'Trinca nos tubos.'], ['centrifugal', 'gas-case']);
add('bleed-valve', 'bleedValve', 'Válvula de sangria do compressor', ['compressor'], 2, 0.6, [0, 420, -160], [0, 300, -220], 'Alumínio e aço',
  ['Alivia ar em baixa rotação.', 'Sobre o compressor.', 'Aberta em marcha lenta e fechada em potência.', 'Evita o estol do compressor.', 'Travada: estouros ou falta de potência.'], ['compressor-case']);
add('gas-shaft', 'gasShaft', 'Eixo do gerador de gases', ['compressor', 'turbina'], 7, 2.4, [0, -300, -300], [0, -170, -60], 'Aço',
  ['Une turbina e compressor.', 'Do meio à traseira do motor.', 'Também gira os acessórios.', 'Forma um conjunto independente da hélice.', 'Vibração por rolamento.'], ['ct-disk', 'centrifugal', 'accessory-gears'], { dimensions: [d('Rotação a 100 %', '37.500 rpm', 'fraca')] });
add('bearings', 'bearings', 'Rolamentos principais', ['lubrificacao'], 7, 2.6, [0, -460, 0], [0, -230, 0], 'Aço especial',
  ['Apoiam os dois eixos.', 'Dois em cada eixo (simplificado).', 'Lubrificados por jatos de óleo.', 'Suportam rotação e calor extremos.', 'Limalha no óleo e vibração.'], ['gas-shaft', 'power-shaft', 'oil-pump']);

// ── acessórios ──
add('starter-gen', 'starterGen', 'Arranque-gerador', ['acessorios'], 2, 0, [0, 260, -520], [0, 100, -560], 'Aço e cobre',
  ['Dá partida e depois gera energia.', 'Traseira, na caixa de acessórios.', 'Gira o compressor; acesa a chama, passa a gerador.', 'Um equipamento, duas funções.', 'Escova gasta: partida lenta e quente.'], ['accessory-gears'], { external: false });
add('fuel-control', 'fuelControl', 'Bomba e comando de combustível', ['combustivel', 'acessorios'], 2, 0.3, [420, -140, -420], [320, -120, -480], 'Alumínio e aço',
  ['Dosa o combustível.', 'Caixa de acessórios.', 'Compara a alavanca com a rotação e a pressão do compressor.', 'Impede excesso de temperatura e apagamento.', 'Aceleração lenta ou descontrolada.'], ['fuel-nozzles', 'accessory-gears'], { origin: 'acessorio' });
add('oil-pump', 'oilPump', 'Bomba, filtro e linhas de óleo', ['lubrificacao', 'acessorios'], 2, 0.8, [-440, -200, -360], [-340, -200, -400], 'Ferro, aço e alumínio',
  ['Circula o óleo.', 'Traseira, com linhas até a caixa de redução.', 'Um elemento pressuriza e outros recolhem o óleo.', 'Lubrifica rolamentos e engrenagens e alimenta a hélice.', 'Pressão baixa: pousar assim que possível.'], ['oil-tank', 'bearings', 'gearbox-case'], { origin: 'acessorio' });
add('accessory-case', 'accessoryCase', 'Caixa de acessórios', ['acessorios'], 6, 0, [0, 0, -560], [0, 0, -440], 'Magnésio/alumínio',
  ['Abriga as engrenagens dos acessórios.', 'Extremidade traseira.', 'Recebe rotação do gerador de gases.', 'Move bombas e gerador.', 'Vazamento em selos.'], ['accessory-gears', 'starter-gen', 'oil-tank'], { casing: true });
add('accessory-gears', 'accessoryGears', 'Engrenagens dos acessórios', ['acessorios'], 6, 0.3, [0, 260, -480], [0, 0, -370], 'Aço',
  ['Distribuem rotação aos acessórios.', 'Dentro da caixa traseira.', 'Um pinhão no eixo move as rodas maiores.', 'Reduzem a rotação para cada acessório.', 'Limalha.'], ['gas-shaft', 'starter-gen', 'fuel-control', 'oil-pump']);
add('oil-tank', 'oilTank', 'Tanque de óleo integrado', ['lubrificacao'], 6, 0.6, [0, 260, -400], [0, 0, -310], 'Alumínio/magnésio (óleo translúcido)',
  ['Guarda o óleo.', 'Entre a entrada de ar e os acessórios.', 'Por ser vizinho da entrada, ajuda a aquecê-la.', 'Dispensa tanque separado.', 'Nível baixo ou óleo contaminado.'], ['oil-pump', 'inlet-case'], { casing: true });

export const COMPONENTS = list;
