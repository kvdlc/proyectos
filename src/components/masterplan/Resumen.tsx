import { Layers } from 'lucide-react'
import { totalLotes } from '~/data/lotes'

export interface Conteos {
  disponibles: number
  reservados: number
  vendidos: number
}

export function Resumen({ filtrados, conteos }: { filtrados: number; conteos: Conteos }) {
  return (
    <div className="mt-4 rounded-2xl border border-arena/50 bg-blanco p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 text-carbono/70">
          <Layers className="size-4 text-oro" />
          Mostrando <strong className="text-verde">{filtrados}</strong> de {totalLotes} lotes
        </span>
        <span className="flex items-center gap-4 text-xs text-carbono/60">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-verde" /> {conteos.disponibles} disponibles
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-reservado" /> {conteos.reservados} reservados
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-vendido" /> {conteos.vendidos} vendidos
          </span>
        </span>
      </div>
      <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-arena/40">
        <div
          className="bg-verde"
          style={{ width: `${(conteos.disponibles / totalLotes) * 100}%` }}
        />
        <div
          className="bg-reservado"
          style={{ width: `${(conteos.reservados / totalLotes) * 100}%` }}
        />
        <div
          className="bg-vendido"
          style={{ width: `${(conteos.vendidos / totalLotes) * 100}%` }}
        />
      </div>
    </div>
  )
}
