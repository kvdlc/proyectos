import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  BadgePercent,
  Banknote,
  CalendarClock,
  Calculator as CalculadoraIcon,
  Car,
  Check,
  PiggyBank,
  ReceiptText,
  Users,
} from 'lucide-react'
import {
  calcularCuotaEquilibrio,
  calcularPlanContado,
  calcularPlanCuotas,
  CUOTA_MINIMA,
  DESCUENTO_CONTADO,
  DIA_PAGO_MAX,
  DIA_PAGO_MIN,
  ENTRADA_PORCENTAJE,
  FECHA_ENTREGA_PROYECTO,
  FECHA_LIMITE_CUOTAS,
  validarCuotaMensual,
  type Modalidad,
} from '~/data/financiamiento'
import { lotes, PRECIO_M2 } from '~/data/lotes'
import { mensajeLote, urlWhatsapp } from '~/data/site'
import { useLoteSeleccionado } from '~/hooks/useLoteSeleccionado'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Reveal } from '~/components/ui/reveal'
import { Select } from '~/components/ui/select'
import { formatoFecha, formatoM2, formatoMoneda } from '~/lib/format'
import { cn } from '~/lib/utils'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'

/** Días de pago posibles: 1 a 28 (existen en todos los meses). */
const DIAS_PAGO = Array.from(
  { length: DIA_PAGO_MAX - DIA_PAGO_MIN + 1 },
  (_, indice) => DIA_PAGO_MIN + indice,
)

/** Opciones fijas de cuota mensual. La de equilibrio se muestra por defecto. */
const CUOTAS_RAPIDAS = [500, 800, 1000, 1500, 2000]

/**
 * Opción fija que queda marcada: la que coincide exactamente con la cuota
 * escrita o, si no hay coincidencia, la más cercana hacia arriba desde la
 * cuota de equilibrio. Si la cuota de equilibrio supera $2.000, no se marca
 * ninguna opción (el usuario debe escribirla a mano).
 */
function opcionCuotaMarcada(cuotaTexto: string, cuotaEquilibrio: number | null): number | null {
  const cuota = cuotaTexto === '' ? null : Number(cuotaTexto)
  if (cuota != null) {
    const exacta = CUOTAS_RAPIDAS.find((valor) => valor === cuota)
    if (exacta != null) return exacta
  }
  if (cuotaEquilibrio == null) return null
  return CUOTAS_RAPIDAS.find((valor) => valor >= cuotaEquilibrio) ?? null
}

const SORTEO_IMAGEN = '/img/montebello/sorteo-swm-g01.jpg'

function mensajeConPlan(numeroLote: number, modalidad: Modalidad, cuotaMensual?: number): string {
  const base = mensajeLote(numeroLote)
  if (modalidad === 'contado') {
    return `${base} Quiero pagar de contado con el ${DESCUENTO_CONTADO * 100}% de descuento y participar por el SWM G01 0 km.`
  }
  return `${base} Quiero un plan en cuotas de ${formatoMoneda(cuotaMensual ?? CUOTA_MINIMA)} al mes.`
}

