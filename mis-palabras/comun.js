// @ts-check
// Piezas comunes de los juegos de Mis Palabras: las del motor (core) y lo propio de las palabras
// (su dibujo o su foto, sus sílabas y cómo las dice la voz).
import { el } from '../core/lib/dom.js';
import { settings } from '../core/lib/almacen.js';
import { speak } from '../core/lib/voz.js';
import { palabra, esMay } from '../core/componentes/letras.js';

export { el, shuffle, nudge, pack, progressBar, roundEnd, fitGrid, settings, totalStars, addStar, speak, sfx, celebrate, tryAgain, nombreLetra } from '../core/juegos/comun.js';
export { starsOf } from '../core/lib/almacen.js';
export { menosPremiados } from '../core/lib/ronda.js';
export { praise } from '../core/lib/premios.js';
export { pizarra } from '../core/juegos/pizarra.js';
export { letra, palabra, figura, figuraTexto, decirLetra, sinTilde, suenanIgual, FORMAS } from '../core/componentes/letras.js';
export { TEMAS, GRUPOS, LEVELS, PALABRAS, esDelGrupo, grupo, cargar } from './datos/palabras.js';

/** @typedef {import('./datos/palabras.js').Palabra} Palabra */
/** @typedef {import('../core/juegos/comun.js').Ctx} Ctx */

/** El dibujo de una palabra: su foto o su emoji. Ocupa todo lo que le dejen. @param {Palabra} p */
export const dibujoDe = (p) => (p.foto
  ? el('span.dibujo', {}, el('img.foto', { src: p.foto, alt: p.name, draggable: false }))
  : el('span.dibujo', { role: 'img', 'aria-label': p.name }, el('span.letra-emoji', { 'aria-hidden': 'true' }, p.e)));

/** Un texto en ABC o tal cual: en minúsculas, los nombres propios guardan su inicial. @param {string} t */
export const forma = (t) => (esMay() ? t.toUpperCase() : t);

/** La palabra escrita, en la forma elegida. @param {Palabra} p @param {(i: number) => string} [clase] */
export const escrita = (p, clase) => palabra(forma(p.name), clase);

/**
 * Las sílabas con su sitio en la palabra (los espacios de «tía Ana» no son de ninguna).
 * @param {Palabra} p @returns {{ t: string, i: number, n: number }[]}
 */
export function silabasEn(p) {
  let i = 0;
  return p.silabas.map((t) => {
    while (p.name[i] === ' ') i++;
    const s = { t, i, n: t.length };
    i += t.length;
    return s;
  });
}

/** Dice una sílaba, despacio. En minúsculas, porque en mayúsculas algunas voces deletrean;
 *  y «ro» por «rro», que suena igual al empezar. @param {string} s */
export const decirSilaba = (s) => speak(s.toLowerCase().replace(/^rr/, 'r'), { rate: Math.max(0.5, settings.get('rate') * 0.8) });

/** Cómo suena una sílaba, para no ofrecer juntas dos iguales (be y ve). @param {string} s */
export const sonido = (s) => s.toLowerCase().replace(/gü/g, 'gw').replace(/[áéíóúü]/g, (c) => 'aeiouu'['áéíóúü'.indexOf(c)])
  .replace(/^rr/, 'r').replace(/ch/g, 'X').replace(/h/g, '').replace(/ll/g, 'y').replace(/v/g, 'b').replace(/qu(?=[ei])/g, 'k')
  .replace(/c(?=[ei])|z/g, 's').replace(/c/g, 'k').replace(/g(?=[ei])/g, 'j').replace(/gu(?=[ei])/g, 'g');

/**
 * Sílabas de otras palabras que no están en esta ni suenan como las suyas.
 * @param {Palabra} p @param {Palabra[]} lista @param {string} [como]  de largo parecido a esta
 */
export function otrasSilabas(p, lista, como) {
  const suenan = new Set(p.silabas.map(sonido));
  /** @type {string[]} */
  const out = [];
  for (const s of lista.filter((o) => o.paso).flatMap((o) => o.silabas)) {
    const x = sonido(s);
    if (suenan.has(x) || (como && Math.abs(s.length - como.length) > 1)) continue;
    suenan.add(x);
    out.push(s);
  }
  return out;
}
