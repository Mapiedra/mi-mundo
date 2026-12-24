// @ts-check
// Busca lo rojo: entre varias cosas, tocar todas las de un color. Con ayuda se ve también la mancha del color.
import { el, speak, sfx, celebrate, progressBar, roundEnd, dibujo, ahora, coloresDeRonda, rondaBuscar, RONDA, POR_ID, buscaLo, conColor, esDe } from '../comun.js';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  function start() {
    const s = ahora(arg);
    const lista = coloresDeRonda(RONDA, arg);
    const barra = progressBar(lista.length);
    /** @type {any[]} */
    const ganados = [];
    let i = 0;

    function preguntar() {
      if (!scope.alive) return;
      if (i >= lista.length) return roundEnd(view, { items: ganados, onAgain: start, title: '¡Qué bien buscas!' });
      const c = lista[i], decir = () => speak(buscaLo(c));
      let fallos = 0, fin = false;

      const cosas = rondaBuscar(c, s).map((x) => ({ ...x, hecha: false, b: el('button.logo-option', { type: 'button', 'aria-label': conColor(x.o, x.c), dataset: { bien: x.bien ? '1' : '0' } }, dibujo(x.o.id, x.c)) }));
      const pista = () => cosas.forEach((x) => x.b.classList.toggle('hint', x.bien && !x.hecha));
      cosas.forEach((x) => x.b.addEventListener('click', async () => {
        if (fin || x.hecha || x.b.classList.contains('dim')) return;
        if (!x.bien) {
          x.b.classList.add('dim');
          sfx.retry();
          speak(esDe(x.o, x.c));
          if (++fallos >= 2) pista();
          return;
        }
        x.hecha = true;
        x.b.classList.remove('hint');
        x.b.classList.add('correct');
        if (cosas.some((y) => y.bien && !y.hecha)) { sfx.pop(); speak(conColor(x.o, x.c)); return; }
        fin = true;
        ganados.push(POR_ID[c]);
        barra.set(i + 1);
        await celebrate(POR_ID[c], { text: `Has encontrado todo lo ${POR_ID[c].say}` });
        await scope.wait(700);
        i++;
        preguntar();
      }));

      if (s.nivel === 1) pista();
      const rejilla = el('div.busca-rejilla.pop-in', { style: `--n:${cosas.length};--ancho:${cosas.length === 6 ? 3 : 4};--alto:2` }, cosas.map((x) => x.b)), caja = el('div.busca-caja', {}, rejilla);
      view.replaceChildren(barra.node, el('div.play', {}, el('div.layout.busca-layout', {},
        el('div.busca-orden', {}, s.nivel <= 2 ? el('span.busca-color', {}, dibujo('mancha', c)) : null, el('p.prompt', {}, buscaLo(c))), caja)));
      // El título dice el color de ahora: «Busca lo azul»
      const titulo = document.querySelector('#title');
      if (titulo) titulo.textContent = `Busca lo ${POR_ID[c].name}`;
      barra.set(i);
      setRepeat(decir);
      decir();
    }
    preguntar();
  }
  start();
}
