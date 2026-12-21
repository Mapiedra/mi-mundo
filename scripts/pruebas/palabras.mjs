// Prueba de Mis Palabras: revisa la lista (sílabas, dibujos, letras) y juega partidas completas de
// todos los juegos, en los cuatro niveles, en ABC y abc, fallando una vez en cada pregunta.
// También casos especiales y las palabras de la familia (añadir con foto, cambiar, borrar y recargar).
// Uso: node --experimental-websocket scripts/pruebas/palabras.mjs [juegos: write,listen… · lista · familia] [carpeta para capturas]
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { abrirEdge } from './edge.mjs';

const filtro = process.argv[2] && process.argv[2] !== 'todo' ? process.argv[2].split(',') : null;
const dir = process.argv[3];
if (dir) await mkdir(dir, { recursive: true });

// ---------- La lista ----------
const LISTA = `
  const { cargar, PALABRAS, GRUPOS, TEMAS } = await import('/mi-mundo/mis-palabras/datos/palabras.js');
  const { silabear, silabasDe } = await import('/mi-mundo/mis-palabras/datos/silabas.js');
  const { GLIFOS } = await import('/mi-mundo/core/datos/letras.js');
  const { sonido, otrasSilabas } = await import('/mi-mundo/mis-palabras/comun.js');
  const { pack } = await import('/mi-mundo/core/paquete.js');
  const { settings } = await import('/mi-mundo/core/lib/almacen.js');
  const f = [], mal = (c, t) => { if (!c) f.push(t); };
  // Emojis de 2019 en adelante (Emoji 12+): en tablets con unos años saldría un cuadro vacío
  const nuevo = (e) => [...e].some((c) => { const n = c.codePointAt(0); return [[0x1f90d, 0x1f90f], [0x1f93f, 0x1f93f], [0x1f971, 0x1f972], [0x1f977, 0x1f979], [0x1f97b, 0x1f97b], [0x1f9a3, 0x1f9af], [0x1f9ba, 0x1f9bf], [0x1f9c3, 0x1f9cf], [0x1fa70, 0x1faff], [0x1f6d5, 0x1f6df], [0x1f6fa, 0x1f6fc], [0x1f7e0, 0x1f7f0]].some(([a, b]) => n >= a && n <= b); });
  const ids = new Set(), dib = new Map();
  for (const p of PALABRAS) {
    mal(!ids.has(p.id), p.id + ' repetida'); ids.add(p.id);
    mal(!dib.has(p.e), p.id + ' tiene el dibujo de ' + dib.get(p.e)); dib.set(p.e, p.id);
    mal(!nuevo(p.e), p.id + ': dibujo demasiado nuevo');
    mal(p.silabas.join('') === p.name, p.id + ': sílabas');
    mal(silabear(p.name).join('-') === p.silabas.join('-'), p.id + ': se separa como ' + silabear(p.name).join('-'));
    mal([...p.name, ...p.name.toUpperCase()].every((c) => GLIFOS[c]), p.id + ': letra sin dibujo');
    mal(TEMAS.some((t) => t.id === p.tema), p.id + ': tema');
    mal(otrasSilabas(p, PALABRAS, p.silabas[0]).length >= 3, p.id + ': pocas sílabas para elegir');
    mal(p.similar.every((s) => s !== p.id && PALABRAS.some((x) => x.id === s)), p.id + ': parecidas');
  }
  for (const g of GRUPOS.filter((g) => g.paso > 0)) mal(PALABRAS.filter((p) => p.paso === g.paso).length >= 18, g.label + ' tiene pocas');
  for (const [w, s] of Object.entries({ abuela: 'a-bue-la', 'tía Ana': 'tí-a A-na', Lucía: 'Lu-cí-a', Miguel: 'Mi-guel', Guillermo: 'Gui-ller-mo', Yolanda: 'Yo-lan-da', Eloy: 'E-loy', perro: 'pe-rro', instante: 'ins-tan-te', Andrea: 'An-dre-a', Raúl: 'Ra-úl', Inés: 'I-nés', cole: 'co-le', playa: 'pla-ya', Leo: 'Le-o', Sol: 'Sol', yoyó: 'yo-yó', reina: 'rei-na', transporte: 'trans-por-te' })) mal(silabasDe(w) === s, w + ' → ' + silabasDe(w));
  mal(sonido('ve') === sonido('be') && sonido('ge') === sonido('je') && sonido('que') === sonido('ke') && sonido('gue') !== sonido('ge') && sonido('cho') !== sonido('co') && sonido('güi') !== sonido('gui'), 'sonidos');
  // En todos los grupos y niveles hay opciones de sobra y distintas
  for (const g of GRUPOS) for (let level = 1; level <= 4; level++) {
    settings.set('grupo', g.id); settings.set('level', level);
    for (const p of pack.pool()) { const d = pack.distractors(p, 3); mal(d.length === 3 && new Set([p.name, ...d.map((x) => x.name)]).size === 4, g.id + level + ' ' + p.id + ': opciones ' + d.map((x) => x.name)); }
  }
  return { n: PALABRAS.length, f };`;

