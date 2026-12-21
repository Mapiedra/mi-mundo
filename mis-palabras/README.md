# Mis Palabras 📝

PWA para **escribir las primeras palabras con el dedo**, sílaba a sílaba, y jugar con ellas, con voz en español.
Es el paso siguiente a [Mis Letras](../mis-letras/README.md) y usa sus mismos trazos. Pensada para un niño con
autismo: interfaz predecible, colores suaves, botones grandes, sin tiempo ni «perder». Es parte de
[Mi Mundo](https://mapiedra.github.io/mi-mundo/) y usa su motor común (`../core/`).

**Web:** https://mapiedra.github.io/mi-mundo/mis-palabras/

## Palabras, ayuda y forma
En la pantalla de inicio hay tres botones:

- **Palabras** (159, de fáciles a difíciles): Primeras (mano, luna) · Cortas (gato, casa) · De tres (tomate) ·
  Más letras (sol, tren) · Con truco (coche, perro, queso) · Tilde y ñ (piña, león) · Largas (mariposa) ·
  Mi familia · Todas.
- **Ayuda:** ⭐ Con modelo (se ve la palabra, flechas y demostración) · ⭐⭐ Con pista (flechas al principio) ·
  ⭐⭐⭐ Yo solo (solo la silueta; opciones parecidas y piezas que sobran) · ⭐⭐⭐⭐ De memoria (se oye y se escribe
  sin silueta; si falla, la silueta aparece).
- **ABC / abc:** mayúsculas o minúsculas. La estrella es de la palabra, se escriba como se escriba.

## Juegos
1. **Escribe la palabra:** se elige un dibujo (o «🎲 Al azar») y se escribe sílaba a sílaba. Si las letras quedaran
   pequeñas para el dedo (móvil), va letra a letra. Al acabar se oye por sílabas y entera.
2. **Junta las sílabas** y 3. **Ordena las letras:** se tocan las piezas en orden.
4. **¿Qué falta?:** una vocal (⭐), una sílaba (⭐⭐), cualquier letra (⭐⭐⭐) o escribirla con el dedo (⭐⭐⭐⭐).
   Nunca se ofrecen juntas letras o sílabas que suenan igual (b/v, c/k/qu, c/s/z, g/j).
5. **Escucha y toca:** la voz dice una palabra y se toca la palabra escrita.
6. **Parejas:** juntar cada palabra con su dibujo.
7. **Mis palabras:** todas, por temas, con las estrellas ganadas y sus sílabas para tocarlas y oírlas.

En todos, al segundo fallo brilla la respuesta buena.

## Palabras de la familia
En Ajustes (mantener pulsado ⚙️ 2 segundos) se añaden hasta 30: nombres, mascotas, sitios… con una foto o un dibujo.
La app propone las sílabas y se pueden corregir. Salen en «Mi familia», con el nombre del niño, mamá y papá.
**Se quedan en el dispositivo:** el texto en `localStorage` y las fotos, recortadas a 256 px, en IndexedDB. No se
envían a ningún sitio y no se pasan de un dispositivo a otro. «Borrar estrellas» no las borra.

## Cómo está hecho
- `paquete.js`: la declaración para el motor. Sílabas, letras, escuchar y parejas son juegos genéricos de `../core/juegos/`.
- `datos/palabras.js`: las palabras, por pasos y temas (`'pa-to 🦆'`). Para añadir una basta con escribirla ahí; los
  dibujos son emojis del sistema de 2018 o antes y no se repiten. `paso` es la dificultad; el nivel es la ayuda.
- `datos/silabas.js`: parte en sílabas las palabras de la familia. `datos/familia.js`: las guarda, con sus fotos.
- `juegos/`: los juegos propios; `ajustes/familia.js`: el formulario; `comun.js`: dibujos, sílabas y cómo suenan.
- `#/lab` muestra todas las palabras con su dibujo, sus sílabas y su trazado, para revisarlas.
- `scripts/make-icons.mjs` y `make-social.mjs`: iconos y miniatura (ejecutar desde la raíz de Mi Mundo).

Desarrollo, pruebas, publicación y créditos: ver el [README de Mi Mundo](../README.md).
