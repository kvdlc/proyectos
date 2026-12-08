import { useMemo, useState } from 'react'
import { LandPlot, MapPinned } from 'lucide-react'
import { buscarLote, lotes, type Lote } from '~/data/lotes'
import { MasterplanSvg } from '~/components/MasterplanSvg'
import { PanelLote } from '~/components/PanelLote'
import { Badge } from '~/components/ui/badge'
import { Sheet } from '~/components/ui/sheet'
import { Reveal } from '~/components/ui/reveal'
import { useLoteSeleccionado } from '~/hooks/useLoteSeleccionado'
import { formatoM2, formatoMoneda } from '~/lib/format'
import { Filtros, RANGOS_AREA, RANGOS_PRECIO } from './Filtros'
import { Resumen } from './Resumen'
import { TablaLotes } from './TablaLotes'
import { Comparador } from './Comparador'

export function Masterplan() {
  const { lote, seleccionar, limpiar } = useLoteSeleccionado()
  const [filtroBloque, setFiltroBloque] = useState<number | 'todos'>('todos')
  const [rangoArea, setRangoArea] = useState('todos')
  const [rangoPrecio, setRangoPrecio] = useState('todos')
  const [soloDisponibles, setSoloDisponibles] = useState(false)
  const [comparar, setComparar] = useState<number[]>([])
  const [loteHover, setLoteHover] = useState<number | undefined>(undefined)
  const [posCursor, setPosCursor] = useState({ x: 0, y: 0 })

  const filtrados = useMemo(() => {
    const area = RANGOS_AREA.find((r) => r.id === rangoArea) ?? RANGOS_AREA[0]
    const precio = RANGOS_PRECIO.find((r) => r.id === rangoPrecio) ?? RANGOS_PRECIO[0]

    return lotes.filter((lote) => {
      if (filtroBloque !== 'todos' && lote.bloque !== filtroBloque) return false
      if (lote.area < area.min || lote.area >= area.max) return false
      if (lote.precioTotal < precio.min || lote.precioTotal >= precio.max) return false
      if (soloDisponibles && lote.estado !== 'Disponible') return false
      return true
    })
  }, [filtroBloque, rangoArea, rangoPrecio, soloDisponibles])

  const conteos = useMemo(() => {
    const disponibles = lotes.filter((l) => l.estado === 'Disponible').length
    const reservados = lotes.filter((l) => l.estado === 'Reservado').length
    const vendidos = lotes.filter((l) => l.estado === 'Vendido').length
    return { disponibles, reservados, vendidos }
  }, [])

  const alternarComparar = (numero: number) => {
    setComparar((prev) => {
      if (prev.includes(numero)) return prev.filter((n) => n !== numero)
      if (prev.length >= 3) return prev
      return [...prev, numero]
    })
  }

  const lotesComparados = comparar
    .map((n) => lotes.find((l) => l.numero === n))
    .filter((l): l is Lote => Boolean(l))

  const hoverLote = loteHover != null ? buscarLote(loteHover) : undefined

  return (
    <section id="masterplan" className="bg-blanco py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <Badge variant="verde" className="mb-4">
            <MapPinned className="size-3.5" />
            Masterplan interactivo
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">Elige tu lote</h2>
          <p className="mt-4 text-lg text-carbono/70">
            Haz clic en cualquier lote del plano para ver su área, precio y condiciones. Debajo
            puedes filtrar por bloque, área y precio.
          </p>
        </Reveal>

        <Reveal className="mt-10">
          <div
            className="relative overflow-hidden rounded-3xl border border-arena/60 bg-arena/10 p-3 shadow-xl shadow-verde-oscuro/5 sm:p-6"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              setPosCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top })
            }}
            onMouseLeave={() => setLoteHover(undefined)}
          >
            <MasterplanSvg
              interactivo
              loteSeleccionado={lote}
              onSeleccionar={seleccionar}
              loteHover={loteHover}
              onHover={setLoteHover}
            />
            {hoverLote && (
              <div
                className="pointer-events-none absolute z-10 hidden -translate-x-1/2 -translate-y-full rounded-xl border border-oro/50 bg-verde-oscuro/90 px-3 py-2 text-center shadow-xl backdrop-blur sm:block"
                style={{ left: posCursor.x, top: posCursor.y - 14 }}
              >
                <p className="font-display text-sm font-bold text-oro">Lote {hoverLote.numero}</p>
                <p className="whitespace-nowrap text-xs text-blanco/85">
                  {formatoM2(hoverLote.area)} m² · {formatoMoneda(hoverLote.precioTotal)}
                </p>
              </div>
            )}
            <p className="mt-2 flex items-center justify-center gap-2 text-center text-xs text-carbono/60">
              <LandPlot className="size-4 text-oro" />
              Haz clic en un lote para ver su ficha completa · los vendidos se marcan en rojo
            </p>
          </div>
        </Reveal>

        <div className="mt-12">
          <Reveal>
            <Filtros
              filtroBloque={filtroBloque}
              onFiltroBloque={setFiltroBloque}
              rangoArea={rangoArea}
              onRangoArea={setRangoArea}
              rangoPrecio={rangoPrecio}
              onRangoPrecio={setRangoPrecio}
              soloDisponibles={soloDisponibles}
              onSoloDisponibles={setSoloDisponibles}
            />
            <Resumen filtrados={filtrados.length} conteos={conteos} />
          </Reveal>

          <Reveal delay={0.1}>
            {filtrados.length === 0 ? (
              <div className="mt-6 rounded-3xl border border-dashed border-arena-oscura/60 bg-arena/15 p-10 text-center text-carbono/70">
                No hay lotes que coincidan con los filtros seleccionados. Ajusta los filtros para
                ver más opciones.
              </div>
            ) : (
              <div className="mt-6">
                <TablaLotes
                  items={filtrados}
                  seleccionar={seleccionar}
                  comparar={comparar}
                  alternarComparar={alternarComparar}
                />
              </div>
            )}
          </Reveal>

          <Comparador lotesComparados={lotesComparados} limpiar={() => setComparar([])} />

        </div>
      </div>

      <Sheet open={lote != null} onOpenChange={(abierto) => { if (!abierto) limpiar() }}>
        {lote != null && <PanelLote numero={lote} />}
      </Sheet>
    </section>
  )
}
