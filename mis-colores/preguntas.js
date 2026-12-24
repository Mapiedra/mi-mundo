// @ts-check
// Qué se pregunta y entre qué se elige. Sin pantalla: se prueba aparte.
// Fuera del Reto (nivel 4) nunca se ofrecen juntos dos colores que se parecen.
import { shuffle } from '../core/lib/dom.js';
import { COLORES, POR_ID, PARECIDOS, DALTONICOS, esDelPaso, estan } from './datos/colores.js';
import { PINTABLES, DE_SU_COLOR } from './datos/cosas.js';

/** @typedef {import('./datos/cosas.js').Cosa} Cosa */
/** @typedef {{ paso: number, nivel: number, facil?: boolean }} Ahora   facil: evitar los que se confunden con daltonismo */

export const RONDA = 6;

/** ¿Pueden salir juntos? @param {string} a @param {string} b @param {Ahora} s */
export const caben = (a, b, { nivel, facil }) => (nivel === 4 || !estan(PARECIDOS, a, b)) && !(facil && estan(DALTONICOS, a, b));

/** Cuántos colores se ofrecen. En claro y oscuro, el mismo color en sus dos tonos o los cuatro. @param {Ahora} s */
export const cuantos = ({ paso, nivel }) => (paso === 5 ? [2, 2, 4, 4] : [2, 3, 4, 4])[nivel - 1];

/**
 * Los colores entre los que se elige; el primero es el bueno.
 * @param {string} c @param {Ahora} s @param {number} [n] @returns {string[]}
 */
export function opciones(c, s, n = cuantos(s)) {
  if (s.paso === 5) {
    const mismo = c.split('-')[0];
    const otro = COLORES.filter((x) => x.paso === 5 && x.id !== c && x.id.startsWith(mismo)).map((x) => x.id);
    return [c, ...otro, ...shuffle(COLORES.filter((x) => x.paso === 5 && !x.id.startsWith(mismo)).map((x) => x.id))].slice(0, n);
  }
  // Los de este paso y los que ya se conocen
  const conocidos = COLORES.filter((x) => x.id !== c && x.paso <= Math.min(s.paso, 3)).map((x) => x.id);
  /** @type {string[]} */
  let mejor = [c];
  for (let k = 0; k < 20 && mejor.length < n; k++) {
    const l = [c];
    // En el Reto, uno que se parezca
    const parecido = s.nivel === 4 ? shuffle(conocidos).find((x) => estan(PARECIDOS, c, x) && caben(c, x, s)) : undefined;
    if (parecido) l.push(parecido);
    for (const x of shuffle(conocidos)) if (l.length < n && !l.includes(x) && l.every((y) => caben(x, y, s))) l.push(x);
    if (l.length > mejor.length) mejor = l;
  }
  return mejor.slice(0, n);
}

/** Cosas distintas para una ronda. @param {number} n @returns {Cosa[]} */
export const cosasPara = (n) => { let l = shuffle(PINTABLES); while (l.length < n) l = l.concat(shuffle(PINTABLES)); return l.slice(0, n); };

/** Una cosa que es siempre de ese color; en claro y oscuro no hay. @param {string} c @param {string} [menos] */
export const cosaDe = (c, menos) => shuffle(DE_SU_COLOR.filter((o) => o.color === c)).sort((a, b) => Number(a.id === menos) - Number(b.id === menos))[0];

/**
 * Píntalo: qué se pinta, de qué color y con qué botes. En el Reto, dos cosas.
 * @param {string[]} colores @param {Ahora} s
 */
export function rondaPintar(colores, s) {
  const cosas = cosasPara(colores.length);
  return colores.map((c, i) => {
    const botes = opciones(c, s);
    const piden = [{ o: cosas[i], c }];
    if (s.nivel === 4) piden.push({ o: shuffle(PINTABLES.filter((o) => o !== cosas[i]))[0], c: botes[1] });
    return { piden, botes: shuffle(botes) };
  });
}

/** @param {string} id */
export const colorDe = (id) => POR_ID[id];
