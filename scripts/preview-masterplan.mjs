/**
 * Verificación visual de los polígonos del masterplan.
 *
 * Dibuja el contorno de los 37 lotes de `geo.ts` sobre la imagen final para
 * revisar el ajuste lote por lote. Escribe `preview-plano-poligonos.jpg`.
 *
 * Uso: node --experimental-strip-types scripts/preview-masterplan.mjs
 */
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { FORMAS_LOTES, PLANO } from '../src/components/sections/masterplan-montebello/geo.ts'

const RAIZ = fileURLToPath(new URL('..', import.meta.url))
const SRC = `${RAIZ}public${PLANO.src}`
const { ancho: W, alto: H } = PLANO

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`
for (const [numero, puntos] of Object.entries(FORMAS_LOTES)) {
  const cadena = puntos.map((p) => `${p.x},${p.y}`).join(' ')
  svg += `<polygon points="${cadena}" fill="rgba(0,229,255,0.10)" stroke="#ff2d95" stroke-width="1.4"/>`
  const cx = puntos.reduce((suma, p) => suma + p.x, 0) / puntos.length
  const cy = puntos.reduce((suma, p) => suma + p.y, 0) / puntos.length
  svg += `<text x="${cx}" y="${cy}" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="bold" fill="#fff" stroke="#000" stroke-width="3.5" paint-order="stroke">${numero}</text>`
}
svg += '</svg>'

await sharp(SRC)
  .composite([{ input: Buffer.from(svg) }])
  .jpeg({ quality: 92 })
  .toFile(`${RAIZ}preview-plano-poligonos.jpg`)

console.log('→ preview-plano-poligonos.jpg')
