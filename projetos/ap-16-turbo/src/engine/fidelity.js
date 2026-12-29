// Níveis de confiança das informações, comuns a todos os motores.
export const FIDELITY = {
  doc: { label: 'DOCUMENTADO', hint: 'Encontrado em fonte consultada (não é manual oficial do fabricante).' },
  fraca: { label: 'FONTE FRACA', hint: 'Fonte comercial/blog ou fontes divergentes. Confirmar em manual.' },
  eng: { label: 'NÃO VERIFICADO', hint: 'Conhecimento de engenharia, sem fonte nesta pesquisa.' },
  est: { label: 'ESTIMADO', hint: 'Cota arbitrada para a modelagem. Não usar em oficina.' },
  prep: { label: 'PREPARAÇÃO', hint: 'Escolha típica de preparação turbo, não é especificação de fábrica.' },
};
