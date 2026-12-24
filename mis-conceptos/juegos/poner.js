// @ts-check
// Juego principal · Ponlo en su sitio.  «Pon la pelota dentro de la caja»: se lleva el objeto con el dedo, o se
// toca el sitio. Si va a otro sitio, se ve y se oye dónde ha quedado y vuelve: así también se aprende el contrario.
import { el, shuffle, speak, sfx, celebrate, tryAgain, progressBar, roundEnd, escena, caja, ahora, ronda, orden, conOtraCosa, RONDA, POR_ID } from '../comun.js';
import { mount as clasificar } from './clasificar.js';
import { arrastrable } from '../../core/componentes/arrastre.js';
import { ANCHO, ALTO } from '../componentes/escena.js';

/** @typedef {import('../comun.js').Variante} Variante */
/** @typedef {import('../comun.js').Sitio} Sitio */

/** Lo lejos que se puede soltar de un sitio, en partes del ancho del dibujo. */
const IMAN = 0.3;

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, ctx) {
  const { scope, setRepeat, arg } = ctx;
  if (!ronda({ ...ahora(arg), n: 1 })[0].v.sitios) return clasificar(view, ctx);
  function start() {
    const a = ahora(arg);
    const lista = ronda(a);
    const barra = progressBar(lista.length);
    /** @type {any[]} */
    const ganados = [];
    let i = 0;

    function preguntar() {
      if (!scope.alive) return;
      if (i >= lista.length) return roundEnd(view, { items: ganados, onAgain: start });
      const e = lista[i];
      const sitios = /** @type {Record<string, Sitio>} */ (e.v.sitios);
      const frase = orden(e), decir = () => speak(frase);
      const otra = a.nivel === 4 ? conOtraCosa(e.v) : null; // Reto: también hay que elegir el objeto
      let hecho = false, ocupado = false, fallos = 0;
      /** @type {Variante | null} */
      let enMano = otra ? null : e.v;

      const dibujo = el('div.stage.pop-in.escenario', { onclick: tocarEscena });
      const pinta = (/** @type {Variante | null} */ v, c = e.c) => dibujo.querySelector('svg')
        ? dibujo.querySelector('svg').replaceWith(escena({ v: v || e.v, c }, { sinCosa: !v })) : dibujo.prepend(escena({ v: v || e.v, c }, { sinCosa: !v }));

      // Los sitios son botones de verdad, del tamaño del objeto y nunca menores que un dedo
      const huecos = Object.fromEntries(Object.entries(sitios).map(([c, s]) => {
        const b = caja(/** @type {string} */ (e.v.cosa), s);
        return [c, el(`button.sitio${a.nivel <= 2 ? '.visible' : ''}`, {
          type: 'button', dataset: { c }, 'aria-label': e.v.frase(c).replace(/^.* está /, ''),
          style: { left: `${((b.x + b.w / 2) / ANCHO) * 100}%`, top: `${((b.y + b.h / 2) / ALTO) * 100}%`, width: `${(b.w / ANCHO) * 100}%`, height: `${(b.h / ALTO) * 100}%` },
          onclick: (/** @type {Event} */ ev) => { ev.stopPropagation(); alSitio(c); },
        })];
      }));
      pinta(null);
      dibujo.append(...Object.values(huecos));

      /** El sitio más cercano a un punto de la pantalla. @param {number} x @param {number} y */
      function cercano(x, y) {
        const r = dibujo.getBoundingClientRect();
        const [d, c] = Object.entries(huecos).map(([c, h]) => {
          const b = h.getBoundingClientRect();
          return /** @type {[number, string]} */ ([Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2), c]);
        }).sort((p, q) => p[0] - q[0])[0];
        return d <= r.width * IMAN ? c : null;
      }
      /** @param {MouseEvent} ev */
      function tocarEscena(ev) { const c = cercano(ev.clientX, ev.clientY); if (c) alSitio(c); }

      const piezas = shuffle(otra ? [e.v, otra] : [e.v]).map((v) => {
        const cosa = /** @type {string} */ (v.cosa);
        const b = el('button.pieza', { type: 'button', dataset: { cosa }, 'aria-label': v.que(e.c).replace(/ que está .*/, '') },
          el('img', { src: new URL(`../assets/objetos/${cosa}.png`, import.meta.url).pathname, alt: '', draggable: false }));
        arrastrable(b, {
          alMover: () => coger(v),
          alSoltar: (x, y) => { const c = cercano(x, y); if (!c || hecho || ocupado) return false; coger(v); probar(v, c); return true; },
          alTocar: () => { if (hecho || ocupado) return; coger(v); sfx.pop(); speak(b.getAttribute('aria-label')); },
        });
        return { v, b };
      });
      /** @param {Variante} v */
      function coger(v) { enMano = v; if (otra) piezas.forEach((p) => p.b.setAttribute('aria-pressed', String(p.v === v))); }
      /** @param {string} c */
      function alSitio(c) {
        if (hecho || ocupado) return;
        if (!enMano) { speak('Elige primero qué quieres poner'); return; }
        probar(enMano, c);
      }
      const pista = () => { huecos[e.c].classList.add('hint'); if (otra) piezas.find((p) => p.v === e.v)?.b.classList.add('hint'); };

      /** @param {Variante} v @param {string} c */
      async function probar(v, c) {
        ocupado = true;
        const pieza = /** @type {{ b: HTMLElement }} */ (piezas.find((p) => p.v === v)).b;
        pinta(v, c);
        pieza.classList.add('puesta');
        dibujo.classList.add('llena');
        if (v === e.v && c === e.c) {
          hecho = true;
          dibujo.classList.add('correct');
          ganados.push(POR_ID[c]);
          barra.set(i + 1);
          await celebrate(POR_ID[c], { text: v.frase(c) });
          await scope.wait(500);
          i++;
          return preguntar();
        }
        await speak(v.frase(c));
        if (!scope.alive) return;
        await tryAgain(v === e.v ? 'Busca otro sitio' : 'Prueba otra vez');
        if (!scope.alive) return;
        pinta(null);
        dibujo.classList.remove('llena');
        pieza.classList.remove('puesta');
        if (otra) { enMano = null; piezas.forEach((p) => p.b.setAttribute('aria-pressed', 'false')); }
        if (++fallos >= 2) pista();
        ocupado = false;
        decir();
      }

      if (a.nivel === 1) pista();
      view.replaceChildren(barra.node, el('div.play', {}, el('div.layout.quiz-layout.poner-layout', {},
        el('p.prompt', {}, frase),
        el('div.stage-box', {}, dibujo),
        el('div.options.piezas', { dataset: { n: piezas.length } }, piezas.map((p) => p.b)))));
      barra.set(i);
      setRepeat(decir);
      decir();
    }
    preguntar();
  }
  start();
}
