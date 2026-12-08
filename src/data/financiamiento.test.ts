import { describe, expect, it } from 'vitest'
import {
  calcularPlan,
  DESCUENTO_CONTADO,
  ENTRADA_PORCENTAJE,
} from './financiamiento'

describe('financiamiento', () => {
  it('50% de entrada y 50% a la firma', () => {
    const plan = calcularPlan(14)
    expect(plan).toBeDefined()
    expect(plan!.precioTotal).toBe(20000)
    expect(plan!.entrada).toBeCloseTo(20000 * ENTRADA_PORCENTAJE, 2)
    expect(plan!.saldo).toBeCloseTo(20000 * (1 - ENTRADA_PORCENTAJE), 2)
    expect(plan!.entrada + plan!.saldo).toBeCloseTo(20000, 2)
  })

  it('contado con descuento del 3%', () => {
    const plan = calcularPlan(14)!
    expect(plan.precioContado).toBeCloseTo(20000 * (1 - DESCUENTO_CONTADO), 2)
    expect(plan.ahorroContado).toBeCloseTo(20000 * DESCUENTO_CONTADO, 2)
  })

  it('lote inexistente devuelve undefined', () => {
    expect(calcularPlan(99)).toBeUndefined()
  })
})
