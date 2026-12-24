// @ts-check
// Mis colores: todos, con las estrellas ganadas. Tocar uno: se oye, se ven cosas de ese color y se puede pintar con él.
import { el, totalStars, starsOf, speak, sfx, fitGrid, dibujo, COLORES, DE_SU_COLOR, PINTABLES, conColor, esDe } from '../comun.js';

/** @typedef {import('../comun.js').Color} Color */

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  const total = totalStars();
  /** @type {HTMLElement | null} */
  let modal = null;
  const cerrar = () => { modal?.remove(); modal = null; };

  /** @param {Color} c */
  function abrir(c) {
    sfx.pop();
    cerrar();
    const n = starsOf(c.id);
    // Las suyas; los claros y oscuros no tienen, y se enseñan con cosas pintadas
    const suyas = DE_SU_COLOR.filter((o) => o.color === c.id);
    const cosas = suyas.length ? suyas : PINTABLES.slice(1, 3);
    modal = el('div.modal', { onclick: (/** @type {MouseEvent} */ ev) => { if (ev.target === modal) cerrar(); } },
      el('div.modal-card.color-card.pop-in', {},
        el('h2', {}, c.name),
        el('div.color-cosas', {},
          el('button.color-cosa', { type: 'button', 'aria-label': c.name, onclick: () => speak(c.say) }, dibujo('mancha', c.id)),
          cosas.map((o) => el('button.color-cosa', { type: 'button', 'aria-label': conColor(o, c.id), onclick: () => speak(suyas.length ? esDe(o, c.id) : conColor(o, c.id)) }, dibujo(o.id, c.id)))),
        el('div.stars', {}, n ? `${'⭐'.repeat(Math.min(n, 8))}${n > 8 ? ` ×${n}` : ''}` : 'Aún sin estrellas'),
        el('div.end-actions', {},
          el('a.btn.btn-primary', { href: `#/paint/${c.id}` }, '🖌️ Píntalo'),
          el('button.btn', { type: 'button', onclick: cerrar }, '✖ Cerrar'))));
    document.body.append(modal);
    speak(c.say);
  }

  const rejilla = el('div.album-grid', {}, COLORES.map((c) => {
    const n = starsOf(c.id);
    return el('button.album-item.color-item', { type: 'button', 'aria-label': c.name, onclick: () => abrir(c) },
      dibujo('mancha', c.id), el('span.color-nombre', {}, c.name), n ? el('span.album-star', { 'aria-hidden': 'true' }, n > 1 ? `⭐${n}` : '⭐') : null);
  }));
  const area = el('div.fit-area', {}, rejilla);
  view.replaceChildren(el('p.album-head', {}, total ? `Tienes ⭐ ${total} ${total === 1 ? 'estrella' : 'estrellas'}` : 'Toca un color para escucharlo'), area);
  fitGrid(scope, rejilla, COLORES.length, { container: area, gap: (w) => (w < 500 ? 8 : 14), max: 230 });
  setRepeat(() => speak('Estos son tus colores. Toca uno para escucharlo'));
  speak('Estos son tus colores');
  return cerrar;
}
