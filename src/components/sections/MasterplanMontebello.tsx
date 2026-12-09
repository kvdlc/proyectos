import { useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { BadgeCheck, Layers, MapPinned, Ruler, Tag } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { assets } from '~/data/assets'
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
import {
  aCadena,
  etiquetaLote,
  geometriaLote,
  INSET_RELLENO,
  PLANO,
} from './masterplan-montebello/geo'

interface MasterplanSvgProps {
  loteSeleccionado?: number
  loteHover?: number
  debug: boolean
  onSeleccionar: (numero: number) => void
  onHover: (numero: number | undefined) => void
}

/**
 * Colores del relleno de cada lote. Se comparten con la leyenda para que el
 * swatch y el plano nunca se desincronicen. El rojo es intenso (se lee como
 * "vendido" de un vistazo) y el verde disponible es un lima más luminoso; el
 * relleno va siempre dentro del seto (ver `contraer` en geo.ts).
 */
const RELLENO_LOTE = {
  Vendido: 'rgba(239, 35, 35, 0.56)',
  Disponible: 'rgba(163, 230, 53, 0.52)',
  Reservado: 'rgba(245, 158, 11, 0.55)',
} as const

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
        {`Plano aéreo con ${totalLotes} lotes. Los vendidos se pintan en rojo translúcido y los disponibles en verde. Cada lote es un botón: al activarlo se abre su ficha con superficie, precio y contacto por WhatsApp.`}
      </desc>

      {/* Fondo limpio: render aéreo sin números. Los polígonos pintan el estado. */}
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
        const idMascara = `relleno-lote-${lote.numero}`
        const { centro } = geometria
        const etiqueta = etiquetaLote(lote.numero, lote.area)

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
            {/*
              Relleno con inset exacto: la máscara pinta blanco el lote y le
              resta un trazo negro de 2×inset centrado en el borde, así que el
              color queda a INSET_RELLENO px de cada arista. Funciona también en
              lotes con entrantes o curvas (35, 37), donde un escalado hacia el
              centroide cortaba esquinas y pisaba el seto.
            */}
            <defs>
              <mask
                id={idMascara}
                maskUnits="userSpaceOnUse"
                x={0}
                y={0}
                width={PLANO.ancho}
                height={PLANO.alto}
              >
                <polygon
                  points={puntos}
                  fill="#fff"
                  stroke="#000"
                  strokeWidth={INSET_RELLENO * 2}
                  strokeLinejoin="round"
                />
              </mask>
            </defs>
            <polygon
              points={puntos}
              fill={RELLENO_LOTE[lote.estado]}
              stroke="none"
              pointerEvents="none"
              mask={`url(#${idMascara})`}
            />
            <polygon
              points={puntos}
              fill="transparent"
              stroke={
                debug
                  ? '#00e5ff'
                  : activo
                    ? '#f5c542'
                    : resaltado
                      ? '#ffffff'
                      : 'rgba(255,255,255,0.04)'
              }
              strokeWidth={debug ? 1.6 : activo ? 4.5 : resaltado ? 3 : 0.6}
              strokeLinejoin="round"
              className="transition-[stroke,stroke-width,fill] duration-150"
              style={{
                filter:
                  activo && !debug ? 'drop-shadow(0 0 4px rgba(245, 197, 66, 0.9))' : undefined,
              }}
            />

            {debug && (
              <g pointerEvents="none">
                {geometria.puntos.map((punto, indice) => (
                  <circle
                    key={indice}
                    cx={punto.x}
                    cy={punto.y}
                    r={2.8}
                    fill="#ff2d95"
                    stroke="#03150a"
                    strokeWidth={0.8}
                  />
                ))}
              </g>
            )}

            <g pointerEvents="none">
              <text
                x={etiqueta?.x ?? centro.x}
                y={etiqueta?.yNumero ?? centro.y + 10}
                textAnchor="middle"
                className="font-display"
                style={{
                  fontSize: etiqueta?.tamNumero ?? 34,
                  fontWeight: 800,
                  fill: activo ? '#ffe08a' : '#ffffff',
                  stroke: activo ? '#3a2a00' : '#03150a',
                  strokeWidth: (etiqueta?.tamNumero ?? 34) * 0.18,
                  strokeLinejoin: 'round',
                  paintOrder: 'stroke',
                  letterSpacing: -0.5,
                }}
              >
                {lote.numero}
              </text>
              <text
                x={etiqueta?.x ?? centro.x}
                y={etiqueta?.yArea ?? centro.y + 31}
                textAnchor="middle"
                style={{
                  fontSize: etiqueta?.tamArea ?? 14.5,
                  fontWeight: 600,
                  fill: 'rgba(255,255,255,0.95)',
                  stroke: '#03150a',
                  strokeWidth: (etiqueta?.tamArea ?? 14.5) * 0.28,
                  strokeLinejoin: 'round',
                  paintOrder: 'stroke',
                }}
              >
                {etiqueta?.area ?? `${lote.area} m²`}
              </text>
            </g>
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
          className="size-4 rounded-[4px] border border-lima-oscuro/40"
          style={{ backgroundColor: RELLENO_LOTE.Disponible }}
          aria-hidden="true"
        />
        Disponible
      </li>
      <li className="flex items-center gap-2">
        <span
          className="size-4 rounded-[4px] border border-vendido-oscuro/40"
          style={{ backgroundColor: RELLENO_LOTE.Vendido }}
          aria-hidden="true"
        />
        Vendido
      </li>
      <li className="text-xs text-carbono/45">Números y m² calculados sobre el plano</li>
    </ul>
  )
}

