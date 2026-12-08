import type { Lote } from '~/data/lotes'
import { precioPorM2 } from '~/data/lotes'
import { dimensionesLote } from '~/data/dimensiones'
import {
  DESCUENTO_CONTADO,
  ENTRADA_PORCENTAJE,
  FECHA_ENTREGA_PROYECTO,
  FECHA_LIMITE_CUOTAS,
} from '~/data/financiamiento'
import { sitio } from '~/data/site'
import { formatoM2, formatoMoneda, formatoPrecioM2 } from '~/lib/format'

export function descargarFicha(lote: Lote) {
  const entrada = lote.precioTotal * ENTRADA_PORCENTAJE
  const saldo = lote.precioTotal - entrada
  const contado = lote.precioTotal * (1 - DESCUENTO_CONTADO)
  const dims = dimensionesLote(lote.numero)

  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${sitio.nombre} · Lote ${lote.numero}</title>
<style>
  body { font-family: system-ui, sans-serif; color: #17130c; margin: 0; padding: 32px; }
  .carta { max-width: 620px; margin: 0 auto; border: 1px solid #d0c0a6; border-radius: 16px; overflow: hidden; }
  .cab { background: ${sitio.colores.primario}; color: #fff; padding: 28px 32px; }
  .cab h1 { margin: 0; font-size: 26px; letter-spacing: 1px; }
  .cab p { margin: 6px 0 0; color: #e2e8df; font-size: 14px; }
  .cuerpo { padding: 24px 32px; }
  .fila { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
  .fila span:first-child { color: #666; }
  .fila span:last-child { font-weight: 600; }
  .resaltado { color: ${sitio.colores.secundario}; font-weight: 700; }
  .nota { margin-top: 18px; font-size: 12px; color: #888; line-height: 1.5; }
  .pie { background: ${sitio.colores.primario}; color: #e2e8df; padding: 16px 32px; font-size: 12px; }
</style>
</head>
<body>
  <div class="carta">
    <div class="cab">
      <h1>${sitio.nombre.toUpperCase()}</h1>
      <p>${sitio.direccion}</p>
    </div>
    <div class="cuerpo">
      <h2 style="margin:0 0 8px">Lote ${lote.numero}${lote.esquinero ? ' · Esquinero' : ''}</h2>
      <div class="fila"><span>Bloque</span><span>Bloque ${lote.bloque}</span></div>
      <div class="fila"><span>Área</span><span>${formatoM2(lote.area)} m²</span></div>
      ${
        dims
          ? `<div class="fila"><span>Linderos</span><span>${formatoM2(dims.frente)} × ${formatoM2(dims.fondo)} m</span></div>`
          : ''
      }
      <div class="fila"><span>Precio por m²</span><span>${formatoPrecioM2(precioPorM2(lote))}</span></div>
      <div class="fila"><span>Precio total</span><span class="resaltado">${formatoMoneda(lote.precioTotal)}</span></div>
      <div class="fila"><span>De contado (−3%)</span><span>${formatoMoneda(contado)}</span></div>
      <div class="fila"><span>Entrada (50%)</span><span>${formatoMoneda(entrada)}</span></div>
      <div class="fila"><span>Saldo en cuotas (50%)</span><span>${formatoMoneda(saldo)}</span></div>
      <div class="nota">
        Entrada del 50% y saldo en cuotas flexibles hasta ${FECHA_LIMITE_CUOTAS}; el remanente se
        cancela a la firma de la escritura definitiva. Entrega del proyecto:
        ${FECHA_ENTREGA_PROYECTO}. La entrega se ejecuta al saldar el plan, no por la venta de
        otros lotes.
      </div>
    </div>
    <div class="pie">
      Asesora comercial: ${sitio.asesora} · ${sitio.telefonoMostrar} · ${sitio.web}
    </div>
  </div>
</body>
</html>`

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${sitio.slug}-lote-${lote.numero}.html`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
