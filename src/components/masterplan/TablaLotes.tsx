import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, GitCompareArrows } from 'lucide-react'
import { precioPorM2, type EstadoLote, type Lote } from '~/data/lotes'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { formatoM2, formatoMoneda, formatoPrecioM2 } from '~/lib/format'
import { cn } from '~/lib/utils'

export function varianteEstado(estado: EstadoLote) {
  if (estado === 'Disponible') return 'verde'
  if (estado === 'Reservado') return 'reservado'
  return 'vendido'
}

export interface TablaLotesProps {
  items: Lote[]
  seleccionar: (numero: number) => void
  comparar: number[]
  alternarComparar: (numero: number) => void
}

const POR_PAGINA = 6

function TarjetasLotes({ items, seleccionar, comparar, alternarComparar }: TablaLotesProps) {
  const [pagina, setPagina] = useState(0)

  useEffect(() => {
    setPagina(0)
  }, [items])

  const totalPaginas = Math.max(1, Math.ceil(items.length / POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas - 1)
  const visibles = items.slice(paginaActual * POR_PAGINA, (paginaActual + 1) * POR_PAGINA)

  return (
    <div>
      <div className="space-y-2">
      {visibles.map((lote) => {
        const disponible = lote.estado === 'Disponible'
        const enComparar = comparar.includes(lote.numero)
        return (
          <div
            key={lote.numero}
            className={cn(
              'w-full rounded-2xl border border-arena/50 bg-blanco p-4 text-left transition-colors',
              disponible && 'hover:border-oro/60 hover:bg-arena/20',
            )}
          >
            <button
              type="button"
              onClick={() => seleccionar(lote.numero)}
              className="w-full cursor-pointer text-left"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 font-display text-base font-bold text-verde">
                    Lote {lote.numero}
                    {lote.esquinero && (
                      <span className="rounded-full bg-oro/15 px-2 py-0.5 text-[10px] font-semibold text-oro">
                        Esquinero
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-carbono/60">
                    Bloque {lote.bloque} · {formatoM2(lote.area)} m² ·{' '}
                    {formatoPrecioM2(precioPorM2(lote))}/m²
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-base font-bold text-oro">
                    {formatoMoneda(lote.precioTotal)}
                  </p>
                  <Badge variant={varianteEstado(lote.estado)} className="mt-1">
                    {lote.estado}
                  </Badge>
                </div>
              </div>
            </button>
            <div className="mt-2 flex items-center justify-between border-t border-arena/40 pt-2">
              <button
                type="button"
                onClick={() => seleccionar(lote.numero)}
                className="text-xs font-semibold text-oro hover:underline"
              >
                Ver detalles
              </button>
              <button
                type="button"
                onClick={() => alternarComparar(lote.numero)}
                className={cn(
                  'flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors',
                  enComparar
                    ? 'bg-verde text-blanco'
                    : 'border border-arena-oscura/50 text-carbono/70 hover:bg-arena/30',
                )}
              >
                <GitCompareArrows className="size-3.5" />
                {enComparar ? 'Comparando' : 'Comparar'}
              </button>
            </div>
          </div>
        )
      })}
      </div>

      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-1.5 pt-3">
          <button
            type="button"
            onClick={() => setPagina((p) => Math.max(0, p - 1))}
            disabled={paginaActual === 0}
            aria-label="Página anterior"
            className="flex size-9 items-center justify-center rounded-lg border border-arena-oscura/50 text-carbono/70 transition-colors hover:bg-arena/30 disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          {Array.from({ length: totalPaginas }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPagina(i)}
              aria-label={`Página ${i + 1}`}
              aria-current={i === paginaActual ? 'page' : undefined}
              className={cn(
                'flex size-9 items-center justify-center rounded-lg text-sm font-semibold transition-colors',
                i === paginaActual
                  ? 'bg-verde text-blanco'
                  : 'border border-arena-oscura/50 text-carbono/70 hover:bg-arena/30',
              )}
            >
              {i + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPagina((p) => Math.min(totalPaginas - 1, p + 1))}
            disabled={paginaActual === totalPaginas - 1}
            aria-label="Página siguiente"
            className="flex size-9 items-center justify-center rounded-lg border border-arena-oscura/50 text-carbono/70 transition-colors hover:bg-arena/30 disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export function TablaLotes(props: TablaLotesProps) {
  const { items, seleccionar, comparar, alternarComparar } = props

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-arena/50 md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-verde text-blanco">
            <tr>
              <th className="px-4 py-3 font-display font-semibold">Lote</th>
              <th className="px-4 py-3 font-display font-semibold">Bloque</th>
              <th className="px-4 py-3 font-display font-semibold">Área (m²)</th>
              <th className="px-4 py-3 font-display font-semibold">Precio/m²</th>
              <th className="px-4 py-3 font-display font-semibold">Precio total</th>
              <th className="px-4 py-3 font-display font-semibold">Ubicación</th>
              <th className="px-4 py-3 font-display font-semibold">Estado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {items.map((lote, i) => {
              const enComparar = comparar.includes(lote.numero)
              return (
                <tr
                  key={lote.numero}
                  onClick={() => seleccionar(lote.numero)}
                  className={cn(
                    'cursor-pointer border-t border-arena/40 transition-colors hover:bg-arena/30',
                    i % 2 === 1 && 'bg-arena/15',
                  )}
                >
                  <td className="px-4 py-3 font-semibold text-verde">Lote {lote.numero}</td>
                  <td className="px-4 py-3 text-carbono/70">{lote.bloque}</td>
                  <td className="px-4 py-3 text-carbono/70">{formatoM2(lote.area)}</td>
                  <td className="px-4 py-3 text-carbono/70">
                    {formatoPrecioM2(precioPorM2(lote))}
                  </td>
                  <td className="px-4 py-3 font-semibold text-oro">
                    {formatoMoneda(lote.precioTotal)}
                  </td>
                  <td className="px-4 py-3 text-carbono/70">
                    {lote.esquinero ? (
                      <Badge variant="oro">Esquinero</Badge>
                    ) : (
                      <span className="text-carbono/40">Interior</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={varianteEstado(lote.estado)}>{lote.estado}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          alternarComparar(lote.numero)
                        }}
                        aria-label={enComparar ? 'Quitar de comparar' : 'Agregar a comparar'}
                        className={cn(
                          'flex size-7 items-center justify-center rounded-lg transition-colors',
                          enComparar
                            ? 'bg-verde text-blanco'
                            : 'text-carbono/50 hover:bg-arena/40 hover:text-verde',
                        )}
                      >
                        <GitCompareArrows className="size-4" />
                      </button>
                      <Button
                        variant="fantasma"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          seleccionar(lote.numero)
                        }}
                      >
                        Ver
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="md:hidden">
        <TarjetasLotes {...props} />
      </div>
    </>
  )
}
