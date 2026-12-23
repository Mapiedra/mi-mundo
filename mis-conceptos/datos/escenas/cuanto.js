// @ts-check
// «Cuánto hay»: la misma cosa, llena o vacía, con muchos o pocos, entera o a la mitad.
import { T, FONDO, CUARTO } from '../../componentes/escena.js';
import { def, cosa, en, gris, LISO, plato, cajaAbierta } from './piezas.js';

const vaso = (/** @type {boolean} */ lleno) => `${LISO}${lleno ? '<path d="M137 84h126l-14 168h-98z" fill="#6cc0ee"/><ellipse cx="200" cy="84" rx="63" ry="11" fill="#a9dcf2" stroke="#1a1a1a" stroke-width="2.5"/>' : ''}<path d="M132 50h136l-18 204H150z" fill="${lleno ? 'none' : '#ffffffb0'}" ${T}/>`;
const botella = (/** @type {boolean} */ llena) => `${LISO}${llena ? '<path d="M150 132c0-20 30-24 30-46h40c0 22 30 26 30 46v122H150z" fill="#f5a13c"/>' : ''}<path d="M150 132c0-20 30-24 30-50V52h40v30c0 26 30 30 30 50v122H150z" fill="${llena ? 'none' : '#ffffffb0'}" ${T}/><path d="M176 34h48v20h-48z" fill="#d9604c" ${T}/>`;
const cesta = (/** @type {string} */ dentro) => `<ellipse cx="200" cy="140" rx="112" ry="26" fill="#8a6420" ${T}/>${dentro}<path d="M88 140c12 34 212 34 224 0l-26 104c-20 18-152 18-172 0z" fill="#e0b45c" ${T}/><path d="M98 180c36 24 168 24 204 0M108 214c36 20 148 20 184 0" fill="none" ${T} opacity=".3"/>`;

/** Muchos bien colocados o solo dos. @param {string} x @param {boolean} muchos @param {number} s */
const monton = (x, muchos, s) => LISO + (muchos ? [0, 1, 2].flatMap((f) => [0, 1, 2, 3, 4].map((k) => cosa(x, 52 + k * 74, 96 + f * 86, s))) : [0, 1].map((k) => cosa(x, 126 + k * 148, 182, s))).join('');

const arbol = (/** @type {number} */ x, /** @type {number} */ k) => en(x, 270, `<path d="M-14 0v-95h28V0z" fill="#9a6535" ${T}/><path d="M-34-78c-50 4-68-50-34-74-14-48 40-78 70-52 34-24 86 8 70 54 38 26 12 78-36 72-18 16-52 16-70 0z" fill="#4f9d4b" ${T}/>`, k);
const pajaros = (/** @type {boolean} */ si) => FONDO + arbol(200, 1.12) + (si ? [[165, 118], [232, 112], [160, 172], [238, 168]] : [[48, 280], [104, 284], [296, 284], [352, 280]]).map(([x, y]) => cosa('pajaro', x, y, 44)).join('');
const pelotas = (/** @type {boolean} */ si) => FONDO + en(200, 220, cajaAbierta(si ? [-58, -20, 20, 58].map((x, i) => cosa('pelota', x, -52 + (i % 2) * 6, 48)).join('') : '')) + (si ? '' : [40, 92, 312, 362].map((x) => cosa('pelota', x, 284, 46)).join(''));
const ositos = (/** @type {boolean} */ si) => `${CUARTO}<path d="M44 92h16v164H44zM340 122h16v134h-16z" fill="#c98d4e" ${T}/><path d="M60 142h280v44H60z" fill="#8cc79a" ${T}/>${[110, 170, 230, 290].map((x) => cosa('osito', x, si ? 141 : 288, 58)).join('')}`;

/** Redondo entero o la mitad. @param {string} dentro dibujo de radio 100 @param {boolean} entero @param {string} id */
const redondo = (dentro, entero, id) => entero ? `${LISO}${en(200, 145, dentro, 1.12)}`
  : `${LISO}<clipPath id="${id}"><path d="M-130-130H0v260h-130z"/></clipPath>${en(230, 145, `<g clip-path="url(#${id})">${dentro}</g><path d="M0-100V100" ${T}/><path d="M0-100A100 100 0 0 1 0 100" fill="none" stroke="#1a1a1a" stroke-width="2.5" stroke-dasharray="7 9" opacity=".4"/>`, 1.12)}`;
