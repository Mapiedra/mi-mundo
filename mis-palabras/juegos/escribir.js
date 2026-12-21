// @ts-check
// Juego 1 · Escribe la palabra.  Se elige un dibujo y se escribe su palabra con el dedo, sílaba a
// sílaba; arriba se va completando. Si no cabe con letras cómodas (móvil), va letra a letra.
// Sin palabra (#/write): se elige una (o «Al azar», una ronda). Con palabra (#/write/pato): esa.
import { el, settings, starsOf, pack, speak, sfx, progressBar, celebrate, roundEnd, fitGrid, menosPremiados, pizarra,
  palabra, figura, figuraTexto, decirLetra, dibujoDe, escrita, forma, silabasEn, decirSilaba, GRUPOS, esDelGrupo } from '../comun.js';

/** @typedef {import('../comun.js').Palabra} Palabra */
/** @typedef {{ t: string, i: number, n: number }} Trozo */
const go = (/** @type {string} */ hash) => { location.hash = hash; };
const ruta = (/** @type {Palabra} */ p) => `#/write/${encodeURIComponent(p.id)}`;
const alAzar = () => menosPremiados(settings.get('round'), pack.pool(), (/** @type {Palabra} */ p) => p.id);
const MIN_ESCALA = 1.3; // píxeles por unidad: por debajo, las letras de una sílaba quedan pequeñas para el dedo
/** Última pestaña abierta en «Todas». */
let pestana = 'p1';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  const una = /** @type {Palabra | undefined} */ (arg ? pack.byId[arg] : undefined);
  if (una) start([una]); else picker();

  // ---------- Elegir palabra ----------
  function picker() {
    const todas = pack.zona()?.id === 'todas';
    const area = el('div.fit-area.album-area');
    /** @type {(() => void) | null} */
    let off = null;
    function pintar() {
      const lista = todas ? pack.all.filter((/** @type {Palabra} */ p) => esDelGrupo(pestana, p)) : pack.pool();
      const ver = pack.nivel().id < 3; // «Yo solo» y «De memoria»: sin la palabra escrita debajo
      const grid = el('div.album-grid', {}, lista.map((/** @type {Palabra} */ p) => {
        const s = starsOf(p.id);
        return el(`button.album-item.palabra-item${s ? '.has-star' : ''}${ver ? '' : '.sola'}`, {
          type: 'button', 'aria-label': `Escribir ${p.name}`, onclick: () => { sfx.pop(); go(ruta(p)); },
        }, dibujoDe(p), ver ? escrita(p) : null, s ? el('span.album-star', { 'aria-hidden': 'true' }, s > 1 ? `⭐${s}` : '⭐') : null);
      }));
      off?.();
      area.replaceChildren(grid);
      off = fitGrid(scope, grid, lista.length, { gap: (w) => (w < 500 ? 7 : 12), max: 200 });
    }
    const tabs = el('div.tabs.tabs-pasos', { role: 'tablist' });
    const pintarTabs = () => tabs.replaceChildren(...GRUPOS.filter((g) => g.paso > 0).map((g) => el('button.tab', {
      type: 'button', role: 'tab', 'aria-selected': String(g.id === pestana), 'aria-label': g.label, dataset: { color: g.color },
      onclick: () => { pestana = g.id; sfx.pop(); speak(g.label); pintarTabs(); pintar(); },
    }, el('span', { 'aria-hidden': 'true' }, g.icon), el('span.tab-label', {}, g.label))));
    if (todas) pintarTabs();
    view.replaceChildren(
      el('div.pick-head', {}, el('p.album-head', {}, '¿Qué palabra quieres escribir?'),
        el('button.btn.pick-random', { type: 'button', onclick: () => { sfx.pop(); start(alAzar(), true); } }, '🎲 Al azar')),
      ...(todas ? [tabs] : []), area);
    pintar();
    const say = () => speak('¿Qué palabra quieres escribir? Toca un dibujo');
    setRepeat(say);
    say();
  }

  // ---------- Escribir ----------
  /** @param {Palabra[]} cola @param {boolean} [ronda] */
  function start(cola, ronda = false) {
    /** @type {Palabra[]} */
    const won = [];
    let k = 0;
    siguiente();

    function siguiente() {
      if (!scope.alive) return;
      if (k >= cola.length) return roundEnd(view, { items: won, onAgain: () => start(alAzar(), true), title: '¡Palabras escritas!' });
      escribir(cola[k]);
    }

    /** @param {Palabra} p */
    function escribir(p) {
      const L = pack.nivel().id;
      const tira = el('div.nombre-tira');
      const { trozos, letras, cifras } = partir(p, tira);
      /** Trozos ya enseñados: la demostración no se repite. @type {Set<string>} */
      const vistos = new Set();

      /** La palabra de arriba. Con modelo se ve entera en gris; con pista, solo lo que toca; después, huecos. @param {number} j */
      const pintarTira = (j) => {
        const { i, n } = trozos[j] || { i: 99, n: 0 };
        tira.replaceChildren(escrita(p, (x) => (x < i ? 'hecha' : x < i + n ? (L <= 2 ? 'ahora' : 'hueco toca') : L === 1 ? 'falta' : 'hueco')));
      };
      const decirTrozo = (/** @type {Trozo} */ t) => (letras ? speak(decirLetra(t.t)) : decirSilaba(t.t));

      /** @param {number} j */
      function trozo(j) {
        if (!scope.alive) return;
        if (j >= trozos.length) return acabar(p);
        const t = trozos[j];
        const pz = pizarra({
          figura: letras ? figura(forma(t.t)) : figuraTexto(forma(t.t)), scope, setRepeat, mini: true,
          datos: cifras > 1 ? { digits: cifras } : {},
          // De memoria no se enseña lo que hay que escribir: solo se oye
          prompt: L === 4 ? ['Escribe'] : [j === 0 ? 'Escribe ' : 'Ahora ', el('span.letra-inline', {}, palabra(forma(t.t)))],
          palabra: '',
          decir: async () => {
            if (j === 0) await speak(`Escribe ${p.say}`);
            if (scope.alive && trozos.length > 1) await decirTrozo(t);
          },
          demoAlEmpezar: !vistos.has(t.t),
          onDone: async () => {
            pintarTira(j + 1);
            await decirTrozo(t);
            await scope.wait(450);
            trozo(j + 1);
          },
        });
        vistos.add(t.t);
        pz.extra.replaceChildren(el('button.dibujo-btn', { type: 'button', 'aria-label': `Escuchar ${p.name}`, onclick: () => speak(p.say) }, dibujoDe(p)));
        pintarTira(j);
        view.replaceChildren(tira, pz.node);
        pz.empezar();
      }
      trozo(0);
    }

    /** La palabra acabada: se oye por sílabas y entera, con su dibujo. @param {Palabra} p */
    async function acabar(p) {
      const sil = silabasEn(p);
      const hoja = el('div.escrita');
      /** @param {number} j  sílaba que suena; -1, todas */
      const pintar = (j) => hoja.replaceChildren(escrita(p, (x) => (j < 0 || (x >= sil[j].i && x < sil[j].i + sil[j].n) ? '' : 'apagada')));
      const acciones = el('div.fin-acciones');
      const progress = ronda ? progressBar(cola.length) : null;
      pintar(-1);
      view.replaceChildren(...(progress ? [progress.node] : []), el('div.play', {}, el('div.layout.fin-palabra', {},
        el('button.stage.palabra-stage.pop-in', { type: 'button', 'aria-label': `Escuchar ${p.name}`, onclick: () => speak(p.say) }, dibujoDe(p), hoja),
        acciones)));
      progress?.set(k);
      setRepeat(() => speak(p.say));
      if (sil.length > 1) {
        for (let j = 0; j < sil.length; j++) {
          pintar(j);
          await decirSilaba(sil[j].t);
          await scope.wait(120);
        }
        pintar(-1);
      }
      won.push(p);
      progress?.set(k + 1);
      await celebrate(p, { text: p.say });
      if (!scope.alive) return;

      if (ronda) {
        const next = el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => { k++; siguiente(); } }, k + 1 < cola.length ? 'Siguiente ➜' : 'Terminar 🏁');
        acciones.replaceChildren(next);
        return next.focus({ preventScroll: true });
      }
      const lista = pack.pool(), pos = lista.indexOf(p), sig = pos >= 0 ? lista[pos + 1] : undefined;
      const next = sig
        ? el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', 'aria-label': `Siguiente: ${sig.name}`, onclick: () => go(ruta(sig)) }, 'Siguiente ➜ ', el('span.mini-dibujo', {}, dibujoDe(sig)))
        : el('button.btn.btn-primary.btn-next.pop-in', { type: 'button', onclick: () => go('#/write') }, '🏁 Elegir otra');
      acciones.replaceChildren(next,
        el('button.btn.pop-in', { type: 'button', onclick: () => start([p]) }, '🔁 Otra vez'),
        ...(sig ? [el('button.btn.pop-in', { type: 'button', onclick: () => go('#/write') }, '🔤 Elegir')] : []));
      next.focus({ preventScroll: true });
    }
  }

  /**
   * En qué trozos se escribe: por sílabas si la más ancha cabe con letras cómodas; si no, letra a letra.
   * Se mide con la pizarra de verdad (vacía) y vale para toda la palabra.
   * @param {Palabra} p @param {HTMLElement} tira @returns {{ trozos: Trozo[], letras: boolean, cifras: number }}
   */
  function partir(p, tira) {
    const sil = silabasEn(p);
    const cifras = Math.min(3, Math.max(...sil.map((s) => s.n)));
    const porLetras = { trozos: [...p.name].map((t, i) => ({ t, i, n: 1 })).filter((t) => t.t !== ' '), letras: true, cifras: 1 };
    const modo = settings.get('partes');
    if (modo === 'letras') return porLetras;
    if (modo === 'silabas') return { trozos: sil, letras: false, cifras };
    const tabla = el('div.board-trace');
    tira.replaceChildren(escrita(p));
    view.replaceChildren(tira, el('div.play', {}, el('div.layout.trace-layout', { dataset: cifras > 1 ? { digits: cifras } : {} }, tabla, el('div.trace-side'))));
    const escala = Math.min(...sil.map((s) => {
      const f = figuraTexto(forma(s.t));
      return Math.min((tabla.clientWidth - 20) / (f.ancho + 36), (tabla.clientHeight - 20) / (f.alto + 28));
    }));
    return escala >= MIN_ESCALA ? { trozos: sil, letras: false, cifras } : porLetras;
  }
}
