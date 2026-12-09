export function formatoMoneda(valor: number): string {
  return valor.toLocaleString('es-EC', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
}

/** Fecha larga en español: "5 de enero de 2027". */
export function formatoFecha(fecha: Date): string {
  return fecha.toLocaleDateString('es-EC', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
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
