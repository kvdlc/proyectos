import { describe, expect, it } from 'vitest'
import { lotes, lotesDisponibles, PRECIO_M2, totalLotes } from './lotes'
import {
  FORMAS_LOTES,
  geometriaLote,
  ZONAS_VERDES,
} from '../components/sections/masterplan-montebello/geo'

describe('catálogo de lotes de Montebello', () => {
  it('tiene 37 lotes numerados del 1 al 37', () => {
    expect(totalLotes).toBe(37)
    expect(lotes.map((lote) => lote.numero)).toEqual(
      Array.from({ length: 37 }, (_, indice) => indice + 1),
    )
  })

  it('calcula el precio de cada lote a 120 USD por m²', () => {
    expect(PRECIO_M2).toBe(120)
    for (const lote of lotes) {
      expect(lote.precioTotal).toBe(lote.area * PRECIO_M2)
    }
  })

  it('publica 7 lotes disponibles', () => {
    expect(lotesDisponibles).toBe(7)
    expect(lotes.filter((lote) => lote.estado === 'Disponible').map((lote) => lote.numero)).toEqual(
      [7, 10, 11, 13, 14, 20, 25],
    )
  })

  it('no comercializa el lote 38: es área verde', () => {
    expect(lotes.some((lote) => lote.numero === 38)).toBe(false)
    expect(ZONAS_VERDES.some((zona) => zona.numero === 38)).toBe(true)
  })

  it('tiene un polígono para cada lote y tres áreas verdes', () => {
    expect(ZONAS_VERDES).toHaveLength(3)
    for (const lote of lotes) {
      expect(FORMAS_LOTES[lote.numero]?.length).toBeGreaterThanOrEqual(4)
      expect(geometriaLote(lote.numero)?.centro.x).toBeTypeOf('number')
      expect(geometriaLote(lote.numero)?.centro.y).toBeTypeOf('number')
    }
  })
})
