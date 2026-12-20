// Genera la miniatura para compartir (Open Graph 1200x630) y los favicons.
// Uso: node scripts/make-social.mjs
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { GLYPHS } from '../datos/cifras.js';

const p = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));

// ---------- Miniatura 1200x630 ----------
const W = 1200, H = 630;
const S = 2.05;                          // escala de las cifras (caja de 100 × 140)
const digits = [
  { d: 1, color: '#e39a2d', fill: 1 },
  { d: 2, color: '#c9a227', fill: 1 },
  { d: 3, color: '#6fa83a', fill: 0.55, len: 279 }, // len: longitud del trazo (getTotalLength)
];
const x0 = 548, adv = 212, ty = (H - 140 * S) / 2;

const glyph = ({ d, color, fill, len }, k) => {
  // (sharp no entiende pathLength: los guiones van en unidades reales)
  const paths = GLYPHS[d].strokes;
  const t = `translate(${x0 + k * adv} ${ty}) scale(${S})`;
  return `<g transform="${t}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${paths.map((s) => `<path d="${s}" stroke="#cbbde6" stroke-width="32"/>`).join('')}
    ${paths.map((s) => `<path d="${s}" stroke="#f3effa" stroke-width="26"/>`).join('')}
    ${paths.map((s) => `<path d="${s}" stroke="#a597cc" stroke-width="2" stroke-dasharray="0.1 6"/>`).join('')}
    ${paths.map((s) => `<path d="${s}" stroke="${color}" stroke-width="21"${fill < 1 ? ` stroke-dasharray="${fill * len} 1000"` : ''}/>`).join('')}
  </g>`;
};

const bg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#f6f3f9"/>
  <rect x="0" y="0" width="500" height="${H}" fill="#6a4fa3"/>
  <path d="M500 0 L560 0 L500 ${H} Z" fill="#6a4fa3"/>
  ${digits.map(glyph).join('')}
  <text x="60" y="330" font-family="Nunito, Segoe UI, Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="66" fill="#ffffff">Mis</text>
  <text x="60" y="406" font-family="Nunito, Segoe UI, Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="66" fill="#ffffff">Números</text>
  <text x="60" y="464" font-family="Nunito, Segoe UI, Arial, sans-serif" font-weight="700" font-size="28" fill="#ebe4f6">Escribe y cuenta con el dedo</text>
  <text x="60" y="502" font-family="Nunito, Segoe UI, Arial, sans-serif" font-weight="700" font-size="28" fill="#ebe4f6">del 0 al 100, con voz</text>
</svg>`);

const icon = await sharp(p('assets/icons/icon.svg'), { density: 300 }).resize(190, 190).png().toBuffer();
// Punto verde donde va el dedo en el 3 (al 55 % del trazo, calculado con getPointAtLength)
const dot = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><circle cx="22" cy="22" r="17" fill="#3aa860" stroke="#fff" stroke-width="5"/></svg>`);

await sharp(bg)
  .composite([
    { input: icon, left: 60, top: 60 },
    { input: dot, left: Math.round(x0 + 2 * adv + 65.8 * S - 22), top: Math.round(ty + 72.4 * S - 22) },
  ])
  .png({ compressionLevel: 9 })
  .toFile(p('assets/social.png'));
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
