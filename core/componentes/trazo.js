// @ts-check
// Componente de trazado: dibuja la silueta de una figura (un número, una letra…) y sigue el
// dedo por su carril. SVG propio con viewBox (escala solo), Pointer Events para dedo y ratón.
// Sin librerías. No sabe de números ni de letras: cada app le da sus dibujos.
//
// Nunca se «pierde»: si el dedo se sale no pasa nada, lo pintado se queda y se puede
// seguir desde donde se dejó. Tras 2 intentos sin avanzar llegan la pista y la demostración.
import { svg } from '../lib/dom.js';
import { sfx } from '../lib/sonidos.js';

/**
 * Un dibujo hecho de trazos, en ORDEN de escritura y cada uno en el SENTIDO en que se escribe.
 * Un trazo sin longitud («M50,20 h.01») es un punto: se hace con un toque.
 * @typedef {Object} Glifo
 * @property {string[]} strokes   caminos SVG
 * @property {string} tip         pista que dice la voz si hace falta ayuda
 */

/**
 * Lo que se traza: uno o varios glifos colocados en una caja.
 * @typedef {Object} Figura
 * @property {{ glifo: Glifo, dx: number, color?: string }[]} partes   color: el de esa parte, si no es el de la figura
 * @property {number} ancho
 * @property {number} alto
 * @property {number} [y0]        borde de arriba de la caja (por defecto 0)
 * @property {string} color
 * @property {string} etiqueta    texto accesible («Número 7», «Letra A»)
 * @property {number} [grosor]    grosor de la silueta (1 por defecto; menos en dibujos apretados)
 * @property {number[]} [pauta]   alturas de las líneas de pauta (detrás del dibujo); la última, la de base
 */

/**
 * @typedef {Object} Trazo
 * @property {number} k         a qué parte de la figura pertenece
 * @property {Glifo} glifo
 * @property {number} dx
 * @property {string} [color]
 * @property {number} si        posición dentro del glifo
 * @property {number} count     trazos del glifo
 * @property {string} path
 * @property {number} L
 * @property {number[][]} pts
 * @property {number[]} giros   muestras donde el trazo da la vuelta sobre sí mismo (n, m, b…)
 * @property {boolean} punto
 */

const STEP = 1;          // un punto de muestra por unidad de longitud
const LOOK = 26;         // cuánto puede adelantarse el dedo (unidades): impide «cortar camino»
const END_SNAP = 0.06;   // si falta menos de esto, el trazo se completa solo
const MIN_SNAP = 6;      // …o menos de esto en unidades: en rayas cortas (el sombrero del 5) no hay que clavar el final
const GIRO_SNAP = 12;    // hay que acercarse así de cerca a una vuelta para poder seguir tras ella
const MIN_TOL_PX = 28;   // tolerancia mínima en píxeles de pantalla (dedos pequeños, móviles)
/** @type {Record<string, number>} */
export const TOLERANCE = { wide: 24, normal: 18, tight: 13 };
const PAD = 18;

/** @param {number[]} a @param {number[]} b */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---------- Muestreo de los trazos (una vez por trazo) ----------
/** @typedef {{ d: string, L: number, pts: number[][], giros: number[], punto: boolean }} Muestra */
/** @type {Map<string, Muestra>} */
const cache = new Map();
/** @param {string[]} caminos @returns {Muestra[]} */
function samplesFor(caminos) {
  const faltan = caminos.filter((d) => !cache.has(d));
  if (faltan.length) {
    const host = svg('svg', { width: 0, height: 0, style: 'position:absolute;left:-9999px;top:0;visibility:hidden' });
    document.body.append(host);
    for (const d of faltan) {
      const p = /** @type {SVGPathElement} */ (svg('path', { d }));
      host.append(p);
      const L = p.getTotalLength();
      const punto = L < 1;
      const n = punto ? 0 : Math.max(2, Math.round(L / STEP));
      /** @type {number[][]} */
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const q = p.getPointAtLength(n ? (i / n) * L : 0);
        pts.push([q.x, q.y]);
      }
      cache.set(d, { d, L, pts, giros: girosDe(pts), punto });
    }
    host.remove();
  }
  return caminos.map((d) => /** @type {Muestra} */ (cache.get(d)));
}

