// Descarga UNA vez los pictogramas de ARASAAC que usa la app y los deja listos en assets/.
// La app no llama nunca a ARASAAC: estos archivos se guardan en el repositorio.
// Autor pictogramas: Sergio Palao. Origen: ARASAAC (http://www.arasaac.org). Licencia: CC (BY-NC-SA).
// Propiedad: Gobierno de Aragón (España)
// Uso: node mis-conceptos/scripts/fetch-pictos.mjs [--todo]   (sin --todo, solo los que faltan)
import sharp from 'sharp';
import { access, readdir, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { CONCEPTOS } from '../datos/conceptos.js';
import { COSAS } from '../datos/objetos.js';

const ruta = (r) => fileURLToPath(new URL(`../${r}`, import.meta.url));
const todo = process.argv.includes('--todo');
const LADO = 320;
const tareas = [
  ...CONCEPTOS.map((c) => ({ archivo: `assets/pictos/${c.id}.png`, n: c.picto, recorta: false })),
  ...Object.values(COSAS).map((c) => ({ archivo: `assets/objetos/${c.id}.png`, n: c.picto, recorta: true })),
];

const cola = [...tareas];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let t; (t = cola.shift());) {
    if (!todo && await access(ruta(t.archivo)).then(() => true, () => false)) continue;
    const res = await fetch(`https://static.arasaac.org/pictograms/${t.n}/${t.n}_500.png`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`${t.archivo}: ${res.status}`);
    let img = sharp(Buffer.from(await res.arrayBuffer()));
    // A los objetos se les quita el margen, para que se apoyen de verdad en el suelo o en la mesa
    if (t.recorta) img = sharp(await img.trim({ threshold: 10 }).toBuffer());
    await img.resize(LADO, LADO, { fit: 'inside' }).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile(ruta(t.archivo));
    console.log(t.archivo);
  }
}));

// Medidas de los objetos, para colocarlos sin esperar a que carguen
const medidas = {};
for (const c of Object.values(COSAS)) { const m = await sharp(ruta(`assets/objetos/${c.id}.png`)).metadata(); medidas[c.id] = [m.width, m.height]; }
await writeFile(ruta('datos/medidas.js'), `// @ts-check\n// Generado por scripts/fetch-pictos.mjs: ancho y alto de cada objeto.\n/** @type {Record<string, [number, number]>} */\nexport const MEDIDAS = ${JSON.stringify(medidas)};\n`);

// Lo que ya no se usa
for (const d of ['pictos', 'objetos']) for (const f of await readdir(ruta(`assets/${d}`))) if (!tareas.some((t) => t.archivo === `assets/${d}/${f}`)) { await unlink(ruta(`assets/${d}/${f}`)); console.log('quitado', f); }

await writeFile(ruta('assets/LICENCIA.md'), `# Pictogramas de ARASAAC

Autor pictogramas: Sergio Palao. Origen: ARASAAC (http://www.arasaac.org). Licencia: CC (BY-NC-SA). Propiedad: Gobierno de Aragón (España)

- Licencia: https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es · Condiciones: https://arasaac.org/terms-of-use
- Cambios hechos: tamaño reducido a ${LADO} px y, en los objetos, margen recortado.
- Las escenas de Mis Conceptos (\`datos/escenas/\`) y sus capturas combinan estos pictogramas con dibujos propios y se
  comparten con la misma licencia, CC BY-NC-SA. No se pueden usar con fines comerciales.

| Archivo | Número en ARASAAC |
|---|---|
${tareas.map((t) => `| ${t.archivo.replace('assets/', '')} | [${t.n}](https://arasaac.org/pictograms/es/${t.n}) |`).join('\n')}
`);
console.log(tareas.length, 'pictogramas listos');
