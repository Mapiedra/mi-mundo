// @ts-check
// Las palabras, por pasos de dificultad. Cada una: sílabas, dibujo (emoji del sistema, no se
// descarga nada) y tema. Los emojis son de 2018 o antes, para que salgan en tablets con unos años,
// y no se repite ninguno: en «Parejas» no puede haber dos dibujos iguales.
import { sinTilde } from '../../core/componentes/letras.js';
import { settings } from '../../core/lib/almacen.js';
import { cargarFamilia } from './familia.js';

/**
 * Una palabra de la colección.
 * `paso` y no `level`: en esta app el nivel es la cantidad de ayuda.
 * @typedef {Object} Palabra
 * @property {string} id
 * @property {string} name         como se escribe en minúsculas («pingüino»; «Luna» si es un nombre)
 * @property {string} say
 * @property {string[]} silabas
 * @property {string} e            emoji
 * @property {string} [foto]       foto propia (solo en este dispositivo)
 * @property {number} paso         1 a 7; 0, las de la familia
 * @property {string} tema
 * @property {string} sub          el tema, para que las opciones incorrectas sean del mismo
 * @property {string[]} similar    palabras que se parecen (pato, gato)
 * @property {boolean} sinEs
 */

/** Temas: las pestañas del álbum. */
export const TEMAS = [
  { id: 'gente', label: 'Gente', icon: '👪', color: 'purple' },
  { id: 'animales', label: 'Animales', icon: '🐾', color: 'green' },
  { id: 'comida', label: 'Comida', icon: '🍽️', color: 'red' },
  { id: 'casa', label: 'Casa', icon: '🏠', color: 'amber' },
  { id: 'cuerpo', label: 'Cuerpo', icon: '👕', color: 'blue' },
  { id: 'transportes', label: 'Viajes', icon: '🚦', color: 'teal' },
  { id: 'naturaleza', label: 'Campo', icon: '🌳', color: 'green' },
  { id: 'juegos', label: 'Juegos', icon: '🎨', color: 'navy' },
];

