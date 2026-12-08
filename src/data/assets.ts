import { getProyectoActivo } from '~/data/proyecto-activo'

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
 * Compatibilidad: se mantienen las claves `logos.blanco` y `logos.verde`
 * aunque ahora apunten al mismo logo del proyecto.
 */
export const assets = {
  get logos(): { blanco: string; verde: string } {
    const logo = getProyectoActivo().logo
    return { blanco: logo, verde: logo }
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
