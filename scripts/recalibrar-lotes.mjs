/**
 * Recalibración de los polígonos del masterplan de Montebello.
 *
 * Método (imagen `public/img/montebello/plano-limpio.jpg`, 1600×1065):
 *
 *  1. Luminancia L = 0.299R + 0.587G + 0.114B.
 *  2. Barrera = seto. En este render el seto tiene dos partes: el cuerpo en
 *     sombra (L < 35) y el borde superior iluminado por el sol (L > 162, más
 *     brillante que el césped, que ronda L 110–156 y en la bahía llega a 156).
 *     Marcar solo lo oscuro deja huecos de 1 px por donde el flood fill se
 *     escapa; por eso la barrera usa la banda completa y se dilata 2 px.
 *     También son barrera la calle/cordón (gris poco saturado) y la piscina.
 *  3. Siembra: todos los píxeles de césped dentro del polígono vigente (no solo
 *     el centroide; así las sombras de árboles no dejan bolsones sin sembrar).
 *  4. Flood fill BFS 4-vecinos sobre los píxeles no-seto, acotado a una caja
 *     alrededor del polígono vigente (evita que un hueco del seto una dos
 *     lotes o se escape al césped exterior).
 *  5. Partición: si dos lotes se tocan, el píxel se asigna al lote cuya semilla
 *     está más cerca (BFS multi-fuente sobre toda la imagen). Así el borde
 *     compartido cae en el centro del seto y ningún relleno invade al vecino.
 *  6. Relleno de huecos, dilatación de 6 px (disco) para llegar al borde del
 *     arbusto, suavizado gaussiano y erosión de 2 px para que los polígonos
 *     vecinos no se solapen, y recorte final con el mapa de vecino más cercano.
 *  7. Contorno por marching squares, simplificación RDP (ε ≈ 2 px) y límite de
 *     4–20 vértices.
 *
 * Uso: node --experimental-strip-types scripts/recalibrar-lotes.mjs
 */
import sharp from 'sharp'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { FORMAS_LOTES } from '../src/components/sections/masterplan-montebello/geo.ts'
import { lotes } from '../src/data/lotes.ts'

const RAIZ = fileURLToPath(new URL('..', import.meta.url))
const SRC = `${RAIZ}public/img/montebello/plano-limpio.jpg`
const SALIDA = `${RAIZ}.tmp-lotes`
fs.mkdirSync(SALIDA, { recursive: true })

const P = {
  oscuro: Number(process.env.OSCURO ?? 35), // cuerpo del seto en sombra
  brillo: Number(process.env.BRILLO ?? 162), // borde superior del seto (el césped al sol llega a ~156)
  dilBarrera: Number(process.env.DILB ?? 2), // cierra los huecos de 1–2 px del borde especular
  margen: 30, // caja de búsqueda alrededor del polígono vigente
  margenLote: { 37: 70, 36: 45, 35: 40, 29: 40 },
  cierre: Number(process.env.CIERRE ?? 10), // cierre morfológico: suaviza bordes
  dilFill: 6, // dilatación para llegar al borde del arbusto
  erosion: 2, // separa 2 px por lado los polígonos vecinos (evita astillas)
  rdp: 2, // epsilon inicial (RDP)
  maxVertices: 20,
}