function DatoLote({
  icono: Icono,
  etiqueta,
  valor,
  acento,
}: {
  icono: LucideIcon
  etiqueta: string
  valor: string
  acento?: string
}) {
  return (
    <div className="rounded-2xl border border-arena/70 bg-blanco/85 p-3.5 shadow-sm shadow-verde-oscuro/5">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'flex size-7 items-center justify-center rounded-lg',
            acento ?? 'bg-verde/10 text-verde',
          )}
          aria-hidden="true"
        >
          <Icono className="size-3.5" />
        </span>
        <dt className="text-[10px] font-semibold uppercase tracking-wide text-carbono/50">
          {etiqueta}
        </dt>
      </div>
      <dd className="mt-1.5 font-display text-lg font-bold leading-tight text-verde">{valor}</dd>
    </div>
  )
}

function PanelLoteMontebello({ numero }: { numero: number }) {
  const lote = buscarLote(numero)
  if (!lote) return null

  const { nombre, telefonoWa } = getProyectoActivo()
  const disponible = lote.estado === 'Disponible'
  const reservado = lote.estado === 'Reservado'
  const precio = lote.area * PRECIO_M2

  const mensaje = disponible
    ? `Hola 👋, me interesa el lote ${lote.numero} de ${nombre} (${lote.area} m² · ${formatoMoneda(precio)}). ¿Está disponible?`
    : `Hola 👋, me interesa un lote similar al lote ${lote.numero} de ${nombre}. ¿Qué lotes tienen disponibles?`
  const whatsapp = `https://wa.me/${telefonoWa}?text=${encodeURIComponent(mensaje)}`

  const claseEstado = disponible
    ? 'border-lima-oscuro/40 bg-lima text-verde-oscuro'
    : reservado
      ? 'border-reservado/50 bg-reservado text-verde-oscuro'
      : 'border-vendido-oscuro/40 bg-vendido text-blanco'

  return (
    <SheetContent
      side="right"
      overlayClassName="bg-verde-oscuro/55 backdrop-blur-md"
      className="gap-0 overflow-hidden border-l border-oro/25 bg-arena-tenue p-0 sm:max-w-[460px]"
    >
      {/* Portada: foto del proyecto, número grande y estado. */}
      <div className="relative h-44 shrink-0 overflow-hidden bg-verde-oscuro sm:h-52">
        <img
          src={assets.hero[0]}
          alt={`Vista aérea de ${nombre}`}
          className={cn(
            'absolute inset-0 h-full w-full object-cover',
            disponible ? 'opacity-80' : 'opacity-60 grayscale',
          )}
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-verde-oscuro via-verde-oscuro/55 to-verde-oscuro/10"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-verde-oscuro/80 via-verde-oscuro/20 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-oro via-lima-claro to-oro"
          aria-hidden="true"
        />

        <Badge className={cn('absolute right-14 top-4 shadow-lg backdrop-blur', claseEstado)}>
          {lote.estado}
        </Badge>

        <div className="absolute bottom-4 left-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-oro">Lote</p>
          <p className="font-display text-6xl font-extrabold leading-[0.85] tracking-tight text-blanco drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)]">
            {lote.numero}
          </p>
        </div>

        <div className="absolute bottom-5 right-5 text-right">
          <p className="font-display text-lg font-bold text-blanco">{lote.area} m²</p>
          <p className="text-[11px] uppercase tracking-wide text-arena">Bloque {lote.bloque}</p>
        </div>
      </div>

      <SheetHeader className="shrink-0 gap-1 px-6 pb-1 pt-5">
        <SheetTitle className="text-2xl">
          Lote {lote.numero}{' '}
          <span className="text-base font-medium text-carbono/45">· Bloque {lote.bloque}</span>
        </SheetTitle>
        <SheetDescription>
          {lote.area} m² en {nombre} · {totalLotes} lotes en total
        </SheetDescription>
      </SheetHeader>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 pb-8 pt-4">
        {/* Precio destacado */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-verde to-verde-oscuro p-5 text-blanco shadow-lg shadow-verde/25 ring-1 ring-inset ring-blanco/10">
          <div
            className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-oro/25 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-oro">
                Precio del lote
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-blanco/10 px-2.5 py-1 text-[10px] font-medium text-arena">
                <BadgeCheck className="size-3 text-oro" aria-hidden="true" />
                Precio referencial
              </span>
            </div>
            <p className="mt-1.5 font-display text-4xl font-extrabold tracking-tight text-oro">
              {formatoMoneda(precio)}
            </p>
            <p className="mt-1 text-xs text-arena">
              {lote.area} m² × {formatoMoneda(PRECIO_M2)}/m²
            </p>
          </div>
        </div>

        {/* Detalles en tarjetas */}
        <dl className="grid grid-cols-2 gap-3">
          <DatoLote icono={Ruler} etiqueta="Superficie" valor={`${lote.area} m²`} />
          <DatoLote icono={Tag} etiqueta="Precio por m²" valor={formatoMoneda(PRECIO_M2)} />
          <DatoLote icono={Layers} etiqueta="Bloque" valor={String(lote.bloque)} />
          <DatoLote
            icono={BadgeCheck}
            etiqueta="Estado"
            valor={lote.estado}
            acento={
              disponible
                ? 'bg-lima/20 text-lima-oscuro'
                : reservado
                  ? 'bg-reservado/20 text-reservado'
                  : 'bg-vendido/10 text-vendido'
            }
          />
        </dl>

        <div
          className={cn(
            'flex gap-3 rounded-2xl border p-4 text-sm',
            disponible
              ? 'border-lima-oscuro/30 bg-lima/10 text-verde-oscuro'
              : 'border-vendido/25 bg-vendido/10 text-carbono/75',
          )}
        >
          <span
            className={cn(
              'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
              disponible ? 'bg-lima text-verde-oscuro' : 'bg-vendido/15 text-vendido',
            )}
            aria-hidden="true"
          >
            <BadgeCheck className="size-4" />
          </span>
          <div>
            <p className="font-display font-bold">
              {disponible ? 'Listo para separar' : 'Lote no disponible'}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed">
              {disponible
                ? 'Puedes separarlo con el equipo comercial y coordinar una visita al proyecto.'
                : 'Este lote ya no está en venta. Te ayudamos a encontrar una alternativa disponible.'}
            </p>
          </div>
        </div>

        <Button
          asChild
          variant="wa"
          size="lg"
          className="group w-full rounded-2xl shadow-lg shadow-wa/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-wa/40"
        >
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-5 transition-transform duration-300 group-hover:scale-110" />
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
            Cada lote está pintado según su estado: verde si está disponible y rojo translúcido si
            ya se vendió. Toca cualquiera para ver su superficie, el precio calculado y contactar al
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
