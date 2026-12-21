// Partidas completas de Mis Letras, jugadas solas: todos los juegos, en los tres niveles, en ABC y
// abc, con las vocales y con otro grupo. En cada pregunta falla una vez antes de acertar.
// También los casos especiales de «Escribe tu nombre».
// Uso: node --experimental-websocket scripts/pruebas/juegos.mjs [carpeta para capturas]
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { abrirEdge } from './edge.mjs';

const dir = process.argv[2];
if (dir) await mkdir(dir, { recursive: true });

// Lo que se ejecuta dentro de la página: un «jugador» que mira la pantalla y lo que dice la voz.
const JUGADOR = `
  const A = await import('/mi-mundo/mis-letras/datos/alfabeto.js');
  const P = await import('/mi-mundo/mis-letras/datos/palabras.js');
  const { suenanIgual } = await import('/mi-mundo/core/componentes/letras.js');
  const { nombreLetra } = await import('/mi-mundo/core/lib/voz.js');
  const q = (s) => document.querySelector(s), qq = (s) => [...document.querySelectorAll(s)];
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const hasta = async (f, que, ms = 9000) => { const t = Date.now(); for (;;) { const v = f(); if (v) return v; if (Date.now() - t > ms) throw new Error('no llega: ' + que); await espera(25); } };
  const fin = () => q('.round-end');
  const dicho = window.__dicho;
  const abc = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];
  const letraDe = (n) => (n.querySelector('.glifo')?.getAttribute('aria-label') || '').replace('Letra ', '');
  const fallos = [];
  const mal = (c, t) => { if (!c) fallos.push(t); };
  async function dibujar() {
    const t = (await hasta(() => { const n = q('.tracer'); return n && n.__tracer && !n.__tracer.done && n; }, 'pizarra')).__tracer;
    const m = t.node.getScreenCTM();
    const ev = (tipo, [x, y]) => { const p = new DOMPoint(x, y).matrixTransform(m); t.node.dispatchEvent(new PointerEvent(tipo, { pointerId: 1, button: 0, clientX: p.x, clientY: p.y, bubbles: true, cancelable: true })); };
    for (const s of t.strokes) { ev('pointerdown', s.pts[0]); s.pts.forEach((p, k) => { if (k % 4 === 0) ev('pointermove', p); }); const u = s.pts[s.pts.length - 1]; ev('pointermove', u); ev('pointerup', u); }
    mal(t.done, 'la letra no se completa');
    return t;
  }
  const n0 = () => Object.values(JSON.parse(localStorage.getItem('mis-letras:v1')).stars || {}).reduce((a, b) => a + b, 0);
  const JUEGOS = {
    // Toca la opción buena después de una mala
    async elegir(rondas, buena) {
      for (let i = 0; i < rondas; i++) {
        const bs = await hasta(() => { const b = qq('.logo-option, .option-num'); return b.length && !b[0].disabled && !b.some((x) => x.matches('.dim, .correct')) && b; }, 'opciones ' + i);
        await espera(60);
        const ids = bs.map(letraDe);
        const b = await buena(ids);
        mal(ids.filter((x) => x === b).length === 1, 'la buena (' + b + ') no está una vez en ' + ids);
        mal(new Set(ids).size === ids.length, 'opciones repetidas: ' + ids);
        const mala = bs.find((x) => letraDe(x) !== b);
        mala.click(); await espera(80);
        mal(mala.classList.contains('dim'), 'la mala no se apaga');
        const bien = bs[ids.indexOf(b)];
        bien.click(); await espera(30);
        mal(bien.classList.contains('correct') || !bien.isConnected, 'la buena no se marca');
        await hasta(() => !bien.isConnected, 'siguiente ' + i);
      }
    },
    listen: () => JUEGOS.elegir(8, () => { const f = dicho.filter((d) => d.startsWith('Toca ')).pop().slice(5); return A.LETRAS.find((l) => l.may === A.esMay() && l.say === f).id; }),
    initial: () => JUEGOS.elegir(6, (ids) => {
      const w = dicho.filter((d) => d.endsWith('¿Por qué letra empieza?')).pop().split('.')[0];
      const L = Object.keys(P.PALABRAS).find((k) => P.PALABRAS[k].some((p) => p.w === w));
      mal(L === w.normalize('NFD')[0].toUpperCase(), w + ' no empieza por ' + L);
      mal(A.grupo().letras.includes(L), L + ' no es del grupo');
      ids.forEach((x) => mal(!suenanIgual(L, x.toUpperCase()), w + ': suenan igual ' + ids));
      return A.esMay() ? L : L.toLowerCase();
    }),
    async train() {
      const orden = A.grupo().id === 'vocales' ? [...'AEIOU'] : abc;
      const pos = (c) => orden.indexOf(c.toUpperCase());
      if (qq('.option-num').length) return JUEGOS.elegir(5, () => {
        const w = qq('.wagon'), k = w.findIndex((x) => x.matches('.empty'));
        const v = k > 0 ? orden[pos(letraDe(w[k - 1])) + 1] : orden[pos(letraDe(w[1])) - 1];
        return A.esMay() ? v : v.toLowerCase();
      });
      for (let i = 0; i < 5; i++) {
        const bs = await hasta(() => { const b = qq('.wagon-btn'); return b.length && b.every((x) => !x.disabled) && b; }, 'vagones ' + i);
        const ok = [...bs].sort((a, b) => pos(letraDe(a)) - pos(letraDe(b)));
        mal(ok.every((b, k) => !k || pos(letraDe(b)) === pos(letraDe(ok[k - 1])) + 1), 'el tren no es seguido: ' + ok.map(letraDe));
        ok[1].click(); await espera(60);
        mal(!ok[1].disabled, 'engancha un vagón que no toca');
        for (const b of ok) { b.click(); await espera(40); mal(b.disabled, 'no engancha ' + letraDe(b)); }
        await hasta(() => !bs[0].isConnected, 'siguiente tren ' + i);
      }
    },
    async memory() {
      const cs = await hasta(() => { const c = qq('.card-m'); return c.length && c; }, 'cartas');
      const id = (c) => c.querySelector('.card-front .glifo').getAttribute('aria-label').replace('Letra ', '');
      mal(cs.length === 8, cs.length + ' cartas');
      const grandes = cs.filter((c) => id(c) !== id(c).toLowerCase());
      mal(grandes.length === 4, grandes.length + ' cartas grandes');
      for (const g of grandes) {
        const p = cs.find((c) => id(c) === id(g).toLowerCase());
        g.click(); await espera(40); p.click();
        await hasta(() => p.classList.contains('matched'), 'pareja ' + id(g));
        await espera(80);
      }
    },
    async trace() {
      (await hasta(() => q('.pick-random'), 'al azar')).click();
      for (let i = 0; i < 3; i++) {
        await dibujar();
        const b = await hasta(() => q('.btn-next'), 'siguiente');
        mal(q('.letra-fin .palabra') && qq('.letra-fin .formas .glifo').length === 2, 'falta la palabra o las dos formas');
        b.click(); await espera(60);
      }
    },
    async name() { while (!fin()) { await dibujar(); await espera(60); const viejo = q('.tracer'); await hasta(() => fin() || q('.tracer') !== viejo, 'letra siguiente'); } },
  };`;

