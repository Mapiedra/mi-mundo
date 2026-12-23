// @ts-check
// Mis Conceptos: dentro y fuera, grande y pequeño, abierto y cerrado… por parejas de contrarios y con voz.
// Los pictogramas son de ARASAAC (ver assets/LICENCIA.md).
import { GRUPOS, LISTOS, picto, unaEscena, preguntasEscuchar, preguntasElegir, preguntasContrario } from './comun.js';

/** @typedef {import('./datos/conceptos.js').Concepto} Concepto */

/** @type {import('../core/tipos.d.js').Paquete} */
export default {
  id: 'mis-conceptos',
  nombre: 'Mis Conceptos · Dentro, fuera, grande, pequeño…',
  corto: 'Mis Conceptos',
  clave: 'mis-conceptos:v1', // no cambiarla: ahí están las estrellas
  forma: 'rect',
  tema: { principal: '#a8395f', suave: '#f9e3ea', borde: '#ebbccb' },
  coleccion: {
    cargar: async () => LISTOS,
    dibujo: picto,
    cosa: 'concepto',
    premio: { uno: 'estrella', varios: 'estrellas', icono: '⭐' },
    minimo: 2,
  },
  progreso: { icono: '🚚', meta: '⭐' },
  saludos: {
    inicio: '¡Hola! Vamos a jugar con las cosas y sus sitios. Elige un juego.',
    instalado: '¡Ya tienes Mis Conceptos en tu pantalla!',
  },
  sonidoInicio: 'success',
  // Las familias hacen de «zonas»; los niveles son la cantidad de ayuda.
  zonas: {
    titulo: '¿Qué conceptos?',
    clave: 'familia',
    porDefecto: 'donde',
    lista: GRUPOS.map((g) => ({ ...g, test: (/** @type {Concepto} */ c) => c.fam === g.id })),
  },
  niveles: [
    { id: 1, label: 'Con ayuda', icon: '⭐', hint: 'Dos opciones y brilla la buena' },
    { id: 2, label: 'Con pista', icon: '⭐⭐', hint: 'Dos opciones, dibujos variados' },
    { id: 3, label: 'Yo solo', icon: '⭐⭐⭐', hint: 'Todas las parejas mezcladas' },
    { id: 4, label: 'Reto', icon: '⭐⭐⭐⭐', hint: 'Más opciones y palabras escritas' },
  ],
  textoNiveles: { titulo: '¿Cuánta ayuda?', decir: (n) => n.label },
  juegos: [
    { id: 'put', tipo: 'propio', modulo: './juegos/poner.js', titulo: 'Ponlo en su sitio', icono: '🧺', color: 'red', pista: 'Lleva cada cosa donde va', principal: true },
    { id: 'look', tipo: 'propio', modulo: './juegos/mirar.js', titulo: 'Mira y aprende', icono: '👀', color: 'amber', pista: 'Toca y mira cómo cambia' },
    { id: 'listen', tipo: 'escuchar', titulo: 'Escucha y toca', icono: '👂', color: 'blue', pista: 'Oye la frase y busca el dibujo', opciones: { ronda: 6, max: 620, preguntas: preguntasEscuchar } },
    { id: 'choose', tipo: 'elegir', titulo: 'Elige la palabra', icono: '💬', color: 'green', pista: 'Mira el dibujo y di cómo es', opciones: { ronda: 6, preguntas: preguntasElegir } },
    { id: 'opposite', tipo: 'escuchar', titulo: 'Lo contrario', icono: '🔄', color: 'teal', pista: 'Busca lo contrario', opciones: { ronda: 6, max: 620, preguntas: preguntasContrario } },
    { id: 'memory', tipo: 'parejas', titulo: 'Parejas', icono: '🃏', color: 'purple', pista: 'Junta el símbolo y su dibujo',
      opciones: { titulo: 'Junta cada símbolo con su dibujo', decir: 'Busca las parejas: cada símbolo con su dibujo', segunda: (/** @type {Concepto} */ c) => unaEscena(c.id) } },
    { id: 'album', tipo: 'propio', modulo: './juegos/album.js', titulo: 'Mis conceptos', icono: '⭐', color: 'navy', pista: 'Todos, con tus estrellas' },
    // Sin tarjeta: para revisar los dibujos y las frases.
    { id: 'lab', tipo: 'propio', modulo: './juegos/lab.js', titulo: 'Laboratorio de escenas', icono: '🔬', color: 'navy', pista: 'Todas las escenas', oculto: true },
  ],
  ajustesPorDefecto: { familia: 'donde' },
  ajustes: {
    comunes: [],
    secciones: [
      { titulo: 'Juegos', lista: [{ tipo: 'opciones', clave: 'pairs', etiqueta: 'Parejas', valores: [3, 4, 6] }] },
      { titulo: 'Créditos de los dibujos', texto: 'Autor pictogramas: Sergio Palao. Origen: ARASAAC (http://www.arasaac.org). Licencia: CC (BY-NC-SA). Propiedad: Gobierno de Aragón (España). Las escenas, que combinan sus pictogramas con dibujos propios, se comparten con la misma licencia.', lista: [] },
    ],
    probarVoz: { frase: 'Hola. La pelota está dentro de la caja' },
  },
};
