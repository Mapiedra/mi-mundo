// Prueba Mis Formas: qué se pregunta en cada nivel y partidas completas, fallando antes de acertar.
// Uso: node --experimental-websocket scripts/pruebas/formas.mjs [reglas,trace,fit…]
import { abrirEdge } from './edge.mjs';

const pedidos = process.argv[2]?.split(',');
const toca = (x) => !pedidos || pedidos.includes(x);
const PARALELO = Number(process.env.PAGINAS) || 8; // páginas a la vez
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
  const nombres = () => { for (const n of qq('.album-forma .name')) { const r = document.createRange(); r.selectNodeContents(n); const a = r.getBoundingClientRect(), b = n.parentNode.getBoundingClientRect(); mal(a.left >= b.left && a.right <= b.right, n.textContent + ': el nombre se sale'); } };
  const estrellas = () => Object.values(JSON.parse(localStorage.getItem('mis-formas:v1')).stars || {}).reduce((a, b) => a + b, 0);
  const cabe = (donde) => { const v = q('main'); mal(v.scrollHeight <= v.clientHeight + 2 && v.scrollWidth <= v.clientWidth + 2, donde + ': se sale de la pantalla'); };
`;

const REGLAS = `${COMUN}
  const { tableros, paraEscuchar, paraNombrar, paraBuscar, paraParejas } = await import('/mi-mundo/mis-formas/preguntas.js');
  const { OBJETOS } = await import('/mi-mundo/mis-formas/datos/objetos.js');
  const { FORMAS, TODAS, GRUPOS, POR_ID, VARIANTES } = await import('/mi-mundo/mis-formas/datos/formas.js');
  const { forma } = await import('/mi-mundo/mis-formas/componentes/forma.js');
  // La caja de cada forma es la de su dibujo: si no, la pieza no llenaría su hueco
  for (const f of TODAS) {
    const s = forma(f); s.style.cssText += ';position:absolute;width:140px;height:140px'; document.body.append(s);
    const b = s.querySelector('path').getBBox();
    [b.x, b.y, b.width, b.height].forEach((v, k) => mal(Math.abs(v - f.caja[k]) < 1.2, f.id + ': la caja ' + f.caja + ' no es ' + [b.x, b.y, b.width, b.height].map(Math.round)));
    s.remove();
    for (const x of [...f.similar, ...f.tambien]) mal(POR_ID[x], f.id + ' cita ' + x);
  }
  for (const f of TODAS) mal(OBJETOS.filter((o) => o.forma === f.id).length >= 3, f.id + ': menos de tres cosas');
  const { CONSTRUCCIONES } = await import('/mi-mundo/mis-formas/datos/construcciones.js');
  for (const c of CONSTRUCCIONES) for (const p of c.partes) {
    const [, , w, h] = POR_ID[p.f].caja, a = ((p.giro || 0) * Math.PI) / 180, C = Math.abs(Math.cos(a)), S = Math.abs(Math.sin(a)), W = (w * C + h * S) * p.k / 2, H = (w * S + h * C) * p.k / 2;
    mal(p.x - W > 0 && p.x + W < 400 && p.y - H > 0 && p.y + H < 300, c.id + ': ' + p.es + ' se sale del tablero');
    mal(Math.min(w, h) * p.k > 24, c.id + ': ' + p.es + ' es muy pequeña');
    for (const o of c.partes) mal(o === p || Math.hypot(o.x - p.x, o.y - p.y) >= 30, c.id + ': ' + p.es + ' y ' + o.es + ', casi en el mismo punto');
  }
  mal(new Set(OBJETOS.map((o) => o.id)).size === OBJETOS.length, 'cosas con el mismo id');
  for (const v of VARIANTES.rectangulo) mal(Math.max(v.caja[2], v.caja[3]) / Math.min(v.caja[2], v.caja[3]) >= 1.6, 'variante de rectángulo casi cuadrada');
  // En cada pregunta solo hay una respuesta verdadera (un cuadrado también es un rectángulo)
  const CASOS = { rectangulo: ['cuadrado'], ovalo: ['circulo'], rombo: ['cuadrado'] };
  const es = (cual, nombre) => cual === nombre || (CASOS[nombre] || []).includes(cual);
  for (const g of GRUPOS) for (const nivel of [1, 2, 3, 4]) for (let k = 0; k < 60; k++) {
    const o = { lista: TODAS.filter((f) => g.formas.includes(f.id)), nivel, n: 6 }, n = [2, 3, 3, 4][nivel - 1];
    const bien = (cuantas, ids, f, total, que, planas) => {
      const de = que + ' ' + g.id + ' ' + nivel + ' ' + f.id + ': ' + ids;
      mal(cuantas === (que === 'buscar' && nivel === 4 ? 2 : 1), de + ' → verdaderas ' + cuantas); mal(ids.length === total, de + ' → opciones');
      mal(planas.every((x) => !!x.cuerpo === !!f.cuerpo), de + ' mezcla planas y cuerpos');
      if (nivel === 1) mal(planas.every((x) => !f.similar.includes(x.id)), de + ' se parecen');
    };
    for (const p of paraEscuchar(o)) { const ids = p.opciones.map((x) => x.id); bien(ids.filter((x) => es(x, p.f.id)).length, ids, p.f, n, 'escuchar', p.opciones); }
    for (const p of paraNombrar(o)) {
      const ids = p.opciones.map((x) => x.id); bien(ids.filter((x) => es(p.f.id, x)).length, ids, p.f, n, 'nombrar', p.opciones);
      if (p.o) mal(p.o.forma === p.f.id && !ids.some((x) => p.o.dentro.includes(x)), 'nombrar: ' + p.o.id + ' lleva dentro ' + ids);
    }
    for (const p of paraBuscar(o)) {
      const ids = p.cosas.map((x) => x.forma);
      bien(ids.filter((x) => es(x, p.f.id)).length, ids, p.f, [2, 3, 3, 6][nivel - 1], 'buscar', ids.map((x) => POR_ID[x]));
      mal(!p.cosas.some((x) => x.forma !== p.f.id && x.dentro.includes(p.f.id)), 'buscar ' + p.f.id + ': otra cosa la lleva dentro');
    }
  }
  // Las que solo se distinguen contando los lados no salen juntas
  const LADOS = { hexagono: 6, heptagono: 7, octogono: 8, eneagono: 9, decagono: 10, dodecagono: 12, circulo: 13 };
  const cerca = (a, b, nivel) => a !== b && LADOS[a] && LADOS[b] && Math.abs(LADOS[a] - LADOS[b]) < (nivel === 4 ? 2 : 3);
  for (const g of GRUPOS) for (const nivel of [1, 2, 3, 4]) for (let k = 0; k < 60; k++) {
    const lista = TODAS.filter((f) => g.formas.includes(f.id));
    for (const p of [...paraEscuchar({ lista, nivel, n: 6 }), ...paraNombrar({ lista, nivel, n: 6 })]) mal(!p.opciones.some((x) => cerca(x.id, p.f.id, nivel)), 'casi iguales: ' + p.f.id + ' ' + nivel + ' ' + p.opciones.map((x) => x.id));
    for (const p of paraBuscar({ lista, nivel, n: 6 })) mal(!p.cosas.some((x) => cerca(x.forma, p.f.id, nivel)), 'buscar casi iguales: ' + p.f.id);
    const juntas = [paraParejas({ lista, nivel, n: 6 }).map((f) => f.id), ...(g.id === 'cuerpos' ? [] : tableros({ lista, nivel }).map((t) => t.map((h) => h.f.id)))];
    mal(juntas[0].length === 6, 'parejas: ' + juntas[0]);
    for (const ids of juntas) mal(!ids.some((a) => ids.some((b) => cerca(a, b, nivel))), 'casi iguales juntas ' + nivel + ': ' + ids);
  }
  const lados = (id) => { const [, , w, h] = POR_ID[id].caja; return Math.max(w, h) / Math.min(w, h); };
  mal(lados('cuadrado') === 1, 'el cuadrado no es cuadrado'); mal(lados('rectangulo') >= 1.6, 'rectángulo casi cuadrado');
  mal(lados('ovalo') >= 1.45, 'óvalo casi círculo'); mal(lados('rombo') >= 1.45, 'rombo casi cuadrado');
  for (const g of GRUPOS.filter((x) => x.id !== 'cuerpos')) for (const nivel of [1, 2, 3, 4]) for (let k = 0; k < 150; k++) {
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
  mal(qq('.album-item').length === 22, 'no salen las 22'); cabe('elegir'); nombres();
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

/** Escucha, ¿Qué forma es? y Busca: en cada pregunta falla todo lo que puede y luego acierta. Lo bueno se sabe por la voz. */
const PREGUNTAS = (juego, nivel, ronda) => `${COMUN}
  const { TODAS } = await import('/mi-mundo/mis-formas/datos/formas.js');
  const { OBJETOS } = await import('/mi-mundo/mis-formas/datos/objetos.js');
  const norma = { listen: '.logo-option', name: '.option', find: '.logo-option' }['${juego}'];
  let antes = null, total = 0;
  for (let i = 0; i < ${ronda}; i++) {
    const bs = await hasta(() => { const l = qq(norma); return l.length && l[0] !== antes && l; }, 'pregunta ' + i);
    antes = bs[0]; await espera(60); cabe('pregunta');
    for (const b of bs) { const r = b.getBoundingClientRect(); mal(r.width >= 60 && r.height >= 44, 'opción pequeña: ' + Math.round(r.width) + '×' + Math.round(r.height)); }
    let id;
    if ('${juego}' === 'listen') id = TODAS.find((f) => dicho.at(-1) === 'Toca ' + f.say)?.id;
    else if ('${juego}' === 'find') id = TODAS.find((f) => dicho.at(-1).endsWith(' de ' + f.name))?.id;
    else id = q('.stage svg').dataset.forma;
    mal(id, 'no se sabe qué se pregunta: ' + dicho.at(-1));
    const suya = (b) => '${juego}' === 'name' ? TODAS.find((f) => f.name === b.querySelector('.option-text').textContent).id : b.querySelector('svg').dataset.forma;
    const buenas = bs.filter((b) => suya(b) === id), malas = bs.filter((b) => suya(b) !== id);
    mal(buenas.length === ('${juego}' === 'find' && ${nivel} === 4 ? 2 : 1), 'buenas: ' + buenas.length);
    if (${nivel} === 1) mal(buenas[0].matches('.hint'), 'con ayuda no brilla');
    for (const [k, m] of malas.slice(0, 2).entries()) {
      const n = dicho.length; m.click();
      await hasta(() => dicho.slice(n).some((d) => /^(Busca otra|Toca|¿Qué)/.test(d)), 'aviso'); await espera(40);
      mal(m.matches('.dim'), 'la mala no se apaga'); if (k) mal(buenas.some((b) => b.matches('.hint')), 'al segundo fallo no brilla');
    }
    for (const b of buenas) { b.click(); await hasta(() => b.matches('.correct'), 'acierto'); total++; await espera(60); }
  }
  await hasta(() => q('.round-end'), 'fin de ronda'); cabe('fin');
  mal(estrellas() === total, 'estrellas ' + estrellas() + ' de ' + total);
  return fallos;`;

/** Dos construcciones: falla la primera pieza, prueba la que sobra y completa el dibujo. */
const BUILD = (nivel, tocando) => `${COMUN}
  const { CONSTRUCCIONES } = await import('/mi-mundo/mis-formas/datos/construcciones.js');
  const centro = (n) => { const b = n.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
  async function llevar(p, h) {
    if (${tocando}) { p.click(); await espera(5); h.click(); return; }
    const [x, y] = centro(p), [a, b] = centro(h);
    const ev = (tipo, X, Y) => p.dispatchEvent(new PointerEvent(tipo, { pointerId: 1, button: 0, clientX: X, clientY: Y, bubbles: true, cancelable: true }));
    ev('pointerdown', x, y); ev('pointermove', x + 12, y); ev('pointermove', a + 6, b + 4); ev('pointerup', a + 6, b + 4);
  }
  let total = 0;
  for (const c of CONSTRUCCIONES) {
    location.hash = '#/build/' + c.id;
    await hasta(() => q('.prompt')?.textContent === 'Construye ' + c.say && qq('.sitio').length === c.partes.length, c.id); await espera(60);
    const de = c.id + ': ';
    cabe(c.id);
    const bandeja = q('.piezas-caja').getBoundingClientRect(), huecos = qq('.sitio');
    for (const p of qq('.pieza:not([hidden])')) { const b = p.getBoundingClientRect(); mal(b.width >= 50 && b.top >= bandeja.top - 1 && b.bottom <= bandeja.bottom + 1 && b.right <= innerWidth, de + 'pieza de ' + Math.round(b.width) + ' px o fuera de su sitio'); }
    mal(!!q('.modelo') === (${nivel} === 4), de + 'modelo');
    if (${nivel} === 4) { const m = q('.modelo').getBoundingClientRect(); mal(m.width >= 90, de + 'modelo de ' + Math.round(m.width) + ' px'); }
    const sobra = qq('.pieza').find((p) => !c.partes.some((x) => x.f === p.dataset.forma));
    mal(!!sobra === (${nivel} === 3), de + 'pieza que sobra');
    if (sobra) { const n = dicho.length; await llevar(sobra, huecos[0]); await hasta(() => dicho.slice(n).some((d) => d.includes('no hace falta')), 'aviso de que sobra'); await espera(20); }
    for (let k = 0; k < c.partes.length; k++) {
      const p = await hasta(() => qq('.pieza:not([hidden]):not(.puesta)').find((x) => x !== sobra), de + 'pieza');
      const bueno = huecos.find((h) => h.dataset.forma === p.dataset.forma && !h.matches('.lleno')), lejos = (h) => Math.hypot(centro(h)[0] - centro(bueno)[0], centro(h)[1] - centro(bueno)[1]) > q('.tablero').clientWidth * 0.16;
      const malo = huecos.find((h) => h.dataset.forma !== p.dataset.forma && lejos(h));
      if (k === 0 && malo && ${tocando}) { const n = dicho.length; await llevar(p, malo); await hasta(() => dicho.slice(n).some((d) => /^(Ese es el hueco|Ahí no va)/.test(d)), 'aviso'); await espera(20); mal(!p.matches('.puesta'), de + 'encaja donde no es'); }
      await llevar(p, bueno);
      await hasta(() => p.matches('.puesta'), de + 'encajar ' + p.dataset.forma);
      total++; await espera(25);
    }
    for (const [k, h] of huecos.entries()) mal(h.lastChild.style.getPropertyValue('--c') === c.partes[k].color, de + c.partes[k].es + ' con otro color');
    await hasta(() => q('.capa.remate') && dicho.some((d) => d.endsWith('Has construido ' + c.say)), de + 'remate');
    await hasta(() => q('.round-end'), 'fin de ronda');
  }
  mal(estrellas() === total, 'estrellas ' + estrellas() + ' de ' + total);
  return fallos;`;

const ALBUM = `${COMUN}
  for (const [k, n] of [[1, 9], [0, 22]]) {
  qq('.tabs-formas .tab')[k].click(); await espera(60); mal(qq('.album-item').length === n, 'no salen las ' + n); cabe('álbum'); nombres();
  for (const b of qq('.album-item')) {
    b.click(); await espera(15);
    const m = q('.modal-card'), r = m.getBoundingClientRect(); mal(r.top >= 0 && r.bottom <= innerHeight && m.scrollHeight <= m.clientHeight + 1, 'ficha de ' + b.ariaLabel + ': no cabe');
    mal(m.querySelectorAll('.ficha-cosa').length === 3, 'cosas'); m.querySelector('button.btn').click(); mal(!q('.modal'), 'no se cierra');
  }
  }
  qq('.album-item')[2].click(); await espera(20); q('.modal a').click(); await hasta(() => q('.tracer') && !q('.modal'), 'ir a dibujar');
  return fallos;`;

const MEMORY = (nivel) => `${COMUN}
  const cartas = await hasta(() => { const l = qq('.card-m'); return l.length && l; }, 'cartas'); await espera(60); cabe('cartas');
  const ids = cartas.map((c) => c.querySelector('svg').dataset.forma), pares = [...new Set(ids)];
  mal(cartas.length === pares.length * 2, 'cartas sin pareja: ' + ids);
  for (const id of pares) {
    const [a, b] = cartas.filter((c, i) => ids[i] === id);
    if (${nivel} >= 3) mal(!!a.querySelector('.objeto') !== !!b.querySelector('.objeto'), id + ': no es forma con cosa');
    else mal(a.querySelector('svg').style.getPropertyValue('--c') !== b.querySelector('svg').style.getPropertyValue('--c'), id + ': las dos del mismo color');
    a.click(); await espera(30); b.click(); await hasta(() => a.matches('.matched'), 'pareja ' + id); await espera(60);
  }
  await hasta(() => q('.round-end'), 'fin de ronda'); mal(estrellas() === pares.length, 'estrellas');
  return fallos;`;

const GRUPO = (n) => ['primeras', 'nuevas', 'lados', 'mas', 'cuerpos'][n % 5];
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
if (toca('fit')) for (const level of [1, 2, 3, 4]) for (const [k, tam] of TAM.entries()) partida(`fit nivel ${level} ${k % 2 ? 'tocando' : 'arrastrando'}`, 'fit', FIT(level, !!(k % 2)), { level, grupo: ['primeras', 'nuevas', 'lados', 'mas'][(level + k) % 4] }, tam);
for (const [n, [juego, ronda]] of [['listen', 6], ['name', 6], ['find', 5]].entries()) if (toca(juego)) for (const level of [1, 2, 3, 4]) for (const k of [0, 1]) {
  partida(`${juego} nivel ${level}`, juego, PREGUNTAS(juego, level, ronda), { level, grupo: GRUPO(level + n + k * 2) }, TAM[(level + k * 2 + n) % 4]);
}
if (toca('build')) for (const level of [1, 2, 3, 4]) for (const k of [0, 1]) partida(`build nivel ${level} ${k ? 'tocando' : 'arrastrando'}`, 'build', BUILD(level, !!k), { level, grupo: 'cuerpos' }, TAM[(level + k * 2) % 4]);
if (toca('album')) for (const tam of TAM) partida('lista de dibujar', 'trace', `${COMUN}\n  await hasta(() => q('.album-item'), 'lista'); await espera(80); cabe('lista'); nombres(); return fallos;`, {}, tam);
if (toca('album')) for (const tam of TAM) partida('album', 'album', ALBUM, {}, tam);
if (toca('memory')) for (const level of [1, 2, 3, 4]) partida(`memory nivel ${level}`, 'memory', MEMORY(level), { level, grupo: GRUPO(level) }, TAM[level - 1]);
if (toca('cuerpos')) for (const [k, r] of ['trace', 'fit'].entries()) partida(`${r} con el grupo de los cuerpos`, r, k ? FIT(2, true) : TRACE, { level: 2, grupo: 'cuerpos' });
if (toca('cuerpos')) partida('memory cuerpos', 'memory', MEMORY(3), { level: 3, grupo: 'cuerpos' });

await Promise.all(Array.from({ length: PARALELO }, async () => { while (tareas.length) await tareas.shift()?.(); }));
await edge.cerrar();
console.log(mal ? `${mal} fallos` : 'todo bien');
process.exit(mal ? 1 : 0);
