#!/usr/bin/env node
/**
 * Brochure Montebello — genera index.html desde plantilla.html y src/data/lotes.ts,
 * lo imprime a PDF con Chromium y deja la captura de portada.
 *
 * Uso:  node build.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PROYECTO = path.resolve(HERE, '..')
const PDF = path.join(PROYECTO, 'brochure-montebello.pdf')
const PREVIEW = path.join(PROYECTO, 'preview-brochure-p1.jpg')

const PRECIO_M2 = 120
const DESCUENTO_CONTADO = 0.03

// ---------- datos ----------
const fuente = fs.readFileSync(path.join(PROYECTO, 'src/data/lotes.ts'), 'utf8')
const bloque = fuente.match(/const DATOS[^=]*=\s*\[([\s\S]*?)\n\]/)[1]
const lotes = [...bloque.matchAll(/\[\s*(\d+),\s*(\d+),\s*'(\w+)'\s*\]/g)].map((m) => ({
  numero: Number(m[1]),
  area: Number(m[2]),
  estado: m[3],
  precio: Number(m[2]) * PRECIO_M2,
  bloque: Number(m[1]) <= 7 ? 1 : Number(m[1]) <= 21 ? 2 : 3,
}))

if (lotes.length !== 37) throw new Error(`Se esperaban 37 lotes y hay ${lotes.length}`)

const usd = (n) => '$' + n.toLocaleString('es-EC')
const disponibles = lotes.filter((l) => l.estado === 'Disponible')
const vendidos = lotes.filter((l) => l.estado === 'Vendido')
const precioMin = Math.min(...lotes.map((l) => l.precio))

const fila = (l) => {
  const disp = l.estado === 'Disponible'
  return `<tr class="${disp ? 'disp' : ''}"><td class="c-n">${l.numero}</td><td class="c-a">${l.area}</td><td class="c-p">${usd(l.precio)}</td><td class="c-e"><span class="pill ${disp ? 'on' : 'off'}">${disp ? 'Disponible' : 'Vendido'}</span></td></tr>`
}

const ejemplo = disponibles.find((l) => l.area !== 300) ?? disponibles[0]
const entrada = Math.round(ejemplo.precio * 0.5)
const contadoEjemplo = Math.round(ejemplo.precio * (1 - DESCUENTO_CONTADO))
const contadoDesde = Math.round(precioMin * (1 - DESCUENTO_CONTADO))

const wa = '593939011068'
const waTexto = encodeURIComponent(
  'Hola, quiero información sobre los lotes de Montebello Ambato Club House.',
)

const vars = {
  TOTAL: String(lotes.length),
  DISPONIBLES: String(disponibles.length),
  VENDIDOS: String(vendidos.length),
  PRECIO_MIN: usd(precioMin),
  ROWS_A: lotes.slice(0, 19).map(fila).join(''),
  ROWS_B: lotes.slice(19).map(fila).join(''),
  CHIPS: disponibles
    .map(
      (l) =>
        `<div class="chip-lote"><b>Lote ${l.numero}</b><span>${l.area} m² · ${usd(l.precio)}</span></div>`,
    )
    .join(''),
  EJ_N: String(ejemplo.numero),
  EJ_AREA: String(ejemplo.area),
  EJ_BLOQUE: String(ejemplo.bloque),
  EJ_PRECIO: usd(ejemplo.precio),
  EJ_ENTRADA: usd(entrada),
  EJ_SALDO: usd(ejemplo.precio - entrada),
  EJ_CONTADO: usd(contadoEjemplo),
  CONTADO_DESDE: usd(contadoDesde),
  WA: wa,
  WA_TEXTO: waTexto,
}

let html = fs.readFileSync(path.join(HERE, 'plantilla.html'), 'utf8')
for (const [clave, valor] of Object.entries(vars)) {
  html = html.split(`{{${clave}}}`).join(valor)
}
const pendientes = [...html.matchAll(/{{[A-Z_]+}}/g)]
if (pendientes.length) throw new Error(`Placeholders sin resolver: ${pendientes.map((m) => m[0])}`)

fs.writeFileSync(path.join(HERE, 'index.html'), html)
console.log('html: brochure/index.html')

// ---------- pdf ----------
const chromium = (args) =>
  execFileSync('/usr/bin/chromium', args, { stdio: ['ignore', 'pipe', 'pipe'], timeout: 180000 })

chromium([
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--hide-scrollbars',
  '--no-pdf-header-footer',
  '--print-to-pdf-no-header',
  '--run-all-compositor-stages-before-draw',
  '--virtual-time-budget=10000',
  `--print-to-pdf=${PDF}`,
  `file://${path.join(HERE, 'index.html')}`,
])

const info = execFileSync('pdfinfo', [PDF], { encoding: 'utf8' })
const paginas = Number(info.match(/^Pages:\s+(\d+)/m)[1])
console.log(`pdf: ${PDF} · ${paginas} páginas`)

// Ninguna página puede quedar vacía: se compara el texto extraído por página.
const texto = execFileSync('pdftotext', ['-layout', PDF, '-'], { encoding: 'utf8' })
const porPagina = texto.split('\f').slice(0, paginas)
porPagina.forEach((t, i) => {
  const limpio = t.replace(/\s+/g, ' ').trim()
  console.log(`  p${i + 1}: ${limpio.length} caracteres`)
  if (limpio.length < 80) throw new Error(`La página ${i + 1} parece vacía`)
})

// ---------- captura de portada ----------
const png = path.join(HERE, 'portada.png')
chromium([
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--hide-scrollbars',
  '--force-device-scale-factor=2',
  '--window-size=794,1123',
  '--virtual-time-budget=8000',
  `--screenshot=${png}`,
  `file://${path.join(HERE, 'index.html')}`,
])

await sharp(png).jpeg({ quality: 92 }).toFile(PREVIEW)
fs.unlinkSync(png)
console.log(`preview: ${PREVIEW}`)

// ---------- hoja de contacto (7 páginas) ----------
const tmp = fs.mkdtempSync('/tmp/brochure-')
execFileSync('pdftoppm', ['-r', '100', '-jpeg', '-jpegopt', 'quality=86', PDF, path.join(tmp, 'p')])
const paginasJpg = fs
  .readdirSync(tmp)
  .filter((f) => f.endsWith('.jpg'))
  .sort()
const ancho = 380
const alto = 537
const gap = 18
const cols = 4
const filas = Math.ceil(paginasJpg.length / cols)
const piezas = await Promise.all(
  paginasJpg.map(async (f, i) => ({
    input: await sharp(path.join(tmp, f)).resize(ancho, alto, { fit: 'cover' }).toBuffer(),
    left: (i % cols) * (ancho + gap) + gap,
    top: Math.floor(i / cols) * (alto + gap) + gap,
  })),
)
await sharp({
  create: {
    width: cols * ancho + (cols + 1) * gap,
    height: filas * alto + (filas + 1) * gap,
    channels: 3,
    background: '#ffffff',
  },
})
  .composite(piezas)
  .jpeg({ quality: 88 })
  .toFile(path.join(PROYECTO, 'preview-brochure-paginas.jpg'))
fs.rmSync(tmp, { recursive: true, force: true })
console.log(`contacto: preview-brochure-paginas.jpg (${paginasJpg.length} páginas)`)

if (paginas !== 7) throw new Error(`Se esperaban exactamente 7 páginas y salieron ${paginas}`)
