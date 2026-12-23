// @ts-check
// Una escena: un dibujo 4:3 (400×300) donde se ve un concepto. Las escenas son SVG propio, con el mismo
// trazo negro que los pictogramas de ARASAAC, que ponen los objetos. Nada de emojis: cambian en cada dispositivo.
import { svg } from '../../core/lib/dom.js';
import { MEDIDAS } from '../datos/medidas.js';

/**
 * Una variante: la misma cosa en el mismo sitio, donde solo cambia el concepto.
 * @typedef {Object} Variante
 * @property {string} id
 * @property {string} par                     pareja de conceptos que enseña
 * @property {string} [cosa]                  objeto (datos/objetos.js), para buscar escenas con el mismo
 * @property {string} pregunta                «¿Dónde está la pelota?»
 * @property {(c: string) => string} frase    «La pelota está dentro de la caja»
 * @property {(c: string) => string} que      «la pelota que está dentro de la caja»
 * @property {(c: string | null) => string} dibujar   el dibujo (SVG); con null, sin el objeto
 * @property {Record<string, Sitio>} [sitios] solo «Dónde está»: dónde va el objeto en cada concepto
 */
/**
 * Dónde va el objeto: centro (x), suelo (y), tamaño máximo (s) y capa (0 detrás de todo, 1 entre medias, 2 delante).
 * @typedef {{ x: number, y: number, s: number, capa: 0 | 1 | 2 }} Sitio
 */
/** Una variante con un concepto. @typedef {{ v: Variante, c: string }} Escena */

export const ANCHO = 400, ALTO = 300;
/** Trazo negro de todos los dibujos. */
export const T = 'stroke="#1a1a1a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
/** Cielo y suelo. */
export const FONDO = `<rect width="400" height="300" fill="#eef5fb"/><rect y="195" width="400" height="105" fill="#e6dfce"/>`;
/** Pared y suelo de una habitación. */
export const CUARTO = `<rect width="400" height="300" fill="#f7f0e4"/><rect y="225" width="400" height="75" fill="#dccbb0"/>`;

/** Caja que ocupa un objeto apoyado en su sitio. @param {string} cosa @param {Sitio} s */
export function caja(cosa, s) {
  const [w, h] = MEDIDAS[cosa], k = s.s / Math.max(w, h);
  return { x: s.x - (w * k) / 2, y: s.y - h * k, w: w * k, h: h * k };
}
/** Un objeto de ARASAAC en su sitio. @param {string} cosa @param {Sitio} s */
export function objeto(cosa, s) {
  const b = caja(cosa, s);
  const href = new URL(`../assets/objetos/${cosa}.png`, import.meta.url).pathname;
  return `<image class="cosa" href="${href}" x="${b.x.toFixed(1)}" y="${b.y.toFixed(1)}" width="${b.w.toFixed(1)}" height="${b.h.toFixed(1)}"/>`;
}

/** El dibujo de una escena. @param {Escena} e @param {{ sinCosa?: boolean }} [o] @returns {SVGElement} */
export function escena({ v, c }, { sinCosa = false } = {}) {
  const n = svg('svg', { class: 'escena', viewBox: `0 0 ${ANCHO} ${ALTO}`, role: 'img', 'aria-label': sinCosa ? v.pregunta : v.frase(c), 'data-v': v.id, 'data-c': c });
  n.innerHTML = v.dibujar(sinCosa ? null : c); // solo dibujos escritos en datos/escenas
  return n;
}
