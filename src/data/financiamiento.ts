import { buscarLote } from './lotes'

/**
 * Reglas comerciales de Montebello.
 *
 * Se usan en la Calculadora y en la ficha descargable del lote. Para cambiar
 * las condiciones de venta, edita SOLO las constantes de este archivo:
 *
 * - `PRECIO_M2` vive en `./lotes` (precio = área × PRECIO_M2).
 * - `DESCUENTO_CONTADO` = 3% de descuento por pago de contado.
 * - `ENTRADA_PORCENTAJE` = 50% de entrada en el plan de cuotas.
 * - `CUOTA_MINIMA` = cuota mensual mínima aceptada. Por defecto la calculadora
 *   NO usa el mínimo: arranca con la **cuota de equilibrio**, la que deja el
 *   saldo a la firma de la escritura en $0.
 * - `DIA_PAGO_MIN` / `DIA_PAGO_MAX` = días de pago elegibles (1–28).
 * - `ULTIMO_ANIO_CUOTA` / `ULTIMO_MES_CUOTA` = último mes con cuotas.
 *
 * El saldo que no cubren las cuotas se paga a la firma de la escritura
 * definitiva (entrega del proyecto: noviembre de 2027).
 */

/** Porcentaje del precio que se paga como entrada en el plan de cuotas. */
export const ENTRADA_PORCENTAJE = 0.5
/** Descuento por pago de contado. */
export const DESCUENTO_CONTADO = 0.03
/** Cuota mensual mínima aceptada en el plan de cuotas. */
export const CUOTA_MINIMA = 500
/** Día de pago más temprano que se puede elegir. */
export const DIA_PAGO_MIN = 1
/** Día de pago más tardío que se puede elegir (para que exista en todos los meses). */
export const DIA_PAGO_MAX = 28
/** Último mes para pagar las cuotas del saldo. */
export const FECHA_LIMITE_CUOTAS = 'octubre de 2027'
/** Entrega de obras del proyecto. */
export const FECHA_ENTREGA_PROYECTO = 'noviembre de 2027'
/** Momento en que se cancela el remanente del saldo. */
export const FECHA_ENTREGA_ESCRITURAS = 'la firma de la escritura definitiva'
export const FECHA_ENTREGA_ESCRITURAS_CORTA = 'a la firma'

/** Último año con cuotas (octubre de 2027). */
export const ULTIMO_ANIO_CUOTA = 2027
/** Último mes con cuotas, 1 = enero … 12 = diciembre. */
export const ULTIMO_MES_CUOTA = 10

/** Modalidades de pago de la calculadora. */
export type Modalidad = 'contado' | 'cuotas'

export interface PlanContado {
  loteNumero: number
  precioTotal: number
  /** Descuento del 3% en dólares. */
  descuento: number
  /** Precio final con el descuento aplicado. */
  precioFinal: number
}

export interface PlanCuotas {
  loteNumero: number
  /** Precio del lote: área × $130/m². */
  precioTotal: number
  /** Entrada: 50% del precio. */
  entrada: number
  /** Saldo que se financia con las cuotas: precio − entrada. */
  saldoFinanciado: number
  cuotaMensual: number
  /** Cuotas desde el mes siguiente a la compra hasta octubre de 2027. */
  numeroCuotas: number
  /** Suma de todas las cuotas. */
  totalCuotas: number
  primeraFecha: Date | null
  ultimaFecha: Date | null
  /** Saldo a pagar a la firma de la escritura (0 si las cuotas lo cubren todo). */
  saldoAFirma: number
  /** `true` cuando las cuotas cubren todo el saldo y no queda nada para la firma. */
  cubreTodo: boolean
  /** Cuota mínima (redondeada hacia arriba) para dejar el saldo en 0. */
  cuotaSugerida: number | null
  /** `true` si ya no quedan meses de cuotas (compra después de octubre de 2027). */
  plazoVencido: boolean
  fechaCompra: Date
  diaPago: number
}

/** Normaliza el día de pago al rango permitido (1–28). */
export function normalizarDiaPago(dia: number): number {
  if (!Number.isFinite(dia)) return DIA_PAGO_MIN
  return Math.min(DIA_PAGO_MAX, Math.max(DIA_PAGO_MIN, Math.trunc(dia)))
}

/**
 * Valida la cuota mensual elegida por el usuario.
 * Devuelve el mensaje de error o `null` si es válida.
 */
export function validarCuotaMensual(cuota: number): string | null {
  if (!Number.isFinite(cuota)) {
    return 'Ingresa un valor de cuota válido.'
  }
  if (cuota < CUOTA_MINIMA) {
    return `La cuota mínima es $${CUOTA_MINIMA}. Ajusta el valor para continuar.`
  }
  return null
}

/** Fecha de una cuota, fijada al día de pago elegido (mediodía, sin problemas de zona). */
function fechaDeCuota(anio: number, mes: number, diaPago: number): Date {
  return new Date(anio, mes - 1, normalizarDiaPago(diaPago), 12, 0, 0, 0)
}

/**
 * Número de cuotas mensuales: desde el mes siguiente a la compra hasta octubre
 * de 2027, ambos incluidos. Si la compra es posterior, devuelve 0.
 */
