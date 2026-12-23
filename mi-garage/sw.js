// Service worker de Mi Garaje: la lógica común está en ../core/sw-core.js.
// Al cambiar cualquier archivo (también del motor), sube la versión para que se actualice.
importScripts('../core/sw-core.js');

self.mmServiceWorker({
  id: 'mi-garage',
  version: 'v12',
  archivos: [
    './', 'index.html', 'manifest.webmanifest', 'paquete.js', 'datos/marcas.js', 'favicon.ico',
    'assets/icons/icon.svg', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/maskable-192.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
    'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  ],
  // Los logotipos se leen de la lista de marcas, así no hay que mantener dos listas.
  extra: async () => {
    const text = await (await fetch('datos/marcas.js')).text();
    return [...text.matchAll(/slug: '([^']+)'/g)].map((m) => `assets/logos/${m[1]}.png`);
  },
});
