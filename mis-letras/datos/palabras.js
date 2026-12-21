// @ts-check
// Una palabra (o varias) para cada letra, con emojis del sistema (no se descarga nada).
// La primera es la que dice la voz con la letra: «la eme, de mano».

/** @typedef {{ e: string, w: string }} Palabra */

/** @type {Record<string, Palabra[]>} */
export const PALABRAS = {
  A: [{ e: '✈️', w: 'avión' }, { e: '🐝', w: 'abeja' }, { e: '🕷️', w: 'araña' }, { e: '🌳', w: 'árbol' }],
  B: [{ e: '🚢', w: 'barco' }, { e: '🐳', w: 'ballena' }, { e: '🚲', w: 'bicicleta' }, { e: '👢', w: 'bota' }],
  C: [{ e: '🏠', w: 'casa' }, { e: '🚗', w: 'coche' }, { e: '🐴', w: 'caballo' }, { e: '🛏️', w: 'cama' }],
  D: [{ e: '🎲', w: 'dado' }, { e: '🐬', w: 'delfín' }, { e: '🦷', w: 'diente' }, { e: '🦕', w: 'dinosaurio' }],
  E: [{ e: '🐘', w: 'elefante' }, { e: '⭐', w: 'estrella' }, { e: '🧹', w: 'escoba' }],
  F: [{ e: '🌸', w: 'flor' }, { e: '🍓', w: 'fresa' }, { e: '🔥', w: 'fuego' }],
  G: [{ e: '🐱', w: 'gato' }, { e: '🎈', w: 'globo' }, { e: '🐔', w: 'gallina' }, { e: '🎸', w: 'guitarra' }],
  H: [{ e: '🍦', w: 'helado' }, { e: '🥚', w: 'huevo' }, { e: '🐜', w: 'hormiga' }, { e: '🍃', w: 'hoja' }],
  I: [{ e: '🏝️', w: 'isla' }, { e: '🧲', w: 'imán' }, { e: '⛪', w: 'iglesia' }],
  J: [{ e: '🦒', w: 'jirafa' }, { e: '🧼', w: 'jabón' }, { e: '🏺', w: 'jarrón' }],
  K: [{ e: '🥝', w: 'kiwi' }, { e: '🐨', w: 'koala' }],
  L: [{ e: '🌙', w: 'luna' }, { e: '🦁', w: 'león' }, { e: '✏️', w: 'lápiz' }, { e: '🍋', w: 'limón' }],
  M: [{ e: '✋', w: 'mano' }, { e: '🍎', w: 'manzana' }, { e: '🐵', w: 'mono' }, { e: '🦋', w: 'mariposa' }],
  N: [{ e: '☁️', w: 'nube' }, { e: '🍊', w: 'naranja' }, { e: '👃', w: 'nariz' }],
  Ñ: [{ e: '👦', w: 'niño' }],
  O: [{ e: '🐻', w: 'oso' }, { e: '👁️', w: 'ojo' }, { e: '🐑', w: 'oveja' }, { e: '👂', w: 'oreja' }],
  P: [{ e: '⚽', w: 'pelota' }, { e: '🐶', w: 'perro' }, { e: '🦆', w: 'pato' }, { e: '🐟', w: 'pez' }],
  Q: [{ e: '🧀', w: 'queso' }],
  R: [{ e: '🐭', w: 'ratón' }, { e: '🐸', w: 'rana' }, { e: '⌚', w: 'reloj' }, { e: '🤖', w: 'robot' }],
  S: [{ e: '☀️', w: 'sol' }, { e: '🐍', w: 'serpiente' }, { e: '🍉', w: 'sandía' }, { e: '🍄', w: 'seta' }],
  T: [{ e: '🚂', w: 'tren' }, { e: '🐢', w: 'tortuga' }, { e: '🍅', w: 'tomate' }, { e: '🐯', w: 'tigre' }],
  U: [{ e: '🍇', w: 'uvas' }, { e: '🦄', w: 'unicornio' }],
  V: [{ e: '🐮', w: 'vaca' }, { e: '🌋', w: 'volcán' }, { e: '🎻', w: 'violín' }],
  W: [{ e: '🤽', w: 'waterpolo' }],
  X: [{ e: '🚕', w: 'taxi' }],
  Y: [{ e: '🪀', w: 'yoyó' }, { e: '🛥️', w: 'yate' }],
  Z: [{ e: '👞', w: 'zapato' }, { e: '🥕', w: 'zanahoria' }, { e: '🦊', w: 'zorro' }, { e: '🧃', w: 'zumo' }],
};

/** Letras cuya palabra no empieza por ellas: no salen en «¿Por qué letra empieza?». */
export const DENTRO = ['Ñ', 'X'];

/** Letras que suenan (o pueden sonar) igual al empezar una palabra: nunca se ofrecen juntas. */
const SUENAN = ['BV', 'CKQ', 'CSZ', 'GJ', 'IY', 'UW', 'BVW', 'HAEIOU'];
/** @param {string} a @param {string} b */
export const suenanIgual = (a, b) => a !== b && SUENAN.some((g) => g.includes(a) && g.includes(b)
  && (g !== 'HAEIOU' || a === 'H' || b === 'H'));
