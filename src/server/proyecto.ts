import { createServerFn } from '@tanstack/react-start'
import { obtenerProyectoDeSupabase, type ProyectoRemoto } from '~/lib/supabase'

/**
 * Endpoint interno opcional que lee el proyecto desde Supabase (`projects`).
 * Si las variables de entorno no existen o la fila no está, devuelve `null`
 * y la landing sigue con el config local.
 */
export const obtenerProyectoRemoto = createServerFn({ method: 'GET' })
  .validator((dato: unknown) => {
    const slug = (dato as { slug?: unknown } | null)?.slug
    if (typeof slug !== 'string' || !/^[a-z0-9-]{2,60}$/.test(slug)) {
      throw new Error('Slug inválido')
    }
    return { slug }
  })
  .handler(async ({ data }): Promise<ProyectoRemoto | null> => {
    return obtenerProyectoDeSupabase(data.slug)
  })
