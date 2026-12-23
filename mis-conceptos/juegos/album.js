// @ts-check
// Mis conceptos: todos, por familias y de dos en dos, con sus estrellas. Al tocar uno se ven sus dibujos y se
// puede jugar solo con esa pareja.
import { el, totalStars, starsOf, speak, sfx, fitGrid, escena, picto, pack, GRUPOS, LISTOS, variantesDe, deLaPareja, shuffle } from '../comun.js';

/** @typedef {import('../comun.js').Concepto} Concepto */

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  let fam = /** @type {any} */ (pack.zona()).id;
  const total = totalStars();
  /** @type {HTMLElement | null} */
  let modal = null;
  /** @type {(() => void) | null} */
  let off = null;
  const cerrar = () => { modal?.remove(); modal = null; };

  /** @param {Concepto} c */
  function abrir(c) {
    sfx.pop();
    cerrar();
    const v = shuffle(variantesDe(c.par))[0];
    modal = el('div.modal', { onclick: (/** @type {MouseEvent} */ ev) => { if (ev.target === modal) cerrar(); } },
      el('div.modal-card.pareja-card.pop-in', {},
        el('div.pareja', {}, deLaPareja(c.par).map((x) => {
          const s = starsOf(x.id);
          return el('button.pareja-uno', { type: 'button', onclick: () => speak(v.frase(x.id)) },
            escena({ v, c: x.id }), el('span.pareja-nombre', {}, picto(x), x.name), el('span.stars', {}, s ? `⭐ ${s}` : 'Aún sin estrellas'));
        })),
        el('div.end-actions', {},
          el('a.btn.btn-primary', { href: `#/put/${c.id}` }, '🧺 Jugar con esta pareja'),
          el('a.btn', { href: `#/look/${c.id}` }, '👀 Mirar'),
          el('button.btn', { type: 'button', onclick: cerrar }, '✖ Cerrar'))));
    document.body.append(modal);
    speak(v.frase(c.id));
  }

  const area = el('div.fit-area.album-area');
  function pintar() {
    const lista = LISTOS.filter((c) => c.fam === fam);
    const pares = [...new Set(lista.map((c) => c.par))];
    const grid = el('div.album-grid', {}, pares.map((p) => el('div.album-par', {}, deLaPareja(p).map((c) => {
      const s = starsOf(c.id);
      return el(`button.album-concepto${s ? '.has-star' : ''}`, { type: 'button', 'aria-label': c.name, onclick: () => abrir(c) },
        picto(c), el('span.name', {}, c.name), s ? el('span.album-star', { 'aria-hidden': 'true' }, `⭐${s > 1 ? s : ''}`) : null);
    }))));
    off?.();
    area.replaceChildren(grid);
    off = fitGrid(scope, grid, pares.length, { gap: (w) => (w < 500 ? 7 : 12), max: 380, ratio: 0.62 });
  }
  const tabs = el('div.tabs.tabs-familias', { role: 'tablist', style: { gridTemplateColumns: `repeat(${GRUPOS.length}, minmax(0, 1fr))` } });
  const pintarTabs = () => tabs.replaceChildren(...GRUPOS.map((g) => el('button.tab', {
    type: 'button', role: 'tab', 'aria-selected': String(g.id === fam), 'aria-label': g.label, dataset: { color: g.color },
    onclick: () => { fam = g.id; sfx.pop(); speak(g.label); pintarTabs(); pintar(); },
  }, el('span', { 'aria-hidden': 'true' }, g.icon), el('span.tab-label', {}, g.label))));

  view.replaceChildren(
    el('p.album-head', {}, total ? `Tienes ⭐ ${total} ${total === 1 ? 'estrella' : 'estrellas'}` : 'Toca un dibujo para escucharlo'),
    GRUPOS.length > 1 ? tabs : '', area);
  pintarTabs();
  pintar();
  setRepeat(() => speak('Estos son tus conceptos. Toca uno para verlo'));
  speak('Estos son tus conceptos');
  return () => cerrar();
}
