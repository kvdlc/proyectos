import { Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react'
import { assets } from '~/data/assets'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { sitio, urlWhatsapp, mensajeVisita } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { LeadForm } from '~/components/LeadForm'
import { Reveal, Stagger, StaggerItem } from '~/components/ui/reveal'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'

export function FooterContacto() {
  const proyecto = getProyectoActivo()
  const redes = sitio.redes
  const consulta = encodeURIComponent(sitio.mapaQuery)

  return (
    <footer id="contacto" className="relative overflow-hidden bg-verde text-arena">
      <div
        className="h-1 w-full bg-gradient-to-r from-transparent via-oro/60 to-transparent"
        aria-hidden="true"
      />
      <div
        className="hero-glow pointer-events-none absolute -top-20 left-1/2 h-72 w-[120%] -translate-x-1/2 opacity-40"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6 lg:px-8">
        <Reveal className="grid gap-12 lg:grid-cols-[1.1fr_1fr_0.9fr]">
          <div>
            <img
              src={assets.logos.blanco}
              alt={`Logo ${sitio.nombre}`}
              className="h-24 w-auto rounded-2xl bg-blanco object-contain p-1"
              width={96}
              height={96}
            />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-arena">
              {proyecto.descripcion}
            </p>

            <Stagger className="mt-6 space-y-3 text-sm">
              <StaggerItem className="flex items-center gap-3">
                <MapPin className="size-4 shrink-0 text-oro" />
                {sitio.direccion}
              </StaggerItem>
              <StaggerItem>
                <a
                  href={`tel:+${sitio.telefonoLlamadas}`}
                  className="flex items-center gap-3 transition-colors hover:text-oro"
                >
                  <Phone className="size-4 text-oro" />
                  {sitio.telefonoMostrar}
                </a>
              </StaggerItem>
              <StaggerItem>
                <a
                  href={sitio.web}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 transition-colors hover:text-oro"
                >
                  <Mail className="size-4 text-oro" />
                  {sitio.web.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </a>
              </StaggerItem>
            </Stagger>

            <div className="mt-6 rounded-2xl border border-oro/40 bg-oro/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-oro">
                {sitio.cargoAsesora}
              </p>
              <p className="mt-1 font-display text-lg font-bold text-blanco">{sitio.asesora}</p>
              <Button asChild variant="primario" size="sm" className="mt-3 w-full sm:w-auto">
                <a href={urlWhatsapp(mensajeVisita())} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-4" />
                  Escribir por WhatsApp
                </a>
              </Button>
            </div>

            {(redes.facebook || redes.instagram || redes.tiktok) && (
              <div className="mt-6 flex items-center gap-3">
                {redes.facebook && (
                  <a
                    href={redes.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Facebook de ${sitio.nombre}`}
                    className="flex size-10 items-center justify-center rounded-full border border-arena/40 text-arena transition-colors hover:border-oro hover:text-oro"
                  >
                    <Facebook className="size-4" />
                  </a>
                )}
                {redes.instagram && (
                  <a
                    href={redes.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Instagram de ${sitio.nombre}`}
                    className="flex size-10 items-center justify-center rounded-full border border-arena/40 text-arena transition-colors hover:border-oro hover:text-oro"
                  >
                    <Instagram className="size-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-blanco">
              Déjanos tus datos y te contactamos
            </h3>
            <p className="mt-2 text-sm text-arena">
              Completa el formulario y el equipo comercial de {sitio.nombre} te contacta.
            </p>
            <div className="mt-5">
              <LeadForm />
            </div>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-blanco">Ubicación</h3>
            <Badge variant="oro" className="mt-3">
              {proyecto.estatus ?? 'Proyecto disponible'}
            </Badge>
            <div className="mt-4 overflow-hidden rounded-2xl border border-arena/30">
              <iframe
                title={`Mapa de ${sitio.nombre}`}
                src={`https://www.google.com/maps?q=${consulta}&z=15&output=embed`}
                className="h-56 w-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="mt-2 text-xs text-arena/60">
              Mapa interactivo · requiere conexión a internet.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="border-t border-arena/20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-arena/70 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {sitio.nombre}. Todos los derechos reservados.
          </p>
          <p>
            {sitio.direccion.split(',').slice(-3, -1).join(', ')} ·{' '}
            <span className="text-oro">{sitio.telefonoMostrar}</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
