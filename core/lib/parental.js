// @ts-check
// Control parental común a todos los juegos de Mi Mundo.
//  · Puerta para adultos (pulsación larga, PIN o una suma) antes de Ajustes o de salir.
//  · El botón «atrás» no saca de la app sin querer.
//  · Pantalla completa al empezar (donde el navegador lo permite).
//  · Límite de tiempo por sesión con aviso suave y pantalla de descanso.
// Lo que una web NO puede hacer (bloquear el botón de inicio, otras apps o llamadas) lo hace
// el sistema: «Fijar pantalla» en Android y «Acceso Guiado» en iPhone/iPad (guía en Ajustes).
import { el } from './dom.js';
import { perfil, coletilla } from './perfil.js';
import { speak } from './voz.js';

// ---------- PIN (se guarda solo su huella SHA-256, nunca el PIN) ----------
/** @param {string} pin */
async function huella(pin) {
  const data = new TextEncoder().encode(`mi-mundo:${pin}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
/** @param {string} pin */
export async function guardarPin(pin) { perfil.setParental({ pinHash: await huella(pin), puerta: 'pin' }); }

// ---------- Ventana de la puerta ----------
/**
 * Pide la puerta para adultos. Con «pulsación» (el modo por defecto) no pregunta nada:
 * la pulsación larga ya la ha hecho el adulto. Devuelve true si se supera.
 * @param {{ motivo?: string, forzar?: 'pin'|'suma' }} [o]
 * @returns {Promise<boolean>}
 */
export function puertaAdultos({ motivo = 'Solo para adultos', forzar } = {}) {
  const modo = forzar || perfil.parental.puerta;
  if (modo === 'pulsacion') return Promise.resolve(true);
  if (modo === 'pin' && !perfil.parental.pinHash) return Promise.resolve(true);
  return new Promise((resolve) => {
    const a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6);
    const esPin = modo === 'pin';
    let valor = '';
    const pantalla = el('div.gate-display', { 'aria-live': 'polite' });
    const aviso = el('p.gate-msg');
    const pintar = () => { pantalla.textContent = esPin ? '●'.repeat(valor.length).padEnd(4, '○') : (valor || '?'); };
    const cerrar = (/** @type {boolean} */ ok) => { modal.remove(); resolve(ok); };
    const comprobar = async () => {
      const ok = esPin ? (await huella(valor)) === perfil.parental.pinHash : Number(valor) === a + b;
      if (ok) return cerrar(true);
      aviso.textContent = esPin ? 'PIN incorrecto' : 'No es correcto';
      valor = ''; pintar();
    };
    const pulsar = (/** @type {string} */ d) => {
      aviso.textContent = '';
      if (d === '⌫') valor = valor.slice(0, -1);
      else if (d === '✔') { comprobar(); return; }
      else if (valor.length < 4) valor += d;
      pintar();
      if (esPin && valor.length === 4) comprobar();
    };
    const teclas = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', esPin ? '' : '✔'];
    const modal = el('div.modal.gate', {},
      el('div.modal-card.gate-card.pop-in', {},
        el('h2', {}, motivo),
        el('p.muted', {}, esPin ? 'Escribe el PIN' : `¿Cuánto es ${a} + ${b}?`),
        pantalla, aviso,
        el('div.gate-keys', {}, teclas.map((t) => (t ? el('button.gate-key', { type: 'button', onclick: () => pulsar(t) }, t) : el('span')))),
        el('div.end-actions', {},
          esPin ? el('button.btn', { type: 'button', onclick: async () => {
            modal.remove();
            const ok = await puertaAdultos({ motivo: '¿Has olvidado el PIN?', forzar: 'suma' });
            if (ok) { perfil.setParental({ puerta: 'pulsacion', pinHash: null }); alert('PIN borrado. Puedes poner otro en Ajustes.'); }
            resolve(ok);
          } }, 'He olvidado el PIN') : null,
          el('button.btn', { type: 'button', onclick: () => cerrar(false) }, '✖ Cancelar'))));
    pintar();
    document.body.append(modal);
  });
}

// ---------- Botón «atrás» ----------
/**
 * Evita que el botón «atrás» (Android, gesto o navegador) saque de la app: dentro de un
 * juego vuelve al inicio, y en el inicio se queda donde está.
 */
export function atraparAtras() {
  try {
    history.replaceState({ mm: 'base' }, '');
    history.pushState({ mm: 'arriba' }, '');
  } catch { return; }
  window.addEventListener('popstate', (e) => {
    if (e.state?.mm === 'base') history.pushState({ mm: 'arriba' }, '');
  });
}

// ---------- Pantalla completa ----------
/** Pide pantalla completa (necesita un toque del usuario, p. ej. «¡Vamos!»). */
export function pantallaCompleta() {
  if (!perfil.parental.pantallaCompleta) return;
  const d = /** @type {any} */ (document.documentElement);
  if (document.fullscreenElement || !d.requestFullscreen) return;
  d.requestFullscreen({ navigationUI: 'hide' }).catch(() => { /* el navegador no lo permite */ });
}

// ---------- Tiempo de juego ----------
const INICIO = 'mi-mundo:inicio-sesion';
let reloj = 0;
let avisado = false;
/** Ahora (en las pruebas se puede adelantar el reloj con window.__mmAdelanto, en ms). */
const ahora = () => Date.now() + (/** @type {any} */ (window).__mmAdelanto || 0);

/** Empieza (o continúa, al pasar de un juego a otro) la sesión y vigila el límite. */
export function vigilarTiempo() {
  if (!sessionStorage.getItem(INICIO)) sessionStorage.setItem(INICIO, String(ahora()));
  clearInterval(reloj);
  reloj = window.setInterval(comprobarTiempo, 10000);
  comprobarTiempo();
}

export function comprobarTiempo() {
  const limite = perfil.parental.limite;
  if (!limite || document.querySelector('.rest-screen')) return;
  const min = (ahora() - Number(sessionStorage.getItem(INICIO) || ahora())) / 60000;
  if (!avisado && min >= limite - 2 && min < limite) {
    avisado = true;
    speak('Quedan dos minutos. Vamos terminando.');
  }
  if (min >= limite) descansar();
}

function descansar() {
  const nombre = coletilla().replace(', ', '');
  const pantalla = el('div.rest-screen', { role: 'dialog', 'aria-label': 'Hora de descansar' },
    el('div.rest-card', {},
      el('div.rest-moon', { 'aria-hidden': 'true' }, '🌙'),
      el('h2', {}, nombre ? `¡Hora de descansar, ${nombre}!` : '¡Hora de descansar!'),
      el('p.muted', {}, 'Has jugado mucho y muy bien. Ahora toca descansar.'),
      el('button.btn.rest-adult', { type: 'button', onclick: async () => {
        // En modo «pulsación» también hay que demostrar que es un adulto: una suma.
        const forzar = perfil.parental.puerta === 'pulsacion' ? 'suma' : undefined;
        if (await puertaAdultos({ motivo: 'Seguir jugando', forzar })) {
          sessionStorage.setItem(INICIO, String(ahora()));
          avisado = false;
          pantalla.remove();
        }
      } }, '🔒 Adulto')));
  document.body.append(pantalla);
  speak(nombre ? `¡Hora de descansar, ${nombre}! Has jugado muy bien.` : '¡Hora de descansar! Has jugado muy bien.');
}

/** Guía para bloquear el dispositivo con las herramientas del sistema. */
export function guiaBloqueo() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /android/i.test(navigator.userAgent);
  const pasosAndroid = [
    'Abre Ajustes → Seguridad (o «Seguridad y privacidad» → «Más ajustes»).',
    'Activa «Fijar pantalla» o «Fijación de aplicaciones» y «Pedir PIN para dejar de fijar».',
    'Abre Mi Mundo, pulsa el botón de apps recientes (el cuadrado o desliza desde abajo y mantén).',
    'Toca el icono de la app y elige «Fijar». Para salir hará falta el PIN del móvil.',
  ];
  const pasosIos = [
    'Abre Ajustes → Accesibilidad → Acceso Guiado y actívalo.',
    'En «Ajustes de código» pon un código (distinto del de desbloqueo si quieres).',
    'Abre Mi Mundo y pulsa tres veces el botón lateral (o el de inicio) → «Iniciar».',
    'Para salir: pulsa tres veces el botón lateral y escribe el código.',
  ];
  const bloque = (/** @type {string} */ t, /** @type {string[]} */ p, /** @type {boolean} */ abierto) =>
    el('details.lock-guide', { open: abierto }, el('summary', {}, t), el('ol', {}, p.map((x) => el('li', {}, x))));
  return el('div', {},
    el('p.muted', {}, 'Una web no puede impedir que se salga con el botón de inicio. El propio sistema sí, gratis:'),
    bloque('Android: «Fijar pantalla»', pasosAndroid, android || !ios),
    bloque('iPhone / iPad: «Acceso Guiado»', pasosIos, ios));
}
