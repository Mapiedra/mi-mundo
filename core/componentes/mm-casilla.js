// @ts-check
// <mm-casilla>: casilla con la imagen de un elemento (logo o bandera) que se puede tocar.
import { el } from '../lib/dom.js';

export class MmCasilla extends HTMLElement {
  /** @param {{ img: HTMLElement, label: string, clase?: string, onclick: (b: HTMLButtonElement) => void }} o */
  configurar({ img, label, clase = 'logo-option', onclick }) {
    /** @type {HTMLButtonElement} */
    this.boton = el(`button.${clase}`, { type: 'button', 'aria-label': label }, img);
    this.boton.addEventListener('click', () => onclick(this.boton));
    this.replaceChildren(this.boton);
    return this;
  }
}
if (!customElements.get('mm-casilla')) customElements.define('mm-casilla', MmCasilla);
