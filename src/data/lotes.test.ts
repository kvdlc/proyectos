import { describe, expect, it } from 'vitest'
import { lotes, lotesDisponibles, PRECIO_M2, totalLotes } from './lotes'
import {
  FORMAS_LOTES,
  geometriaLote,
  PLANO,
  type Punto,
} from '../components/sections/masterplan-montebello/geo'

/** Punto dentro de polígono (ray casting), para validar centroides. */
function contiene(poligono: Punto[], punto: Punto): boolean {
  let dentro = false
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const a = poligono[i]
    const b = poligono[j]
    const cruza =
      a.y > punto.y !== b.y > punto.y &&
      punto.x < ((b.x - a.x) * (punto.y - a.y)) / (b.y - a.y) + a.x
    if (cruza) dentro = !dentro
  }
  return dentro
}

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

  it('no existe el lote 38: el "38" del plano es una etiqueta, no un lote', () => {
    expect(lotes.some((lote) => lote.numero === 38)).toBe(false)
    expect(FORMAS_LOTES[38]).toBeUndefined()
    expect(geometriaLote(38)).toBeUndefined()
    expect(Object.keys(FORMAS_LOTES)).toHaveLength(37)
  })

  it('tiene un polígono calcado dentro de la imagen para cada lote', () => {
    expect(PLANO.ancho).toBe(1600)
    expect(PLANO.alto).toBe(1108)

    for (const lote of lotes) {
      const geometria = geometriaLote(lote.numero)
      expect(geometria, `lote ${lote.numero}`).toBeDefined()
      expect(geometria!.puntos.length).toBeGreaterThanOrEqual(4)

      for (const punto of geometria!.puntos) {
        expect(punto.x).toBeGreaterThanOrEqual(0)
        expect(punto.x).toBeLessThanOrEqual(PLANO.ancho)
        expect(punto.y).toBeGreaterThanOrEqual(0)
        expect(punto.y).toBeLessThanOrEqual(PLANO.alto)
      }

      expect(contiene(geometria!.puntos, geometria!.centro), `centro lote ${lote.numero}`).toBe(
        true,
      )
    }
  })

  it('no superpone lotes: cada centro cae en un solo polígono', () => {
    for (const lote of lotes) {
      const centro = geometriaLote(lote.numero)!.centro
      const contenedores = lotes.filter((otro) =>
        contiene(FORMAS_LOTES[otro.numero], centro),
      )
      expect(contenedores.map((otro) => otro.numero)).toEqual([lote.numero])
    }
  })
})
