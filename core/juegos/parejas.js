// @ts-check
// Tipo «parejas»: cartas boca abajo; al girarlas se oye el nombre.
// opciones: decir («Busca los iguales»), titulo («Busca las parejas»),
//           elegir(n) → las que salen (si no, las del grupo que toquen)
//           primera(e) y segunda(e) → otra imagen para cada carta de la pareja (p. ej. la palabra escrita y su dibujo)
import { pack, el, shuffle, roundQueue, progressBar, nudge, roundEnd, fitGrid, settings, addStar, speak, sayItem, sfx } from './comun.js';

/** @param {HTMLElement} view @param {import('./comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, opciones }) {
  /** @type {(() => void) | null} */
  let layoutOff = null;
  function start() {
    const pool = pack.pool();
    const picked = opciones.elegir?.(settings.get('pairs')) || roundQueue(Math.min(settings.get('pairs'), pool.length), pool);
    const pairs = picked.length;
    const deck = shuffle([...picked.map((b) => ({ b, cara: opciones.primera?.(b) || pack.img(b) })), ...picked.map((b) => ({ b, cara: opciones.segunda?.(b) || pack.img(b) }))]);
    const progress = progressBar(pairs);
    /** @type {any[]} */
    const won = [];
    /** @type {{ c: HTMLElement, b: any }[]} */
    let open = [];
    let busy = false;

    const grid = el('div.memory-grid');
    deck.forEach(({ b, cara }) => {
      const c = el('button.card-m', { type: 'button', 'aria-label': 'Carta' },
        el('div.card-inner', {},
          el('div.card-face.card-back', { 'aria-hidden': 'true' }, pack.decl.progreso.icono),
          el('div.card-face.card-front', {}, cara)));
      c.addEventListener('click', () => flip(c, b));
      grid.append(c);
    });

    /** @param {HTMLElement} c @param {any} b */
    async function flip(c, b) {
      if (busy || c.classList.contains('up') || c.classList.contains('matched')) return;
      c.classList.add('up');
      c.setAttribute('aria-label', b.name);
      sfx.pop();
      open.push({ c, b });
      sayItem(b);
      if (open.length < 2) return;

      busy = true;
      const [x, y] = open;
      open = [];
      if (x.b === y.b) {
        await scope.wait(700);
        x.c.classList.add('matched'); y.c.classList.add('matched');
        x.c.classList.remove('up'); y.c.classList.remove('up');
        sfx.honk();
        addStar(x.b.id);
        won.push(x.b);
        progress.set(won.length);
        await speak(`¡Pareja! ${x.b.say}`);
        busy = false;
        if (won.length === pairs) {
          await scope.wait(600);
          roundEnd(view, { items: won, onAgain: start, title: '¡Todas las parejas!' });
        }
      } else {
        await scope.wait(1300);
        nudge(x.c); nudge(y.c);
        x.c.classList.remove('up'); y.c.classList.remove('up');
        x.c.setAttribute('aria-label', 'Carta'); y.c.setAttribute('aria-label', 'Carta');
        busy = false;
      }
    }

    const area = el('div.fit-area', {}, grid);
    view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.stack', {}, el('p.prompt', {}, opciones.titulo || 'Busca las parejas'), area)));
    layoutOff?.();
    layoutOff = fitGrid(scope, grid, deck.length, { gap: (w, h) => (Math.min(w, h) < 420 ? 8 : 14), max: 300, ratio: pack.ratio });
    const say = () => speak(opciones.decir || 'Busca los iguales');
    setRepeat(say);
    say();
  }
  start();
}
