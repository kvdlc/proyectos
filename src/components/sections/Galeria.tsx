import { useState } from 'react'
import { Camera, Expand, Images } from 'lucide-react'
import { assets } from '~/data/assets'
import { sitio } from '~/data/site'
import { Badge } from '~/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '~/components/ui/dialog'
import { Reveal } from '~/components/ui/reveal'
import { cn } from '~/lib/utils'

// Las fotos del proyecto son 16:9; mantener esa proporción evita recortar los rótulos.
const ASPECTO = 'aspect-video'
const MINIMO_SIN_RELLENO = 4

export function Galeria() {
  const [abierto, setAbierto] = useState<number | null>(null)
  const fotos = assets.galeria

  if (fotos.length === 0) return null

  return (
    <section id="galeria" className="textura-arena bg-arena/25 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <Badge variant="verde" className="mb-4">
            <Images className="size-3.5" />
            Galería
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">Así se ve tu futuro</h2>
          <p className="mt-4 text-lg text-carbono/70">
            Avances de obra, entorno y planos de {sitio.nombre}.
          </p>
        </Reveal>

        <div className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {fotos.map((item, i) => (
            <Reveal key={item.src + i} variante="escala" delay={i * 0.06}>
              <button
                type="button"
                onClick={() => setAbierto(i)}
                className={cn(
                  'group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-arena/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro',
                  ASPECTO,
                )}
                aria-label={`Ver ${item.caption}`}
              >
                <img
                  src={item.src}
                  alt={item.caption}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full bg-verde-oscuro/10 object-contain transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-verde-oscuro/90 to-transparent p-4">
                  <span className="text-sm font-semibold text-blanco">{item.caption}</span>
                  <Camera className="size-4 text-oro" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex size-12 items-center justify-center rounded-full bg-verde-oscuro/60 text-oro backdrop-blur">
                    <Expand className="size-5" />
                  </span>
                </div>
              </button>
            </Reveal>
          ))}

          {fotos.length < MINIMO_SIN_RELLENO &&
            Array.from({ length: MINIMO_SIN_RELLENO - fotos.length }).map((_, i) => (
              <Reveal key={`proximamente-${i}`} delay={0.1}>
                <div
                  className={cn(
                    'relative flex w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-dashed border-oro/50 bg-gradient-to-br from-verde via-verde-claro to-verde text-center',
                    ASPECTO,
                  )}
                >
                  <Camera className="size-8 text-oro/80" />
                  <p className="px-6 text-sm font-semibold text-blanco/85">
                    Próximamente: más fotos y avances de obra
                  </p>
                </div>
              </Reveal>
            ))}
        </div>
      </div>

      <Dialog
        open={abierto != null}
        onOpenChange={(v) => {
          if (!v) setAbierto(null)
        }}
      >
        {abierto != null && fotos[abierto] && (
          <DialogContent className="max-w-5xl p-0">
            <DialogTitle className="sr-only">{fotos[abierto].caption}</DialogTitle>
            <DialogDescription className="sr-only">{fotos[abierto].caption}</DialogDescription>
            <img
              src={fotos[abierto].src}
              alt={fotos[abierto].caption}
              className="max-h-[80vh] w-full rounded-2xl object-contain"
            />
            <p className="px-6 pb-6 pt-1 text-center text-sm font-semibold text-verde">
              {fotos[abierto].caption}
            </p>
          </DialogContent>
        )}
      </Dialog>
    </section>
  )
}
