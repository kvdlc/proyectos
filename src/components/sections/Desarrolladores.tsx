import { ArrowUpRight, Building2, Users } from 'lucide-react'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { Badge } from '~/components/ui/badge'

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0]?.toUpperCase() ?? '')
    .join('')
}

/**
 * Equipo desarrollador + empresas + video del proyecto.
 * Se oculta por completo si el proyecto no define ninguno de los tres.
 */
export function Desarrolladores() {
  const { desarrolladores, empresas, video, nombre } = getProyectoActivo()
  if (!desarrolladores?.length && !empresas?.length && !video) return null

  return (
    <section id="equipo" className="bg-azul py-20 text-blanco sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-4">
        {desarrolladores?.length ? (
          <>
            <div>
              <Badge className="bg-oro/15 text-oro">
                <Users className="mr-1.5 size-3.5" />
                Quiénes lo hacen posible
              </Badge>
              <h2 className="titulo-seccion mt-4 text-blanco">Los desarrolladores</h2>
              <p className="mt-3 max-w-2xl text-balance text-blanco/75">
                El equipo detrás de {nombre}. Personas con nombre y apellido que responden por el
                proyecto.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3">
              {desarrolladores.map((p) => (
                <div key={p.nombre}>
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
                </div>
              ))}
            </div>

            {empresas?.length ? (
              <div className="mt-14 overflow-hidden rounded-3xl border border-blanco/10 bg-blanco/[0.03]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blanco/10 px-5 py-4 sm:px-6">
                  <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-oro">
                    <Building2 className="size-4" />
                    Desarrollado por
                  </p>
                  <p className="text-[11px] text-blanco/40">Empresas del proyecto</p>
                </div>
                <div className="grid gap-px bg-blanco/10 sm:grid-cols-2">
                  {empresas.map((empresa) => (
                    <article
                      key={empresa.nombre}
                      className="group flex flex-col items-center bg-azul px-6 py-10 text-center transition-colors duration-500 ease-out hover:bg-azul-claro/40 sm:py-12"
                    >
                      <div className="flex h-[132px] items-center justify-center sm:h-[212px]">
                        {empresa.logo ? (
                          <img
                            src={empresa.logo}
                            alt={`Logo de ${empresa.nombre}`}
                            loading="lazy"
                            decoding="async"
                            className="h-[120px] w-auto max-w-[260px] object-contain drop-shadow-[0_4px_18px_rgba(0,0,0,0.4)] transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:h-[190px] sm:max-w-[300px]"
                          />
                        ) : (
                          <span className="flex size-20 items-center justify-center rounded-2xl border border-oro/30 bg-oro/10 font-display text-2xl font-bold text-oro transition-colors duration-500 ease-out group-hover:bg-oro group-hover:text-azul sm:size-28 sm:text-3xl">
                            {iniciales(empresa.nombre)}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-5 font-display text-lg font-bold leading-tight text-blanco">
                        {empresa.nombre}
                      </h3>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-oro">
                        {empresa.rol}
                      </p>
                      {empresa.descripcion ? (
                        <p className="mt-3 max-w-xs text-sm leading-relaxed text-blanco/60">
                          {empresa.descripcion}
                        </p>
                      ) : null}
                      {empresa.web ? (
                        <a
                          href={empresa.web}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-oro transition-colors hover:text-blanco"
                        >
                          Visitar sitio
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : null}

        {video ? (
          <div className={desarrolladores?.length ? 'mt-16' : ''}>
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
          </div>
        ) : null}
      </div>
    </section>
  )
}
