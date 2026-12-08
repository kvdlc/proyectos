interface Fbq {
  (cmd: 'track', event: string, data?: Record<string, unknown>): void
  (cmd: 'init', pixelId: string): void
  (cmd: 'trackCustom', event: string, data?: Record<string, unknown>): void
}

declare global {
  interface Window {
    fbq?: Fbq
  }
}

/**
 * Evento de conversión de Meta. Se dispara cuando el lead se envió con éxito
 * (o cuando el usuario continuó por WhatsApp como fallback).
 */
export function trackLead(data: { nombre: string; proyecto: string }) {
  if (typeof window === 'undefined') return
  const fbq = window.fbq
  if (typeof fbq === 'function') {
    fbq('track', 'Lead', {
      content_name: `${data.proyecto} · ${data.nombre}`,
      value: 1,
      currency: 'USD',
    })
  }
}

export {}
