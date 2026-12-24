// Service worker del centro Mi Mundo. Además de guardar el centro para usarlo sin conexión,
// sirve el manifest con el nombre del niño («El mundo de Miguel») para que, donde el sistema
// lo respete, el icono instalado lleve su nombre.
importScripts('core/sw-core.js');

const BASE_MANIFEST = new URL('manifest.webmanifest', self.registration.scope).href;

self.mmServiceWorker({
  id: 'mi-mundo',
  version: 'v10',
  sinMotor: true,
  excluir: ['mi-garage/', 'mi-pasaporte/', 'mis-numeros/', 'mis-letras/', 'mis-palabras/', 'mis-colores/', 'mis-conceptos/', 'mis-formas/'], // cada juego tiene su propio service worker
  archivos: [
    './', 'index.html', 'manifest.webmanifest', 'mundo.js', 'favicon.ico',
    'core/plantilla.css', 'core/lib/dom.js', 'core/lib/almacen.js', 'core/lib/voz.js', 'core/lib/sonidos.js',
    'core/lib/perfil.js', 'core/lib/entrada.js', 'core/lib/parental.js', 'core/componentes/mm-instalar.js', 'core/componentes/mm-barra.js',
    'core/componentes/mm-tarjeta.js',
    'assets/icons/icon.svg', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/maskable-192.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
    'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  ],
  responder: async (req) => {
    if (req.url.split('?')[0] !== BASE_MANIFEST) return null;
    const perfil = await caches.open('mi-mundo-perfil').then((c) => c.match('perfil.json')).then((r) => (r ? r.json() : {})).catch(() => ({}));
    const base = await fetch(req).catch(() => null) || await caches.match('manifest.webmanifest', { ignoreSearch: true });
    if (!base || !perfil.nombre) return base || null;
    const m = await base.clone().json();
    m.name = `El mundo de ${perfil.nombre}`;
    m.short_name = `Mundo de ${perfil.nombre}`.slice(0, 24);
    return new Response(JSON.stringify(m), { headers: { 'Content-Type': 'application/manifest+json' } });
  },
});
