// @ts-check
// Los conceptos, por familias y de dos en dos. Cada uno lleva el número de su pictograma de ARASAAC
// (assets/pictos/<id>.png; los descarga scripts/fetch-pictos.mjs). Datos puros: también los lee Node.

/**
 * @typedef {Object} Concepto
 * @property {string} id
 * @property {string} name        «dentro», «abierto»
 * @property {string} say
 * @property {number} picto       número en ARASAAC
 * @property {string} fam         familia
 * @property {string} par         la pareja con la que se trabaja (id del primero de los dos)
 * @property {string} [contrario] solo si los dos de la pareja son contrarios
 * @property {string[]} confunde  conceptos que podrían ser verdad a la vez: nunca se ofrecen juntos
 * @property {string} sub
 * @property {boolean} sinEs
 */

export const FAMILIAS = [
  { id: 'donde', label: 'Dónde está', icon: '📦', color: 'amber', hint: 'Dentro, arriba, delante…', pregunta: '¿Dónde está?' },
  { id: 'como', label: 'Cómo es', icon: '📏', color: 'blue', hint: 'Grande, largo, alto…', pregunta: '¿Cómo es?' },
  { id: 'cuanto', label: 'Cuánto hay', icon: '🍎', color: 'red', hint: 'Lleno, mucho, todos…', pregunta: '¿Cuánto hay?' },
  { id: 'estado', label: 'Cómo está', icon: '🚪', color: 'teal', hint: 'Abierto, limpio, frío…', pregunta: '¿Cómo está?' },
  { id: 'pasa', label: 'Qué pasa', icon: '🏃', color: 'green', hint: 'Subir, entrar, rápido…', pregunta: '¿Qué pasa?' },
  { id: 'cuando', label: 'Cuándo', icon: '🌙', color: 'navy', hint: 'Día, primero, antes…', pregunta: '¿Cuándo?' },
  { id: 'siento', label: 'Cómo me siento', icon: '😊', color: 'purple', hint: 'Contento, triste…', pregunta: '¿Cómo se siente?' },
];

// «nombre número / nombre número»; con «+» en vez de «/» van juntos pero no son contrarios
const LISTA = {
  donde: 'dentro 5439 / fuera 5475 · arriba 5388 / abajo 5355 · encima 5451 / debajo 5437 · delante 5438 / detrás 5443 · al lado 5367 / entre 7765 · cerca 30383 / lejos 30385 · izquierda 9203 / derecha 9202',
  como: 'grande 4658 / pequeño 4716 · largo 4675 / corto 4615 · alto 4557 / bajo 4571 · igual 4667 / diferente 4628 · grueso 37063 / fino 37064 · ancho 8022 / estrecho 8116 · pesado 27025 / ligero 26889',
  cuanto: 'lleno 4688 / vacío 4767 · mucho 40006 / poco 40005 · todos 5596 / ninguno 5800 · entero 5455 / mitad 19570 · más 5508 / menos 5512',
  estado: 'abierto 4549 / cerrado 4596 · encendido 4640 / apagado 8252 · limpio 4680 / sucio 4750 · mojado 4697 / seco 4741 · frío 4652 / caliente 4583 · ordenado 4707 / desordenado 4627 · nuevo 4705 / viejo 4770 · duro 4637 / blando 4578',
  pasa: 'subir 6617 / bajar 6053 · entrar 6491 / salir 6606 · rápido 5306 / lento 4676 · ruido 36165 / silencio 5936',
  cuando: 'día 26799 / noche 26997 · primero 37753 / último 37751 · antes 32745 / después 32749',
  siento: 'contento 31923 / triste 31939 · enfadado 31884 / tranquilo 37828 · asustado 31896 + cansado 31925',
};

// Grupos que pueden ser verdad a la vez (el contrario de cada uno sí se ofrece siempre)
const CONFUNDEN = [
  ['arriba', 'encima'], ['abajo', 'debajo'], ...['delante', 'detras', 'al-lado', 'entre', 'cerca', 'lejos', 'izquierda', 'derecha'].map((x) => ['abajo', x]), ['dentro', 'arriba'], ['dentro', 'abajo'],
  // cerca y fuera podrían decirse de casi todo; los lados, de lo que está al lado, entre, cerca, lejos o detrás
  ...['al-lado', 'fuera', 'delante', 'detras', 'entre', 'encima', 'debajo', 'dentro', 'izquierda', 'derecha'].map((x) => ['cerca', x]),
  ...['abajo', 'delante', 'detras', 'entre', 'al-lado', 'izquierda', 'derecha', 'lejos'].map((x) => ['fuera', x]),
  ...['al-lado', 'entre', 'lejos', 'detras'].flatMap((x) => [['izquierda', x], ['derecha', x]]), ['al-lado', 'detras'],
  ['grande', 'alto', 'ancho', 'grueso', 'largo', 'pesado'], ['pequeno', 'bajo', 'estrecho', 'fino', 'corto', 'ligero'],
  // un lápiz largo también es fino, y una torre alta, estrecha
  ...['fino', 'estrecho'].flatMap((x) => [['largo', x], ['alto', x]]), ...['grueso', 'ancho'].flatMap((x) => [['corto', x], ['bajo', x]]),
  ['lleno', 'mucho', 'mas', 'todos', 'entero'], ['vacio', 'poco', 'menos', 'ninguno', 'mitad'],
  ['limpio', 'nuevo', 'ordenado', 'seco'], ['sucio', 'viejo', 'desordenado', 'mojado'], ['caliente', 'encendido'], ['frio', 'apagado', 'mojado'], ['caliente', 'mojado'],
  ['primero', 'antes'], ['ultimo', 'despues'], ['triste', 'cansado', 'asustado'], ['tranquilo', 'contento', 'cansado'],
];

/** «detrás» → «detras», «al lado» → «al-lado»: para la dirección, los premios y los archivos. @param {string} t */
const idDe = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ /g, '-');

/** @type {Concepto[]} */
export const CONCEPTOS = Object.entries(LISTA).flatMap(([fam, t]) => t.split(' · ').flatMap((p) => {
  const contrarios = p.includes(' / ');
  const dos = p.split(/ [/+] /).map((x) => { const [, name, n] = /** @type {RegExpExecArray} */ (/^(.+) (\d+)$/.exec(x)); return { id: idDe(name), name, picto: Number(n) }; });
  return dos.map((c, i) => {
    const otro = dos[1 - i].id;
    const confunde = [...new Set(CONFUNDEN.filter((g) => g.includes(c.id)).flat())].filter((x) => x !== c.id && x !== otro);
    return { ...c, say: c.name, fam, sub: fam, par: dos[0].id, ...(contrarios ? { contrario: otro } : {}), confunde, sinEs: true };
  });
}));

/** @type {Record<string, Concepto>} */
export const POR_ID = Object.fromEntries(CONCEPTOS.map((c) => [c.id, c]));
/** Las dos de una pareja. @param {string} par */
export const deLaPareja = (par) => CONCEPTOS.filter((c) => c.par === par);
