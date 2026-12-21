// @ts-check
// Juego 6 · Escribe tu nombre.  Se repasa letra a letra y arriba se va completando.
// El nombre es el del perfil de Mi Mundo (lo pone un adulto en Ajustes). Las estrellas van a la
// letra sin tilde: la «í» de Lucía cuenta para la «i».
import { el, speak, sfx, addStar, praise, nombreLetra, pizarra, letra, palabra, figura, nombreParaEscribir, sinTilde } from '../comun.js';
import { perfil } from '../../core/lib/perfil.js';

/** @param {string} c */
const decirLetra = (c) => (sinTilde(c) === c ? nombreLetra(c) : `${nombreLetra(sinTilde(c))} ${/ü/i.test(c) ? 'con dos puntos' : 'con tilde'}`);

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  perfil.recargar();
  const nombre = nombreParaEscribir(perfil.nombre);
  if (!nombre) return sinNombre();
  start();

  function sinNombre() {
    view.replaceChildren(el('section.round-end', {},
      el('div.trophy', { 'aria-hidden': 'true' }, '🏷️'),
      el('h2', {}, '¿Cómo te llamas?'),
      el('p.muted', {}, 'Pide a un adulto que escriba tu nombre en los ajustes: hay que mantener pulsado ⚙️.'),
      el('div.end-actions', {}, el('a.btn.btn-primary', { href: '#/' }, '🏠 Casa'))));
    const say = () => speak('¿Cómo te llamas? Pide a un adulto que escriba tu nombre en los ajustes');
    setRepeat(say);
    say();
  }

  function start() {
    const letras = [...nombre];
    /** Letras ya enseñadas en esta partida: la demostración no se repite. @type {Set<string>} */
    const vistas = new Set();
    const tira = el('div.nombre-tira');
    /** @param {number} hasta */
    const pintarTira = (hasta) => tira.replaceChildren(palabra(nombre, (k) => (k < hasta ? 'hecha' : k === hasta ? 'ahora' : 'falta')));

    /** @param {number} i */
    function play(i) {
      if (!scope.alive) return;
      if (letras[i] === ' ') return play(i + 1);
      if (i >= letras.length) return fin();
      const c = letras[i];
      const pz = pizarra({
        figura: figura(c), scope, setRepeat,
        prompt: [i === 0 ? 'Empieza por la ' : 'Ahora la ', el('span.letra-inline', {}, letra(c))],
        palabra: decirLetra(c),
        decir: () => speak(i === 0 ? `Vamos a escribir tu nombre: ${perfil.nombre}. Empieza por la ${decirLetra(c)}` : `Ahora la ${decirLetra(c)}`),
        demoAlEmpezar: !vistas.has(c),
        onDone: async () => {
          sfx.success();
          addStar(sinTilde(c));
          pintarTira(i + 1);
          await speak(nombreLetra(sinTilde(c)));
          await scope.wait(500);
          play(i + 1);
        },
      });
      vistas.add(c);
      pintarTira(i);
      view.replaceChildren(tira, pz.node);
      pz.empezar();
    }

    function fin() {
      sfx.fanfare();
      const n = letras.filter((c) => c !== ' ').length;
      const otra = el('button.btn.btn-primary', { type: 'button', onclick: start }, '🔁 Otra vez');
      view.replaceChildren(el('section.round-end', {},
        el('div.trophy', { 'aria-hidden': 'true' }, '🏆'),
        el('h2', {}, '¡Has escrito tu nombre!'),
        el('div.nombre-final.pop-in', {}, palabra(nombre)),
        el('p.muted', {}, `Has ganado ${n} ${n === 1 ? 'estrella' : 'estrellas'}`),
        el('div.end-actions', {}, otra, el('a.btn', { href: '#/' }, '🏠 Casa'))));
      const say = () => speak(`Has escrito tu nombre: ${perfil.nombre}`);
      setRepeat(say);
      speak(`${praise()} Has escrito tu nombre: ${perfil.nombre}`);
    }
    play(0);
  }
}
