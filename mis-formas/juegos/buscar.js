// @ts-check
// Busca la forma: «Busca algo con forma de círculo». Al acertar se ilumina el contorno sobre la cosa.
import { el, pack, speak, sfx, addStar, celebrate, tryAgain, nudge, progressBar, roundEnd, fitGrid, forma, objeto, delGrupo, paraBuscar, POR_ID } from '../comun.js';

const RONDA = 5;

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  /** @type {(() => void) | null} */
  let off = null;

  function start() {
    const nivel = pack.nivel().id;
    const cola = paraBuscar({ lista: delGrupo({ cuerpos: true }), nivel, n: RONDA });
    const barra = progressBar(RONDA);
    /** @type {any[]} */
    const ganadas = [];
    let i = 0;

    function play() {
      if (!scope.alive) return;
      if (i >= cola.length) return roundEnd(view, { items: ganadas, onAgain: start });
      const { f, cosas } = cola[i];
      let faltan = cosas.filter((o) => o.forma === f.id).length, fallos = 0, ocupado = false;
      const varias = faltan > 1;
      const decir = () => speak(`Busca ${varias ? (faltan > 1 ? 'dos cosas' : 'otra cosa') : 'algo'} con forma de ${f.name}`);

      const casillas = cosas.map((o) => {
        const b = el('button.logo-option.cosa', { type: 'button', 'aria-label': o.name, dataset: { forma: o.forma }, onclick: () => tocar(o, b) }, objeto(o));
        return b;
      });
      const libres = () => casillas.filter((b) => b.dataset.forma === f.id && !b.matches('.correct'));
      const pista = () => libres()[0]?.classList.add('hint');

      /** @param {import('../datos/objetos.js').Objeto} o @param {HTMLButtonElement} b */
      async function tocar(o, b) {
        if (ocupado || !faltan || b.matches('.dim, .correct')) return;
        const frase = `${o.say.replace(/^./, (c) => c.toUpperCase())} tiene forma de ${POR_ID[o.forma].name}`;
        if (o.forma === f.id) {
          faltan--;
          b.classList.add('correct', 'con-luz');
          ganadas.push(f);
          if (faltan) {
            ocupado = true;
            sfx.pop();
            addStar(f.id);
            await speak(frase);
            ocupado = false;
            if (scope.alive) decir();
            return;
          }
          casillas.forEach((x) => { if (!x.matches('.correct')) x.classList.add('dim'); x.disabled = true; });
          barra.set(i + 1);
          await celebrate(f, { text: frase });
          await scope.wait(900);
          i++;
          play();
        } else {
          ocupado = true;
          b.classList.add('dim');
          nudge(b);
          await speak(frase);
          ocupado = false;
          if (!scope.alive) return;
          if (++fallos >= 2) pista();
          await tryAgain('Busca otra');
          if (scope.alive && faltan) decir();
        }
      }

      const grid = el('div.logo-options.pop-in', {}, casillas);
      view.replaceChildren(barra.node, el('div.play', {}, el('div.layout.stack', {},
        el('div.busca-head', {}, el('span.busca-forma', {}, forma(f, { entera: true })), el('p.prompt', {}, varias ? `Busca dos cosas con forma de ${f.name}` : `Busca algo con forma de ${f.name}`)),
        el('div.fit-area', {}, grid))));
      off?.();
      off = fitGrid(scope, grid, cosas.length, { gap: (w) => (w < 500 ? 12 : 22), max: 420, pareja: true });
      barra.set(i);
      if (nivel === 1) pista();
      setRepeat(decir);
      decir();
    }
    play();
  }
  start();
}
