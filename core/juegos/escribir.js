// @ts-check
// Tipo «escribir»: se tocan las letras (o las sílabas) en orden para formar el nombre.
// opciones: maxLetras (número o función del nivel; 8 por defecto), ronda (5), titulo
// Con «piezas», el paquete decide en qué trozos se parte cada nombre:
//   piezas(e) → textos en orden; vale(e): si el elemento sirve; dibujar(texto) → nodo de una pieza;
//   decirPieza(texto); modelo(): la palabra se ve en gris; sobran(e) → piezas de más; ratio: alto/ancho de las piezas
import { pack, el, shuffle, roundQueue, progressBar, celebrate, nudge, roundEnd, fitGrid, sayItem, sayLetter, sfx } from './comun.js';

// «Citroën» → «CITROEN», «Škoda» → «SKODA» (la Ñ se conserva).
const plain = (/** @type {string} */ s) => s.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ñ');

/** @param {HTMLElement} view @param {import('./comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, opciones }) {
  const ROUND = opciones.ronda || 5;
  const maxLetters = () => {
    const m = opciones.maxLetras ?? 8;
    return typeof m === 'function' ? m(pack.nivel().id) : m;
  };
  const piezasPool = () => {
    const vale = opciones.vale || (() => true);
    const p = pack.pool(3).filter(vale);
    return p.length ? p : pack.all.filter(vale);
  };
  /** @param {string} ch */
  const cara = (ch) => opciones.dibujar?.(ch) ?? ch;
  /** @type {(() => void) | null} */
  let layoutOff = null;
  function start() {
    let pool = opciones.piezas ? piezasPool() : pack.pool(3).filter((b) => /^[A-Za-zÀ-ž ]+$/.test(b.name) && plain(b.name).replace(/ /g, '').length <= maxLetters());
    if (pool.length < 3 && !opciones.piezas) pool = pack.pool(3).filter((b) => plain(b.name).replace(/[^A-ZÑ]/g, '').length <= maxLetters());
    if (!pool.length) pool = pack.pool(3);
    const queue = roundQueue(ROUND, pool);
    /** @type {any[]} */
    const won = [];
    const progress = progressBar(ROUND);
    let i = 0;

    function play() {
      if (!scope.alive) return;
      if (i >= ROUND) return roundEnd(view, { items: won, onAgain: start, title: opciones.titulo || '¡Muy bien escrito!' });

      const item = queue[i];
      /** @type {string[]} */
      const word = opciones.piezas ? opciones.piezas(item) : [...plain(item.name)].filter((ch) => /[A-ZÑ ]/.test(ch));
      const letters = word.map((ch, idx) => ({ ch, idx })).filter((x) => x.ch !== ' ');
      let pos = 0; // índice dentro de «letters»
      let misses = 0;

      const modelo = !!opciones.modelo?.();
      const cells = word.map((ch) => el(ch === ' ' ? 'div.cell.space' : modelo ? 'div.cell.modelo' : 'div.cell', {}, modelo ? cara(ch) : ''));
      const deMas = (opciones.sobran?.(item) || []).map((/** @type {string} */ ch) => ({ ch, idx: -1 }));
      /** @type {HTMLButtonElement[]} */
      const tiles = shuffle([...letters, ...deMas]).map((l) => {
        const t = el('button.letter', { type: 'button', 'aria-label': l.ch, dataset: { pieza: l.ch }, onclick: () => tap(l, t) }, cara(l.ch));
        return t;
      });

      function markNext() {
        cells.forEach((c) => c.classList.remove('next'));
        if (pos < letters.length) cells[letters[pos].idx].classList.add('next');
      }

      /** @param {{ ch: string, idx: number }} l @param {HTMLButtonElement} t */
      async function tap(l, t) {
        if (t.classList.contains('used') || pos >= letters.length) return;
        const want = letters[pos];
        const dicho = opciones.decirPieza ? opciones.decirPieza(l.ch) : sayLetter(l.ch);
        if (l.ch === want.ch) {
          t.classList.add('used');
          tiles.forEach((x) => x.classList.remove('hint'));
          const cell = cells[want.idx];
          cell.replaceChildren(cara(want.ch));
          cell.classList.remove('modelo');
          cell.classList.add('filled', 'pop-in');
          sfx.pop();
          pos++;
          misses = 0;
          markNext();
          if (pos === letters.length) {
            won.push(item);
            progress.set(i + 1);
            if (opciones.piezas) await dicho; // que se oiga la última pieza antes de la palabra entera
            await scope.wait(500);
            await celebrate(item);
            await scope.wait(500);
            i++;
            play();
          }
        } else {
          sfx.retry();
          nudge(t);
          misses++;
          if (misses >= 2) {
            // Ayuda: brilla una letra correcta.
            const help = tiles.find((x) => !x.classList.contains('used') && x.dataset.pieza === want.ch);
            help?.classList.add('hint');
          }
        }
      }

      const wordEl = el('div.word', { 'aria-label': item.name }, cells);
      const lettersEl = el('div.letters', {}, tiles);
      view.replaceChildren(
        progress.node,
        el('div.play', {}, el('div.layout.spell-layout', {},
          el('div.spell-logo.stage-box', {}, el('div.stage.pop-in', {}, pack.img(item))),
          el('div.spell-right', {}, wordEl, el('div.fit-area', {}, lettersEl)))),
      );
      layoutOff?.();
      layoutOff = fitGrid(scope, lettersEl, tiles.length, {
        gap: 12, max: opciones.max || 130, ratio: opciones.ratio || 1,
        onFit: ({ size, w }) => {
          // Las casillas de la palabra, un poco más pequeñas que las letras y siempre en una fila.
          const ancho = opciones.piezas ? /** @type {HTMLElement} */ (wordEl.parentElement).clientWidth : w;
          const cw = Math.floor(Math.min(size * 0.9, opciones.maxCasilla || 76, (ancho - 8 * (word.length - 1)) / word.length));
          wordEl.style.setProperty('--cw', `${cw}px`);
        },
      });
      progress.set(i);
      markNext();
      const say = () => sayItem(item, 'Escribe');
      setRepeat(say);
      say();
    }
    play();
  }
  start();
}
