export function formatoMoneda(valor: number): string {
  return valor.toLocaleString('es-EC', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
}

export function formatoM2(valor: number): string {
  return valor.toLocaleString('es-EC', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function formatoPrecioM2(valor: number): string {
  return valor.toLocaleString('es-EC', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
