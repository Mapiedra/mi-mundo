// @ts-check
// Qué sale en cada ronda. Sin pantalla: solo elige formas (se prueba aparte).
import { shuffle } from '../core/lib/dom.js';
import { menosPremiados } from '../core/lib/ronda.js';
import { FORMAS, POR_ID } from './datos/formas.js';

/** @typedef {import('./datos/formas.js').Forma} Forma */
/** Un hueco del tablero, con su giro. @typedef {{ f: Forma, giro: number }} Hueco */

export const TABLEROS = 4;
/** Huecos de cada tablero, por nivel. */
const HUECOS = [2, 3, 4, 5];

/** @param {Forma} a @param {Forma} b */
const seParecen = (a, b) => a.similar.includes(b.id);

/**
 * Los tableros de una ronda de «Encaja la forma»: cada uno, con huecos de formas distintas.
 * @param {{ lista: Forma[], nivel: number, n?: number }} o @returns {Hueco[][]}
 */
export function tableros({ lista, nivel, n = TABLEROS }) {
  const cuantos = HUECOS[nivel - 1];
  return menosPremiados(n, lista, (f) => f.id).map((primera) => {
    const out = [primera];
    const add = (/** @type {Forma[]} */ l) => { for (const f of shuffle(l)) if (out.length < cuantos && !out.includes(f)) out.push(f); };
    if (nivel === 1) { // muy distintas entre sí
      add(lista.filter((f) => !seParecen(primera, f)));
      add(FORMAS.filter((f) => !seParecen(primera, f)));
    } else {
      if (nivel >= 3) add(primera.similar.map((id) => POR_ID[id]).slice(0, 2));
      add(lista);
      add(FORMAS);
    }
    const conRombo = out.some((f) => f.id === 'rombo');
    return shuffle(out).map((f) => ({ f, giro: nivel === 4 ? giroDe(f, conRombo) : 0 }));
  });
}

/** Un giro al azar que no la haga parecer otra. A 45°, el cuadrado solo si no hay un rombo cerca. @param {Forma} f @param {boolean} conRombo */
export function giroDe(f, conRombo) {
  if (f.id === 'cuadrado' && !conRombo) return 45;
  const g = f.giro >= 90 ? [30, 60, 90, -30, -60].filter((x) => Math.abs(x) <= f.giro) : [f.giro, -f.giro];
  return f.giro ? shuffle(g)[0] : 0;
}
