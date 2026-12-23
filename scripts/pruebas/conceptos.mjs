// Prueba de Mis Conceptos: revisa los datos (pictogramas, variantes, contrarios, frases, que ninguna pregunta
// tenga dos respuestas) y las escenas, y juega partidas completas de todos los juegos en los cuatro niveles,
// fallando en cada pregunta, arrastrando de verdad y también tocando.
// Uso: node --experimental-websocket scripts/pruebas/conceptos.mjs [juegos: put,listen… · datos · frases] [carpeta para capturas]
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { abrirEdge } from './edge.mjs';

const filtro = process.argv[2] && process.argv[2] !== 'todo' ? process.argv[2].split(',') : null;
const dir = process.argv[3];
if (dir) await mkdir(dir, { recursive: true });
const toca = (n) => !filtro || filtro.includes(n);

const DATOS = `
  const C = await import('/mi-mundo/mis-conceptos/comun.js');
  const P = await import('/mi-mundo/mis-conceptos/preguntas.js');
  const { VARIANTES } = await import('/mi-mundo/mis-conceptos/datos/escenas/todas.js');
  const { FAMILIAS } = await import('/mi-mundo/mis-conceptos/datos/conceptos.js');
  const f = new Set(), mal = (c, t) => { if (!c) f.add(t); };
  const { POR_ID, CONCEPTOS } = C;
  await Promise.all(CONCEPTOS.map(async (c) => {
    mal((await fetch(C.picto(c).src, { method: 'HEAD' })).ok, c.id + ': sin pictograma');
    if (c.contrario) mal(POR_ID[c.contrario]?.contrario === c.id, c.id + ': contrario no mutuo');
    mal(C.deLaPareja(c.par).length === 2, c.id + ': pareja');
    c.confunde.forEach((x) => mal(POR_ID[x] && x !== c.contrario, c.id + ': confunde ' + x));
  }));
  mal(new Set(VARIANTES.map((v) => v.id)).size === VARIANTES.length, 'variantes repetidas');
  for (const p of new Set(C.LISTOS.map((c) => c.par))) mal(P.variantesDe(p).length >= 3, p + ': menos de tres variantes');
  const frases = [], mesa = document.createElement('div'); mesa.style.cssText = 'position:fixed;left:0;top:0;width:400px;height:300px;z-index:999'; document.body.append(mesa);
  for (const v of VARIANTES) {
    const dos = C.deLaPareja(v.par).map((c) => c.id);
    mal(v.frase(dos[0]) !== v.frase(dos[1]), v.id + ': la misma frase');
    mal(v.dibujar(dos[0]) !== v.dibujar(dos[1]), v.id + ': el mismo dibujo');
    for (const c of dos) {
      frases.push(v.frase(c) + '. · Toca ' + v.que(c));
      mal(/^[A-ZÁÉÍÓÚ¿]/.test(v.frase(c)) && !/undefined|null| el el | de el /.test(v.frase(c) + v.que(c) + v.pregunta), v.id + ': frase ' + v.frase(c));
      const s = C.escena({ v, c }); mesa.replaceChildren(s);
      mal(!s.querySelector('parsererror'), v.id + ': dibujo');
      if (v.sitios) { // el objeto entero dentro del dibujo y separado del otro sitio
        const b = C.caja(v.cosa, v.sitios[c]); mal(b.x >= 0 && b.x + b.w <= 400 && b.y >= 0 && b.y + b.h <= 300, v.id + ' ' + c + ': se sale');
        const o = C.caja(v.cosa, v.sitios[dos.find((x) => x !== c)]), dx = b.x + b.w / 2 - o.x - o.w / 2, dy = b.y + b.h / 2 - o.y - o.h / 2;
        mal(Math.hypot(dx, dy) > 70, v.id + ': sitios muy juntos');
        // Se ve al menos el 40 % del objeto: puntos de su caja donde nada lo tapa
        let ve = 0, n = 0; const img = s.querySelector('.cosa'); s.style.pointerEvents = 'all';
        for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { n++; if (document.elementFromPoint(b.x + b.w * i / 12, b.y + b.h * j / 12) === img) ve++; }
        mal(ve / n >= 0.4, v.id + ' ' + c + ': solo se ve el ' + Math.round(ve / n * 100) + ' %');
      }
    }
  }
  mesa.remove();
  let n = 0;
  for (const g of C.GRUPOS) for (let nivel = 1; nivel <= 4; nivel++) for (let k = 0; k < 40; k++) {
    const r = P.ronda({ fam: g.id, nivel }); mal(r.length === 6, g.id + nivel + ': ronda de ' + r.length);
    if (nivel <= 2) mal(new Set(r.map((e) => e.v.par)).size === 1, g.id + nivel + ': más de una pareja');
    if (nivel === 1) mal(new Set(r.map((e) => e.v.id)).size === 1, g.id + '1: cambia el dibujo');
    r.forEach((e, i) => { mal(!(i > 1 && r[i - 1].c === e.c && r[i - 2].c === e.c), g.id + nivel + ': tres seguidas'); });
    for (const e of r) {
      n++;
      const o = P.opcionesEscena(e, nivel), w = P.opcionesPalabra(e, nivel), q = g.id + nivel + ' ' + e.v.id + ' ' + e.c;
      mal(o.length === [2, 2, 3, 4][nivel - 1], q + ': ' + o.length + ' escenas'); mal(w.length >= [2, 2, 3, 3][nivel - 1], q + ': ' + w.length + ' palabras');
      mal(new Set(o.map((x) => x.v.frase(x.c))).size === o.length, q + ': escenas con la misma frase');
      mal(new Set(w).size === w.length && w.slice(1).every((x) => !POR_ID[e.c].confunde.includes(x)), q + ': palabras ' + w);
      mal(o.every((x) => x.c === e.c || !POR_ID[e.c].confunde.includes(x.c)), q + ': escenas ' + o.map((x) => x.c));
    }
  }
  return { n, total: CONCEPTOS.length, listos: C.LISTOS.length, variantes: VARIANTES.length, familias: FAMILIAS.length, frases, f: [...f] };`;

