// @ts-check
// «Cómo está»: la misma cosa en sus dos estados.
import { T, FONDO, CUARTO } from '../../componentes/escena.js';
import { def, cosa, en, LISO, brillo, gota, mancha, camiseta, plato, cajaAbierta } from './piezas.js';

/** @param {string} par @param {string} id @param {string} n @param {[string, string]} adj @param {(uno: boolean) => string} d @param {string} [x] objeto de ARASAAC @param {string} [verbo] */
const v = (par, id, n, adj, d, x, verbo = n.startsWith('los') ? 'están' : 'está') => def(par, id, { n, cosa: x, verbo, pregunta: `¿Cómo ${verbo} ${n}?`, adj: { [par]: adj[0], [OTRO[par]]: adj[1] }, d: (c) => d(c === par) });
/** @type {Record<string, string>} */
const OTRO = { abierto: 'cerrado', encendido: 'apagado', limpio: 'sucio', mojado: 'seco', frio: 'caliente', ordenado: 'desordenado', nuevo: 'viejo', duro: 'blando' };

const puerta = (/** @type {boolean} */ si) => `${CUARTO}<path d="M118 42h164v214H118z" fill="#f3e2bf" ${T}/>${si
  ? `<path d="M132 56h136v200H132z" fill="#bfe3f5" ${T}/><path d="M132 208h136v48H132z" fill="#8fcf7e" ${T}/><path d="M132 56 62 84v196l70-24z" fill="#b8703a" ${T}/><circle cx="76" cy="182" r="6" fill="#f2c14e" stroke="#1a1a1a" stroke-width="2.5"/>`
  : `<path d="M132 56h136v200H132z" fill="#b8703a" ${T}/><path d="M152 76h96v62h-96zM152 158h96v76h-96z" fill="none" ${T} opacity=".4"/><circle cx="252" cy="150" r="7" fill="#f2c14e" stroke="#1a1a1a" stroke-width="2.5"/>`}`;
const caja = (/** @type {boolean} */ si) => FONDO + (si
  ? en(200, 224, `<path d="M-90-70-138-96M90-70l48-26" ${T}/><path d="M-90-70-62-108-112-140-146-100zM90-70 62-108l50-32 34 40z" fill="#dcb25a" ${T}/>${cajaAbierta()}`)
  : en(200, 224, `<path d="M-90-70-62-108H62L90-70z" fill="#dcb25a" ${T}/><path d="M-90-70H90V30H-90z" fill="#c99a3f" ${T}/><path d="M-14-108h28l6 38v34h-40v-34z" fill="#f1d9ae" ${T}/>`));
const libro = (/** @type {boolean} */ si) => LISO + (si
  ? `<path d="M40 88c60-16 120-12 160 14 40-26 100-30 160-14v140c-60-12-120-10-160 16-40-26-100-28-160-16z" fill="#c0392b" ${T}/><path d="M52 78c56-14 112-10 148 16v138c-40-22-94-26-148-14zM348 78c-56-14-112-10-148 16v138c40-22 94-26 148-14z" fill="#fff" ${T}/><path d="M72 112c40-6 76-4 108 8M72 144c40-6 76-4 108 8M72 176c40-6 76-4 108 8M328 112c-40-6-76-4-108 8M328 144c-40-6-76-4-108 8M328 176c-40-6-76-4-108 8" fill="none" stroke="#999" stroke-width="4"/>`
  : `<path d="M128 46h150v204H128z" fill="#c0392b" ${T}/><path d="M128 46h20v204h-20z" fill="#8e2a20" ${T}/><path d="M168 82h90v44h-90z" fill="#f7e4b0" ${T}/><path d="M278 56h10v190H140" fill="none" ${T}/>`);

