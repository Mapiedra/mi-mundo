// Arranque, navegación y pantallas de inicio y ajustes.
import { BLOCKS, LEVELS, block, level } from './numbers.js';
import { settings, totalStars, resetStars } from './storage.js';
import { speak, stopSpeaking, unlockSpeech, spanishVoices, hasSpeech } from './speech.js';
import { unlockAudio, sfx } from './sounds.js';
import { el, createScope } from './ui.js';
import { labView } from './tracer.js';
import * as trace from './games/trace.js';
import * as record from './games/record.js';
import * as listen from './games/listen.js';
import * as count from './games/count.js';
import * as make from './games/make.js';
import * as train from './games/train.js';
import * as memory from './games/memory.js';
import * as album from './games/album.js';

export const GAMES = [
  { id: 'trace', title: 'Escribe el número', say: 'Escribe el número', icon: '✍️', color: 'purple', mod: trace, hint: 'Repasa el número con el dedo', main: true },
  { id: 'listen', title: 'Escucha y toca', say: 'Escucha y toca', icon: '👂', color: 'green', mod: listen, hint: 'Oye el número y tócalo' },
  { id: 'count', title: '¿Cuántos hay?', say: '¿Cuántos hay?', icon: '🔢', color: 'amber', mod: count, hint: 'Cuenta y elige el número' },
  { id: 'make', title: 'Pon tantos', say: 'Pon tantos', icon: '🅿️', color: 'blue', mod: make, hint: 'Pon tantos como dice el número' },
  { id: 'train', title: 'El tren', say: 'El tren de los números', icon: '🚂', color: 'red', mod: train, hint: '¿Qué número va en el vagón?' },
  { id: 'memory', title: 'Parejas', say: 'Parejas', icon: '🃏', color: 'teal', mod: memory, hint: 'Junta el número con su cantidad' },
  { id: 'album', title: 'Mis números', say: 'Mis números', icon: '⭐', color: 'navy', mod: album, hint: 'Todos los números y tus estrellas' },
  // Se entra desde «Escribe el número» (botón 🏆 Récord), no tiene tarjeta en el inicio.
  { id: 'record', title: 'Modo récord', say: 'Modo récord', icon: '🏆', color: 'amber', mod: record, hint: 'Números seguidos sin parar', hidden: true },
];

const APP = 'Mis Números';
const view = document.getElementById('view');
const titleEl = document.getElementById('title');
const repeatBtn = document.getElementById('repeat');
const homeBtn = document.getElementById('home');
const gearBtn = document.getElementById('gear');

let current = null; // { scope, cleanup }
let repeatFn = null;

function setRepeat(fn) {
  repeatFn = fn;
  repeatBtn.hidden = !fn;
}
repeatBtn.addEventListener('click', () => repeatFn?.());

function applyCalm() {
  document.documentElement.classList.toggle('calm', !!settings.get('calm'));
}