export function Calculadora() {
  const { lote: loteSeleccionado } = useLoteSeleccionado()
  const [numeroLote, setNumeroLote] = useState<number | ''>('')
  const [modalidad, setModalidad] = useState<Modalidad>('contado')
  const [cuotaTexto, setCuotaTexto] = useState('')
  const [diaPago, setDiaPago] = useState(5)
  // La fecha de compra se fija al montar: la primera cuota es el mes siguiente.
  const [fechaCompra] = useState(() => new Date())

  useEffect(() => {
    if (loteSeleccionado != null) setNumeroLote(loteSeleccionado)
  }, [loteSeleccionado])

  const planContado = useMemo(
    () => (typeof numeroLote === 'number' ? calcularPlanContado(numeroLote) : undefined),
    [numeroLote],
  )

  const cuotaEquilibrio = useMemo(
    () =>
      typeof numeroLote === 'number' ? calcularCuotaEquilibrio(numeroLote, fechaCompra) : null,
    [numeroLote, fechaCompra],
  )

  // Por defecto el input trae la cuota de equilibrio (la que deja el saldo a la
  // firma en $0), no la cuota mínima. Se recalcula al cambiar de lote.
  useEffect(() => {
    if (typeof numeroLote !== 'number') return
    const equilibrio = calcularCuotaEquilibrio(numeroLote, fechaCompra)
    if (equilibrio != null) setCuotaTexto(String(equilibrio))
  }, [numeroLote, fechaCompra])

  const cuotaMensual = cuotaTexto === '' ? 0 : Number(cuotaTexto)
  const errorCuota = cuotaTexto === '' ? null : validarCuotaMensual(cuotaMensual)

  const planCuotas = useMemo(() => {
    if (typeof numeroLote !== 'number' || cuotaTexto === '' || errorCuota !== null) return undefined
    return calcularPlanCuotas({
      loteNumero: numeroLote,
      cuotaMensual,
      diaPago,
      fechaCompra,
    })
  }, [numeroLote, cuotaMensual, cuotaTexto, diaPago, fechaCompra, errorCuota])

  const hayLote = typeof numeroLote === 'number'

  return (
    <section id="inversion" className="borde-suave bg-verde py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal className="lg:sticky lg:top-24">
            <Badge variant="blanco" className="glass">
              <CalculadoraIcon className="size-3.5 text-oro" />
              Inversión y financiamiento
            </Badge>
            <h2 className="titulo-seccion texto-balanceado mt-4 text-blanco">
              Elige cómo quieres pagar tu lote
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-arena">
              Elige tu lote y compara las dos modalidades: paga de{' '}
              <strong className="text-oro">
                contado con {DESCUENTO_CONTADO * 100}% de descuento
              </strong>{' '}
              y participa por un <strong className="text-oro">SWM G01 0 km</strong>, o paga{' '}
              <strong className="text-oro">
                en cuotas con el {ENTRADA_PORCENTAJE * 100}% de entrada
              </strong>{' '}
              y la cuota mensual que elijas.
            </p>

            <ul className="mt-8 space-y-4">
              <li className="flex items-start gap-3 text-sm text-arena">
                <BadgePercent className="mt-0.5 size-5 shrink-0 text-oro" />
                <span>
                  <strong className="text-blanco">Contado:</strong> {DESCUENTO_CONTADO * 100}% de
                  descuento sobre el precio del lote y participación en el sorteo de un{' '}
                  <strong className="text-blanco">SWM G01 0 km</strong>. Solo 3 participantes.
                </span>
              </li>
              <li className="flex items-start gap-3 text-sm text-arena">
                <PiggyBank className="mt-0.5 size-5 shrink-0 text-oro" />
                <span>
                  <strong className="text-blanco">En cuotas:</strong> entrada del{' '}
                  {ENTRADA_PORCENTAJE * 100}% y cuotas flexibles hasta {FECHA_LIMITE_CUOTAS}. La
                  calculadora arranca con la cuota de equilibrio, la que deja el saldo a la firma en
                  $0.
                </span>
              </li>
              <li className="flex items-start gap-3 text-sm text-arena">
                <ReceiptText className="mt-0.5 size-5 shrink-0 text-oro" />
                <span>
                  <strong className="text-blanco">Escritura definitiva:</strong> el saldo que no
                  cubren las cuotas se cancela a la firma. Entrega del proyecto:{' '}
                  {FECHA_ENTREGA_PROYECTO}.
                </span>
              </li>
            </ul>

            <div className="mt-8 flex items-start gap-2 rounded-xl border border-oro/30 bg-blanco/5 px-3 py-2.5 text-xs text-arena">
              <Car className="mt-0.5 size-4 shrink-0 text-oro" />
              <span>
                El precio de cada lote es su área × {formatoMoneda(PRECIO_M2)}/m². Sin intereses y
                sin cuotas ocultas.
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="rounded-3xl bg-blanco p-5 shadow-2xl sm:p-7">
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
                <p className="mt-1.5 text-[11px] text-carbono/50">
                  Precio = área × {formatoMoneda(PRECIO_M2)}/m².
                </p>
              </div>

              <div
                role="radiogroup"
                aria-label="Modalidad de pago"
                className="mt-5 grid grid-cols-2 gap-3"
              >
                <label
                  className={cn(
                    'relative cursor-pointer rounded-2xl border-2 p-3.5 transition focus-within:ring-2 focus-within:ring-oro focus-within:ring-offset-2 sm:p-4',
                    modalidad === 'contado'
                      ? 'border-oro bg-oro/10 shadow-sm'
                      : 'border-arena/60 bg-arena-tenue hover:border-oro/60',
                  )}
                >
                  <input
                    type="radio"
                    name="modalidad-pago"
                    value="contado"
                    checked={modalidad === 'contado'}
                    onChange={() => setModalidad('contado')}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full',
                        modalidad === 'contado' ? 'bg-verde text-oro' : 'bg-arena/60 text-verde',
                      )}
                    >
                      <Banknote className="size-4" />
                    </span>
                    <span className="font-display text-sm font-bold text-verde sm:text-base">
                      Contado
                    </span>
                    {modalidad === 'contado' && (
                      <Check className="ml-auto size-4 shrink-0 text-verde" aria-hidden="true" />
                    )}
                  </span>
                  <span className="mt-2 block text-[11px] font-medium leading-snug text-carbono/65">
                    {DESCUENTO_CONTADO * 100}% de descuento
                  </span>
                  <span className="mt-0.5 block text-[11px] font-semibold leading-snug text-oro">
                    + Sorteo SWM G01
                  </span>
                </label>

                <label
                  className={cn(
                    'relative cursor-pointer rounded-2xl border-2 p-3.5 transition focus-within:ring-2 focus-within:ring-oro focus-within:ring-offset-2 sm:p-4',
                    modalidad === 'cuotas'
                      ? 'border-oro bg-oro/10 shadow-sm'
                      : 'border-arena/60 bg-arena-tenue hover:border-oro/60',
                  )}
                >
                  <input
                    type="radio"
                    name="modalidad-pago"
                    value="cuotas"
                    checked={modalidad === 'cuotas'}
                    onChange={() => setModalidad('cuotas')}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full',
                        modalidad === 'cuotas' ? 'bg-verde text-oro' : 'bg-arena/60 text-verde',
                      )}
                    >
                      <CalendarClock className="size-4" />
                    </span>
                    <span className="font-display text-sm font-bold text-verde sm:text-base">
                      En cuotas
                    </span>
                    {modalidad === 'cuotas' && (
                      <Check className="ml-auto size-4 shrink-0 text-verde" aria-hidden="true" />
                    )}
                  </span>
                  <span className="mt-2 block text-[11px] font-medium leading-snug text-carbono/65">
                    Cuota flexible
                  </span>
                  <span className="mt-0.5 block text-[11px] font-semibold leading-snug text-oro">
                    Entrada del {ENTRADA_PORCENTAJE * 100}%
                  </span>
                </label>
              </div>

              <div className="mt-5">
                {!hayLote ? (
                  <div className="rounded-2xl border border-dashed border-arena-oscura/60 bg-arena/15 p-6 text-center text-sm text-carbono/60">
                    Selecciona un lote para ver el precio y las dos modalidades de pago.
                  </div>
                ) : modalidad === 'contado' && planContado ? (
                  <PanelContado plan={planContado} />
                ) : modalidad === 'cuotas' ? (
                  <PanelCuotas
                    numeroLote={numeroLote}
                    cuotaTexto={cuotaTexto}
                    setCuotaTexto={setCuotaTexto}
                    cuotaEquilibrio={cuotaEquilibrio}
                    diaPago={diaPago}
                    setDiaPago={setDiaPago}
                    errorCuota={errorCuota}
                    plan={planCuotas}
                  />
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

interface PlanContadoVista {
  loteNumero: number
  precioTotal: number
  descuento: number
  precioFinal: number
}

function PanelContado({ plan }: { plan: PlanContadoVista }) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-arena/50 p-4">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-carbono/70">Precio del lote</span>
          <span className="font-semibold text-verde">{formatoMoneda(plan.precioTotal)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-sm">
          <span className="text-carbono/70">Descuento de contado ({DESCUENTO_CONTADO * 100}%)</span>
          <span className="font-semibold text-vendido">−{formatoMoneda(plan.descuento)}</span>
        </div>
        <div className="mt-3 rounded-xl bg-verde p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-arena">
            Precio final de contado
          </p>
          <p className="font-display text-3xl font-bold text-oro">
            {formatoMoneda(plan.precioFinal)}
          </p>
          <p className="mt-0.5 text-xs text-arena">
            Ahorras {formatoMoneda(plan.precioTotal - plan.precioFinal)} frente al precio de lista.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-oro/60 bg-oro/5 sm:grid sm:grid-cols-[42%_1fr]">
        <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[196px]">
          <img
            src={SORTEO_IMAGEN}
            alt="SWM G01 0 km, el auto que se sortea entre las compras de contado"
            width={800}
            height={600}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-verde-oscuro/85 via-verde-oscuro/10 to-transparent" />
          <Badge variant="oro" className="absolute left-2.5 top-2.5 bg-blanco/90 backdrop-blur">
            <Car className="size-3.5" />
            Sorteo
          </Badge>
          <p className="absolute bottom-2.5 left-2.5 right-2.5 font-display text-lg font-bold text-blanco drop-shadow">
            SWM G01 0 km
          </p>
        </div>
        <div className="p-3.5 sm:p-4">
          <p className="text-xs leading-relaxed text-carbono/75 sm:text-sm">
            Compra de contado y participa por un{' '}
            <strong className="text-verde">SWM G01 0 km</strong>.
          </p>
          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-verde px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-oro">
            <Users className="size-3.5" aria-hidden="true" />
            Solo 3 participantes
          </p>
          <p className="mt-2.5 text-[10px] leading-snug text-carbono/45">
            Imagen referencial. Foto:{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:SWM_G01_005.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-oro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro"
            >
              Jengtingchen / Wikimedia Commons
            </a>{' '}
            (CC BY-SA 4.0).
          </p>
        </div>
      </div>

      <Button asChild variant="primario" className="w-full">
        <a
          href={urlWhatsapp(mensajeConPlan(plan.loteNumero, 'contado'))}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon className="size-4" />
          Reservar de contado · Lote {plan.loteNumero}
        </a>
      </Button>
    </div>
  )
}

interface PanelCuotasProps {
  numeroLote: number
  cuotaTexto: string
  setCuotaTexto: (valor: string) => void
  cuotaEquilibrio: number | null
  diaPago: number
  setDiaPago: (valor: number) => void
  errorCuota: string | null
  plan: ReturnType<typeof calcularPlanCuotas>
}

function PanelCuotas({
  numeroLote,
  cuotaTexto,
  setCuotaTexto,
  cuotaEquilibrio,
  diaPago,
  setDiaPago,
  errorCuota,
  plan,
}: PanelCuotasProps) {
  const marcada = opcionCuotaMarcada(cuotaTexto, cuotaEquilibrio)

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="cuota-mensual"
            className="text-xs font-semibold uppercase tracking-wide text-carbono/60"
          >
            Cuota mensual
          </label>
          <div className="relative mt-1.5">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-carbono/50">
              $
            </span>
            <Input
              id="cuota-mensual"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={cuotaTexto}
              onChange={(e) => setCuotaTexto(e.target.value.replace(/[^\d]/g, ''))}
              placeholder={cuotaEquilibrio != null ? String(cuotaEquilibrio) : 'Cuota'}
              aria-invalid={errorCuota !== null}
              aria-describedby="cuota-ayuda cuota-error"
              className="pl-7"
            />
          </div>
          <p id="cuota-ayuda" className="mt-1 text-[11px] leading-snug text-carbono/50">
            Mínimo {formatoMoneda(CUOTA_MINIMA)} al mes.
            {cuotaEquilibrio != null && (
              <>
                {' '}
                Por defecto:{' '}
                <strong className="text-verde">{formatoMoneda(cuotaEquilibrio)}</strong> (cuota de
                equilibrio, saldo $0 a la firma).
              </>
            )}
          </p>
        </div>

        <div>
          <label
            htmlFor="dia-pago"
            className="text-xs font-semibold uppercase tracking-wide text-carbono/60"
          >
            Día de pago
          </label>
          <Select
            id="dia-pago"
            value={diaPago}
            onChange={(e) => setDiaPago(Number(e.target.value))}
            className="mt-1.5"
          >
            {DIAS_PAGO.map((dia) => (
              <option key={dia} value={dia}>
                Día {dia} de cada mes
              </option>
            ))}
          </Select>
          <p className="mt-1 text-[11px] text-carbono/50">Del 1 al 28.</p>
        </div>
      </div>

      <div id="cuota-error" role="status" aria-live="polite">
        {errorCuota && (
          <p className="flex items-start gap-1.5 rounded-lg border border-vendido/30 bg-vendido/5 px-2.5 py-2 text-xs font-medium text-vendido">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {errorCuota}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {CUOTAS_RAPIDAS.map((valor) => (
          <button
            key={valor}
            type="button"
            onClick={() => setCuotaTexto(String(valor))}
            aria-pressed={marcada === valor}
            className={cn(
              'cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro focus-visible:ring-offset-2',
              marcada === valor
                ? 'border-oro bg-oro/20 text-verde'
                : 'border-arena/70 text-carbono/65 hover:border-oro hover:text-verde',
            )}
          >
            {formatoMoneda(valor)}
          </button>
        ))}
      </div>

      {errorCuota ? null : !plan ? (
        <div className="rounded-2xl border border-dashed border-arena-oscura/60 bg-arena/15 p-5 text-center text-sm text-carbono/60">
          Escribe cuánto puedes pagar al mes (mínimo {formatoMoneda(CUOTA_MINIMA)}) y te mostramos
          el plan completo.
        </div>
      ) : plan.plazoVencido ? (
        <div className="rounded-2xl border border-vendido/30 bg-vendido/5 p-5 text-center text-sm text-vendido">
          El plazo de cuotas hasta {FECHA_LIMITE_CUOTAS} ya cerró. Escríbenos por WhatsApp para
          revisar tu caso.
        </div>
      ) : (
        <PlanCuotasDetalle numeroLote={numeroLote} plan={plan} setCuotaTexto={setCuotaTexto} />
      )}
    </div>
  )
}

interface PlanCuotasVista {
  loteNumero: number
  precioTotal: number
  entrada: number
  saldoFinanciado: number
  cuotaMensual: number
  numeroCuotas: number
  totalCuotas: number
  primeraFecha: Date | null
  ultimaFecha: Date | null
  saldoAFirma: number
  cubreTodo: boolean
  cuotaSugerida: number | null
}

function PlanCuotasDetalle({
  numeroLote,
  plan,
  setCuotaTexto,
}: {
  numeroLote: number
  plan: PlanCuotasVista
  setCuotaTexto: (valor: string) => void
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-arena-suave p-3.5">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-carbono/55">
            <PiggyBank className="size-3.5 text-oro" aria-hidden="true" />
            Entrada ({ENTRADA_PORCENTAJE * 100}%)
          </p>
          <p className="mt-1 font-display text-xl font-bold text-verde sm:text-2xl">
            {formatoMoneda(plan.entrada)}
          </p>
          <p className="text-[10px] text-carbono/50">al separar tu lote</p>
        </div>
        <div className="rounded-2xl bg-arena-suave p-3.5">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-carbono/55">
            <CalendarClock className="size-3.5 text-oro" aria-hidden="true" />
            Número de cuotas
          </p>
          <p className="mt-1 font-display text-xl font-bold text-verde sm:text-2xl">
            {plan.numeroCuotas}
          </p>
          <p className="text-[10px] text-carbono/50">
            de {formatoMoneda(plan.cuotaMensual)} al mes
          </p>
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-arena/50 p-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-carbono/70">Primera cuota</span>
          <span className="text-right font-semibold text-verde">
            {plan.primeraFecha ? formatoFecha(plan.primeraFecha) : '—'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-carbono/70">Última cuota</span>
          <span className="text-right font-semibold text-verde">
            {plan.ultimaFecha ? formatoFecha(plan.ultimaFecha) : '—'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-arena/40 pt-2">
          <span className="text-carbono/70">Total en cuotas</span>
          <span className="font-display font-bold text-verde">
            {formatoMoneda(plan.totalCuotas)}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-verde p-4 text-blanco">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-arena">
          A la firma de la escritura definitiva
        </p>
        <p className="font-display text-3xl font-bold text-oro">
          {formatoMoneda(plan.saldoAFirma)}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-arena">
          Se paga a la entrega del proyecto, en {FECHA_ENTREGA_PROYECTO}.
        </p>
        {plan.cubreTodo && (
          <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-blanco/10 px-2.5 py-2 text-xs font-medium text-blanco">
            <Check className="mt-0.5 size-3.5 shrink-0 text-oro" aria-hidden="true" />
            Tu cuota cubre todo el saldo: no queda nada pendiente para la firma.
          </p>
        )}
      </div>

      {plan.saldoAFirma > 0 && plan.cuotaSugerida != null && (
        <div className="rounded-2xl border border-oro/60 bg-oro/10 p-3.5">
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-carbono/80">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-oro" aria-hidden="true" />
            <span>
              Con {formatoMoneda(plan.cuotaMensual)} al mes te quedan{' '}
              <strong className="text-verde">{formatoMoneda(plan.saldoAFirma)}</strong> de saldo
              para la firma. Para cubrir todo el saldo necesitas una cuota de al menos{' '}
              <strong className="text-verde">{formatoMoneda(plan.cuotaSugerida)}</strong>.
            </span>
          </p>
          <Button
            type="button"
            size="sm"
            variant="outlineOro"
            className="mt-2.5"
            onClick={() => setCuotaTexto(String(plan.cuotaSugerida))}
          >
            Usar {formatoMoneda(plan.cuotaSugerida)}
          </Button>
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-carbono/55">
        La primera cuota se paga el mes siguiente a tu compra, hasta {FECHA_LIMITE_CUOTAS}. Entrega
        del proyecto: {FECHA_ENTREGA_PROYECTO}.
      </p>

      <Button asChild variant="primario" className="w-full">
        <a
          href={urlWhatsapp(mensajeConPlan(numeroLote, 'cuotas', plan.cuotaMensual))}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon className="size-4" />
          Reservar en cuotas · Lote {numeroLote}
        </a>
      </Button>
    </>
  )
}
