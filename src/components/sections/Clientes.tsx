import { HeartHandshake } from 'lucide-react'
import { assets } from '~/data/assets'
import { lotesVendidos } from '~/data/lotes'
import { sitio } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { CarruselFotos } from '~/components/ui/carrusel-fotos'
import { Reveal } from '~/components/ui/reveal'

/**
 * Clientes de Montebello: carrusel con leyenda corta por foto.
 *
 * El autoplay **no arranca hasta que la sección entra en pantalla**; al
 * entrar, la primera foto dura 4 s y las siguientes 2 s. Se detiene al salir
 * del viewport y se pausa con hover o foco.
 *
 * El contador no usa el número de fotos: muestra los **lotes vendidos** del
 * catálogo (`lotesVendidos`), que hoy son 30 y se actualizan solos al cambiar
 * el estado de un lote en `src/data/lotes.ts`. Si el panel de blis-corp
 * expone el inventario, basta reemplazar esa constante por el dato remoto
 * (ver "Contador de historias reales" en AGENTS.md).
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
              permitirAutoplay
              intervalo={2000}
              intervaloPrimero={4000}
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
                <dd className="font-display text-3xl font-bold text-verde">{lotesVendidos}</dd>
                <dt className="mt-1 text-xs font-semibold uppercase tracking-widest text-carbono/55">
                  historias reales · {lotesVendidos} lotes vendidos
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