function route() {
  current?.cleanup?.();
  current?.scope.dispose();
  stopSpeaking();
  setRepeat(null);
  document.querySelectorAll('.modal').forEach((m) => m.remove());
  window.scrollTo(0, 0);

  const [id, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const game = GAMES.find((g) => g.id === id);
  const scope = createScope();
  homeBtn.hidden = !id;

  if (game) {
    titleEl.textContent = game.title;
    document.title = `${game.title} · ${APP}`;
    view.className = `view game game-${game.id}`;
    const param = arg != null && arg !== '' ? Number(arg) : undefined;
    const cleanup = game.mod.mount(view, { scope, setRepeat, game, param });
    current = { scope, cleanup };
  } else if (id === 'ajustes') {
    titleEl.textContent = 'Ajustes';
    document.title = `Ajustes · ${APP}`;
    view.className = 'view settings scroll-y';
    renderSettings(scope);
    current = { scope };
  } else {
    titleEl.textContent = APP;
    document.title = `${APP} · Escribe y cuenta`;
    view.className = 'view home';
    renderHome();
    current = { scope };
  }
  view.focus({ preventScroll: true });
}

/** Ventana con opciones grandes (bloque o nivel). */
function picker(title, options, currentId, onPick) {
  const modal = el('div.modal', { onclick: (e) => { if (e.target === modal) modal.remove(); } },
    el('div.modal-card.picker-card.pop-in', {},
      el('h2', {}, title),
      el('div.picker-grid', { dataset: { n: options.length } }, options.map((o) =>
        el('button.picker-option', {
          type: 'button', 'aria-pressed': String(o.id === currentId), dataset: { color: o.color || '' },
          onclick: () => { modal.remove(); sfx.pop(); onPick(o); },
        },
        el('span.picker-icon', { 'aria-hidden': 'true' }, o.icon),
        el('span.picker-label', {}, o.label),
        o.hint ? el('span.picker-hint', {}, o.hint) : null))),
      el('button.btn', { type: 'button', onclick: () => modal.remove() }, '✖ Cerrar')));
  document.body.append(modal);
  speak(title);
}

function renderHome() {
  const stars = totalStars();
  const b = block(), l = level();
  view.replaceChildren(
    el('div.home-head', {},
      el('button.chooser', { type: 'button', onclick: () => picker('¿Qué números?', BLOCKS, b.id, (o) => {
        settings.set('block', o.id); speak(o.id === 'all' ? 'Del cero al cien' : `Del ${o.from} al ${o.to}`); renderHome();
      }) }, el('span.chooser-icon', { 'aria-hidden': 'true' }, '🔢'), el('span', {}, b.label), el('span.chooser-caret', { 'aria-hidden': 'true' }, '▾')),
      el('button.chooser', { type: 'button', onclick: () => picker('¿Cuánta ayuda?', LEVELS, l.id, (o) => {
        settings.set('level', o.id); speak(o.label); renderHome();
      }) }, el('span.chooser-icon', { 'aria-hidden': 'true' }, l.icon), el('span', {}, l.label), el('span.chooser-caret', { 'aria-hidden': 'true' }, '▾')),
      el('p.home-stars', {}, [stars ? `⭐ ${stars} ${stars === 1 ? 'estrella' : 'estrellas'}` : '', settings.get('record') ? `  🏆 ${settings.get('record')}` : ''].join('')),
      el('div.install-slot.home-install')),
    el('div.home-area', {},
      el('div.game-grid', {}, GAMES.filter((g) => !g.hidden).map((g) =>
        el(`a.game-card${g.main ? '.main' : ''}`, {
          href: `#/${g.id}`,
          dataset: { color: g.color },
          onclick: () => { sfx.pop(); speak(g.say); },
        },
        el('span.game-icon', { 'aria-hidden': 'true' }, g.icon),
        el('span.game-title', {}, g.title),
        el('span.game-hint', {}, g.hint))))),
  );
  refreshInstall();
  setRepeat(() => speak('¡Elige un juego!'));
}

// ---------- Ajustes (para adultos) ----------

function segmented(label, key, values, fmt = String) {
  const group = el('div.segmented', { role: 'radiogroup', 'aria-label': label });
  const paintSel = () => group.querySelectorAll('button').forEach((b) =>
    b.setAttribute('aria-checked', String(b.dataset.v === String(settings.get(key)))));
  values.forEach((v) => group.append(el('button', {
    type: 'button', role: 'radio', dataset: { v: String(v) },
    onclick: () => { settings.set(key, v); paintSel(); },
  }, fmt(v))));
  paintSel();
  return el('div.setting', {}, el('span.setting-label', {}, label), group);
}

function toggle(label, key, onChange) {
  const input = el('input', { type: 'checkbox', checked: !!settings.get(key),
    onchange: (e) => { settings.set(key, e.target.checked); onChange?.(); } });
  return el('label.setting.toggle', {}, el('span.setting-label', {}, label), input);
}

function renderSettings(scope) {
  const voiceSelect = el('select', { onchange: (e) => settings.set('voice', e.target.value) });
  const fillVoices = () => {
    const vs = spanishVoices();
    voiceSelect.replaceChildren(el('option', { value: '' }, 'Automática (español)'),
      ...vs.map((v) => el('option', { value: v.name, selected: v.name === settings.get('voice') }, `${v.name} (${v.lang})`)));
  };
  fillVoices();
  if (hasSpeech) {
    speechSynthesis.addEventListener('voiceschanged', fillVoices);
    scope.onDispose(() => speechSynthesis.removeEventListener('voiceschanged', fillVoices));
  }

  view.replaceChildren(el('div.settings-wrap', {},
    el('h2', {}, 'Escribir con el dedo'),
    segmented('Ancho del camino', 'tolerance', ['auto', 'wide', 'normal', 'tight'],
      (v) => ({ auto: 'Según ayuda', wide: 'Ancho', normal: 'Normal', tight: 'Estrecho' })[v]),
    toggle('Demostración al empezar (con ayuda)', 'demo'),
    segmented('Números por ronda', 'round', [3, 5]),
    el('h2', {}, 'Juegos'),
    toggle('Cada número con su color', 'colors'),
    segmented('Opciones para elegir', 'options', [2, 3, 4]),
    segmented('Parejas', 'pairs', [3, 4, 6]),
    el('h2', {}, 'Voz y sonido'),
    segmented('Velocidad de la voz', 'rate', [0.7, 0.85, 1], (v) => ({ 0.7: 'Lenta', 0.85: 'Normal', 1: 'Rápida' })[v]),
    el('div.setting', {}, el('span.setting-label', {}, 'Voz'), voiceSelect),
    el('button.btn', { type: 'button', onclick: () => speak('Hola. Vamos a contar: uno, dos, tres') }, '🔊 Probar voz'),
    hasSpeech ? null : el('p.warn', {}, 'Este navegador no tiene voz. Prueba con Chrome, Edge o Safari.'),
    toggle('Efectos de sonido', 'sounds'),
    toggle('Animaciones mínimas', 'calm', applyCalm),
    el('h2', {}, 'App'),
    el('p.muted', {}, isStandalone() ? '✅ Funcionando como app instalada.' : 'Instálala para abrirla desde la pantalla de inicio, a pantalla completa y sin conexión.'),
    el('div.install-slot'),
    el('h2', {}, 'Progreso'),
    el('button.btn', { type: 'button', onclick: () => {
      if (confirm('¿Borrar todas las estrellas y el récord?')) { resetStars(); alert('Estrellas y récord borrados.'); }
    } }, '🗑️ Borrar estrellas y récord'),
    el('a.btn.btn-primary.done', { href: '#/' }, '✔ Listo'),
  ));
  refreshInstall();
}

// Engranaje: hay que mantenerlo pulsado 2 segundos (para que el niño no entre sin querer).
(function setupGear() {
  let timer = null;
  const start = (e) => {
    e.preventDefault();
    gearBtn.classList.add('holding');
    timer = setTimeout(() => { gearBtn.classList.remove('holding'); location.hash = '#/ajustes'; }, 2000);
  };
  const cancel = () => { clearTimeout(timer); gearBtn.classList.remove('holding'); };
  gearBtn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => gearBtn.addEventListener(ev, cancel));
  gearBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  gearBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') location.hash = '#/ajustes'; });
})();

