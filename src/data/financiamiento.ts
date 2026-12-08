import { buscarLote } from './lotes'

/**
 * Reglas de financiamiento OPCIONALES.
 *
 * Se usan solo en los módulos de lotes (Calculadora, PanelLote, ficha).
 * Ajusta estos valores por proyecto cuando actives el catálogo en `lotes.ts`.
 * Para Montebello el esquema comercial se confirma con el equipo (crédito
 * directo sin intereses, según el lote y la forma de pago).
 */
export const ENTRADA_PORCENTAJE = 0.5
export const DESCUENTO_CONTADO = 0.03
export const FECHA_ENTREGA_ESCRITURAS = 'la fecha pactada en el contrato'
export const FECHA_ENTREGA_ESCRITURAS_CORTA = 'según contrato'

export interface PlanFinanciamiento {
  loteNumero: number
  precioTotal: number
  entrada: number
  saldo: number
  precioContado: number
  ahorroContado: number
}

/**
 * Plan de pago: 50% de entrada y 50% contra entrega de escritura, sin
 * intereses, con un 3% de descuento por pago de contado.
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
