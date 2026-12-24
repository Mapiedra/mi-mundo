// @ts-check
// Construye: se completa un dibujo con sus piezas. «El triángulo es el tejado».
// Con ayuda, de una en una; en «Yo solo» sobra una pieza; en el Reto no se ven los huecos: hay un modelo al lado.
import { el, svg, pack, shuffle, speak, addStar, sfx, praise, settings, progressBar, roundEnd, COLOR, FORMAS, POR_ID } from '../comun.js';
import { tablero } from '../componentes/tablero.js';
import { CONSTRUCCIONES } from '../datos/construcciones.js';

/** @typedef {import('../datos/construcciones.js').Construccion} Construccion */
const DIBUJOS = 2;
/** La última que salió, para no repetirla. */
let ultima = '';
const mayus = (/** @type {string} */ t) => t.replace(/^./, (c) => c.toUpperCase());
const color = (/** @type {string} */ c) => (settings.get('colors') ? c : COLOR);

/** El dibujo entero, para el modelo y el laboratorio. @param {Construccion} c */
export function dibujoDe(c) {
  const n = svg('svg', { class: 'modelo', viewBox: '0 0 400 300', role: 'img', 'aria-label': c.say });
  n.innerHTML = `<g fill="none" stroke="#2b2b33" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${c.fondo || ''}${c.partes.map((p) => {
    const { trazo, caja: [x, y, w, h] } = POR_ID[p.f];
    return `<path d="${trazo} Z" fill="${color(p.color)}" vector-effect="non-scaling-stroke" transform="translate(${p.x} ${p.y}) rotate(${p.giro || 0}) scale(${p.k}) translate(${-x - w / 2} ${-y - h / 2})"/>`;
  }).join('')}${c.remate || ''}</g>`;
  return n;
}

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  function start() {
    const nivel = pack.nivel().id;
    const elegida = CONSTRUCCIONES.find((c) => c.id === arg);
    const cola = elegida ? [elegida] : shuffle(CONSTRUCCIONES).sort((a, b) => Number(a.id === ultima) - Number(b.id === ultima)).slice(0, DIBUJOS);
    ultima = cola[cola.length - 1].id;
    const barra = progressBar(cola.length);
    /** @type {any[]} */
    const ganadas = [];
    let i = 0;

    function play() {
      if (!scope.alive) return;
      if (i >= cola.length) return roundEnd(view, { items: [...new Set(ganadas)], onAgain: start, title: '¡Todo construido!' });
      const c = cola[i];
      const piezas = c.partes.map((p) => ({ f: POR_ID[p.f], color: color(p.color) }));
      if (nivel === 3) piezas.push({ f: shuffle(FORMAS.filter((f) => !c.partes.some((p) => p.f === f.id)))[0], color: color('#8d6e63') });
      const t = tablero(scope, {
        sitios: c.partes.map((p) => { const f = POR_ID[p.f]; return { f, x: p.x, y: p.y, w: f.caja[2] * p.k, h: f.caja[3] * p.k, giro: p.giro || 0, es: p.es, color: color(p.color) }; }),
        piezas: nivel === 1 ? piezas : shuffle(piezas),
        deUnaEnUna: nivel === 1,
        orden: `Construye ${c.say}`,
        fondo: c.fondo,
        modelo: nivel === 4 ? dibujoDe(c) : undefined,
        alEncajar: async (s, faltan) => {
          addStar(s.f.id);
          ganadas.push(s.f);
          await speak(`${mayus(s.f.say)} es ${s.es}`);
          if (faltan && nivel === 1 && scope.alive) decir();
        },
        alTerminar: async () => {
          barra.set(i + 1);
          t.rematar(c.remate);
          sfx.success();
          await speak(`${praise()} Has construido ${c.say}`);
          await scope.wait(1200);
          i++;
          play();
        },
      });
      const decir = () => { const f = t.actual(); return speak(f ? `Pon ${f.say} en su hueco` : `Construye ${c.say}. ${nivel === 4 ? 'Mira el modelo' : 'Pon cada pieza en su hueco'}`); };
      view.replaceChildren(barra.node, t.node);
      barra.set(i);
      setRepeat(decir);
      if (nivel === 1) speak(`Vamos a construir ${c.say}`).then(() => scope.alive && decir()); else decir();
    }
    play();
  }
  start();
}
