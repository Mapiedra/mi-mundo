// @ts-check
// Mis Números: escribir los números con el dedo y jugar a contar, del 0 al 100.
// Todos sus juegos son propios (juegos/*.js); el motor pone la carcasa, el inicio con bloques
// y niveles de ayuda, los ajustes, el control parental, la instalación y el modo sin conexión.
import { BLOCKS, LEVELS, numWords } from './datos/numeros.js';
import { settings } from '../core/lib/almacen.js';

/** @type {import('../core/tipos.d.js').Paquete} */
export default {
  id: 'mis-numeros',
  nombre: 'Mis Números · Escribe y cuenta',
  corto: 'Mis Números',
  clave: 'mis-numeros:v1', // no cambiarla: ahí están las estrellas y el récord
  forma: 'cuadrada',
  tema: { principal: '#6a4fa3', suave: '#ebe4f6', borde: '#cbbde6' },
  coleccion: {
    // Los números del 0 al 100 (las estrellas se guardan por número)
    cargar: async () => Array.from({ length: 101 }, (_, n) => ({ id: String(n), n, name: String(n), say: numWords(n) })),
    cosa: 'número',
    premio: { uno: 'estrella', varios: 'estrellas', icono: '⭐' },
  },
  progreso: {
    icono: '✏️', meta: '⭐',
    extra: () => (settings.get('record') ? `🏆 ${settings.get('record')}` : ''),
  },
  saludos: {
    inicio: '¡Hola! Vamos a jugar con los números. Elige un juego.',
    instalado: '¡Ya tienes Mis Números en tu pantalla!',
  },
  sonidoInicio: 'toot',
  // Los bloques de números hacen de «zonas»; los niveles son la cantidad de ayuda.
  zonas: {
    titulo: '¿Qué números?',
    clave: 'block',
    porDefecto: '0',
    lista: BLOCKS.map((b) => ({ ...b, test: (/** @type {any} */ e) => e.n >= b.from && e.n <= b.to })),
    decir: (b) => (b.id === 'all' ? 'Del cero al cien' : `Del ${numWords(/** @type {any} */ (b).from)} al ${numWords(/** @type {any} */ (b).to)}`),
  },
  niveles: LEVELS,
  textoNiveles: { titulo: '¿Cuánta ayuda?', decir: (n) => n.label },
  juegos: [
    { id: 'trace', tipo: 'propio', modulo: './juegos/trazar.js', titulo: 'Escribe el número', decir: 'Escribe el número', icono: '✍️', color: 'purple', pista: 'Repasa el número con el dedo', principal: true },
    { id: 'listen', tipo: 'propio', modulo: './juegos/escuchar.js', titulo: 'Escucha y toca', icono: '👂', color: 'green', pista: 'Oye el número y tócalo' },
    { id: 'count', tipo: 'propio', modulo: './juegos/contar.js', titulo: '¿Cuántos hay?', icono: '🔢', color: 'amber', pista: 'Cuenta y elige el número' },
    { id: 'make', tipo: 'propio', modulo: './juegos/poner.js', titulo: 'Pon tantos', icono: '🅿️', color: 'blue', pista: 'Pon tantos como dice el número' },
    { id: 'train', tipo: 'propio', modulo: './juegos/tren.js', titulo: 'El tren', decir: 'El tren de los números', icono: '🚂', color: 'red', pista: '¿Qué número va en el vagón?' },
    { id: 'memory', tipo: 'propio', modulo: './juegos/parejas.js', titulo: 'Parejas', icono: '🃏', color: 'teal', pista: 'Junta el número con su cantidad' },
    { id: 'album', tipo: 'propio', modulo: './juegos/album.js', titulo: 'Mis números', icono: '⭐', color: 'navy', pista: 'Todos los números y tus estrellas' },
    // Sin tarjeta: el récord se abre desde «Escribe el número» (🏆 Récord); el laboratorio es para revisar las cifras.
    { id: 'record', tipo: 'propio', modulo: './juegos/record.js', titulo: 'Modo récord', icono: '🏆', color: 'amber', pista: 'Números seguidos sin parar', oculto: true },
    { id: 'lab', tipo: 'propio', modulo: './juegos/lab.js', titulo: 'Laboratorio de trazos', icono: '🔬', color: 'navy', pista: 'Orden y sentido de cada cifra', oculto: true },
  ],
  ajustesPorDefecto: {
    block: '0',        // bloque de números: '0' (0–9), '10' (10–19) … '90' (90–100), 'all'
    tolerance: 'auto', // carril del trazo: auto (según nivel), wide, normal, tight
    demo: true,        // demostración del trazo al empezar (con ayuda)
    colors: true,      // cada número con su color
    round: 3,          // números por ronda en «Escribe el número»
    record: 0,         // modo récord: número más alto completado
    recordAt: 1,       // modo récord: número por el que seguir
  },
  ajustes: {
    comunes: [],
    secciones: [
      { titulo: 'Escribir con el dedo', lista: [
        { tipo: 'opciones', clave: 'tolerance', etiqueta: 'Ancho del camino', valores: ['auto', 'wide', 'normal', 'tight'],
          nombres: { auto: 'Según ayuda', wide: 'Ancho', normal: 'Normal', tight: 'Estrecho' } },
        { tipo: 'si-no', clave: 'demo', etiqueta: 'Demostración al empezar (con ayuda)' },
        { tipo: 'opciones', clave: 'round', etiqueta: 'Números por ronda', valores: [3, 5] },
      ] },
      { titulo: 'Juegos', lista: [
        { tipo: 'si-no', clave: 'colors', etiqueta: 'Cada número con su color' },
        { tipo: 'opciones', clave: 'options', etiqueta: 'Opciones para elegir', valores: [2, 3, 4] },
        { tipo: 'opciones', clave: 'pairs', etiqueta: 'Parejas', valores: [3, 4, 6] },
      ] },
    ],
    probarVoz: { frase: 'Hola. Vamos a contar: uno, dos, tres' },
    borrar: { texto: 'estrellas y récord', tambien: { record: 0, recordAt: 1 } },
  },
};
