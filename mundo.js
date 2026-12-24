// @ts-check
// Mi Mundo: el centro de juegos. Pide el nombre del niño la primera vez, muestra un juego
// por tarjeta (con sus estrellas o sellos) y tiene los ajustes comunes y el control parental.
// Usa las mismas piezas del motor (core/) que los juegos.
import { el } from './core/lib/dom.js';
import { configurarAlmacen, settings, premiosDe } from './core/lib/almacen.js';
import { speak, spanishVoices, hasSpeech } from './core/lib/voz.js';
import { sfx } from './core/lib/sonidos.js';
import { perfil, nombreMundo, coletilla } from './core/lib/perfil.js';
import { atraparAtras, vigilarTiempo, guardarPin, guiaBloqueo } from './core/lib/parental.js';
import { entrar } from './core/lib/entrada.js';
import { configurarInstalar, esApp } from './core/componentes/mm-instalar.js';
import './core/componentes/mm-barra.js';
import './core/componentes/mm-tarjeta.js';

/** Los juegos del centro. Para añadir uno: su carpeta, su paquete.js y una línea aquí. */
const JUEGOS = [
  { id: 'mis-letras', titulo: 'Letras', icono: '🔤', color: 'green', pista: 'Escribe el abecedario', clave: 'mis-letras:v1', premio: ['estrella', 'estrellas', '⭐'] },
  { id: 'mis-palabras', titulo: 'Palabras', icono: '📝', color: 'amber', pista: 'Escribe tus primeras palabras', clave: 'mis-palabras:v1', premio: ['estrella', 'estrellas', '⭐'] },
  { id: 'mis-numeros', titulo: 'Números', icono: '✍️', color: 'purple', pista: 'Escribe y cuenta', clave: 'mis-numeros:v1', premio: ['estrella', 'estrellas', '⭐'] },
  { id: 'mis-colores', titulo: 'Colores', icono: '🎨', color: '', pista: 'Pinta, busca y mezcla', clave: 'mis-colores:v1', premio: ['estrella', 'estrellas', '⭐'] },
  { id: 'mis-conceptos', titulo: 'Conceptos', icono: '📦', color: 'red', pista: 'Grande, dentro, abierto…', clave: 'mis-conceptos:v1', premio: ['estrella', 'estrellas', '⭐'] },
  { id: 'mis-formas', titulo: 'Formas', icono: '🔺', color: 'navy', pista: 'Dibuja y encaja formas', clave: 'mis-formas:v1', premio: ['estrella', 'estrellas', '⭐'] },
  { id: 'mi-garage', titulo: 'Coches', icono: '🚗', color: 'blue', pista: 'Marcas de coches', clave: 'mi-garage:v1', premio: ['estrella', 'estrellas', '⭐'] },
  { id: 'mi-pasaporte', titulo: 'Banderas', icono: '🌍', color: 'teal', pista: 'Países del mundo', clave: 'mi-pasaporte:v1', premio: ['sello', 'sellos', '🛂'] },
];

configurarAlmacen('mi-mundo:ajustes', {});
configurarInstalar({ nombre: 'Mi Mundo', saludo: '¡Ya tienes Mi Mundo en tu pantalla!' });

const barra = /** @type {any} */ (document.createElement('mm-barra'));
barra.setAttribute('centro', ''); // en el centro no hay botón «volver a Mi Mundo»
const view = el('main.view', { id: 'view', tabindex: '-1' });
document.body.prepend(barra, view);
document.addEventListener('contextmenu', (e) => e.preventDefault());

/** Pone el nombre del niño en el título de la página y del icono (iPhone/iPad) y se lo pasa al service worker. */
async function aplicarNombre() {
  const t = nombreMundo();
  document.title = t;
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', perfil.nombre ? `Mundo de ${perfil.nombre}` : 'Mi Mundo');
  barra.titulo(t);
  // El service worker genera el manifest con este nombre (para instalar como «El mundo de Miguel»)
  try {
    const c = await caches.open('mi-mundo-perfil');
    await c.put('perfil.json', new Response(JSON.stringify({ nombre: perfil.nombre })));
  } catch { /* sin Cache API */ }
}

