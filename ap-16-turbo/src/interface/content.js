// Seções do menu: textos didáticos, sistemas destacados e fluxos ativados.
export const VIEWS = [
  { id: 'overview', label: 'Visão geral', icon: '◎' },
  { id: 'motor', label: 'Motor 3D', icon: '⬢', camera: 'iso' },
  { id: 'disassembly', label: 'Desmontagem', icon: '⚙', camera: 'iso' },
  {
    id: 'operation', label: 'Funcionamento', icon: '↻', camera: 'right', xray: true,
    systems: ['movel', 'valvulas', 'distribuicao'], extra: ['block', 'head', 'spark-plug-1', 'spark-plug-2', 'spark-plug-3', 'spark-plug-4'],
    flows: ['boost', 'exhaust'],
  },
  {
    id: 'turbo', label: 'Sistema turbo', icon: '➰', camera: 'right', systems: ['turbo'],
    extra: ['block', 'head', 'exhaust-manifold', 'downpipe', 'exhaust-pipe'], faint: ['block', 'head'],
    flows: ['air', 'boost', 'exhaust', 'oil'], heat: true,
    title: 'Como o turbo funciona',
    steps: [
      ['Filtro de ar', 'O ar atmosférico entra pelo filtro (azul claro).', 'air-filter'],
      ['Compressor', 'O rotor frio aspira o ar e o lança na voluta.', 'compressor-wheel'],
      ['Compressão', 'A voluta transforma velocidade em pressão; o ar esquenta (azul escuro).', 'compressor-housing'],
      ['Intercooler', 'O ar comprimido é resfriado e fica mais denso.', 'intercooler'],
      ['Coletor de admissão', 'O plenum distribui o ar; a borboleta dosa a carga.', 'intake-manifold'],
      ['Cilindros', 'A válvula de admissão abre e o ar entra.', 'valve-in-1'],
      ['Escape', 'Os gases quentes saem pela válvula de escape (laranja).', 'exhaust-manifold'],
      ['Turbina', 'Os gases aceleram na carcaça quente e giram a turbina.', 'turbine-wheel'],
      ['Eixo', 'O mesmo eixo gira o compressor. A wastegate desvia o excesso.', 'turbo-shaft'],
    ],
    note: 'As partículas mostram o caminho, não a velocidade ou pressão reais. O vermelho indica regiões tipicamente mais quentes, sem cálculo térmico.',
  },
  {
    id: 'lubrication', label: 'Lubrificação', icon: '◉', camera: 'left', systems: ['lubrificacao'],
    extra: ['block', 'head', 'crankshaft', 'camshaft', 'center-housing', 'turbo-shaft'], faint: ['block', 'head'],
    flows: ['oil'], title: 'Circuito do óleo',
    steps: [
      ['Pescador', 'Aspira o óleo do fundo do cárter através da tela.', 'oil-pickup'],
      ['Bomba', 'Engrenagens acionadas pelo eixo intermediário geram pressão.', 'oil-pump'],
      ['Filtro', 'Todo o óleo é filtrado.', 'oil-filter'],
      ['Galeria principal', 'Alimenta os 5 mancais e, pelo virabrequim, as bielas.', 'oil-galleries'],
      ['Cabeçote', 'Sobe para o comando e os tuchos e retorna ao cárter.', 'camshaft'],
      ['Turbo', 'Linha dedicada leva óleo aos mancais do eixo.', 'turbo-oil-feed'],
      ['Retorno', 'Desce por gravidade ao cárter.', 'turbo-oil-drain'],
    ],
    note: 'O traçado das galerias é esquemático.',
  },
  {
    id: 'cooling', label: 'Arrefecimento', icon: '❄', camera: 'iso', systems: ['arrefecimento'],
    extra: ['block', 'head'], faint: ['block', 'head'], flows: ['coolant'], title: 'Circuito de arrefecimento',
    steps: [
      ['Bomba d’água', 'Empurra o líquido para dentro do bloco.', 'water-pump'],
      ['Galerias do bloco', 'O líquido envolve os cilindros.', 'water-jacket'],
      ['Cabeçote', 'Sobe pela junta e resfria câmaras e sedes.', 'head'],
      ['Motor frio', 'Com o termostato fechado, o líquido circula só pelo circuito curto.', 'thermostat'],
      ['Motor quente', 'O termostato abre e o radiador entra no circuito.', 'radiator'],
      ['Expansão', 'O reservatório absorve a dilatação.', 'expansion-tank'],
    ],
    note: 'O termostato simulado começa a abrir perto de 80 °C: ligue o motor e aguarde.',
  },
  {
    id: 'fuel', label: 'Alimentação', icon: '⛽', camera: 'top', systems: ['alimentacao'],
    extra: ['block', 'head'], faint: ['block', 'head'], flows: ['fuel', 'boost'], title: 'Alimentação de combustível',
    steps: [
      ['Tanque', 'Elemento externo ilustrativo.', 'fuel-tank'],
      ['Bomba', 'Pressuriza o combustível.', 'fuel-pump'],
      ['Filtro', 'Retém impurezas.', 'fuel-filter'],
      ['Flauta', 'Distribui aos quatro bicos.', 'fuel-rail'],
      ['Bicos', 'Injetam no conduto quando a válvula de admissão abre (representação sequencial).', 'injector-1'],
      ['Regulador', 'Sobe a pressão 1:1 com o turbo e devolve o excedente.', 'fuel-regulator'],
      ['Gerenciamento', 'A central calcula tempo de injeção e usa a sonda como referência.', 'ecu'],
    ],
    note: 'Injeção programável é parte da preparação turbo; o AP de época podia sair carburado.',
  },
  {
    id: 'ignition', label: 'Ignição', icon: '⚡', camera: 'left', systems: ['ignicao'],
    extra: ['block', 'head', 'intermediate-shaft'], faint: ['block', 'head'], flows: ['spark'], title: 'Ignição',
    steps: [
      ['Bobina', 'Eleva a tensão.', 'ignition-coil'],
      ['Distribuidor', 'Acionado pelo eixo intermediário, distribui na ordem 1-3-4-2.', 'distributor'],
      ['Cabos', 'Levam a alta tensão.', 'ignition-cables'],
      ['Velas', 'Faíscam perto do fim da compressão.', 'spark-plug-1'],
      ['Central', 'Controla o ponto, que deve ser atrasado sob pressão.', 'ecu'],
    ],
    note: 'O avanço mostrado é fixo e ilustrativo (15°). O ponto real varia com rotação e pressão.',
  },
  { id: 'library', label: 'Biblioteca', icon: '☰' },
];

export const STROKE_TEXT = {
  intake: 'Admissão aberta, pistão desce. No turbo o ar é empurrado para dentro quando há pressão.',
  compression: 'Válvulas fechadas, pistão sobe e comprime a mistura. A faísca ocorre pouco antes do PMS.',
  expansion: 'A combustão eleva a pressão e empurra o pistão: é o único tempo que produz trabalho.',
  exhaust: 'Escape aberto, pistão sobe expulsando os gases que vão girar a turbina.',
};

export const SIMPLIFICATIONS = [
  'A rotação mostrada é desacelerada (câmera lenta) e imposta: os gases não movem o pistão no cálculo.',
  'Não há cálculo de pressão no cilindro, frente de chama, turbulência ou detonação.',
  'A cor do gás é um código didático do tempo do motor.',
  'Levante de válvulas senoidal e diagrama de comando genérico (estimado).',
  'Faísca com avanço fixo de 15° apenas ilustrativo.',
  'Pressões e temperaturas seguem curvas com atraso, não um modelo termodinâmico validado.',
];
