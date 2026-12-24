// @ts-check
// Un tablero con huecos y sus piezas: se arrastra cada pieza a su hueco, o se toca la pieza y luego el hueco.
// Nunca se pierde: la pieza que no es vuelve despacio y, al segundo intento, brilla su hueco.
import { el, svg, speak, sfx, nudge, onResize, bestGrid, forma } from '../comun.js';
import { arrastrable } from '../../core/componentes/arrastre.js';

/** @typedef {import('../datos/formas.js').Forma} Forma */
/** Un hueco: centro y tamaño, en las unidades del tablero (400 × 300). @typedef {{ f: Forma, x: number, y: number, w: number, h: number, giro: number, es?: string, color?: string }} Sitio */
/** @typedef {{ f: Forma, color: string }} Pieza */

/** «el círculo» → «del círculo». @param {string} say */
const deLa = (say) => (say.startsWith('el ') ? `del ${say.slice(3)}` : `de ${say}`);
export const ANCHO = 400, ALTO = 300;
/** Lo lejos que se puede soltar de un hueco, en partes del ancho del tablero. */
const IMAN = 0.24;
/** …y con cuánto se le perdona a la pieza que haya otro hueco más cerca que el suyo. */
const SUYO = 0.13;
const CAPA = '<g fill="none" stroke="#2b2b33" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">';

/**
 * @param {import('../../core/lib/ronda.js').Ambito} scope
 * @param {{ sitios: Sitio[], piezas: Pieza[], deUnaEnUna?: boolean, orden: string, fondo?: string, modelo?: Node,
 *           alEncajar?: (s: Sitio, faltan: number) => Promise<void> | void, alTerminar: () => void }} o
 *   deUnaEnUna: solo se ve una pieza y su hueco brilla; orden: el texto de arriba;
 *   fondo: dibujo de detrás (SVG); modelo: el dibujo hecho: con él, no se ve qué forma tiene cada hueco
 */
