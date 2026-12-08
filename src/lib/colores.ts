import type { ColoresProyecto } from '~/config/proyectos'

type RGB = { r: number; g: number; b: number }

function hexARgb(hex: string): RGB {
  const limpio = hex.replace('#', '').trim()
  const completo =
    limpio.length === 3
      ? limpio
          .split('')
          .map((c) => c + c)
          .join('')
      : limpio.padEnd(6, '0').slice(0, 6)

  return {
    r: parseInt(completo.slice(0, 2), 16),
    g: parseInt(completo.slice(2, 4), 16),
    b: parseInt(completo.slice(4, 6), 16),
  }
}

function rgbAHex({ r, g, b }: RGB): string {
  const componente = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
  return `#${componente(r)}${componente(g)}${componente(b)}`
}

/** Mezcla un color con blanco. `cantidad` va de 0 a 1. */
export function aclarar(hex: string, cantidad: number): string {
  const { r, g, b } = hexARgb(hex)
  return rgbAHex({
    r: r + (255 - r) * cantidad,
    g: g + (255 - g) * cantidad,
    b: b + (255 - b) * cantidad,
  })
}

/** Mezcla un color con negro. `cantidad` va de 0 a 1. */
export function oscurecer(hex: string, cantidad: number): string {
  const { r, g, b } = hexARgb(hex)
  return rgbAHex({ r: r * (1 - cantidad), g: g * (1 - cantidad), b: b * (1 - cantidad) })
}

/**
 * Traduce los dos colores de marca del proyecto a los tokens semánticos que
 * usan los componentes (nombres heredados de la plantilla original).
 *
 * Se inyecta como `<style>` después de la hoja de Tailwind, así que pisa los
 * valores de `@theme` sin necesidad de rebuild.
 */
export function tokensMarca(colores: ColoresProyecto): Record<string, string> {
  const { primario, secundario } = colores

  return {
    '--color-verde': primario,
    '--color-verde-claro': aclarar(primario, 0.12),
    '--color-verde-oscuro': oscurecer(primario, 0.62),
    '--color-oro': secundario,
    '--color-oro-claro': aclarar(secundario, 0.3),
    // Neutros cálidos que funcionan con cualquier marca.
    '--color-arena': '#e2e8df',
    '--color-arena-oscura': '#c3cfbd',
    '--color-carbono': '#10201d',
  }
}

export function cssTokensMarca(colores: ColoresProyecto): string {
  const tokens = Object.entries(tokensMarca(colores))
    .map(([clave, valor]) => `${clave}:${valor};`)
    .join('')
  return `:root{${tokens}}`
}