/** Paso → tema → «sí-la-bas emoji». @type {Record<string, string>[]} */
const LISTA = [
  // 1 · Dos sílabas directas con m, p, l, s, t, n y d (y mamá y papá, que son las primeras que se escriben)
  { gente: 'ma-má 👩 pa-pá 👨', animales: 'mo-no 🐵 pa-to 🦆 o-so 🐻', comida: 'so-pa 🍲 la-ta 🥫', casa: 'lu-pa 🔍 pi-la 🔋 te-le 📺 la-na 🧶',
    cuerpo: 'ma-no ✋ de-do ☝️', transportes: 'mo-to 🏍️', naturaleza: 'lu-na 🌙 pi-no 🌲 se-ta 🍄', juegos: 'da-do 🎲 ma-pa 🗺️ no-ta 🎵' },
  // 2 · Dos sílabas directas con más consonantes
  { gente: 'ma-go 🧙', animales: 'ga-to 🐱 va-ca 🐮 ra-na 🐸 lo-bo 🐺 to-ro 🐂', comida: 'pe-ra 🍐 u-va 🍇', casa: 'ca-sa 🏠 ca-ma 🛏️ ve-la 🕯️ ca-ja 📦',
    cuerpo: 'bo-ca 👄 bo-ta 👢 o-jo 👁️', naturaleza: 'ro-sa 🌹 nu-be ☁️', juegos: 'co-pa 🏆 fo-to 📷 ci-ne 🎬' },
  // 3 · Tres sílabas directas
  { gente: 'pa-ya-so 🤡 si-re-na 🧜‍♀️', animales: 'ji-ra-fa 🦒 pa-lo-ma 🕊️ go-ri-la 🦍 co-ne-jo 🐰 a-be-ja 🐝 o-ve-ja 🐑 ko-a-la 🐨', comida: 'to-ma-te 🍅 pa-ta-ta 🥔 ce-re-za 🍒 pe-pi-no 🥒 ba-ti-do 🥤',
    cuerpo: 'za-pa-to 👞 ca-mi-sa 👔 co-ro-na 👑', transportes: 'ma-le-ta 🧳', juegos: 'pe-lo-ta ⚽ re-ga-lo 🎁' },
  // 4 · Dos consonantes juntas: sílabas trabadas (tren) y cerradas (sol)
  { animales: 'pez 🐟 ti-gre 🐯 pul-po 🐙 ca-bra 🐐 ce-bra 🦓 tor-tu-ga 🐢 cer-do 🐷 ser-pien-te 🐍 can-gre-jo 🦀', comida: 'pan 🍞 fre-sa 🍓 man-za-na 🍎 na-ran-ja 🍊 tar-ta 🎂',
    cuerpo: 're-loj ⌚ dien-te 🦷', transportes: 'tren 🚂 bar-co 🚢 puen-te 🌉', naturaleza: 'sol ☀️ flor 🌸 is-la 🏝️', juegos: 'li-bro 📖 glo-bo 🎈 ro-bot 🤖 tam-bor 🥁' },
  // 5 · Con truco: ch, ll, rr, qu, gu y la h, que no suena
  { gente: 'ha-da 🧚', animales: 'pe-rro 🐶 zo-rro 🦊 ga-lli-na 🐔 ca-ba-llo 🐴 ba-lle-na 🐳 hor-mi-ga 🐜 mos-qui-to 🦟', comida: 'le-che 🥛 que-so 🧀 ga-lle-ta 🍪 he-la-do 🍦 hue-vo 🥚 cho-co-la-te 🍫', casa: 'lla-ve 🔑 cu-cha-ra 🥄 bom-bi-lla 💡',
    transportes: 'co-che 🚗 co-he-te 🚀', naturaleza: 'no-che 🌃 llu-via 🌧️ es-tre-lla ⭐ ho-ja 🍃', juegos: 'mo-chi-la 🎒 gui-ta-rra 🎸' },
  // 6 · Tilde, ñ y diéresis
  { gente: 'ni-ño 👦 ni-ña 👧', animales: 'a-ra-ña 🕷️ le-ón 🦁 ra-tón 🐭 del-fín 🐬 ti-bu-rón 🦈 dra-gón 🐲 pin-güi-no 🐧', comida: 'pi-ña 🍍 li-món 🍋 ca-fé ☕ san-dí-a 🍉 plá-ta-no 🍌', casa: 'ba-ño 🛁 so-fá 🛋️ ja-bón 🧼 te-lé-fo-no ☎️',
    cuerpo: 'co-ra-zón ❤️', transportes: 'a-vión ✈️ ca-mión 🚚 au-to-bús 🚌', naturaleza: 'mon-ta-ña ⛰️ ár-bol 🌳 vol-cán 🌋', juegos: 'lá-piz ✏️ ba-lón 🏀 vio-lín 🎻' },
  // 7 · Largas: cuatro sílabas o más
  { gente: 'as-tro-nau-ta 👩‍🚀', animales: 'ma-ri-po-sa 🦋 e-le-fan-te 🐘 di-no-sau-rio 🦕 u-ni-cor-nio 🦄 hi-po-pó-ta-mo 🦛 ri-no-ce-ron-te 🦏 co-co-dri-lo 🐊 mur-cié-la-go 🦇', comida: 'ham-bur-gue-sa 🍔 za-na-ho-ria 🥕 ca-ra-me-lo 🍬 ca-la-ba-za 🎃 a-gua-ca-te 🥑 pa-lo-mi-tas 🍿', casa: 'or-de-na-dor 💻',
    transportes: 'bi-ci-cle-ta 🚲 he-li-cóp-te-ro 🚁 am-bu-lan-cia 🚑 se-má-fo-ro 🚦' },
];

