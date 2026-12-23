// @ts-check
// Juego principal · Encaja la forma.  Un tablero con huecos, como el de madera, y sus piezas de colores.
import { shuffle, speak, addStar, sfx, praise, progressBar, roundEnd, colores, pack, delGrupo, tableros } from '../comun.js';
import { tablero } from '../componentes/tablero.js';

/** @typedef {import('../comun.js').Forma} Forma */

/** Dónde van los huecos según cuántos hay: [lado, centros]. @type {Record<number, [number, number[][]]>} */
const SITIOS = {
  2: [172, [[108, 150], [292, 150]]],
  3: [136, [[105, 82], [295, 82], [200, 218]]],
  4: [136, [[112, 80], [288, 80], [112, 220], [288, 220]]],
  5: [120, [[72, 80], [200, 80], [328, 80], [130, 218], [270, 218]]],
};

/** Lo que ocupa una forma girada, a lo ancho o a lo alto (lo mayor). @param {Forma} f @param {number} giro */
function envergadura({ caja: [, , w, h] }, giro) {
  const a = (giro * Math.PI) / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return Math.max(w * c + h * s, w * s + h * c);
}

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  function start() {
    const nivel = pack.nivel().id;
    const lista = tableros({ lista: delGrupo(), nivel });
    const barra = progressBar(lista.length);
    /** @type {Forma[]} */
    const ganadas = [];
    let i = 0;

    function play() {
      if (!scope.alive) return;
      if (i >= lista.length) return roundEnd(view, { items: ganadas, onAgain: start, title: '¡Todo encajado!' });
      const huecos = lista[i];
      const [lado, centros] = SITIOS[huecos.length];
      // Con ayuda, todas del mismo color; después, cada una del suyo. Los huecos son grises: el color no da pistas
      const tonos = nivel === 1 ? Array(huecos.length).fill(colores(1)[0]) : colores(huecos.length);
      // Giradas ocupan más: se encogen todas a la vez para que no se pisen
      const k = Math.min(lado / 140, ...huecos.filter((h) => h.giro).map((h) => lado / envergadura(h.f, h.giro)));
      const t = tablero(scope, {
        sitios: huecos.map(({ f, giro }, n) => ({ f, giro, x: centros[n][0], y: centros[n][1], w: f.caja[2] * k, h: f.caja[3] * k })),
        piezas: shuffle(huecos).map(({ f }, n) => ({ f, color: tonos[n] })),
        deUnaEnUna: nivel === 1,
        orden: nivel === 1 ? 'Pon la pieza en su hueco' : 'Pon cada pieza en su hueco',
        alEncajar: async (s, faltan) => {
          addStar(s.f.id);
          ganadas.push(s.f);
          await speak(s.giro === 45 && s.f.id === 'cuadrado' ? 'El cuadrado. Está girado, pero sigue siendo un cuadrado' : s.f.say);
          if (faltan && nivel === 1 && scope.alive) decir();
        },
        alTerminar: async () => {
          barra.set(i + 1);
          sfx.success();
          await speak(`${praise()} Todo encajado`);
          await scope.wait(700);
          i++;
          play();
        },
      });
      const decir = () => { const f = t.actual(); return speak(f ? `Pon ${f.say} en su hueco` : 'Pon cada pieza en su hueco'); };
      view.replaceChildren(barra.node, t.node);
      barra.set(i);
      setRepeat(decir);
      decir();
    }
    play();
  }
  start();
}
