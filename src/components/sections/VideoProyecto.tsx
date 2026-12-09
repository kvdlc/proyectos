import { useRef, useState } from 'react'
import { ArrowRight, Check, Film, Play } from 'lucide-react'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { mensajeVisita, urlWhatsapp } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Reveal } from '~/components/ui/reveal'
import { cn } from '~/lib/utils'

const BENEFICIOS = [
  'Vías adoquinadas, aceras y bordillos',
  'Áreas verdes y jardines entre los lotes',
  'Vista a la ciudad y a las montañas',
]

/**
 * Sección "Así será Montebello": render de la urbanización terminada.
 *
 * El video se sirve local (`public/video/proyecto.mp4`) con `preload="metadata"`,
 * poster y controles nativos. Nunca se reproduce solo: el usuario decide y el
 * audio queda disponible desde el primer clic.
 */
export function VideoProyecto() {
  const proyecto = getProyectoActivo()
  const video = proyecto.videoProyecto
  const videoRef = useRef<HTMLVideoElement>(null)
  const [iniciado, setIniciado] = useState(false)
  const [vertical, setVertical] = useState(video?.vertical ?? true)
  const [duracion, setDuracion] = useState<string | null>(null)

  if (!video?.src) return null

  const reproducir = () => {
    const elemento = videoRef.current
    if (!elemento) return
    void elemento.play().catch(() => {
      // Si el navegador bloquea el play, quedan los controles nativos.
    })
  }

  const alCargarMetadatos = () => {
    const elemento = videoRef.current
    if (!elemento) return
    if (elemento.videoWidth && elemento.videoHeight) {
      setVertical(elemento.videoHeight >= elemento.videoWidth)
    }
    if (Number.isFinite(elemento.duration) && elemento.duration > 0) {
      const minutos = Math.floor(elemento.duration / 60)
      const segundos = Math.round(elemento.duration % 60)
      setDuracion(`${minutos}:${String(segundos).padStart(2, '0')}`)
    }
  }

  return (
    <section id="video" className="relative overflow-hidden bg-verde-oscuro py-20 text-blanco sm:py-28">
      {/* Fondo y acentos de marca */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-oro/60 to-transparent" />
        <div className="absolute -left-48 top-0 size-[34rem] rounded-full bg-oro/10 blur-3xl" />
        <div className="absolute -right-48 bottom-0 size-[34rem] rounded-full bg-lima/10 blur-3xl" />
        <div className="hero-grid absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_72%)]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:px-8">
        <Reveal variante="izquierda">
          <Badge variant="blanco" className="glass">
            <Film className="size-3.5 text-oro" />
            Render · Urbanización terminada
          </Badge>

          <h2 className="titulo-seccion texto-balanceado mt-5 text-blanco">
            Así será <span className="text-oro">Montebello</span>
          </h2>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-blanco/80">
            {video.descripcion ??
              'Un recorrido por la urbanización terminada: vías adoquinadas, áreas verdes y la vista a la ciudad y a las montañas. Así se verá Montebello cuando se entregue.'}
          </p>

          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {BENEFICIOS.map((beneficio) => (
              <li key={beneficio} className="flex items-start gap-2.5 text-sm text-blanco/85">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-oro/40 bg-oro/10 text-oro">
                  <Check className="size-3" />
                </span>
                {beneficio}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild variant="primario" size="lg" className="sheen shadow-lg shadow-oro/25">
              <a href={urlWhatsapp(mensajeVisita())} target="_blank" rel="noopener noreferrer">
                Agendar una visita
                <ArrowRight className="size-4" />
              </a>
            </Button>
            <p className="text-xs leading-relaxed text-blanco/55 sm:max-w-[240px]">
              Video render de referencia. Los acabados, jardines y detalles finales pueden
              variar.
            </p>
          </div>
        </Reveal>

        <Reveal variante="derecha" delay={0.12} className="flex justify-center">
          <div className="relative w-full max-w-[360px]">
            <div
              className="absolute -inset-6 rounded-[2.75rem] bg-oro/15 blur-3xl"
              aria-hidden="true"
            />

            {/* Marco tipo teléfono con esquinas HUD */}
            <div className="relative rounded-[2.25rem] border border-oro/30 bg-blanco/5 p-2.5 shadow-2xl shadow-verde-oscuro/80 backdrop-blur">
              <span
                className="absolute -left-2 -top-2 size-8 border-l-2 border-t-2 border-oro/70"
                aria-hidden="true"
              />
              <span
                className="absolute -right-2 -top-2 size-8 border-r-2 border-t-2 border-oro/70"
                aria-hidden="true"
              />
              <span
                className="absolute -bottom-2 -left-2 size-8 border-b-2 border-l-2 border-oro/70"
                aria-hidden="true"
              />
              <span
                className="absolute -bottom-2 -right-2 size-8 border-b-2 border-r-2 border-oro/70"
                aria-hidden="true"
              />

              <div
                className={cn(
                  'relative overflow-hidden rounded-[1.75rem] bg-carbono',
                  vertical ? 'aspect-[9/16]' : 'aspect-video',
                )}
              >
                <video
                  ref={videoRef}
                  src={video.src}
                  poster={video.poster}
                  preload="metadata"
                  playsInline
                  controls
                  aria-label="Render de cómo será la urbanización Montebello terminada"
                  className="h-full w-full object-cover"
                  onLoadedMetadata={alCargarMetadatos}
                  onPlay={() => setIniciado(true)}
                />

                {!iniciado && (
                  <button
                    type="button"
                    onClick={reproducir}
                    aria-label="Reproducir el render de Montebello"
                    className="group absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-gradient-to-t from-verde-oscuro/85 via-verde-oscuro/20 to-verde-oscuro/45 px-6 text-center transition-colors hover:from-verde-oscuro/90 hover:via-verde-oscuro/30"
                  >
                    <span className="flex size-16 items-center justify-center rounded-full border border-oro/60 bg-verde-oscuro/60 text-oro shadow-lg shadow-verde-oscuro/60 backdrop-blur-sm transition-transform duration-300 group-hover:scale-105 group-hover:bg-oro group-hover:text-verde">
                      <Play className="size-7 translate-x-0.5" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-blanco">
                      Ver el render
                      {duracion ? <span className="text-oro"> · {duracion}</span> : null}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between px-2 pb-1 pt-3">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-blanco/80">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-oro opacity-75 motion-safe:animate-ping" />
                    <span className="relative inline-flex size-2 rounded-full bg-oro" />
                  </span>
                  Montebello · {proyecto.estatus ?? 'En preventa'}
                </div>
                <span className="text-[10px] uppercase tracking-[0.18em] text-arena/70">
                  Render 720p
                </span>
              </div>
            </div>

            <div className="glass-fuerte absolute -left-4 top-24 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 text-blanco shadow-xl sm:flex motion-safe:animate-flotar">
              <Film className="size-4 text-oro" />
              <span className="text-[11px] font-semibold">Urbanización terminada</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
