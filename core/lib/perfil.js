// @ts-check
// Perfil común a todos los juegos de Mi Mundo: el nombre del niño y el control parental.
// Se guarda en localStorage['mi-mundo:v1'] (mismo dominio para todos los juegos).
const KEY = 'mi-mundo:v1';

/**
 * @typedef {Object} Parental
 * @property {'pulsacion'|'pin'|'suma'} puerta   cómo se entra en Ajustes
 * @property {string|null} pinHash               hash del PIN (nunca el PIN en claro)
 * @property {number} limite                     minutos por sesión (0 = sin límite)
 * @property {string[]} ocultos                  juegos que no aparecen en el centro
 * @property {boolean} pantallaCompleta          pedir pantalla completa al empezar
 */

/** @type {{ nombre: string, parental: Parental }} */
const DEFAULTS = {
  nombre: '',
  parental: { puerta: 'pulsacion', pinHash: null, limite: 0, ocultos: [], pantallaCompleta: true },
};

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...DEFAULTS, ...raw, parental: { ...DEFAULTS.parental, ...(raw.parental || {}) } };
  } catch { return structuredClone(DEFAULTS); }
}
let state = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* en memoria */ } };

export const perfil = {
  /** Vuelve a leer (otro juego puede haberlo cambiado). */
  recargar() { state = load(); },
  get nombre() { return state.nombre; },
  /** @param {string} n */
  set nombre(n) { state.nombre = String(n || '').trim().slice(0, 20); save(); },
  get parental() { return state.parental; },
  /** @param {Partial<Parental>} cambios */
  setParental(cambios) { state.parental = { ...state.parental, ...cambios }; save(); },
};

/** ¿Se llegó a este juego desde el centro? (lo apunta el centro al tocar una tarjeta) */
export const vieneDeMiMundo = () => sessionStorage.getItem('desde-mi-mundo') === '1';

/**
 * ¿Hay que ofrecer 🌍 para ir a Mi Mundo? Sí si se llegó desde el centro y también si en este
 * dispositivo ya se usa Mi Mundo (hay nombre): a un juego se entra además por los accesos directos
 * del icono, por su propio icono o por un enlace, y desde ahí también hay que poder cambiar de app.
 */
export const hayMiMundo = () => vieneDeMiMundo() || !!state.nombre;

/** «El mundo de Miguel» o «Mi Mundo» si aún no hay nombre. */
export const nombreMundo = () => (state.nombre ? `El mundo de ${state.nombre}` : 'Mi Mundo');

/** «, Miguel» para colar en frases de ánimo («¡Muy bien, Miguel!»), o vacío. */
export const coletilla = () => (state.nombre ? `, ${state.nombre}` : '');
