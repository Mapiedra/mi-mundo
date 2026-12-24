// @ts-check
// «Cómo es»: siempre se ven los dos para poder comparar, y en color está el que se nombra.
import { T } from '../../componentes/escena.js';
import { def, dos, cosa, en, LISO, gris, cajaAbierta } from './piezas.js';

/** @param {number} x @param {number} y @param {number} l largo @param {number} g grueso @param {string} col */
const lapiz = (x, y, l, g, col) => `<path d="M${x} ${y}h${g * 0.5}v${g}h${-g * 0.5}z" fill="#f2a0b5" ${T}/><path d="M${x + g * 0.5} ${y}h${l - g * 1.5}v${g}h${-(l - g * 1.5)}z" fill="${col}" ${T}/>
  <path d="M${x + l - g} ${y}l${g} ${g / 2}-${g} ${g / 2}z" fill="#f1d9ae" ${T}/><path d="M${x + l - g * 0.35} ${y + g * 0.325}l${g * 0.35} ${g * 0.175}-${g * 0.35} ${g * 0.175}z" fill="#1a1a1a"/>`;
/** @param {number} y @param {number} n curvas */
const serpiente = (y, n) => { const d = `M40 ${y}${Array.from({ length: n }, (_, i) => `q22 ${i % 2 ? 40 : -40} 44 0`).join('')}`, x = 40 + n * 44; return `<path d="${d}" fill="none" stroke="#1a1a1a" stroke-width="28" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#5fb04f" stroke-width="20" stroke-linecap="round"/><ellipse cx="${x + 6}" cy="${y}" rx="24" ry="17" fill="#5fb04f" ${T}/><circle cx="${x + 12}" cy="${y - 6}" r="4" fill="#1a1a1a"/><path d="M${x + 30} ${y + 2}h12l6-5m-6 5 6 5" fill="none" stroke="#d92b2b" stroke-width="3.5"/>`; };
/** @param {number} y @param {number} n vagones */
const tren = (y, n) => { let s = ''; for (let i = 0; i < n; i++) s += `<path d="M${30 + i * 68} ${y - 46}h56v38h-56zM${86 + i * 68} ${y - 16}h12" fill="${['#f2c14e', '#5aa9e6', '#6fbf73'][i % 3]}" ${T}/><circle cx="${44 + i * 68}" cy="${y - 6}" r="9" fill="#555" ${T}/><circle cx="${72 + i * 68}" cy="${y - 6}" r="9" fill="#555" ${T}/>`; const x = 30 + n * 68; return `${s}<path d="M${x} ${y - 70}h34v26h16v-20h14v20h10v36h-74z" fill="#d9604c" ${T}/><path d="M${x + 8} ${y - 60}h18v16h-18z" fill="#bfe3f5" ${T}/><circle cx="${x + 18}" cy="${y - 6}" r="11" fill="#555" ${T}/><circle cx="${x + 54}" cy="${y - 6}" r="11" fill="#555" ${T}/>`; };
/** @param {number} x @param {number} w @param {number} n pisos */
const edificio = (x, w, n) => { const h = n * 42 + 14; let v = ''; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) v += `<path d="M${x + 14 + j * (w - 46)} ${262 - h + 14 + i * 42}h18v22h-18z" fill="#bfe3f5" ${T}/>`; return `<path d="M${x} ${262 - h}h${w}v${h}h-${w}z" fill="#e79a6b" ${T}/>${v}<path d="M${x + w / 2 - 9} 262v-26h18v26z" fill="#8a5a2b" ${T}/>`; };
/** @param {number} x @param {number} k ancho @param {number} h */
const arbol = (x, k, h) => `<path d="M${x - 10} 262v-${h * 0.5}h20v${h * 0.5}z" fill="#9a6535" ${T}/><ellipse cx="${x}" cy="${262 - h * 0.66}" rx="${k}" ry="${h * 0.34}" fill="#4f9d4b" ${T}/>`;
/** @param {number} x @param {number} n */
const torre = (x, n) => Array.from({ length: n }, (_, i) => `<path d="M${x} ${262 - (i + 1) * 38}h48v38h-48z" fill="${['#d9604c', '#5aa9e6', '#f2c14e', '#6fbf73', '#a77bd1', '#e79a6b'][i]}" ${T}/>`).join('');
/** Libro tumbado. @param {number} x @param {number} h */
const libro = (x, h) => `<path d="M${x} ${262 - h}h140v${h}H${x}z" fill="#fff" ${T}/><path d="M${x} ${262 - h}h140M${x} 262h140" stroke="#c0392b" stroke-width="11" stroke-linecap="round"/><path d="M${x} ${262 - h}v${h}" stroke="#c0392b" stroke-width="13" stroke-linecap="round"/>${Array.from({ length: Math.floor(h / 14) }, (_, i) => `<path d="M${x + 14} ${262 - h + 10 + i * 13}h118" stroke="#999" stroke-width="2"/>`).join('')}`;
/** Tronco de árbol. @param {number} x @param {number} w */
const tronco = (x, w) => `<path d="M${x - w / 2} 60h${w}v178l14 24h-${w + 28}l14-24z" fill="#9a6535" ${T}/><path d="M${x} 90v50M${x - w * 0.2} 160v40" fill="none" ${T} opacity=".35"/><path d="M${x - w / 2 - 34} 72c-20-40 20-66 ${w / 2 + 34}-56 ${w / 2 + 14}-10 ${w / 2 + 54} 16 ${w / 2 + 34} 56z" fill="#4f9d4b" ${T}/>`;
/** @param {number} x centro @param {number} w */
const puerta = (x, w) => `<path d="M${x - w / 2 - 8} 262V66h${w + 16}v196z" fill="#f3e2bf" ${T}/><path d="M${x - w / 2} 262V74h${w}v188z" fill="#b8703a" ${T}/><circle cx="${x + w / 2 - 11}" cy="172" r="5" fill="#f2c14e" stroke="#1a1a1a" stroke-width="2.5"/>`;
/** @param {number} x @param {number} w */
const ventana = (x, w) => `<path d="M${x - w / 2} 86h${w}v120h-${w}z" fill="#bfe3f5" ${T} stroke-width="9"/><path d="M${x} 86v120M${x - w / 2} 146h${w}" ${T}/><path d="M${x - w / 2 - 10} 206h${w + 20}v12h-${w + 20}z" fill="#f3e2bf" ${T}/>`;
/** @param {number} x @param {number} w */
const camino = (x, w) => `<path d="M${x - w * 0.36} 60h${w * 0.72}l${w * 0.14} 202h-${w}z" fill="#8f969c" ${T}/><path d="M${x} 74v26M${x} 122v32M${x} 178v38M${x} 238v18" stroke="#fff" stroke-width="5"/>`;
/** Balanza: a la izquierda lo que se nombra. @param {string} que @param {boolean} pesa */
const balanza = (que, pesa) => { const d = pesa ? 34 : -34, yi = 128 + d, yd = 128 - d; const plato = (/** @type {number} */ x, /** @type {number} */ y) => `<path d="M${x} ${y - 40}l-44 74M${x} ${y - 40}l44 74" fill="none" ${T}/><path d="M${x - 58} ${y + 34}h116c-6 22-110 22-116 0z" fill="#d6dde2" ${T}/>`;
  const pesaGris = `<path d="M286 ${yd + 33}l6-44h36l6 44z" fill="#777" ${T}/><circle cx="310" cy="${yd - 18}" r="8" fill="none" ${T}/>`;
  return `${LISO}<path d="M194 72h12v178h-12z" fill="#b0894f" ${T}/><path d="M140 250h120v14H140z" fill="#b0894f" ${T}/><path d="M90 ${yi - 40} 310 ${yd - 40}" stroke="#1a1a1a" stroke-width="13" stroke-linecap="round"/><path d="M90 ${yi - 40} 310 ${yd - 40}" stroke="#d9b36c" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="88" r="9" fill="#f2c14e" ${T}/>${plato(90, yi)}${plato(310, yd)}${gris(pesaGris)}<g transform="translate(90 ${yi + 35})">${que}</g>`; };

