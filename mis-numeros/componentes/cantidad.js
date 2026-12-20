// Cantidades dibujadas con emojis.  Hasta 10: en filas de 5 (como un marco de diez).
// Más de 10: columnas de diez (decenas) en cajitas y las unidades sueltas al lado.
// Se ajusta sola a su contenedor (onResize) para no desbordar nunca.
import { el } from '../../core/lib/dom.js';
import { onResize } from '../../core/lib/ajuste.js';

/**
 * quantity(n, thing, scope, { onItem, onTen }) → { node, items, tens }
 * onItem(item, index) al tocar un emoji suelto; onTen(box, index) al tocar una decena.
 */
export function quantity(n, thing, scope, { onItem, onTen, cls = '' } = {}) {
  const items = [];
  const tens = [];
  const node = el(`div.qty${cls ? '.' + cls : ''}`, { role: 'img', 'aria-label': `${n} ${n === 1 ? thing.one : thing.many}` });
  const item = (i) => {
    const it = el('span.q-item', { 'aria-hidden': 'true' }, thing.e);
    if (onItem) it.addEventListener('click', (e) => { e.stopPropagation(); onItem(it, i); });
    items.push(it);
    return it;
  };

  let measure;
  if (n === 0) {
    node.classList.add('qty-small');
    node.append(el('div.q-empty', { 'aria-hidden': 'true' }));
    measure = (w, h) => Math.min(w * 0.5, h * 0.8, 160);
  } else if (n <= 10) {
    node.classList.add('qty-small');
    const rows = n > 5 ? [5, n - 5] : [n];
    rows.forEach((count, r) => node.append(el('div.q-row', {}, Array.from({ length: count }, (_, i) => item(r * 5 + i)))));
    const cols = Math.min(n, 5), R = rows.length;
    measure = (w, h) => Math.min(w / (cols + 0.18 * (cols - 1)), h / (R + 0.18 * (R - 1)), 150);
  } else {
    node.classList.add('qty-big');
    const T = Math.floor(n / 10), U = n % 10;
    for (let t = 0; t < T; t++) {
      const box = el('div.q-ten', {}, Array.from({ length: 10 }, (_, i) => item(t * 10 + i)));
      if (onTen) box.addEventListener('click', () => onTen(box, t));
      tens.push(box);
      node.append(box);
    }
    if (U) node.append(el('div.q-units', {}, Array.from({ length: U }, (_, i) => item(T * 10 + i))));
    const cols = T + (U ? 1 : 0);
    // Cada columna: ancho s + relleno s·0,24 + 4 px de borde; huecos de s·0,3.
    // Alto: 10·s + 9 huecos de s·0,06 + relleno s·0,24 + 4 px de borde.
    measure = (w, h) => Math.min((w - cols * 4 - 2) / (cols * 1.24 + (cols - 1) * 0.3), (h - 6) / 10.8, 64);
  }

  const off = onResize(node, (w, h) => node.style.setProperty('--s', `${Math.max(6, Math.floor(measure(w, h)))}px`));
  const dispose = scope ? scope.onDispose(off) : off;
  return { node, items, tens, dispose };
}
