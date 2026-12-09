/**
 * Reglas de tiempo de los carruseles de fotos.
 *
 * Se aíslan del componente para poder probarlas sin DOM: el carrusel real
 * usa `intervaloFoto` para decidir cuánto dura cada diapositiva.
 */

/** Intervalo por defecto entre fotos (3 s). */
export const INTERVALO_POR_DEFECTO = 3000

/** Ningún carrusel debe avanzar más rápido que esto (permite leer el título). */
export const INTERVALO_MINIMO = 500

/**
 * Duración de la diapositiva `indice`.
 *
 * La primera foto del ciclo dura `intervaloPrimero` (4 s en testimonios) y
 * el resto `intervalo` (2 s). Si los valores no son válidos se cae al
 * intervalo por defecto para que el autoplay nunca se acelere por error.
 */
export function intervaloFoto(
  indice: number,
  intervalo: number,
  intervaloPrimero?: number,
): number {
  const base =
    Number.isFinite(intervalo) && intervalo >= INTERVALO_MINIMO
      ? intervalo
      : INTERVALO_POR_DEFECTO

  if (indice !== 0) return base

  const primero =
    typeof intervaloPrimero === 'number' && Number.isFinite(intervaloPrimero)
      ? intervaloPrimero
      : base
  return primero >= INTERVALO_MINIMO ? primero : base
}