/** Puntos donde el trazo da la vuelta y repasa la misma línea (el palo de la n; no el pico del 3). @param {number[][]} pts */
function girosDe(pts) {
  const out = [];
  let mejor = -1, mejorCos = 1;
  for (let i = 3; i < pts.length - 3; i++) {
    const a = pts[i - 3], b = pts[i], c = pts[i + 3];
    const cos = ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / ((dist(a, b) * dist(b, c)) || 1);
    if (cos < -0.906) { if (cos < mejorCos) { mejorCos = cos; mejor = i; } }
    else if (mejor >= 0 && i - mejor > 3) { out.push(mejor); mejor = -1; mejorCos = 1; }
  }
  if (mejor >= 0) out.push(mejor);
  return out.filter((i) => i >= 16 && i + 16 < pts.length && dist(pts[i - 16], pts[i + 16]) < 3);
}

/** Lista de trazos de una figura, en orden, con sus puntos ya desplazados. @param {Figura} figura @returns {Trazo[]} */
export function strokesOf(figura) {
  return figura.partes.flatMap(({ glifo, dx, color }, k) => samplesFor(glifo.strokes).map((s, si) => ({
    k, glifo, dx, color, si, count: glifo.strokes.length, path: s.d, L: s.L, giros: s.giros, punto: s.punto,
    pts: s.pts.map(([x, y]) => [x + dx, y]),
  })));
}

/** @param {Figura} f */
const cajaDe = (f) => `${-PAD} ${(f.y0 || 0) - PAD + 4} ${f.ancho + PAD * 2} ${f.alto + PAD * 2 - 8}`;

/** @param {Figura} f */
const estiloDe = (f) => `--c:${f.color}${f.grosor ? `;--g:${f.grosor}` : ''}`;

/** Flechas a lo largo de un trazo. @param {number[][]} pts @param {{ from?: number, to?: number, every?: number, start?: number, lado?: number }} [o] */
function arrowsAlong(pts, { from = 0, to = pts.length - 1, every = 24, start = 14, lado = 0 } = {}) {
  const g = svg('g', { class: 't-arrows' });
  for (let i = from + start; i < to - 6; i += every) {
    const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
    const rad = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const x = pts[i][0] - Math.sin(rad) * lado, y = pts[i][1] + Math.cos(rad) * lado;
    g.append(svg('path', { d: 'M-3.5,-4 L2.5,0 L-3.5,4', transform: `translate(${x},${y}) rotate(${(rad * 180) / Math.PI})` }));
  }
  return g;
}

/** Líneas de pauta, detrás del dibujo. @param {Figura} f */
const pautaDe = (f) => (f.pauta || []).map((y, i, l) => svg('path', {
  class: i === l.length - 1 ? 't-pauta base' : 't-pauta', d: `M${-PAD + 2},${y} H${f.ancho + PAD - 2}`,
}));

/**
 * La figura dibujada con sus trazos, sin nada que tocar (para botones, vagones, cartas…).
 * @param {Figura} f @param {string} [cls]
 */
export function dibujo(f, cls = 'glifo') {
  return svg('svg', { class: cls, viewBox: `0 ${f.y0 || 0} ${f.ancho} ${f.alto}`, role: 'img', 'aria-label': f.etiqueta, style: `--c:${f.color};--alto:${f.alto}${f.grosor && f.grosor !== 1 ? `;--grosor:${Math.round(17 * f.grosor)}` : ''}` },
    f.partes.flatMap(({ glifo, dx }) => glifo.strokes.map((d) => svg('path', { d, transform: dx ? `translate(${dx},0)` : null }))));
}

