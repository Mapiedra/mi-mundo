// @ts-check
// Laboratorio (#/lab): todos los dibujos, para revisarlos. No tiene tarjeta.
import { el, figura, forma, objeto, COLOR, FORMAS, CUERPOS, VARIANTES, OBJETOS } from '../comun.js';
import { labView } from '../../core/componentes/trazo.js';
import { dibujoDe } from './construir.js';
import { CONSTRUCCIONES } from '../datos/construcciones.js';

/** @param {HTMLElement} view */
export function mount(view) {
  view.classList.add('scroll-y');
  view.replaceChildren(
    el('h2.lab-title', {}, 'Trazos'), labView(FORMAS.map((f) => ({ figura: figura(f, COLOR), pie: `${f.name} · ${f.tip}` }))),
    el('h2.lab-title', {}, 'Variantes y cuerpos'),
    el('div.lab-objetos', {}, FORMAS.flatMap((f) => (VARIANTES[f.id] || []).map((v) => el('figure', {}, forma(f, { entera: true, trazo: v.trazo })))), CUERPOS.map((f) => el('figure', {}, forma(f, { entera: true }), el('figcaption', {}, f.say)))),
    el('h2.lab-title', {}, 'Construcciones'),
    el('div.lab-objetos.lab-obras', {}, CONSTRUCCIONES.map((c) => el('figure', {}, dibujoDe(c), el('figcaption', {}, c.say)))),
    el('h2.lab-title', {}, 'Cosas, y su contorno'),
    el('div.lab-objetos', {}, OBJETOS.flatMap((o) => [false, true].map((luz) => el('figure', {}, objeto(o, { luz }), el('figcaption', {}, luz ? o.forma : o.say))))));
}
