import { HeartHandshake } from 'lucide-react'
import { assets } from '~/data/assets'
import { sitio } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { CarruselFotos } from '~/components/ui/carrusel-fotos'
import { Reveal } from '~/components/ui/reveal'

/**
 * Clientes de Montebello: carrusel horizontal sin autoplay, con una leyenda
 * corta por foto. Si el proyecto no define `clientes`, la sección no se muestra.
 */
export function Clientes() {
  const fotos = assets.clientes
  if (fotos.length === 0) return null

  return (
    <section id="clientes" className="bg-arena-tenue relative overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-16 size-72 rounded-full bg-oro/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 size-80 rounded-full bg-verde/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] lg:gap-14">
          <Reveal delay={0.12} variante="izquierda" className="order-2 lg:order-1">
            <CarruselFotos
              id="carrusel-clientes"
              fotos={fotos}
              etiqueta={`Clientes de ${sitio.nombre}`}
              tema="claro"
            />
          </Reveal>

          <Reveal className="order-1 lg:order-2">
            <Badge variant="verde">
              <HeartHandshake className="size-3.5" aria-hidden="true" />
              Nuestros clientes
            </Badge>
            <h2 className="titulo-seccion texto-balanceado mt-4 text-verde">
              Historias que ya empezaron
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-carbono/70">
              Familias que firmaron su contrato, visitaron su lote y hoy son parte de {sitio.nombre}
              .
            </p>

            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-verde/15 pt-6">
              <div>
                <dd className="font-display text-3xl font-bold text-verde">
                  {String(fotos.length).padStart(2, '0')}
                </dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-widest text-carbono/55">
                  historias reales
                </dt>
              </div>
              <div>
                <dd className="font-display text-3xl font-bold text-oro">Ambato</dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-widest text-carbono/55">
                  Tungurahua, Ecuador
                </dt>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
