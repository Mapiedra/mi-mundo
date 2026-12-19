// @ts-check
// El motor de Mi Mundo: arranca un paquete (paquete.js) y monta todo lo común:
// barra superior, rutas, inicio con niveles y zonas, ajustes con control parental,
// pantalla «¡Vamos!», instalación y service worker. Los juegos son módulos con mount().
import { iniciarPaquete, pack } from './paquete.js';
import { configurarAlmacen, settings, totalStars, resetStars } from './lib/almacen.js';
import { speak, stopSpeaking, unlockSpeech, spanishVoices, hasSpeech, sayItem } from './lib/voz.js';
import { unlockAudio, sfx } from './lib/sonidos.js';
import { el } from './lib/dom.js';
import { createScope } from './lib/ronda.js';
import { perfil, coletilla } from './lib/perfil.js';
import { atraparAtras, pantallaCompleta, vigilarTiempo, guardarPin, guiaBloqueo } from './lib/parental.js';
import { abrirSelector } from './componentes/mm-selector.js';
import { configurarInstalar, esApp } from './componentes/mm-instalar.js';
import './componentes/mm-barra.js';
import './componentes/mm-tarjeta.js';

/** @typedef {import('./tipos.d.js').Paquete} Paquete */
/** @typedef {import('./tipos.d.js').JuegoDecl} JuegoDecl */

// Juegos genéricos del motor (se cargan solo cuando se abren)
/** @type {Record<string, () => Promise<any>>} */
const TIPOS = {
  elegir: () => import('./juegos/elegir.js'),
  escuchar: () => import('./juegos/escuchar.js'),
  categoria: () => import('./juegos/categoria.js'),
  puzle: () => import('./juegos/puzle.js'),
  parejas: () => import('./juegos/parejas.js'),
  escribir: () => import('./juegos/escribir.js'),
  album: () => import('./juegos/album.js'),
};

/** @param {JuegoDecl} j */
const idDe = (j) => j.id || j.tipo;

/**
 * Arranca una app de juegos a partir de su declaración.
 * @param {Paquete} decl
 */
