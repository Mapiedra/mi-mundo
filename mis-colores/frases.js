// @ts-check
// Las frases, con su artículo y su concordancia. Sin pantalla: se prueba aparte.
import { POR_ID } from './datos/colores.js';

/** @typedef {import('./datos/cosas.js').Cosa} Cosa */

/** «la pelota» @param {Cosa} o */
export const laCosa = (o) => `${o.art} ${o.n}`;
/** «roja», «azul», «azul claro» @param {string} c @param {Cosa} o */
export const como = (c, o) => (o.art === 'la' && POR_ID[c].f) || POR_ID[c].name;
/** «la pelota roja» @param {Cosa} o @param {string} c */
export const conColor = (o, c) => `${laCosa(o)} ${como(c, o)}`;
/** «La pelota es roja» @param {Cosa} o @param {string} c */
export const esDe = (o, c) => `${mayus(laCosa(o))} es ${como(c, o)}`;
/** «la pelota de rojo» @param {Cosa} o @param {string} c */
export const deColor = (o, c) => `${laCosa(o)} de ${POR_ID[c].name}`;
/** «Pinta el coche de rojo y la pelota de azul» @param {{ o: Cosa, c: string }[]} l */
export const pinta = (l) => `Pinta ${l.map((x) => deColor(x.o, x.c)).join(' y ')}`;
/** «Has pintado la pelota de azul» @param {Cosa} o @param {string} c */
export const hasPintado = (o, c) => `Has pintado ${deColor(o, c)}`;
/** «¿De qué color es la pelota?» @param {Cosa} o */
export const deQueColor = (o) => `¿De qué color es ${laCosa(o)}?`;
/** @param {string} t */
export const mayus = (t) => t[0].toUpperCase() + t.slice(1);
