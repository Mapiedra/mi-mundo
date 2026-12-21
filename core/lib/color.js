// @ts-check
// Colores de cifras y letras: una paleta de 10 tonos y sus versiones claras.

export const PALETA = ['#e76f51', '#e39a2d', '#c9a227', '#6fa83a', '#2a9d8f', '#3d85c6', '#7e6bd6', '#c45ea5', '#d6534f', '#8d6e63'];

/** Versión clarita de un color (para fondos). @param {string} hex «#rrggbb» @param {number} [k] cuánto blanco (0–1) */
export function soft(hex, k = 0.82) {
  const v = parseInt(hex.slice(1), 16);
  const mix = (/** @type {number} */ c) => Math.round(c + (255 - c) * k);
  const r = mix(v >> 16), g = mix((v >> 8) & 255), b = mix(v & 255);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Aplica --c y --c-soft a un nodo. @template {HTMLElement | SVGElement} T @param {T} node @param {string} color @returns {T} */
export function pintar(node, color) {
  node.style.setProperty('--c', color);
  node.style.setProperty('--c-soft', soft(color));
  return node;
}
