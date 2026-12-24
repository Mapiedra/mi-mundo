// @ts-check
// Las formas: cómo se llaman, cómo se dibujan y cuáles se parecen. Datos puros, sin pantalla.
//
// Cada forma plana vive en una caja de 140 × 140, con el dibujo entre 8 y 132. `trazo` es su contorno en el
// ORDEN y el SENTIDO en que se dibuja; cerrado, es también la pieza, el hueco y el contorno de los objetos.

/**
 * @typedef {Object} Forma
 * @property {string} id
 * @property {string} name        «círculo»
 * @property {string} say         «el círculo»
 * @property {string} un          «un círculo»
 * @property {string} grupo
 * @property {string} sub
 * @property {string} trazo       contorno, de principio a fin
 * @property {[number, number, number, number]} caja   lo que ocupa: x, y, ancho y alto
 * @property {string} tip         pista de la voz al dibujarla
 * @property {number} giro        cuántos grados se puede girar sin que parezca otra
 * @property {string[]} tambien   formas que son un caso de esta (un cuadrado es un rectángulo): si se pide esta, no se ofrecen
 * @property {string[]} similar   formas que se parecen
 * @property {boolean} [cuerpo]    con volumen: no se dibuja con el dedo ni se encaja
 * @property {string} [encima]     de los cuerpos, las caras y el brillo (SVG)
 */

/** Vértices de un polígono regular, desde arriba y hacia la izquierda. @param {number} n @param {number} cx @param {number} cy @param {number} R @param {number} [r] radio de los entrantes @param {number} [ini] ángulo del primero */
function vertices(n, cx, cy, R, r, ini = -90) {
  const total = r ? n * 2 : n;
  return Array.from({ length: total }, (_, i) => {
    const a = ((ini - (i * 360) / total) * Math.PI) / 180, q = r && i % 2 ? r : R;
    return [cx + q * Math.cos(a), cy + q * Math.sin(a)].map((v) => Math.round(v * 10) / 10);
  });
}
/** @param {number[][]} pts */
const poligono = (pts) => `M${[...pts, pts[0]].map((q) => q.join(',')).join(' L')}`;
/** @param {number[][]} pts @returns {[number, number, number, number]} */
const cajaDe = (pts) => {
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
};

const CUADRADO = [[16, 16], [16, 124], [124, 124], [124, 16]];
const TRIANGULO = [[70, 16], [8, 123.4], [132, 123.4]];
const RECTANGULO = [[8, 33], [8, 107], [132, 107], [132, 33]];
const ROMBO = [[70, 8], [29, 70], [70, 132], [111, 70]];
const ESTRELLA = vertices(5, 70, 76, 65, 31);
const PENTAGONO = vertices(5, 70, 75.5, 65);
const HEXAGONO = vertices(6, 70, 70, 62, undefined, -120);
const OCTOGONO = vertices(8, 70, 70, 65, undefined, -112.5);
const FLECHA = [[70, 14], [70, 46], [8, 46], [8, 94], [70, 94], [70, 126], [132, 70]];
const CRUZ = [[50, 10], [50, 50], [10, 50], [10, 90], [50, 90], [50, 130], [90, 130], [90, 90], [130, 90], [130, 50], [90, 50], [90, 10]];
const TRAPECIO = [[40, 30], [8, 110], [132, 110], [100, 30]];
const ROMBOIDE = [[38, 42], [8, 98], [102, 98], [132, 42]];

