// @ts-check
// El tren: vagones con elementos seguidos (números, letras…). Cada app le pasa los suyos.
// Con ayuda: ¿cuál viene ahora?  Un poco: falta uno en medio.  Yo solo: ordena los vagones.
import { pack, el, shuffle, progressBar, tryAgain, nudge, settings, speak, sfx } from './comun.js';

/**
 * @typedef {Object} Tren
 * @property {number} ronda                          trenes por ronda
 * @property {(n: number) => any[][]} series         las secuencias de una ronda
 * @property {(e: any, n: number, serie: any[]) => any[]} distractores
 * @property {(e: any) => Node} nodo                 el elemento dibujado
 * @property {(e: any) => string} nombre             cómo se dice («siete», «eme»)
 * @property {(nodo: HTMLElement, e: any) => void} pintar   color del vagón
 * @property {(e: any, texto?: string) => Promise<any>} celebrar
 * @property {(items: any[], otraVez: () => void) => void} fin
 * @property {{ cual: string, viene: string, falta: string, otro?: string, ese: (n: string) => string, empieza: (n: string) => string,
 *              ahora: (n: string) => string, busca: (n: string) => string }} textos
 */

/** @param {HTMLElement} view @param {Pick<import('./comun.js').Ctx, 'scope' | 'setRepeat'>} ctx @param {Tren} o */
export function montarTren(view, { scope, setRepeat }, o) {
  /** @param {any} e @param {string} [cls] */
  function wagon(e, cls = '') {
    const w = el(`div.wagon${cls}`, {}, e == null ? el('span.wagon-q', {}, '?') : o.nodo(e));
    if (e != null) o.pintar(w, e);
    return w;
  }
  const enFila = (/** @type {any[]} */ serie) => serie.map(o.nombre).join(', ');

  function start() {
    const series = o.series(o.ronda);
    /** @type {any[]} */
    const won = [];
    const progress = progressBar(o.ronda);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= o.ronda) return o.fin(won, start);
      const L = pack.nivel().id;
      const seq = series[i];
      const LEN = seq.length;
      const train = el('div.train', { style: { '--n': LEN } }, el('div.loco', { 'aria-hidden': 'true' }, '🚂'));
      const below = el('div.train-below');
      /** @type {() => Promise<void>} */
      let say;

      const salir = async () => {
        train.classList.add('go');
        await scope.wait(900);
        i++;
        ask();
      };

      if (L <= 2) {
        // Falta un vagón: el último (con ayuda) o uno de en medio (un poco).
        const miss = L === 1 ? LEN - 1 : 1 + Math.floor(Math.random() * (LEN - 2));
        const target = seq[miss];
        const slots = seq.map((e, k) => (k === miss ? wagon(null, '.empty') : wagon(e)));
        train.append(...slots);
        const k = Math.max(2, settings.get('options'));
        const opts = shuffle([target, ...o.distractores(target, k - 1, seq)]);
        let solved = false, fails = 0;
        /** @type {HTMLButtonElement[]} */
        const tiles = opts.map((e, n) => el('button.num-tile.option-num', { type: 'button', 'aria-label': o.nombre(e), onclick: () => choose(e, tiles[n]) }, o.nodo(e)));
        below.append(el('div.options.num-options', { dataset: { n: tiles.length } }, tiles));
        say = () => speak(miss === LEN - 1 ? `${enFila(seq.slice(0, miss))}… ${o.textos.viene}` : o.textos.falta);

        /** @param {any} e @param {HTMLButtonElement} t */
        const choose = async (e, t) => {
          if (solved || t.classList.contains('dim')) return;
          if (e === target) {
            solved = true;
            slots[miss].replaceWith(slots[miss] = wagon(e, '.pop-in.filled'));
            t.classList.add('correct');
            tiles.forEach((x) => { if (x !== t) x.classList.add('dim'); x.disabled = true; });
            won.push(target);
            progress.set(i + 1);
            sfx.toot();
            await o.celebrar(target);
            await speak(enFila(seq));
            await salir();
          } else {
            t.classList.add('dim');
            nudge(t);
            fails++;
            if (fails >= 2) tiles[opts.indexOf(target)].classList.add('hint');
            await speak(o.textos.ese(o.nombre(e)));
            if (!solved && scope.alive) await tryAgain(o.textos.otro || 'Busca otro');
          }
        };
      } else {
        // Ordenar: tocar los vagones en orden para engancharlos al tren.
        const slots = seq.map(() => wagon(null, '.empty'));
        train.append(...slots);
        let next = 0, fails = 0;
        const orden = shuffle(seq);
        /** @type {HTMLButtonElement[]} */
        const loose = orden.map((e, k) => el('button.wagon-btn', { type: 'button', 'aria-label': o.nombre(e), onclick: () => pick(e, loose[k]) }, wagon(e)));
        below.append(el('div.yard', {}, loose));
        say = () => speak(next === 0 ? o.textos.empieza(o.nombre(seq[0])) : o.textos.ahora(o.nombre(seq[Math.min(next, LEN - 1)])));

        /** @param {any} e @param {HTMLButtonElement} b */
        const pick = async (e, b) => {
          if (next >= LEN || b.disabled) return;
          if (e === seq[next]) {
            b.disabled = true;
            b.classList.add('used');
            slots[next].replaceWith(slots[next] = wagon(e, '.pop-in.filled'));
            loose.forEach((x) => x.classList.remove('hint'));
            fails = 0;
            sfx.pop();
            speak(o.nombre(e));
            next++;
            if (next === LEN) {
              won.push(seq[LEN - 1]);
              progress.set(i + 1);
              sfx.toot();
              await o.celebrar(seq[LEN - 1], enFila(seq));
              await salir();
            }
          } else {
            nudge(b);
            fails++;
            if (fails >= 2) loose[orden.indexOf(seq[next])].classList.add('hint');
            await speak(o.textos.ese(o.nombre(e)));
            if (scope.alive && next < LEN) await tryAgain(o.textos.busca(o.nombre(seq[next])));
          }
        };
      }

      view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.train-layout', {},
        el('p.prompt', {}, L <= 2 ? o.textos.cual : 'Ordena los vagones'),
        el('div.track', {}, train),
        below)));
      progress.set(i);
      setRepeat(() => say());
      say();
    }
    ask();
  }
  start();
}
