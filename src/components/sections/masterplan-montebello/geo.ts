export interface Punto {
  x: number
  y: number
}

export interface LoteGeometria {
  numero: number
  puntos: Punto[]
  centro: Punto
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

/**
 * Polígonos de los 37 lotes calcados sobre `plano-limpio.jpg` (1600 × 1065).
 *
 * Método de calibración (diciembre 2026):
 * 1. La imagen se alineó a ojo con la versión rotulada anterior solo para
 *    heredar la numeración; las coordenadas NO se copiaron: el re-encuadre y la
 *    perspectiva cambian entre ambas imágenes.
 * 2. Con sharp se extrajo la luminancia y se detectó el centro de cada seto
 *    como mínimo local (L≈30) frente al césped (L≈140), escaneando ventanas de
 *    ±10 px sobre una rejilla de 25 px. Las líneas horizontales/verticales se
 *    ajustaron por mínimos cuadrados con recorte de outliers (residual mediano
 *    < 1 px).
 * 3. Las esquinas exteriores (calles, rotondas, bosque) se trazaron sobre
 *    recortes 2–5× con rejilla de 10–25 px y se validaron con contornos
 *    superpuestos. Los bordes curvos (rotondas de los lotes 7, 14 y 21, y el
 *    bay de los lotes 35–37) llevan vértices extra.
 * 4. Desviación estimada contra el seto: mediana ≈ 2 px y p90 ≈ 6,5 px sobre
 *    1600 px de ancho (<0,4 %). En los tramos curvos de calle puede llegar a
 *    ~10 px porque el relleno debe seguir el cordón, no el seto.
 *
 * Los polígonos son hotspots clicables y además pintan el estado: rojo
 * translúcido si el lote está vendido y verde translúcido si está disponible.
 * No se debe rotular el "38": no existe; la etiqueta de la imagen vieja era
 * gráfica.
 */
export const FORMAS_LOTES: Record<number, Punto[]> = {
  1: [
    p(187, 300), p(257, 294), p(245, 438), p(160, 437),
  ],
  2: [
    p(257, 294), p(360, 286), p(350, 439), p(245, 438),
  ],
  3: [
    p(160, 437), p(350, 439), p(340, 512), p(145, 510),
  ],
  4: [
    p(145, 510), p(340, 512), p(333, 588), p(130, 588),
  ],
  5: [
    p(130, 588), p(333, 588), p(326, 664), p(115, 664),
  ],
  6: [
    p(115, 664), p(326, 664), p(330, 695), p(326, 720),
    p(306, 740), p(98, 746),
  ],
  7: [
    p(98, 746), p(306, 740), p(287, 760), p(277, 780),
    p(273, 800), p(275, 812), p(283, 832), p(250, 834),
    p(150, 834), p(78, 835),
  ],
  8: [
    p(445, 290), p(552, 278), p(542, 418), p(431, 424),
  ],
  9: [
    p(552, 278), p(663, 267), p(657, 412), p(542, 418),
  ],
  10: [
    p(431, 424), p(646, 413), p(645, 495), p(425, 493),
  ],
  11: [
    p(425, 493), p(645, 495), p(644, 570), p(419, 568),
  ],
  12: [
    p(419, 568), p(644, 570), p(643, 645), p(411, 644),
  ],
  13: [
    p(411, 644), p(643, 645), p(642, 728), p(401, 724),
  ],
  14: [
    p(401, 724), p(652, 728), p(643, 804), p(424, 816),
    p(436, 802), p(442, 788), p(436, 772), p(423, 757),
    p(410, 742),
  ],
  15: [
    p(663, 267), p(775, 255), p(778, 406), p(657, 412),
  ],
  16: [
    p(775, 255), p(882, 245), p(874, 401), p(778, 406),
  ],
  17: [
    p(658, 412), p(874, 401), p(872, 478), p(657, 475),
  ],
  18: [
    p(657, 475), p(872, 478), p(871, 551), p(656, 549),
  ],
  19: [
    p(656, 549), p(871, 551), p(871, 628), p(655, 625),
  ],
  20: [
    p(655, 625), p(871, 628), p(847, 707), p(653, 705),
  ],
  21: [
    p(650, 705), p(847, 707), p(843, 720), p(841, 740),
    p(843, 760), p(849, 778), p(858, 790), p(858, 797),
    p(848, 801), p(780, 794), p(653, 805),
  ],
  22: [
    p(963, 221), p(1062, 199), p(1074, 354), p(941, 350),
  ],
  23: [
    p(1062, 199), p(1177, 179), p(1177, 357), p(1074, 354),
  ],
  24: [
    p(941, 350), p(1176, 357), p(1176, 427), p(940, 424),
  ],
  25: [
    p(940, 424), p(1176, 427), p(1176, 497), p(943, 496),
  ],
  26: [
    p(943, 496), p(1176, 497), p(1176, 575), p(955, 573),
  ],
  27: [
    p(955, 573), p(1176, 575), p(1176, 652), p(1003, 652),
  ],
  28: [
    p(1003, 652), p(1176, 652), p(1175, 741), p(1021, 724),
  ],
  29: [
    p(1021, 724), p(1177, 741), p(1170, 844), p(1100, 848),
    p(1050, 856), p(1002, 855), p(999, 830), p(1006, 780),
    p(1014, 740), p(1014, 720),
  ],
  30: [
    p(1179, 164), p(1328, 154), p(1345, 172), p(1359, 229),
    p(1179, 238),
  ],
  31: [
    p(1179, 238), p(1359, 229), p(1365, 302), p(1179, 311),
  ],
  32: [
    p(1179, 311), p(1365, 302), p(1371, 378), p(1179, 387),
  ],
  33: [
    p(1179, 387), p(1371, 378), p(1374, 457), p(1179, 467),
  ],
  34: [
    p(1179, 467), p(1374, 457), p(1369, 537), p(1179, 545),
  ],
  35: [
    p(1179, 545), p(1369, 537), p(1360, 565), p(1342, 588),
    p(1325, 600), p(1250, 600), p(1250, 638), p(1179, 638),
  ],
  36: [
    p(1179, 638), p(1250, 638), p(1250, 600), p(1325, 600),
    p(1345, 630), p(1372, 650), p(1395, 662), p(1395, 682),
    p(1350, 728), p(1300, 740), p(1250, 749), p(1179, 749),
  ],
  37: [
    p(1179, 749), p(1250, 749), p(1300, 740), p(1350, 728),
    p(1395, 682), p(1435, 668), p(1437, 720), p(1437, 780),
    p(1430, 808), p(1380, 818), p(1330, 830), p(1280, 842),
    p(1220, 850), p(1180, 852),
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
