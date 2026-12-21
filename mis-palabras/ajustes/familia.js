// @ts-check
// Ajustes · Palabras de la familia: añadir, cambiar y borrar. Solo para el adulto.
import { el, pack, palabra, dibujoDe } from '../comun.js';
import { dibujable } from '../../core/componentes/letras.js';
import { mias, guardar, borrar, reducirFoto, fotoDe, MAXIMO } from '../datos/familia.js';
import { silabasDe } from '../datos/silabas.js';

/** @typedef {import('../datos/familia.js').Mia} Mia */
const LARGO = 14; // letras, para que quepa en un móvil
const EMOJIS = [...'👶🧒👦👧👨👩👴👵🐶🐱🐹🐦🏠🏫🌳🚗🧸🎈🍪💜'];

/** @param {HTMLElement} caja */
export function montar(caja) {
  lista();

  /** @param {string} [aviso] */
  function lista(aviso) {
    const todas = mias();
    caja.replaceChildren(
      ...todas.map((m) => {
        const foto = el('span.mia-dibujo');
        fotoDe(m).then((url) => foto.replaceChildren(dibujoDe(/** @type {any} */ ({ name: m.w, e: m.e, foto: url }))));
        return el('div.setting.mia', {}, foto,
          el('span.setting-label', {}, el('strong', {}, m.w), el('span.muted', {}, ` ${m.s}`)),
          el('span.row', {},
            el('button.btn', { type: 'button', 'aria-label': `Cambiar ${m.w}`, onclick: () => editar(m) }, '✏️ Cambiar'),
            el('button.btn', { type: 'button', 'aria-label': `Borrar ${m.w}`, onclick: () => quitar(m) }, '🗑️')));
      }),
      ...(aviso ? [el('p.warn', { role: 'status' }, aviso)] : []),
      todas.length < MAXIMO
        ? el('button.btn.btn-primary.mia-nueva', { type: 'button', onclick: () => editar() }, '➕ Añadir una palabra')
        : el('p.muted', {}, `Ya hay ${MAXIMO} palabras, el máximo. Borra una para añadir otra.`));
  }

  /** @param {Mia} m */
  async function quitar(m) {
    if (!confirm(`¿Borrar «${m.w}» de las palabras de la familia?`)) return;
    await borrar(m.id);
    await pack.recargar();
    lista(`«${m.w}» se ha borrado.`);
  }

  /** @param {Mia} [m] */
  async function editar(m) {
    /** Foto nueva, aún sin guardar. @type {Blob | null} */
    let nueva = null;
    let url = m ? await fotoDe(m) : undefined;
    let emoji = m?.e || EMOJIS[0];
    let tocadas = !!m; // si el adulto corrige las sílabas, ya no se proponen solas

    const texto = el('input', { type: 'text', value: m?.w || '', maxLength: LARGO, autocomplete: 'off', spellcheck: false, placeholder: 'abuela' });
    const silabas = el('input', { type: 'text', value: m?.s || '', autocomplete: 'off', spellcheck: false, placeholder: 'a-bue-la' });
    const muestra = el('div.mia-muestra');
    const dibujo = el('span.mia-dibujo.grande');
    const aviso = el('p.warn', { role: 'alert', hidden: true });
    const archivo = el('input', { type: 'file', accept: 'image/*', hidden: true });
    const quitarFoto = el('button.btn', { type: 'button', onclick: () => { nueva = null; url = undefined; pintar(); } }, 'Quitar foto');
    const emojis = el('div.row.mia-emojis', {}, EMOJIS.map((e) => el('button', {
      type: 'button', 'aria-label': `Dibujo ${e}`, dataset: { e }, onclick: () => { emoji = e; nueva = null; url = undefined; pintar(); },
    }, e)));

    const limpio = () => dibujable(texto.value);
    /** @param {string} t */
    const avisar = (t) => { aviso.textContent = t; aviso.hidden = !t; };
    function pintar() {
      const w = limpio();
      muestra.replaceChildren(...(w ? [palabra(w)] : []));
      dibujo.replaceChildren(dibujoDe(/** @type {any} */ ({ name: w || 'dibujo', e: emoji, foto: url })));
      quitarFoto.hidden = !url;
      for (const b of emojis.children) b.setAttribute('aria-pressed', String(!url && b.dataset.e === emoji));
    }
    texto.addEventListener('input', () => { if (!tocadas) silabas.value = silabasDe(limpio()); avisar(''); pintar(); });
    silabas.addEventListener('input', () => { tocadas = silabas.value.trim() !== ''; avisar(''); });
    archivo.addEventListener('change', async () => {
      const f = archivo.files[0];
      if (!f) return;
      try {
        nueva = await reducirFoto(f);
        url = URL.createObjectURL(nueva);
        avisar('');
      } catch { avisar('Esa foto no se puede abrir. Prueba con otra.'); }
      archivo.value = '';
      pintar();
    });

    async function aceptar() {
      const w = limpio();
      const s = (dibujable(silabas.value.replace(/[-·.,/]+/g, ' ')) && silabas.value.trim().replace(/[·.,/]+/g, '-').replace(/\s*-\s*/g, '-').replace(/^-|-$/g, '')) || silabasDe(w);
      if (!w) return avisar('Escribe la palabra.');
      if (s.replace(/-/g, '').replace(/\s+/g, ' ') !== w) return avisar(`Las sílabas no coinciden con «${w}». Por ejemplo: ${silabasDe(w)}`);
      if (mias().some((x) => x.id !== m?.id && x.w.toLowerCase() === w.toLowerCase())) return avisar(`«${w}» ya está en la lista.`);
      try {
        await guardar({ id: m?.id || `mia-${Date.now()}`, w, s, e: emoji, ...(url ? { foto: true } : {}) }, nueva);
      } catch { return avisar('No se ha podido guardar la foto en este dispositivo. Prueba con un dibujo.'); }
      await pack.recargar();
      lista(`«${w}» está en «Mi familia».`);
    }

    caja.replaceChildren(el('form.setting.mia-form', { onsubmit: (/** @type {Event} */ e) => { e.preventDefault(); aceptar(); } },
      el('label.setting-label', {}, 'Palabra ', texto),
      muestra,
      el('label.setting-label', {}, 'Sílabas, separadas con guiones ', silabas),
      el('div.mia-elige', {}, dibujo, el('div.mia-fuentes', {},
        el('span.row', {}, el('button.btn', { type: 'button', onclick: () => archivo.click() }, '📷 Elegir foto'), quitarFoto, archivo),
        el('span.muted', {}, 'o un dibujo:'), emojis)),
      aviso,
      el('span.row', {},
        el('button.btn.btn-primary', { type: 'submit' }, '💾 Guardar'),
        el('button.btn', { type: 'button', onclick: () => lista() }, 'Cancelar'))));
    pintar();
    if (!m) texto.focus();
  }
}
