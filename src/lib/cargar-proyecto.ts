import { getProyectoActivo, fusionarProyectoRemoto, setProyectoActivo } from '~/data/proyecto-activo'
import { obtenerProyectoRemoto } from '~/server/proyecto'

/**
 * Carga única del proyecto desde Supabase.
 *
 * Se llama desde `beforeLoad` de la ruta raíz, antes del primer render, para
 * que el HTML del servidor y el cliente usen los mismos datos. El servidor
 * decide si hay configuración (`VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`);
 * si no, devuelve `null` y se mantiene el config local.
 */
let promesa: Promise<void> | null = null

export function cargarProyectoRemoto(): Promise<void> {
  promesa ??= (async () => {
    try {
      const slug = getProyectoActivo().slug
      const remoto = await obtenerProyectoRemoto({ data: { slug } })
      if (remoto) {
        setProyectoActivo(fusionarProyectoRemoto(getProyectoActivo(), remoto))
      }
    } catch (error) {
      console.warn('[proyecto] se usa el config local:', error)
    }
  })()

  return promesa
}
