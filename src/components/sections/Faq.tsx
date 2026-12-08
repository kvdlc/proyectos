import { HelpCircle } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion'
import { Badge } from '~/components/ui/badge'
import { Reveal, Stagger, StaggerItem } from '~/components/ui/reveal'
import { totalLotes } from '~/data/lotes'

const preguntas = [
  {
    q: '¿Cómo reservo un lote?',
    a: 'Contacta a nuestra asesora comercial Salomé Arcos por WhatsApp, eliges tu lote y bloqueamos su disponibilidad. El equipo te acompaña en cada paso del proceso.',
  },
  {
    q: '¿Cuáles son las formas de pago?',
    a: 'Dos opciones: pago de contado con 3% de descuento sobre el precio publicado, o el esquema de 50% de entrada y el 50% restante a la entrega de la escritura (Febrero de 2027).',
  },
  {
    q: '¿Cuándo recibo mi escritura?',
    a: 'La entrega de escrituras está programada para Febrero de 2027. Al saldar el 50% restante a la entrega de la escritura, tu lote se libera con su propia escritura individual; la entrega no depende de la venta de otros lotes.',
  },
  {
    q: '¿Qué servicios tendrá el proyecto?',
    a: `El anteproyecto aprobado define el trazado vial interno y la ubicación de servicios básicos (agua, luz y alcantarillado) para los ${totalLotes} lotes.`,
  },
  {
    q: '¿Para qué puedo usar mi lote?',
    a: 'Los lotes están destinados a uso residencial: construye tu vivienda o invierte en un terreno con proyección en Cotopaxi.',
  },
  {
    q: '¿Cuáles son los tiempos del proyecto?',
    a: 'El anteproyecto ya está aprobado. Los tiempos de reserva, pagos y entrega de escrituras se pactan de forma clara con cada comprador según su plan.',
  },
  {
    q: '¿Hay crédito directo?',
    a: 'Sí. Ofrecemos crédito directo del proyecto: sin bancos ni intermediarios, con el esquema de 50% de entrada y el 50% restante a la entrega de la escritura (Febrero de 2027).',
  },
]

export function Faq() {
  return (
    <section id="faq" className="bg-blanco py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <Badge variant="verde" className="mb-4">
            <HelpCircle className="size-3.5" />
            Preguntas frecuentes
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">
            Resolvemos tus dudas
          </h2>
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
