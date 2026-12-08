import {
  obtenerProyecto,
  resolverSlugActivo,
  type Proyecto,
} from '~/config/proyectos'
import type { ProyectoRemoto } from '~/lib/supabase'

/**
 * Estado del proyecto activo.
 *
 * Es un singleton mutable a propósito: la landing es de una sola página y
 * todos los componentes leen `sitio` / `assets` en tiempo de render. El
 * proyecto remoto (Supabase) se aplica una sola vez en `beforeLoad` de la
 * ruta raíz, antes de renderizar.
 *
 * Cada dominio se despliega como su propia instancia (recomendado fijar
 * `VITE_PROYECTO`), así que no hay concurrencia entre proyectos.
 */
let slugActivo = resolverSlugActivo()
let proyectoActivo: Proyecto = obtenerProyecto(slugActivo)

export function getProyectoActivo(): Proyecto {
  return proyectoActivo
}

export function getSlugActivo(): string {
  return slugActivo
}

export function setProyectoActivo(proyecto: Proyecto): void {
  proyectoActivo = proyecto
  slugActivo = proyecto.slug
}

/** Restaura el proyecto local (útil en tests). */
export function reiniciarProyectoActivo(): void {
  slugActivo = resolverSlugActivo()
  proyectoActivo = obtenerProyecto(slugActivo)
}

function urlAbsoluta(valor: string | null | undefined): string | undefined {
  if (!valor) return undefined
  const limpio = valor.trim()
  if (!limpio) return undefined
  if (/^https?:\/\//i.test(limpio)) return limpio
  return `https://${limpio.replace(/^\/+/, '')}`
}

function esHex(valor: string | null | undefined): valor is string {
  return typeof valor === 'string' && /^#[0-9a-f]{6}$/i.test(valor.trim())
}

/**
 * Aplica los campos de la tabla `projects` sobre la configuración local.
 * La tabla no guarda teléfono, WhatsApp ni textos comerciales, así que esos
 * datos se conservan del config local (`src/config/proyectos.ts`).
 */
export function fusionarProyectoRemoto(
  base: Proyecto,
  remoto: ProyectoRemoto,
): Proyecto {
  if (remoto.is_active === false) return base

  const nombre = remoto.name?.trim() || base.nombre
  const descripcion = remoto.description?.trim() || base.descripcion
  const galeria = (remoto.gallery_images ?? []).filter(
    (src): src is string => typeof src === 'string' && src.trim().length > 0,
  )

  return {
    ...base,
    slug: remoto.id?.trim() || base.slug,
    nombre,
    estatus: remoto.status?.trim() || base.estatus,
    web: urlAbsoluta(remoto.website) ?? base.web,
    ubicacion: remoto.location?.trim() || base.ubicacion,
    descripcion,
    hero: remoto.cover_image?.trim() || base.hero,
    galeria: galeria.length > 0 ? galeria : base.galeria,
    logo: remoto.logo_url?.trim() || base.logo,
    colores: {
      primario: esHex(remoto.primary_color)
        ? remoto.primary_color.trim()
        : base.colores.primario,
      secundario: esHex(remoto.secondary_color)
        ? remoto.secondary_color.trim()
        : base.colores.secundario,
    },
    seo: {
      ...base.seo,
      descripcion: remoto.description?.trim() || base.seo.descripcion,
    },
  }
}
