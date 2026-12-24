// @ts-check
// «Qué pasa»: la flecha naranja dice hacia dónde se mueve.
import { T, FONDO, CUARTO } from '../../componentes/escena.js';
import { def, cosa, en, flecha } from './piezas.js';

const escalera = `<path d="M40 268v-32h70v-36h70v-36h70v-36h110v140z" fill="#c9a26b" ${T}/><path d="M110 236h250M180 200h180M250 164h110" fill="none" ${T} opacity=".25"/>`;
const cuesta = `<path d="M0 262h70L330 116h70v184H0z" fill="#8fcf7e" ${T}/>`;
/** El que baja mira hacia abajo. @param {string} x @param {number} s */
const enEscalera = (x, s) => (/** @type {string} */ c) => FONDO + escalera + cosa(x, 212, 163, s, c === 'bajar') + (c === 'subir' ? flecha(92, 84, -30, 1.5) : flecha(92, 90, 150, 1.5));
const enCuesta = (/** @type {string} */ c) => `${FONDO}${cuesta}<g transform="rotate(-29.3 200 189)">${cosa('coche', 200, 191, 130, c === 'bajar')}</g>${c === 'subir' ? flecha(110, 100, -30, 1.5) : flecha(110, 100, 150, 1.5)}`;

const casa = `<path d="M24 120h190v140H24z" fill="#f6e3b4" ${T}/><path d="M6 124 119 30l113 94z" fill="#d9604c" ${T}/><path d="M112 150h84v110h-84z" fill="#4b3a2c" ${T}/><path d="M44 148h40v40H44z" fill="#bfe3f5" ${T}/>`;
const garaje = `<path d="M20 86h210v174H20z" fill="#cfd6dc" ${T}/><path d="M8 66h234v24H8z" fill="#7d8c99" ${T}/><path d="M50 118h166v142H50z" fill="#3c4148" ${T}/><path d="M50 118h166v18H50z" fill="#e9edf0" ${T}/>`;
const cueva = `<path d="M10 262c-10-120 40-190 120-190s116 80 106 190z" fill="#a3a9af" ${T}/><path d="M98 262c-6-70 16-106 58-106s60 40 56 106z" fill="#3a3530" ${T}/><path d="M46 150l24-12M176 108l20 10" ${T} opacity=".35"/>`;
/** @param {string} sitio @param {string} x @param {number} s */
const entrada = (sitio, x, s) => (/** @type {string} */ c) => FONDO + sitio + cosa(x, 236, 266, s, c === 'entrar') + (c === 'entrar' ? flecha(326, 130, 180, 1.4) : flecha(326, 130, 0, 1.4));

/** Rayas y polvo detrás del que va rápido; huellas despacio y un caracol al lado del que va lento. @param {string} x @param {number} s */
const carrera = (x, s) => (/** @type {string} */ c) => `${FONDO}<path d="M0 226h400v52H0z" fill="#a9afb5" ${T}/>${c === 'rapido'
  ? `${cosa(x, 268, 262, s)}${[[14, 150, 116], [36, 178, 92], [8, 206, 118], [30, 234, 90]].map(([a, b, l]) => `<path d="M${a} ${b}h${l}" stroke="#e8622c" stroke-width="8" stroke-linecap="round"/>`).join('')}<path d="M118 262c-22 0-26-20-10-26 0-16 24-18 28-4 16-2 18 26 0 30z" fill="#fff" ${T}/>`
  : `${cosa(x, 150, 262, s)}<g transform="translate(300 262)"><path d="M-44 0h80c14 0 16-34 6-40-10-4-14 6-14 14-2 10-10 12-18 12h-54z" fill="#f1d9ae" ${T}/><path d="M42-40l-6-18M50-36l8-16" ${T}/><circle cx="-8" cy="-32" r="27" fill="#d98a4b" ${T}/><path d="M-8-32c0-8 12-6 12 2 0 12-20 12-22-2-2-16 22-22 30-8" fill="none" ${T}/></g>`}`;

const ONDAS = `<path d="M296 96c18 18 18 50 0 68M322 74c30 30 30 82 0 112M348 52c42 44 42 112 0 156" fill="none" stroke="#e8622c" stroke-width="9" stroke-linecap="round"/>`;
const CALLADO = `<g transform="translate(332 78)"><circle r="42" fill="#fff" ${T}/><path d="M-22-9h12L4-22v44L-10 9h-12z" fill="#7d8c99" ${T}/><path d="M12-9l16 18M28-9 12 9" stroke="#d92b2b" stroke-width="6" stroke-linecap="round"/></g>`;
const radio = `<path d="M210 96l60-54" ${T}/><path d="M50 96h220v150H50z" fill="#d9604c" ${T}/><circle cx="115" cy="172" r="44" fill="#4b4f55" ${T}/><circle cx="115" cy="172" r="18" fill="#8b9198" ${T}/><path d="M180 120h70v30h-70z" fill="#fff7d6" ${T}/><circle cx="196" cy="194" r="14" fill="#f2c14e" ${T}/><circle cx="238" cy="194" r="14" fill="#f2c14e" ${T}/>`;
const suena = (/** @type {string} */ s, /** @type {string} */ f) => (/** @type {string} */ c) => f + s + (c === 'ruido' ? ONDAS : CALLADO);

/** @param {string} par @param {string} id @param {string} n @param {Record<string, string>} hace @param {(c: string) => string} d @param {string} [x] */
const v = (par, id, n, hace, d, x) => def(par, id, { n, cosa: x, pregunta: `¿Qué hace ${n}?`, d, frase: (c) => `${n[0].toUpperCase()}${n.slice(1)} ${hace[c]}`, que: (c) => `${n} que ${hace[c]}` });
const SUBE = { subir: 'sube la escalera', bajar: 'baja la escalera' };
const VA = { rapido: 'va rápido', lento: 'va lento' }, SUENA = { ruido: 'hace ruido', silencio: 'está en silencio' };
/** @type {import('./piezas.js').Variante[]} */
export default [
  v('subir', 'escalera-perro', 'el perro', SUBE, enEscalera('perro', 104), 'perro'), v('subir', 'escalera-gato', 'el gato', SUBE, enEscalera('gato', 104), 'gato'),
  v('subir', 'cuesta-coche', 'el coche', { subir: 'sube la cuesta', bajar: 'baja la cuesta' }, enCuesta, 'coche'),
  v('entrar', 'entrada-perro', 'el perro', { entrar: 'entra en la casa', salir: 'sale de la casa' }, entrada(casa, 'perro', 106), 'perro'),
  v('entrar', 'garaje-coche', 'el coche', { entrar: 'entra en el garaje', salir: 'sale del garaje' }, entrada(garaje, 'coche', 176), 'coche'),
  v('entrar', 'entrada-conejo', 'el conejo', { entrar: 'entra en la cueva', salir: 'sale de la cueva' }, entrada(cueva, 'conejo', 96), 'conejo'),
  v('rapido', 'carrera-coche', 'el coche', VA, carrera('coche', 190), 'coche'), v('rapido', 'carrera-perro', 'el perro', VA, carrera('perro', 138), 'perro'), v('rapido', 'carrera-conejo', 'el conejo', VA, carrera('conejo', 138), 'conejo'),
  v('ruido', 'suena-perro', 'el perro', SUENA, suena(cosa('perro', 160, 262, 210), FONDO), 'perro'), v('ruido', 'suena-pato', 'el pato', SUENA, suena(cosa('pato', 160, 264, 210), FONDO), 'pato'),
  v('ruido', 'suena-radio', 'la radio', SUENA, suena(radio, CUARTO)),
];
