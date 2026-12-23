// @ts-check
// Tipo «escuchar»: la voz dice un nombre y hay que tocar su imagen.
// opciones: decir («Toca»), esEste («Ese es»), buscaOtro («Busca otro»), ronda (10),
//           imagen(e) → lo que se toca, si no es la imagen del elemento (p. ej. la palabra escrita),
//           ratio y max: forma y tamaño de las casillas
//           preguntas(n, ctx) → las n preguntas ya hechas (ver Pregunta en tipos.d.js), si no salen de la colección
import { pack, el, shuffle, roundQueue, progressBar, celebrate, tryAgain, nudge, roundEnd, fitGrid, settings, speak } from './comun.js';

/** @param {HTMLElement} view @param {import('./comun.js').Ctx} ctx */
export function mount(view, ctx) {
  const { scope, setRepeat, opciones } = ctx;
  const ROUND = opciones.ronda || 10;
  /** @type {(() => void) | null} */
  let layoutOff = null;

  /** La pregunta de siempre: un elemento de la colección entre otros. @param {any} target @returns {import('../tipos.d.js').Pregunta} */
  function deColeccion(target) {
    const n = Math.max(2, settings.get('options'));
    return {
      e: target, decir: `${opciones.decir || 'Toca'} ${target.say}`,
      opciones: shuffle([target, ...pack.distractors(target, n - 1)]).map((b) => ({
        id: b.id, bien: b === target, texto: b.name, decir: `${opciones.esEste || 'Ese es'} ${b.say}`,
        dibujo: opciones.imagen?.(b) || pack.img(b, 'item-img l'),
      })),
    };
  }

  function start() {
    /** @type {import('../tipos.d.js').Pregunta[] | null} */
    const hechas = opciones.preguntas?.(ROUND, ctx) || null;
    const queue = hechas ? [] : roundQueue(ROUND, pack.pool());
    /** @type {any[]} */
    const won = [];
    const progress = progressBar(ROUND);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= ROUND) return roundEnd(view, { items: won, onAgain: start });
      const p = hechas ? hechas[i] : deColeccion(queue[i]);
      const say = () => speak(p.decir);
      let solved = false;
      let fallos = 0;

      /** @type {HTMLButtonElement[]} */
      const tiles = [];
      const nodes = p.opciones.map((b) => {
        const c = /** @type {any} */ (document.createElement('mm-casilla')).configurar({
          img: b.dibujo, label: b.texto, onclick: (/** @type {HTMLButtonElement} */ t) => choose(b, t),
        });
        tiles.push(c.boton);
        return c;
      });
      const pista = () => tiles[p.opciones.findIndex((b) => b.bien)].classList.add('hint');
      if (p.brilla) pista();

      /** @param {import('../tipos.d.js').OpcionPregunta} b @param {HTMLButtonElement} t */
      async function choose(b, t) {
        if (solved || t.classList.contains('dim')) return;
        if (b.bien) {
          solved = true;
          t.classList.add('correct');
          tiles.forEach((x) => { if (x !== t) x.classList.add('dim'); x.disabled = true; });
          won.push(p.e);
          progress.set(i + 1);
          await celebrate(p.e, { text: p.acierto });
          await scope.wait(500);
          i++;
          ask();
        } else {
          t.classList.add('dim');
          nudge(t);
          await speak(b.decir);
          if (solved || !scope.alive) return;
          // Las preguntas hechas dan la respuesta al segundo fallo
          if (hechas && ++fallos >= 2) pista();
          await tryAgain(opciones.buscaOtro || (hechas ? 'Busca otra' : 'Busca otro'));
          if (scope.alive && !solved) say();
        }
      }

      const grid = el('div.logo-options.pop-in', {}, nodes);
      const area = el('div.fit-area', {}, grid);
      view.replaceChildren(
        progress.node,
        el('div.play', {}, el('div.layout.stack', {},
          p.cabecera || null,
          el('div.listen-big', {}, el('button.btn.btn-primary', { type: 'button', onclick: say }, '🔊 Escuchar')),
          area)),
      );
      layoutOff?.();
      layoutOff = fitGrid(scope, grid, nodes.length, { gap: (w) => (w < 500 ? 12 : 22), max: opciones.max || (pack.forma === 'rect' ? 360 : 320), ratio: opciones.ratio || pack.ratio, pareja: !!hechas });
      progress.set(i);
      setRepeat(say);
      say();
    }
    ask();
  }
  start();
}
