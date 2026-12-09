import { describe, expect, it } from 'vitest'
import { lotes, lotesDisponibles, lotesVendidos, PRECIO_M2, totalLotes } from './lotes'
import {
  FORMAS_LOTES,
  geometriaLote,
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

  it('publica 7 lotes disponibles: los verdes del plano', () => {
    expect(lotesDisponibles).toBe(7)
    expect(lotes.filter((lote) => lote.estado === 'Disponible').map((lote) => lote.numero)).toEqual(
      [7, 10, 11, 13, 14, 20, 25],
    )
  })

  it('cuenta 30 lotes vendidos: es la cifra de "historias reales"', () => {
    expect(lotesVendidos).toBe(30)
    expect(lotesVendidos + lotesDisponibles).toBe(totalLotes)
  })

  it('no existe el lote 38: el "38" del plano era una etiqueta, no un lote', () => {
    expect(lotes.some((lote) => lote.numero === 38)).toBe(false)
    expect(FORMAS_LOTES[38]).toBeUndefined()
    expect(geometriaLote(38)).toBeUndefined()
    expect(Object.keys(FORMAS_LOTES)).toHaveLength(37)
  })
})

describe('geometría del masterplan final (1600 × 879)', () => {
  it('usa la imagen final del cliente con su viewBox exacto', () => {
    expect(PLANO.src).toBe('/img/montebello/masterplan-final.jpg')
    expect(PLANO.ancho).toBe(1600)
    expect(PLANO.alto).toBe(879)
  })

  it('tiene un polígono recto dentro de la imagen para cada lote', () => {
    for (const lote of lotes) {
      const geometria = geometriaLote(lote.numero)
      expect(geometria, `lote ${lote.numero}`).toBeDefined()

      // 4–10 vértices: bordes rectos, sin contornos irregulares.
      expect(geometria!.puntos.length, `lote ${lote.numero}`).toBeGreaterThanOrEqual(4)
      expect(geometria!.puntos.length, `lote ${lote.numero}`).toBeLessThanOrEqual(10)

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

  it('mantiene aristas rectas: sin vértices casi colineales ni lados diminutos', () => {
    for (const lote of lotes) {
      const puntos = FORMAS_LOTES[lote.numero]
      for (let i = 0; i < puntos.length; i++) {
        const a = puntos[i]
        const b = puntos[(i + 1) % puntos.length]
        // Ningún lado menor a 4 px: los vértices sobrantes ya se fusionaron.
        expect(Math.hypot(b.x - a.x, b.y - a.y), `lado ${lote.numero}/${i}`).toBeGreaterThan(4)
      }

      for (let i = 0; i < puntos.length; i++) {
        const a = puntos[(i - 1 + puntos.length) % puntos.length]
        const b = puntos[i]
        const c = puntos[(i + 1) % puntos.length]
        const ux = b.x - a.x
        const uy = b.y - a.y
        const vx = c.x - b.x
        const vy = c.y - b.y
        const seno = Math.abs(ux * vy - uy * vx) / (Math.hypot(ux, uy) * Math.hypot(vx, vy))
        // Cada vértice es una esquina real (más de ~1,7° de giro).
        expect(seno, `colineal ${lote.numero}/${i}`).toBeGreaterThan(0.03)
      }
    }
  })

  it('no superpone lotes: cada centro cae en un solo polígono', () => {
    for (const lote of lotes) {
      const centro = geometriaLote(lote.numero)!.centro
      const contenedores = lotes.filter((otro) => contiene(FORMAS_LOTES[otro.numero], centro))
      expect(contenedores.map((otro) => otro.numero)).toEqual([lote.numero])
    }
  })

  it('los lotes verdes del plano son exactamente los disponibles', () => {
    const disponibles = lotes
      .filter((lote) => lote.estado === 'Disponible')
      .map((lote) => lote.numero)
      .sort((a, b) => a - b)
    expect(disponibles).toEqual([7, 10, 11, 13, 14, 20, 25])
    expect(disponibles).toHaveLength(7)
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

/** Distancia de un punto al segmento ab. */
function distancia(punto: Punto, a: Punto, b: Punto): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const largo = dx * dx + dy * dy
  const t =
    largo === 0
      ? 0
      : Math.max(0, Math.min(1, ((punto.x - a.x) * dx + (punto.y - a.y) * dy) / largo))
  return Math.hypot(punto.x - (a.x + t * dx), punto.y - (a.y + t * dy))
}

/** Muestrea el borde de `a` cada 2 px y devuelve la menor distancia a `b`. */
function separacion(a: Punto[], b: Punto[]): number {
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

describe('separación entre lotes (el arbusto se mantiene visible)', () => {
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

  it('deja el seto a la vista: entre 2 y 26 px entre lotes vecinos', () => {
    for (const [a, b] of [
      [1, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [5, 6],
      [6, 7],
      [8, 9],
      [9, 10],
      [10, 11],
      [12, 13],
      [13, 14],
      [15, 16],
      [17, 18],
      [19, 20],
      [20, 21],
      [22, 23],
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
      const d = Math.min(
        separacion(FORMAS_LOTES[a], FORMAS_LOTES[b]),
        separacion(FORMAS_LOTES[b], FORMAS_LOTES[a]),
      )
      expect(d, `${a}/${b}`).toBeGreaterThan(2)
      // El seto mide 6–14 px; en la curva de la rotonda (6/7) se ensancha.
      expect(d, `${a}/${b}`).toBeLessThan(26)
    }
  })

  it('mantiene la muesca de la bahía en 35, 36 y 37', () => {
    // 35 está encima de 36 en la bahía y 37 debajo; cada uno sigue su seto.
    expect(geometriaLote(35)!.centro.y).toBeLessThan(geometriaLote(36)!.centro.y)
    expect(geometriaLote(36)!.centro.y).toBeLessThan(geometriaLote(37)!.centro.y)
    expect(puntosEnComun(FORMAS_LOTES[35], FORMAS_LOTES[36])).toBe(0)
    expect(puntosEnComun(FORMAS_LOTES[36], FORMAS_LOTES[37])).toBe(0)
    // 36 y 37 son los únicos con esquinas cóncavas marcadas.
    expect(FORMAS_LOTES[36].length).toBeLessThanOrEqual(10)
    expect(FORMAS_LOTES[37].length).toBeLessThanOrEqual(10)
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
      // Un lote de ~300 m² ronda los 9.000–35.000 px² en el plano.
      expect(Math.abs(area / 2), `lote ${lote.numero}`).toBeGreaterThan(8_000)
      expect(Math.abs(area / 2), `lote ${lote.numero}`).toBeLessThan(40_000)
    }
  })
})
