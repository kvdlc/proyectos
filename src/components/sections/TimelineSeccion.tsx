import { ArrowRight, CalendarDays, Milestone, Sparkles } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Reveal } from '~/components/ui/reveal'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'
import { FECHA_ENTREGA_PROYECTO, FECHA_LIMITE_CUOTAS } from '~/data/financiamiento'
import { lotes } from '~/data/lotes'
import { hitos, hitosDestacados } from '~/data/timeline'
import { mensajeVisita, sitio, urlWhatsapp } from '~/data/site'
import { cn } from '~/lib/utils'

interface TimelineSeccionProps {
  /**
   * `resumen` (landing): bloque informativo con 3 hitos, cifras y botón a
   * `/timeline`. `completo` (página `/timeline`): todos los hitos.
   */
  modo?: 'resumen' | 'completo'
  /**
   * Muestra el bloque de cierre comercial con WhatsApp y acceso al masterplan.
   * En la landing se omite (`false`) porque el CTA final ya cumple ese rol.
   */
  conCierre?: boolean
}

/**
 * Sección "Línea de tiempo". La landing muestra solo un resumen con CTA a la
 * página completa; `/timeline` renderiza todos los hitos. Los hitos viven en
 * `src/data/timeline.ts`.
 */
export function TimelineSeccion({ modo = 'completo', conCierre = false }: TimelineSeccionProps) {
  if (modo === 'resumen') return <TimelineResumen />
  return <TimelineCompleto conCierre={conCierre} />
}

/** Bloque informativo de la landing: no muestra todo el timeline. */
function TimelineResumen() {
  const disponibles = lotes.filter((lote) => lote.estado === 'Disponible').length

  const cifras = [
    { valor: `${hitos.length}`, etiqueta: 'hitos documentados' },
    { valor: '2023–2025', etiqueta: 'años de trabajo' },
    { valor: `${disponibles}`, etiqueta: 'lotes disponibles' },
  ]

  return (
    <section
      id="cronologia"
      aria-labelledby="cronologia-titulo"
      className="relative overflow-hidden bg-arena-tenue pb-20 pt-20 sm:pb-24 sm:pt-24"
    >
      <div
        className="pointer-events-none absolute -right-32 top-10 size-96 rounded-full bg-oro/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-oro">
            Cronología del proyecto
          </p>
          <h2
            id="cronologia-titulo"
            className="texto-balanceado mt-2 font-display text-3xl font-bold tracking-tight text-verde sm:text-4xl"
          >
            Conoce la historia del proyecto
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-carbono/60">
            Desde la compra del terreno y las factibilidades hasta las primeras ventas y la apertura
            de vías. Un recorrido por los hitos que hicieron posible {sitio.nombre}.
          </p>
        </div>

        <dl className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-3 sm:gap-6">
          {cifras.map((cifra) => (
            <div
              key={cifra.etiqueta}
              className="rounded-2xl border border-arena/70 bg-blanco px-3 py-5 text-center shadow-sm"
            >
              <dt className="sr-only">{cifra.etiqueta}</dt>
              <dd>
                <span className="block font-display text-2xl font-extrabold text-verde sm:text-3xl">
                  {cifra.valor}
                </span>
                <span className="mt-1 block text-[11px] font-semibold uppercase tracking-wide text-carbono/50">
                  {cifra.etiqueta}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <ul className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-3">
          {hitosDestacados.map((hito, indice) => (
            <li key={hito.id}>
              <Reveal delay={indice * 0.05}>
                <article className="flex h-full flex-col rounded-2xl border border-arena/70 bg-blanco p-5 shadow-xl shadow-verde-oscuro/5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-oro/10 px-2.5 py-1 text-[11px] font-bold text-oro">
                      <CalendarDays className="size-3" aria-hidden="true" />
                      {hito.fecha}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-carbono/40">
                      {hito.etapa}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold leading-snug text-verde">
                    {hito.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-carbono/65">{hito.descripcion}</p>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-center gap-2">
          <Button asChild variant="primario" size="lg" className="sheen">
            <a href="/timeline">
              <Milestone className="size-4" aria-hidden="true" />
              Ver la línea de tiempo completa
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </Button>
          <p className="text-xs text-carbono/50">
            Los {hitos.length} hitos, con sus fechas y descripciones, en una sola página.
          </p>
        </div>
      </div>
    </section>
  )
}

/** Lista completa de hitos (página `/timeline`). */
function TimelineCompleto({ conCierre }: { conCierre: boolean }) {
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
            La cronología publicada del proyecto, con sus fechas originales: factibilidades, planos,
            linderos, primeras ventas, apertura de vías y las etapas anunciadas.
          </p>
        </div>

        <ol className="relative mx-auto mt-14 max-w-5xl">
          <div
            className="absolute bottom-0 left-[13px] top-0 w-px bg-gradient-to-b from-oro/10 via-oro/60 to-oro sm:left-1/2"
            aria-hidden="true"
          />

          {hitos.map((hito, indice) => {
            const aLaDerecha = indice % 2 === 1

            return (
              <li
                key={hito.id}
                className="relative pb-10 pl-10 last:pb-0 sm:grid sm:grid-cols-2 sm:gap-14 sm:pl-0"
              >
                <span
                  className={cn(
                    'absolute left-[7px] top-1 z-10 rounded-full border-2 border-oro sm:left-1/2 sm:-translate-x-1/2',
                    hito.destacado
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
                      hito.proyeccion
                        ? 'border-dashed border-oro/40 bg-blanco/70'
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
                      <span className="inline-flex items-center gap-1 rounded-full bg-oro/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-oro">
                        <CalendarDays className="size-3" aria-hidden="true" />
                        {hito.fecha}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-carbono/40">
                        {hito.etapa}
                      </span>
                      {hito.proyeccion && (
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-carbono/30">
                          · Proyección
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 font-display text-lg font-bold leading-snug text-verde sm:text-xl">
                      {hito.titulo}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-carbono/65">
                      {hito.descripcion}
                    </p>

                    {hito.destacado && (
                      <Badge variant="oro" className="mt-4">
                        Hito clave
                      </Badge>
                    )}
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ol>

        <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-carbono/50">
          Cronología tomada de la línea de tiempo publicada del proyecto. Las fechas se conservan
          tal como se publicaron, incluidas las etapas anunciadas como &quot;Próximamente&quot;.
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
