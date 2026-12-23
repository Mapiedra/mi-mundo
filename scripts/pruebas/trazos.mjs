// Prueba los trazos con un dedo simulado: todas las cifras, letras y tildes se deben poder
// completar con un pulso algo tembloroso, y no se deben completar atajando.
// En Mis Palabras, además, todas las sílabas que se escriben, en ABC y abc.
// Uso: node --experimental-websocket scripts/pruebas/trazos.mjs [mis-formas…]
import { abrirEdge } from './edge.mjs';

const edge = await abrirEdge();
const prueba = (origen, soloSeguir = false, cruzar = false) => `
  const soloSeguir = ${soloSeguir}, cruzar = ${cruzar};
  const { createTracer, TOLERANCE } = await import('/mi-mundo/core/componentes/trazo.js');
  ${origen}
  const caja = document.createElement('div');
  caja.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff';
  document.body.append(caja);
  const fallos = []; let ok = 0, atajos = 0;
  const nuevo = (figura, tolerance, ancho, alto) => {
    caja.style.width = ancho + 'px'; caja.style.height = alto + 'px';
    const t = createTracer({ figura, tolerance, guides: 'all' });
    caja.replaceChildren(t.node);
    const m = t.node.getScreenCTM();
    const ev = (tipo, [x, y]) => { const q = new DOMPoint(x, y).matrixTransform(m); t.node.dispatchEvent(new PointerEvent(tipo, { pointerId: 1, button: 0, clientX: q.x, clientY: q.y, bubbles: true, cancelable: true })); };
    return { t, ev };
  };
  const recorrer = (ev, pts) => { ev('pointerdown', pts[0]); pts.slice(1).forEach((q) => ev('pointermove', q)); ev('pointerup', pts[pts.length - 1]); };
  for (const [nombre, figura] of figuras) {
    for (const [nivel, tolerance] of Object.entries(TOLERANCE)) for (const [ancho, alto] of [[720, 640], [340, 330]]) {
      // 1. Siguiendo el camino, con temblor suave (hasta 7 unidades)
      const { t, ev } = nuevo(figura, tolerance, ancho, alto);
      t.strokes.forEach((s, i) => {
        const pts = s.pts.filter((_, k) => k % 4 === 0 || k === s.pts.length - 1).map(([x, y], k) => [x + 5 * Math.sin(k / 3 + i), y + 5 * Math.cos(k / 4)]);
        recorrer(ev, pts);
        if (t.state.cur < i + 1 && !t.done) fallos.push(nombre + ' (' + nivel + ' ' + ancho + '): el trazo ' + (i + 1) + ' se queda en ' + Math.round(100 * t.state.p / (s.pts.length - 1)) + ' %');
      });
      if (t.done) ok++; else fallos.push(nombre + ' sin terminar');
      if (soloSeguir) continue; // sílabas: sus letras ya se prueban una a una
      // 2. Atajo: en línea recta del principio al final de cada trazo que no sea recto
      t.strokes.forEach((s, i) => {
        const a = s.pts[0], b = s.pts[s.pts.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const lejos = Math.max(...s.pts.map((q) => Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / L));
        if (s.punto || (L > 20 && lejos < 45)) return;
        const { t: t2, ev: ev2 } = nuevo({ ...figura, partes: [{ glifo: { tip: '', strokes: [s.path] }, dx: 0 }] }, tolerance, ancho, alto);
        const n = Math.max(2, Math.round(L / 3));
        recorrer(ev2, Array.from({ length: n + 1 }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n].map((v, j) => v - (j ? 0 : s.dx))));
        atajos++;
        if (t2.done) fallos.push(nombre + ' (' + nivel + ' ' + ancho + '): el trazo ' + (i + 1) + ' se completa atajando');
      });
      // …y en dibujos cerrados (formas), cruzando por el centro: del inicio a la mitad del contorno y vuelta
      t.strokes.forEach((s, i) => {
        const fin = s.pts.length - 1, [a, m, b] = [s.pts[0], s.pts[Math.round(fin / 2)], s.pts[fin]];
        if (!cruzar || Math.hypot(a[0] - b[0], a[1] - b[1]) > 2) return;
        const { t: t4, ev: ev4 } = nuevo(figura, tolerance, ancho, alto);
        const recta = (p, q) => Array.from({ length: 31 }, (_, k) => [p[0] + (q[0] - p[0]) * k / 30, p[1] + (q[1] - p[1]) * k / 30]);
        recorrer(ev4, [...recta(a, m), ...recta(m, b)]);
        atajos++;
        if (t4.done) fallos.push(nombre + ' (' + nivel + ' ' + ancho + '): se completa cruzando por el centro');
      });
      // 3. Vueltas: bajar solo la mitad y subir no vale como dar la vuelta
      t.strokes.forEach((s, i) => {
        if (!s.giros.length || s.giros[0] < 40) return;
        const { t: t3, ev: ev3 } = nuevo({ ...figura, partes: [{ glifo: { tip: '', strokes: [s.path] }, dx: 0 }] }, tolerance, ancho, alto);
        const ida = s.pts.slice(0, Math.round(s.giros[0] / 2));
        recorrer(ev3, [...ida, ...[...ida].reverse()]);
        if (t3.state.p > s.giros[0]) fallos.push(nombre + ': salta la vuelta del trazo ' + (i + 1));
      });
      // 4. Todo dentro de la caja
      for (const s of t.strokes) for (const [x, y] of s.pts) if (x < 0 || x > figura.ancho || y < (figura.y0 || 0) || y > (figura.y0 || 0) + figura.alto) { fallos.push(nombre + ': se sale de la caja'); break; }
    }
  }
  caja.remove();
  return { figuras: figuras.length, ok, atajos, fallos: [...new Set(fallos)] };`;

