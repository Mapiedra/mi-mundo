// @ts-check
// Juego 7 · Mis letras.  El abecedario entero con las estrellas ganadas.
// Tocar una: se oye, se ve su palabra y se puede escribir.
import { el, totalStars, starsOf, speak, sfx, fitGrid, nombreLetra, letra, palabra, enForma, pintarLetra, todas, otraForma, PALABRAS, DENTRO } from '../comun.js';

/** @typedef {import('../comun.js').Letra} Letra */

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  const total = totalStars();
  /** @type {HTMLElement | null} */
  let modal = null;

  /** @param {Letra} l */
  function open(l) {
    sfx.pop();
    close();
    const s = starsOf(l.id);
    const { e, w } = PALABRAS[l.L][0];
    const clave = DENTRO.includes(l.L) ? w.toUpperCase().indexOf(l.L) : 0;
    const may = l.may ? l : otraForma(l);
    modal = el('div.modal', { onclick: (/** @type {MouseEvent} */ ev) => { if (ev.target === modal) close(); } },
      el('div.modal-card.num-card.letra-card.pop-in', {},
        pintarLetra(el('div.modal-num', {}, el('div.formas', {}, letra(may.id), letra(otraForma(may).id))), l.id),
        el('h2', {}, nombreLetra(l.id)),
        el('div.modal-qty', {}, el('div.letra-fin', {},
          el('span.letra-emoji', { 'aria-hidden': 'true' }, e),
          el('div.letra-palabra', {}, palabra(enForma(w), (k) => (k === clave ? '' : 'apagada'))))),
        el('div.stars', {}, s ? `${'⭐'.repeat(Math.min(s, 8))}${s > 8 ? ` ×${s}` : ''}` : 'Aún sin estrellas'),
        el('div.end-actions', {},
          el('a.btn.btn-primary', { href: `#/trace/${encodeURIComponent(l.id)}` }, '✍️ Escríbela'),
          el('button.btn', { type: 'button', 'aria-label': 'Escuchar', onclick: () => speak(l.say) }, '🔊'),
          el('button.btn', { type: 'button', onclick: close }, '✖ Cerrar'))));
    document.body.append(modal);
    speak(l.say);
  }
  function close() { modal?.remove(); modal = null; }

  const lista = todas();
  const grid = el('div.album-grid', {}, lista.map((l) => {
    const s = starsOf(l.id);
    return pintarLetra(el(`button.album-item${s ? '.has-star' : ''}`, { type: 'button', 'aria-label': nombreLetra(l.id), onclick: () => open(l) },
      letra(l.id), s ? el('span.album-star', { 'aria-hidden': 'true' }, s > 1 ? `⭐${s}` : '⭐') : null), l.id);
  }));
  view.replaceChildren(
    el('p.album-head', {}, total ? `Tienes ⭐ ${total} ${total === 1 ? 'estrella' : 'estrellas'}` : 'Toca una letra para escucharla'),
    el('div.fit-area.album-area', {}, grid));
  fitGrid(scope, grid, lista.length, { gap: (w) => (w < 500 ? 8 : 12), max: 190 });
  setRepeat(() => speak('Estas son tus letras. Toca una para escucharla'));
  speak('Estas son tus letras');
  return () => close();
}
