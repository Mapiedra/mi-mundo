// @ts-check
// Qué sale en cada ronda. Sin pantalla: solo elige formas (se prueba aparte).
import { shuffle } from '../core/lib/dom.js';
import { menosPremiados } from '../core/lib/ronda.js';
import { FORMAS, CUERPOS, POR_ID, VARIANTES, casiIguales } from './datos/formas.js';
import { OBJETOS, objetosDe } from './datos/objetos.js';

/** @typedef {import('./datos/formas.js').Forma} Forma */
/** @typedef {import('./datos/objetos.js').Objeto} Objeto */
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
    const add = (/** @type {Forma[]} */ l) => { for (const f of shuffle(l)) if (out.length < cuantos && !out.includes(f) && !out.some((x) => casiIguales(x, f, nivel))) out.push(f); };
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

/** ¿Es `otra` un caso de `f`? Un cuadrado también es un rectángulo. @param {Forma} f @param {Forma} otra */
const esUna = (f, otra) => f.id === otra.id || f.tambien.includes(otra.id);

/** Opciones de cada pregunta, por nivel. */
const OPCIONES = [2, 3, 3, 4];

/**
 * Formas que acompañan a la buena, de la más conveniente a la menos: en el nivel 1 no se parecen; desde el 3, sí.
 * Planas y cuerpos nunca se mezclan: una pelota es una esfera, pero vista en un papel parece un círculo.
 * @param {Forma} f @param {{ lista: Forma[], nivel: number, vale: (otra: Forma) => boolean }} o
 */
function otras(f, { lista, nivel, vale }) {
  const todas = [...shuffle(lista), ...shuffle(f.cuerpo ? CUERPOS : FORMAS)].filter((x, i, l) => l.indexOf(x) === i && x !== f && !casiIguales(f, x, nivel) && vale(x));
  const peso = (/** @type {Forma} */ x) => (nivel === 1 ? Number(seParecen(f, x)) : nivel >= 3 ? Number(!seParecen(f, x)) : 0);
  return todas.sort((a, b) => peso(a) - peso(b));
}

/** Cómo se dibuja una opción: desde el nivel 3 cambian el tamaño, el giro y el dibujo. @param {Forma} f @param {number} nivel @param {boolean} conRombo */
export function variada(f, nivel, conRombo) {
  if (nivel < 3) return { giro: 0, escala: 1 };
  const [v] = shuffle([null, ...(VARIANTES[f.id] || [])]);
  const giro = nivel === 4 ? giroDe(f, conRombo) : shuffle([0, 0, 1, -1])[0] * (f.giro === 180 ? 180 : Math.min(15, f.giro));
  // Girada ocupa más: se encoge para no salirse de su casilla
  return { giro: giro === -180 ? 180 : giro, escala: (Math.abs(giro) % 90 ? 0.8 : 1) * shuffle([0.75, 0.88, 1])[0], ...(v ? { trazo: v.trazo } : {}) };
}

/**
 * «Toca el triángulo»: la forma que se pide y las que la acompañan, ya barajadas. Ninguna otra lo es también.
 * @param {{ lista: Forma[], nivel: number, n: number }} o @returns {{ f: Forma, opciones: Forma[] }[]}
 */
export const paraEscuchar = ({ lista, nivel, n }) => menosPremiados(n, lista, (f) => f.id).map((f) => ({
  f, opciones: shuffle([f, ...otras(f, { lista, nivel, vale: (x) => !esUna(f, x) }).slice(0, OPCIONES[nivel - 1] - 1)]),
}));

/**
 * «¿Qué forma es?»: lo que se ve (en el Reto, una cosa) y los nombres entre los que se elige. Solo uno es verdad.
 * @param {{ lista: Forma[], nivel: number, n: number }} o @returns {{ f: Forma, o?: Objeto, opciones: Forma[] }[]}
 */
export const paraNombrar = ({ lista, nivel, n }) => menosPremiados(n, lista, (f) => f.id).map((f) => {
  // Hay pocos cuerpos: la cosa no puede llevar otro encima (el gorro y su pompón)
  const o = nivel === 4 ? shuffle(objetosDe(f.id).filter((x) => !f.cuerpo || !x.dentro.length))[0] : undefined;
  return { f, o, opciones: shuffle([f, ...otras(f, { lista, nivel, vale: (x) => !esUna(x, f) && !o?.dentro.includes(x.id) }).slice(0, OPCIONES[nivel - 1] - 1)]) };
});

/**
 * Las formas de «Parejas»: del grupo, sin dos casi iguales; si no llegan, se completan con otras.
 * @param {{ lista: Forma[], nivel: number, n: number }} o @returns {Forma[]}
 */
export function paraParejas({ lista, nivel, n }) {
  /** @type {Forma[]} */
  const out = [];
  for (const f of [...menosPremiados(lista.length, lista, (x) => x.id), ...shuffle(lista[0].cuerpo ? CUERPOS : FORMAS)]) {
    if (out.length < n && !out.includes(f) && !out.some((x) => casiIguales(x, f, nivel))) out.push(f);
  }
  return out;
}

/** Cosas de cada pregunta de «Busca la forma», por nivel. */
const COSAS = [2, 3, 3, 6];
/**
 * «Busca algo con forma de círculo»: las cosas, ya barajadas (en el Reto, dos son buenas).
 * @param {{ lista: Forma[], nivel: number, n: number }} o @returns {{ f: Forma, cosas: Objeto[] }[]}
 */
export const paraBuscar = ({ lista, nivel, n }) => menosPremiados(n, lista, (f) => f.id).map((f) => {
  const buenas = shuffle(objetosDe(f.id)).slice(0, nivel === 4 ? 2 : 1);
  const malas = otras(f, { lista, nivel, vale: (x) => !esUna(f, x) })
    .map((x) => shuffle(OBJETOS.filter((o) => o.forma === x.id && !o.dentro.includes(f.id))));
  // Primero una de cada forma; si hay pocas formas (cuerpos), también las segundas
  const enOrden = [0, 1].flatMap((k) => malas.flatMap((l) => l.slice(k, k + 1)));
  return { f, cosas: shuffle([...buenas, ...enOrden.slice(0, COSAS[nivel - 1] - buenas.length)]) };
});
