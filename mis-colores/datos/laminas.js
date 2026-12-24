// @ts-check
// Las láminas de «Pintar libre». Cada zona (z) se pinta de un toque; lo demás es solo línea.

/** @param {string} n nombre @param {string} d */
const z = (n, d) => `<path class="z" data-z="${n}" d="${d}"/>`;
/** @param {string} n @param {number} x @param {number} y @param {number} r */
const c = (n, x, y, r) => z(n, `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`);
/** @param {number} x @param {number} y @param {number} r */
const ojo = (x, y, r) => `<circle class="n" cx="${x}" cy="${y}" r="${r}"/>`;

/** Dibujos de 320×240. @type {{ id: string, name: string, icono: string, svg: string }[]} */
export const LAMINAS = [
  { id: 'casa', name: 'La casa', icono: '🏠', svg:
    z('cielo', 'M4 4H316V190H4Z') + z('hierba', 'M4 184C60 170 110 184 160 178S270 170 316 184V236H4Z') + c('sol', 48, 46, 27)
    + z('nube', 'M222 58C206 58 206 36 222 36C224 20 248 18 254 30C268 22 284 32 280 44C292 46 290 58 280 58Z')
    + z('pared', 'M88 112H208V210H88Z') + z('tejado', 'M70 116L148 50L226 116Z') + z('puerta', 'M130 150H166V210H130Z')
    + z('ventana', 'M98 132H122V158H98Z') + z('ventana', 'M174 132H198V158H174Z')
    + z('tronco', 'M256 150H274V212H256Z') + z('árbol', 'M264 162C234 164 226 136 242 124C236 100 262 88 276 102C300 102 306 128 294 138C296 156 280 164 264 162Z') + '<circle class="n" cx="158" cy="182" r="3"/>' },
  { id: 'pez', name: 'El pez', icono: '🐟', svg:
    z('mar', 'M4 4H316V236H4Z') + z('arena', 'M4 208C60 192 110 214 170 204S270 196 316 210V236H4Z')
    + z('cola', 'M218 120C240 92 262 78 286 76C274 104 274 136 286 164C262 162 240 148 218 120Z')
    + z('aleta', 'M118 72C126 44 158 34 184 44C178 58 176 68 178 80Z') + z('aleta', 'M124 164C130 186 152 194 172 188C166 178 166 170 168 160Z')
    + z('cuerpo', 'M40 120C62 78 104 66 142 68C182 70 212 94 226 120C212 146 182 170 142 172C104 174 62 162 40 120Z')
    + z('raya', 'M120 69C134 100 134 140 120 171C134 173 146 172 154 171C168 140 168 100 154 69C146 67 134 67 120 69Z')
    + ojo(82, 108, 8) + '<path class="f" d="M52 132C62 138 72 138 80 134"/>'
    + c('burbuja', 40, 62, 13) + c('burbuja', 62, 32, 9)
    + z('alga', 'M284 214C270 200 294 190 280 174C298 176 304 192 298 214Z') + z('piedra', 'M50 216C50 194 96 192 104 216Z') },
  { id: 'mariposa', name: 'La mariposa', icono: '🦋', svg:
    z('ala', 'M152 112C136 60 90 20 54 34C18 50 34 116 72 126C104 134 136 128 152 116Z') + z('ala', 'M168 112C184 60 230 20 266 34C302 50 286 116 248 126C216 134 184 128 168 116Z')
    + z('ala', 'M152 120C120 122 78 136 70 170C64 206 104 218 126 196C144 178 152 146 152 128Z') + z('ala', 'M168 120C200 122 242 136 250 170C256 206 216 218 194 196C176 178 168 146 168 128Z')
    + c('lunar', 80, 78, 22) + c('lunar', 240, 78, 22) + c('lunar', 106, 170, 16) + c('lunar', 214, 170, 16)
    + z('cuerpo', 'M160 84C174 84 174 110 172 140C170 176 166 200 160 206C154 200 150 176 148 140C146 110 146 84 160 84Z') + c('cabeza', 160, 72, 17)
    + ojo(154, 70, 3) + ojo(166, 70, 3) + '<path class="f" d="M152 57C148 40 138 30 126 28M168 57C172 40 182 30 194 28"/>' },
  { id: 'tren', name: 'El tren', icono: '🚂', svg:
    z('humo', 'M58 40C40 40 40 16 58 16C64 2 90 4 92 18C108 16 110 40 92 40Z')
    + z('chimenea', 'M62 58H88V96H62Z') + z('cabina', 'M112 62H172V176H112Z') + z('techo', 'M102 46H182V64H102Z') + z('ventana', 'M126 78H158V108H126Z')
    + z('máquina', 'M36 92H114V176H36C28 158 28 110 36 92Z') + z('vagón', 'M196 96H300V176H196Z') + z('carga', 'M202 98C206 70 230 66 240 76C252 58 284 66 294 98Z')
    + '<path class="f" d="M172 162H196M8 212H312"/>' + c('rueda', 60, 186, 24) + c('rueda', 142, 186, 24) + c('rueda', 222, 188, 22) + c('rueda', 276, 188, 22)
    + ojo(60, 186, 5) + ojo(142, 186, 5) + ojo(222, 188, 5) + ojo(276, 188, 5) },
];
