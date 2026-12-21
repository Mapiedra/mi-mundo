// @ts-check
// Juego 4 · El tren del abecedario.  Vagones con letras seguidas (el juego está en core/juegos/tren.js).
// Con el grupo «Vocales», el tren lleva solo vocales: A E I O U.
import { shuffle, pack, celebrate, roundEnd, menosPremiados, nombreLetra, letra, pintarLetra, todas, delGrupo, grupo } from '../comun.js';
import { montarTren } from '../../core/juegos/tren.js';

/** @typedef {import('../comun.js').Letra} Letra */
const LARGO = 4;
const VOCALES = ['AEI', 'AEIO', 'EIO', 'EIOU', 'IOU'];

/** Trenes distintos que pasan por las letras del grupo. @param {number} n @returns {Letra[][]} */
function series(n) {
  const abc = todas();
  if (grupo().id === 'vocales') return shuffle(VOCALES).slice(0, n).map((s) => [...s].map((c) => /** @type {Letra} */ (abc.find((l) => l.L === c))));
  /** @type {number[]} */
  const inicios = [];
  for (const l of menosPremiados(n, delGrupo(), (x) => x.id)) {
    const tope = abc.length - LARGO;
    const posibles = [l.n, ...shuffle([l.n - 1, l.n - 2, l.n - 3])].map((s) => Math.min(Math.max(0, s), tope));
    inicios.push(posibles.find((s) => !inicios.includes(s)) ?? posibles[0]);
  }
  return inicios.map((s) => abc.slice(s, s + LARGO));
}

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, ctx) {
  montarTren(view, ctx, {
    ronda: 5,
    series,
    distractores: (l, k, serie) => pack.distractors(l, k + serie.length, todas()).filter((x) => !serie.includes(x)).slice(0, k),
    nodo: (l) => letra(l.id),
    nombre: (l) => nombreLetra(l.id),
    pintar: (nodo, l) => { pintarLetra(nodo, l.id); },
    celebrar: (l, text) => celebrate(l, { text: text || `Es la ${nombreLetra(l.id)}` }),
    fin: (items, onAgain) => roundEnd(view, { items, onAgain, title: '¡Tren completo!' }),
    textos: {
      cual: '¿Qué letra va en el vagón?', viene: '¿Qué letra viene ahora?', falta: '¿Qué letra falta en el tren?', otro: 'Busca otra',
      ese: (x) => `Esa es la ${x}`, empieza: (x) => `Ordena los vagones. Empieza por la ${x}`,
      ahora: (x) => `Ahora la ${x}`, busca: (x) => `Busca la ${x}`,
    },
  });
}
