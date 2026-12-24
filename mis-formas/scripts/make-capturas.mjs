// Mis Formas: capturas para instalar la app (manifest.webmanifest).
// Uso: BASE=http://localhost:5175/mi-mundo node --experimental-websocket mis-formas/scripts/make-capturas.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { abrirEdge } from '../../scripts/pruebas/edge.mjs';

const dir = fileURLToPath(new URL('../assets/screenshots/', import.meta.url));
const ANCHO = { ancho: 1280, alto: 800 }, ESTRECHO = { ancho: 540, alto: 1080, dpr: 2 };
const stars = { circulo: 5, cuadrado: 3, triangulo: 4, rectangulo: 2, ovalo: 1, estrella: 3, corazon: 2, esfera: 1 };
/** Pone las piezas que se digan de un tablero. */
const poner = (n) => `for (let k = 0; k < ${n}; k++) { const p = document.querySelector('.pieza:not([hidden]):not(.puesta)'); p.click(); await new Promise((r) => setTimeout(r, 60)); [...document.querySelectorAll('.sitio:not(.lleno)')].find((h) => h.dataset.forma === p.dataset.forma).click(); await new Promise((r) => setTimeout(r, 400)); }`;
const LISTA = [
  ['wide-home', '', 1, ANCHO], ['wide-fit', 'fit', 3, ANCHO, poner(2)], ['wide-build', 'build/tren', 2, ANCHO, poner(4)], ['wide-find', 'find', 4, ANCHO],
  ['narrow-home', '', 1, ESTRECHO], ['narrow-trace', 'trace/estrella', 1, ESTRECHO], ['narrow-build', 'build/casa', 2, ESTRECHO, poner(3)], ['narrow-album', 'album', 1, ESTRECHO],
];
await mkdir(dir, { recursive: true });
const edge = await abrirEdge();
await Promise.all(LISTA.map(async ([nombre, ruta, level, tam, antes]) => {
  const p = await edge.pagina({ ...tam, almacen: { 'mi-mundo:v1': { nombre: 'Lucía' }, 'mis-formas:v1': { stars, calm: true, demo: false, level, grupo: 'todas' } } });
  await p.ir(`mis-formas/?captura#/${ruta}`);
  await p.ev(`document.querySelector('mm-instalar')?.remove(); ${antes || ''}`);
  await writeFile(`${dir}${nombre}.png`, await p.foto());
  if (p.errores.length) console.log(nombre, p.errores);
  await p.cerrar();
}));
await edge.cerrar();
process.exit(0);
