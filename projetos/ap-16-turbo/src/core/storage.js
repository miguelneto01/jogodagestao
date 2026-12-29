// Preferências e progresso em LocalStorage (tolerante a navegação privada).
let KEY = 'ap16turbo:v1';

/** Cada motor guarda o próprio progresso (o AP mantém a chave antiga). */
export function use(id) {
  KEY = id === 'ap' ? 'ap16turbo:v1' : `lab-motores:${id}:v1`;
}

export function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function save(patch) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...load(), ...patch }));
  } catch {
    /* armazenamento indisponível: segue sem persistir */
  }
}

export function clear() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* idem */
  }
}
