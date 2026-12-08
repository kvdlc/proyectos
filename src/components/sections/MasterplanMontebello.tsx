import { useState } from 'react'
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
import { aCadena, ARBOLES, geometriaLote, ZONAS_VERDES } from './masterplan-montebello/geo'

function Calle({
  x,
  y,
  ancho,
  alto,
  horizontal = false,
}: {
  x: number
  y: number
  ancho: number
  alto: number
  horizontal?: boolean
}) {
  return (
    <g aria-hidden="true">
      <rect
        x={x}
        y={y}
        width={ancho}
        height={alto}
        rx={4}
        className="fill-asfalto stroke-asfalto-borde"
        strokeWidth={1.5}
      />
      <line
        x1={horizontal ? x + 8 : x + ancho / 2}
        y1={horizontal ? y + alto / 2 : y + 8}
        x2={horizontal ? x + ancho - 8 : x + ancho / 2}
        y2={horizontal ? y + alto / 2 : y + alto - 8}
        className="stroke-blanco/80"
        strokeDasharray="8 8"
        strokeWidth={1.6}
      />
    </g>
  )
}

function Arbol({ x, y, radio }: { x: number; y: number; radio: number }) {
  return (
    <g aria-hidden="true" opacity={0.85}>
      <circle cx={x} cy={y} r={radio} className="fill-bosque/70" />
      <circle cx={x} cy={y} r={radio * 0.72} className="fill-cesped" />
      <circle cx={x - radio * 0.3} cy={y - radio * 0.3} r={radio * 0.32} className="fill-lima/85" />
    </g>
  )
}

function EtiquetaZona({ zona }: { zona: (typeof ZONAS_VERDES)[number] }) {
  if (zona.numero) {
    return (
      <g aria-hidden="true" className="pointer-events-none">
        <text
          x={zona.centro.x}
          y={zona.centro.y - 8}
          textAnchor="middle"
          className="fill-verde-oscuro font-display"
          style={{ fontSize: 15, fontWeight: 800 }}
        >
          {zona.numero}
        </text>
        <text
          x={zona.centro.x}
          y={zona.centro.y + 7}
          textAnchor="middle"
          className="fill-verde-oscuro/80"
          style={{ fontSize: 6.5, fontWeight: 700, letterSpacing: 0.6 }}
        >
          ÁREA
        </text>
        <text
          x={zona.centro.x}
          y={zona.centro.y + 17}
          textAnchor="middle"
          className="fill-verde-oscuro/80"
          style={{ fontSize: 6.5, fontWeight: 700, letterSpacing: 0.6 }}
        >
          VERDE
        </text>
      </g>
    )
  }

  return (
    <text
      x={zona.centro.x}
      y={zona.centro.y + 4}
      textAnchor="middle"
      aria-hidden="true"
      className="pointer-events-none fill-verde-oscuro font-display"
      style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4 }}
    >
      {zona.etiqueta}
    </text>
  )
}

interface MasterplanSvgProps {
  loteSeleccionado?: number
  loteHover?: number
  onSeleccionar: (numero: number) => void
  onHover: (numero: number | undefined) => void
}

