// @ts-check
// Pintar libre: cuatro láminas para pintar como se quiera. Sin preguntas, sin estrellas y sin nada que esté mal.
// Se elige un color y se tocan las zonas. Lo pintado se queda mientras la app esté abierta.
import { el, speak, sfx, dibujo, COLORES, POR_ID } from '../comun.js';
import { LAMINAS } from '../datos/laminas.js';

/** Qué color tiene cada zona de cada lámina. @type {Record<string, Record<number, string>>} */
const pintado = {};
let cual = 0;
/** @type {string | null} */
let color = 'rojo'; // null es la goma

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { setRepeat }) {
  const decir = () => speak('Elige un color y toca el dibujo');
  const hoja = el('div.stage.lamina-libre');

  function abrir() {
    const l = LAMINAS[cual], suyo = (pintado[l.id] ||= {});
    hoja.innerHTML = `<svg viewBox="0 0 320 240" role="group" aria-label="${l.name}">${l.svg}</svg>`;
    [...hoja.querySelectorAll('.z')].forEach((n, i) => {
      const zona = /** @type {SVGElement} */ (n);
      const poner = () => { zona.style.fill = suyo[i] ? POR_ID[suyo[i]].tono : ''; zona.dataset.color = suyo[i] || ''; };
      poner();
      zona.addEventListener('click', () => { if (color) suyo[i] = color; else delete suyo[i]; sfx.pop(); poner(); });
    });
  }

  const colores = [...COLORES.filter((c) => c.paso <= 3).map((c) => c.id), null];
  const paleta = el('div.paleta', { role: 'group', 'aria-label': 'Colores' }, colores.map((c) => el('button.pintura', {
    type: 'button', dataset: { c: c || 'goma' }, 'aria-label': c ? POR_ID[c].name : 'Goma', 'aria-pressed': String(c === color),
    onclick: () => { color = c; marcar(); sfx.pop(); speak(c ? POR_ID[c].say : 'Goma'); },
  }, c ? dibujo('mancha', c) : el('span.goma', { 'aria-hidden': 'true' }, '🧽'))));
  const marcar = () => [...paleta.children].forEach((n, i) => n.setAttribute('aria-pressed', String(colores[i] === color)));

  const laminas = el('div.laminas', { role: 'group', 'aria-label': 'Dibujos' }, LAMINAS.map((l, i) => el('button.pintura', {
    type: 'button', 'aria-label': l.name, 'aria-pressed': String(i === cual),
    onclick: () => { cual = i; [...laminas.children].forEach((n, k) => n.setAttribute('aria-pressed', String(k === i))); abrir(); sfx.pop(); speak(l.name); },
  }, el('span.goma', { 'aria-hidden': 'true' }, l.icono))));

  view.replaceChildren(el('div.play', {}, el('div.layout.libre-layout', {}, el('div.stage-box', {}, hoja), el('div.libre-lado', {}, paleta, laminas))));
  abrir();
  setRepeat(decir);
  decir();
}
