// Capturas repetibles de todas las apps en varios tamaños (mismo azar, sin voz ni animaciones).
// Uso: node --experimental-websocket scripts/pruebas/foto.mjs <carpeta> [grupos: numeros1,garaje…]
//      node --experimental-websocket scripts/pruebas/foto.mjs --comparar <antes> <despues>
// Con --comparar dice qué capturas cambian y cuántos píxeles.
import { mkdir, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { abrirEdge } from './edge.mjs';

const TAM = { ap: [1280, 800], ve: [800, 1280], mo: [500, 1000], mi: [375, 667] };
const premios = Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i * 3, 1 + (i % 3)]));
const NUM = { stars: premios, record: 23, recordAt: 24, calm: true, demo: false };
const LET = { stars: { A: 3, B: 1, M: 2, Ñ: 1, a: 2, e: 1, ñ: 1 }, calm: true, demo: false };
const PAL = { stars: { mano: 3, pato: 1, mamá: 2, gato: 1 }, calm: true, demo: false, mias: [{ id: 'mia-1', w: 'abuela', s: 'a-bue-la', e: '👵' }, { id: 'mia-2', w: 'tía Ana', s: 'tí-a A-na', e: '👩' }] };
const base = { 'mi-mundo:v1': { nombre: 'Lucía' }, 'mi-garage:v1': { calm: true }, 'mi-pasaporte:v1': { calm: true } };
/** [nombre, app, rutas, almacén] */
const GRUPOS = [
  ['mundo', '', ['', 'ajustes'], {}],
  ['garaje', 'mi-garage/', ['', 'quiz', 'listen', 'puzzle', 'memory', 'spell', 'garage', 'ajustes'], {}],
  ['pasaporte', 'mi-pasaporte/', ['', 'quiz', 'listen', 'puzzle', 'memory', 'where', 'continent', 'passport', 'ajustes'], {}],
  ...[1, 2, 3].map((level) => [`numeros${level}`, 'mis-numeros/', level === 1
    ? ['', 'trace', 'trace/0', 'trace/7', 'trace/37', 'trace/100', 'listen', 'count', 'make', 'train', 'memory', 'album', 'record', 'lab', 'ajustes']
    : ['trace/4', 'trace/58', 'listen', 'train'], { 'mis-numeros:v1': { ...NUM, level } }]),
  ...[['may', 1], ['min', 1], ['may', 2], ['min', 3]].map(([forma, level]) => [`letras-${forma}${level}`, 'mis-letras/', level === 1
    ? ['', 'trace', 'trace/A', 'trace/Ñ', 'trace/W', 'trace/i', 'trace/g', 'trace/m', 'listen', 'initial', 'train', 'memory', 'name', 'album', 'lab', 'ajustes']
    : ['', 'trace/R', 'trace/ñ', 'listen', 'initial', 'train', 'memory'], { 'mis-letras:v1': { ...LET, forma, level } }]),
  ...[['may', 1, 'p1'], ['min', 1, 'p5'], ['may', 2, 'p4'], ['min', 3, 'p7'], ['may', 4, 'p6'], ['min', 2, 'familia'], ['may', 1, 'todas']].map(([forma, level, grupo]) => [`palabras-${grupo}`, 'mis-palabras/', [
    ...(grupo === 'p1' ? ['', 'album', 'ajustes', 'write/helicóptero', 'write/sol', 'write/pingüino', 'write/mano'] : []), ...(grupo === 'familia' ? ['write/mia-2', 'write/mi-nombre'] : []),
    'write', `write/${{ p1: 'luna', p5: 'queso', p4: 'tren', p7: 'mariposa', p6: 'avión', familia: 'mia-1', todas: 'pato' }[grupo]}`, 'syllables', 'spell', 'missing', 'listen', 'memory',
  ], { 'mis-palabras:v1': { ...PAL, forma, level, grupo } }]),
  ...[['p1', 1], ['p2', 3], ['p3', 4], ['p5', 2]].map(([grupo, level]) => [`colores-${grupo}`, 'mis-colores/', [
    ...(grupo === 'p1' ? ['', 'album', 'free', 'lab', 'ajustes'] : []), 'paint', 'listen', 'choose', 'sort', 'find', 'mix',
  ], { 'mis-colores:v1': { stars: { rojo: 12, azul: 1, gris: 3 }, calm: true, grupo, level } }]),
  ...[[1, 'primeras'], [2, 'nuevas'], [3, 'lados'], [4, 'todas'], [3, 'mas', 5], [4, 'cuerpos', 6]].map(([level, grupo, n = level]) => [`formas${n}`, 'mis-formas/', level === 1
    ? ['', 'trace', 'trace/circulo', 'trace/cuadrado', 'trace/estrella', 'fit', 'listen', 'name', 'find', 'memory', 'build/casa', 'album', 'lab', 'ajustes'] : ['trace', `trace/${{ 2: 'corazon', 3: 'dodecagono', 4: 'rombo', 5: 'luna', 6: 'cruz' }[n]}`, 'fit', 'listen', 'name', 'find', 'memory', `build/${{ 2: 'pez', 3: 'tren', 4: 'cohete' }[level]}`],
  { 'mis-formas:v1': { stars: { circulo: 3, cuadrado: 1, estrella: 2 }, calm: true, demo: false, level, grupo } }]),
  ...[['donde', 1], ['como', 3], ['cuanto', 2], ['estado', 4], ['pasa', 2], ['cuando', 3], ['siento', 1]].map(([familia, level]) => [`conceptos-${familia}`, 'mis-conceptos/', [
    ...(familia === 'donde' ? ['', 'ajustes'] : []), 'put', 'look', 'listen', 'choose', 'opposite', 'memory', 'album',
  ], { 'mis-conceptos:v1': { stars: { dentro: 3, arriba: 1, grande: 2 }, calm: true, familia, level } }]),
];

