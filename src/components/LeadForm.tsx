import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react'
import { enviarLead } from '~/server/lead'
import { mensajeInfo, sitio, urlWhatsapp } from '~/data/site'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { trackLead } from '~/lib/analytics'
import { Button } from '~/components/ui/button'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'

const PRESUPUESTOS_POR_DEFECTO = [
  'Menos de $40.000',
  'Entre $40.000 y $60.000',
  'Entre $60.000 y $90.000',
  'Más de $90.000',
  'Aún no lo defino',
]

const CAMPO =
  'h-12 w-full rounded-xl border border-arena/70 bg-arena-tenue/50 pl-10 pr-3.5 text-sm text-carbono shadow-sm transition-all duration-200 placeholder:text-carbono/35 focus:border-oro focus:bg-blanco focus:outline-none focus:ring-4 focus:ring-oro/15'

const ETIQUETA =
  'mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-carbono/60'

type Estado = 'idle' | 'enviando' | 'ok' | 'error'

export function LeadForm() {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [presupuesto, setPresupuesto] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [acepta, setAcepta] = useState(false)
  const [estado, setEstado] = useState<Estado>('idle')
  const [error, setError] = useState('')
  const [usoFallback, setUsoFallback] = useState(false)

  const opciones = getProyectoActivo().presupuestos ?? PRESUPUESTOS_POR_DEFECTO

  const reiniciar = () => {
    setEstado('idle')
    setError('')
    setUsoFallback(false)
    setNombre('')
    setTelefono('')
    setEmail('')
    setPresupuesto('')
    setMensaje('')
    setAcepta(false)
  }

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (estado === 'enviando') return

    if (!acepta) {
      setUsoFallback(false)
      setError('Para continuar, acepta el tratamiento de tus datos personales.')
      setEstado('error')
      return
    }

    setEstado('enviando')
    setError('')
    setUsoFallback(false)

    const datos = {
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      email: email.trim(),
      presupuesto: presupuesto || 'No definido',
      mensaje: mensaje.trim(),
      proyecto: sitio.slug,
    }

    try {
      const resultado = await enviarLead({ data: datos })
      trackLead({ nombre: datos.nombre, proyecto: datos.proyecto })

      if (resultado.ok) {
        setEstado('ok')
        return
      }

      setUsoFallback(true)
      setError(
        resultado.status
          ? `No pudimos registrar tus datos (error ${resultado.status}).`
          : 'No pudimos conectar con el servidor.',
      )
      setEstado('error')
    } catch {
      setUsoFallback(true)
      setError('No pudimos enviar el formulario. Revisa tu conexión e inténtalo de nuevo.')
      setEstado('error')
    }
  }

  if (estado === 'ok') {
    return (
      <div className="overflow-hidden rounded-3xl bg-blanco p-6 shadow-2xl shadow-verde-oscuro/30 ring-1 ring-blanco/40 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-verde/10 text-verde ring-8 ring-verde/5">
            <CheckCircle2 className="size-8" />
          </span>
          <p className="mt-5 font-display text-xl font-bold text-verde">
            ¡Recibimos tus datos, {nombre.split(' ')[0] || 'gracias'}!
          </p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-carbono/65">
            El equipo comercial de {sitio.nombre} te contactará a la brevedad para compartirte
            disponibilidad, precios y el plan de pagos.
          </p>
          <Button asChild variant="wa" className="mt-6 w-full">
            <a
              href={urlWhatsapp(mensajeInfo(nombre.split(' ')[0]))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="size-4" />
              Continuar por WhatsApp
            </a>
          </Button>
          <button
            type="button"
            onClick={reiniciar}
            className="mt-4 text-xs font-semibold text-carbono/50 underline decoration-arena underline-offset-4 transition-colors hover:text-verde"
          >
            Enviar otra solicitud
          </button>
        </div>
      </div>
    )
  }

  const textoWhatsapp = [
    `Hola 👋, soy ${nombre || 'un interesado'}.`,
    `Me interesa ${sitio.nombre}.`,
    presupuesto ? `Presupuesto: ${presupuesto}.` : '',
    mensaje ? `Mensaje: ${mensaje}.` : '',
    telefono ? `Mi teléfono es ${telefono}.` : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="rounded-3xl bg-blanco p-5 shadow-2xl shadow-verde-oscuro/30 ring-1 ring-blanco/40 sm:p-6">
      <form onSubmit={enviar} className="space-y-4">
        <div>
          <label htmlFor="lead-nombre" className={ETIQUETA}>
            <User className="size-3.5 text-oro" />
            Nombre completo
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-carbono/30" />
            <input
              id="lead-nombre"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre y apellido"
              autoComplete="name"
              className={CAMPO}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lead-telefono" className={ETIQUETA}>
              <Phone className="size-3.5 text-oro" />
              Teléfono
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-carbono/30" />
              <input
                id="lead-telefono"
                required
                type="tel"
                inputMode="tel"
                pattern="[0-9+\-\(\) ]{7,20}"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="09X XXX XXXX"
                autoComplete="tel"
                className={CAMPO}
              />
            </div>
          </div>
          <div>
            <label htmlFor="lead-email" className={ETIQUETA}>
              <Mail className="size-3.5 text-oro" />
              Correo
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-carbono/30" />
              <input
                id="lead-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                autoComplete="email"
                className={CAMPO}
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="lead-presupuesto" className={ETIQUETA}>
            <Wallet className="size-3.5 text-oro" />
            Presupuesto
          </label>
          <div className="relative">
            <Wallet className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-carbono/30" />
            <select
              id="lead-presupuesto"
              value={presupuesto}
              onChange={(e) => setPresupuesto(e.target.value)}
              className={`${CAMPO} cursor-pointer appearance-none pr-10`}
            >
              <option value="">Selecciona un rango (opcional)</option>
              {opciones.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-oro" />
          </div>
        </div>

        <div>
          <label htmlFor="lead-mensaje" className={ETIQUETA}>
            <MessageSquare className="size-3.5 text-oro" />
            Mensaje
          </label>
          <div className="relative">
            <MessageSquare className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-carbono/30" />
            <textarea
              id="lead-mensaje"
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Cuéntanos qué buscas (opcional)"
              maxLength={1000}
              rows={3}
              className={`${CAMPO} min-h-24 resize-none py-3 leading-relaxed`}
            />
          </div>
        </div>

        <label
          htmlFor="lead-consentimiento"
          className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-arena/60 bg-arena-tenue/40 p-3 text-[12px] leading-relaxed text-carbono/70 transition-colors hover:border-oro/50"
        >
          <input
            id="lead-consentimiento"
            type="checkbox"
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
            para que {sitio.nombre} me contacte sobre este proyecto.
          </span>
        </label>

        {estado === 'error' && (
          <div
            role="alert"
            className="overflow-hidden rounded-xl border border-vendido/25 bg-vendido/5 p-3.5 text-sm text-carbono/80"
          >
            <p className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-vendido" />
              <span>{error}</span>
            </p>
            {usoFallback && (
              <Button asChild variant="wa" size="sm" className="mt-3 w-full">
                <a href={urlWhatsapp(textoWhatsapp)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-4" />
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
              <Loader2 className="size-4 animate-spin" />
              Enviando…
            </>
          ) : (
            <>
              <Send className="size-4" />
              Solicitar información
            </>
          )}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-carbono/45">
          <ShieldCheck className="size-3.5 text-verde/60" />
          Tus datos se envían a {sitio.nombre}. Si el envío falla, puedes continuar por WhatsApp.
        </p>
      </form>
    </div>
  )
}