/** Los grupos que se eligen en el inicio: siete pasos, la familia y todas. */
export const GRUPOS = [
  { id: 'p1', paso: 1, label: 'Primeras', icon: '✋', color: 'green', hint: 'mano, luna, pato' },
  { id: 'p2', paso: 2, label: 'Cortas', icon: '🐱', color: 'teal', hint: 'gato, casa, nube' },
  { id: 'p3', paso: 3, label: 'De tres', icon: '🍅', color: 'red', hint: 'tomate, pelota' },
  { id: 'p4', paso: 4, label: 'Más letras', icon: '🚂', color: 'amber', hint: 'sol, tren, globo' },
  { id: 'p5', paso: 5, label: 'Con truco', icon: '🚗', color: 'blue', hint: 'coche, perro, queso' },
  { id: 'p6', paso: 6, label: 'Tilde y ñ', icon: '🍍', color: 'amber', hint: 'piña, león, avión' },
  { id: 'p7', paso: 7, label: 'Largas', icon: '🚁', color: 'purple', hint: 'mariposa, elefante' },
  { id: 'familia', paso: 0, label: 'Mi familia', icon: '👪', color: 'red', hint: 'Tus palabras' },
  { id: 'todas', paso: -1, label: 'Todas', icon: '🌈', color: 'navy', hint: 'Fáciles y difíciles' },
];
/** ¿Es del grupo? «Mi familia» son las palabras propias, el nombre, mamá y papá. @param {string} id @param {Palabra} p */
export function esDelGrupo(id, p) {
  if (id === 'familia') return !p.paso || p.id === 'mamá' || p.id === 'papá';
  if (id === 'todas') return p.paso > 0;
  return p.paso === Number(id.slice(1));
}
/** Grupo elegido en el inicio. */
export const grupo = () => GRUPOS.find((g) => g.id === settings.get('grupo')) || GRUPOS[0];

export const LEVELS = [
  { id: 1, label: 'Con modelo', icon: '⭐', hint: 'Se ve la palabra' },
  { id: 2, label: 'Con pista', icon: '⭐⭐', hint: 'Menos ayuda' },
  { id: 3, label: 'Yo solo', icon: '⭐⭐⭐', hint: 'Solo la silueta' },
  { id: 4, label: 'De memoria', icon: '⭐⭐⭐⭐', hint: 'Escucha y escribe' },
];

/** Cuántas letras hay que cambiar, poner o quitar para pasar de una palabra a otra. @param {string} a @param {string} b */
function distancia(a, b) {
  let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    fila = nueva;
  }
  return fila[b.length];
}

/** Las de la app y las de la familia. @type {Palabra[]} */
let actuales = [];
/** @param {{ silabas: string[], name?: string, id?: string, e: string, foto?: string, paso: number, tema: string }} d @returns {Palabra} */
function crear({ silabas, name = silabas.join(''), id = name, e, foto, paso, tema }) {
  /** @type {string[] | null} */
  let parecidas = null;
  return {
    id, name, say: name, silabas, e, foto, paso, tema, sub: tema, sinEs: true,
    get similar() {
      const yo = sinTilde(name.toLowerCase());
      return parecidas ??= actuales.filter((p) => p.id !== id && p.paso && Math.abs(p.name.length - name.length) <= 1
        && distancia(yo, sinTilde(p.name)) <= (name.length > 5 ? 3 : 2)).map((p) => p.id);
    },
  };
}

/** @type {Palabra[]} */
export const PALABRAS = LISTA.flatMap((temas, i) => Object.entries(temas).flatMap(([tema, texto]) => {
  const t = texto.split(' ');
  return Array.from({ length: t.length / 2 }, (_, k) => crear({ silabas: t[k * 2].split('-'), e: t[k * 2 + 1], paso: i + 1, tema }));
}));

/** La colección entera. */
export async function cargar() {
  const familia = (await cargarFamilia()).map((f) => crear({ ...f, paso: 0, tema: 'gente' }));
  actuales = [...PALABRAS, ...familia];
  return actuales;
}
