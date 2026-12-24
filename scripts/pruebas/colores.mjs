// Prueba de Mis Colores: revisa los tonos, las frases, los dibujos y las opciones, y juega partidas completas de
// sus juegos en los cuatro niveles y los cinco pasos, fallando en cada pregunta. Comprueba también que los tonos no
// cambian con los avisos. Las rutas son relativas: sirve en cualquier carpeta con BASE=http://localhost:5175/<carpeta>.
// Casi todo es esperar a la voz y a las animaciones: con PAGINAS=14 se juegan más partidas a la vez.
// Uso: node --experimental-websocket scripts/pruebas/colores.mjs [juegos: paint,listen,choose,sort,find,mix,inicio,album,free · datos · frases] [carpeta para capturas]
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { abrirEdge } from './edge.mjs';

const filtro = process.argv[2] && process.argv[2] !== 'todo' ? process.argv[2].split(',') : null;
const dir = process.argv[3];
if (dir) await mkdir(dir, { recursive: true });
const toca = (n) => !filtro || filtro.includes(n);

const DATOS = `
  const trae = (r) => import(new URL(r, location.href).href);
  const C = await trae('comun.js'), D = await trae('datos/colores.js'), { DIBUJOS } = await trae('componentes/dibujos.js');
  const f = new Set(), mal = (c, t) => { if (!c) f.add(t); };
  // Distancia entre tonos (OKLab × 100), a la vista normal y con daltonismo simulado (Machado, 2009)
  const lin = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const rgb = (h) => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
  const VISTA = { normal: [[1,0,0],[0,1,0],[0,0,1]], protan: [[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]], deutan: [[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.01182,.04294,.968881]] };
  const lab = (h, m) => { const c = rgb(h), [r, g, b] = m.map((x) => Math.min(1, Math.max(0, x[0] * c[0] + x[1] * c[1] + x[2] * c[2])));
    const l = Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b), n = Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b), s = Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    return [.2104542553*l+.793617785*n-.0040720468*s, 1.9779984951*l-2.428592205*n+.4505937099*s, .0259040371*l+.7827717662*n-.808675766*s]; };
  const dist = (a, b, v) => { const x = lab(C.POR_ID[a].tono, VISTA[v]), y = lab(C.POR_ID[b].tono, VISTA[v]); return 100 * Math.hypot(x[0]-y[0], x[1]-y[1], x[2]-y[2]); };
  let n = 0;
  for (const g of C.PASOS) for (let nivel = 1; nivel <= 4; nivel++) for (const facil of [false, true]) for (const c of C.COLORES.filter((x) => C.esDelPaso(g.paso, x))) for (let k = 0; k < 30; k++) {
    n++;
    const s = { paso: g.paso, nivel, facil }, o = C.opciones(c.id, s), q = g.id + nivel + (facil ? ' fácil ' : ' ') + o;
    mal(o[0] === c.id && new Set(o).size === o.length, q + ': repetidas');
    mal(facil ? o.length >= 2 : o.length === C.cuantos(s), q + ': son ' + o.length);
    mal(o.every((x) => C.POR_ID[x].paso === 5 === (g.paso === 5) && (g.paso === 5 || C.POR_ID[x].paso <= g.paso)), q + ': de otro paso');
    o.forEach((a, i) => o.slice(i + 1).forEach((b) => {
      mal(dist(a, b, 'normal') >= (nivel === 4 ? 15 : 18), a + '+' + b + ' se parecen (' + dist(a, b, 'normal').toFixed(0) + ') en el nivel ' + nivel);
      if (facil) mal(Math.min(dist(a, b, 'protan'), dist(a, b, 'deutan')) >= 15.5, a + '+' + b + ' se confunden con daltonismo (' + Math.min(dist(a, b, 'protan'), dist(a, b, 'deutan')).toFixed(0) + ')');
    }));
    const r = C.rondaPintar([c.id], s)[0];
    mal(r.piden.length === (nivel === 4 ? 2 : 1) && new Set(r.piden.map((x) => x.o.id)).size === r.piden.length && new Set(r.piden.map((x) => x.c)).size === r.piden.length && r.piden.every((x) => r.botes.includes(x.c)), q + ': qué se pinta');
  }
  // Cubos, buscar y mezclar
  const HOJA = ['tomate', 'fresa', 'zanahoria', 'calabaza', 'berenjena', 'ciruela'];
  for (const g of C.PASOS) for (let nivel = 1; nivel <= 4; nivel++) for (const facil of [false, true]) for (let k = 0; k < 40; k++) {
    const s = { paso: g.paso, nivel, facil }, de = C.COLORES.filter((x) => C.esDelPaso(g.paso, x)), c = de[k % de.length].id, q = g.id + nivel + (facil ? ' fácil ' : ' ') + c;
    const u = C.rondaCubos(c, s); n += 3;
    mal(facil || u.cubos.length === (g.paso === 5 ? [2, 2, 4, 4] : [2, 2, 3, 4])[nivel - 1], q + ': ' + u.cubos.length + ' cubos');
    mal(u.cosas.length === 6 && u.cosas.every((x) => u.cubos.includes(x.c) && (!x.o.color || x.o.color === x.c)) && u.cubos.every((x) => u.cosas.some((y) => y.c === x)) && new Set(u.cosas.map((x) => x.o.id)).size === 6, q + ': cubos y cosas');
    const b = C.rondaBuscar(c, s), si = b.filter((x) => x.bien);
    mal(b.length === [4, 6, 8, 8][nivel - 1] && si.length === [2, 3, 3, 4][nivel - 1] && b.every((x) => x.bien === (x.c === c)) && new Set(b.map((x) => x.o.id)).size === b.length, q + ': busca ' + b.map((x) => x.o.id + ':' + x.c));
    mal(b.every((x) => x.bien || !HOJA.includes(x.o.id) && !(x.o.id === 'coche' && ['negro', 'blanco'].includes(c))), q + ': una cosa engaña');
    for (const m of C.rondaMezclas(6, s)) {
      mal(C.mezclar(m.a, m.b) === m.sale && new Set(m.entre).size === m.entre.length, q + ': mezcla ' + m.sale);
      if (nivel === 1 || nivel === 4) mal(m.entre.includes(m.a) && m.entre.includes(m.b) && m.entre.length === (nivel === 1 ? 2 : 4) && m.entre.flatMap((x, i) => m.entre.slice(i + 1).map((y) => C.mezclar(x, y))).filter((x) => x === m.sale).length === 1, q + ': botes de ' + m.sale);
      else { mal(m.entre.includes(m.sale) && m.entre.length === nivel && !m.entre.includes(m.a) && !m.entre.includes(m.b), q + ': qué sale ' + m.entre);
        m.entre.forEach((x) => m.entre.forEach((y) => x !== y && mal(C.caben(x, y, s), q + ': ' + x + '+' + y + ' juntos'))); }
    }
  }
  const mezclas = D.MEZCLAS.map(C.hacen);
  // Las frases: concordancia, y todas para leerlas
  const FEM = { rojo: 'roja', amarillo: 'amarilla', morado: 'morada', negro: 'negra', blanco: 'blanca' };
  const frases = [];
  for (const o of C.COSAS) for (const c of C.COLORES) {
    if (o.color && o.color !== c.id) continue;
    const t = C.conColor(o, c.id); mal(t.endsWith(' ' + (o.art === 'la' && FEM[c.id] || c.name)), t);
    frases.push(C.pinta([{ o, c: c.id }]) + ' · ' + C.esDe(o, c.id));
  }
  // Los dibujos: se pintan en un lienzo y al menos el 70 % de lo coloreado es de su color
  const cubre = {};
  mal(C.COSAS.every((o) => DIBUJOS[o.id]), 'cosas sin dibujo');
  for (const id of Object.keys(DIBUJOS)) {
    const s = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 208 208" width="208" height="208"><style>*{fill:none;stroke:#000;stroke-width:5;stroke-linejoin:round}.p{fill:#f0f}.n{fill:#000}.d{fill:#0ff}.l{stroke-width:4}</style>' + DIBUJOS[id] + '</svg>', 'image/svg+xml');
    if (s.querySelector('parsererror')) { mal(false, id + ': mal escrito'); continue; }
    const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); await img.decode();
    const l = document.createElement('canvas'); l.width = l.height = 208; const x = l.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, 208, 208).data; let suyo = 0, otro = 0, borde = 0;
    for (let i = 0; i < d.length; i += 4) { const px = i / 4, X = px % 208, Y = px / 208 | 0; if (d[i + 3] > 200 && (X === 0 || Y === 0 || X === 207 || Y === 207)) borde++;
      if (d[i + 3] < 200 || Math.max(d[i], d[i + 1], d[i + 2]) < 90) continue; if (d[i] > 200 && d[i + 1] < 60 && d[i + 2] > 200) suyo++; else otro++; }
    cubre[id] = Math.round(suyo / (suyo + otro) * 100);
    mal(cubre[id] >= 70, id + ': solo el ' + cubre[id] + ' % es de su color'); mal(suyo > 208 * 208 * .16, id + ': muy poco color (' + Math.round(suyo / 432.64) + ' %)'); mal(!borde, id + ': se sale del cuadro');
  }
  return { n, frases: [...frases, ...mezclas, ...C.COLORES.map((c) => C.buscaLo(c.id))], f: [...f] };`;

