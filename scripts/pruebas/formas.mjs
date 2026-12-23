// Prueba Mis Formas: qué se pregunta en cada nivel y partidas completas, fallando antes de acertar.
// Uso: node --experimental-websocket scripts/pruebas/formas.mjs [reglas,trace,fit…]
import { abrirEdge } from './edge.mjs';

const pedidos = process.argv[2]?.split(',');
const toca = (x) => !pedidos || pedidos.includes(x);
const edge = await abrirEdge();
let mal = 0;
const informe = (nombre, r, errores = []) => {
  const f = [...new Set([...r, ...errores])];
  mal += f.length;
  console.log(`${f.length ? '✗' : '✓'} ${nombre}${f.length ? `\n    ${f.slice(0, 12).join('\n    ')}` : ''}`);
};

const COMUN = `
  const q = (s) => document.querySelector(s), qq = (s) => [...document.querySelectorAll(s)];
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const hasta = async (f, que, ms = 9000) => { const t = Date.now(); for (;;) { const v = f(); if (v) return v; if (Date.now() - t > ms) throw new Error('no llega: ' + que); await espera(20); } };
  const fallos = []; const mal = (c, t) => { if (!c) fallos.push(t); };
  const dicho = window.__dicho;
  const estrellas = () => Object.values(JSON.parse(localStorage.getItem('mis-formas:v1')).stars || {}).reduce((a, b) => a + b, 0);
  const cabe = (donde) => { const v = q('main'); mal(v.scrollHeight <= v.clientHeight + 2 && v.scrollWidth <= v.clientWidth + 2, donde + ': se sale de la pantalla'); };
`;

const REGLAS = `${COMUN}
  const { tableros } = await import('/mi-mundo/mis-formas/preguntas.js');
  const { FORMAS, GRUPOS, POR_ID } = await import('/mi-mundo/mis-formas/datos/formas.js');
  const { forma } = await import('/mi-mundo/mis-formas/componentes/forma.js');
  // La caja de cada forma es la de su dibujo: si no, la pieza no llenaría su hueco
  for (const f of FORMAS) {
    const s = forma(f); s.style.cssText += ';position:absolute;width:140px;height:140px'; document.body.append(s);
    const b = s.querySelector('path').getBBox();
    [b.x, b.y, b.width, b.height].forEach((v, k) => mal(Math.abs(v - f.caja[k]) < 1.2, f.id + ': la caja ' + f.caja + ' no es ' + [b.x, b.y, b.width, b.height].map(Math.round)));
    s.remove();
    for (const x of [...f.similar, ...f.tambien]) mal(POR_ID[x], f.id + ' cita ' + x);
  }
  const lados = (id) => { const [, , w, h] = POR_ID[id].caja; return Math.max(w, h) / Math.min(w, h); };
  mal(lados('cuadrado') === 1, 'el cuadrado no es cuadrado'); mal(lados('rectangulo') >= 1.6, 'rectángulo casi cuadrado');
  mal(lados('ovalo') >= 1.45, 'óvalo casi círculo'); mal(lados('rombo') >= 1.45, 'rombo casi cuadrado');
  for (const g of GRUPOS) for (const nivel of [1, 2, 3, 4]) for (let k = 0; k < 150; k++) {
    const lista = FORMAS.filter((f) => g.formas.includes(f.id));
    for (const t of tableros({ lista, nivel })) {
      const ids = t.map((h) => h.f.id), de = g.id + ' ' + nivel + ': ' + ids;
      mal(ids.length === nivel + 1, de + ' huecos'); mal(new Set(ids).size === ids.length, de + ' repetidos');
      mal(ids.some((x) => g.formas.includes(x)), de + ' sin ninguna del grupo');
      if (nivel === 1) mal(!POR_ID[ids[0]].similar.includes(ids[1]), de + ' se parecen');
      if (nivel < 4) mal(t.every((h) => !h.giro), de + ' con giro');
      mal(!(ids.includes('rombo') && t.some((h) => h.f.id === 'cuadrado' && Math.abs(h.giro) > 15)), de + ' rombo y cuadrado a 45°');
    }
  }
  return fallos;`;

