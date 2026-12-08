import { getProyectoActivo } from '~/data/proyecto-activo'
import type { ColoresProyecto } from '~/config/proyectos'

export interface Sitio {
  slug: string
  nombre: string
  /** URL canónica con protocolo, por ejemplo https://montebello.ec */
  dominio: string
  /** Hostname sin protocolo, por ejemplo montebello.ec */
  host: string
  titulo: string
  descripcion: string
  direccion: string
  telefonoMostrar: string
  telefonoWa: string
  telefonoLlamadas: string
  web: string
  asesora: string
  cargoAsesora: string
  estatus: string
  colores: ColoresProyecto
  redes: {
    facebook?: string
    instagram?: string
    tiktok?: string
  }
  geo: { lat: number; lng: number }
  mapaQuery: string
}

function telefonoLegible(numero: string): string {
  const digitos = numero.replace(/\D/g, '')
  if (digitos.length === 12 && digitos.startsWith('593')) {
    const local = digitos.slice(3)
    return `0${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`
  }
  return numero
}

/**
 * Datos de contacto y marca del proyecto activo.
 *
 * Mantiene la misma API que usaban los componentes de la landing original
 * (`sitio.nombre`, `sitio.telefonoWa`, `sitio.redes`, ...), pero se alimenta
 * de `src/config/proyectos.ts` y admite el override remoto de Supabase.
 *
 * Los getters se evalúan en cada render, así que un cambio de proyecto
 * (`setProyectoActivo`) se refleja sin recargar.
 */
export const sitio: Sitio = {
  get slug() {
    return getProyectoActivo().slug
  },
  get nombre() {
    return getProyectoActivo().nombre
  },
  get host() {
    return getProyectoActivo().dominio.replace(/^https?:\/\//, '').replace(/\/$/, '')
  },
  get dominio() {
    return `https://${this.host}`
  },
  get titulo() {
    return getProyectoActivo().titulo
  },
  get descripcion() {
    return getProyectoActivo().descripcion
  },
  get direccion() {
    return getProyectoActivo().ubicacion
  },
  get telefonoWa() {
    return getProyectoActivo().telefonoWa
  },
  get telefonoMostrar() {
    const p = getProyectoActivo()
    return p.telefonoMostrar ?? telefonoLegible(p.telefonoWa)
  },
  get telefonoLlamadas() {
    const p = getProyectoActivo()
    return p.telefonoLlamadas ?? p.telefonoWa
  },
  get web() {
    const p = getProyectoActivo()
    return p.web ?? `https://${p.dominio}`
  },
  get asesora() {
    return getProyectoActivo().asesora?.nombre ?? 'Equipo comercial'
  },
  get cargoAsesora() {
    return getProyectoActivo().asesora?.cargo ?? 'Asesoría comercial'
  },
  get estatus() {
    return getProyectoActivo().estatus ?? 'Disponible'
  },
  get colores() {
    return getProyectoActivo().colores
  },
  get redes() {
    return getProyectoActivo().redes ?? {}
  },
  get geo() {
    return getProyectoActivo().geo ?? { lat: 0, lng: 0 }
  },
  get mapaQuery() {
    const p = getProyectoActivo()
    return p.mapaQuery ?? p.ubicacion
  },
}

function interpolar(plantilla: string, nombre?: string): string {
  return plantilla
    .replaceAll('{proyecto}', sitio.nombre)
    .replaceAll('{nombre}', nombre ?? '')
    .trim()
}

export function urlWhatsapp(mensaje: string): string {
  return `https://wa.me/${sitio.telefonoWa}?text=${encodeURIComponent(mensaje)}`
}

export function mensajeVisita(): string {
  return interpolar(
    getProyectoActivo().mensajes?.visita ??
      'Hola 👋, quiero agendar una visita a {proyecto}.',
  )
}

export function mensajeInfo(nombre?: string): string {
  return interpolar(
    getProyectoActivo().mensajes?.info ??
      'Hola 👋, quiero información sobre {proyecto}.',
    nombre,
  )
}

export function mensajeLote(numero: number): string {
  return interpolar(
    getProyectoActivo().mensajes?.lote ??
      'Hola 👋, me interesa el lote {lote} de {proyecto}. ¿Está disponible?',
  ).replaceAll('{lote}', String(numero))
}