/** @type {Record<string, { d: string, caja: [number, number, number, number], tip: string, giro: number }>} */
const DIBUJO = {
  circulo: { d: 'M70,10 A60,60 0 1 0 70,130 A60,60 0 1 0 70,10', caja: [10, 10, 120, 120], tip: 'Empieza arriba y da la vuelta hasta cerrar', giro: 0 },
  cuadrado: { d: poligono(CUADRADO), caja: cajaDe(CUADRADO), tip: 'Baja recto, y sigue por los cuatro lados iguales', giro: 15 },
  triangulo: { d: poligono(TRIANGULO), caja: cajaDe(TRIANGULO), tip: 'Baja inclinado, haz la raya de abajo y vuelve a subir', giro: 180 },
  rectangulo: { d: poligono(RECTANGULO), caja: cajaDe(RECTANGULO), tip: 'Un lado corto, uno largo, uno corto y uno largo', giro: 90 },
  ovalo: { d: 'M70,30 A62,41 0 1 0 70,112 A62,41 0 1 0 70,30', caja: [8, 30, 124, 82], tip: 'Es como un círculo estirado: da la vuelta hasta cerrar', giro: 90 },
  rombo: { d: poligono(ROMBO), caja: cajaDe(ROMBO), tip: 'Baja a un lado, baja al centro, sube al otro lado y sube al centro', giro: 15 },
  estrella: { d: poligono(ESTRELLA), caja: cajaDe(ESTRELLA), tip: 'Entra y sal, de punta en punta: son cinco puntas', giro: 36 },
  corazon: {
    d: 'M70,42 C65,22 52,12 38,12 C20,12 8,26 8,46 C8,80 46,104 70,130 C94,104 132,80 132,46 C132,26 120,12 102,12 C88,12 75,22 70,42',
    caja: [8, 12, 124, 118], tip: 'Sube, haz la curva y baja a la punta. Luego, el otro lado', giro: 20,
  },
  semicirculo: { d: 'M8,101 A62,62 0 0 1 132,101 L8,101', caja: [8, 39, 124, 62], tip: 'Haz la curva por arriba y cierra con una raya recta', giro: 180 },
  pentagono: { d: poligono(PENTAGONO), caja: cajaDe(PENTAGONO), tip: 'Son cinco lados: baja y ve girando hasta cerrar', giro: 36 },
  hexagono: { d: poligono(HEXAGONO), caja: cajaDe(HEXAGONO), tip: 'Son seis lados iguales: ve girando hasta cerrar', giro: 30 },
  octogono: { d: poligono(OCTOGONO), caja: cajaDe(OCTOGONO), tip: 'Son ocho lados iguales: ve girando hasta cerrar', giro: 20 },
  luna: { d: 'M108,12 A60,60 0 1 0 108,128 A62,62 0 0 1 108,12', caja: [32.6, 10, 75.4, 120], tip: 'Haz la curva grande por fuera y vuelve por dentro', giro: 30 },
  gota: { d: 'M70,8 C58,34 28,60 28,90 A42,42 0 0 0 112,90 C112,60 82,34 70,8', caja: [28, 8, 84, 124], tip: 'Empieza en la punta, baja, da la vuelta y sube a la punta', giro: 20 },
  flecha: { d: poligono(FLECHA), caja: cajaDe(FLECHA), tip: 'Baja un poco, haz el palo y termina en la punta', giro: 180 },
  cruz: { d: poligono(CRUZ), caja: cajaDe(CRUZ), tip: 'Entra y sal, brazo a brazo: son cuatro brazos', giro: 15 },
  trapecio: { d: poligono(TRAPECIO), caja: cajaDe(TRAPECIO), tip: 'Baja inclinado, haz la raya larga, sube y haz la raya corta', giro: 180 },
  romboide: { d: poligono(ROMBOIDE), caja: cajaDe(ROMBOIDE), tip: 'Es como un rectángulo inclinado: baja, sigue recto, sube y cierra', giro: 15 },
};

