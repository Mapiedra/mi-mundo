// Service worker de Mi Pasaporte: la lógica común está en ../core/sw-core.js.
// Al cambiar cualquier archivo (también del motor), sube la versión para que se actualice.
importScripts('../core/sw-core.js');

self.mmServiceWorker({
  id: 'mi-pasaporte',
  version: 'v11',
  archivos: [
    './', 'index.html', 'manifest.webmanifest', 'paquete.js', 'datos/countries.js', 'datos/zonas.js',
    'juegos/donde.js', 'juegos/pasaporte.js', 'componentes/mm-globo.js', 'data/world.json', 'favicon.ico',
    'assets/icons/icon.svg', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/maskable-192.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
    'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  ],
  // Las banderas se leen de la lista de países, así no hay que mantener dos listas.
  extra: async () => {
    const text = await (await fetch('datos/countries.js')).text();
    return [...text.matchAll(/"code":"([a-z-]+)"(?:,"ext":"(\w+)")?/g)].map((m) => `assets/flags/${m[1]}.${m[2] || 'svg'}`);
  },
});
