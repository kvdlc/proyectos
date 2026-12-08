import { useEffect, useRef } from 'react'
import { sitio } from '~/data/site'

/**
 * Meta Pixel (opcional).
 *
 * `__root.tsx` ya inyecta el píxel en todas las rutas cuando existe
 * `VITE_META_PIXEL_ID`. Este componente cubre dos casos:
 *
 * 1. Deja el píxel disponible en una ruta concreta si la raíz no pudo
 *    inyectarlo (por ejemplo, una entrada directa a una landing de campaña).
 * 2. Dispara el evento de conversión `Lead` una sola vez por montaje cuando
 *    la página es la de agradecimiento.
 *
 * Sin `VITE_META_PIXEL_ID` no agrega scripts ni dispara eventos: la página
 * funciona igual.
 */
const PIXEL_ID = ((import.meta.env.VITE_META_PIXEL_ID as string | undefined) ?? '').trim()

interface FbqStub {
  (...args: unknown[]): void
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  loaded?: boolean
  version?: string
}

declare global {
  interface Window {
    _fbq?: unknown
  }
}

function inyectarPixel(id: string) {
  if (typeof window === 'undefined') return
  // La raíz ya lo cargó: no volver a inicializar ni duplicar el PageView.
  if (typeof window.fbq === 'function') return

  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  }) as FbqStub
  fbq.queue = []
  fbq.loaded = true
  fbq.version = '2.0'

  window.fbq = fbq as unknown as NonNullable<Window['fbq']>
  window._fbq = fbq

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)

  fbq('init', id)
  fbq('track', 'PageView')
}

export function MetaPixel({
  lead = false,
  contenido,
}: {
  /** Dispara `fbq('track', 'Lead')` una vez al montar. */
  lead?: boolean
  /** Nombre del contenido para el evento de conversión. */
  contenido?: string
}) {
  const disparado = useRef(false)

  useEffect(() => {
    if (!PIXEL_ID) return
    inyectarPixel(PIXEL_ID)
    if (!lead || disparado.current) return

    disparado.current = true
    window.fbq?.('track', 'Lead', {
      content_name: contenido ?? `${sitio.nombre} · solicitud`,
      content_category: 'lotes',
      currency: 'USD',
      value: 1,
    })
  }, [lead, contenido])

  return null
}
