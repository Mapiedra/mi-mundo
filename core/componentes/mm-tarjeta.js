// @ts-check
// <mm-tarjeta>: tarjeta grande de un juego en la pantalla de inicio.
import { el } from '../lib/dom.js';

export class MmTarjeta extends HTMLElement {
  /** @param {{ href: string, icono: string, titulo: string, pista?: string, color?: string, extra?: string, principal?: boolean, onclick?: () => void }} o */
  configurar({ href, icono, titulo, pista, color, extra, principal, onclick }) {
    this.replaceChildren(el(principal ? 'a.game-card.main' : 'a.game-card', { href, dataset: { color: color || '' }, onclick },
      el('span.game-icon', { 'aria-hidden': 'true' }, icono),
      el('span.game-title', {}, titulo),
      pista ? el('span.game-hint', {}, pista) : null,
      extra ? el('span.game-extra', {}, extra) : null));
    return this;
  }
}
if (!customElements.get('mm-tarjeta')) customElements.define('mm-tarjeta', MmTarjeta);
