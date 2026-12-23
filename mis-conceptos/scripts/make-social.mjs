// Mis Conceptos: genera la miniatura para compartir (Open Graph 1200x630) y los favicons.
// Solo con dibujos propios (sin pictogramas de ARASAAC): la caja del icono con la pelota dentro y fuera.
// Uso: node mis-conceptos/scripts/make-social.mjs
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const p = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));

// ---------- Miniatura 1200x630 ----------
const W = 1200, H = 630;
const fuente = 'font-family="Nunito, Segoe UI, Arial Rounded MT Bold, Arial, sans-serif"';
const pelota = (x, y) => `<g transform="translate(${x} ${y})"><circle r="98" fill="#fff"/>
  <path d="M0-98C-50-70-66-26-60 76L0 98 60 76C66-26 50-70 0-98Z" fill="#f2c230"/>
  <path d="M0-98C-50-70-66-26-60 76L-92 34C-108-26-66-90 0-98Z" fill="#3f8fe0"/><path d="M0-98C50-70 66-26 60 76L92 34C108-26 66-90 0-98Z" fill="#e8412f"/><circle r="98" fill="none"/></g>`;
const atras = '<path d="M118 262 162 196H350L394 262Z" fill="#7d5418"/><path d="M118 262 162 196 98 150 48 212Z" fill="#e9bf67"/><path d="M394 262 350 196 414 150 464 212Z" fill="#e9bf67"/>';
const frente = '<path d="M118 262H394V424H118Z" fill="#d3a03f"/><path d="M226 262H286V318H226Z" fill="#f4e0b4"/>';
const tarjeta = (y, dibujo, texto) => `<g transform="translate(640 ${y})"><rect width="500" height="262" rx="28" fill="#fff" stroke="#ebbccb" stroke-width="4"/>
  <g transform="translate(6 8) scale(.56)" stroke="#1a1a1a" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">${dibujo}</g>
  <text x="392" y="148" text-anchor="middle" ${fuente} font-weight="900" font-size="46" fill="#a8395f">${texto}</text></g>`;
const fondo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#fcf5f7"/>
  <path d="M0 0 H600 L540 ${H} H0 Z" fill="#a8395f"/>
  ${tarjeta(38, atras + pelota(256, 186) + frente, 'dentro')}
  ${tarjeta(330, `<g transform="translate(-26 0)">${atras}${frente}</g>${pelota(430, 330)}`, 'fuera')}
  <text x="60" y="330" ${fuente} font-weight="900" font-size="68" fill="#fff">Mis</text>
  <text x="60" y="406" ${fuente} font-weight="900" font-size="68" fill="#fff">Conceptos</text>
  <text x="60" y="464" ${fuente} font-weight="700" font-size="28" fill="#f9e3ea">Grande, dentro, abierto…</text>
  <text x="60" y="502" ${fuente} font-weight="700" font-size="28" fill="#f9e3ea">con dibujos claros y voz</text>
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
