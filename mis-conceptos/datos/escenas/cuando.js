// @ts-check
// «Cuándo»: el cielo dice si es de día; la fila, quién va primero; y los números 1 y 2, qué va antes.
import { T } from '../../componentes/escena.js';
import { def, cosa, en, gris, LISO, SOL, LUNA } from './piezas.js';

const ESTRELLAS = [[50, 40], [120, 76], [190, 34], [256, 82], [30, 118], [376, 130]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.6)" d="M0-18Q3-3 18 0 3 3 0 18-3 3-18 0-3-3 0-18z" fill="#ffe9a3"/>`).join('');
/** El mismo sitio con sol o con luna. @param {string} s @param {string} [noche] lo que solo se ve de noche */
const cielo = (s, noche = '') => (/** @type {string} */ c) => c === 'dia' ? `<rect width="400" height="300" fill="#bfe6fb"/><path d="M0 205h400v95H0z" fill="#a5d58c"/>${SOL}${s}`
  : `<rect width="400" height="300" fill="#1f2b52"/><path d="M0 205h400v95H0z" fill="#3b5b45"/>${ESTRELLAS}${LUNA}<g style="filter:brightness(.72)">${s}</g>${noche}`;
const casa = en(160, 262, `<path d="M-85-108h170V0H-85z" fill="#f6e3b4" ${T}/><path d="M-102-104 0-182 102-104z" fill="#d9604c" ${T}/><path d="M-22 0v-64h44V0z" fill="#8a5a2b" ${T}/><path d="M-72-84h34v34h-34zM38-84h34v34H38z" fill="#bfe3f5" ${T}/>`);
const LUCES = `<path d="M88 178h34v34H88zM198 178h34v34h-34z" fill="#ffe46b" ${T}/>`;
const arbol = (/** @type {number} */ x, /** @type {number} */ k) => en(x, 266, `<path d="M-13 0v-95h26V0z" fill="#9a6535" ${T}/><path d="M-30-78c-42 4-58-42-28-62-12-40 34-66 60-44 28-20 72 6 58 46 32 22 10 66-30 60-16 14-44 14-60 0z" fill="#4f9d4b" ${T}/>`, k);
const ciudad = [[24, 74, 150], [112, 84, 196], [210, 70, 122], [294, 84, 100]].map(([x, w, h], i) => `<path d="M${x} ${268 - h}h${w}v${h}h-${w}z" fill="${['#e79a6b', '#8fb4d9', '#e0c36a', '#c79bd1'][i]}" ${T}/>`).join('');
const VENTANAS = (/** @type {string} */ col) => [[24, 74, 150], [112, 84, 196], [210, 70, 122], [294, 84, 100]].flatMap(([x, w, h]) => Array.from({ length: Math.floor((h - 20) / 40) }, (_, f) => [0, 1].map((k) => `<path d="M${x + 14 + k * (w - 46)} ${268 - h + 16 + f * 40}h18v20h-18z" fill="${col}" stroke="#1a1a1a" stroke-width="3"/>`).join(''))).join('');

/** Tres en fila hacia la meta. @param {string} x el que se nombra @param {string[]} otros */
const fila = (x, otros) => (/** @type {string} */ c) => {
  const orden = c === 'primero' ? [otros[0], otros[1], x] : [x, otros[0], otros[1]];
  return `${LISO}<path d="M364 70v182" stroke="#1a1a1a" stroke-width="9" stroke-linecap="round"/><path d="M360 70h-66v52h66z" fill="#fff" ${T}/><path d="M294 70h22v17h-22zM338 70h22v17h-22zM316 87h22v17h-22zM294 104h22v18h-22zM338 104h22v18h-22z" fill="#1a1a1a"/><path d="M20 266h300m-14-12 16 12-16 12" fill="none" stroke="#e8622c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${
    orden.map((y, i) => { const d = cosa(y, 66 + i * 106, 246, 94); return y === x ? d : gris(d); }).join('')}`;
};

