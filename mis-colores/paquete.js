// @ts-check
// Mis Colores: pintar, reconocer y nombrar los colores, con voz. Todos los dibujos son propios.
import { COLORES, PASOS, esDelPaso, dibujo, preguntasEscuchar, preguntasElegir } from './comun.js';

/** @typedef {import('./datos/colores.js').Color} Color */

/** @type {import('../core/tipos.d.js').Paquete} */
export default {
  id: 'mis-colores',
  nombre: 'Mis Colores · Pinta, busca y mezcla',
  corto: 'Mis Colores',
  clave: 'mis-colores:v1', // no cambiarla: ahí están las estrellas
  forma: 'cuadrada',
  tema: { principal: '#4a5563', suave: '#e9ecef', borde: '#c5ccd3' }, // neutro: no cambia cómo se ven los colores
  coleccion: {
    cargar: async () => COLORES,
    dibujo: (/** @type {Color} */ c) => dibujo('mancha', c.id, c.name),
    cosa: 'color',
    premio: { uno: 'estrella', varios: 'estrellas', icono: '⭐' },
    minimo: 3,
  },
  progreso: { icono: '🖌️', meta: '⭐' },
  saludos: {
    inicio: '¡Hola! Vamos a jugar con los colores. Elige un juego.',
    instalado: '¡Ya tienes Mis Colores en tu pantalla!',
  },
  sonidoInicio: 'success',
  // Los pasos hacen de «zonas»; los niveles son la cantidad de ayuda.
  zonas: {
    titulo: '¿Qué colores?',
    clave: 'grupo',
    porDefecto: 'p1',
    lista: PASOS.map((p) => ({ ...p, test: (/** @type {Color} */ c) => esDelPaso(p.paso, c) })),
  },
  niveles: [
    { id: 1, label: 'Con ayuda', icon: '⭐', hint: 'Pocos colores y se marca el bueno' },
    { id: 2, label: 'Con pista', icon: '⭐⭐', hint: 'Colores muy distintos' },
    { id: 3, label: 'Yo solo', icon: '⭐⭐⭐', hint: 'Más colores para elegir' },
    { id: 4, label: 'Reto', icon: '⭐⭐⭐⭐', hint: 'Dos cosas a la vez y colores parecidos' },
  ],
  textoNiveles: { titulo: '¿Cuánta ayuda?', decir: (n) => n.label },
  juegos: [
    { id: 'paint', tipo: 'propio', modulo: './juegos/pintar.js', titulo: 'Píntalo', icono: '🖌️', color: 'amber', pista: 'Busca el bote y pinta', principal: true },
    { id: 'listen', tipo: 'escuchar', titulo: 'Escucha y toca', icono: '👂', color: 'blue', pista: 'Oye el color y tócalo', opciones: { ronda: 6, preguntas: preguntasEscuchar, buscaOtro: 'Prueba otra vez' } },
    { id: 'choose', tipo: 'elegir', titulo: '¿De qué color es?', icono: '💬', color: 'green', pista: 'Mira y di su color', opciones: { ronda: 6, preguntas: preguntasElegir } },
    { id: 'sort', tipo: 'propio', modulo: './juegos/cubos.js', titulo: 'Cada uno a su cubo', icono: '🪣', color: 'purple', pista: 'Llévalo al cubo de su color' },
    { id: 'find', tipo: 'propio', modulo: './juegos/buscar.js', titulo: 'Busca lo rojo', icono: '🔎', color: 'red', pista: 'Busca todo lo de un color' },
    { id: 'mix', tipo: 'propio', modulo: './juegos/mezclar.js', titulo: 'Mezcla colores', icono: '🧪', color: 'navy', pista: 'Junta dos y mira qué sale' },
    { id: 'album', tipo: 'propio', modulo: './juegos/album.js', titulo: 'Mis colores', icono: '⭐', color: 'green', pista: 'Tus colores y tus estrellas' },
    // Sin tarjeta: se abre al acabar Píntalo.
    { id: 'free', tipo: 'propio', modulo: './juegos/libre.js', titulo: 'Pintar libre', icono: '🖼️', color: 'amber', pista: 'Pinta como quieras', oculto: true },
    // Sin tarjeta: para revisar los tonos, los dibujos y las frases.
    { id: 'lab', tipo: 'propio', modulo: './juegos/lab.js', titulo: 'Laboratorio de colores', icono: '🔬', color: 'navy', pista: 'Tonos y dibujos', oculto: true },
  ],
  ajustesPorDefecto: {
    grupo: 'p1',     // p1…p5
    nombres: false,  // el nombre debajo de cada color
    facil: false,    // no juntar colores que se confunden con daltonismo
  },
  ajustes: {
    comunes: [],
    secciones: [
      { titulo: 'Colores', texto: 'Si siempre confunde los mismos colores (por ejemplo, rojo y verde), coméntalo con su pediatra. Quita el filtro de luz nocturna de la pantalla: cambia los colores.', lista: [
        { tipo: 'si-no', clave: 'facil', etiqueta: 'Evitar colores que se confunden' },
        { tipo: 'si-no', clave: 'nombres', etiqueta: 'Nombre debajo de cada color' },
      ] },
    ],
    probarVoz: { frase: 'Hola. Pinta la pelota de rojo' },
  },
};