export const GRUPOS = [
  { id: 'primeras', label: 'Las primeras', icon: '🔺', color: 'blue', hint: 'Círculo, cuadrado, triángulo…', formas: ['circulo', 'cuadrado', 'triangulo', 'rectangulo'] },
  { id: 'nuevas', label: 'Nuevas', icon: '⭐', color: 'amber', hint: 'Óvalo, rombo, estrella y corazón', formas: ['ovalo', 'rombo', 'estrella', 'corazon'] },
  { id: 'lados', label: 'Con más lados', icon: '🐝', color: 'teal', hint: 'Pentágono, hexágono, octógono…', formas: ['semicirculo', 'pentagono', 'hexagono', 'octogono'] },
  { id: 'mas', label: 'Más formas', icon: '🌙', color: 'green', hint: 'Luna, gota, flecha, cruz…', formas: ['luna', 'gota', 'flecha', 'cruz', 'trapecio', 'romboide'] },
  { id: 'cuerpos', label: 'Cuerpos', icon: '🧊', color: 'red', hint: 'Esfera, cubo, pirámide…', formas: ['esfera', 'cubo', 'cilindro', 'cono', 'piramide', 'prisma'] },
  { id: 'todas', label: 'Todas', icon: '🧩', color: 'purple', hint: 'Las dieciocho formas planas', formas: Object.keys(DIBUJO) },
];

const NOMBRES = {
  circulo: 'el círculo', cuadrado: 'el cuadrado', triangulo: 'el triángulo', rectangulo: 'el rectángulo', ovalo: 'el óvalo', rombo: 'el rombo',
  estrella: 'la estrella', corazon: 'el corazón', semicirculo: 'el semicírculo', pentagono: 'el pentágono', hexagono: 'el hexágono', octogono: 'el octógono',
  luna: 'la luna', gota: 'la gota', flecha: 'la flecha', cruz: 'la cruz', trapecio: 'el trapecio', romboide: 'el romboide',
};
/** @type {Record<string, string[]>} */
const TAMBIEN = { rectangulo: ['cuadrado'], ovalo: ['circulo'], rombo: ['cuadrado'] };
const PARECIDAS = [['circulo', 'ovalo'], ['cuadrado', 'rectangulo'], ['cuadrado', 'rombo'], ['ovalo', 'semicirculo'], ['circulo', 'hexagono'], ['pentagono', 'hexagono'], ['estrella', 'pentagono'], ['triangulo', 'rombo'], ['corazon', 'triangulo'], ['rectangulo', 'ovalo'],
  ['octogono', 'hexagono'], ['octogono', 'circulo'], ['luna', 'semicirculo'], ['gota', 'ovalo'], ['gota', 'corazon'], ['flecha', 'triangulo'], ['cruz', 'estrella'], ['cruz', 'flecha'],
  ['trapecio', 'romboide'], ['trapecio', 'rectangulo'], ['romboide', 'rectangulo'], ['romboide', 'rombo']];

/** @type {Forma[]} */
export const FORMAS = Object.entries(DIBUJO).map(([id, { d, caja, tip, giro }]) => {
  const say = NOMBRES[/** @type {'circulo'} */ (id)];
  const grupo = /** @type {{ id: string }} */ (GRUPOS.find((g) => g.formas.includes(id))).id;
  return {
    id, name: say.slice(3), say, un: say.replace(/^el /, 'un ').replace(/^la /, 'una '), grupo, sub: grupo, trazo: d, caja, tip, giro,
    tambien: TAMBIEN[id] || [], similar: PARECIDAS.filter((p) => p.includes(id)).map((p) => (p[0] === id ? p[1] : p[0])),
  };
});
const claro = 'fill="#fff" fill-opacity=".34"', oscuro = 'fill="#1a1f33" fill-opacity=".2"';
/** Lo que se ve de un cubo además de su silueta: la cara de arriba, clara, y la de al lado, oscura. */
export const CARAS_CUBO = `<path d="M14,46L42,16H126L98,46Z" ${claro}/><path d="M98,46L126,16V98L98,126Z" ${oscuro}/>`;
export const TAPA_CILINDRO = `<ellipse cx="70" cy="32" rx="46" ry="18" ${claro}/>`;

export const CARA_PIRAMIDE = `<path d="M70,12L58,126L130,96Z" ${oscuro}/>`;
export const CARA_PRISMA = `<path d="M46,42L82,118L128,92L92,16Z" ${oscuro}/>`;

