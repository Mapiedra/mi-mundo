// Cosas para contar: emojis del sistema (no se descarga nada) con su nombre en español.
// f = femenino («¿Cuántas manzanas hay?»).
import { shuffle } from '../../core/lib/dom.js';

export const THINGS = [
  { e: '🚗', one: 'coche', many: 'coches' },
  { e: '🚌', one: 'autobús', many: 'autobuses' },
  { e: '🚒', one: 'camión de bomberos', many: 'camiones de bomberos' },
  { e: '🚜', one: 'tractor', many: 'tractores' },
  { e: '🚀', one: 'cohete', many: 'cohetes' },
  { e: '✈️', one: 'avión', many: 'aviones' },
  { e: '🍎', one: 'manzana', many: 'manzanas', f: true },
  { e: '🍌', one: 'plátano', many: 'plátanos' },
  { e: '🍓', one: 'fresa', many: 'fresas', f: true },
  { e: '⭐', one: 'estrella', many: 'estrellas', f: true },
  { e: '🎈', one: 'globo', many: 'globos' },
  { e: '⚽', one: 'pelota', many: 'pelotas', f: true },
  { e: '🐶', one: 'perro', many: 'perros' },
  { e: '🐱', one: 'gato', many: 'gatos' },
  { e: '🐟', one: 'pez', many: 'peces' },
  { e: '🦆', one: 'pato', many: 'patos' },
  { e: '🐞', one: 'mariquita', many: 'mariquitas', f: true },
  { e: '🦋', one: 'mariposa', many: 'mariposas', f: true },
  { e: '🌸', one: 'flor', many: 'flores', f: true },
  { e: '🍪', one: 'galleta', many: 'galletas', f: true },
];

let last = null;
/** Una cosa al azar (distinta de la anterior). */
export function randomThing() {
  const t = shuffle(THINGS).find((x) => x !== last);
  last = t;
  return t;
}

/** «¿Cuántos coches hay?» / «¿Cuántas fresas hay?» */
export const howMany = (t) => `¿Cuánt${t.f ? 'as' : 'os'} ${t.many} hay?`;

/** «1 coche» / «5 coches» con palabras. */
export function countOf(n, t, words) {
  if (n === 1) return `${t.f ? 'una' : 'un'} ${t.one}`;
  return `${words} ${t.many}`;
}
