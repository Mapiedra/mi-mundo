// Mis Letras: genera la miniatura para compartir (Open Graph 1200x630) y los favicons.
// Las letras son las mismas que se repasan en la app (core/datos/letras.js).
// Uso: node mis-letras/scripts/make-social.mjs
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const p = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));
const { GLIFOS } = await import(`data:text/javascript,${encodeURIComponent(await (await import('node:fs/promises')).readFile(p('../core/datos/letras.js'), 'utf8'))}`);

// ---------- Miniatura 1200x630 ----------
const W = 1200, H = 630;
const trazos = (c, estilo) => GLIFOS[c].strokes.map((d) => `<path d="${d}" ${estilo}/>`).join('');
/** Una letra en su silueta; «hechos» son los trazos ya repasados. */
const letra = (c, x, color, hechos = 99) => `<g transform="translate(${x} 158) scale(2.05)" fill="none" stroke-linecap="round" stroke-linejoin="round">
  ${trazos(c, 'stroke="#b9d8b6" stroke-width="33"')}${trazos(c, 'stroke="#eef6ec" stroke-width="27"')}
  ${trazos(c, 'stroke="#8fb98d" stroke-width="2" stroke-dasharray="0.1 6"')}
  ${GLIFOS[c].strokes.slice(0, hechos).map((d) => `<path d="${d}" stroke="${color}" stroke-width="22"/>`).join('')}</g>`;
const fuente = 'font-family="Nunito, Segoe UI, Arial Rounded MT Bold, Arial, sans-serif"';
const fondo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#f4f8f2"/>
  <path d="M0 0 H560 L500 ${H} H0 Z" fill="#3d7a3f"/>
  ${letra('A', 566, '#e76f51')}${letra('B', 780, '#e39a2d')}${letra('E', 992, '#2a9d8f', 1)}
  <circle cx="${992 + 24 * 2.05}" cy="${158 + 12 * 2.05}" r="16" fill="#3aa860" stroke="#fff" stroke-width="5"/>
  <text x="60" y="330" ${fuente} font-weight="900" font-size="68" fill="#fff">Mis</text>
  <text x="60" y="406" ${fuente} font-weight="900" font-size="68" fill="#fff">Letras</text>
  <text x="60" y="464" ${fuente} font-weight="700" font-size="28" fill="#e3f0e1">Escribe el abecedario</text>
  <text x="60" y="502" ${fuente} font-weight="700" font-size="28" fill="#e3f0e1">con el dedo, con voz</text>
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
