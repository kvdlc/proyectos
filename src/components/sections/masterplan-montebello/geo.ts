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

/**
 * Polígonos de los 37 lotes en píxeles de `plano-limpio.jpg` (1600 × 1065).
 *
 * Se obtuvieron por segmentación del render, no por calco a mano:
 *
 *  1. Luminancia L = 0.299R + 0.587G + 0.114B sobre el plano limpio.
 *  2. Barrera de seto: cuerpo en sombra (L < 35) + borde superior iluminado
 *     (L > 162, más brillante que el césped, que al sol llega a ~156) +
 *     calle/asfalto/piscina por color.
 *  3. Flood fill BFS 4-vecinos desde el césped del polígono anterior, acotado
 *     a una caja por lote (35–37 usan una celda manual en la bahía).
 *  4. Partición por vecino más cercano: el borde compartido cae en el centro
 *     del seto y ningún relleno invade al vecino.
 *  5. Relleno de huecos, dilatación de 6 px (disco), suavizado gaussiano,
 *     erosión de 2 px para separar vecinos y contorno por marching squares con
 *     simplificación RDP (ε ≈ 2 px, 12–20 vértices por lote).
 *
 * El relleno llega al borde del arbusto en los cuatro lados: el antiguo
 * `INSET_RELLENO = 8` ya no se aplica (ahora vale 0).
 */