const lampara = (/** @type {boolean} */ si) => `<rect width="400" height="300" fill="${si ? '#fff3cf' : '#a9afbd'}"/><path d="M0 250h400v50H0z" fill="${si ? '#dccbb0' : '#87816f'}"/>${si ? '<path d="M130 128 50 250h300l-80-122z" fill="#ffe46b" opacity=".75"/>' : ''}<path d="M194 128h12v110h-12zM150 238h100v14H150z" fill="#b0894f" ${T}/><path d="M160 40h80l34 90H126z" fill="${si ? '#ffd23f' : '#7d8590'}" ${T}/>${si ? `<path d="M90 60 62 46M84 100H52M310 60l28-14M316 100h32" ${T}/>` : ''}`;
const tele = (/** @type {boolean} */ si) => `${CUARTO}<path d="M176 52 140 16M224 52l36-36" ${T}/><path d="M60 52h280v176H60z" fill="#8d6b4c" ${T}/><rect x="80" y="72" width="190" height="136" rx="16" fill="${si ? '#a9dcf2' : '#23262b'}" ${T}/>${si ? `<path d="M82 170c40-30 80 10 186-14v36q0 16-16 16H98q-16 0-16-16z" fill="#6fbf73"/>${cosa('pato', 172, 194, 88)}` : ''}<circle cx="304" cy="98" r="11" fill="${si ? '#4cc35a' : '#666'}" ${T}/><circle cx="304" cy="136" r="11" fill="#d6dde2" ${T}/><path d="M100 228v26M300 228v26" ${T}/>`;
const vela = (/** @type {boolean} */ si) => `<rect width="400" height="300" fill="${si ? '#fff3cf' : '#c3c8d3'}"/><path d="M0 250h400v50H0z" fill="${si ? '#dccbb0' : '#a29a87'}"/>${si ? '<circle cx="200" cy="78" r="72" fill="#ffe46b" opacity=".7"/>' : ''}<path d="M168 124h64v126h-64z" fill="#f7f7f7" ${T}/><path d="M168 150c10 12 22 12 32 0 10 12 22 12 32 0" fill="none" ${T} opacity=".3"/><path d="M200 124v-18" ${T}/>${si ? `<path d="M200 32c22 30 26 44 26 54a26 26 0 0 1-52 0c0-10 4-24 26-54z" fill="#f58a2c" ${T}/><path d="M200 66c10 14 12 20 12 26a12 12 0 0 1-24 0c0-6 2-12 12-26z" fill="#ffe46b"/>` : ''}<path d="M130 250h140l-12 16H142z" fill="#b0894f" ${T}/>`;

const DESTELLOS = brillo(42, 62) + brillo(360, 46, 1.2) + brillo(368, 236, 0.9);
const ropa = (/** @type {string} */ encima = '') => `${LISO}${en(200, 146, camiseta, 1.18)}${encima}`;
const GOTAS = `<ellipse cx="200" cy="272" rx="140" ry="17" fill="#8fd0f2" ${T}/>${[[70, 90], [108, 150], [66, 200], [330, 90], [296, 150], [338, 200]].map(([x, y]) => gota(x, y, 1.3)).join('')}`;
const SOLCITO = `<circle cx="56" cy="56" r="24" fill="#ffd23f" ${T}/><path d="M56 12v10M56 90v10M12 56h10M90 56h10M25 25l7 7M80 80l7 7M87 25l-7 7M32 80l-7 7" fill="none" ${T}/>`;
const animal = (/** @type {string} */ x) => (/** @type {boolean} */ si) => FONDO + (si ? GOTAS + cosa(x, 200, 266, 190) + gota(180, 130) + gota(236, 160) + gota(206, 200) : SOLCITO + cosa(x, 200, 266, 190));

