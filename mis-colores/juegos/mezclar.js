// @ts-check
// Mezcla colores: dos pinturas en un tarro y mirar qué sale.  Con ayuda: se echan las dos y se ve.  Después: ¿qué
// color sale?  En el Reto, al revés: «Vamos a hacer verde», y se eligen las dos.
import { el, speak, sfx, celebrate, tryAgain, progressBar, roundEnd, tarro, mancha, ahora, rondaMezclas, mezclar, RONDA, POR_ID, losDos, hacen } from '../comun.js';

/** @param {HTMLElement} view @param {import('../comun.js').Ctx} ctx */
export function mount(view, { scope, setRepeat, arg }) {
  function start() {
    const { nivel, ...s } = ahora(arg);
    const lista = rondaMezclas(RONDA, { ...s, nivel }, arg);
    const barra = progressBar(lista.length);
    /** @type {any[]} */
    const ganados = [];
    let i = 0;

    function preguntar() {
      if (!scope.alive) return;
      if (i >= lista.length) return roundEnd(view, { items: ganados, onAgain: start, title: '¡Cuántas mezclas!' });
      const m = lista[i], elige = nivel === 2 || nivel === 3; // se elige lo que sale; si no, lo que se echa
      const frase = nivel === 1 ? `Junta ${POR_ID[m.a].name} y ${POR_ID[m.b].name}` : elige ? `${losDos(m.a, m.b)}, ¿qué color sale?` : `Vamos a hacer ${POR_ID[m.sale].name}. ¿Qué dos juntamos?`;
      const decir = () => speak(frase);
      let ocupado = false, fallos = 0;
      /** @type {string[]} */
      let dentro = [];
      const t = tarro();
      const tiles = Object.fromEntries(m.entre.map((c) => [c, el('button.bote', { type: 'button', dataset: { c }, 'aria-label': POR_ID[c].name, onclick: () => (elige ? responder(c) : echar(c)) }, mancha(c, elige ? 'mancha' : 'bote'))]));
      const escenario = el('div.stage.pop-in.escenario', {}, t.node);
      const pista = () => (elige ? [m.sale] : [m.a, m.b]).forEach((c) => tiles[c].classList.toggle('hint', !dentro.includes(c)));

      async function bien() {
        ocupado = true;
        Object.values(tiles).forEach((n) => n.classList.remove('hint'));
        (elige ? [m.sale] : [m.a, m.b]).forEach((c) => tiles[c].classList.add('correct'));
        await scope.wait(500); // se ven los dos antes de mezclarse
        if (!scope.alive) return;
        t.mezclado(m.sale);
        await scope.wait(900);
        if (!scope.alive) return;
        escenario.classList.add('correct');
        ganados.push(POR_ID[m.sale]);
        barra.set(i + 1);
        await celebrate(POR_ID[m.sale], { text: hacen(m) });
        await scope.wait(900);
        i++;
        preguntar();
      }

      /** @param {string} c */
      async function responder(c) {
        if (ocupado || tiles[c].classList.contains('dim')) return;
        if (c === m.sale) return bien();
        ocupado = true;
        tiles[c].classList.add('dim');
        await speak(`No sale ${POR_ID[c].say}`);
        if (!scope.alive) return;
        await tryAgain('Prueba otra vez');
        if (!scope.alive) return;
        if (++fallos >= 2 || m.entre.length === 2) pista();
        ocupado = false;
        decir();
      }

      /** Echa una pintura; si ya estaba, la quita. @param {string} c */
      async function echar(c) {
        if (ocupado) return;
        sfx.pop();
        dentro = dentro.includes(c) ? dentro.filter((x) => x !== c) : [...dentro, c];
        t.llenar(0, dentro[0] || null); t.llenar(1, dentro[1] || null);
        m.entre.forEach((x) => tiles[x].setAttribute('aria-pressed', String(dentro.includes(x))));
        if (nivel === 1 || fallos >= 2) pista();
        if (dentro.length < 2) { speak(POR_ID[c].say); return; }
        if (dentro.includes(m.a) && dentro.includes(m.b)) return bien();
        ocupado = true;
        const otro = mezclar(dentro[0], dentro[1]);
        await scope.wait(500);
        if (otro) t.mezclado(otro);
        await Promise.all([speak(otro ? `Ha salido ${POR_ID[otro].say}` : `Así no sale ${POR_ID[m.sale].say}`), scope.wait(1200)]);
        if (!scope.alive) return;
        await tryAgain('Prueba otra vez');
        if (!scope.alive) return;
        dentro = [];
        t.mezclado(null);
        m.entre.forEach((x) => tiles[x].setAttribute('aria-pressed', 'false'));
        if (++fallos >= 2) pista();
        ocupado = false;
        decir();
      }

      if (elige) { t.llenar(0, m.a); t.llenar(1, m.b); }
      if (nivel === 1) pista();
      view.replaceChildren(barra.node, el('div.play', {}, el('div.layout.quiz-layout.pintar-layout', {},
        el('p.prompt', {}, frase), el('div.stage-box', {}, escenario),
        el('div.options.botes', { dataset: { n: m.entre.length } }, m.entre.map((c) => tiles[c])))));
      barra.set(i);
      setRepeat(decir);
      decir();
    }
    preguntar();
  }
  start();
}
