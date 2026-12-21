// @ts-check
// Mis Palabras: escribir las primeras palabras con el dedo, sílaba a sílaba, y jugar con ellas.
// Es el paso siguiente a Mis Letras y usa sus mismos trazos (core/datos/letras.js).
import { GRUPOS, LEVELS, FORMAS, cargar, esDelGrupo, dibujoDe, escrita, forma, decirSilaba, otrasSilabas, palabra, letra,
  decirLetra, sinTilde, suenanIgual, shuffle, speak, pack } from './comun.js';

/** @typedef {import('./comun.js').Palabra} Palabra */

const conModelo = () => pack.nivel().id === 1;
const conTrampa = () => pack.nivel().id >= 3;

/** Dos letras que no están en la palabra ni suenan como las suyas. @param {Palabra} p */
const letrasDeMas = (p) => {
  const suyas = [...sinTilde(p.name).toUpperCase()];
  return shuffle([...'AEIOULMNPSTDCRBGF']).filter((c) => !suyas.some((s) => s === c || suenanIgual(s, c))).slice(0, 2).map((c) => forma(c.toLowerCase()));
};

/** @type {import('../core/tipos.d.js').Paquete} */
export default {
  id: 'mis-palabras',
  nombre: 'Mis Palabras · Escribe tus primeras palabras',
  corto: 'Mis Palabras',
  clave: 'mis-palabras:v1', // no cambiarla: ahí están las estrellas
  forma: 'cuadrada',
  tema: { principal: '#b0562a', suave: '#f8e8dd', borde: '#e6c3ae' },
  coleccion: {
    cargar,
    dibujo: dibujoDe,
    cosa: 'palabra',
    premio: { uno: 'estrella', varios: 'estrellas', icono: '⭐' },
    minimo: 1, // «Mi familia» puede tener muy pocas
    parecidosDesde: 3,
    completar: true,
  },
  progreso: { icono: '✏️', meta: '⭐' },
  saludos: {
    inicio: '¡Hola! Vamos a escribir palabras. Elige un juego.',
    instalado: '¡Ya tienes Mis Palabras en tu pantalla!',
  },
  sonidoInicio: 'success',
  // Los pasos de dificultad hacen de «zonas»; los niveles son la cantidad de ayuda.
  zonas: {
    titulo: '¿Qué palabras?',
    clave: 'grupo',
    porDefecto: 'p1',
    lista: GRUPOS.map((g) => ({ ...g, test: (/** @type {Palabra} */ p) => esDelGrupo(g.id, p) })),
  },
  niveles: LEVELS,
  textoNiveles: { titulo: '¿Cuánta ayuda?', decir: (n) => n.label },
  variante: { titulo: '¿Grandes o pequeñas?', clave: 'forma', lista: FORMAS },
  juegos: [
    { id: 'write', tipo: 'propio', modulo: './juegos/escribir.js', titulo: 'Escribe la palabra', icono: '✍️', color: 'amber', pista: 'Con el dedo, sílaba a sílaba', principal: true },
    { id: 'syllables', tipo: 'escribir', titulo: 'Junta las sílabas', icono: '🧩', color: 'green', pista: 'Pon las sílabas en orden',
      opciones: {
        titulo: '¡Palabras montadas!', ratio: 0.72, max: 210, maxCasilla: 170,
        vale: (/** @type {Palabra} */ p) => p.silabas.length > 1,
        piezas: (/** @type {Palabra} */ p) => p.silabas.map(forma),
        dibujar: (/** @type {string} */ s) => palabra(s),
        decirPieza: decirSilaba,
        modelo: conModelo,
        sobran: (/** @type {Palabra} */ p) => (conTrampa() ? shuffle(otrasSilabas(p, [...pack.pool(), ...pack.all.slice(0, 20)])).slice(0, 2).map(forma) : []),
      } },
    { id: 'spell', tipo: 'escribir', titulo: 'Ordena las letras', icono: '🔡', color: 'teal', pista: 'Pon las letras en orden',
      opciones: {
        max: 150, maxCasilla: 96,
        vale: (/** @type {Palabra} */ p) => p.name.length <= 8 && !p.name.includes(' '),
        piezas: (/** @type {Palabra} */ p) => [...forma(p.name)],
        dibujar: (/** @type {string} */ c) => letra(c),
        decirPieza: (/** @type {string} */ c) => speak(decirLetra(c), { rate: 0.9 }),
        modelo: conModelo,
        sobran: (/** @type {Palabra} */ p) => (conTrampa() ? letrasDeMas(p) : []),
      } },
    { id: 'missing', tipo: 'propio', modulo: './juegos/falta.js', titulo: '¿Qué falta?', icono: '🔎', color: 'red', pista: 'Completa la palabra' },
    { id: 'listen', tipo: 'escuchar', titulo: 'Escucha y toca', icono: '👂', color: 'blue', pista: 'Oye la palabra y búscala',
      opciones: { ronda: 8, imagen: (/** @type {Palabra} */ p) => escrita(p), ratio: 0.42, max: 620, esEste: 'Ahí pone', buscaOtro: 'Busca otra' } },
    { id: 'memory', tipo: 'parejas', titulo: 'Parejas', icono: '🃏', color: 'purple', pista: 'Junta la palabra y su dibujo',
      opciones: { titulo: 'Junta cada palabra con su dibujo', decir: 'Busca las parejas: cada palabra con su dibujo', primera: (/** @type {Palabra} */ p) => escrita(p) } },
    { id: 'album', tipo: 'propio', modulo: './juegos/album.js', titulo: 'Mis palabras', icono: '⭐', color: 'navy', pista: 'Las palabras y tus estrellas' },
    // Sin tarjeta: para revisar las palabras, sus dibujos y sus sílabas.
    { id: 'lab', tipo: 'propio', modulo: './juegos/lab.js', titulo: 'Laboratorio de palabras', icono: '🔬', color: 'navy', pista: 'Dibujos, sílabas y trazos', oculto: true },
  ],
  ajustesPorDefecto: {
    grupo: 'p1',       // p1…p7, familia o todas
    forma: 'may',      // may (ABC) o min (abc)
    partes: 'auto',    // escribir por: auto (según quepa), silabas o letras
    tolerance: 'auto', // carril del trazo: auto (según ayuda), wide, normal, tight
    demo: true,        // demostración del trazo al empezar (con modelo)
    colors: true,      // cada letra con su color
    round: 3,          // palabras por ronda en «Escribe la palabra» al azar
    mias: [],          // palabras de la familia
  },
  ajustes: {
    comunes: [],
    secciones: [
      { titulo: 'Palabras de la familia', texto: 'Nombres, mascotas, sitios… Salen en «Mi familia». Se guardan solo en este dispositivo; las fotos no se envían a ningún sitio.',
        lista: [{ tipo: 'modulo', modulo: './ajustes/familia.js' }] },
      { titulo: 'Escribir con el dedo', lista: [
        { tipo: 'opciones', clave: 'partes', etiqueta: 'Escribir por', valores: ['auto', 'silabas', 'letras'], nombres: { auto: 'Automático', silabas: 'Sílabas', letras: 'Letras' } },
        { tipo: 'opciones', clave: 'tolerance', etiqueta: 'Ancho del camino', valores: ['auto', 'wide', 'normal', 'tight'],
          nombres: { auto: 'Según ayuda', wide: 'Ancho', normal: 'Normal', tight: 'Estrecho' } },
        { tipo: 'si-no', clave: 'demo', etiqueta: 'Demostración al empezar (con modelo)' },
        { tipo: 'opciones', clave: 'round', etiqueta: 'Palabras por ronda', valores: [3, 5] },
      ] },
      { titulo: 'Juegos', lista: [
        { tipo: 'si-no', clave: 'colors', etiqueta: 'Cada letra con su color' },
        { tipo: 'opciones', clave: 'options', etiqueta: 'Opciones para elegir', valores: [2, 3, 4] },
        { tipo: 'opciones', clave: 'pairs', etiqueta: 'Parejas', valores: [3, 4, 6] },
      ] },
    ],
    probarVoz: { frase: 'Hola. La palabra pato: pa, to' },
  },
};
