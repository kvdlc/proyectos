import { useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { MapPinned, Ruler } from 'lucide-react'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { buscarLote, lotes, lotesDisponibles, PRECIO_M2, totalLotes } from '~/data/lotes'
import { useLoteSeleccionado } from '~/hooks/useLoteSeleccionado'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'
import { formatoMoneda } from '~/lib/format'
import { cn } from '~/lib/utils'
import { aCadena, geometriaLote, PLANO } from './masterplan-montebello/geo'

interface MasterplanSvgProps {
  loteSeleccionado?: number
  loteHover?: number
  debug: boolean
  onSeleccionar: (numero: number) => void
  onHover: (numero: number | undefined) => void
}

function MasterplanSvg({
  loteSeleccionado,
  loteHover,
  debug,
  onSeleccionar,
  onHover,
}: MasterplanSvgProps) {
  const { nombre } = getProyectoActivo()
  const [loteFoco, setLoteFoco] = useState<number | undefined>(undefined)

  return (
    <svg
      viewBox={`0 0 ${PLANO.ancho} ${PLANO.alto}`}
      role="group"
      aria-labelledby="masterplan-mb-titulo masterplan-mb-desc"
      preserveAspectRatio="xMidYMid meet"
      className="block h-auto w-[760px] max-w-none sm:w-full"
    >
      <title id="masterplan-mb-titulo">{`Masterplan de ${nombre}`}</title>
      <desc id="masterplan-mb-desc">
        {`Plano real de lotización con ${totalLotes} lotes. Cada lote es un botón: al activarlo se abre su ficha con superficie, precio y contacto por WhatsApp.`}
      </desc>

      {/* Fondo: la imagen real del plano. Los polígonos solo son hotspots. */}
      <image
        href={PLANO.src}
        x={0}
        y={0}
        width={PLANO.ancho}
        height={PLANO.alto}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      />

      {lotes.map((lote) => {
        const geometria = geometriaLote(lote.numero)
        if (!geometria) return null

        const activo = lote.numero === loteSeleccionado
        const hover = lote.numero === loteHover
        const foco = lote.numero === loteFoco
        const resaltado = activo || hover || foco
        const puntos = aCadena(geometria.puntos)
        const { centro } = geometria

        return (
          <g
            key={lote.numero}
            role="button"
            tabIndex={0}
            aria-label={`Lote ${lote.numero}, ${lote.area} m², ${lote.estado.toLowerCase()}, ${formatoMoneda(lote.area * PRECIO_M2)}. Abrir ficha.`}
            aria-pressed={activo}
            className="lote-interactivo cursor-pointer outline-none"
            onClick={() => onSeleccionar(lote.numero)}
            onKeyDown={(evento) => {
              if (evento.key === 'Enter' || evento.key === ' ') {
                evento.preventDefault()
                onSeleccionar(lote.numero)
              }
            }}
            onMouseEnter={() => onHover(lote.numero)}
            onMouseLeave={() => onHover(undefined)}
            onFocus={() => setLoteFoco(lote.numero)}
            onBlur={() => setLoteFoco(undefined)}
          >
            <polygon
              points={puntos}
              fill="transparent"
              stroke={debug ? '#00e5ff' : resaltado ? (activo ? '#f5c542' : '#ffffff') : 'transparent'}
              strokeWidth={debug ? 2 : activo ? 4.5 : 3}
              strokeLinejoin="round"
              className="transition-[stroke,stroke-width] duration-150"
              style={{
                filter:
                  resaltado && !debug
                    ? 'drop-shadow(0 0 3px rgba(3, 21, 10, 0.9))'
                    : undefined,
              }}
            />

            {debug && (
              <text
                x={centro.x}
                y={centro.y + 6}
                textAnchor="middle"
                className="pointer-events-none font-display"
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  fill: '#00e5ff',
                  stroke: '#03150a',
                  strokeWidth: 5,
                  paintOrder: 'stroke',
                }}
              >
                {lote.numero}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function Leyenda() {
  return (
    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-carbono/70">
      <li className="flex items-center gap-2">
        <span
          className="size-4 rounded-[4px] border border-verde-oscuro/15 bg-lima"
          aria-hidden="true"
        />
        Disponible
      </li>
      <li className="flex items-center gap-2">
        <span
          className="size-4 rounded-[4px] border border-verde-oscuro/15 bg-vendido"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(255,255,255,0.38) 0 2px, transparent 2px 5px)',
          }}
          aria-hidden="true"
        />
        Vendido
      </li>
    </ul>
  )
}

function PanelLoteMontebello({ numero }: { numero: number }) {
  const lote = buscarLote(numero)
  if (!lote) return null

  const { nombre, telefonoWa } = getProyectoActivo()
  const disponible = lote.estado === 'Disponible'
  const precio = lote.area * PRECIO_M2

  const mensaje = disponible
    ? `Hola 👋, me interesa el lote ${lote.numero} de ${nombre} (${lote.area} m² · ${formatoMoneda(precio)}). ¿Está disponible?`
    : `Hola 👋, me interesa un lote similar al lote ${lote.numero} de ${nombre}. ¿Qué lotes tienen disponibles?`
  const whatsapp = `https://wa.me/${telefonoWa}?text=${encodeURIComponent(mensaje)}`

  return (
    <SheetContent side="right" className="sm:max-w-md">
      <SheetHeader className="pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <SheetTitle className="text-2xl">Lote {lote.numero}</SheetTitle>
          <Badge
            className={
              disponible
                ? 'border-lima-oscuro/40 bg-lima text-verde-oscuro'
                : 'border-vendido-oscuro/40 bg-vendido text-blanco'
            }
          >
            {lote.estado}
          </Badge>
        </div>
        <SheetDescription>
          Bloque {lote.bloque} · {nombre} · {totalLotes} lotes en total
        </SheetDescription>
      </SheetHeader>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 pb-8 pt-4">
        <div
          className={cn(
            'rounded-xl border p-4 text-sm',
            disponible
              ? 'border-lima-oscuro/30 bg-lima/10 text-verde-oscuro'
              : 'border-vendido/25 bg-vendido/10 text-carbono/75',
          )}
        >
          <p className="font-display font-bold">
            {disponible ? 'Lote disponible' : 'Lote vendido'}
          </p>
          <p className="mt-1 text-xs">
            {disponible
              ? 'Puedes separarlo con el equipo comercial y coordinar una visita al proyecto.'
              : 'Este lote ya no está en venta. Te ayudamos a encontrar una alternativa disponible.'}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-arena/60 bg-blanco p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-carbono/50">
              Superficie
            </dt>
            <dd className="mt-1 font-display text-xl font-bold text-verde">{lote.area} m²</dd>
          </div>
          <div className="rounded-xl border border-arena/60 bg-blanco p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-carbono/50">
              Precio por m²
            </dt>
            <dd className="mt-1 font-display text-xl font-bold text-verde">
              {formatoMoneda(PRECIO_M2)}
            </dd>
          </div>
        </dl>

        <div className="rounded-2xl bg-verde p-5 text-blanco">
          <p className="text-xs uppercase tracking-wide text-arena">Precio del lote</p>
          <p className="mt-1 font-display text-3xl font-bold text-oro">{formatoMoneda(precio)}</p>
          <p className="mt-1 text-xs text-arena">
            Calculado: {lote.area} m² × {formatoMoneda(PRECIO_M2)}/m²
          </p>
        </div>

        <Button asChild variant="wa" size="lg" className="w-full">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5" />
            {disponible ? 'Consultar este lote por WhatsApp' : 'Consultar lotes disponibles'}
          </a>
        </Button>

        <p className="text-[11px] leading-relaxed text-carbono/55">
          Precio referencial calculado a {formatoMoneda(PRECIO_M2)} por m². La disponibilidad, el
          plan de pago y las condiciones finales se confirman con el equipo comercial de {nombre}.
        </p>
      </div>
    </SheetContent>
  )
}

export function MasterplanMontebello() {
  const { nombre } = getProyectoActivo()
  const { lote: loteSeleccionado, seleccionar, limpiar } = useLoteSeleccionado()
  const { debug } = useSearch({ from: '/' })
  const [loteHover, setLoteHover] = useState<number | undefined>(undefined)
  const [posCursor, setPosCursor] = useState({ x: 0, y: 0 })

  const loteAbierto = loteSeleccionado != null ? buscarLote(loteSeleccionado) : undefined
  const loteEnHover = loteHover != null ? buscarLote(loteHover) : undefined

  return (
    <section id="masterplan" className="bg-blanco py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <Badge variant="verde" className="mb-4">
            <MapPinned className="size-3.5" />
            Masterplan interactivo
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">Elige tu lote en {nombre}</h2>
          <p className="mt-4 text-lg leading-relaxed text-carbono/70">
            Toca cualquier lote del plano para ver su superficie, el precio calculado y contactar al
            equipo comercial. Las áreas verdes no se comercializan.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full bg-verde px-4 py-2 text-sm font-semibold text-blanco">
            <Ruler className="size-4 text-oro" />
            {totalLotes} lotes · desde {formatoMoneda(PRECIO_M2)}/m²
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-verde/20 bg-verde/5 px-4 py-2 text-sm font-semibold text-verde">
            <span className="size-2 rounded-full bg-lima" aria-hidden="true" />
            {lotesDisponibles} disponibles
          </span>
          <span className="rounded-full border border-arena/70 px-4 py-2 text-sm text-carbono/60">
            Áreas verdes no se venden
          </span>
          {debug && (
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-500/40 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700">
              Modo calibración · ?debug=1
            </span>
          )}
        </div>

        <div
          className="relative mt-8 overflow-hidden rounded-3xl border border-arena/60 bg-arena/10 p-2 shadow-xl shadow-verde/5 sm:p-5"
          onMouseMove={(evento) => {
            const rect = evento.currentTarget.getBoundingClientRect()
            const x = Math.max(96, Math.min(evento.clientX - rect.left, rect.width - 96))
            setPosCursor({ x, y: evento.clientY - rect.top })
          }}
          onMouseLeave={() => setLoteHover(undefined)}
        >
          <div className="overflow-x-auto rounded-2xl">
            <MasterplanSvg
              loteSeleccionado={loteSeleccionado}
              loteHover={loteHover}
              debug={debug === true}
              onSeleccionar={seleccionar}
              onHover={setLoteHover}
            />
          </div>

          {loteEnHover && (
            <div
              className="pointer-events-none absolute z-20 hidden -translate-x-1/2 -translate-y-full rounded-xl border border-oro/50 bg-verde-oscuro/95 px-3 py-2 text-center shadow-xl backdrop-blur sm:block"
              style={{ left: posCursor.x, top: posCursor.y - 14 }}
            >
              <p className="font-display text-sm font-bold text-oro">Lote {loteEnHover.numero}</p>
              <p className="whitespace-nowrap text-xs text-blanco/90">
                {loteEnHover.area} m² · {formatoMoneda(loteEnHover.area * PRECIO_M2)}
              </p>
              <p className="text-[10px] uppercase tracking-wide text-blanco/55">
                {loteEnHover.estado}
              </p>
            </div>
          )}

          <p className="mt-2 flex items-center justify-center gap-2 text-center text-xs text-carbono/55">
            <MapPinned className="size-3.5 text-oro" />
            Clic o Enter sobre un lote para abrir su ficha
          </p>
          <p className="mt-1 text-center text-xs text-carbono/45 sm:hidden">
            Desliza el plano para verlo completo
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Leyenda />
          <p className="text-xs text-carbono/50">
            Precio = superficie × {formatoMoneda(PRECIO_M2)}/m²
          </p>
        </div>
      </div>

      <Sheet
        open={loteAbierto != null}
        onOpenChange={(abierto) => {
          if (!abierto) limpiar()
        }}
      >
        {loteAbierto != null && <PanelLoteMontebello numero={loteAbierto.numero} />}
      </Sheet>
    </section>
  )
}