const args = process.argv.slice(2);
if (args[0] === '--comparar') await comparar(args[1], args[2]); else await fotos(args[0], args[1]);

async function fotos(dir, filtro) {
  await mkdir(dir, { recursive: true });
  const edge = await abrirEdge();
  let n = 0;
  const tareas = [];
  for (const [nombre, app, rutas, extra] of GRUPOS) {
    if (filtro && !filtro.split(',').some((f) => nombre.startsWith(f))) continue;
    for (const [t, [ancho, alto]] of Object.entries(TAM)) tareas.push(async () => {
      const p = await edge.pagina({ ancho, alto, almacen: { ...base, ...extra } });
      for (const r of rutas) {
        await p.ir(`${app}?captura#/${r}`);
        await writeFile(join(dir, `${nombre}_${r.replace(/\//g, '-') || 'inicio'}_${t}.png`), await p.foto());
        n++;
        // Nada debe desbordar (salvo las pantallas con desplazamiento propio)
        const s = await p.ev(`const d = document.documentElement; const v = document.querySelector('main'); return v.classList.contains('scroll-y') ? '' : [d.scrollWidth > d.clientWidth + 1 && 'ancho', d.scrollHeight > d.clientHeight + 1 && 'alto', v.scrollHeight > v.clientHeight + 2 && 'vista', v.scrollWidth > v.clientWidth + 2 && 'vista-ancho'].filter(Boolean).join(' ')`);
        if (s) console.log(`DESBORDA (${s}) ${nombre} #/${r} ${ancho}x${alto}`);
      }
      if (p.errores.length) console.log(`ERRORES ${nombre} ${t}:`, [...new Set(p.errores)].join(' | '));
      await p.cerrar();
    });
  }
  // Seis páginas a la vez
  await Promise.all(Array.from({ length: 6 }, async () => { while (tareas.length) await tareas.shift()(); }));
  await edge.cerrar();
  console.log(n, 'capturas en', dir);
}

async function comparar(a, b) {
  const { default: sharp } = await import('sharp');
  let iguales = 0;
  for (const f of (await readdir(b)).filter((x) => x.endsWith('.png'))) {
    let A, B;
    try { [A, B] = await Promise.all([a, b].map((d) => sharp(join(d, f)).removeAlpha().raw().toBuffer())); } catch { console.log('falta', f); continue; }
    let dif = 0;
    for (let i = 0; i < A.length; i += 3) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) dif++;
    if (dif) console.log(`${f}: ${dif} px (${((dif * 300) / A.length).toFixed(2)} %)`); else iguales++;
  }
  console.log(iguales, 'capturas iguales');
}