/**
 * Crea el trazador.
 * guides: 'all' (línea de puntos y flechas) · 'start' (flechas al principio) · 'none' ·
 *         'memoria' (sin silueta, solo la pauta y el punto de inicio; si hace falta, aparece la de esa letra)
 * @param {{ figura: Figura, tolerance?: number, guides?: 'all'|'start'|'none'|'memoria', scope?: import('../lib/ronda.js').Ambito,
 *           onStroke?: (i: number, total: number) => void, onDone?: () => void, onMiss?: (n: number) => void,
 *           onHint?: (tip: string) => void, onProgress?: (frac: number) => void }} o
 */
export function createTracer({ figura, tolerance = TOLERANCE.wide, guides = 'all', scope, onStroke, onDone, onMiss, onHint, onProgress }) {
  const strokes = strokesOf(figura);
  const root = /** @type {SVGSVGElement} */ (svg('svg', {
    class: guides === 'memoria' ? 'tracer memoria' : 'tracer', viewBox: cajaDe(figura),
    role: 'img', 'aria-label': `${figura.etiqueta} para repasar con el dedo`,
    style: estiloDe(figura),
  }));
  const mover = (/** @type {Trazo} */ s) => `translate(${s.dx},0)`;

  // Capa 1: silueta (borde + interior), agrupada por parte para atenuar las que no tocan.
  const laneGroups = figura.partes.map((_, k) => svg('g', { class: 't-digit', 'data-k': k }));
  strokes.forEach((s) => laneGroups[s.k].append(svg('path', { class: 't-edge', d: s.path, transform: mover(s) })));
  strokes.forEach((s) => laneGroups[s.k].append(svg('path', { class: 't-lane', d: s.path, transform: mover(s) })));
  const lanes = svg('g', { class: 't-lanes' }, laneGroups);

  // Capa 2: relleno de progreso (uno por trazo; los puntos se pintan enteros).
  const fills = strokes.map((s) => svg('path', {
    class: 't-fill', d: s.path, transform: mover(s), visibility: 'hidden', style: s.color ? `--c:${s.color}` : null,
    ...(s.punto ? {} : { pathLength: 1000, 'stroke-dasharray': '1000 1100', 'stroke-dashoffset': 1000 }),
  }));
  const fillG = svg('g', { class: 't-fills' }, fills);

  // Capa 3: guía del trazo actual (línea de puntos y flechas).
  const guideG = svg('g', { class: 't-guide' });
  // Capa 4: tinta del dedo.
  const inkG = svg('g', { class: 't-inks' });
  // Capa 5: punto de inicio y meta.
  const startG = svg('g', { class: 't-start' });
  const startDot = svg('circle', { r: 9, class: 't-dot' });
  const startNum = svg('text', { class: 't-dot-num', 'text-anchor': 'middle', 'dominant-baseline': 'central' });
  const startPulse = svg('circle', { r: 9, class: 't-pulse' });
  startG.append(startPulse, startDot, startNum);
  const endFlag = svg('text', { class: 't-flag', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, '🏁');
  // Capa 6: demostración.
  const demoTrail = svg('path', { class: 't-demo-trail', pathLength: 1000, 'stroke-dasharray': '0 1100' });
  const demoDot = svg('circle', { r: 7, class: 't-demo', visibility: 'hidden' });

  root.append(...pautaDe(figura), lanes, fillG, guideG, inkG, endFlag, startG, demoTrail, demoDot);

  // ---------- Estado ----------
  let cur = 0;        // trazo actual
  let p = 0;          // índice de muestra alcanzado en el trazo actual
  let done = false;
  let misses = 0;
  /** @type {number | null} */
  let pointer = null; // id del único puntero que cuenta
  /** @type {SVGElement | null} */
  let ink = null;
  /** @type {number[][]} */
  let inkPts = [];
  /** @type {{ cur: number, p: number } | null} */
  let gestureStart = null;
  let needLift = false; // al terminar un trazo hay que levantar el dedo para empezar el siguiente
  let lastTick = 0;
  let demoRaf = 0;
  let lastFrac = 0;

  const S = () => strokes[cur];

  function tolUnits() {
    const m = root.getScreenCTM();
    const scale = m ? Math.hypot(m.a, m.b) : 1;
    return Math.max(tolerance, MIN_TOL_PX / (scale || 1));
  }

  /** @param {PointerEvent} e */
  function toLocal(e) {
    const m = root.getScreenCTM();
    if (!m) return [0, 0];
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [pt.x, pt.y];
  }

  /** @param {number} i @param {number} frac */
  function setFill(i, frac) {
    const f = fills[i];
    f.setAttribute('visibility', frac > 0 ? 'visible' : 'hidden');
    if (!strokes[i].punto) f.setAttribute('stroke-dashoffset', String(1000 * (1 - frac)));
  }

  function totalFrac() {
    const tot = strokes.reduce((a, s) => a + s.pts.length, 0);
    let got = 0;
    for (let i = 0; i < cur; i++) got += strokes[i].pts.length;
    if (!done && S()) got += p;
    return done ? 1 : got / tot;
  }

  /** Hasta dónde se puede mirar: no más allá de una vuelta a la que aún no se ha llegado. */
  function ventana() {
    const s = S();
    const g = s.giros.find((x) => x > p);
    const fin = Math.min(s.pts.length - 1, p + LOOK);
    return g !== undefined && g - p > GIRO_SNAP ? Math.min(fin, g) : fin;
  }

  function renderGuide() {
    guideG.replaceChildren();
    if (done) { startG.setAttribute('visibility', 'hidden'); endFlag.setAttribute('visibility', 'hidden'); return; }
    const s = S();
    laneGroups.forEach((g, k) => g.classList.toggle('dim', k !== s.k));
    const last = s.pts.length - 1;
    // Si el trazo vuelve sobre sí mismo, solo las flechas hasta la vuelta (después, las de vuelta).
    const tope = s.giros.find((g) => g > p + 6) ?? last;
    if (guides === 'all') {
      guideG.append(svg('path', { class: 't-center', d: s.path, transform: mover(s) }));
      guideG.append(arrowsAlong(s.pts, { from: p, to: tope }));
    } else if (guides === 'start') {
      guideG.append(arrowsAlong(s.pts, { from: p, to: Math.min(tope, p + 60), every: 20, start: 12 }));
    }
    const at = s.pts[p];
    startG.setAttribute('visibility', 'visible');
    startG.setAttribute('transform', `translate(${at[0]},${at[1]})`);
    startNum.textContent = s.count > 1 && p === 0 ? String(s.si + 1) : '';
    const end = s.pts[last];
    // Sin banderita en trazos que se cierran (0, 8): taparía el punto de inicio.
    const closed = dist(end, s.pts[0]) < 20;
    endFlag.setAttribute('visibility', guides === 'none' || guides === 'memoria' || closed ? 'hidden' : 'visible');
    endFlag.setAttribute('x', String(end[0] + 2));
    endFlag.setAttribute('y', String(end[1] + 1));
  }

  function bounceStart() {
    startG.classList.remove('bump');
    void startG.getBoundingClientRect();
    startG.classList.add('bump');
  }

  function completeStroke() {
    setFill(cur, 1);
    sfx.pop();
    cur++;
    p = 0;
    lastTick = 0;
    if (pointer !== null) needLift = true;
    if (cur >= strokes.length) {
      done = true;
      root.classList.add('done');
      laneGroups.forEach((g) => g.classList.remove('dim'));
      renderGuide();
      onProgress?.(1);
      onDone?.();
      return;
    }
    renderGuide();
    onStroke?.(cur, strokes.length);
  }

  /** @param {number[]} pt */
  function advanceTo(pt) {
    const s = S();
    if (s.punto) { completeStroke(); return true; }
    const last = s.pts.length - 1;
    // El progreso sigue a la proyección del dedo sobre el trazo (el punto más cercano
    // dentro de la ventana), así no se adelanta solo aunque el dedo se quede quieto.
    let best = -1, bestD = tolUnits();
    for (let i = p, fin = ventana(); i <= fin; i++) {
      const dd = dist(s.pts[i], pt);
      if (dd <= bestD) { bestD = dd; best = i; }
    }
    if (best > p) {
      p = best;
      setFill(cur, p / last);
      const frac = totalFrac();
      if (frac - lastTick > 0.15) { lastTick = frac; sfx.tick(frac); }
      if (frac !== lastFrac) { lastFrac = frac; onProgress?.(frac); }
      if (last - p <= Math.max(last * END_SNAP, MIN_SNAP)) completeStroke();
      else renderGuide();
      return true;
    }
    return best === p;
  }

  /** @param {number[]} pt */
  function nearTrack(pt) {
    const s = S();
    const tol = tolUnits();
    for (let i = Math.max(0, p - LOOK); i <= Math.min(s.pts.length - 1, p + LOOK); i++) {
      if (dist(s.pts[i], pt) < tol * 1.8) return true;
    }
    return false;
  }

  function newInk() {
    inkPts = [];
    ink = svg('path', { class: 't-ink' });
    inkG.append(ink);
    while (inkG.childNodes.length > 4) inkG.firstChild?.remove();
  }

  /** @param {number[]} pt */
  function addInk(pt) {
    inkPts.push(pt);
    if (inkPts.length > 600) inkPts.shift();
    ink?.setAttribute('d', `M${inkPts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' L')}`);
  }

  /** De memoria: enseña la silueta de la letra que toca. */
  function descubrir() {
    if (guides === 'memoria' && !done) laneGroups[S().k].classList.add('vista');
  }

  function miss() {
    misses++;
    descubrir();
    onMiss?.(misses);
    if (misses >= 2) {
      misses = 0;
      hint();
    }
  }

  function hint() {
    onHint?.(S().glifo.tip);
    demo();
  }

  // ---------- Dedo ----------
  root.addEventListener('pointerdown', (e) => {
    if (done || pointer !== null) return; // un solo dedo: el resto (palma, otro dedo) se ignora
    if (e.button > 0) return;
    e.preventDefault();
    stopDemo();
    const pt = toLocal(e);
    const s = S();
    const tol = tolUnits();
    // Vale apoyar el dedo cerca de donde toca seguir (o un poquito más adelante).
    let ok = dist(s.pts[p], pt) < tol * 1.4;
    for (let i = p, fin = ventana(); !ok && i <= fin; i++) ok = dist(s.pts[i], pt) < tol;
    if (!ok) { bounceStart(); miss(); return; }
    pointer = e.pointerId;
    try { root.setPointerCapture(pointer); } catch { /* navegadores antiguos */ }
    gestureStart = { cur, p };
    newInk();
    addInk(pt);
    advanceTo(pt);
  });

  root.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointer) return;
    e.preventDefault();
    if (needLift) return;
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (events.length ? events : [e])) {
      if (done || needLift) break;
      const pt = toLocal(ev);
      addInk(pt);
      advanceTo(pt);
      ink?.classList.toggle('off', !done && !nearTrack(pt));
    }
  });

  const end = (/** @type {PointerEvent} */ e) => {
    if (e.pointerId !== pointer) return;
    pointer = null;
    needLift = false;
    ink?.classList.add('fade');
    if (done) return;
    const progressed = gestureStart && (cur !== gestureStart.cur || p > gestureStart.p + 3);
    if (progressed) {
      misses = 0;
      if (p > 0) descubrir(); // se dejó el trazo a medias: puede que no sepa seguir
    } else miss();
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);
  root.addEventListener('lostpointercapture', end);

  // ---------- Demostración: un punto recorre el trazo que toca ----------
  function stopDemo() {
    cancelAnimationFrame(demoRaf);
    demoRaf = 0;
    demoDot.setAttribute('visibility', 'hidden');
    demoTrail.setAttribute('stroke-dasharray', '0 1100');
  }

  /** @returns {Promise<void>} */
  function demo() {
    if (done) return Promise.resolve();
    stopDemo();
    descubrir();
    const s = S();
    const from = p, last = s.pts.length - 1;
    const len = last - from;
    if (len <= 0 && !s.punto) return Promise.resolve();
    if (!s.punto) {
      demoTrail.setAttribute('d', s.path);
      demoTrail.setAttribute('transform', mover(s));
    }
    demoDot.setAttribute('visibility', 'visible');
    const dur = Math.max(900, len * 11); // ms
    const t0 = performance.now();
    return new Promise((resolve) => {
      const frame = (/** @type {number} */ now) => {
        if (scope && !scope.alive) return resolve();
        const t = Math.min(1, (now - t0) / dur);
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        const i = Math.round(from + e * len);
        const q = s.pts[i];
        demoDot.setAttribute('cx', String(q[0]));
        demoDot.setAttribute('cy', String(q[1]));
        if (!s.punto) {
          const a = (from / last) * 1000, b = (i / last) * 1000;
          demoTrail.setAttribute('stroke-dasharray', `0 ${a} ${b - a} 1100`);
        }
        if (t < 1) demoRaf = requestAnimationFrame(frame);
        else {
          demoRaf = 0;
          setTimeout(() => { if (!demoRaf) stopDemo(); resolve(); }, 450);
        }
      };
      demoRaf = requestAnimationFrame(frame);
    });
  }

  renderGuide();
  scope?.onDispose(stopDemo);

  const api = {
    node: root,
    demo,
    hint,
    get done() { return done; },
    get state() { return { cur, p, total: strokes.length, frac: totalFrac() }; },
    strokes,
    tip: () => (S() || strokes[0]).glifo.tip,
  };
  /** @type {any} */ (root).__tracer = api; // para las pruebas automáticas
  return api;
}