// ---------- El «jugador»: mira la pantalla y lo que dice la voz ----------
const JUGADOR = `
  const { pack } = await import('/mi-mundo/core/paquete.js');
  const C = await import('/mi-mundo/mis-palabras/comun.js');
  const q = (s) => document.querySelector(s), qq = (s) => [...document.querySelectorAll(s)];
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const hasta = async (f, que, ms = 9000) => { const t = Date.now(); for (;;) { const v = f(); if (v) return v; if (Date.now() - t > ms) throw new Error('no llega: ' + que); await espera(25); } };
  const fin = () => q('.round-end');
  const dicho = window.__dicho;
  const fallos = [], mal = (c, t) => { if (!c) fallos.push(t); };
  const cabe = (que) => { const d = document.documentElement, v = q('main'); mal(d.scrollWidth <= d.clientWidth + 1 && d.scrollHeight <= d.clientHeight + 1 && v.scrollHeight <= v.clientHeight + 2 && v.scrollWidth <= v.clientWidth + 2, 'desborda ' + que);
    for (const n of qq('main .cell, main .letter, main .option-num, main .logo-option, main .btn, main .board-trace, main .stage')) { const r = n.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) { mal(false, que + ': se sale ' + n.className); break; } } };
  const nombre = (n) => n.querySelector('.palabra')?.getAttribute('aria-label') || '';
  const deNombre = (w) => pack.all.find((p) => p.say === w || p.name === w || C.forma(p.name) === w);
  async function dibujar() {
    const t = (await hasta(() => { const n = q('.tracer'); return n && n.__tracer && !n.__tracer.done && n; }, 'pizarra')).__tracer;
    const m = t.node.getScreenCTM();
    const ev = (tipo, [x, y]) => { const p = new DOMPoint(x, y).matrixTransform(m); t.node.dispatchEvent(new PointerEvent(tipo, { pointerId: 1, button: 0, clientX: p.x, clientY: p.y, bubbles: true, cancelable: true })); };
    if (pack.nivel().id === 4) { // de memoria: un garabato no vale y enseña la silueta
      mal(!t.node.querySelector('.vista'), 'de memoria enseña la letra antes de tiempo');
      const a = t.strokes[0].pts[0]; ev('pointerdown', [a[0] + 60, a[1] + 60]); ev('pointermove', [a[0] + 62, a[1] + 62]); ev('pointerup', [a[0] + 62, a[1] + 62]);
      mal(t.node.querySelector('.vista'), 'de memoria no ayuda al fallar');
    }
    for (const s of t.strokes) { ev('pointerdown', s.pts[0]); s.pts.forEach((p, k) => { if (k % 4 === 0) ev('pointermove', p); }); const u = s.pts[s.pts.length - 1]; ev('pointermove', u); ev('pointerup', u); }
    mal(t.done, 'el trozo no se completa');
    return t;
  }
  async function palabraEntera() {
    const viejo = q('.fin-palabra');
    for (let k = 0; ; k++) {
      const antes = q('.tracer'); cabe('al escribir'); await dibujar();
      if (await hasta(() => (q('.fin-palabra') !== viejo && q('.fin-palabra') ? 'fin' : q('.tracer') && q('.tracer') !== antes ? 'mas' : 0), 'trozo ' + k) === 'fin') break;
    }
    await hasta(() => q('.btn-next'), 'siguiente');
    cabe('al acabar la palabra');
    return nombre(q('.fin-palabra'));
  }
  async function ordenar(n, trozos) {
    for (let i = 0; i < n; i++) {
      const w = await hasta(() => { const x = q('.word'); return x && !x.querySelector('.filled') && x; }, 'palabra ' + i);
      await espera(40); cabe('al ordenar');
      const p = deNombre(w.getAttribute('aria-label')), t = trozos(p);
      mal(w.querySelectorAll('.cell:not(.space)').length === t.length, p.name + ': casillas');
      mal(!!w.querySelector('.modelo') === (pack.nivel().id === 1), 'modelo');
      const piezas = () => qq('.letter:not(.used)');
      if (pack.nivel().id >= 3) mal(piezas().length === t.length + 2, p.name + ': sobran ' + (piezas().length - t.length));
      const mala = piezas().find((x) => x.dataset.pieza !== t[0]);
      if (mala) { mala.click(); await espera(20); mala.click(); await espera(20); mal(!w.querySelector('.filled') && q('.letter.hint')?.dataset.pieza === t[0], p.name + ': no ayuda al segundo fallo'); }
      for (const s of t) { piezas().find((x) => x.dataset.pieza === s).click(); await espera(25); }
      mal(w.querySelectorAll('.filled').length === t.length, p.name + ': no se completa');
      await hasta(() => !w.isConnected, 'siguiente ' + i);
    }
  }
  const JUEGOS = {
    async write() {
      (await hasta(() => q('.pick-random'), 'al azar')).click();
      for (let i = 0; i < 3; i++) { await espera(50); mal(deNombre(await palabraEntera()), 'palabra rara'); const b = q('.btn-next'); b.click(); await hasta(() => !b.isConnected, 'otra'); }
    },
    syllables: () => ordenar(5, (p) => p.silabas.map(C.forma)),
    spell: () => ordenar(5, (p) => [...C.forma(p.name)]),
    async missing() {
      for (let i = 0; i < 6; i++) {
        const caja = await hasta(() => { const n = q('.falta-stage .palabra, .nombre-tira .palabra'); return n && n.querySelector('.hueco') && n; }, 'pregunta ' + i);
        await espera(40); cabe('¿qué falta?');
        const p = deNombre(q('.falta-stage, .dibujo-btn').getAttribute('aria-label').replace('Escuchar ', ''));
        const letras = [...p.name].filter((c) => c !== ' '), g = [...caja.querySelectorAll('g')];
        const falta = letras.filter((_, k) => g[k].classList.contains('hueco')).join('');
        if (pack.nivel().id === 4) { await dibujar(); await hasta(() => !caja.isConnected, 'llena'); await hasta(() => fin() || q('.nombre-tira .hueco'), 'siguiente ' + i); continue; }
        const bs = qq('.option-num'), t = bs.map((b) => b.dataset.pieza);
        mal(t.filter((x) => x === falta).length === 1, p.name + ': falta «' + falta + '» y se ofrece ' + t);
        mal(bs.length === 3, p.name + ': ' + bs.length + ' opciones');
        mal(new Set(t.map(C.sonido)).size === t.length, p.name + ': suenan igual ' + t);
        for (const x of bs.filter((b) => b.dataset.pieza !== falta)) { x.click(); await espera(20); mal(x.classList.contains('dim'), 'la mala no se apaga'); }
        const bien = bs[t.indexOf(falta)];
        mal(bien.classList.contains('hint'), 'no ayuda al segundo fallo');
        bien.click(); await espera(20);
        mal(!q('.falta-stage .hueco'), p.name + ': no se completa');
        await hasta(() => !bien.isConnected, 'siguiente ' + i);
      }
    },
    async listen() {
      for (let i = 0; i < 8; i++) {
        const bs = await hasta(() => { const b = qq('.logo-option'); return b.length && !b[0].disabled && !b.some((x) => x.matches('.dim, .correct')) && b; }, 'opciones ' + i);
        await espera(60); cabe('al escuchar');
        const w = dicho.filter((d) => d.startsWith('Toca ')).pop().slice(5), ids = bs.map(nombre);
        mal(new Set(ids).size === 3, 'opciones: ' + ids);
        const k = ids.indexOf(C.forma(w)); mal(k >= 0, w + ' no está en ' + ids);
        const mala = bs[(k + 1) % 3]; mala.click(); await espera(60); mal(mala.classList.contains('dim'), 'la mala no se apaga');
        bs[k].click(); await hasta(() => !bs[k].isConnected, 'siguiente ' + i);
      }
    },
    async memory() {
      const cs = await hasta(() => { const c = qq('.card-m'); return c.length && c; }, 'cartas');
      const escritas = cs.filter((c) => c.querySelector('.palabra'));
      const n = Math.min(4, pack.pool().length); mal(cs.length === n * 2 && escritas.length === n, cs.length + ' cartas, ' + escritas.length + ' escritas');
      for (const g of escritas) {
        const d = cs.find((c) => !c.querySelector('.palabra') && C.forma(c.querySelector('.dibujo, .dibujo img').getAttribute('aria-label') || c.querySelector('img').alt) === nombre(g));
        g.click(); await espera(40); d.click();
        await hasta(() => d.classList.contains('matched'), 'pareja ' + nombre(g)); await espera(80);
      }
    },
  };`;

