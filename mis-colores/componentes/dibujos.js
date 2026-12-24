// @ts-check
// Todos los dibujos, hechos por nosotros, en un cuadro de 200 × 200. Lo que lleva class="p" toma el color (--tono);
// "l" son líneas de dentro (claras si el color es oscuro) y "n", lo que es siempre oscuro.
import { el } from '../../core/lib/dom.js';
import { POR_ID } from '../datos/colores.js';

/** @typedef {import('../datos/cosas.js').Cosa} Cosa */

const HOJA = '#3f8f45';
const ojo = (/** @type {number} */ x, /** @type {number} */ y, r = 6) => `<circle class="n" cx="${x}" cy="${y}" r="${r}"/>`;

/** @type {Record<string, string>} */
export const DIBUJOS = {
  mancha: `<path class="p" d="M100 18C118 18 121 36 136 34C156 31 170 44 163 62C158 76 182 80 181 100C180 120 158 118 161 136C164 157 144 167 128 159C114 152 109 180 91 177C75 174 80 153 63 155C42 157 31 142 39 126C46 111 19 108 21 89C23 72 46 78 45 61C44 43 61 33 78 39C90 43 85 18 100 18Z"/>
    <circle class="p" cx="172" cy="163" r="10"/><circle class="p" cx="28" cy="164" r="8"/>`,
  bote: `<path class="f" d="M42 66C42 4 158 4 158 66"/><path class="p" d="M36 62V160C36 192 164 192 164 160V62Z"/><ellipse class="p" cx="100" cy="62" rx="64" ry="22"/>
    <path class="l" d="M52 64C66 76 134 76 148 64"/>`,

  // ---------- Para pintar ----------
  pelota: `<circle class="p" cx="100" cy="100" r="82"/><path class="l" d="M100 18C66 60 66 140 100 182M100 18C134 60 134 140 100 182M18 100H182"/>`,
  coche: `<path class="p" d="M12 134V108C12 96 22 92 38 90L58 56C62 50 68 48 76 48H122C130 48 136 50 141 56L164 88C182 91 189 98 189 110V134C189 140 185 143 180 143H20C15 143 12 140 12 134Z"/>
    <path class="d" d="M58 88L74 62H94V88ZM105 88V62H124L144 88Z"/><circle class="n" cx="54" cy="143" r="21"/><circle class="n" cx="148" cy="143" r="21"/><circle class="d" cx="54" cy="143" r="8"/><circle class="d" cx="148" cy="143" r="8"/>`,
  globo: `<path class="f" d="M100 148C84 164 116 174 100 194"/><path class="p" d="M100 8C142 8 164 38 164 72C164 110 130 138 100 138C70 138 36 110 36 72C36 38 58 8 100 8Z"/><path class="p" d="M100 136L88 152H112Z"/><path class="l" d="M60 66C61 48 70 36 82 32"/>`,
  camiseta: `<path class="p" d="M70 26C80 44 120 44 130 26L156 34L190 74L162 98L148 84V178H52V84L38 98L10 74L44 34Z"/><path class="l" d="M52 84V68M148 84V68"/>`,
  taza: `<path class="p" fill-rule="evenodd" d="M134 68H156C194 68 194 140 152 140H130ZM138 84V124H150C172 124 172 84 154 84Z"/><path class="p" d="M22 46H140V130C140 156 124 172 100 172H62C38 172 22 156 22 130Z"/><path class="l" d="M38 62H124"/>`,
  mochila: `<path class="f" d="M78 32C78 6 122 6 122 32"/><path class="p" d="M36 92C20 96 16 110 16 128V156C16 164 22 166 36 166ZM164 92C180 96 184 110 184 128V156C184 164 178 166 164 166Z"/><path class="p" d="M36 82C36 44 60 28 100 28S164 44 164 82V166C164 178 158 184 146 184H54C42 184 36 178 36 166Z"/>
    <path class="l" d="M58 118H142V164H58ZM58 134H142M66 74C76 64 124 64 134 74"/>`,
  calcetin: `<path class="p" d="M66 14H138V104C138 116 134 122 124 130L82 172C66 188 40 188 28 172C16 154 22 138 38 126L66 104Z"/><path class="l" d="M66 42H138M40 128C52 134 62 146 64 160M138 96C124 98 112 108 110 122"/>`,
  paraguas: `<path class="f" d="M100 14V26M100 100V158C100 188 138 188 138 160"/><path class="p" d="M12 104C14 58 50 24 100 24S186 58 188 104C178 90 154 90 144 104C134 90 110 90 100 104C90 90 66 90 56 104C46 90 22 90 12 104Z"/><path class="l" d="M56 104C58 66 78 36 100 24C122 36 142 66 144 104"/>`,
  gorra: `<path class="p" d="M118 122C150 116 184 126 192 144C194 152 186 154 176 152C154 146 134 146 112 148Z"/><path class="p" d="M14 136C10 78 40 44 84 44S146 78 142 128C142 140 136 146 124 148C92 154 50 154 24 148C16 146 14 142 14 136Z"/><path class="l" d="M84 44C62 72 56 112 60 150M84 44C104 66 112 96 110 122M110 122C120 122 132 122 142 126"/><circle class="p" cx="84" cy="42" r="8"/>`,
  cubo: `<path class="f" d="M34 58C34 -4 166 -4 166 58"/><path class="p" d="M24 54H176L156 172C154 182 148 186 138 186H62C52 186 46 182 44 172Z"/><path class="l" d="M30 80H170"/>`,

  // ---------- De su color ----------
  tomate: `<path class="p" d="M100 48C150 28 188 62 184 108C180 154 146 182 100 182S20 154 16 108C12 62 50 28 100 48Z"/><path style="fill:${HOJA}" d="M100 46L92 16L108 14L108 44L142 38L124 58L140 78L110 66L100 88L90 66L60 78L76 58L58 38Z"/>`,
  fresa: `<path class="p" d="M100 52C140 32 180 50 176 92C172 134 130 178 100 190C70 178 28 134 24 92C20 50 60 32 100 52Z"/><path style="fill:${HOJA}" d="M100 48L96 12H108L108 46L150 30L134 62L104 70L100 78L96 70L66 62L50 30Z"/>
    <path class="n" d="M62 88v7M100 98v7M138 88v7M76 122v7M124 122v7M100 146v7"/>`,
  gota: `<path class="p" d="M100 10C116 50 164 88 164 128C164 164 136 188 100 188S36 164 36 128C36 88 84 50 100 10Z"/><path class="l" d="M62 128C62 148 74 160 90 163"/>`,
  ballena: `<path class="f" d="M72 50V26M72 26C68 10 50 10 48 24M72 26C76 10 94 10 96 24"/><path class="p" d="M10 114C10 76 38 52 76 52C116 52 136 80 146 104C156 98 158 84 154 70C146 66 138 56 140 44C152 42 162 48 166 58C172 48 182 44 194 48C194 62 186 70 176 74C186 130 156 176 96 176C44 176 10 154 10 114Z"/><path class="l" d="M12 124C44 136 84 134 108 122M30 146C36 150 40 152 46 154M66 148C72 150 78 150 84 150"/>${ojo(50, 98, 7)}`,
  platano: `<path class="p" d="M146 24C148 74 112 112 34 118C16 120 10 146 24 156C96 204 204 160 184 62C180 44 176 34 170 22Z"/><path class="n" d="M144 26L142 8L166 5L172 23ZM36 117L16 122L8 138L24 157Z"/><path class="l" d="M162 44C168 104 120 146 48 146"/>`,
  pollito: `<path class="f" d="M84 168V190M116 168V190M72 192H92M106 192H126"/><path class="p" d="M100 14C104 6 114 4 118 8L112 18C138 24 154 44 152 72C174 88 184 116 172 140C160 164 130 174 100 174S40 164 28 140C16 116 26 88 48 72C46 40 68 16 100 14Z"/><path style="fill:#f08a1c" d="M86 78H114L100 96Z"/>${ojo(76, 62, 7)}${ojo(124, 62, 7)}<path class="l" d="M34 110C40 134 56 140 68 134M166 110C160 134 144 140 132 134"/>`,
  rana: `<path class="p" d="M100 64C108 64 116 65 122 67C120 44 134 28 152 28S184 46 180 68C178 78 176 84 178 92C200 146 150 176 100 176S0 146 22 92C24 84 22 78 20 68C16 46 30 28 48 28S80 44 78 67C84 65 92 64 100 64Z"/><circle class="d" cx="50" cy="60" r="17"/><circle class="d" cx="150" cy="60" r="17"/>${ojo(52, 62, 8)}${ojo(148, 62, 8)}<path class="l" d="M42 122C70 152 130 152 158 122M92 98v3M108 98v3"/>`,
  cactus: `<path class="f" d="M30 186H170"/><path class="p" d="M74 184V136H54C32 136 22 124 22 106V84C22 66 48 66 48 84V104C48 110 52 112 58 112H74V38C74 4 126 4 126 38V92H142C148 92 152 90 152 84V64C152 46 178 46 178 64V86C178 104 168 116 146 116H126V184Z"/><path class="l" d="M90 46v10M110 66v10M90 88v10M110 112v10M90 136v10M110 156v10M35 92v8M165 72v8"/>`,
  zanahoria: `<path style="fill:${HOJA}" d="M136 66C120 40 128 18 140 8C148 20 150 30 148 42C158 24 174 18 186 22C184 38 176 48 162 54C176 52 188 56 194 66C180 78 158 82 136 66Z"/><path class="p" d="M118 58C138 48 158 68 146 88C124 130 74 172 18 188C10 190 8 186 10 178C26 122 74 76 118 58Z"/><path class="l" d="M92 76L108 92M66 104L78 116M96 128L84 116M44 136L54 146"/>`,
  calabaza: `<path style="fill:${HOJA}" d="M92 54C94 36 88 26 78 18L96 10C108 22 112 38 110 54Z"/><path class="p" d="M100 54C124 40 190 48 190 114S140 188 100 180C60 188 10 180 10 114S76 40 100 54Z"/><path class="l" d="M100 54C74 70 66 150 100 180M100 54C126 70 134 150 100 180M70 50C28 72 26 154 62 182M130 50C172 72 174 154 138 182"/>`,
  berenjena: `<path class="p" d="M128 44C160 60 166 90 142 112C122 130 124 164 84 180C44 194 10 164 18 124C26 84 74 88 90 60Z"/><path style="fill:${HOJA}" d="M136 38L160 10L176 24L156 50C166 60 168 74 162 88C152 80 144 76 134 78C126 68 114 64 100 68C98 58 98 52 104 44C114 36 126 34 136 38Z"/><path class="l" d="M36 128C40 114 50 108 62 104"/>`,
  ciruela: `<path class="f" d="M102 50C100 34 106 20 116 10"/><path style="fill:${HOJA}" d="M108 34C126 14 154 12 172 24C158 44 130 50 108 34Z"/><path class="p" d="M100 48C146 32 178 70 172 116C166 160 134 190 100 190S34 160 28 116C22 70 54 32 100 48Z"/><path class="l" d="M100 48C76 82 76 130 96 162"/>`,
  cerdo: `<path class="p" d="M42 66L26 20C50 18 70 28 80 40ZM158 66L174 20C150 18 130 28 120 40Z"/><circle class="p" cx="100" cy="108" r="78"/><ellipse class="p" cx="100" cy="126" rx="34" ry="25"/>${ojo(66, 86, 7)}${ojo(134, 86, 7)}<ellipse class="n" cx="88" cy="126" rx="5" ry="8"/><ellipse class="n" cx="112" cy="126" rx="5" ry="8"/><path class="l" d="M78 164C90 172 110 172 122 164"/>`,
  flamenco: `<path class="f" d="M104 142V192H88M122 140L128 164L122 192H106"/><path class="p" d="M56 108C74 74 128 70 158 92C172 102 184 102 194 98C190 132 156 152 116 150C76 148 48 134 56 108Z"/>
    <path class="p" d="M56 122C34 92 86 78 70 48C64 38 52 40 48 48L44 58L22 52C22 26 44 10 66 14C96 20 104 50 96 74C90 92 82 98 86 112C84 130 68 136 56 122Z"/><path class="n" d="M22 52L44 58C40 70 30 76 18 72C22 66 22 60 22 52Z"/>${ojo(58, 32, 5)}<path class="l" d="M98 106C116 124 146 122 164 108"/>`,
  oso: `<circle class="p" cx="42" cy="48" r="28"/><circle class="p" cx="158" cy="48" r="28"/><circle class="p" cx="100" cy="106" r="80"/><ellipse class="l" cx="100" cy="134" rx="36" ry="28"/><path class="n borde" d="M84 118H116C116 130 108 136 100 136S84 130 84 118Z"/><path class="l" d="M100 136V148"/><circle class="n borde" cx="68" cy="90" r="8"/><circle class="n borde" cx="132" cy="90" r="8"/>`,
  chocolate: `<path class="p" d="M34 14H140C140 28 148 34 158 32C156 44 164 50 174 48V178C174 184 170 188 164 188H36C30 188 26 184 26 178V22C26 17 29 14 34 14Z"/><path class="l" d="M26 72H174M26 130H174M75 14V188M125 14V188"/>`,
  arana: `<path class="f grueso" d="M64 86L30 62L10 80M60 104L20 98L4 122M62 122L26 134L18 166M72 138L46 158L48 188M136 86L170 62L190 80M140 104L180 98L196 122M138 122L174 134L182 166M128 138L154 158L152 188"/><circle class="p" cx="100" cy="116" r="48"/><circle class="p" cx="100" cy="58" r="32"/><circle class="d" cx="88" cy="54" r="10"/><circle class="d" cx="112" cy="54" r="10"/>${ojo(89, 56, 4)}${ojo(111, 56, 4)}<path class="l" d="M90 74C96 79 104 79 110 74"/>`,
  rueda: `<circle class="p" cx="100" cy="100" r="86"/><circle class="l" cx="100" cy="100" r="66"/><circle class="d" cx="100" cy="100" r="38"/><circle class="n" cx="100" cy="100" r="9"/><path class="l" d="M100 14V34M100 166V186M14 100H34M166 100H186M39 39L53 53M147 147L161 161M161 39L147 53M53 147L39 161"/>`,
  oveja: `<path class="f grueso" d="M76 156V188M134 156V188"/><path class="p" d="M60 60C62 34 96 26 110 44C126 28 158 36 160 60C184 62 194 90 178 106C190 128 172 150 150 146C140 166 108 168 98 152C82 168 50 160 48 140C24 138 16 112 32 98C20 76 40 56 60 60Z"/><path class="n" d="M24 76C36 66 62 66 74 76C84 84 76 126 49 126S14 84 24 76Z"/><circle class="d" cx="38" cy="92" r="6"/><circle class="d" cx="60" cy="92" r="6"/><path class="l" d="M104 80C114 90 126 90 134 80M116 116C126 126 138 126 146 116"/>`,
  muneco: `<circle class="p" cx="100" cy="136" r="54"/><circle class="p" cx="100" cy="66" r="36"/><path class="n" d="M58 36H142V28H124V4H76V28H58Z"/>${ojo(88, 58, 5)}${ojo(112, 58, 5)}<path style="fill:#f08a1c" d="M100 66L134 74L100 78Z"/><path class="f" d="M50 122L16 98M150 122L184 98"/>${ojo(100, 118, 5)}${ojo(100, 140, 5)}${ojo(100, 162, 5)}`,
  elefante: `<path class="p" d="M66 46C34 22 4 46 8 88C12 126 40 140 62 124ZM134 46C166 22 196 46 192 88C188 126 160 140 138 124Z"/><path class="p" d="M100 24C142 24 156 56 150 92C146 114 132 122 124 132C118 148 124 162 138 158C146 156 154 164 148 174C136 190 96 188 86 156C82 140 80 134 74 128C62 118 54 110 50 92C44 56 58 24 100 24Z"/>${ojo(76, 82, 7)}${ojo(124, 82, 7)}<path class="l" d="M88 134C98 138 110 138 122 134M92 152C102 156 110 156 119 152"/>`,
  raton: `<circle class="p" cx="44" cy="56" r="38"/><circle class="p" cx="156" cy="56" r="38"/><path class="p" d="M100 44C144 44 168 78 160 116C154 148 124 184 100 184S46 148 40 116C32 78 56 44 100 44Z"/>${ojo(76, 102, 8)}${ojo(124, 102, 8)}<circle class="n" cx="100" cy="152" r="11"/><path class="f" d="M78 148L36 140M78 158L38 166M122 148L164 140M122 158L162 166"/>`,
};

