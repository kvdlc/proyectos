import { GitCompareArrows, X } from 'lucide-react'
import { precioPorM2, type Lote } from '~/data/lotes'
import { DESCUENTO_CONTADO, ENTRADA_PORCENTAJE } from '~/data/financiamiento'
import { Button } from '~/components/ui/button'
import { Reveal } from '~/components/ui/reveal'
import { formatoM2, formatoMoneda, formatoPrecioM2 } from '~/lib/format'

export function Comparador({
  lotesComparados,
  limpiar,
}: {
  lotesComparados: Lote[]
  limpiar: () => void
}) {
  if (lotesComparados.length === 0) return null

  return (
    <Reveal className="mt-8">
      <div className="rounded-3xl border border-oro/40 bg-arena/15 p-5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-verde">
            <GitCompareArrows className="size-5 text-oro" />
            Comparar {lotesComparados.length}/3 lotes
          </h3>
          <Button
            variant="fantasma"
            size="sm"
            onClick={limpiar}
            className="text-carbono/60 hover:text-vendido"
          >
            <X className="size-4" />
            Limpiar
          </Button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-arena-oscura/50 text-xs uppercase tracking-wide text-carbono/50">
                <th className="px-3 py-2 font-semibold">Lote</th>
                <th className="px-3 py-2 font-semibold">Bloque</th>
                <th className="px-3 py-2 font-semibold">Área</th>
                <th className="px-3 py-2 font-semibold">Precio/m²</th>
                <th className="px-3 py-2 font-semibold">Precio total</th>
                <th className="px-3 py-2 font-semibold">Contado (−3%)</th>
                <th className="px-3 py-2 font-semibold">Entrada (50%)</th>
              </tr>
            </thead>
            <tbody>
              {lotesComparados.map((lote) => (
                <tr key={lote.numero} className="border-b border-arena/40">
                  <td className="px-3 py-2.5 font-semibold text-verde">Lote {lote.numero}</td>
                  <td className="px-3 py-2.5 text-carbono/70">{lote.bloque}</td>
                  <td className="px-3 py-2.5 text-carbono/70">{formatoM2(lote.area)} m²</td>
                  <td className="px-3 py-2.5 text-carbono/70">
                    {formatoPrecioM2(precioPorM2(lote))}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-oro">
                    {formatoMoneda(lote.precioTotal)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-verde">
                    {formatoMoneda(lote.precioTotal * (1 - DESCUENTO_CONTADO))}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-verde">
                    {formatoMoneda(lote.precioTotal * ENTRADA_PORCENTAJE)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Reveal>
  )
}
