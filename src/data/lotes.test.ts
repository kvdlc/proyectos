import { describe, expect, it } from 'vitest'
import {
  bloques,
  buscarLote,
  lotes,
  lotesDisponibles,
  lotesReservados,
  lotesVendidos,
  precioPorM2,
  totalLotes,
} from './lotes'

describe('lotes', () => {
  it('tiene 30 lotes y totalLotes derivado', () => {
    expect(lotes).toHaveLength(30)
    expect(totalLotes).toBe(30)
  })

  it('números únicos del 1 al 30', () => {
    const numeros = lotes.map((l) => l.numero).sort((a, b) => a - b)
    expect(numeros).toEqual(Array.from({ length: 30 }, (_, i) => i + 1))
  })

  it('bloques derivados del 1 al 3', () => {
    expect(bloques).toEqual([1, 2, 3])
    for (const lote of lotes) {
      expect([1, 2, 3]).toContain(lote.bloque)
    }
  })

  it('áreas y precios positivos', () => {
    for (const lote of lotes) {
      expect(lote.area).toBeGreaterThan(0)
      expect(lote.precioTotal).toBeGreaterThan(0)
    }
  })

  it('esquineros correctos', () => {
    const esquineros = lotes.filter((l) => l.esquinero).map((l) => l.numero)
    expect(esquineros).toEqual([1, 6, 7, 13, 19, 25])
  })

  it('estado: 3 y 15 reservados, 4/5/11/12/14/23 vendidos, 22 disponibles', () => {
    expect(buscarLote(3)?.estado).toBe('Reservado')
    expect(buscarLote(15)?.estado).toBe('Reservado')
    expect(buscarLote(4)?.estado).toBe('Vendido')
    expect(buscarLote(5)?.estado).toBe('Vendido')
    expect(buscarLote(11)?.estado).toBe('Vendido')
    expect(buscarLote(12)?.estado).toBe('Vendido')
    expect(buscarLote(14)?.estado).toBe('Vendido')
    expect(buscarLote(23)?.estado).toBe('Vendido')
    expect(lotesVendidos).toBe(6)
    expect(lotesReservados).toBe(2)
    expect(lotesDisponibles).toBe(22)
  })

  it('precioPorM2 coherente', () => {
    const lote = buscarLote(1)
    expect(lote).toBeDefined()
    expect(precioPorM2(lote!)).toBeCloseTo(47000 / 240.49, 2)
  })
})
