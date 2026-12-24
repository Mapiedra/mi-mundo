// @ts-check
// Ponlo en su sitio, cuando no hay sitios: cada dibujo se lleva a la bandeja de su concepto (abierto o cerrado).
import { el, speak, sfx, celebrate, tryAgain, progressBar, roundEnd, escena, picto, ahora, ronda, deLaPareja, POR_ID } from '../comun.js';
import { arrastrable } from '../../core/componentes/arrastre.js';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  function start() {
    const a = ahora(arg), lista = ronda(a), barra = progressBar(lista.length);
    /** @type {any[]} */
    const ganados = [];
    let i = 0;

    function preguntar() {
      if (!scope.alive) return;
      if (i >= lista.length) return roundEnd(view, { items: ganados, onAgain: start });
      const e = lista[i], dos = deLaPareja(e.v.par);
      const decir = () => speak(/ o /.test(e.v.pregunta) ? e.v.pregunta : `${e.v.pregunta} ¿${dos[0].say} o ${dos[1].say}?`);
      let ocupado = false, fallos = 0;

      const bandejas = dos.map((x) => el('button.bandeja', { type: 'button', dataset: { c: x.id }, 'aria-label': x.name, onclick: () => probar(x.id) },
        el('span.bandeja-hueco'), el('span.bandeja-nombre', {}, a.nivel === 4 ? null : picto(x), x.name))); // Reto: solo la palabra
      const de = (/** @type {string} */ c) => /** @type {HTMLElement} */ (bandejas.find((b) => b.dataset.c === c));
      const dibujo = el('button.stage.pop-in.lamina', { type: 'button', 'aria-label': e.v.frase(e.c) }, escena(e));
      arrastrable(dibujo, {
        alSoltar(x, y) {
          // La bandeja que haya debajo o muy cerca
          const b = bandejas.find((n) => { const r = n.getBoundingClientRect(), m = r.width * 0.12; return x > r.left - m && x < r.right + m && y > r.top - r.height * 0.45 && y < r.bottom + m; });
          if (!b || ocupado) return false;
          probar(/** @type {string} */ (b.dataset.c));
          return b.dataset.c === e.c;
        },
        alTocar() { if (!ocupado) { sfx.pop(); decir(); } },
      });

      /** @param {string} c */
      async function probar(c) {
        if (ocupado) return;
        ocupado = true;
        if (c === e.c) {
          de(c).classList.add('correct');
          de(c).querySelector('.bandeja-hueco')?.append(escena(e));
          dibujo.classList.add('puesta');
          ganados.push(POR_ID[c]);
          barra.set(i + 1);
          await celebrate(POR_ID[c], { text: e.v.frase(c) });
          await scope.wait(500);
          i++;
          return preguntar();
        }
        await speak(POR_ID[c].say);
        if (!scope.alive) return;
        await tryAgain('Prueba en la otra');
        if (!scope.alive) return;
        if (++fallos >= 2) de(e.c).classList.add('hint');
        ocupado = false;
        decir();
      }

      if (a.nivel === 1) de(e.c).classList.add('hint');
      view.replaceChildren(barra.node, el('div.play', {}, el('div.layout.clasificar-layout', {},
        el('p.prompt', {}, e.v.pregunta), el('div.stage-box', {}, dibujo), el('div.bandejas', {}, bandejas))));
      barra.set(i);
      setRepeat(decir);
      decir();
    }
    preguntar();
  }
  start();
}
