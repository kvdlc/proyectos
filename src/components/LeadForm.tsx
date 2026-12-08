import { useState } from 'react'
import { CheckCircle2, Loader2, Send } from 'lucide-react'
import { enviarLead } from '~/server/lead'
import { lotes } from '~/data/lotes'
import { urlWhatsapp } from '~/data/site'
import { trackLead } from '~/lib/analytics'
import { Button } from '~/components/ui/button'
import { Input, Label } from '~/components/ui/input'
import { Select } from '~/components/ui/select'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'

export function LeadForm() {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [loteInteres, setLoteInteres] = useState('')
  const [estado, setEstado] = useState<'idle' | 'enviando' | 'ok' | 'fallo'>('idle')
  const [usoFallback, setUsoFallback] = useState(false)

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (estado === 'enviando') return

    setEstado('enviando')
    setUsoFallback(false)

    const datos = {
      nombre,
      telefono,
      loteInteres: loteInteres || 'Quiero información general',
    }

    try {
      const resultado = await enviarLead({ data: datos })
      trackLead(datos)
      if (resultado.ok) {
        setEstado('ok')
      } else {
        setUsoFallback(true)
        const mensaje = `Hola Salomé 👋, soy ${nombre}. Me interesa el lote: ${datos.loteInteres}. Mi teléfono es ${telefono}.`
        window.open(urlWhatsapp(mensaje), '_blank', 'noopener,noreferrer')
        setEstado('ok')
      }
    } catch {
      trackLead(datos)
      setUsoFallback(true)
      const mensaje = `Hola Salomé 👋, soy ${nombre}. Me interesa el lote: ${datos.loteInteres}. Mi teléfono es ${telefono}.`
      window.open(urlWhatsapp(mensaje), '_blank', 'noopener,noreferrer')
      setEstado('ok')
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
          {usoFallback
            ? 'Te abrimos WhatsApp para continuar con tu asesora Salomé Arcos.'
            : 'Salomé Arcos te contactará a la brevedad para coordinar tu visita.'}
        </p>
      </div>
    )
  }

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
      <div>
        <Label htmlFor="lead-telefono">Teléfono</Label>
        <Input
          id="lead-telefono"
          required
          type="tel"
          inputMode="tel"
          pattern="[0-9+ ]{7,15}"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="09X XXX XXXX"
          autoComplete="tel"
          className="mt-1.5"
        />
      </div>
      <div>
        <Label htmlFor="lead-lote">Lote de interés</Label>
        <Select
          id="lead-lote"
          value={loteInteres}
          onChange={(e) => setLoteInteres(e.target.value)}
          className="mt-1.5"
        >
          <option value="">Quiero información general</option>
          {lotes
            .filter((lote) => lote.estado === 'Disponible')
            .map((lote) => (
              <option key={lote.numero} value={`Lote ${lote.numero} · Bloque ${lote.bloque}`}>
                Lote {lote.numero} · Bloque {lote.bloque}
              </option>
            ))}
        </Select>
      </div>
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
        Si el envío falla, te redirigimos a WhatsApp automáticamente.
      </p>
    </form>
  )
}