// ── Imagen y luminancia ─────────────────────────────────────────────────────
const { data, info } = await sharp(SRC).raw().toBuffer({ resolveWithObject: true })
const W = info.width
const H = info.height
const C = info.channels
const L = new Float32Array(W * H)
for (let i = 0, p = 0; i < data.length; i += C, p++) {
  L[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
}

// ── Calle / concreto: gris poco saturado (nunca se pinta) ───────────────────
const gris = new Uint8Array(W * H)
for (let p = 0, i = 0; p < W * H; p++, i += C) {
  const r = data[i]
  const g = data[i + 1]
  const b = data[i + 2]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  // Asfalto, cordón y losas: gris poco saturado.
  if (max - min < 26 && L[p] > 115) gris[p] = 1
  // Agua de la piscina del bay: azulada.
  if (b > r + 8 && b > g - 2) gris[p] = 1
}

// ── Barrera (seto) ──────────────────────────────────────────────────────────
let barrera = new Uint8Array(W * H)
for (let p = 0; p < W * H; p++) barrera[p] = L[p] < P.oscuro || L[p] > P.brillo || gris[p] ? 1 : 0
for (let d = 0; d < P.dilBarrera; d++) {
  const next = barrera.slice()
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (barrera[y * W + x]) continue
      let toca = false
      for (let dy = -1; dy <= 1 && !toca; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx
          const ny = y + dy
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && barrera[ny * W + nx]) {
            toca = true
            break
          }
        }
      }
      if (toca) next[y * W + x] = 1
    }
  }
  barrera = next
}

function dentro(poly, x, y) {
  let d = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const b = poly[j]
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) d = !d
  }
  return d
}

function caja(poly) {
  const xs = poly.map((p) => p.x)
  const ys = poly.map((p) => p.y)
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

/**
 * Celdas manuales para los lotes de la bahía (35–37): el flood fill solo puede
 * crecer dentro de estas celdas. Siguen el borde exterior de los setos y
 * eliminan los escapes hacia el aparcamiento del bay o hacia el césped
 * exterior, que es donde el render tiene huecos en el seto.
 */
const CELDAS = {
  35: [
    [1190, 525], [1400, 518], [1432, 552], [1432, 606], [1392, 622], [1362, 652], [1198, 662],
  ],
  36: [
    [1192, 632], [1312, 622], [1312, 676], [1396, 672], [1424, 700], [1424, 744], [1196, 762],
  ],
  37: [
    [1192, 732], [1348, 718], [1352, 688], [1498, 688], [1532, 752], [1532, 822], [1478, 858],
    [1400, 874], [1320, 884], [1240, 890], [1204, 876],
  ],
}
for (const clave of Object.keys(CELDAS)) {
  CELDAS[clave] = CELDAS[clave].map(([x, y]) => ({ x, y }))
}

// ── Semillas: césped dentro del polígono vigente ────────────────────────────
const numeros = Object.keys(FORMAS_LOTES).map(Number).sort((a, b) => a - b)
const infoLotes = new Map()
for (const n of numeros) {
  const poly = FORMAS_LOTES[n]
  const b = caja(poly)
  const semillas = []
  for (let y = Math.floor(b.y0); y <= Math.ceil(b.y1); y++) {
    for (let x = Math.floor(b.x0); x <= Math.ceil(b.x1); x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue
      if (barrera[y * W + x]) continue
      if (!dentro(poly, x + 0.5, y + 0.5)) continue
      semillas.push(y * W + x)
    }
  }
  infoLotes.set(n, { poly, b, semillas })
}

// ── Vecino más cercano (BFS multi-fuente sobre toda la imagen) ───────────────
const cercano = new Int16Array(W * H).fill(-1)
{
  const cola = new Int32Array(W * H)
  let head = 0
  let tail = 0
  for (const n of numeros) {
    for (const p of infoLotes.get(n).semillas) {
      if (cercano[p] === -1) {
        cercano[p] = n
        cola[tail++] = p
      }
    }
  }
  while (head < tail) {
    const q = cola[head++]
    const x = q % W
    const y = (q - x) / W
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
        const k = ny * W + nx
        if (cercano[k] === -1) {
          cercano[k] = cercano[q]
          cola[tail++] = k
        }
      }
    }
  }
}

