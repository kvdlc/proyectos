export interface Punto {
  x: number
  y: number
}

export interface LoteGeometria {
  numero: number
  puntos: Punto[]
  centro: Punto
}

/** Tipografía del rótulo de cada lote, ya ajustada al hueco real del polígono. */
export interface EtiquetaLote {
  numero: number
  area: string
  x: number
  yNumero: number
  yArea: number
  tamNumero: number
  tamArea: number
}

/**
 * Imagen base del masterplan: render aéreo limpio, sin números ni rótulos.
 *
 * El archivo se genera con sharp desde el original a 1600 px de ancho, calidad
 * 80 (~300 KB). El viewBox del SVG debe coincidir exactamente con estas
 * dimensiones; si se reemplaza la imagen, actualiza ancho/alto y vuelve a
 * calcar los polígonos.
 */
export const PLANO = {
  src: '/img/montebello/plano-limpio.jpg',
  ancho: 1600,
  alto: 1065,
} as const

const p = (x: number, y: number): Punto => ({ x, y })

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

/** Recta horizontal del seto: `y = a·x + b`. */
interface RectaH {
  a: number
  b: number
}
/** Recta vertical (o casi vertical) del seto: `x = c·y + d`. */
interface RectaV {
  c: number
  d: number
}

const H = (a: number, b: number): RectaH => ({ a, b })
const V = (c: number, d: number): RectaV => ({ c, d })

/**
 * Cruce exacto de una línea de fila con una divisoria.
 *
 * Todos los lotes contiguos usan la MISMA recta y el MISMO cruce, así que el
 * borde de un lote y el del vecino comparten los vértices al milímetro: no
 * quedan huecos ni solapes entre filas o columnas.
 */
function cruce(fila: RectaH, divisoria: RectaV): Punto {
  const x = (divisoria.c * fila.b + divisoria.d) / (1 - divisoria.c * fila.a)
  return p(x, fila.a * x + fila.b)
}

/** Lote recto entre dos filas y dos divisorias (4 vértices compartidos). */
function franja(sup: RectaH, inf: RectaH, izq: RectaV, der: RectaV): Punto[] {
  return [cruce(sup, izq), cruce(sup, der), cruce(inf, der), cruce(inf, izq)]
}

/*
 * CALIBRACIÓN (diciembre 2026, segunda pasada)
 *
 * Cada línea se ajustó por mínimos cuadrados sobre el centro del seto,
 * escaneando el mínimo de luminancia con ventana ±9 px y recorte de outliers.
 * Residual mediano < 0,2 px y p90 < 1 px en todas las filas rectas.
 *
 * Las filas NO se escriben lote por lote: cada bloque declara una sola recta
 * por fila y todos los lotes de esa fila la comparten. Las divisorias también
 * son únicas (y algunas están inclinadas por la perspectiva), de modo que el
 * borde derecho de un lote es exactamente el borde izquierdo del siguiente.
 *
 * Los arranques de seto medidos a mano (x=200, x=500 y x=1000) caen dentro de
 * la franja de cada línea; el polígono cae en el centro del seto.
 */

// ── Bloque 1 (lotes 1–7) ────────────────────────────────────────────────────
const b1 = {
  h1: H(-0.0676, 311.07), // borde superior
  h2: H(0.0068, 435.57), // 1-2 / 3
  h3: H(0.0091, 507.88), // 3 / 4
  h4: H(0.0109, 582.69), // 4 / 5
  h5: H(0.0152, 659.22), // 5 / 6
  h6: H(0.0113, 740.54), // 6 / 7
  h7: H(0.0167, 834.88), // borde inferior
  izq: V(-0.2098, 250.6),
  div12: V(-0.141, 303.42),
  der: V(-0.1034, 391.76), // cordón de la calle
}

