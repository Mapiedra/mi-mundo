// @ts-check
// Mis formas: todas, con sus estrellas. Al tocar una se ve con tres cosas que la tienen y se puede dibujar.
import { el, totalStars, starsOf, speak, sfx, fitGrid, forma, objeto, objetosDe, GRUPOS, TODAS, POR_ID } from '../comun.js';

/** @typedef {import('../comun.js').Forma} Forma */

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  const total = totalStars();
  /** @type {HTMLElement | null} */
  let modal = null;
  const cerrar = () => { modal?.remove(); modal = null; };

  /** @param {Forma} f */
  function abrir(f) {
    sfx.pop();
    cerrar();
    const s = starsOf(f.id), cosas = objetosDe(f.id);
    modal = el('div.modal', { onclick: (/** @type {MouseEvent} */ ev) => { if (ev.target === modal) cerrar(); } },
      el('div.modal-card.forma-card.pop-in', {},
        el('button.ficha-forma', { type: 'button', 'aria-label': `Escuchar ${f.name}`, onclick: () => speak(f.say) }, forma(f, { entera: true })),
        el('h2', {}, f.name),
        el('div.stars', {}, s ? `⭐ ${s}` : 'Aún sin estrellas'),
        el('div.ficha-cosas', {}, cosas.map((o) => el('button.ficha-cosa', { type: 'button', onclick: () => speak(`${o.say.replace(/^./, (c) => c.toUpperCase())} tiene forma de ${f.name}`) },
          objeto(o), el('span', {}, o.name)))),
        el('div.end-actions', {},
          f.cuerpo ? null : el('a.btn.btn-primary', { href: `#/trace/${f.id}` }, '✍️ Dibújala'),
          el('button.btn', { type: 'button', onclick: cerrar }, '✖ Cerrar'))));
    document.body.append(modal);
    speak(f.say);
  }

  const orden = GRUPOS.filter((g) => g.id !== 'todas').flatMap((g) => g.formas.map((id) => POR_ID[id]));
  const grid = el('div.album-grid', {}, orden.map((f) => {
    const s = starsOf(f.id);
    return el(`button.album-item.album-forma${s ? '.has-star' : ''}`, { type: 'button', 'aria-label': f.name, onclick: () => abrir(f) },
      forma(f, { entera: true }), el('span.name', {}, f.name), s ? el('span.album-star', { 'aria-hidden': 'true' }, s > 1 ? `⭐${s}` : '⭐') : null);
  }));
  view.replaceChildren(
    el('p.album-head', {}, total ? `Tienes ⭐ ${total} ${total === 1 ? 'estrella' : 'estrellas'}` : 'Toca una forma para escucharla'),
    el('div.fit-area.album-area', {}, grid));
  fitGrid(scope, grid, TODAS.length, { gap: (w) => (w < 500 ? 8 : 14), max: 250 });
  setRepeat(() => speak('Estas son tus formas. Toca una para verla'));
  speak('Estas son tus formas');
  return () => cerrar();
}