/** Termómetro: azul y abajo, o rojo y arriba. */
const termo = (/** @type {boolean} */ frio) => `<path d="M336 60a14 14 0 0 1 28 0v124a26 26 0 1 1-28 0z" fill="#fff" ${T}/><circle cx="350" cy="206" r="16" fill="${frio ? '#3f8fe0' : '#e0402f'}"/><path d="M350 206V${frio ? 170 : 72}" stroke="${frio ? '#3f8fe0' : '#e0402f'}" stroke-width="12" stroke-linecap="round"/>`;
const copo = (/** @type {number} */ x, /** @type {number} */ y) => `<path transform="translate(${x} ${y})" d="M0-18v36M-16-9l32 18M16-9l-32 18" stroke="#3f8fe0" stroke-width="5" stroke-linecap="round"/>`;
const humo = (/** @type {number} */ y) => [110, 160, 210].map((x) => `<path d="M${x} ${y}c-14-14 14-24 0-38s14-24 0-38" fill="none" stroke="#e0402f" stroke-width="6" stroke-linecap="round"/>`).join('');
const temperatura = (/** @type {string} */ s, /** @type {number} */ y) => (/** @type {boolean} */ frio) => LISO + s + termo(frio) + (frio ? copo(100, y - 34) + copo(160, y - 58) + copo(222, y - 34) : humo(y - 6));
const sopa = `<path d="M50 150h220c0 60-40 96-70 100h-80c-30-4-70-40-70-100z" fill="#5aa9e6" ${T}/><ellipse cx="160" cy="150" rx="110" ry="24" fill="#f5b04a" ${T}/><circle cx="120" cy="150" r="8" fill="#e8622c"/><circle cx="170" cy="158" r="8" fill="#6fbf73"/><circle cx="205" cy="146" r="8" fill="#e8622c"/>`;
const leche = `<path d="M236 160h28c34 0 34 60 0 60h-28" fill="none" stroke="#1a1a1a" stroke-width="20"/><path d="M236 160h28c34 0 34 60 0 60h-28" fill="none" stroke="#d9604c" stroke-width="12"/><path d="M84 134h156v90q0 28-28 28H112q-28 0-28-28z" fill="#d9604c" ${T}/><ellipse cx="162" cy="134" rx="78" ry="17" fill="#fffdf5" ${T}/>`;
const agua = `<path d="M30 156h270c0 62-24 88-60 94H90c-36-6-60-32-60-94z" fill="#fdfdfd" ${T}/><ellipse cx="165" cy="156" rx="135" ry="24" fill="#a9dcf2" ${T}/><path d="M96 250l-8 14M234 250l8 14" ${T}/>`;

const COLORES = ['#d9604c', '#5aa9e6', '#f2c14e', '#6fbf73', '#a77bd1', '#e79a6b'];
const lomo = (/** @type {number} */ i, /** @type {string} */ t) => `<g transform="${t}"><path d="M-15-96h30V0h-30z" fill="${COLORES[i]}" ${T}/><path d="M-15-76h30M-15-20h30" ${T} opacity=".4"/></g>`;
const libros = (/** @type {boolean} */ si) => `${CUARTO}<path d="M60 60h280v14H60zM60 176h280v14H60zM60 60h14v200H60zM326 60h14v200h-14zM60 246h280v14H60z" fill="#c98d4e" ${T}/>${si
  ? COLORES.map((_, i) => lomo(i, `translate(${112 + i * 35} 174)`)).join('')
  : lomo(0, 'translate(100 174) rotate(8)') + lomo(1, 'translate(160 174) rotate(38)') + lomo(2, 'translate(300 174) rotate(-14)') + lomo(3, 'translate(36 280) rotate(80)') + lomo(4, 'translate(180 240) rotate(82)') + lomo(5, 'translate(290 290) rotate(-66)')}`;
const JUGUETES = ['pelota', 'coche', 'osito', 'pato'];
const juguetes = (/** @type {boolean} */ si) => CUARTO + (si
  ? `<path d="M40 128h320v16H40zM40 252h320v16H40zM40 40h14v228H40zM346 40h14v228h-14z" fill="#c98d4e" ${T}/>${JUGUETES.map((x, i) => cosa(x, i % 2 ? 268 : 132, i < 2 ? 126 : 250, 84)).join('')}`
  : `<path d="M40 40h320v14H40zM40 128h320v14H40zM40 40h14v110H40zM346 40h14v110h-14z" fill="#c98d4e" ${T}/><g transform="rotate(150 90 220)">${cosa('osito', 90, 262, 84)}</g><g transform="rotate(-62 190 230)">${cosa('coche', 190, 262, 88)}</g>${cosa('pelota', 262, 288, 70)}<g transform="rotate(100 340 215)">${cosa('pato', 340, 254, 80)}</g>`);
