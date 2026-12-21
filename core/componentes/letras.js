// @ts-check
// Letras y palabras dibujadas con los mismos trazos que se repasan con el dedo (core/datos/letras.js).
// Lo comparten Mis Letras y Mis Palabras. La «forma» (ABC o abc) es el ajuste «forma» de cada app.
import { svg } from '../lib/dom.js';
import { settings } from '../lib/almacen.js';
import { nombreLetra } from '../lib/voz.js';
import { PALETA, pintar } from '../lib/color.js';
import { pack } from '../paquete.js';
import { dibujo } from './trazo.js';
import { ABECEDARIO, GLIFOS } from '../datos/letras.js';

export { ABECEDARIO, GLIFOS } from '../datos/letras.js';

// ---------- Mayúsculas y minúsculas ----------
export const FORMAS = [
  { id: 'may', label: 'Mayúsculas', icon: 'ABC', hint: 'Las letras grandes' },
  { id: 'min', label: 'Minúsculas', icon: 'abc', hint: 'Las letras pequeñas' },
];
export const esMay = () => settings.get('forma') !== 'min';

/** Una palabra en la forma elegida (ABC o abc). @param {string} w */
export const enForma = (w) => (esMay() ? w.toUpperCase() : w.toLowerCase());

/** ¿Es mayúscula? @param {string} c */
export const esMayuscula = (c) => c !== c.toLowerCase();

/** Letra sin tilde: «í» → «i» (la ñ se queda). @param {string} c */
export const sinTilde = (c) => (/ñ/i.test(c) ? c : c.normalize('NFD').replace(/[̀-ͯ]/g, ''));

/** Nombre de una letra, también con tilde: «í» → «i con tilde». @param {string} c */
export const decirLetra = (c) => (sinTilde(c) === c ? nombreLetra(c) : `${nombreLetra(sinTilde(c))} ${/ü/i.test(c) ? 'con dos puntos' : 'con tilde'}`);

/** Color de un carácter: el de su letra en el abecedario (o el de la app si se quitan los colores). @param {string} c */
export function colorDe(c) {
  return settings.get('colors') ? PALETA[Math.max(0, ABECEDARIO.indexOf(sinTilde(c).toUpperCase())) % PALETA.length] : pack.decl.tema.principal;
}
/** Pone a un nodo el color de una letra. @template {HTMLElement | SVGElement} T @param {T} node @param {string} c */
export const pintarLetra = (node, c) => pintar(node, colorDe(c));

/** Letras que suenan (o pueden sonar) igual al empezar una palabra: nunca se ofrecen juntas. */
const SUENAN = ['BV', 'CKQ', 'CSZ', 'GJ', 'IY', 'UW', 'BVW', 'HAEIOU'];
/** @param {string} a @param {string} b */
export const suenanIgual = (a, b) => a !== b && SUENAN.some((g) => g.includes(a) && g.includes(b)
  && (g !== 'HAEIOU' || a === 'H' || b === 'H'));

// ---------- Para la pizarra ----------
// En la pizarra, cada minúscula se encuadra según suba, baje o ninguna de las dos (más grande);
// en botones y palabras todas comparten la misma caja, para que se vea cuál sube y cuál baja.
/** @param {string} t @returns {[number, number]} */
const encuadre = (t) => {
  const sube = /[bdfhijkltñáéíóúü]/.test(t), baja = /[gjpqy]/.test(t);
  return [sube ? 0 : 38, baja ? 186 : 148];
};

/**
 * Un carácter para la pizarra (con pauta y encuadrado) o, con pauta: false, para dibujarlo en un botón.
 * @param {string} c @param {{ color?: string, pauta?: boolean }} [o]
 * @returns {import('./trazo.js').Figura}
 */
export function figura(c, { color = colorDe(c), pauta = true } = {}) {
  const g = GLIFOS[c];
  const may = sinTilde(c) < 'a' || c === 'Ñ';
  const [y0, y1] = pauta && !may ? encuadre(c) : [g.y0 || 0, (g.y0 || 0) + (g.alto || 140)];
  return {
    partes: [{ glifo: g, dx: 0 }], ancho: g.ancho, y0, alto: y1 - y0,
    color, etiqueta: `Letra ${c}`, grosor: may ? 1 : 0.86,
    ...(pauta ? { pauta: [g.techo ?? (may ? 12 : 57), 130] } : {}),
  };
}