/** Una ronda de «Dibuja la forma» y otra de una sola. */
const TRACE = `${COMUN}
  async function dibujar() {
    const t = (await hasta(() => { const n = q('.tracer'); return n && !n.__tracer.done && n; }, 'pizarra')).__tracer;
    cabe('pizarra');
    const m = t.node.getScreenCTM();
    const ev = (tipo, [x, y]) => { const p = new DOMPoint(x, y).matrixTransform(m); t.node.dispatchEvent(new PointerEvent(tipo, { pointerId: 1, button: 0, clientX: p.x, clientY: p.y, bubbles: true, cancelable: true })); };
    const { pts } = t.strokes[0];
    ev('pointerdown', pts[0]); pts.forEach((p, k) => { if (k % 4 === 0) ev('pointermove', p); }); ev('pointermove', pts[pts.length - 1]); ev('pointerup', pts[pts.length - 1]);
    mal(t.done, 'no se completa');
    const b = await hasta(() => q('.btn-next'), 'siguiente');
    mal(q('.tracer .relleno'), 'no se rellena'); mal(dicho.some((d) => / Es una? /.test(d)), 'no dice qué es'); cabe('pizarra terminada');
    return b;
  }
  mal(qq('.album-item').length === 11, 'no salen las 11'); cabe('elegir');
  q('.pick-random').click();
  for (let i = 0; i < 3; i++) (await dibujar()).click();
  await hasta(() => q('.round-end'), 'fin de ronda'); cabe('fin');
  mal(estrellas() === 3, 'estrellas: ' + estrellas());
  location.hash = '#/trace/circulo';
  (await dibujar()).click();
  await hasta(() => location.hash === '#/trace/cuadrado', 'la siguiente');
  return fallos;`;

