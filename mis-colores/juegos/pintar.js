// @ts-check
// Juego principal · Píntalo.  «Pinta la pelota de rojo»: se toca el bote y el dibujo se pinta. Si es otro color, se ve
// y se oye de qué color ha quedado, se borra y se prueba otra vez. En el Reto son dos cosas: se elige el bote y la cosa.
import { el, speak, sfx, celebrate, tryAgain, addStar, progressBar, roundEnd, dibujo, pintar, mancha, ahora, coloresDeRonda, rondaPintar, RONDA, POR_ID, pinta, hasPintado, laCosa } from '../comun.js';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  function start() {
    const s = ahora(arg);
    const lista = rondaPintar(coloresDeRonda(RONDA, arg), s);
    const barra = progressBar(lista.length);
    /** @type {any[]} */
    const ganados = [];
    let i = 0;

    function preguntar() {
      if (!scope.alive) return;
      if (i >= lista.length) {
        roundEnd(view, { items: ganados, onAgain: start, title: '¡Qué bien pintas!' });
        view.querySelector('.end-actions .btn-primary')?.after(el('a.btn', { href: '#/free' }, '🖼️ Pintar libre'));
        return;
      }
      const { piden, botes } = lista[i];
      const dos = piden.length > 1;
      const frase = pinta(piden), decir = () => speak(frase);
      let ocupado = false, fallos = 0;
      /** @type {string | null} */
      let bote = null;
      /** @type {number | null} */
      let cosa = dos ? null : 0;

      const cosas = piden.map((p, k) => {
        const d = dibujo(p.o.id, null);
        const b = el('button.cosa-pintar', { type: 'button', 'aria-label': laCosa(p.o), dataset: { cosa: p.o.id }, onclick: () => tocarCosa(k) }, d);
        return { ...p, b, d, hecha: false };
      });
      const tiles = Object.fromEntries(botes.map((c) => [c, el('button.bote', { type: 'button', dataset: { c }, 'aria-label': POR_ID[c].name, onclick: () => tocarBote(c) }, mancha(c, 'bote'))]));
      const marcar = () => {
        if (!dos) return;
        cosas.forEach((x, k) => x.b.setAttribute('aria-pressed', String(k === cosa)));
        botes.forEach((c) => tiles[c].setAttribute('aria-pressed', String(c === bote)));
      };
      const pista = () => {
        const x = cosas.find((y) => !y.hecha);
        [...cosas.map((y) => y.b), ...Object.values(tiles)].forEach((n) => n.classList.remove('hint'));
        if (!x) return;
        tiles[x.c].classList.add('hint');
        if (dos) x.b.classList.add('hint');
      };

      /** @param {number} k */
      function tocarCosa(k) {
        if (ocupado || cosas[k].hecha) return;
        if (!dos) { decir(); return; }
        cosa = k; sfx.pop();
        if (bote) aplicar(); else { marcar(); speak(laCosa(cosas[k].o)); }
      }
      /** @param {string} c */
      function tocarBote(c) {
        if (ocupado || tiles[c].classList.contains('dim')) return;
        bote = c; sfx.pop();
        if (cosa != null) aplicar(); else { marcar(); speak(POR_ID[c].say); }
      }

      async function aplicar() {
        const x = cosas[/** @type {number} */ (cosa)], c = /** @type {string} */ (bote);
        ocupado = true;
        marcar();
        pintar(x.d, c);
        const bien = c === x.c;
        bote = null; if (dos) cosa = null;
        if (bien) {
          x.hecha = true;
          x.b.classList.remove('hint');
          ganados.push(POR_ID[c]);
          if (cosas.some((y) => !y.hecha)) {
            // Falta la otra: se dice y se sigue
            sfx.success(); addStar(c);
            await speak(hasPintado(x.o, c));
            if (!scope.alive) return;
            marcar(); if (fallos >= 2) pista();
            ocupado = false;
            speak(`Ahora, ${laCosa(/** @type {any} */ (cosas.find((y) => !y.hecha)).o)}`);
            return;
          }
          tiles[c].classList.add('correct');
          escenario.classList.add('correct');
          barra.set(i + 1);
          await celebrate(POR_ID[c], { text: hasPintado(x.o, c) });
          await scope.wait(700);
          i++;
          return preguntar();
        }
        // Se queda un rato a la vista, aunque la voz esté apagada o acabe enseguida
        await Promise.all([speak(hasPintado(x.o, c)), scope.wait(900)]);
        if (!scope.alive) return;
        await tryAgain('Prueba otra vez');
        if (!scope.alive) return;
        pintar(x.d, null);
        if (!dos) tiles[c].classList.add('dim');
        marcar();
        if (++fallos >= 2) pista();
        ocupado = false;
        decir();
      }

      const escenario = el('div.stage.pop-in.escenario', { dataset: { n: cosas.length } }, cosas.map((x) => x.b));
      if (s.nivel === 1) pista();
      view.replaceChildren(barra.node, el('div.play', {}, el('div.layout.quiz-layout.pintar-layout', {},
        el('p.prompt', {}, frase),
        el('div.stage-box', {}, escenario),
        el('div.options.botes', { dataset: { n: botes.length } }, botes.map((c) => tiles[c])))));
      barra.set(i);
      setRepeat(decir);
      decir();
    }
    preguntar();
  }
  start();
}
