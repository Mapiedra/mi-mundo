// @ts-check
// Piezas comunes de todos los juegos (genéricos y propios): todo lo que un juego necesita,
// importable desde un único sitio.
import { pack } from '../paquete.js';
import { MmProgreso } from '../componentes/mm-progreso.js';
import { MmFinRonda } from '../componentes/mm-fin-ronda.js';
import '../componentes/mm-opcion.js';
import '../componentes/mm-casilla.js';

export { pack } from '../paquete.js';
export { el, shuffle, sample, nudge } from '../lib/dom.js';
export { roundQueue, createScope } from '../lib/ronda.js';
export { onResize, bestGrid, fitGrid } from '../lib/ajuste.js';
export { settings, addStar, totalStars } from '../lib/almacen.js';
export { speak, sayItem, sayLetter, nombreLetra } from '../lib/voz.js';
export { sfx } from '../lib/sonidos.js';
export { celebrate, tryAgain } from '../lib/premios.js';

/**
 * Contexto que el motor da a cada juego al montarlo.
 * @typedef {Object} Ctx
 * @property {import('../lib/ronda.js').Ambito} scope
 * @property {(fn: (() => void) | null) => void} setRepeat
 * @property {import('../tipos.d.js').JuegoDecl} juego   la declaración del juego
 * @property {Record<string, any>} opciones              juego.opciones (o {})
 * @property {number} [param]                            el número de #/juego/número
 * @property {string} [arg]                              lo mismo como texto (#/trace/ñ)
 */

/** Barra de progreso del paquete (coche, avión…). @param {number} total */
export function progressBar(total) {
  const node = /** @type {MmProgreso} */ (document.createElement('mm-progreso'));
  node.configurar(total, pack.decl.progreso.icono, pack.decl.progreso.meta);
  return { node, set: (/** @type {number} */ d) => node.set(d) };
}

/**
 * Pantalla de fin de ronda.
 * @param {HTMLElement} view
 * @param {{ items: any[], onAgain: () => void, title?: string }} o
 */
export function roundEnd(view, { items, onAgain, title = '¡Ronda terminada!' }) {
  const fin = /** @type {MmFinRonda} */ (document.createElement('mm-fin-ronda'));
  view.replaceChildren(fin.configurar({
    items, onAgain, title, premios: pack.premios(items.length), para: pack.premio.para,
    img: (e) => pack.img(e),
  }));
}

/** Sustituye {cosa} por la palabra actual («marca», «país», «comunidad»). @param {string} t */
export const texto = (t) => t.replaceAll('{cosa}', pack.cosa());