/** @type {[string, string, [number, number, number, number], string, string[]][]}  id, silueta, caja, caras y parecidas */
const VOLUMEN = [
  ['esfera', 'M70,10 A60,60 0 1 0 70,130 A60,60 0 1 0 70,10', [10, 10, 120, 120], `<path d="M112,28A60,60 0 0 1 28,113A72,72 0 0 0 112,28Z" ${oscuro} stroke="none"/><ellipse cx="50" cy="42" rx="17" ry="11" transform="rotate(-38 50 42)" fill="#fff" fill-opacity=".6" stroke="none"/>`, ['cono']],
  ['cubo', 'M14,46 L42,16 L126,16 L126,98 L98,126 L14,126 L14,46', [14, 16, 112, 110], CARAS_CUBO, ['cilindro']],
  ['cilindro', 'M24,32 A46,18 0 0 1 116,32 L116,108 A46,18 0 0 1 24,108 L24,32', [24, 14, 92, 112], `<path d="M92,48V124A46,18 0 0 0 116,108V32A46,18 0 0 1 92,48Z" ${oscuro} stroke="none"/>${TAPA_CILINDRO}`, ['cubo', 'cono']],
  ['cono', 'M70,8 L18,110 A52,18 0 0 0 122,110 L70,8', [18, 8, 104, 120], `<path d="M70,8L122,110A52,18 0 0 1 88,127Z" ${oscuro} stroke="none"/><path d="M62,44L46,84" stroke="#fff" stroke-opacity=".6" stroke-width="8"/>`, ['piramide', 'cilindro']],
  ['piramide', 'M70,12 L10,100 L58,126 L130,96 L70,12', [10, 12, 120, 114], CARA_PIRAMIDE, ['cono', 'prisma']],
  ['prisma', 'M46,42 L10,118 L82,118 L128,92 L92,16 L46,42', [10, 16, 118, 102], CARA_PRISMA, ['piramide', 'cubo']],
];
/** @type {Forma[]} */
export const CUERPOS = VOLUMEN.map(([id, trazo, caja, encima, similar]) => {
  const say = id === 'esfera' ? 'la esfera' : id === 'piramide' ? 'la pirámide' : `el ${id}`;
  return { id, name: say.slice(3), say, un: say.replace(/^el /, 'un ').replace(/^la /, 'una '), grupo: 'cuerpos', sub: 'cuerpos', trazo, caja, encima, similar, tambien: id === 'prisma' ? ['cubo'] : [], tip: '', giro: 0, cuerpo: true };
});
/** Planas y cuerpos. @type {Forma[]} */
export const TODAS = [...FORMAS, ...CUERPOS];
/** @type {Record<string, Forma>} */
export const POR_ID = Object.fromEntries(TODAS.map((f) => [f.id, f]));

/** Otros dibujos de la misma forma, para que no aprenda uno solo (desde «Yo solo»). @type {Record<string, { trazo: string, caja: [number, number, number, number] }[]>} */
export const VARIANTES = Object.fromEntries(Object.entries({
  triangulo: [[[70, 10], [32, 128], [108, 128]], [[20, 18], [20, 124], [130, 124]], [[44, 34], [8, 118], [132, 118]]],
  rectangulo: [[[8, 46], [8, 94], [132, 94], [132, 46]]],
}).map(([id, l]) => [id, l.map((pts) => ({ trazo: poligono(pts), caja: cajaDe(pts) }))]));

export const LEVELS = [
  { id: 1, label: 'Con ayuda', icon: '⭐', hint: 'De una en una, con todas las pistas' },
  { id: 2, label: 'Con pista', icon: '⭐⭐', hint: 'Menos pistas' },
  { id: 3, label: 'Yo solo', icon: '⭐⭐⭐', hint: 'Formas que se parecen' },
  { id: 4, label: 'Reto', icon: '⭐⭐⭐⭐', hint: 'De memoria y con giros' },
];
