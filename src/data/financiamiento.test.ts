import { describe, expect, it } from 'vitest'
import { buscarLote } from './lotes'
import {
  calcularPlanContado,
  calcularPlanCuotas,
  CUOTA_MINIMA,
  DESCUENTO_CONTADO,
  ENTRADA_PORCENTAJE,
  numeroCuotasHastaLimite,
  normalizarDiaPago,
  validarCuotaMensual,
} from './financiamiento'

/** Lote 7: 300 m² × $120 = $36.000 → entrada $18.000, saldo $18.000. */
const LOTE = 7
const PRECIO = buscarLote(LOTE)!.precioTotal

/** Fecha de compra fija para que los tests no dependan del día en que se ejecutan. */
const COMPRA = new Date(2026, 11, 9, 12) // 9 de diciembre de 2026

describe('precio del lote', () => {
  it('se deriva del área a $120/m²', () => {
    expect(PRECIO).toBe(36_000)
    expect(buscarLote(10)!.precioTotal).toBe(38_400)
  })
})

describe('contado: 3% de descuento', () => {
  it('aplica exactamente el 3% sobre el precio del lote', () => {
    const plan = calcularPlanContado(LOTE)!
    expect(DESCUENTO_CONTADO).toBe(0.03)
    expect(plan.precioTotal).toBe(PRECIO)
    expect(plan.descuento).toBe(1_080)
    expect(plan.precioFinal).toBe(34_920)
    expect(plan.precioFinal).toBe(PRECIO * 0.97)
  })

  it('devuelve undefined para un lote inexistente', () => {
    expect(calcularPlanContado(38)).toBeUndefined()
  })
})

describe('cuota mínima de $500', () => {
  it('acepta $500 y valores mayores', () => {
    expect(CUOTA_MINIMA).toBe(500)
    expect(validarCuotaMensual(500)).toBeNull()
    expect(validarCuotaMensual(1_500)).toBeNull()
  })

  it('rechaza menos de $500 con un mensaje claro', () => {
    const error = validarCuotaMensual(499)
    expect(error).toContain('500')
    expect(error).toMatch(/mínima/i)
    expect(validarCuotaMensual(0)).not.toBeNull()
    expect(validarCuotaMensual(-100)).not.toBeNull()
  })

  it('rechaza valores no numéricos', () => {
    expect(validarCuotaMensual(Number.NaN)).not.toBeNull()
  })

  it('no calcula el plan con una cuota menor al mínimo', () => {
    expect(
      calcularPlanCuotas({ loteNumero: LOTE, cuotaMensual: 499, fechaCompra: COMPRA }),
    ).toBeUndefined()
  })
})

describe('número de cuotas hasta octubre de 2027', () => {
  it('cuenta desde el mes siguiente a la compra hasta octubre de 2027 inclusive', () => {
    // Compra 9-dic-2026 → primera cuota enero 2027 → ene…oct 2027 = 10 cuotas.
    expect(numeroCuotasHastaLimite(COMPRA)).toBe(10)
    // Compra 15-ene-2026 → primera cuota feb-2026 → feb-2026…oct-2027 = 21 cuotas.
    expect(numeroCuotasHastaLimite(new Date(2026, 0, 15, 12))).toBe(21)
    // Compra 10-sep-2027 → primera cuota oct-2027 → 1 cuota.
    expect(numeroCuotasHastaLimite(new Date(2027, 8, 10, 12))).toBe(1)
    // Compra después de octubre de 2027 → sin cuotas.
    expect(numeroCuotasHastaLimite(new Date(2027, 10, 1, 12))).toBe(0)
  })

  it('la primera cuota cae en el mes siguiente y la última en octubre de 2027', () => {
    const plan = calcularPlanCuotas({
      loteNumero: LOTE,
      cuotaMensual: 1_000,
      diaPago: 15,
      fechaCompra: COMPRA,
    })!

    expect(plan.numeroCuotas).toBe(10)
    expect(plan.primeraFecha).toEqual(new Date(2027, 0, 15, 12))
    expect(plan.ultimaFecha).toEqual(new Date(2027, 9, 15, 12))
    expect(plan.primeraFecha!.getMonth()).toBe(0) // enero
    expect(plan.ultimaFecha!.getMonth()).toBe(9) // octubre
    expect(plan.ultimaFecha!.getFullYear()).toBe(2027)
  })

  it('respeta el día de pago elegido en todas las cuotas (1–28)', () => {
    const plan = calcularPlanCuotas({
      loteNumero: LOTE,
      cuotaMensual: 1_000,
      diaPago: 28,
      fechaCompra: COMPRA,
    })!

    expect(plan.diaPago).toBe(28)
    expect(plan.primeraFecha!.getDate()).toBe(28)
    expect(plan.ultimaFecha!.getDate()).toBe(28)

    expect(normalizarDiaPago(0)).toBe(1)
    expect(normalizarDiaPago(31)).toBe(28)
    expect(normalizarDiaPago(28)).toBe(28)
  })
})

