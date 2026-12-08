import { HelpCircle } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion'
import { Badge } from '~/components/ui/badge'
import { Reveal, Stagger, StaggerItem } from '~/components/ui/reveal'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { sitio } from '~/data/site'

const PREGUNTAS_POR_DEFECTO = [
  {
    q: '¿Cómo reservo mi lote?',
    a: 'Escríbenos por WhatsApp o deja tus datos en el formulario. El equipo comercial te comparte la disponibilidad, el precio y el plan de pagos.',
  },
  {
    q: '¿Qué formas de pago tienen?',
    a: 'Contamos con financiamiento directo y opciones de pago de contado. El plan se define con el equipo comercial según el lote y tu forma de pago.',
  },
  {
    q: '¿Los lotes tienen escritura?',
    a: 'Sí. Cada lote se escritura a nombre del comprador al completar el plan de pago acordado.',
  },
  {
    q: '¿Puedo visitar el proyecto?',
    a: 'Sí. Agenda una visita por WhatsApp y el equipo te acompaña para recorrer el terreno y resolver tus dudas.',
  },
]

export function Faq() {
  const proyecto = getProyectoActivo()
  const preguntas = proyecto.faq?.length ? proyecto.faq : PREGUNTAS_POR_DEFECTO

  return (
    <section id="faq" className="bg-blanco py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <Badge variant="verde" className="mb-4">
            <HelpCircle className="size-3.5" />
            Preguntas frecuentes
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">Resolvemos tus dudas</h2>
          <p className="mt-4 text-carbono/65">
            Todo lo que necesitas saber antes de visitar {sitio.nombre}.
          </p>
        </Reveal>

        <Stagger delayInicial={0.1} className="mt-10">
          <Accordion type="single" collapsible>
            {preguntas.map((p, i) => (
              <StaggerItem key={p.q}>
                <AccordionItem value={`item-${i}`}>
                  <AccordionTrigger>{p.q}</AccordionTrigger>
                  <AccordionContent>{p.a}</AccordionContent>
                </AccordionItem>
              </StaggerItem>
            ))}
          </Accordion>
        </Stagger>
      </div>
    </section>
  )
}
