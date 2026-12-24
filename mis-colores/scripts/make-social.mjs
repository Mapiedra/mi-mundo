// Mis Colores: genera la miniatura para compartir (Open Graph 1200x630) y los favicons.
// Los dibujos y los tonos son los mismos de la app.
// Uso: node mis-colores/scripts/make-social.mjs
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { POR_ID } from '../datos/colores.js';

const p = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));
const codigo = await readFile(p('componentes/dibujos.js'), 'utf8');
/** El dibujo de la app, de un color. */
const dibujo = (id, color, x, y, t) => {
  const svg = new RegExp(`^  ${id}: \`([^\`]+)\``, 'm').exec(codigo)[1];
  const fina = POR_ID[color].oscuro ? '#b9bec5' : '#1b1f24';
  return `<g transform="translate(${x} ${y}) scale(${t / 200})" stroke="#1b1f24" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none">${svg
    .replaceAll('class="p"', `fill="${POR_ID[color].tono}"`).replaceAll('class="n"', 'fill="#1b1f24"').replaceAll('class="d"', 'fill="#f4f7fa"')
    .replaceAll('class="f"', '').replaceAll('class="l"', `stroke="${fina}" stroke-width="4"`)}</g>`;
};

// ---------- Miniatura 1200x630 ----------
const W = 1200, H = 630;
const fuente = 'font-family="Nunito, Segoe UI, Arial Rounded MT Bold, Arial, sans-serif"';
const fondo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#f5f5f4"/>
  <path d="M0 0 H540 L480 ${H} H0 Z" fill="#4a5563"/>
  ${dibujo('globo', 'rojo', 560, 50, 170)}${dibujo('coche', 'azul', 770, 40, 200)}${dibujo('pelota', 'amarillo', 1000, 56, 160)}
  ${dibujo('mochila', 'morado', 556, 236, 172)}${dibujo('camiseta', 'verde', 780, 236, 176)}${dibujo('paraguas', 'naranja', 1000, 232, 172)}
  ${['rojo', 'azul', 'amarillo', 'verde', 'rosa'].map((c, i) => dibujo('bote', c, 530 + i * 130, 456, 128)).join('')}
  <text x="60" y="330" ${fuente} font-weight="900" font-size="68" fill="#fff">Mis</text>
  <text x="60" y="406" ${fuente} font-weight="900" font-size="68" fill="#fff">Colores</text>
  <text x="60" y="464" ${fuente} font-weight="700" font-size="28" fill="#e9ecef">Pinta, busca y mezcla,</text>
  <text x="60" y="502" ${fuente} font-weight="700" font-size="28" fill="#e9ecef">con voz</text>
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
