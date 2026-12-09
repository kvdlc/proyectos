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
      // 4–20 vértices: suficiente para seguir el seto sin volver al contorno ruidoso.
      expect(geometria!.puntos.length, `lote ${lote.numero}`).toBeGreaterThanOrEqual(4)
      expect(geometria!.puntos.length, `lote ${lote.numero}`).toBeLessThanOrEqual(20)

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

  it('deja los lotes vecinos a menos de 12 px (sin franjas sin pintar)', () => {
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

    /** Muestrea el borde de `a` cada 2 px y devuelve la menor distancia a `b`. */
    const separacion = (a: Punto[], b: Punto[]): number => {
      let menor = Infinity
      for (let i = 0; i < a.length; i++) {
        const desde = a[i]
        const hasta = a[(i + 1) % a.length]
        const largo = Math.hypot(hasta.x - desde.x, hasta.y - desde.y)
        const pasos = Math.max(1, Math.ceil(largo / 2))
        for (let k = 0; k <= pasos; k++) {
          const punto = {
            x: desde.x + ((hasta.x - desde.x) * k) / pasos,
            y: desde.y + ((hasta.y - desde.y) * k) / pasos,
          }
          for (let j = 0; j < b.length; j++) {
            const d = distancia(punto, b[j], b[(j + 1) % b.length])
            if (d < menor) menor = d
          }
        }
      }
      return menor
    }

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
      const d = Math.min(separacion(FORMAS_LOTES[a], FORMAS_LOTES[b]), separacion(FORMAS_LOTES[b], FORMAS_LOTES[a]))
      expect(d, `${a}/${b}`).toBeLessThan(12)
    }
  })

  it('mantiene el bay de 35 y 36 sin invadirse', () => {
    // 35 está encima de 36 en la bahía; el relleno de cada uno sigue su seto.
    expect(geometriaLote(35)!.centro.y).toBeLessThan(geometriaLote(36)!.centro.y)
    expect(puntosEnComun(FORMAS_LOTES[35], FORMAS_LOTES[36])).toBe(0)
    // 36 y 37 comparten el seto diagonal sin solaparse.
    expect(geometriaLote(36)!.centro.y).toBeLessThan(geometriaLote(37)!.centro.y)
    expect(puntosEnComun(FORMAS_LOTES[36], FORMAS_LOTES[37])).toBe(0)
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

describe('relleno del masterplan (hasta el borde del seto)', () => {
  it('no aplica inset: el relleno llega al borde del polígono', () => {
    // El antiguo INSET_RELLENO = 8 dejaba el color a media franja de césped.
    // Ahora los polígonos ya están segmentados sobre el borde del arbusto.
    expect(INSET_RELLENO).toBe(0)
  })

  it('todos los lotes ocupan una superficie razonable', () => {
    for (const lote of lotes) {
      const puntos = FORMAS_LOTES[lote.numero]
      let area = 0
      for (let i = 0; i < puntos.length; i++) {
        const a = puntos[i]
        const b = puntos[(i + 1) % puntos.length]
        area += a.x * b.y - b.x * a.y
      }
      // Un lote de ~300 m² ronda los 10.000–35.000 px² en el plano.
      expect(Math.abs(area / 2), `lote ${lote.numero}`).toBeGreaterThan(8_000)
      expect(Math.abs(area / 2), `lote ${lote.numero}`).toBeLessThan(40_000)
    }
  })
})
