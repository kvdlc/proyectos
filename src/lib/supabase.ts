/**
 * Cliente mínimo de Supabase (PostgREST) para leer la tabla `projects`.
 *
 * Es opcional: si `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` no existen,
 * la landing usa el config local de `src/config/proyectos.ts`.
 *
 * Se usa `fetch` directo para no sumar `@supabase/supabase-js` al bundle.
 * La tabla debe permitir lectura con la anon key (política RLS de SELECT).
 */

export interface ProyectoRemoto {
  id: string
  name: string | null
  status: string | null
  website: string | null
  location: string | null
  description: string | null
  cover_image: string | null
  gallery_images: string[] | null
  logo_url: string | null
  primary_color: string | null
  secondary_color: string | null
  is_active: boolean | null
}

function env(nombre: string): string | undefined {
  if (typeof process !== 'undefined' && process.env?.[nombre]) {
    return process.env[nombre]
  }
  return (import.meta.env as Record<string, string | undefined>)?.[nombre]
}

export function supabaseConfigurado(): boolean {
  return Boolean(
    env('VITE_SUPABASE_URL') &&
      (env('VITE_SUPABASE_ANON_KEY') || env('SUPABASE_ANON_KEY')),
  )
}

function baseUrl(): string {
  return (env('VITE_SUPABASE_URL') ?? '').replace(/\/+$/, '')
}

function anonKey(): string {
  return env('VITE_SUPABASE_ANON_KEY') ?? env('SUPABASE_ANON_KEY') ?? ''
}

/**
 * Lee un proyecto por `id` (el slug). Devuelve `null` si no hay variables,
 * si la fila no existe o si la petición falla: la landing nunca se rompe por
 * un problema de Supabase.
 */
export async function obtenerProyectoDeSupabase(
  slug: string,
): Promise<ProyectoRemoto | null> {
  if (!supabaseConfigurado() || !slug) return null

  const url = `${baseUrl()}/rest/v1/projects?id=eq.${encodeURIComponent(
    slug,
  )}&select=*&limit=1`

  try {
    const respuesta = await fetch(url, {
      headers: {
        apikey: anonKey(),
        Authorization: `Bearer ${anonKey()}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    })

    if (!respuesta.ok) {
      console.warn(`[supabase] projects respondió ${respuesta.status}`)
      return null
    }

    const filas = (await respuesta.json()) as ProyectoRemoto[]
    if (!Array.isArray(filas) || filas.length === 0) return null
    return filas[0] ?? null
  } catch (error) {
    console.warn('[supabase] no se pudo leer el proyecto:', error)
    return null
  }
}
