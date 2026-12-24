// @ts-check
// Cosas de verdad con forma de… Dibujos propios, hechos sobre el contorno EXACTO de su forma: si una cosa no
// tiene justo esa forma, no entra. Todo va en las unidades de la forma (140 × 140); `giro` la gira desde el centro.

/**
 * @typedef {Object} Objeto
 * @property {string} id
 * @property {string} name     «reloj»
 * @property {string} say      «el reloj»
 * @property {string} forma    id de su forma
 * @property {string} color    el de la forma
 * @property {string} [detras]   SVG por detrás de la forma
 * @property {string} [encima]   SVG por delante
 * @property {number} [giro]
 * @property {[number, number, number, number]} [caja]   lo que se ve; por defecto, la forma con un poco de aire
 * @property {string[]} dentro   otras formas que se ven en el dibujo: si se preguntan, esta cosa no sale
 */
import { CARAS_CUBO, TAPA_CILINDRO } from './formas.js';

/** @type {[string, string, string, Partial<Objeto>][]}  forma, cosa, color y dibujo */
const LISTA = [
  // Las primeras
  ['circulo', 'el reloj', '#fffdf6', { encima: `<g stroke-width="5"><path d="M70,20V30M70,110V120M20,70H30M110,70H120"/><path d="M70,70V38" stroke-width="6"/><path d="M70,70L92,82" stroke-width="6"/></g><circle cx="70" cy="70" r="4" fill="#2b2b33"/>` }],
  ['circulo', 'la moneda', '#f3c33c', { encima: `<circle cx="70" cy="70" r="46" fill="none" stroke="#b98a14"/><path d="M58,50L73,40V100M56,100H90" stroke-width="9" stroke="#8a6508"/>` }],
  ['circulo', 'el plato', '#eaf2fb', { encima: `<circle cx="70" cy="70" r="37" fill="#fff" stroke="#8fb0d3"/>` }],
  ['cuadrado', 'la ventana', '#bfe3f7', { encima: `<path d="M70,16V124M16,70H124" stroke="#7a4a21" stroke-width="8"/><rect x="16" y="16" width="108" height="108" fill="none" stroke="#7a4a21" stroke-width="9"/><path d="M28,54L52,30M84,108L108,84" stroke="#fff" stroke-width="5"/><path d="M8,130H132" stroke="#7a4a21" stroke-width="9"/>` }],
  ['cuadrado', 'el azulejo', '#e8f1fa', { dentro: ['circulo'], encima: `<g fill="#3d85c6" stroke="none"><path d="M70,68C50,54 54,34 70,26C86,34 90,54 70,68Z"/><path d="M70,72C50,86 54,106 70,114C86,106 90,86 70,72Z"/><path d="M68,70C54,50 34,54 26,70C34,86 54,90 68,70Z"/><path d="M72,70C86,50 106,54 114,70C106,86 86,90 72,70Z"/></g><circle cx="70" cy="70" r="8" fill="#f3c33c" stroke="none"/>` }],
  ['cuadrado', 'el tablero', '#f6e3c0', { encima: `<g fill="#6b4226" stroke="none">${[0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3].filter((x) => (x + y) % 2).map((x) => `<rect x="${16 + x * 27}" y="${16 + y * 27}" width="27" height="27"/>`)).join('')}</g><rect x="16" y="16" width="108" height="108" fill="none"/>` }],
  ['triangulo', 'la pizza', '#f9cf5a', { giro: 180, dentro: ['circulo'], encima: `<path d="M10,14H130" stroke="#2b2b33" stroke-width="19"/><path d="M10,14H130" stroke="#c98338" stroke-width="12"/><g fill="#d6453d" stroke="#9c2b25" stroke-width="3"><circle cx="50" cy="42" r="10"/><circle cx="87" cy="45" r="10"/><circle cx="69" cy="78" r="9"/></g>` }],
  ['triangulo', 'la señal', '#fff', { encima: `<path d="M70,16L8,123.4H132Z" fill="none" stroke="#2b2b33" stroke-width="7"/><path d="M70,33L23,115H117Z" fill="none" stroke="#d6362f" stroke-width="12"/><path d="M70,58V86M70,100V101" stroke-width="10"/>` }],
  ['triangulo', 'la tienda de campaña', '#ef8b3a', { encima: `<path d="M70,60L46,123.4H94Z" fill="#7b3f14"/><path d="M70,60L60,123.4L46,123.4Z" fill="#f9b67a"/><path d="M70,16V6"/>`, detras: `<path d="M-6,127H146" stroke="#5f9e3a" stroke-width="8"/>` }],
  ['rectangulo', 'la puerta', '#b5713a', { dentro: ['cuadrado'], giro: 90, encima: `<path d="M45,22H95V60H45ZM45,74H95V118H45Z" fill="#c98a52" stroke="#6b3f1c" stroke-width="3"/><path d="M99,66V78" stroke="#f3c33c" stroke-width="7"/>` }],
  ['rectangulo', 'el móvil', '#33384a', { giro: 90, encima: `<rect x="40" y="19" width="60" height="96" fill="#9fd6f2" stroke="none"/><path d="M62,124H78" stroke="#fff"/><path d="M50,34H90M50,48H78" stroke="#fff" stroke-width="6"/>` }],
  ['rectangulo', 'el billete', '#9fd19a', { encima: `<rect x="17" y="42" width="106" height="56" fill="none" stroke="#4d8a49" stroke-width="3"/><path d="M50,60L60,53V87M84,53C74,53 72,62 72,70C72,78 74,87 84,87C94,87 96,78 96,70C96,62 94,53 84,53Z" stroke="#2f6b2c" stroke-width="7"/>` }],
  // Nuevas
  ['ovalo', 'el espejo', '#cfeaf7', { giro: 90, caja: [-26, -10, 192, 192], detras: `<path d="M69,130V172" stroke="#2b2b33" stroke-width="20"/><path d="M69,130V172" stroke="#c45ea5" stroke-width="12"/>`, encima: `<ellipse cx="69" cy="70" rx="41" ry="62" fill="none" stroke="#2b2b33" stroke-width="13"/><ellipse cx="69" cy="70" rx="41" ry="62" fill="none" stroke="#c45ea5" stroke-width="7"/><path d="M50,62L68,38M54,84L84,46" stroke="#fff" stroke-width="5"/>` }],
  ['ovalo', 'la bandeja', '#c3cad6', { detras: `<path d="M12,58H-6V84H12M128,58H146V84H128" fill="none" stroke-width="7"/>`, encima: `<ellipse cx="70" cy="71" rx="47" ry="27" fill="#dfe4ec" stroke="#8891a3" stroke-width="3"/><path d="M44,66Q58,56 76,54" stroke="#fff" stroke-width="5"/>` }],
  ['ovalo', 'la alfombra', '#c0504a', { encima: `<ellipse cx="70" cy="71" rx="50" ry="31" fill="none" stroke="#f6dfa8" stroke-width="5"/><ellipse cx="70" cy="71" rx="35" ry="19" fill="#e39a2d" stroke="#f6dfa8" stroke-width="4"/>`, detras: `<g stroke="#8d3a35" stroke-width="4">${[-24, -12, 0, 12, 24].map((d) => `<path d="M${14 + Math.abs(d) * 0.4},${71 + d}H${-2 + Math.abs(d) * 0.4}M${126 - Math.abs(d) * 0.4},${71 + d}H${142 - Math.abs(d) * 0.4}"/>`).join('')}</g>` }],
  ['rombo', 'la cometa', '#3d85c6', { dentro: ['triangulo'], caja: [-24, -4, 188, 188], encima: `<path d="M70,8V132M29,70H111" stroke-width="3"/><path d="M70,8L111,70H70Z" fill="#f3c33c"/><path d="M70,132L29,70H70Z" fill="#e76f51"/>`, detras: `<path d="M70,132C56,146 86,156 72,178" fill="none"/><path d="M62,146L78,154M64,164L82,160" stroke="#d6362f" stroke-width="8"/>` }],
  ['rombo', 'la galleta', '#d9a05b', { encima: `<g stroke="none" fill="#6b3a18"><rect x="64" y="34" width="11" height="9" rx="4"/><rect x="48" y="62" width="11" height="9" rx="4"/><rect x="78" y="58" width="11" height="9" rx="4"/><rect x="62" y="82" width="11" height="9" rx="4"/><rect x="68" y="106" width="9" height="8" rx="4"/></g><path d="M70,18L38,68" stroke="#f0c68c" stroke-width="4"/>` }],
  ['rombo', 'el pendiente', '#7e6bd6', { dentro: ['triangulo'], caja: [-24, -38, 188, 188], detras: `<path d="M70,8V-8C70,-30 92,-32 92,-14" fill="none" stroke="#b98a14" stroke-width="6"/>`, encima: `<path d="M29,70H111M70,8L52,70L70,132L88,70Z" fill="none" stroke="#4c3b9c" stroke-width="3"/><path d="M56,40L46,56" stroke="#fff" stroke-width="5"/>` }],
  ['estrella', 'la estrella de mar', '#f08a5d', { dentro: ['circulo'], encima: `<g fill="#fbd0b4" stroke="none"><circle cx="70" cy="34" r="5"/><circle cx="34" cy="62" r="5"/><circle cx="106" cy="62" r="5"/><circle cx="48" cy="108" r="5"/><circle cx="92" cy="108" r="5"/></g><circle cx="60" cy="72" r="4.5" fill="#2b2b33"/><circle cx="80" cy="72" r="4.5" fill="#2b2b33"/><path d="M60,85Q70,95 80,85" fill="none"/>` }],
  ['estrella', 'la varita mágica', '#f3c33c', { caja: [-26, -4, 192, 192], detras: `<path d="M70,90V182" stroke="#2b2b33" stroke-width="16"/><path d="M70,90V180" stroke="#7e6bd6" stroke-width="9"/>`, encima: `<path d="M56,62L62,48" stroke="#fff" stroke-width="6"/>` }],
  ['estrella', 'el adorno de Navidad', '#d6362f', { dentro: ['cuadrado'], caja: [-14, -28, 168, 168], detras: `<path d="M70,12V-24" stroke="#5f9e3a"/><rect x="61" y="-2" width="18" height="16" fill="#f3c33c"/>`, encima: `<path d="M70,30L79,63L112,64L85,83L95,115L70,96L45,115L55,83L28,64L61,63Z" fill="none" stroke="#f9d8a0" stroke-width="3"/>` }],
  ['corazon', 'el globo', '#e0455a', { dentro: ['triangulo'], caja: [-26, 0, 192, 192], detras: `<path d="M70,130L62,142H78ZM70,142C56,158 86,168 70,190" fill="none"/>`, encima: `<path d="M24,48Q26,30 42,27" fill="none" stroke="#fff" stroke-width="7"/>` }],
  ['corazon', 'la caja de bombones', '#b5273f', { encima: `<path d="M8,46C8,80 46,104 70,130C94,104 132,80 132,46" fill="none" stroke="#f3c33c" stroke-width="3" stroke-dasharray="1 9"/><path d="M12,64H128" stroke="#f3c33c" stroke-width="10"/><path d="M70,64C52,40 34,54 70,64C106,54 88,40 70,64Z" fill="#f3c33c" stroke="#8a6508" stroke-width="3"/>` }],
  ['corazon', 'el colgante', '#f3c33c', { caja: [-26, -48, 192, 192], detras: `<path d="M12,-46C20,0 54,18 70,30C86,18 120,0 128,-46" fill="none" stroke="#b98a14" stroke-width="5" stroke-dasharray="9 5"/>`, encima: `<path d="M26,48Q28,32 42,30" fill="none" stroke="#fff" stroke-width="7"/>` }],
  // Con más lados
  ['semicirculo', 'la sandía', '#e8505b', { giro: 180, encima: `<path d="M8,39A62,62 0 0 0 132,39" fill="none" stroke="#2b2b33" stroke-width="13"/><path d="M8,39A62,62 0 0 0 132,39" fill="none" stroke="#4c9a3f" stroke-width="8"/><path d="M8,39H132"/><g stroke-width="6"><path d="M44,52V57M70,52V57M96,52V57M57,70V75M83,70V75"/></g>` }],
  ['semicirculo', 'el abanico', '#c45ea5', { encima: `<g stroke-width="3" stroke="#7a2f63">${[30, 60, 90, 120, 150].map((a) => `<path d="M70,101L${(70 + 62 * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(101 - 62 * Math.sin((a * Math.PI) / 180)).toFixed(1)}"/>`).join('')}</g><path d="M46,101A24,24 0 0 1 94,101Z" fill="#f6dfa8"/>`, detras: `<path d="M70,101V116" stroke="#7a2f63" stroke-width="9"/>` }],
  ['semicirculo', 'el taco', '#f0be5a', { detras: `<path d="M12,92Q4,70 20,66Q18,48 36,48Q42,30 58,36Q70,22 84,34Q102,30 106,48Q122,50 120,66Q136,72 128,92Z" fill="#6fb545"/>`, encima: `<g stroke="#c98a2a" stroke-width="5"><path d="M44,74V75M70,60V61M95,76V77M60,88V89M84,90V91M28,88V89M110,90V91"/></g>` }],
  ['pentagono', 'la casita de pájaros', '#d99a55', { dentro: ['circulo', 'triangulo'], caja: [-14, -4, 168, 168], detras: `<path d="M70,126V164" stroke="#2b2b33" stroke-width="16"/><path d="M70,126V164" stroke="#7a4a21" stroke-width="9"/>`, encima: `<path d="M4,58L70,10L136,58" fill="none" stroke="#2b2b33" stroke-width="15"/><path d="M4,58L70,10L136,58" fill="none" stroke="#c0504a" stroke-width="9"/><circle cx="70" cy="74" r="17" fill="#4a2c12"/><path d="M70,104H71" stroke-width="10"/>` }],
  ['pentagono', 'el escudo', '#3d85c6', { giro: 180, encima: `<path d="M70,18V118M20,68H120" stroke="#f3c33c" stroke-width="11"/><path d="M31.8,11.9H108.2L131.8,84.6L70,129.5L8.2,84.6Z" fill="none" stroke-width="5"/>` }],
  ['pentagono', 'la medalla', '#f3c33c', { caja: [-26, -50, 192, 192], detras: `<path d="M40,-48H100L82,22H58Z" fill="#d6362f"/><path d="M62,-48H78L74,16H66Z" fill="#fff" stroke="none"/>`, encima: `<path d="M58,66L73,56V108M58,108H88" stroke="#8a6508" stroke-width="9"/>` }],
  ['hexagono', 'el panal', '#ffe39a', { encima: `<g fill="#f5b82e" stroke="#a87412" stroke-width="3">${[[0, 0], [0, -33], [0, 33], [28.5, -16.5], [28.5, 16.5], [-28.5, -16.5], [-28.5, 16.5]].map(([x, y]) => `<path d="M39,16.3L8,70L39,123.7H101L132,70L101,16.3Z" transform="translate(${70 + x} ${70 + y}) scale(.29) translate(-70 -70)" vector-effect="non-scaling-stroke"/>`).join('')}</g>` }],
  ['hexagono', 'la tuerca', '#aab2c0', { dentro: ['circulo'], encima: `<circle cx="70" cy="70" r="27" fill="#fff"/><circle cx="70" cy="70" r="33" fill="none" stroke="#7b8495" stroke-width="3"/><path d="M46,30H84" stroke="#fff" stroke-width="5"/>` }],
  ['hexagono', 'la baldosa', '#d8745a', { encima: `<path d="M47,30L24,70L47,110H93L116,70L93,30Z" fill="none" stroke="#f4cdbf" stroke-width="5"/><path d="M70,46V94M49,58L91,82M91,58L49,82" stroke="#f4cdbf" stroke-width="7"/>` }],
  // Cuerpos: solo salen con otros cuerpos
  ['esfera', 'la pelota', '#f4f5fa', { encima: `<path d="M70,10C34,34 34,106 70,130A60,60 0 0 1 70,10Z" fill="#d6534f"/><path d="M70,10C106,34 106,106 70,130A60,60 0 0 0 70,10Z" fill="#3d85c6"/><path d="M34,40L26,58" stroke="#fff" stroke-width="7"/>` }],
  ['esfera', 'la canica', '#9fd9d2', { encima: `<path d="M30,86C44,44 76,104 110,50C100,98 58,78 30,86Z" fill="#7e6bd6" stroke-width="3"/><path d="M34,52Q42,32 60,26" stroke="#fff" stroke-width="8"/>` }],
  ['esfera', 'la naranja', '#f39a2d', { encima: `<g stroke="#c06f10" stroke-width="5"><path d="M46,88V89M64,104V105M88,96V97M100,70V71M40,62V63M74,74V75M92,46V47"/></g><path d="M70,18C84,-4 108,-2 112,4C102,20 84,24 70,18Z" fill="#6fa83a"/><path d="M70,22V10"/>` }],
  ['cubo', 'el dado', '#fffdf6', { encima: `${CARAS_CUBO}<g fill="#2b2b33" stroke="none"><circle cx="32" cy="64" r="7"/><circle cx="80" cy="64" r="7"/><circle cx="56" cy="86" r="7"/><circle cx="32" cy="108" r="7"/><circle cx="80" cy="108" r="7"/><ellipse cx="70" cy="31" rx="9" ry="5"/><ellipse cx="106" cy="84" rx="4" ry="7"/><ellipse cx="118" cy="50" rx="4" ry="7"/></g>` }],
  ['cubo', 'el regalo', '#e0455a', { caja: [-14, -24, 168, 168], encima: `${CARAS_CUBO}<path d="M56,46V126M56,46L84,16M14,84H98L126,56" stroke="#f3c33c" stroke-width="10" stroke-linecap="butt"/><path d="M70,30C44,4 34,-12 52,-14C66,-14 70,10 70,30C70,10 78,-14 92,-14C108,-12 96,4 70,30Z" fill="#f3c33c"/>` }],
  ['cubo', 'el hielo', '#bfe6f7', { encima: `${CARAS_CUBO}<path d="M28,62V92M28,104V108M44,60V72M108,56V80" stroke="#fff" stroke-width="7"/>` }],
  ['cilindro', 'la lata', '#d6534f', { encima: `<path d="M24,54A46,18 0 0 0 116,54V88A46,18 0 0 1 24,88Z" fill="#f6e3c0"/><path d="M70,80C58,80 58,98 70,98C82,98 82,80 70,80Z" fill="#d6534f" stroke-width="3"/><ellipse cx="70" cy="32" rx="46" ry="18" fill="#c3cad6"/><ellipse cx="70" cy="32" rx="34" ry="12" stroke="#8891a3" stroke-width="3"/>` }],
  ['cilindro', 'la vela', '#f4e6c8', { caja: [-26, -54, 192, 192], encima: `${TAPA_CILINDRO}<path d="M70,32V8" stroke-width="5"/><path d="M70,14C52,2 62,-20 70,-38C78,-20 88,2 70,14Z" fill="#f6a52d"/><path d="M36,46V66M50,50V58" stroke="#fff" stroke-width="7"/>` }],
  ['cilindro', 'el tambor', '#d6534f', { caja: [-20, -30, 176, 176], encima: `<path d="M24,44L40,120L56,50L72,126L88,50L102,120L116,44" stroke="#fff" stroke-width="4"/><path d="M24,108A46,18 0 0 0 116,108" stroke="#f3c33c" stroke-width="7"/><ellipse cx="70" cy="32" rx="46" ry="18" fill="#fbf3df"/><path d="M62,30L18,-14M78,30L126,-14" stroke="#8d6e63" stroke-width="7"/>` }],
  ['cono', 'el cucurucho', '#d99a55', { giro: 180, dentro: ['esfera'], caja: [-26, -44, 192, 192], detras: `<circle cx="70" cy="6" r="42" fill="#f2a5c0"/>`, encima: `<path d="M36,56L86,102M58,46L100,72M104,56L54,102M82,46L40,72" stroke="#9c6428" stroke-width="3"/>` }],
  ['cono', 'el gorro de fiesta', '#7e6bd6', { dentro: ['esfera'], caja: [-26, -36, 192, 192], encima: `<path d="M53,42Q70,54 87,42L97,62Q70,78 43,62ZM33,82Q70,104 107,82L117,101Q70,124 23,101Z" fill="#f3c33c"/><circle cx="70" cy="2" r="15" fill="#e0455a"/>` }],
  ['cono', 'el cono de tráfico', '#f07a2d', { detras: `<path d="M-2,118L16,98H124L142,118V130H-2Z" fill="#d9601a"/>`, encima: `<path d="M53,42Q70,52 87,42L97,62Q70,76 43,62ZM35,78Q70,98 105,78L113,94Q70,116 27,94Z" fill="#fff"/>` }],
];

/** @param {string} t */
const aId = (t) => t.replace(/^(el|la) /, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replaceAll(' ', '-');

/** @type {Objeto[]} */
export const OBJETOS = LISTA.map(([forma, say, color, resto]) => ({ id: aId(say), name: say.replace(/^(el|la) /, ''), say, forma, color, dentro: [], ...resto }));
/** Las cosas con esa forma. @param {string} id */
export const objetosDe = (id) => OBJETOS.filter((o) => o.forma === id);
