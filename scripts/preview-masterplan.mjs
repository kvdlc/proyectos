/**
 * Capturas de validación del masterplan.
 *
 * Dibuja encima de `plano-limpio.jpg` el mismo relleno que usa la app
 * (rojo vendido / lima disponible) y los polígonos definitivos de `geo.ts`,
 * a 2× para poder revisar el ajuste al seto lote por lote.
 *
 * Uso: node --experimental-strip-types scripts/preview-masterplan.mjs
 */
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { etiquetaLote, FORMAS_LOTES } from '../src/components/sections/masterplan-montebello/geo.ts'
import { lotes } from '../src/data/lotes.ts'

const RAIZ = fileURLToPath(new URL('..', import.meta.url))
const SRC = `${RAIZ}public/img/montebello/plano-limpio.jpg`
const W = 1600
const H = 1065
const Z = 2

const ESTADO = new Map(lotes.map((l) => [l.numero, l]))
const RELLENO = {
  Vendido: 'rgba(239,35,35,0.45)',
  Disponible: 'rgba(163,230,53,0.45)',
  Reservado: 'rgba(245,158,11,0.45)',
}

function svg(ancho, alto, etiquetas = true) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${W} ${H}">`
  for (const [numero, puntos] of Object.entries(FORMAS_LOTES)) {
    const n = Number(numero)
    const lote = ESTADO.get(n)
    const relleno = RELLENO[lote.estado]
    s += `<polygon points="${puntos.map((p) => `${p.x},${p.y}`).join(' ')}" fill="${relleno}" stroke="rgba(20,20,20,0.55)" stroke-width="0.7" stroke-linejoin="round"/>`
    if (etiquetas) {
      const etiqueta = etiquetaLote(n, lote.area)
      if (etiqueta) {
        s += `<text x="${etiqueta.x}" y="${etiqueta.yNumero}" font-family="sans-serif" font-size="${etiqueta.tamNumero}" font-weight="bold" fill="#fff" text-anchor="middle" paint-order="stroke" stroke="#1a1a1a" stroke-width="4" stroke-linejoin="round">${n}</text>`
        s += `<text x="${etiqueta.x}" y="${etiqueta.yArea}" font-family="sans-serif" font-size="${etiqueta.tamArea}" font-weight="bold" fill="#fff" text-anchor="middle" paint-order="stroke" stroke="#1a1a1a" stroke-width="3" stroke-linejoin="round">${lote.area} m²</text>`
      }
    }
  }
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="1"/></svg>`
  return Buffer.from(s)
}

const base = await sharp(SRC).resize({ width: W * Z, height: H * Z, kernel: 'lanczos3' }).toBuffer()
const overlay = await sharp(base).composite([{ input: svg(W * Z, H * Z) }]).png().toBuffer()

async function guardar(nombre, l, t, w, h, escala = 1) {
  await sharp(overlay)
    .extract({ left: Math.round(l * Z), top: Math.round(t * Z), width: Math.round(w * Z), height: Math.round(h * Z) })
    .resize({ width: Math.round(w * Z * escala), kernel: 'lanczos3' })
    .jpeg({ quality: 90 })
    .toFile(`${RAIZ}${nombre}`)
  console.log('→', nombre)
}

// Plano completo (calidad de impresión, 2000 px de ancho)
await sharp(overlay).resize({ width: 2000 }).jpeg({ quality: 90 }).toFile(`${RAIZ}preview-plano-precision.jpg`)
console.log('→ preview-plano-precision.jpg')

// Zoom 2× con los tres lotes del reporte: 27 (bien), 36 y 37 (mal).
await guardar('preview-plano-27-36-37.jpg', 900, 520, 660, 380, 2)

console.log('listo')
