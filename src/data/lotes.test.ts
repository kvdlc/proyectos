import { describe, expect, it } from 'vitest'
import { lotes, lotesDisponibles, PRECIO_M2, totalLotes } from './lotes'
import {
  etiquetaLote,
  FORMAS_LOTES,
  geometriaLote,
  INSET_RELLENO,
  PLANO,
  type Punto,
} from '../components/sections/masterplan-montebello/geo'

/** Punto dentro de polígono (ray casting), para validar centroides. */
function contiene(poligono: Punto[], punto: Punto): boolean {
  let dentro = false
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const a = poligono[i]
    const b = poligono[j]
    const cruza =
      a.y > punto.y !== b.y > punto.y &&
      punto.x < ((b.x - a.x) * (punto.y - a.y)) / (b.y - a.y) + a.x
    if (cruza) dentro = !dentro
  }
  return dentro
}

describe('catálogo de lotes de Montebello', () => {
  it('tiene 37 lotes numerados del 1 al 37', () => {
    expect(totalLotes).toBe(37)
    expect(lotes.map((lote) => lote.numero)).toEqual(
      Array.from({ length: 37 }, (_, indice) => indice + 1),
    )
  })

  it('calcula el precio de cada lote a 120 USD por m²', () => {
    expect(PRECIO_M2).toBe(120)
    for (const lote of lotes) {
      expect(lote.precioTotal).toBe(lote.area * PRECIO_M2)
    }
  })

  it('publica 7 lotes disponibles', () => {
    expect(lotesDisponibles).toBe(7)
    expect(lotes.filter((lote) => lote.estado === 'Disponible').map((lote) => lote.numero)).toEqual(
      [7, 10, 11, 13, 14, 20, 25],
    )
  })

  it('no existe el lote 38: el "38" del plano es una etiqueta, no un lote', () => {
    expect(lotes.some((lote) => lote.numero === 38)).toBe(false)
    expect(FORMAS_LOTES[38]).toBeUndefined()
    expect(geometriaLote(38)).toBeUndefined()
    expect(Object.keys(FORMAS_LOTES)).toHaveLength(37)
  })

  it('tiene un polígono calcado dentro de la imagen para cada lote', () => {
    expect(PLANO.ancho).toBe(1600)
    expect(PLANO.alto).toBe(1065)

    for (const lote of lotes) {
      const geometria = geometriaLote(lote.numero)
      expect(geometria, `lote ${lote.numero}`).toBeDefined()
      expect(geometria!.puntos.length).toBeGreaterThanOrEqual(4)

      for (const punto of geometria!.puntos) {
        expect(punto.x).toBeGreaterThanOrEqual(0)
        expect(punto.x).toBeLessThanOrEqual(PLANO.ancho)
        expect(punto.y).toBeGreaterThanOrEqual(0)
        expect(punto.y).toBeLessThanOrEqual(PLANO.alto)
      }

      expect(contiene(geometria!.puntos, geometria!.centro), `centro lote ${lote.numero}`).toBe(
        true,
      )
    }
  })

  it('no superpone lotes: cada centro cae en un solo polígono', () => {
    for (const lote of lotes) {
      const centro = geometriaLote(lote.numero)!.centro
      const contenedores = lotes.filter((otro) => contiene(FORMAS_LOTES[otro.numero], centro))
      expect(contenedores.map((otro) => otro.numero)).toEqual([lote.numero])
    }
  })
})

/** Caja envolvente de un polígono. */
function caja(poligono: Punto[]) {
  const xs = poligono.map((punto) => punto.x)
  const ys = poligono.map((punto) => punto.y)
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}

/** Cuenta puntos de una rejilla que caen dentro de ambos polígonos. */
function puntosEnComun(a: Punto[], b: Punto[], paso = 2): number {
  const ca = caja(a)
  const cb = caja(b)
  const x0 = Math.max(ca.x0, cb.x0)
  const x1 = Math.min(ca.x1, cb.x1)
  const y0 = Math.max(ca.y0, cb.y0)
  const y1 = Math.min(ca.y1, cb.y1)
  if (x1 <= x0 || y1 <= y0) return 0

  let cuenta = 0
  for (let y = y0 + 0.37; y < y1; y += paso) {
    for (let x = x0 + 0.41; x < x1; x += paso) {
      if (contiene(a, { x, y }) && contiene(b, { x, y })) cuenta++
    }
  }
  return cuenta
}

