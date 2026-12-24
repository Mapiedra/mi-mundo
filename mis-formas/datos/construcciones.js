// @ts-check
// Dibujos que se construyen con formas. El tablero mide 400 × 300. Las piezas van de abajo arriba: la primera
// queda detrás. Los centros van separados (30
// o más), para saber cuál se toca aunque un hueco esté dentro de otro. Cada una guarda las proporciones de su forma: solo se dice su tamaño (`k` × 140), sitio y giro.

/** @typedef {{ f: string, x: number, y: number, k: number, giro?: number, color: string, es: string }} Parte   es: «el tejado» */
/**
 * @typedef {Object} Construccion
 * @property {string} id
 * @property {string} say       «la casa»
 * @property {Parte[]} partes
 * @property {string} [fondo]   SVG de detrás, desde el principio
 * @property {string} [remate]  SVG de los detalles que salen al terminar
 */

const suelo = (/** @type {string} */ c, y = 276) => `<path d="M0,${y}H400V300H0Z" fill="${c}" stroke="none"/>`;

/** @type {Construccion[]} */
export const CONSTRUCCIONES = [
  {
    id: 'casa', say: 'la casa', fondo: suelo('#b9dba0'),
    partes: [
      { f: 'cuadrado', x: 200, y: 206, k: 1.3, color: '#f3c98b', es: 'la pared' },
      { f: 'triangulo', x: 200, y: 71, k: 1.22, color: '#d6534f', es: 'el tejado' },
      { f: 'rectangulo', x: 170, y: 238, k: 0.61, giro: 90, color: '#8d6e63', es: 'la puerta' },
      { f: 'cuadrado', x: 236, y: 192, k: 0.42, color: '#8fc8ec', es: 'la ventana' },
      { f: 'circulo', x: 52, y: 52, k: 0.5, color: '#f3c33c', es: 'el sol' },
    ],
    remate: '<path d="M236,170V214M214,192H258" stroke="#5b7f9c"/><path d="M183,238V244" stroke="#f3c33c" stroke-width="6"/><path d="M330,276V230" stroke="#7a4a21" stroke-width="10"/><circle cx="330" cy="206" r="34" fill="#6fa83a"/>',
  },
  {
    id: 'barco', say: 'el barco', fondo: `${suelo('#a9d8f0', 236)}<path d="M200,30V190" stroke="#7a4a21" stroke-width="8"/>`,
    partes: [
      { f: 'semicirculo', x: 200, y: 224, k: 1.6, giro: 180, color: '#c0504a', es: 'el casco' },
      { f: 'triangulo', x: 200, y: 104, k: 1.15, color: '#f6e3c0', es: 'la vela' },
      { f: 'circulo', x: 156, y: 206, k: 0.32, color: '#8fc8ec', es: 'una ventana' },
      { f: 'circulo', x: 244, y: 206, k: 0.32, color: '#8fc8ec', es: 'otra ventana' },
      { f: 'estrella', x: 62, y: 58, k: 0.56, color: '#f3c33c', es: 'la estrella del cielo' },
    ],
    remate: '<path d="M10,262Q30,250 50,262T90,262M310,268Q330,256 350,268T390,268" fill="none" stroke="#4b97c4" stroke-width="5"/>',
  },
  {
    id: 'helado', say: 'el helado',
    partes: [
      { f: 'rectangulo', x: 250, y: 54, k: 0.62, giro: 90, color: '#c98a52', es: 'la galleta' },
      { f: 'circulo', x: 200, y: 116, k: 1.0, color: '#f2a5c0', es: 'la bola' },
      { f: 'triangulo', x: 200, y: 221, k: 1.1, giro: 180, color: '#d99a55', es: 'el cucurucho' },
      { f: 'circulo', x: 200, y: 38, k: 0.36, color: '#d6362f', es: 'la cereza' },
      { f: 'corazon', x: 200, y: 84, k: 0.36, color: '#b5273f', es: 'el adorno' },
    ],
    remate: '<path d="M168,176L222,240M200,170L236,212M232,176L178,240M200,170L164,212" stroke="#9c6428" stroke-width="3"/><path d="M203,24Q206,12 218,8" fill="none" stroke="#5f9e3a"/>',
  },
  {
    id: 'pez', say: 'el pez', fondo: '<rect x="0" y="0" width="400" height="300" fill="#d3ecf7" stroke="none"/><path d="M0,276Q60,262 120,276T240,276T400,272V300H0Z" fill="#ecd9a8" stroke="none"/>',
    partes: [
      { f: 'triangulo', x: 316, y: 156, k: 1.0, giro: -90, color: '#e39a2d', es: 'la cola' },
      { f: 'semicirculo', x: 184, y: 82, k: 0.66, color: '#e39a2d', es: 'la aleta' },
      { f: 'ovalo', x: 182, y: 156, k: 1.55, color: '#e76f51', es: 'el cuerpo' },
      { f: 'circulo', x: 126, y: 138, k: 0.34, color: '#ffffff', es: 'el ojo' },
      { f: 'circulo', x: 46, y: 62, k: 0.36, color: '#a9d8f0', es: 'la burbuja' },
    ],
    remate: '<circle cx="124" cy="138" r="8" fill="#2b2b33"/><path d="M96,176Q110,188 126,182" fill="none"/><path d="M190,136Q206,156 190,176M218,140Q232,156 218,172" fill="none" stroke="#a8462d"/><circle cx="66" cy="28" r="9" fill="#a9d8f0"/>',
  },
  {
    id: 'tren', say: 'el tren', fondo: '<path d="M0,274H400" stroke="#8d6e63" stroke-width="8"/>',
    partes: [
      { f: 'rectangulo', x: 150, y: 182, k: 1.34, color: '#d6534f', es: 'la máquina' },
      { f: 'cuadrado', x: 292, y: 164, k: 1.25, color: '#3d85c6', es: 'la cabina' },
      { f: 'rectangulo', x: 104, y: 106, k: 0.46, giro: 90, color: '#6b6f85', es: 'la chimenea' },
      { f: 'cuadrado', x: 302, y: 134, k: 0.5, color: '#cfeaf7', es: 'la ventana' },
      { f: 'circulo', x: 112, y: 243, k: 0.48, color: '#4a4f63', es: 'una rueda' },
      { f: 'circulo', x: 280, y: 243, k: 0.48, color: '#4a4f63', es: 'otra rueda' },
    ],
    remate: '<g fill="#e3e6ee" stroke="#a9afc0"><circle cx="112" cy="54" r="15"/><circle cx="142" cy="36" r="19"/><circle cx="182" cy="24" r="15"/></g><path d="M112,243V244M280,243V244" stroke="#fff" stroke-width="12"/>',
  },
  {
    id: 'robot', say: 'el robot', fondo: `${suelo('#dfe3ee')}<path d="M172,214V268M228,214V268" stroke="#8891a3" stroke-width="18"/><path d="M126,150L86,196M274,150L314,196" stroke="#8891a3" stroke-width="14"/><path d="M200,34V14" stroke="#8891a3" stroke-width="6"/>`,
    partes: [
      { f: 'rectangulo', x: 200, y: 172, k: 1.24, color: '#3d85c6', es: 'el cuerpo' },
      { f: 'cuadrado', x: 200, y: 78, k: 0.86, color: '#9fc4e6', es: 'la cabeza' },
      { f: 'circulo', x: 174, y: 62, k: 0.27, color: '#f3c33c', es: 'un ojo' },
      { f: 'circulo', x: 226, y: 62, k: 0.27, color: '#f3c33c', es: 'otro ojo' },
      { f: 'corazon', x: 232, y: 166, k: 0.44, color: '#e0455a', es: 'el corazón' },
    ],
    remate: '<path d="M178,102H222" stroke-width="6"/><circle cx="200" cy="12" r="8" fill="#e0455a"/><path d="M174,62V63M226,62V63" stroke-width="10"/>',
  },
  {
    id: 'flor', say: 'la flor', fondo: '<path d="M200,120V240" stroke="#5f9e3a" stroke-width="10"/><path d="M200,206Q236,196 244,170Q208,172 200,206Z" fill="#7cc04a"/>',
    partes: [
      { f: 'semicirculo', x: 200, y: 260, k: 1.0, giro: 180, color: '#c98338', es: 'la maceta' },
      { f: 'ovalo', x: 138, y: 104, k: 0.6, color: '#c45ea5', es: 'un pétalo' },
      { f: 'ovalo', x: 262, y: 104, k: 0.6, color: '#c45ea5', es: 'otro pétalo' },
      { f: 'ovalo', x: 200, y: 44, k: 0.6, giro: 90, color: '#c45ea5', es: 'otro pétalo' },
      { f: 'ovalo', x: 200, y: 164, k: 0.6, giro: 90, color: '#c45ea5', es: 'el último pétalo' },
      { f: 'circulo', x: 200, y: 104, k: 0.5, color: '#f3c33c', es: 'el centro' },
    ],
    remate: '<circle cx="190" cy="98" r="3" fill="#2b2b33"/><circle cx="210" cy="98" r="3" fill="#2b2b33"/><path d="M188,110Q200,121 212,110" fill="none"/>',
  },
  {
    id: 'cohete', say: 'el cohete', fondo: '<rect x="0" y="0" width="400" height="300" fill="#dcdff3" stroke="none"/>',
    partes: [
      { f: 'triangulo', x: 142, y: 226, k: 0.56, color: '#e76f51', es: 'un ala' },
      { f: 'triangulo', x: 258, y: 226, k: 0.56, color: '#e76f51', es: 'la otra ala' },
      { f: 'rectangulo', x: 200, y: 180, k: 1.2, giro: 90, color: '#f4f5fa', es: 'el cuerpo' },
      { f: 'triangulo', x: 200, y: 63, k: 0.8, color: '#d6534f', es: 'la punta' },
      { f: 'circulo', x: 200, y: 146, k: 0.42, color: '#8fc8ec', es: 'la ventana' },
      { f: 'estrella', x: 66, y: 66, k: 0.58, color: '#f3c33c', es: 'la estrella' },
    ],
    remate: '<path d="M176,258L188,292L200,270L212,292L224,258Z" fill="#f3a13c"/><circle cx="336" cy="70" r="24" fill="#f6e9b8"/>',
  },
];
