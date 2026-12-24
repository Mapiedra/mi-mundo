// Service worker de Mis Conceptos: la lógica común está en ../core/sw-core.js.
// Al cambiar cualquier archivo (también del motor), sube la versión para que se actualice.
importScripts('../core/sw-core.js');

self.mmServiceWorker({
  id: 'mis-conceptos',
  version: 'v2',
  archivos: [
    './', 'index.html', 'manifest.webmanifest', 'paquete.js', 'estilos.css', 'comun.js', 'preguntas.js', 'favicon.ico',
    'datos/conceptos.js', 'datos/objetos.js', 'datos/medidas.js', 'datos/escenas/todas.js', 'datos/escenas/piezas.js',
    'datos/escenas/donde.js', 'datos/escenas/como.js', 'datos/escenas/cuanto.js', 'datos/escenas/estado.js',
    'datos/escenas/pasa.js', 'datos/escenas/cuando.js', 'datos/escenas/siento.js',
    'componentes/escena.js', '../core/componentes/arrastre.js',
    'juegos/poner.js', 'juegos/clasificar.js', 'juegos/mirar.js', 'juegos/album.js', 'juegos/lab.js', 'assets/LICENCIA.md',
    'assets/icons/icon.svg', 'assets/icons/icon-96.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
    'assets/icons/maskable-192.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
    'assets/icons/favicon-16.png', 'assets/icons/favicon-32.png',
  ],
  // Los pictogramas se leen de la lista de la licencia (la genera scripts/fetch-pictos.mjs), así no hay dos listas.
  extra: async () => {
    const text = await (await fetch('assets/LICENCIA.md')).text();
    return [...text.matchAll(/^\| ((?:pictos|objetos)\/[\w-]+\.png) /gm)].map((m) => `assets/${m[1]}`);
  },
});
