// @ts-check
// «Dónde está»: sitios dibujados por capas y un objeto que cambia de sitio.
// Reglas para que no haya dudas:
// - delante y detrás, solo con sitios que nos miran (casa, sofá, tele) y nunca con una caja abierta;
// - arriba y abajo no tocan mesas (eso es encima y debajo), y se dicen sin «de»;
// - izquierda y derecha, desde donde mira el niño y con algo que no tiene cara.
import { FONDO, CUARTO, T, objeto } from '../../componentes/escena.js';
import { COSAS } from '../objetos.js';

/** @typedef {import('../../componentes/escena.js').Sitio} Sitio */
/** @typedef {import('../../componentes/escena.js').Variante} Variante */
/**
 * @typedef {Object} Lugar
 * @property {string} par
 * @property {string} [nombre]   como «la caja»; sin nombre, en arriba y abajo
 * @property {string[]} cosas    objetos que quedan bien ahí
 * @property {string} fondo
 * @property {string} [atras]    lo que queda detrás del objeto cuando está dentro
 * @property {string} [frente]   lo que lo tapa
 * @property {Record<string, Sitio>} sitios
 */

/** @param {number} x @param {number} y @param {number} s @param {0 | 1 | 2} [capa] @returns {Sitio} */
const en = (x, y, s, capa = 2) => ({ x, y, s, capa });

const casa = (x = 200, k = 1, y = 245) => `<g transform="translate(${x} ${y}) scale(${k})">
  <rect x="52" y="-178" width="22" height="50" fill="#a5493c" ${T}/><rect x="-85" y="-108" width="170" height="108" fill="#f6e3b4" ${T}/>
  <path d="M-102-104 0-192 102-104z" fill="#d9604c" ${T}/><path d="M-22 0v-68h44V0z" fill="#8a5a2b" ${T}/><circle cx="12" cy="-32" r="3.5" fill="#f2c14e"/>
  <path d="M-72-84h32v32h-32zM40-84h32v32H40z" fill="#bfe3f5" ${T}/></g>`;
