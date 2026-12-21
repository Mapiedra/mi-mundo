// @ts-check
// Trazos de las letras de imprenta, como se escriben en el cole en España. Hechos a mano.
//
// Mismo formato que las cifras de Mis Números: `strokes` va en ORDEN de escritura y cada trazo
// se recorre en el SENTIDO en que se escribe. `tip` es la pista que dice la voz.
// Un trazo sin longitud («h.01») es un punto: se hace con un toque.
//
// Mayúsculas: de y = 12 a la línea base, y = 130.  Minúsculas: el cuerpo va de 57 a 130, los
// palos altos (b, d, l…) suben a 10 y los que bajan (g, p, q…) llegan a 176.
// `ancho` es lo que ocupa cada letra. Para revisarlas: #/lab.

/** @typedef {{ tip: string, strokes: string[], ancho: number, y0?: number, alto?: number, techo?: number }} Letra
 *  techo: altura de la línea de pauta de arriba, si no es la de siempre */

/** El abecedario español: 27 letras. */
export const ABECEDARIO = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];

// Trozos que se repiten
const VIENTRE_A = 'M74,74 C68,63 58,57 46,57 C27,57 14,73 14,93 C14,113 27,129 46,129 C64,129 76,114 76,92';
const VIENTRE_B = 'C22,72 34,57 52,57 C70,57 84,72 84,93 C84,114 70,129 52,129 C38,129 28,121 22,108';

/** @type {Record<string, Letra>} */
const MAYUSCULAS = {
  A: { ancho: 100, tip: 'Baja a un lado, baja al otro y cruza', strokes: ['M50,12 L14,130', 'M50,12 L86,130', 'M28,88 L72,88'] },
  B: { ancho: 98, tip: 'Un palo y dos barrigas', strokes: ['M24,12 L24,130', 'M24,12 L46,12 C66,12 76,23 76,39 C76,55 64,67 44,67 C68,67 84,79 84,98 C84,118 68,130 46,130 L24,130'] },
  C: { ancho: 98, tip: 'Empieza arriba y haz una curva, sin cerrarla', strokes: ['M84,34 C76,20 64,11 51,11 C28,11 14,37 14,70 C14,103 28,129 51,129 C64,129 76,120 84,106'] },
  D: { ancho: 102, tip: 'Un palo y una barriga grande', strokes: ['M24,12 L24,130', 'M24,12 L42,12 C70,12 88,36 88,71 C88,106 70,130 42,130 L24,130'] },
  E: { ancho: 96, tip: 'Un palo y tres rayas: arriba, en medio y abajo', strokes: ['M24,12 L24,130', 'M24,12 L80,12', 'M24,70 L70,70', 'M24,130 L80,130'] },
  F: { ancho: 94, tip: 'Un palo y dos rayas: arriba y en medio', strokes: ['M24,12 L24,130', 'M24,12 L80,12', 'M24,70 L70,70'] },
  G: { ancho: 102, tip: 'Haz la curva, sube un poco y entra', strokes: ['M84,34 C76,20 64,11 51,11 C28,11 14,37 14,70 C14,103 28,129 51,129 C72,129 86,116 86,94 L86,76 L56,76'] },
  H: { ancho: 100, tip: 'Un palo, otro palo y una raya que los une', strokes: ['M20,12 L20,130', 'M80,12 L80,130', 'M20,70 L80,70'] },
  I: { ancho: 60, tip: 'Un palo de arriba abajo', strokes: ['M30,12 L30,130'] },
  J: { ancho: 86, tip: 'Baja y haz un gancho', strokes: ['M66,12 L66,94 C66,117 56,129 40,129 C26,129 17,121 14,106'] },
  K: { ancho: 98, tip: 'Un palo. Luego entra hasta el palo y sal', strokes: ['M24,12 L24,130', 'M80,12 L28,72 L84,130'] },
  L: { ancho: 94, tip: 'Baja y haz la raya', strokes: ['M24,12 L24,130 L80,130'] },
  M: { ancho: 124, tip: 'Un palo. Luego baja, sube y vuelve a bajar', strokes: ['M18,12 L18,130', 'M18,12 L62,88 L106,12 L106,130'] },
  N: { ancho: 104, tip: 'Un palo. Luego baja inclinado y sube recto', strokes: ['M20,12 L20,130', 'M20,12 L84,130 L84,12'] },
  Ñ: { ancho: 104, y0: -20, alto: 160, techo: 28, tip: 'Como la ene, y encima una ola', strokes: ['M20,28 L20,130', 'M20,28 L84,130 L84,28', 'M30,-5 C36,-17 45,-17 52,-10 C59,-3 68,-3 74,-15'] },
  O: { ancho: 112, tip: 'Empieza arriba y da la vuelta hasta cerrar', strokes: ['M56,11 C30,11 12,37 12,70 C12,103 30,129 56,129 C82,129 100,103 100,70 C100,37 82,11 56,11'] },
  P: { ancho: 96, tip: 'Un palo y una barriga arriba', strokes: ['M24,12 L24,130', 'M24,12 L48,12 C70,12 82,25 82,43 C82,61 70,74 48,74 L24,74'] },
  Q: { ancho: 114, tip: 'Un redondo y un rabito', strokes: ['M56,11 C30,11 12,37 12,70 C12,103 30,129 56,129 C82,129 100,103 100,70 C100,37 82,11 56,11', 'M68,96 L102,132'] },
  R: { ancho: 98, tip: 'Un palo, una barriga arriba y una pierna', strokes: ['M24,12 L24,130', 'M24,12 L48,12 C70,12 82,25 82,42 C82,59 70,71 48,71 L38,71 L84,130'] },
  S: { ancho: 98, tip: 'Una curva para un lado y otra para el otro', strokes: ['M79,28 C73,17 63,11 50,11 C32,11 20,22 20,39 C20,58 36,64 50,69 C66,75 82,83 82,101 C82,118 68,129 50,129 C35,129 23,121 17,108'] },
  T: { ancho: 100, tip: 'Una raya arriba y un palo hacia abajo', strokes: ['M14,12 L86,12', 'M50,12 L50,130'] },
  U: { ancho: 100, tip: 'Baja, haz la curva y sube', strokes: ['M18,12 L18,86 C18,114 30,129 50,129 C70,129 82,114 82,86 L82,12'] },
  V: { ancho: 100, tip: 'Baja inclinado y sube inclinado', strokes: ['M14,12 L50,130 L86,12'] },
  W: { ancho: 144, tip: 'Baja, sube, baja y sube', strokes: ['M12,12 L42,130 L72,44 L102,130 L132,12'] },
  X: { ancho: 100, tip: 'Una raya inclinada y otra que la cruza', strokes: ['M18,12 L82,130', 'M82,12 L18,130'] },
  Y: { ancho: 100, tip: 'Baja hasta el centro. Luego baja por el otro lado hasta el final', strokes: ['M16,12 L50,70', 'M84,12 L50,70 L50,130'] },
  Z: { ancho: 100, tip: 'Raya arriba, baja inclinado y raya abajo', strokes: ['M18,12 L82,12 L18,130 L84,130'] },
};

