// @ts-check
// <mm-fin-ronda>: pantalla de fin de ronda, igual en todos los juegos.
import { el } from '../lib/dom.js';
import { speak, sayItem } from '../lib/voz.js';
import { sfx } from '../lib/sonidos.js';
import { coletilla } from '../lib/perfil.js';

export class MmFinRonda extends HTMLElement {
  /**
   * @param {{ items: any[], title: string, premios: string, para?: string, onAgain: () => void, img: (e: any) => HTMLElement }} o
   */
  configurar({ items, title, premios, para, onAgain, img }) {
    this.className = 'round-end';
    const uniq = [...new Map(items.map((b) => [b.id, b])).values()];
    this.replaceChildren(
      el('div.trophy', { 'aria-hidden': 'true' }, '🏆'),
      el('h2', {}, title),
      el('p.muted', {}, `Has ganado ${premios}${para ? ` ${para}` : ''}`),
      el('div.mini-items', {}, uniq.map((b) => el('button.mini-item', { onclick: () => sayItem(b), 'aria-label': b.name }, img(b)))),
      el('div.end-actions', {},
        el('button.btn.btn-primary', { onclick: onAgain }, '🔁 Otra vez'),
        el('a.btn', { href: '#/' }, '🏠 Casa')),
    );
    sfx.engine();
    speak(`${title.replace(/!$/, `${coletilla()}!`)} Has ganado ${premios}`);
    return this;
  }
}
if (!customElements.get('mm-fin-ronda')) customElements.define('mm-fin-ronda', MmFinRonda);
