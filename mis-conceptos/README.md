# Mis Conceptos 📦

PWA para aprender **conceptos básicos por parejas de contrarios** (dentro y fuera, grande y pequeño, abierto y
cerrado…), con dibujos claros y voz en español. Pensada para un niño con autismo: interfaz predecible, colores
suaves, botones grandes, sin tiempo ni «perder». Es parte de [Mi Mundo](https://mapiedra.github.io/mi-mundo/) y usa
su motor común (`../core/`).

**Web:** https://mapiedra.github.io/mi-mundo/mis-conceptos/

## Conceptos y ayuda
En la pantalla de inicio hay dos botones:

- **Conceptos** (74, en siete familias): Dónde está · Cómo es · Cuánto hay · Cómo está · Qué pasa · Cuándo ·
  Cómo me siento. Dentro de cada familia, las parejas van de fácil a difícil.
- **Ayuda:** ⭐ Con ayuda (una pareja, siempre el mismo dibujo, y brilla la buena) · ⭐⭐ Con pista (una pareja,
  dibujos variados) · ⭐⭐⭐ Yo solo (todas las parejas de la familia) · ⭐⭐⭐⭐ Reto (cambian a la vez la cosa y el
  concepto; palabras sin pictograma).

En ⭐ y ⭐⭐ se trabaja la primera pareja que aún no tenga 3 estrellas en cada concepto. Para jugar con otra, se toca
en «Mis conceptos».

## Juegos
1. **Ponlo en su sitio:** «Pon la pelota dentro de la caja». Se arrastra, o se toca el sitio. En las familias sin
   sitios, se lleva cada dibujo a la bandeja de su concepto.
2. **Mira y aprende:** dos botones que cambian el dibujo. No se puede fallar.
3. **Escucha y toca** · 4. **Elige la palabra** · 5. **Lo contrario** · 6. **Parejas** (el símbolo y su dibujo).
7. **Mis conceptos:** todos, por parejas, con sus estrellas.

Si falla, oye y ve lo que ha elegido y prueba otra vez; al segundo fallo brilla la respuesta buena.

## Para que no haya dudas
- En una pregunta solo cambia el concepto: misma cosa, mismo sitio, mismo tamaño.
- Cada pareja tiene tres dibujos o más, para que no aprenda «la caja» en vez de «dentro».
- Grande, largo, más…: se ven siempre los dos y en color está el que se nombra.
- Delante y detrás, solo con cosas que miran al niño. Izquierda y derecha, siempre las del niño.
- `CONFUNDEN` (`datos/conceptos.js`) y `SUELEN` (`preguntas.js`): lo que podría ser verdad a la vez nunca se ofrece junto.

## Cómo está hecho
- `paquete.js`: la declaración para el motor. `datos/conceptos.js`: familias, parejas y pictogramas.
- `datos/escenas/`: un archivo por familia. Cada variante sabe dibujarse y decir su frase para los dos conceptos;
  `piezas.js` tiene lo común. Para añadir una basta con escribirla ahí.
- `preguntas.js`: qué se pregunta en cada ronda (sin pantalla). `componentes/`: la escena. El arrastre es del motor (`core/componentes/arrastre.js`).
- `#/lab` muestra todas las escenas con su frase; `#/lab/estado` o `#/lab/abierto`, solo esas.
- `scripts/fetch-pictos.mjs`: baja los pictogramas que falten (la app nunca llama a ARASAAC) y rehace
  `datos/medidas.js` y `assets/LICENCIA.md`. `make-icons.mjs` y `make-social.mjs`: iconos y miniatura.

## Créditos
Autor pictogramas: Sergio Palao. Origen: ARASAAC (http://www.arasaac.org). Licencia: CC (BY-NC-SA). Propiedad:
Gobierno de Aragón (España).

Las escenas y sus capturas combinan esos pictogramas con dibujos propios y se comparten con la misma licencia: **no se
pueden usar con fines comerciales**. El icono y la miniatura son dibujos propios. Lista completa en `assets/LICENCIA.md`.

Desarrollo, pruebas y publicación: ver el [README de Mi Mundo](../README.md).