/**
 * Laboratorio (#/lab): cada dibujo con el orden, el sentido y el inicio de cada trazo.
 * @param {{ figura: Figura, pie: string }[]} lista
 */
export function labView(lista) {
  const wrap = document.createElement('div');
  wrap.className = 'lab';
  for (const { figura, pie } of lista) {
    const strokes = strokesOf(figura);
    const root = svg('svg', { class: 'tracer lab-glyph', viewBox: cajaDe(figura), style: estiloDe(figura) }, pautaDe(figura));
    strokes.forEach((s) => root.append(svg('path', { class: 't-edge', d: s.path })));
    strokes.forEach((s) => root.append(svg('path', { class: 't-lane', d: s.path })));
    strokes.forEach((s) => {
      root.append(svg('path', { class: 't-center', d: s.path }));
      // Donde el trazo vuelve sobre sí mismo, las flechas de ida y de vuelta van a cada lado.
      const cortes = [0, ...s.giros, s.pts.length - 1];
      for (let i = 1; i < cortes.length; i++) root.append(arrowsAlong(s.pts, { from: cortes[i - 1], to: cortes[i], lado: s.giros.length ? 6 : 0 }));
    });
    // Los números, al final; si dos trazos empiezan en el mismo sitio, uno al lado del otro.
    strokes.forEach((s) => {
      const juntos = strokes.filter((o) => dist(o.pts[0], s.pts[0]) < 12);
      const x = s.pts[0][0] + (juntos.indexOf(s) - (juntos.length - 1) / 2) * 17, y = s.pts[0][1];
      root.append(svg('circle', { cx: x, cy: y, r: 8, class: 't-dot' }));
      root.append(svg('text', { x, y, class: 't-dot-num', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(s.si + 1)));
    });
    const cell = document.createElement('figure');
    cell.append(root, Object.assign(document.createElement('figcaption'), { textContent: pie }));
    wrap.append(cell);
  }
  return wrap;
}
