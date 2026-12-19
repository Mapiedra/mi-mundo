// @ts-check
// Mi Garaje de Marcas: juegos con logotipos de coches.
// Esta declaración es todo lo que necesita el motor (../core/motor.js).

/** @type {import('../core/tipos.d.js').Paquete} */
export default {
  id: 'mi-garage',
  nombre: 'Mi Garaje de Marcas',
  corto: 'Mi Garaje',
  clave: 'mi-garage:v1', // no cambiarla: ahí están las estrellas ya ganadas
  forma: 'cuadrada',
  tema: { principal: '#2e6da4', suave: '#dce8f3', borde: '#bcd3e9' },
  coleccion: {
    cargar: async () => (await import('./datos/marcas.js')).BRANDS,
    imagen: (m) => `assets/logos/${m.slug}.png`,
    cosa: 'marca',
    premio: { uno: 'estrella', varios: 'estrellas', icono: '⭐' },
    minimo: 4,
  },
  progreso: { icono: '🚗', meta: '🏁' },
  saludos: {
    inicio: '¡Hola! Bienvenido a tu garaje. Elige un juego.',
    instalado: '¡Ya tienes Mi Garaje en tu pantalla!',
  },
  // Cada nivel incluye las marcas de los anteriores
  niveles: [
    { id: 1, label: 'Fácil', icon: '⭐', hint: 'Las marcas de siempre' },
    { id: 2, label: 'Medio', icon: '⭐⭐', hint: 'Más marcas que se ven en España' },
    { id: 3, label: 'Difícil', icon: '⭐⭐⭐', hint: 'Deportivos, lujo y americanos' },
  ],
  juegos: [
    { id: 'quiz', tipo: 'elegir', titulo: '¿Cuál es?', icono: '🔤', color: 'blue', pista: 'Mira el logo y elige el nombre' },
    { id: 'listen', tipo: 'escuchar', titulo: 'Escucha y toca', icono: '👂', color: 'green', pista: 'Escucha la marca y toca su logo' },
    { id: 'puzzle', tipo: 'puzle', titulo: 'Puzle', icono: '🧩', color: 'amber', pista: 'Monta el logo pieza a pieza' },
    { id: 'memory', tipo: 'parejas', titulo: 'Parejas', icono: '🃏', color: 'purple', pista: 'Busca los logos iguales',
      opciones: { decir: 'Busca los logos iguales' } },
    { id: 'spell', tipo: 'escribir', titulo: 'Escribe la marca', icono: '✏️', color: 'teal', pista: 'Ordena las letras' },
    { id: 'garage', tipo: 'album', titulo: 'Mi garaje', icono: '🏠', color: 'red', pista: 'Todas tus marcas y estrellas',
      opciones: { decir: 'Este es tu garaje', vacio: 'Toca un logo para escucharlo' } },
  ],
  ajustes: {
    elegirElementos: true, // en Ajustes se pueden quitar marcas
    probarVoz: { id: 'volkswagen', frase: 'Hola, esto es' },
  },
};
