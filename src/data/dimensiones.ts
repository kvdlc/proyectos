import { buscarLote } from './lotes'

/**
 * Frente (ancho frontal) real de cada lote según el plano oficial.
 * El fondo se calcula a partir del área para que frente × fondo coincida
 * exactamente con el área publicada del lote.
 */
const FRENTE: Record<number, number> = {
  1: 20.04,
  2: 22.9,
  3: 21.46,
  4: 23.89,
  5: 26.13,
  6: 26.13,
  7: 19.02,
  8: 21.02,
  9: 20.02,
  10: 25.06,
  11: 25.06,
  12: 20.97,
  13: 19.8,
  14: 19.8,
  15: 19.8,
  16: 19.8,
  17: 19.8,
  18: 19.8,
  19: 19.8,
  20: 19.8,
  21: 19.8,
  22: 19.8,
  23: 19.82,
  24: 19.36,
  25: 16.82,
  26: 19.1,
  27: 21.32,
  28: 23.53,
  29: 25.74,
  30: 25.74,
}

export interface DimensionesLote {
  frente: number
  fondo: number
}

export function dimensionesLote(numero: number): DimensionesLote | undefined {
  const lote = buscarLote(numero)
  const frente = FRENTE[numero]
  if (!lote || !frente) return undefined
  return { frente, fondo: Math.round((lote.area / frente) * 100) / 100 }
}