// ── Flood fill por lote ─────────────────────────────────────────────────────
const rellenos = new Map()
for (const n of numeros) {
  const { b, semillas } = infoLotes.get(n)
  const celda = CELDAS[n]
  const cajaBase = celda ? caja(celda) : b
  const margen = celda ? 18 : (P.margenLote[n] ?? P.margen)
  const x0 = Math.max(0, Math.floor(cajaBase.x0 - margen))
  const x1 = Math.min(W - 1, Math.ceil(cajaBase.x1 + margen))
  const y0 = Math.max(0, Math.floor(cajaBase.y0 - margen))
  const y1 = Math.min(H - 1, Math.ceil(cajaBase.y1 + margen))
  const w = x1 - x0 + 1
  const h = y1 - y0 + 1
  const idx = (x, y) => (y - y0) * w + (x - x0)
  const visto = new Uint8Array(w * h)
  const cola = new Int32Array(w * h)
  let head = 0
  let tail = 0
  for (const p of semillas) {
    const x = p % W
    const y = (p - x) / W
    if (x < x0 || x > x1 || y < y0 || y > y1) continue
    const k = idx(x, y)
    if (!visto[k]) {
      visto[k] = 1
      cola[tail++] = k
    }
  }
  if (tail === 0) throw new Error(`lote ${n}: sin semillas`)
  while (head < tail) {
    const q = cola[head++]
    const lx = q % w
    const ly = (q - lx) / w
    const x = lx + x0
    const y = ly + y0
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx
      const ny = y + dy
      if (nx < x0 || nx > x1 || ny < y0 || ny > y1) continue
      const k = idx(nx, ny)
      if (celda && !dentro(celda, nx + 0.5, ny + 0.5)) continue
      if (!visto[k] && !barrera[ny * W + nx]) {
        visto[k] = 1
        cola[tail++] = k
      }
    }
  }
  rellenos.set(n, { x0, y0, w, h, visto })
}

// ── Partición: resolver solapes por cercanía de semilla ─────────────────────
{
  const owner = new Int16Array(W * H).fill(-1)
  const conflicto = new Uint8Array(W * H)
  for (const n of numeros) {
    const { x0, y0, w, h, visto } = rellenos.get(n)
    for (let ly = 0; ly < h; ly++) {
      for (let lx = 0; lx < w; lx++) {
        if (!visto[ly * w + lx]) continue
        const p = (y0 + ly) * W + (x0 + lx)
        if (owner[p] === -1) owner[p] = n
        else if (owner[p] !== n) conflicto[p] = 1
      }
    }
  }
  for (let p = 0; p < W * H; p++) {
    if (!conflicto[p]) continue
    const c = cercano[p]
    if (c !== -1) owner[p] = c
  }
  for (const n of numeros) {
    const { x0, y0, w, h, visto } = rellenos.get(n)
    for (let ly = 0; ly < h; ly++) {
      for (let lx = 0; lx < w; lx++) {
        const p = (y0 + ly) * W + (x0 + lx)
        if (visto[ly * w + lx] && owner[p] !== n) visto[ly * w + lx] = 0
      }
    }
  }
}

// ── Morfología sobre la ventana local ───────────────────────────────────────
function offsets(radio) {
  const out = []
  for (let dy = -radio; dy <= radio; dy++) {
    for (let dx = -radio; dx <= radio; dx++) {
      if (dx * dx + dy * dy <= radio * radio) out.push([dx, dy])
    }
  }
  return out
}
const discoDil = offsets(P.dilFill)
const discoCierre = offsets(P.cierre)
const discoErosion = offsets(P.erosion)

