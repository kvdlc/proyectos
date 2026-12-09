import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { HelpCircle, Minus, Plus } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Reveal } from '~/components/ui/reveal'
import { WhatsAppIcon } from '~/components/WhatsAppIcon'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { mensajeInfo, sitio, urlWhatsapp } from '~/data/site'

const PREGUNTAS_POR_DEFECTO = [
  {
    q: '¿Cómo reservo mi lote?',
    a: 'Escríbenos por WhatsApp o deja tus datos en el formulario. El equipo comercial te comparte la disponibilidad, el precio y el plan de pagos.',
  },
  {
    q: '¿Qué formas de pago tienen?',
    a: 'Entrada del 50% y saldo en cuotas flexibles según tu capacidad de pago, hasta octubre de 2027; el remanente se cancela a la firma de la escritura definitiva.',
  },
  {
    q: '¿Los lotes tienen escritura?',
    a: 'Sí. Cada lote se escritura a nombre del comprador a la firma de la escritura definitiva, al completar el plan de pago acordado.',
  },
  {
    q: '¿Puedo visitar el proyecto?',
    a: 'Sí. Agenda una visita por WhatsApp y el equipo te acompaña para recorrer el terreno y resolver tus dudas.',
  },
]

function Pregunta({
  valor,
  numero,
  pregunta,
  respuesta,
}: {
  valor: string
  numero: number
  pregunta: string
  respuesta: string
}) {
  return (
    <AccordionPrimitive.Item
      value={valor}
      className="group/card overflow-hidden rounded-2xl border border-arena/60 bg-blanco shadow-[0_2px_14px_-8px_rgba(2,64,83,0.3)] transition-all duration-500 ease-out hover:-translate-y-0.5 hover:border-oro/50 hover:shadow-[0_18px_40px_-24px_rgba(2,64,83,0.45)] data-[state=open]:border-oro/60 data-[state=open]:shadow-[0_20px_45px_-26px_rgba(2,64,83,0.5)]"
    >
      <AccordionPrimitive.Header className="flex">
        <AccordionPrimitive.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-oro">
          <span className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-verde/5 font-display text-[11px] font-bold text-verde/45 transition-colors duration-300 group-data-[state=open]:bg-oro/15 group-data-[state=open]:text-oro"
            >
              {String(numero).padStart(2, '0')}
            </span>
            <span className="font-display text-[15px] font-semibold leading-snug text-verde transition-colors duration-300 group-data-[state=open]:text-oro sm:text-base">
              {pregunta}
            </span>
          </span>

          <span
            aria-hidden="true"
            className="relative flex size-8 shrink-0 items-center justify-center rounded-full border border-oro/30 bg-oro/10 text-oro transition-colors duration-300 group-hover:border-oro/60 group-data-[state=open]:border-oro group-data-[state=open]:bg-oro group-data-[state=open]:text-verde"
          >
            <Plus className="absolute size-4 transition-all duration-300 group-data-[state=open]:rotate-90 group-data-[state=open]:opacity-0" />
            <Minus className="absolute size-4 rotate-90 opacity-0 transition-all duration-300 group-data-[state=open]:rotate-0 group-data-[state=open]:opacity-100" />
          </span>
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>

      <AccordionPrimitive.Content className="ps-collapsible overflow-hidden">
        <div className="mx-5 border-t border-dashed border-arena/60 pt-4 pb-5 text-sm leading-relaxed text-carbono/70">
          {respuesta}
        </div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  )
}

export function Faq() {
  const proyecto = getProyectoActivo()
  const preguntas = proyecto.faq?.length ? proyecto.faq : PREGUNTAS_POR_DEFECTO
  // Dos columnas independientes: al abrir una tarjeta solo se desplaza su columna.
  const mitad = Math.ceil(preguntas.length / 2)
  const columnas = [preguntas.slice(0, mitad), preguntas.slice(mitad)]

  return (
    <section id="faq" className="relative overflow-hidden bg-blanco py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-arena/25 to-transparent"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Badge variant="verde" className="mb-4">
            <HelpCircle className="size-3.5" />
            Preguntas frecuentes
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">Resolvemos tus dudas</h2>
          <p className="mt-4 text-carbono/65">
            Todo lo que necesitas saber antes de visitar {sitio.nombre}: precios, financiamiento,
            entrega y escrituras.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-x-5">
            {columnas.map((columna, indiceColumna) => (
              <AccordionPrimitive.Root
                key={indiceColumna}
                type="single"
                collapsible
                className="flex flex-col gap-4"
              >
                {columna.map((p, i) => {
                  const indice = indiceColumna === 0 ? i : mitad + i
                  return (
                    <Pregunta
                      key={p.q}
                      valor={`item-${indice}`}
                      numero={indice + 1}
                      pregunta={p.q}
                      respuesta={p.a}
                    />
                  )
                })}
              </AccordionPrimitive.Root>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.15} className="mt-10 text-center">
          <p className="text-sm text-carbono/60">
            ¿No encuentras tu respuesta?{' '}
            <a
              href={urlWhatsapp(mensajeInfo())}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-verde underline decoration-oro/60 decoration-2 underline-offset-4 transition-colors hover:text-oro"
            >
              <WhatsAppIcon className="size-4 text-wa" />
              Escríbenos por WhatsApp
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
