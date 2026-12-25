// Service worker de Mis Formas: la lógica común está en ../core/sw-core.js.
// Al cambiar cualquier archivo (también del motor), sube la versión para que se actualice.
importScripts('../core/sw-core.js');

self.mmServiceWorker({
  id: 'mis-formas',
  version: 'v2',
  archivos: [
    './', 'index.html', 'manifest.webmanifest', 'paquete.js', 'estilos.css', 'comun.js', 'favicon.ico',
    '../core/componentes/arrastre.js', 'preguntas.js', 'datos/formas.js', 'datos/objetos.js', 'datos/construcciones.js', 'componentes/forma.js', 'componentes/objeto.js', 'componentes/tablero.js',
    'juegos/trazar.js', 'juegos/encajar.js', 'juegos/album.js', 'juegos/buscar.js', 'juegos/construir.js', 'juegos/hechas.js', 'juegos/lab.js',
    'assets/icons/icon.svg', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/maskable-192.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
    'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  ],
});