function rellenarHuecos(visto, w, h) {
  const fondo = new Uint8Array(w * h)
  const cola = new Int32Array(w * h)
  let head = 0
  let tail = 0
  const mete = (x, y) => {
    const k = y * w + x
    if (!fondo[k] && !visto[k]) {
      fondo[k] = 1
      cola[tail++] = k
    }
  }
  for (let x = 0; x < w; x++) {
    mete(x, 0)
    mete(x, h - 1)
  }
  for (let y = 0; y < h; y++) {
    mete(0, y)
    mete(w - 1, y)
  }
  while (head < tail) {
    const q = cola[head++]
    const x = q % w
    const y = (q - x) / w
    if (x > 0) mete(x - 1, y)
    if (x < w - 1) mete(x + 1, y)
    if (y > 0) mete(x, y - 1)
    if (y < h - 1) mete(x, y + 1)
  }
  for (let k = 0; k < w * h; k++) if (!fondo[k]) visto[k] = 1

  // Componentes conexas: informar si quedan islas
  const vistoComp = new Uint8Array(w * h)
  let comps = 0
  let mayor = 0
  for (let k = 0; k < w * h; k++) {
    if (!visto[k] || vistoComp[k]) continue
    comps++
    let area = 0
    let hh = 0
    let tt = 0
    const c2 = new Int32Array(w * h)
    c2[tt++] = k
    vistoComp[k] = 1
    while (hh < tt) {
      const q = c2[hh++]
      const x = q % w
      const y = (q - x) / w
      area++
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
        const kk = ny * w + nx
        if (visto[kk] && !vistoComp[kk]) {
          vistoComp[kk] = 1
          c2[tt++] = kk
        }
      }
    }
    if (area > mayor) mayor = area
  }
  return { comps, mayor }
}

function cerrar(visto, w, h, offs) {
  const dilatado = dilatar(visto, w, h, offs)
  const out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!dilatado[y * w + x]) continue
      let dentro = true
      for (const [dx, dy] of offs) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || !dilatado[ny * w + nx]) {
          dentro = false
          break
        }
      }
      if (dentro) out[y * w + x] = 1
    }
  }
  return out
}

function erosionar(visto, w, h, offs) {
  const out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!visto[y * w + x]) continue
      let dentro = true
      for (const [dx, dy] of offs) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || !visto[ny * w + nx]) {
          dentro = false
          break
        }
      }
      if (dentro) out[y * w + x] = 1
    }
  }
  return out
}

function suavizar(visto, w, h) {
  // Gaussiano separable [1,4,6,4,1]/16 y umbral 0.5: quita los dientes de 2–4 px
  // que deja la textura del seto sin mover el borde.
  const k = [1, 4, 6, 4, 1]
  const norm = 16
  let a = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) a[i] = visto[i]
  let b = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0
      for (let d = -2; d <= 2; d++) {
        const nx = Math.min(w - 1, Math.max(0, x + d))
        s += a[y * w + nx] * k[d + 2]
      }
      b[y * w + x] = s / norm
    }
  }
  const c = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0
      for (let d = -2; d <= 2; d++) {
        const ny = Math.min(h - 1, Math.max(0, y + d))
        s += b[ny * w + x] * k[d + 2]
      }
      c[y * w + x] = s / norm
    }
  }
  const out = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) out[i] = c[i] >= 0.5 ? 1 : 0
  return out
}

function dilatar(visto, w, h, offs) {
  const out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!visto[y * w + x]) continue
      for (const [dx, dy] of offs) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
        out[ny * w + nx] = 1
      }
    }
  }
  return out
}

