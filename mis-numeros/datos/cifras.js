// Trazos de las cifras, tal como se escriben en el cole en España
// (1 con pico, 4 abierto, 7 sin raya). Hechos a mano, sin librerías.
//
// Cada cifra vive en una caja de 100 × 140: arriba y = 10, línea base y = 130.
// `strokes` va en ORDEN de escritura y cada trazo se recorre en el SENTIDO en que se escribe.
// `tip` es la pista que dice la voz si el niño necesita ayuda.

export const GLYPHS = {
  0: {
    tip: 'Empieza arriba y da la vuelta hasta cerrar',
    strokes: ['M50,12 C31,12 16,38 16,70 C16,102 31,128 50,128 C69,128 84,102 84,70 C84,38 69,12 50,12'],
  },
  1: {
    tip: 'Sube el pico y baja recto',
    strokes: ['M28,44 L58,12 L58,130'],
  },
  2: {
    tip: 'Haz la curva, baja en diagonal y haz la raya',
    strokes: ['M18,42 C18,22 32,10 50,10 C69,10 82,23 82,40 C82,58 66,74 18,130 L86,130'],
  },
  3: {
    tip: 'Haz dos barrigas, una arriba y otra abajo',
    strokes: ['M20,28 C26,16 38,10 50,10 C68,10 80,21 80,37 C80,54 66,66 46,68 C68,68 84,82 84,100 C84,118 68,130 50,130 C36,130 24,124 16,112'],
  },
  4: {
    tip: 'Baja y cruza. Ahora el palo, de arriba abajo',
    strokes: ['M42,10 L18,88 L88,88', 'M66,30 L66,130'],
  },
  5: {
    tip: 'Baja un poco y haz la barriga. Luego el sombrero',
    strokes: ['M28,12 L24,64 C34,56 44,54 52,54 C72,54 84,70 84,90 C84,114 68,130 48,130 C34,130 24,124 16,114', 'M28,12 L80,12'],
  },
  6: {
    tip: 'Baja curvando y cierra la barriga',
    strokes: ['M76,18 C68,12 60,10 52,10 C28,10 16,40 16,80 C16,110 30,130 51,130 C71,130 84,116 84,96 C84,76 70,63 51,63 C33,63 19,74 17,88'],
  },
  7: {
    tip: 'Raya arriba y baja inclinado',
    strokes: ['M16,12 L84,12 L40,130'],
  },
  8: {
    tip: 'Haz una ese y vuelve a subir para cerrar',
    strokes: ['M72,24 C66,15 58,10 50,10 C35,10 23,20 23,35 C23,50 36,59 50,68 C66,77 80,88 80,104 C80,120 66,130 50,130 C34,130 20,120 20,104 C20,88 34,77 50,68 C64,59 77,50 77,35 C77,22 66,10 50,10'],
  },
  9: {
    tip: 'Haz el redondo y luego el palo hacia abajo',
    strokes: ['M80,36 C78,20 66,10 50,10 C33,10 20,22 20,40 C20,58 33,70 50,70 C66,70 80,58 80,40 L80,130'],
  },
};

/** Distancia entre cifras cuando el número tiene varias (los trazos ocupan x ≈ 16…84 y el carril sobresale 16). */
export const ADVANCE = 108;
export const BOX_W = 100, BOX_H = 140;

/** Cifras de un número con su desplazamiento horizontal: 37 → [{d:3,dx:0},{d:7,dx:108}] */
export function layoutNumber(n) {
  return String(n).split('').map((ch, k) => ({ d: Number(ch), dx: k * ADVANCE }));
}

export function numberWidth(n) {
  return BOX_W + (String(n).length - 1) * ADVANCE;
}
