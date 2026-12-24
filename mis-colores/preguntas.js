// @ts-check
// Qué se pregunta y entre qué se elige. Sin pantalla: se prueba aparte.
// Fuera del Reto (nivel 4) nunca se ofrecen juntos dos colores que se parecen.
import { shuffle } from '../core/lib/dom.js';
import { COLORES, POR_ID, PARECIDOS, DALTONICOS, estan, mezclar, mezclasDe } from './datos/colores.js';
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

/**
 * Cada uno a su cubo: los cubos son los mismos toda la ronda y a todos les toca algo.
 * @param {string} c @param {Ahora} s
 */
export function rondaCubos(c, s) {
  const cubos = opciones(c, s, s.paso === 5 ? cuantos(s) : [2, 2, 3, 4][s.nivel - 1]);
  const sueltas = shuffle(PINTABLES.filter((o) => o.id !== 'cubo')); // un cubo dentro de un cubo despista
  /** @type {string[]} */
  const usadas = [];
  const cosas = shuffle(Array.from({ length: RONDA }, (_, i) => cubos[i % cubos.length])).map((x, i) => {
    const suya = i % 2 ? shuffle(DE_SU_COLOR.filter((o) => o.color === x && !usadas.includes(o.id)))[0] : undefined;
    const o = suya || /** @type {Cosa} */ (sueltas.pop());
    usadas.push(o.id);
    return { o, c: x };
  });
  return { cubos: shuffle(cubos), cosas };
}

/** El coche tiene ruedas negras y cristales claros: no sale de otro color cuando se busca lo negro o lo blanco. */
const ENGANA = ['negro', 'blanco'];
/**
 * Busca lo rojo: varias cosas de ese color entre otras. Las otras son siempre de las que se pintan enteras: un tomate
 * tiene la hoja verde y, buscando lo verde, engañaría.
 * @param {string} c @param {Ahora} s
 */
export function rondaBuscar(c, s) {
  const total = [4, 6, 8, 8][s.nivel - 1], suyas = [2, 3, 3, 4][s.nivel - 1];
  const otros = opciones(c, s).slice(1);
  const propias = shuffle(DE_SU_COLOR.filter((o) => o.color === c)).slice(0, suyas - 2 || 1);
  const resto = shuffle(PINTABLES).sort((a, b) => (ENGANA.includes(c) ? Number(b.id === 'coche') - Number(a.id === 'coche') : 0));
  const buenas = [...propias, ...resto.splice(0, suyas - propias.length)].map((o) => ({ o, c, bien: true }));
  const malas = resto.slice(0, total - suyas).map((o, i) => ({ o, c: otros[i % otros.length], bien: false }));
  return shuffle([...buenas, ...malas]);
}

/**
 * Mezcla colores: qué se junta, qué sale y entre qué se elige.
 * Nivel 1: los dos botes. 2 y 3: lo que puede salir. Reto: cuatro botes, y solo dos sirven.
 * @param {number} n @param {Ahora} s @param {string} [pedido]
 */
export function rondaMezclas(n, s, pedido) {
  const todas = mezclasDe(s.paso);
  const suyas = todas.filter((m) => m.sale === pedido);
  let l = shuffle(suyas.length ? suyas : todas);
  while (l.length < n) { const m = shuffle(suyas.length ? suyas : todas); if (m.length > 1 && m[0] === l[l.length - 1]) m.push(/** @type {any} */ (m.shift())); l = l.concat(m); }
  return l.slice(0, n).map((m) => {
    if (s.nivel === 1) return { ...m, entre: [m.a, m.b] };
    if (s.nivel === 4) {
      const botes = s.paso === 5 ? ['azul', 'verde', 'blanco', 'negro'] : ['rojo', 'azul', 'amarillo', 'blanco', 'negro'];
      return { ...m, entre: shuffle([m.a, m.b, ...shuffle(botes.filter((x) => x !== m.a && x !== m.b)).slice(0, 2)]) };
    }
    return { ...m, entre: shuffle(saldria(m, s)) };
  });
}
/** Lo que podría salir; el primero, lo que sale. @param {{ a: string, b: string, sale: string }} m @param {Ahora} s */
function saldria(m, s) {
  const n = s.nivel;
  if (s.paso === 5) return opciones(m.sale, s, n);
  const otros = COLORES.filter((x) => x.paso <= Math.max(2, Math.min(s.paso, 3)) && ![m.a, m.b, m.sale].includes(x.id)).map((x) => x.id);
  let mejor = [m.sale];
  for (let k = 0; k < 20 && mejor.length < n; k++) {
    const l = [m.sale];
    for (const x of shuffle(otros)) if (l.length < n && l.every((y) => caben(x, y, s))) l.push(x);
    if (l.length > mejor.length) mejor = l;
  }
  return mejor;
}
export { mezclar };

/** @param {string} id */
export const colorDe = (id) => POR_ID[id];
