// Service worker de Mis Colores: la lógica común está en ../core/sw-core.js.
// Al cambiar cualquier archivo (también del motor), sube la versión para que se actualice.
importScripts('../core/sw-core.js');

self.mmServiceWorker({
  id: 'mis-colores',
  version: 'v2',
  archivos: [
    './', 'index.html', 'manifest.webmanifest', 'paquete.js', 'estilos.css', 'comun.js', 'frases.js', 'preguntas.js', 'favicon.ico',
    'datos/colores.js', 'datos/cosas.js', 'datos/laminas.js', 'componentes/dibujos.js',
    'juegos/pintar.js', 'juegos/cubos.js', 'juegos/buscar.js', 'juegos/mezclar.js', 'juegos/album.js', 'juegos/libre.js', 'juegos/lab.js',
    // Del motor, solo la usan esta app y Mis Conceptos: va aquí para no subir la versión de las demás apps
    '../core/componentes/arrastre.js',
    'assets/icons/icon.svg', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/maskable-192.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
    'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  ],
});