export async function arrancar(decl) {
  configurarAlmacen(decl.clave, decl.ajustesPorDefecto);
  await iniciarPaquete(decl);
  configurarInstalar({ nombre: decl.corto, saludo: decl.saludos.instalado });

  // Tema y forma de las imágenes
  const root = document.documentElement;
  root.style.setProperty('--primary', decl.tema.principal);
  root.style.setProperty('--primary-soft', decl.tema.suave);
  root.style.setProperty('--primary-border', decl.tema.borde);
  root.dataset.forma = decl.forma;
  const applyCalm = () => root.classList.toggle('calm', !!settings.get('calm'));
  applyCalm();

  // Carcasa
  const barra = /** @type {any} */ (document.createElement('mm-barra'));
  const view = el('main.view', { id: 'view', tabindex: '-1' });
  document.body.prepend(barra, view);
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  /** @type {{ scope: import('./lib/ronda.js').Ambito, cleanup?: () => void } | null} */
  let current = null;
  let generacion = 0;

  async function route() {
    const gen = ++generacion;
    current?.cleanup?.();
    current?.scope.dispose();
    stopSpeaking();
    barra.repetir(null);
    window.scrollTo(0, 0);
    // Ventanas que se quedaran abiertas de la pantalla anterior
    document.querySelectorAll('body > .modal:not(.gate)').forEach((m) => m.remove());

    const id = location.hash.replace(/^#\/?/, '');
    const juego = decl.juegos.find((j) => idDe(j) === id);
    const scope = createScope();
    current = { scope };
    barra.inicio(!id);

    if (juego) {
      barra.titulo(juego.titulo);
      document.title = `${juego.titulo} · ${decl.corto}`;
      view.className = `view game game-${idDe(juego)}`;
      const mod = juego.tipo === 'propio'
        ? await import(new URL(/** @type {string} */ (juego.modulo), location.href).href)
        : await TIPOS[juego.tipo]();
      if (gen !== generacion) return; // se cambió de pantalla mientras cargaba
      const cleanup = mod.mount(view, { scope, setRepeat: barra.repetir.bind(barra), juego, opciones: juego.opciones || {} });
      current = { scope, cleanup };
    } else if (id === 'ajustes') {
      barra.titulo('Ajustes');
      document.title = `Ajustes · ${decl.corto}`;
      view.className = 'view settings scroll-y';
      renderSettings();
    } else {
      barra.titulo(decl.corto);
      document.title = decl.nombre;
      view.className = 'view home';
      renderHome();
    }
    view.focus({ preventScroll: true });
  }

  // ---------- Inicio ----------
  function renderHome() {
    const stars = totalStars();
    const { icono } = pack.premio;
    const z = pack.zona(), l = pack.niveles.length ? pack.nivel() : null;
    /** @param {string} titulo @param {any[]} lista @param {any} actual @param {(o: any) => void} alElegir */
    const chooser = (titulo, lista, actual, alElegir) => el('button.chooser', {
      type: 'button', onclick: () => abrirSelector(titulo, lista, actual.id, alElegir),
    }, el('span.chooser-icon', { 'aria-hidden': 'true' }, actual.icon), el('span', {}, actual.label), el('span.chooser-caret', { 'aria-hidden': 'true' }, '▾'));

    view.replaceChildren(
      el('div.home-head', {},
        z && decl.zonas ? chooser(decl.zonas.titulo, decl.zonas.lista, z, (o) => { settings.set('region', o.id); speak(o.label); renderHome(); }) : null,
        l ? chooser('¿Qué nivel?', pack.niveles.map((n) => ({ ...n, hint: nivelPista(n) })), l, (o) => { settings.set('level', o.id); speak(`Nivel ${o.label}`); renderHome(); }) : null,
        el('p.home-stars', {}, stars ? `${icono} ${pack.premios(stars)}` : '¡Elige un juego!'),
        el('mm-instalar.home-install')),
      el('div.home-area', {},
        el('div.game-grid', { dataset: { n: decl.juegos.length } }, decl.juegos.map((j) =>
          /** @type {any} */ (document.createElement('mm-tarjeta')).configurar({
            href: `#/${idDe(j)}`, icono: j.icono, titulo: j.titulo, pista: j.pista, color: j.color,
            onclick: () => { sfx.pop(); speak(j.decir || j.titulo); },
          })))),
    );
    barra.repetir(() => speak('¡Elige un juego!'));
  }

  /** Pista del nivel con el número de elementos que entran. @param {any} n */
  function nivelPista(n) {
    if (!decl.ajustes?.elegirElementos) return n.hint;
    const cuantos = pack.all.filter((e) => (e.level || 1) <= n.id).length;
    return `${n.hint} · ${cuantos} ${decl.coleccion.cosa === 'marca' ? 'marcas' : 'elementos'}`;
  }

  // ---------- Ajustes (para adultos) ----------
  /** @param {string} label @param {string} key @param {any[]} values @param {(v: any) => string} [fmt] @param {(v: any) => void} [onSet] @param {() => any} [getter] */
  function segmented(label, key, values, fmt = String, onSet, getter) {
    const get = getter || (() => settings.get(key));
    const group = el('div.segmented', { role: 'radiogroup', 'aria-label': label });
    const paint = () => group.querySelectorAll('button').forEach((/** @type {HTMLElement} */ b) =>
      b.setAttribute('aria-checked', String(String(get()) === b.dataset.v)));
    values.forEach((v) => group.append(el('button', {
      type: 'button', role: 'radio', dataset: { v: String(v) },
      onclick: () => { onSet ? onSet(v) : settings.set(key, v); paint(); },
    }, fmt(v))));
    paint();
    return el('div.setting', {}, el('span.setting-label', {}, label), group);
  }

  /** @param {string} label @param {boolean} valor @param {(v: boolean) => void} onChange */
  function toggle(label, valor, onChange) {
    const input = el('input', { type: 'checkbox', checked: valor, onchange: (/** @type {any} */ e) => onChange(e.target.checked) });
    return el('label.setting.toggle', {}, el('span.setting-label', {}, label), input);
  }

  function renderSettings() {
    const voiceSelect = el('select', { onchange: (/** @type {any} */ e) => settings.set('voice', e.target.value) });
    const fillVoices = () => {
      const vs = spanishVoices();
      voiceSelect.replaceChildren(el('option', { value: '' }, 'Automática (español)'),
        ...vs.map((v) => el('option', { value: v.name, selected: v.name === settings.get('voice') }, `${v.name} (${v.lang})`)));
    };
    fillVoices();
    if (hasSpeech) speechSynthesis.addEventListener('voiceschanged', fillVoices);

    const prueba = decl.ajustes?.probarVoz;
    const nombreInput = el('input.name-input', { type: 'text', value: perfil.nombre, maxlength: 20, placeholder: 'Nombre del niño o niña', autocomplete: 'off' });
    nombreInput.addEventListener('change', () => { perfil.nombre = nombreInput.value; });

    view.replaceChildren(el('div.settings-wrap', {},
      el('h2', {}, 'Juegos'),
      segmented('Opciones para elegir', 'options', [2, 3, 4]),
      segmented('Piezas del puzle', 'puzzle', [2, 3, 4], (v) => `${v * v}`),
      segmented('Parejas', 'pairs', [3, 4, 6, 8]),
      el('h2', {}, 'Voz y sonido'),
      segmented('Velocidad de la voz', 'rate', [0.7, 0.85, 1], (v) => (/** @type {any} */ ({ 0.7: 'Lenta', 0.85: 'Normal', 1: 'Rápida' }))[v]),
      el('div.setting', {}, el('span.setting-label', {}, 'Voz'), voiceSelect),
      prueba ? el('button.btn', { type: 'button', onclick: () => sayItem(pack.byId[prueba.id], prueba.frase) }, '🔊 Probar voz') : null,
      hasSpeech ? null : el('p.warn', {}, 'Este navegador no tiene voz. Prueba con Chrome, Edge o Safari.'),
      toggle('Efectos de sonido', !!settings.get('sounds'), (v) => settings.set('sounds', v)),
      toggle('Animaciones mínimas', !!settings.get('calm'), (v) => { settings.set('calm', v); applyCalm(); }),
      decl.ajustes?.elegirElementos ? selectorElementos() : null,
      el('h2', {}, 'Niño o niña'),
      el('div.setting', {}, el('span.setting-label', {}, 'Nombre'), nombreInput),
      ...ajustesParentales(),
      el('h2', {}, 'App'),
      el('p.muted', {}, esApp() ? '✅ Funcionando como app instalada.' : 'Instálala para abrirla desde la pantalla de inicio, a pantalla completa y sin conexión.'),
      el('mm-instalar'),
      el('h2', {}, 'Progreso'),
      el('button.btn', { type: 'button', onclick: () => {
        if (confirm(`¿Borrar todos los ${pack.premio.varios}?`)) { resetStars(); alert('Borrado.'); }
      } }, `🗑️ Borrar ${pack.premio.varios}`),
      el('a.btn.btn-primary.done', { href: '#/' }, '✔ Listo'),
    ));
  }

  /** Control parental: puerta de Ajustes, tiempo de juego, pantalla completa y bloqueo del sistema. */
  function ajustesParentales() {
    const pinBox = el('div.pin-box', { hidden: perfil.parental.puerta !== 'pin' || !!perfil.parental.pinHash });
    const pinInput = el('input.name-input', { type: 'password', inputmode: 'numeric', maxlength: 4, placeholder: '4 cifras', autocomplete: 'off' });
    pinBox.append(el('span.setting-label', {}, 'Nuevo PIN'), pinInput,
      el('button.btn', { type: 'button', onclick: async () => {
        if (!/^\d{4}$/.test(pinInput.value)) { alert('El PIN tiene que tener 4 cifras.'); return; }
        await guardarPin(pinInput.value); pinInput.value = ''; pinBox.hidden = true; alert('PIN guardado.');
      } }, 'Guardar PIN'));
    const puertas = ['pulsacion', 'pin', 'suma'];
    return [
      el('h2', {}, 'Control parental'),
      segmented('Entrar en Ajustes', '', puertas, (v) => ({ pulsacion: 'Mantener pulsado', pin: 'PIN', suma: 'Una suma' })[v],
        (v) => { perfil.setParental({ puerta: v }); pinBox.hidden = !(v === 'pin' && !perfil.parental.pinHash); },
        () => perfil.parental.puerta),
      pinBox,
      perfil.parental.pinHash ? el('button.btn', { type: 'button', onclick: () => { pinBox.hidden = false; } }, '🔑 Cambiar PIN') : null,
      segmented('Tiempo de juego', '', [0, 15, 30, 45, 60], (v) => (v ? `${v} min` : 'Sin límite'),
        (v) => { perfil.setParental({ limite: v }); sessionStorage.removeItem('mi-mundo:inicio-sesion'); vigilarTiempo(); },
        () => perfil.parental.limite),
      toggle('Pantalla completa al empezar', perfil.parental.pantallaCompleta, (v) => perfil.setParental({ pantallaCompleta: v })),
      el('h2', {}, 'Bloquear el dispositivo'),
      guiaBloqueo(),
    ];
  }

  /** Mi Garaje: elegir qué elementos aparecen (mínimo 4). */
  function selectorElementos() {
    const chosen = new Set(settings.get('brands') || pack.all.map((b) => b.id));
    const count = el('span.muted');
    const save = () => {
      settings.set('brands', chosen.size === pack.all.length ? null : [...chosen]);
      count.textContent = `${chosen.size} de ${pack.all.length}`;
    };
    const grid = el('div.brand-picker');
    const paint = () => grid.replaceChildren(...pack.all.map((b) =>
      el('button.brand-pick', {
        type: 'button', 'aria-pressed': String(chosen.has(b.id)), 'aria-label': b.name,
        onclick: (/** @type {any} */ e) => {
          if (chosen.has(b.id)) { if (chosen.size > 4) chosen.delete(b.id); } else chosen.add(b.id);
          e.currentTarget.setAttribute('aria-pressed', String(chosen.has(b.id)));
          save();
        },
      }, el('img', { src: pack.imgUrl(b), alt: '' }), el('span', {}, b.name))));
    paint(); save();
    return el('div', {},
      el('h2', {}, `Qué ${decl.coleccion.cosa === 'marca' ? 'marcas' : 'elementos'} aparecen `, count),
      el('p.muted', {}, 'Toca para quitar o poner. Mínimo 4.'),
      el('div.row', {}, el('button.btn', { type: 'button', onclick: () => { pack.all.forEach((b) => chosen.add(b.id)); save(); paint(); } }, 'Todas')),
      grid);
  }

  // ---------- Pantalla «¡Vamos!» ----------
  // El primer toque activa la voz y el sonido (obligatorio en móviles) y la pantalla completa.
  function startOverlay() {
    if (new URLSearchParams(location.search).has('captura')) return; // capturas para la tienda y pruebas
    const go = el('button.btn.btn-primary.btn-huge', { id: 'go', type: 'button' }, '¡Vamos!');
    const overlay = el('div.start-overlay', { id: 'start' },
      el('div.start-card', {},
        el('div.start-car', { 'aria-hidden': 'true' }, decl.progreso.icono),
        el('h2', {}, decl.nombre),
        go));
    document.body.append(overlay);
    go.addEventListener('click', () => {
      unlockAudio();
      unlockSpeech();
      pantallaCompleta();
      sfx.honk();
      overlay.classList.add('hide');
      setTimeout(() => overlay.remove(), 400);
      const id = location.hash.replace(/^#\/?/, '');
      const j = decl.juegos.find((x) => idDe(x) === id);
      speak(j ? j.decir || j.titulo : decl.saludos.inicio.replace('¡Hola!', `¡Hola${coletilla()}!`));
    }, { once: true });
    go.focus();
  }

  window.addEventListener('hashchange', route);
  atraparAtras();
  await route();
  startOverlay();
  vigilarTiempo();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const registrar = () => navigator.serviceWorker.register('./sw.js').catch(() => {});
    // El motor puede terminar de arrancar después del evento «load»
    if (document.readyState === 'complete') registrar(); else window.addEventListener('load', registrar);
  }
}