const edge = await abrirEdge();
let mal = 0, partidas = 0;
const T = { ap: [1280, 800], ve: [800, 1280], mi: [375, 667] };
const NINO = { 'mi-mundo:v1': { nombre: 'Lucía' } };
const abrir = (t, datos, ruta) => edge.pagina({ ancho: T[t][0], alto: T[t][1], almacen: { ...NINO, 'mis-palabras:v1': { calm: true, demo: false, ...datos } } })
  .then(async (p) => { await p.ir(`mis-palabras/?captura#/${ruta}`, 150); return p; });
async function acabar(nombre, p, fallos) {
  if (dir) await writeFile(join(dir, `${nombre}.png`), await p.foto());
  partidas++;
  [...fallos, ...p.errores.filter((e) => !/404/.test(e))].forEach((f) => { mal++; console.log(`✗ ${nombre}: ${f}`); });
  await p.cerrar();
}
/** Una partida entera; tiene que acabar y dar estrellas. */
async function jugar(juego, forma, level, grupo, t) {
  const nombre = `${juego}-${forma}${level}-${grupo}-${t}`;
  const p = await abrir(t, { forma, level, grupo }, juego);
  const r = await p.ev(`${JUGADOR}
    try { await JUEGOS['${juego}'](); await hasta(fin, 'fin de ronda'); await espera(150); cabe('el final'); } catch (e) { fallos.push(e.message); }
    if (!Object.keys(JSON.parse(localStorage.getItem('mis-palabras:v1')).stars).length) fallos.push('sin estrellas');
    return [...new Set(fallos)];`).catch((e) => [e.message]);
  await acabar(nombre, p, r);
}
/** Una palabra suelta: se escribe, guarda su estrella y pasa a la siguiente. */
async function suelta(id, sigue, datos = {}, t = 'ap') {
  const p = await abrir(t, datos, `write/${encodeURIComponent(id)}`);
  const r = await p.ev(`${JUGADOR}
    try {
      await palabraEntera(); await espera(400); cabe('al acabar');
      mal(JSON.parse(localStorage.getItem('mis-palabras:v1')).stars['${id}'] === 1, 'no guarda la estrella');
    } catch (e) { fallos.push(e.message); }
    return fallos;`).catch((e) => [e.message]);
  const foto = dir && await p.foto();
  const hash = await p.ev(`document.querySelector('.btn-next')?.click(); await new Promise((r) => setTimeout(r, 300)); return decodeURIComponent(location.hash)`);
  if (hash !== sigue) r.push(`va a ${hash} y no a ${sigue}`);
  if (foto) await writeFile(join(dir, `suelta-${id}-${t}-fin.png`), foto);
  await acabar(`suelta-${id}-${t}`, p, r);
}
/** Palabras de la familia: añadir con foto, corregir, cambiar, jugar, recargar y borrar. */
async function familia(t) {
  const p = await abrir(t, { grupo: 'familia' }, 'ajustes');
  const AYUDA = `${JUGADOR}
    window.confirm = () => true;
    const boton = (s) => hasta(() => qq('.ajuste-modulo button').find((b) => b.textContent.includes(s) || b.getAttribute('aria-label') === s), 'botón ' + s);
    const campos = () => qq('.mia-form input[type=text]');
    const pon = (n, v) => { n.value = v; n.dispatchEvent(new Event('input')); };
    const guardadas = () => JSON.parse(localStorage.getItem('mis-palabras:v1')).mias || [];`;
  const r = [];
  r.push(...await p.ev(`${AYUDA}
    try {
      (await boton('Añadir')).click(); await hasta(() => campos().length === 2, 'formulario');
      pon(campos()[0], 'abuela'); mal(campos()[1].value === 'a-bue-la', 'propone ' + campos()[1].value);
      pon(campos()[1], 'a-bu-la'); (await boton('Guardar')).click(); await espera(50); mal(!q('.mia-form .warn').hidden && !guardadas().length, 'acepta sílabas que no cuadran');
      pon(campos()[1], 'a-bue-la');
      const c = document.createElement('canvas'); c.width = 900; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#2a7'; x.fillRect(0, 0, 900, 600);
      const dt = new DataTransfer(); dt.items.add(new File([await new Promise((r) => c.toBlob(r))], 'foto.png', { type: 'image/png' }));
      const f = q('.mia-form input[type=file]'); f.files = dt.files; f.dispatchEvent(new Event('change'));
      const img = await hasta(() => q('.mia-form img.foto'), 'foto'); await img.decode(); mal(img.naturalWidth === 256 && img.naturalHeight === 256, 'foto de ' + img.naturalWidth);
      (await boton('Guardar')).click(); await hasta(() => q('.mia'), 'en la lista');
      mal(guardadas()[0].w === 'abuela' && guardadas()[0].foto, 'no se guarda');
      (await boton('Añadir')).click(); await hasta(() => campos().length === 2, 'formulario');
      pon(campos()[0], 'Abuela'); (await boton('Guardar')).click(); await espera(50); mal(guardadas().length === 1, 'acepta una repetida');
      pon(campos()[0], 'tía Ana'); qq('.mia-emojis button')[6].click(); (await boton('Guardar')).click(); await hasta(() => qq('.mia').length === 2, 'dos en la lista');
      mal(guardadas()[1].s === 'tí-a A-na' && !guardadas()[1].foto, 'tía Ana: ' + JSON.stringify(guardadas()[1]));
    } catch (e) { fallos.push(e.message); } return fallos;`).catch((e) => [e.message]));
  if (dir) await writeFile(join(dir, `familia-ajustes-${t}.png`), await p.foto());
  // Tras recargar siguen ahí, con su foto, y se puede jugar
  await p.ir('mis-palabras/?captura&otra#/write', 200);
  r.push(...await p.ev(`${JUGADOR} mal(qq('.palabra-item').length === 5, 'salen ' + qq('.palabra-item').length + ' en Mi familia'); const i = q('.palabra-item img.foto'); if (i) await i.decode().catch(() => {}); mal(i?.naturalWidth === 256, 'sin foto al recargar'); return fallos;`).catch((e) => [e.message]));
  if (dir) await writeFile(join(dir, `familia-elegir-${t}.png`), await p.foto());
  for (const j of ['memory', 'missing', 'syllables', 'write']) {
    await p.ir(`mis-palabras/?captura&${j}#/${j}`, 200);
    r.push(...await p.ev(`${JUGADOR} try { await JUEGOS['${j}'](); await hasta(fin, 'fin'); } catch (e) { fallos.push('${j}: ' + e.message); } return [...new Set(fallos)];`).catch((e) => [e.message]));
  }
  await p.ir('mis-palabras/?captura&fin#/ajustes', 200);
  r.push(...await p.ev(`${AYUDA}
    try {
      (await boton('Cambiar abuela')).click(); await hasta(() => campos().length === 2, 'formulario'); mal(campos()[0].value === 'abuela', 'no carga la palabra');
      (await boton('Quitar foto')).click(); (await boton('Guardar')).click(); await hasta(() => qq('.mia').length === 2, 'lista'); mal(!guardadas()[0].foto, 'no quita la foto');
      (await boton('Borrar abuela')).click(); await hasta(() => qq('.mia').length === 1, 'borrada'); mal(guardadas().length === 1 && guardadas()[0].w === 'tía Ana', 'borra otra');
      mal(!pack.all.some((p) => p.name === 'abuela'), 'sigue en los juegos');
    } catch (e) { fallos.push(e.message); } return fallos;`).catch((e) => [e.message]));
  await acabar(`familia-${t}`, p, r);
}
/** El álbum: temas, ventana de una palabra y «Escríbela». */
async function album(t) {
  const p = await abrir(t, {}, 'album');
  const r = await p.ev(`${JUGADOR}
    for (const b of qq('.tabs-temas .tab').map((_, k) => k)) { qq('.tabs-temas .tab')[b].click(); await espera(60); cabe('tema ' + b); mal(qq('.palabra-item').length >= 5, 'tema ' + b + ' con pocas'); }
    qq('.palabra-item')[0].click(); await espera(100);
    const c = q('.modal-card'); mal(c.scrollHeight <= c.clientHeight + 1, 'la ventana desborda'); mal(q('.silaba'), 'sin sílabas'); return fallos;`).catch((e) => [e.message]);
  await acabar(`album-${t}`, p, r);
}