const lapiz = (/** @type {number} */ i, /** @type {string} */ t) => `<g transform="${t}"><path d="M-11-70h22V60h-22z" fill="${COLORES[i]}" ${T}/><path d="M-11-70 0-96l11 26z" fill="#f1d9ae" ${T}/></g>`;
const lapices = (/** @type {boolean} */ si) => LISO + (si ? COLORES.map((_, i) => lapiz(i, `translate(${90 + i * 44} 176)`)).join('')
  : [[80, 120, 60], [170, 90, -35], [290, 110, 110], [110, 220, -80], [220, 200, 20], [320, 220, -130]].map(([x, y, g], i) => lapiz(i, `translate(${x} ${y}) rotate(${g})`)).join(''));

const parche = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ g) => `<g transform="translate(${x} ${y}) rotate(${g})"><path d="M-17-15h34v30h-34z" fill="#8c9bb0" stroke="#1a1a1a" stroke-width="3" stroke-dasharray="6 4"/></g>`;
const TELA = `<path d="M0 0h96M0 0v96M0 0l76 76M58 0C56 30 54 40 41 41 40 54 30 56 0 58M88 0C84 44 78 56 62 62 56 78 44 84 0 88" fill="none" stroke="#777" stroke-width="3"/>`;
/** @param {string} x @param {[number, number, number][]} ps parches */
const edad = (x, ps) => (/** @type {boolean} */ nuevo) => LISO + (nuevo ? cosa(x, 200, 262, 190) + DESTELLOS : `${TELA}<g style="filter:saturate(.35) brightness(.86)">${cosa(x, 200, 262, 190)}</g>${ps.map((p) => parche(...p)).join('')}${mancha(330, 258, 0.7)}`);

const PESA = (/** @type {number} */ y) => `<g transform="translate(200 ${y})"><path d="M-46 0l12-62h68L46 0z" fill="#6b7480" ${T}/><path d="M-14-62c-10-26 38-26 28 0" fill="none" ${T}/></g>`;
const FLECHAS = `<path d="M116 70v44m-14-14 14 14 14-14M284 70v44m-14-14 14 14 14-14" fill="none" stroke="#e8622c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Una pesa encima: en lo duro no se hunde y en lo blando sí. */
const DUROS = {
  piedra: `<path d="M66 252c-12-40 16-90 50-100h170c40 8 66 60 50 100z" fill="#a3a9af" ${T}/><path d="M120 190l30-10M250 214l36-8" ${T} opacity=".35"/>`,
  ladrillo: `<path d="M70 152h260v100H70z" fill="#c9603f" ${T}/><path d="M70 202h260M156 152v50M244 152v50M112 202v50M200 202v50M288 202v50" ${T}/>`,
  madera: `<path d="M90 152h230v100H90z" fill="#b07a42" ${T}/><ellipse cx="90" cy="202" rx="26" ry="50" fill="#e6c08a" ${T}/><ellipse cx="90" cy="202" rx="13" ry="27" fill="none" ${T} opacity=".5"/><path d="M140 180h150M130 222h130" ${T} opacity=".3"/>`,
};
const blando = (/** @type {string} */ col, /** @type {string} */ detalle) => `<path d="M60 160c0-26 60-22 90-6 6 48 94 48 100 0 30-16 90-20 90 6 14 30 14 64 0 86-60 14-220 14-280 0-14-22-14-56 0-86z" fill="${col}" ${T}/>${detalle}`;
const BLANDOS = {
  cojin: blando('#e58fb0', `<path d="M60 160l-12-12M340 160l12-12M60 246l-12 10M340 246l12 10" ${T}/>`),
  esponja: blando('#ffd84d', [[90, 200], [120, 228], [160, 232], [230, 226], [280, 200], [310, 230], [100, 172], [306, 172]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#d9a92c"/>`).join('')),
  almohada: blando('#fdfdfd', `<path d="M84 190v36M112 194v38M288 194v38M316 190v36" stroke="#5aa9e6" stroke-width="8" stroke-linecap="round"/>`),
};
/** @param {'piedra' | 'ladrillo' | 'madera'} a @param {'cojin' | 'esponja' | 'almohada'} b @param {string} na @param {string} nb */
const duro = (a, b, na, nb) => def('duro', `pesa-${a}`, { n: na, pregunta: '¿Cómo es?', frase: (c) => (c === 'duro' ? na : nb), que: (c) => `lo que es ${c}`, d: (c) => LISO + FLECHAS + (c === 'duro' ? DUROS[a] + PESA(152) : BLANDOS[b] + PESA(188)) });

