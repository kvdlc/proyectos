#!/usr/bin/env node
/**
 * Prepara los recursos del brochure: fuentes Manrope embebidas en base64,
 * imágenes optimizadas/recortadas y el QR de montebello.ec.
 *
 * Uso: node build-assets.mjs
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import QRCode from 'qrcode'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PROYECTO = path.resolve(HERE, '..')
const IMG = path.join(PROYECTO, 'public/img/montebello')
const OUT = path.join(HERE, 'assets')
const IMG_OUT = path.join(OUT, 'img')

const PESOS = [400, 500, 600, 700, 800]

async function fuentes() {
  // Fuentes estáticas de Fontsource (una instancia por peso). Las versiones
  // variables de Google Fonts se incrustan como Type 3 en el PDF; estas no.
  const dir = path.join(HERE, 'node_modules/@fontsource/manrope/files')
  let salida = '/* Manrope (Fontsource, subset latin) embebida en base64 */\n'
  for (const peso of PESOS) {
    const archivo = path.join(dir, `manrope-latin-${peso}-normal.woff2`)
    const b64 = (await fs.readFile(archivo)).toString('base64')
    salida += `@font-face{font-family:Manrope;font-style:normal;font-weight:${peso};font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2')}\n`
  }
  await fs.writeFile(path.join(OUT, 'fonts.css'), salida)
  console.log(`fuentes: ${PESOS.length} pesos (Fontsource)`)
}

async function imagen(origen, destino, ancho, alto = null, { calidad = 86, posicion = 'centre' } = {}) {
  const ruta = path.join(IMG, origen)
  let p = sharp(ruta)
  if (alto) p = p.resize(ancho, alto, { fit: 'cover', position: posicion })
  else p = p.resize({ width: ancho, withoutEnlargement: true })
  await p.jpeg({ quality: calidad, mozjpeg: true }).toFile(path.join(IMG_OUT, destino))
  const { size } = await fs.stat(path.join(IMG_OUT, destino))
  console.log(`img: ${destino} ${(size / 1024).toFixed(0)} kB`)
}

async function main() {
  await fs.mkdir(IMG_OUT, { recursive: true })
  await fuentes()

  // Portada y páginas interiores (recortes pensados para la maqueta).
  await imagen('hero-estatico.jpg', 'portada.jpg', 1375, 1080, { calidad: 90 })
  await imagen('proyecto/03.jpg', 'vista-ambato.jpg', 1400, 940)
  await imagen('proyecto/06.jpg', 'via-acceso.jpg', 1100, 900)
  await imagen('obras/02.jpg', 'obras-acceso.jpg', 1000, 1000)
  await imagen('masterplan-final.jpg', 'plano.jpg', 1600)
  // Foto oficial del vehículo del sorteo (SWM G01 blanco) enviada por el cliente.
  await imagen('sorteo-swm-g01.jpg', 'sorteo.jpg', 1000, null, { calidad: 90 })

  // Clientes (9 fotos de firmas y entrega de carpetas).
  for (let i = 1; i <= 9; i += 1) {
    const n = String(i).padStart(2, '0')
    await imagen(`clientes/${n}.jpg`, `cliente-${n}.jpg`, 620, 620, { calidad: 84 })
  }

  // Equipo: retratos y fotos grupales.
  await imagen('equipo-kevin.jpg', 'equipo-kevin.jpg', 620, 620, { calidad: 85 })
  await imagen('equipo-franklin.jpg', 'equipo-franklin.jpg', 620, 620, { calidad: 85 })
  await imagen('equipo-jorge.jpg', 'equipo-jorge.jpg', 620, 620, { calidad: 85 })
  await imagen('proyecto/02.jpg', 'equipo-tecnico.jpg', 1800, null, { calidad: 86 })
  await imagen('proyecto/04.jpg', 'equipo-comercial.jpg', 1400, null, { calidad: 86 })

  // Logo (se usa PNG con transparencia, sin recomprimir).
  await fs.copyFile(path.join(IMG, 'logos/logo-horizontal.png'), path.join(IMG_OUT, 'logo.png'))
  await fs.copyFile(
    path.join(IMG, 'logos/logo-horizontal-blanco.png'),
    path.join(IMG_OUT, 'logo-blanco.png'),
  )
  await fs.copyFile(
    path.join(IMG, 'logos/logo-contenedor.png'),
    path.join(IMG_OUT, 'logo-sello.png'),
  )
  await fs.copyFile(
    path.join(IMG, 'logos/empresas/altic.png'),
    path.join(IMG_OUT, 'altic.png'),
  )
  await fs.copyFile(
    path.join(IMG, 'logos/empresas/blis-corp.png'),
    path.join(IMG_OUT, 'blis-corp.png'),
  )

  // QR real a https://montebello.ec
  const qr = await QRCode.toString('https://montebello.ec', {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 0,
    color: { dark: '#024053', light: '#ffffff' },
  })
  await fs.writeFile(path.join(OUT, 'qr.svg'), qr)
  console.log('qr: assets/qr.svg')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
