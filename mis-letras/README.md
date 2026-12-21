# Mis Letras 🔤

PWA para **escribir el abecedario con el dedo** y jugar con las letras, en mayúsculas y minúsculas de imprenta,
con voz en español. Pensada para un niño con autismo: interfaz predecible, colores suaves, botones grandes, sin
tiempo ni «perder». Es parte de [Mi Mundo](https://mapiedra.github.io/mi-mundo/) y usa su motor común (`../core/`).

**Web:** https://mapiedra.github.io/mi-mundo/mis-letras/

## Letras, ayuda y forma
En la pantalla de inicio hay tres botones:

- **Letras:** Vocales · B C D F G · H J K L M · N Ñ P Q R · S T V W X Y Z · Todas.
- **Ayuda:** ⭐ Con ayuda (demostración, flechas y camino ancho) · ⭐⭐ Un poco (flechas al principio y letras
  parecidas entre las opciones) · ⭐⭐⭐ Yo solo (solo la silueta y camino estrecho).
- **ABC / abc:** mayúsculas o minúsculas. Las estrellas se guardan por separado: `A` y `a` son dos letras.

## Juegos
1. **Escribe la letra:** se elige una de las 27 (o «🎲 Al azar») y se repasa con el dedo. Al terminar salen su palabra
   («la eme, de mano») y sus dos formas (M m), y «Siguiente ➜» lleva a la letra siguiente.
2. **Escucha y toca:** la voz dice una letra y hay que tocarla.
3. **¿Por qué letra empieza?:** se ve y se oye una palabra y se elige su primera letra. Nunca salen juntas letras que
   suenan igual (B/V, C/K/Q, C/S/Z, G/J…): es un juego de oído, no de ortografía. La Ñ y la X no se preguntan.
4. **El tren:** qué letra viene, cuál falta u ordenar los vagones. Con «Vocales», el tren es A E I O U.
5. **Parejas:** juntar cada letra grande con su pequeña. Sin ayuda, las dos cartas no comparten color.
6. **Escribe tu nombre:** repasa su nombre letra a letra (con tildes). El nombre se pone en Ajustes. Las estrellas
   van a la letra sin tilde.
7. **Mis letras:** el abecedario con las estrellas ganadas; al tocar una se oye, se ve su palabra y se puede escribir.

Ajustes para adultos: mantener pulsado el engranaje ⚙️ 2 segundos.

## Cómo está hecho
- `paquete.js`: la declaración para el motor. «Escucha y toca» y «Parejas» son juegos genéricos de `../core/juegos/`.
- `../core/datos/letras.js` (compartido con Mis Palabras): las 54 letras y las vocales con tilde, dibujadas a mano. Cada letra es una lista de trazos en
  orden de escritura, y cada trazo va en el sentido en que se escribe. Un trazo sin longitud es un punto (la i).
- `datos/alfabeto.js`: la colección, los grupos y las letras que se parecen. `datos/palabras.js`: palabras y emojis.
- `juegos/`: los juegos propios; `comun.js`: dibujar letras y palabras enteras.
- Las letras de botones, vagones y cartas usan los mismos trazos que se repasan, no la tipografía: la «a» que se
  toca es la misma que se escribe.
- `#/lab` muestra todas las letras con el orden, el sentido y el inicio de cada trazo, para revisarlas.
- `scripts/make-icons.mjs` y `make-social.mjs`: iconos y miniatura (ejecutar desde la raíz de Mi Mundo).

Desarrollo, pruebas, publicación y créditos: ver el [README de Mi Mundo](../README.md).
