import { describe, expect, it } from 'vitest'
import { hitos } from './timeline'

describe('línea de tiempo de Montebello', () => {
  it('tiene hitos con fecha, etapa, título y descripción', () => {
    expect(hitos.length).toBeGreaterThanOrEqual(10)
    for (const hito of hitos) {
      expect(hito.id.trim()).not.toBe('')
      expect(hito.fecha.trim()).not.toBe('')
      expect(hito.etapa.trim()).not.toBe('')
      expect(hito.titulo.trim().length).toBeGreaterThan(5)
      expect(hito.descripcion.trim().length).toBeGreaterThan(20)
    }
  })

  it('no repite identificadores', () => {
    expect(new Set(hitos.map((hito) => hito.id)).size).toBe(hitos.length)
  })

  it('está ordenada por año', () => {
    const anios = hitos.map((hito) => Number(hito.fecha.match(/\d{4}/)?.[0]))
    expect(anios.every((anio) => Number.isFinite(anio))).toBe(true)
    expect([...anios].sort((a, b) => a - b)).toEqual(anios)
  })

  it('cierra con la entrega del proyecto en noviembre de 2027', () => {
    const ultimo = hitos.at(-1)
    expect(ultimo?.titulo).toBe('Entrega del proyecto')
    expect(ultimo?.fecha.toLowerCase()).toContain('noviembre')
    expect(ultimo?.fecha).toContain('2027')
    expect(ultimo?.destacado).toBe(true)
  })

  it('no arrastra referencias del proyecto anterior', () => {
    const texto = JSON.stringify(hitos).toLowerCase()
    expect(texto).not.toContain('pujilí')
    expect(texto).not.toContain('montana')
    expect(texto).not.toContain('ventura')
  })
})
