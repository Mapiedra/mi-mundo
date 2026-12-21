// @ts-check
// Juego 1 · Escribe la letra.  Aparece la silueta de la letra y se repasa con el dedo.
// Sin letra (#/trace): se elige una del abecedario (o «Al azar», una ronda del grupo).
// Con letra (#/trace/M, #/trace/ñ): se escribe esa y al terminar se pasa a la siguiente.
import { el, settings, starsOf, speak, sfx, progressBar, celebrate, roundEnd, fitGrid, menosPremiados, nombreLetra, pizarra,
  letra, palabra, pintarLetra, todas, delGrupo, otraForma, figura, POR_ID, PALABRAS, DENTRO, ABECEDARIO } from '../comun.js';

/** @typedef {import('../comun.js').Letra} Letra */
const go = (/** @type {string} */ hash) => { location.hash = hash; };
const ruta = (/** @type {Letra} */ l) => `#/trace/${encodeURIComponent(l.id)}`;

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  const una = arg ? POR_ID[arg] : null;
  if (una) start(); else picker();

  // Elegir letra: todo el abecedario en una rejilla, como en «Mis letras».
  function picker() {
    const lista = todas();
    const grid = el('div.album-grid', {}, lista.map((l) => {
      const s = starsOf(l.id);
      return pintarLetra(el(`button.album-item${s ? '.has-star' : ''}`, {
        type: 'button', 'aria-label': `Escribir la ${nombreLetra(l.id)}`, onclick: () => { sfx.pop(); go(ruta(l)); },
      }, letra(l.id), s ? el('span.album-star', { 'aria-hidden': 'true' }, s > 1 ? `⭐${s}` : '⭐') : null), l.id);
    }));
    view.replaceChildren(
      el('div.pick-head', {}, el('p.album-head', {}, '¿Qué letra quieres escribir?'),
        el('button.btn.pick-random', { type: 'button', onclick: () => { sfx.pop(); start(); } }, '🎲 Al azar')),
      el('div.fit-area.album-area', {}, grid));
    fitGrid(scope, grid, lista.length, { gap: (w) => (w < 500 ? 8 : 12), max: 190 });
    const say = () => speak('¿Qué letra quieres escribir? Toca una');
    setRepeat(say);
    say();
  }

  function start() {
    const queue = una ? [una] : menosPremiados(settings.get('round'), delGrupo(), (l) => l.id);
    /** @type {Letra[]} */
    const won = [];
    const progress = progressBar(queue.length);
    let i = 0;

    function play() {
      if (!scope.alive) return;
      if (i >= queue.length) return roundEnd(view, { items: won, onAgain: start, title: '¡Letras escritas!' });
      const l = queue[i];
      const pz = pizarra({
        figura: figura(l.id), scope, setRepeat,
        prompt: ['Escribe la ', el('span.letra-inline', {}, letra(l.id))],
        palabra: nombreLetra(l.id),
        decir: () => speak(`Escribe la ${nombreLetra(l.id)}`),
        onDone: () => finish(),
      });
      view.replaceChildren(progress.node, pz.node);
      progress.set(i);
      pz.empezar();

      async function finish() {
        won.push(l);
        progress.set(i + 1);
        // La palabra, con su letra en color, y las dos formas de la letra (M m)
        const { e, w } = PALABRAS[l.L][0];
        const clave = DENTRO.includes(l.L) ? w.toUpperCase().indexOf(l.L) : 0;
        const may = l.may ? l : otraForma(l);
        pz.extra.replaceChildren(el('div.letra-fin.pop-in', {},
          el('span.letra-emoji', { 'aria-hidden': 'true' }, e),
          el('div.formas', {}, letra(may.id), letra(otraForma(may).id)),
          el('div.letra-palabra', {}, palabra(l.may ? w.toUpperCase() : w, (k) => (k === clave ? '' : 'apagada')))));
        setRepeat(() => speak(l.say));
        await celebrate(l);
        if (!scope.alive) return;

        if (!una) {
          const next = el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => { i++; play(); } },
            i + 1 < queue.length ? 'Siguiente ➜' : 'Terminar 🏁');
          pz.actions.replaceChildren(next);
          return next.focus({ preventScroll: true });
        }
        const sig = l.n + 1 < ABECEDARIO.length ? POR_ID[l.may ? ABECEDARIO[l.n + 1] : ABECEDARIO[l.n + 1].toLowerCase()] : null;
        const next = sig
          ? el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', 'aria-label': `Siguiente: la ${nombreLetra(sig.id)}`, onclick: () => go(ruta(sig)) }, 'Siguiente ➜ ', el('span.letra-inline.clara', {}, letra(sig.id)))
          : el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => go('#/trace') }, '🏁 Elegir otra');
        pz.actions.replaceChildren(next,
          el('button.btn.btn-mini.pop-in', { type: 'button', 'aria-label': 'Otra vez', onclick: () => start() }, '🔁', el('span.btn-txt', {}, ' Otra vez')),
          ...(sig ? [el('button.btn.btn-mini.pop-in', { type: 'button', 'aria-label': 'Elegir otra letra', onclick: () => go('#/trace') }, '🔤', el('span.btn-txt', {}, ' Elegir'))] : []));
        next.focus({ preventScroll: true });
      }
    }
    play();
  }
}
