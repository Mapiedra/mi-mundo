// @ts-check
// Tipo «elegir»: se ve la imagen y hay que elegir su nombre entre varios.
// opciones: pregunta (por defecto «¿Qué {cosa} es?»), ronda (10)
//           preguntas(n, ctx) → las n preguntas ya hechas (ver Pregunta en tipos.d.js), si no salen de la colección
import { pack, el, shuffle, roundQueue, progressBar, celebrate, tryAgain, nudge, roundEnd, settings, speak, texto } from './comun.js';

/** @param {HTMLElement} view @param {import('./comun.js').Ctx} ctx */
export function mount(view, ctx) {
  const { scope, setRepeat, opciones } = ctx;
  const ROUND = opciones.ronda || 10;
  const question = () => texto(opciones.pregunta || '¿Qué {cosa} es?');

  /** La pregunta de siempre: un elemento de la colección entre otros. @param {any} target @returns {import('../tipos.d.js').Pregunta} */
  function deColeccion(target) {
    return {
      e: target, texto: question(), decir: question(), dibujo: pack.img(target),
      opciones: shuffle([target, ...pack.distractors(target, settings.get('options') - 1)]).map((b) => ({
        id: b.id, bien: b === target, texto: b.name, decir: b.say,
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
      const n = hechas ? p.opciones.length : settings.get('options');
      const say = () => speak(p.decir);
      let solved = false;
      let fallos = 0;

      /** @type {HTMLButtonElement[]} */
      const buttons = [];
      const nodes = p.opciones.map((b) => {
        const o = /** @type {any} */ (document.createElement('mm-opcion')).configurar({
          texto: b.texto, icono: b.icono, onEscuchar: () => speak(b.decir), onElegir: (/** @type {HTMLButtonElement} */ btn) => choose(b, btn),
        });
        buttons.push(o.boton);
        return o;
      });
      const pista = () => buttons[p.opciones.findIndex((b) => b.bien)].classList.add('hint');
      if (p.brilla) pista();

      /** @param {import('../tipos.d.js').OpcionPregunta} b @param {HTMLButtonElement} btn */
      async function choose(b, btn) {
        if (solved || btn.classList.contains('dim')) return;
        if (b.bien) {
          solved = true;
          btn.classList.add('correct');
          buttons.forEach((x) => { if (x !== btn) x.classList.add('dim'); x.disabled = true; });
          won.push(p.e);
          progress.set(i + 1);
          await celebrate(p.e, { text: p.acierto });
          await scope.wait(500);
          i++;
          ask();
        } else {
          btn.classList.add('dim');
          nudge(btn);
          await speak(b.decir);
          if (solved || !scope.alive) return;
          // Las preguntas hechas dan la respuesta al segundo fallo
          if (hechas && ++fallos >= 2) pista();
          await tryAgain(hechas ? 'Busca otra' : 'Ese no es. Prueba otra vez');
          if (hechas && scope.alive && !solved) say();
        }
      }

      view.replaceChildren(
        progress.node,
        el('div.play', {}, el('div.layout.quiz-layout', { dataset: { n } },
          el('p.prompt', {}, p.texto),
          el('div.stage-box', {}, el('div.stage.pop-in', {}, p.dibujo)),
          el('div.options', {}, nodes))),
      );
      progress.set(i);
      setRepeat(say);
      say();
    }
    ask();
  }
  start();
}
