import { describe, expect, it } from 'vitest'
import { hitos, hitosDestacados } from './timeline'

/**
 * Orden literal de las fechas en `montebello.ec/timeline` (sitio anterior).
 * No está ordenado por año: primero el bloque de 2025, luego el de 2023 y al
 * final las proyecciones de 2024. Se conserva tal cual.
 */
const FECHAS_ORIGEN = [
  '15 de Diciembre del 2025',
  '20 de Diciembre del 2025',
  '14 de Enero del 2025',
  '29 de Enero del 2025',
  '30 de Enero del 2025',
  '01 de Febrero del 2025',
  '02 de Febrero del 2025',
  '04 de Febrero del 2025',
  '04 de Febrero del 2025',
  '06 de Febrero del 2025',
  '06 de Abril del 2023',
  '04 de Abril del 2023',
  '11 de Abril del 2023',
  '12 de Abril del 2023',
  '13 de Abril del 2023',
  '20 de Abril del 2023',
  '04 de Julio del 2023',
  '04 de Octubre del 2023',
  'Próximamente en Enero 2024',
  'Próximamente en Marzo 2024',
  'Próximamente en Mayo 2024',
  'Próximamente en Junio 2024',
  'Próximamente en Septiembre 2024',
]

const ETAPAS = ['Origen', 'Planificación', 'Desarrollo', 'Comercialización', 'Obras', 'Entrega']

describe('línea de tiempo de Montebello', () => {
  it('tiene hitos con fecha, etapa, título y descripción', () => {
    expect(hitos.length).toBe(FECHAS_ORIGEN.length)
    for (const hito of hitos) {
      expect(hito.id.trim()).not.toBe('')
      expect(hito.fecha.trim()).not.toBe('')
      expect(hito.titulo.trim().length).toBeGreaterThan(5)
      expect(hito.descripcion.trim().length).toBeGreaterThan(20)
      expect(ETAPAS).toContain(hito.etapa)
    }
  })

  it('no repite identificadores', () => {
    expect(new Set(hitos.map((hito) => hito.id)).size).toBe(hitos.length)
  })

  it('conserva las fechas y el orden literal del sitio anterior', () => {
    expect(hitos.map((hito) => hito.fecha)).toEqual(FECHAS_ORIGEN)
  })

  it('no está ordenada por año (el sitio viejo publica 2025 antes que 2023)', () => {
    const anios = hitos.map((hito) => Number(hito.fecha.match(/\d{4}/)?.[0]))
    expect(anios.every((anio) => Number.isFinite(anio))).toBe(true)
    // Hay un salto de 2025 a 2023: si alguien la vuelve a ordenar, falla.
    expect(anios[0]).toBe(2025)
    expect(anios).toContain(2023)
    expect(anios.indexOf(2025)).toBeLessThan(anios.indexOf(2023))
    expect([...anios].sort((a, b) => a - b)).not.toEqual(anios)
  })

  it('cierra con la última proyección publicada en 2024, sin inventar 2027', () => {
    const ultimo = hitos.at(-1)
    expect(ultimo?.fecha).toBe('Próximamente en Septiembre 2024')
    expect(hitos.some((hito) => hito.fecha.includes('2027'))).toBe(false)
  })

  it('mantiene las cinco proyecciones "Próximamente en … 2024"', () => {
    const proyecciones = hitos.filter((hito) => hito.proyeccion)
    expect(proyecciones).toHaveLength(5)
    expect(proyecciones.every((hito) => hito.fecha.startsWith('Próximamente en'))).toBe(true)
  })

  it('marca tres hitos destacados para el resumen de la landing', () => {
    expect(hitosDestacados).toHaveLength(3)
    expect(hitosDestacados.map((hito) => hito.id)).toEqual([
      'primera-venta',
      'apertura-vias',
      'escritura-propiedad',
    ])
  })

  it('no arrastra referencias del proyecto anterior', () => {
    const texto = JSON.stringify(hitos).toLowerCase()
    expect(texto).not.toContain('pujilí')
    expect(texto).not.toContain('montana')
    expect(texto).not.toContain('ventura')
  })
})
