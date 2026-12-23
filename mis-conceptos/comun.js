// @ts-check
// Piezas comunes de los juegos de Mis Conceptos: las del motor (core) y lo propio (pictogramas, escenas y preguntas).
import { el, shuffle, pack } from '../core/juegos/comun.js';
import { FAMILIAS, CONCEPTOS, POR_ID } from './datos/conceptos.js';
import { VARIANTES } from './datos/escenas/todas.js';
import { escena } from './componentes/escena.js';
import { ronda, otroDe, opcionesEscena, opcionesPalabra } from './preguntas.js';

export { el, shuffle, nudge, pack, progressBar, roundEnd, fitGrid, settings, totalStars, addStar, speak, sfx, celebrate, tryAgain } from '../core/juegos/comun.js';
export { starsOf } from '../core/lib/almacen.js';
export { praise } from '../core/lib/premios.js';
export { onResize } from '../core/lib/ajuste.js';
export { escena, caja } from './componentes/escena.js';
export * from './preguntas.js';
export { CONCEPTOS, POR_ID, deLaPareja } from './datos/conceptos.js';

/** @typedef {import('../core/juegos/comun.js').Ctx} Ctx */
/** @typedef {import('./datos/conceptos.js').Concepto} Concepto */
/** @typedef {import('./componentes/escena.js').Escena} Escena */
/** @typedef {import('./componentes/escena.js').Variante} Variante */
/** @typedef {import('./componentes/escena.js').Sitio} Sitio */

const conEscenas = new Set(VARIANTES.map((v) => v.par));
/** Conceptos y familias que ya tienen escenas. */
export const LISTOS = CONCEPTOS.filter((c) => conEscenas.has(c.par));
export const GRUPOS = FAMILIAS.filter((f) => LISTOS.some((c) => c.fam === f.id));

/** El pictograma de un concepto. @param {{ id: string, name: string }} c */
export const picto = (c) => el('img.picto', { src: new URL(`./assets/pictos/${c.id}.png`, import.meta.url).pathname, alt: c.name, draggable: false });

/** Lo que se pide a preguntas.js en este momento. @param {string} [pedida] */
export const ahora = (pedida) => ({ fam: /** @type {any} */ (pack.zona()).id, nivel: pack.nivel().id, pedida });

/** Una escena al azar de un concepto. @param {string} c */
export const unaEscena = (c) => escena({ v: shuffle(VARIANTES.filter((v) => v.par === POR_ID[c].par))[0], c });

/** @typedef {import('../core/tipos.d.js').Pregunta} Pregunta */

/** «Escucha y toca»: la voz describe una escena y se busca. @param {number} n @param {Ctx} ctx @returns {Pregunta[]} */
export function preguntasEscuchar(n, { arg }) {
  const a = ahora(arg);
  return ronda({ ...a, n }).map((e) => ({
    e: POR_ID[e.c], decir: `Toca ${e.v.que(e.c)}`, acierto: e.v.frase(e.c), brilla: a.nivel === 1,
    opciones: shuffle(opcionesEscena(e, a.nivel)).map((o) => ({ id: `${o.v.id}:${o.c}`, bien: o.v === e.v && o.c === e.c, texto: o.v.frase(o.c), decir: o.v.frase(o.c), dibujo: escena(o) })),
  }));
}

/** «Elige la palabra»: se ve la escena y se busca su concepto. @param {number} n @param {Ctx} ctx @returns {Pregunta[]} */
export function preguntasElegir(n, { arg }) {
  const a = ahora(arg);
  return ronda({ ...a, n }).map((e) => ({
    e: POR_ID[e.c], texto: e.v.pregunta, decir: e.v.pregunta, acierto: e.v.frase(e.c), brilla: a.nivel === 1, dibujo: escena(e),
    opciones: shuffle(opcionesPalabra(e, a.nivel)).map((c) => ({ id: c, bien: c === e.c, texto: POR_ID[c].name, decir: POR_ID[c].say, icono: a.nivel === 4 ? null : picto(POR_ID[c]) })),
  }));
}

/** «Lo contrario»: se oye un concepto y se toca la escena del contrario. @param {number} n @param {Ctx} ctx @returns {Pregunta[]} */
export function preguntasContrario(n, { arg }) {
  const a = ahora(arg);
  return ronda({ ...a, n, vale: (p) => !!POR_ID[p]?.contrario }).map((e) => {
    const de = POR_ID[otroDe(e.c)];
    return {
      e: POR_ID[e.c], decir: `¿Qué es lo contrario de ${de.say}?`, acierto: `Lo contrario de ${de.say} es ${POR_ID[e.c].say}`, brilla: a.nivel === 1,
      cabecera: el('div.contrario-de', {}, picto(de), el('span', {}, `Lo contrario de «${de.name}»`)),
      // Aquí no hay reto de dos cosas a la vez: se pregunta por el concepto
      opciones: shuffle(opcionesEscena(e, Math.min(a.nivel, 3))).map((o) => ({ id: `${o.v.id}:${o.c}`, bien: o.v === e.v && o.c === e.c, texto: o.v.frase(o.c), decir: o.v.frase(o.c), dibujo: escena(o) })),
    };
  });
}