const JUGADOR = `
  const { settings } = await import(new URL('../core/lib/almacen.js', location.href).href);
  const C = await import(new URL('comun.js', location.href).href);
  const nivel = settings.get('level'), paso = Number(settings.get('grupo').slice(1));
  const q = (s) => document.querySelector(s), qq = (s) => [...document.querySelectorAll(s)];
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const hasta = async (f, que, ms = 9000) => { const t = Date.now(); for (;;) { const v = f(); if (v) return v; if (Date.now() - t > ms) throw new Error('no llega: ' + que); await espera(20); } };
  const fallos = [], mal = (c, t) => { if (!c) fallos.push(t); };
  const fin = () => q('.round-end'), ultimo = (re) => window.__dicho.filter((d) => re.test(d)).pop();
  const cabe = (que) => { const d = document.documentElement, v = q('main'); mal(d.scrollWidth <= d.clientWidth + 1 && d.scrollHeight <= d.clientHeight + 1 && v.scrollHeight <= v.clientHeight + 2 && v.scrollWidth <= v.clientWidth + 2, 'desborda ' + que);
    for (const n of qq('main .option, main .logo-option, main .btn, main .stage, main .bote, main .cosa-pintar, main .cubo, main .prompt')) { const r = n.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) { mal(false, que + ': se sale ' + n.className); break; } if (n.matches("button:not(.install-btn)") && (r.width < 48 || r.height < 46)) mal(false, que + ': botón pequeño ' + n.className + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
    for (const n of qq('main .option-text, main .prompt')) mal(n.scrollWidth <= n.clientWidth + 2 || getComputedStyle(n).display === 'inline', que + ': texto cortado ' + n.textContent);
    const p = q('main .prompt'), b = q('main .stage-box .stage'); if (p && b) { const x = p.getBoundingClientRect(), y = b.getBoundingClientRect(); mal(x.right <= y.left + 1 || y.right <= x.left + 1 || x.bottom <= y.top + 1 || y.bottom <= x.top + 1, que + ': la frase pisa el dibujo'); } };
  /** Los avisos no cambian los tonos: ni transparencia ni otro relleno en ningún dibujo a la vista. */
  const tonos = (que) => { for (const d of qq('main .dib[data-color]')) { if (d.closest('.dim')) { mal(getComputedStyle(d).visibility === 'hidden', que + ': el descartado se ve'); continue; }
    if (d.matches('.de-memoria') && !q('.option.correct')) { mal(getComputedStyle(d.querySelector('.p')).fill === getComputedStyle(q('.stage')).backgroundColor, 'de memoria enseña el color'); continue; }
    const h = C.POR_ID[d.dataset.color].tono, rgb = 'rgb(' + [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')';
    mal(getComputedStyle(d.querySelector('.p')).fill === rgb, que + ': ' + d.dataset.color + ' se ve ' + getComputedStyle(d.querySelector('.p')).fill);
    for (let n = d; n; n = n.parentElement) if (!n.matches('.pop-in')) mal(getComputedStyle(n).opacity === '1', que + ': transparencia en ' + n.className); } };
  /** El tarro enseña justo esos colores. */
  const tarro = (...l) => { const v = qq('.tarro .capa').map((n) => n.dataset.color || ''); mal(v.join() === l.join(), 'el tarro tiene ' + v + ' y no ' + l); };
  const centro = (n) => { const r = n.getBoundingClientRect(); return { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; };
  const arrastra = (n, a) => { const ev = (t, p) => n.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, pointerType: 'touch', ...p })), d = centro(n); ev('pointerdown', d); ev('pointermove', { clientX: d.clientX + 20, clientY: d.clientY + 20 }); ev('pointermove', a); ev('pointerup', a); };
  const deNombre = (t) => C.COLORES.find((c) => c.name === t).id;
  async function elegir(sel, buena, i) {
    const bs = await hasta(() => { const b = qq(sel); return b.length && !b.some((x) => x.disabled || x.matches('.dim, .correct')) && b; }, 'opciones ' + i);
    await espera(50); cabe('la pregunta'); tonos('la pregunta');
    const k = bs.findIndex(buena); if (k < 0) throw new Error('pregunta ' + i + ': no está la buena');
    mal(bs.filter(buena).length === 1, 'dos buenas');
    mal(bs[k].classList.contains('hint') === (nivel === 1), 'pista al empezar');
    const malas = bs.filter((_, j) => j !== k); malas[0].click(); await espera(50); mal(malas[0].classList.contains('dim'), 'la mala no se tapa'); tonos('tras fallar');
    if (malas[1]) { await espera(120); malas[1].click(); await espera(60); mal(bs[k].classList.contains('hint'), 'no ayuda al segundo fallo'); tonos('con la pista'); }
    await espera(80); bs[k].click(); await espera(15); tonos('al acertar'); await hasta(() => !bs[k].isConnected, 'siguiente ' + i);
  }
  const JUEGOS = {
    async paint() {
      for (let i = 0; i < 6; i++) {
        const e = await hasta(() => { const x = q('.escenario:not(.correct)'); return x && x.querySelector('.sin-pintar') && x !== window.__viejo && x; }, 'pregunta ' + i); window.__viejo = e;
        await espera(50); cabe('la pregunta'); tonos('la pregunta');
        const frase = q('.prompt').textContent, botes = qq('.bote'), cosas = qq('.cosa-pintar');
        mal(cosas.length === (nivel === 4 ? 2 : 1), cosas.length + ' cosas'); mal(ultimo(/^Pinta /) === frase, 'la voz no dice la frase');
        const pide = frase.replace('Pinta ', '').split(' y ').map((t) => { const [o, c] = t.split(/ de (?=[a-zó]+(?: claro| oscuro)?$)/); return { b: cosas.find((x) => x.getAttribute('aria-label') === o), c: deNombre(c) }; });
        mal(!!q('.bote.hint') === (nivel === 1), 'pista al empezar');
        const bote = (c) => q('.bote[data-c="' + c + '"]');
        for (const [k, { b, c }] of pide.entries()) {
          const libre = () => hasta(() => b.querySelector('.sin-pintar'), 'se borra');
          const usar = async (x) => { if (nivel < 4) return bote(x).click(); if (k) { bote(x).click(); await espera(10); b.click(); } else { b.click(); await espera(10); bote(x).click(); } };
          const malas = botes.map((x) => x.dataset.c).filter((x) => x !== c);
          if (!k) for (const m of malas.slice(0, 2)) {
            await usar(m); await espera(15); mal(b.querySelector('.dib').dataset.color === m, 'no se ve pintado de ' + m); tonos('mal pintado');
            await libre(); await espera(60); mal(ultimo(/^Has pintado /).endsWith('de ' + C.POR_ID[m].name), 'no dice de qué color ha quedado');
          }
          if (!k && malas.length > 1) mal(bote(c).classList.contains('hint'), 'no ayuda al segundo fallo');
          await usar(c); await espera(20); mal(b.querySelector('.dib').dataset.color === c, 'no se pinta de ' + c); tonos('bien pintado'); await espera(60);
        }
        await hasta(() => !e.isConnected, 'siguiente ' + i);
      }
    },
    async listen() { for (let i = 0; i < 6; i++) await elegir('.logo-option', (b) => { const t = ultimo(/^Toca /); return b.getAttribute('aria-label') === (nivel === 4 ? t.replace('Toca ', '') : t.replace('Toca el ', '')); }, i); },
    async choose() { for (let i = 0; i < 6; i++) await elegir('.option', (b) => deNombre(b.querySelector('.option-text').textContent) === q('.stage .dib').dataset.color, i); },
    async sort() {
      for (let i = 0; i < 6; i++) {
        const p = await hasta(() => { const x = q('.pieza:not(.puesta)'); return x && x !== window.__vieja && x; }, 'pieza ' + i); window.__vieja = p;
        await espera(50); cabe('la pregunta'); tonos('la pregunta');
        const c = p.querySelector('.dib').dataset.color, cubo = (x) => q('.cubo[data-c="' + x + '"]'), malos = qq('.cubo').map((x) => x.dataset.c).filter((x) => x !== c);
        const lleva = (x, dedo) => (dedo ? arrastra(p, centro(cubo(x))) : cubo(x).click());
        mal(!!q('.cubo.hint') === (nivel === 1), 'pista al empezar');
        if (!i) { arrastra(p, { clientX: 5, clientY: innerHeight / 2 }); await espera(30); mal(!p.classList.contains('puesta') && !p.style.transform, 'soltada fuera no vuelve'); }
        for (let k = 0; k < 2; k++) { const m = malos[k % malos.length]; lleva(m, k === i % 2); await hasta(() => ultimo(/^Prueba/) && window.__dicho.at(-1).startsWith('¿A qué'), 'otra vez'); await espera(40); mal(!p.classList.contains('puesta'), 'se queda en el que no es'); window.__dicho.push(''); }
        mal(cubo(c).classList.contains('hint'), 'no ayuda al segundo fallo'); tonos('con la pista');
        lleva(c, i % 2 === 0); await espera(20); mal(p.classList.contains('puesta') && cubo(c).querySelectorAll('.cubo-hueco .dib').length > 0, 'no entra en su cubo'); tonos('en su cubo');
      }
    },
    async find() {
      for (let i = 0; i < 6; i++) {
        const g = await hasta(() => { const x = q('.busca-rejilla'); return x && x !== window.__vieja && x; }, 'pregunta ' + i); window.__vieja = g;
        await espera(80); cabe('la pregunta'); tonos('la pregunta');
        const b = [...g.children], si = b.filter((x) => x.dataset.bien === '1'), no = b.filter((x) => x.dataset.bien === '0');
        mal(q('#title').textContent === 'Busca lo ' + C.POR_ID[si[0].querySelector('.dib').dataset.color].name, 'el título es de otro color'); mal(q('.prompt').textContent === ultimo(/^Toca todo/), 'la voz no dice la frase'); mal(!!q('.logo-option.hint') === (nivel === 1), 'pista al empezar');
        for (const x of no.slice(0, 2)) { x.click(); await espera(20); mal(x.classList.contains('dim'), 'la mala no se tapa'); }
        mal(si.every((x) => x.classList.contains('hint')), 'no ayuda al segundo fallo'); tonos('con la pista');
        for (const x of si) { mal(g.isConnected, 'acaba antes de tiempo'); x.click(); await espera(25); mal(x.classList.contains('correct'), 'no se marca'); tonos('al acertar'); }
        await hasta(() => !g.isConnected, 'siguiente ' + i);
      }
    },
    async album() {
      cabe('el álbum'); tonos('el álbum'); mal(qq('.color-item').length === 15, 'no están los quince');
      for (const c of C.COLORES) {
        qq('.color-item').find((x) => x.getAttribute('aria-label') === c.name).click(); await espera(25);
        const m = q('.modal-card').getBoundingClientRect(); mal(m.left >= 0 && m.top >= 0 && m.right <= innerWidth && m.bottom <= innerHeight, 'la ventana de ' + c.name + ' no cabe');
        mal(ultimo(/./) === c.name && qq('.color-cosa .dib').length === 3 && qq('.color-cosa .dib').every((d) => d.dataset.color === c.id), 'ventana de ' + c.name);
        qq('.color-cosa')[1].click(); await espera(15); mal(ultimo(/./).includes(c.f || c.name) || ultimo(/./).includes(c.name), 'no nombra la cosa');
        qq('.modal .btn').at(-1).click(); mal(!q('.modal'), 'no se cierra');
      }
      // Píntalo desde el álbum, con cualquier paso elegido
      for (const c of ['gris', 'azul-claro', 'rojo']) { location.hash = '#/paint/' + c; await hasta(() => q('.bote[data-c="' + c + '"]') && q('.prompt').textContent.includes(' de ' + C.POR_ID[c].name), 'pintar de ' + c); cabe('pintar de ' + c); }
    },
    async inicio() {
      const l = qq('.game-card'); mal(l.length === 7, l.length + ' tarjetas'); cabe('el inicio');
      for (const n of l) { const r = n.getBoundingClientRect(); mal(r.height >= 48 && r.bottom <= innerHeight + 1, 'tarjeta de ' + Math.round(r.height));
        for (const x of n.querySelectorAll('.game-icon, .game-title')) { const y = x.getBoundingClientRect(); mal(y.top >= r.top - 1 && y.bottom <= r.bottom + 1, 'cortado: ' + n.textContent); } }
    },
    async free() {
      cabe('la lámina'); const zonas = () => qq('.lamina-libre .z'), lam = qq('.laminas .pintura'); mal(lam.length === 4 && qq('.paleta .pintura').length === 12, 'faltan láminas o colores');
      const r = q('.lamina-libre').getBoundingClientRect(), l = q('.libre-lado').getBoundingClientRect(); mal(l.right <= innerWidth + 1 && l.bottom <= innerHeight + 1 && (r.right <= l.left + 1 || r.bottom <= l.top + 1), 'se pisan');
      for (const b of qq('.pintura')) { const x = b.getBoundingClientRect(); mal(x.width >= 48 && x.height >= 48, 'botón pequeño ' + Math.round(x.width)); }
      for (const [k, n] of lam.entries()) {
        n.click(); await espera(20); const zs = zonas(); mal(zs.length > 9, 'pocas zonas');
        for (const [i, z] of zs.entries()) { const p = qq('.paleta .pintura')[(i + k) % 11]; p.click(); z.dispatchEvent(new MouseEvent('click', { bubbles: true })); mal(z.dataset.color === p.dataset.c, 'no se pinta'); }
        // Cada zona se puede tocar en algún sitio con sitio para el dedo
        const s = q('.lamina-libre').getBoundingClientRect(), vistas = new Map();
        for (let x = 2; x < s.width; x += 4) for (let y = 2; y < s.height; y += 4) { const e = document.elementFromPoint(s.left + x, s.top + y); if (e) vistas.set(e, (vistas.get(e) || 0) + 1); }
        for (const z of zs) mal((vistas.get(z) || 0) * 16 > (innerWidth < 800 ? 100 : 500), 'cuesta tocar ' + z.dataset.z + ' ' + (vistas.get(z) || 0) * 16);
      }
      const z = zonas()[0]; q('[data-c="goma"]').click(); z.dispatchEvent(new MouseEvent('click', { bubbles: true })); mal(!z.dataset.color, 'la goma no borra');
      lam[0].click(); await espera(20); mal(zonas().every((x) => x.dataset.color), 'se pierde lo pintado');
    },
    async mix() {
      const D = await import(new URL('datos/colores.js', location.href).href);
      for (let i = 0; i < 6; i++) {
        const e = await hasta(() => { const x = q('.escenario'); return x && x !== window.__viejo && x; }, 'pregunta ' + i); window.__viejo = e;
        await espera(50); cabe('la pregunta'); tonos('la pregunta');
        const f = q('.prompt').textContent, bote = (c) => q('.bote[data-c="' + c + '"]'), hay = qq('.bote').map((x) => x.dataset.c);
        const m = D.MEZCLAS.find((x) => [C.losDos(x.a, x.b) + ', ¿qué color sale?', 'Junta ' + C.POR_ID[x.a].name + ' y ' + C.POR_ID[x.b].name, 'Vamos a hacer ' + C.POR_ID[x.sale].name + '. ¿Qué dos juntamos?'].includes(f));
        if (!m) throw new Error('frase rara: ' + f);
        mal(!!q('.bote.hint') === (nivel === 1), 'pista al empezar');
        if (nivel === 2 || nivel === 3) {
          tarro(m.a, m.b);
          for (const x of hay.filter((y) => y !== m.sale)) { bote(x).click(); await espera(20); mal(bote(x).classList.contains('dim'), 'la mala no se tapa'); await hasta(() => window.__dicho.at(-1) === f, 'repite'); await espera(30); }
          mal(bote(m.sale).classList.contains('hint'), 'no ayuda'); tonos('con la pista'); bote(m.sale).click();
        } else {
          tarro('', '');
          if (nivel === 4) for (let k = 0; k < 2; k++) { const x = hay.find((y) => y !== m.a && y !== m.b); bote(x).click(); await espera(20); tarro(x, ''); bote(m.a).click(); await espera(20); tarro(x, m.a);
            await hasta(() => !q('.tarro .capa[data-color]'), 'se vacía'); await espera(40); }
          if (nivel === 4) mal(bote(m.a).classList.contains('hint') && bote(m.b).classList.contains('hint'), 'no ayuda al segundo fallo');
          bote(m.b).click(); await espera(20); tarro(m.b, ''); bote(m.b).click(); await espera(20); tarro('', ''); // quitarlo
          bote(m.b).click(); await espera(20); bote(m.a).click(); await espera(20); tarro(m.b, m.a);
        }
        await hasta(() => q('.tarro.mezclado'), 'se mezcla'); tarro(m.sale, m.sale); tonos('mezclado');
        await hasta(() => ultimo(/ hacen /)?.endsWith(C.hacen(m)), 'dice lo que hacen');
        await hasta(() => !e.isConnected, 'siguiente ' + i);
      }
    },
  };`;

