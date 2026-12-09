import { describe, expect, it } from 'vitest'
import { INTERVALO_MINIMO, INTERVALO_POR_DEFECTO, intervaloFoto } from './carrusel'

describe('ritmo de los carruseles', () => {
  it('la primera foto del ciclo dura más que las siguientes', () => {
    expect(intervaloFoto(0, 2000, 4000)).toBe(4000)
    expect(intervaloFoto(1, 2000, 4000)).toBe(2000)
    expect(intervaloFoto(4, 2000, 4000)).toBe(2000)
  })

  it('sin intervaloPrimero todas las fotos duran lo mismo', () => {
    expect(intervaloFoto(0, 3500)).toBe(3500)
    expect(intervaloFoto(3, 3500)).toBe(3500)
  })

  it('nunca acepta intervalos por debajo del mínimo ni valores inválidos', () => {
    expect(intervaloFoto(0, 200, 100)).toBe(INTERVALO_POR_DEFECTO)
    expect(intervaloFoto(2, Number.NaN, 4000)).toBe(INTERVALO_POR_DEFECTO)
    expect(intervaloFoto(0, 2000, 100)).toBe(2000)
    expect(INTERVALO_MINIMO).toBeGreaterThanOrEqual(500)
  })
})
