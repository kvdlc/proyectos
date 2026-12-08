import { createServerFn } from '@tanstack/react-start'

export interface LeadData {
  nombre: string
  telefono: string
  loteInteres: string
}

export const enviarLead = createServerFn({ method: 'POST' })
  .validator((dato: unknown) => {
    if (typeof dato !== 'object' || dato === null) {
      throw new Error('Datos inválidos')
    }
    const { nombre, telefono, loteInteres } = dato as Partial<LeadData>

    if (typeof nombre !== 'string' || nombre.trim().length === 0 || nombre.trim().length > 120) {
      throw new Error('Nombre inválido')
    }
    if (typeof telefono !== 'string' || !/^[0-9+ ]{7,20}$/.test(telefono.trim())) {
      throw new Error('Teléfono inválido')
    }
    if (typeof loteInteres !== 'string' || loteInteres.length > 200) {
      throw new Error('Lote de interés inválido')
    }

    return {
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      loteInteres: loteInteres.trim(),
    } satisfies LeadData
  })
  .handler(async ({ data }) => {
    const url = process.env.LEAD_WEBHOOK_URL

    if (!url) {
      return { ok: false, fallback: 'whatsapp' } as const
    }

    try {
      const respuesta = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          fuente: 'almeria-web',
          pagina: 'https://almeria.ec',
          fecha: new Date().toISOString(),
        }),
      })

      if (!respuesta.ok) {
        console.error('Webhook respondió con error:', respuesta.status)
        return { ok: false, fallback: 'whatsapp', status: respuesta.status } as const
      }

      return { ok: true } as const
    } catch (error) {
      console.error('Error enviando lead al webhook:', error)
      return { ok: false, fallback: 'whatsapp' } as const
    }
  })
