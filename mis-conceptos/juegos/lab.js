// @ts-check
// Laboratorio de escenas (#/lab, #/lab/dentro): todos los dibujos con su frase. Solo para revisarlos; no tiene tarjeta.
import { el, speak, picto, escena, GRUPOS, parejasDe, variantesDe, deLaPareja, POR_ID } from '../comun.js';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { arg }) {
  view.classList.add('scroll-y');
  const pares = GRUPOS.flatMap((g) => parejasDe(g.id)).filter((p) => !arg || arg === p || POR_ID[p].fam === arg);
  view.replaceChildren(...pares.flatMap((p) => {
    const dos = deLaPareja(p);
    return [
      el('h2.lab-title', {}, ...dos.flatMap((c) => [picto(c), ` ${c.name} `])),
      el('div.lab', {}, variantesDe(p).flatMap((v) => dos.map((c) => el('figure', { onclick: () => speak(v.frase(c.id)) },
        escena({ v, c: c.id }), el('figcaption', {}, v.frase(c.id)))))),
    ];
  }));
}
