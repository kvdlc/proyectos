import { useEffect, useRef, useState, type FocusEvent } from 'react'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import { ArrowRight, Check, ChevronDown, MapPin, Play } from 'lucide-react'
import { assets } from '~/data/assets'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { lotes } from '~/data/lotes'
import { mensajeVisita, sitio, urlWhatsapp } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Particulas } from '~/components/Particulas'
import { formatoMoneda } from '~/lib/format'
import { cn } from '~/lib/utils'

const variantesContenedor: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
}

const variantesItem: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

/** Intervalo del slider de fotos dentro del hero (2 s, pedido del cliente). */
const INTERVALO_SLIDER = 2000
/** Duración del crossfade entre fotos. */
const FUNDIDO_MS = 900

export function Hero() {
  const [indice, setIndice] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [paginaVisible, setPaginaVisible] = useState(true)
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const animar = !reduced
  const proyecto = getProyectoActivo()

  // Si el proyecto no define fotos propias, la tarjeta muestra el hero como
  // foto única (así la plantilla sigue funcionando sin slider ni "01/00").
  const fotosProyecto = assets.heroSlides
  const slides = fotosProyecto.length ? fotosProyecto : [assets.hero[0]]
  const slidesAlt = fotosProyecto.length ? assets.heroSlidesAlt : [`Vista de ${proyecto.nombre}`]
  const haySlider = slides.length > 1
  const indiceActual = slides.length ? indice % slides.length : 0

  const hayPanoramas = assets.panoramicas.length > 0
  const hayLotes = lotes.length > 0
  const disponibles = lotes.filter((l) => l.estado === 'Disponible').length

  // Avance automático cada 2 s. Se reinicia al cambiar de foto, al pausar con
  // el mouse o el foco, y al volver a la pestaña.
  useEffect(() => {
    if (reduced || !haySlider || pausado || !paginaVisible) return
    const id = window.setTimeout(() => {
      setIndice((i) => (i + 1) % slides.length)
    }, INTERVALO_SLIDER)
    return () => window.clearTimeout(id)
  }, [indice, reduced, haySlider, pausado, paginaVisible, slides.length])

  // Pausa el slider cuando la pestaña deja de estar visible.
  useEffect(() => {
    const alCambiarVisibilidad = () => setPaginaVisible(!document.hidden)
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    return () => document.removeEventListener('visibilitychange', alCambiarVisibilidad)
  }, [])

  // Precarga la siguiente foto para que el crossfade no muestre un hueco.
  const siguienteSrc = slides.length ? slides[(indiceActual + 1) % slides.length] : undefined
  useEffect(() => {
    if (reduced || !haySlider || !siguienteSrc) return
    const img = new Image()
    img.src = siguienteSrc
  }, [haySlider, reduced, siguienteSrc])

  const alSalirDelFoco = (evento: FocusEvent<HTMLDivElement>) => {
    if (!evento.currentTarget.contains(evento.relatedTarget as Node | null)) {
      setPausado(false)
    }
  }

  const tituloSuperior = proyecto.heroTitulo?.superior ?? 'Tu futuro está en'
  const tituloDestacado = proyecto.heroTitulo?.destacado ?? proyecto.nombre
  const subtitulo = proyecto.heroSubtitulo ?? proyecto.descripcion
  const stats = proyecto.datosDestacados ?? []
  const panel = assets.heroPanel

  return (
    <section
      ref={ref}
      id="inicio"
      className="relative flex min-h-svh flex-col overflow-hidden bg-verde-oscuro"
    >
      {/* Fondo ESTÁTICO: una sola imagen, sin rotación ni slider. */}
      <img
        src={assets.hero[0]}
        alt=""
        aria-hidden="true"
        draggable={false}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Overlay cinematográfico para garantizar contraste del texto. */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-verde-oscuro via-verde-oscuro/80 to-verde-oscuro/20"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-verde-oscuro/95 via-verde-oscuro/40 to-transparent"
        aria-hidden="true"
      />
      <div className="hero-vignette absolute inset-0" aria-hidden="true" />

      {/* Capas futuristas (decorativas, no interfieren con la lectura). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="hero-glow absolute inset-0 animate-pulso-orb" />
        <div className="absolute -left-36 top-[8%] hidden size-[26rem] rounded-full bg-oro/15 blur-3xl animate-pulso-orb sm:block" />
        <div
          className="absolute -right-28 bottom-[2%] hidden size-[30rem] rounded-full bg-verde-claro/40 blur-3xl animate-pulso-orb sm:block"
          style={{ animationDelay: '-4s' }}
        />

        <div className="hero-grid animate-grid-move absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]" />

        {/* Marco HUD */}
        <span className="absolute left-8 top-28 hidden h-12 w-12 border-l-2 border-t-2 border-oro/70 lg:block" />
        <span className="absolute right-8 top-28 hidden h-12 w-12 border-r-2 border-t-2 border-oro/70 lg:block" />
        <span className="absolute bottom-24 left-8 hidden h-12 w-12 border-b-2 border-l-2 border-oro/70 lg:block" />
        <span className="absolute bottom-24 right-8 hidden h-12 w-12 border-b-2 border-r-2 border-oro/70 lg:block" />
      </div>

      <Particulas />

      {/* Contenido */}
      <motion.div
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-12 pt-24 sm:px-6 sm:pt-28 lg:px-8"
        variants={animar ? variantesContenedor : undefined}
        initial={animar ? 'hidden' : false}
        animate={animar ? 'visible' : undefined}
      >
        <div className="grid flex-1 items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          {/* Columna izquierda */}
          <motion.div
            variants={animar ? variantesItem : undefined}
            className="max-w-2xl [container-type:inline-size]"
          >
            <Badge variant="blanco" className="glass">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-oro opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-oro" />
              </span>
              {proyecto.heroBadge ?? proyecto.estatus ?? 'Proyecto en preventa'}
            </Badge>

            {/*
              El tamaño se calcula con el ancho real de la columna (cqw), no con
              el viewport: así "MONTEBELLO" nunca se sale de su contenedor ni se
              recorta con el overflow-hidden de la sección.
            */}
            <h1 className="mt-5 font-display font-extrabold uppercase text-blanco">
              <span className="block text-[clamp(0.95rem,4.4cqw,1.6rem)] font-bold leading-tight tracking-[0.16em] text-arena">
                {tituloSuperior}
              </span>
              <span className="mt-2 block bg-gradient-to-r from-oro via-oro-claro to-oro bg-[length:200%_auto] bg-clip-text pb-[0.04em] text-[clamp(2.6rem,13cqw,5.4rem)] leading-[0.98] tracking-[-0.02em] text-transparent motion-safe:animate-oro-shimmer">
                {tituloDestacado}
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-blanco/90 sm:text-lg">
              {subtitulo}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-arena">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-oro" />
                {sitio.direccion}
              </span>
              {proyecto.precioDesde ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-oro/40 bg-oro/10 px-3 py-1 font-semibold text-blanco backdrop-blur">
                  Desde {formatoMoneda(proyecto.precioDesde)}
                </span>
              ) : null}
            </div>

            {hayLotes ? (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-oro/40 bg-oro/10 px-3.5 py-1.5 text-sm font-semibold text-blanco backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-oro opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-oro" />
                </span>
                Quedan {disponibles} de {lotes.length} lotes disponibles
              </div>
            ) : null}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                variant="primario"
                size="lg"
                className="sheen shadow-lg shadow-oro/30"
              >
                <a href={hayLotes ? '#masterplan' : '#caracteristicas'}>
                  {hayLotes ? 'Ver disponibilidad de lotes' : 'Conoce el proyecto'}
                  <ArrowRight className="size-4" />
                </a>
              </Button>
              <Button asChild variant="outlineBlanco" size="lg" className="glass">
                <a href={urlWhatsapp(mensajeVisita())} target="_blank" rel="noopener noreferrer">
                  Agendar visita
                </a>
              </Button>
            </div>

            {(proyecto.heroChips?.length ?? 0) > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {proyecto.heroChips!.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blanco/25 bg-blanco/10 px-3 py-1.5 text-xs font-medium text-blanco/90 backdrop-blur"
                  >
                    <Check className="size-3.5 text-oro" />
                    {chip}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Columna derecha: slider 4:3 + panel azul con el logo del cliente */}
          <motion.div
            variants={animar ? variantesItem : undefined}
            className="w-full lg:flex lg:justify-end"
          >
            <div
              className="relative mx-auto w-full max-w-[540px]"
              onMouseEnter={() => setPausado(true)}
              onMouseLeave={() => setPausado(false)}
              onFocusCapture={() => setPausado(true)}
              onBlurCapture={alSalirDelFoco}
            >
              <div
                className="absolute -inset-6 rounded-[2.75rem] bg-oro/10 blur-2xl"
                aria-hidden="true"
              />

              <div className="glass-fuerte relative overflow-hidden rounded-[1.85rem] p-2.5 shadow-2xl shadow-verde-oscuro/70">
                <div
                  className="relative aspect-[4/3] overflow-hidden rounded-[1.35rem] bg-verde-oscuro"
                  role="group"
                  aria-roledescription="carrusel"
                  aria-label="Fotos del proyecto Montebello"
                >
                  {slides.map((src, i) => (
                    <img
                      key={src}
                      src={src}
                      alt={i === indiceActual ? slidesAlt[i] : ''}
                      aria-hidden={i !== indiceActual}
                      draggable={false}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className={cn(
                        'absolute inset-0 h-full w-full object-cover',
                        reduced ? '' : i === indiceActual ? 'opacity-100' : 'opacity-0',
                        !reduced && 'transition-opacity ease-out',
                      )}
                      style={{ transitionDuration: `${FUNDIDO_MS}ms` }}
                    />
                  ))}

                  <div
                    className="absolute inset-0 bg-gradient-to-t from-verde-oscuro/85 via-transparent to-verde-oscuro/30"
                    aria-hidden="true"
                  />

                  <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-verde-oscuro/70 px-3 py-1.5 text-[11px] font-semibold text-blanco backdrop-blur">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-oro opacity-75 motion-safe:animate-ping" />
                      <span className="relative inline-flex size-2 rounded-full bg-oro" />
                    </span>
                    {proyecto.estatus ?? 'Vista del proyecto'}
                  </div>

                  {hayPanoramas && (
                    <a
                      href="#recorrido"
                      aria-label="Ver el recorrido 360 del proyecto"
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro"
                    >
                      <span className="flex size-14 items-center justify-center rounded-full border border-oro/50 bg-verde-oscuro/50 text-oro backdrop-blur transition-colors hover:bg-oro hover:text-verde sm:size-16">
                        <Play className="size-5 translate-x-0.5 sm:size-6" />
                      </span>
                    </a>
                  )}

                  {/* Contador + dots dentro del slider */}
                  <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold tracking-wide text-blanco">
                        <span className="text-oro">
                          {String(indiceActual + 1).padStart(2, '0')}
                        </span>
                        <span className="mx-1 text-blanco/50">/</span>
                        {String(slides.length).padStart(2, '0')}
                      </p>
                      <p className="max-w-[220px] truncate text-[11px] leading-tight text-blanco/70">
                        {slidesAlt[indiceActual]}
                      </p>
                    </div>

                    {haySlider && (
                      <div
                        className="flex shrink-0 items-center gap-1"
                        role="group"
                        aria-label="Elegir foto del proyecto"
                      >
                        {slides.map((src, i) => (
                          <button
                            key={src}
                            type="button"
                            onClick={() => setIndice(i)}
                            aria-label={`Mostrar ${slidesAlt[i]}`}
                            aria-current={i === indiceActual ? 'true' : undefined}
                            className="flex size-5 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro"
                          >
                            <span
                              className={cn(
                                'h-1.5 rounded-full transition-all duration-300',
                                i === indiceActual
                                  ? 'w-4 bg-oro'
                                  : 'w-1.5 bg-blanco/50 hover:bg-blanco/85',
                              )}
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Panel azul: logo circular del cliente integrado con el texto */}
                <div className="mt-2.5 flex items-center gap-3.5 rounded-[1.35rem] bg-gradient-to-br from-verde to-verde-oscuro px-4 py-3.5 ring-1 ring-inset ring-blanco/10">
                  <span className="relative flex size-[92px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-oro/45 shadow-lg shadow-verde-oscuro/40">
                    <img
                      src={assets.logoHero}
                      alt={`Logo de ${proyecto.nombre}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full scale-[1.35] object-cover"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[15px] font-bold uppercase leading-tight tracking-wide text-blanco">
                      {panel.titulo}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-arena">{panel.texto}</p>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-blanco/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-oro">
                      Montebello · Ambato
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Barra de estadísticas */}
        {stats.length > 0 && (
          <motion.div variants={animar ? variantesItem : undefined} className="mt-9">
            <div className="glass-oscuro grid grid-cols-2 gap-y-5 rounded-2xl px-4 py-5 shadow-xl shadow-verde-oscuro/40 sm:grid-cols-4 sm:divide-x sm:divide-blanco/15 sm:px-2">
              {stats.map((stat) => (
                <div key={stat.etiqueta} className="px-2 text-center sm:px-4">
                  <p className="font-display text-xl font-bold leading-tight text-oro sm:text-3xl">
                    {stat.valor}
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-arena">
                    {stat.etiqueta}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>

      <a
        href="#caracteristicas"
        aria-label="Bajar a características"
        className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 text-blanco/80 transition-colors hover:text-oro motion-safe:animate-flotar"
      >
        <ChevronDown className="size-6" />
      </a>
    </section>
  )
}
