import { useState } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react'
import { enviarLead } from '~/server/lead'
import { mensajeInfo, sitio, urlWhatsapp } from '~/data/site'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { trackLead } from '~/lib/analytics'
import { Button } from '~/components/ui/button'
import { Input, Label, Textarea } from '~/components/ui/input'
import { Select } from '~/components/ui/select'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'

const PRESUPUESTOS_POR_DEFECTO = [
  'Menos de $50.000',
  'Entre $50.000 y $80.000',
  'Entre $80.000 y $120.000',
  'Más de $120.000',
  'Aún no lo defino',
]

type Estado = 'idle' | 'enviando' | 'ok' | 'error'

export function LeadForm() {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [presupuesto, setPresupuesto] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [estado, setEstado] = useState<Estado>('idle')
  const [error, setError] = useState('')
  const [usoFallback, setUsoFallback] = useState(false)

  const opciones = getProyectoActivo().presupuestos ?? PRESUPUESTOS_POR_DEFECTO

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (estado === 'enviando') return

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
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-oro/40 bg-oro/10 p-8 text-center">
        <CheckCircle2 className="size-10 text-oro" />
        <p className="font-display text-lg font-bold text-blanco">
          ¡Recibimos tus datos, {nombre.split(' ')[0]}!
        </p>
        <p className="text-sm text-arena">
          El equipo comercial de {sitio.nombre} te contactará a la brevedad.
        </p>
        <a
          href={urlWhatsapp(mensajeInfo(nombre.split(' ')[0]))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-oro hover:underline"
        >
          <WhatsAppIcon className="size-4" />
          También puedes escribirnos por WhatsApp
        </a>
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
    <form onSubmit={enviar} className="space-y-4">
      <div>
        <Label htmlFor="lead-nombre">Nombre</Label>
        <Input
          id="lead-nombre"
          required
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Tu nombre completo"
          autoComplete="name"
          className="mt-1.5"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="lead-telefono">Teléfono</Label>
          <Input
            id="lead-telefono"
            required
            type="tel"
            inputMode="tel"
            pattern="[0-9+() -]{7,20}"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="09X XXX XXXX"
            autoComplete="tel"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="lead-email">Email</Label>
          <Input
            id="lead-email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            autoComplete="email"
            className="mt-1.5"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="lead-presupuesto">Presupuesto</Label>
        <Select
          id="lead-presupuesto"
          value={presupuesto}
          onChange={(e) => setPresupuesto(e.target.value)}
          className="mt-1.5"
        >
          <option value="">Selecciona un rango (opcional)</option>
          {opciones.map((opcion) => (
            <option key={opcion} value={opcion}>
              {opcion}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="lead-mensaje">Mensaje</Label>
        <Textarea
          id="lead-mensaje"
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder="Cuéntanos qué buscas (opcional)"
          maxLength={1000}
          className="mt-1.5"
        />
      </div>

      {estado === 'error' && (
        <div className="rounded-xl border border-vendido/40 bg-vendido/15 p-3 text-sm text-blanco">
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

      <Button type="submit" variant="primario" className="w-full" disabled={estado === 'enviando'}>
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

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-arena/70">
        <WhatsAppIcon className="size-3.5 text-wa" />
        Tus datos se envían a {sitio.nombre}. Si el envío falla, puedes continuar por WhatsApp.
      </p>
    </form>
  )
}
