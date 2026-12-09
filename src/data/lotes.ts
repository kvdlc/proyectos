export type EstadoLote = 'Disponible' | 'Reservado' | 'Vendido'

export interface Lote {
  numero: number
  bloque: number
  esquinero: boolean
  area: number
  precioTotal: number
  estado: EstadoLote
}

/** Precio de venta por metro cuadrado en Montebello (USD). */
export const PRECIO_M2 = 130

/**
 * Catálogo de lotes de Montebello Ambato Club House.
 *
 * Fuente: cuadro de áreas y estados del plano oficial. El conjunto es un solo
 * bloque con 37 lotes; la numeración suelta de la esquina del plano es gráfica
 * y no corresponde a un lote comercial.
 *
 * PRECIO: `area × PRECIO_M2`. Para cambiar el precio de un lote, cambia solo
 * su área o `PRECIO_M2`; el total se deriva al construir el catálogo.
 *
 * Formato de cada fila: [número, área en m², estado].
 */
const DATOS: ReadonlyArray<readonly [numero: number, area: number, estado: EstadoLote]> = [
  [1, 306, 'Vendido'],
  [2, 312, 'Vendido'],
  [3, 300, 'Vendido'],
  [4, 300, 'Vendido'],
  [5, 300, 'Vendido'],
  [6, 300, 'Vendido'],
  [7, 300, 'Disponible'],
  [8, 334, 'Vendido'],
  [9, 300, 'Vendido'],
  [10, 320, 'Disponible'],
  [11, 300, 'Disponible'],
  [12, 300, 'Vendido'],
  [13, 300, 'Disponible'],
  [14, 300, 'Disponible'],
  [15, 301, 'Vendido'],
  [16, 307, 'Vendido'],
  [17, 300, 'Vendido'],
  [18, 300, 'Vendido'],
  [19, 300, 'Vendido'],
  [20, 300, 'Disponible'],
  [21, 300, 'Vendido'],
  [22, 340, 'Vendido'],
  [23, 310, 'Vendido'],
  [24, 383, 'Vendido'],
  [25, 300, 'Disponible'],
  [26, 300, 'Vendido'],
  [27, 300, 'Vendido'],
  [28, 300, 'Vendido'],
  [29, 300, 'Vendido'],
  [30, 300, 'Vendido'],
  [31, 329, 'Vendido'],
  [32, 300, 'Vendido'],
  [33, 301, 'Vendido'],
  [34, 300, 'Vendido'],
  [35, 301, 'Vendido'],
  [36, 301, 'Vendido'],
  [37, 301, 'Vendido'],
]

/** Lotes con esquina visible en el plano; se usa para el detalle comercial. */
const ESQUINEROS = new Set([1, 2, 7, 8, 16, 21, 22, 30, 37])

function bloqueDe(numero: number): number {
  if (numero <= 7) return 1
  if (numero <= 21) return 2
  return 3
}

export const lotes: Lote[] = DATOS.map(([numero, area, estado]) => ({
  numero,
  bloque: bloqueDe(numero),
  esquinero: ESQUINEROS.has(numero),
  area,
  precioTotal: area * PRECIO_M2,
  estado,
}))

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

export const precioMinimo = lotes.length ? Math.min(...lotes.map((lote) => lote.precioTotal)) : 0

export const precioMaximo = lotes.length ? Math.max(...lotes.map((lote) => lote.precioTotal)) : 0

export function precioPorM2(lote: Lote): number {
  return lote.area > 0 ? lote.precioTotal / lote.area : 0
}