function route() {
  barra.repetir(null);
  document.querySelectorAll('body > .modal:not(.gate)').forEach((m) => m.remove());
  const id = location.hash.replace(/^#\/?/, '');
  barra.inicio(!id);
  if (!perfil.nombre && id !== 'ajustes') return pedirNombre();
  if (id === 'ajustes') { barra.titulo('Ajustes'); view.className = 'view settings scroll-y'; return renderAjustes(); }
  view.className = 'view home';
  aplicarNombre();
  renderInicio();
}

// ---------- Primera vez: el nombre ----------
function pedirNombre() {
  barra.titulo('Mi Mundo');
  view.className = 'view hello';
  const input = el('input.hello-input', { type: 'text', maxlength: 20, autocomplete: 'off', autocapitalize: 'words', placeholder: 'Escribe tu nombre', 'aria-label': 'Tu nombre' });
  const listo = el('button.btn.btn-primary.btn-huge', { type: 'button', disabled: true }, '¡Listo!');
  input.addEventListener('input', () => { listo.disabled = !input.value.trim(); });
  const guardar = () => {
    if (!input.value.trim()) return;
    perfil.nombre = input.value;
    sfx.success();
    speak(`¡Hola, ${perfil.nombre}! Este es tu mundo. ¿A qué jugamos?`);
    location.hash = '#/';
    route();
  };
  listo.addEventListener('click', guardar);
  input.addEventListener('keydown', (/** @type {KeyboardEvent} */ e) => { if (e.key === 'Enter') guardar(); });
  view.replaceChildren(el('section.hello', {},
    el('div.hello-wave', { 'aria-hidden': 'true' }, '👋'),
    el('h2', {}, '¡Hola! ¿Cómo te llamas?'),
    input, listo,
    el('p.muted', {}, 'Un adulto puede escribirlo. Se puede cambiar en Ajustes.')));
  setTimeout(() => input.focus(), 100);
  barra.repetir(() => speak('¡Hola! ¿Cómo te llamas?'));
}

// ---------- Inicio ----------
function renderInicio() {
  const visibles = JUEGOS.filter((j) => !perfil.parental.ocultos.includes(j.id));
  let total = 0;
  const tarjetas = visibles.map((j) => {
    const n = premiosDe(j.clave);
    total += n;
    return /** @type {any} */ (document.createElement('mm-tarjeta')).configurar({
      href: `${j.id}/`, icono: j.icono, titulo: j.titulo, pista: j.pista, color: j.color,
      extra: n ? `${j.premio[2]} ${n} ${n === 1 ? j.premio[0] : j.premio[1]}` : '',
      onclick: () => { sessionStorage.setItem('desde-mi-mundo', '1'); sfx.pop(); speak(j.titulo); },
    });
  });
  view.replaceChildren(
    el('div.home-head', {},
      el('p.home-stars', {}, total ? `🏆 ${total} premios` : '¡Elige un juego!'),
      el('mm-instalar.home-install')),
    el('div.home-area', {}, el('div.game-grid.mundo-grid', { dataset: { n: tarjetas.length } }, tarjetas)),
  );
  barra.repetir(() => speak(`¡Hola${coletilla()}! ¿A qué jugamos?`));
}

// ---------- Ajustes (comunes a todos los juegos) ----------
/** @param {string} label @param {any[]} values @param {(v: any) => string} fmt @param {() => any} get @param {(v: any) => void} set */
function segmented(label, values, fmt, get, set) {
  const group = el('div.segmented', { role: 'radiogroup', 'aria-label': label });
  const paint = () => group.querySelectorAll('button').forEach((/** @type {HTMLElement} */ b) => b.setAttribute('aria-checked', String(String(get()) === b.dataset.v)));
  values.forEach((v) => group.append(el('button', { type: 'button', role: 'radio', dataset: { v: String(v) }, onclick: () => { set(v); paint(); } }, fmt(v))));
  paint();
  return el('div.setting', {}, el('span.setting-label', {}, label), group);
}

function renderAjustes() {
  const nombre = el('input.name-input', { type: 'text', value: perfil.nombre, maxlength: 20, autocomplete: 'off' });
  nombre.addEventListener('change', () => { perfil.nombre = nombre.value; aplicarNombre(); });
  const pinBox = el('div.pin-box', { hidden: !(perfil.parental.puerta === 'pin' && !perfil.parental.pinHash) });
  const pin = el('input.name-input', { type: 'password', inputmode: 'numeric', maxlength: 4, placeholder: '4 cifras', autocomplete: 'off' });
  pinBox.append(el('span.setting-label', {}, 'Nuevo PIN'), pin, el('button.btn', { type: 'button', onclick: async () => {
    if (!/^\d{4}$/.test(pin.value)) { alert('El PIN tiene que tener 4 cifras.'); return; }
    await guardarPin(pin.value); pin.value = ''; pinBox.hidden = true; alert('PIN guardado.');
  } }, 'Guardar PIN'));
  const voces = el('select', { onchange: (/** @type {any} */ e) => settings.set('voice', e.target.value) });
  const llenar = () => voces.replaceChildren(el('option', { value: '' }, 'Automática (español)'),
    ...spanishVoices().map((v) => el('option', { value: v.name, selected: v.name === settings.get('voice') }, `${v.name} (${v.lang})`)));
  llenar();
  if (hasSpeech) speechSynthesis.addEventListener('voiceschanged', llenar);

  view.replaceChildren(el('div.settings-wrap', {},
    el('h2', {}, 'Niño o niña'),
    el('div.setting', {}, el('span.setting-label', {}, 'Nombre'), nombre),
    el('h2', {}, 'Juegos que aparecen'),
    ...JUEGOS.map((j) => {
      const input = el('input', { type: 'checkbox', checked: !perfil.parental.ocultos.includes(j.id), onchange: (/** @type {any} */ e) => {
        const ocultos = new Set(perfil.parental.ocultos);
        if (e.target.checked) ocultos.delete(j.id); else ocultos.add(j.id);
        perfil.setParental({ ocultos: [...ocultos] });
      } });
      return el('label.setting.toggle', {}, el('span.setting-label', {}, `${j.icono} ${j.titulo}`), input);
    }),
    el('h2', {}, 'Control parental'),
    el('p.muted', {}, 'Vale para todos los juegos de Mi Mundo.'),
    segmented('Entrar en Ajustes', ['pulsacion', 'pin', 'suma'], (v) => ({ pulsacion: 'Mantener pulsado', pin: 'PIN', suma: 'Una suma' })[/** @type {'pin'} */ (v)],
      () => perfil.parental.puerta, (v) => { perfil.setParental({ puerta: v }); pinBox.hidden = !(v === 'pin' && !perfil.parental.pinHash); }),
    pinBox,
    perfil.parental.pinHash ? el('button.btn', { type: 'button', onclick: () => { pinBox.hidden = false; } }, '🔑 Cambiar PIN') : null,
    segmented('Tiempo de juego', [0, 15, 30, 45, 60], (v) => (v ? `${v} min` : 'Sin límite'),
      () => perfil.parental.limite, (v) => { perfil.setParental({ limite: v }); sessionStorage.removeItem('mi-mundo:inicio-sesion'); vigilarTiempo(); }),
    el('label.setting.toggle', {}, el('span.setting-label', {}, 'Pantalla completa al empezar'),
      el('input', { type: 'checkbox', checked: perfil.parental.pantallaCompleta, onchange: (/** @type {any} */ e) => perfil.setParental({ pantallaCompleta: e.target.checked }) })),
    el('h2', {}, 'Bloquear el dispositivo'),
    guiaBloqueo(),
    el('h2', {}, 'Voz'),
    el('div.setting', {}, el('span.setting-label', {}, 'Voz'), voces),
    el('p.muted', {}, 'Cada juego tiene además sus propios ajustes (opciones, puzle, niveles…).'),
    el('h2', {}, 'App'),
    el('p.muted', {}, esApp() ? '✅ Funcionando como app instalada.' : 'Instala Mi Mundo para tener todos los juegos en un solo icono. Cada juego también se puede instalar por separado desde dentro.'),
    el('mm-instalar'),
    el('a.btn.btn-primary.done', { href: '#/' }, '✔ Listo')));
}

window.addEventListener('hashchange', route);
atraparAtras();
route();
// Pantalla «¡Vamos!»: solo al abrir Mi Mundo, no al volver de un juego
const EMPEZADO = 'mi-mundo:empezado';
entrar({
  directa: sessionStorage.getItem(EMPEZADO) === '1',
  icono: '🌍',
  titulo: nombreMundo(),
  sonido: () => sfx.success(),
  alEmpezar: () => sessionStorage.setItem(EMPEZADO, '1'),
  saludar: (directa) => speak(!perfil.nombre ? '¡Hola! ¿Cómo te llamas?' : directa ? '¿A qué jugamos?' : `¡Hola, ${perfil.nombre}! ¿A qué jugamos?`),
});
vigilarTiempo();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const registrar = async () => {
    await navigator.serviceWorker.register('./sw.js').catch(() => {});
    // Que los juegos queden guardados para jugar sin conexión aunque solo se instale el centro
    for (const j of JUEGOS) navigator.serviceWorker.register(`${j.id}/sw.js`, { scope: `${j.id}/` }).catch(() => {});
  };
  if (document.readyState === 'complete') registrar(); else window.addEventListener('load', registrar);
}
