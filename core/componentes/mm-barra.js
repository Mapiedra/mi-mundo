// @ts-check
// <mm-barra>: barra superior, siempre igual en todos los juegos:
//   🏠 casa (o 🌍 Mi Mundo en el inicio, si se llegó desde el centro) · título · 🔊 repetir · ⚙️ ajustes
// El engranaje hay que mantenerlo pulsado 2 segundos y, si el adulto lo ha configurado, pide PIN o suma.
import { el } from '../lib/dom.js';
import { puertaAdultos } from '../lib/parental.js';
import { vieneDeMiMundo } from '../lib/perfil.js';

export class MmBarra extends HTMLElement {
  connectedCallback() {
    if (this.h1) return;
    this.className = 'topbar';
    this.setAttribute('role', 'banner');
    this.casaBtn = el('a.icon-btn', { id: 'home', href: '#/', 'aria-label': 'Volver a casa', hidden: true }, '🏠');
    this.mundoBtn = el('a.icon-btn.mundo-btn', { href: '../', 'aria-label': 'Volver a Mi Mundo', hidden: true }, '🌍');
    this.h1 = el('h1', { id: 'title' });
    this.repetirBtn = el('button.icon-btn', { id: 'repeat', type: 'button', 'aria-label': 'Repetir', hidden: true }, '🔊');
    this.engranaje = el('button.icon-btn.gear', { id: 'gear', type: 'button', 'aria-label': 'Ajustes (mantener pulsado)', title: 'Mantén pulsado para abrir los ajustes' }, '⚙️');
    /** @type {(() => void) | null} */
    this.alRepetir = null;
    this.repetirBtn.addEventListener('click', () => this.alRepetir?.());
    this.replaceChildren(this.casaBtn, this.mundoBtn, this.h1, this.repetirBtn, this.engranaje);
    this.#prepararEngranaje();
  }

  /** @param {string} t */
  titulo(t) { this.h1.textContent = t; }

  /** En el inicio no hay casa; si se llegó desde el centro, aparece 🌍 para volver. @param {boolean} enInicio */
  inicio(enInicio) {
    // En el propio centro (atributo «centro») nunca hay botón para volver a él
    const desdeMundo = !this.hasAttribute('centro') && vieneDeMiMundo();
    this.casaBtn.hidden = enInicio;
    this.mundoBtn.hidden = !(enInicio && desdeMundo);
  }

  /** @param {(() => void) | null} fn */
  repetir(fn) { this.alRepetir = fn; this.repetirBtn.hidden = !fn; }

  #prepararEngranaje() {
    const g = this.engranaje;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timer;
    const abrir = async () => {
      if (await puertaAdultos({ motivo: 'Ajustes' })) location.hash = '#/ajustes';
    };
    g.addEventListener('pointerdown', (/** @type {PointerEvent} */ e) => {
      e.preventDefault();
      g.classList.add('holding');
      timer = setTimeout(() => { g.classList.remove('holding'); abrir(); }, 2000);
    });
    const cancelar = () => { clearTimeout(timer); g.classList.remove('holding'); };
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => g.addEventListener(ev, cancelar));
    g.addEventListener('contextmenu', (/** @type {Event} */ e) => e.preventDefault());
    g.addEventListener('keydown', (/** @type {KeyboardEvent} */ e) => { if (e.key === 'Enter' || e.key === ' ') abrir(); });
  }
}
if (!customElements.get('mm-barra')) customElements.define('mm-barra', MmBarra);
