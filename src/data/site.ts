import { precioMinimo, totalLotes } from './lotes'
import { formatoMoneda } from '~/lib/format'

export const sitio = {
  nombre: 'Almería Residencial',
  dominio: 'https://almeria.ec',
  titulo: 'Almería Residencial · Lotes en Saquisilí, Cotopaxi',
  descripcion: `Proyecto de ${totalLotes} lotes con anteproyecto aprobado en Saquisilí, Cotopaxi. Lotes desde ${formatoMoneda(precioMinimo)}, a 5 minutos del centro. Crédito directo y escrituras individuales.`,
  direccion: 'Saquisilí, Cotopaxi, Ecuador',
  telefonoMostrar: '096 2942 309',
  telefonoWa: '593962942309',
  web: 'https://almeria.ec',
  asesora: 'Salomé Arcos',
  redes: {
    facebook: 'https://www.facebook.com/',
    instagram: 'https://www.instagram.com/',
    tiktok: 'https://www.tiktok.com/',
  },
  geo: {
    lat: -0.8267,
    lng: -78.6639,
  },
} as const

export function urlWhatsapp(mensaje: string): string {
  return `https://wa.me/${sitio.telefonoWa}?text=${encodeURIComponent(mensaje)}`
}

export const mensajeVisita =
  'Hola Salomé 👋, quiero agendar una visita al proyecto Almería Residencial en Saquisilí.'

export const mensajeLote = (numeroLote: number) =>
  `Hola Salomé 👋, me interesa el Lote ${numeroLote} de Almería Residencial. ¿Está disponible?`
