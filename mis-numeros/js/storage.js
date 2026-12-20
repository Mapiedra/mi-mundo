// Ajustes y progreso guardados en el navegador (localStorage).
const KEY = 'mis-numeros:v1';

const DEFAULTS = {
  block: '0',        // bloque de números: '0' (0–9), '10' (10–19) … '90' (90–100), 'all'
  level: 1,          // ayuda: 1 con ayuda · 2 un poco · 3 yo solo
  tolerance: 'auto', // carril del trazo: auto (según nivel), wide, normal, tight
  demo: true,        // demostración del trazo al empezar (nivel 1)
  colors: true,      // cada número con su color
  options: 3,        // nº de opciones para elegir
  round: 3,          // números por ronda en «Escribe el número»
  pairs: 4,          // parejas
  rate: 0.85,        // velocidad de la voz
  voice: '',         // nombre de la voz elegida ('' = automática)
  sounds: true,      // efectos de sonido
  calm: false,       // animaciones mínimas
  stars: {},         // { número: nº de estrellas }
  record: 0,         // modo récord: número más alto completado
  recordAt: 1,       // modo récord: número por el que seguir
};

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin almacenamiento: seguimos en memoria */ }
}

export const settings = {
  get(k) { return state[k]; },
  set(k, v) { state[k] = v; save(); },
  all() { return state; },
};

export function addStar(n) {
  state.stars = { ...state.stars, [n]: (state.stars[n] || 0) + 1 };
  save();
}

export const starsOf = (n) => state.stars[n] || 0;

export function totalStars() {
  return Object.values(state.stars).reduce((a, b) => a + b, 0);
}

export function resetStars() {
  state.stars = {};
  state.record = 0;
  state.recordAt = 1;
  save();
}
