// @ts-check
// El paquete en marcha: convierte la declaración (paquete.js) en lo que usan los juegos.
import { settings } from './lib/almacen.js';
import { el, shuffle } from './lib/dom.js';

/** @typedef {import('./tipos.d.js').Paquete} Paquete */

/** @type {Paquete} */
let decl;
/** @type {any[]} */
let all = [];
/** @type {Record<string, any>} */
let byId = {};

/**
 * Carga la colección y deja el paquete listo. Lo llama el motor al arrancar.
 * @param {Paquete} d
 */
export async function iniciarPaquete(d) {
  decl = d;
  const raw = await d.coleccion.cargar();
  all = raw.map((e) => {
    if (e.id == null) e.id = e.slug ?? e.code;
    return e;
  });
  byId = Object.fromEntries(all.map((e) => [e.id, e]));
}

export const pack = {
  /** Vuelve a cargar la colección (p. ej. al añadir palabras en Ajustes). */
  recargar: () => iniciarPaquete(decl),
  get decl() { return decl; },
  get all() { return all; },
  get byId() { return byId; },
  get forma() { return decl.forma; },
  /** alto/ancho de las imágenes */
  get ratio() { return decl.forma === 'rect' ? 0.75 : 1; },
  get premio() { return decl.coleccion.premio; },

  // ---------- niveles y zonas ----------
  get niveles() { return decl.niveles || []; },
  nivel() {
    const n = this.niveles;
    return n.find((l) => l.id === settings.get('level')) || n[0] || { id: 99, label: '', icon: '' };
  },
  zona() {
    const z = decl.zonas;
    if (!z) return null;
    return z.lista.find((r) => r.id === settings.get(z.clave || 'region')) || z.lista[0];
  },
  /** Palabra para lo que se adivina: «marca», «país» o, en una zona, «comunidad». */
  cosa() { return this.zona()?.cosa || decl.coleccion.cosa; },

  /**
   * Elementos en juego: los de la zona y del nivel elegidos (y anteriores) que estén activos.
   * Si hay muy pocos, se completan con los siguientes más fáciles de la zona.
   */
  pool(min = decl.coleccion.minimo ?? 6) {
    const z = this.zona();
    let base = z ? all.filter(z.test) : all;
    if (decl.ajustes?.elegirElementos) {
      const chosen = settings.get('brands');
      if (chosen) {
        const f = base.filter((e) => chosen.includes(e.id));
        if (f.length >= 4) base = f;
      }
    }
    const L = this.niveles.length ? this.nivel().id : 99;
    const p = base.filter((e) => (e.level || 1) <= L);
    if (p.length >= min) return p;
    return [...base].sort((a, b) => (a.level || 1) - (b.level || 1)).slice(0, Math.max(min, p.length));
  },

  /**
   * Opciones incorrectas para una pregunta. En niveles altos (3+) se prefieren elementos de la
   * misma zona (`sub`) y, en experto (4), los que se parecen de verdad (`similar`).
   * @param {any} target @param {number} n @param {any[]} [list]
   */
  distractors(target, n, list = this.pool()) {
    const L = this.niveles.length ? this.nivel().id : 1;
    /** @type {any[]} */
    const out = [];
    /** @param {any[]} cands */
    const add = (cands) => {
      for (const c of shuffle(cands)) {
        if (out.length >= n) return;
        if (c && c !== target && !out.includes(c) && c.name !== target.name) out.push(c);
      }
    };
    if (L >= (decl.coleccion.parecidosDesde ?? 4) && target.similar) add(target.similar.map((/** @type {string} */ id) => byId[id]));
    if (L >= 3 && target.sub) add(list.filter((c) => c.sub === target.sub));
    add(list);
    if (out.length < n) {
      const z = this.zona();
      add(all.filter((c) => (!z || z.test(c)) && (c.level || 1) <= Math.max(L, 2)));
    }
    if (decl.coleccion.completar) add(all);
    return out;
  },

  // ---------- imágenes y frases ----------
  /** @param {any} e */
  imgUrl(e) { return decl.coleccion.imagen ? decl.coleccion.imagen(e) : ''; },
  /** La imagen del elemento, o su dibujo si la colección no tiene imágenes. @param {any} e @param {string} [cls] */
  img(e, cls = 'item-img') {
    if (decl.coleccion.dibujo) return decl.coleccion.dibujo(e);
    const alt = decl.coleccion.alt ? decl.coleccion.alt(e) : e.name;
    return el(`img.${cls}`, { src: this.imgUrl(e), alt, draggable: false });
  },
  /** «Japón está en Asia», «Galicia está en el norte de España»… (o solo el nombre) @param {any} e */
  dondeEsta(e) { return decl.frases?.dondeEsta ? decl.frases.dondeEsta(e) : e.say; },
  /** «2 estrellas» @param {number} n */
  premios(n) { return `${n} ${n === 1 ? decl.coleccion.premio.uno : decl.coleccion.premio.varios}`; },
};
