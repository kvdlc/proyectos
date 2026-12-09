import { HardHat } from 'lucide-react'
import { assets } from '~/data/assets'
import { sitio } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { CarruselFotos } from '~/components/ui/carrusel-fotos'
import { Reveal } from '~/components/ui/reveal'

/**
 * Avance de obra de Montebello: carrusel horizontal con las etapas en orden.
 *
 * El autoplay arranca solo cuando la sección entra en pantalla (cada 3,5 s),
 * se detiene al salir del viewport y se pausa con hover o foco. Si el
 * proyecto no define `obras`, la sección no se renderiza.
 */
export function Obras() {
  const fotos = assets.obras
  if (fotos.length === 0) return null

  return (
    <section
      id="obras"
      className="relative overflow-hidden border-y border-oro/15 bg-verde py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute -right-1/4 top-1/2 h-[38rem] w-[38rem] -translate-y-1/2 opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-oro/60 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14">
          <Reveal>
            <Badge className="border-oro/40 bg-oro/10 text-oro">
              <HardHat className="size-3.5" aria-hidden="true" />
              Avance de obra
            </Badge>
            <h2 className="titulo-seccion texto-balanceado mt-4 text-blanco">
              La obra, etapa por etapa
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-blanco/70">
              Del ingreso de la maquinaria al trazado de los linderos: el registro fotográfico de
              cómo toma forma {sitio.nombre}.
            </p>

            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-blanco/15 pt-6">
              <div>
                <dd className="font-display text-3xl font-bold text-oro">
                  {String(fotos.length).padStart(2, '0')}
                </dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-widest text-blanco/55">
                  etapas documentadas
                </dt>
              </div>
              <div>
                <dd className="font-display text-3xl font-bold text-blanco">100%</dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-widest text-blanco/55">
                  obra en marcha
                </dt>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={0.12} variante="derecha">
            <CarruselFotos
              id="carrusel-obras"
              fotos={fotos}
              etiqueta={`Avances de obra de ${sitio.nombre}`}
              tema="oscuro"
              permitirAutoplay
              intervalo={3500}
              intervaloPrimero={3500}
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