const AC = /** @type {[string, string]} */ (['abierto', 'cerrado']), ACA = /** @type {[string, string]} */ (['abierta', 'cerrada']);
const EA = /** @type {[string, string]} */ (['encendida', 'apagada']);
/** @type {import('./piezas.js').Variante[]} */
export default [
  v('abierto', 'abre-puerta', 'la puerta', ACA, puerta), v('abierto', 'abre-caja', 'la caja', ACA, caja), v('abierto', 'abre-libro', 'el libro', AC, libro),
  v('encendido', 'luz-lampara', 'la lámpara', EA, lampara), v('encendido', 'luz-tele', 'la tele', EA, tele), v('encendido', 'luz-vela', 'la vela', EA, vela),
  v('limpio', 'limpio-camiseta', 'la camiseta', ['limpia', 'sucia'], (si) => ropa(si ? DESTELLOS : mancha(170, 130, 1.5) + mancha(232, 190, 1.3) + mancha(236, 112) + mancha(166, 218))),
  v('limpio', 'limpio-coche', 'el coche', ['limpio', 'sucio'], (si) => FONDO + cosa('coche', 200, 262, 250) + (si ? DESTELLOS : mancha(130, 206, 1.4) + mancha(196, 218, 1.6) + mancha(262, 210, 1.3) + mancha(206, 166) + mancha(304, 266))),
  v('limpio', 'limpio-plato', 'el plato', ['limpio', 'sucio'], (si) => LISO + en(200, 170, plato, 1.5) + (si ? DESTELLOS : [[150, 166, 1.3], [222, 182, 1.7], [204, 150, 0.7], [292, 168, 0.8], [96, 186, 0.6]].map(([x, y, k]) => mancha(x, y, k, '#e2512f', '#a3301a')).join(''))),
  v('mojado', 'agua-perro', 'el perro', ['mojado', 'seco'], animal('perro'), 'perro'), v('mojado', 'agua-gato', 'el gato', ['mojado', 'seco'], animal('gato'), 'gato'),
  v('mojado', 'agua-camiseta', 'la camiseta', ['mojada', 'seca'], (si) => (si ? ropa(GOTAS + gota(176, 120, 1.2) + gota(226, 150, 1.2) + gota(186, 200, 1.2)) : ropa(en(0, 0, SOLCITO, 0.72)))),
  v('frio', 'temperatura-sopa', 'la sopa', ['fría', 'caliente'], temperatura(sopa, 124)), v('frio', 'temperatura-leche', 'la leche', ['fría', 'caliente'], temperatura(leche, 116)), v('frio', 'temperatura-agua', 'el agua', ['fría', 'caliente'], temperatura(agua, 130)),
  v('ordenado', 'orden-libros', 'los libros', ['ordenados', 'desordenados'], libros), v('ordenado', 'orden-juguetes', 'los juguetes', ['ordenados', 'desordenados'], juguetes), v('ordenado', 'orden-lapices', 'los lápices', ['ordenados', 'desordenados'], lapices),
  v('nuevo', 'edad-osito', 'el osito', ['nuevo', 'viejo'], edad('osito', [[200, 200, 12], [150, 236, -20], [232, 108, 8]]), 'osito', 'es'), v('nuevo', 'edad-mochila', 'la mochila', ['nueva', 'vieja'], edad('mochila', [[176, 160, -10], [226, 214, 14], [192, 110, 6]]), 'mochila', 'es'),
  v('nuevo', 'edad-coche', 'el coche', ['nuevo', 'viejo'], edad('coche', [[150, 216, 0], [240, 222, 10], [206, 184, -8]]), 'coche', 'es'),
  duro('piedra', 'cojin', 'La piedra es dura', 'El cojín es blando'), duro('ladrillo', 'esponja', 'El ladrillo es duro', 'La esponja es blanda'), duro('madera', 'almohada', 'La madera es dura', 'La almohada es blanda'),
];
