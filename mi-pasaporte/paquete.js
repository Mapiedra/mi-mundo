// @ts-check
// Mi Pasaporte: juegos con las banderas del mundo (y las comunidades de España).
// Esta declaración es todo lo que necesita el motor (../core/motor.js); los juegos propios
// («¿Dónde está?» con el globo y el álbum «Mi pasaporte») están en ./juegos/.
import { CONTINENTS, REGIONS, LEVELS, whereIs } from './datos/zonas.js';

/** @type {import('../core/tipos.d.js').Paquete} */
export default {
  id: 'mi-pasaporte',
  nombre: 'Mi Pasaporte',
  corto: 'Mi Pasaporte',
  clave: 'mi-pasaporte:v1', // no cambiarla: ahí están los sellos ya ganados
  forma: 'rect',
  tema: { principal: '#1f6f78', suave: '#d8ecec', borde: '#b5d6d6' },
  coleccion: {
    cargar: async () => (await import('./datos/countries.js')).COUNTRIES,
    imagen: (c) => `assets/flags/${c.code}.${c.ext || 'svg'}`,
    alt: (c) => `Bandera de ${c.name}`,
    cosa: 'país',
    premio: { uno: 'sello', varios: 'sellos', icono: '🛂', para: 'para tu pasaporte' },
  },
  progreso: { icono: '✈️', meta: '🏝️' },
  saludos: {
    inicio: '¡Hola! Prepara tu pasaporte. Elige un juego.',
    instalado: '¡Ya tienes Mi Pasaporte en tu pantalla!',
  },
  niveles: LEVELS,
  zonas: { titulo: '¿Dónde viajamos?', lista: REGIONS, porDefecto: 'world' },
  ajustesPorDefecto: { region: 'world', mapMode: 'globe' },
  juegos: [
    { id: 'quiz', tipo: 'elegir', titulo: '¿Qué país es?', icono: '🔤', color: 'blue', pista: 'Mira la bandera y elige el país' },
    { id: 'listen', tipo: 'escuchar', titulo: 'Escucha y toca', icono: '👂', color: 'green', pista: 'Escucha el país y toca su bandera',
      opciones: { decir: 'Toca la bandera de', esEste: 'Esa es', buscaOtro: 'Busca otra' } },
    { id: 'where', tipo: 'propio', modulo: './juegos/donde.js', titulo: '¿Dónde está?', icono: '📍', color: 'green', pista: 'Pon la bandera en el globo' },
    { id: 'continent', tipo: 'categoria', titulo: '¿De dónde es?', icono: '🗺️', color: 'amber', pista: 'Di en qué continente está',
      opciones: {
        campo: 'cont', grupos: CONTINENTS, pregunta: '¿De qué continente es?', titulo: '¡Gran viaje!',
        frase: (/** @type {any} */ e, /** @type {any} */ g) => (e.ccaa ? whereIs(e) : `${e.say} está en ${g.label}`),
      } },
    { id: 'puzzle', tipo: 'puzle', titulo: 'Puzle', icono: '🧩', color: 'purple', pista: 'Monta la bandera pieza a pieza',
      opciones: { montar: 'Monta la bandera' } },
    { id: 'memory', tipo: 'parejas', titulo: 'Parejas', icono: '🃏', color: 'teal', pista: 'Busca las banderas iguales',
      opciones: { decir: 'Busca las banderas iguales' } },
    { id: 'spell', tipo: 'escribir', titulo: 'Escribe el país', icono: '✏️', color: 'red', pista: 'Ordena las letras',
      opciones: { maxLetras: (/** @type {number} */ nivel) => (nivel <= 2 ? 8 : 11) } },
    { id: 'passport', tipo: 'propio', modulo: './juegos/pasaporte.js', titulo: 'Mi pasaporte', icono: '🛂', color: 'navy', pista: 'Todas las banderas y tus sellos' },
  ],
  ajustes: { probarVoz: { id: 'es', frase: 'Hola, esta es la bandera de' } },
  frases: { dondeEsta: whereIs },
};
