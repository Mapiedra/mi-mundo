// @ts-check
// Continentes, zonas y niveles de Mi Pasaporte (los usa paquete.js y los juegos propios).

export const CONTINENTS = [
  { id: 'europa', label: 'Europa', icon: '🏰', color: 'blue' },
  { id: 'america', label: 'América', icon: '🌎', color: 'green' },
  { id: 'asia', label: 'Asia', icon: '🏯', color: 'red' },
  { id: 'africa', label: 'África', icon: '🦁', color: 'amber' },
  { id: 'oceania', label: 'Oceanía', icon: '🐨', color: 'teal' },
];
/** @param {string} id */
export const contOf = (id) => /** @type {typeof CONTINENTS[number]} */ (CONTINENTS.find((c) => c.id === id));

/** «Galicia está en el norte de España» / «Japón está en Asia». */
const ZONE = /** @type {Record<string, string>} */ ({ Norte: 'el norte', Sur: 'el sur', Este: 'el este', Centro: 'el centro', Islas: 'las islas' });
/** @param {any} c */
export function whereIs(c) {
  if (c.ccaa) return `${c.say} está en ${ZONE[c.sub] || c.sub} de España`;
  return c.terr ? c.say : `${c.say} está en ${contOf(c.cont).label}`;
}

/** @type {import('../../core/tipos.d.js').Zona[]} */
export const REGIONS = [
  { id: 'world', label: 'Todo el mundo', icon: '🌍', test: (x) => !x.ccaa },
  ...CONTINENTS.map((c) => ({ ...c, test: (/** @type {any} */ x) => !x.ccaa && x.cont === c.id, continent: true })),
  { id: 'es', label: 'Hablan español', icon: '💬', test: (x) => x.groups.includes('es') },
  { id: 'eu', label: 'Unión Europea', icon: '⭐', test: (x) => x.groups.includes('eu') },
  // Comunidades y ciudades autónomas: se comportan como un «continente» con sus zonas (Norte, Sur…)
  { id: 'espana', label: 'España', icon: '🇪🇸', color: 'red', test: (x) => !!x.ccaa, continent: true, place: 'España', hint: 'Comunidades autónomas', cosa: 'comunidad' },
];

/** @type {import('../../core/tipos.d.js').Nivel[]} */
export const LEVELS = [
  { id: 1, label: 'Fácil', icon: '⭐', hint: 'Las banderas más conocidas' },
  { id: 2, label: 'Medio', icon: '⭐⭐', hint: 'Muchos más países' },
  { id: 3, label: 'Difícil', icon: '⭐⭐⭐', hint: 'Todos los países del mundo' },
  { id: 4, label: 'Experto', icon: '🏆', hint: 'Países, territorios y banderas que se parecen' },
];