// ── Contorno: marching squares + RDP ────────────────────────────────────────
function contorno(visto, w, h) {
  // Segmentos en coordenadas de esquina (medios píxeles), tabla de 16 casos.
  const segmentos = []
  const val = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : visto[y * w + x])
  for (let y = -1; y < h; y++) {
    for (let x = -1; x < w; x++) {
      const a = val(x, y)
      const b = val(x + 1, y)
      const c = val(x + 1, y + 1)
      const d = val(x, y + 1)
      const caso = a | (b << 1) | (c << 2) | (d << 3)
      if (caso === 0 || caso === 15) continue
      const T = [x + 1, y + 0.5] // borde superior (entre a y b)
      const R = [x + 1.5, y + 1] // borde derecho
      const B = [x + 1, y + 1.5] // borde inferior
      const L = [x + 0.5, y + 1] // borde izquierdo
      const seg = (p, q) => segmentos.push([p, q])
      switch (caso) {
        case 1:
        case 14:
          seg(L, T)
          break
        case 2:
        case 13:
          seg(T, R)
          break
        case 3:
        case 12:
          seg(L, R)
          break
        case 4:
        case 11:
          seg(R, B)
          break
        case 6:
        case 9:
          seg(T, B)
          break
        case 7:
        case 8:
          seg(L, B)
          break
        case 5:
          seg(L, T)
          seg(R, B)
          break
        case 10:
          seg(T, R)
          seg(L, B)
          break
      }
    }
  }
  // Unir segmentos en bucles
  const clave = (p) => `${Math.round(p[0] * 2)},${Math.round(p[1] * 2)}`
  const mapa = new Map()
  for (const [p, q] of segmentos) {
    const kp = clave(p)
    const kq = clave(q)
    if (!mapa.has(kp)) mapa.set(kp, [])
    if (!mapa.has(kq)) mapa.set(kq, [])
    mapa.get(kp).push(q)
    mapa.get(kq).push(p)
  }
  const usados = new Set()
  const bucles = []
  for (const [p, q] of segmentos) {
    const k = `${clave(p)}|${clave(q)}`
    const kr = `${clave(q)}|${clave(p)}`
    if (usados.has(k) || usados.has(kr)) continue
    const puntos = [p]
    usados.add(k)
    let actual = q
    let anterior = p
    for (let guardia = 0; guardia < segmentos.length + 5; guardia++) {
      puntos.push(actual)
      const vecinos = mapa.get(clave(actual)) ?? []
      let siguiente = null
      for (const v of vecinos) {
        const kk = `${clave(actual)}|${clave(v)}`
        const krr = `${clave(v)}|${clave(actual)}`
        if (usados.has(kk) || usados.has(krr)) continue
        if (clave(v) === clave(anterior) && vecinos.length > 1) continue
        siguiente = v
        break
      }
      if (!siguiente) break
      usados.add(`${clave(actual)}|${clave(siguiente)}`)
      anterior = actual
      actual = siguiente
      if (clave(actual) === clave(puntos[0]) && puntos.length > 3) break
    }
    if (puntos.length >= 4) bucles.push(puntos)
  }
  if (!bucles.length) return []
  const area = (pts) => {
    let s = 0
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      const q = pts[(i + 1) % pts.length]
      s += p[0] * q[1] - q[0] * p[1]
    }
    return Math.abs(s / 2)
  }
  bucles.sort((a, b) => area(b) - area(a))
  return bucles[0]
}

function rdp(pts, eps) {
  if (pts.length < 3) return pts
  const [a] = pts
  const b = pts[pts.length - 1]
  let idx = -1
  let dmax = 0
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const den = Math.hypot(dx, dy) || 1
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]
    const d = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / den
    if (d > dmax) {
      dmax = d
      idx = i
    }
  }
  if (dmax > eps && idx > 0) {
    const izq = rdp(pts.slice(0, idx + 1), eps)
    const der = rdp(pts.slice(idx), eps)
    return izq.slice(0, -1).concat(der)
  }
  return [a, b]
}

function simplificar(pts, eps, maxV) {
  // El contorno es cerrado: se abre en el punto más lejano al primero para
  // que RDP no una los extremos con una recta falsa.
  const primero = pts[0]
  let lejano = 1
  let dmax = -1
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - primero[0], pts[i][1] - primero[1])
    if (d > dmax) {
      dmax = d
      lejano = i
    }
  }
  const a = pts.slice(0, lejano + 1)
  const b = pts.slice(lejano).concat([pts[0]])
  let salida = rdp(a, eps).slice(0, -1).concat(rdp(b, eps).slice(0, -1))
  const quitar = (arr) =>
    arr.filter((p, i) => {
      const q = arr[(i + arr.length - 1) % arr.length]
      return Math.abs(p[0] - q[0]) > 0.01 || Math.abs(p[1] - q[1]) > 0.01
    })
  salida = quitar(salida)
  let e = eps
  while (salida.length > maxV && e < 20) {
    e += 0.5
    salida = quitar(
      rdp(a, e)
        .slice(0, -1)
        .concat(rdp(b, e).slice(0, -1)),
    )
  }
  if (process.env.DEBUG_SIMPL) console.log(`  simplificar: bruto=${pts.length} eps=${e.toFixed(1)} final=${salida.length}`)
  return salida
}

