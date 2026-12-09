import { mensajeInfo, sitio, urlWhatsapp } from '~/data/site'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'

export function FloatingWhatsApp() {
  return (
    <a
      href={urlWhatsapp(mensajeInfo())}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribir a ${sitio.asesora} por WhatsApp`}
      className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-wa text-blanco shadow-xl shadow-wa/40 transition-transform duration-500 ease-out hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}
