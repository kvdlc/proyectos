import { ShieldCheck } from 'lucide-react'
import { getProyectoActivo } from '~/data/proyecto-activo'

/**
 * Banda de marca inmediatamente después del hero.
 *
 * Muestra el logo circular del cliente (fondo blanco con puntos) dentro de un
 * marco con borde azul de marca (#024053) para que resalte sobre el fondo
 * claro, acompañado del nombre del proyecto. En móvil el logo va arriba y el
 * texto debajo; desde `sm` se alinean en fila.
 */
export function MarcaBanda() {
  const proyecto = getProyectoActivo()
  const logo = proyecto.logoBanda ?? `/img/${proyecto.slug}/logos/logo-blanco.jpg`
  const [marca, ...resto] = proyecto.nombre.split(' ')
  const subtitulo = resto.join(' ') || 'Ambato Club House'

  return (
    <section
      id="marca"
      aria-labelledby="marca-titulo"
      className="relative overflow-hidden bg-arena-tenue py-10 sm:py-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 top-1/2 size-56 -translate-y-1/2 rounded-full bg-oro/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-1/2 size-56 -translate-y-1/2 rounded-full bg-verde/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center gap-5 rounded-3xl border border-verde/15 bg-blanco px-6 py-7 shadow-sm shadow-verde-oscuro/5 sm:flex-row sm:gap-7 sm:px-10 sm:py-8">
          <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-verde bg-white shadow-md shadow-verde-oscuro/15 sm:size-28">
            <img
              src={logo}
              alt={`Logo de ${proyecto.nombre}`}
              width={112}
              height={112}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </span>

          <div className="min-w-0 text-center sm:text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-oro">
              Urbanización privada
            </p>
            <p
              id="marca-titulo"
              className="mt-1 font-display text-xl font-bold leading-tight text-verde sm:text-2xl"
            >
              {marca} <span className="text-carbono/40">·</span>{' '}
              <span className="text-carbono/80">{subtitulo}</span>
            </p>
            <p className="mt-1.5 flex items-center justify-center gap-1.5 text-xs font-medium text-carbono/55 sm:justify-start">
              <ShieldCheck className="size-3.5 text-oro" aria-hidden="true" />
              Ambato, Tungurahua · Ecuador
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
