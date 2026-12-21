// @ts-check
// Juego 4 · ¿Qué falta?  Se ve el dibujo, se oye la palabra y se busca lo que falta para completarla.
// Con modelo falta una vocal; con pista, una sílaba; yo solo, cualquier letra; de memoria, la letra
// que falta se escribe con el dedo. Nunca se ofrecen juntas letras que suenan igual (b y v).
import { el, shuffle, nudge, pack, settings, speak, sfx, celebrate, tryAgain, progressBar, roundEnd, menosPremiados, pizarra,
  palabra, letra, figura, decirLetra, sinTilde, suenanIgual, dibujoDe, escrita, forma, silabasEn, decirSilaba, otrasSilabas } from '../comun.js';

/** @typedef {import('../comun.js').Palabra} Palabra */
/** Lo que falta: su texto, dónde está y si es una sílaba. @typedef {{ t: string, i: number, silaba: boolean }} Hueco */
const RONDA = 6;
const VOCALES = 'aeiou', CONSONANTES = 'bcdfgjlmnñprstvz';
const TILDES = /** @type {Record<string, string>} */ ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' });
const esVocal = (/** @type {string} */ c) => VOCALES.includes(sinTilde(c.toLowerCase()));

/** Letras que no se pueden quitar: las que no suenan solas (ch, ll, rr, qu, gu, h) y la ü. @param {string} w */
function fijas(w) {
  const out = new Set();
  for (const m of w.toLowerCase().matchAll(/ch|ll|rr|qu|gu(?=[eiéí])|[hüyxkw ]/g)) {
    // En «gu» solo es muda la u: la g sí se oye
    for (let k = m[0].startsWith('gu') ? 1 : 0; k < m[0].length; k++) out.add(m.index + k);
  }
  return out;
}

/** Un hueco para esta palabra y este nivel. @param {Palabra} p @param {number} L @returns {Hueco} */
function hueco(p, L) {
  if (L === 2 && p.silabas.length > 1) {
    const s = shuffle(silabasEn(p))[0];
    return { t: s.t, i: s.i, silaba: true };
  }
  const no = fijas(p.name);
  const libres = [...p.name].map((t, i) => ({ t, i, silaba: false })).filter((x) => !no.has(x.i));
  const vocales = libres.filter((x) => esVocal(x.t));
  return shuffle(L <= 2 && vocales.length ? vocales : libres)[0] || { t: p.name[0], i: 0, silaba: false };
}

/** Lo que se ofrece además de lo bueno. @param {Palabra} p @param {Hueco} h @param {number} n @returns {string[]} */
function otras(p, h, n) {
  if (h.silaba) return shuffle(otrasSilabas(p, [...pack.pool(), ...pack.all], h.t)).slice(0, n);
  const c = h.t.toLowerCase(), base = sinTilde(c);
  // Delante de otra consonante o al final, m y n suenan casi igual («tambor»)
  const nasal = /[mn]/.test(c) && !esVocal(p.name[h.i + 1] || 'x');
  const out = [base];
  for (const x of shuffle([...(esVocal(c) ? VOCALES : CONSONANTES)])) {
    if (out.length > n) break;
    if (!(nasal && /[mn]/.test(x)) && out.every((y) => y !== x && !suenanIgual(x.toUpperCase(), y.toUpperCase()))) out.push(x);
  }
  return out.slice(1).map((x) => (base === c ? x : TILDES[x]));
}

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat }) {
  function start() {
    const queue = menosPremiados(RONDA, pack.pool(), (/** @type {Palabra} */ p) => p.id);
    /** @type {Palabra[]} */
    const won = [];
    const progress = progressBar(RONDA);
    let i = 0;

    function ask() {
      if (!scope.alive) return;
      if (i >= RONDA) return roundEnd(view, { items: won, onAgain: start, title: '¡Palabras completas!' });
      const p = queue[i], L = pack.nivel().id, h = hueco(p, L), fin = h.i + h.t.length;
      const decirTrozo = () => (h.silaba ? decirSilaba(h.t) : speak(decirLetra(h.t)));
      /** La palabra con su hueco; al acertar, entera con lo que faltaba en color. @param {boolean} llena */
      const conHueco = (llena) => escrita(p, (k) => (k >= h.i && k < fin ? (llena ? '' : 'hueco toca') : 'apagada'));

      async function acierto() {
        won.push(p);
        progress.set(i + 1);
        await decirTrozo();
        await celebrate(p, { text: p.say });
        await scope.wait(500);
        i++;
        ask();
      }

      const say = () => speak(`${p.say}. ¿Qué falta?`);
      const hoja = el('div.escrita', {}, conHueco(false));

      // De memoria: la letra que falta se escribe con el dedo
      if (L === 4) {
        const tira = el('div.nombre-tira', {}, conHueco(false));
        const pz = pizarra({
          figura: figura(forma(h.t)), scope, setRepeat, mini: true, prompt: ['¿Qué falta?'], palabra: '', decir: say,
          onDone: () => { tira.replaceChildren(conHueco(true)); acierto(); },
        });
        pz.extra.replaceChildren(el('button.dibujo-btn', { type: 'button', 'aria-label': `Escuchar ${p.name}`, onclick: () => speak(p.say) }, dibujoDe(p)));
        view.replaceChildren(progress.node, tira, pz.node);
        progress.set(i);
        pz.empezar();
        return;
      }

      const opts = shuffle([h.t, ...otras(p, h, Math.max(2, settings.get('options')) - 1)]);
      let solved = false, fails = 0;
      /** @type {HTMLButtonElement[]} */
      const tiles = opts.map((t, n) => el('button.num-tile.option-num', { type: 'button', 'aria-label': h.silaba ? t : decirLetra(t), dataset: { pieza: t }, onclick: () => choose(t, tiles[n]) },
        h.silaba ? palabra(forma(t)) : letra(forma(t))));

      /** @param {string} t @param {HTMLButtonElement} b */
      async function choose(t, b) {
        if (solved || b.classList.contains('dim')) return;
        if (t === h.t) {
          solved = true;
          b.classList.add('correct');
          tiles.forEach((x) => { x.classList.remove('hint'); if (x !== b) x.classList.add('dim'); x.disabled = true; });
          hoja.replaceChildren(conHueco(true));
          sfx.pop();
          acierto();
        } else {
          b.classList.add('dim');
          nudge(b);
          fails++;
          if (fails >= 2) tiles[opts.indexOf(h.t)].classList.add('hint');
          await (h.silaba ? decirSilaba(t) : speak(decirLetra(t)));
          if (solved || !scope.alive) return;
          await tryAgain('Busca otra');
          if (scope.alive && !solved) say();
        }
      }

      view.replaceChildren(progress.node, el('div.play', {}, el('div.layout.ask-layout', {},
        el('p.prompt', {}, '¿Qué falta?'),
        el('button.stage.palabra-stage.falta-stage', { type: 'button', 'aria-label': `Escuchar ${p.name}`, onclick: () => speak(p.say) }, dibujoDe(p), hoja),
        el('div.options.num-options', { dataset: { n: tiles.length, ...(h.silaba ? { silabas: 1 } : {}) } }, tiles))));
      progress.set(i);
      setRepeat(say);
      say();
    }
    ask();
  }
  start();
}
