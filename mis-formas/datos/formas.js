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
};

export const GRUPOS = [
  { id: 'primeras', label: 'Las primeras', icon: '🔺', color: 'blue', hint: 'Círculo, cuadrado, triángulo…', formas: ['circulo', 'cuadrado', 'triangulo', 'rectangulo'] },
  { id: 'nuevas', label: 'Nuevas', icon: '⭐', color: 'amber', hint: 'Óvalo, rombo, estrella y corazón', formas: ['ovalo', 'rombo', 'estrella', 'corazon'] },
  { id: 'lados', label: 'Con más lados', icon: '🐝', color: 'teal', hint: 'Semicírculo, pentágono y hexágono', formas: ['semicirculo', 'pentagono', 'hexagono'] },
  { id: 'todas', label: 'Todas', icon: '🧩', color: 'purple', hint: 'Las once formas', formas: Object.keys(DIBUJO) },
];

const NOMBRES = {
  circulo: 'el círculo', cuadrado: 'el cuadrado', triangulo: 'el triángulo', rectangulo: 'el rectángulo', ovalo: 'el óvalo', rombo: 'el rombo',
  estrella: 'la estrella', corazon: 'el corazón', semicirculo: 'el semicírculo', pentagono: 'el pentágono', hexagono: 'el hexágono',
};
/** @type {Record<string, string[]>} */
const TAMBIEN = { rectangulo: ['cuadrado'], ovalo: ['circulo'], rombo: ['cuadrado'] };
const PARECIDAS = [['circulo', 'ovalo'], ['cuadrado', 'rectangulo'], ['cuadrado', 'rombo'], ['ovalo', 'semicirculo'], ['circulo', 'hexagono'], ['pentagono', 'hexagono'], ['estrella', 'pentagono'], ['triangulo', 'rombo'], ['corazon', 'triangulo'], ['rectangulo', 'ovalo']];

/** @type {Forma[]} */
export const FORMAS = Object.entries(DIBUJO).map(([id, { d, caja, tip, giro }]) => {
  const say = NOMBRES[/** @type {'circulo'} */ (id)];
  const grupo = /** @type {{ id: string }} */ (GRUPOS.find((g) => g.formas.includes(id))).id;
  return {
    id, name: say.slice(3), say, un: say.replace(/^el /, 'un ').replace(/^la /, 'una '), grupo, sub: grupo, trazo: d, caja, tip, giro,
    tambien: TAMBIEN[id] || [], similar: PARECIDAS.filter((p) => p.includes(id)).map((p) => (p[0] === id ? p[1] : p[0])),
  };
});
/** @type {Record<string, Forma>} */
export const POR_ID = Object.fromEntries(FORMAS.map((f) => [f.id, f]));

export const LEVELS = [
  { id: 1, label: 'Con ayuda', icon: '⭐', hint: 'De una en una, con todas las pistas' },
  { id: 2, label: 'Con pista', icon: '⭐⭐', hint: 'Menos pistas' },
  { id: 3, label: 'Yo solo', icon: '⭐⭐⭐', hint: 'Formas que se parecen' },
  { id: 4, label: 'Reto', icon: '⭐⭐⭐⭐', hint: 'De memoria y con giros' },
];
