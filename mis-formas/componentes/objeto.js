// @ts-check
// Una cosa dibujada sobre su forma. Lleva el contorno de la forma escondido: se ilumina al acertar (.con-luz).
import { svg } from '../../core/lib/dom.js';
import { POR_ID } from '../datos/formas.js';

/** @param {import('../datos/objetos.js').Objeto} o @param {{ luz?: boolean }} [op]  luz: con el contorno iluminado */
export function objeto(o, { luz = false } = {}) {
  const f = POR_ID[o.forma], giro = o.giro ? ` transform="rotate(${o.giro} 70 70)"` : '';
  const contorno = `d="${f.trazo} Z"${giro}`;
  const nodo = svg('svg', { class: `objeto${luz ? ' con-luz' : ''}`, viewBox: (o.caja || [-14, -14, 168, 168]).join(' '), role: 'img', 'aria-label': o.name, 'data-objeto': o.id, 'data-forma': o.forma });
  nodo.innerHTML = `<g fill="none" stroke="#2b2b33" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${o.detras || ''}<path class="base" ${contorno} fill="${o.color}"/>${o.encima || ''}</g><path class="luz-borde" ${contorno}/><path class="luz" ${contorno}/>`;
  return nodo;
}