export function numeroCuotasHastaLimite(fechaCompra: Date = new Date()): number {
  const indiceCompra = fechaCompra.getFullYear() * 12 + fechaCompra.getMonth()
  const indicePrimera = indiceCompra + 1
  const indiceLimite = ULTIMO_ANIO_CUOTA * 12 + (ULTIMO_MES_CUOTA - 1)
  return Math.max(0, indiceLimite - indicePrimera + 1)
}

/**
 * Cuota de equilibrio: la cuota mensual entera que hace que el saldo a la
 * firma de la escritura quede exactamente en 0.
 *
 * Fórmula:
 *
 *     cuotaEquilibrio = max(CUOTA_MINIMA, ceil(saldoFinanciado / numeroCuotas))
 *
 * donde `saldoFinanciado = precio × (1 − ENTRADA_PORCENTAJE)` y `numeroCuotas`
 * son los meses desde el mes siguiente a la compra hasta octubre de 2027.
 * Es la cuota que la calculadora muestra por defecto (no la mínima) y se
 * recalcula al cambiar de lote.
 *
 * Devuelve `null` si el lote no existe o si el plazo de cuotas ya venció.
 */
export function calcularCuotaEquilibrio(
  loteNumero: number,
  fechaCompra: Date = new Date(),
): number | null {
  const lote = buscarLote(loteNumero)
  if (!lote) return null

  const numeroCuotas = numeroCuotasHastaLimite(fechaCompra)
  if (numeroCuotas === 0) return null

  const saldoFinanciado = lote.precioTotal * (1 - ENTRADA_PORCENTAJE)
  return Math.max(CUOTA_MINIMA, Math.ceil(saldoFinanciado / numeroCuotas))
}

/** Precio de contado: 3% de descuento sobre el precio del lote. */
export function calcularPlanContado(loteNumero: number): PlanContado | undefined {
  const lote = buscarLote(loteNumero)
  if (!lote) return undefined

  const descuento = lote.precioTotal * DESCUENTO_CONTADO
  return {
    loteNumero,
    precioTotal: lote.precioTotal,
    descuento,
    precioFinal: lote.precioTotal - descuento,
  }
}

export interface OpcionesPlanCuotas {
  loteNumero: number
  cuotaMensual: number
  diaPago?: number
  /** Fecha de compra; por defecto, hoy. Inyectable para pruebas. */
  fechaCompra?: Date
}

/**
 * Plan de cuotas.
 *
 * - Entrada = 50% del precio.
 * - Primera cuota = mes siguiente a la compra; última = octubre de 2027.
 * - Saldo a la firma = precio − entrada − (cuota × número de cuotas), nunca menor a 0.
 */
export function calcularPlanCuotas({
  loteNumero,
  cuotaMensual,
  diaPago = DIA_PAGO_MIN,
  fechaCompra = new Date(),
}: OpcionesPlanCuotas): PlanCuotas | undefined {
  const lote = buscarLote(loteNumero)
  if (!lote) return undefined
  if (validarCuotaMensual(cuotaMensual) !== null) return undefined

  const dia = normalizarDiaPago(diaPago)
  const precioTotal = lote.precioTotal
  const entrada = precioTotal * ENTRADA_PORCENTAJE
  const saldoFinanciado = precioTotal - entrada
  const numeroCuotas = numeroCuotasHastaLimite(fechaCompra)

  if (numeroCuotas === 0) {
    return {
      loteNumero,
      precioTotal,
      entrada,
      saldoFinanciado,
      cuotaMensual,
      numeroCuotas: 0,
      totalCuotas: 0,
      primeraFecha: null,
      ultimaFecha: null,
      saldoAFirma: saldoFinanciado,
      cubreTodo: false,
      cuotaSugerida: null,
      plazoVencido: true,
      fechaCompra,
      diaPago: dia,
    }
  }

  const indicePrimera = fechaCompra.getFullYear() * 12 + fechaCompra.getMonth() + 1
  const anioPrimera = Math.floor(indicePrimera / 12)
  const mesPrimera = (indicePrimera % 12) + 1

  const primeraFecha = fechaDeCuota(anioPrimera, mesPrimera, dia)
  const ultimaFecha = fechaDeCuota(ULTIMO_ANIO_CUOTA, ULTIMO_MES_CUOTA, dia)

  const totalCuotas = cuotaMensual * numeroCuotas
  const saldoPendiente = saldoFinanciado - totalCuotas
  const cubreTodo = saldoPendiente <= 0
  const saldoAFirma = Math.max(0, saldoPendiente)
  const cuotaSugerida = cubreTodo
    ? null
    : Math.max(CUOTA_MINIMA, Math.ceil(saldoFinanciado / numeroCuotas))

  return {
    loteNumero,
    precioTotal,
    entrada,
    saldoFinanciado,
    cuotaMensual,
    numeroCuotas,
    totalCuotas,
    primeraFecha,
    ultimaFecha,
    saldoAFirma,
    cubreTodo,
    cuotaSugerida,
    plazoVencido: false,
    fechaCompra,
    diaPago: dia,
  }
}
