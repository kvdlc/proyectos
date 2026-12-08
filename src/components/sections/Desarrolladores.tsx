import { Users } from 'lucide-react'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { Badge } from '~/components/ui/badge'
import { Reveal } from '~/components/ui/reveal'

/**
 * Equipo desarrollador + video del proyecto.
 * Se oculta por completo si el proyecto no define desarrolladores ni video.
 */
export function Desarrolladores() {
  const { desarrolladores, video, nombre } = getProyectoActivo()
  if (!desarrolladores?.length && !video) return null

  return (
    <section id="equipo" className="bg-verde py-20 text-blanco sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-4">
        {desarrolladores?.length ? (
          <>
            <Reveal>
              <Badge className="bg-oro/15 text-oro">
                <Users className="mr-1.5 size-3.5" />
                Quiénes lo hacen posible
              </Badge>
              <h2 className="titulo-seccion mt-4 text-blanco">Los desarrolladores</h2>
              <p className="mt-3 max-w-2xl text-balance text-blanco/75">
                El equipo detrás de {nombre}. Personas con nombre y apellido que responden por el
                proyecto.
              </p>
            </Reveal>

            <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3">
              {desarrolladores.map((p, i) => (
                <Reveal key={p.nombre} delay={i * 90}>
                  <article className="group overflow-hidden rounded-2xl border border-blanco/10 bg-blanco/5">
                    <img
                      src={p.foto}
                      alt={p.nombre}
                      loading="lazy"
                      decoding="async"
                      className="aspect-square w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="p-4">
                      <h3 className="text-base font-semibold text-blanco">{p.nombre}</h3>
                      <p className="text-sm text-oro">{p.rol}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </>
        ) : null}

        {video ? (
          <Reveal className={desarrolladores?.length ? 'mt-16' : ''}>
            <h2 className="titulo-seccion text-blanco">Conoce el proyecto en video</h2>
            <div className="mt-8 overflow-hidden rounded-2xl border border-blanco/15 bg-negro/40">
              <div className="relative aspect-video w-full">
                <iframe
                  src={video}
                  title={`Video de ${nombre}`}
                  loading="lazy"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            </div>
          </Reveal>
        ) : null}
      </div>
    </section>
  )
}
