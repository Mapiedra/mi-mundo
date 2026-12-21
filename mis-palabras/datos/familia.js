// @ts-check
// Las palabras de la familia: el nombre del niño y las que añade un adulto en Ajustes.
// El texto va con los ajustes de la app (settings «mias»); las fotos, en IndexedDB, porque llenarían
// localStorage y dejarían de guardarse las estrellas. Nada sale del dispositivo.
import { settings } from '../../core/lib/almacen.js';
import { perfil } from '../../core/lib/perfil.js';
import { dibujable } from '../../core/componentes/letras.js';
import { silabasDe } from './silabas.js';

/** s: las sílabas, «tí-a A-na». @typedef {{ id: string, w: string, s: string, e: string, foto?: boolean }} Mia */
export const MAXIMO = 30;

/** @returns {Mia[]} */
export const mias = () => settings.get('mias') || [];

// ---------- Fotos ----------
/** @returns {Promise<IDBDatabase>} */
const abrir = () => new Promise((ok, mal) => {
  const r = indexedDB.open('mis-palabras', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('fotos');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => mal(r.error);
});
/** Una operación con las fotos. @param {IDBTransactionMode} modo @param {(s: IDBObjectStore) => IDBRequest} fn @returns {Promise<any>} */
async function fotos(modo, fn) {
  const db = await abrir();
  try {
    return await new Promise((ok, mal) => {
      const t = db.transaction('fotos', modo), r = fn(t.objectStore('fotos'));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => mal(t.error);
    });
  } finally { db.close(); }
}

/** Direcciones de las fotos ya leídas. @type {Map<string, string>} */
const urls = new Map();
/** @param {string} id */
function olvidar(id) {
  const u = urls.get(id);
  if (u) URL.revokeObjectURL(u);
  urls.delete(id);
}
/** La foto de una palabra, si la tiene y se puede leer. @param {Mia} m @returns {Promise<string | undefined>} */
export async function fotoDe(m) {
  if (!m.foto) return undefined;
  if (!urls.has(m.id)) {
    const b = await fotos('readonly', (s) => s.get(m.id)).catch(() => null);
    if (b && !urls.has(m.id)) urls.set(m.id, URL.createObjectURL(b));
  }
  return urls.get(m.id);
}

/** Recorta la foto en cuadrado y la reduce (256 px), aquí mismo. @param {Blob} archivo @returns {Promise<Blob>} */
export async function reducirFoto(archivo) {
  const img = await createImageBitmap(archivo);
  const lado = Math.min(img.width, img.height), c = document.createElement('canvas');
  c.width = c.height = 256;
  /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')).drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 256, 256);
  img.close();
  return new Promise((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal(new Error('foto'))), 'image/jpeg', 0.85));
}

/**
 * Guarda una palabra nueva o cambiada. Falla si el navegador no puede guardar la foto.
 * @param {Mia} m @param {Blob | null} [foto]  una foto nueva; sin ella se queda la que hubiera
 */
export async function guardar(m, foto) {
  if (foto) { await fotos('readwrite', (s) => s.put(foto, m.id)); olvidar(m.id); } else if (!m.foto) await quitarFoto(m.id);
  const lista = mias();
  settings.set('mias', lista.some((x) => x.id === m.id) ? lista.map((x) => (x.id === m.id ? m : x)) : [...lista, m]);
}
/** @param {string} id */
export async function borrar(id) {
  settings.set('mias', mias().filter((x) => x.id !== id));
  await quitarFoto(id);
}
/** @param {string} id */
async function quitarFoto(id) {
  olvidar(id);
  await fotos('readwrite', (s) => s.delete(id)).catch(() => {}); // sin IndexedDB no hay nada que quitar
}

/** @param {string} s */
const partes = (s) => s.split(/[- ]+/).filter(Boolean);

/** Las palabras de la familia, listas para jugar. Si una foto no se puede leer, sale su emoji. */
export async function cargarFamilia() {
  perfil.recargar();
  const nombre = dibujable(perfil.nombre);
  const propias = await Promise.all(mias().map(async (m) => ({ id: m.id, name: m.w, silabas: partes(m.s), e: m.e, foto: await fotoDe(m) })));
  return [...(nombre ? [{ id: 'mi-nombre', name: nombre, silabas: partes(silabasDe(nombre)), e: '🧒', foto: undefined }] : []), ...propias];
}
