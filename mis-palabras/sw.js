// Service worker de Mis Palabras: la lógica común está en ../core/sw-core.js.
// Al cambiar cualquier archivo (también del motor), sube la versión para que se actualice.
importScripts('../core/sw-core.js');

self.mmServiceWorker({
  id: 'mis-palabras',
  version: 'v1',
  archivos: [
    './', 'index.html', 'manifest.webmanifest', 'paquete.js', 'estilos.css', 'comun.js', 'favicon.ico',
    'datos/palabras.js', 'datos/silabas.js', 'datos/familia.js', 'ajustes/familia.js',
    'juegos/escribir.js', 'juegos/falta.js', 'juegos/album.js', 'juegos/lab.js',
    'assets/icons/icon.svg', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/maskable-192.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
    'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  ],
});
