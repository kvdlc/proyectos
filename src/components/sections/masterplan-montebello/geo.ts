export interface Punto {
  x: number
  y: number
}

export interface LoteGeometria {
  numero: number
  puntos: Punto[]
  centro: Punto
}

export interface ZonaVerde {
  id: string
  /** Solo la zona 38 conserva el número del plano original. */
  numero?: number
  etiqueta: string
  puntos: Punto[]
  centro: Punto
}

export interface Arbol {
  x: number
  y: number
  r: number
}

const p = (x: number, y: number): Punto => ({ x, y })

/** Rectángulo como polígono (x, y, ancho, alto). */
const r = (x: number, y: number, ancho: number, alto: number): Punto[] => [
  p(x, y),
  p(x + ancho, y),
  p(x + ancho, y + alto),
  p(x, y + alto),
]

function centroide(puntos: Punto[]): Punto {
  let area = 0
  let cx = 0
  let cy = 0

  for (let i = 0; i < puntos.length; i++) {
    const actual = puntos[i]
    const siguiente = puntos[(i + 1) % puntos.length]
    const factor = actual.x * siguiente.y - siguiente.x * actual.y
    area += factor
    cx += (actual.x + siguiente.x) * factor
    cy += (actual.y + siguiente.y) * factor
  }

  area *= 0.5
  if (Math.abs(area) < 1e-6) {
    return {
      x: puntos.reduce((suma, punto) => suma + punto.x, 0) / puntos.length,
      y: puntos.reduce((suma, punto) => suma + punto.y, 0) / puntos.length,
    }
  }

  return { x: cx / (6 * area), y: cy / (6 * area) }
}

/**
 * Polígonos del plano de Montebello en un lienzo de 1200 × 820.
 *
 * La disposición replica el plano oficial:
 * - Bloque 1 (izquierda): 1 y 2 arriba en dos medias columnas; 3 a 7 debajo.
 * - Bloque 2 (centro): 8 y 9 comparten la cabecera izquierda; 15 y 16 la
 *   derecha; debajo, 10-14 a la izquierda y 17-21 a la derecha.
 * - Bloque 3 (derecha): 22 y 23 en la cabecera izquierda; 24-29 debajo;
 *   30-37 en la columna derecha, con 37 cerrando el bloque.
 *
 * Cambiar un polígono aquí mueve el lote en el SVG; los datos comerciales
 * (área, estado y precio) viven en `src/data/lotes.ts`.
 */
export const FORMAS_LOTES: Record<number, Punto[]> = {
  // Bloque 1 · izquierda
  1: r(70, 112, 106, 120),
  2: r(176, 112, 106, 120),
  3: r(70, 238, 212, 72),
  4: r(70, 310, 212, 72),
  5: r(70, 382, 212, 72),
  6: r(70, 454, 212, 72),
  7: r(70, 526, 212, 80),

  // Bloque 2 · centro
  8: r(360, 112, 98, 110),
  9: r(458, 112, 98, 110),
  15: r(564, 112, 94, 110),
  16: r(658, 112, 94, 110),
  10: r(360, 228, 196, 70),
  11: r(360, 302, 196, 70),
  12: r(360, 376, 196, 70),
  13: r(360, 450, 196, 70),
  14: r(360, 524, 196, 72),
  17: r(564, 228, 188, 70),
  18: r(564, 302, 188, 70),
  19: r(564, 376, 188, 70),
  20: r(564, 450, 188, 70),
  21: r(564, 524, 188, 72),

  // Bloque 3 · derecha
  22: [p(830, 138), p(902, 118), p(902, 246), p(830, 246)],
  23: [p(908, 110), p(962, 104), p(962, 246), p(908, 246)],
  24: r(830, 252, 132, 68),
  25: r(830, 324, 132, 68),
  26: r(830, 396, 132, 66),
  27: r(830, 466, 132, 66),
  28: r(830, 536, 132, 66),
  29: [p(830, 606), p(962, 606), p(962, 676), p(940, 692), p(830, 680)],
  30: r(970, 96, 150, 96),
  31: r(970, 196, 150, 64),
  32: r(970, 264, 150, 62),
  33: r(970, 330, 150, 62),
  34: r(970, 396, 150, 62),
  35: r(970, 462, 150, 62),
  36: r(970, 528, 150, 62),
  37: [p(970, 594), p(1120, 594), p(1120, 668), p(1088, 684), p(1000, 688), p(970, 676)],
}

const cache = new Map<number, LoteGeometria>()

export function geometriaLote(numero: number): LoteGeometria | undefined {
  const puntos = FORMAS_LOTES[numero]
  if (!puntos) return undefined

  let geometria = cache.get(numero)
  if (!geometria) {
    geometria = { numero, puntos, centro: centroide(puntos) }
    cache.set(numero, geometria)
  }
  return geometria
}

export function aCadena(puntos: Punto[]): string {
  return puntos.map((punto) => `${punto.x},${punto.y}`).join(' ')
}

function zona(id: string, puntos: Punto[], etiqueta: string, numero?: number): ZonaVerde {
  return { id, puntos, etiqueta, numero, centro: centroide(puntos) }
}

/** Áreas verdes: abajo a la izquierda, franja central inferior y lote 38. */
export const ZONAS_VERDES: ZonaVerde[] = [
  zona(
    'verde-izquierda',
    [p(60, 612), p(290, 612), p(294, 692), p(274, 716), p(62, 716), p(56, 688)],
    'ÁREA VERDE',
  ),
  zona(
    'verde-central',
    [p(350, 604), p(762, 604), p(762, 668), p(744, 692), p(358, 692)],
    'ÁREA VERDE',
  ),
  zona(
    'verde-38',
    [p(1128, 566), p(1184, 548), p(1184, 672), p(1150, 690), p(1126, 672)],
    'ÁREA VERDE',
    38,
  ),
]

/** Árboles decorativos dentro de las áreas verdes (no tapan las etiquetas). */
export const ARBOLES: Arbol[] = [
  { x: 88, y: 650, r: 9 },
  { x: 108, y: 690, r: 6 },
  { x: 258, y: 676, r: 8 },
  { x: 278, y: 700, r: 5 },
  { x: 380, y: 662, r: 8 },
  { x: 412, y: 682, r: 5 },
  { x: 708, y: 664, r: 8 },
  { x: 730, y: 684, r: 5 },
]
