import { useState } from 'react'
import { Hand, Lock, Minus, Plus } from 'lucide-react'
import { cn } from '~/lib/utils'

interface MapaGoogleProps {
  /** Consulta cruda: "lat,lng" o una dirección. Se codifica dentro del componente. */
  consulta: string
  titulo: string
  /** Clases del contenedor (alto, bordes, radios). */
  className?: string
  zoomInicial?: number
  /** Botones + / − superpuestos. En la sección Ubicación van activos. */
  controlesZoom?: boolean
}

const ZOOM_MIN = 4
const ZOOM_MAX = 19

/**
 * Mapa embebido de Google con dos mejoras de usabilidad:
 *
 * - En desktop muestra controles de zoom propios (+ / −) sobre el iframe.
 * - En móvil el iframe arranca bloqueado (pointer-events: none) con un overlay
 *   que se toca para activarlo. Así un swipe vertical sigue haciendo scroll de
 *   la página en lugar de quedar atrapado por el mapa. Un botón "Bloquear mapa"
 *   devuelve el control a la página.
 */
export function MapaGoogle({
  consulta,
  titulo,
  className,
  zoomInicial = 15,
  controlesZoom = true,
}: MapaGoogleProps) {
  const [zoom, setZoom] = useState(zoomInicial)
  const [activo, setActivo] = useState(false)

  const mapaEmbed = `https://www.google.com/maps?q=${encodeURIComponent(
    consulta,
  )}&z=${zoom}&hl=es&output=embed&gestureHandling=cooperative`

  const cambiarZoom = (delta: number) => {
    setZoom((actual) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, actual + delta)))
  }

  return (
    <div className={cn('relative overflow-hidden bg-arena/30', className)}>
      <iframe
        key={zoom}
        title={titulo}
        src={mapaEmbed}
        className={cn(
          'h-full w-full border-0',
          // En móvil, hasta que el usuario toque el overlay, el iframe no recibe
          // gestos: el scroll de la página funciona con normalidad.
          !activo && 'pointer-events-none sm:pointer-events-auto',
        )}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />

      {controlesZoom && (
        <div className="absolute right-3 top-3 z-20 hidden flex-col overflow-hidden rounded-xl border border-verde/15 bg-blanco/95 text-carbono shadow-lg shadow-verde-oscuro/20 backdrop-blur sm:flex">
          <button
            type="button"
            onClick={() => cambiarZoom(1)}
            disabled={zoom >= ZOOM_MAX}
            aria-label="Acercar el mapa"
            title="Acercar"
            className="flex size-10 items-center justify-center transition-colors hover:bg-oro/15 hover:text-verde focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-oro disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
          <span className="mx-2 h-px bg-arena/80" aria-hidden="true" />
          <button
            type="button"
            onClick={() => cambiarZoom(-1)}
            disabled={zoom <= ZOOM_MIN}
            aria-label="Alejar el mapa"
            title="Alejar"
            className="flex size-10 items-center justify-center transition-colors hover:bg-oro/15 hover:text-verde focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-oro disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Overlay móvil: se toca una vez para habilitar el arrastre del mapa. */}
      {!activo && (
        <button
          type="button"
          onClick={() => setActivo(true)}
          aria-label="Activar el mapa interactivo. Después podrás arrastrarlo."
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-verde-oscuro/50 px-6 text-center backdrop-blur-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-oro sm:hidden"
        >
          <span className="flex size-11 items-center justify-center rounded-full border border-oro/50 bg-verde-oscuro/70 text-oro shadow-lg shadow-verde-oscuro/40">
            <Hand className="size-5" aria-hidden="true" />
          </span>
          <span className="rounded-full bg-verde-oscuro/80 px-4 py-1.5 text-xs font-semibold text-blanco shadow-lg backdrop-blur">
            Toca para mover el mapa
          </span>
          <span className="max-w-[16rem] rounded-full bg-verde-oscuro/75 px-3 py-1 text-[11px] leading-relaxed text-blanco/90">
            Así el scroll de la página no se queda atrapado.
          </span>
        </button>
      )}

      {activo && (
        <button
          type="button"
          onClick={() => setActivo(false)}
          className="absolute left-2 top-2 z-20 inline-flex items-center gap-1.5 rounded-full border border-blanco/40 bg-verde-oscuro/80 px-3 py-1.5 text-[11px] font-semibold text-blanco shadow-lg backdrop-blur transition-colors hover:border-oro hover:text-oro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro sm:hidden"
        >
          <Lock className="size-3" aria-hidden="true" />
          Bloquear mapa
        </button>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        Nivel de zoom {zoom}
      </span>
    </div>
  )
}