/**
 * Varias letras seguidas para la pizarra (una sílaba, una palabra corta), cada una de su color.
 * @param {string} texto @returns {import('./trazo.js').Figura}
 */
export function figuraTexto(texto) {
  const letras = [...texto];
  if (letras.length === 1) return figura(texto);
  const min = letras.filter((c) => !esMayuscula(c)).join('');
  const cajas = letras.map((c) => {
    if (!esMayuscula(c)) return encuadre(min);
    const g = GLIFOS[c];
    return [g.y0 || 0, (g.y0 || 0) + (g.alto || 140)];
  });
  const y0 = Math.min(...cajas.map((b) => b[0])), y1 = Math.max(...cajas.map((b) => b[1]));
  let x = 0;
  const partes = letras.map((c) => { const p = { glifo: GLIFOS[c], dx: x, color: colorDe(c) }; x += GLIFOS[c].ancho; return p; });
  return { partes, ancho: x, y0, alto: y1 - y0, color: colorDe(letras[0]), etiqueta: texto, grosor: min ? 0.86 : 1, pauta: [min ? 57 : 12, 130] };
}

// ---------- Para botones y títulos ----------
/** Una letra dibujada con sus trazos, para botones, vagones y títulos. @param {string} c */
export function letra(c) {
  const f = figura(c, { pauta: false });
  const n = dibujo(f);
  n.style.setProperty('--base', String((f.y0 || 0) + f.alto - 130)); // lo que queda por debajo de la línea, para alinearla con el texto
  return n;
}

const HUECO = 36;
/**
 * Una palabra entera dibujada con los mismos trazos.
 * @param {string} texto
 * @param {(i: number) => string} [clase]  clase de cada letra (p. ej. «hecha», «ahora»); «hueco» deja solo la raya
 */
export function palabra(texto, clase = () => '') {
  let x = 0;
  const letras = [...texto].map((c, i) => {
    if (c === ' ') { x += HUECO; return null; }
    const g = GLIFOS[c];
    const cls = clase(i), trazos = cls.includes('hueco') ? [`M12,130 H${g.ancho - 12}`] : g.strokes;
    const grupo = svg('g', { class: cls, transform: `translate(${x},0)`, style: `--c:${colorDe(c)};--grosor:${esMayuscula(c) ? 17 : 15}` }, trazos.map((d) => svg('path', { d })));
    x += g.ancho;
    return { grupo, y0: g.y0 || 0, y1: (g.y0 || 0) + (g.alto || 140) };
  }).filter((l) => l != null);
  const y0 = Math.min(...letras.map((l) => l.y0)), y1 = Math.max(...letras.map((l) => l.y1));
  return svg('svg', { class: 'glifo palabra', viewBox: `0 ${y0} ${x} ${y1 - y0}`, role: 'img', 'aria-label': texto }, letras.map((l) => l.grupo));
}

/** Solo los caracteres que se saben dibujar («Zoë» → «Zoe»). @param {string} texto */
export const dibujable = (texto) => [...texto.normalize('NFC')].map((c) => (GLIFOS[c] ? c : /[\s-]/.test(c) ? ' ' : GLIFOS[sinTilde(c)] ? sinTilde(c) : ''))
  .join('').replace(/ +/g, ' ').trim();

/** El nombre del niño, solo con caracteres que se saben dibujar.
 *  En mayúsculas va todo en grande; en minúsculas se respeta la inicial de cada palabra. @param {string} nombre */
export function nombreParaEscribir(nombre) {
  const limpio = dibujable(nombre);
  if (esMay()) return limpio.toUpperCase();
  return limpio.split(' ').map((p, i) => (i === 0 || esMayuscula(p[0]) ? p[0]?.toUpperCase() ?? '' : p[0]) + p.slice(1).toLowerCase()).join(' ');
}