/** @type {Record<string, Letra>} */
const MINUSCULAS = {
  a: { ancho: 94, tip: 'Haz el redondo, sube y baja el palito', strokes: [`${VIENTRE_A} L76,57 L76,130`] },
  b: { ancho: 98, tip: 'Baja el palo, sube un poco y haz la barriga', strokes: [`M22,10 L22,130 L22,94 ${VIENTRE_B}`] },
  c: { ancho: 92, tip: 'Una curva, sin cerrarla', strokes: ['M78,72 C71,62 62,57 50,57 C30,57 16,73 16,93 C16,113 30,129 50,129 C62,129 71,124 78,114'] },
  d: { ancho: 94, tip: 'Haz el redondo, sube hasta arriba y baja', strokes: [`${VIENTRE_A} L76,10 L76,130`] },
  e: { ancho: 96, tip: 'Una raya, y da la vuelta sin cerrar', strokes: ['M18,93 L80,93 C80,71 67,57 49,57 C30,57 16,73 16,93 C16,113 30,129 50,129 C62,129 72,124 79,114'] },
  f: { ancho: 80, tip: 'Una curva arriba y baja. Luego cruza', strokes: ['M72,24 C68,14 61,10 53,10 C40,10 34,20 34,36 L34,130', 'M12,60 L60,60'] },
  g: { ancho: 94, tip: 'Haz el redondo, baja mucho y haz un gancho', strokes: [`${VIENTRE_A} L76,57 L76,146 C76,165 64,176 46,176 C33,176 23,171 17,161`] },
  h: { ancho: 98, tip: 'Baja el palo, sube un poco y haz el puente', strokes: ['M22,10 L22,130 L22,92 C22,70 34,57 50,57 C67,57 76,68 76,88 L76,130'] },
  i: { ancho: 56, tip: 'Un palito y un punto encima', strokes: ['M28,57 L28,130', 'M28,22 h.01'] },
  j: { ancho: 66, tip: 'Baja mucho y haz un gancho. Luego, el punto', strokes: ['M46,57 L46,146 C46,165 37,176 22,176 C17,176 12,175 8,172', 'M46,22 h.01'] },
  k: { ancho: 92, tip: 'Un palo. Luego entra hasta el palo y sal', strokes: ['M22,10 L22,130', 'M72,57 L26,98 L76,130'] },
  l: { ancho: 62, tip: 'Baja recto y termina con una curvita', strokes: ['M24,10 L24,110 C24,123 31,130 44,130'] },
  m: { ancho: 136, tip: 'Baja, sube y haz dos puentes', strokes: ['M18,57 L18,130 L18,90 C18,70 28,57 42,57 C58,57 67,68 67,88 L67,130 L67,90 C67,70 78,57 92,57 C108,57 117,68 117,88 L117,130'] },
  n: { ancho: 96, tip: 'Baja, sube y haz el puente', strokes: ['M20,57 L20,130 L20,92 C20,70 32,57 48,57 C66,57 76,68 76,88 L76,130'] },
  ñ: { ancho: 96, tip: 'Como la ene, y encima una ola', strokes: ['M20,57 L20,130 L20,92 C20,70 32,57 48,57 C66,57 76,68 76,88 L76,130', 'M26,24 C32,12 41,12 48,19 C55,26 64,26 70,14'] },
  o: { ancho: 100, tip: 'Empieza arriba y da la vuelta hasta cerrar', strokes: ['M50,57 C30,57 15,73 15,93 C15,113 30,129 50,129 C70,129 85,113 85,93 C85,73 70,57 50,57'] },
  p: { ancho: 98, tip: 'Baja mucho, sube y haz la barriga', strokes: [`M22,57 L22,176 L22,94 ${VIENTRE_B}`] },
  q: { ancho: 94, tip: 'Haz el redondo, sube y baja mucho', strokes: [`${VIENTRE_A} L76,57 L76,176`] },
  r: { ancho: 82, tip: 'Baja, sube y haz una curvita', strokes: ['M22,57 L22,130 L22,92 C22,70 34,57 52,57 C59,57 65,59 70,63'] },
  s: { ancho: 90, tip: 'Una curva para un lado y otra para el otro', strokes: ['M71,69 C65,61 57,57 46,57 C31,57 21,64 21,75 C21,88 34,90 46,93 C60,96 73,100 73,112 C73,123 61,130 46,130 C33,130 23,125 17,116'] },
  t: { ancho: 80, tip: 'Baja y termina con una curvita. Luego cruza', strokes: ['M34,20 L34,108 C34,123 41,130 53,130 C59,130 64,128 68,125', 'M12,60 L62,60'] },
  u: { ancho: 96, tip: 'Baja, haz la curva, sube y baja', strokes: ['M20,57 L20,98 C20,118 30,130 46,130 C64,130 76,116 76,96 L76,57 L76,130'] },
  v: { ancho: 92, tip: 'Baja inclinado y sube inclinado', strokes: ['M14,57 L46,130 L78,57'] },
  w: { ancho: 124, tip: 'Baja, sube, baja y sube', strokes: ['M12,57 L36,130 L62,70 L88,130 L112,57'] },
  x: { ancho: 92, tip: 'Una raya inclinada y otra que la cruza', strokes: ['M18,57 L74,130', 'M74,57 L18,130'] },
  y: { ancho: 96, tip: 'Baja hasta el centro. Luego baja por el otro lado hasta el final', strokes: ['M16,57 L49,130', 'M80,57 L30,176'] },
  z: { ancho: 94, tip: 'Raya arriba, baja inclinado y raya abajo', strokes: ['M18,57 L74,57 L18,130 L78,130'] },
};
for (const l of Object.values(MINUSCULAS)) { l.y0 = 0; l.alto = 186; }

