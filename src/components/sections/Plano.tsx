import { MapPinned, Check } from 'lucide-react'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { Badge } from '~/components/ui/badge'

const TOTAL_LOTES = 37
const PRECIO_M2 = 120

/**
 * Plano de lotización con la disponibilidad.
 * El lote 1.38 del plano es área verde y no se comercializa, por eso el listado
 * va del 1 al 37.
 */
export function Plano() {
  const { nombre } = getProyectoActivo()

  return (
    <section id="plano" className="bg-blanco py-20 sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-4">
        <Badge className="bg-verde/10 text-verde">
          <MapPinned className="mr-1.5 size-3.5" />
          Plano y disponibilidad
        </Badge>
        <h2 className="titulo-seccion mt-4 text-verde">Así está distribuido {nombre}</h2>
        <p className="mt-3 max-w-2xl text-balance text-carbono/70">
          {TOTAL_LOTES} lotes en total, desde 200 m², a <strong>${PRECIO_M2} por m²</strong>. El
          lote 1.38 corresponde al área verde y no está a la venta. Toca un lote para consultar su
          disponibilidad.
        </p>

        <div className="mt-10 overflow-hidden rounded-2xl border border-arena/70 bg-blanco shadow-sm">
          <img
            src="/img/montebello/plano.png"
            alt={`Plano de lotización de ${nombre}`}
            loading="lazy"
            decoding="async"
            className="w-full"
          />
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-carbono/60">
            Lotes 1 al {TOTAL_LOTES}
          </h3>
          <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-10 lg:grid-cols-13">
            {Array.from({ length: TOTAL_LOTES }, (_, i) => i + 1).map((n) => (
              <a
                key={n}
                href={`https://wa.me/${getProyectoActivo().telefonoWa}?text=${encodeURIComponent(
                  `Hola 👋, me interesa el lote ${n} de ${nombre}. ¿Está disponible?`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 rounded-lg border border-verde/20 bg-verde/5 py-2 text-sm font-semibold text-verde transition hover:border-oro hover:bg-oro/10"
              >
                <Check className="size-3 text-oro" />
                {n}
              </a>
            ))}
          </div>
          <p className="mt-4 text-xs text-carbono/50">
            * El área verde (lote 1.38 del plano original) no se comercializa. Cada lote se cotiza
            por metro cuadrado.
          </p>
        </div>
      </div>
    </section>
  )
}
