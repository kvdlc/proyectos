export interface Punto {
  x: number
  y: number
}

export interface LoteGeometria {
  numero: number
  puntos: Punto[]
  centro: Punto
}

/** Imagen real del plano que sirve de fondo del SVG interactivo. */
export const PLANO = {
  src: '/img/montebello/masterplan.jpg',
  ancho: 1600,
  alto: 1108,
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
 * Polígonos calcados del plano real de Montebello.
 *
 * Coordenadas en píxeles de `public/img/montebello/masterplan.jpg`
 * (1600 × 1108), el mismo sistema que el `viewBox` del SVG. Cada vértice se
 * midió sobre la esquina visible del lote en la imagen y se ajustó con la
 * rejilla de 100 px (`masterplan-grid.jpg`); el trazo sigue el borde coloreado
 * de cada lote (los setos quedan entre polígono y polígono).
 *
 * Estas formas son hotspots transparentes: la imagen es el plano visible y
 * los polígonos solo muestran contorno en hover, foco, selección o `?debug=1`.
 * La numeración suelta de la esquina del plano es una etiqueta gráfica, no un
 * lote: el conjunto comercial es un solo bloque con los lotes 1–37.
 */
export const FORMAS_LOTES: Record<number, Punto[]> = {
  // Bloque 1 · izquierda
  1: [p(248, 429), p(232, 559), p(128, 558), p(146, 434)],
  2: [p(349, 430), p(355, 459), p(342, 561), p(242, 559), p(261, 428), p(334, 424)],
  3: [p(342, 575), p(335, 633), p(119, 630), p(127, 571)],
  4: [p(334, 646), p(326, 709), p(108, 705), p(118, 643)],
  5: [p(325, 722), p(316, 787), p(97, 784), p(105, 718)],
  6: [p(317, 798), p(312, 852), p(302, 867), p(83, 863), p(95, 794)],
  7: [p(295, 881), p(274, 964), p(128, 965), p(74, 958), p(84, 881)],

  // Bloque 2 · centro
  8: [p(539, 413), p(533, 540), p(432, 541), p(439, 450), p(447, 431), p(477, 415)],
  9: [p(650, 406), p(645, 543), p(539, 541), p(549, 412)],
  10: [p(649, 562), p(647, 619), p(642, 621), p(427, 616), p(433, 558), p(647, 556)],
  11: [p(647, 630), p(641, 699), p(433, 694), p(420, 687), p(423, 635), p(431, 627)],
  12: [p(638, 705), p(634, 771), p(410, 767), p(417, 703)],
  13: [p(403, 849), p(412, 781), p(641, 771), p(641, 831), p(633, 853)],
  14: [p(407, 862), p(633, 860), p(638, 940), p(434, 955)],
  15: [p(761, 393), p(760, 524), p(656, 524), p(661, 405)],
  16: [p(858, 383), p(869, 404), p(869, 525), p(768, 525), p(771, 391), p(839, 380)],
  17: [p(655, 536), p(870, 535), p(872, 595), p(657, 597)],
  18: [p(869, 610), p(869, 675), p(650, 672), p(654, 610)],
  19: [p(650, 683), p(869, 684), p(872, 748), p(650, 747)],
  20: [
    p(876, 767),
    p(874, 799),
    p(847, 835),
    p(662, 832),
    p(649, 830),
    p(645, 823),
    p(647, 768),
    p(657, 759),
    p(847, 760),
  ],
  21: [p(642, 839), p(837, 842), p(850, 919), p(638, 935)],

  // Bloque 3 · derecha
  22: [p(1049, 334), p(1055, 475), p(954, 475), p(952, 388), p(958, 363), p(979, 350)],
  23: [p(1156, 308), p(1170, 475), p(1067, 475), p(1059, 330)],
  24: [p(956, 488), p(1172, 489), p(1177, 543), p(958, 544)],
  25: [p(959, 560), p(1182, 560), p(1188, 622), p(1141, 626), p(977, 622), p(959, 612)],
  26: [p(958, 631), p(965, 627), p(1180, 632), p(1187, 694), p(961, 694)],
  27: [p(959, 705), p(1184, 707), p(1189, 714), p(1193, 774), p(960, 771)],
  28: [p(960, 782), p(1195, 785), p(1201, 854), p(999, 855), p(964, 803)],
  29: [
    p(1202, 869),
    p(1208, 975),
    p(992, 1001),
    p(924, 1002),
    p(923, 953),
    p(998, 864),
    p(1184, 864),
  ],
  30: [p(1168, 304), p(1309, 270), p(1331, 270), p(1349, 285), p(1358, 352), p(1172, 359)],
  31: [p(1174, 373), p(1360, 364), p(1369, 423), p(1178, 433)],
  32: [p(1179, 447), p(1370, 434), p(1381, 499), p(1184, 509)],
  33: [p(1184, 520), p(1382, 510), p(1392, 577), p(1192, 588)],
  34: [p(1190, 599), p(1395, 586), p(1405, 653), p(1196, 667)],
  35: [
    p(1407, 663),
    p(1409, 683),
    p(1404, 700),
    p(1396, 711),
    p(1376, 725),
    p(1356, 730),
    p(1284, 734),
    p(1280, 758),
    p(1203, 764),
    p(1197, 678),
  ],
  36: [p(1353, 742), p(1368, 845), p(1211, 874), p(1204, 775), p(1294, 744)],
  37: [
    p(1516, 807),
    p(1534, 913),
    p(1434, 949),
    p(1266, 975),
    p(1218, 973),
    p(1213, 886),
    p(1374, 812),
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
