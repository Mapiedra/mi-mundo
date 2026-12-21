// Juego 1 · Escribe el número.  Aparece la silueta del número y se repasa con el dedo.
// Sin número (#/trace): se elige cualquier número (o «Al azar», una ronda del bloque).
// Con número (#/trace/7): se escribe ese y al terminar se pasa al siguiente (8, 9…).
import { settings, starsOf, speak, sayNumber, countAloud, sfx, el, progressBar, celebrate, roundEnd, numeral, fitGrid, BLOCKS, block, pool, numWords, pickRound, paint, pizarra, figura } from '../comun.js';
import { quantity } from '../componentes/cantidad.js';
import { randomThing, countOf } from '../datos/cosas.js';

const TABS = BLOCKS.filter((b) => b.id !== 'all');
const go = (hash) => { location.hash = hash; };

export function mount(view, { scope, setRepeat, param }) {
  const single = Number.isInteger(param) && param >= 0 && param <= 100;
  if (single) start(); else picker();

  // Elegir número: pestañas por bloque y rejilla, como en «Mis números».
  function picker() {
    let tab = block().id === 'all' ? '0' : block().id;
    let offGrid = null;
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
        return paint(el(`button.album-item${s ? '.has-star' : ''}`, {
          type: 'button', 'aria-label': `Escribir el ${numWords(n)}`,
          onclick: () => { sfx.pop(); go(`#/trace/${n}`); },
        }, numeral(n), s ? el('span.album-star', { 'aria-hidden': 'true' }, s > 1 ? `⭐${s}` : '⭐') : null), n);
      }));
      area.replaceChildren(grid);
      offGrid?.();
      offGrid = fitGrid(scope, grid, list.length, { gap: (w) => (w < 500 ? 8 : 12), max: 190 });
    }

    const random = el('button.btn.pick-random', { type: 'button', onclick: () => { sfx.pop(); start(); } }, '🎲 Al azar');
    const recordBtn = el('a.btn.pick-random', { href: '#/record', onclick: () => sfx.pop() }, '🏆 Récord');
    view.replaceChildren(el('div.pick-head', {}, el('p.album-head', {}, '¿Qué número quieres escribir?'), random, recordBtn), tabsEl, area);
    renderTabs();
    renderList();
    const say = () => speak('¿Qué número quieres escribir? Toca uno');
    setRepeat(say);
    say();
  }

  function start() {
    const queue = single ? [param] : pickRound(settings.get('round'));
    const won = [];
    const progress = progressBar(queue.length);
    let i = 0;

    function play() {
      if (!scope.alive) return;
      if (i >= queue.length) return roundEnd(view, { items: won, onAgain: start, title: '¡Números escritos!' });
      const n = queue[i];
      const word = numWords(n);

      const pz = pizarra({
        figura: figura(n), scope, setRepeat,
        prompt: ['Escribe el ', numeral(n, 'numeral-inline')],
        palabra: word,
        datos: { digits: String(n).length },
        decir: () => sayNumber(n, 'Escribe el'),
        onDone: () => finish(),
      });
      const { extra: qtyBox, actions } = pz;
      view.replaceChildren(progress.node, pz.node);
      progress.set(i);
      pz.empezar();

      async function finish() {
        won.push(n);
        progress.set(i + 1);
        await celebrate(n);
        if (!scope.alive) return;
        const thing = randomThing();
        const q = quantity(n, thing, scope);
        qtyBox.replaceChildren(q.node);
        qtyBox.classList.add('pop-in');
        setRepeat(() => speak(countOf(n, thing, word)));
        if (n > 0 && n <= 10) {
          await countAloud(n, scope, (k) => q.items[k - 1]?.classList.add('lit'));
        }
        if (!scope.alive) return;
        await speak(n === 0 ? `Cero ${thing.many}. ¡No hay ninguno!` : countOf(n, thing, word));
        if (!scope.alive) return;
        if (single) {
          const next = n < 100
            ? el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', 'aria-label': `Siguiente: el ${numWords(n + 1)}`, onclick: () => go(`#/trace/${n + 1}`) }, 'Siguiente ➜ ', String(n + 1))
            : el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => go('#/trace') }, '🏁 Elegir otro');
          actions.replaceChildren(next,
            el('button.btn.btn-mini.pop-in', { type: 'button', 'aria-label': 'Otra vez', onclick: () => start() }, '🔁', el('span.btn-txt', {}, ' Otra vez')),
            ...(n < 100 ? [el('button.btn.btn-mini.pop-in', { type: 'button', 'aria-label': 'Elegir otro número', onclick: () => go('#/trace') }, '🔢', el('span.btn-txt', {}, ' Elegir'))] : []));
          next.focus({ preventScroll: true });
        } else {
          const next = el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => { i++; play(); } },
            i + 1 < queue.length ? 'Siguiente ➜' : 'Terminar 🏁');
          actions.replaceChildren(next);
          next.focus({ preventScroll: true });
        }
      }
    }
    play();
  }
}
