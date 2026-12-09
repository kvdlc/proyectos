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
 * Imagen base del masterplan: la referencia exacta del cliente (1600 × 879).
 *
 * Es un render aéreo con los números y los m² ya impresos; el único retoque es
 * el borrado del rótulo "38" de la esquina inferior derecha (era una etiqueta
 * gráfica, no un lote). Por eso el SVG NO vuelve a dibujar números: solo
 * superpone los polígonos transparentes de hover, foco y clic.
 *
 * El viewBox del SVG debe coincidir exactamente con `ancho` × `alto`; si se
 * reemplaza la imagen, vuelve a segmentar los lotes.
 */
export const PLANO = {
  src: '/img/montebello/masterplan-final.jpg',
  ancho: 1600,
  alto: 879,
} as const

const p = (x: number, y: number): Punto => ({ x, y })

/**
 * Los 37 lotes, en píxeles de la imagen (1600 × 879).
 *
 * Cada polígono se obtuvo segmentando por color el plano final: máscara de
 * rojo (vendido) y de verde (disponible), componentes conexos de 4 vecinos,
 * relleno de los huecos que dejan los rótulos, contorno de píxel y ajuste de
 * rectas por mínimos cuadrados con intersección de esquinas.
 *
 * El resultado son polígonos de **4 a 10 vértices** (bordes rectos, sin formas
 * irregulares) que caen sobre el borde del relleno: el seto entre lotes queda
 * siempre visible y cada lote conserva su separación.
 */
