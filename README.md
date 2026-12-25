# Mi Mundo 🌍

Centro de juegos gratis, con voz en español, pensado para niños con autismo. Es una PWA:
se instala desde el navegador, funciona sin conexión y no pasa por ninguna tienda de apps.

**Web:** https://mapiedra.github.io/mi-mundo/

| Juego | Carpeta | Dirección |
|---|---|---|
| Centro «Mi Mundo» | `/` | https://mapiedra.github.io/mi-mundo/ |
| 🔤 Letras · Mis Letras | `mis-letras/` | https://mapiedra.github.io/mi-mundo/mis-letras/ |
| 📝 Palabras · Mis Palabras | `mis-palabras/` | https://mapiedra.github.io/mi-mundo/mis-palabras/ |
| ✍️ Números · Mis Números | `mis-numeros/` | https://mapiedra.github.io/mi-mundo/mis-numeros/ |
| 🎨 Colores · Mis Colores | `mis-colores/` | https://mapiedra.github.io/mi-mundo/mis-colores/ |
| 📦 Conceptos · Mis Conceptos | `mis-conceptos/` | https://mapiedra.github.io/mi-mundo/mis-conceptos/ |
| 🔺 Formas · Mis Formas | `mis-formas/` | https://mapiedra.github.io/mi-mundo/mis-formas/ |
| 🚗 Coches · Mi Garaje de Marcas | `mi-garage/` | https://mapiedra.github.io/mi-mundo/mi-garage/ |
| 🌍 Banderas · Mi Pasaporte | `mi-pasaporte/` | https://mapiedra.github.io/mi-mundo/mi-pasaporte/ |

La primera vez, el centro pregunta el nombre del niño y pasa a llamarse «El mundo de Miguel». Cada juego
se puede usar e instalar por separado, o todos juntos desde el centro.

## Cómo está hecho
Sin compilación ni librerías: HTML, CSS y JavaScript (módulos ES), con tipos en comentarios (JSDoc +
`// @ts-check`) para que VS Code avise de errores y autocomplete.

```
index.html  mundo.js  sw.js  manifest.webmanifest   ← centro «Mi Mundo»
core/                    ← el motor, común a todos los juegos
  motor.js               arranca un paquete: barra, rutas, inicio, niveles y zonas, ajustes, instalar…
  paquete.js             convierte la declaración (paquete.js de cada juego) en lo que usan los juegos
  tipos.d.js             tipos JSDoc: Paquete, JuegoDecl, Coleccion, Nivel, Zona…
  juegos/                tipos de juego genéricos: elegir, escuchar, categoria, puzle, parejas, escribir, album
                         y piezas para los propios: pizarra (trazar con el dedo) y tren
  componentes/           Web Components: mm-barra, mm-progreso, mm-opcion, mm-casilla, mm-selector,
                         mm-fin-ronda, mm-instalar, mm-tarjeta; trazo.js (seguir el dedo por un dibujo);
                         arrastre.js (llevar una pieza con el dedo o tocando);
                         letras.js (letras y palabras dibujadas con sus trazos)
  datos/letras.js        los trazos de las letras, comunes a Mis Letras y Mis Palabras
  lib/                   voz, sonidos, almacén, perfil (nombre del niño), control parental, ajuste a pantalla…
  plantilla.css          estética común (cada juego solo cambia su paleta y la forma de sus imágenes)
  simbolos.css           lo común de Números, Letras y Palabras: pizarra, baldosas, tren y laboratorio
  letras.css             letras y palabras dibujadas (Letras y Palabras)
  sw-core.js             lógica común de los service workers
mi-garage/  mi-pasaporte/  mis-numeros/  mis-letras/  mis-palabras/  mis-colores/  mis-conceptos/  mis-formas/   ← cada juego: paquete.js + datos + imágenes (+ juegos propios si hace falta)
scripts/                 generadores de iconos y miniaturas; scripts/pruebas/ para capturas de comparación
```

### Un juego es una declaración
Todo Mi Garaje es esto (resumido, ver `mi-garage/paquete.js`):

