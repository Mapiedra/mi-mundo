// Junta capturas de «antes» (pruebas/ref) y «después» (pruebas/despues) por parejas,
// para revisarlas a ojo. Uso: node scripts/pruebas/comparar.cjs <prefijo> [alto=360]
// Genera pruebas/comparar-<prefijo>.png (antes arriba, después abajo).
const path = require('path');
const fs = require('fs');
const sharp = require(path.join(__dirname, '../../node_modules/sharp'));
const [prefix, alto = '360'] = process.argv.slice(2);
const dir = path.join(__dirname, '../../pruebas');
(async () => {
  const files = fs.readdirSync(path.join(dir, 'ref')).filter((f) => f.startsWith(prefix) && fs.existsSync(path.join(dir, 'despues', f))).sort();
  const H = Number(alto), comps = [];
  let x = 0;
  for (const f of files) {
    const a = await sharp(path.join(dir, 'ref', f)).resize(null, H).toBuffer();
    const b = await sharp(path.join(dir, 'despues', f)).resize(null, H).toBuffer();
    const w = (await sharp(a).metadata()).width;
    comps.push({ input: a, left: x, top: 0 }, { input: b, left: x, top: H + 6 });
    x += w + 10;
  }
  const out = path.join(dir, `comparar-${prefix}.png`);
  await sharp({ create: { width: x, height: H * 2 + 6, channels: 4, background: '#444' } }).composite(comps).png().toFile(out);
  console.log(out, files.length, 'parejas');
})().catch((e) => { console.error(e); process.exit(1); });
