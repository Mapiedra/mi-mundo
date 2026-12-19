// @ts-check
// Aciertos, ánimos y fin de ronda: igual en todos los juegos.
import { addStar } from './almacen.js';
import { speak, sayItem } from './voz.js';
import { sfx } from './sonidos.js';
import { coletilla } from './perfil.js';

const PRAISE = ['¡Muy bien!', '¡Genial!', '¡Bravo!', '¡Fenomenal!', '¡Lo has conseguido!', '¡Perfecto!'];

/**
 * Acierto: sonido, premio para el elemento y frase de ánimo (a veces con el nombre del niño).
 * @param {any} item
 * @param {{ phrase?: boolean, text?: string }} [opts]
 */
export async function celebrate(item, { phrase = true, text } = {}) {
  sfx.success();
  addStar(item.id);
  let p = PRAISE[Math.floor(Math.random() * PRAISE.length)];
  // Una de cada tres veces, con su nombre: «¡Muy bien, Miguel!»
  if (Math.random() < 0.34 && coletilla()) p = p.replace(/!$/, `${coletilla()}!`);
  await (text ? speak(`${p} ${text}`) : phrase ? sayItem(item, `${p} Es`) : sayItem(item));
}

/** @param {string} [text] */
export async function tryAgain(text = 'Casi. Prueba otra vez') {
  sfx.retry();
  await speak(text, { interrupt: false });
}