/**
 * Un dibujo de un color, o sin pintar (transparente, con el borde a puntos).
 * @param {string} id @param {string | null} color @param {string} [alt] @returns {HTMLElement}
 */
export function dibujo(id, color, alt = '') {
  const n = el(`span.dib${color ? '' : '.sin-pintar'}`, alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': 'true' });
  n.dataset.dib = id;
  n.innerHTML = `<svg viewBox="-4 -4 208 208">${DIBUJOS[id]}</svg>`;
  if (color) pintar(n, color);
  return n;
}

/**
 * El tarro de mezclar: dos capas que se llenan y, al mezclar, quedan de un solo color.
 * @returns {{ node: HTMLElement, llenar: (k: 0 | 1, color: string | null) => void, mezclado: (color: string | null) => void }}
 */
export function tarro() {
  const node = el('span.tarro', { 'aria-hidden': 'true' });
  node.innerHTML = `<svg viewBox="-4 -4 208 208"><path class="capa" d="M30 112H170V160C170 178 158 190 140 190H60C42 190 30 178 30 160Z"/><path class="capa" d="M30 114V62C30 52 36 46 46 46H154C164 46 170 52 170 62V114Z"/><path class="union" d="M30 112H170"/><path class="contorno" d="M46 46H154C164 46 170 52 170 62V160C170 178 158 190 140 190H60C42 190 30 178 30 160V62C30 52 36 46 46 46ZM42 16H158V46H42Z"/></svg>`;
  const capas = /** @type {SVGElement[]} */ ([...node.querySelectorAll('.capa')]);
  const poner = (/** @type {SVGElement} */ n, /** @type {string | null} */ c) => { n.style.fill = c ? POR_ID[c].tono : ''; if (c) n.dataset.color = c; else delete n.dataset.color; };
  return {
    node,
    llenar(k, c) { node.classList.remove('mezclado'); poner(capas[k], c); },
    mezclado(c) { node.classList.toggle('mezclado', !!c); capas.forEach((n) => poner(n, c)); },
  };
}

/** Pinta un dibujo, o lo deja sin pintar (null). @param {HTMLElement} n @param {string | null} color */
export function pintar(n, color) {
  n.classList.toggle('sin-pintar', !color);
  n.classList.toggle('oscuro', !!color && !!POR_ID[color].oscuro);
  if (color) { n.style.setProperty('--tono', POR_ID[color].tono); n.dataset.color = color; } else { n.style.removeProperty('--tono'); delete n.dataset.color; }
  return n;
}