const pizza = `<circle r="100" fill="#d99a4e" ${T}/><circle r="84" fill="#f7cf5b" stroke="#c9771f" stroke-width="3"/>${[[-45, -35], [-20, 30], [-62, 18], [35, -45], [48, 20], [12, -5], [15, 58], [-15, -62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#cf4631" stroke="#1a1a1a" stroke-width="2.5"/>`).join('')}`;
const galleta = `<circle r="100" fill="#d6a05a" ${T}/>${[[-50, -40], [-18, 12], [-62, 20], [38, -48], [55, 14], [18, 52], [-28, 60], [-8, -58], [16, -12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#5b3418"/>`).join('')}`;
const sandia = `<circle r="100" fill="#3f9a48" ${T}/><circle r="86" fill="#d8efc0"/><circle r="78" fill="#ea4a54"/>${[[-45, -30], [-20, 25], [-52, 15], [38, -38], [46, 18], [12, 50], [-12, -52], [10, -8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="8" fill="#1a1a1a"/>`).join('')}`;

/** Dos grupos, y en color el que se nombra. @param {(x: number, n: number) => string} grupo */
const comparar = (grupo) => (/** @type {string} */ c) => LISO + (c === 'mas' ? grupo(105, 6) + gris(grupo(295, 2)) : gris(grupo(105, 6)) + grupo(295, 2));
const sitios = (/** @type {number} */ n) => (n === 6 ? [[-42, 0], [0, 0], [42, 0], [-22, -36], [22, -36], [0, -72]] : [[-22, 0], [22, 0]]);

const LV = { lleno: 'lleno', vacio: 'vacío' }, LVA = { lleno: 'llena', vacio: 'vacía' };
/** @param {string} id @param {string} varios @param {string} uno @param {string} donde @param {boolean} f @param {(si: boolean) => string} d */
const todos = (id, varios, uno, donde, f, d) => def('todos', `todos-${id}`, { n: varios, pregunta: `¿Cuántos ${varios} están ${donde}?`.replace('Cuántos', f ? 'Cuántas' : 'Cuántos'),
  frase: (c) => (c === 'todos' ? `${f ? 'Todas las' : 'Todos los'} ${varios} están ${donde}` : `${f ? 'Ninguna' : 'Ningún'} ${uno} está ${donde}`),
  que: (c) => (c === 'todos' ? `donde ${f ? 'todas las' : 'todos los'} ${varios} están ${donde}` : `donde ${f ? 'ninguna' : 'ningún'} ${uno} está ${donde}`), d: (c) => d(c === 'todos') });
/** @param {string} x @param {string} varios @param {boolean} f @param {number} s */
const muchos = (x, varios, f, s) => def('mucho', `cantidad-${x}`, { n: varios, cosa: x, pregunta: `¿Cuánt${f ? 'as' : 'os'} ${varios} hay?`,
  frase: (c) => `Hay ${c === 'mucho' ? 'much' : 'poc'}${f ? 'as' : 'os'} ${varios}`, que: (c) => `donde hay ${c === 'mucho' ? 'much' : 'poc'}${f ? 'as' : 'os'} ${varios}`, d: (c) => monton(x, c === 'mucho', s) });
/** @param {string} id @param {string} n @param {string} s */
const mitad = (id, n, s) => def('entero', `redondo-${id}`, { n, pregunta: `¿Cuánto queda de ${n}?`, frase: (c) => (c === 'entero' ? `${n[0].toUpperCase()}${n.slice(1)} está entera` : `Queda la mitad de ${n}`),
  que: (c) => (c === 'entero' ? `${n} que está entera` : `la mitad de ${n}`), d: (c) => redondo(s, c === 'entero', `mitad-${id}`) });
/** @param {string} id @param {string} n @param {string} varios @param {(x: number, n: number) => string} grupo */
const mas = (id, n, varios, grupo) => def('mas', `grupo-${id}`, { n, verbo: 'tiene', pregunta: `¿${n[0].toUpperCase()}${n.slice(1)} tiene más o menos ${varios}?`, adj: { mas: `más ${varios}`, menos: `menos ${varios}` }, d: comparar(grupo) });

/** @type {import('./piezas.js').Variante[]} */
export default [
  def('lleno', 'lleno-vaso', { n: 'el vaso', pregunta: '¿Cómo está el vaso?', adj: LV, d: (c) => vaso(c === 'lleno') }),
  def('lleno', 'lleno-botella', { n: 'la botella', pregunta: '¿Cómo está la botella?', adj: LVA, d: (c) => botella(c === 'lleno') }),
  def('lleno', 'lleno-cesta', { n: 'la cesta', pregunta: '¿Cómo está la cesta?', adj: LVA, d: (c) => FONDO + cesta(c === 'lleno' ? [[150, 128], [200, 122], [250, 128], [174, 96], [226, 96], [120, 152], [170, 158], [225, 158], [278, 152]].map(([x, y]) => cosa('manzana', x, y, 58)).join('') : '') }),
  muchos('manzana', 'manzanas', true, 60), muchos('pelota', 'pelotas', true, 60), muchos('pajaro', 'pájaros', false, 62),
  todos('pelotas', 'pelotas', 'pelota', 'en la caja', true, pelotas), todos('pajaros', 'pájaros', 'pájaro', 'en el árbol', false, pajaros), todos('ositos', 'ositos', 'osito', 'en la cama', false, ositos),
  mitad('pizza', 'la pizza', pizza), mitad('galleta', 'la galleta', galleta), mitad('sandia', 'la sandía', sandia),
  mas('plato', 'el plato', 'manzanas', (x, n) => en(x, 212, plato, 0.82) + sitios(n).map(([a, b]) => cosa('manzana', x + a, 222 + b, 42)).join('')),
  mas('arbol', 'el árbol', 'pájaros', (x, n) => arbol(x, 1.02) + (n === 6 ? [[-34, 0], [6, 0], [44, 0], [-34, -46], [6, -50], [44, -46]] : [[-20, -20], [30, -20]]).map(([a, b]) => cosa('pajaro', x + a, 178 + b, 34)).join('')),
  mas('caja', 'la caja', 'pelotas', (x, n) => en(x, 236, cajaAbierta(sitios(n).map(([a, b]) => cosa('pelota', a * 1.2, -52 + b * 0.95, 46)).join('')), 0.95)),
];
