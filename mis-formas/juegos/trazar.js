// @ts-check
// Juego principal · Dibuja la forma.  Aparece la silueta y se repasa con el dedo; al cerrarla se llena de color.
// Sin forma (#/trace): se elige una (o «Al azar», una ronda del grupo). Con forma (#/trace/circulo): esa, y luego la siguiente.
import { el, svg, settings, starsOf, speak, sfx, progressBar, celebrate, roundEnd, fitGrid, menosPremiados, pizarra, forma, colores, delGrupo, figura, objeto, objetosDe, shuffle, FORMAS, POR_ID } from '../comun.js';

/** @typedef {import('../comun.js').Forma} Forma */
const go = (/** @type {string} */ hash) => { location.hash = hash; };
const ruta = (/** @type {Forma} */ f) => `#/trace/${f.id}`;

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  const una = arg ? POR_ID[arg] : null;
  if (una) start(); else elegir();

  function elegir() {
    const grid = el('div.album-grid', {}, FORMAS.map((f) => {
      const s = starsOf(f.id);
      return el(`button.album-item.album-forma${s ? '.has-star' : ''}`, { type: 'button', 'aria-label': `Dibujar ${f.say}`, onclick: () => { sfx.pop(); go(ruta(f)); } },
        forma(f, { entera: true }), el('span.name', {}, f.name), s ? el('span.album-star', { 'aria-hidden': 'true' }, s > 1 ? `⭐${s}` : '⭐') : null);
    }));
    view.replaceChildren(
      el('div.pick-head', {}, el('p.album-head', {}, '¿Qué forma quieres dibujar?'),
        el('button.btn.pick-random', { type: 'button', onclick: () => { sfx.pop(); start(); } }, '🎲 Al azar')),
      el('div.fit-area.album-area', {}, grid));
    fitGrid(scope, grid, FORMAS.length, { gap: (w) => (w < 500 ? 6 : 14), max: 250, ratio: Math.min(innerWidth, innerHeight) < 500 ? 0.8 : 1 });
    const say = () => speak('¿Qué forma quieres dibujar? Toca una');
    setRepeat(say);
    say();
  }

  function start() {
    const cola = una ? [una] : menosPremiados(settings.get('round'), delGrupo(), (f) => f.id);
    /** @type {Forma[]} */
    const ganadas = [];
    const barra = progressBar(cola.length);
    let i = 0;

    function play() {
      if (!scope.alive) return;
      if (i >= cola.length) return roundEnd(view, { items: ganadas, onAgain: start, title: '¡Formas dibujadas!' });
      const f = cola[i], [color] = colores(1);
      const decir = () => speak(`Dibuja ${f.say}`);
      const pz = pizarra({ figura: figura(f, color), scope, setRepeat, prompt: [`Dibuja ${f.say}`], palabra: '', decir, onDone: () => fin() });
      pz.node.querySelector('.trace-word')?.remove();
      view.replaceChildren(barra.node, pz.node);
      barra.set(i);
      pz.empezar();

      async function fin() {
        ganadas.push(f);
        barra.set(i + 1);
        // La línea cerrada pasa a ser una forma de verdad
        pz.tracer.node.append(svg('path', { class: 'relleno', d: `${f.trazo} Z`, style: `--c:${color}` }));
        // …y sale una cosa que tiene esa forma
        const [cosa] = shuffle(objetosDe(f.id));
        pz.extra.replaceChildren(el('div.trazo-cosa.pop-in', {}, objeto(cosa, { luz: true })));
        const frase = `Es ${f.un}, como ${cosa.say}`;
        setRepeat(() => speak(frase));
        await celebrate(f, { text: frase });
        if (!scope.alive) return;
        if (!una) {
          const next = el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => { i++; play(); } }, i + 1 < cola.length ? 'Siguiente ➜' : 'Terminar 🏁');
          pz.actions.replaceChildren(next);
          return next.focus({ preventScroll: true });
        }
        const sig = FORMAS[FORMAS.indexOf(f) + 1];
        const next = sig
          ? el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', 'aria-label': `Siguiente: ${sig.say}`, onclick: () => go(ruta(sig)) }, 'Siguiente ➜')
          : el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => go('#/trace') }, '🏁 Elegir otra');
        pz.actions.replaceChildren(next,
          el('button.btn.btn-mini.pop-in', { type: 'button', 'aria-label': 'Otra vez', onclick: () => start() }, '🔁', el('span.btn-txt', {}, ' Otra vez')),
          ...(sig ? [el('button.btn.btn-mini.pop-in', { type: 'button', 'aria-label': 'Elegir otra forma', onclick: () => go('#/trace') }, '🔺', el('span.btn-txt', {}, ' Elegir'))] : []));
        next.focus({ preventScroll: true });
      }
    }
    play();
  }
}