// ---------- Vocales con tilde y ü: solo para escribir nombres (Lucía, José…) ----------
/** Centro de cada vocal, para poner la tilde encima. @type {Record<string, number>} */
const CENTRO = { A: 50, E: 52, I: 30, O: 56, U: 50, a: 46, e: 49, i: 28, o: 50, u: 48 };
/** @type {Record<string, Letra>} */
const CON_TILDE = {};
/** @param {string} con @param {string} base */
function acentuar(con, base) {
  const may = base < 'a', x = CENTRO[base], g = (may ? MAYUSCULAS : MINUSCULAS)[base];
  const trazos = base === 'i' ? g.strokes.slice(0, 1) : g.strokes; // la í no lleva punto
  const y = may ? -38 : 10;
  const encima = con === 'Ü' || con === 'ü'
    ? [`M${x - 17},${y + 8} h.01`, `M${x + 17},${y + 8} h.01`]
    : [`M${x + 12},${y} L${x - 6},${y + 20}`];
  CON_TILDE[con] = {
    ...g, ...(may ? { y0: -42, alto: 182 } : {}),
    tip: encima.length > 1 ? 'Y dos puntos encima' : 'Y la tilde encima, de arriba abajo',
    strokes: [...trazos, ...encima],
  };
}
[...'ÁÉÍÓÚÜáéíóúü'].forEach((c, i) => acentuar(c, 'AEIOUUaeiouu'[i]));

/** Todos los dibujos, por carácter. @type {Record<string, Letra>} */
export const GLIFOS = { ...MAYUSCULAS, ...MINUSCULAS, ...CON_TILDE };
