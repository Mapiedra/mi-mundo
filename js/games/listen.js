// Juego 2 · Escucha y toca.  La voz dice un número y hay que tocar su cifra.
import { settings } from '../storage.js';
import { sayNumber } from '../speech.js';
import { pickRound, distractors, numWords } from '../numbers.js';
import { el, shuffle, progressBar, celebrate, tryAgain, nudge, roundEnd, fitGrid, numeral } from '../ui.js';

const ROUND = 8;
export function mount(view, { scope, setRepeat }) {
  let layoutOff = null;
  function start() {
    const queue = pickRound(ROUND);
    const won = [];
    const progress = progressBar(ROUND);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= ROUND) return roundEnd(view, { items: won, onAgain: start });
      const target = queue[i];
      const k = Math.max(2, settings.get('options'));
      const opts = shuffle([target, ...distractors(target, k - 1)]);
      const say = () => sayNumber(target, 'Toca el');
      let solved = false;
      let fails = 0;

      const tiles = opts.map((n) => {
        const t = el('button.num-tile', { type: 'button', 'aria-label': numWords(n), onclick: () => choose(n, t) }, numeral(n));
        return t;
      });

      async function choose(n, t) {
        if (solved || t.classList.contains('dim')) return;
        if (n === target) {
          solved = true;
          t.classList.add('correct');
          tiles.forEach((x) => { if (x !== t) x.classList.add('dim'); x.disabled = true; });
          won.push(target);
          progress.set(i + 1);
          await celebrate(target);
          await scope.wait(500);
          i++;
          ask();
        } else {
          t.classList.add('dim');
          nudge(t);
          fails++;
          await sayNumber(n, 'Ese es el');
          if (solved || !scope.alive) return;
          if (fails >= 2) tiles[opts.indexOf(target)].classList.add('hint');
          await tryAgain('Busca otro');
          if (scope.alive && !solved) say();
        }
      }

      const grid = el('div.tile-grid.pop-in', {}, tiles);
      const area = el('div.fit-area', {}, grid);
      view.replaceChildren(
        progress.node,
        el('div.play', {}, el('div.layout.stack', {},
          el('div.listen-big', {}, el('button.btn.btn-primary', { type: 'button', onclick: say }, '🔊 Escuchar')),
          area)),
      );
      layoutOff?.();
      layoutOff = fitGrid(scope, grid, tiles.length, { gap: (w) => (w < 500 ? 12 : 22), max: 300 });
      progress.set(i);
      setRepeat(say);
      say();
    }
    ask();
  }
  start();
}