// Pantalla "¡Vamos!": el primer toque activa la voz y el sonido (obligatorio en móviles).
function startOverlay() {
  const overlay = document.getElementById('start');
  const go = document.getElementById('go');
  // ?captura: sin pantalla de inicio (solo para hacer capturas de la tienda/instalación).
  if (params.has('captura') || params.has('lab')) { overlay.remove(); return; }
  go.addEventListener('click', () => {
    unlockAudio();
    unlockSpeech();
    sfx.toot();
    overlay.classList.add('hide');
    setTimeout(() => overlay.remove(), 400);
    const id = location.hash.replace(/^#\/?/, '').split('/')[0];
    speak(id ? GAMES.find((g) => g.id === id)?.say || '' : '¡Hola! Vamos a jugar con los números. Elige un juego.');
  }, { once: true });
  go.focus();
}

// ---------- Instalar como app ----------
let installPrompt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // mostramos nuestro propio botón
  installPrompt = e;
  refreshInstall();
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  refreshInstall();
  speak('¡Ya tienes Mis Números en tu pantalla!');
});

function installHelp() {
  const steps = isIOS
    ? [el('li', {}, 'Abre esta página en ', el('b', {}, 'Safari'), '.'),
      el('li', {}, 'Toca el botón ', el('b', {}, 'Compartir'), ' (el cuadrado con la flecha ⬆️).'),
      el('li', {}, 'Elige ', el('b', {}, '«Añadir a pantalla de inicio»'), ' y luego ', el('b', {}, 'Añadir'), '.')]
    : [el('li', {}, 'Abre el menú del navegador (', el('b', {}, '⋮'), ' o ', el('b', {}, '…'), ').'),
      el('li', {}, 'Elige ', el('b', {}, '«Instalar aplicación»'), ' o ', el('b', {}, '«Añadir a pantalla de inicio»'), '.')];
  const modal = el('div.modal', { onclick: (e) => { if (e.target === modal) modal.remove(); } },
    el('div.modal-card.install-card.pop-in', {},
      el('img', { src: 'assets/icons/icon-192.png', alt: '', width: 96, height: 96 }),
      el('h2', {}, 'Instalar Mis Números'),
      el('ol.install-steps', {}, steps),
      el('button.btn.btn-primary', { type: 'button', onclick: () => modal.remove() }, '¡Entendido!')));
  document.body.append(modal);
}

function installButton() {
  if (isStandalone()) return null;
  return el('button.btn.install-btn', {
    type: 'button',
    onclick: async () => {
      if (installPrompt) {
        installPrompt.prompt();
        await installPrompt.userChoice.catch(() => null);
        installPrompt = null;
        refreshInstall();
      } else {
        installHelp();
      }
    },
  }, '📲 Instalar como app');
}

function refreshInstall() {
  document.querySelectorAll('.install-slot').forEach((slot) => slot.replaceChildren(...[installButton()].filter(Boolean)));
}

const params = new URLSearchParams(location.search);
applyCalm();
if (params.has('lab')) {
  // Laboratorio de trazos: orden y sentido de cada cifra (solo para revisar).
  titleEl.textContent = 'Laboratorio de trazos';
  view.className = 'view scroll-y';
  view.replaceChildren(labView());
  startOverlay();
} else {
  window.addEventListener('hashchange', route);
  route();
  startOverlay();
}

if ('serviceWorker' in navigator && location.protocol !== 'file:' && !params.has('nosw')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
