import { buscarLote } from './lotes'

export const ENTRADA_PORCENTAJE = 0.5
export const DESCUENTO_CONTADO = 0.03
export const FECHA_ENTREGA_ESCRITURAS = 'Febrero de 2027'
export const FECHA_ENTREGA_ESCRITURAS_CORTA = 'Feb 2027'

export interface PlanFinanciamiento {
  loteNumero: number
  precioTotal: number
  entrada: number
  saldo: number
  precioContado: number
  ahorroContado: number
}

/**
 * Regla del proyecto: 50% de entrada al separar el lote y el 50% restante
 * pagadero a la firma de la escritura (entrega: Febrero de 2027). Sin intereses.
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
