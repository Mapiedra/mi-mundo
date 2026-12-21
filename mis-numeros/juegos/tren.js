// Juego 5 · El tren de los números.  Vagones con números seguidos (el juego está en core/juegos/tren.js).
import { pickRound, distractors, numWords, paint, celebrate, roundEnd, numeral } from '../comun.js';
import { montarTren } from '../../core/juegos/tren.js';

const LARGO = 4;

export function mount(view, ctx) {
  montarTren(view, ctx, {
    ronda: 5,
    series: (n) => pickRound(n).map((x) => Math.min(x, 100 - (LARGO - 1))).map((s) => Array.from({ length: LARGO }, (_, k) => s + k)),
    distractores: (x, k, serie) => distractors(x, k + LARGO).filter((y) => !serie.includes(y)).slice(0, k),
    nodo: (x) => numeral(x),
    nombre: numWords,
    pintar: paint,
    celebrar: (x, text) => celebrate(x, { text }),
    fin: (items, onAgain) => roundEnd(view, { items, onAgain, title: '¡Tren completo!' }),
    textos: {
      cual: '¿Qué número va en el vagón?', viene: '¿Qué número viene ahora?', falta: '¿Qué número falta en el tren?',
      ese: (x) => `Ese es el ${x}`, empieza: (x) => `Ordena los vagones. Empieza por el ${x}`,
      ahora: (x) => `Ahora el ${x}`, busca: (x) => `Busca el ${x}`,
    },
  });
}