// ── Bloque central (lotes 8–21) ─────────────────────────────────────────────
// La mitad izquierda y la derecha tienen filas propias: el seto central hace
// un escalón de ~18 px entre 9 y 15. Cada fila sigue siendo una sola recta.
const c = {
  cl0: H(-0.0567, 308.28), // borde superior izquierdo
  cl1: H(0.0047, 418.23), // 8-9 / 10
  cl2: H(0.0096, 488.27), // 10 / 11
  cl3: H(0.0108, 562.41), // 11 / 12
  cl4: H(0.013, 637.7), // 12 / 13
  cl5: H(0.0126, 717.58), // 13 / 14
  cl6: H(-0.0766, 862.16), // borde inferior izquierdo
  cr0: H(-0.1125, 342.17), // borde superior derecho
  cr1: H(0.0077, 397.61), // 15-16 / 17
  cr2: H(0.0136, 465.03), // 17 / 18
  cr3: H(0.008, 543.51), // 18 / 19
  cr4: H(0.0092, 619.23), // 19 / 20
  cr5: H(0.0127, 696.46), // 20 / 21
  cr6: H(-0.069, 856.19), // borde inferior derecho
  izq: V(-0.0873, 467.62),
  div89: V(-0.054, 564.96),
  div915: V(-0.0415, 673.02),
  div1516: V(-0.017, 776.87),
  divMedio: V(-0.0444, 675.42),
  der: V(0.0021, 877.62),
}

// ── Bloque derecho (lotes 22–37) ────────────────────────────────────────────
const d = {
  dl1: H(0.0135, 338.61), // 22-23 / 24
  dl2: H(0.008, 415.13), // 24 / 25
  dl3: H(0.0126, 483.24), // 25 / 26
  dl4: H(0.0109, 559.97), // 26 / 27
  dl5: H(0.0096, 639.77), // 27 / 28
  dl6: H(0.0076, 723.27), // 28 / 29
  dr1: H(-0.0485, 294.78), // 30 / 31
  dr2: H(-0.05, 370.47), // 31 / 32
  dr3: H(-0.052, 448.35), // 32 / 33
  dr4: H(-0.0564, 531.35), // 33 / 34
  dr5: H(-0.0632, 619.35), // 34 / 35
  dr6: H(-0.0899, 748.44), // 35 / 36 (tramo izquierdo)
  dr7: H(-0.0858, 851.98), // 36 / 37
  izq: V(0.0218, 948.47),
  div2223: V(0.0519, 1050.75),
  div: V(0.0774, 1156.26), // divisoria inclinada entre columnas
}

/** Borde superior del bloque derecho: recta hasta 1200 y luego curva suave. */
const topDerecho = (x: number): number =>
  x <= 1200 ? 220 - 0.24 * (x - 960) : 162.4 - 0.11 * (x - 1200)

// Bloque 1: filas compartidas y curvas de la rotonda.
const b1h6Izq = cruce(b1.h6, b1.izq)
const b1h6Der = cruce(b1.h6, b1.der)
const b1h5Izq = cruce(b1.h5, b1.izq)
const b1h5Der = cruce(b1.h5, b1.der)