const JUGADOR = `
  const q = (s) => document.querySelector(s), qq = (s) => [...document.querySelectorAll(s)];
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const hasta = async (f, que, ms = 9000) => { const t = Date.now(); for (;;) { const v = f(); if (v) return v; if (Date.now() - t > ms) throw new Error('no llega: ' + que); await espera(20); } };
  const { VARIANTES } = await import('/mi-mundo/mis-conceptos/datos/escenas/todas.js');
  const { POR_ID, LISTOS } = await import('/mi-mundo/mis-conceptos/comun.js');
  const { settings } = await import('/mi-mundo/core/lib/almacen.js');
  const nivel = settings.get('level');
  const fallos = [], mal = (c, t) => { if (!c) fallos.push(t); };
  const fin = () => q('.round-end'), ultimo = (re) => window.__dicho.filter((d) => re.test(d)).pop();
  const cabe = (que) => { const d = document.documentElement, v = q('main'); mal(d.scrollWidth <= d.clientWidth + 1 && d.scrollHeight <= d.clientHeight + 1 && v.scrollHeight <= v.clientHeight + 2 && v.scrollWidth <= v.clientWidth + 2, 'desborda ' + que);
    for (const n of qq('main .option, main .logo-option, main .btn, main .stage, main .pieza, main .prompt, main .option .picto, main .album-concepto .picto, main .bandeja, main .bandeja .picto, main .bandeja-nombre')) { const r = n.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) { mal(false, que + ': se sale ' + n.className); break; } }
    for (const n of qq('main .option-text, main .prompt')) mal(n.scrollWidth <= n.clientWidth + 2 || getComputedStyle(n).display === 'inline', que + ': texto cortado ' + n.textContent); };
  /** Arrastre de verdad, con eventos de puntero, hasta el centro de otro elemento. */
  async function arrastrar(a, x, y) {
    const r = a.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    const ev = (t, X, Y) => a.dispatchEvent(new PointerEvent(t, { pointerId: 1, pointerType: 'touch', button: 0, clientX: X, clientY: Y, bubbles: true, cancelable: true }));
    ev('pointerdown', x0, y0); for (let k = 1; k <= 4; k++) { ev('pointermove', x0 + (x - x0) * k / 4, y0 + (y - y0) * k / 4); await espera(5); }
    ev('pointerup', x, y); a.click();
  }
  const centro = (n) => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  async function elegir(sel, buena, i) {
    const bs = await hasta(() => { const b = qq(sel); return b.length && !b.some((x) => x.disabled || x.matches('.dim, .correct')) && b; }, 'opciones ' + i);
    await espera(40); cabe('la pregunta');
    const k = buena(bs); mal(k >= 0, 'pregunta ' + i + ': no está la buena');
    mal(bs[k].classList.contains('hint') === (nivel === 1), 'brillo al empezar');
    const malas = bs.filter((_, j) => j !== k); malas[0].click(); await espera(40); mal(malas[0].classList.contains('dim'), 'la mala no se apaga');
    if (malas[1]) { await espera(120); malas[1].click(); await espera(60); mal(bs[k].classList.contains('hint'), 'no ayuda al segundo fallo'); }
    await espera(60);
    bs[k].click(); await hasta(() => !bs[k].isConnected, 'siguiente ' + i);
  }
  /** Clasificar en dos bandejas: lo que hace «Ponlo en su sitio» cuando no hay sitios. */
  async function clasificar() {
    for (let i = 0; i < 6; i++) {
      const plan = await hasta(() => q('.clasificar-layout'), 'pregunta ' + i); await espera(40); cabe('la pregunta');
      const d = q('.lamina'), c = d.querySelector('.escena').dataset.c, bs = qq('.bandeja'), bien = bs.find((b) => b.dataset.c === c), otra = bs.find((b) => b !== bien);
      mal((nivel === 4) === !bien.querySelector('.picto'), 'pictogramas'); mal(bien.classList.contains('hint') === (nivel === 1), 'brillo al empezar');
      const r0 = d.getBoundingClientRect(); mal(r0.width >= 150, 'dibujo pequeño ' + r0.width);
      await arrastrar(d, 2, 2); await espera(30); mal(!q('.lamina.puesta'), 'soltar fuera cuenta');
      await arrastrar(d, ...centro(otra)); await espera(250); mal(!q('.lamina.puesta') && !q('.bandeja.correct'), 'la mala vale');
      otra.click(); await hasta(() => bien.classList.contains('hint'), 'ayuda al segundo fallo'); await espera(60);
      if (i % 2) await arrastrar(d, ...centro(bien)); else bien.click();
      mal(bien.matches('.correct') && bien.querySelector('.escena'), 'no acierta'); await espera(20); cabe('al acertar');
      await hasta(() => !plan.isConnected, 'siguiente ' + i);
    }
  }
  const JUEGOS = {
    async put() {
      await hasta(() => q('.poner-layout, .clasificar-layout'), 'el juego');
      if (q('.clasificar-layout')) return clasificar();
      for (let i = 0; i < 6; i++) {
        await hasta(() => q('.pieza') && !q('.escenario.llena') && !q('.escenario.correct') && q('.poner-layout'), 'pregunta ' + i);
        await espera(40); cabe('la pregunta');
        const frase = q('.poner-layout .prompt').textContent, plan = q('.poner-layout');
        const sitios = qq('.sitio'), piezas = qq('.pieza');
        mal(piezas.length === (nivel === 4 ? 2 : 1), piezas.length + ' piezas');
        for (const s of sitios) { const r = s.getBoundingClientRect(); mal(r.width >= 59 && r.height >= 59, 'sitio pequeño ' + r.width); }
        const bien = sitios.find((s) => frase.includes(' ' + s.getAttribute('aria-label'))), pieza = piezas.find((p) => frase.startsWith('Pon ' + p.getAttribute('aria-label').replace(/^./, (c) => c.toLowerCase()) + ' '));
        if (!bien || !pieza) throw new Error('no entiendo: ' + frase);
        const otro = sitios.find((s) => s !== bien);
        // Soltar lejos no cuenta como fallo; en el sitio equivocado, se dice y vuelve
        await arrastrar(pieza, 2, 2); await espera(30); mal(!q('.escenario.llena'), 'soltar fuera cuenta');
        for (const vez of [1, 2]) {
          await espera(90); // tras soltar, el «click» del propio arrastre no cuenta
          if (nivel === 4) pieza.click();
          if (vez === 1) await arrastrar(pieza, ...centro(otro)); else otro.click();
          mal(q('.escenario.llena') && q('.escenario .cosa'), 'no se ve donde ha quedado'); await hasta(() => !q('.escenario.llena'), 'vuelve ' + vez);
        }
        mal(bien.classList.contains('hint'), 'no ayuda al segundo fallo');
        await hasta(() => !q('.pieza.puesta'), 'vuelve la pieza');
        await espera(90);
        if (i % 2) await arrastrar(pieza, ...centro(bien)); else { if (nivel === 4) pieza.click(); bien.click(); }
        mal(q('.escenario.correct'), 'no acierta: ' + frase);
        await hasta(() => !plan.isConnected, 'siguiente ' + i);
      }
    },
    async look() {
      for (let i = 0; i < 8; i++) {
        await espera(40); cabe('al mirar');
        const bs = qq('.concepto'), dibujo = () => q('main .escena');
        for (const b of [bs[1], bs[0], bs[1]]) { b.click(); await espera(20); mal(dibujo().dataset.c === b.dataset.c && b.getAttribute('aria-pressed') === 'true' && window.__dicho.at(-1) === dibujo().getAttribute('aria-label'), 'no cambia a ' + b.dataset.c); }
        qq('.pasos .btn')[1].click();
      }
    },
    async listen() { for (let i = 0; i < 6; i++) await elegir('.logo-option', (bs) => { const d = ultimo(/^Toca /).slice(5), si = VARIANTES.flatMap((v) => [v.par, ...LISTOS.filter((c) => c.par === v.par && c.id !== v.par).map((c) => c.id)].filter((c) => v.que(c) === d).map((c) => v.frase(c))); return bs.findIndex((b) => si.includes(b.getAttribute('aria-label'))); }, i); },
    async choose() { for (let i = 0; i < 6; i++) await elegir('.option', (bs) => { mal((nivel === 4) === !q('.option .picto'), 'pictogramas'); return bs.findIndex((b) => b.querySelector('.option-text').textContent === POR_ID[q('.stage .escena').dataset.c].name); }, i); },
    async opposite() { for (let i = 0; i < 6; i++) await elegir('.logo-option', (bs) => { const n = ultimo(/^¿Qué es lo contrario/).replace(/.* contrario de (.*)\\?/, '$1'), c = LISTOS.find((x) => x.name === n); return bs.findIndex((b) => b.querySelector('.escena').dataset.c === c.contrario); }, i); },
    async memory() {
      const cs = await hasta(() => { const c = qq('.card-m'); return c.length && c; }, 'cartas'); cabe('las cartas');
      const p = cs.filter((c) => c.querySelector('.picto')); mal(p.length * 2 === cs.length, 'cartas');
      for (const a of p) { const b = cs.find((c) => c.querySelector('.escena') && POR_ID[c.querySelector('.escena').dataset.c].name === a.querySelector('.picto').alt); a.click(); await espera(30); b.click(); await hasta(() => b.classList.contains('matched'), 'pareja'); await espera(60); }
    },
    async album() {
      cabe('el álbum');
      for (const n of qq('.album-concepto')) { const t = n.querySelector('.name'), r = document.createRange(); r.selectNodeContents(t); const w = r.getBoundingClientRect(), c = n.getBoundingClientRect(); mal(w.left >= c.left - 1 && w.right <= c.right + 1, 'no cabe el nombre ' + t.textContent); }
      const bs = qq('.album-concepto'); mal(bs.length === LISTOS.filter((c) => c.fam === settings.get('familia')).length, bs.length + ' conceptos');
      bs[0].click(); await espera(60);
      const r = q('.modal-card').getBoundingClientRect(); mal(r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, 'la ventana se sale');
      mal(qq('.modal .escena').length === 2, 'la ventana no enseña los dos');
      q('.modal .btn-primary').click(); await hasta(() => q('.poner-layout, .clasificar-layout'), 'jugar con la pareja');
      mal(!q('.modal') && location.hash === '#/put/' + LISTOS.find((c) => c.fam === settings.get('familia')).id, location.hash);
    },
  };`;

