// Componente de trazado: dibuja la silueta de un número y sigue el dedo por su carril.
// SVG propio con viewBox (escala solo), Pointer Events para dedo y ratón. Sin librerías.
//
// Nunca se «pierde»: si el dedo se sale no pasa nada, lo pintado se queda y se puede
// seguir desde donde se dejó. Tras 2 intentos sin avanzar llegan la pista y la demostración.
import { GLYPHS, layoutNumber, numberWidth, BOX_H } from '../datos/cifras.js';
import { svg } from '../comun.js';
import { sfx } from '../../core/lib/sonidos.js';
import { digitColor } from '../datos/numeros.js';

const STEP = 1;          // un punto de muestra por unidad de longitud
const LOOK = 26;         // cuánto puede adelantarse el dedo (unidades): impide «cortar camino»
const END_SNAP = 0.06;   // si falta menos de esto, el trazo se completa solo
const MIN_TOL_PX = 28;   // tolerancia mínima en píxeles de pantalla (dedos pequeños, móviles)
export const TOLERANCE = { wide: 24, normal: 18, tight: 13 };
const LANE = 26;         // grosor del carril (silueta)
const PAD = 18;

// ---------- Muestreo de los trazos (una vez por cifra) ----------
const cache = new Map();
function samplesFor(d) {
  if (cache.has(d)) return cache.get(d);
  const host = svg('svg', { width: 0, height: 0, style: 'position:absolute;left:-9999px;top:0;visibility:hidden' });
  document.body.append(host);
  const out = GLYPHS[d].strokes.map((pathD) => {
    const p = svg('path', { d: pathD });
    host.append(p);
    const L = p.getTotalLength();
    const n = Math.max(2, Math.round(L / STEP));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const q = p.getPointAtLength((i / n) * L);
      pts.push([q.x, q.y]);
    }
    return { d: pathD, L, pts };
  });
  host.remove();
  cache.set(d, out);
  return out;
}

