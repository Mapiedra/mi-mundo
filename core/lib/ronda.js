// @ts-check
// Rondas de preguntas y «ámbito» de cada pantalla.
import { shuffle } from './dom.js';
import { starsOf } from './almacen.js';

/** @type {any} */
let lastAsked = null;
/**
 * Orden de las preguntas de una ronda: elementos distintos y sin repetir el último
 * de la ronda anterior.
 * @template T @param {number} n @param {T[]} pool @returns {T[]}
 */
export function roundQueue(n, pool) {
  let q = shuffle(pool);
  if (q[0] === lastAsked && q.length > 1) q.push(/** @type {T} */ (q.shift()));
  while (q.length < n) q = q.concat(shuffle(pool));
  q = q.slice(0, n);
  lastAsked = q[q.length - 1];
  return q;
}

/** @type {any} */
let ultimo = null;
/**
 * Elementos para practicar en una ronda: primero los que tienen menos premios, sin repetir
 * el último de la ronda anterior.
 * @template T @param {number} count @param {T[]} list @param {(e: T) => string | number} [idDe] @returns {T[]}
 */
export function menosPremiados(count, list, idDe = (e) => /** @type {any} */ (e)) {
  const ranked = shuffle(list).sort((a, b) => starsOf(idDe(a)) - starsOf(idDe(b)));
  if (ranked[0] === ultimo && ranked.length > 1) ranked.push(/** @type {T} */ (ranked.shift()));
  let out = ranked.slice(0, count);
  while (out.length < count) out = out.concat(shuffle(list)).slice(0, count);
  out = shuffle(out);
  if (out[0] === ultimo && out.length > 1) out.push(/** @type {T} */ (out.shift()));
  ultimo = out[out.length - 1];
  return out;
}

/**
 * @typedef {Object} Ambito
 * @property {boolean} alive  la pantalla sigue abierta
 * @property {(ms: number) => Promise<void>} wait  espera que se cancela al salir
 * @property {(fn: () => void) => () => void} onDispose  algo que limpiar al salir
 * @property {() => void} dispose
 */

/**
 * Ámbito de un juego: temporizadores que se cancelan solos al salir de la pantalla,
 * y una bandera para saber si la pantalla sigue viva.
 * @returns {Ambito}
 */
export function createScope() {
  /** @type {Set<ReturnType<typeof setTimeout>>} */
  const timers = new Set();
  /** @type {Set<() => void>} */
  const disposers = new Set();
  let alive = true;
  return {
    get alive() { return alive; },
    wait(ms) {
      return new Promise((resolve) => {
        const t = setTimeout(() => { timers.delete(t); if (alive) resolve(); }, ms);
        timers.add(t);
      });
    },
    onDispose(fn) {
      disposers.add(fn);
      return () => { if (disposers.delete(fn)) fn(); };
    },
    dispose() {
      alive = false;
      timers.forEach(clearTimeout);
      timers.clear();
      disposers.forEach((fn) => fn());
      disposers.clear();
    },
  };
}