export function tablero(scope, { sitios, piezas, deUnaEnUna = false, orden, fondo, modelo, alEncajar, alTerminar }) {
  let ocupado = false, faltan = sitios.length;
  /** @type {any} */
  let enMano = null;

  const huecos = sitios.map((s) => {
    const nodo = el('button.sitio', {
      type: 'button', 'aria-label': modelo ? 'Hueco' : `Hueco ${deLa(s.f.say)}`, dataset: { forma: s.f.id }, onclick: (/** @type {Event} */ e) => { e.stopPropagation(); alHueco(h); },
      style: { left: `${(s.x / ANCHO) * 100}%`, top: `${(s.y / ALTO) * 100}%`, width: `${(s.w / ANCHO) * 100}%`, height: `${(s.h / ALTO) * 100}%` },
    }, forma(s.f, { hueco: true, giro: s.giro }), modelo ? el('span.marca', { 'aria-hidden': 'true' }, '+') : null);
    const h = { s, nodo, lleno: false };
    return h;
  });
  /** Una capa de dibujo sobre todo el tablero. @param {string} clase @param {string} dentro */
  const capa = (clase, dentro) => { const n = svg('svg', { class: `capa ${clase}`, viewBox: `0 0 ${ANCHO} ${ALTO}`, 'aria-hidden': 'true' }); n.innerHTML = `${CAPA}${dentro}</g>`; return n; };
  const tabla = el(`div.stage.tablero.pop-in${modelo ? '.a-ciegas' : ''}`, { onclick: (/** @type {MouseEvent} */ e) => { const h = cercano(e.clientX, e.clientY); if (h) alHueco(h); } }, fondo ? capa('fondo', fondo) : null, huecos.map((h) => h.nodo));

  const fichas = piezas.map(({ f, color }) => {
    const dibujo = forma(f, { color });
    // Todas a la misma escala: el rectángulo se ve menos alto que el cuadrado
    Object.assign(dibujo.style, { width: `${(f.caja[2] / 140) * 100}%`, height: `${(f.caja[3] / 140) * 100}%` });
    const nodo = el('button.pieza', { type: 'button', 'aria-label': f.name, dataset: { forma: f.id } }, dibujo);
    const p = { f, color, nodo, fallos: 0, puesta: false };
    arrastrable(nodo, {
      alMover: () => { coger(p); escalar(p); },
      alSoltar: (x, y) => { nodo.style.removeProperty('--k'); const h = cercano(x, y, p); return !!h && !ocupado && probar(p, h); },
      alTocar: () => { if (ocupado) return; coger(p); sfx.pop(); speak(f.say); },
    });
    return p;
  });
  const bandeja = el('div.piezas', {}, fichas.map((p) => p.nodo));
  const caja = el('div.piezas-caja', {}, bandeja);
  const node = el('div.play', {}, el('div.layout.quiz-layout.encajar-layout', {}, el('p.prompt', {}, orden), el('div.stage-box', {}, tabla), modelo ? el('div.piezas-lado', {}, el('div.modelo-caja', {}, modelo), caja) : caja));

  const visibles = () => (deUnaEnUna ? 1 : fichas.length);
  scope.onDispose(onResize(caja, (w, h) => {
    const { cols, size } = bestGrid(visibles(), w, h, { gap: 12, max: 210 });
    bandeja.style.setProperty('--t', `${size}px`);
    bandeja.style.gridTemplateColumns = `repeat(${cols}, ${size}px)`;
  }));

  const suHueco = (/** @type {any} */ p) => huecos.find((h) => !h.lleno && h.s.f === p.f);
  /** En la mano, la pieza crece hasta el tamaño de su hueco. @param {any} p */
  function escalar(p) {
    const h = suHueco(p), d = p.nodo.querySelector('.forma');
    if (h) p.nodo.style.setProperty('--k', String(Math.max(h.nodo.offsetWidth / d.clientWidth, h.nodo.offsetHeight / d.clientHeight)));
  }
  /** El hueco libre más cercano a un punto de la pantalla. Con pieza, el suyo si queda al lado (hay huecos dentro de otros). @param {number} x @param {number} y @param {any} [p] */
  function cercano(x, y, p) {
    const lejos = tabla.getBoundingClientRect().width * IMAN;
    const libres = huecos.filter((h) => !h.lleno).map((h) => {
      const b = h.nodo.getBoundingClientRect();
      return { h, d: Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2) };
    }).sort((a, b) => a.d - b.d);
    const suyo = p && libres.find((q) => q.h.s.f === p.f && q.d <= lejos * (SUYO / IMAN));
    const mejor = suyo || libres[0];
    return mejor && mejor.d <= lejos ? mejor.h : null;
  }
  /** @param {any} p */
  function coger(p) {
    enMano = p;
    fichas.forEach((q) => q.nodo.setAttribute('aria-pressed', String(q === p)));
  }
  /** @param {any} h */
  function alHueco(h) {
    if (ocupado || h.lleno) return;
    if (!enMano) { speak('Elige primero una pieza'); return; }
    // Si se toca un hueco que está encima del suyo (la puerta sobre la pared), también vale
    const suyo = huecos.find((q) => !q.lleno && q.s.f === enMano.f && Math.hypot(q.s.x - h.s.x, q.s.y - h.s.y) <= SUYO * ANCHO);
    probar(enMano, suyo || h);
  }
  /** @param {any} p @param {any} h @returns {boolean} si se queda */
  function probar(p, h) {
    if (h.s.f !== p.f) { fallar(p, h); return false; }
    encajar(p, h);
    return true;
  }
  /** @param {any} p @param {any} h */
  async function fallar(p, h) {
    ocupado = true;
    sfx.retry();
    nudge(h.nodo);
    const suyo = suHueco(p);
    if (!suyo) await speak(`${p.f.say.replace(/^./, (/** @type {string} */ c) => c.toUpperCase())} no hace falta. Prueba con otra pieza`);
    else {
      if (++p.fallos >= 2) suyo.nodo.classList.add('hint');
      await speak(modelo ? 'Ahí no va. Mira el modelo' : `Ese es el hueco ${deLa(h.s.f.say)}. Busca el ${deLa(p.f.say)}`);
    }
    ocupado = false;
  }
  /** @param {any} p @param {any} h */
  async function encajar(p, h) {
    ocupado = true;
    // Dos piezas iguales valen en cualquiera de sus huecos: si se cruzan, se cambian el color y el dibujo queda bien
    const otra = h.s.color && h.s.color !== p.color && fichas.find((q) => q !== p && !q.puesta && q.f === p.f && q.color === h.s.color);
    if (otra) {
      [p.color, otra.color] = [otra.color, p.color];
      otra.nodo.querySelector('.forma').style.setProperty('--c', otra.color);
    }
    h.lleno = p.puesta = true;
    faltan--;
    h.nodo.classList.remove('hint');
    h.nodo.classList.add('lleno');
    h.nodo.setAttribute('aria-label', p.f.name);
    h.nodo.append(forma(p.f, { color: p.color, giro: h.s.giro }));
    p.nodo.classList.add('puesta');
    p.nodo.disabled = true;
    coger(null);
    sfx.pop();
    await alEncajar?.(h.s, faltan);
    if (!scope.alive) return;
    if (!faltan) { tabla.classList.add('correct'); return alTerminar(); }
    ocupado = false;
    siguiente();
  }
  /** Con ayuda, sale la pieza que toca y brilla su hueco. */
  function siguiente() {
    if (!deUnaEnUna) return;
    const p = fichas.find((q) => !q.puesta);
    fichas.forEach((q) => { q.nodo.hidden = q !== p; });
    if (!p) return;
    coger(p);
    suHueco(p)?.nodo.classList.add('hint');
  }
  siguiente();
  /** La pieza que toca, si van de una en una. */
  const actual = () => (deUnaEnUna ? fichas.find((q) => !q.puesta)?.f : undefined);
  /** Añade los detalles del dibujo terminado. @param {string} [dentro] */
  const rematar = (dentro) => { if (dentro) tabla.append(capa('remate', dentro)); };
  return { node, actual, rematar };
}
