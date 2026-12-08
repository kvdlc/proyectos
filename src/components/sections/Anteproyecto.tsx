import {
  CheckCircle2,
  Download,
  FileCheck2,
  HandCoins,
  Landmark,
  Ruler,
  Route,
  Scale,
  CalendarClock,
  HardHat,
  ClipboardCheck,
} from 'lucide-react'
import { assets } from '~/data/assets'
import { FECHA_LIMITE_CUOTAS } from '~/data/financiamiento'
import { VisorPlano } from '~/components/VisorPlano'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Reveal, Stagger, StaggerItem } from '~/components/ui/reveal'

const beneficios = [
  {
    icono: Scale,
    titulo: 'Lotización legalizada',
    texto:
      'El anteproyecto aprobado fija la división de los lotes ante el municipio. Compras con la seguridad de un trazado oficial.',
  },
  {
    icono: Route,
    titulo: 'Trazado vial y servicios definidos',
    texto:
      'Vías internas, accesos y ubicación de servicios ya están planificados: sin sorpresas sobre cómo será tu sector.',
  },
  {
    icono: FileCheck2,
    titulo: 'Camino claro a escrituras individuales',
    texto:
      'Cada lote se libera con su propia escritura al completar el esquema de pago. Sin depender de la venta de otros lotes.',
  },
]

const pasos = [
  {
    icono: Landmark,
    titulo: 'Aprobación',
    texto: 'Anteproyecto aprobado por el municipio: lotización, vialidad y servicios definidos.',
  },
  {
    icono: HandCoins,
    titulo: 'Reserva',
    texto: 'Separas tu lote y aseguramos la disponibilidad del terreno elegido.',
  },
  {
    icono: CalendarClock,
    titulo: 'Pagos',
    texto: `Entrada del 50% y saldo en cuotas flexibles hasta ${FECHA_LIMITE_CUOTAS}; el remanente a la firma de la escritura definitiva.`,
  },
  {
    icono: HardHat,
    titulo: 'Obras',
    texto: 'Construcción de vialidad, accesos y servicios internos del proyecto.',
  },
  {
    icono: ClipboardCheck,
    titulo: 'Fiscalización de obras',
    texto: 'Supervisión y verificación de obras conforme al anteproyecto aprobado.',
  },
  {
    icono: FileCheck2,
    titulo: 'Escritura',
    texto:
      'Recibes la escritura individual de tu lote a la firma de la escritura definitiva, al completar el plan de pago.',
  },
]

export function Anteproyecto() {
  const documento = assets.documentos[0]
  const informeAprobacion = assets.planoAnteproyecto ?? documento?.url

  if (!informeAprobacion) return null

  return (
    <section id="anteproyecto" className="textura-arena bg-arena/25 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <Badge variant="verde" className="mb-4">
            <CheckCircle2 className="size-3.5" />
            Confianza
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">
            Anteproyecto aprobado: tu inversión con menos riesgo
          </h2>
          <p className="mt-4 text-lg text-carbono/70">
            La aprobación municipal significa que el proyecto ya está planificado y legalizado antes
            de que compres: menos incertidumbre, más tranquilidad.
          </p>
        </Reveal>

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-2">
          <Reveal className="min-w-0">
            <Stagger className="space-y-6">
              {beneficios.map((b) => (
                <StaggerItem key={b.titulo} className="flex gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-oro text-verde">
                    <b.icono className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-verde">{b.titulo}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-carbono/70">{b.texto}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="outlineOro">
                <a href={informeAprobacion} target="_blank" rel="noopener noreferrer">
                  <Download />
                  Descargar anteproyecto
                </a>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="min-w-0">
            <div className="overflow-hidden rounded-3xl border border-arena/60 bg-blanco p-3 shadow-xl shadow-verde-oscuro/10">
              <div className="flex items-center gap-2 px-1 pb-2">
                <Ruler className="size-4 text-oro" />
                <span className="font-display text-sm font-bold text-verde">
                  {documento?.nombre ?? 'Plano del proyecto'}
                </span>
              </div>
              <VisorPlano src={informeAprobacion} alto="480px" />
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-16">
          <div className="rounded-3xl bg-verde p-8 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-bold text-blanco">El proceso, paso a paso</h3>
              <span className="flex items-center gap-2 rounded-full bg-oro/20 px-3 py-1.5 text-xs font-semibold text-oro">
                <HardHat className="size-3.5" />
                Obras en ejecución
              </span>
            </div>
            <Stagger className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {pasos.map((paso, i) => (
                <StaggerItem key={paso.titulo}>
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-full bg-oro/15 text-oro">
                      <paso.icono className="size-5" />
                    </span>
                    <span className="font-display text-2xl font-extrabold text-oro">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h4 className="mt-4 font-display text-lg font-bold text-blanco">{paso.titulo}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-arena">{paso.texto}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
