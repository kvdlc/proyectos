import { Filter } from 'lucide-react'
import { bloques } from '~/data/lotes'
import { Select } from '~/components/ui/select'
import { cn } from '~/lib/utils'

export const RANGOS_AREA = [
  { id: 'todos', etiqueta: 'Todas las áreas', min: 0, max: Infinity },
  { id: 'a', etiqueta: '200 – 225 m²', min: 200, max: 225 },
  { id: 'b', etiqueta: '225 – 260 m²', min: 225, max: 260 },
  { id: 'c', etiqueta: '260 – 300 m²', min: 260, max: 300 },
  { id: 'd', etiqueta: 'Más de 300 m²', min: 300, max: Infinity },
]

export const RANGOS_PRECIO = [
  { id: 'todos', etiqueta: 'Todos los precios', min: 0, max: Infinity },
  { id: 'a', etiqueta: '$20,000 – $25,000', min: 20000, max: 25000 },
  { id: 'b', etiqueta: '$25,000 – $30,000', min: 25000, max: 30000 },
  { id: 'c', etiqueta: '$30,000 – $40,000', min: 30000, max: 40000 },
  { id: 'd', etiqueta: 'Más de $40,000', min: 40000, max: Infinity },
]

interface FiltrosProps {
  filtroBloque: number | 'todos'
  onFiltroBloque: (valor: number | 'todos') => void
  rangoArea: string
  onRangoArea: (valor: string) => void
  rangoPrecio: string
  onRangoPrecio: (valor: string) => void
  soloDisponibles: boolean
  onSoloDisponibles: (valor: boolean) => void
}

export function Filtros({
  filtroBloque,
  onFiltroBloque,
  rangoArea,
  onRangoArea,
  rangoPrecio,
  onRangoPrecio,
  soloDisponibles,
  onSoloDisponibles,
}: FiltrosProps) {
  return (
    <>
      <div className="flex flex-col gap-4 rounded-3xl bg-arena/25 p-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-center gap-2">
          <Filter className="size-5 text-verde" />
          <h3 className="font-display text-lg font-bold text-verde">Filtrar lotes</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            value={filtroBloque}
            onChange={(e) =>
              onFiltroBloque(e.target.value === 'todos' ? 'todos' : Number(e.target.value))
            }
            aria-label="Filtrar por bloque"
          >
            <option value="todos">Todos los bloques</option>
            {bloques.map((b) => (
              <option key={b} value={b}>
                Bloque {b}
              </option>
            ))}
          </Select>
          <Select value={rangoArea} onChange={(e) => onRangoArea(e.target.value)} aria-label="Filtrar por área">
            {RANGOS_AREA.map((r) => (
              <option key={r.id} value={r.id}>
                {r.etiqueta}
              </option>
            ))}
          </Select>
          <Select value={rangoPrecio} onChange={(e) => onRangoPrecio(e.target.value)} aria-label="Filtrar por precio">
            {RANGOS_PRECIO.map((r) => (
              <option key={r.id} value={r.id}>
                {r.etiqueta}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSoloDisponibles(!soloDisponibles)}
        className={cn(
          'mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
          soloDisponibles
            ? 'bg-verde text-blanco'
            : 'border border-arena-oscura/50 bg-blanco text-carbono/70 hover:bg-arena/30',
        )}
      >
        <span
          className={cn(
            'inline-flex size-4 items-center justify-center rounded-full border',
            soloDisponibles ? 'border-blanco/60' : 'border-carbono/30',
          )}
        >
          {soloDisponibles && <span className="size-2 rounded-full bg-oro" />}
        </span>
        Solo disponibles
      </button>
    </>
  )
}
