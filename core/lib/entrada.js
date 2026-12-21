// @ts-check
// Entrada a una app: la pantalla «¡Vamos!» y lo que activa el primer toque (voz, sonido y
// pantalla completa; los móviles solo lo permiten tras un gesto).
// Dentro de Mi Mundo la pantalla sale una sola vez, al abrir el centro: al pasar del centro a un
// juego, o al volver, se entra directamente y el permiso se renueva con el primer toque normal.
import { el } from './dom.js';
import { unlockAudio } from './sonidos.js';
import { unlockSpeech, spanishVoices, hasSpeech } from './voz.js';
import { pantallaCompleta } from './parental.js';

function despertar() {
  unlockAudio();
  unlockSpeech();
  pantallaCompleta();
}

/** Al primer toque en cualquier sitio. «pointerup» cubre los juegos de trazar, que no hacen clic. */
function despertarAlTocar() {
  for (const ev of ['pointerup', 'click']) document.addEventListener(ev, despertar, { once: true, capture: true });
}

/** Saluda al entrar sin pantalla «¡Vamos!», salvo que ya se haya abierto otra cosa. @param {() => void} saludar */
function saludarSinGesto(saludar) {
  const hash = location.hash;
  let hecho = false;
  const ya = () => {
    if (hecho) return;
    hecho = true;
    if (location.hash === hash && !document.hidden) saludar();
  };
  // Recién abierta la página, las voces pueden tardar un poco: sin ellas sonaría otra voz
  if (!hasSpeech || spanishVoices().length) return ya();
  speechSynthesis.addEventListener('voiceschanged', ya, { once: true });
  setTimeout(ya, 800);
}

/**
 * @param {Object} o
 * @param {boolean} o.directa        ya se pulsó «¡Vamos!» en Mi Mundo: entrar sin la pantalla
 * @param {string} o.icono
 * @param {string} o.titulo
 * @param {() => void} o.sonido      efecto al pulsar «¡Vamos!»
 * @param {(directa: boolean) => void} o.saludar   lo que dice la voz al entrar
 * @param {() => void} [o.alEmpezar] al pulsar «¡Vamos!»
 */
export function entrar({ directa, icono, titulo, sonido, saludar, alEmpezar }) {
  if (new URLSearchParams(location.search).has('captura')) return; // capturas y pruebas
  if (directa) {
    despertarAlTocar();
    saludarSinGesto(() => saludar(true));
    return;
  }
  const go = el('button.btn.btn-primary.btn-huge', { id: 'go', type: 'button' }, '¡Vamos!');
  const overlay = el('div.start-overlay', { id: 'start' },
    el('div.start-card', {}, el('div.start-car', { 'aria-hidden': 'true' }, icono), el('h2', {}, titulo), go));
  document.body.append(overlay);
  go.addEventListener('click', () => {
    despertar();
    sonido();
    overlay.classList.add('hide');
    setTimeout(() => overlay.remove(), 400);
    alEmpezar?.();
    saludar(false);
  }, { once: true });
  go.focus();
}
