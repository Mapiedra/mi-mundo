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
 * @property {boolean} [sinEs]     al acertar se dice «¡Muy bien! pato» en vez de «¡Muy bien! Es pato»
 */

/**
 * @typedef {Object} Nivel
 * @property {number} id
 * @property {string} label
 * @property {string} icon
 * @property {string} [hint]
 */

/**
 * Opción de `variante` (como un nivel, pero con id de texto).
 * @typedef {{ id: string, label: string, icon: string, hint?: string }} OpcionVariante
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
 * @property {boolean} [oculto]    sin tarjeta en el inicio (se entra desde otro juego, p. ej. #/record)
 * @property {boolean} [principal] tarjeta destacada (más grande) en el inicio
 */

/**
 * Una opción de una pregunta hecha (ver `Pregunta`).
 * @typedef {Object} OpcionPregunta
 * @property {string} id
 * @property {boolean} bien     es la respuesta (solo una)
 * @property {string} texto     lo que se lee en el botón, o su etiqueta para lectores de pantalla
 * @property {string} decir     lo que dice la voz al escucharla o al fallar con ella
 * @property {Node} [dibujo]    en escuchar, lo que se toca
 * @property {Node | null} [icono]   en elegir, dibujo pequeño junto al texto
 */

/**
 * Pregunta ya hecha para «escuchar» y «elegir» (`opciones.preguntas`), cuando no basta con un elemento
 * de la colección: escenas, frases…
 * @typedef {Object} Pregunta
 * @property {any} e              elemento que gana el premio
 * @property {string} decir       la pregunta, con voz
 * @property {OpcionPregunta[]} opciones   ya barajadas
 * @property {string} [acierto]   frase tras el ánimo («¡Muy bien! La pelota está dentro de la caja»)
 * @property {string} [texto]     en elegir, la pregunta escrita
 * @property {Node} [dibujo]      en elegir, lo que se mira
 * @property {Node} [cabecera]    en escuchar, algo encima del botón de escuchar
 * @property {boolean} [brilla]   la respuesta brilla desde el principio
 */

/**
 * Un ajuste propio del paquete (sección de Ajustes para adultos).
 * @typedef {Object} AjusteDecl
 * @property {'opciones'|'si-no'|'modulo'} tipo   botones para elegir un valor, interruptor, o un módulo propio
 * @property {string} [clave]            clave guardada (la leen los juegos con settings.get)
 * @property {string} [etiqueta]
 * @property {string} [modulo]           solo «modulo»: ruta relativa al paquete; exporta montar(caja)
 * @property {any[]} [valores]           solo «opciones»
 * @property {Record<string, string>} [nombres]   texto de cada valor (si no, el valor tal cual)
 */

/**
 * @typedef {Object} SeccionAjustes
 * @property {string} titulo
 * @property {string} [texto]   explicación bajo el título
 * @property {AjusteDecl[]} lista
 */

/**
 * @typedef {Object} Coleccion
 * @property {() => Promise<any[]>} cargar     carga los elementos (p. ej. con import())
 * @property {(e: any) => string} [imagen]      ruta de la imagen de un elemento (si la colección tiene imágenes)
 * @property {(e: any) => Node} [dibujo]        colección sin imágenes: cómo se dibuja un elemento (p. ej. una letra)
 * @property {number} [parecidosDesde]          nivel desde el que las opciones incorrectas se parecen (`similar`); por defecto 4
 * @property {(e: any) => string} [alt]         texto alternativo de la imagen
 * @property {string} cosa                      «marca», «país»…
 * @property {Premio} premio
 * @property {number} [minimo]                  mínimo de elementos en juego (por defecto 6)
 * @property {boolean} [completar]              si en la zona no hay bastantes opciones incorrectas, se cogen de toda la colección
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
 * @property {{ icono: string, meta: string, extra?: () => string }} progreso   icono que avanza y meta de la barra;
 *           extra: texto que se añade a los premios en el inicio (p. ej. «🏆 120» del récord)
 * @property {{ inicio: string, instalado?: string }} saludos   voz al empezar y al instalar
 * @property {string} [sonidoInicio]   efecto al pulsar «¡Vamos!» (honk, success…)
 * @property {Nivel[]} [niveles]
 * @property {{ titulo?: string, decir?: (n: Nivel) => string }} [textoNiveles]   título y voz del selector de niveles (por defecto: Qué nivel)
 * @property {{ titulo: string, lista: Zona[], porDefecto: string, clave?: string, decir?: (z: Zona) => string }} [zonas]
 *           clave: dónde se guarda la zona elegida (por defecto «region»); decir: qué dice la voz al elegirla
 * @property {{ titulo: string, clave: string, lista: OpcionVariante[] }} [variante]   tercer selector del inicio (p. ej. ABC / abc);
 *           clave: dónde se guarda lo elegido (la primera de la lista si no hay nada)
 * @property {JuegoDecl[]} juegos
 * @property {Record<string, any>} [ajustesPorDefecto]    valores propios guardados (p. ej. region)
 * @property {AjustesPaquete} [ajustes]
 * @property {{ dondeEsta?: (e: any) => string }} [frases]
 */

/**
 * Ajustes para adultos de un paquete.
 * @typedef {Object} AjustesPaquete
 * @property {boolean} [elegirElementos]   elegir qué elementos aparecen (marcas de Mi Garaje)
 * @property {{ id?: string, frase: string }} [probarVoz]   con id: «frase + nombre del elemento»; sin id: la frase
 * @property {('options'|'puzzle'|'pairs')[]} [comunes]   ajustes comunes de juegos que se muestran (por defecto, los tres)
 * @property {SeccionAjustes[]} [secciones]   secciones propias, antes de «Voz y sonido»
 * @property {{ texto?: string, tambien?: Record<string, any> }} [borrar]   botón de borrar premios: texto y otros valores que se reinician
 */