const casos = {
  'mis-numeros': `const m = await import('/mi-mundo/mis-numeros/comun.js'); const figuras = [0,1,2,3,4,5,6,7,8,9,37,100].map((n) => [String(n), m.figura(n)]);`,
  'mis-letras': `const { GLIFOS } = await import('/mi-mundo/core/datos/letras.js'); const m = await import('/mi-mundo/mis-letras/datos/alfabeto.js'); const figuras = Object.keys(GLIFOS).map((c) => [c, m.figura(c)]);`,
  'mis-formas': `const m = await import('/mi-mundo/mis-formas/comun.js'); const figuras = m.FORMAS.map((f) => [f.id, m.figura(f, m.COLOR)]);`,
};
// Las sílabas, repartidas en cuatro páginas para que tarde menos
for (const k of [0, 1, 2, 3]) casos[`mis-palabras ${k + 1}/4`] = `const { PALABRAS } = await import('/mi-mundo/mis-palabras/datos/palabras.js'); const { figuraTexto } = await import('/mi-mundo/core/componentes/letras.js');
  const figuras = [...new Set(PALABRAS.flatMap((p) => p.silabas).flatMap((s) => [s, s.toUpperCase()]))].filter((_, i) => i % 4 === ${k}).map((s) => [s, figuraTexto(s)]);`;
// Con nombres de app (trazos.mjs mis-formas), solo esas
const pedidas = process.argv.slice(2);
let mal = 0;
await Promise.all(Object.entries(casos).filter(([app]) => !pedidas.length || pedidas.some((x) => app.startsWith(x))).map(async ([app, origen]) => {
  const p = await edge.pagina();
  await p.ir(`${app.split(' ')[0]}/?captura`, 100);
  const r = await p.ev(prueba(origen, app.startsWith('mis-palabras'), app === 'mis-formas'));
  console.log(`${app}: ${r.figuras} dibujos, ${r.ok} completados, ${r.atajos} atajos probados, ${r.fallos.length} fallos`);
  r.fallos.forEach((f) => console.log('  ✗', f));
  mal += r.fallos.length + p.errores.length;
  if (p.errores.length) console.log('  errores:', p.errores.join(' | '));
}));
await edge.cerrar();
process.exit(mal ? 1 : 0);
