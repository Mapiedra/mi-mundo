// 7 · Mis números.  Todos los números del 0 al 100 por bloques, con las estrellas ganadas.
// Tocar uno: se oye, se ve su cantidad y se puede escribir.
import { totalStars, starsOf } from '../storage.js';
import { speak, sayNumber } from '../speech.js';
import { sfx } from '../sounds.js';
import { BLOCKS, block, pool, numWords, paint } from '../numbers.js';
import { el, fitGrid, numeral, createScope } from '../ui.js';
import { quantity } from '../quantity.js';
import { randomThing, countOf } from '../things.js';

const TABS = BLOCKS.filter((b) => b.id !== 'all');

export function mount(view, { scope, setRepeat }) {
  const total = totalStars();
  let modal = null, modalScope = null;
  let offGrid = null;
  let tab = block().id === 'all' ? '0' : block().id;

  function open(n) {
    sfx.pop();
    close();
    modalScope = createScope();
    const thing = randomThing();
    const s = starsOf(n);
    const qbox = el('div.modal-qty');
    modal = el('div.modal', { onclick: (e) => { if (e.target === modal) close(); } },
      el('div.modal-card.num-card.pop-in', {},
        paint(el('div.modal-num', {}, numeral(n)), n),
        el('h2', {}, numWords(n)),
        qbox,
        el('div.stars', {}, s ? `${'⭐'.repeat(Math.min(s, 8))}${s > 8 ? ` ×${s}` : ''}` : 'Aún sin estrellas'),
        el('div.end-actions', {},
          el('a.btn.btn-primary', { href: `#/trace/${n}` }, '✍️ Escríbelo'),
          el('button.btn', { type: 'button', onclick: () => sayNumber(n) }, '🔊'),
          el('button.btn', { type: 'button', onclick: close }, '✖ Cerrar'))));
    document.body.append(modal);
    qbox.append(quantity(n, thing, modalScope).node);
    (async () => {
      await sayNumber(n);
      if (modal) speak(n === 0 ? `cero ${thing.many}` : countOf(n, thing, numWords(n)), { interrupt: false });
    })();
  }
  function close() { modal?.remove(); modal = null; modalScope?.dispose(); modalScope = null; }

  const tabsEl = el('div.tabs.tabs-10', { role: 'tablist' });
  const area = el('div.fit-area.album-area');

  function renderTabs() {
    tabsEl.replaceChildren(...TABS.map((t) => el('button.tab', {
      type: 'button', role: 'tab', 'aria-selected': String(t.id === tab), dataset: { color: t.color },
      'aria-label': `Del ${t.from} al ${t.to}`,
      onclick: () => { if (tab === t.id) return; tab = t.id; sfx.pop(); speak(`Del ${numWords(t.from)} al ${numWords(t.to)}`); renderTabs(); renderList(); },
    }, el('span.tab-label', {}, String(t.from)))));
  }

  function renderList() {
    const list = pool(TABS.find((t) => t.id === tab));
    const grid = el('div.album-grid', {}, list.map((n) => {
      const s = starsOf(n);
      return paint(el(`button.album-item${s ? '.has-star' : ''}`, { type: 'button', 'aria-label': numWords(n), onclick: () => open(n) },
        numeral(n),
        s ? el('span.album-star', { 'aria-hidden': 'true' }, s > 1 ? `⭐${s}` : '⭐') : null), n);
    }));
    area.replaceChildren(grid);
    offGrid?.();
    offGrid = fitGrid(scope, grid, list.length, { gap: (w) => (w < 500 ? 8 : 12), max: 190 });
  }

  view.replaceChildren(
    el('p.album-head', {}, total ? `Tienes ⭐ ${total} ${total === 1 ? 'estrella' : 'estrellas'}` : 'Toca un número para escucharlo'),
    tabsEl,
    area,
  );
  renderTabs();
  renderList();
  setRepeat(() => speak('Estos son tus números. Toca uno para escucharlo'));
  speak('Estos son tus números');
  return () => close();
}
