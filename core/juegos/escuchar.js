// @ts-check
// Tipo «escuchar»: la voz dice un nombre y hay que tocar su imagen.
// opciones: decir («Toca»), esEste («Ese es»), buscaOtro («Busca otro»), ronda (10),
//           imagen(e) → lo que se toca, si no es la imagen del elemento (p. ej. la palabra escrita),
//           ratio y max: forma y tamaño de las casillas
import { pack, el, shuffle, roundQueue, progressBar, celebrate, tryAgain, nudge, roundEnd, fitGrid, settings, sayItem } from './comun.js';

/** @param {HTMLElement} view @param {import('./comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, opciones }) {
  const ROUND = opciones.ronda || 10;
  /** @type {(() => void) | null} */
  let layoutOff = null;
  function start() {
    const queue = roundQueue(ROUND, pack.pool());
    /** @type {any[]} */
    const won = [];
    const progress = progressBar(ROUND);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= ROUND) return roundEnd(view, { items: won, onAgain: start });
      const target = queue[i];
      const n = Math.max(2, settings.get('options'));
      const opts = shuffle([target, ...pack.distractors(target, n - 1)]);
      const say = () => sayItem(target, opciones.decir || 'Toca');
      let solved = false;

      /** @type {HTMLButtonElement[]} */
      const tiles = [];
      const nodes = opts.map((b) => {
        const c = /** @type {any} */ (document.createElement('mm-casilla')).configurar({
          img: opciones.imagen?.(b) || pack.img(b, 'item-img l'), label: b.name, onclick: (/** @type {HTMLButtonElement} */ t) => choose(b, t),
        });
        tiles.push(c.boton);
        return c;
      });

      /** @param {any} b @param {HTMLButtonElement} t */
      async function choose(b, t) {
        if (solved || t.classList.contains('dim')) return;
        if (b === target) {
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
          await sayItem(b, opciones.esEste || 'Ese es');
          if (solved || !scope.alive) return;
          await tryAgain(opciones.buscaOtro || 'Busca otro');
          if (scope.alive && !solved) say();
        }
      }

      const grid = el('div.logo-options.pop-in', {}, nodes);
      const area = el('div.fit-area', {}, grid);
      view.replaceChildren(
        progress.node,
        el('div.play', {}, el('div.layout.stack', {},
          el('div.listen-big', {}, el('button.btn.btn-primary', { type: 'button', onclick: say }, '🔊 Escuchar')),
          area)),
      );
      layoutOff?.();
      layoutOff = fitGrid(scope, grid, nodes.length, { gap: (w) => (w < 500 ? 12 : 22), max: opciones.max || (pack.forma === 'rect' ? 360 : 320), ratio: opciones.ratio || pack.ratio });
      progress.set(i);
      setRepeat(say);
      say();
    }
    ask();
  }
  start();
}
