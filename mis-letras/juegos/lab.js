// @ts-check
// Laboratorio de trazos (#/lab): las 54 letras y las vocales con tilde, con el orden, el sentido
// y el inicio de cada trazo. Solo para revisarlas; no tiene tarjeta en el inicio.
import { el } from '../../core/lib/dom.js';
import { labView } from '../../core/componentes/trazo.js';
import { ABECEDARIO, GLIFOS } from '../../core/datos/letras.js';
import { figura } from '../datos/alfabeto.js';

/** @param {HTMLElement} view */
export function mount(view) {
  view.classList.add('scroll-y');
  const vista = (/** @type {string[]} */ lista) => labView(lista.map((c) => ({ figura: figura(c), pie: `${c} · ${GLIFOS[c].tip}` })));
  view.replaceChildren(
    el('h2.lab-title', {}, 'Mayúsculas'), vista(ABECEDARIO),
    el('h2.lab-title', {}, 'Minúsculas'), vista(ABECEDARIO.map((c) => c.toLowerCase())),
    el('h2.lab-title', {}, 'Solo para escribir nombres'), vista([...'ÁÉÍÓÚÜáéíóúü']));
}
