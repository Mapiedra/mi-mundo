// @ts-check
// Tipo «categoria»: se ve la imagen y hay que decir a qué grupo pertenece (continente…).
// Si la zona elegida se comporta como un continente (zona.continent), se pregunta por su
// parte (campo `sub`: «Europa del Sur», «Norte»…).
// opciones: campo, grupos [{id,label,icon,color}], pregunta, titulo (fin de ronda),
//           frase(e, grupo) → texto al acertar, ronda (10)
import { pack, el, roundQueue, progressBar, celebrate, tryAgain, nudge, roundEnd, speak } from './comun.js';

/** @param {HTMLElement} view @param {import('./comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, opciones }) {
  const ROUND = opciones.ronda || 10;
  function start() {
    const list = pack.pool();
    const z = pack.zona();
    const bySub = !!z?.continent;
    /** @type {{ id: string, label: string, icon: string, color?: string }[]} */
    const choices = bySub
      ? [...new Set(list.map((c) => c.sub))].sort((a, b) => a.localeCompare(b, 'es')).map((s) => ({ id: s, label: s, icon: z.icon }))
      : opciones.grupos;
    const key = bySub ? 'sub' : opciones.campo;
    const question = bySub ? `¿De qué parte de ${z.place || z.label} es?` : opciones.pregunta;
    const queue = roundQueue(ROUND, list);
    /** @type {any[]} */
    const won = [];
    const progress = progressBar(ROUND);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= ROUND) return roundEnd(view, { items: won, onAgain: start, title: opciones.titulo || '¡Muy bien!' });
      const target = queue[i];
      const answer = target[key];
      let solved = false;

      /** @type {HTMLButtonElement[]} */
      const buttons = [];
      const nodes = choices.map((c) => {
        const o = /** @type {any} */ (document.createElement('mm-opcion')).configurar({
          texto: c.label, icono: c.icon, color: c.color || '', clase: '.cont-option', altavoz: false,
          onEscuchar: () => {}, onElegir: (/** @type {HTMLButtonElement} */ btn) => choose(c, btn),
        });
        buttons.push(o.boton);
        return o;
      });

      /** @param {{ id: string, label: string }} c @param {HTMLButtonElement} btn */
      async function choose(c, btn) {
        if (solved || btn.classList.contains('dim')) return;
        if (c.id === answer) {
          solved = true;
          btn.classList.add('correct');
          buttons.forEach((x) => { if (x !== btn) x.classList.add('dim'); x.disabled = true; });
          won.push(target);
          progress.set(i + 1);
          const text = opciones.frase ? opciones.frase(target, c) : `${target.say} está en ${c.label}`;
          await celebrate(target, { text });
          await scope.wait(500);
          i++;
          ask();
        } else {
          btn.classList.add('dim');
          nudge(btn);
          await speak(c.label);
          if (!solved && scope.alive) await tryAgain('No. Prueba otra vez');
        }
      }

      view.replaceChildren(
        progress.node,
        el('div.play', {}, el('div.layout.quiz-layout.cont-layout', { dataset: { n: choices.length } },
          el('p.prompt', {}, question),
          el('div.stage-box', {}, el('div.stage.pop-in', {}, pack.img(target))),
          el('div.options.cont-options', { dataset: { n: choices.length } }, nodes))),
      );
      progress.set(i);
      speak(question);
    }

    setRepeat(() => speak(question));
    ask();
  }
  start();
}
