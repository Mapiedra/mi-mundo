// Laboratorio de trazos (#/lab): las 10 cifras con el orden, el sentido y el inicio de cada trazo.
// Solo para revisarlas; no tiene tarjeta en el inicio.
import { labView } from '../../core/componentes/trazo.js';
import { figura } from '../comun.js';
import { GLYPHS } from '../datos/cifras.js';

export function mount(view) {
  view.classList.add('scroll-y');
  view.replaceChildren(labView(Object.keys(GLYPHS).map((d) => ({ figura: figura(Number(d)), pie: GLYPHS[d].tip }))));
}
