// Qué números entran en juego (bloque y nivel), sus palabras en español y sus colores.
import { settings, starsOf } from '../../core/lib/almacen.js';
import { shuffle } from '../../core/lib/dom.js';

export const BLOCKS = [
  ...Array.from({ length: 10 }, (_, i) => {
    const from = i * 10, to = i === 9 ? 100 : from + 9;
    return { id: String(from), from, to, label: `${from} al ${to}`, icon: i === 0 ? '🐣' : String(from), color: ['blue', 'green', 'amber', 'purple', 'teal', 'red', 'navy', 'blue', 'green', 'amber'][i] };
  }),
  { id: 'all', from: 0, to: 100, label: 'Del 0 al 100', icon: '💯', color: 'purple', hint: 'Todos los números' },
];

export const LEVELS = [
  { id: 1, label: 'Con ayuda', icon: '⭐', hint: 'Flechas, demostración y carril ancho' },
  { id: 2, label: 'Un poco', icon: '⭐⭐', hint: 'Menos pistas' },
  { id: 3, label: 'Yo solo', icon: '⭐⭐⭐', hint: 'Solo la silueta' },
];

export const block = () => BLOCKS.find((b) => b.id === settings.get('block')) || BLOCKS[0];
export const level = () => LEVELS.find((l) => l.id === settings.get('level')) || LEVELS[0];

/** Números del bloque elegido. */
export function pool(b = block()) {
  const out = [];
  for (let n = b.from; n <= b.to; n++) out.push(n);
  return out;
}

// ---------- Palabras ----------
const UNITS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };

const HUNDREDS = { 2: 'doscientos', 3: 'trescientos', 4: 'cuatrocientos', 5: 'quinientos', 6: 'seiscientos', 7: 'setecientos', 8: 'ochocientos', 9: 'novecientos' };

function below100(n) {
  if (n < 30) return UNITS[n];
  const t = Math.floor(n / 10), u = n % 10;
  return u ? `${TENS[t]} y ${UNITS[u]}` : TENS[t];
}

/** 37 → «treinta y siete», 137 → «ciento treinta y siete», 2500 → «dos mil quinientos». Del 0 al 9999. */
export function numWords(n) {
  if (n < 100) return below100(n);
  const th = Math.floor(n / 1000), h = Math.floor((n % 1000) / 100), rest = n % 100;
  const parts = [];
  if (th) parts.push(th === 1 ? 'mil' : `${below100(th)} mil`);
  if (h) parts.push(h === 1 ? (rest ? 'ciento' : 'cien') : HUNDREDS[h]);
  if (rest) parts.push(below100(rest));
  return parts.join(' ');
}

// ---------- Colores: cada número toma el color de su cifra de las unidades ----------
const DIGIT_COLORS = ['#e76f51', '#e39a2d', '#c9a227', '#6fa83a', '#2a9d8f', '#3d85c6', '#7e6bd6', '#c45ea5', '#d6534f', '#8d6e63'];
const PRIMARY = '#6a4fa3';

export function digitColor(n) {
  return settings.get('colors') ? DIGIT_COLORS[n % 10] : PRIMARY;
}

/** Versión clarita de un color (para fondos). */
export function soft(hex, k = 0.82) {
  const v = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(c + (255 - c) * k);
  const r = mix(v >> 16), g = mix((v >> 8) & 255), b = mix(v & 255);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Aplica --c y --c-soft a un nodo para pintarlo con el color del número. */
export function paint(node, n) {
  const c = digitColor(n);
  node.style.setProperty('--c', c);
  node.style.setProperty('--c-soft', soft(c));
  return node;
}

// ---------- Elegir números ----------
let lastPicked = null;
/** Números para una ronda: primero los que tienen menos estrellas, sin repetir el último. */
export function pickRound(count, list = pool()) {
  let ranked = shuffle(list).sort((a, b) => starsOf(a) - starsOf(b));
  if (ranked[0] === lastPicked && ranked.length > 1) ranked.push(ranked.shift());
  let out = ranked.slice(0, count);
  while (out.length < count) out = out.concat(shuffle(list)).slice(0, count);
  out = shuffle(out);
  if (out[0] === lastPicked && out.length > 1) out.push(out.shift());
  lastPicked = out[out.length - 1];
  return out;
}

/** Números que se confunden con n: vecinos, cifras al revés, 6↔9, misma decena. */
function confusable(n) {
  const c = [n + 1, n - 1, n + 2, n - 2, n + 10, n - 10];
  if (n >= 10 && n < 100) {
    const t = Math.floor(n / 10), u = n % 10;
    if (u) c.unshift(u * 10 + t);
    const swap = (d) => (d === 6 ? 9 : d === 9 ? 6 : d);
    c.push(swap(t) * 10 + swap(u));
    for (let k = 0; k < 10; k++) c.push(t * 10 + k);
  } else if (n === 6) c.unshift(9); else if (n === 9) c.unshift(6);
  return c.filter((x) => x >= 0 && x <= 100 && x !== n);
}

/** Opciones incorrectas para n. En nivel 1, al azar del bloque; después, las que se parecen. */
export function distractors(n, k, list = pool()) {
  const out = [];
  const add = (cands) => {
    for (const c of cands) {
      if (out.length >= k) return;
      if (c !== n && !out.includes(c)) out.push(c);
    }
  };
  if (level().id >= 2) add(shuffle(confusable(n)).filter((x) => level().id >= 3 || list.includes(x)));
  add(shuffle(list));
  add(shuffle(pool(BLOCKS[BLOCKS.length - 1])));
  return out;
}
