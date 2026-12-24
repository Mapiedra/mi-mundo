// @ts-check
// Laboratorio de colores (#/lab): tonos, dibujos y frases, para revisarlos. No tiene tarjeta en el inicio.
import { el, speak, dibujo, COLORES, PINTABLES, DE_SU_COLOR, conColor, esDe, laCosa } from '../comun.js';

/** @param {HTMLElement} view */
export function mount(view) {
  view.classList.add('scroll-y');
  const ficha = (/** @type {Node[]} */ nodos, /** @type {string} */ pie) => el('figure', { onclick: () => speak(pie) }, el('div.lab-dib', {}, nodos), el('figcaption', {}, pie));
  view.replaceChildren(
    el('h2.lab-title', {}, 'Tonos'),
    el('div.lab', {}, COLORES.map((c) => ficha([dibujo('mancha', c.id), dibujo('bote', c.id)], c.name))),
    el('h2.lab-title', {}, 'De su color'),
    el('div.lab', {}, DE_SU_COLOR.map((o) => ficha([dibujo(o.id, /** @type {string} */ (o.color)), dibujo(o.id, null)], esDe(o, /** @type {string} */ (o.color))))),
    ...PINTABLES.flatMap((o) => [el('h2.lab-title', {}, laCosa(o)),
      el('div.lab', {}, ficha([dibujo(o.id, null)], 'sin pintar'), COLORES.map((c) => ficha([dibujo(o.id, c.id)], conColor(o, c.id))))]),
  );
}
