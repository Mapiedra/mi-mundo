// Modo récord.  Escribir números seguidos (1, 2, 3… y más allá del 100, hasta el 9999)
// a ver hasta dónde llega.  Sin vidas ni tiempo: se para cuando quiere y se sigue otro día
// desde donde lo dejó.  Cantidades solo hasta el 10, para que fluya.
import { settings } from '../storage.js';
import { speak, sayNumber, countAloud } from '../speech.js';
import { sfx } from '../sounds.js';
import { el, celebrate, numeral } from '../ui.js';
import { level, numWords, paint } from '../numbers.js';
import { createTracer, TOLERANCE } from '../tracer.js';
import { quantity } from '../quantity.js';
import { randomThing, countOf } from '../things.js';

const GUIDES = { 1: 'all', 2: 'start', 3: 'none' };
const TOL_BY_LEVEL = { 1: 'wide', 2: 'normal', 3: 'tight' };
const MAX = 9999;
const QTY_UP_TO = 10;

export function mount(view, { scope, setRepeat }) {
  let reached = null;   // último número completado en esta partida
  let beaten = false;   // ya se ha superado el récord anterior en esta partida
  let startRecord = 0;  // récord al empezar la partida

  // ---------- Pantalla de inicio ----------
  function intro() {
    const record = settings.get('record');
    const at = Math.min(settings.get('recordAt'), MAX);
    const buttons = at > 1
      ? [el('button.btn.btn-primary.btn-next', { type: 'button', onclick: () => go(at) }, '▶️ Seguir desde el ', String(at)),
         el('button.btn', { type: 'button', onclick: () => go(1) }, 'Empezar desde el 1')]
      : [el('button.btn.btn-primary.btn-next', { type: 'button', onclick: () => go(1) }, '▶️ Empezar')];
    view.replaceChildren(el('section.round-end.record-start', {},
      el('div.trophy', { 'aria-hidden': 'true' }, '🏆'),
      el('h2', {}, 'Modo récord'),
      el('p.muted', {}, record ? ['Tu récord: el ', paint(el('strong.record-num', {}, String(record)), record)] : 'Escribe números seguidos. ¿Hasta dónde llegarás?'),
      el('div.end-actions', {}, buttons)));
    buttons[0].focus({ preventScroll: true });
    const say = () => speak(record
      ? `Modo récord. Tu récord es el ${numWords(record)}.${at > 1 ? ` Puedes seguir desde el ${numWords(at)}.` : ''}`
      : 'Modo récord. Escribe números seguidos. ¿Hasta dónde llegarás?');
    setRepeat(say);
    say();
  }

  function go(n) {
    sfx.pop();
    reached = null;
    beaten = false;
    startRecord = settings.get('record');
    play(n);
  }

  // ---------- Un número ----------
  function play(n) {
    if (!scope.alive) return;
    const L = level().id;
    const tolKey = settings.get('tolerance') === 'auto' ? TOL_BY_LEVEL[L] : settings.get('tolerance');
    const word = numWords(n);

    const recordEl = el('span.record-badge', {});
    const showRecord = () => {
      const r = settings.get('record');
      recordEl.replaceChildren(beaten ? '🏆 ¡Nuevo récord! ' : '🏆 Récord: ', r ? String(r) : '—');
    };
    showRecord();
    const bar = el('div.record-bar', {}, recordEl);

    const prompt = el('p.prompt', {}, 'Escribe el ', numeral(n, 'numeral-inline'));
    const wordEl = el('p.trace-word', {}, word);
    const qtyBox = el('div.trace-qty');
    const actions = el('div.trace-actions');
    const demoBtn = el('button.btn.btn-mini', { type: 'button', 'aria-label': 'Mírame', onclick: () => tracer.demo() }, '👆', el('span.btn-txt', {}, ' Mírame'));
    const stopBtn = el('button.btn.btn-mini', { type: 'button', 'aria-label': 'Parar', onclick: () => stop() }, '🏁', el('span.btn-txt', {}, ' Parar'));
    actions.append(demoBtn, stopBtn);

    let talking = false;
    const tracer = createTracer({
      n,
      tolerance: TOLERANCE[tolKey] || TOLERANCE.wide,
      guides: GUIDES[L],
      scope,
      onMiss: (count) => {
        if (count === 1 && !talking) {
          const { cur, p } = tracer.state;
          speak(cur === 0 && p === 0 ? 'Empieza en el punto verde' : 'Sigue desde el punto verde', { interrupt: false });
        }
      },
      onHint: (tip) => speak(`Mira. ${tip}`),
      onDone: () => finish(),
    });

    view.replaceChildren(bar, el('div.play', {}, el('div.layout.trace-layout', { dataset: { digits: String(n).length } },
      el('div.board-trace', {}, tracer.node),
      el('div.trace-side', {}, prompt, wordEl, qtyBox, actions))));

    const say = () => sayNumber(n, 'Escribe el');
    setRepeat(async () => { await say(); if (scope.alive && !tracer.done) tracer.demo(); });
    (async () => {
      talking = true;
      await say();
      talking = false;
      if (!scope.alive || tracer.done) return;
      if (L === 1 && settings.get('demo') && n <= QTY_UP_TO) {
        await scope.wait(200);
        if (!tracer.done && tracer.state.p === 0 && tracer.state.cur === 0) tracer.demo();
      }
    })();

    async function finish() {
      talking = true;
      demoBtn.remove();
      reached = n;
      settings.set('recordAt', Math.min(n + 1, MAX));
      const isNew = n > settings.get('record');
      if (isNew) settings.set('record', n);
      await celebrate(n);
      if (!scope.alive) return;
      if (isNew && !beaten && startRecord > 0) {
        beaten = true;
        showRecord();
        recordEl.classList.add('pop-in', 'is-new');
        sfx.fanfare();
        await speak('¡Nuevo récord!');
      } else if (isNew) {
        showRecord();
      }
      if (!scope.alive) return;
      if (n <= QTY_UP_TO) {
        const thing = randomThing();
        const q = quantity(n, thing, scope);
        qtyBox.replaceChildren(q.node);
        qtyBox.classList.add('pop-in');
        await countAloud(n, scope, (k) => q.items[k - 1]?.classList.add('lit'));
        if (!scope.alive) return;
        await speak(countOf(n, thing, word));
      }
      if (!scope.alive) return;
      if (n >= MAX) return end(true);
      await scope.wait(600);
      if (scope.alive) play(n + 1);
    }
  }

  // ---------- Parar / final ----------
  function stop() {
    sfx.pop();
    if (reached == null) return intro();
    end(false);
  }

  function end(top) {
    if (!scope.alive) return;
    sfx.fanfare();
    const record = settings.get('record');
    const at = Math.min(settings.get('recordAt'), MAX);
    const title = top ? '¡Has llegado al final!' : '¡Muy bien!';
    view.replaceChildren(el('section.round-end.record-start', {},
      el('div.trophy', { 'aria-hidden': 'true' }, '🏆'),
      el('h2', {}, title),
      el('p.record-line', {}, 'Has llegado al ', paint(el('strong.record-num', {}, String(reached)), reached)),
      el('p.muted', {}, beaten ? '¡Es tu nuevo récord!' : `Tu récord: el ${record}`),
      el('div.end-actions', {},
        top ? null : el('button.btn.btn-primary', { type: 'button', onclick: () => go(at) }, '▶️ Seguir'),
        el('a.btn', { href: '#/' }, '🏠 Casa'))));
    const say = () => speak(`${title} Has llegado al ${numWords(reached)}. ${beaten ? '¡Es tu nuevo récord!' : `Tu récord es el ${numWords(record)}.`}`);
    setRepeat(say);
    say();
  }

  intro();
}
