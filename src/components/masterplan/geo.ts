import { lotes, type Lote } from '~/data/lotes'

export interface Punto {
  x: number
  y: number
}

export interface Esquinas {
  tl: Punto
  tr: Punto
  br: Punto
  bl: Punto
}

export interface LoteLayout {
  lote: Lote
  puntos: Punto[]
  centro: Punto
  esquinas: Esquinas
}

export interface ColumnaDef {
  lotes: number[]
  xL: (k: number) => number
  xR: (k: number) => number
  bisel?: 'TL' | 'TR'
}

export const BANDAS_TOP = [165, 270, 375, 480, 585, 690]
export const BANDAS_BOTTOM = [270, 375, 480, 585, 690, 785]
export const INSETO_BISEL = 12

export const columnasBloque: Record<number, ColumnaDef[]> = {
  1: [
    { lotes: [1, 2, 3, 4, 5, 6], xL: (k) => 82 - 2 * k, xR: () => 238, bisel: 'TL' },
    { lotes: [7, 8, 9, 10, 11, 12], xL: () => 248, xR: () => 396, bisel: 'TR' },
  ],
  2: [
    { lotes: [13, 14, 15, 16, 17, 18], xL: () => 456, xR: () => 596, bisel: 'TL' },
    { lotes: [19, 20, 21, 22, 23, 24], xL: () => 606, xR: () => 746, bisel: 'TR' },
  ],
  3: [
    { lotes: [25, 26, 27, 28, 29, 30], xL: () => 806, xR: (k) => 946 + 4 * k, bisel: 'TL' },
  ],
}

export const ESQUINA_MARCA: Record<number, keyof Esquinas> = {
  1: 'tl',
  6: 'bl',
  7: 'tr',
  13: 'tl',
  19: 'tr',
  25: 'tl',
}

export function layoutLote(col: ColumnaDef, indice: number): LoteLayout | undefined {
  const numero = col.lotes[indice]
  const lote = lotes.find((l) => l.numero === numero)
  if (!lote) return undefined

  const top = BANDAS_TOP[indice]
  const bottom = BANDAS_BOTTOM[indice]
  const xlTop = col.xL(indice)
  const xlBot = col.xL(indice + 1)
  const xrTop = col.xR(indice)
  const xrBot = col.xR(indice + 1)

  let puntos: Punto[]
  if (col.bisel === 'TL' && indice === 0) {
    puntos = [
      { x: xlTop + INSETO_BISEL, y: top },
      { x: xrTop, y: top },
      { x: xrBot, y: bottom },
      { x: xlBot, y: bottom },
      { x: xlTop, y: top + INSETO_BISEL },
    ]
  } else if (col.bisel === 'TR' && indice === 0) {
    puntos = [
      { x: xlTop, y: top },
      { x: xrTop - INSETO_BISEL, y: top },
      { x: xrTop, y: top + INSETO_BISEL },
      { x: xrBot, y: bottom },
      { x: xlBot, y: bottom },
    ]
  } else {
    puntos = [
      { x: xlTop, y: top },
      { x: xrTop, y: top },
      { x: xrBot, y: bottom },
      { x: xlBot, y: bottom },
    ]
  }

  const esquinas: Esquinas = {
    tl: { x: xlTop, y: top },
    tr: { x: xrTop, y: top },
    br: { x: xrBot, y: bottom },
    bl: { x: xlBot, y: bottom },
  }

  const cx = puntos.reduce((s, p) => s + p.x, 0) / puntos.length
  const cy = puntos.reduce((s, p) => s + p.y, 0) / puntos.length

  return { lote, puntos, centro: { x: cx, y: cy }, esquinas }
}

export function aCadena(puntos: Punto[]): string {
  return puntos.map((p) => `${p.x},${p.y}`).join(' ')
}

export function bboxBloque(bloque: number) {
  const cols = columnasBloque[bloque]
  let xmin = Infinity
  let xmax = -Infinity
  for (const col of cols) {
    for (let k = 0; k <= 6; k++) {
      xmin = Math.min(xmin, col.xL(k), col.xR(k))
      xmax = Math.max(xmax, col.xL(k), col.xR(k))
    }
  }
  return { xmin, xmax }
}
