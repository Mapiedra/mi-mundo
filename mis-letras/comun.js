// @ts-check
// Piezas comunes de los juegos de Mis Letras: las del motor (core) y lo propio de las letras
// (dibujarlas en botones y palabras, y dibujar una palabra entera).
import { svg } from '../core/lib/dom.js';
import { dibujo } from '../core/componentes/trazo.js';
import { pintar } from '../core/lib/color.js';
import { GLIFOS } from './datos/letras.js';
import { figura, colorDe, sinTilde, esMay } from './datos/alfabeto.js';

export { el, shuffle, nudge, pack, progressBar, roundEnd, fitGrid, settings, totalStars, addStar, speak, sfx, celebrate, tryAgain, nombreLetra } from '../core/juegos/comun.js';
export { starsOf } from '../core/lib/almacen.js';
export { menosPremiados } from '../core/lib/ronda.js';
export { praise } from '../core/lib/premios.js';
export { pizarra } from '../core/juegos/pizarra.js';
export { ABECEDARIO } from './datos/letras.js';
export { PALABRAS, DENTRO, suenanIgual } from './datos/palabras.js';
export * from './datos/alfabeto.js';

/** @typedef {import('./datos/alfabeto.js').Letra} Letra */
/** @typedef {import('../core/juegos/comun.js').Ctx} Ctx */

/** Una letra dibujada con sus trazos, para botones, vagones y títulos. @param {string} c */
export function letra(c) {
  const f = figura(c, { pauta: false });
  const n = dibujo(f);
  n.style.setProperty('--base', String((f.y0 || 0) + f.alto - 130)); // lo que queda por debajo de la línea, para alinearla con el texto
  return n;
}

/** Pone a un nodo el color de una letra. @template {HTMLElement | SVGElement} T @param {T} node @param {string} c */
export const pintarLetra = (node, c) => pintar(node, colorDe(c));

/** ¿Es mayúscula? @param {string} c */
export const esMayuscula = (c) => c !== c.toLowerCase();

/** Una palabra en la forma elegida (ABC o abc). @param {string} w */
export const enForma = (w) => (esMay() ? w.toUpperCase() : w.toLowerCase());

const HUECO = 36;
/**
 * Una palabra entera dibujada con los mismos trazos.
 * @param {string} texto
 * @param {(i: number) => string} [clase]  clase de cada letra (p. ej. «hecha», «ahora»)
 */
export function palabra(texto, clase = () => '') {
  let x = 0;
  const letras = [...texto].map((c, i) => {
    if (c === ' ') { x += HUECO; return null; }
    const g = GLIFOS[c];
    const grupo = svg('g', { class: clase(i), transform: `translate(${x},0)`, style: `--c:${colorDe(c)};--grosor:${esMayuscula(c) ? 17 : 15}` }, g.strokes.map((d) => svg('path', { d })));
    x += g.ancho;
    return { grupo, y0: g.y0 || 0, y1: (g.y0 || 0) + (g.alto || 140) };
  }).filter((l) => l != null);
  const y0 = Math.min(...letras.map((l) => l.y0)), y1 = Math.max(...letras.map((l) => l.y1));
  return svg('svg', { class: 'glifo palabra', viewBox: `0 ${y0} ${x} ${y1 - y0}`, role: 'img', 'aria-label': texto }, letras.map((l) => l.grupo));
}

/** El nombre del niño, solo con caracteres que se saben dibujar («Zoë» → «Zoe»).
 *  En mayúsculas va todo en grande; en minúsculas se respeta la inicial de cada palabra. @param {string} nombre */
export function nombreParaEscribir(nombre) {
  const limpio = [...nombre.normalize('NFC')].map((c) => (GLIFOS[c] ? c : /[\s-]/.test(c) ? ' ' : GLIFOS[sinTilde(c)] ? sinTilde(c) : ''))
    .join('').replace(/ +/g, ' ').trim();
  if (esMay()) return limpio.toUpperCase();
  return limpio.split(' ').map((p, i) => (i === 0 || esMayuscula(p[0]) ? p[0]?.toUpperCase() ?? '' : p[0]) + p.slice(1).toLowerCase()).join(' ');
}
