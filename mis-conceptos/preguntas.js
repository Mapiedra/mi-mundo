// @ts-check
// Qué se pregunta en cada ronda. Sin pantalla: solo elige escenas y frases (se prueba aparte).
// Reglas: de una en una (niveles 1 y 2, una sola pareja), una única respuesta verdadera y nunca juntos
// dos conceptos que podrían valer a la vez (`confunde`).
import { shuffle } from '../core/lib/dom.js';
import { starsOf } from '../core/lib/almacen.js';
import { POR_ID, deLaPareja } from './datos/conceptos.js';
import { VARIANTES } from './datos/escenas/todas.js';

/** @typedef {import('./datos/conceptos.js').Concepto} Concepto */
/** @typedef {import('./componentes/escena.js').Variante} Variante */
/** @typedef {import('./componentes/escena.js').Escena} Escena */

/** Estrellas que hacen falta en los dos conceptos para pasar a la pareja siguiente. */
const APRENDIDO = 3;
export const RONDA = 6;
/** Lo que suele ser verdad aunque no se nombre (casi todo está limpio, seco, cerrado…): solo se ofrece con su contrario. */
const SUELEN = new Set(['limpio', 'seco', 'nuevo', 'ordenado', 'cerrado', 'duro', 'apagado', 'igual', 'diferente', 'entero', 'mas', 'menos', 'poco', 'lento', 'silencio', 'dia', 'blando', 'rapido', 'ruido']);

/** @param {string} par */
export const variantesDe = (par) => VARIANTES.filter((v) => v.par === par);
/** Parejas con escenas de una familia, en orden. @param {string} fam */
export const parejasDe = (fam) => [...new Set(VARIANTES.map((v) => v.par))].filter((p) => POR_ID[p].fam === fam);

/**
 * La pareja que toca: la pedida (#/listen/dentro) o la primera de la familia aún por aprender.
 * @param {string[]} parejas @param {string} [pedida]
 */
export function parejaActual(parejas, pedida) {
  if (pedida && POR_ID[pedida]) return POR_ID[pedida].par;
  const peor = (/** @type {string} */ p) => Math.min(...deLaPareja(p).map((c) => starsOf(c.id)));
  return parejas.find((p) => peor(p) < APRENDIDO) || [...parejas].sort((a, b) => peor(a) - peor(b))[0];
}

/** Lista de n sacados de `lista` a vueltas, sin más de dos iguales seguidos. @template X @param {X[]} lista @param {number} n @returns {X[]} */
function vueltas(lista, n) {
  /** @type {X[]} */
  const out = [];
  while (out.length < n) out.push(...shuffle(lista));
  return out.slice(0, n);
}

/**
 * Las escenas de una ronda.
 * @param {{ fam: string, nivel: number, pedida?: string, n?: number, vale?: (par: string) => boolean }} o
 * @returns {Escena[]}
 */
export function ronda({ fam, nivel, pedida, n = RONDA, vale = () => true }) {
  const parejas = parejasDe(fam).filter(vale);
  const una = nivel <= 2 || (pedida && POR_ID[pedida] && vale(POR_ID[pedida].par));
  const conceptos = una ? deLaPareja(parejaActual(parejas, pedida && vale(POR_ID[pedida]?.par) ? pedida : undefined)) : parejas.flatMap(deLaPareja);
  // Con ayuda, toda la ronda con lo mismo: solo cambia el concepto. Después, cosas y sitios variados
  /** @type {Record<string, Variante[]>} */
  const bolsa = {};
  const otra = (/** @type {string} */ par) => {
    const l = (bolsa[par] ||= shuffle(variantesDe(par)));
    if (nivel === 1) return l[0];
    const v = /** @type {Variante} */ (l.shift());
    l.push(v);
    return v;
  };
  return vueltas(conceptos, n).map((c) => ({ v: otra(c.par), c: c.id }));
}

/** El otro de la pareja. @param {string} c */
export const otroDe = (c) => /** @type {Concepto} */ (deLaPareja(POR_ID[c].par).find((x) => x.id !== c)).id;
/** Conceptos de otras parejas de la familia que seguro que no son verdad cuando lo es `c`. @param {string} c @param {number} n @returns {string[]} */
export function otrosConceptos(c, n) {
  const sirve = (/** @type {Concepto} */ x) => !SUELEN.has(x.id) && !POR_ID[c].confunde.includes(x.id);
  return shuffle(parejasDe(POR_ID[c].fam)).filter((p) => p !== POR_ID[c].par)
    .map((p) => shuffle(deLaPareja(p)).find(sirve)?.id).filter((x) => x !== undefined).slice(0, n);
}

/** La orden de poner algo en su sitio: «Pon la pelota dentro de la caja». @param {Escena} e */
export const orden = ({ v, c }) => `Pon ${v.que(c).replace(' que está ', ' ')}`;

/** El mismo sitio con otra cosa. @param {Variante} v @returns {Variante | undefined} */
export const conOtraCosa = (v) => shuffle(variantesDe(v.par)).find((x) => x !== v && x.id.split('-')[0] === v.id.split('-')[0]);

/** Una variante de otra pareja, si puede ser con la misma cosa. @param {string} par @param {Variante} como */
function parecida(par, como) {
  const l = shuffle(variantesDe(par));
  return l.find((v) => como.cosa && v.cosa === como.cosa) || l[0];
}

/**
 * Las escenas entre las que se elige (la primera es la buena).
 * @param {Escena} e @param {number} nivel @returns {Escena[]}
 */
export function opcionesEscena(e, nivel) {
  const contra = { v: e.v, c: otroDe(e.c) };
  if (nivel <= 2) return [e, contra];
  if (nivel === 4) {
    // Reto: cambian a la vez la cosa y el concepto. El mismo sitio con otra cosa, en los dos conceptos
    const v2 = conOtraCosa(e.v) || shuffle(variantesDe(e.v.par)).find((v) => v !== e.v);
    if (v2) return [e, contra, { v: v2, c: e.c }, { v: v2, c: contra.c }];
  }
  return [e, contra, ...otrosConceptos(e.c, 1).map((c) => ({ v: parecida(POR_ID[c].par, e.v), c }))];
}

/** Los conceptos entre los que se elige la palabra (el primero es el bueno). @param {Escena} e @param {number} nivel */
export function opcionesPalabra(e, nivel) {
  const dos = [e.c, otroDe(e.c)];
  return nivel <= 2 ? dos : [...dos, ...otrosConceptos(e.c, nivel === 4 ? 2 : 1)];
}
