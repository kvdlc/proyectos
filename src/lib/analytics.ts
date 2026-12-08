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

export function trackLead(data: { nombre: string; loteInteres: string }) {
  const fbq = window.fbq
  if (typeof fbq === 'function') {
    fbq('track', 'Lead', {
      content_name: `Lead ${data.loteInteres}`,
      value: 1,
      currency: 'USD',
    })
  }
}

export {}
