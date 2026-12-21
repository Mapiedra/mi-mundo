// Mis Palabras: genera la miniatura para compartir (Open Graph 1200x630) y los favicons.
// Las letras son las mismas que se repasan en la app (core/datos/letras.js).
// Uso: node mis-palabras/scripts/make-social.mjs
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const p = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));
const { GLIFOS } = await import(`data:text/javascript,${encodeURIComponent(await (await import('node:fs/promises')).readFile(p('../core/datos/letras.js'), 'utf8'))}`);

// ---------- Miniatura 1200x630 ----------
const W = 1200, H = 630;
const trazos = (c, estilo) => GLIFOS[c].strokes.map((d) => `<path d="${d}" ${estilo}/>`).join('');
/** Una letra en su silueta; «hechos» son los trazos ya repasados. */
const letra = (c, x, color, hechos = 99) => `<g transform="translate(${x} 208) scale(1.5)" fill="none" stroke-linecap="round" stroke-linejoin="round">
  ${trazos(c, 'stroke="#e6c3ae" stroke-width="33"')}${trazos(c, 'stroke="#fdf5ee" stroke-width="27"')}
  ${trazos(c, 'stroke="#cf9d80" stroke-width="2" stroke-dasharray="0.1 6"')}
  ${GLIFOS[c].strokes.slice(0, hechos).map((d) => `<path d="${d}" stroke="${color}" stroke-width="22"/>`).join('')}</g>`;
const fuente = 'font-family="Nunito, Segoe UI, Arial Rounded MT Bold, Arial, sans-serif"';
// «PATO»: PA ya escrito, la T a medias y la O por escribir, como en la app
let x = 556;
const palabra = [['P', '#7e6bd6'], ['A', '#e76f51'], ['T', '#e76f51', 1], ['O', '#3d85c6', 0]]
  .map(([c, color, n]) => { const g = letra(c, x, color, n); x += GLIFOS[c].ancho * 1.5; return g; }).join('');
const fondo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#fbf6f1"/>
  <path d="M0 0 H560 L500 ${H} H0 Z" fill="#b0562a"/>
  ${palabra}
  <text x="60" y="330" ${fuente} font-weight="900" font-size="68" fill="#fff">Mis</text>
  <text x="60" y="406" ${fuente} font-weight="900" font-size="68" fill="#fff">Palabras</text>
  <text x="60" y="464" ${fuente} font-weight="700" font-size="28" fill="#f8e8dd">Escribe tus primeras palabras</text>
  <text x="60" y="502" ${fuente} font-weight="700" font-size="28" fill="#f8e8dd">con el dedo, con voz</text>
</svg>`);
const icono = await sharp(p('assets/icons/icon.svg'), { density: 300 }).resize(190, 190).png().toBuffer();
await sharp(fondo).composite([{ input: icono, left: 60, top: 60 }]).png({ compressionLevel: 9 }).toFile(p('assets/social.png'));
// WhatsApp y otras apps prefieren un JPG ligero (sin transparencia, menos de 300 KB).
await sharp(p('assets/social.png')).flatten({ background: '#ffffff' }).jpeg({ quality: 86, mozjpeg: true }).toFile(p('assets/social.jpg'));

// ---------- Favicons ----------
const pngAt = (size) => sharp(p('assets/icons/icon.svg'), { density: 300 }).resize(size, size).png().toBuffer();
const f16 = await pngAt(16), f32 = await pngAt(32), f48 = await pngAt(48);
await writeFile(p('assets/icons/favicon-32.png'), f32);
await writeFile(p('assets/icons/favicon-16.png'), f16);

// favicon.ico con PNG incrustados (formato ICO estándar)
const imgs = [[16, f16], [32, f32], [48, f48]];
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(imgs.length, 4);
let offset = 6 + 16 * imgs.length;
const dir = imgs.map(([s, buf]) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
  e.writeUInt32LE(buf.length, 8); e.writeUInt32LE(offset, 12);
  offset += buf.length;
  return e;
});
await writeFile(p('favicon.ico'), Buffer.concat([header, ...dir, ...imgs.map(([, b]) => b)]));
console.log('miniatura y favicons listos');
