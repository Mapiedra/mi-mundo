// @ts-check
// Tipos del motor (JSDoc). No tiene código: sirve para que VS Code avise de errores
// y autocomplete al escribir un paquete.js o un juego propio.
//
// Uso en un paquete:   /** @type {import('../core/tipos.d.js').Paquete} */
export {};

/**
 * Un elemento de la colección: una marca, un país, un número…
 * Se identifica con `id` (también se aceptan `slug` o `code`, que el motor copia a `id`).
 * @typedef {Object} Elemento
 * @property {string} [id]
 * @property {string} [slug]
 * @property {string} [code]
 * @property {string} name   nombre que se ve
 * @property {string} say    cómo se pronuncia
 * @property {number} [level] nivel (1 si falta)
 * @property {string} [sub]  zona o grupo dentro de la colección (para distractores y categorías)
 * @property {string[]} [similar]  ids de elementos que se parecen (nivel experto)
 */

/**
 * @typedef {Object} Nivel
 * @property {number} id
 * @property {string} label
 * @property {string} icon
 * @property {string} [hint]
 */

/**
 * Zona: un filtro de la colección que el niño elige en el inicio (continente, grupo…).
 * @typedef {Object} Zona
 * @property {string} id
 * @property {string} label
 * @property {string} icon
 * @property {string} [color]
 * @property {string} [hint]
 * @property {(e: any) => boolean} test       qué elementos entran
 * @property {boolean} [continent]            se comporta como un continente (categoría por `sub`)
 * @property {string} [place]                 nombre para frases («¿De qué parte de España es?»)
 * @property {string} [cosa]                  cambia la palabra («comunidad» en vez de «país»)
 */

/**
 * @typedef {Object} Premio
 * @property {string} uno      «estrella», «sello»
 * @property {string} varios   «estrellas», «sellos»
 * @property {string} icono    «⭐», «🛂»
 * @property {string} [para]   cola de la frase de fin de ronda («para tu pasaporte»)
 */

/**
 * Juego declarado en el paquete. `tipo` es uno de los genéricos del motor o «propio».
 * @typedef {Object} JuegoDecl
 * @property {'elegir'|'escuchar'|'categoria'|'puzle'|'parejas'|'escribir'|'album'|'propio'} tipo
 * @property {string} [id]       ruta (#/id); por defecto, el tipo
 * @property {string} titulo
 * @property {string} [decir]    lo que dice la voz al tocar la tarjeta (por defecto, el título)
 * @property {string} icono
 * @property {string} color      blue · green · amber · purple · teal · red · navy
 * @property {string} pista      subtítulo de la tarjeta
 * @property {string} [modulo]   solo tipo «propio»: ruta del módulo, relativa al paquete
 * @property {Record<string, any>} [opciones]  ajustes propios de cada tipo (ver core/juegos/*.js)
 */

/**
 * @typedef {Object} Coleccion
 * @property {() => Promise<any[]>} cargar     carga los elementos (p. ej. con import())
 * @property {(e: any) => string} imagen        ruta de la imagen de un elemento
 * @property {(e: any) => string} [alt]         texto alternativo de la imagen
 * @property {string} cosa                      «marca», «país»…
 * @property {Premio} premio
 * @property {number} [minimo]                  mínimo de elementos en juego (por defecto 6)
 */

/**
 * Paquete: la declaración de una app de juegos (Mi Garaje, Mi Pasaporte…).
 * @typedef {Object} Paquete
 * @property {string} id           carpeta y nombre corto técnico («mi-garage»)
 * @property {string} nombre       «Mi Garaje de Marcas»
 * @property {string} corto        «Mi Garaje»
 * @property {string} clave        clave de localStorage (no cambiarla: ahí están los premios)
 * @property {'cuadrada'|'rect'} forma   imágenes cuadradas (logos) o 4:3 (banderas)
 * @property {{ principal: string, suave: string, borde: string }} tema
 * @property {Coleccion} coleccion
 * @property {{ icono: string, meta: string }} progreso   icono que avanza y meta de la barra
 * @property {{ inicio: string, instalado?: string }} saludos   voz al empezar y al instalar
 * @property {string} [sonidoInicio]   efecto al pulsar «¡Vamos!» (honk, success…)
 * @property {Nivel[]} [niveles]
 * @property {{ titulo: string, lista: Zona[], porDefecto: string }} [zonas]
 * @property {JuegoDecl[]} juegos
 * @property {Record<string, any>} [ajustesPorDefecto]    valores propios guardados (p. ej. region)
 * @property {{ elegirElementos?: boolean, probarVoz?: { id: string, frase: string } }} [ajustes]
 * @property {{ dondeEsta?: (e: any) => string }} [frases]
 */
