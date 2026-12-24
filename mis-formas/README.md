# Mis Formas 🔺

PWA para aprender **las formas** en español y con voz: dibujarlas con el dedo, encajarlas en su hueco, reconocerlas,
buscarlas en cosas de casa y construir con ellas. Pensada para un niño con autismo: interfaz predecible, colores suaves,
botones grandes, sin tiempo ni «perder». Es parte de [Mi Mundo](https://mapiedra.github.io/mi-mundo/) y usa su motor
común (`../core/`).

**Web:** https://mapiedra.github.io/mi-mundo/mis-formas/

## Formas y ayuda
En la pantalla de inicio hay dos botones:

- **Formas:** Las primeras (círculo, cuadrado, triángulo, rectángulo) · Nuevas (óvalo, rombo, estrella, corazón) ·
  Con más lados (semicírculo y los polígonos de 5, 6, 7, 8, 9, 10 y 12 lados) · Más formas (luna, gota, flecha, cruz, trapecio, romboide) ·
  Cuerpos (esfera, cubo, cilindro, cono, pirámide, prisma, octaedro, dodecaedro, icosaedro) · Todas (las veintidós planas).
- **Ayuda:** ⭐ Con ayuda (dos opciones, una pieza cada vez y brilla la buena) · ⭐⭐ Con pista · ⭐⭐⭐ Yo solo (formas que
  se parecen, con otros tamaños y dibujos) · ⭐⭐⭐⭐ Reto (de memoria, con giros y más opciones).

## Juegos
1. **Dibuja la forma:** se repasa con el dedo. Al cerrarla se rellena y sale una cosa que la tiene.
2. **Encaja la forma:** cada pieza a su hueco, arrastrando o tocando la pieza y luego el hueco.
3. **Escucha y toca** · 4. **¿Qué forma es?** · 5. **Busca la forma** («Busca algo con forma de círculo»).
6. **Construye:** casa, barco, helado, pez, tren, robot, flor y cohete. En ⭐⭐⭐ sobra una pieza; en el Reto se mira un modelo.
7. **Parejas:** dos iguales de distinto color; desde ⭐⭐⭐, la forma y una cosa.
8. **Mis formas:** las 31, en dos pestañas, con sus estrellas y tres cosas de cada una.

Los cuerpos no se dibujan ni se encajan: con ese grupo, Dibuja y Encaja usan las planas. Construye no depende del grupo.

Si falla, oye lo que ha elegido y prueba otra vez; al segundo fallo brilla la respuesta buena.

## Para que no haya dudas
- **Una sola respuesta verdadera.** Un cuadrado también es un rectángulo y un rombo, un círculo es un óvalo y un cubo es un prisma
  (`TAMBIEN`, en `datos/formas.js`): si se pide el rectángulo, nunca sale un cuadrado.
- **Las casi iguales no salen juntas** (`casiIguales`): un polígono de 9 lados y otro de 10 solo se distinguen contando.
- **Proporciones claras:** nada queda a medio camino entre cuadrado y rectángulo, o entre círculo y óvalo.
- **El color no da pistas:** o son todas iguales, o van al azar; los huecos son grises. Aquí nunca se nombran colores.
- **Planas y cuerpos no se mezclan** en una pregunta. Una pelota es siempre una esfera.
- **Las cosas se dibujan sobre el contorno exacto de su forma.** `dentro` dice qué otras formas se ven en el dibujo
  (los círculos de la pizza): si se pregunta por ellas, esa cosa no sale.

## Cómo está hecho
- `paquete.js`: la declaración para el motor. `preguntas.js`: qué sale en cada ronda (sin pantalla).
- `datos/formas.js`: un contorno por forma, que sirve de trazo, pieza, hueco y botón. `datos/objetos.js`: las 93 cosas.
  `datos/construcciones.js`: los dibujos de Construye.
- `componentes/`: la forma, la cosa con su contorno y el tablero de huecos (lo usan Encaja y Construye).
- `#/lab` muestra todos los dibujos. `#/trace/estrella` y `#/build/tren` abren uno concreto.
- `scripts/`: `make-icons.mjs` y `make-social.mjs` rehacen los iconos y la miniatura; `make-capturas.mjs`, las capturas.

Todos los dibujos son propios.

Desarrollo, pruebas y publicación: ver el [README de Mi Mundo](../README.md).
