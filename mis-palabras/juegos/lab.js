// @ts-check
// Laboratorio de palabras (#/lab): todas, por pasos, con su dibujo, sus sílabas y su trazado.
// Solo para revisarlas; no tiene tarjeta en el inicio.
import { el, pack, speak, escrita, palabra, forma, dibujoDe, GRUPOS } from '../comun.js';

/** @typedef {import('../comun.js').Palabra} Palabra */

/** @param {HTMLElement} view */
export function mount(view) {
  view.classList.add('scroll-y');
  view.replaceChildren(...GRUPOS.filter((g) => g.paso >= 0).flatMap((g) => {
    const lista = pack.all.filter((/** @type {Palabra} */ p) => p.paso === g.paso);
    return lista.length ? [
      el('h2.lab-title', {}, `${g.icon} ${g.label} (${lista.length})`),
      el('div.lab', {}, lista.map((/** @type {Palabra} */ p) => el('figure', { onclick: () => speak(p.say) },
        el('div.lab-dibujo', {}, dibujoDe(p)),
        el('div.lab-palabra', {}, escrita(p)),
        el('div.lab-silabas', {}, p.silabas.map((s) => palabra(forma(s)))),
        el('figcaption', {}, `${p.silabas.join('-')} · ${p.tema}`)))),
    ] : [];
  }));
}
