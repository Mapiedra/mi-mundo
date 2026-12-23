// Mis Formas: genera la miniatura para compartir (Open Graph 1200x630) y los favicons.
// Las formas son las mismas de la app (datos/formas.js).
// Uso: node mis-formas/scripts/make-social.mjs
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const p = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));
const { POR_ID } = await import(`data:text/javascript,${encodeURIComponent(await readFile(p('datos/formas.js'), 'utf8'))}`);

// ---------- Miniatura 1200x630 ----------
const W = 1200, H = 630;
const fuente = 'font-family="Nunito, Segoe UI, Arial Rounded MT Bold, Arial, sans-serif"';
const oscuro = { '#e76f51': '#a85340', '#6fa83a': '#557f31', '#3d85c6': '#336694', '#e39a2d': '#a57230' };
/** Una pieza de color, o su hueco. */
const pieza = (id, x, y, k, color) => `<path transform="translate(${x} ${y}) scale(${k})" d="${POR_ID[id].trazo} Z" stroke-width="4" stroke-linejoin="round" ${color ? `fill="${color}" stroke="${oscuro[color]}"` : 'fill="#d3d8e6" stroke="#a3abc4" stroke-dasharray="7 6"'}/>`;
const fondo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#f5f6fb"/>
  <path d="M0 0 H560 L500 ${H} H0 Z" fill="#3f4f9e"/>
  <rect x="600" y="60" width="540" height="510" rx="36" fill="#fbf7ef" stroke="#e2d6bf" stroke-width="6"/>
  ${pieza('circulo', 645, 90, 1.5, '#3d85c6')}${pieza('cuadrado', 885, 90, 1.5, '#6fa83a')}
  ${pieza('estrella', 885, 330, 1.5, '#e39a2d')}${pieza('triangulo', 645, 330, 1.5)}
  <g transform="rotate(-12 700 400)">${pieza('triangulo', 575, 290, 1.5, '#e76f51')}</g>
  <text x="60" y="330" ${fuente} font-weight="900" font-size="68" fill="#fff">Mis</text>
  <text x="60" y="406" ${fuente} font-weight="900" font-size="68" fill="#fff">Formas</text>
  <text x="60" y="464" ${fuente} font-weight="700" font-size="28" fill="#e5e8f6">Dibújalas con el dedo</text>
  <text x="60" y="502" ${fuente} font-weight="700" font-size="28" fill="#e5e8f6">y encájalas, con voz</text>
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
