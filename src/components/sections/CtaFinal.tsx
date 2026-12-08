import { ArrowRight, Phone } from 'lucide-react'
import { mensajeVisita, sitio, urlWhatsapp } from '~/data/site'
import { Button } from '~/components/ui/button'
import { Reveal } from '~/components/ui/reveal'

export function CtaFinal() {
  return (
    <section className="borde-suave relative overflow-hidden bg-verde">
      <div
        className="hero-glow absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 opacity-70"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
        <Reveal>
          <p className="font-display text-sm font-bold uppercase tracking-widest text-oro">
            {sitio.estatus} · {sitio.direccion}
          </p>
          <h2 className="titulo-seccion texto-balanceado mt-4 text-blanco">
            ¿Listo para conocer {sitio.nombre}?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-arena">
            Agenda una visita y recorre el proyecto en persona. El equipo comercial te muestra la
            disponibilidad y el plan de pagos.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="primario" size="lg" className="sheen shadow-lg shadow-oro/30">
              <a href={urlWhatsapp(mensajeVisita())} target="_blank" rel="noopener noreferrer">
                Agendar visita
                <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button asChild variant="outlineBlanco" size="lg" className="glass">
              <a href={`tel:+${sitio.telefonoLlamadas}`}>
                <Phone className="size-4" />
                {sitio.telefonoMostrar}
              </a>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
