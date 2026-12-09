import { describe, expect, it } from 'vitest'
import { hitos, hitosDestacados } from './timeline'

/**
 * Cronología curada: una selección de 8–10 hitos principales, desde 2025
 * hasta la entrega de noviembre de 2027. No reproduce los 23 hitos del sitio
 * viejo ni las fechas de 2023/2024.
 */
const MESES: Record<string, number> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
}

/** Convierte una fecha visible (con rangos) en un entero AAAMMDD para ordenar. */
function inicioDeHito(fecha: string): number {
  const texto = fecha.toLowerCase()
  const anio = Number(texto.match(/\d{4}/)?.[0])
  const nombreMes = Object.keys(MESES).find((mes) => texto.includes(mes))
  if (!Number.isFinite(anio) || !nombreMes) {
    throw new Error(`Fecha no reconocida: ${fecha}`)
  }
  const dia = Number(texto.match(/(\d{1,2})(?:\s*[–-]\s*\d{1,2})?\s+de\s+/)?.[1] ?? 1)
  return anio * 10_000 + MESES[nombreMes] * 100 + dia
}

const ETAPAS = ['Origen', 'Planificación', 'Desarrollo', 'Comercialización', 'Obras', 'Entrega']

describe('línea de tiempo curada de Montebello', () => {
  it('tiene entre 8 y 10 hitos con fecha, etapa, título y descripción', () => {
    expect(hitos.length).toBeGreaterThanOrEqual(8)
    expect(hitos.length).toBeLessThanOrEqual(10)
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

  it('está ordenada de forma cronológica ascendente', () => {
    const claves = hitos.map((hito) => inicioDeHito(hito.fecha))
    expect(claves).toEqual([...claves].sort((a, b) => a - b))
  })

  it('arranca en 2025 y no retrocede a 2023 ni a 2024', () => {
    const anios = hitos.map((hito) => Number(hito.fecha.match(/\d{4}/)?.[0]))
    expect(anios[0]).toBe(2025)
    expect(Math.min(...anios)).toBe(2025)
    expect(anios.every((anio) => anio >= 2025)).toBe(true)
    expect(hitos.some((hito) => /202[34]/.test(hito.fecha))).toBe(false)
  })

  it('cierra con la entrega del proyecto en noviembre de 2027', () => {
    const ultimo = hitos.at(-1)!
    expect(ultimo.fecha).toBe('Noviembre de 2027')
    expect(ultimo.etapa).toBe('Entrega')
    expect(ultimo.titulo).toMatch(/entrega/i)
    expect(hitos.slice(0, -1).some((hito) => /2027/.test(hito.fecha))).toBe(false)
  })

  it('cubre los hitos principales pedidos por el cliente', () => {
    const titulos = hitos
      .map((hito) => hito.titulo)
      .join(' | ')
      .toLowerCase()
    expect(titulos).toMatch(/negociación|compra/)
    expect(titulos).toMatch(/plano|anteproyecto|cabida/)
    expect(titulos).toMatch(/primera venta/)
    expect(titulos).toMatch(/apertura de vías|limpieza/)
    expect(titulos).toMatch(/web|marca/)
    expect(titulos).toMatch(/entrega/)
  })

  it('no conserva las proyecciones "Próximamente" del sitio anterior', () => {
    expect(hitos.some((hito) => hito.fecha.startsWith('Próximamente'))).toBe(false)
    expect(hitos.some((hito) => hito.proyeccion)).toBe(false)
  })

  it('marca tres hitos destacados para el resumen de la landing', () => {
    expect(hitosDestacados).toHaveLength(3)
    expect(hitosDestacados.map((hito) => hito.id)).toEqual([
      'negociacion-compra-terreno',
      'primera-venta',
      'entrega-proyecto',
    ])
  })

  it('no arrastra referencias de otros proyectos', () => {
    const texto = JSON.stringify(hitos).toLowerCase()
    expect(texto).not.toContain('pujilí')
    expect(texto).not.toContain('montana')
    expect(texto).not.toContain('ventura')
  })
})
