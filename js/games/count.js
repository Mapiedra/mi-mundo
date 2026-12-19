// Juego 3 · ¿Cuántos hay?  Se ven unos cuantos emojis ordenados y se elige el número.
// Tocar los emojis los cuenta en voz alta (uno a uno; en números grandes, de diez en diez).
import { settings } from '../storage.js';
import { speak } from '../speech.js';
import { pickRound, distractors, numWords } from '../numbers.js';
import { el, shuffle, progressBar, celebrate, tryAgain, nudge, roundEnd, numeral } from '../ui.js';
import { quantity } from '../quantity.js';
import { randomThing, howMany, countOf } from '../things.js';

const ROUND = 6;
export function mount(view, { scope, setRepeat }) {
  function start() {
    const queue = pickRound(ROUND);
    const won = [];
    const progress = progressBar(ROUND);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= ROUND) return roundEnd(view, { items: won, onAgain: start, title: '¡Qué bien cuentas!' });
      const target = queue[i];
      const thing = randomThing();
      const k = Math.max(2, settings.get('options'));
      const opts = shuffle([target, ...distractors(target, k - 1)]);
      let solved = false;
      let fails = 0;

      // Contar tocando
      const counted = new Set();
      const T = target > 10 ? Math.floor(target / 10) : 0;
      function mark(it) { counted.add(it); it.classList.add('lit'); if (target <= 10) it.dataset.k = counted.size; }
      const q = quantity(target, thing, scope, {
        onItem: (it, idx) => {
          if (solved) return;
          if (idx < T * 10) {
            const box = q.tens[Math.floor(idx / 10)];
            if (box.classList.contains('lit')) return;
            box.classList.add('lit');
            q.items.slice(Math.floor(idx / 10) * 10, Math.floor(idx / 10) * 10 + 10).forEach(mark);
          } else {
            if (counted.has(it)) return;
            mark(it);
          }
          speak(numWords(counted.size), { rate: 1 });
        },
      });

      const tiles = opts.map((n) => el('button.num-tile.option-num', { type: 'button', 'aria-label': numWords(n), onclick: () => choose(n, tile(n)) }, numeral(n)));
      const tile = (n) => tiles[opts.indexOf(n)];
      const say = () => speak(howMany(thing));

      async function choose(n, t) {
        if (solved || t.classList.contains('dim')) return;
        if (n === target) {
          solved = true;
          t.classList.add('correct');
          tiles.forEach((x) => { if (x !== t) x.classList.add('dim'); x.disabled = true; });
          q.items.forEach((it) => it.classList.add('lit'));
          won.push(target);
          progress.set(i + 1);
          await celebrate(target, { text: `Hay ${countOf(target, thing, numWords(target))}` });
          await scope.wait(600);
          i++;
          ask();
        } else {
          t.classList.add('dim');
          nudge(t);
          fails++;
          if (fails >= 2) tile(target).classList.add('hint');
          await tryAgain(fails >= 2 ? 'Casi. Cuéntalos tocándolos' : 'Casi. Prueba otra vez');
        }
      }

      const prompt = el('p.prompt', {}, howMany(thing));
      view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.ask-layout', {},
        prompt,
        el('div.stage.qty-stage', {}, q.node),
        el('div.options.num-options', { dataset: { n: tiles.length } }, tiles))));
      progress.set(i);
      setRepeat(say);
      say();
    }
    ask();
  }
  start();
}
