// @ts-check
// Las cosas que se pintan (pueden ser de cualquier color) y las que tienen siempre el suyo.

/**
 * @typedef {Object} Cosa
 * @property {string} id      su dibujo en componentes/dibujos.js
 * @property {'el' | 'la'} art
 * @property {string} n       nombre
 * @property {string} [color] su color de siempre
 */

/** @param {string} t @param {string} [color] @returns {Cosa} */
const cosa = (t, color) => {
  const [id, art, ...n] = t.split(' ');
  return { id, art: /** @type {'el' | 'la'} */ (art), n: n.join(' ') || id, color };
};

/** Para pintar. @type {Cosa[]} */
export const PINTABLES = ['pelota la', 'coche el', 'globo el', 'camiseta la', 'taza la', 'mochila la', 'calcetin el calcetín', 'paraguas el', 'gorra la', 'cubo el'].map((t) => cosa(t));

// Solo cosas que todo el mundo ve de un color: ni manzanas ni flores. Tampoco la fruta naranja, que se llama como su color.
/** @type {Record<string, string[]>} */
const PROPIAS = {
  rojo: ['tomate el', 'fresa la'],
  azul: ['gota la gota de agua', 'ballena la'],
  amarillo: ['platano el plátano', 'pollito el'],
  verde: ['rana la', 'cactus el'],
  naranja: ['zanahoria la', 'calabaza la'],
  morado: ['berenjena la', 'ciruela la'],
  rosa: ['cerdo el', 'flamenco el'],
  marron: ['oso el', 'chocolate el'],
  negro: ['arana la araña', 'rueda la'],
  blanco: ['oveja la', 'muneco el muñeco de nieve'],
  gris: ['elefante el', 'raton el ratón'],
};
/** De su color. @type {Cosa[]} */
export const DE_SU_COLOR = Object.entries(PROPIAS).flatMap(([c, l]) => l.map((t) => cosa(t, c)));
export const COSAS = [...PINTABLES, ...DE_SU_COLOR];
