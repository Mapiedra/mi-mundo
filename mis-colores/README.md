# Mis Colores 🎨

PWA para **reconocer, nombrar y usar los colores**, con voz en español. Pensada para un niño con autismo: interfaz
predecible, botones grandes, sin tiempo ni «perder». Es parte de [Mi Mundo](https://mapiedra.github.io/mi-mundo/) y
usa su motor común (`../core/`).

**Web:** https://mapiedra.github.io/mi-mundo/mis-colores/

## Colores y ayuda
- **Colores:** Primeros (rojo, azul, amarillo, verde) · Más colores (naranja, morado, rosa, marrón) · Negro, blanco y
  gris · Todos · Claro y oscuro (azul y verde).
- **Ayuda:** ⭐ Con ayuda (pocas opciones y brilla la buena) · ⭐⭐ Con pista · ⭐⭐⭐ Yo solo · ⭐⭐⭐⭐ Reto (dos cosas a la
  vez y colores parecidos). En todos, al segundo fallo brilla la respuesta buena.

## Juegos
1. **Píntalo:** «Pinta la pelota de rojo». Se toca el bote y se pinta; si es otro color, se ve y se oye cuál ha sido.
2. **Escucha y toca:** el color o, en el Reto, «el coche rojo».
3. **¿De qué color es?:** en el Reto, la cosa está sin pintar y hay que acordarse.
4. **Cada uno a su cubo:** arrastrando o tocando el cubo.
5. **Busca lo rojo:** tocar todas las cosas de un color.
6. **Mezcla colores:** mirar qué sale, adivinarlo o, en el Reto, elegir los dos que hacen falta.
7. **Mis colores:** todos, con sus estrellas; desde cada uno se puede ir a pintar.

**Pintar libre** (`#/free`, botón al acabar Píntalo): cuatro láminas, sin preguntas ni estrellas.

## Para que un color no se confunda con otra cosa
- El acierto y la pista son un borde oscuro y un ✔, no verde ni naranja. La opción descartada se tapa: si se volviera
  pálida, un rojo parecería rosa.
- Los colores que se parecen solo salen juntos en el Reto.
- Solo hay cosas que todo el mundo ve de un color: ni manzanas ni flores. Tampoco la fruta naranja.
- En Ajustes: «Evitar colores que se confunden» (no junta los pares que casi se igualan con daltonismo) y «Nombre
  debajo de cada color». La app no diagnostica nada.

## Cómo está hecho
- `paquete.js`: la declaración para el motor. Escuchar y ¿De qué color es? son juegos genéricos de `../core/juegos/`.
- `datos/colores.js`: tonos, pasos, parecidos y mezclas. `datos/cosas.js`: lo que se pinta y lo que tiene su color.
  `datos/laminas.js`: las láminas de pintar libre.
- `componentes/dibujos.js`: todos los dibujos, propios, en SVG de 200×200. Lo que se pinta lleva `class="p"`.
- `frases.js` (concordancia) y `preguntas.js` (qué se ofrece): sin pantalla, para probarlos aparte.
- `#/lab` muestra todos los tonos y dibujos, para revisarlos.
- `scripts/make-icons.mjs` y `make-social.mjs`: iconos y miniatura (ejecutar desde la raíz de Mi Mundo).
- Prueba: `node --experimental-websocket scripts/pruebas/colores.mjs`.

Desarrollo, publicación y créditos: ver el [README de Mi Mundo](../README.md).