function MasterplanSvg({
  loteSeleccionado,
  loteHover,
  onSeleccionar,
  onHover,
}: MasterplanSvgProps) {
  const { nombre } = getProyectoActivo()

  return (
    <svg
      viewBox="0 0 1200 820"
      role="group"
      aria-labelledby="masterplan-mb-titulo masterplan-mb-desc"
      preserveAspectRatio="xMidYMid meet"
      className="h-auto w-[760px] max-w-none sm:w-full"
    >
      <title id="masterplan-mb-titulo">{`Masterplan de ${nombre}`}</title>
      <desc id="masterplan-mb-desc">
        {`Plano de lotización con ${totalLotes} lotes en tres bloques, áreas verdes y acceso vehicular. Cada lote es un botón: al activarlo se abre su ficha con superficie, precio y contacto por WhatsApp.`}
      </desc>

      <defs>
        <pattern
          id="mb-vendido-hatch"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(255,255,255,0.22)" strokeWidth="2.5" />
        </pattern>
        <pattern
          id="mb-cesped"
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="11" height="11" className="fill-cesped" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="11"
            className="stroke-lima"
            strokeWidth="2"
            opacity={0.45}
          />
        </pattern>
      </defs>

      {/* Fondo del plano */}
      <rect x={0} y={0} width={1200} height={820} rx={22} className="fill-arena/10" />
      <rect
        x={1}
        y={1}
        width={1198}
        height={818}
        rx={21}
        className="fill-none stroke-arena/50"
        strokeWidth={1.5}
      />

      <g aria-hidden="true">
        <text
          x={42}
          y={36}
          className="fill-verde font-display"
          style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4 }}
        >
          MONTEBELLO · PLANO DE LOTIZACIÓN
        </text>
        <text
          x={1158}
          y={36}
          textAnchor="end"
          className="fill-carbono/45"
          style={{ fontSize: 10, letterSpacing: 1.6 }}
        >
          AMBATO · TUNGURAHUA
        </text>
      </g>

      {/* Vías */}
      <Calle x={38} y={52} ancho={1124} alto={34} horizontal />
      <rect x={548} y={61} width={104} height={17} rx={8.5} className="fill-asfalto" />
      <text
        x={600}
        y={74}
        textAnchor="middle"
        aria-hidden="true"
        className="fill-carbono/50"
        style={{ fontSize: 9, letterSpacing: 4 }}
      >
        VÍA PRINCIPAL
      </text>

      <Calle x={300} y={86} ancho={38} alto={534} />
      <text
        x={319}
        y={178}
        textAnchor="middle"
        transform="rotate(90 319 178)"
        aria-hidden="true"
        className="fill-carbono/50"
        style={{ fontSize: 8.5, letterSpacing: 2.6 }}
      >
        INGRESO
      </text>
      <g aria-hidden="true">
        <circle
          cx={319}
          cy={646}
          r={28}
          className="fill-asfalto stroke-asfalto-borde"
          strokeWidth={1.5}
        />
        <circle
          cx={319}
          cy={646}
          r={15}
          className="fill-none stroke-blanco/70"
          strokeDasharray="4 5"
          strokeWidth={1.4}
        />
      </g>

      <Calle x={780} y={86} ancho={34} alto={540} />
      <g aria-hidden="true">
        <circle
          cx={797}
          cy={652}
          r={26}
          className="fill-asfalto stroke-asfalto-borde"
          strokeWidth={1.5}
        />
        <circle
          cx={797}
          cy={652}
          r={14}
          className="fill-none stroke-blanco/70"
          strokeDasharray="4 5"
          strokeWidth={1.4}
        />
      </g>

      {/* Áreas verdes (debajo de los lotes) */}
      {ZONAS_VERDES.map((zona) => (
        <polygon
          key={zona.id}
          points={aCadena(zona.puntos)}
          fill="url(#mb-cesped)"
          className="stroke-lima-oscuro/60"
          strokeWidth={2}
          aria-hidden="true"
        />
      ))}

      {/* Lotes */}
      {lotes.map((lote) => {
        const geometria = geometriaLote(lote.numero)
        if (!geometria) return null

        const disponible = lote.estado === 'Disponible'
        const activo = lote.numero === loteSeleccionado
        const hover = lote.numero === loteHover
        const puntos = aCadena(geometria.puntos)
        const { centro } = geometria
        const precio = lote.area * PRECIO_M2

        return (
          <g
            key={lote.numero}
            role="button"
            tabIndex={0}
            aria-label={`Lote ${lote.numero}, ${lote.area} m², ${lote.estado.toLowerCase()}, ${formatoMoneda(precio)}. Abrir ficha.`}
            aria-pressed={activo}
            className="lote-interactivo cursor-pointer transition-opacity"
            onClick={() => onSeleccionar(lote.numero)}
            onKeyDown={(evento) => {
              if (evento.key === 'Enter' || evento.key === ' ') {
                evento.preventDefault()
                onSeleccionar(lote.numero)
              }
            }}
            onMouseEnter={() => onHover(lote.numero)}
            onMouseLeave={() => onHover(undefined)}
          >
            <polygon
              points={puntos}
              className={cn(
                'stroke-blanco/90 transition-colors duration-200',
                disponible
                  ? hover && !activo
                    ? 'fill-lima-claro'
                    : 'fill-lima'
                  : hover && !activo
                    ? 'fill-vendido-oscuro'
                    : 'fill-vendido',
                (activo || hover) && 'stroke-oro',
              )}
              strokeWidth={activo ? 3 : 1.6}
            />

            {!disponible && <polygon points={puntos} fill="url(#mb-vendido-hatch)" />}

            <text
              x={centro.x}
              y={centro.y - 3}
              textAnchor="middle"
              className={cn(
                'pointer-events-none font-display',
                disponible ? 'fill-verde-oscuro' : 'fill-blanco',
              )}
              stroke={disponible ? undefined : 'rgba(3,21,10,0.55)'}
              strokeWidth={disponible ? undefined : 3}
              style={{
                fontSize: 19,
                fontWeight: 800,
                paintOrder: 'stroke',
              }}
            >
              {lote.numero}
            </text>
            <text
              x={centro.x}
              y={centro.y + 12}
              textAnchor="middle"
              className={cn(
                'pointer-events-none',
                disponible ? 'fill-verde-oscuro/85' : 'fill-blanco/90',
              )}
              stroke={disponible ? undefined : 'rgba(3,21,10,0.45)'}
              strokeWidth={disponible ? undefined : 2.5}
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                paintOrder: 'stroke',
              }}
            >
              {lote.area} m²
            </text>
          </g>
        )
      })}

      {/* Árboles y etiquetas de las áreas verdes */}
      {ARBOLES.map((arbol, indice) => (
        <Arbol key={indice} x={arbol.x} y={arbol.y} radio={arbol.r} />
      ))}
      {ZONAS_VERDES.map((zona) => (
        <EtiquetaZona key={zona.id} zona={zona} />
      ))}

      {/* Norte y escala */}
      <g transform="translate(1158 125)" aria-hidden="true">
        <circle r={18} className="fill-blanco/85 stroke-arena/70" strokeWidth={1} />
        <path d="M 0 9 L -5 0 L 0 -10 L 5 0 Z" className="fill-oro" />
        <text
          y={-23}
          textAnchor="middle"
          className="fill-verde font-display"
          style={{ fontSize: 10, fontWeight: 800 }}
        >
          N
        </text>
      </g>

      <g transform="translate(56 782)" aria-hidden="true">
        <line x1={0} y1={0} x2={100} y2={0} className="stroke-verde/60" strokeWidth={2} />
        <line x1={0} y1={-5} x2={0} y2={5} className="stroke-verde/60" strokeWidth={2} />
        <line x1={50} y1={-4} x2={50} y2={4} className="stroke-verde/60" strokeWidth={1.5} />
        <line x1={100} y1={-5} x2={100} y2={5} className="stroke-verde/60" strokeWidth={2} />
        <text x={0} y={18} textAnchor="middle" className="fill-carbono/55" style={{ fontSize: 9 }}>
          0
        </text>
        <text x={50} y={18} textAnchor="middle" className="fill-carbono/55" style={{ fontSize: 9 }}>
          10
        </text>
        <text
          x={100}
          y={18}
          textAnchor="middle"
          className="fill-carbono/55"
          style={{ fontSize: 9 }}
        >
          20 m
        </text>
      </g>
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
      <li className="flex items-center gap-2">
        <span
          className="size-4 rounded-[4px] border border-verde-oscuro/15 bg-cesped"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(255,255,255,0.28) 0 2px, transparent 2px 6px)',
          }}
          aria-hidden="true"
        />
        Área verde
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