/** Una ronda de «Encaja la forma»: en cada tablero falla dos veces y luego acierta, arrastrando o tocando. */
const FIT = (nivel, tocando) => `${COMUN}
  const centro = (n) => { const b = n.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
  async function llevar(p, h) {
    if (${tocando}) { p.click(); await espera(5); h.click(); return; }
    const [x, y] = centro(p), [a, b] = centro(h);
    const ev = (tipo, X, Y) => p.dispatchEvent(new PointerEvent(tipo, { pointerId: 1, button: 0, clientX: X, clientY: Y, bubbles: true, cancelable: true }));
    ev('pointerdown', x, y); ev('pointermove', x + 12, y); ev('pointermove', a, b);
    if (h.dataset.forma === p.dataset.forma) {
      const d = p.querySelector('.forma').getBoundingClientRect(), g = h.querySelector('.hueco');
      const giro = /rotate/.test(g.style.transform), r = g.getBoundingClientRect();
      if (!giro) mal(Math.abs(d.width - r.width) < 4 && Math.abs(d.height - r.height) < 4, p.dataset.forma + ': la pieza en la mano mide ' + [d.width, d.height].map(Math.round) + ' y su hueco ' + [r.width, r.height].map(Math.round));
    }
    ev('pointerup', a, b);
  }
  let total = 0;
  for (let i = 0; i < 4; i++) {
    const tabla = await hasta(() => { const t = q('.tablero'); return t && !t.dataset.vista && t; }, 'tablero ' + i);
    tabla.dataset.vista = '1';
    await espera(60);
    cabe('tablero');
    const caja = tabla.getBoundingClientRect(), bandeja = q('.piezas-caja').getBoundingClientRect();
    const huecos = qq('.sitio');
    mal(huecos.length === ${nivel} + 1, 'huecos: ' + huecos.length);
    for (const h of huecos) { const b = h.querySelector('.forma').getBoundingClientRect(); mal(b.left >= caja.left && b.right <= caja.right && b.top >= caja.top && b.bottom <= caja.bottom, h.dataset.forma + ': el hueco se sale del tablero'); }
    for (const p of qq('.pieza:not([hidden])')) { const b = p.getBoundingClientRect(); mal(b.width >= 56 && b.top >= bandeja.top - 1 && b.bottom <= bandeja.bottom + 1 && b.right <= innerWidth, 'pieza de ' + Math.round(b.width) + ' px o fuera de su sitio'); }
    for (let a = 0; a < huecos.length; a++) for (let b = a + 1; b < huecos.length; b++) {
      const [A, B] = [huecos[a], huecos[b]].map((h) => h.querySelector('.forma').getBoundingClientRect());
      mal(A.right <= B.left + 1 || B.right <= A.left + 1 || A.bottom <= B.top + 1 || B.bottom <= A.top + 1, 'huecos que se pisan: ' + huecos[a].dataset.forma + ' y ' + huecos[b].dataset.forma);
    }
    for (let k = 0; k < huecos.length; k++) {
      const p = await hasta(() => qq('.pieza:not([hidden]):not(.puesta)')[0], 'pieza');
      const bueno = huecos.find((h) => h.dataset.forma === p.dataset.forma), malo = huecos.find((h) => h !== bueno && !h.matches('.lleno'));
      if (${nivel} === 1) mal(bueno.matches('.hint'), 'con ayuda no brilla el hueco');
      if (k === 0 && malo) for (let v = 0; v < 2; v++) {
        const n = dicho.length;
        await llevar(p, malo); await hasta(() => dicho.slice(n).some((d) => d.startsWith('Ese es el hueco')), 'aviso'); await espera(20);
        mal(!p.matches('.puesta') && !malo.matches('.lleno'), 'encaja donde no es');
        if (v) mal(bueno.matches('.hint'), 'al segundo fallo no brilla');
      }
      await llevar(p, bueno);
      await hasta(() => p.matches('.puesta') && bueno.matches('.lleno'), 'encajar ' + p.dataset.forma);
      mal(bueno.querySelectorAll('.forma').length === 2, 'no se ve la pieza en su hueco');
      total++; await espera(25);
    }
  }
  await hasta(() => q('.round-end'), 'fin de ronda'); cabe('fin');
  mal(estrellas() === total, 'estrellas ' + estrellas() + ' de ' + total);
  return fallos;`;

const TAM = [[1280, 800], [800, 1280], [375, 667], [844, 390]];
/** @type {(() => Promise<void>)[]} */
const tareas = [];
const partida = (nombre, ruta, prueba, almacen, [ancho, alto] = TAM[0]) => tareas.push(async () => {
  const p = await edge.pagina({ ancho, alto, almacen: { 'mi-mundo:v1': { nombre: 'Lucía' }, 'mis-formas:v1': { calm: true, demo: false, ...almacen } } });
  await p.ir(`mis-formas/?captura#/${ruta}`, 150);
  const r = await p.ev(prueba).catch((e) => [String(e.message).split('\n')[0]]);
  informe(`${nombre} ${ancho}×${alto}`, r, p.errores);
  await p.cerrar();
});
if (toca('reglas')) partida('reglas', '', REGLAS, {});
if (toca('trace')) for (const level of [1, 2, 3, 4]) partida(`trace nivel ${level}`, 'trace', TRACE, { level, grupo: 'todas' }, TAM[level - 1]);
if (toca('fit')) for (const level of [1, 2, 3, 4]) for (const [k, tam] of TAM.entries()) partida(`fit nivel ${level} ${k % 2 ? 'tocando' : 'arrastrando'}`, 'fit', FIT(level, !!(k % 2)), { level, grupo: ['primeras', 'nuevas', 'lados', 'todas'][(level + k) % 4] }, tam);

await Promise.all(Array.from({ length: 6 }, async () => { while (tareas.length) await tareas.shift()?.(); }));
await edge.cerrar();
console.log(mal ? `${mal} fallos` : 'todo bien');
process.exit(mal ? 1 : 0);