const edge = await abrirEdge();
let mal = 0, partidas = 0;
const T = { ap: [1280, 800], mi: [375, 667] };
/** Abre una página, juega y comprueba que la partida acaba y da estrellas. */
async function jugar(nombre, { juego, forma = 'may', level = 1, grupo = 'vocales', nino = 'Lucía', t = 'ap', antes = 0 }) {
  const p = await edge.pagina({ ancho: T[t][0], alto: T[t][1], almacen: { 'mi-mundo:v1': { nombre: nino }, 'mis-letras:v1': { forma, level, grupo, calm: true, demo: false, stars: antes ? { A: antes } : {} } } });
  try {
    await p.ir(`mis-letras/?captura#/${juego}`, 150);
    const r = await p.ev(`${JUGADOR}
      const antes = n0();
      try { await JUEGOS['${juego}'](); await hasta(fin, 'fin de ronda'); } catch (e) { fallos.push(e.message); }
      await espera(150);
      const d = document.documentElement, v = q('main');
      if (d.scrollWidth > d.clientWidth + 1 || d.scrollHeight > d.clientHeight + 1 || v.scrollHeight > v.clientHeight + 2) fallos.push('el final desborda');
      return { fallos: [...new Set(fallos)], ganadas: n0() - antes };`);
    if (r.ganadas < 1) r.fallos.push('sin estrellas');
    if (dir) await writeFile(join(dir, `${nombre}.png`), await p.foto());
    partidas++;
    [...r.fallos, ...p.errores.filter((e) => !/404/.test(e))].forEach((f) => { mal++; console.log(`✗ ${nombre}: ${f}`); });
  } catch (e) { mal++; console.log(`✗ ${nombre}: ${e.message}`); }
  await p.cerrar();
}

