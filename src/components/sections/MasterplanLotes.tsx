import { useState } from 'react'
import { Ruler, MessageCircle, X } from 'lucide-react'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { Badge } from '~/components/ui/badge'

/**
 * Masterplan interactivo: 37 lotes (el 1.38 del plano es área verde y no se vende).
 *
 * `AREAS` guarda la superficie en m² de cada lote según el "Cuadro de áreas" del
 * plano. Si un lote no tiene área cargada, se muestra "Consultar".
 * El precio se calcula con PRECIO_M2.
 */
const PRECIO_M2 = 120

const AREAS: Record<number, number> = {
  // Pendiente: cargar del cuadro de áreas del plano (1.1 → 371,40 m², etc.)
}

const RESERVADOS = new Set<number>()

export function MasterplanLotes() {
  const { nombre, telefonoWa } = getProyectoActivo()
  const [sel, setSel] = useState<number | null>(null)

  const lotes = Array.from({ length: 37 }, (_, i) => i + 1)
  const area = sel ? AREAS[sel] : undefined
  const precio = area ? area * PRECIO_M2 : undefined
  const wa = (n: number) =>
    `https://wa.me/${telefonoWa}?text=${encodeURIComponent(
      `Hola 👋, me interesa el lote ${n} de ${nombre}. ¿Está disponible?`,
    )}`

  return (
    <section id="lotes" className="bg-verde py-20 text-blanco sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-4">
        <Badge className="bg-oro/15 text-oro">
          <Ruler className="mr-1.5 size-3.5" />
          Lotes y disponibilidad
        </Badge>
        <h2 className="titulo-seccion mt-4 text-blanco">37 lotes, uno es tuyo</h2>
        <p className="mt-3 max-w-2xl text-balance text-blanco/75">
          Desde 200 m², a <strong className="text-oro">${PRECIO_M2} por m²</strong>. El lote 1.38
          del plano es área verde y no se comercializa. Toca un lote para ver su ficha.
        </p>

        <div className="mt-10 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-10">
          {lotes.map((n) => {
            const reservado = RESERVADOS.has(n)
            return (
              <button
                key={n}
                onClick={() => setSel(n)}
                className={`flex flex-col items-center justify-center rounded-lg border py-2 text-sm font-semibold transition ${
                  reservado
                    ? 'cursor-not-allowed border-blanco/10 bg-blanco/5 text-blanco/30 line-through'
                    : 'border-oro/30 bg-blanco/5 text-blanco hover:border-oro hover:bg-oro/15'
                }`}
                disabled={reservado}
              >
                <span className="text-[10px] font-normal text-blanco/50">Lote</span>
                {n}
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 text-xs text-blanco/60">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded border border-oro/40 bg-blanco/5" /> Disponible
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded border border-blanco/10 bg-blanco/5" /> Reservado
          </span>
        </div>
      </div>

      {sel !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-negro/60 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-blanco p-6 text-carbono shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-carbono/50">Lote</p>
                <h3 className="text-3xl font-bold text-verde">{sel}</h3>
              </div>
              <button
                onClick={() => setSel(null)}
                aria-label="Cerrar"
                className="rounded-full p-2 hover:bg-arena/60"
              >
                <X className="size-5" />
              </button>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between border-b border-arena/60 pb-2">
                <dt className="text-carbono/60">Superficie</dt>
                <dd className="font-semibold">{area ? `${area.toFixed(2)} m²` : 'Consultar'}</dd>
              </div>
              <div className="flex justify-between border-b border-arena/60 pb-2">
                <dt className="text-carbono/60">Precio por m²</dt>
                <dd className="font-semibold">${PRECIO_M2}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-carbono/60">Precio del lote</dt>
                <dd className="font-bold text-verde">
                  {precio ? `$${precio.toLocaleString('es-EC')}` : 'Consultar'}
                </dd>
              </div>
            </dl>

            <a
              href={wa(sel)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-verde px-4 py-3 font-semibold text-blanco transition hover:bg-verde-oscuro"
            >
              <MessageCircle className="size-5" />
              Consultar este lote
            </a>
          </div>
        </div>
      )}
    </section>
  )
}
