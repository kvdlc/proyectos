import { Award, Download, Eye, FileText, Landmark, Ruler } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { assets } from '~/data/assets'
import { sitio } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Reveal, Stagger, StaggerItem } from '~/components/ui/reveal'

const iconos: Record<string, LucideIcon> = {
  informe: FileText,
  plano: Landmark,
  medidas: Ruler,
}

const etiquetas: Record<string, { tipo: string; logro: string }> = {
  informe: { tipo: 'Aprobación municipal', logro: 'Proyecto aprobado' },
  plano: { tipo: 'Plano oficial', logro: 'Lotización legalizada' },
  medidas: { tipo: 'Planimetría', logro: 'Medidas y numeración' },
}

export function Logros() {
  if (assets.documentos.length === 0) return null

  return (
    <section id="documentos" className="bg-arena/25 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <Badge variant="verde" className="mb-4">
            <Award className="size-3.5" />
            Respaldos oficiales
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">
            Documentos que respaldan tu inversión
          </h2>
          <p className="mt-4 text-lg text-carbono/70">
            Revisa la documentación de {sitio.nombre} y verifica cada detalle antes de decidir.
          </p>
        </Reveal>

        <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" margen={0.12}>
          {assets.documentos.map((doc) => {
            const Icono = iconos[doc.id] ?? FileText
            const meta = etiquetas[doc.id] ?? { tipo: 'Documento', logro: 'Respaldado' }
            return (
              <StaggerItem key={doc.id}>
                <article className="group flex h-full flex-col rounded-3xl border border-oro/50 bg-blanco p-6 shadow-sm transition-all duration-500 ease-out hover:-translate-y-1 hover:border-oro/60 hover:shadow-xl hover:shadow-oro/10">
                  <div className="flex items-start justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-oro text-verde">
                      <Icono className="size-6" />
                    </span>
                    <Badge variant="oro">
                      <Award className="size-3" />
                      {meta.logro}
                    </Badge>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold text-verde">{doc.nombre}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-carbono/70">
                    {doc.resumen}
                  </p>

                  <div className="mt-5 flex items-center gap-2">
                    <Button asChild variant="primario" size="sm">
                      <a href={doc.url} target="_blank" rel="noopener noreferrer">
                        <Eye className="size-4" />
                        Ver
                      </a>
                    </Button>
                    <Button asChild variant="outlineOro" size="sm">
                      <a href={doc.url} download target="_blank" rel="noopener noreferrer">
                        <Download className="size-4" />
                        Descargar
                      </a>
                    </Button>
                  </div>
                </article>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}
