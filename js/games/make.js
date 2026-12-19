// Juego 4 · Pon tantos.  Sale un número y hay que poner tantas cosas como dice.
// Cada toque añade una (y la voz cuenta); tocar una de las puestas la quita.
import { speak, sayNumber } from '../speech.js';
import { pickRound, pool, level, numWords } from '../numbers.js';
import { el, progressBar, celebrate, tryAgain, roundEnd, numeral } from '../ui.js';
import { quantity } from '../quantity.js';
import { randomThing, countOf } from '../things.js';
import { sfx } from '../sounds.js';

const ROUND = 4;
export function mount(view, { scope, setRepeat }) {
  function start() {
    const list = pool().filter((n) => n > 0);
    const queue = pickRound(ROUND, list.length ? list : [1, 2, 3]);
    const won = [];
    const progress = progressBar(ROUND);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= ROUND) return roundEnd(view, { items: won, onAgain: start, title: '¡Todo aparcado!' });
      const target = queue[i];
      const thing = randomThing();
      const auto = level().id === 1;
      const max = Math.min(100, target + 10);
      let count = 0;
      let solved = false;
      let q = null;

      const stage = el('div.stage.qty-stage.parking');
      const counter = el('p.make-count', { 'aria-live': 'polite' });
      function render() {
        q?.dispose();
        q = quantity(count, thing, scope, { onItem: () => change(-1), cls: 'qty-parked' });
        if (count === 0) q.node.replaceChildren(el('p.parking-empty', {}, '🅿️'));
        stage.replaceChildren(q.node);
        counter.textContent = auto ? `Hay ${count}` : '';
      }

      async function change(d) {
        if (solved) return;
        const next = count + d;
        if (next < 0) return;
        if (next > max) { speak('Ya hay muchos'); return; }
        count = next;
        sfx.pop();
        render();
        speak(count === 0 ? 'cero' : numWords(count), { rate: 1 });
        if (auto && count === target) await win();
      }

      async function win() {
        solved = true;
        stage.classList.add('done');
        buttons.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        won.push(target);
        progress.set(i + 1);
        await scope.wait(500);
        await celebrate(target, { text: `Has puesto ${countOf(target, thing, numWords(target))}` });
        await scope.wait(600);
        i++;
        ask();
      }

      async function check() {
        if (solved) return;
        if (count === target) return win();
        const need = `Hay ${numWords(count)}. Necesitamos ${numWords(target)}.`;
        await tryAgain(count < target ? `${need} Pon más` : `${need} Quita alguno`);
      }

      const say = () => speak(`Pon ${countOf(target, thing, numWords(target))}`);
      const buttons = el('div.make-buttons', {},
        el('button.btn.btn-add', { type: 'button', onclick: () => change(1), 'aria-label': `Poner un ${thing.one}` }, '＋', el('span.btn-emoji', {}, thing.e)),
        target > 10 ? el('button.btn.btn-add', { type: 'button', onclick: () => change(Math.min(10, max - count)), 'aria-label': `Poner diez ${thing.many}` }, '＋10', el('span.btn-emoji', {}, thing.e)) : null,
        auto ? null : el('button.btn.btn-primary', { type: 'button', onclick: check }, '✔ ¡Listo!'));

      view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.make-layout', {},
        el('div.make-target', {},
          el('button.target-card', { type: 'button', onclick: () => sayNumber(target), 'aria-label': numWords(target) }, numeral(target)),
          el('p.make-word', {}, numWords(target)),
          counter),
        stage,
        buttons)));
      render();
      progress.set(i);
      setRepeat(say);
      say();
    }
    ask();
  }
  start();
}
