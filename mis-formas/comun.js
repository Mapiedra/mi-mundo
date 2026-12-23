// @ts-check
// Piezas comunes de los juegos de Mis Formas: las del motor (core) y lo propio (las formas dibujadas).
import { pack } from '../core/juegos/comun.js';
import { FORMAS, GRUPOS } from './datos/formas.js';

export { el, shuffle, nudge, pack, progressBar, roundEnd, fitGrid, onResize, bestGrid, settings, totalStars, addStar, speak, sfx, celebrate, tryAgain } from '../core/juegos/comun.js';
export { svg } from '../core/lib/dom.js';
export { starsOf } from '../core/lib/almacen.js';
export { menosPremiados } from '../core/lib/ronda.js';
export { praise } from '../core/lib/premios.js';
export { pizarra } from '../core/juegos/pizarra.js';
export { forma, colores, COLOR } from './componentes/forma.js';
export * from './datos/formas.js';
export * from './preguntas.js';

/** @typedef {import('./datos/formas.js').Forma} Forma */
/** @typedef {import('../core/juegos/comun.js').Ctx} Ctx */

/** Las formas del grupo elegido en el inicio. */
export function delGrupo() {
  const g = GRUPOS.find((x) => x.id === pack.zona()?.id);
  return g ? FORMAS.filter((f) => g.formas.includes(f.id)) : FORMAS;
}

/** Una forma para la pizarra. @param {Forma} f @param {string} color @returns {import('../core/componentes/trazo.js').Figura} */
export const figura = (f, color) => ({
  partes: [{ glifo: { strokes: [f.trazo], tip: f.tip }, dx: 0 }], ancho: 140, alto: 140, color, etiqueta: f.name,
  // De memoria: dos líneas dicen lo grande que es
  ...(pack.nivel().id === 4 ? { pauta: [f.caja[1], f.caja[1] + f.caja[3]] } : {}),
});
