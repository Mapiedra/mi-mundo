// Juego 5 · El tren de los números.  Vagones con números seguidos.
// Con ayuda: ¿cuál viene ahora?  Un poco: falta uno en medio.  Yo solo: ordena los vagones.
import { settings } from '../storage.js';
import { speak, sayNumber } from '../speech.js';
import { pickRound, distractors, level, numWords, paint } from '../numbers.js';
import { el, shuffle, progressBar, celebrate, tryAgain, nudge, roundEnd, numeral } from '../ui.js';
import { sfx } from '../sounds.js';

const ROUND = 5;
const LEN = 4;

function wagon(n, cls = '') {
  const w = el(`div.wagon${cls}`, {}, n == null ? el('span.wagon-q', {}, '?') : numeral(n));
  if (n != null) paint(w, n);
  return w;
}

export function mount(view, { scope, setRepeat }) {
  function start() {
    const firsts = pickRound(ROUND).map((n) => Math.min(n, 100 - (LEN - 1)));
    const won = [];
    const progress = progressBar(ROUND);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= ROUND) return roundEnd(view, { items: won, onAgain: start, title: '¡Tren completo!' });
      const L = level().id;
      const s = firsts[i];
      const seq = Array.from({ length: LEN }, (_, k) => s + k);
      const train = el('div.train', { style: { '--n': LEN } }, el('div.loco', { 'aria-hidden': 'true' }, '🚂'));
      const below = el('div.train-below');
      let say;

      if (L <= 2) {
        // Falta un vagón: el último (con ayuda) o uno de en medio (un poco).
        const miss = L === 1 ? LEN - 1 : 1 + Math.floor(Math.random() * (LEN - 2));
        const target = seq[miss];
        const slots = seq.map((n, k) => (k === miss ? wagon(null, '.empty') : wagon(n)));
        train.append(...slots);
        const k = Math.max(2, settings.get('options'));
        const opts = shuffle([target, ...distractors(target, k - 1 + LEN).filter((x) => !seq.includes(x)).slice(0, k - 1)]);
        let solved = false, fails = 0;
        const tiles = opts.map((n) => el('button.num-tile.option-num', { type: 'button', 'aria-label': numWords(n), onclick: () => choose(n, tiles[opts.indexOf(n)]) }, numeral(n)));
        below.append(el('div.options.num-options', { dataset: { n: tiles.length } }, tiles));
        say = () => speak(miss === LEN - 1
          ? `${seq.slice(0, miss).map(numWords).join(', ')}… ¿Qué número viene ahora?`
          : '¿Qué número falta en el tren?');

        async function choose(n, t) {
          if (solved || t.classList.contains('dim')) return;
          if (n === target) {
            solved = true;
            slots[miss].replaceWith(slots[miss] = wagon(n, '.pop-in.filled'));
            t.classList.add('correct');
            tiles.forEach((x) => { if (x !== t) x.classList.add('dim'); x.disabled = true; });
            won.push(target);
            progress.set(i + 1);
            sfx.toot();
            await celebrate(target);
            await speak(seq.map(numWords).join(', '));
            train.classList.add('go');
            await scope.wait(900);
            i++;
            ask();
          } else {
            t.classList.add('dim');
            nudge(t);
            fails++;
            if (fails >= 2) tiles[opts.indexOf(target)].classList.add('hint');
            await sayNumber(n, 'Ese es el');
            if (!solved && scope.alive) await tryAgain('Busca otro');
          }
        }
      } else {
        // Ordenar: tocar los vagones de menor a mayor para engancharlos al tren.
        const slots = seq.map(() => wagon(null, '.empty'));
        train.append(...slots);
        let next = 0, fails = 0;
        const loose = shuffle(seq).map((n) => {
          const b = el('button.wagon-btn', { type: 'button', 'aria-label': numWords(n), onclick: () => pick(n, b) }, wagon(n));
          return b;
        });
        below.append(el('div.yard', {}, loose));
        say = () => speak(next === 0 ? `Ordena los vagones. Empieza por el ${numWords(seq[0])}` : `Ahora el ${numWords(seq[next])}`);

        async function pick(n, b) {
          if (next >= LEN || b.disabled) return;
          if (n === seq[next]) {
            b.disabled = true;
            b.classList.add('used');
            slots[next].replaceWith(slots[next] = wagon(n, '.pop-in.filled'));
            loose.forEach((x) => x.classList.remove('hint'));
            fails = 0;
            sfx.pop();
            sayNumber(n);
            next++;
            if (next === LEN) {
              won.push(seq[LEN - 1]);
              progress.set(i + 1);
              sfx.toot();
              await celebrate(seq[LEN - 1], { text: seq.map(numWords).join(', ') });
              train.classList.add('go');
              await scope.wait(900);
              i++;
              ask();
            }
          } else {
            nudge(b);
            fails++;
            if (fails >= 2) loose.find((x) => x.getAttribute('aria-label') === numWords(seq[next]))?.classList.add('hint');
            await sayNumber(n, 'Ese es el');
            if (scope.alive && next < LEN) await tryAgain(`Busca el ${numWords(seq[next])}`);
          }
        }
      }

      view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.train-layout', {},
        el('p.prompt', {}, L <= 2 ? '¿Qué número va en el vagón?' : 'Ordena los vagones'),
        el('div.track', {}, train),
        below)));
      progress.set(i);
      setRepeat(() => say());
      say();
    }
    ask();
  }
  start();
}
