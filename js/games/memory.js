// Juego 6 · Parejas.  Cartas boca abajo: hay que juntar cada número con su cantidad.
import { settings, addStar } from '../storage.js';
import { speak, sayNumber } from '../speech.js';
import { sfx } from '../sounds.js';
import { pickRound, numWords } from '../numbers.js';
import { el, shuffle, progressBar, nudge, roundEnd, fitGrid, numeral } from '../ui.js';
import { quantity } from '../quantity.js';
import { randomThing, countOf } from '../things.js';

export function mount(view, { scope, setRepeat }) {
  let layoutOff = null;
  function start() {
    const pairs = settings.get('pairs');
    const picked = pickRound(pairs);
    const thing = randomThing();
    const deck = shuffle(picked.flatMap((n) => [{ n, kind: 'num' }, { n, kind: 'qty' }]));
    const progress = progressBar(pairs);
    const won = [];
    let open = [];
    let busy = false;

    const grid = el('div.memory-grid');

    const cards = deck.map((c) => {
      const face = c.kind === 'num' ? numeral(c.n) : quantity(c.n, thing, scope).node;
      const b = el('button.card-m', { type: 'button', 'aria-label': 'Carta' },
        el('div.card-inner', {},
          el('div.card-face.card-back', { 'aria-hidden': 'true' }, '?'),
          el(`div.card-face.card-front.front-${c.kind}`, {}, face)));
      b.addEventListener('click', () => flip(b, c));
      grid.append(b);
      return b;
    });

    async function flip(b, c) {
      if (busy || b.classList.contains('up') || b.classList.contains('matched')) return;
      b.classList.add('up');
      b.setAttribute('aria-label', c.kind === 'num' ? numWords(c.n) : countOf(c.n, thing, numWords(c.n)));
      sfx.pop();
      open.push({ b, c });
      if (c.kind === 'num') sayNumber(c.n); else speak(c.n === 0 ? `cero ${thing.many}` : countOf(c.n, thing, numWords(c.n)));
      if (open.length < 2) return;

      busy = true;
      const [x, y] = open;
      open = [];
      if (x.c.n === y.c.n && x.c.kind !== y.c.kind) {
        await scope.wait(700);
        x.b.classList.add('matched'); y.b.classList.add('matched');
        x.b.classList.remove('up'); y.b.classList.remove('up');
        sfx.success();
        addStar(x.c.n);
        won.push(x.c.n);
        progress.set(won.length);
        await sayNumber(x.c.n, '¡Pareja! El');
        busy = false;
        if (won.length === pairs) {
          await scope.wait(600);
          roundEnd(view, { items: won, onAgain: start, title: '¡Todas las parejas!' });
        }
      } else {
        await scope.wait(1400);
        nudge(x.b); nudge(y.b);
        x.b.classList.remove('up'); y.b.classList.remove('up');
        x.b.setAttribute('aria-label', 'Carta'); y.b.setAttribute('aria-label', 'Carta');
        busy = false;
      }
    }

    const area = el('div.fit-area', {}, grid);
    view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.stack', {}, el('p.prompt', {}, 'Junta cada número con su cantidad'), area)));
    layoutOff?.();
    layoutOff = fitGrid(scope, grid, deck.length, { gap: (w, h) => (Math.min(w, h) < 420 ? 8 : 14), max: 260 });
    const say = () => speak('Busca las parejas: cada número con su cantidad');
    setRepeat(say);
    say();
    return cards;
  }
  start();
}
