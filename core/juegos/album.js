// @ts-check
// Tipo «album»: toda la colección para explorar libremente, con los premios ganados.
// opciones: decir («Este es tu álbum»), vacio («Toca una imagen para escucharla»),
//           todos (true: la colección entera; false: solo lo que está en juego)
import { pack, el, fitGrid, settings, totalStars, speak, sayItem, sfx } from './comun.js';

/** @param {HTMLElement} view @param {import('./comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, opciones }) {
  const stars = settings.get('stars') || {};
  const total = totalStars();
  const { icono, uno, varios } = pack.premio;
  const base = opciones.todos === false ? pack.pool() : pack.all;
  // Primero lo que más premios tiene; luego el resto en orden alfabético.
  const list = [...base].sort((a, b) => (stars[b.id] || 0) - (stars[a.id] || 0) || a.name.localeCompare(b.name, 'es'));
  /** @type {HTMLElement | null} */
  let modal = null;

  /** @param {any} b */
  function open(b) {
    sfx.pop();
    sayItem(b);
    const n = stars[b.id] || 0;
    close();
    const m = el('div.modal', { onclick: (/** @type {Event} */ e) => { if (e.target === m) close(); } },
      el('div.modal-card.pop-in', {},
        el('div.modal-img', {}, pack.img(b)),
        el('h2', {}, b.name),
        el('div.stars', {}, n ? icono.repeat(Math.min(n, 10)) + (n > 10 ? ` ×${n}` : '') : `Aún sin ${varios}`),
        el('div.end-actions', {},
          el('button.btn.btn-primary', { type: 'button', onclick: () => { sfx.honk(); sayItem(b); } }, '🔊 Otra vez'),
          el('button.btn', { type: 'button', onclick: close }, '✖ Cerrar'))));
    modal = m;
    document.body.append(m);
  }
  function close() { modal?.remove(); modal = null; }

  const grid = el('div.garage-grid', {}, list.map((b) => {
    const n = stars[b.id] || 0;
    return el(`button.garage-item${n ? '' : '.new'}`, { type: 'button', 'aria-label': b.name, onclick: () => open(b) },
      pack.img(b),
      el('span.name', {}, b.name),
      n ? el('span.badge', {}, `${icono}${n}`) : null);
  }));
  view.replaceChildren(
    el('p.garage-head', {}, total ? `Tienes ${icono} ${total} ${total === 1 ? uno : varios}` : opciones.vacio || 'Toca una imagen para escucharla'),
    el('div.fit-area.garage-area', {}, grid),
  );
  // Todo a la vista; si no cabe con un tamaño cómodo, se desplaza en vertical.
  fitGrid(scope, grid, list.length, { gap: (w) => (w < 500 ? 8 : 10), min: 76, max: 200 });
  const decir = opciones.decir || 'Este es tu álbum';
  setRepeat(() => speak(`${decir}. ${opciones.vacio || 'Toca una imagen para escucharla'}`));
  speak(decir);
  return close;
}
