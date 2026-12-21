// @ts-check
// Partir una palabra española en sílabas («abuela» → a-bue-la), para proponer las de las palabras
// que añade la familia. Un adulto puede corregirlas. Las de la app van escritas a mano.

const FUERTE = /[aeoáéíóú]/i; // la í y la ú con tilde cuentan como fuertes: «tí-a»
const VOCAL = /[aeiouáéíóúü]/i;
const GRUPO = /^([pbcgf][rl]|[td]r)$/i;

/** @param {string} palabra  una sola palabra, sin espacios @returns {string[]} */
export function silabear(palabra) {
  // 1. Trozos que no se separan: ch, ll, rr, qu(e/i), gu(e/i) y cada letra suelta. La y final hace de vocal.
  const trozos = palabra.match(/ch|ll|rr|qu(?=[eiéí])|gu(?=[eiéí])|./gi) || [];
  const esVocal = trozos.map((t, i) => t.length === 1 && (VOCAL.test(t) || (/y/i.test(t) && i > 0 && (i === trozos.length - 1 || !VOCAL.test(trozos[i + 1][0])))));
  // 2. Núcleos: vocales seguidas; dos fuertes juntas se separan («le-ón», «tí-a»)
  /** @type {number[][]} */
  const nucleos = [];
  trozos.forEach((t, i) => {
    if (!esVocal[i]) return;
    const n = nucleos[nucleos.length - 1];
    const seguida = n && n[n.length - 1] === i - 1;
    if (seguida && !(FUERTE.test(trozos[i - 1]) && FUERTE.test(t))) n.push(i); else nucleos.push([i]);
  });
  if (nucleos.length < 2) return [palabra];
  // 3. Las consonantes de en medio: la última (o el grupo pr, bl…) empieza la sílaba siguiente
  const cortes = [0];
  for (let k = 1; k < nucleos.length; k++) {
    const ini = nucleos[k - 1][nucleos[k - 1].length - 1] + 1, fin = nucleos[k][0], n = fin - ini;
    cortes.push(n < 2 ? ini : GRUPO.test(trozos[fin - 2] + trozos[fin - 1]) ? fin - 2 : fin - 1);
  }
  cortes.push(trozos.length);
  return cortes.slice(1).map((c, k) => trozos.slice(cortes[k], c).join(''));
}

/** Sílabas de un texto con una o varias palabras: «tía Ana» → «tí-a A-na». @param {string} texto */
export const silabasDe = (texto) => texto.split(' ').filter(Boolean).map((p) => silabear(p).join('-')).join(' ');
