import { createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, MapPin, Sparkles } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { TimelineSeccion } from '~/components/sections/TimelineSeccion'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { FECHA_ENTREGA_PROYECTO } from '~/data/financiamiento'
import { lotes } from '~/data/lotes'
import { hitos } from '~/data/timeline'
import { sitio } from '~/data/site'
import { seo } from '~/lib/seo'

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export const Route = createFileRoute('/timeline')({
  head: () => {
    const proyecto = getProyectoActivo()
    const titulo = `Línea de tiempo · ${sitio.nombre} · De la idea a la entrega`
    const descripcion = `Conoce los hitos principales de ${sitio.nombre}: la compra del terreno, el plano oficial, la primera venta, la apertura de vías y la entrega del proyecto en ${FECHA_ENTREGA_PROYECTO}.`
    const imagen = `${sitio.dominio}${proyecto.seo.imagen ?? proyecto.hero}`

    return {
      meta: [
        ...seo({
          title: titulo,
          description: descripcion,
          keywords:
            'historia montebello ambato, línea de tiempo montebello, hitos urbanización ambato, entrega noviembre 2027',
          image: imagen,
          siteName: sitio.nombre,
        }),
      ],
      links: [{ rel: 'canonical', href: `${sitio.dominio}/timeline` }],
    }
  },
  component: Timeline,
})

function Timeline() {
  const proyecto = getProyectoActivo()
  const entrega = capitalizar(FECHA_ENTREGA_PROYECTO)

  return (
    <main id="timeline" className="bg-arena-tenue">
      {/* Cabecera */}
      <header className="relative isolate overflow-hidden bg-verde-oscuro pb-16 pt-28 text-blanco sm:pb-20 sm:pt-32">
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center opacity-15"
          style={{ backgroundImage: `url(${proyecto.hero})` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-b from-verde-oscuro/80 via-verde-oscuro/95 to-verde-oscuro"
          aria-hidden="true"
        />
        <div
          className="hero-grid absolute inset-0 -z-10 opacity-15 [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]"
          aria-hidden="true"
        />
        <div
          className="absolute -left-24 top-10 -z-10 size-80 rounded-full bg-oro/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-arena/80 transition-colors hover:text-oro"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Volver al proyecto
          </a>

          <div className="mt-7">
            <Badge variant="blanco" className="glass">
              <Sparkles className="size-3.5 text-oro" aria-hidden="true" />
              Nuestra historia
            </Badge>
          </div>

          <h1 className="texto-balanceado mt-5 font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-blanco sm:text-5xl lg:text-6xl">
            De la idea a la{' '}
            <span className="bg-gradient-to-r from-oro via-oro-claro to-oro bg-[length:200%_auto] bg-clip-text text-transparent">
              entrega
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-arena sm:text-lg">
            Cada etapa de {sitio.nombre} quedó marcada por una decisión, un plano y mucho trabajo en
            equipo. Esta es la línea de tiempo que nos trajo hasta aquí.
          </p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            {[`${hitos.length} hitos`, `${lotes.length} lotes`, `Entrega ${entrega}`].map(
              (chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blanco/25 bg-blanco/10 px-3 py-1.5 text-xs font-medium text-blanco/90 backdrop-blur"
                >
                  <span className="size-1.5 rounded-full bg-oro" aria-hidden="true" />
                  {chip}
                </span>
              ),
            )}
          </div>

          <p className="mt-6 inline-flex items-center gap-2 text-sm text-arena">
            <MapPin className="size-4 text-oro" aria-hidden="true" />
            {sitio.direccion}
          </p>
        </div>
      </header>

      <TimelineSeccion conCierre />
    </main>
  )
}