describe('entrada del 50% y saldo a la firma de la escritura', () => {
  it('la entrada es el 50% del precio', () => {
    const plan = calcularPlanCuotas({ loteNumero: LOTE, cuotaMensual: 1_000, fechaCompra: COMPRA })!
    expect(ENTRADA_PORCENTAJE).toBe(0.5)
    expect(plan.entrada).toBe(18_000)
    expect(plan.saldoFinanciado).toBe(18_000)
  })

  it('saldo a la firma = precio − entrada − (cuota × número de cuotas)', () => {
    const plan = calcularPlanCuotas({ loteNumero: LOTE, cuotaMensual: 1_000, fechaCompra: COMPRA })!
    expect(plan.numeroCuotas).toBe(10)
    expect(plan.totalCuotas).toBe(10_000)
    expect(plan.saldoAFirma).toBe(PRECIO - 18_000 - 10_000)
    expect(plan.saldoAFirma).toBe(8_000)
    expect(plan.cubreTodo).toBe(false)
  })

  it('muestra saldo 0 cuando la cuota cubre todo el saldo', () => {
    const justo = calcularPlanCuotas({
      loteNumero: LOTE,
      cuotaMensual: 1_800,
      fechaCompra: COMPRA,
    })!
    expect(justo.totalCuotas).toBe(18_000)
    expect(justo.saldoAFirma).toBe(0)
    expect(justo.cubreTodo).toBe(true)
    expect(justo.cuotaSugerida).toBeNull()

    const deMas = calcularPlanCuotas({
      loteNumero: LOTE,
      cuotaMensual: 2_500,
      fechaCompra: COMPRA,
    })!
    // Nunca muestra un saldo negativo.
    expect(deMas.saldoAFirma).toBe(0)
    expect(deMas.cubreTodo).toBe(true)
  })

  it('sugiere la cuota mínima calculada para llegar a 0', () => {
    const plan = calcularPlanCuotas({ loteNumero: LOTE, cuotaMensual: 500, fechaCompra: COMPRA })!
    expect(plan.cuotaSugerida).toBe(1_800)
    expect(plan.cuotaSugerida! * plan.numeroCuotas).toBeGreaterThanOrEqual(plan.saldoFinanciado)

    // 18.000 / 21 = 857,14 → se redondea hacia arriba: 858.
    const largo = calcularPlanCuotas({
      loteNumero: LOTE,
      cuotaMensual: 500,
      fechaCompra: new Date(2026, 0, 15, 12),
    })!
    expect(largo.numeroCuotas).toBe(21)
    expect(largo.cuotaSugerida).toBe(858)
    expect(largo.cuotaSugerida! * largo.numeroCuotas).toBeGreaterThanOrEqual(
      largo.saldoFinanciado,
    )
  })

  it('marca el plazo vencido si se compra después de octubre de 2027', () => {
    const plan = calcularPlanCuotas({
      loteNumero: LOTE,
      cuotaMensual: 1_000,
      fechaCompra: new Date(2027, 10, 15, 12),
    })!
    expect(plan.plazoVencido).toBe(true)
    expect(plan.numeroCuotas).toBe(0)
    expect(plan.saldoAFirma).toBe(18_000)
    expect(plan.cuotaSugerida).toBeNull()
  })
})
