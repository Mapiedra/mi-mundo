// @ts-check
// Una forma dibujada: pieza de color o hueco gris. Se ajusta a su caja, sin márgenes, para que la pieza y su
// hueco midan lo mismo.
import { svg, shuffle } from '../../core/lib/dom.js';
import { PALETA } from '../../core/lib/color.js';
import { settings } from '../../core/lib/almacen.js';

/** @typedef {import('../datos/formas.js').Forma} Forma */

export const COLOR = '#3f4f9e';
/** n colores al azar, distintos mientras se pueda (o el de la app, si en Ajustes se quitan los colores). @param {number} n @returns {string[]} */
export function colores(n) {
  if (!settings.get('colors')) return Array(n).fill(COLOR);
  const l = shuffle(PALETA);
  return Array.from({ length: n }, (_, i) => l[i % l.length]);
}

/**
 * La forma en un SVG que ocupa justo su caja.
 * @param {Forma} f @param {{ color?: string, hueco?: boolean, giro?: number, entera?: boolean, escala?: number, trazo?: string }} [o]
 *   hueco: gris, sin rellenar; entera: la caja de 140 × 140 en vez de la justa (casillas del mismo tamaño);
 *   trazo: otro dibujo de la misma forma (con `entera`)
 */
export function forma(f, { color = COLOR, hueco = false, giro = 0, entera = false, escala = 1, trazo = f.trazo } = {}) {
  const [x, y, w, h] = entera ? [0, 0, 140, 140] : f.caja;
  const mueve = [giro && `rotate(${giro}deg)`, escala !== 1 && `scale(${escala})`].filter(Boolean).join(' ');
  const nodo = svg('svg', {
    class: hueco ? 'forma hueco' : 'forma', viewBox: `${x} ${y} ${w} ${h}`, role: 'img', 'aria-label': f.name, 'data-forma': f.id,
    style: `--c:${color}${mueve ? `;transform:${mueve}` : ''}`,
  }, svg('path', { class: 'base', d: `${trazo} Z` }));
  if (f.encima && !hueco) { const caras = svg('g', { class: 'caras' }); caras.innerHTML = f.encima; nodo.append(caras); }
  return nodo;
}