/** Lista de trazos de un número, en orden, con sus puntos ya desplazados. */
export function strokesOf(n) {
  const list = [];
  for (const [k, { d, dx }] of layoutNumber(n).entries()) {
    samplesFor(d).forEach((s, si) => list.push({
      k, d, dx, si, count: GLYPHS[d].strokes.length, path: s.d, L: s.L,
      pts: s.pts.map(([x, y]) => [x + dx, y]),
    }));
  }
  return list;
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function arrowsAlong(pts, { from = 0, to = pts.length - 1, every = 24, start = 14 } = {}) {
  const g = svg('g', { class: 't-arrows' });
  for (let i = from + start; i < to - 6; i += every) {
    const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    g.append(svg('path', { d: 'M-3.5,-4 L2.5,0 L-3.5,4', transform: `translate(${pts[i][0]},${pts[i][1]}) rotate(${ang})` }));
  }
  return g;
}

/**
 * Crea el trazador.
 * opts: { n, tolerance (unidades), guides: 'all' | 'start' | 'none', scope,
 *         onStroke(i, total), onDone(), onMiss(count), onHint(tip), onProgress(frac) }
 */
export function createTracer({ n, tolerance = TOLERANCE.wide, guides = 'all', scope, onStroke, onDone, onMiss, onHint, onProgress }) {
  const strokes = strokesOf(n);
  const W = numberWidth(n);
  const color = digitColor(n);
  const digits = layoutNumber(n);

  const root = svg('svg', {
    class: 'tracer', viewBox: `${-PAD} ${-PAD + 4} ${W + PAD * 2} ${BOX_H + PAD * 2 - 8}`,
    role: 'img', 'aria-label': `Número ${n} para repasar con el dedo`,
    style: `--c:${color}`,
  });

  // Capa 1: silueta (borde + interior), agrupada por cifra para atenuar las que no tocan.
  const laneGroups = digits.map((_, k) => svg('g', { class: 't-digit', 'data-k': k }));
  strokes.forEach((s) => laneGroups[s.k].append(svg('path', { class: 't-edge', d: s.path, transform: `translate(${s.dx},0)` })));
  strokes.forEach((s) => laneGroups[s.k].append(svg('path', { class: 't-lane', d: s.path, transform: `translate(${s.dx},0)` })));
  const lanes = svg('g', { class: 't-lanes' }, laneGroups);

  // Capa 2: relleno de progreso (uno por trazo).
  const fills = strokes.map((s) => svg('path', {
    class: 't-fill', d: s.path, transform: `translate(${s.dx},0)`, pathLength: 1000,
    'stroke-dasharray': '1000 1100', 'stroke-dashoffset': 1000, visibility: 'hidden',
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

  root.append(lanes, fillG, guideG, inkG, endFlag, startG, demoTrail, demoDot);

  // ---------- Estado ----------
  let cur = 0;        // trazo actual
  let p = 0;          // índice de muestra alcanzado en el trazo actual
  let done = false;
  let misses = 0;
  let pointer = null; // id del único puntero que cuenta
  let ink = null, inkPts = [];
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

  function toLocal(e) {
    const m = root.getScreenCTM();
    if (!m) return [0, 0];
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [pt.x, pt.y];
  }

  function setFill(i, frac) {
    const f = fills[i];
    f.setAttribute('visibility', frac > 0 ? 'visible' : 'hidden');
    f.setAttribute('stroke-dashoffset', String(1000 * (1 - frac)));
  }

  function totalFrac() {
    const tot = strokes.reduce((a, s) => a + s.pts.length, 0);
    let got = 0;
    for (let i = 0; i < cur; i++) got += strokes[i].pts.length;
    if (!done && S()) got += p;
    return done ? 1 : got / tot;
  }

  function renderGuide() {
    guideG.replaceChildren();
    if (done) { startG.setAttribute('visibility', 'hidden'); endFlag.setAttribute('visibility', 'hidden'); return; }
    const s = S();
    laneGroups.forEach((g, k) => g.classList.toggle('dim', k !== s.k));
    if (guides === 'all') {
      guideG.append(svg('path', { class: 't-center', d: s.path, transform: `translate(${s.dx},0)` }));
      guideG.append(arrowsAlong(s.pts, { from: p }));
    } else if (guides === 'start') {
      guideG.append(arrowsAlong(s.pts, { from: p, to: Math.min(s.pts.length - 1, p + 60), every: 20, start: 12 }));
    }
    const at = s.pts[p];
    startG.setAttribute('visibility', 'visible');
    startG.setAttribute('transform', `translate(${at[0]},${at[1]})`);
    startNum.textContent = s.count > 1 && p === 0 ? String(s.si + 1) : '';
    const end = s.pts[s.pts.length - 1];
    // Sin banderita en trazos que se cierran (0, 8): taparía el punto de inicio.
    const closed = dist(end, s.pts[0]) < 20;
    endFlag.setAttribute('visibility', guides === 'none' || closed ? 'hidden' : 'visible');
    endFlag.setAttribute('x', end[0] + 2);
    endFlag.setAttribute('y', end[1] + 1);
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

  function advanceTo(pt) {
    const s = S();
    const tol = tolUnits();
    const last = s.pts.length - 1;
    // El progreso sigue a la proyección del dedo sobre el trazo (el punto más cercano
    // dentro de la ventana), así no se adelanta solo aunque el dedo se quede quieto.
    let best = -1, bestD = tol;
    for (let i = p; i <= Math.min(last, p + LOOK); i++) {
      const dd = dist(s.pts[i], pt);
      if (dd <= bestD) { bestD = dd; best = i; }
    }
    if (best > p) {
      p = best;
      setFill(cur, p / last);
      const frac = totalFrac();
      if (frac - lastTick > 0.15) { lastTick = frac; sfx.tick(frac); }
      if (frac !== lastFrac) { lastFrac = frac; onProgress?.(frac); }
      if (p >= last * (1 - END_SNAP)) completeStroke();
      else renderGuide();
      return true;
    }
    return best === p;
  }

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
    while (inkG.childNodes.length > 4) inkG.firstChild.remove();
  }

  function addInk(pt) {
    inkPts.push(pt);
    if (inkPts.length > 600) inkPts.shift();
    ink.setAttribute('d', `M${inkPts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' L')}`);
  }

  function miss() {
    misses++;
    onMiss?.(misses);
    if (misses >= 2) {
      misses = 0;
      hint();
    }
  }

  function hint() {
    onHint?.(GLYPHS[S().d].tip);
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
    for (let i = p; !ok && i <= Math.min(s.pts.length - 1, p + LOOK); i++) ok = dist(s.pts[i], pt) < tol;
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
      ink.classList.toggle('off', !done && !nearTrack(pt));
    }
  });

  const end = (e) => {
    if (e.pointerId !== pointer) return;
    pointer = null;
    needLift = false;
    ink?.classList.add('fade');
    if (done) return;
    const progressed = gestureStart && (cur !== gestureStart.cur || p > gestureStart.p + 3);
    if (progressed) misses = 0; else miss();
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

  function demo() {
    if (done) return Promise.resolve();
    stopDemo();
    const s = S();
    const from = p, last = s.pts.length - 1;
    const len = last - from;
    if (len <= 0) return Promise.resolve();
    demoTrail.setAttribute('d', s.path);
    demoTrail.setAttribute('transform', `translate(${s.dx},0)`);
    demoDot.setAttribute('visibility', 'visible');
    const dur = Math.max(900, len * 11); // ms
    const t0 = performance.now();
    return new Promise((resolve) => {
      const frame = (now) => {
        if (scope && !scope.alive) return resolve();
        const t = Math.min(1, (now - t0) / dur);
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        const i = Math.round(from + e * len);
        const q = s.pts[i];
        demoDot.setAttribute('cx', q[0]);
        demoDot.setAttribute('cy', q[1]);
        const a = (from / last) * 1000, b = (i / last) * 1000;
        demoTrail.setAttribute('stroke-dasharray', `0 ${a} ${b - a} 1100`);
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
    tip: () => GLYPHS[(S() || strokes[0]).d].tip,
  };
  root.__tracer = api; // para las pruebas automáticas
  return api;
}

/** Vista de laboratorio (?lab): las 10 cifras con orden, sentido e inicio de cada trazo. */
export function labView() {
  const wrap = document.createElement('div');
  wrap.className = 'lab';
  for (let d = 0; d <= 9; d++) {
    const strokes = strokesOf(d);
    const root = svg('svg', { class: 'tracer lab-glyph', viewBox: `${-PAD} ${-PAD + 4} ${100 + PAD * 2} ${BOX_H + PAD * 2 - 8}`, style: `--c:${digitColor(d)}` });
    strokes.forEach((s) => root.append(svg('path', { class: 't-edge', d: s.path })));
    strokes.forEach((s) => root.append(svg('path', { class: 't-lane', d: s.path })));
    strokes.forEach((s) => {
      root.append(svg('path', { class: 't-center', d: s.path }));
      root.append(arrowsAlong(s.pts));
      const [x, y] = s.pts[0];
      root.append(svg('circle', { cx: x, cy: y, r: 8, class: 't-dot' }));
      root.append(svg('text', { x, y, class: 't-dot-num', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(s.si + 1)));
    });
    const cell = document.createElement('figure');
    cell.append(root, Object.assign(document.createElement('figcaption'), { textContent: GLYPHS[d].tip }));
    wrap.append(cell);
  }
  return wrap;
}

export { LANE };
