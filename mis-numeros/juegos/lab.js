// Laboratorio de trazos (#/lab): las 10 cifras con el orden, el sentido y el inicio de cada trazo.
// Solo para revisarlas; no tiene tarjeta en el inicio.
import { labView } from '../componentes/trazo.js';

export function mount(view) {
  view.classList.add('scroll-y');
  view.replaceChildren(labView());
}
