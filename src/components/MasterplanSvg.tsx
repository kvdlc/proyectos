import { bloques, totalLotes } from '~/data/lotes'
import { sitio } from '~/data/site'
import { cn } from '~/lib/utils'
import { formatoM2 } from '~/lib/format'
import {
  aCadena,
  bboxBloque,
  columnasBloque,
  ESQUINA_MARCA,
  layoutLote,
  type Esquinas,
  type Punto,
} from '~/components/masterplan/geo'

function Calle({ x, y, w, h, horizontal = false }: { x: number; y: number; w: number; h: number; horizontal?: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={3}
        fill="url(#adoquin-alm)"
        stroke="rgba(183,167,141,0.6)"
        strokeWidth={1}
      />
      <line
        x1={horizontal ? x : x + w / 2}
        y1={horizontal ? y + h / 2 : y}
        x2={horizontal ? x + w : x + w / 2}
        y2={horizontal ? y + h / 2 : y + h}
        className="stroke-blanco/90"
        strokeDasharray="7 7"
        strokeWidth={1.6}
      />
    </g>
  )
}

function MarcaEsquina({ esquina, tipo }: { esquina: Punto; tipo: keyof Esquinas }) {
  const { x, y } = esquina
  const puntos =
    tipo === 'tr'
      ? `${x},${y} ${x - 18},${y} ${x},${y + 18}`
      : tipo === 'bl'
        ? `${x},${y} ${x + 18},${y} ${x},${y - 18}`
        : `${x},${y} ${x + 18},${y} ${x},${y + 18}`
  return <polygon points={puntos} className="fill-oro" />
}

export interface MasterplanSvgProps {
  interactivo?: boolean
  loteSeleccionado?: number
  onSeleccionar?: (numero: number) => void
  loteHover?: number
  onHover?: (numero: number | undefined) => void
}