export const FORMAS_LOTES: Record<number, Punto[]> = {
  1: franja(b1.h1, b1.h2, b1.izq, b1.div12),
  2: franja(b1.h1, b1.h2, b1.div12, b1.der),
  3: franja(b1.h2, b1.h3, b1.izq, b1.der),
  4: franja(b1.h3, b1.h4, b1.izq, b1.der),
  5: franja(b1.h4, b1.h5, b1.izq, b1.der),
  6: [b1h5Izq, b1h5Der, p(325, 700), p(320, 718), p(310, 733), p(300, 744), b1h6Izq],
  7: [
    b1h6Izq,
    p(300, 744),
    p(292, 760),
    p(280, 780),
    p(272, 802),
    p(276, 822),
    p(285, 838),
    cruce(b1.h7, b1.izq),
  ],

  // Bloque central. La fila 8-9 comparte la recta cl1; 10-14 y 17-21 usan la
  // divisoria central, que también es única.
  8: franja(c.cl0, c.cl1, c.izq, c.div89),
  9: [
    cruce(c.cl0, c.div89),
    cruce(c.cl0, c.div915),
    cruce(c.cr1, c.divMedio),
    cruce(c.cl1, c.divMedio),
    cruce(c.cl1, c.div89),
  ],
  10: franja(c.cl1, c.cl2, c.izq, c.divMedio),
  11: franja(c.cl2, c.cl3, c.izq, c.divMedio),
  12: franja(c.cl3, c.cl4, c.izq, c.divMedio),
  13: franja(c.cl4, c.cl5, c.izq, c.divMedio),
  14: [
    cruce(c.cl5, c.izq),
    cruce(c.cl5, c.divMedio),
    p(638, 760),
    p(636, 800),
    p(636, 812),
    p(560, 819),
    p(500, 824),
    p(470, 826),
    p(430, 822),
    p(418, 815),
    p(414, 803),
    p(416, 788),
    p(422, 772),
    p(426, 758),
    p(415, 744),
    p(406, 733),
  ],
  15: [
    cruce(c.cl0, c.div915),
    cruce(c.cl0, c.div1516),
    cruce(c.cr1, c.div1516),
    cruce(c.cr1, c.divMedio),
  ],
  16: [cruce(c.cl0, c.div1516), cruce(c.cl0, c.der), cruce(c.cr1, c.der), cruce(c.cr1, c.div1516)],
  17: franja(c.cr1, c.cr2, c.divMedio, c.der),
  18: franja(c.cr2, c.cr3, c.divMedio, c.der),
  19: franja(c.cr3, c.cr4, c.divMedio, c.der),
  20: [
    cruce(c.cr4, c.divMedio),
    cruce(c.cr4, c.der),
    p(877, 646),
    p(873, 664),
    p(867, 682),
    p(858, 696),
    p(850, 707.3),
    p(750, 706),
    cruce(c.cr5, c.divMedio),
  ],
  21: [
    cruce(c.cr5, c.divMedio),
    p(850, 707.3),
    p(845, 720),
    p(842, 740),
    p(844, 760),
    p(850, 778),
    p(855, 790),
    p(858, 797),
    p(850, 799),
    p(800, 801),
    p(750, 805),
    p(700, 809),
    p(650, 811),
  ],

  // Bloque derecho. La divisoria entre columnas está inclinada (1172→1220):
  // 27 y 35 comparten esa línea y por eso ya no se pisan.
  22: [p(956, 220), p(1063, 195.5), cruce(d.dl1, d.div2223), cruce(d.dl1, d.izq)],
  23: [p(1063, 195.5), p(1169.4, 169.8), cruce(d.dl1, d.div), cruce(d.dl1, d.div2223)],
  24: franja(d.dl1, d.dl2, d.izq, d.div),
  25: franja(d.dl2, d.dl3, d.izq, d.div),
  26: franja(d.dl3, d.dl4, d.izq, d.div),
  27: franja(d.dl4, d.dl5, d.izq, d.div),
  28: [
    cruce(d.dl5, d.izq),
    cruce(d.dl5, d.div),
    cruce(d.dl6, d.div),
    p(1008, 731),
    p(1000, 724),
    p(992, 715),
    p(985, 705),
    p(978, 694),
    p(970, 682),
    p(964, 668),
    p(962, 660),
  ],
  29: [
    p(1008, 731),
    cruce(d.dl6, d.div),
    p(1220, 844),
    p(1170, 845),
    p(1100, 852),
    p(1050, 864),
    p(1000, 876),
    p(972, 860),
    p(990, 851),
    p(1006, 838),
    p(1018, 822),
    p(1023, 806),
    p(1023, 790),
    p(1020, 768),
    p(1014, 748),
  ],

  // Columna derecha 30–37. El bay de la calle recorta 35 y 36 con la misma
  // arista (x=1300): 35 termina en y=605 y 36 arranca en y=680, sin invadirse.
  30: [
    p(1169.4, 169.8),
    p(1300, 151.5),
    p(1328, 154),
    p(1352, 162),
    p(1368, 178),
    p(1372, 200),
    p(1372, 220),
    p(1373, 228),
    cruce(d.dr1, d.div),
  ],
  31: [cruce(d.dr1, d.div), p(1373, 228), p(1376, 302), cruce(d.dr2, d.div)],
  32: [cruce(d.dr2, d.div), p(1376, 302), p(1375, 377), cruce(d.dr3, d.div)],
  33: [cruce(d.dr3, d.div), p(1375, 377), p(1373, 454), cruce(d.dr4, d.div)],
  34: [cruce(d.dr4, d.div), p(1373, 454), p(1371, 533), cruce(d.dr5, d.div)],
  35: [
    cruce(d.dr5, d.div),
    p(1371, 533),
    // El borde derecho sigue el seto curvo de la bahía: antes bajaba recto
    // hasta x=1406 y el relleno pisaba la isla de césped y la calle.
    p(1404, 540),
    p(1414, 556),
    p(1418, 572),
    p(1410, 590),
    p(1392, 599),
    p(1374, 605),
    p(1300, 605),
    p(1300, 632),
    cruce(d.dr6, d.div),
  ],
  36: [
    cruce(d.dr6, d.div),
    p(1300, 632),
    p(1300, 680),
    // Borde derecho sobre el seto vertical de la bahía (antes 1390/1392
    // dejaban el relleno dentro de la isla de césped).
    p(1378, 680),
    p(1380, 700),
    p(1382, 716),
    p(1388, 726),
    p(1392, 731),
    cruce(d.dr7, d.div),
  ],
  37: [
    cruce(d.dr7, d.div),
    p(1392, 731),
    p(1400, 755),
    p(1412, 780),
    p(1428, 802),
    p(1438, 815),
    p(1380, 820),
    p(1330, 832),
    p(1280, 842),
    p(1220, 845),
  ],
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

/** Ancho del polígono en la horizontal que pasa por `y`. */
function anchoEnY(puntos: Punto[], y: number): number {
  const cortes: number[] = []
  for (let i = 0; i < puntos.length; i++) {
    const a = puntos[i]
    const b = puntos[(i + 1) % puntos.length]
    if (a.y === b.y) continue
    const dentro = (a.y <= y && b.y >= y) || (b.y <= y && a.y >= y)
    if (!dentro) continue
    cortes.push(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y))
  }
  if (cortes.length < 2) return 0
  return Math.max(...cortes) - Math.min(...cortes)
}

