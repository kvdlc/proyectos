import { createServerFn } from '@tanstack/react-start'

/**
 * Envío de leads a la API central de Blis Corp.
 *
 * Endpoint: POST https://blis-corp.com/api/leads
 * Body: { nombre, telefono, email, presupuesto, proyecto, mensaje }
 *
 * Se hace desde el servidor (server function) para evitar CORS y para no
 * exponer la URL interna en el bundle. Si la API falla, el componente
 * `LeadForm` ofrece el fallback a WhatsApp.
 */

const LEADS_URL =
  (typeof process !== 'undefined' && process.env?.LEADS_API_URL) ||
  'https://blis-corp.com/api/leads'

/**
 * Secreto compartido con blis-corp para llamadas server-to-server.
 * blis-corp lo valida en el header `x-internal-token` y, si coincide, omite
 * Cloudflare Turnstile (el navegador sigue protegido por Turnstile).
 * Sin esta variable la API puede responder 400 cuando Turnstile está activo.
 */
function getInternalToken(): string | undefined {
  if (typeof process === 'undefined') return undefined
  const token = process.env?.LEADS_INTERNAL_TOKEN
  return typeof token === 'string' && token.trim() ? token.trim() : undefined
}

export interface LeadData {
  nombre: string
  telefono: string
  /** Opcional: las landing de campaña piden solo nombre, celular y motivo. */
  email?: string
  presupuesto: string
  proyecto: string
  mensaje: string
}

export interface LeadResponse {
  ok: boolean
  fallback?: 'whatsapp'
  status?: number
  error?: string
}

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const RE_TELEFONO = /^[0-9+()\s-]{7,20}$/

/**
 * Normaliza el teléfono a E.164 con código de Ecuador (+593).
 * El formulario pide formato local (`09X XXX XXXX`); la API de Blis Corp
 * interpreta los números sin código de país como Perú, así que se envía
 * siempre con `593` para no guardar el lead con un país equivocado.
 */
function normalizarTelefonoEc(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('593')) return digits
  // Móvil o fijo local: 09XXXXXXXX / 0XXXXXXXX → 593XXXXXXXXX
  if (/^0\d{8,9}$/.test(digits)) return `593${digits.slice(1)}`
  return digits
}

export const enviarLead = createServerFn({ method: 'POST' })
  .validator((dato: unknown): LeadData => {
    if (typeof dato !== 'object' || dato === null) {
      throw new Error('Datos inválidos')
    }

    const { nombre, telefono, email, presupuesto, proyecto, mensaje } = dato as Partial<LeadData>

    if (typeof nombre !== 'string' || nombre.trim().length < 2 || nombre.trim().length > 120) {
      throw new Error('Nombre inválido')
    }
    if (typeof telefono !== 'string' || !RE_TELEFONO.test(telefono.trim())) {
      throw new Error('Teléfono inválido')
    }
    if (email != null && typeof email !== 'string') {
      throw new Error('Email inválido')
    }
    const emailLimpio = typeof email === 'string' ? email.trim() : ''
    if (emailLimpio && (!RE_EMAIL.test(emailLimpio) || emailLimpio.length > 160)) {
      throw new Error('Email inválido')
    }
    if (typeof proyecto !== 'string' || !/^[a-z0-9-]{2,60}$/.test(proyecto.trim())) {
      throw new Error('Proyecto inválido')
    }
    if (presupuesto != null && (typeof presupuesto !== 'string' || presupuesto.length > 120)) {
      throw new Error('Presupuesto inválido')
    }
    if (mensaje != null && (typeof mensaje !== 'string' || mensaje.length > 1000)) {
      throw new Error('Mensaje inválido')
    }

    return {
      nombre: nombre.trim(),
      telefono: normalizarTelefonoEc(telefono.trim()),
      email: emailLimpio.toLowerCase(),
      presupuesto: (presupuesto ?? '').trim(),
      proyecto: proyecto.trim(),
      mensaje: (mensaje ?? '').trim(),
    }
  })
  .handler(async ({ data }): Promise<LeadResponse> => {
    try {
      const internalToken = getInternalToken()
      if (!internalToken) {
        console.warn(
          '[leads] LEADS_INTERNAL_TOKEN no configurado: blis-corp puede rechazar el lead con 400 (Turnstile)'
        )
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }
      if (internalToken) headers['x-internal-token'] = internalToken

      const respuesta = await fetch(LEADS_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          nombre: data.nombre,
          telefono: data.telefono,
          email: data.email,
          presupuesto: data.presupuesto,
          proyecto: data.proyecto,
          mensaje: data.mensaje,
        }),
        signal: AbortSignal.timeout(12000),
      })

      if (!respuesta.ok) {
        console.error('[leads] la API respondió', respuesta.status)
        return { ok: false, fallback: 'whatsapp', status: respuesta.status }
      }

      return { ok: true, status: respuesta.status }
    } catch (error) {
      console.error('[leads] error enviando el lead:', error)
      return {
        ok: false,
        fallback: 'whatsapp',
        error: error instanceof Error ? error.message : 'Error desconocido',
      }
    }
  })