// ── Procesar cada lote ──────────────────────────────────────────────────────
const generados = {}
const estadisticas = []
for (const n of numeros) {
  const { x0, y0, w, h, visto } = rellenos.get(n)
  const celda = CELDAS[n]
  const areaInicial = visto.reduce((s, v) => s + v, 0)
  const { comps } = rellenarHuecos(visto, w, h)
  const cerrado = cerrar(visto, w, h, discoCierre)
  const dilatado = dilatar(cerrado, w, h, discoDil)

  // Recorte por vecino más cercano y por brillo de calle (nunca pintar calle)
  const final = new Uint8Array(w * h)
  for (let ly = 0; ly < h; ly++) {
    for (let lx = 0; lx < w; lx++) {
      if (!dilatado[ly * w + lx]) continue
      const x = x0 + lx
      const y = y0 + ly
      const p = y * W + x
      if (cercano[p] !== n) continue
      if (L[p] > 172) continue
      if (celda && !dentro(celda, x + 0.5, y + 0.5)) continue
      // Césped/calle: no pintar fuera del área útil (evita el cordón)
      final[ly * w + lx] = 1
    }
  }

  if (process.env.DUMP === String(n)) {
    let clipCercano = 0
    let clipBrillo = 0
    let pintados = 0
    let enDil = 0
    for (let ly = 0; ly < h; ly++) {
      for (let lx = 0; lx < w; lx++) {
        if (dilatado[ly * w + lx]) enDil++
        if (!dilatado[ly * w + lx]) continue
        const x = x0 + lx
        const y = y0 + ly
        const p = y * W + x
        if (cercano[p] !== n) clipCercano++
        else if (L[p] > 172) clipBrillo++
        else pintados++
      }
    }
    console.log(
      `DUMP lote ${n}: semillas=${infoLotes.get(n).semillas.length} enDil=${enDil} clipCercano=${clipCercano} clipBrillo=${clipBrillo} pintados=${pintados} window=${x0},${y0},${w},${h}`,
    )
    const dbg = Buffer.alloc(w * h * 3)
    for (let ly = 0; ly < h; ly++) {
      for (let lx = 0; lx < w; lx++) {
        const k = (ly * w + lx) * 3
        const esFinal = final[ly * w + lx]
        dbg[k] = esFinal ? 255 : 45
        dbg[k + 1] = esFinal ? 0 : 45
        dbg[k + 2] = esFinal ? 220 : 45
      }
    }
    await sharp(dbg, { raw: { width: w, height: h, channels: 3 } })
      .resize({ width: w * 3 })
      .toFile(`${SALIDA}/dump-${n}.png`)
  }

  const pts = contorno(erosionar(suavizar(final, w, h), w, h, discoErosion), w, h)
  if (!pts.length) throw new Error(`lote ${n}: contorno vacío`)
  const simple = simplificar(pts, P.rdp, P.maxVertices)
  const puntos = simple.map(([x, y]) => ({ x: Math.round((x0 + x) * 10) / 10, y: Math.round((y0 + y) * 10) / 10 }))
  generados[n] = puntos

  let area = 0
  for (let i = 0; i < puntos.length; i++) {
    const a = puntos[i]
    const b = puntos[(i + 1) % puntos.length]
    area += a.x * b.y - b.x * a.y
  }
  area = Math.abs(area / 2)
  const antigua = caja(FORMAS_LOTES[n])
  const areaVieja = Math.abs(
    FORMAS_LOTES[n].reduce((s, a, i) => {
      const b = FORMAS_LOTES[n][(i + 1) % FORMAS_LOTES[n].length]
      return s + a.x * b.y - b.x * a.y
    }, 0) / 2,
  )
  estadisticas.push({
    n,
    vertices: puntos.length,
    area: Math.round(area),
    areaVieja: Math.round(areaVieja),
    ratio: +(area / areaVieja).toFixed(2),
    comps,
    bbox: `${Math.round(Math.min(...puntos.map((p) => p.x)))},${Math.round(Math.min(...puntos.map((p) => p.y)))} → ${Math.round(Math.max(...puntos.map((p) => p.x)))},${Math.round(Math.max(...puntos.map((p) => p.y)))}`,
    areaInicial,
  })
}