const arbol = (x = 200, k = 1, y = 250) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13 0v-95h26V0z" fill="#9a6535" ${T}/>
  <path d="M-30-78c-42 4-58-42-28-62-12-40 34-66 60-44 28-20 72 6 58 46 32 22 10 66-30 60-16 14-44 14-60 0z" fill="#4f9d4b" ${T}/></g>`;
const farola = `<g transform="translate(200 252)"><path d="M-24 0h48l-8-14h-32z" fill="#5c6b78" ${T}/><path d="M-6-14v-150H6v150z" fill="#7d8c99" ${T}/>
  <path d="M-22-164h44l8-44h-60z" fill="#ffe9a3" ${T}/><path d="M-34-208h68L0-232z" fill="#5c6b78" ${T}/></g>`;
const planta = `<g transform="translate(200 254)"><path d="M0-60C-6-110-60-110-66-150c40-4 62 20 66 50 2-50 18-78 58-86 4 44-20 76-52 92 18-18 44-22 62-12-10 30-40 42-68 36z" fill="#4f9d4b" ${T}/>
  <path d="M-38-66h76L28 0h-56z" fill="#d07a45" ${T}/><path d="M-44-82h88v18h-88z" fill="#e08c55" ${T}/></g>`;
const silla = (x = 0) => `<g transform="translate(${x} 0)"><path d="M150 48h100v112H150z" fill="#e0a45c" ${T}/><path d="M168 66h64v58h-64z" fill="#f7f0e4" ${T}/></g>`;

/** @type {Record<string, Lugar>} */
export const LUGARES = {
  caja: { par: 'dentro', nombre: 'la caja', cosas: ['pelota', 'osito', 'mochila'], fondo: FONDO,
    atras: `<path d="M110 150 140 108h120l30 42z" fill="#8a6420" ${T}/>`, frente: `<path d="M110 150h180v100H110z" fill="#c99a3f" ${T}/><path d="M110 178h180" ${T} opacity=".25"/>`,
    sitios: { dentro: en(200, 200, 108, 1), fuera: en(342, 255, 82) } },
  cesta: { par: 'dentro', nombre: 'la cesta', cosas: ['manzana', 'conejo', 'pelota'], fondo: FONDO,
    atras: `<path d="M118 150C120 20 280 20 282 150" fill="none" stroke="#1a1a1a" stroke-width="18"/><path d="M118 150C120 20 280 20 282 150" fill="none" stroke="#d3a24a" stroke-width="10"/><ellipse cx="200" cy="150" rx="92" ry="22" fill="#8a6420" ${T}/>`,
    frente: `<path d="M108 150c10 30 174 30 184 0l-22 92c-16 16-124 16-140 0z" fill="#e0b45c" ${T}/><path d="M118 186c30 20 134 20 164 0M126 216c30 18 118 18 148 0M160 174l6 78M200 176v78M240 174l-6 78" fill="none" ${T} opacity=".3"/>`,
    sitios: { dentro: en(200, 196, 100, 1), fuera: en(344, 255, 80) } },
  banera: { par: 'dentro', nombre: 'la bañera', cosas: ['pato', 'pelota', 'osito'], fondo: CUARTO,
    atras: `<ellipse cx="170" cy="152" rx="138" ry="24" fill="#a9dcf2" ${T}/>`,
    frente: `<path d="M32 152c20 32 256 32 276 0-2 60-22 92-62 98H94c-40-6-60-38-62-98z" fill="#fdfdfd" ${T}/><path d="M92 250l-8 16M248 250l8 16" ${T}/>`,
    sitios: { dentro: en(170, 192, 112, 1), fuera: en(356, 268, 78) } },

  estanteria: { par: 'arriba', cosas: ['pelota', 'osito', 'libro'], fondo: CUARTO,
    atras: `<path d="M110 36h180v224H110z" fill="#f1d9ae" ${T}/><path d="M110 138h180v14H110zM110 246h180v14H110z" fill="#c98d4e" ${T}/>`,
    sitios: { arriba: en(200, 137, 84), abajo: en(200, 245, 84) } },
  arbol: { par: 'arriba', cosas: ['pajaro', 'manzana', 'gato'], fondo: FONDO, atras: arbol(180, 1.2, 262),
    sitios: { arriba: en(182, 128, 70), abajo: en(290, 272, 70) } },
  litera: { par: 'arriba', cosas: ['osito', 'perro', 'conejo'], fondo: CUARTO,
    atras: `<path d="M72 106h256v28H72zM72 222h256v28H72z" fill="#7fb2dd" ${T}/><path d="M60 60h14v212H60zM326 60h14v212h-14z" fill="#c98d4e" ${T}/><path d="M80 86h44v20H80zM80 202h44v20H80z" fill="#fff" ${T}/>`,
    sitios: { arriba: en(215, 105, 80), abajo: en(215, 221, 80) } },

  mesa: { par: 'encima', nombre: 'la mesa', cosas: ['pelota', 'manzana', 'gato'], fondo: CUARTO,
    atras: `<path d="M92 146h18v116H92zM290 146h18v116h-18z" fill="#c98d4e" ${T}/><path d="M74 128h252v20H74z" fill="#e0a45c" ${T}/>`,
    sitios: { encima: en(200, 127, 92), debajo: en(200, 262, 92) } },
  silla: { par: 'encima', nombre: 'la silla', cosas: ['mochila', 'osito', 'pelota'], fondo: CUARTO,
    atras: `${silla()}<path d="M146 176h14v90h-14zM240 176h14v90h-14z" fill="#c98d4e" ${T}/><path d="M138 158h124v20H138z" fill="#e0a45c" ${T}/>`,
    sitios: { encima: en(200, 158, 82), debajo: en(200, 266, 74) } },
  cama: { par: 'encima', nombre: 'la cama', cosas: ['perro', 'gato', 'conejo'], fondo: CUARTO,
    atras: `<path d="M52 70h16v196H52zM332 110h16v156h-16z" fill="#c98d4e" ${T}/><path d="M68 132h264v36H68z" fill="#8cc79a" ${T}/><path d="M72 110h62v24H72z" fill="#fff" ${T}/>`,
    sitios: { encima: en(225, 131, 100), debajo: en(200, 266, 92) } },

  casa: { par: 'delante', nombre: 'la casa', cosas: ['perro', 'gato', 'coche'], fondo: FONDO, atras: casa(190),
    sitios: { delante: en(190, 288, 112), detras: en(288, 226, 92, 0) } },
  sofa: { par: 'delante', nombre: 'el sofá', cosas: ['pelota', 'osito', 'perro'], fondo: CUARTO,
    atras: `<path d="M84 110c0-16 192-16 192 0v92H84z" fill="#7a9fd0" ${T}/><path d="M80 178h200v66H80z" fill="#94b6e0" ${T}/><path d="M180 178v36" ${T}/><path d="M50 152c0-18 36-18 36 0v96H50zM274 152c0-18 36-18 36 0v96h-36z" fill="#7a9fd0" ${T}/>`,
    sitios: { delante: en(180, 288, 92), detras: en(322, 226, 84, 0) } },
  tele: { par: 'delante', nombre: 'la tele', cosas: ['gato', 'conejo', 'pelota'], fondo: CUARTO,
    atras: `<path d="M150 88 116 40M220 88l34-48" ${T}/><path d="M80 88h210v150H80z" fill="#8d6b4c" ${T}/><rect x="98" y="106" width="136" height="112" rx="16" fill="#a9dcf2" ${T}/><circle cx="262" cy="128" r="9" fill="#f2c14e" ${T}/><circle cx="262" cy="160" r="9" fill="#d9604c" ${T}/><path d="M104 238v14M266 238v14" ${T}/>`,
    sitios: { delante: en(180, 288, 100), detras: en(306, 230, 92, 0) } },

  arboles: { par: 'al-lado', nombre: 'los árboles', cosas: ['perro', 'pelota', 'conejo'], fondo: FONDO, atras: arbol(78, 0.95) + arbol(246, 0.95),
    sitios: { entre: en(162, 268, 78), 'al-lado': en(342, 268, 78) } },
  casas: { par: 'al-lado', nombre: 'las casas', cosas: ['coche', 'gato', 'perro'], fondo: FONDO, atras: casa(66, 0.6) + casa(238, 0.6),
    sitios: { entre: en(152, 256, 58), 'al-lado': en(342, 256, 58) } },
  cajas: { par: 'al-lado', nombre: 'las cajas', cosas: ['pelota', 'osito', 'manzana'], fondo: CUARTO,
    atras: [24, 194].map((x) => `<path d="M${x} 168h84v84H${x}z" fill="#c99a3f" ${T}/><path d="M${x} 168l14-20h56l14 20z" fill="#dcb25a" ${T}/><path d="M${x + 34} 168h16v26h-16z" fill="#f1d9ae" ${T}/>`).join(''),
    sitios: { entre: en(151, 254, 70), 'al-lado': en(330, 254, 70) } },

  casita: { par: 'cerca', nombre: 'la casa', cosas: ['perro', 'coche', 'gato'], fondo: FONDO, atras: casa(80, 0.72),
    sitios: { cerca: en(182, 258, 62), lejos: en(362, 258, 62) } },
  arbolito: { par: 'cerca', nombre: 'el árbol', cosas: ['conejo', 'pelota', 'pajaro'], fondo: FONDO, atras: arbol(86, 1.05),
    sitios: { cerca: en(162, 260, 62), lejos: en(362, 260, 62) } },
  mesita: { par: 'cerca', nombre: 'la mesa', cosas: ['osito', 'pelota', 'mochila'], fondo: CUARTO,
    atras: `<path d="M34 176h12v86H34zM114 176h12v86h-12z" fill="#c98d4e" ${T}/><path d="M22 162h116v16H22z" fill="#e0a45c" ${T}/>`,
    sitios: { cerca: en(178, 264, 62), lejos: en(362, 264, 62) } },

  arbolSolo: { par: 'izquierda', nombre: 'el árbol', cosas: ['perro', 'pelota', 'conejo'], fondo: FONDO, atras: arbol(200, 1.1),
    sitios: { izquierda: en(74, 262, 92), derecha: en(326, 262, 92) } },
  farola: { par: 'izquierda', nombre: 'la farola', cosas: ['coche', 'gato', 'perro'], fondo: FONDO, atras: farola,
    sitios: { izquierda: en(86, 262, 104), derecha: en(314, 262, 104) } },
  planta: { par: 'izquierda', nombre: 'la planta', cosas: ['osito', 'gato', 'mochila'], fondo: CUARTO, atras: planta,
    sitios: { izquierda: en(76, 264, 92), derecha: en(324, 264, 92) } },
};

/** «el sofá» → «del sofá» @param {string} n */
const de = (n) => (n.startsWith('el ') ? `del ${n.slice(3)}` : `de ${n}`);
const mayus = (/** @type {string} */ t) => t[0].toUpperCase() + t.slice(1);

/** «dentro de la caja», «entre los árboles», «arriba» @param {string} c @param {string} [n] */
export function lugarDicho(c, n) {
  if (!n) return c;
  if (c === 'entre') return `entre ${n}`;
  if (c === 'izquierda' || c === 'derecha') return `a la ${c} ${de(n)}`;
  return `${{ detras: 'detrás', 'al-lado': 'al lado' }[c] || c} ${de(n)}`;
}

/** @type {Variante[]} */
export default Object.entries(LUGARES).flatMap(([id, l]) => l.cosas.map((cosa) => {
  const { nombre } = COSAS[cosa];
  return {
    id: `${id}-${cosa}`, par: l.par, cosa, sitios: l.sitios,
    pregunta: `¿Dónde está ${nombre}?`,
    frase: (c) => `${mayus(nombre)} está ${lugarDicho(c, l.nombre)}`,
    que: (c) => `${nombre} que está ${lugarDicho(c, l.nombre)}`,
    dibujar(c) {
      const s = c ? l.sitios[c] : null, capa = (/** @type {number} */ k) => (s && s.capa === k ? objeto(cosa, s) : '');
      // El horizonte va detrás de todo; con capa 0 el objeto queda detrás del sitio entero
      return l.fondo + capa(0) + (l.atras || '') + capa(1) + (l.frente || '') + capa(2);
    },
  };
}));
