import sharp from 'sharp'
import { mkdir, rename } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const raiz = join(__dirname, '..')

const PANOS = ['bloque-1a', 'bloque-a2', 'bloque-b1', 'bloque-b2', 'bloque-c1']

async function optimizarPanoramas() {
  for (const nombre of PANOS) {
    const entrada = join(raiz, 'public', '360', `${nombre}.jpg`)
    const salida = join(raiz, 'public', '360', `${nombre}.jpg`)
    const temporal = join(raiz, 'public', '360', `${nombre}.tmp.jpg`)
    await sharp(entrada)
      .resize(4096, 2048, { fit: 'fill', withoutEnlargement: false })
      .jpeg({ quality: 72, mozjpeg: true })
      .toFile(temporal)
    await rename(temporal, salida)
    console.log(`✓ ${nombre}.jpg`)
  }
}

async function generarIconos() {
  const logo = join(raiz, 'public', 'logos', 'logo-blanco.png')
  const destino = join(raiz, 'public', 'logos')
  await mkdir(destino, { recursive: true })

  for (const tamano of [192, 512]) {
    const logoEscalado = await sharp(logo)
      .resize(Math.round(tamano * 0.72), null, { fit: 'inside' })
      .toBuffer()

    await sharp({
      create: { width: tamano, height: tamano, channels: 4, background: { r: 6, g: 38, b: 15, alpha: 1 } },
    })
      .composite([{ input: logoEscalado, gravity: 'center' }])
      .png()
      .toFile(join(destino, `icon-${tamano}.png`))
    console.log(`✓ icon-${tamano}.png`)
  }
}

await optimizarPanoramas()
await generarIconos()
console.log('Listo.')