const edge = await abrirEdge();
let mal = 0, partidas = 0;
const T = { ap: [1280, 800], ve: [800, 1280], mi: [375, 667] };
const abrir = async (t, datos, ruta) => {
  const p = await edge.pagina({ ancho: T[t][0], alto: T[t][1], almacen: { 'mi-mundo:v1': { nombre: 'Lucía' }, 'mis-conceptos:v1': { calm: true, familia: 'donde', ...datos } } });
  await p.ir(`mis-conceptos/?captura#/${ruta}`, 150);
  return p;
};

let familias = ['donde'];
{
  const p = await abrir('ap', {}, '');
  const r = await p.ev(DATOS);
  if (toca('datos')) { console.log(`${r.listos} de ${r.total} conceptos con escenas, ${r.variantes} variantes, ${r.n} preguntas revisadas`); r.f.forEach((x) => { mal++; console.log('✗', x); }); }
  if (filtro?.includes('frases')) console.log(r.frases.join('\n'));
  familias = await p.ev(`return (await import('/mi-mundo/mis-conceptos/comun.js')).GRUPOS.map((g) => g.id)`);
  await p.cerrar();
}

const tareas = [];
const TAMS = Object.keys(T);
let k = 0;
for (const familia of familias) for (const juego of ['put', 'look', 'listen', 'choose', 'opposite', 'memory', 'album']) {
  if (!toca(juego)) continue;
  // «Dónde está», cada juego en cada nivel; las demás, cada juego en un nivel distinto. El tamaño va rotando
  const niveles = ['look', 'memory', 'album'].includes(juego) ? [1, 3, 4] : [1, 2, 3, 4], una = niveles[(familias.indexOf(familia) + k) % niveles.length];
  for (const level of familia === 'donde' ? niveles : juego === 'put' ? [una, niveles[(una + 1) % 4]] : [una]) {
    const t = TAMS[k++ % 3];
    tareas.push(async () => {
      const nombre = `${familia}-${juego}${level}-${t}`;
      const p = await abrir(t, { familia, level }, juego);
      const r = await p.ev(`${JUGADOR}
        const sinFin = ['look', 'album'].includes('${juego}');
        try { await JUEGOS.${juego}(); if (!sinFin) { await hasta(fin, 'fin de ronda'); await espera(100); cabe('el final'); mal(Object.keys(JSON.parse(localStorage.getItem('mis-conceptos:v1')).stars).length, 'sin estrellas'); } } catch (e) { fallos.push(e.message); }
        return [...new Set(fallos)];`).catch((e) => [e.message]);
      if (dir) await writeFile(join(dir, `${nombre}.png`), await p.foto());
      partidas++;
      [...r, ...new Set(p.errores.filter((e) => !/404/.test(e)))].forEach((f) => { mal++; console.log(`✗ ${nombre}: ${f}`); });
      await p.cerrar();
    });
  }
}
await Promise.all(Array.from({ length: 8 }, async () => { while (tareas.length) await /** @type {any} */ (tareas.shift())(); }));
await edge.cerrar();
console.log(`${partidas} partidas, ${mal} fallos`);
process.exit(mal ? 1 : 0);
