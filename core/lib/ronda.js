// @ts-check
// Rondas de preguntas y «ámbito» de cada pantalla.
import { shuffle } from './dom.js';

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
