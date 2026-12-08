import { useEffect, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { ChevronRight, Menu, X, Phone } from 'lucide-react'
import { assets } from '~/data/assets'
import { lotes } from '~/data/lotes'
import { mensajeInfo, sitio, urlWhatsapp } from '~/data/site'
import { cn } from '~/lib/utils'
import { Button } from '~/components/ui/button'

interface Enlace {
  href: string
  label: string
}

function construirEnlaces(): Enlace[] {
  const enlaces: Enlace[] = [{ href: '#caracteristicas', label: 'El proyecto' }]

  if (assets.documentos.length > 0) enlaces.push({ href: '#anteproyecto', label: 'Anteproyecto' })
  if (assets.panoramicas.length > 0) enlaces.push({ href: '#recorrido', label: 'Recorrido 360°' })
  if (lotes.length > 0) {
    enlaces.push({ href: '#masterplan', label: 'Lotes' })
    enlaces.push({ href: '#inversion', label: 'Inversión' })
  }

  enlaces.push({ href: '#ubicacion', label: 'Ubicación' })
  if (assets.galeria.length > 0) enlaces.push({ href: '#galeria', label: 'Galería' })
  enlaces.push({ href: '#faq', label: 'FAQ' })
  enlaces.push({ href: '#contacto', label: 'Contacto' })

  return enlaces
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [progreso, setProgreso] = useState(0)
  const [activo, setActivo] = useState('')
  const enlaces = construirEnlaces()
  // En rutas secundarias (p. ej. la política de privacidad) los enlaces del menú
  // deben volver al inicio antes de saltar al ancla.
  const enInicio = useRouterState({ select: (estado) => estado.location.pathname === '/' })
  const prefijo = enInicio ? '' : '/'
  // Fondo oscuro (hero o menú móvil) → logo claro. Fondo claro (navbar sobre
  // una página interna o con scroll) → logo principal oscuro.
  const sobreHero = enInicio && !scrolled && !menuAbierto
  // El menú móvil abre un overlay oscuro: el logo debe seguir en su variante clara.
  const logo = menuAbierto || sobreHero ? assets.logos.blanco : assets.logos.verde

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      setProgreso(max > 0 ? (window.scrollY / max) * 100 : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const secciones = enlaces
      .map((e) => document.querySelector(e.href))
      .filter((el): el is HTMLElement => Boolean(el))

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActivo(`#${entry.target.id}`)
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )

    secciones.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuAbierto ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuAbierto])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        menuAbierto
          ? 'bg-verde-oscuro'
          : sobreHero
            ? 'border-b border-blanco/10 bg-gradient-to-b from-verde-oscuro/60 to-transparent'
            : 'border-b border-oro/30 bg-blanco/85 shadow-lg shadow-verde-oscuro/5 backdrop-blur-xl',
      )}
    >
      <div className="absolute inset-x-0 top-0 h-0.5 bg-oro/20" aria-hidden="true">
        <div
          className="h-full bg-oro transition-[width] duration-150 ease-out"
          style={{ width: `${progreso}%` }}
        />
      </div>

      <div className="relative mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href={`${prefijo}#inicio`}
          className="flex items-center gap-2"
          onClick={() => setMenuAbierto(false)}
        >
          <img
            src={logo}
            alt={`${sitio.nombre} — logo`}
            className="h-12 w-auto object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition-opacity duration-300 sm:h-14"
            width={75}
            height={56}
          />
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {enlaces.map((enlace) => {
            const esActivo = activo === enlace.href
            return (
              <a
                key={enlace.href}
                href={`${prefijo}${enlace.href}`}
                className={cn(
                  'relative rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  esActivo
                    ? 'text-oro'
                    : sobreHero
                      ? 'text-blanco/90 hover:text-oro'
                      : 'text-carbono/80 hover:text-oro',
                  esActivo &&
                    'after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-oro after:content-[""]',
                )}
              >
                {enlace.label}
              </a>
            )
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button
            asChild
            variant={sobreHero ? 'outlineBlanco' : 'primario'}
            size="sm"
            className="h-10 rounded-full px-4"
          >
            <a href={urlWhatsapp(mensajeInfo())} target="_blank" rel="noopener noreferrer">
              <Phone />
              Agendar visita
            </a>
          </Button>
        </div>

        <button
          type="button"
          className={cn(
            'rounded-lg p-2 transition-colors lg:hidden',
            menuAbierto ? 'text-blanco' : sobreHero ? 'text-blanco' : 'text-verde',
          )}
          onClick={() => setMenuAbierto((v) => !v)}
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
        >
          {menuAbierto ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Menú móvil: overlay a pantalla completa */}
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 top-18 z-30 overflow-y-auto bg-verde-oscuro transition-all duration-300 lg:hidden',
          menuAbierto ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        <nav className="flex min-h-full flex-col px-6 pb-8 pt-4">
          <div className="flex flex-col">
            {enlaces.map((enlace, i) => {
              const esActivo = activo === enlace.href
              return (
                <a
                  key={enlace.href}
                  href={`${prefijo}${enlace.href}`}
                  onClick={() => setMenuAbierto(false)}
                  style={{ transitionDelay: `${i * 30}ms` }}
                  className={cn(
                    'flex items-center justify-between border-b border-blanco/10 py-4 font-display text-2xl font-bold transition-colors',
                    esActivo ? 'text-oro' : 'text-blanco hover:text-oro',
                  )}
                >
                  {enlace.label}
                  <ChevronRight className={cn('size-5', esActivo ? 'text-oro' : 'text-oro/40')} />
                </a>
              )
            })}
          </div>

          <div className="mt-auto space-y-4 pt-8">
            <Button asChild variant="primario" size="lg" className="w-full">
              <a
                href={urlWhatsapp(mensajeInfo())}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuAbierto(false)}
              >
                <Phone />
                Agendar visita
              </a>
            </Button>
            <p className="text-center text-sm text-arena">
              {sitio.asesora} · {sitio.telefonoMostrar}
            </p>
          </div>
        </nav>
      </div>
    </header>
  )
}