/** Arriba, el orden: 1 (antes) y 2 (después), con el que toca en color. @param {string} a @param {string} b */
const tiempo = (a, b) => (/** @type {string} */ c) => `${LISO}<path d="M130 40h132m-14-12 16 12-16 12" fill="none" ${T}/>${[['1', 104, c === 'antes'], ['2', 296, c === 'despues']].map(([n, x, si]) => `<circle cx="${x}" cy="40" r="25" fill="${si ? '#e8622c' : '#fff'}" ${T}/><text x="${x}" y="51" text-anchor="middle" font-size="32" font-weight="900" fill="${si ? '#fff' : '#999'}" font-family="Nunito, sans-serif">${n}</text>`).join('')}${c === 'antes' ? a : b}`;
const entera = cosa('manzana', 200, 262, 176);
const comida = `<g transform="translate(200 262)"><path d="M0-160c4-16 12-22 22-26" fill="none" stroke="#1a1a1a" stroke-width="8" stroke-linecap="round"/><path d="M-46-150c20-16 72-16 92 0-16 20-24 34-24 72s10 52 26 68c-22 14-74 14-96 0 16-16 26-30 26-68s-8-52-24-72z" fill="#fff3cf" ${T}/><path d="M-46-150c20-16 72-16 92 0-20 12-72 12-92 0zM-48-10c22 14 74 14 96 0-22-14-74-14-96 0z" fill="#e23b32" ${T}/><ellipse cx="-7" cy="-80" rx="5" ry="10" fill="#5b3418"/><ellipse cx="9" cy="-68" rx="5" ry="10" fill="#5b3418"/></g>`;
const caja = (/** @type {string} */ tapa) => `<path d="M112 160h176v102H112z" fill="#5aa9e6" ${T}/><path d="M186 160h28v102h-28z" fill="#f2c14e" ${T}/>${tapa}`;
const LAZO = `<path d="M200 122c-44-46-66-6-38 4 12 4 26 2 38-4 44-46 66-6 38 4-12 4-26 2-38-4z" fill="#f2c14e" ${T}/>`;
const regalo = caja(`<path d="M102 124h196v38H102z" fill="#7bbdf0" ${T}/><path d="M186 124h28v38h-28z" fill="#f2c14e" ${T}/>${LAZO}`);
const abierto = `<path d="M112 160 132 134h136l20 26z" fill="#2f6f9f" ${T}/>${cosa('osito', 200, 200, 116)}${caja('')}<g transform="translate(330 240) rotate(24)"><path d="M-54-16h108v32H-54z" fill="#7bbdf0" ${T}/><path d="M-12-16h24v32h-24z" fill="#f2c14e" ${T}/></g>`;
const maceta = `<path d="M148 192h104l-14 70h-76z" fill="#d07a45" ${T}/><path d="M138 174h124v22H138z" fill="#e08c55" ${T}/>`;
const semilla = `${maceta}<g transform="translate(200 118)"><ellipse rx="15" ry="22" fill="#8a5a2b" ${T}/><path d="M0 34v18m-9-9 9 9 9-9" fill="none" stroke="#e8622c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const flor = `<path d="M200 176v-50" stroke="#1a1a1a" stroke-width="14"/><path d="M200 176v-50" stroke="#4f9d4b" stroke-width="7"/><path d="M200 160c10-24 32-26 44-22-4 18-22 28-44 22z" fill="#4f9d4b" ${T}/>${[0, 60, 120, 180, 240, 300].map((g) => `<ellipse transform="translate(200 108) rotate(${g})" cy="-22" rx="12" ry="17" fill="#f06a9b" ${T}/>`).join('')}<circle cx="200" cy="108" r="13" fill="#ffd23f" ${T}/>${maceta}`;

const mayus = (/** @type {string} */ t) => t[0].toUpperCase() + t.slice(1);
/** @param {string} id @param {string} donde @param {(c: string) => string} d */
const dia = (id, donde, d) => def('dia', `cielo-${id}`, { n: donde, pregunta: `¿Es de día o de noche ${donde}?`, frase: (c) => `Es de ${c === 'dia' ? 'día' : 'noche'} ${donde}`, que: (c) => `donde es de ${c === 'dia' ? 'día' : 'noche'} ${donde}`, d });
/** @param {string} x @param {string} n @param {string[]} otros */
const puesto = (x, n, otros) => def('primero', `fila-${x}`, { n, cosa: x, verbo: 'es', pregunta: `¿Cómo va ${n}?`, adj: { primero: 'el primero', ultimo: 'el último' }, d: fila(x, otros) });
/** @param {string} id @param {string} n @param {string} de @param {string} a @param {string} b */
const antes = (id, n, de, a, b) => def('antes', `tiempo-${id}`, { n, pregunta: `¿Antes o después de ${de}?`, frase: (c) => `${mayus(n)}, ${c === 'antes' ? 'antes' : 'después'} de ${de}`, que: (c) => `${n}, ${c === 'antes' ? 'antes' : 'después'} de ${de}`, d: tiempo(a, b) });
/** @type {import('./piezas.js').Variante[]} */
export default [
  dia('casa', 'en la casa', cielo(casa, LUCES)), dia('campo', 'en el campo', cielo(arbol(78, 0.9) + arbol(208, 1))),
  dia('ciudad', 'en la ciudad', (c) => cielo(ciudad + (c === 'dia' ? VENTANAS('#dff2fb') : ''), VENTANAS('#ffe46b'))(c)),
  puesto('perro', 'el perro', ['gato', 'conejo']), puesto('gato', 'el gato', ['conejo', 'pato']), puesto('conejo', 'el conejo', ['pato', 'perro']),
  antes('manzana', 'la manzana', 'comerla', entera, comida), antes('regalo', 'el regalo', 'abrirlo', regalo, abierto), antes('flor', 'la maceta', 'salir la flor', semilla, flor),
];
