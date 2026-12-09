import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import type { FotoCarrusel } from '~/config/proyectos'
import { intervaloFoto } from '~/lib/carrusel'
import { cn } from '~/lib/utils'

const UMBRAL_SWIPE = 45

type Tema = 'claro' | 'oscuro'

interface CarruselFotosProps {
  /** id de la sección, para enlazar el aria-label del carrusel. */
  id: string
  fotos: FotoCarrusel[]
  /** Nombre accesible del carrusel, por ejemplo "Avances de obra de Montebello". */
  etiqueta: string
  /** Paleta de los controles. */
  tema?: Tema
  /**
   * Activa el autoplay cuando el carrusel entra en pantalla. Arranca
   * encendido, se detiene al salir del viewport y se pausa con hover, foco
   * o pestaña oculta.
   */
  permitirAutoplay?: boolean
  /** Milisegundos entre fotos (por defecto 3000). */
  intervalo?: number
  /** Milisegundos de la primera foto del ciclo (por defecto `intervalo`). */
  intervaloPrimero?: number
}

/**
 * Carrusel horizontal de fotos cuadradas.
 *
 * - Navegación con flechas, dots, teclado (← →, Inicio, Fin) y swipe táctil.
 * - Una foto por vista, sin deformar: contenedor cuadrado y `object-cover`.
 * - Con `permitirAutoplay`, el carrusel **no avanza hasta que entra en
 *   pantalla** (IntersectionObserver). Al salir se detiene y vuelve a
 *   arrancar cuando regresa. Se pausa con hover, foco o pestaña oculta.
 */
