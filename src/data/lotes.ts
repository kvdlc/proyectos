export type EstadoLote = 'Disponible' | 'Reservado' | 'Vendido'

export interface Lote {
  numero: number
  bloque: number
  esquinero: boolean
  area: number
  precioTotal: number
  estado: EstadoLote
}

/**
 * Catálogo de lotes — OPCIONAL.
 *
 * La plantilla funciona sin masterplan, sin calculadora y sin tabla de lotes:
 * el hero, las características, la galería, la ubicación, el FAQ y el
 * formulario se alimentan del config del proyecto.
 *
 * Si un proyecto necesita el módulo de lotes, llena este array (o cárgalo
 * desde tu fuente de datos) manteniendo la forma de `Lote`. Al haber lotes,
 * las secciones Masterplan y Calculadora se muestran automáticamente.
 *
 * Montebello se publica, por ahora, sin catálogo de lotes en código: la
 * disponibilidad se confirma con el equipo comercial.
 */
export const lotes: Lote[] = []

export const bloques: number[] = [...new Set(lotes.map((lote) => lote.bloque))].sort(
  (a, b) => a - b,
)

export const totalLotes = lotes.length

export function lotesPorBloque(bloque: number): Lote[] {
  return lotes.filter((lote) => lote.bloque === bloque)
}

export function buscarLote(numero: number): Lote | undefined {
  return lotes.find((lote) => lote.numero === numero)
}

export const lotesDisponibles = lotes.filter((lote) => lote.estado === 'Disponible').length

export const lotesReservados = lotes.filter((lote) => lote.estado === 'Reservado').length

export const lotesVendidos = lotes.filter((lote) => lote.estado === 'Vendido').length

export const areaPromedio = lotes.length
  ? Math.round(lotes.reduce((acumulador, lote) => acumulador + lote.area, 0) / lotes.length)
  : 0

export const precioMinimo = lotes.length
  ? Math.min(...lotes.map((lote) => lote.precioTotal))
  : 0

export const precioMaximo = lotes.length
  ? Math.max(...lotes.map((lote) => lote.precioTotal))
  : 0

export function precioPorM2(lote: Lote): number {
  return lote.area > 0 ? lote.precioTotal / lote.area : 0
}
