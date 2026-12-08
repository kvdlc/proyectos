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
 * Única fuente de verdad de los 30 lotes de Almería Residencial.
 * Datos transcritos del Excel del proyecto.
 * Para actualizar disponibilidad, cambia `estado` aquí.
 */
export const lotes: Lote[] = [
  { numero: 1, bloque: 1, esquinero: true, area: 240.49, precioTotal: 47000, estado: 'Disponible' },
  { numero: 2, bloque: 1, esquinero: false, area: 221.18, precioTotal: 40000, estado: 'Disponible' },
  { numero: 3, bloque: 1, esquinero: false, area: 249.81, precioTotal: 45000, estado: 'Reservado' },
  { numero: 4, bloque: 1, esquinero: false, area: 233.63, precioTotal: 42000, estado: 'Vendido' },
  { numero: 5, bloque: 1, esquinero: false, area: 257.58, precioTotal: 46000, estado: 'Vendido' },
  { numero: 6, bloque: 1, esquinero: true, area: 298.63, precioTotal: 52000, estado: 'Disponible' },
  { numero: 7, bloque: 1, esquinero: true, area: 256.36, precioTotal: 32000, estado: 'Disponible' },
  { numero: 8, bloque: 1, esquinero: false, area: 216.46, precioTotal: 25000, estado: 'Disponible' },
  { numero: 9, bloque: 1, esquinero: false, area: 216.48, precioTotal: 24000, estado: 'Disponible' },
  { numero: 10, bloque: 1, esquinero: false, area: 258.14, precioTotal: 26000, estado: 'Disponible' },
  { numero: 11, bloque: 1, esquinero: false, area: 258.12, precioTotal: 26000, estado: 'Vendido' },
  { numero: 12, bloque: 1, esquinero: false, area: 263.55, precioTotal: 27000, estado: 'Vendido' },
  { numero: 13, bloque: 2, esquinero: true, area: 256.11, precioTotal: 28000, estado: 'Disponible' },
  { numero: 14, bloque: 2, esquinero: false, area: 203.97, precioTotal: 20000, estado: 'Vendido' },
  { numero: 15, bloque: 2, esquinero: false, area: 203.97, precioTotal: 20000, estado: 'Reservado' },
  { numero: 16, bloque: 2, esquinero: false, area: 204, precioTotal: 20000, estado: 'Disponible' },
  { numero: 17, bloque: 2, esquinero: false, area: 204, precioTotal: 20000, estado: 'Disponible' },
  { numero: 18, bloque: 2, esquinero: false, area: 209.64, precioTotal: 20000, estado: 'Disponible' },
  { numero: 19, bloque: 2, esquinero: true, area: 244.92, precioTotal: 27000, estado: 'Disponible' },
  { numero: 20, bloque: 2, esquinero: false, area: 204, precioTotal: 20000, estado: 'Disponible' },
  { numero: 21, bloque: 2, esquinero: false, area: 204.04, precioTotal: 20000, estado: 'Disponible' },
  { numero: 22, bloque: 2, esquinero: false, area: 204.04, precioTotal: 20000, estado: 'Disponible' },
  { numero: 23, bloque: 2, esquinero: false, area: 204.07, precioTotal: 20000, estado: 'Vendido' },
  { numero: 24, bloque: 2, esquinero: false, area: 207.35, precioTotal: 20000, estado: 'Disponible' },
  { numero: 25, bloque: 3, esquinero: true, area: 256.71, precioTotal: 26000, estado: 'Disponible' },
  { numero: 26, bloque: 3, esquinero: false, area: 240.42, precioTotal: 20000, estado: 'Disponible' },
  { numero: 27, bloque: 3, esquinero: false, area: 252.45, precioTotal: 21000, estado: 'Disponible' },
  { numero: 28, bloque: 3, esquinero: false, area: 275.34, precioTotal: 22000, estado: 'Disponible' },
  { numero: 29, bloque: 3, esquinero: false, area: 303.17, precioTotal: 29000, estado: 'Disponible' },
  { numero: 30, bloque: 3, esquinero: false, area: 332.59, precioTotal: 27000, estado: 'Disponible' },
]

export const bloques = [...new Set(lotes.map((lote) => lote.bloque))].sort((a, b) => a - b)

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

export const areaPromedio = Math.round(
  lotes.reduce((acumulador, lote) => acumulador + lote.area, 0) / lotes.length,
)

export const precioMinimo = Math.min(...lotes.map((lote) => lote.precioTotal))

export function precioPorM2(lote: Lote): number {
  return lote.precioTotal / lote.area
}