/** Alto del polígono en la vertical que pasa por `x`. */
function altoEnX(puntos: Punto[], x: number): number {
  const cortes: number[] = []
  for (let i = 0; i < puntos.length; i++) {
    const a = puntos[i]
    const b = puntos[(i + 1) % puntos.length]
    if (a.x === b.x) continue
    const dentro = (a.x <= x && b.x >= x) || (b.x <= x && a.x >= x)
    if (!dentro) continue
    cortes.push(a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x))
  }
  if (cortes.length < 2) return 0
  return Math.max(...cortes) - Math.min(...cortes)
}

/**
 * Rótulo centrado en el centroide real y escalado al hueco disponible.
 *
 * Se mide el ancho del polígono a la altura del centroide y el alto a su
 * vertical; si el número o los m² no caben con margen, se reduce la tipografía
 * en lugar de dejar que invadan el seto o el lote vecino.
 */
export function etiquetaLote(numero: number, area: number): EtiquetaLote | undefined {
  const geometria = geometriaLote(numero)
  if (!geometria) return undefined

  const { puntos, centro } = geometria
  const xs = puntos.map((punto) => punto.x)
  const ys = puntos.map((punto) => punto.y)
  const anchoCaja = Math.max(...xs) - Math.min(...xs)
  const altoCaja = Math.max(...ys) - Math.min(...ys)
  const ancho = Math.min(anchoEnY(puntos, centro.y), anchoCaja)
  const alto = Math.min(altoEnX(puntos, centro.x), altoCaja)

  const textoArea = `${area} m²`
  const digitos = String(numero).length
  const anchoNumero = 0.62 * digitos // por unidad de tamaño de fuente
  const anchoArea = 0.56 * textoArea.length

  let tamNumero = Math.min(34, alto * 0.46, (ancho - 12) / anchoNumero)
  let tamArea = Math.min(14.5, tamNumero * 0.46, (ancho - 12) / anchoArea)

  const total = () => tamNumero + 2 + tamArea * 1.25
  const maxAlto = Math.max(24, alto - 8)
  if (total() > maxAlto) {
    const factor = maxAlto / total()
    tamNumero *= factor
    tamArea *= factor
  }

  tamNumero = Math.max(13, tamNumero)
  tamArea = Math.max(8, tamArea)

  const altoTotal = tamNumero + 2 + tamArea * 1.25
  const top = centro.y - altoTotal / 2

  return {
    numero,
    area: textoArea,
    x: centro.x,
    yNumero: top + tamNumero * 0.8,
    yArea: top + tamNumero + 2 + tamArea * 0.95,
    tamNumero,
    tamArea,
  }
}

/**
 * Inset del relleno respecto del borde del lote, en píxeles del plano
 * (1600 × 1065).
 *
 * El borde de cada polígono está calibrado sobre el CENTRO del seto. Para que
 * el color quede estrictamente dentro del lote (sin pisar el seto ni la calle)
 * el relleno se recorta con una máscara SVG que erosiona el polígono
 * exactamente `INSET_RELLENO` px por arista. Una máscara funciona igual en
 * lotes rectos y en los que tienen entrantes o curvas (p. ej. el bay del 35),
 * donde un simple escalado hacia el centroide cortaba esquinas.
 */
export const INSET_RELLENO = 8
