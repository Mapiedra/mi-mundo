// @ts-check
// Tipo «elegir»: se ve la imagen y hay que elegir su nombre entre varios.
// opciones: pregunta (por defecto «¿Qué {cosa} es?»), ronda (10)
import { pack, el, shuffle, roundQueue, progressBar, celebrate, tryAgain, nudge, roundEnd, settings, speak, sayItem, texto } from './comun.js';

/** @param {HTMLElement} view @param {import('./comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, opciones }) {
  const ROUND = opciones.ronda || 10;
  const question = () => texto(opciones.pregunta || '¿Qué {cosa} es?');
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
      const n = settings.get('options');
      const opts = shuffle([target, ...pack.distractors(target, n - 1)]);
      let solved = false;

      /** @type {HTMLButtonElement[]} */
      const buttons = [];
      const nodes = opts.map((b) => {
        const o = /** @type {any} */ (document.createElement('mm-opcion')).configurar({
          texto: b.name, onEscuchar: () => sayItem(b), onElegir: (/** @type {HTMLButtonElement} */ btn) => choose(b, btn),
        });
        buttons.push(o.boton);
        return o;
      });

      /** @param {any} b @param {HTMLButtonElement} btn */
      async function choose(b, btn) {
        if (solved || btn.classList.contains('dim')) return;
        if (b === target) {
          solved = true;
          btn.classList.add('correct');
          buttons.forEach((x) => { if (x !== btn) x.classList.add('dim'); x.disabled = true; });
          won.push(target);
          progress.set(i + 1);
          await celebrate(target);
          await scope.wait(500);
          i++;
          ask();
        } else {
          btn.classList.add('dim');
          nudge(btn);
          await sayItem(b);
          if (!solved && scope.alive) await tryAgain('Ese no es. Prueba otra vez');
        }
      }

      view.replaceChildren(
        progress.node,
        el('div.play', {}, el('div.layout.quiz-layout', { dataset: { n } },
          el('p.prompt', {}, question()),
          el('div.stage-box', {}, el('div.stage.pop-in', {}, pack.img(target))),
          el('div.options', {}, nodes))),
      );
      progress.set(i);
      speak(question());
    }

    setRepeat(() => speak(question()));
    ask();
  }
  start();
}
