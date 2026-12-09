import { ArrowRight, CalendarDays, Sparkles } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Reveal } from '~/components/ui/reveal'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'
import { FECHA_ENTREGA_PROYECTO, FECHA_LIMITE_CUOTAS } from '~/data/financiamiento'
import { lotes } from '~/data/lotes'
import { hitos } from '~/data/timeline'
import { mensajeVisita, sitio, urlWhatsapp } from '~/data/site'
import { cn } from '~/lib/utils'

interface TimelineSeccionProps {
  /**
   * Muestra el bloque de cierre comercial con WhatsApp y acceso al masterplan.
   * En la landing se omite (`false`) porque el CTA final ya cumple ese rol.
   */
  conCierre?: boolean
}

/**
 * Sección "Línea de tiempo": los hitos del proyecto desde las factibilidades
 * hasta la entrega. Se reutiliza en la landing (`/`) y en la página
 * `/timeline`; los hitos viven en `src/data/timeline.ts`.
 */
export function TimelineSeccion({ conCierre = false }: TimelineSeccionProps) {
  const disponibles = lotes.filter((lote) => lote.estado === 'Disponible').length

  return (
    <section
      id="cronologia"
      aria-labelledby="cronologia-titulo"
      className="relative overflow-hidden bg-arena-tenue pb-20 pt-20 sm:pb-24 sm:pt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-oro">
            Cronología del proyecto
          </p>
          <h2
            id="cronologia-titulo"
            className="texto-balanceado mt-2 font-display text-3xl font-bold tracking-tight text-verde sm:text-4xl"
          >
            Los hitos que hicieron posible {sitio.nombre}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-carbono/60">
            Desde las factibilidades y los primeros planos hasta las vías y la entrega de cada lote
            con su escritura.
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
                  className={cn('sm:col-span-1', aLaDerecha ? 'sm:col-start-2' : 'sm:col-start-1')}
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
          Cronología referencial basada en los hitos publicados del proyecto. Las fechas se ajustan
          al cierre de cada etapa.
        </p>

        {conCierre && (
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
                  ¿Quieres ser parte de la historia de {sitio.nombre}?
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
        )}
      </div>
    </section>
  )
}
