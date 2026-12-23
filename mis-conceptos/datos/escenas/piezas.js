// @ts-check
// Piezas de dibujo que comparten las familias, con el mismo trazo que ARASAAC, y la forma corta de escribir una variante.
import { T, objeto } from '../../componentes/escena.js';

/** @typedef {import('../../componentes/escena.js').Variante} Variante */

/** Fondo liso para lo que se compara o se mira de cerca. */
export const LISO = '<rect width="400" height="300" fill="#f4f6ee"/><rect y="250" width="400" height="50" fill="#e2dfcf"/>';
const mayus = (/** @type {string} */ t) => t[0].toUpperCase() + t.slice(1);

/**
 * «la puerta» + «está» + { abierto: 'abierta', cerrado: 'cerrada' }. Con `frase` y `que` se dicen de otra manera.
 * @param {string} par @param {string} id  sitio-cosa; el Reto busca otra variante con el mismo sitio
 * @param {{ n: string, verbo?: string, adj?: Record<string, string>, pregunta: string, cosa?: string,
 *   frase?: (c: string) => string, que?: (c: string) => string, d: (c: string) => string }} o
 * @returns {Variante}
 */
export const def = (par, id, { n, verbo = 'está', adj = {}, pregunta, cosa, frase, que, d }) => ({
  id, par, cosa, pregunta,
  frase: frase || ((c) => `${mayus(n)} ${verbo} ${adj[c]}`),
  que: que || ((c) => `${n} que ${verbo} ${adj[c]}`),
  dibujar: (c) => d(c || par),
});

/** El que no se nombra: gris y suave, como en los pictogramas. @param {string} s */
export const gris = (s) => `<g style="filter:grayscale(1);opacity:.32">${s}</g>`;
/** Los dos a la vista y en color solo el que se nombra. @param {string} uno @param {string} a @param {string} b @returns {(c: string) => string} */
export const dos = (uno, a, b) => (c) => LISO + (c === uno ? gris(b) + a : gris(a) + b);

/** Un objeto de ARASAAC: centro, suelo y tamaño. @param {string} cosa @param {number} x @param {number} y @param {number} s @param {boolean} [vuelto] mirando al otro lado */
export function cosa(cosa, x, y, s, vuelto = false) {
  const o = objeto(cosa, { x, y, s, capa: 2 });
  return vuelto ? `<g transform="translate(${2 * x} 0) scale(-1 1)">${o}</g>` : o;
}
/** Pone algo dibujado alrededor de 0,0 en su sitio. @param {number} x @param {number} y @param {string} s @param {number | string} [k] */
export const en = (x, y, s, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;

/** Flecha gruesa. @param {number} x @param {number} y @param {number} giro @param {number} [k] */
export const flecha = (x, y, giro, k = 1) => `<path transform="translate(${x} ${y}) rotate(${giro}) scale(${k})" d="M-34-9H6v-15l30 24L6 24V9h-40z" fill="#e8622c" ${T}/>`;
/** Destello de limpio o nuevo. @param {number} x @param {number} y @param {number} [k] */
export const brillo = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-18Q3-3 18 0 3 3 0 18-3 3-18 0-3-3 0-18z" fill="#ffd84d" stroke="#1a1a1a" stroke-width="2.5" stroke-linejoin="round"/>`;
/** Gota de agua. @param {number} x @param {number} y @param {number} [k] */
export const gota = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-14C6-5 9 0 9 5A9 9 0 0 1-9 5C-9 0-6-5 0-14z" fill="#58b4ea" stroke="#1a1a1a" stroke-width="2.5"/>`;
/** Mancha de barro, o de tomate. @param {number} x @param {number} y @param {number} [k] @param {string} [col] @param {string} [borde] */
export const mancha = (x, y, k = 1, col = '#7a5230', borde = '#4a2f18') => `<path transform="translate(${x} ${y}) scale(${k})" d="M-18 0c-6-12 6-18 14-12 8-10 24-2 19 9 10 6 0 20-12 14-8 8-26 2-21-11z" fill="${col}" stroke="${borde}" stroke-width="2.5"/>`;
export const SOL = `<g transform="translate(330 62)"><path d="M0-50v14M0 36v14M-50 0h14M36 0h14M-35-35l10 10M25 25l10 10M35-35 25-25M-25 25l-10 10" fill="none" ${T}/><circle r="26" fill="#ffd23f" ${T}/></g>`;
export const LUNA = `<path d="M338 26a40 40 0 1 0 28 62 34 34 0 0 1-28-62z" fill="#ffe9a3" ${T}/>`;

export const camiseta = `<path d="M-38-88-96-58l20 44 26-12V88H50V-26l26 12 20-44-58-30C28-66-28-66-38-88z" fill="#5aa9e6" ${T}/>`;
export const plato = `<ellipse rx="110" ry="42" fill="#fff" ${T}/><ellipse rx="70" ry="24" fill="#f1f1f1" stroke="#1a1a1a" stroke-width="2.5"/>`;
/** Caja de cartón vista de frente, abierta (con su interior). @param {string} dentro lo que asoma */
export const cajaAbierta = (dentro = '') => `<path d="M-90-70-62-108H62L90-70z" fill="#8a6420" ${T}/>${dentro}<path d="M-90-70H90V30H-90z" fill="#c99a3f" ${T}/>`;
