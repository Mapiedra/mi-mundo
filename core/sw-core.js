// Lógica común de los service workers de Mi Mundo (se carga con importScripts desde el
// sw.js de cada app). Guarda la app entera para que funcione sin conexión y la actualiza
// en segundo plano. Cada app tiene su propia caché («<id>-<versión>»).
/* global self, caches, fetch, location, Response */

// Archivos del motor que usan todas las apps (rutas relativas a la carpeta de la app).
const MM_CORE = [
  '../core/plantilla.css', '../core/motor.js', '../core/paquete.js',
  '../core/lib/almacen.js', '../core/lib/voz.js', '../core/lib/sonidos.js', '../core/lib/dom.js', '../core/lib/entrada.js',
  '../core/lib/ronda.js', '../core/lib/ajuste.js', '../core/lib/perfil.js', '../core/lib/premios.js',
  '../core/lib/parental.js', '../core/lib/color.js',
  '../core/componentes/mm-barra.js', '../core/componentes/mm-progreso.js', '../core/componentes/mm-opcion.js',
  '../core/componentes/mm-casilla.js', '../core/componentes/mm-selector.js', '../core/componentes/mm-fin-ronda.js',
  '../core/componentes/mm-instalar.js', '../core/componentes/mm-tarjeta.js',
  '../core/juegos/comun.js', '../core/juegos/elegir.js', '../core/juegos/escuchar.js', '../core/juegos/categoria.js',
  '../core/juegos/puzle.js', '../core/juegos/parejas.js', '../core/juegos/escribir.js', '../core/juegos/album.js',
  // Trazar con el dedo y juegos de símbolos (números y letras)
  '../core/simbolos.css', '../core/componentes/trazo.js', '../core/juegos/pizarra.js', '../core/juegos/tren.js',
  // Letras y palabras dibujadas
  '../core/letras.css', '../core/datos/letras.js', '../core/componentes/letras.js',
];

/**
 * @param {{ id: string, version: string, archivos: string[], extra?: () => Promise<string[]>,
 *           sinMotor?: boolean, responder?: (req: Request) => Promise<Response|null> | null,
 *           excluir?: string[] }} o   excluir: carpetas (relativas al scope) que lleva otro service worker
 */
self.mmServiceWorker = function ({ id, version, archivos, extra, sinMotor, responder, excluir = [] }) {
  const CACHE = `${id}-${version}`;

  self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll([...archivos, ...(sinMotor ? [] : MM_CORE)]);
      if (extra) await cache.addAll(await extra());
      await self.skipWaiting();
    })());
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
      const keys = await caches.keys();
      // Solo versiones viejas de esta app («mi-garage-v5»…); otras cachés (p. ej. «mi-mundo-perfil») se respetan
      const esVieja = (k) => k !== CACHE && k.startsWith(`${id}-v`) && /^\d+$/.test(k.slice(id.length + 2));
      await Promise.all(keys.filter(esVieja).map((k) => caches.delete(k)));
      await self.clients.claim();
    })());
  });

  // Primero la caché (rápido y sin conexión); en segundo plano se actualiza.
  self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    const isFont = url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com';
    if (url.origin !== location.origin && !isFont) return;
    // Carpetas de otras apps (los juegos dentro del centro): las atiende su propio service worker
    if (excluir.some((p) => url.href.startsWith(new URL(p, self.registration.scope).href))) return;

    event.respondWith((async () => {
      if (responder) {
        const propia = await responder(req);
        if (propia) return propia;
      }
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req, { ignoreSearch: url.origin === location.origin });
      const network = fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
        return res;
      }).catch(() => null);
      if (cached) { event.waitUntil(network); return cached; }
      const res = await network;
      if (res) return res;
      if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    })());
  });
};
