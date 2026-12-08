import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  FileSignature,
  MapPin,
  Percent,
  Ruler,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { MetaPixel } from '~/components/MetaPixel'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'
import { getProyectoActivo } from '~/data/proyecto-activo'
import {
  ENTRADA_PORCENTAJE,
  FECHA_ENTREGA_PROYECTO,
  FECHA_LIMITE_CUOTAS,
} from '~/data/financiamiento'
import { lotes, PRECIO_M2 } from '~/data/lotes'
import { mensajeInfo, sitio, urlWhatsapp } from '~/data/site'
import { formatoMoneda } from '~/lib/format'
import { seo } from '~/lib/seo'

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export const Route = createFileRoute('/gracias')({
  head: () => {
    const proyecto = getProyectoActivo()
    const titulo = `¡Gracias! · ${sitio.nombre}`
    const descripcion =
      'Recibimos tus datos. Un asesor de Montebello se comunicará contigo para compartirte disponibilidad, precios y el plan de pagos.'
    const imagen = `${sitio.dominio}${proyecto.seo.imagen ?? proyecto.hero}`

    return {
      meta: [
        ...seo({
          title: titulo,
          description: descripcion,
          image: imagen,
          siteName: sitio.nombre,
        }),
        { name: 'robots', content: 'noindex, follow' },
      ],
      links: [{ rel: 'canonical', href: `${sitio.dominio}/gracias` }],
    }
  },
  component: Gracias,
})

function Gracias() {
  const proyecto = getProyectoActivo()
  const precioDesde = proyecto.precioDesde ?? Math.min(...lotes.map((lote) => lote.precioTotal))
  const areaMinima = Math.min(...lotes.map((lote) => lote.area))
  const disponibles = lotes.filter((lote) => lote.estado === 'Disponible').length
  const entrada = Math.round(ENTRADA_PORCENTAJE * 100)
  const entrega = capitalizar(FECHA_ENTREGA_PROYECTO)

  return (
    <main
      id="gracias"
      aria-labelledby="gracias-titulo"
      className="relative isolate min-h-svh overflow-hidden bg-verde-oscuro pb-24 pt-28 text-blanco sm:pt-32"
    >
      <MetaPixel lead contenido={`${sitio.nombre} · gracias`} />

      {/* Fondo de marca */}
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
        className="hero-glow absolute inset-x-0 top-0 -z-10 h-[34rem] opacity-50"
        aria-hidden="true"
      />
      <div
        className="hero-grid absolute inset-0 -z-10 opacity-20 [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="relative mx-auto flex size-20 items-center justify-center rounded-full border border-oro/40 bg-oro text-verde-oscuro shadow-[0_0_0_10px_rgba(197,151,66,0.12),0_20px_60px_rgba(0,0,0,0.35)]">
            <CheckCircle2 className="size-10" aria-hidden="true" />
            <span
              className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full border border-oro/50 bg-verde-oscuro text-oro"
              aria-hidden="true"
            >
              <Sparkles className="size-3.5" />
            </span>
          </div>

          <Badge variant="blanco" className="glass mt-7">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Solicitud recibida
          </Badge>

          <h1
            id="gracias-titulo"
            className="texto-balanceado mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-blanco sm:text-5xl lg:text-6xl"
          >
            ¡Felicidades! Estás un paso más cerca de{' '}
            <span className="bg-gradient-to-r from-oro via-oro-claro to-oro bg-clip-text text-transparent">
              tu lote
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-arena sm:text-lg">
            Un asesor de {sitio.nombre} se comunicará contigo. Si quieres información lo antes
            posible, escríbenos por WhatsApp y con gusto te atendemos.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="wa" size="lg" className="w-full sm:w-auto">
              <a
                href={urlWhatsapp(mensajeInfo())}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Escribir al equipo comercial por WhatsApp"
              >
                <WhatsAppIcon className="size-5" aria-hidden="true" />
                Escribir por WhatsApp
              </a>
            </Button>
            <Button asChild variant="outlineBlanco" size="lg" className="glass w-full sm:w-auto">
              <a href="/" aria-label="Volver a la página del proyecto Montebello">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Volver al proyecto
              </a>
            </Button>
          </div>

          <p className="mt-5 text-xs text-arena/70">
            Atención directa del equipo comercial · Sin intermediarios
          </p>
        </div>

        {/* Resumen comercial */}
        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-oscuro rounded-2xl p-5 text-center">
            <p className="font-display text-3xl font-bold text-oro">{lotes.length}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wider text-arena">lotes en total</p>
          </div>
          <div className="glass-oscuro rounded-2xl p-5 text-center">
            <p className="font-display text-2xl font-bold text-oro">{formatoMoneda(precioDesde)}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wider text-arena">
              desde · precio por lote
            </p>
          </div>
          <div className="glass-oscuro rounded-2xl p-5 text-center">
            <p className="font-display text-2xl font-bold text-oro">{formatoMoneda(PRECIO_M2)}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wider text-arena">por m²</p>
          </div>
          <div className="glass-oscuro rounded-2xl p-5 text-center">
            <p className="font-display text-xl font-bold text-oro">{entrega}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wider text-arena">
              entrega del proyecto
            </p>
          </div>
        </div>

        {/* Cómo se paga */}
        <div className="mt-5 rounded-3xl border border-oro/25 bg-blanco/5 p-5 backdrop-blur-xl sm:p-7">
          <div className="grid gap-5 sm:grid-cols-3 sm:divide-x sm:divide-blanco/15">
            <div className="flex items-start gap-3 sm:px-4 sm:first:pl-0">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-oro/15 text-oro">
                <Percent className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-blanco">Entrada del {entrada}%</p>
                <p className="mt-1 text-xs leading-relaxed text-arena">
                  Del valor del lote, para separar tu unidad.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 sm:px-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-oro/15 text-oro">
                <Wallet className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-blanco">Cuotas flexibles</p>
                <p className="mt-1 text-xs leading-relaxed text-arena">
                  Hasta {FECHA_LIMITE_CUOTAS}, según tu capacidad de pago.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 sm:px-4 sm:last:pr-0">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-oro/15 text-oro">
                <FileSignature className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold text-blanco">Saldo final</p>
                <p className="mt-1 text-xs leading-relaxed text-arena">
                  A la firma de la escritura definitiva.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-blanco/10 pt-5 text-sm text-arena sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-oro" aria-hidden="true" />
              {sitio.direccion}
            </p>
            <p className="flex items-center gap-2">
              <Ruler className="size-4 shrink-0 text-oro" aria-hidden="true" />
              Lotes desde {areaMinima} m² · {disponibles} disponibles
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/timeline"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-oro transition-colors hover:text-oro-claro"
          >
            Conoce la historia del proyecto
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 flex items-center justify-center gap-2 text-xs text-arena/50">
          <CalendarCheck2 className="size-3.5" aria-hidden="true" />
          {sitio.nombre} · {sitio.telefonoMostrar}
        </div>
      </div>
    </main>
  )
}