export function CarruselFotos({
  id,
  fotos,
  etiqueta,
  tema = 'claro',
  permitirAutoplay = false,
  intervalo = 3000,
  intervaloPrimero,
}: CarruselFotosProps) {
  const total = fotos.length
  const [indice, setIndice] = useState(0)
  const [reproduciendo, setReproduciendo] = useState(permitirAutoplay)
  const [pausado, setPausado] = useState(false)
  const [enPantalla, setEnPantalla] = useState(false)
  const [pestanaVisible, setPestanaVisible] = useState(true)
  const reducido = useReducedMotion()

  const contenedorRef = useRef<HTMLDivElement>(null)
  const inicioX = useRef<number | null>(null)
  const inicioY = useRef<number | null>(null)
  const arrastrando = useRef(false)

  const ir = useCallback(
    (destino: number) => {
      if (total === 0) return
      setIndice(((destino % total) + total) % total)
    },
    [total],
  )
  const siguiente = useCallback(() => ir(indice + 1), [ir, indice])
  const anterior = useCallback(() => ir(indice - 1), [ir, indice])

  // El autoplay solo corre cuando el carrusel está realmente a la vista.
  useEffect(() => {
    if (!permitirAutoplay) return
    const nodo = contenedorRef.current
    if (!nodo) return
    if (typeof IntersectionObserver === 'undefined') {
      setEnPantalla(true)
      return
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        setEnPantalla(Boolean(entrada?.isIntersecting) && (entrada?.intersectionRatio ?? 0) >= 0.35)
      },
      { threshold: [0, 0.35, 0.6, 1] },
    )
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [permitirAutoplay])

  // Pausa real cuando la pestaña queda oculta; al volver se reprograma.
  useEffect(() => {
    if (typeof document === 'undefined') return
    const actualizar = () => setPestanaVisible(!document.hidden)
    actualizar()
    document.addEventListener('visibilitychange', actualizar)
    return () => document.removeEventListener('visibilitychange', actualizar)
  }, [])

  useEffect(() => {
    if (!permitirAutoplay || !reproduciendo || pausado || reducido) return
    if (!enPantalla || !pestanaVisible) return
    // La primera foto del ciclo dura `intervaloPrimero`; el resto, `intervalo`.
    const espera = intervaloFoto(indice, intervalo, intervaloPrimero)
    const temporizador = window.setTimeout(() => {
      setIndice((actual) => (actual + 1) % total)
    }, espera)
    return () => window.clearTimeout(temporizador)
  }, [
    permitirAutoplay,
    reproduciendo,
    pausado,
    reducido,
    enPantalla,
    pestanaVisible,
    indice,
    total,
    intervalo,
    intervaloPrimero,
  ])

  function alTeclado(evento: KeyboardEvent<HTMLDivElement>) {
    if (evento.key === 'ArrowLeft') {
      evento.preventDefault()
      anterior()
    } else if (evento.key === 'ArrowRight') {
      evento.preventDefault()
      siguiente()
    } else if (evento.key === 'Home') {
      evento.preventDefault()
      ir(0)
    } else if (evento.key === 'End') {
      evento.preventDefault()
      ir(total - 1)
    }
  }

  function alBajar(evento: PointerEvent<HTMLDivElement>) {
    if ((evento.target as HTMLElement).closest('button')) return
    if (evento.pointerType === 'mouse' && evento.button !== 0) return
    inicioX.current = evento.clientX
    inicioY.current = evento.clientY
    arrastrando.current = true
    evento.currentTarget.setPointerCapture?.(evento.pointerId)
  }

  function alSubir(evento: PointerEvent<HTMLDivElement>) {
    if (!arrastrando.current) return
    arrastrando.current = false
    const desplazoX = evento.clientX - (inicioX.current ?? evento.clientX)
    const desplazoY = evento.clientY - (inicioY.current ?? evento.clientY)
    inicioX.current = null
    inicioY.current = null
    if (evento.currentTarget.hasPointerCapture?.(evento.pointerId)) {
      evento.currentTarget.releasePointerCapture(evento.pointerId)
    }
    // Solo cuenta como swipe si el gesto es claramente horizontal.
    if (Math.abs(desplazoX) < UMBRAL_SWIPE || Math.abs(desplazoX) <= Math.abs(desplazoY)) {
      return
    }
    if (desplazoX < 0) siguiente()
    else anterior()
  }

  function alCancelar() {
    arrastrando.current = false
    inicioX.current = null
    inicioY.current = null
  }

  if (total === 0) return null

  const oscuro = tema === 'oscuro'
  const fotoActual = fotos[indice] ?? fotos[0]

  const claseFlecha = oscuro
    ? 'border-oro/40 bg-verde-oscuro/55 text-oro hover:bg-oro hover:text-verde-oscuro'
    : 'border-arena/70 bg-blanco/90 text-verde hover:bg-oro hover:text-verde-oscuro'

  return (
    <div
      ref={contenedorRef}
      id={id}
      role="region"
      aria-roledescription="carrusel"
      aria-label={etiqueta}
      tabIndex={0}
      onKeyDown={alTeclado}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocusCapture={() => setPausado(true)}
      onBlurCapture={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget as Node | null)) {
          setPausado(false)
        }
      }}
      className={cn(
        'group/carrusel relative rounded-[2rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro focus-visible:ring-offset-4',
        oscuro ? 'focus-visible:ring-offset-verde' : 'focus-visible:ring-offset-blanco',
      )}
    >
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`Foto ${indice + 1} de ${total}: ${fotoActual.titulo}`}
      </p>

      <div
        className={cn(
          'relative overflow-hidden rounded-[2rem] border shadow-2xl',
          oscuro
            ? 'border-oro/25 bg-verde-oscuro shadow-verde-oscuro/40'
            : 'border-arena/60 bg-blanco shadow-verde/10',
        )}
      >
        <div
          className="flex touch-pan-y select-none transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translate3d(-${indice * 100}%, 0, 0)` }}
          onPointerDown={alBajar}
          onPointerUp={alSubir}
          onPointerCancel={alCancelar}
        >
          {fotos.map((foto, i) => (
            <figure
              key={`${foto.src}-${i}`}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${total}: ${foto.titulo}`}
              aria-hidden={i !== indice}
              className="relative w-full shrink-0"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-verde-oscuro">
                <img
                  src={foto.src}
                  alt={foto.alt ?? foto.titulo}
                  width={1000}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-verde-oscuro/95 via-verde-oscuro/25 to-transparent"
                />
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-5 sm:p-8">
                  <span aria-hidden="true" className="mb-3 block h-0.5 w-10 bg-oro" />
                  <span className="font-display text-xl font-bold leading-tight text-blanco drop-shadow-sm sm:text-2xl">
                    {foto.titulo}
                  </span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>

        {/* Contador visible: 1/7, 2/7, … */}
        <span
          aria-hidden="true"
          className="absolute right-4 top-4 z-20 inline-flex items-center rounded-full border border-oro/40 bg-verde-oscuro/70 px-3 py-1.5 font-display text-xs font-bold tabular-nums tracking-widest text-blanco backdrop-blur sm:right-6 sm:top-6"
        >
          {indice + 1}/{total}
        </span>

        <button
          type="button"
          onClick={anterior}
          aria-label="Foto anterior"
          className={cn(
            'absolute left-3 top-1/2 z-20 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border shadow-lg backdrop-blur transition-all duration-500 ease-out hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro focus-visible:ring-offset-2 sm:left-5 sm:size-12',
            oscuro ? 'focus-visible:ring-offset-verde-oscuro' : 'focus-visible:ring-offset-blanco',
            claseFlecha,
          )}
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={siguiente}
          aria-label="Siguiente foto"
          className={cn(
            'absolute right-3 top-1/2 z-20 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border shadow-lg backdrop-blur transition-all duration-500 ease-out hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro focus-visible:ring-offset-2 sm:right-5 sm:size-12',
            oscuro ? 'focus-visible:ring-offset-verde-oscuro' : 'focus-visible:ring-offset-blanco',
            claseFlecha,
          )}
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div role="group" aria-label="Seleccionar foto" className="flex items-center gap-1">
          {fotos.map((foto, i) => (
            <button
              key={`dot-${foto.src}-${i}`}
              type="button"
              onClick={() => ir(i)}
              aria-label={`Ir a la foto ${i + 1} de ${total}: ${foto.titulo}`}
              aria-current={i === indice ? 'true' : undefined}
              className={cn(
                'flex size-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro focus-visible:ring-offset-2',
                oscuro ? 'focus-visible:ring-offset-verde' : 'focus-visible:ring-offset-blanco',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'block h-1.5 rounded-full transition-all duration-300',
                  i === indice ? 'w-7 bg-oro' : 'w-1.5',
                  i === indice
                    ? ''
                    : oscuro
                      ? 'bg-blanco/30 group-hover/carrusel:bg-blanco/50'
                      : 'bg-verde/25 group-hover/carrusel:bg-verde/45',
                )}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {permitirAutoplay && !reducido && (
            <button
              type="button"
              onClick={() => {
                setReproduciendo((valor) => !valor)
                // El clic deja el foco en este botón; no debe pausar el autoplay
                // que el usuario acaba de activar.
                setPausado(false)
              }}
              aria-pressed={reproduciendo}
              aria-label={
                reproduciendo ? 'Pausar reproducción automática' : 'Activar reproducción automática'
              }
              className={cn(
                'inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro focus-visible:ring-offset-2',
                oscuro
                  ? 'border-oro/40 text-oro hover:bg-oro hover:text-verde-oscuro focus-visible:ring-offset-verde'
                  : 'border-verde/25 text-verde hover:border-oro hover:bg-oro hover:text-verde-oscuro focus-visible:ring-offset-blanco',
              )}
            >
              {reproduciendo ? (
                <Pause className="size-3.5" aria-hidden="true" />
              ) : (
                <Play className="size-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {reproduciendo ? 'Pausar' : 'Reproducción automática'}
              </span>
              <span className="sm:hidden">Auto</span>
            </button>
          )}
          <p className={cn('text-xs font-medium', oscuro ? 'text-blanco/55' : 'text-carbono/55')}>
            Desliza o usa <span aria-hidden="true">← →</span>
          </p>
        </div>
      </div>
    </div>
  )
}
