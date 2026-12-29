// Catálogo de motores. Para incluir outro: crie src/engines/<id>/index.js e model.js e registre aqui.
export const ENGINES = [
  { id: 'ap', short: 'AP 1.6 Turbo', name: 'VW AP 1.6 Turbo' },
  { id: 'moto', short: 'Moto 160', name: 'Motor de moto 160 cc' },
  { id: 'turboelice', short: 'Turboélice', name: 'Turboélice de avião' },
];

export function currentEngineId(search = location.search) {
  const id = new URLSearchParams(search).get('motor');
  return ENGINES.some((e) => e.id === id) ? id : ENGINES[0].id;
}

/** Carrega sob demanda só o motor escolhido. */
export async function loadEngine(id) {
  const { default: machine } = await import(`./${id}/index.js`);
  return machine;
}
