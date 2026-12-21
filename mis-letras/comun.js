// @ts-check
// Piezas comunes de los juegos de Mis Letras: las del motor (core), con las letras y palabras
// dibujadas (core/componentes/letras.js), y los datos propios.
export { el, shuffle, nudge, pack, progressBar, roundEnd, fitGrid, settings, totalStars, addStar, speak, sfx, celebrate, tryAgain, nombreLetra } from '../core/juegos/comun.js';
export { starsOf } from '../core/lib/almacen.js';
export { menosPremiados } from '../core/lib/ronda.js';
export { praise } from '../core/lib/premios.js';
export { pizarra } from '../core/juegos/pizarra.js';
export { ABECEDARIO, letra, palabra, pintarLetra, esMayuscula, enForma, decirLetra, suenanIgual, nombreParaEscribir } from '../core/componentes/letras.js';
export { PALABRAS, DENTRO } from './datos/palabras.js';
export * from './datos/alfabeto.js';

/** @typedef {import('./datos/alfabeto.js').Letra} Letra */
/** @typedef {import('../core/juegos/comun.js').Ctx} Ctx */
