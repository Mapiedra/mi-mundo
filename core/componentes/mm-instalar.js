// @ts-check
// <mm-instalar>: botón «Instalar como app». Usa la ventana de instalación del navegador
// (Chrome/Edge/Android) y, si no la hay, explica los pasos (iPhone/iPad, otros navegadores).
import { el } from '../lib/dom.js';
import { speak } from '../lib/voz.js';

/** @type {any} */
let aviso = null;
export const esApp = () => matchMedia('(display-mode: standalone)').matches || /** @type {any} */ (navigator).standalone === true;
const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let nombreApp = 'la app';
let icono = 'assets/icons/icon-192.png';
let alInstalar = '';

/** @param {{ nombre: string, icono?: string, saludo?: string }} o */
export function configurarInstalar({ nombre, icono: ic, saludo }) {
  nombreApp = nombre; if (ic) icono = ic; alInstalar = saludo || '';
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // usamos nuestro propio botón
  aviso = e;
  refrescar();
});
window.addEventListener('appinstalled', () => {
  aviso = null;
  refrescar();
  if (alInstalar) speak(alInstalar);
});
const refrescar = () => document.querySelectorAll('mm-instalar').forEach((n) => /** @type {MmInstalar} */ (n).pintar());

function ayuda() {
  const pasos = esIOS
    ? [el('li', {}, 'Abre esta página en ', el('b', {}, 'Safari'), '.'),
      el('li', {}, 'Toca el botón ', el('b', {}, 'Compartir'), ' (el cuadrado con la flecha ⬆️).'),
      el('li', {}, 'Elige ', el('b', {}, '«Añadir a pantalla de inicio»'), ' y luego ', el('b', {}, 'Añadir'), '.')]
    : [el('li', {}, 'Abre el menú del navegador (', el('b', {}, '⋮'), ' o ', el('b', {}, '…'), ').'),
      el('li', {}, 'Elige ', el('b', {}, '«Instalar aplicación»'), ' o ', el('b', {}, '«Añadir a pantalla de inicio»'), '.')];
  const modal = el('div.modal', { onclick: (/** @type {Event} */ e) => { if (e.target === modal) modal.remove(); } },
    el('div.modal-card.install-card.pop-in', {},
      el('img', { src: icono, alt: '', width: 96, height: 96 }),
      el('h2', {}, `Instalar ${nombreApp}`),
      el('ol.install-steps', {}, pasos),
      el('button.btn.btn-primary', { type: 'button', onclick: () => modal.remove() }, '¡Entendido!')));
  document.body.append(modal);
}

export class MmInstalar extends HTMLElement {
  connectedCallback() { this.pintar(); }
  pintar() {
    if (esApp()) { this.replaceChildren(); return; }
    this.replaceChildren(el('button.btn.install-btn', {
      type: 'button',
      onclick: async () => {
        if (aviso) {
          aviso.prompt();
          await aviso.userChoice.catch(() => null);
          aviso = null;
          refrescar();
        } else ayuda();
      },
    }, '📲 Instalar como app'));
  }
}
if (!customElements.get('mm-instalar')) customElements.define('mm-instalar', MmInstalar);
