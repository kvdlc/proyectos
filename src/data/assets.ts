import { getProyectoActivo } from '~/data/proyecto-activo'
import type { FotoCarrusel } from '~/config/proyectos'

export interface MarcadorPano {
  id: string
  yaw: number | string
  pitch: number | string
  etiqueta: string
  tooltip: string
}

export interface Panorama {
  id: string
  nombre: string
  src: string
  marcadores: MarcadorPano[]
}

export interface GaleriaItem {
  src: string
  caption: string
}

export interface Documento {
  id: string
  nombre: string
  resumen: string
  url: string
}

/**
 * Assets del proyecto activo.
 *
 * Se exponen como getters para que un override remoto (Supabase) cambie las
 * imágenes sin reiniciar la app. Las secciones que dependen de datos opcionales
 * (panoramas, documentos, planos) se ocultan solas cuando el array está vacío.
 *
 * `logos.blanco` es la variante para fondos oscuros (navbar sobre el hero y
 * footer); `logos.verde` es la variante principal para fondos claros (navbar
 * con scroll, formularios, etc.). Si el proyecto no define variantes, ambas
 * caen al `logo` único.
 */
export const assets = {
  get logos(): { blanco: string; verde: string } {
    const proyecto = getProyectoActivo()
    return {
      blanco: proyecto.logoClaro ?? proyecto.logo,
      verde: proyecto.logoPrincipal ?? proyecto.logo,
    }
  },
  get favicon(): string {
    return `/img/${getProyectoActivo().slug}/favicon.png`
  },
  /** Imagen principal del hero. */
  get hero(): string[] {
    return [getProyectoActivo().hero]
  },
  get galeria(): GaleriaItem[] {
    const p = getProyectoActivo()
    return p.galeria.map((src, i) => ({
      src,
      caption: p.galeriaTitulos?.[i] ?? `${p.nombre} · foto ${i + 1}`,
    }))
  },
  /** Fotos del carrusel de avance de obra (vacío = la sección no se muestra). */
  get obras(): FotoCarrusel[] {
    return getProyectoActivo().obras ?? []
  },
  /** Fotos del carrusel de clientes (vacío = la sección no se muestra). */
  get clientes(): FotoCarrusel[] {
    return getProyectoActivo().clientes ?? []
  },
  get panoramicas(): Panorama[] {
    return getProyectoActivo().panoramicas ?? []
  },
  get documentos(): Documento[] {
    return getProyectoActivo().documentos ?? []
  },
  get planoAnteproyecto(): string | undefined {
    return getProyectoActivo().planoAnteproyecto
  },
}

export type { Panorama as PanoramicaItem }