const G = { grande: 'grande', pequeno: 'pequeño' }, GA = { grande: 'grande', pequeno: 'pequeña' };
const LC = { largo: 'largo', corto: 'corto' }, AB = { alto: 'alto', bajo: 'bajo' }, GF = { grueso: 'grueso', fino: 'fino' };
/** @param {string} n */
const como = (n) => ({ n, verbo: 'es', pregunta: `¿Cómo es ${n}?` });
/** @param {string} id @param {string} a @param {string} b */
const iguales = (id, a, b) => def('igual', `dibujos-${id}`, { n: 'los dibujos', verbo: 'son', pregunta: '¿Cómo son los dibujos?', adj: { igual: 'iguales', diferente: 'diferentes' },
  frase: (c) => `Los dibujos son ${c === 'igual' ? 'iguales' : 'diferentes'}: ${NOMBRES[a]} y ${NOMBRES[c === 'igual' ? a : b]}`, que: (c) => `los dibujos ${c === 'igual' ? 'iguales' : 'diferentes'}`,
  d: (c) => `${LISO}<path d="M22 60h168v180H22zM210 60h168v180H210z" fill="#fff" ${T}/>${cosa(a, 106, 218, 128)}${cosa(c === 'igual' ? a : b, 294, 218, 128)}` });