/** Escribir una letra suelta: pasa a la siguiente y guarda la estrella. */
async function suelta(c, sigue, t = 'ap') {
  const p = await edge.pagina({ ancho: T[t][0], alto: T[t][1], almacen: { 'mis-letras:v1': { calm: true, demo: false } } });
  await p.ir(`mis-letras/?captura#/trace/${encodeURIComponent(c)}`, 150);
  const r = await p.ev(`${JUGADOR}
    await dibujar(); const b = await hasta(() => q('.btn-next'), 'siguiente'); await espera(500);
    const v = q('main'); if (v.scrollHeight > v.clientHeight + 2) fallos.push('desborda');
    window.__b = b; return { fallos, estrella: JSON.parse(localStorage.getItem('mis-letras:v1')).stars };`);
  if (dir) await writeFile(join(dir, `suelta-${c}-${t}.png`), await p.foto());
  const hash = await p.ev('window.__b.click(); await new Promise((r) => setTimeout(r, 300)); return decodeURIComponent(location.hash)');
  if (r.estrella[c] !== 1) r.fallos.push('no guarda la estrella');
  if (hash !== sigue) r.fallos.push(`va a ${hash} y no a ${sigue}`);
  partidas++;
  r.fallos.forEach((f) => { mal++; console.log(`✗ letra ${c}: ${f}`); });
  await p.cerrar();
}

const tareas = [];
for (const juego of ['listen', 'initial', 'train', 'memory', 'trace'])
  for (const forma of ['may', 'min']) for (const level of [1, 2, 3]) for (const grupo of ['vocales', level === 1 ? 'n-r' : level === 2 ? 's-z' : 'todas'])
    tareas.push(() => jugar(`${juego}-${forma}${level}-${grupo}`, { juego, forma, level, grupo, t: level === 2 ? 'mi' : 'ap' }));
for (const [k, nino] of Object.entries({ lucia: 'Lucía', jose: 'José María', largo: 'Maximiliano Fernando', raro: 'Zoë-Begoña ' }))
  for (const forma of ['may', 'min']) tareas.push(() => jugar(`name-${k}-${forma}`, { juego: 'name', forma, nino, t: forma === 'may' ? 'ap' : 'mi' }));
tareas.push(() => suelta('M', '#/trace/N'), () => suelta('ñ', '#/trace/o', 'mi'), () => suelta('n', '#/trace/ñ'), () => suelta('Z', '#/trace'), () => suelta('g', '#/trace/h', 'mi'), () => suelta('W', '#/trace/X', 'mi'));
await Promise.all(Array.from({ length: 16 }, async () => { while (tareas.length) await tareas.shift()(); }));
await edge.cerrar();
console.log(`${partidas} partidas, ${mal} fallos`);
process.exit(mal ? 1 : 0);
