// @ts-check
// Cada uno a su cubo: sale una cosa y se lleva al cubo de su color, arrastrándola o tocando el cubo.
// Los cubos no cambian en toda la ronda y las cosas se quedan a la vista.
import { el, speak, sfx, celebrate, tryAgain, progressBar, roundEnd, dibujo, mancha, ahora, coloresDeRonda, rondaCubos, POR_ID, aQueCubo, alCubo, conColor } from '../comun.js';
import { arrastrable } from '../../core/componentes/arrastre.js';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  function start() {
    const s = ahora(arg);
    const { cubos, cosas } = rondaCubos(coloresDeRonda(1, arg)[0], s);
    const barra = progressBar(cosas.length);
    /** @type {any[]} */
    const ganados = [];
    let i = 0, ocupado = false, fallos = 0;

    const huecos = Object.fromEntries(cubos.map((c) => [c, el('span.cubo-hueco')]));
    const botones = Object.fromEntries(cubos.map((c) => [c, el('button.cubo', { type: 'button', dataset: { c }, 'aria-label': `Cubo ${POR_ID[c].name}`, onclick: () => probar(c) }, huecos[c], el('span.cubo-dib', {}, mancha(c, 'cubo')))]));
    const frase = el('p.prompt'), caja = el('div.stage-box');
    const rejilla = el('div.cubos', { style: `--n:${cubos.length};--ancho:${cubos.length};--alto:${cubos.length === 4 ? 2 : cubos.length}` }, cubos.map((c) => botones[c]));
    /** @type {HTMLElement} */
    let pieza;
    const decir = () => speak(aQueCubo(cosas[i].o));

    function preguntar() {
      if (!scope.alive) return;
      if (i >= cosas.length) return roundEnd(view, { items: ganados, onAgain: start, title: '¡Todo en su cubo!' });
      const { o, c } = cosas[i];
      fallos = 0; ocupado = false;
      Object.entries(botones).forEach(([x, b]) => { b.classList.remove('correct'); b.classList.toggle('hint', s.nivel === 1 && x === c); });
      frase.textContent = aQueCubo(o);
      pieza = el('button.stage.pop-in.pieza', { type: 'button', 'aria-label': conColor(o, c) }, dibujo(o.id, c));
      arrastrable(pieza, {
        alSoltar(x, y) {
          // El cubo que haya debajo o muy cerca
          const donde = cubos.find((k) => { const r = botones[k].getBoundingClientRect(), m = r.width * 0.1; return x > r.left - m && x < r.right + m && y > r.top - r.height * 0.3 && y < r.bottom + m; });
          if (!donde || ocupado) return false;
          probar(donde);
          return donde === c;
        },
        alTocar() { if (!ocupado) { sfx.pop(); decir(); } },
      });
      caja.replaceChildren(pieza);
      barra.set(i);
      decir();
    }

    /** @param {string} k */
    async function probar(k) {
      if (ocupado || i >= cosas.length) return;
      ocupado = true;
      const { o, c } = cosas[i];
      if (k === c) {
        botones[c].classList.remove('hint');
        botones[c].classList.add('correct');
        huecos[c].append(dibujo(o.id, c));
        pieza.classList.add('puesta');
        ganados.push(POR_ID[c]);
        barra.set(i + 1);
        await celebrate(POR_ID[c], { text: alCubo(o, c) });
        await scope.wait(500);
        i++;
        return preguntar();
      }
      await speak(`Ese es el cubo ${POR_ID[k].say}`);
      if (!scope.alive) return;
      await tryAgain('Prueba en otro');
      if (!scope.alive) return;
      if (++fallos >= 2) botones[c].classList.add('hint');
      ocupado = false;
      decir();
    }

    const abajo = el('div.cubos-caja', {}, rejilla);
    view.replaceChildren(barra.node, el('div.play', {}, el('div.layout.cubos-layout', {}, frase, caja, abajo)));
    setRepeat(decir);
    preguntar();
  }
  start();
}
