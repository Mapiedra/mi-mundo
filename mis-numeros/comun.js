// @ts-nocheck
// Piezas comunes de los juegos de Mis Números: las del motor (core) y lo propio de los números
// (cifras con color, decir números con palabras, contar en voz alta, fin de ronda con números).
import { addStar, settings } from '../core/lib/almacen.js';
import { speak } from '../core/lib/voz.js';
import { sfx } from '../core/lib/sonidos.js';
import { coletilla } from '../core/lib/perfil.js';
import { el } from '../core/lib/dom.js';
import { numWords, paint } from './datos/numeros.js';

export { el, shuffle, sample, nudge } from '../core/lib/dom.js';
export { createScope } from '../core/lib/ronda.js';
export { onResize, bestGrid, fitGrid } from '../core/lib/ajuste.js';
export { settings, addStar, totalStars, starsOf } from '../core/lib/almacen.js';
export { speak, stopSpeaking } from '../core/lib/voz.js';
export { sfx } from '../core/lib/sonidos.js';
export { tryAgain } from '../core/lib/premios.js';
export { progressBar } from '../core/juegos/comun.js';
export * from './datos/numeros.js';

/** Nodo SVG: svg('circle', { cx: 1, r: 2 }) */
export function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  for (const c of children.flat()) if (c != null) node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return node;
}

/** Cifra grande con el color del número. */
export function numeral(n, cls = 'numeral') {
  return paint(el(`span.${cls}`, { 'aria-label': numWords(n) }, String(n)), n);
}

// ---------- Voz con números ----------
/** Dice un número con palabras (así todas las voces lo pronuncian bien). */
export function sayNumber(n, prefix = '', opts) {
  return speak(prefix ? `${prefix} ${numWords(n)}` : numWords(n), opts);
}

/** Cuenta en voz alta de 1 a n, despacito. */
export async function countAloud(n, scope, onStep) {
  for (let k = 1; k <= n; k++) {
    if (scope && !scope.alive) return;
    onStep?.(k);
    await speak(numWords(k), { rate: Math.min(1, settings.get('rate') + 0.1) });
  }
}

// ---------- Aciertos y fin de ronda ----------
const PRAISE = ['¡Muy bien!', '¡Genial!', '¡Bravo!', '¡Fenomenal!', '¡Lo has conseguido!', '¡Perfecto!'];
/** Frase de ánimo; una de cada tres veces, con el nombre del niño («¡Muy bien, Miguel!»). */
export function praise() {
  const p = PRAISE[Math.floor(Math.random() * PRAISE.length)];
  return Math.random() < 0.34 && coletilla() ? p.replace(/!$/, `${coletilla()}!`) : p;
}

/** Acierto: sonido, estrella para el número y frase de ánimo. */
export async function celebrate(n, { phrase = true, text } = {}) {
  sfx.success();
  if (n != null) addStar(n);
  const p = praise();
  if (text) return speak(`${p} ${text}`);
  return phrase ? sayNumber(n, `${p} Es el`) : sayNumber(n);
}

/** Pantalla de fin de ronda, igual en todos los juegos (con los números ganados). */
export function roundEnd(view, { items = [], onAgain, title = '¡Ronda terminada!' }) {
  sfx.fanfare();
  const uniq = [...new Set(items)];
  const ganadas = `Has ganado ${items.length} ${items.length === 1 ? 'estrella' : 'estrellas'}`;
  view.replaceChildren(el('section.round-end', {},
    el('div.trophy', { 'aria-hidden': 'true' }, '🏆'),
    el('h2', {}, title),
    el('p.muted', {}, ganadas),
    el('div.mini-nums', {}, uniq.map((n) => el('button.mini-num', { type: 'button', onclick: () => sayNumber(n), 'aria-label': numWords(n) }, numeral(n)))),
    el('div.end-actions', {},
      el('button.btn.btn-primary', { type: 'button', onclick: onAgain }, '🔁 Otra vez'),
      el('a.btn', { href: '#/' }, '🏠 Casa')),
  ));
  speak(`${title} ${ganadas}`);
}
