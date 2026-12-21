// @ts-check
// Juego 7 · Mis palabras.  Todas las palabras, por temas, con las estrellas ganadas.
// Tocar una: se oye, se ven sus sílabas y se puede escribir.
import { el, pack, totalStars, starsOf, speak, sfx, fitGrid, palabra, escrita, forma, dibujoDe, decirSilaba, TEMAS } from '../comun.js';

/** @typedef {import('../comun.js').Palabra} Palabra */
/** Último tema abierto. */
let tema = 'animales';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  const total = totalStars();
  /** @type {HTMLElement | null} */
  let modal = null;
  /** @type {(() => void) | null} */
  let off = null;

  /** @param {Palabra} p */
  function open(p) {
    sfx.pop();
    close();
    const s = starsOf(p.id);
    modal = el('div.modal', { onclick: (/** @type {MouseEvent} */ ev) => { if (ev.target === modal) close(); } },
      el('div.modal-card.palabra-card.pop-in', {},
        el('div.modal-dibujo', {}, dibujoDe(p)),
        el('div.modal-palabra', {}, escrita(p)),
        // Sus sílabas: se tocan y se oyen por separado
        p.silabas.length > 1 ? el('div.silabas', {}, p.silabas.map((t) => el('button.silaba', { type: 'button', 'aria-label': t, onclick: () => decirSilaba(t) }, palabra(forma(t))))) : null,
        el('div.stars', {}, s ? `${'⭐'.repeat(Math.min(s, 8))}${s > 8 ? ` ×${s}` : ''}` : 'Aún sin estrellas'),
        el('div.end-actions', {},
          el('a.btn.btn-primary', { href: `#/write/${encodeURIComponent(p.id)}` }, '✍️ Escríbela'),
          el('button.btn', { type: 'button', 'aria-label': 'Escuchar', onclick: () => speak(p.say) }, '🔊'),
          el('button.btn', { type: 'button', onclick: close }, '✖ Cerrar'))));
    document.body.append(modal);
    speak(p.say);
  }
  function close() { modal?.remove(); modal = null; }

  const area = el('div.fit-area.album-area');
  function pintar() {
    const lista = pack.all.filter((/** @type {Palabra} */ p) => p.tema === tema);
    const grid = el('div.album-grid', {}, lista.map((/** @type {Palabra} */ p) => {
      const s = starsOf(p.id);
      return el(`button.album-item.palabra-item${s ? '.has-star' : ''}`, { type: 'button', 'aria-label': p.name, onclick: () => open(p) },
        dibujoDe(p), escrita(p), s ? el('span.album-star', { 'aria-hidden': 'true' }, s > 1 ? `⭐${s}` : '⭐') : null);
    }));
    off?.();
    area.replaceChildren(grid);
    off = fitGrid(scope, grid, lista.length, { gap: (w) => (w < 500 ? 7 : 12), max: 200 });
  }
  const tabs = el('div.tabs.tabs-temas', { role: 'tablist' });
  const pintarTabs = () => tabs.replaceChildren(...TEMAS.map((t) => el('button.tab', {
    type: 'button', role: 'tab', 'aria-selected': String(t.id === tema), 'aria-label': t.label, dataset: { color: t.color },
    onclick: () => { tema = t.id; sfx.pop(); speak(t.label); pintarTabs(); pintar(); },
  }, el('span', { 'aria-hidden': 'true' }, t.icon), el('span.tab-label', {}, t.label))));

  view.replaceChildren(
    el('p.album-head', {}, total ? `Tienes ⭐ ${total} ${total === 1 ? 'estrella' : 'estrellas'}` : 'Toca una palabra para escucharla'),
    tabs, area);
  pintarTabs();
  pintar();
  setRepeat(() => speak('Estas son tus palabras. Toca una para escucharla'));
  speak('Estas son tus palabras');
  return () => close();
}
