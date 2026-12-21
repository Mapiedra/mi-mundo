// @ts-check
// Juego 3 · ¿Por qué letra empieza?  Se ve y se oye una palabra y se elige su primera letra.
// Nunca se ofrecen juntas letras que suenan igual (B y V, C y K…): esto es de oído, no de ortografía.
// Las que no tienen palabra que empiece por ellas (Ñ y X) no salen.
import { el, shuffle, nudge, pack, settings, speak, sfx, addStar, praise, tryAgain, progressBar, roundEnd, menosPremiados, nombreLetra,
  letra, palabra, enForma, todas, delGrupo, PALABRAS, DENTRO, suenanIgual } from '../comun.js';

/** @typedef {import('../comun.js').Letra} Letra */
const RONDA = 6;

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  /** Palabras ya usadas, para que una letra repetida salga con otra. @type {Set<string>} */
  const usadas = new Set();
  /** @param {Letra} l */
  function otraPalabra(l) {
    let libres = PALABRAS[l.L].filter((p) => !usadas.has(p.w));
    if (!libres.length) { PALABRAS[l.L].forEach((p) => usadas.delete(p.w)); libres = PALABRAS[l.L]; }
    const p = shuffle(libres)[0];
    usadas.add(p.w);
    return p;
  }

  function start() {
    const queue = menosPremiados(RONDA, delGrupo().filter((l) => !DENTRO.includes(l.L)), (l) => l.id);
    /** @type {Letra[]} */
    const won = [];
    const progress = progressBar(RONDA);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= RONDA) return roundEnd(view, { items: won, onAgain: start });
      const target = queue[i];
      const { e, w } = otraPalabra(target);
      const k = Math.max(2, settings.get('options'));
      const vale = (/** @type {Letra} */ l) => l.may === target.may && !DENTRO.includes(l.L) && !suenanIgual(l.L, target.L);
      const opts = shuffle([target, ...pack.distractors(target, 26, todas()).filter(vale).slice(0, k - 1)]);
      let solved = false, fails = 0;

      const say = () => speak(`${w}. ¿Por qué letra empieza?`);
      const escrita = el('div.escrita');
      const stage = el('button.stage.palabra-stage', { type: 'button', 'aria-label': w, onclick: () => speak(w) },
        el('span.letra-emoji', { 'aria-hidden': 'true' }, e), escrita);
      /** @type {HTMLButtonElement[]} */
      const tiles = opts.map((l, n) => el('button.num-tile.option-num', { type: 'button', 'aria-label': nombreLetra(l.id), onclick: () => choose(l, tiles[n]) }, letra(l.id)));

      /** @param {Letra} l @param {HTMLButtonElement} t */
      async function choose(l, t) {
        if (solved || t.classList.contains('dim')) return;
        if (l === target) {
          solved = true;
          t.classList.add('correct');
          tiles.forEach((x) => { if (x !== t) x.classList.add('dim'); x.disabled = true; });
          escrita.append(palabra(enForma(w), (n) => (n === 0 ? '' : 'apagada')));
          escrita.classList.add('pop-in');
          won.push(target);
          progress.set(i + 1);
          sfx.success();
          addStar(target.id);
          await speak(`${praise()} ${w} empieza por la ${nombreLetra(target.id)}`);
          await scope.wait(700);
          i++;
          ask();
        } else {
          t.classList.add('dim');
          nudge(t);
          fails++;
          if (fails >= 2) tiles[opts.indexOf(target)].classList.add('hint');
          await speak(`Esa es la ${nombreLetra(l.id)}`);
          if (solved || !scope.alive) return;
          await tryAgain('Busca otra');
          if (scope.alive && !solved) say();
        }
      }

      view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.ask-layout', {},
        el('p.prompt', {}, '¿Por qué letra empieza?'),
        stage,
        el('div.options.num-options', { dataset: { n: tiles.length } }, tiles))));
      progress.set(i);
      setRepeat(say);
      say();
    }
    ask();
  }
  start();
}