describe('malla del masterplan (setos compartidos)', () => {
  it('no deja solapes entre lotes contiguos', () => {
    const numeros = Object.keys(FORMAS_LOTES).map(Number)
    const solapes: string[] = []

    for (let i = 0; i < numeros.length; i++) {
      for (let j = i + 1; j < numeros.length; j++) {
        const comunes = puntosEnComun(FORMAS_LOTES[numeros[i]], FORMAS_LOTES[numeros[j]])
        if (comunes > 0) solapes.push(`${numeros[i]}/${numeros[j]}: ${comunes}`)
      }
    }

    expect(solapes).toEqual([])
  })

  it('comparte la línea de la fila entre lotes vecinos', () => {
    /** Distancia de un punto al segmento ab. */
    const distancia = (punto: Punto, a: Punto, b: Punto) => {
      const dx = b.x - a.x
      const dy = b.y - a.y
      const largo = dx * dx + dy * dy
      const t =
        largo === 0
          ? 0
          : Math.max(0, Math.min(1, ((punto.x - a.x) * dx + (punto.y - a.y) * dy) / largo))
      const px = a.x + t * dx
      const py = a.y + t * dy
      return Math.hypot(punto.x - px, punto.y - py)
    }

    /** Puntos de A que caen sobre el borde de B (tolerancia 0,05 px). */
    const sobreElBorde = (a: Punto[], b: Punto[]) =>
      a.filter((punto) =>
        b.some((desde, indice) => {
          const hasta = b[(indice + 1) % b.length]
          return distancia(punto, desde, hasta) <= 0.05
        }),
      ).length

    for (const [a, b] of [
      [1, 3],
      [2, 3],
      [3, 4],
      [5, 6],
      [6, 7],
      [8, 10],
      [9, 10],
      [15, 17],
      [19, 20],
      [22, 24],
      [23, 24],
      [24, 25],
      [27, 28],
      [28, 29],
      [30, 31],
      [31, 32],
      [33, 34],
      [34, 35],
      [35, 36],
      [36, 37],
    ] as const) {
      const compartidos = Math.max(
        sobreElBorde(FORMAS_LOTES[a], FORMAS_LOTES[b]),
        sobreElBorde(FORMAS_LOTES[b], FORMAS_LOTES[a]),
      )
      expect(compartidos, `${a}/${b}`).toBeGreaterThanOrEqual(2)
    }
  })

  it('mantiene el bay de 35 y 36 sin invadirse', () => {
    const anchoDerecho35 = FORMAS_LOTES[35].filter((punto) => punto.x > 1300)
    const anchoDerecho36 = FORMAS_LOTES[36].filter((punto) => punto.x > 1300)

    expect(Math.max(...anchoDerecho35.map((punto) => punto.y))).toBe(605)
    expect(Math.min(...anchoDerecho36.map((punto) => punto.y))).toBe(680)
    expect(puntosEnComun(FORMAS_LOTES[35], FORMAS_LOTES[36])).toBe(0)
  })

  it('centra el rótulo en el centroide y lo encoge si toca el borde', () => {
    for (const lote of lotes) {
      const geometria = geometriaLote(lote.numero)!
      const etiqueta = etiquetaLote(lote.numero, lote.area)!
      const cajaLote = caja(geometria.puntos)

      expect(etiqueta.x).toBeCloseTo(geometria.centro.x, 6)
      expect(contiene(geometria.puntos, { x: etiqueta.x, y: etiqueta.yNumero })).toBe(true)
      expect(contiene(geometria.puntos, { x: etiqueta.x, y: etiqueta.yArea })).toBe(true)

      expect(etiqueta.yNumero - etiqueta.tamNumero * 0.82).toBeGreaterThan(cajaLote.y0 - 1)
      expect(etiqueta.yArea + etiqueta.tamArea * 0.25).toBeLessThan(cajaLote.y1 + 1)
      expect(etiqueta.tamNumero).toBeGreaterThanOrEqual(13)
      expect(etiqueta.tamArea).toBeGreaterThanOrEqual(8)
    }
  })
})

describe('relleno del masterplan (dentro del seto)', () => {
  it('usa un inset positivo y menor que el lote más angosto', () => {
    // El relleno se erosiona con una máscara SVG de 2×INSET_RELLENO: si el
    // inset creciera demasiado, un lote delgado quedaría sin color.
    expect(INSET_RELLENO).toBeGreaterThanOrEqual(6)
    expect(INSET_RELLENO).toBeLessThanOrEqual(10)

    for (const lote of lotes) {
      const cajaLote = caja(FORMAS_LOTES[lote.numero])
      const ladoMenor = Math.min(cajaLote.x1 - cajaLote.x0, cajaLote.y1 - cajaLote.y0)
      expect(ladoMenor, `lote ${lote.numero}`).toBeGreaterThan(INSET_RELLENO * 4)
    }
  })
})
