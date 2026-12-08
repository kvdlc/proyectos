import { useState } from 'react'
import { Compass, MapPin } from 'lucide-react'
import { PanoViewer } from '~/components/PanoViewer'
import { Badge } from '~/components/ui/badge'
import { Reveal } from '~/components/ui/reveal'
import { assets } from '~/data/assets'
import { cn } from '~/lib/utils'

export function Recorrido360() {
  const [activo, setActivo] = useState(0)
  const panorama = assets.panoramicas[activo]

  if (!panorama) return null

  return (
    <section
      id="recorrido"
      className="borde-suave borde-suave-arena relative overflow-hidden bg-verde-oscuro"
    >
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <Badge variant="blanco" className="glass">
            <Compass className="size-3.5 text-oro" />
            Recorrido 360°
          </Badge>
          <h2 className="titulo-seccion texto-balanceado mt-4 text-blanco">
            Recorre el terreno como si estuvieras ahí
          </h2>
          <p className="mt-4 text-lg text-arena">
            Vista panorámica capturada con dron DJI. Explora el terreno, los bloques y los
            accesos desde cualquier ángulo.
          </p>
        </Reveal>
      </div>

      <Reveal className="relative mx-auto h-[70vh] min-h-[540px] w-full max-w-[1400px] overflow-hidden border-y border-oro/20 bg-verde-oscuro lg:rounded-t-3xl lg:border">
        <PanoViewer src={panorama.src} marcadores={panorama.marcadores} />

        {/* Selector de vistas: solo iconos */}
        <div className="absolute bottom-16 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-oro/30 bg-verde-oscuro/80 p-1.5 shadow-lg backdrop-blur">
          {assets.panoramicas.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActivo(i)}
              title={p.nombre}
              aria-label={p.nombre}
              aria-pressed={i === activo}
              className={cn(
                'flex size-9 items-center justify-center rounded-full transition-colors',
                i === activo
                  ? 'bg-oro text-verde'
                  : 'text-blanco/80 hover:bg-blanco/10 hover:text-blanco',
              )}
            >
              <MapPin className="size-4" />
            </button>
          ))}
        </div>

        <span className="pointer-events-none absolute bottom-16 right-5 rounded-full bg-verde-oscuro/60 px-3 py-1 text-xs text-arena backdrop-blur">
          {panorama.nombre}
        </span>
      </Reveal>
    </section>
  )
}