export function MasterplanSvg({
  interactivo = false,
  loteSeleccionado,
  onSeleccionar,
  loteHover,
  onHover,
}: MasterplanSvgProps) {
  return (
    <svg
      viewBox="0 0 1000 850"
      role="img"
      aria-label={`Masterplan de ${sitio.nombre} con ${bloques.length} bloques y ${totalLotes} lotes`}
      className="h-auto w-full"
    >
      <defs>
        <pattern id="adoquin-alm" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" className="fill-arena-oscura/25" />
          <rect x="0.5" y="0.5" width="7" height="7" className="fill-arena-oscura/15" />
          <rect x="8.5" y="8.5" width="7" height="7" className="fill-arena-oscura/15" />
        </pattern>
        <pattern
          id="vendido-hatch"
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="12"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="3"
          />
        </pattern>
      </defs>

      <rect x={0} y={0} width={1000} height={850} className="fill-arena/20 stroke-verde/20" rx={16} strokeWidth={1.5} />

      <text
        x={90}
        y={56}
        className="fill-verde font-display"
        style={{ fontSize: 28, fontWeight: 700, letterSpacing: 2 }}
      >
        ALMERÍA RESIDENCIAL
      </text>
      <text x={92} y={80} className="fill-carbono/60" style={{ fontSize: 15 }}>
        {sitio.direccion} · {totalLotes} lotes en {bloques.length} bloques
      </text>

      {/* Rosa de los vientos */}
      <g transform="translate(938 52)">
        <line x1={0} y1={6} x2={0} y2={-14} className="stroke-oro" strokeWidth={2} />
        <path d="M -5 -4 L 0 -14 L 5 -4 Z" className="fill-oro" />
        <text
          x={0}
          y={-18}
          textAnchor="middle"
          className="fill-verde font-display"
          style={{ fontSize: 11, fontWeight: 700 }}
        >
          N
        </text>
      </g>

      {/* Calle horizontal superior */}
      <Calle x={40} y={95} w={920} h={40} horizontal />
      <text
        x={500}
        y={120}
        textAnchor="middle"
        className="fill-carbono/55"
        style={{ fontSize: 13, letterSpacing: 3 }}
      >
        CALLE ADOQUINADA SUPERIOR
      </text>

      {/* Avenida principal (izquierda) */}
      <g>
        <rect
          x={24}
          y={95}
          width={44}
          height={690}
          rx={4}
          fill="url(#adoquin-alm)"
          stroke="rgba(183,167,141,0.7)"
          strokeWidth={1.5}
        />
        <line
          x1={46}
          y1={95}
          x2={46}
          y2={785}
          className="stroke-blanco/90"
          strokeDasharray="7 7"
          strokeWidth={1.8}
        />
        <text
          x={36}
          y={440}
          transform="rotate(90 36 440)"
          textAnchor="middle"
          className="fill-carbono/60 font-display"
          style={{ fontSize: 13, letterSpacing: 2, fontWeight: 700 }}
        >
          AVENIDA PRINCIPAL
        </text>
      </g>

      {/* Calles verticales divisorias */}
      <Calle x={406} y={135} w={40} h={650} />
      <Calle x={756} y={135} w={40} h={650} />

      <text
        x={426}
        y={470}
        transform="rotate(90 426 470)"
        textAnchor="middle"
        className="fill-carbono/50"
        style={{ fontSize: 12, letterSpacing: 3 }}
      >
        VÍA
      </text>
      <text
        x={776}
        y={470}
        transform="rotate(90 776 470)"
        textAnchor="middle"
        className="fill-carbono/50"
        style={{ fontSize: 12, letterSpacing: 3 }}
      >
        VÍA
      </text>

      {/* Acceso */}
      <path d="M 426 155 L 426 205" className="stroke-oro" strokeWidth={3} strokeDasharray="8 6" />
      <path
        d="M 426 205 L 420 194 M 426 205 L 432 194"
        className="stroke-oro"
        strokeWidth={2.5}
        fill="none"
      />
      <text x={438} y={196} className="fill-verde font-display" style={{ fontSize: 14, fontWeight: 700 }}>
        ACCESO
      </text>

      {[1, 2, 3].map((bloque) => {
        const columnas = columnasBloque[bloque]
        const { xmin, xmax } = bboxBloque(bloque)
        const xBloque = (xmin + xmax) / 2
        const conteo = columnas.reduce((s, c) => s + c.lotes.length, 0)
        const etiqueta = `BLOQUE ${bloque} · ${conteo} LOTES`
        const anchoEtiqueta = 30 + etiqueta.length * 7.4

        return (
          <g key={bloque}>
            {/* Etiqueta del bloque */}
            <rect
              x={xBloque - anchoEtiqueta / 2}
              y={136}
              width={anchoEtiqueta}
              height={28}
              rx={14}
              className="fill-verde stroke-oro/50"
              strokeWidth={1}
            />
            <text
              x={xBloque}
              y={155}
              textAnchor="middle"
              className="fill-blanco font-display"
              style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1 }}
            >
              {etiqueta}
            </text>

            {columnas.map((col) =>
              col.lotes.map((numero, i) => {
                const layout = layoutLote(col, i)
                if (!layout) return null
                const { lote, puntos, centro, esquinas } = layout
                const seleccionado = lote.numero === loteSeleccionado
                const hover = lote.numero === loteHover
                const disponible = lote.estado === 'Disponible'

                return (
                  <g
                    key={lote.numero}
                    className={cn(
                      interactivo && 'lote-interactivo cursor-pointer',
                      interactivo && !seleccionado && !hover && 'transition-opacity',
                    )}
                    tabIndex={interactivo ? 0 : undefined}
                    onClick={
                      interactivo && onSeleccionar
                        ? () => onSeleccionar(lote.numero)
                        : undefined
                    }
                    onKeyDown={
                      interactivo && onSeleccionar
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              onSeleccionar(lote.numero)
                            }
                          }
                        : undefined
                    }
                    onMouseEnter={interactivo && onHover ? () => onHover(lote.numero) : undefined}
                    onMouseLeave={interactivo && onHover ? () => onHover(undefined) : undefined}
                    role={interactivo ? 'button' : undefined}
                    aria-label={
                      interactivo ? `Lote ${lote.numero}, bloque ${lote.bloque}` : undefined
                    }
                  >
                    <polygon
                      points={aCadena(puntos)}
                      className={cn(
                        'stroke-blanco/80 transition-colors',
                        disponible && seleccionado && 'fill-oro stroke-oro',
                        disponible &&
                          !seleccionado &&
                          (hover ? 'fill-verde-claro' : 'fill-verde'),
                        !disponible &&
                          lote.estado === 'Vendido' &&
                          'fill-vendido stroke-blanco/90',
                        !disponible &&
                          lote.estado === 'Reservado' &&
                          'fill-reservado',
                      )}
                      strokeWidth={seleccionado ? 2.5 : 1.2}
                    />

                    {lote.estado === 'Vendido' && (
                      <polygon points={aCadena(puntos)} fill="url(#vendido-hatch)" />
                    )}

                    {lote.esquinero && ESQUINA_MARCA[lote.numero] && (
                      <MarcaEsquina
                        esquina={esquinas[ESQUINA_MARCA[lote.numero]]}
                        tipo={ESQUINA_MARCA[lote.numero]}
                      />
                    )}

                    <text
                      x={centro.x}
                      y={centro.y - 9}
                      textAnchor="middle"
                      stroke="rgba(3,21,10,0.55)"
                      strokeWidth={3}
                      style={{ fontSize: 16, fontWeight: 700, paintOrder: 'stroke' }}
                      className={cn(
                        'font-display',
                        seleccionado ? 'fill-verde' : 'fill-blanco',
                      )}
                    >
                      {lote.numero}
                    </text>
                    <text
                      x={centro.x}
                      y={centro.y + 8}
                      textAnchor="middle"
                      stroke="rgba(3,21,10,0.5)"
                      strokeWidth={2.5}
                      style={{ fontSize: 10.5, fontWeight: 600, paintOrder: 'stroke' }}
                      className={seleccionado ? 'fill-verde' : 'fill-blanco/85'}
                    >
                      {formatoM2(lote.area)} m²
                    </text>
                    {lote.estado === 'Vendido' && (
                      <text
                        x={centro.x}
                        y={centro.y + 26}
                        textAnchor="middle"
                        stroke="rgba(140,27,21,0.6)"
                        strokeWidth={2}
                        style={{ fontSize: 8.5, fontWeight: 800, letterSpacing: 1, paintOrder: 'stroke' }}
                        className="fill-blanco"
                      >
                        VENDIDO
                      </text>
                    )}
                    {lote.estado === 'Reservado' && (
                      <text
                        x={centro.x}
                        y={centro.y + 26}
                        textAnchor="middle"
                        stroke="rgba(3,21,10,0.55)"
                        strokeWidth={2}
                        style={{ fontSize: 8.5, fontWeight: 800, letterSpacing: 0.5, paintOrder: 'stroke' }}
                        className="fill-blanco"
                      >
                        RESERVADO
                      </text>
                    )}
                  </g>
                )
              }),
            )}
          </g>
        )
      })}

      <g style={{ fontSize: 13 }} className="fill-carbono/70">
        <rect x={70} y={806} width={15} height={15} rx={2} className="fill-verde" />
        <text x={94} y={818}>Disponible</text>
        <rect x={190} y={806} width={15} height={15} rx={2} className="fill-reservado" />
        <text x={214} y={818}>Reservado</text>
        <rect x={320} y={806} width={15} height={15} rx={2} className="fill-vendido" />
        <rect x={320} y={806} width={15} height={15} rx={2} fill="url(#vendido-hatch)" />
        <text x={344} y={818}>Vendido</text>
        <rect x={450} y={806} width={15} height={15} rx={2} className="fill-oro" />
        <text x={474} y={818}>Seleccionado</text>
        <polygon points="610,822 625,806 625,822" className="fill-oro" />
        <text x={634} y={818}>Esquinero</text>
      </g>
    </svg>
  )
}
