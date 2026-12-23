// @ts-check
// Que todo quepa en la pantalla sin scroll: medidas y rejillas que se recalculan al girar.

/**
 * Observa el tamaño de un elemento y llama a fn(ancho, alto) al cambiar (rotar la tablet, etc.).
 * @param {HTMLElement} node
 * @param {(w: number, h: number) => void} fn
 */
export function onResize(node, fn) {
  let last = '';
  const run = () => {
    const w = node.clientWidth, h = node.clientHeight;
    const key = `${w}x${h}`;
    if (!w || !h || key === last) return;
    last = key;
    fn(w, h);
  };
  // El observador avisa ya con el diseño calculado; además medimos al momento
  // para que la primera pintura salga ya ajustada.
  const ro = new ResizeObserver(run);
  ro.observe(node);
  run();
  return () => ro.disconnect();
}

/**
 * Mejor rejilla para meter `count` casillas (alto = ancho × ratio) en w×h sin desbordar.
 * @param {number} count @param {number} w @param {number} h
 * @param {{ gap?: number, ratio?: number, max?: number, pareja?: boolean }} [opts]   pareja: a igual tamaño, sin huecos (4 en 2×2, no en 3 + 1)
 * @returns {{ cols: number, rows: number, size: number }}
 */
export function bestGrid(count, w, h, { gap = 12, ratio = 1, max = Infinity, pareja = false } = {}) {
  let best = { cols: 1, rows: count, size: 0 };
  // De más columnas a menos: si dos rejillas dan el mismo tamaño, gana la más ancha.
  for (let cols = count; cols >= 1; cols--) {
    const rows = Math.ceil(count / cols);
    const size = Math.min((w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows / ratio, max);
    if (size > best.size + 0.5 || (pareja && size > best.size - 0.5 && cols * rows < best.cols * best.rows)) best = { cols, rows, size };
  }
  best.size = Math.max(0, Math.floor(best.size));
  return best;
}

/**
 * Hace que una rejilla de `count` elementos ocupe todo su contenedor sin scroll.
 * Si las casillas quedarían más pequeñas que `min`, se permite desplazamiento vertical.
 * @param {import('./ronda.js').Ambito} scope
 * @param {HTMLElement} grid
 * @param {number} count
 * @param {{ container?: HTMLElement, gap?: number | ((w: number, h: number) => number), ratio?: number,
 *           min?: number, max?: number, pareja?: boolean, onFit?: (r: { cols: number, size: number, scroll: boolean, w: number, h: number }) => void }} [opts]
 */
export function fitGrid(scope, grid, count, { container = /** @type {HTMLElement} */ (grid.parentElement), gap = 12, ratio = 1, min = 0, max = Infinity, pareja, onFit } = {}) {
  const off = onResize(container, (w, h) => {
    const g = typeof gap === 'function' ? gap(w, h) : gap;
    let { cols, size } = bestGrid(count, w, h, { gap: g, ratio, max, pareja });
    const scroll = size < min;
    if (scroll) {
      cols = Math.max(1, Math.floor((w + g) / (min + g)));
      size = Math.min(max, Math.floor((w - g * (cols - 1)) / cols));
    }
    container.classList.toggle('scroll-y', scroll);
    grid.style.gap = `${g}px`;
    grid.style.gridTemplateColumns = `repeat(${cols}, ${size}px)`;
    grid.style.gridAutoRows = `${Math.floor(size * ratio)}px`;
    grid.style.setProperty('--cell', `${size}px`);
    onFit?.({ cols, size, scroll, w, h });
  });
  return scope.onDispose(off);
}
