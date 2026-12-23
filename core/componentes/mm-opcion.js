// @ts-check
// <mm-opcion>: botón grande con un nombre y un altavoz para escucharlo sin elegirlo.
import { el } from '../lib/dom.js';

export class MmOpcion extends HTMLElement {
  /** @param {{ texto: string, onElegir: (b: HTMLButtonElement) => void, onEscuchar: () => void, clase?: string, icono?: string | Node | null, color?: string, altavoz?: boolean }} o */
  configurar({ texto, onElegir, onEscuchar, clase = '', icono, color, altavoz = true }) {
    const size = texto.length > 20 ? '.xlong' : texto.length > 13 ? '.long' : '';
    /** @type {HTMLButtonElement} */
    this.boton = el(`button.option${size}${clase}`, { type: 'button', dataset: color ? { color } : {} },
      icono ? el('span.cont-icon', { 'aria-hidden': 'true' }, icono) : null,
      el('span.option-text', {}, texto),
      altavoz ? el('span.listen', { role: 'button', 'aria-label': `Escuchar ${texto}`,
        onclick: (/** @type {Event} */ e) => { e.stopPropagation(); onEscuchar(); } }, '🔊') : null);
    this.boton.addEventListener('click', () => onElegir(this.boton));
    this.replaceChildren(this.boton);
    return this;
  }
}
if (!customElements.get('mm-opcion')) customElements.define('mm-opcion', MmOpcion);