/** @type {Record<string, string>} */
const NOMBRES = { pelota: 'una pelota', coche: 'un coche', gato: 'un gato', manzana: 'una manzana', pato: 'un pato', libro: 'un libro' };

/** @type {import('./piezas.js').Variante[]} */
export default [
  ...['pelota', 'coche', 'osito'].map((x) => def('grande', `tamano-${x}`, { ...como({ pelota: 'la pelota', coche: 'el coche', osito: 'el osito' }[x]), cosa: x, adj: x === 'pelota' ? GA : G, d: dos('grande', cosa(x, 130, 264, 208), cosa(x, 320, 264, 76)) })),

  def('largo', 'largo-lapiz', { ...como('el lápiz'), adj: LC, d: dos('largo', lapiz(30, 80, 340, 38, '#f2c14e'), lapiz(30, 180, 130, 38, '#f2c14e')) }),
  def('largo', 'largo-serpiente', { ...como('la serpiente'), adj: { largo: 'larga', corto: 'corta' }, d: dos('largo', serpiente(100, 6), serpiente(205, 2)) }),
  def('largo', 'largo-tren', { ...como('el tren'), adj: LC, d: dos('largo', tren(130, 4), tren(250, 1)) }),

  def('alto', 'alto-edificio', { ...como('el edificio'), adj: AB, d: dos('alto', edificio(70, 100, 5), edificio(235, 100, 1)) }),
  def('alto', 'alto-arbol', { ...como('el árbol'), adj: AB, d: dos('alto', arbol(125, 56, 235), arbol(290, 48, 92)) }),
  def('alto', 'alto-torre', { ...como('la torre'), adj: { alto: 'alta', bajo: 'baja' }, d: dos('alto', torre(105, 6), torre(250, 2)) }),

  iguales('pelota', 'pelota', 'coche'), iguales('gato', 'gato', 'manzana'), iguales('pato', 'pato', 'libro'),

  def('grueso', 'grueso-lapiz', { ...como('el lápiz'), adj: GF, d: dos('grueso', lapiz(50, 60, 300, 84, '#6fbf73'), lapiz(50, 200, 300, 18, '#6fbf73')) }),
  def('grueso', 'grueso-libro', { ...como('el libro'), adj: GF, d: dos('grueso', libro(36, 130), libro(224, 24)) }),
  def('grueso', 'grueso-tronco', { ...como('el tronco'), adj: GF, d: dos('grueso', tronco(130, 90), tronco(310, 18)) }),

  def('ancho', 'ancho-puerta', { ...como('la puerta'), adj: { ancho: 'ancha', estrecho: 'estrecha' }, d: dos('ancho', puerta(135, 180), puerta(320, 50)) }),
  def('ancho', 'ancho-ventana', { ...como('la ventana'), adj: { ancho: 'ancha', estrecho: 'estrecha' }, d: dos('ancho', ventana(135, 200), ventana(320, 48)) }),
  def('ancho', 'ancho-camino', { ...como('el camino'), adj: { ancho: 'ancho', estrecho: 'estrecho' }, d: dos('ancho', camino(130, 200), camino(320, 52)) }),

  ...[['caja', 'la caja', en(0, -14, cajaAbierta(), 0.5)], ['mochila', 'la mochila', cosa('mochila', 0, 2, 76)], ['libro', 'el libro', cosa('libro', 0, 4, 78)]].map(([x, n, s]) => def('pesado', `balanza-${x}`, {
    ...como(n), adj: x === 'libro' ? { pesado: 'pesado', ligero: 'ligero' } : { pesado: 'pesada', ligero: 'ligera' }, d: (c) => balanza(s, c === 'pesado') })),
];
