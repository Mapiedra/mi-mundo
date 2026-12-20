# Mis Números ✍️

PWA para **escribir los números con el dedo** y jugar a contar, del 0 al 100, con voz en español. Pensada para
un niño con autismo: interfaz predecible, colores suaves, botones grandes, sin tiempo ni "perder". Es la
hermana de [Mi Garaje de Marcas](https://github.com/Mapiedra/mi-garage) y
[Mi Pasaporte](https://github.com/Mapiedra/mi-pasaporte), y comparte su base.

**Web:** https://mapiedra.github.io/mis-numeros/

## Números y ayuda
En la pantalla de inicio se elige **qué números** y **cuánta ayuda**:

- **Números:** del 0 al 9, del 10 al 19, del 20 al 29… del 90 al 100, o todos (0–100).
- **Ayuda:**
  1. ⭐ **Con ayuda**: demostración al empezar, línea de puntos con flechas y camino ancho.
  2. ⭐⭐ **Un poco**: flechas solo al principio del trazo y camino normal.
  3. ⭐⭐⭐ **Yo solo**: solo la silueta y el punto de inicio, y camino estrecho.

## Juegos
1. **Escribe el número**: se elige cualquier número (pestañas del 0 al 100) o «🎲 Al azar», y aparece su
   silueta grande para repasarla con el dedo. Un punto verde marca dónde empezar; el trazo se va pintando de
   color según se avanza por el camino. Al terminar, la voz dice el número, aparecen tantas cosas como indica
   y, hasta el 10, se cuentan en voz alta. Después, «Siguiente ➜» lleva al número siguiente (7 → 8 → 9…), y
   también se puede repetir o elegir otro.
   - **🏆 Modo récord** (botón en la pantalla de elegir número): números seguidos 1, 2, 3… sin pararse en el
     100, hasta el 9999. Sin vidas ni tiempo: se para con «🏁 Parar» y otro día se sigue desde donde lo dejó.
     Guarda el número más alto completado y celebra cuando se supera. Las cantidades solo salen hasta el 10.
2. **Escucha y toca**: la voz dice un número y hay que tocarlo.
3. **¿Cuántos hay?**: contar cosas (en filas de 5, o en columnas de diez) y elegir el número. Si se tocan,
   se cuentan en voz alta.
4. **Pon tantos**: poner en el aparcamiento tantas cosas como dice el número (con botón «+10» para los grandes).
5. **El tren**: ¿qué número viene ahora?, ¿cuál falta?, u ordenar los vagones.
6. **Parejas**: memoria que junta cada número con su cantidad.
7. **Mis números**: todos los números del 0 al 100 con las estrellas ganadas; desde ahí se puede escribir cualquiera.

Ajustes para adultos (incluido borrar estrellas y récord): mantener pulsado el engranaje ⚙️ 2 segundos (ancho del camino, demostración, colores,
opciones, voz…).

## Cómo funciona el trazado
- Las cifras están dibujadas a mano en `js/glyphs.js`, tal como se enseñan en el cole en España (**1 con pico,
  4 abierto, 7 sin raya**): cada cifra es una lista de trazos en orden de escritura y cada trazo va en el
  sentido en que se escribe. Los números de varias cifras se trazan de izquierda a derecha.
- `js/tracer.js` dibuja la silueta en SVG y sigue el dedo con Pointer Events. El progreso avanza solo hacia
  delante y siguiendo el camino (no se puede atajar), con una tolerancia generosa. Salirse no penaliza: lo
  pintado se queda. Tras dos intentos sin avanzar llegan la pista hablada y la demostración. Solo cuenta un
  dedo (la palma o un segundo dedo se ignoran).
- `?lab` muestra las 10 cifras con el orden, el sentido y el inicio de cada trazo, para revisarlas.

## Desarrollo
Sin compilación: HTML, CSS y JavaScript (módulos ES), sin librerías en la app.

```bash
npm install                    # solo para regenerar imágenes (sharp)
npm start                      # http://localhost:8175
node scripts/make-icons.mjs    # iconos de la app (a partir de assets/icons/icon.svg)
node scripts/make-social.mjs   # miniatura para compartir y favicon
```

- Al publicar cambios, sube `VERSION` en `sw.js` para que los dispositivos instalados se actualicen.
- Cada `push` a `main` se publica solo en GitHub Pages (`.github/workflows/pages.yml`).
- Los emojis para contar son los del sistema (`js/things.js`); no se descarga ninguna imagen.
