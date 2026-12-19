// @ts-check
// <mm-progreso>: barra de progreso con un icono (coche, avión…) que avanza hasta la meta.
import { el } from '../lib/dom.js';

export class MmProgreso extends HTMLElement {
  /** @param {number} total @param {string} icono @param {string} meta */
  configurar(total, icono, meta) {
    this.total = total;
    this.className = 'progress';
    this.setAttribute('role', 'progressbar');
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', String(total));
    this.car = el('span.progress-car', { 'aria-hidden': 'true' }, icono);
    this.fill = el('div.progress-fill');
    this.replaceChildren(el('div.progress-track', {}, this.fill, this.car), el('span.progress-flag', { 'aria-hidden': 'true' }, meta));
    this.set(0);
    return this;
  }
  /** @param {number} done */
  set(done) {
    const pct = Math.min(100, (done / (this.total || 1)) * 100);
    this.fill.style.width = pct + '%';
    this.car.style.left = `calc(${pct}% - ${(pct / 100) * 2.2}rem)`;
    this.setAttribute('aria-valuenow', String(done));
  }
}
if (!customElements.get('mm-progreso')) customElements.define('mm-progreso', MmProgreso);