```js
export default {
  id: 'mi-garage', nombre: 'Mi Garaje de Marcas', corto: 'Mi Garaje', clave: 'mi-garage:v1',
  forma: 'cuadrada',                                   // imágenes cuadradas ('rect' = 4:3, como banderas)
  tema: { principal: '#2e6da4', suave: '#dce8f3', borde: '#bcd3e9' },
  coleccion: { cargar: …, imagen: (m) => `assets/logos/${m.slug}.png`, cosa: 'marca',
               premio: { uno: 'estrella', varios: 'estrellas', icono: '⭐' } },
  progreso: { icono: '🚗', meta: '🏁' },
  niveles: [ … ],
  juegos: [
    { id: 'quiz', tipo: 'elegir', titulo: '¿Cuál es?', icono: '🔤', color: 'blue', pista: 'Mira el logo y elige el nombre' },
    { id: 'puzzle', tipo: 'puzle', … },
    …
  ],
};
```

Lo que no es genérico se escribe como **juego propio**: `{ tipo: 'propio', modulo: './juegos/donde.js', … }`.
El módulo exporta `mount(view, ctx)` y usa las mismas piezas del motor (`core/juegos/comun.js`). Así están
«¿Dónde está?» (con el globo `<mm-globo>`) y el álbum «Mi pasaporte».

**Mis Números** es el caso contrario: no tiene imágenes y todos sus juegos son propios (trazar con el dedo,
contar, el tren…), con sus piezas en `mis-numeros/comun.js` y el trazo del motor (`core/componentes/trazo.js`). Del motor
usa la carcasa, el inicio (los bloques de números hacen de zonas y la ayuda de niveles), los ajustes
(declara sus propias secciones), el control parental, la instalación y el modo sin conexión. Además declara:
- `#/juego/número` (por ejemplo `#/trace/7`): el número llega al juego como `ctx.param`.
- `oculto: true`: juegos sin tarjeta (`#/record`, que se abre desde «Escribe el número», y `#/lab`, el
  laboratorio de trazos); `principal: true`: tarjeta destacada.
- `ajustes.secciones`, `ajustes.comunes`, `ajustes.borrar`, `textoNiveles`, `zonas.clave` y `progreso.extra`
  (ver `core/tipos.d.js`).

**Mis Letras** mezcla los dos: «Escucha y toca» y «Parejas» son genéricos y el resto, propios. Además declara:
- `variante`: el tercer botón del inicio (ABC / abc).
- `coleccion.dibujo`: cada elemento se dibuja (con los mismos trazos que se repasan) en vez de cargar una imagen.
- `coleccion.parecidosDesde`: nivel desde el que las opciones incorrectas son las que se parecen.
- `opciones.segunda` en «Parejas»: la segunda carta es otra (la minúscula de cada mayúscula).
- `#/juego/texto` (por ejemplo `#/trace/ñ`): el texto llega al juego como `ctx.arg`.

**Mis Palabras** usa casi todo lo anterior y añade:
- «escribir» por piezas (`opciones.piezas`, `dibujar`, `decirPieza`, `modelo`, `sobran`): sílabas o letras dibujadas.
- `opciones.imagen` en «escuchar» y `opciones.primera` en «parejas»: la palabra escrita en vez del dibujo.
- `coleccion.completar`: si un grupo es pequeño, las opciones incorrectas salen de toda la colección.
- Cuarto nivel de la pizarra: de memoria, sin silueta hasta que se falla.
- Ajuste `{ tipo: 'modulo', modulo: './ajustes/familia.js' }`: una sección hecha por la app (exporta `montar(caja)`);
  `pack.recargar()` vuelve a cargar la colección.

**Mis Conceptos** compara escenas parecidas y añade:
- `opciones.preguntas(n, ctx)` en «escuchar» y «elegir»: la app da las preguntas ya hechas (`Pregunta` en
  `core/tipos.d.js`), con sus dibujos y frases, y el motor pone la pantalla, la voz, la ayuda y las estrellas.
- Arrastrar o tocar (`core/componentes/arrastre.js`, que también usa Mis Colores).

### Añadir un juego nuevo
1. Crear la carpeta (por ejemplo `mis-colores/`) con `index.html` (copiar el de `mi-garage/`), `paquete.js`, sus datos e imágenes,
   `manifest.webmanifest`, `sw.js` (dos líneas, como el de Mi Garaje) e iconos (`scripts/make-icons.mjs`).
2. Si necesita algo propio, un juego propio y, si conviene, un componente propio (como el globo de Mi Pasaporte).
3. Añadirlo a la lista `JUEGOS` de `mundo.js` y a `excluir` en `sw.js` (centro).
4. En `.github/workflows/pages.yml`, añadir la carpeta a la copia.