const tareas = [];
const quiere = (x) => !filtro || filtro.includes(x);
if (quiere('lista')) tareas.push(async () => {
  const p = await abrir('ap', {}, '');
  const r = await p.ev(LISTA).catch((e) => ({ n: 0, f: [e.message] }));
  console.log(`${r.n} palabras revisadas, ${r.f.length} fallos`);
  await acabar('lista', p, r.f);
});
const G = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'familia', 'todas'];
let k = 0;
for (const juego of ['write', 'syllables', 'spell', 'missing', 'listen', 'memory']) {
  for (const forma of ['may', 'min']) for (const level of [1, 2, 3, 4]) {
    const g = G[k % 9], t = ['ap', 'mi', 've'][k % 3 === 0 ? 0 : k % 2 ? 1 : 2]; k += 2;
    if (quiere(juego)) tareas.push(() => jugar(juego, forma, level, g, t));
  }
  k++;
}
if (quiere('suelta')) tareas.push(
  () => suelta('pingüino', '#/write/piña', { grupo: 'p6' }), () => suelta('sol', '#/write/flor', { grupo: 'p4', forma: 'min' }, 'mi'),
  () => suelta('helicóptero', '#/write/ambulancia', { grupo: 'p7', level: 4 }, 'mi'), () => suelta('helicóptero', '#/write/ambulancia', { grupo: 'p7', level: 2 }, 've'),
  () => suelta('mi-nombre', '#/write', { grupo: 'familia', forma: 'min' }), () => suelta('nota', '#/write', { level: 3 }),
  () => suelta('tren', '#/write/barco', { grupo: 'p4', partes: 'silabas' }, 'mi'), () => suelta('pato', '#/write/oso', { partes: 'letras' }));
if (quiere('familia')) tareas.push(() => familia('ap'), () => familia('mi'));
if (quiere('album')) tareas.push(() => album('ap'), () => album('ve'), () => album('mi'));
await Promise.all(Array.from({ length: 8 }, async () => { while (tareas.length) await tareas.shift()(); }));
await edge.cerrar();
console.log(`${partidas} partidas, ${mal} fallos`);
process.exit(mal ? 1 : 0);
