import { useEffect, useMemo, useState } from 'react'
import {
  BadgePercent,
  Banknote,
  CalendarClock,
  Calculator as CalculadoraIcon,
  PiggyBank,
  ReceiptText,
} from 'lucide-react'
import {
  calcularPlan,
  FECHA_LIMITE_CUOTAS,
  DESCUENTO_CONTADO,
  ENTRADA_PORCENTAJE,
} from '~/data/financiamiento'
import { lotes } from '~/data/lotes'
import { mensajeLote, urlWhatsapp } from '~/data/site'
import { useLoteSeleccionado } from '~/hooks/useLoteSeleccionado'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Reveal } from '~/components/ui/reveal'
import { Select } from '~/components/ui/select'
import { formatoM2, formatoMoneda } from '~/lib/format'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'

export function Calculadora() {
  const { lote: loteSeleccionado } = useLoteSeleccionado()
  const [numeroLote, setNumeroLote] = useState<number | ''>('')

  useEffect(() => {
    if (loteSeleccionado != null) setNumeroLote(loteSeleccionado)
  }, [loteSeleccionado])

  const plan = useMemo(
    () => (typeof numeroLote === 'number' ? calcularPlan(numeroLote) : undefined),
    [numeroLote],
  )

  return (
    <section id="inversion" className="borde-suave bg-verde py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <Badge variant="blanco" className="glass">
              <CalculadoraIcon className="size-3.5 text-oro" />
              Inversión y financiamiento
            </Badge>
            <h2 className="titulo-seccion texto-balanceado mt-4 text-blanco">
              Invierte con un plan claro
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-arena">
              Elige tu lote. La regla es simple:{' '}
              <strong className="text-oro">{ENTRADA_PORCENTAJE * 100}% de entrada</strong> al
              separar tu lote y el saldo en{' '}
              <strong className="text-oro">cuotas flexibles según tu capacidad de pago</strong>,
              hasta {FECHA_LIMITE_CUOTAS}; el remanente se cancela a la firma de la escritura
              definitiva.
            </p>

            <ul className="mt-8 space-y-4">
              <li className="flex items-start gap-3 text-sm text-arena">
                <PiggyBank className="mt-0.5 size-5 shrink-0 text-oro" />
                <span>
                  <strong className="text-blanco">Sin intereses:</strong> entrada del 50% y cuotas
                  flexibles hasta {FECHA_LIMITE_CUOTAS}.
                </span>
              </li>
              <li className="flex items-start gap-3 text-sm text-arena">
                <BadgePercent className="mt-0.5 size-5 shrink-0 text-oro" />
                <span>
                  <strong className="text-blanco">Contado con {DESCUENTO_CONTADO * 100}% de
                  descuento:</strong> compara cuánto ahorras pagando de contado.
                </span>
              </li>
              <li className="flex items-start gap-3 text-sm text-arena">
                <ReceiptText className="mt-0.5 size-5 shrink-0 text-oro" />
                <span>
                  <strong className="text-blanco">Escritura definitiva:</strong> el remanente del
                  saldo se cancela a la firma, no por ventas de otros lotes.
                </span>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="rounded-3xl bg-blanco p-6 shadow-2xl sm:p-8">
              <div>
                <label
                  htmlFor="lote-calc"
                  className="text-xs font-semibold uppercase tracking-wide text-carbono/60"
                >
                  Elige tu lote
                </label>
                <Select
                  id="lote-calc"
                  value={numeroLote}
                  onChange={(e) =>
                    setNumeroLote(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="mt-2"
                >
                  <option value="">Selecciona un lote…</option>
                  {lotes
                    .filter((lote) => lote.estado === 'Disponible')
                    .map((lote) => (
                      <option key={lote.numero} value={lote.numero}>
                        Lote {lote.numero} · Bloque {lote.bloque} · {formatoM2(lote.area)} m² ·{' '}
                        {formatoMoneda(lote.precioTotal)}
                      </option>
                    ))}
                </Select>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-oro/40 bg-oro/10 px-3 py-2 text-xs text-carbono/80">
                <CalendarClock className="size-4 shrink-0 text-oro" />
                <span>
                  Cuotas hasta <strong className="text-verde">{FECHA_LIMITE_CUOTAS}</strong>. El
                  remanente se cancela a la firma de la escritura definitiva.
                </span>
              </div>

              {plan ? (
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-arena/30 p-4">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-carbono/55">
                        <Banknote className="size-3.5 text-oro" />
                        Entrada (50%)
                      </p>
                      <p className="mt-1 font-display text-xl font-bold text-verde sm:text-2xl">
                        {formatoMoneda(plan.entrada)}
                      </p>
                      <p className="text-[11px] text-carbono/50">al separar tu lote</p>
                    </div>
                    <div className="rounded-2xl bg-arena/30 p-4">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-carbono/55">
                        <CalendarClock className="size-3.5 text-oro" />
                        Saldo en cuotas (50%)
                      </p>
                      <p className="mt-1 font-display text-xl font-bold text-verde sm:text-2xl">
                        {formatoMoneda(plan.saldo)}
                      </p>
                      <p className="text-[11px] text-carbono/50">
                        hasta {FECHA_LIMITE_CUOTAS}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-2xl border border-arena/50 p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-carbono/70">Precio del lote</span>
                      <span className="font-semibold text-verde">
                        {formatoMoneda(plan.precioTotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-carbono/70">Entrada (50%)</span>
                      <span className="font-semibold text-verde">
                        {formatoMoneda(plan.entrada)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-arena/40 pt-2">
                      <span className="text-carbono/70">Saldo en cuotas hasta {FECHA_LIMITE_CUOTAS}</span>
                      <span className="font-display font-bold text-verde">
                        {formatoMoneda(plan.saldo)}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] leading-relaxed text-carbono/55">
                    El saldo se reparte en cuotas flexibles según tu capacidad de pago; el
                    remanente se cancela a la firma de la escritura definitiva.
                  </p>

                  <div className="rounded-2xl border border-oro/50 bg-oro/10 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-carbono/75">De contado (−3%)</span>
                      <span className="font-display text-lg font-bold text-oro">
                        {formatoMoneda(plan.precioContado)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-carbono/60">
                      Ahorras {formatoMoneda(plan.ahorroContado)} pagando de contado.
                    </p>
                  </div>

                  <Button asChild variant="primario" className="w-full">
                    <a
                      href={urlWhatsapp(mensajeLote(plan.loteNumero))}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WhatsAppIcon className="size-4" />
                      Reservar el lote {plan.loteNumero}
                    </a>
                  </Button>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-arena-oscura/60 bg-arena/15 p-8 text-center text-sm text-carbono/60">
                  Selecciona un lote para ver su plan de pago.
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
