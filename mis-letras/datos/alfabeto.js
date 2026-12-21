// @ts-check
// Las 27 letras en sus dos formas, los grupos en que se practican y las que se parecen.
import { settings } from '../../core/lib/almacen.js';
import { nombreLetra } from '../../core/lib/voz.js';
import { ABECEDARIO, esMay } from '../../core/componentes/letras.js';
import { PALABRAS, DENTRO } from './palabras.js';

export { FORMAS, esMay, figura, colorDe, sinTilde } from '../../core/componentes/letras.js';

/**
 * Una letra de la colección. `id` es ella misma, así que A y a guardan sus estrellas por separado.
 * @typedef {{ id: string, name: string, say: string, L: string, may: boolean, n: number, similar: string[] }} Letra
 */

/** @type {{ id: string, letras: string, label: string, icon: string, color: string, hint?: string }[]} */
const LISTA = [
  { id: 'vocales', letras: 'AEIOU', label: 'Vocales', icon: 'A', color: 'red' },
  { id: 'b-g', letras: 'BCDFG', label: 'De la B a la G', icon: 'B', color: 'blue' },
  { id: 'h-m', letras: 'HJKLM', label: 'De la H a la M', icon: 'H', color: 'amber' },
  { id: 'n-r', letras: 'NÑPQR', label: 'De la N a la R', icon: 'N', color: 'purple' },
  { id: 's-z', letras: 'STVWXYZ', label: 'De la S a la Z', icon: 'S', color: 'teal' },
  { id: 'todas', letras: ABECEDARIO.join(''), label: 'Todas', icon: '🔤', color: 'green' },
];
export const GRUPOS = LISTA;
export const grupo = () => GRUPOS.find((g) => g.id === settings.get('grupo')) || GRUPOS[0];

export const LEVELS = [
  { id: 1, label: 'Con ayuda', icon: '⭐', hint: 'Flechas, demostración y camino ancho' },
  { id: 2, label: 'Un poco', icon: '⭐⭐', hint: 'Menos pistas' },
  { id: 3, label: 'Yo solo', icon: '⭐⭐⭐', hint: 'Solo la silueta' },
];

// Letras que se confunden, por forma
const PARECIDAS_MAY = ['MNÑ', 'EFL', 'OQCG', 'BPRD', 'VUY', 'VW', 'MW', 'IJL', 'KX', 'ZS', 'TI', 'AV', 'HN'];
const PARECIDAS_MIN = ['bdpq', 'nmñh', 'nu', 'oace', 'ijl', 'uvw', 'gqy', 'tf', 'sz', 'kx', 'rn', 'vy', 'hb'];
/** @param {string} c */
const parecidas = (c) => [...new Set((c < 'a' || c === 'Ñ' ? PARECIDAS_MAY : PARECIDAS_MIN).filter((g) => g.includes(c)).flatMap((g) => [...g]))].filter((x) => x !== c);

/** «la eme, de mano»; la Ñ y la X, «la eñe, como en niño». @param {string} L mayúscula */
const decir = (L) => `la ${nombreLetra(L)}, ${DENTRO.includes(L) ? 'como en' : 'de'} ${PALABRAS[L][0].w}`;

/** @type {Letra[]} Las 54: primero las mayúsculas. */
export const LETRAS = [true, false].flatMap((may) => ABECEDARIO.map((L, n) => {
  const c = may ? L : L.toLowerCase();
  return { id: c, name: c, say: decir(L), L, may, n, similar: parecidas(c) };
}));
/** @type {Record<string, Letra>} */
export const POR_ID = Object.fromEntries(LETRAS.map((l) => [l.id, l]));
/** Las 27 de la forma elegida (ABC o abc), en orden alfabético. */
export const todas = (may = esMay()) => LETRAS.filter((l) => l.may === may);
/** Las del grupo elegido. */
export const delGrupo = () => todas().filter((l) => grupo().letras.includes(l.L));
/** La otra forma de una letra (M ↔ m). @param {Letra} l */
export const otraForma = (l) => POR_ID[l.may ? l.L.toLowerCase() : l.L];
