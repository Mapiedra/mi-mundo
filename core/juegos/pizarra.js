// @ts-check
// La pantalla de trazar: pizarra grande con la figura y un panel al lado con qué hay que
// escribir, un hueco para lo que aparece al terminar y los botones.
// La usan «Escribe el número», el modo récord, «Escribe la letra» y «Escribe tu nombre».
import { pack } from '../paquete.js';
import { el } from '../lib/dom.js';
import { settings } from '../lib/almacen.js';
import { speak } from '../lib/voz.js';
import { createTracer, TOLERANCE } from '../componentes/trazo.js';

/** Lo que hace cada nivel de ayuda (1 Con ayuda · 2 Un poco · 3 Yo solo · 4 De memoria). @type {Record<number, 'all'|'start'|'none'|'memoria'>} */
const GUIDES = { 1: 'all', 2: 'start', 3: 'none', 4: 'memoria' };
/** @type {Record<number, string>} */
const TOL_BY_LEVEL = { 1: 'wide', 2: 'normal', 3: 'tight', 4: 'wide' };

/**
 * @param {{ figura: import('../componentes/trazo.js').Figura,
 *   scope: import('../lib/ronda.js').Ambito, setRepeat: (fn: (() => void) | null) => void,
 *   prompt: any[], palabra: string, decir: () => Promise<void>, onDone: () => void,
 *   datos?: Record<string, any>, demoAlEmpezar?: boolean, mini?: boolean, botones?: HTMLElement[] }} o
 *   prompt: contenido del título («Escribe el 7»); palabra: debajo («siete»); decir: la frase de la voz;
 *   datos: data-* del diseño (p. ej. cuántas cifras); mini: «Mírame» como botón pequeño; botones: otros botones
 */
export function pizarra({ figura, scope, setRepeat, prompt, palabra, decir, onDone, datos = {}, demoAlEmpezar = true, mini = false, botones = [] }) {
  const L = pack.nivel().id;
  const tolKey = settings.get('tolerance') === 'auto' ? TOL_BY_LEVEL[L] : settings.get('tolerance');
  let hablando = false;

  const tracer = createTracer({
    figura,
    tolerance: TOLERANCE[tolKey] || TOLERANCE.wide,
    guides: GUIDES[L] || 'all',
    scope,
    onMiss: (count) => {
      if (count === 1 && !hablando) {
        const { cur, p } = tracer.state;
        speak(cur === 0 && p === 0 ? 'Empieza en el punto verde' : 'Sigue desde el punto verde', { interrupt: false });
      }
    },
    onHint: (tip) => { speak(`Mira. ${tip}`); },
    onDone: () => { hablando = true; demoBtn.remove(); onDone(); },
  });

  const demoBtn = mini
    ? el('button.btn.btn-mini', { type: 'button', 'aria-label': 'Mírame', onclick: () => tracer.demo() }, '👆', el('span.btn-txt', {}, ' Mírame'))
    : el('button.btn', { type: 'button', onclick: () => tracer.demo() }, '👆 Mírame');
  /** Hueco para lo que aparece al terminar (cantidad, dibujo…). */
  const extra = el('div.trace-qty');
  const actions = el('div.trace-actions', {}, demoBtn, ...botones);
  const node = el('div.play', {}, el('div.layout.trace-layout', { dataset: datos },
    el('div.board-trace', {}, tracer.node),
    el('div.trace-side', {}, el('p.prompt', {}, ...prompt), el('p.trace-word', {}, palabra), extra, actions)));

  setRepeat(async () => { await decir(); if (scope.alive && !tracer.done && L !== 4) tracer.demo(); });

  /** Dice qué hay que escribir y, con ayuda, lo enseña. Se llama con la pizarra ya en pantalla. */
  async function empezar() {
    hablando = true;
    await decir();
    if (tracer.done) return;
    hablando = false;
    if (!scope.alive) return;
    if (L === 1 && settings.get('demo') && demoAlEmpezar) {
      await scope.wait(200);
      if (!tracer.done && tracer.state.p === 0 && tracer.state.cur === 0) tracer.demo();
    }
  }

  return { node, tracer, extra, actions, empezar };
}
