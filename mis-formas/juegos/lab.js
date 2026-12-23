// @ts-check
// Laboratorio (#/lab): el trazo de cada forma, con su inicio y su sentido. Solo para revisarlas; no tiene tarjeta.
import { el, figura, COLOR, FORMAS } from '../comun.js';
import { labView } from '../../core/componentes/trazo.js';

/** @param {HTMLElement} view */
export function mount(view) {
  view.classList.add('scroll-y');
  view.replaceChildren(el('h2.lab-title', {}, 'Trazos'), labView(FORMAS.map((f) => ({ figura: figura(f, COLOR), pie: `${f.name} · ${f.tip}` }))));
}
