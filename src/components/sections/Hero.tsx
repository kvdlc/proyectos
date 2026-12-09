import { useEffect, useRef, useState, type FocusEvent } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'motion/react'
import { ArrowRight, Check, ChevronDown, Compass, MapPin, Play, ShieldCheck } from 'lucide-react'
import { assets } from '~/data/assets'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { lotes } from '~/data/lotes'
import { mensajeVisita, sitio, urlWhatsapp } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Particulas } from '~/components/Particulas'
import { Tilt } from '~/components/Tilt'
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

export function Hero() {
  const [indice, setIndice] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [paginaVisible, setPaginaVisible] = useState(true)
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const animar = !reduced
  const proyecto = getProyectoActivo()

  const slides = assets.heroSlides
  const slidesAlt = assets.heroSlidesAlt
  const haySlider = slides.length > 1
  // Con "reducir movimiento" se deja una sola imagen fija (la primera).
  const indiceActual = reduced ? 0 : indice

  const hayPanoramas = assets.panoramicas.length > 0
  const hayLotes = lotes.length > 0
  const hayGaleria = proyecto.galeria.length > 0

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const contenidoY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 70])
  const fondoY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : 180])
  const tarjetaY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -50])

  // Avance automático cada ~5 s. El timeout se reinicia al cambiar de slide,
  // al salir de pausa o al volver a la pestaña.
  useEffect(() => {
    if (reduced || !haySlider || pausado || !paginaVisible) return
    const id = window.setTimeout(() => {
      setIndice((i) => (i + 1) % slides.length)
    }, 5000)
    return () => window.clearTimeout(id)
  }, [indice, reduced, haySlider, pausado, paginaVisible, slides.length])

  // Pausa el slider cuando la pestaña deja de estar visible.
  useEffect(() => {
    const alCambiarVisibilidad = () => setPaginaVisible(!document.hidden)
    document.addEventListener('visibilitychange', alCambiarVisibilidad)
    return () => document.removeEventListener('visibilitychange', alCambiarVisibilidad)
  }, [])

  // Precarga la siguiente foto para que el crossfade no muestre un hueco.
  const siguienteSrc = slides[(indice + 1) % slides.length]
  useEffect(() => {
    if (reduced || !haySlider || !siguienteSrc) return
    const img = new Image()
    img.src = siguienteSrc
  }, [haySlider, reduced, siguienteSrc])

  const alSalirDelFoco = (evento: FocusEvent<HTMLElement>) => {
    if (!evento.currentTarget.contains(evento.relatedTarget as Node | null)) {
      setPausado(false)
    }
  }

  const tituloSuperior = proyecto.heroTitulo?.superior ?? 'Tu futuro está en'
  const tituloDestacado = proyecto.heroTitulo?.destacado ?? proyecto.nombre
  const subtitulo = proyecto.heroSubtitulo ?? proyecto.descripcion
  const stats = proyecto.datosDestacados ?? []

  return (
    <section
      ref={ref}
      id="inicio"
      className="relative flex min-h-svh flex-col overflow-hidden bg-verde-oscuro"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocusCapture={() => setPausado(true)}
      onBlurCapture={alSalirDelFoco}
    >
      {/* Fondo: slider con crossfade. La primera foto carga con prioridad (LCP). */}
      {slides.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          loading={i === 0 ? 'eager' : 'lazy'}
          fetchPriority={i === 0 ? 'high' : 'low'}
          decoding="async"
          className={cn(
            'absolute inset-0 h-full w-full object-cover',
            !reduced && 'transition-opacity duration-[1200ms] ease-in-out',
            i === indiceActual ? 'opacity-100' : 'opacity-0',
          )}
        />
      ))}

      {/* Overlay cinematográfico */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-verde-oscuro via-verde/80 to-verde/35"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-verde-oscuro/95 via-verde-oscuro/35 to-transparent"
        aria-hidden="true"
      />
      <div className="hero-vignette absolute inset-0" aria-hidden="true" />

      {/* Capas futuristas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div style={{ y: fondoY }} className="absolute inset-0">
          <div className="hero-glow absolute inset-0 animate-pulso-orb" />
          <div className="absolute -left-36 top-[8%] hidden size-[26rem] rounded-full bg-oro/20 blur-3xl animate-pulso-orb sm:block" />
          <div
            className="absolute -right-28 bottom-[2%] hidden size-[30rem] rounded-full bg-verde-claro/50 blur-3xl animate-pulso-orb sm:block"
            style={{ animationDelay: '-4s' }}
          />
        </motion.div>

        <div className="hero-grid animate-grid-move absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]" />
        <div className="hero-scanlines absolute inset-0 opacity-30" />

        {/* Marco HUD */}
        <span className="absolute left-8 top-28 hidden h-12 w-12 border-l-2 border-t-2 border-oro/70 lg:block" />
        <span className="absolute right-8 top-28 hidden h-12 w-12 border-r-2 border-t-2 border-oro/70 lg:block" />
        <span className="absolute bottom-24 left-8 hidden h-12 w-12 border-b-2 border-l-2 border-oro/70 lg:block" />
        <span className="absolute bottom-24 right-8 hidden h-12 w-12 border-b-2 border-r-2 border-oro/70 lg:block" />
      </div>

      <Particulas />

      {/* Contenido */}
      <motion.div
        style={{ y: contenidoY }}
        className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-14 pt-28 sm:px-6 lg:px-8"
        variants={animar ? variantesContenedor : undefined}
        initial={animar ? 'hidden' : false}
        animate={animar ? 'visible' : undefined}
      >
        <div className="grid flex-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Columna izquierda */}
          <motion.div variants={animar ? variantesItem : undefined} className="max-w-2xl">
            <Badge variant="blanco" className="glass">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-oro opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-oro" />
              </span>
              {proyecto.heroBadge ?? proyecto.estatus ?? 'Proyecto en preventa'}
            </Badge>

            <h1 className="texto-balanceado mt-6 font-display text-4xl font-extrabold uppercase leading-[0.98] tracking-tight text-blanco sm:text-6xl lg:text-7xl xl:text-8xl">
              {tituloSuperior}
              <span className="mt-2 block bg-gradient-to-r from-oro via-oro-claro to-oro bg-[length:200%_auto] bg-clip-text text-transparent motion-safe:animate-oro-shimmer">
                {tituloDestacado}
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-blanco/90">{subtitulo}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-arena">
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
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-oro/40 bg-oro/10 px-3.5 py-1.5 text-sm font-semibold text-blanco backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-oro opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-oro" />
                </span>
                Quedan {lotes.filter((l) => l.estado === 'Disponible').length} de {lotes.length}{' '}
                lotes disponibles
              </div>
            ) : null}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="primario" size="lg" className="sheen shadow-lg shadow-oro/30">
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
              <div className="mt-7 flex flex-wrap gap-2">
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

          {/* Columna derecha: tarjeta de vidrio */}
          <motion.div
            variants={animar ? variantesItem : undefined}
            className="hidden lg:flex lg:justify-end"
          >
            <motion.div style={{ y: tarjetaY }} className="relative w-[400px]">
              <div
                className="absolute -inset-8 rounded-[2.5rem] bg-oro/10 blur-2xl"
                aria-hidden="true"
              />

              <Tilt>
                <div className="glass-fuerte relative overflow-hidden rounded-[1.75rem] p-3 shadow-2xl shadow-verde-oscuro/70">
                  <div className="relative h-[360px] overflow-hidden rounded-[1.25rem] xl:h-[440px]">
                    {slides.map((src, i) => (
                      <img
                        key={src}
                        src={src}
                        alt={i === indiceActual ? slidesAlt[i] : ''}
                        aria-hidden={i !== indiceActual}
                        loading="lazy"
                        decoding="async"
                        className={cn(
                          'absolute inset-0 h-full w-full object-cover',
                          !reduced && 'transition-opacity duration-[1200ms] ease-in-out',
                          i === indiceActual ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                    ))}
                    <div className="absolute inset-0 bg-gradient-to-t from-verde-oscuro/90 via-transparent to-verde-oscuro/25" />

                    <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-verde-oscuro/70 px-3 py-1.5 text-xs font-semibold text-blanco backdrop-blur">
                      <span className="relative flex size-2">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-oro opacity-75 motion-safe:animate-ping" />
                        <span className="relative inline-flex size-2 rounded-full bg-oro" />
                      </span>
                      {proyecto.estatus ?? 'Vista del proyecto'}
                    </div>

                    {hayPanoramas && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <a
                          href="#recorrido"
                          aria-label="Ver el recorrido 360 del proyecto"
                          className="flex size-16 items-center justify-center rounded-full border border-oro/50 bg-verde-oscuro/50 text-oro backdrop-blur transition-colors hover:bg-oro hover:text-verde"
                        >
                          <Play className="size-6 translate-x-0.5" />
                        </a>
                      </div>
                    )}

                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                      <div>
                        <p className="font-display text-lg font-bold text-blanco">
                          {proyecto.nombre}
                        </p>
                        <p className="text-xs text-arena">
                          {hayGaleria ? 'Galería y avances de obra' : 'Vista del proyecto'}
                        </p>
                      </div>
                      <Compass className="size-5 text-oro" />
                    </div>
                  </div>
                </div>
              </Tilt>

              <div className="glass-fuerte absolute -left-12 top-16 flex items-center gap-2 rounded-2xl px-4 py-2.5 text-blanco shadow-xl motion-safe:animate-flotar">
                <ShieldCheck className="size-4 text-oro" />
                <span className="text-xs font-semibold">
                  {proyecto.datosDestacados?.[3]
                    ? `Entrega ${proyecto.datosDestacados[3].valor}`
                    : 'Escrituras individuales'}
                </span>
              </div>

              {proyecto.precioDesde ? (
                <div
                  className="glass-fuerte absolute -right-8 bottom-24 rounded-2xl px-4 py-2.5 text-blanco shadow-xl motion-safe:animate-flotar-lento"
                  style={{ animationDelay: '1.2s' }}
                >
                  <p className="font-display text-base font-bold text-oro">
                    Desde {formatoMoneda(proyecto.precioDesde)}
                  </p>
                  <p className="text-[11px] text-arena">
                    {proyecto.datosDestacados?.[1]?.etiqueta ?? 'precio por lote'}
                  </p>
                </div>
              ) : null}
            </motion.div>
          </motion.div>
        </div>

        {/* Barra de estadísticas */}
        {stats.length > 0 && (
          <motion.div variants={animar ? variantesItem : undefined} className="mt-12">
            <div className="glass-oscuro grid grid-cols-2 gap-y-5 rounded-2xl px-4 py-5 shadow-xl shadow-verde-oscuro/40 sm:grid-cols-4 sm:divide-x sm:divide-blanco/15 sm:px-2">
              {stats.map((stat) => (
                <div key={stat.etiqueta} className="px-4 text-center">
                  <p className="font-display text-2xl font-bold text-oro sm:text-3xl">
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

        {/* Contador e indicadores del slider */}
        <motion.div
          variants={animar ? variantesItem : undefined}
          className="mt-4 flex min-h-8 flex-wrap items-center justify-between gap-2"
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-arena/80">
            <span className="text-oro">{String(indiceActual + 1).padStart(2, '0')}</span>
            <span className="mx-1 text-blanco/40">/</span>
            {String(slides.length).padStart(2, '0')}
            <span className="ml-2 hidden normal-case tracking-normal text-blanco/60 sm:inline">
              · {slidesAlt[indiceActual]}
            </span>
          </p>

          {haySlider && !reduced && (
            <div className="ml-auto flex items-center gap-0.5" role="group" aria-label="Fotos del hero">
              {slides.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setIndice(i)}
                  aria-label={`Mostrar ${slidesAlt[i]}`}
                  aria-current={i === indiceActual ? 'true' : undefined}
                  className="group flex h-8 w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro"
                >
                  <span
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-500',
                      i === indiceActual
                        ? 'w-5 bg-oro'
                        : 'w-1.5 bg-blanco/45 group-hover:bg-blanco/80',
                    )}
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>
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
