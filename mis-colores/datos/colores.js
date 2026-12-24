// @ts-check
// Los colores, por pasos, con sus tonos y lo que hay que saber para no ofrecer juntos dos que se confunden.

/**
 * @typedef {Object} Color
 * @property {string} id
 * @property {string} name
 * @property {string} say
 * @property {string} [f]      femenino, si cambia («roja»)
 * @property {string} tono     #rrggbb
 * @property {number} paso     1, 2, 3 o 5 (el 4 son todos los del 1 al 3)
 * @property {boolean} [oscuro]  los detalles de dentro se dibujan en claro
 */

/** @type {Color[]} */
export const COLORES = [
  { id: 'rojo', name: 'rojo', f: 'roja', tono: '#e01f1f', paso: 1 },
  { id: 'azul', name: 'azul', tono: '#1c5fd6', paso: 1 },
  { id: 'amarillo', name: 'amarillo', f: 'amarilla', tono: '#ffe01a', paso: 1 },
  { id: 'verde', name: 'verde', tono: '#22a03c', paso: 1 },
  { id: 'naranja', name: 'naranja', tono: '#ff8a00', paso: 2 },
  { id: 'morado', name: 'morado', f: 'morada', tono: '#8436b0', paso: 2 },
  { id: 'rosa', name: 'rosa', tono: '#ff94c8', paso: 2 },
  { id: 'marron', name: 'marrón', tono: '#6e4020', paso: 2, oscuro: true },
  { id: 'negro', name: 'negro', f: 'negra', tono: '#161616', paso: 3, oscuro: true },
  { id: 'blanco', name: 'blanco', f: 'blanca', tono: '#ffffff', paso: 3 },
  { id: 'gris', name: 'gris', tono: '#949494', paso: 3 },
  { id: 'azul-claro', name: 'azul claro', tono: '#8fd0ff', paso: 5 },
  { id: 'azul-oscuro', name: 'azul oscuro', tono: '#12307a', paso: 5, oscuro: true },
  { id: 'verde-claro', name: 'verde claro', tono: '#93e078', paso: 5 },
  { id: 'verde-oscuro', name: 'verde oscuro', tono: '#0f5a26', paso: 5, oscuro: true },
].map((c) => ({ ...c, say: c.name }));

/** @type {Record<string, Color>} */
export const POR_ID = Object.fromEntries(COLORES.map((c) => [c.id, c]));

/** Lo que se elige en el inicio. */
export const PASOS = [
  { id: 'p1', paso: 1, label: 'Primeros', icon: '🔴', color: 'red', hint: 'Rojo, azul, amarillo y verde' },
  { id: 'p2', paso: 2, label: 'Más colores', icon: '🐷', color: 'purple', hint: 'Naranja, morado, rosa y marrón' },
  { id: 'p3', paso: 3, label: 'Negro y blanco', icon: '🐘', color: 'navy', hint: 'Negro, blanco y gris' },
  { id: 'p4', paso: 4, label: 'Todos', icon: '🌈', color: 'amber', hint: 'Los once colores' },
  { id: 'p5', paso: 5, label: 'Claro y oscuro', icon: '🌗', color: 'blue', hint: 'Azul y verde, claros y oscuros' },
];
/** ¿Se pregunta en ese paso? @param {number} paso @param {Color} c */
export const esDelPaso = (paso, c) => (paso === 4 ? c.paso <= 3 : c.paso === paso);

/** @param {string} t */
const pares = (t) => t.split(' ').map((p) => p.split('+'));
/** Se parecen a la vista: solo salen juntos en el Reto. */
export const PARECIDOS = pares('azul+morado rojo+naranja naranja+amarillo naranja+marron rosa+morado rosa+rojo marron+negro');
/** Casi iguales con daltonismo (simulado, protan y deutan): con el ajuste «Evitar colores que se confunden» no salen juntos. */
export const DALTONICOS = pares('rojo+verde naranja+verde azul+morado rojo+marron rosa+gris verde+gris rojo+gris naranja+gris naranja+amarillo');
/** @param {string[][]} lista @param {string} a @param {string} b */
export const estan = (lista, a, b) => lista.some((p) => p.includes(a) && p.includes(b));

/** Qué sale al juntar dos. Es una tabla fija: calculado saldrían tonos sucios. */
export const MEZCLAS = [
  { a: 'amarillo', b: 'azul', sale: 'verde', desde: 1 },
  { a: 'rojo', b: 'amarillo', sale: 'naranja', desde: 1 },
  { a: 'rojo', b: 'azul', sale: 'morado', desde: 1 },
  { a: 'rojo', b: 'blanco', sale: 'rosa', desde: 2 },
  { a: 'negro', b: 'blanco', sale: 'gris', desde: 3 },
  { a: 'azul', b: 'blanco', sale: 'azul-claro', desde: 5 },
  { a: 'azul', b: 'negro', sale: 'azul-oscuro', desde: 5 },
  { a: 'verde', b: 'blanco', sale: 'verde-claro', desde: 5 },
  { a: 'verde', b: 'negro', sale: 'verde-oscuro', desde: 5 },
];
/** Lo que sale de dos colores, si está en la tabla. @param {string} a @param {string} b */
export const mezclar = (a, b) => MEZCLAS.find((m) => (m.a === a && m.b === b) || (m.a === b && m.b === a))?.sale;
/** Las mezclas de un paso. @param {number} paso */
export const mezclasDe = (paso) => MEZCLAS.filter((m) => (paso === 5 ? m.desde === 5 : m.desde <= paso));
