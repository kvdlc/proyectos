/**
 * Utilidades puras del formulario de leads.
 *
 * Viven fuera de `src/server/lead.ts` para poder probarlas con Vitest sin
 * levantar la server function de TanStack Start, y fuera de `LeadForm.tsx`
 * para que el componente y el servidor compartan exactamente las mismas
 * reglas.
 */

/**
 * Motivos de contacto del formulario principal.
 *
 * Sustituyen al antiguo select de presupuesto: el equipo comercial necesita
 * saber **qué quiere** el lead (WhatsApp, llamada o visita) más que cuánto
 * piensa gastar. Editar aquí actualiza el select, el mensaje del lead y el
 * fallback de WhatsApp.
 */
export const MOTIVOS_CONTACTO = [
  'Quiero información por WhatsApp',
  'Quiero que me llamen',
  'Quiero visitar el lote',
] as const

export type MotivoContacto = (typeof MOTIVOS_CONTACTO)[number]

/** Largo máximo del campo `mensaje` que acepta la API de Blis Corp. */
export const MENSAJE_MAX = 1000

/**
 * Compone el `mensaje` que viaja al CRM: primero el motivo del contacto y
 * después el texto libre del usuario. Devuelve una sola cadena de hasta
 * `MENSAJE_MAX` caracteres, porque la API rechaza mensajes más largos.
 */
export function componerMensajeLead(
  motivo?: string | null,
  mensaje?: string | null,
): string {
  const motivoLimpio = (motivo ?? '').trim()
  const mensajeLimpio = (mensaje ?? '').trim()
  const partes = [
    motivoLimpio ? `Motivo del contacto: ${motivoLimpio}.` : '',
    mensajeLimpio,
  ].filter(Boolean)
  return partes.join(' ').slice(0, MENSAJE_MAX).trim()
}

/**
 * El endpoint histórico de Blis Corp exige `presupuesto`. La landing ya no
 * pregunta el presupuesto, así que se envía el valor neutro "No definido".
 */
export function normalizarPresupuesto(valor?: string | null): string {
  const limpio = (valor ?? '').trim()
  return limpio || 'No definido'
}

/**
 * Normaliza el teléfono a E.164 con código de Ecuador (+593).
 * El formulario pide formato local (`09X XXX XXXX`); la API de Blis Corp
 * interpreta los números sin código de país como Perú, así que se envía
 * siempre con `593` para no guardar el lead con un país equivocado.
 */
export function normalizarTelefonoEc(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('593')) return digits
  // Móvil o fijo local: 09XXXXXXXX / 0XXXXXXXX → 593XXXXXXXXX
  if (/^0\d{8,9}$/.test(digits)) return `593${digits.slice(1)}`
  return digits
}
