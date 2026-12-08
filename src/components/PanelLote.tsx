import { BadgeCheck, CalendarClock, FileDown, HandCoins, Percent } from 'lucide-react'
import {
  DESCUENTO_CONTADO,
  ENTRADA_PORCENTAJE,
  FECHA_ENTREGA_ESCRITURAS,
} from '~/data/financiamiento'
import { buscarLote, precioPorM2, totalLotes } from '~/data/lotes'
import { dimensionesLote } from '~/data/dimensiones'
import { mensajeLote, urlWhatsapp } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '~/components/ui/sheet'
import { formatoM2, formatoMoneda, formatoPrecioM2 } from '~/lib/format'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'
import { descargarFicha } from '~/lib/ficha'

export function PanelLote({ numero }: { numero: number }) {
  const lote = buscarLote(numero)
  if (!lote) return null

  const disponible = lote.estado === 'Disponible'
  const entrada = lote.precioTotal * ENTRADA_PORCENTAJE
  const saldo = lote.precioTotal - entrada
  const precioContado = lote.precioTotal * (1 - DESCUENTO_CONTADO)
  const ahorro = lote.precioTotal - precioContado
  const dims = dimensionesLote(lote.numero)

  const filas: { etiqueta: string; valor: string }[] = [
    { etiqueta: 'Bloque', valor: `Bloque ${lote.bloque}` },
    { etiqueta: 'Área', valor: `${formatoM2(lote.area)} m²` },
    ...(dims
      ? [
          {
            etiqueta: 'Linderos',
            valor: `${formatoM2(dims.frente)} × ${formatoM2(dims.fondo)} m`,
          },
        ]
      : []),
    { etiqueta: 'Precio por m²', valor: formatoPrecioM2(precioPorM2(lote)) },
    { etiqueta: 'Precio total', valor: formatoMoneda(lote.precioTotal) },
  ]

  return (
    <SheetContent side="right">
      <SheetHeader className="pr-10">
        <div className="flex flex-wrap items-center gap-2">
          <SheetTitle>Lote {lote.numero}</SheetTitle>
          {lote.esquinero && (
            <Badge variant="oro">
              <BadgeCheck className="size-3.5" />
              Esquinero
            </Badge>
          )}
          <Badge variant={lote.estado === 'Disponible' ? 'verde' : lote.estado === 'Reservado' ? 'reservado' : 'vendido'}>
            {lote.estado}
          </Badge>
        </div>
        <SheetDescription>
          Bloque {lote.bloque} · {totalLotes} lotes en Saquisilí
        </SheetDescription>
      </SheetHeader>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 pb-6">
        {!disponible && (
          <div className="rounded-2xl border border-vendido/30 bg-vendido/10 p-4 text-sm text-carbono/80">
            <p className="font-display font-bold text-vendido">
              {lote.estado === 'Vendido' ? 'Este lote ya fue vendido' : 'Este lote está reservado'}
            </p>
            <p className="mt-1 text-xs text-carbono/60">
              Contáctanos para conocer lotes similares disponibles en el proyecto.
            </p>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-3">
          {filas.map((fila) => (
            <div key={fila.etiqueta} className="rounded-xl border border-arena/50 p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-carbono/50">
                {fila.etiqueta}
              </dt>
              <dd className="mt-1 font-display text-base font-bold text-verde">{fila.valor}</dd>
            </div>
          ))}
        </dl>

        <div className="rounded-2xl bg-verde p-4 text-blanco">
          <div className="flex items-center justify-between">
            <span className="text-sm text-arena">Precio de contado (−3%)</span>
            <span className="font-display text-xl font-bold text-oro">
              {formatoMoneda(precioContado)}
            </span>
          </div>
          <p className="mt-1 text-xs text-arena">
            Te ahorras {formatoMoneda(ahorro)} pagando de contado.
          </p>
        </div>

        <div>
          <h4 className="flex items-center gap-2 font-display text-sm font-bold text-verde">
            <HandCoins className="size-4 text-oro" />
            Esquema de pago
          </h4>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between border-b border-arena/40 pb-2">
              <span className="text-carbono/70">Entrada (50%)</span>
              <span className="font-semibold text-verde">{formatoMoneda(entrada)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-carbono/70">Saldo a la entrega de escritura (50%)</span>
              <span className="font-semibold text-verde">{formatoMoneda(saldo)}</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-carbono/55">
            Sin intereses: el 50% al separar y el 50% restante a la entrega de la escritura
            ({FECHA_ENTREGA_ESCRITURAS}).
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-oro/40 bg-oro/10 px-3 py-2.5 text-xs text-carbono/80">
          <CalendarClock className="mt-0.5 size-4 shrink-0 text-oro" />
          <span>
            Entrega de escrituras: <strong className="text-verde">{FECHA_ENTREGA_ESCRITURAS}</strong>
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {disponible ? (
            <Button asChild variant="primario" className="w-full">
              <a href={urlWhatsapp(mensajeLote(lote.numero))} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" />
                Reservar este lote
              </a>
            </Button>
          ) : (
            <Button asChild variant="primario" className="w-full">
              <a
                href={urlWhatsapp(`Hola Salomé 👋, me interesa un lote similar al Lote ${lote.numero} en Almería Residencial.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="size-4" />
                Consultar lotes similares
              </a>
            </Button>
          )}
          {disponible && (
            <Button asChild variant="outlineOro" className="w-full">
              <a href="#inversion">
                <CalendarClock className="size-4" />
                Calcular mi financiamiento
              </a>
            </Button>
          )}
          <Button
            type="button"
            variant="outlineOro"
            className="w-full"
            onClick={() => descargarFicha(lote)}
          >
            <FileDown className="size-4" />
            Descargar ficha
          </Button>
        </div>

        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-carbono/55">
          <Percent className="mt-0.5 size-3.5 shrink-0 text-oro" />
          La entrega de la escritura se ejecuta al saldar el 50% restante, no por la venta de
          otros lotes.
        </p>
      </div>
    </SheetContent>
  )
}