## Control parental
En Ajustes (del centro o de cualquier juego):
- **Entrar en Ajustes:** pulsación larga de 2 s, PIN de 4 cifras (se guarda solo su huella SHA-256) o una suma.
- **Tiempo de juego:** límite por sesión con aviso de voz 2 minutos antes y pantalla de descanso que solo
  quita un adulto.
- **Pantalla completa** al empezar; el botón «atrás» no saca de la app.
- **Pantalla «¡Vamos!»** (`core/lib/entrada.js`): sale al abrir Mi Mundo o un juego suelto; ese toque activa la voz,
  el sonido y la pantalla completa. Al pasar del centro a un juego, o al volver, se entra directamente.
- **Volver a Mi Mundo:** en el inicio de cada app sale 🌍 si se llegó desde el centro o si en el dispositivo ya se usa
  Mi Mundo (hay nombre), también al entrar por un acceso directo o por el icono de la app. Dentro de un juego, 🏠 lleva a ese inicio.
- **Juegos que aparecen** en el centro.
- **Bloquear el dispositivo:** una web no puede impedir salir con el botón de inicio; el sistema sí, gratis:
  «Fijar pantalla» (Android) o «Acceso Guiado» (iPhone/iPad). La guía está en Ajustes.

## Desarrollo
```bash
npm install        # solo para regenerar iconos y miniaturas (sharp)
npm start          # sirve C:\dev en http://localhost:5175 → abrir /mi-mundo/
npx -p typescript tsc -p jsconfig.json   # comprobar los tipos (sin compilar nada)
```
- Al cambiar archivos, sube `version` en el `sw.js` de cada app afectada (y del centro) para que los
  dispositivos instalados se actualicen.
- Pruebas con Edge, con el servidor en marcha (`node --experimental-websocket scripts/pruebas/…`):
  - `foto.mjs <carpeta>`: capturas repetibles de todas las apps; `foto.mjs --comparar <antes> <después>` dice qué cambia.
  - `trazos.mjs`: un dedo simulado repasa todas las cifras, letras, tildes y sílabas, y comprueba que no se puede atajar.
  - `juegos.mjs`: partidas completas de Mis Letras en todos los niveles y formas.
  - `palabras.mjs [write,listen…]`: revisa la lista de Mis Palabras y juega partidas completas de sus siete juegos, también con palabras de la familia. Con nombres de juego se puede repartir en varios procesos.
  - `colores.mjs [paint,sort… · datos · frases]`: revisa los tonos (que se distingan y que los avisos no los cambien), las frases y los dibujos de Mis Colores y juega partidas completas en los cuatro niveles y los cinco pasos. Con `PAGINAS=14` va más deprisa.
  - `conceptos.mjs [put,listen… · datos · frases]`: revisa los datos, frases y escenas de Mis Conceptos (que ninguna pregunta tenga dos respuestas) y juega partidas completas de sus siete juegos, arrastrando y tocando.
  - `formas.mjs [reglas,trace,fit,listen,name,find,build,memory,album,cuerpos]`: revisa las preguntas y los dibujos de Mis Formas (una sola respuesta verdadera, planas y cuerpos sin mezclar) y juega partidas completas en los cuatro niveles, arrastrando y tocando.
  - `sin-conexion.mjs`: instala cada app con lo que se publica, apaga el servidor y comprueba que sigue abriendo.
- Cada `push` a `main` se publica en GitHub Pages (`.github/workflows/pages.yml`).

## Créditos
- Dibujos de Mis Colores: propios.
- Pictogramas de Mis Conceptos: Autor pictogramas: Sergio Palao. Origen: ARASAAC (http://www.arasaac.org). Licencia: CC (BY-NC-SA). Propiedad: Gobierno de Aragón (España). Las escenas que los combinan con dibujos propios se comparten con la misma licencia (ver `mis-conceptos/assets/LICENCIA.md`).
- Logotipos: [car-logos-dataset](https://github.com/filippofilip95/car-logos-dataset) (marcas registradas de sus dueños; uso educativo sin ánimo de lucro).
- Países: [mledoze/countries](https://github.com/mledoze/countries) (ODbL). Banderas: [flag-icons](https://github.com/lipis/flag-icons) (MIT) y Wikimedia Commons.
- Cifras de Mis Números: dibujadas a mano como se enseñan en España (1 con pico, 4 abierto, 7 sin raya). Letras de Mis Letras y Mis Palabras: dibujadas a mano, de imprenta.
- Mapas: [Natural Earth](https://www.naturalearthdata.com/) (dominio público) y [es-atlas](https://github.com/martgnz/es-atlas) (datos © IGN, CC BY 4.0).
