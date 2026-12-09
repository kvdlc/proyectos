import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { createFileRoute } from '@tanstack/react-router'

/**
 * Sirve `proyecto.mp4` con soporte de HTTP Range.
 *
 * El handler estático de Nitro devuelve siempre 200 con el archivo completo, así
 * que el `<video>` no puede hacer seek ni cargar solo los metadatos. Esta ruta
 * responde 206 cuando el navegador pide un rango y mantiene `Accept-Ranges`.
 *
 * El archivo vive en `public/video/` durante el desarrollo y en
 * `.output/public/video/` en el build de producción.
 */
const NOMBRE = 'proyecto.mp4'

async function ubicarVideo(): Promise<{ ruta: string; tamano: number } | null> {
  for (const ruta of [
    join(process.cwd(), 'public', 'video', NOMBRE),
    join(process.cwd(), '.output', 'public', 'video', NOMBRE),
  ]) {
    try {
      const info = await stat(ruta)
      if (info.isFile()) return { ruta, tamano: info.size }
    } catch {
      // Prueba la siguiente ubicación.
    }
  }
  return null
}

function respuestaDeError(tamano: number): Response {
  return new Response(null, {
    status: 416,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes */${tamano}`,
    },
  })
}

export const Route = createFileRoute('/api/video')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const video = await ubicarVideo()
        if (!video) {
          return new Response('Video no disponible', { status: 404 })
        }

        const { ruta, tamano } = video
        const cabecerasBase: Record<string, string> = {
          'Content-Type': 'video/mp4',
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=86400',
          'Content-Disposition': `inline; filename="${NOMBRE}"`,
        }

        const rango = request.headers.get('range')
        if (!rango) {
          return new Response(
            Readable.toWeb(createReadStream(ruta)) as unknown as ReadableStream<Uint8Array>,
            {
              status: 200,
              headers: { ...cabecerasBase, 'Content-Length': String(tamano) },
            },
          )
        }

        const coincidencia = /^bytes=(\d*)-(\d*)$/.exec(rango.trim())
        if (!coincidencia) return respuestaDeError(tamano)

        const [, inicioTexto, finTexto] = coincidencia
        let inicio = inicioTexto ? Number(inicioTexto) : 0
        let fin = finTexto ? Number(finTexto) : tamano - 1

        // Rango sufijo (`bytes=-500`): los últimos N bytes.
        if (!inicioTexto && finTexto) {
          inicio = Math.max(tamano - Number(finTexto), 0)
          fin = tamano - 1
        }

        if (
          !Number.isFinite(inicio) ||
          !Number.isFinite(fin) ||
          inicio < 0 ||
          inicio >= tamano ||
          inicio > fin
        ) {
          return respuestaDeError(tamano)
        }

        fin = Math.min(fin, tamano - 1)

        return new Response(
          Readable.toWeb(createReadStream(ruta, { start: inicio, end: fin })) as unknown as ReadableStream<Uint8Array>,
          {
            status: 206,
            headers: {
              ...cabecerasBase,
              'Content-Length': String(fin - inicio + 1),
              'Content-Range': `bytes ${inicio}-${fin}/${tamano}`,
            },
          },
        )
      },
    },
  },
})