const edge = await abrirEdge();
let mal = 0, partidas = 0;
const T = { ap: [1280, 800], ve: [800, 1280], mi: [375, 667], ho: [740, 360] };
const abrir = (t, datos, ruta) => edge.pagina({ ancho: T[t][0], alto: T[t][1], almacen: { 'mi-mundo:v1': { nombre: 'Lucía' }, 'mis-colores:v1': { calm: true, ...datos } } })
  .then(async (p) => { await p.ir(`mis-colores/?captura#/${ruta}`, 200); return p; });

if (toca('datos') || filtro?.includes('frases')) {
  const p = await abrir('ap', {}, '');
  const r = await p.ev(DATOS);
  r.f.forEach((x) => { mal++; console.log('✗ datos:', x); });
  console.log(`datos: ${r.n} preguntas y ${r.frases.length} frases, ${r.f.length} fallos`);
  if (filtro?.includes('frases')) console.log(r.frases.join('\n'));
  await p.cerrar();
}
async function jugar(juego, level, grupo, t, datos = {}) {
  const nombre = `${juego}-${grupo}-${level}-${t}${datos.facil ? '-facil' : ''}`;
  const solo = ['inicio', 'album', 'free'].includes(juego); // sin ronda ni estrellas
  const p = await abrir(t, { level, grupo, ...datos }, juego === 'inicio' ? '' : juego);
  if (dir) await writeFile(join(dir, `${nombre}.png`), await p.foto());
  const r = await p.ev(`${JUGADOR}
    try { await JUEGOS['${juego}'](); if (${solo}) return [...new Set(fallos)]; await hasta(fin, 'fin de ronda'); await espera(100); cabe('el final'); tonos('el final'); } catch (e) { fallos.push(e.message); }
    if (!Object.keys(JSON.parse(localStorage.getItem('mis-colores:v1')).stars || {}).length) fallos.push('sin estrellas');
    return [...new Set(fallos)];`).catch((e) => [e.message]);
  partidas++;
  [...r, ...p.errores.filter((e) => !/404|Failed to load/.test(e))].forEach((x) => { mal++; console.log(`✗ ${nombre}: ${x}`); });
  await p.cerrar();
}
const tareas = [];
const tam = Object.keys(T);
for (const juego of ['paint', 'listen', 'choose', 'sort', 'find', 'mix']) if (toca(juego)) {
  let k = 0;
  for (let g = 1; g <= 5; g++) for (let level = 1; level <= 4; level++) tareas.push(() => jugar(juego, level, `p${g}`, tam[(k++ + g) % 4]));
  tareas.push(() => jugar(juego, 3, 'p4', 'mi', { facil: true, nombres: true }), () => jugar(juego, 4, 'p1', 'ap', { facil: true, nombres: true }));
}
for (const juego of ['inicio', 'album', 'free']) if (toca(juego)) tam.forEach((t, i) => tareas.push(() => jugar(juego, i + 1, ['p1', 'p5', 'p3', 'p2'][i], t, juego === 'album' ? { stars: { rojo: 12, azul: 1, gris: 3 } } : {})));
await Promise.all(Array.from({ length: Number(process.env.PAGINAS) || 8 }, async () => { while (tareas.length) await tareas.shift()(); }));
await edge.cerrar();
console.log(`${partidas} partidas, ${mal} fallos`);
process.exit(mal ? 1 : 0);
