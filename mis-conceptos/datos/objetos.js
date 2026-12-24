// @ts-check
// Las cosas que se mueven por las escenas: pictogramas de ARASAAC (assets/objetos/<id>.png).
/** @typedef {{ id: string, nombre: string, f: boolean, picto: number }} Cosa */

/** id → [artículo y nombre, número en ARASAAC] @type {Record<string, [string, number]>} */
const LISTA = {
  pelota: ['la pelota', 3241], perro: ['el perro', 2517], gato: ['el gato', 7114], coche: ['el coche', 6981],
  manzana: ['la manzana', 2462], osito: ['el osito', 4945], pato: ['el pato', 2563], conejo: ['el conejo', 2351],
  pajaro: ['el pájaro', 2490], libro: ['el libro', 2450], sombrero: ['el sombrero', 2572], mochila: ['la mochila', 2475],
};

/** @type {Record<string, Cosa>} */
export const COSAS = Object.fromEntries(Object.entries(LISTA).map(([id, [nombre, picto]]) => [id, { id, nombre, picto, f: nombre.startsWith('la ') }]));
