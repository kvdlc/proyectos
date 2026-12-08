import { buscarLote } from './lotes'

/**
 * Reglas de financiamiento OPCIONALES.
 *
 * Se usan solo en los módulos de lotes (Calculadora, PanelLote, ficha).
 * Para Montebello: entrada del 50%, saldo en cuotas flexibles según la
 * capacidad de pago hasta octubre de 2027 y remanente a la firma de la
 * escritura definitiva. Crédito directo, sin intereses.
 */
export const ENTRADA_PORCENTAJE = 0.5
export const DESCUENTO_CONTADO = 0.03
/** Último mes para pagar las cuotas del saldo. */
export const FECHA_LIMITE_CUOTAS = 'octubre de 2027'
/** Entrega de obras del proyecto. */
export const FECHA_ENTREGA_PROYECTO = 'noviembre de 2027'
/** Momento en que se cancela el remanente del saldo. */
export const FECHA_ENTREGA_ESCRITURAS = 'la firma de la escritura definitiva'
export const FECHA_ENTREGA_ESCRITURAS_CORTA = 'a la firma'

export interface PlanFinanciamiento {
  loteNumero: number
  precioTotal: number
  entrada: number
  /** Saldo después de la entrada: cuotas flexibles hasta octubre 2027 + remanente a la firma. */
  saldo: number
  precioContado: number
  ahorroContado: number
}

/**
 * Plan de pago: 50% de entrada y el saldo en cuotas flexibles hasta octubre de
 * 2027, con el remanente a la firma de la escritura definitiva. Sin intereses,
 * con un 3% de descuento por pago de contado.
 */
export function calcularPlan(loteNumero: number): PlanFinanciamiento | undefined {
  const lote = buscarLote(loteNumero)
  if (!lote) return undefined

  const precioTotal = lote.precioTotal
  const entrada = precioTotal * ENTRADA_PORCENTAJE
  const saldo = precioTotal - entrada
  const precioContado = precioTotal * (1 - DESCUENTO_CONTADO)
  const ahorroContado = precioTotal - precioContado

  return {
    loteNumero,
    precioTotal,
    entrada,
    saldo,
    precioContado,
    ahorroContado,
  }
}
