// Ficha do turboélice e relações de transmissão.
export const DEG = Math.PI / 180;

// Redução planetária em dois estágios: coroa fixa, saída pelo porta-planetas.
export const STAGE1 = { sun: 18, planet: 27, ring: 72, count: 3, mod: 3 };
export const STAGE2 = { sun: 30, planet: 15, ring: 60, count: 5, mod: 3.6 };
export const ratio = (s) => 1 + s.ring / s.sun;
export const REDUCTION = ratio(STAGE1) * ratio(STAGE2); // 5 × 3 = 15
export const NG_100 = 37500; // rpm do gerador de gases a 100 %
export const NP_MAX = 1900;

export const ORIGIN = {
  motor: 'Motor', helice: 'Hélice e comando de passo', acessorio: 'Acessório do motor',
};

export const SPECS = {
  reference: 'Turboélice de turbina livre e fluxo reverso, da classe do Pratt & Whitney Canada PT6A (usado em aviões como ' +
    'Cessna Caravan e Embraer Tucano). É uma representação genérica dessa arquitetura, não um modelo específico.',
  disclaimer: 'A redução planetária e a ligação entre eixos são calculadas; formas, número de palhetas e medidas são estimados.',
  sheet: [
    ['Arquitetura', 'Dois eixos independentes, turbina livre, fluxo reverso', 'doc'],
    ['Compressor', '3 estágios axiais + 1 centrífugo', 'doc'],
    ['Razão de pressão', '7,0:1 (varia com a versão)', 'doc'],
    ['Câmara de combustão', 'Anular, de fluxo reverso', 'doc'],
    ['Turbina do compressor', '1 estágio', 'doc'],
    ['Turbina de potência', '2 estágios (há versões com 1)', 'doc'],
    ['Redução da hélice', 'Planetária (epicíclica), 2 estágios', 'doc'],
    ['Relação de redução', '15:1', 'eng'],
    ['Gerador de gases a 100 %', '37.500 rpm (varia: uma fonte cita cerca de 45.000)', 'fraca'],
    ['Rotação máxima da hélice', '1.900 rpm', 'eng'],
    ['Bicos de combustível / ignitores', '14 / 2', 'eng'],
    ['Diâmetro e comprimento do núcleo', '≈ 0,42 m × 1,5 m', 'est'],
    ['Pás da hélice', '4, encurtadas na cena (≈ 1,6 m de diâmetro)', 'est'],
  ],
  notesTitle: 'Diferenças em relação a um motor a pistão',
  notes: [
    ['Combustão contínua', 'admitir, comprimir, queimar e expandir acontecem ao mesmo tempo, em lugares diferentes.'],
    ['Fluxo reverso', 'o ar entra por trás, avança e sai pelos escapes perto da hélice.'],
    ['Turbina livre', 'nenhum eixo liga a hélice ao compressor: só os gases os conectam.'],
    ['Hélice governada', 'a rotação fica constante; o que muda é o ângulo das pás.'],
  ],
  truth: [
    ['Calculado', 'Relações dos planetários e rotação relativa de todos os eixos (na mesma câmera lenta).'],
    ['Estimado', 'Formas, quantidade de palhetas, dentes e posições dos acessórios.'],
    ['Didático', 'Fluxos, chama, temperaturas, torque e sequência de partida.'],
  ],
  sources: [
    ['Wikipédia — PT6', 'https://en.wikipedia.org/wiki/Pratt_%26_Whitney_Canada_PT6'],
    ['Pratt & Whitney — PT6A', 'https://www.rtx.com/en/prattwhitney/products/general-aviation-engines/pt6a'],
    ['Purdue University — PT6A', 'https://engineering.purdue.edu/~propulsi/propulsion/jets/tprops/pt6a.html'],
    ['Engine History — PT6 (7,0:1)', 'https://enginehistory.org/members/PT6_1.php'],
    ['PlaneFYI — PT6A (estágios de turbina)', 'https://planefyi.com/id/engines/pwc-pt6a/'],
    ['All-Aero — PT6 / T74', 'https://all-aero.com/2025/03/21/pratt-whitney-canada-pt6-t74-t101'],
  ],
};
