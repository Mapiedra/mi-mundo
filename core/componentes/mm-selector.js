// @ts-check
// <mm-selector>: ventana con opciones grandes (nivel, zona…). Devuelve la opción elegida.
import { el } from '../lib/dom.js';
import { speak } from '../lib/voz.js';
import { sfx } from '../lib/sonidos.js';

/**
 * @typedef {{ id: any, label: string, icon: string, color?: string, hint?: string }} Opcion
 */
export class MmSelector extends HTMLElement {
  /** @param {string} titulo @param {Opcion[]} opciones @param {any} actual @param {(o: Opcion) => void} alElegir */
  configurar(titulo, opciones, actual, alElegir) {
    this.className = 'modal';
    this.addEventListener('click', (e) => { if (e.target === this) this.remove(); });
    this.replaceChildren(el('div.modal-card.picker-card.pop-in', {},
      el('h2', {}, titulo),
      el('div.picker-grid', { dataset: { n: opciones.length } }, opciones.map((o) =>
        el('button.picker-option', {
          type: 'button', 'aria-pressed': String(o.id === actual), dataset: o.color ? { color: o.color } : {},
          onclick: () => { this.remove(); sfx.pop(); alElegir(o); },
        },
        el('span.picker-icon', { 'aria-hidden': 'true' }, o.icon),
        el('span.picker-label', {}, o.label),
        o.hint ? el('span.picker-hint', {}, o.hint) : null))),
      el('button.btn', { type: 'button', onclick: () => this.remove() }, '✖ Cerrar')));
    return this;
  }
}
if (!customElements.get('mm-selector')) customElements.define('mm-selector', MmSelector);

/** Abre un selector y dice el título en voz alta. @param {string} titulo @param {Opcion[]} opciones @param {any} actual @param {(o: Opcion) => void} alElegir */
export function abrirSelector(titulo, opciones, actual, alElegir) {
  const s = /** @type {MmSelector} */ (document.createElement('mm-selector'));
  document.body.append(s.configurar(titulo, opciones, actual, alElegir));
  speak(titulo);
  return s;
}
