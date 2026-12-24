// @ts-check
// Arrastrar o tocar: la misma pieza sirve para llevarla con el dedo o, si cuesta, tocarla y luego tocar el sitio.

/** Menos que esto es un toque, no un arrastre. */
const UMBRAL = 8;

/**
 * @param {HTMLElement} pieza  un botón
 * @param {{ alMover?: () => void, alSoltar: (x: number, y: number) => boolean, alTocar: () => void }} o
 *   alSoltar recibe el centro de la pieza (en la pantalla) y dice si se queda ahí; si no, vuelve despacio a su sitio.
 */
export function arrastrable(pieza, { alMover, alSoltar, alTocar }) {
  /** @type {{ id: number, x: number, y: number, va: boolean } | null} */
  let g = null;
  let arrastrada = false;
  pieza.classList.add('arrastrable');
  const mover = (/** @type {number} */ x, /** @type {number} */ y) => { pieza.style.transform = x || y ? `translate(${x}px, ${y}px)` : ''; };

  pieza.addEventListener('pointerdown', (e) => {
    if (g || (e.pointerType === 'mouse' && e.button)) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, va: false };
    arrastrada = false;
    pieza.classList.remove('vuelve');
    try { pieza.setPointerCapture(e.pointerId); } catch { /* evento de prueba */ }
  });
  pieza.addEventListener('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.va && Math.hypot(dx, dy) < UMBRAL) return;
    if (!g.va) { g.va = true; pieza.classList.add('en-mano'); alMover?.(); }
    mover(dx, dy);
  });
  const fin = (/** @type {PointerEvent} */ e) => {
    if (!g || e.pointerId !== g.id) return;
    const { va } = g;
    g = null;
    if (!va) return;
    arrastrada = true;
    setTimeout(() => { arrastrada = false; }, 60); // el «click» que llega tras soltar no cuenta
    const r = pieza.getBoundingClientRect();
    pieza.classList.remove('en-mano');
    if (e.type === 'pointerup' && alSoltar(r.left + r.width / 2, r.top + r.height / 2)) return mover(0, 0);
    pieza.classList.add('vuelve');
    mover(0, 0);
  };
  pieza.addEventListener('pointerup', fin);
  pieza.addEventListener('pointercancel', fin);
  pieza.addEventListener('click', () => { if (!arrastrada) alTocar(); });
}