export const FORMAS_LOTES: Record<number, Punto[]> = {
  // ── Bloque 1 · lotes 1–7 (columna izquierda) ─────────────────────────────────────────────
  1: [p(127.1, 331.7), p(145.6, 205.4), p(250.4, 199.7), p(232.5, 332.1)],
  2: [
    p(239.5, 331.9),
    p(260.3, 199.2),
    p(336.5, 195.5),
    p(352.3, 202.9),
    p(356.1, 223.8),
    p(342.9, 334),
  ],
  3: [p(117.6, 403.6), p(126.6, 341.9), p(342.6, 344.3), p(336.2, 406.1)],
  4: [p(106.6, 478.9), p(117.5, 413.5), p(335.5, 415.7), p(327.7, 482.5)],
  5: [p(95.8, 557.1), p(105, 489), p(326.7, 493), p(319.5, 559)],
  6: [p(82.1, 636.5), p(93.8, 565), p(318.7, 568.7), p(311.5, 629.3), p(305.3, 638.2)],
  7: [
    p(87.8, 692.2),
    p(95.1, 657.2),
    p(284.9, 659),
    p(270.1, 736.5),
    p(129.3, 734.6),
    p(96.5, 716.4),
  ],

  // ── Bloque 2 · lotes 8–21 (columnas centrales) ─────────────────────────────────────────────
  8: [
    p(431.5, 314.2),
    p(439, 218.8),
    p(447.4, 199.8),
    p(474.9, 186.2),
    p(541.1, 184.9),
    p(532.7, 315.3),
  ],
  9: [p(538.2, 314.9), p(548.8, 182), p(651.6, 177.2), p(645.2, 315.8)],
  10: [p(432.1, 388.7), p(440.9, 333.9), p(635.6, 335), p(648.6, 338.7), p(645.7, 392.7)],
  11: [
    p(431.2, 459.5),
    p(436.1, 406.4),
    p(640.9, 408.5),
    p(644.8, 416.8),
    p(642.6, 467.1),
    p(434.5, 466.5),
  ],
  12: [p(408.1, 540.1), p(416.3, 474), p(638.8, 474.1), p(636.6, 543.8)],
  13: [
    p(417.7, 616.3),
    p(418.9, 558.5),
    p(637.4, 561.7),
    p(635.8, 617.9),
    p(630.6, 623.2),
    p(420.9, 620.9),
  ],
  14: [
    p(416.3, 638.5),
    p(609, 638.8),
    p(631.6, 642.4),
    p(631.6, 710.9),
    p(481.2, 725.4),
    p(446.5, 724),
    p(420.4, 653.8),
  ],
  15: [p(655.6, 298.2), p(660, 175.6), p(762.7, 163.9), p(760.2, 297.9)],
  16: [
    p(766.9, 298.1),
    p(770.5, 162.1),
    p(844.4, 151.2),
    p(861.8, 154.8),
    p(869, 171.1),
    p(869.6, 298.2),
  ],
  17: [p(653.4, 369.8), p(654.3, 305.6), p(871.4, 306), p(872.5, 370.3)],
  18: [p(648.3, 445.6), p(651.7, 382), p(871.4, 380.9), p(869.9, 448.2)],
  19: [p(647.2, 519.7), p(649.3, 453.7), p(871.2, 455.4), p(872.5, 518.8), p(864.1, 521.7)],
  20: [p(657, 602.6), p(659.2, 539.4), p(871.5, 542.5), p(873.4, 568.1), p(843.8, 604.4)],
  21: [p(636.4, 708.8), p(641.1, 610.3), p(837, 612.8), p(850.6, 692.8)],

  // ── Bloque 3 · lotes 22–37 (bloque derecho y bahía) ─────────────────────────────────────────────
  22: [
    p(951.4, 148.8),
    p(958.3, 131.7),
    p(980.5, 121.4),
    p(1050.6, 105.1),
    p(1056.6, 247.9),
    p(952.9, 248.5),
  ],
  23: [p(1058.2, 101), p(1157.7, 78.7), p(1171.3, 248.9), p(1065.7, 248.3)],
  24: [p(954.6, 258.3), p(1173.1, 260.9), p(1177.9, 318.1), p(955.9, 317.1)],
  25: [
    p(967.2, 336.5),
    p(1182.1, 340),
    p(1185.9, 391),
    p(1183.4, 394.6),
    p(973.8, 391.9),
    p(970.5, 388.7),
  ],
  26: [p(957.5, 398.6), p(1182.5, 403.6), p(1188.2, 468), p(958.4, 466.7)],
  27: [p(958, 475.4), p(1188.5, 478.8), p(1194.5, 546.8), p(959.9, 544.8)],
  28: [p(958.9, 553.1), p(1196.4, 556.3), p(1201.1, 628.1), p(997.6, 628), p(961.6, 571.9)],
  29: [
    p(923.3, 776.4),
    p(922.9, 724.5),
    p(960.8, 711.9),
    p(978.7, 696.9),
    p(994.8, 671.7),
    p(1000.2, 635.2),
    p(1201.4, 636),
    p(1208.3, 748.9),
    p(1090.7, 745.6),
    p(992.3, 773.8),
  ],
  30: [
    p(1167.2, 75.8),
    p(1316.3, 40.2),
    p(1338.6, 43.5),
    p(1350.4, 58.7),
    p(1358.7, 125.7),
    p(1170.5, 132.5),
  ],
  31: [p(1172.1, 143.8), p(1361.3, 135.4), p(1369.8, 196.4), p(1176.9, 206.4)],
  32: [p(1178.3, 216.3), p(1372.2, 205.4), p(1382, 272.1), p(1183.5, 282.8)],
  33: [p(1183.5, 291.4), p(1382.9, 280.6), p(1393.1, 349.8), p(1189.2, 360.4)],
  34: [p(1189.4, 369.8), p(1395.5, 356.4), p(1406.2, 426.4), p(1195.2, 439.6)],
  35: [
    p(1410.7, 434),
    p(1407.6, 463.8),
    p(1397.1, 484.1),
    p(1375.3, 500.2),
    p(1285, 508.1),
    p(1282.6, 530.3),
    p(1203, 538.5),
    p(1196, 449.1),
  ],
  36: [
    p(1210.4, 648.3),
    p(1203.3, 546.5),
    p(1291.9, 536.4),
    p(1294.4, 515.1),
    p(1353.6, 512.8),
    p(1369.4, 617.4),
  ],
  37: [
    p(1218.1, 746.7),
    p(1212, 665),
    p(1214.4, 656.6),
    p(1379.2, 629),
    p(1373.3, 583.7),
    p(1517.5, 578.6),
    p(1534.9, 685.6),
    p(1435.1, 721.9),
    p(1357.7, 720.8),
    p(1270.2, 746.3),
  ],
}

const cache = new Map<number, LoteGeometria>()

/** Centroide real del polígono (área con signo); útil para el tooltip y los tests. */
export function centroide(puntos: Punto[]): Punto {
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
