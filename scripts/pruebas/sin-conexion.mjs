// Comprueba, con los mismos archivos que se publican (la lista de pages.yml), que cada app es
// instalable y que, con el servidor apagado, se sigue abriendo y jugando.
// Uso: node --experimental-websocket scripts/pruebas/sin-conexion.mjs   (no necesita el servidor)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join } from 'node:path';
import { abrirEdge, espera } from './edge.mjs';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const publicado = /cp -r (.+) _site\//.exec(await readFile(join(RAIZ, '.github/workflows/pages.yml'), 'utf8'))[1].split(' ');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
const servidor = createServer(async (req, res) => {
  let r = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/mi-mundo\//, '');
  if (!r || r.endsWith('/')) r += 'index.html';
  const [a, b] = r.split('/');
  try {
    if (!publicado.includes(a) || b === 'scripts' || b === 'source' || r.includes('..')) throw 0;
    const f = await readFile(join(RAIZ, r));
    res.writeHead(200, { 'Content-Type': TIPOS[extname(r)] || 'application/octet-stream' }).end(f);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}/mi-mundo/`;

const APPS = { '': [''], 'mi-garage/': ['', 'quiz'], 'mi-pasaporte/': ['', 'quiz'], 'mis-numeros/': ['', 'trace/7', 'train'], 'mis-letras/': ['', 'trace', 'trace/M', 'listen', 'initial', 'train', 'memory', 'name', 'album'],
  'mis-palabras/': ['', 'write', 'write/pingüino', 'syllables', 'spell', 'missing', 'listen', 'memory', 'album', 'ajustes'],
  'mis-colores/': ['', 'paint', 'paint/gris', 'listen', 'choose', 'sort', 'find', 'mix', 'album', 'free', 'lab', 'ajustes'],
  'mis-conceptos/': ['', 'put', 'put/abierto', 'look', 'listen', 'choose', 'opposite', 'memory', 'album', 'lab', 'ajustes'],
  'mis-formas/': ['', 'trace', 'trace/estrella', 'fit', 'listen', 'name', 'find', 'build', 'build/tren', 'memory', 'album', 'lab', 'ajustes'] };
const edge = await abrirEdge();
let mal = 0;
const paginas = await Promise.all(Object.entries(APPS).map(async ([app, rutas]) => {
  const p = await edge.pagina({ sinSW: false, almacen: { 'mi-mundo:v1': { nombre: 'Lucía' } } });
  await p.ir(`${base}${app}?captura`, 300);
  await p.ev('await navigator.serviceWorker.ready;');
  await espera(1500);
  const man = (await p.send('Page.getAppManifest')).result?.errors || [];
  // «in-incognito» solo quiere decir que la prueba usa un contexto privado
  const inst = ((await p.send('Page.getInstallabilityErrors')).result?.installabilityErrors || []).map((e) => e.errorId).filter((e) => e !== 'in-incognito');
  const guardados = await p.ev('let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n;');
  if (man.length || inst.length || p.errores.length) mal++;
  console.log(`${app || 'centro'}: manifest ${man.length ? JSON.stringify(man) : 'bien'}, instalable ${inst.length ? inst : 'sí'}, ${guardados} archivos guardados${p.errores.length ? `, ERRORES ${p.errores}` : ''}`);
  return { app, rutas, p };
}));
servidor.closeAllConnections(); await new Promise((r) => servidor.close(r));
await Promise.all(paginas.map(async ({ app, rutas, p }) => {
  const fallan = [];
  for (const r of rutas) {
    p.errores.length = 0;
    await p.ir(`${base}${app}?captura#/${r}`, 300);
    const ok = await p.ev(`return location.href.startsWith('${base}') && !!document.querySelector('main')?.childElementCount && document.querySelector('mm-barra h1').textContent`).catch(() => false);
    const js = p.errores.filter((e) => !/ERR_|Failed to load/.test(e) || /\.js|\.css/.test(e.replace(/fonts\.\S+/, '')));
    if (!ok || js.length) fallan.push(`#/${r} ${js}`);
  }
  if (fallan.length) mal++;
  console.log(`sin conexión, ${app || 'centro'}: ${fallan.length ? `FALLA ${fallan.join(' · ')}` : `bien (${rutas.length} pantallas)`}`);
}));
await edge.cerrar();
process.exit(mal ? 1 : 0);
