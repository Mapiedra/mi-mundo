// @ts-check
// Mira y aprende: se toca un concepto y se ve cómo cambia el dibujo. No se puede fallar ni hay prisa.
import { el, sfx, speak, escena, caja, picto, ahora, parejasDe, parejaActual, variantesDe, deLaPareja, settings, POR_ID } from '../comun.js';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { setRepeat, arg }) {
  const { fam, pedida } = ahora(arg);
  const pedido = pedida ? POR_ID[pedida] : undefined;
  const parejas = parejasDe(pedido ? pedido.fam : fam);
  const primera = parejas.indexOf(parejaActual(parejas, pedida));
  // Todas las de la familia, empezando por la que toca, cada una con dibujos de sitios distintos
  const lista = [...parejas.slice(primera), ...parejas.slice(0, primera)].flatMap((p) => {
    const vs = variantesDe(p), sitios = [...new Set(vs.map((v) => v.id.split('-')[0]))];
    return sitios.map((s, k) => { const l = vs.filter((v) => v.id.split('-')[0] === s); return l[k % l.length]; });
  });
  let i = 0;
  const quieto = () => settings.get('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pintar() {
    const v = lista[i], dos = deLaPareja(v.par);
    let c = dos[0].id;
    const dibujo = el('div.stage.pop-in', {}, escena({ v, c }));
    const botones = dos.map((x) => el('button.option.concepto', { type: 'button', dataset: { c: x.id }, onclick: () => ver(x.id) }, picto(x), el('span.option-text', {}, x.name)));
    const marcar = () => botones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === c)));
    const decir = () => speak(v.frase(c));

    /** @param {string} otro */
    function ver(otro) {
      const antes = c;
      c = otro;
      marcar();
      sfx.pop();
      const vieja = /** @type {SVGElement} */ (dibujo.querySelector('svg')), nueva = escena({ v, c });
      vieja.replaceWith(nueva);
      if (antes !== c && !quieto()) mover(antes, nueva, vieja);
      decir();
    }
    /** El objeto viaja a su sitio; en lo demás, un dibujo se funde con el otro. @param {string} antes @param {SVGElement} nueva @param {SVGElement} vieja */
    function mover(antes, nueva, vieja) {
      const cosa = nueva.querySelector('.cosa');
      if (cosa && v.sitios && v.cosa) {
        const a = caja(v.cosa, v.sitios[antes]), b = caja(v.cosa, v.sitios[c]);
        cosa.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)` }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' });
        return;
      }
      vieja.classList.add('se-va');
      dibujo.append(vieja);
      vieja.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600 }).finished.then(() => vieja.remove(), () => vieja.remove());
    }
    /** @param {number} d */
    const ir = (d) => { i = (i + d + lista.length) % lista.length; pintar(); };

    marcar();
    view.replaceChildren(el('div.play', {}, el('div.layout.quiz-layout.mirar-layout', {},
      el('div.stage-box', {}, dibujo),
      el('div.options', {}, el('div.dos-conceptos', {}, botones),
        el('div.pasos', {},
          el('button.btn', { type: 'button', 'aria-label': 'Anterior', onclick: () => ir(-1) }, '⬅️'),
          el('button.btn.btn-primary', { type: 'button', onclick: () => ir(1) }, 'Otro ➜'))))));
    setRepeat(decir);
    decir();
  }
  pintar();
}
