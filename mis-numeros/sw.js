// Service worker de Mis Números: la lógica común está en ../core/sw-core.js.
// Al cambiar cualquier archivo (también del motor), sube la versión para que se actualice.
importScripts('../core/sw-core.js');

self.mmServiceWorker({
  id: 'mis-numeros',
  version: 'v5',
  archivos: [
    './', 'index.html', 'manifest.webmanifest', 'paquete.js', 'estilos.css', 'comun.js', 'favicon.ico',
    'datos/numeros.js', 'datos/cifras.js', 'datos/cosas.js', 'componentes/trazo.js', 'componentes/cantidad.js',
    'juegos/trazar.js', 'juegos/record.js', 'juegos/escuchar.js', 'juegos/contar.js', 'juegos/poner.js',
    'juegos/tren.js', 'juegos/parejas.js', 'juegos/album.js', 'juegos/lab.js',
    'assets/icons/icon.svg', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/maskable-192.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
    'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  ],
});