export const FORMAS_LOTES: Record<number, Punto[]> = {
  1: [p(252.5, 294), p(244.5, 299), p(216.5, 297), p(164.5, 302), p(152, 307.5), p(146, 326.5), p(138, 402.5), p(127.5, 432), p(240, 435.5), p(238, 426.5), p(243, 421.5), p(249, 354.5), p(254, 347.5), p(260, 303.5), p(259, 294.5)],
  2: [p(336.5, 281), p(328.5, 291), p(276.5, 294), p(264, 300.5), p(265, 316.5), p(259, 333.5), p(258, 363.5), p(253, 373.5), p(249, 417.5), p(242, 427.5), p(245.5, 436), p(337.5, 437), p(344.5, 444), p(352, 440.5), p(353, 403.5), p(358, 394.5), p(366, 301.5), p(350.5, 287)],
  3: [p(101.5, 424), p(100, 443.5), p(105, 453.5), p(99, 468.5), p(107, 476.5), p(106, 496.5), p(112.5, 503), p(142.5, 509), p(198.5, 506), p(208.5, 509), p(324.5, 510), p(332.5, 511), p(339.5, 522), p(345, 521.5), p(352, 450.5), p(337.5, 441), p(146.5, 439), p(129.5, 448), p(105.5, 424)],
  4: [p(159.5, 512), p(130.5, 513), p(120, 518.5), p(118, 542.5), p(112, 557.5), p(114.5, 581), p(136.5, 584), p(200.5, 583), p(221.5, 586), p(234.5, 583), p(270.5, 586), p(322.5, 584), p(327.5, 589), p(335.5, 591), p(337, 588.5), p(342, 526.5), p(333, 520.5), p(331.5, 515)],
  5: [p(127.5, 586), p(115.5, 589), p(111, 594.5), p(107, 604.5), p(104, 641.5), p(92, 650.5), p(92.5, 657), p(104.5, 660), p(214.5, 660), p(274.5, 664), p(309.5, 661), p(331, 664.5), p(329, 649.5), p(335, 594.5), p(328.5, 594), p(323.5, 589), p(295.5, 589), p(286.5, 592), p(243.5, 588), p(162.5, 589)],
  6: [p(114.5, 664), p(103.5, 666), p(100, 671.5), p(91, 725.5), p(85.5, 730), p(79.5, 729), p(67.5, 734), p(59, 742.5), p(58.5, 763), p(80.5, 749), p(85.5, 741), p(98.5, 739), p(153.5, 743), p(204.5, 741), p(288.5, 744), p(300.5, 737), p(309.5, 745), p(324, 719.5), p(328.5, 667), p(156.5, 667)],
  7: [p(298.5, 741), p(285.5, 749), p(92.5, 748), p(83, 782.5), p(79, 817.5), p(69, 827.5), p(71.5, 834), p(80.5, 834), p(86, 838.5), p(86, 842.5), p(75, 849.5), p(75, 873.5), p(317.5, 874), p(300, 858.5), p(279, 823.5), p(278, 790.5), p(287, 767.5), p(305, 746.5)],
  8: [p(542.5, 274), p(538.5, 279), p(528.5, 281), p(482.5, 282), p(453.5, 293), p(444.5, 288), p(438, 294.5), p(435, 301.5), p(443, 308.5), p(437, 375.5), p(438.5, 411), p(457.5, 410), p(464.5, 419), p(489.5, 417), p(536.5, 420), p(544, 417.5), p(541, 398.5), p(545, 373.5), p(550, 277.5), p(548.5, 274)],
  9: [p(662.5, 261), p(652.5, 263), p(644.5, 273), p(585.5, 277), p(555, 283.5), p(550, 327.5), p(551, 370.5), p(546, 398.5), p(548.5, 418), p(569.5, 420), p(578.5, 415), p(594.5, 414), p(604.5, 420), p(631.5, 421), p(655, 416.5), p(661, 399.5), p(656, 390.5), p(656, 358.5), p(661, 273.5), p(665, 265.5)],
  10: [p(458.5, 421), p(434, 423.5), p(430, 473.5), p(419, 483.5), p(415, 510.5), p(416.5, 521), p(423, 516.5), p(424, 498.5), p(430.5, 492), p(529.5, 493), p(560.5, 490), p(573.5, 494), p(608.5, 494), p(617.5, 491), p(645.5, 490), p(654, 494.5), p(652, 444.5), p(655.5, 424), p(481.5, 424), p(474.5, 421)],
  11: [p(642.5, 494), p(635.5, 499), p(625.5, 496), p(433.5, 497), p(428, 510.5), p(423, 544.5), p(412, 552.5), p(410, 581.5), p(416, 577.5), p(420.5, 566), p(576.5, 566), p(605.5, 569), p(625.5, 567), p(639.5, 572), p(649.5, 570), p(649, 540.5), p(652, 537.5), p(651, 516.5), p(654, 499.5)],
  12: [p(421.5, 570), p(421, 577.5), p(409, 586.5), p(403.5, 650), p(412.5, 644), p(425.5, 642), p(552.5, 645), p(593.5, 643), p(632.5, 645), p(636.5, 649), p(646, 647.5), p(650, 613.5), p(648.5, 574), p(632.5, 576), p(625.5, 573), p(615.5, 575), p(588.5, 571)],
  13: [p(436.5, 646), p(416, 650.5), p(414, 676.5), p(400, 684.5), p(397, 726.5), p(404.5, 741), p(414.5, 723), p(644, 724.5), p(643, 709.5), p(648, 703.5), p(645.5, 652), p(614.5, 648), p(573.5, 652), p(566.5, 648), p(473.5, 650)],
  14: [p(454.5, 727), p(419.5, 729), p(408, 742.5), p(420, 760.5), p(427, 780.5), p(420.5, 825), p(482.5, 826), p(641, 811.5), p(641, 770.5), p(637, 751.5), p(643, 742.5), p(643.5, 729)],
  15: [p(767.5, 257), p(722.5, 266), p(683.5, 269), p(667, 276.5), p(660, 386.5), p(665.5, 399), p(682.5, 398), p(702.5, 402), p(749.5, 399), p(774, 402.5), p(771, 399.5), p(773, 389.5), p(770, 386.5), p(773, 260.5), p(771.5, 257)],
  16: [p(862.5, 243), p(858.5, 247), p(837.5, 246), p(778, 260.5), p(774, 350.5), p(776.5, 401), p(862.5, 403), p(882, 397.5), p(882, 361.5), p(878, 353.5), p(882, 337.5), p(880, 257.5)],
  17: [p(879.5, 403), p(870.5, 404), p(866.5, 408), p(792.5, 408), p(731.5, 404), p(664.5, 407), p(661, 412.5), p(662, 424.5), p(657, 444.5), p(656, 470.5), p(659.5, 473), p(682.5, 474), p(735.5, 472), p(750.5, 475), p(784.5, 473), p(879.5, 477), p(882, 472.5), p(882, 404.5)],
  18: [p(738.5, 477), p(661.5, 480), p(658, 489.5), p(659, 510.5), p(655, 516.5), p(656, 537.5), p(653, 544.5), p(655.5, 548), p(846.5, 548), p(868.5, 549), p(874.5, 554), p(879, 553.5), p(883, 522.5), p(879.5, 481), p(798.5, 478), p(770.5, 481)],
  19: [p(682.5, 551), p(671.5, 555), p(659.5, 555), p(655, 561.5), p(658, 594.5), p(653, 601.5), p(654.5, 623), p(798.5, 627), p(860.5, 625), p(872.5, 630), p(880, 629.5), p(883, 619.5), p(883, 593.5), p(880, 586.5), p(883, 578.5), p(881.5, 557), p(846.5, 552), p(728.5, 554)],
  20: [p(669.5, 627), p(656.5, 631), p(650, 642.5), p(649, 689.5), p(652.5, 704), p(692.5, 705), p(705.5, 696), p(715.5, 705), p(796.5, 706), p(805.5, 698), p(813.5, 705), p(850.5, 707), p(861, 687.5), p(879, 671.5), p(882, 659.5), p(882, 638.5), p(862.5, 632)],
  21: [p(803.5, 707), p(796.5, 710), p(719.5, 708), p(697.5, 711), p(670.5, 708), p(653.5, 711), p(644, 754.5), p(645, 802.5), p(668.5, 812), p(693.5, 808), p(699.5, 804), p(748.5, 806), p(774.5, 804), p(781.5, 800), p(869.5, 796), p(869, 789.5), p(854, 770.5), p(849, 756.5), p(846, 733.5), p(849, 710.5)],
  22: [p(1060.5, 188), p(1052.5, 190), p(1043.5, 204), p(986.5, 217), p(977.5, 217), p(970.5, 209), p(955, 221.5), p(960, 229.5), p(954, 275.5), p(959, 334.5), p(950, 342.5), p(950.5, 368), p(956, 354.5), p(968.5, 349), p(1074, 348.5), p(1061, 319.5), p(1066, 284.5), p(1059, 244.5)],
  23: [p(1165.5, 162), p(1128.5, 171), p(1122.5, 181), p(1076.5, 193), p(1065, 203.5), p(1066, 236.5), p(1063, 244.5), p(1067, 250.5), p(1070, 284.5), p(1067, 318.5), p(1071, 336.5), p(1080.5, 350), p(1182, 350.5), p(1181, 311.5), p(1176, 307.5), p(1178, 287.5), p(1169, 165.5)],
  24: [p(968.5, 353), p(960, 355.5), p(958, 377.5), p(950, 387.5), p(951, 415.5), p(955.5, 420), p(1117.5, 423), p(1138.5, 419), p(1158.5, 424), p(1172.5, 423), p(1176.5, 428), p(1188, 421.5), p(1185, 390.5), p(1188, 378.5), p(1184, 368.5), p(1183.5, 354), p(1093.5, 357), p(1076.5, 354)],
  25: [p(973.5, 425), p(961, 434.5), p(963, 477.5), p(958, 492.5), p(961.5, 494), p(1041.5, 495), p(1063.5, 487), p(1082.5, 497), p(1192, 494.5), p(1186, 484.5), p(1193, 474.5), p(1188.5, 425), p(1176.5, 433), p(1170.5, 427), p(1150.5, 426)],
  26: [p(1013.5, 498), p(980.5, 499), p(966, 507.5), p(962, 519.5), p(964, 552.5), p(953, 560.5), p(955.5, 577), p(966.5, 569), p(1150.5, 572), p(1161.5, 567), p(1182.5, 574), p(1197, 569.5), p(1194.5, 498), p(1182.5, 504), p(1152.5, 499), p(1080.5, 502)],
  27: [p(1002.5, 573), p(967, 577.5), p(964, 592.5), p(965, 635.5), p(960, 639.5), p(960.5, 646), p(1095.5, 650), p(1185.5, 650), p(1205.5, 649), p(1207, 646.5), p(1207, 641.5), p(1199, 633.5), p(1199, 624.5), p(1195, 619.5), p(1196, 612.5), p(1203, 608.5), p(1197.5, 575), p(1189.5, 578), p(1162.5, 575), p(1066.5, 577)],
  28: [p(1008.5, 651), p(978.5, 653), p(956, 659.5), p(958, 671.5), p(984, 701.5), p(993.5, 729), p(1179.5, 733), p(1196.5, 730), p(1202.5, 734), p(1212, 732.5), p(1207.5, 653), p(1174.5, 655), p(1125.5, 652), p(1066.5, 655), p(1054.5, 652)],
  29: [p(1027.5, 733), p(1004, 741.5), p(991, 784.5), p(962.5, 813), p(931, 824.5), p(931, 858.5), p(945.5, 879), p(991.5, 878), p(1038.5, 866), p(1059.5, 854), p(1075.5, 856), p(1096.5, 848), p(1162.5, 853), p(1213, 849.5), p(1220, 833.5), p(1211, 823.5), p(1207, 804.5), p(1216, 782.5), p(1210.5, 738)],
  30: [p(1327.5, 127), p(1322.5, 135), p(1294.5, 144), p(1251.5, 150), p(1235.5, 157), p(1175.5, 170), p(1172, 173.5), p(1172, 184.5), p(1176, 200.5), p(1176, 233.5), p(1181.5, 236), p(1203.5, 235), p(1210.5, 232), p(1252.5, 233), p(1348.5, 228), p(1370.5, 224), p(1372, 215.5), p(1366, 192.5), p(1361, 150.5), p(1346.5, 135)],
  31: [p(1372.5, 227), p(1354.5, 232), p(1255.5, 236), p(1243.5, 240), p(1190.5, 239), p(1181.5, 243), p(1179, 249.5), p(1182, 287.5), p(1180, 305.5), p(1184.5, 309), p(1199.5, 309), p(1358.5, 299), p(1368.5, 301), p(1385.5, 311), p(1382, 301.5), p(1382, 281.5), p(1377, 267.5), p(1379, 256.5), p(1373, 241.5)],
  32: [p(1367.5, 305), p(1187.5, 314), p(1184, 318.5), p(1188, 367.5), p(1203.5, 384), p(1223.5, 381), p(1228.5, 375), p(1232.5, 375), p(1237.5, 381), p(1252.5, 383), p(1288.5, 378), p(1329.5, 379), p(1335.5, 376), p(1384.5, 373), p(1381, 334.5), p(1387, 316.5)],
  33: [p(1350.5, 379), p(1329.5, 383), p(1191.5, 390), p(1190, 415.5), p(1194, 425.5), p(1192, 443.5), p(1196, 459.5), p(1207.5, 461), p(1217.5, 454), p(1227.5, 460), p(1328.5, 456), p(1335.5, 452), p(1364.5, 454), p(1374.5, 444), p(1392.5, 443), p(1396, 434.5), p(1393, 428.5), p(1393, 402.5), p(1389, 384.5), p(1380.5, 379)],
  34: [p(1335.5, 457), p(1328.5, 460), p(1199.5, 467), p(1197, 469.5), p(1197, 490.5), p(1201, 540.5), p(1251.5, 540), p(1256.5, 539), p(1263.5, 530), p(1274.5, 537), p(1367.5, 533), p(1372.5, 526), p(1383.5, 528), p(1392.5, 523), p(1404.5, 522), p(1415, 502.5), p(1405, 494.5), p(1399.5, 461), p(1372.5, 457), p(1360.5, 460)],
  35: [p(1382.5, 533), p(1367.5, 537), p(1202.5, 546), p(1200, 573.5), p(1206, 594.5), p(1209, 621.5), p(1205, 634.5), p(1216.5, 639), p(1246.5, 633), p(1290.5, 633), p(1295, 629.5), p(1297, 614.5), p(1302.5, 610), p(1326.5, 607), p(1363.5, 609), p(1396.5, 593), p(1408, 582.5), p(1420, 561.5), p(1421, 543.5), p(1391.5, 533)],
  36: [p(1306.5, 624), p(1299.5, 625), p(1292.5, 637), p(1223.5, 642), p(1213, 648.5), p(1211, 669.5), p(1219.5, 750), p(1332.5, 731), p(1347.5, 725), p(1393.5, 730), p(1422, 701.5), p(1403.5, 683), p(1385.5, 685), p(1383, 698.5), p(1374.5, 703), p(1370, 697.5), p(1370.5, 675), p(1313.5, 678), p(1310, 674.5), p(1310, 624.5)],
  37: [p(1422.5, 690), p(1426, 701.5), p(1393.5, 734), p(1347.5, 730), p(1219.5, 755), p(1217, 790.5), p(1226, 842.5), p(1263.5, 843), p(1280.5, 849), p(1326.5, 835), p(1338.5, 826), p(1350.5, 829), p(1370.5, 823), p(1378.5, 816), p(1433.5, 817), p(1528.5, 783), p(1530, 751.5), p(1496.5, 690)],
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
 * Ahora vale 0: los polígonos ya están calculados sobre el borde del arbusto
 * (segmentación + dilatación de 6 px), así que el relleno debe llegar hasta
 * ese borde sin erosión adicional. Antes valía 8 y se aplicaba con una máscara
 * SVG; eso dejaba el color a media franja de césped en los lotes 36 y 37.
 * Se mantiene la constante (y la máscara del componente) para no romper la API
 * ni los enlaces/documentación que la mencionan, pero con 0 no recorta nada.
 */
export const INSET_RELLENO = 0
