// @ts-check
// «Cómo me siento»: caras grandes y sencillas, con una pista al lado. Las mismas tres personas en todas.
import { T } from '../../componentes/escena.js';
import { def, en } from './piezas.js';

/** @type {Record<string, { piel: string, detras: string, delante: string, ropa: string }>} */
const GENTE = {
  nino: { piel: '#f6cfa8', ropa: '#5aa9e6', detras: '', delante: `<path d="M-84-14c-10-64 34-92 84-92s94 28 84 92c-10-24-20-36-34-46-36 12-72 10-96-4-18 10-30 26-38 50z" fill="#6b4423" ${T}/>` },
  nina: { piel: '#e2ad7e', ropa: '#f2c14e', detras: `<path d="M-86-20c-60-20-70 60-34 84 20-10 34-30 34-50zM86-20c60-20 70 60 34 84-20-10-34-30-34-50z" fill="#2e211b" ${T}/>`, delante: `<path d="M-84-10c-10-66 34-96 84-96s94 30 84 96c-20-38-50-56-84-58-34 2-64 20-84 58z" fill="#2e211b" ${T}/><circle cx="-90" cy="-14" r="10" fill="#e23b32" ${T}/><circle cx="90" cy="-14" r="10" fill="#e23b32" ${T}/>` },
  abuelo: { piel: '#f3c9a5', ropa: '#6fa06c', detras: '', delante: `<path d="M-82 6c-22-24-14-62 12-72-4 26-4 44-12 72zM82 6c22-24 14-62-12-72 4 26 4 44 12 72z" fill="#e4e6e8" ${T}/>` },
};
const ojo = (/** @type {number} */ x) => `<circle cx="${x}" cy="0" r="8" fill="#1a1a1a"/>`;
const L = `fill="none" stroke="#1a1a1a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"`;
/** @type {Record<string, { cara: string, pista: string, fondo: string, tono?: string }>} */
const CARAS = {
  contento: { fondo: '#fff3cf', cara: `${ojo(-32)}${ojo(32)}<path d="M-46-22q14-12 28 0M18-22q14-12 28 0" ${L}/><path d="M-42 26h84c-4 36-22 46-42 46s-38-10-42-46z" fill="#8e2a20" ${T}/><path d="M-34 28h68v11h-68z" fill="#fff"/>`, pista: `<circle cx="344" cy="58" r="22" fill="#ffd23f" ${T}/><path d="M344 14v12M344 90v12M300 58h12M376 58h12M313 27l8 8M367 81l8 8M375 27l-8 8M321 81l-8 8" fill="none" ${T}/>` },
  triste: { fondo: '#dfe8f1', cara: `${ojo(-32)}${ojo(32)}<path d="M-50-16l26-12M50-16 24-28" ${L}/><path d="M-30 58q30-28 60 0" ${L}/><path d="M-34 14c9 13 12 19 12 26a12 12 0 0 1-24 0c0-7 4-13 12-26z" fill="#58b4ea" stroke="#1a1a1a" stroke-width="3"/>`, pista: `<path d="M308 76c-26 0-26-34 0-34 4-26 46-26 52-4 28-4 30 38 2 38z" fill="#a9b6c4" ${T}/><path d="M316 92l-6 18M338 92l-6 18M360 92l-6 18" stroke="#58b4ea" stroke-width="6" stroke-linecap="round"/>` },
  enfadado: { fondo: '#fbd9cf', tono: '#f0907a', cara: `${ojo(-32)}${ojo(32)}<path d="M-54-32l34 16M54-32 20-16" ${L} style="stroke-width:9"/><path d="M-34 60c10-24 58-24 68 0z" fill="#fff" ${T}/><path d="M-16 45v15M0 42v18M16 45v15" stroke="#1a1a1a" stroke-width="3"/>`, pista: `<path d="M352 24l-34 46h24l-12 42 42-54h-26l18-34z" fill="#e23b32" ${T}/>` },
  tranquilo: { fondo: '#e0f0e2', cara: `<path d="M-46 0q14 12 28 0M18 0q14 12 28 0" ${L}/><path d="M-24 42q24 16 48 0" ${L}/>`, pista: `<path d="M306 60c16-22 38-22 50-4 6 14-10 22-18 12M300 88c22-16 52-12 76 0" fill="none" stroke="#5a9c86" stroke-width="7" stroke-linecap="round"/>` },
  asustado: { fondo: '#dcd5ee', cara: `<circle cx="-32" cy="0" r="18" fill="#fff" ${T}/><circle cx="32" cy="0" r="18" fill="#fff" ${T}/><circle cx="-32" cy="0" r="5" fill="#1a1a1a"/><circle cx="32" cy="0" r="5" fill="#1a1a1a"/><path d="M-52-30q18-14 34-8M52-30Q34-44 18-38" ${L}/><ellipse cy="54" rx="15" ry="20" fill="#5b1d18" ${T}/>`, pista: `<path d="M306 112V60c0-46 72-46 72 0v52l-14-12-11 12-11-12-11 12-11-12z" fill="#fff" ${T}/><circle cx="330" cy="58" r="5" fill="#1a1a1a"/><circle cx="354" cy="58" r="5" fill="#1a1a1a"/><ellipse cx="342" cy="76" rx="6" ry="8" fill="#1a1a1a"/>` },
  cansado: { fondo: '#dbe0ea', cara: `<path d="M-48 0h32M16 0h32" ${L}/><path d="M-46 14q14 8 28 0M18 14q14 8 28 0" fill="none" stroke="#9b7a86" stroke-width="4" stroke-linecap="round"/><path d="M-50-18q14 2 30 8M50-18Q36-16 20-10" ${L} style="stroke-width:4"/><ellipse cy="52" rx="24" ry="20" fill="#8e2a20" ${T}/>`, pista: `<path transform="translate(80 2) scale(.8)" d="M300 96h26l-26 30h26M330 56h30l-30 34h30M362 18h22l-22 26h22" fill="none" stroke="#5563a8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` },
};
/** @param {string} quien @param {string} c */
function persona(quien, c) {
  const g = GENTE[quien], k = CARAS[c];
  return `<rect width="400" height="300" fill="${k.fondo}"/>${en(186, 140, `${g.detras}<path d="M-100 164c4-56 44-76 100-76s96 20 100 76z" fill="${g.ropa}" ${T}/><path d="M-22 74h44v24q-22 16-44 0z" fill="${g.piel}" ${T}/>
    <circle cx="-86" cy="6" r="16" fill="${g.piel}" ${T}/><circle cx="86" cy="6" r="16" fill="${g.piel}" ${T}/><path d="M-84-14c0-52 36-84 84-84s84 32 84 84c0 64-34 104-84 104S-84 50-84-14z" fill="${k.tono || g.piel}" ${T}/>${k.cara}${g.delante}`)}${k.pista}`;
}

const PARES = [['contento', 'triste'], ['enfadado', 'tranquilo'], ['asustado', 'cansado']];
/** @type {import('./piezas.js').Variante[]} */
export default PARES.flatMap((p) => [['nino', 'el niño'], ['nina', 'la niña'], ['abuelo', 'el abuelo']].map(([quien, n]) => def(p[0], `cara-${quien}-${p[0]}`, {
  n, pregunta: `¿Cómo está ${n}?`, adj: Object.fromEntries(p.map((c) => [c, quien === 'nina' ? c.replace(/o$/, 'a') : c])), d: (c) => persona(quien, c) })));
