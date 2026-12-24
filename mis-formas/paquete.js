// @ts-check
// Mis Formas: dibujarlas con el dedo, encajarlas en su hueco y reconocerlas, con voz.
import { GRUPOS, LEVELS, TODAS, forma } from './comun.js';
import { preguntasEscuchar, preguntasNombre, formasParejas, primeraCarta, segundaCarta } from './juegos/hechas.js';

/** @typedef {import('./comun.js').Forma} Forma */

/** @type {import('../core/tipos.d.js').Paquete} */
export default {
  id: 'mis-formas',
  nombre: 'Mis Formas · Dibuja y encaja formas',
  corto: 'Mis Formas',
  clave: 'mis-formas:v1', // no cambiarla: ahí están las estrellas
  forma: 'cuadrada',
  tema: { principal: '#3f4f9e', suave: '#e5e8f6', borde: '#bdc5e6' },
  coleccion: {
    cargar: async () => TODAS,
    dibujo: (f) => forma(f, { entera: true }),
    cosa: 'forma',
    premio: { uno: 'estrella', varios: 'estrellas', icono: '⭐' },
    minimo: 3,
    completar: true,
  },
  progreso: { icono: '✏️', meta: '⭐' },
  saludos: {
    inicio: '¡Hola! Vamos a jugar con las formas. Elige un juego.',
    instalado: '¡Ya tienes Mis Formas en tu pantalla!',
  },
  sonidoInicio: 'success',
  // Los grupos de formas hacen de «zonas»; los niveles son la cantidad de ayuda.
  zonas: {
    titulo: '¿Qué formas?',
    clave: 'grupo',
    porDefecto: 'primeras',
    lista: GRUPOS.map((g) => ({ ...g, test: (/** @type {Forma} */ f) => g.formas.includes(f.id) })),
  },
  niveles: LEVELS,
  textoNiveles: { titulo: '¿Cuánta ayuda?', decir: (n) => n.label },
  juegos: [
    { id: 'trace', tipo: 'propio', modulo: './juegos/trazar.js', titulo: 'Dibuja la forma', icono: '✍️', color: 'blue', pista: 'Repásala con el dedo', principal: true },
    { id: 'fit', tipo: 'propio', modulo: './juegos/encajar.js', titulo: 'Encaja la forma', icono: '🧩', color: 'amber', pista: 'Lleva cada pieza a su hueco', principal: true },
    { id: 'listen', tipo: 'escuchar', titulo: 'Escucha y toca', icono: '👂', color: 'green', pista: 'Oye el nombre y toca la forma', opciones: { ronda: 6, max: 420, preguntas: preguntasEscuchar } },
    { id: 'name', tipo: 'elegir', titulo: '¿Qué forma es?', icono: '💬', color: 'teal', pista: 'Mira la forma y di su nombre', opciones: { ronda: 6, preguntas: preguntasNombre } },
    { id: 'find', tipo: 'propio', modulo: './juegos/buscar.js', titulo: 'Busca la forma', icono: '🔎', color: 'red', pista: 'Encuentra cosas con esa forma' },
    { id: 'build', tipo: 'propio', modulo: './juegos/construir.js', titulo: 'Construye', icono: '🏠', color: 'navy', pista: 'Haz una casa, un barco, un pez…' },
    { id: 'memory', tipo: 'parejas', titulo: 'Parejas', icono: '🃏', color: 'purple', pista: 'Junta las que son iguales',
      opciones: { titulo: 'Busca las parejas', decir: 'Busca las parejas', elegir: formasParejas, primera: primeraCarta, segunda: segundaCarta } },
    { id: 'album', tipo: 'propio', modulo: './juegos/album.js', titulo: 'Mis formas', icono: '⭐', color: '', pista: 'Todas, con tus estrellas' },
    // Sin tarjeta: para revisar los dibujos.
    { id: 'lab', tipo: 'propio', modulo: './juegos/lab.js', titulo: 'Laboratorio de formas', icono: '🔬', color: 'navy', pista: 'Todos los dibujos', oculto: true },
  ],
  ajustesPorDefecto: {
    grupo: 'primeras', // primeras, nuevas, lados, mas, cuerpos o todas
    tolerance: 'auto', // carril del trazo: auto (según ayuda), wide, normal, tight
    demo: true,        // demostración del trazo al empezar (con ayuda)
    colors: true,      // formas de colores variados
    round: 3,          // formas por ronda en «Dibuja la forma» al azar
  },
  ajustes: {
    comunes: [],
    secciones: [
      { titulo: 'Dibujar con el dedo', lista: [
        { tipo: 'opciones', clave: 'tolerance', etiqueta: 'Ancho del camino', valores: ['auto', 'wide', 'normal', 'tight'],
          nombres: { auto: 'Según ayuda', wide: 'Ancho', normal: 'Normal', tight: 'Estrecho' } },
        { tipo: 'si-no', clave: 'demo', etiqueta: 'Demostración al empezar (con ayuda)' },
        { tipo: 'opciones', clave: 'round', etiqueta: 'Formas por ronda', valores: [3, 5] },
      ] },
      { titulo: 'Juegos', lista: [
        { tipo: 'si-no', clave: 'colors', etiqueta: 'Formas de colores variados' },
        { tipo: 'opciones', clave: 'pairs', etiqueta: 'Parejas', valores: [3, 4, 6] },
      ] },
    ],
    probarVoz: { frase: 'Hola. Un círculo, un cuadrado y un triángulo' },
  },
};
