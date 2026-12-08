import { lotesDisponibles, totalLotes, areaPromedio, precioMinimo } from '~/data/lotes'
import { FECHA_ENTREGA_ESCRITURAS_CORTA } from '~/data/financiamiento'
import { formatoMoneda } from '~/lib/format'

const items = [
  `${totalLotes} lotes`,
  `Desde ${formatoMoneda(precioMinimo)}`,
  '5 min del centro',
  `Escrituras ${FECHA_ENTREGA_ESCRITURAS_CORTA}`,
  'Crédito directo',
  `${areaPromedio} m² promedio`,
  `${lotesDisponibles} disponibles`,
  'Anteproyecto aprobado',
]

export function Marquesina() {
  const lista = [...items, ...items]

  return (
    <div className="overflow-hidden border-y border-oro/20 bg-blanco py-4">
      <div className="flex w-max animate-marquee items-center gap-10">
        {lista.map((item, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center gap-10 whitespace-nowrap"
            aria-hidden={i >= items.length}
          >
            <span className="font-display text-sm font-bold uppercase tracking-wider text-verde">
              {item}
            </span>
            <span className="size-1.5 shrink-0 rotate-45 bg-oro" />
          </span>
        ))}
      </div>
    </div>
  )
}
