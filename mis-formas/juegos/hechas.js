// @ts-check
// Las preguntas de «Escucha y toca» y «¿Qué forma es?» y las cartas de «Parejas», dibujadas para los juegos del motor.
import { pack, shuffle, forma, objeto, objetosDe, colores, delGrupo, paraEscuchar, paraNombrar, paraParejas, variada, COLOR } from '../comun.js';

/** @typedef {import('../comun.js').Forma} Forma */
/** @typedef {import('../../core/tipos.d.js').Pregunta} Pregunta */

const GIRADO = 'Está girado, pero sigue siendo un cuadrado';

/** @param {number} n @returns {Pregunta[]} */
export function preguntasEscuchar(n) {
  const nivel = pack.nivel().id;
  return paraEscuchar({ lista: delGrupo({ cuerpos: true }), nivel, n }).map(({ f, opciones }) => {
    // Con ayuda, todas del mismo color; después cada una del suyo, al azar: el color no da pistas
    const tonos = nivel === 1 ? opciones.map(() => COLOR) : colores(opciones.length);
    const conRombo = opciones.some((x) => x.id === 'rombo');
    let acierto = `Es ${f.say}`;
    return {
      e: f, decir: `Toca ${f.say}`, brilla: nivel === 1,
      opciones: opciones.map((x, i) => {
        const v = variada(x, nivel, conRombo);
        if (x === f && f.id === 'cuadrado' && v.giro === 45) acierto = `Es el cuadrado. ${GIRADO}`;
        return { id: x.id, bien: x === f, texto: x.name, decir: `Ese es ${x.say}`.replace('Ese es la', 'Esa es la'), dibujo: forma(x, { color: tonos[i], entera: true, ...v }) };
      }),
      acierto,
    };
  });
}

/** @param {number} n @returns {Pregunta[]} */
export function preguntasNombre(n) {
  const nivel = pack.nivel().id;
  return paraNombrar({ lista: delGrupo({ cuerpos: true }), nivel, n }).map(({ f, o, opciones }) => {
    const v = variada(f, Math.min(nivel, 3), false), [color] = colores(1);
    return {
      e: f, brilla: nivel === 1,
      texto: o ? '¿Qué forma tiene?' : '¿Qué forma es?',
      decir: o ? `¿Qué forma tiene ${o.say}?` : '¿Qué forma es?',
      dibujo: o ? objeto(o) : forma(f, { color, entera: true, ...v }),
      opciones: opciones.map((x) => ({ id: x.id, bien: x === f, texto: x.name, decir: x.say, icono: nivel === 1 ? forma(x, { entera: true }) : null })),
      acierto: o ? `${o.say.replace(/^./, (c) => c.toUpperCase())} tiene forma de ${f.name}` : `Es ${f.say}`,
    };
  });
}

/** @param {number} n */
export const formasParejas = (n) => paraParejas({ lista: delGrupo({ cuerpos: true }), nivel: pack.nivel().id, n });
/** El color de la primera carta de cada pareja, para que la segunda sea de otro. @type {Map<string, string>} */
const primeras = new Map();
/** @param {Forma} f */
export function primeraCarta(f) {
  const [color] = colores(1);
  primeras.set(f.id, color);
  return forma(f, { color, entera: true });
}
/** Con ayuda, la misma forma de otro color; desde «Yo solo», una cosa que la tiene. @param {Forma} f */
export function segundaCarta(f) {
  if (pack.nivel().id >= 3) return objeto(shuffle(objetosDe(f.id))[0]);
  const [a, b] = colores(2);
  return forma(f, { color: a === primeras.get(f.id) ? b : a, entera: true });
}
