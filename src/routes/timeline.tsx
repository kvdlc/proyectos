import { createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, Sparkles } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Reveal } from '~/components/ui/reveal'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { FECHA_ENTREGA_PROYECTO, FECHA_LIMITE_CUOTAS } from '~/data/financiamiento'
import { lotes } from '~/data/lotes'
import { hitos } from '~/data/timeline'
import { mensajeVisita, sitio, urlWhatsapp } from '~/data/site'
import { seo } from '~/lib/seo'
import { cn } from '~/lib/utils'

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export const Route = createFileRoute('/timeline')({
  head: () => {
    const proyecto = getProyectoActivo()
    const titulo = `Línea de tiempo · ${sitio.nombre} · De la idea a la entrega`
    const descripcion = `Conoce los hitos de ${sitio.nombre}: factibilidades, planos, primeras ventas y obras, hasta la entrega del proyecto en ${FECHA_ENTREGA_PROYECTO}.`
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
  const disponibles = lotes.filter((lote) => lote.estado === 'Disponible').length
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

      {/* Línea de tiempo */}
      <section aria-labelledby="cronologia" className="relative overflow-hidden pb-24 pt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-oro">
              Cronología del proyecto
            </p>
            <h2
              id="cronologia"
              className="texto-balanceado mt-2 font-display text-3xl font-bold tracking-tight text-verde sm:text-4xl"
            >
              Los hitos que hicieron posible Montebello
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-carbono/60">
              Desde las factibilidades y los primeros planos hasta las vías y la entrega de cada
              lote con su escritura.
            </p>
          </div>

          <ol className="relative mx-auto mt-14 max-w-5xl">
            <div
              className="absolute bottom-0 left-[13px] top-0 w-px bg-gradient-to-b from-oro/10 via-oro/60 to-oro sm:left-1/2"
              aria-hidden="true"
            />

            {hitos.map((hito, indice) => {
              const aLaDerecha = indice % 2 === 1
              const esUltimo = indice === hitos.length - 1

              return (
                <li
                  key={hito.id}
                  className="relative pb-10 pl-10 last:pb-0 sm:grid sm:grid-cols-2 sm:gap-14 sm:pl-0"
                >
                  <span
                    className={cn(
                      'absolute left-[7px] top-1 z-10 rounded-full border-2 border-oro sm:left-1/2 sm:-translate-x-1/2',
                      esUltimo
                        ? 'size-5 bg-oro shadow-[0_0_0_7px_rgba(197,151,66,0.18)]'
                        : 'size-3.5 bg-arena-tenue',
                    )}
                    aria-hidden="true"
                  />

                  <Reveal
                    className={cn(
                      'sm:col-span-1',
                      aLaDerecha ? 'sm:col-start-2' : 'sm:col-start-1',
                    )}
                    variante={aLaDerecha ? 'derecha' : 'izquierda'}
                    delay={indice * 0.02}
                  >
                    <article
                      className={cn(
                        'rounded-2xl border p-5 shadow-xl shadow-verde-oscuro/5 sm:p-6',
                        esUltimo
                          ? 'border-oro/70 bg-verde text-blanco shadow-verde-oscuro/25'
                          : 'border-arena/70 bg-blanco',
                        !aLaDerecha && 'sm:text-right',
                      )}
                    >
                      <div
                        className={cn(
                          'flex flex-wrap items-center gap-2',
                          !aLaDerecha && 'sm:justify-end',
                        )}
                      >
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide',
                            esUltimo ? 'bg-oro text-verde-oscuro' : 'bg-oro/10 text-oro',
                          )}
                        >
                          <CalendarDays className="size-3" aria-hidden="true" />
                          {hito.fecha}
                        </span>
                        <span
                          className={cn(
                            'text-[10px] font-semibold uppercase tracking-[0.14em]',
                            esUltimo ? 'text-arena' : 'text-carbono/40',
                          )}
                        >
                          {hito.etapa}
                        </span>
                      </div>

                      <h3
                        className={cn(
                          'mt-3 font-display text-lg font-bold leading-snug sm:text-xl',
                          esUltimo ? 'text-blanco' : 'text-verde',
                        )}
                      >
                        {hito.titulo}
                      </h3>
                      <p
                        className={cn(
                          'mt-2 text-sm leading-relaxed',
                          esUltimo ? 'text-arena' : 'text-carbono/65',
                        )}
                      >
                        {hito.descripcion}
                      </p>

                      {esUltimo && (
                        <Badge variant="oro" className="mt-4">
                          Hito final · entrega del proyecto
                        </Badge>
                      )}
                    </article>
                  </Reveal>
                </li>
              )
            })}
          </ol>

          <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-carbono/50">
            Cronología referencial basada en los hitos publicados del proyecto. Las fechas se
            ajustan al cierre de cada etapa.
          </p>

          {/* Cierre comercial */}
          <div className="relative mt-14 overflow-hidden rounded-3xl bg-verde p-6 text-blanco shadow-2xl shadow-verde-oscuro/20 sm:p-9">
            <div
              className="hero-glow pointer-events-none absolute -right-20 -top-20 size-72 opacity-40"
              aria-hidden="true"
            />
            <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_auto]">
              <div>
                <Badge variant="blanco" className="glass">
                  <Sparkles className="size-3.5 text-oro" aria-hidden="true" />
                  Próxima etapa
                </Badge>
                <h2 className="mt-4 font-display text-2xl font-bold leading-tight sm:text-3xl">
                  ¿Quieres ser parte de la historia de Montebello?
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-arena">
                  Quedan {disponibles} lotes disponibles, con cuotas hasta {FECHA_LIMITE_CUOTAS} y
                  entrega en {FECHA_ENTREGA_PROYECTO}.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Button asChild variant="primario" size="lg" className="sheen">
                  <a href={urlWhatsapp(mensajeVisita())} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-4" aria-hidden="true" />
                    Agendar una visita
                  </a>
                </Button>
                <Button asChild variant="outlineBlanco" size="lg" className="glass">
                  <a href="/#masterplan">
                    Ver lotes disponibles
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
