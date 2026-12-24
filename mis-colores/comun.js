// @ts-check
// Piezas comunes de los juegos de Mis Colores: las del motor (core) y lo propio (dibujos, frases y preguntas).
import { el, shuffle, pack, settings } from '../core/juegos/comun.js';
import { menosPremiados } from '../core/lib/ronda.js';
import { POR_ID } from './datos/colores.js';
import { PINTABLES } from './datos/cosas.js';
import { dibujo } from './componentes/dibujos.js';
import { opciones, cosaDe, cosasPara } from './preguntas.js';
import { conColor, esDe, deQueColor, mayus } from './frases.js';

export { el, shuffle, nudge, pack, progressBar, roundEnd, fitGrid, settings, totalStars, addStar, speak, sfx, celebrate, tryAgain } from '../core/juegos/comun.js';
export { starsOf } from '../core/lib/almacen.js';
export { praise } from '../core/lib/premios.js';
export { dibujo, pintar, tarro } from './componentes/dibujos.js';
export * from './frases.js';
export * from './preguntas.js';
export { COLORES, POR_ID, PASOS, esDelPaso } from './datos/colores.js';
export { PINTABLES, DE_SU_COLOR, COSAS } from './datos/cosas.js';

/** @typedef {import('../core/juegos/comun.js').Ctx} Ctx */
/** @typedef {import('./datos/colores.js').Color} Color */
/** @typedef {import('./datos/cosas.js').Cosa} Cosa */
/** @typedef {import('../core/tipos.d.js').Pregunta} Pregunta */

/**
 * Lo elegido en el inicio y en Ajustes. Si se pide un color (desde el álbum), el paso es uno en el que salga.
 * @param {string} [pedido] @returns {import('./preguntas.js').Ahora}
 */
export function ahora(pedido) {
  const suyo = (pedido && POR_ID[pedido]?.paso) || 0;
  let paso = /** @type {any} */ (pack.zona()).paso;
  if (suyo === 5) paso = 5; else if (suyo) paso = paso === 5 ? 4 : Math.max(paso, suyo);
  return { paso, nivel: pack.nivel().id, facil: !!settings.get('facil') };
}

/** Los colores de una ronda: el pedido (#/paint/rojo) o los que menos estrellas tienen. @param {number} n @param {string} [pedido] @returns {string[]} */
export const coloresDeRonda = (n, pedido) => (pedido && POR_ID[pedido] ? Array(n).fill(pedido) : menosPremiados(n, pack.pool(), (/** @type {Color} */ c) => c.id).map((/** @type {Color} */ c) => c.id));

/** La mancha de un color; con el ajuste, su nombre debajo (siempre en negro). @param {string} c @param {string} [que] */
export function mancha(c, que = 'mancha') {
  const d = dibujo(que, c, POR_ID[c].name);
  return settings.get('nombres') ? el('span.con-nombre', {}, d, el('span.nombre-color', { 'aria-hidden': 'true' }, POR_ID[c].name)) : d;
}

/** «Escucha y toca»: el color o, en el Reto, una cosa de un color. @param {number} n @param {Ctx} ctx @returns {Pregunta[]} */
export function preguntasEscuchar(n, { arg }) {
  const s = ahora(arg);
  return coloresDeRonda(n, arg).map((c) => {
    if (s.nivel < 4) {
      return {
        e: POR_ID[c], decir: `Toca el ${POR_ID[c].say}`, acierto: `Es el ${POR_ID[c].say}`, brilla: s.nivel === 1,
        opciones: shuffle(opciones(c, s)).map((x) => ({ id: x, bien: x === c, texto: POR_ID[x].name, decir: `Ese es el ${POR_ID[x].say}`, dibujo: mancha(x) })),
      };
    }
    // Dos cosas en dos colores: hay que atender a las dos palabras
    const [o, o2] = cosasPara(2);
    const [, c2] = opciones(c, s, 2);
    return {
      e: POR_ID[c], decir: `Toca ${conColor(o, c)}`, acierto: `Es ${conColor(o, c)}`,
      opciones: shuffle([{ x: o, y: c }, { x: o, y: c2 }, { x: o2, y: c }, { x: o2, y: c2 }]).map(({ x, y }) => ({
        id: `${x.id}:${y}`, bien: x === o && y === c, texto: conColor(x, y), decir: `Es ${conColor(x, y)}`, dibujo: dibujo(x.id, y),
      })),
    };
  });
}

/** «¿De qué color es?»: se ve la cosa pintada; en el Reto, sin pintar, y hay que acordarse. @param {number} n @param {Ctx} ctx @returns {Pregunta[]} */
export function preguntasElegir(n, { arg }) {
  const s = ahora(arg);
  const pinta = shuffle(PINTABLES);
  return coloresDeRonda(n, arg).map((c, i) => {
    const suya = cosaDe(c);
    const memoria = s.nivel === 4 && !!suya;
    const o = suya && (memoria || i % 2) ? suya : pinta[i % pinta.length];
    const d = dibujo(o.id, c, memoria ? o.n : mayus(conColor(o, c)));
    if (memoria) d.classList.add('de-memoria');
    return {
      e: POR_ID[c], texto: deQueColor(o), decir: deQueColor(o), acierto: esDe(o, c), brilla: s.nivel === 1, dibujo: d,
      opciones: shuffle(opciones(c, s)).map((x) => ({ id: x, bien: x === c, texto: POR_ID[x].name, decir: POR_ID[x].say, icono: dibujo('mancha', x) })),
    };
  });
}
