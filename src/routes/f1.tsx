import { useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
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
import { sitio, urlWhatsapp } from '~/data/site'
import { formatoMoneda } from '~/lib/format'
import { seo } from '~/lib/seo'
import { enviarLead } from '~/server/lead'

const MOTIVOS = ['Llámenme urgente', 'Envíen info por WhatsApp', 'Quiero visitar el proyecto']

const CODIGOS = [
  { codigo: '+593', etiqueta: 'EC +593' },
  { codigo: '+51', etiqueta: 'PE +51' },
  { codigo: '+57', etiqueta: 'CO +57' },
  { codigo: '+52', etiqueta: 'MX +52' },
  { codigo: '+1', etiqueta: 'US +1' },
  { codigo: '+34', etiqueta: 'ES +34' },
]

const CAMPO =
  'h-12 w-full rounded-xl border border-arena/70 bg-arena-tenue/50 px-3.5 text-sm text-carbono shadow-sm transition-all duration-200 placeholder:text-carbono/35 focus:border-oro focus:bg-blanco focus:outline-none focus:ring-4 focus:ring-oro/15'

const ETIQUETA =
  'mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-carbono/60'

export const Route = createFileRoute('/f1')({
  head: () => {
    const proyecto = getProyectoActivo()
    const precioDesde = proyecto.precioDesde ?? Math.min(...lotes.map((lote) => lote.precioTotal))
    const titulo = `Lotes en Ambato desde ${formatoMoneda(precioDesde)} · ${sitio.nombre}`
    const descripcion = `Lotes desde ${formatoMoneda(precioDesde)} con entrada del 50%, cuotas hasta ${FECHA_LIMITE_CUOTAS} y entrega en ${FECHA_ENTREGA_PROYECTO}. Déjanos tus datos y te llamamos.`
    const imagen = `${sitio.dominio}${proyecto.seo.imagen ?? proyecto.hero}`

    return {
      meta: [
        ...seo({
          title: titulo,
          description: descripcion,
          keywords:
            'lotes ambato, lotes en venta ambato, terrenos ambato, montebello ambato, entrada 50%, financiamiento directo ambato',
          image: imagen,
          siteName: sitio.nombre,
        }),
      ],
      links: [{ rel: 'canonical', href: `${sitio.dominio}/f1` }],
    }
  },
  component: CampanaF1,
})

function CampanaF1() {
  const proyecto = getProyectoActivo()
  const navigate = useNavigate()
  const precioDesde = proyecto.precioDesde ?? Math.min(...lotes.map((lote) => lote.precioTotal))
  const areaMinima = Math.min(...lotes.map((lote) => lote.area))
  const disponibles = lotes.filter((lote) => lote.estado === 'Disponible').length
  const entrada = Math.round(ENTRADA_PORCENTAJE * 100)

  const [nombre, setNombre] = useState('')
  const [codigo, setCodigo] = useState('+593')
  const [celular, setCelular] = useState('')
  const [motivo, setMotivo] = useState('')
  const [acepta, setAcepta] = useState(false)
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'error'>('idle')
  const [error, setError] = useState('')
  const [fallback, setFallback] = useState(false)

  const telefono = `${codigo} ${celular.replace(/\D/g, '')}`.trim()

  const textoWhatsapp = [
    `Hola 👋, soy ${nombre.trim() || 'un interesado'}.`,
    `Quiero información de ${sitio.nombre}.`,
    motivo ? `Motivo: ${motivo}.` : '',
    `Mi celular es ${telefono || 'el que registré en el formulario'}.`,
  ]
    .filter(Boolean)
    .join(' ')

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (estado === 'enviando') return

    if (!acepta) {
      setFallback(false)
      setError('Para continuar, acepta el tratamiento de tus datos personales.')
      setEstado('error')
      return
    }

    if (celular.replace(/\D/g, '').length < 6) {
      setFallback(false)
      setError('Ingresa un número de celular válido.')
      setEstado('error')
      return
    }

    if (!motivo) {
      setFallback(false)
      setError('Elige el motivo de tu contacto.')
      setEstado('error')
      return
    }

    setEstado('enviando')
    setError('')
    setFallback(false)

    try {
      const resultado = await enviarLead({
        data: {
          nombre: nombre.trim(),
          telefono,
          email: '',
          presupuesto: 'No definido',
          proyecto: proyecto.slug,
          mensaje: `Motivo: ${motivo}. Origen: campaña /f1.`,
        },
      })

      if (resultado.ok) {
        navigate({ to: '/gracias' })
        return
      }

      setFallback(true)
      setError(
        resultado.status
          ? `No pudimos registrar tus datos (error ${resultado.status}).`
          : 'No pudimos conectar con el servidor.',
      )
      setEstado('error')
    } catch {
      setFallback(true)
      setError('No pudimos enviar el formulario. Revisa tu conexión e inténtalo de nuevo.')
      setEstado('error')
    }
  }

  return (
    <main
      id="f1"
      aria-labelledby="f1-titulo"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-verde-oscuro pb-20 pt-24 text-blanco sm:pt-28"
    >
      <MetaPixel contenido={`${sitio.nombre} · campaña /f1`} />

      {/* Fondo de campaña */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: `url(${proyecto.hero})` }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-r from-verde-oscuro via-verde-oscuro/95 to-verde/70"
        aria-hidden="true"
      />
      <div className="hero-vignette absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="hero-grid absolute inset-0 -z-10 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_75%)]"
        aria-hidden="true"
      />
      <div
        className="absolute -right-24 top-24 -z-10 size-96 rounded-full bg-oro/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto my-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8">
        {/* Copy de campaña */}
        <section className="max-w-2xl">
          <Badge variant="blanco" className="glass">
            <Sparkles className="size-3.5 text-oro" aria-hidden="true" />
            Campaña especial · Ambato
          </Badge>

          <h1
            id="f1-titulo"
            className="texto-balanceado mt-5 font-display text-4xl font-extrabold uppercase leading-[1.02] tracking-tight text-blanco sm:text-5xl lg:text-6xl"
          >
            ¿Buscas un lote en Ambato?
            <span className="mt-3 block bg-gradient-to-r from-oro via-oro-claro to-oro bg-[length:200%_auto] bg-clip-text text-transparent">
              Tu lote desde {formatoMoneda(precioDesde)}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-arena sm:text-lg">
            Con entrada del {entrada}%, cuotas hasta {FECHA_LIMITE_CUOTAS} y entrega en{' '}
            {FECHA_ENTREGA_PROYECTO}. Déjanos tus datos y te llamamos ahora mismo.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              `${lotes.length} lotes desde ${areaMinima} m²`,
              `${formatoMoneda(PRECIO_M2)} por m²`,
              `Entrega ${FECHA_ENTREGA_PROYECTO}`,
            ].map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1.5 rounded-full border border-blanco/25 bg-blanco/10 px-3 py-1.5 text-xs font-medium text-blanco/90 backdrop-blur"
              >
                <Check className="size-3.5 text-oro" aria-hidden="true" />
                {chip}
              </span>
            ))}
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-oro/40 bg-oro/10 px-3.5 py-1.5 text-sm font-semibold text-blanco backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-oro opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-oro" />
            </span>
            Quedan {disponibles} lotes disponibles
          </div>

          <ul className="mt-7 grid gap-3 text-sm text-arena sm:grid-cols-3">
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-oro" aria-hidden="true" />
              Crédito directo, sin intereses
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-oro" aria-hidden="true" />
              Escrituras individuales
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-oro" aria-hidden="true" />
              {sitio.direccion.split(',')[0]}
            </li>
          </ul>

          <a
            href={urlWhatsapp(textoWhatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-oro underline decoration-oro/40 underline-offset-4 transition-colors hover:text-oro-claro"
          >
            <WhatsAppIcon className="size-4" aria-hidden="true" />
            Prefiero escribir por WhatsApp
          </a>
        </section>

        {/* Formulario corto */}
        <section
          aria-labelledby="f1-form-title"
          className="rounded-[1.75rem] bg-blanco p-5 text-carbono shadow-2xl shadow-verde-oscuro/50 ring-1 ring-blanco/50 sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-oro">
                Llamada inmediata
              </p>
              <h2
                id="f1-form-title"
                className="mt-1 font-display text-2xl font-bold leading-tight text-verde"
              >
                Déjanos tus datos
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-carbono/60">
                Te llamamos para contarte disponibilidad, precios y plan de pagos.
              </p>
            </div>
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-verde/10 text-verde">
              <Phone className="size-5" aria-hidden="true" />
            </span>
          </div>

          <form onSubmit={enviar} className="mt-5 space-y-4">
            <div>
              <label htmlFor="f1-nombre" className={ETIQUETA}>
                <User className="size-3.5 text-oro" aria-hidden="true" />
                Nombre y apellido
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-carbono/30"
                  aria-hidden="true"
                />
                <input
                  id="f1-nombre"
                  required
                  minLength={2}
                  maxLength={120}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre y apellido"
                  autoComplete="name"
                  className={`${CAMPO} pl-10`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="f1-celular" className={ETIQUETA}>
                <Phone className="size-3.5 text-oro" aria-hidden="true" />
                Número de celular
              </label>
              <div className="grid grid-cols-[7.25rem_1fr] gap-2">
                <select
                  aria-label="Código de país"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className={`${CAMPO} cursor-pointer appearance-none px-3 pr-8`}
                >
                  {CODIGOS.map((opcion) => (
                    <option key={opcion.codigo} value={opcion.codigo}>
                      {opcion.etiqueta}
                    </option>
                  ))}
                </select>
                <input
                  id="f1-celular"
                  required
                  type="tel"
                  inputMode="tel"
                  pattern="[0-9 ]{6,12}"
                  maxLength={12}
                  value={celular}
                  onChange={(e) => setCelular(e.target.value)}
                  placeholder="99 123 4567"
                  autoComplete="tel-national"
                  className={CAMPO}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-carbono/45">
                Elige tu país e ingresa el número de celular.
              </p>
            </div>

            <div>
              <label htmlFor="f1-motivo" className={ETIQUETA}>
                <Sparkles className="size-3.5 text-oro" aria-hidden="true" />
                Motivo del contacto
              </label>
              <div className="relative">
                <select
                  id="f1-motivo"
                  required
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  className={`${CAMPO} cursor-pointer appearance-none pr-10`}
                >
                  <option value="" disabled>
                    Elige una opción
                  </option>
                  {MOTIVOS.map((opcion) => (
                    <option key={opcion} value={opcion}>
                      {opcion}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-oro"
                  aria-hidden="true"
                />
              </div>
            </div>

            <label
              htmlFor="f1-consentimiento"
              className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-arena/60 bg-arena-tenue/40 p-3 text-[12px] leading-relaxed text-carbono/70 transition-colors hover:border-oro/50"
            >
              <input
                id="f1-consentimiento"
                type="checkbox"
                required
                checked={acepta}
                onChange={(e) => setAcepta(e.target.checked)}
                className="mt-0.5 size-4 shrink-0 cursor-pointer accent-oro"
              />
              <span>
                Acepto el{' '}
                <a
                  href="/politica-de-privacidad"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-verde underline decoration-oro/60 underline-offset-2 hover:text-oro"
                >
                  tratamiento de mis datos personales
                </a>{' '}
                para que {sitio.nombre} me contacte.
              </span>
            </label>

            {estado === 'error' && (
              <div
                role="alert"
                className="overflow-hidden rounded-xl border border-vendido/25 bg-vendido/5 p-3.5 text-sm text-carbono/80"
              >
                <p className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-vendido" aria-hidden="true" />
                  <span>{error}</span>
                </p>
                {fallback && (
                  <Button asChild variant="wa" size="sm" className="mt-3 w-full">
                    <a href={urlWhatsapp(textoWhatsapp)} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="size-4" aria-hidden="true" />
                      Continuar por WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full text-base shadow-lg shadow-oro/25"
              disabled={estado === 'enviando'}
            >
              {estado === 'enviando' ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Enviando…
                </>
              ) : (
                <>
                  <Phone className="size-4" aria-hidden="true" />
                  Quiero que me llamen
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-carbono/45">
              <ShieldCheck className="size-3.5 text-verde/60" aria-hidden="true" />
              Tus datos se envían a {sitio.nombre}. Si el envío falla, puedes continuar por
              WhatsApp.
            </p>
          </form>
        </section>
      </div>

      <div className="relative mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-blanco/15 bg-blanco/5 px-5 py-4 text-xs text-arena backdrop-blur sm:flex-row">
          <p>
            {sitio.nombre} · {sitio.direccion}
          </p>
          <a
            href="/"
            className="font-semibold text-oro underline decoration-oro/40 underline-offset-4 transition-colors hover:text-oro-claro"
          >
            Ver el proyecto completo
          </a>
        </div>
      </div>
    </main>
  )
}