console.log('lote | vért | área | áreaVieja | ratio | comp | bbox')
for (const e of estadisticas) {
  console.log(
    `${String(e.n).padStart(2)} | ${String(e.vertices).padStart(4)} | ${String(e.area).padStart(6)} | ${String(e.areaVieja).padStart(8)} | ${String(e.ratio).padStart(5)} | ${String(e.comps).padStart(3)} | ${e.bbox}`,
  )
}
const verts = estadisticas.reduce((s, e) => s + e.vertices, 0)
console.log(`\nTotal vértices: ${verts} · media ${(verts / 37).toFixed(1)} · máx ${Math.max(...estadisticas.map((e) => e.vertices))}`)

fs.writeFileSync(`${SALIDA}/poligonos.json`, JSON.stringify(generados, null, 2))
fs.writeFileSync(`${SALIDA}/estadisticas.json`, JSON.stringify(estadisticas, null, 2))
console.log(`\nJSON: ${SALIDA}/poligonos.json`)

// ── Overlay de validación ───────────────────────────────────────────────────
const estados = new Map(lotes.map((l) => [l.numero, l.estado]))
const color = {
  Vendido: 'rgba(239,35,35,0.45)',
  Disponible: 'rgba(163,230,53,0.45)',
  Reservado: 'rgba(245,158,11,0.45)',
}
function svgOverlay(ancho, alto, viewBox, etiquetas = true) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="${viewBox}">`
  for (const [n, pts] of Object.entries(generados)) {
    const d = pts.map((p) => `${p.x},${p.y}`).join(' ')
    s += `<polygon points="${d}" fill="${color[estados.get(Number(n))] ?? 'rgba(0,229,255,0.35)'}" stroke="rgba(255,255,255,0.85)" stroke-width="0.8" stroke-linejoin="round"/>`
    if (etiquetas) {
      const cx = pts.reduce((sum, p) => sum + p.x, 0) / pts.length
      const cy = pts.reduce((sum, p) => sum + p.y, 0) / pts.length
      s += `<text x="${cx}" y="${cy}" font-family="sans-serif" font-size="15" font-weight="bold" fill="#fff" text-anchor="middle" paint-order="stroke" stroke="#000" stroke-width="2.5">${n}</text>`
    }
  }
  return Buffer.from(s + '</svg>')
}

async function preview(nombre, l, t, w, h, z) {
  const overlay = await sharp(SRC).composite([{ input: svgOverlay(W, H, `0 0 ${W} ${H}`) }]).png().toBuffer()
  let img = sharp(overlay)
  if (l !== 0 || t !== 0 || w !== W || h !== H) {
    img = img.extract({ left: l, top: t, width: w, height: h })
  }
  if (z !== 1) img = img.resize({ width: Math.round(w * z), kernel: 'lanczos3' })
  await img.jpeg({ quality: 88 }).toFile(`${SALIDA}/${nombre}`)
}

await preview('overlay-completo.jpg', 0, 0, W, H, 1)
await preview('overlay-27.jpg', 880, 500, 420, 260, 2)
await preview('overlay-36-37.jpg', 1080, 560, 480, 360, 2)
await preview('overlay-27-36-37.jpg', 900, 500, 660, 440, 2)
console.log('Overlays en', SALIDA)
