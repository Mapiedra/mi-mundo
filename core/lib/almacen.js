// @ts-check
// Ajustes y progreso de cada juego, guardados en el navegador (localStorage).
// Cada paquete tiene su clave (p. ej. «mi-garage:v1»); el motor la configura al arrancar
// con configurarAlmacen(), antes de que ningún juego lea nada.

/** @type {Record<string, any>} Valores comunes a todos los juegos. */
const BASE = {
  options: 3,        // nº de opciones en los juegos de elegir
  puzzle: 2,         // piezas por lado del puzle (2 = 4 piezas)
  pairs: 4,          // parejas en «Parejas»
  rate: 0.85,        // velocidad de la voz
  voice: '',         // nombre de la voz elegida ('' = automática)
  sounds: true,      // efectos de sonido
  calm: false,       // animaciones mínimas
  level: 1,          // nivel elegido en el inicio
  stars: {},         // { id del elemento: nº de premios }
};

let KEY = 'mi-mundo:juego';
/** @type {Record<string, any>} */
let defaults = { ...BASE };
/** @type {Record<string, any>} */
let state = { ...BASE };

/**
 * Elige la clave de almacenamiento y los valores por defecto propios del paquete.
 * @param {string} key
 * @param {Record<string, any>} [extra]
 */
export function configurarAlmacen(key, extra = {}) {
  KEY = key;
  defaults = { ...BASE, ...extra };
  state = load();
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
  } catch {
    return { ...defaults };
  }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin almacenamiento: seguimos en memoria */ }
}

export const settings = {
  /** @param {string} k */
  get(k) { return state[k]; },
  /** @param {string} k @param {any} v */
  set(k, v) { state[k] = v; save(); },
  all() { return state; },
};

/** @param {string} id */
export function addStar(id) {
  state.stars = { ...state.stars, [id]: (state.stars[id] || 0) + 1 };
  save();
}

/** Premios de un elemento. @param {string | number} id */
export const starsOf = (id) => (state.stars || {})[id] || 0;

export function totalStars() {
  return Object.values(state.stars || {}).reduce((a, b) => a + b, 0);
}

export function resetStars() {
  state.stars = {};
  save();
}

/**
 * Lee los premios de otro juego (para el centro «Mi Mundo»), sin cambiar la clave activa.
 * @param {string} key
 */
export function premiosDe(key) {
  try {
    const s = JSON.parse(localStorage.getItem(key) || '{}');
    return Object.values(s.stars || {}).reduce((a, b) => a + Number(b || 0), 0);
  } catch { return 0; }
}
