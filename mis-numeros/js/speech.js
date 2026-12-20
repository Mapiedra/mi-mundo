// Voz en español con la Web Speech API.
import { settings } from './storage.js';
import { numWords } from './numbers.js';

const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
let voices = [];

function isSpanish(v) { return v.lang.replace('_', '-').toLowerCase().startsWith('es'); }

function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices().filter(isSpanish);
}
if (synth) {
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);
}

export function spanishVoices() {
  loadVoices();
  return voices;
}

function pickVoice() {
  const wanted = settings.get('voice');
  if (wanted) {
    const v = voices.find((x) => x.name === wanted);
    if (v) return v;
  }
  const byLang = (re) => voices.filter((v) => re.test(v.lang.replace('_', '-')));
  const es = byLang(/^es-ES$/i);
  // Preferimos voces "naturales"/de Google si existen; suenan mejor.
  return es.find((v) => /natural|google|online/i.test(v.name)) || es[0] || voices[0] || null;
}

/** Habla un texto. Devuelve una promesa que se resuelve al terminar (o tras un tiempo prudente). */
export function speak(text, { rate, interrupt = true } = {}) {
  return new Promise((resolve) => {
    if (!synth || !text) return resolve();
    if (interrupt) synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES';
    const v = pickVoice();
    if (v) u.voice = v;
    u.rate = rate ?? settings.get('rate');
    u.pitch = 1.05;
    let done = false;
    const finish = () => { if (!done) { done = true; clearTimeout(t); resolve(); } };
    // Algunos navegadores no disparan "end": tope de seguridad.
    const t = setTimeout(finish, 1500 + text.length * 120);
    u.onend = finish;
    u.onerror = finish;
    synth.speak(u);
  });
}

export function stopSpeaking() {
  synth?.cancel();
}

/** Dice un número con palabras (así todas las voces lo pronuncian bien). */
export function sayNumber(n, prefix = '', opts) {
  return speak(prefix ? `${prefix} ${numWords(n)}` : numWords(n), opts);
}

/** Cuenta en voz alta de 1 a n, despacito. */
export async function countAloud(n, scope, onStep) {
  for (let k = 1; k <= n; k++) {
    if (scope && !scope.alive) return;
    onStep?.(k);
    await speak(numWords(k), { rate: Math.min(1, settings.get('rate') + 0.1) });
  }
}

/** Primer gesto del usuario: "despierta" la voz (necesario en iOS/Safari). */
export function unlockSpeech() {
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}

export const hasSpeech = !!synth;
