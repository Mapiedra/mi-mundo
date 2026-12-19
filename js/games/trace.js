// Juego 1 · Escribe el número.  Aparece la silueta del número y se repasa con el dedo.
import { settings } from '../storage.js';
import { speak, sayNumber, countAloud } from '../speech.js';
import { el, progressBar, celebrate, roundEnd, numeral } from '../ui.js';
import { level, numWords, pickRound } from '../numbers.js';
import { createTracer, TOLERANCE } from '../tracer.js';
import { quantity } from '../quantity.js';
import { randomThing, countOf } from '../things.js';

const GUIDES = { 1: 'all', 2: 'start', 3: 'none' };
const TOL_BY_LEVEL = { 1: 'wide', 2: 'normal', 3: 'tight' };

export function mount(view, { scope, setRepeat, param }) {
  const single = Number.isInteger(param) && param >= 0 && param <= 100;

  function start() {
    const queue = single ? [param] : pickRound(settings.get('round'));
    const won = [];
    const progress = progressBar(queue.length);
    let i = 0;

    function play() {
      if (!scope.alive) return;
      if (i >= queue.length) return roundEnd(view, { items: won, onAgain: start, title: '¡Números escritos!' });
      const n = queue[i];
      const L = level().id;
      const tolKey = settings.get('tolerance') === 'auto' ? TOL_BY_LEVEL[L] : settings.get('tolerance');
      const word = numWords(n);

      const prompt = el('p.prompt', {}, 'Escribe el ', numeral(n, 'numeral-inline'));
      const wordEl = el('p.trace-word', {}, word);
      const qtyBox = el('div.trace-qty');
      const actions = el('div.trace-actions');
      const demoBtn = el('button.btn', { type: 'button', onclick: () => tracer.demo() }, '👆 Mírame');
      actions.append(demoBtn);

      let talking = false;
      const tracer = createTracer({
        n,
        tolerance: TOLERANCE[tolKey] || TOLERANCE.wide,
        guides: GUIDES[L],
        scope,
        onMiss: (count) => {
          if (count === 1 && !talking) {
            const { cur, p } = tracer.state;
            speak(cur === 0 && p === 0 ? 'Empieza en el punto verde' : 'Sigue desde el punto verde', { interrupt: false });
          }
        },
        onHint: (tip) => speak(`Mira. ${tip}`),
        onDone: () => finish(),
      });

      const board = el('div.board-trace', {}, tracer.node);
      view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.trace-layout', { dataset: { digits: String(n).length } },
        board,
        el('div.trace-side', {}, prompt, wordEl, qtyBox, actions))));
      progress.set(i);

      const say = () => sayNumber(n, 'Escribe el');
      setRepeat(async () => { await say(); if (scope.alive && !tracer.done) tracer.demo(); });

      (async () => {
        talking = true;
        await say();
        talking = false;
        if (!scope.alive || tracer.done) return;
        if (L === 1 && settings.get('demo')) {
          await scope.wait(200);
          if (!tracer.done && tracer.state.p === 0 && tracer.state.cur === 0) tracer.demo();
        }
      })();

      async function finish() {
        won.push(n);
        progress.set(i + 1);
        demoBtn.remove();
        talking = true;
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
          actions.replaceChildren(
            el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => start() }, '🔁 Otra vez'),
            el('a.btn.pop-in', { href: '#/album' }, '⭐ Mis números'));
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
  start();
}
