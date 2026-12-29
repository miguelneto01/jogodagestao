// Preferências e progresso em LocalStorage (tolerante a navegação privada).
const KEY = 'ap16turbo:v1';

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
