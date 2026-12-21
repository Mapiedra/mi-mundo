// @ts-check
// Mis Letras: escribir el abecedario con el dedo y jugar con las letras, en mayúsculas y minúsculas.
// «Escucha y toca» y «Parejas» son juegos genéricos del motor; las letras no son imágenes, sino los
// mismos trazos que se repasan con el dedo (coleccion.dibujo).
import { LETRAS, GRUPOS, FORMAS, LEVELS, esMay, figura, otraForma, colorDe } from './datos/alfabeto.js';
import { dibujo } from '../core/componentes/trazo.js';
import { settings } from '../core/lib/almacen.js';

/** @typedef {import('./datos/alfabeto.js').Letra} Letra */

/** Sin ayuda, las cartas de «Parejas» no llevan el color de su letra (sería una pista). @param {Letra} l */
const carta = (l) => dibujo(figura(l.id, { color: settings.get('level') === 3 ? '#4a5a4b' : colorDe(l.id), pauta: false }));

/** @type {import('../core/tipos.d.js').Paquete} */
export default {
  id: 'mis-letras',
  nombre: 'Mis Letras · Escribe el abecedario',
  corto: 'Mis Letras',
  clave: 'mis-letras:v1', // no cambiarla: ahí están las estrellas
  forma: 'cuadrada',
  tema: { principal: '#3d7a3f', suave: '#e3f0e1', borde: '#b9d8b6' },
  coleccion: {
    cargar: async () => LETRAS,
    dibujo: (l) => (location.hash.startsWith('#/memory') ? carta(l) : dibujo(figura(l.id, { pauta: false }))),
    cosa: 'letra',
    premio: { uno: 'estrella', varios: 'estrellas', icono: '⭐' },
    minimo: 5, // las vocales
    parecidosDesde: 2,
  },
  progreso: { icono: '✏️', meta: '⭐' },
  saludos: {
    inicio: '¡Hola! Vamos a jugar con las letras. Elige un juego.',
    instalado: '¡Ya tienes Mis Letras en tu pantalla!',
  },
  sonidoInicio: 'success',
  // Los grupos de letras hacen de «zonas»; los niveles son la cantidad de ayuda.
  zonas: {
    titulo: '¿Qué letras?',
    clave: 'grupo',
    porDefecto: 'vocales',
    lista: GRUPOS.map((g) => ({ ...g, hint: g.id === 'todas' ? 'De la A a la Z' : [...g.letras].join(' '), test: (/** @type {Letra} */ l) => l.may === esMay() && g.letras.includes(l.L) })),
  },
  niveles: LEVELS,
  textoNiveles: { titulo: '¿Cuánta ayuda?', decir: (n) => n.label },
  variante: { titulo: '¿Grandes o pequeñas?', clave: 'forma', lista: FORMAS },
  juegos: [
    { id: 'trace', tipo: 'propio', modulo: './juegos/trazar.js', titulo: 'Escribe la letra', icono: '✍️', color: 'green', pista: 'Repasa la letra con el dedo', principal: true },
    { id: 'listen', tipo: 'escuchar', titulo: 'Escucha y toca', icono: '👂', color: 'teal', pista: 'Oye la letra y tócala', opciones: { ronda: 8, esEste: 'Esa es', buscaOtro: 'Busca otra' } },
    { id: 'initial', tipo: 'propio', modulo: './juegos/inicial.js', titulo: '¿Por qué letra empieza?', icono: '🍎', color: 'amber', pista: 'Mira el dibujo y elige su letra' },
    { id: 'train', tipo: 'propio', modulo: './juegos/tren.js', titulo: 'El tren', decir: 'El tren del abecedario', icono: '🚂', color: 'red', pista: '¿Qué letra va en el vagón?' },
    { id: 'memory', tipo: 'parejas', titulo: 'Parejas', icono: '🃏', color: 'purple', pista: 'Junta la grande con la pequeña',
      opciones: { titulo: 'Junta cada letra grande con su pequeña', decir: 'Busca las parejas: cada letra grande con su pequeña', segunda: (/** @type {Letra} */ l) => carta(otraForma(l)) } },
    { id: 'name', tipo: 'propio', modulo: './juegos/nombre.js', titulo: 'Escribe tu nombre', icono: '🏷️', color: 'blue', pista: 'Letra a letra, con el dedo' },
    { id: 'album', tipo: 'propio', modulo: './juegos/album.js', titulo: 'Mis letras', icono: '⭐', color: 'navy', pista: 'Todas las letras y tus estrellas' },
    // Sin tarjeta: el laboratorio es para revisar los dibujos de las letras.
    { id: 'lab', tipo: 'propio', modulo: './juegos/lab.js', titulo: 'Laboratorio de trazos', icono: '🔬', color: 'navy', pista: 'Orden y sentido de cada letra', oculto: true },
  ],
  ajustesPorDefecto: {
    grupo: 'vocales',  // grupo de letras: vocales, b-g, h-m, n-r, s-z, todas
    forma: 'may',      // may (ABC) o min (abc)
    tolerance: 'auto', // carril del trazo: auto (según nivel), wide, normal, tight
    demo: true,        // demostración del trazo al empezar (con ayuda)
    colors: true,      // cada letra con su color
    round: 3,          // letras por ronda en «Escribe la letra» al azar
  },
  ajustes: {
    comunes: [],
    secciones: [
      { titulo: 'Escribir con el dedo', lista: [
        { tipo: 'opciones', clave: 'tolerance', etiqueta: 'Ancho del camino', valores: ['auto', 'wide', 'normal', 'tight'],
          nombres: { auto: 'Según ayuda', wide: 'Ancho', normal: 'Normal', tight: 'Estrecho' } },
        { tipo: 'si-no', clave: 'demo', etiqueta: 'Demostración al empezar (con ayuda)' },
        { tipo: 'opciones', clave: 'round', etiqueta: 'Letras por ronda', valores: [3, 5] },
      ] },
      { titulo: 'Juegos', lista: [
        { tipo: 'si-no', clave: 'colors', etiqueta: 'Cada letra con su color' },
        { tipo: 'opciones', clave: 'options', etiqueta: 'Opciones para elegir', valores: [2, 3, 4] },
        { tipo: 'opciones', clave: 'pairs', etiqueta: 'Parejas', valores: [3, 4, 6] },
      ] },
    ],
    probarVoz: { frase: 'Hola. La a, de avión. La eme, de mano' },
  },
};
