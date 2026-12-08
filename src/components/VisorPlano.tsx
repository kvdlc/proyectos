import { useEffect, useRef, useState } from 'react'
import { Maximize2, Minus, Plus } from 'lucide-react'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

const ANCHO_RENDER = 1200

export function VisorPlano({ src, alto = '520px' }: { src: string; alto?: string }) {
  const [listo, setListo] = useState(false)
  const [numPaginas, setNumPaginas] = useState(0)
  const [escala, setEscala] = useState(1)
  const [ancho, setAncho] = useState(0)
  const [aspectos, setAspectos] = useState<Record<number, number>>({})
  const cajaRef = useRef<HTMLDivElement>(null)
  const refDoc = useRef<unknown>(null)
  const refPage = useRef<unknown>(null)

  useEffect(() => {
    let activo = true
    async function cargar() {
      try {
        const [mod, worker] = await Promise.all([
          import('react-pdf'),
          import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
        ])
        const pdfjs = (mod as { pdfjs: { GlobalWorkerOptions: { workerSrc: string } } }).pdfjs
        pdfjs.GlobalWorkerOptions.workerSrc = (worker as { default: string }).default
        if (activo) {
          refDoc.current = mod.Document
          refPage.current = mod.Page
          setListo(true)
        }
      } catch (e) {
        console.error('Error cargando el visor PDF', e)
      }
    }
    cargar()
    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    if (!listo) return
    const el = cajaRef.current
    if (!el) return
    const medir = () => setAncho((prev) => (Math.abs(prev - el.clientWidth) < 0.5 ? prev : el.clientWidth))
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [listo])

  const Doc = refDoc.current as
    | ((props: {
        file: string
        onLoadSuccess: (d: { numPages: number }) => void
        loading: React.ReactNode
        error: React.ReactNode
        children: React.ReactNode
      }) => React.ReactNode)
    | undefined
  const Page = refPage.current as
    | ((props: {
        pageNumber: number
        width: number
        onLoadSuccess: (page: { getViewport: (opts: { scale: number }) => { width: number; height: number } }) => void
      }) => React.ReactNode)
    | undefined

  if (!listo || !Doc || !Page) {
    return <div className="w-full animate-pulse rounded-xl bg-arena/20" style={{ height: alto }} />
  }

  // Escala base para que la página ajuste al ancho del contenedor; el zoom multiplica sobre eso.
  const escalaFit = ancho > 0 ? ancho / ANCHO_RENDER : 1
  const s = escalaFit * escala

  const altoPagina = (i: number) => ANCHO_RENDER * (aspectos[i] ?? 1.4)

  const btn =
    'flex size-8 touch-manipulation items-center justify-center rounded-lg border border-arena-oscura/40 text-carbono/70 transition-colors hover:bg-arena/30'

  return (
    <div ref={cajaRef} className="w-full overflow-hidden rounded-xl border border-arena/40 bg-arena/10">
      <div className="flex items-center justify-between border-b border-arena/40 bg-blanco px-3 py-1.5">
        <span className="flex items-center gap-1.5 text-xs text-carbono/60">
          <Maximize2 className="size-3.5 text-oro" />
          Usa +/− para acercar
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setEscala((v) => Math.max(0.5, +(v - 0.25).toFixed(2)))}
            aria-label="Alejar"
            className={btn}
          >
            <Minus className="size-4" />
          </button>
          <span className="w-12 text-center text-xs font-semibold text-carbono/70">
            {Math.round(escala * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setEscala((v) => Math.min(4, +(v + 0.25).toFixed(2)))}
            aria-label="Acercar"
            className={btn}
          >
            <Plus className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setEscala(1)}
            className="rounded-lg px-2 text-xs font-semibold text-oro hover:underline"
          >
            Ajustar
          </button>
        </div>
      </div>

      <div
        className="w-full overflow-auto overscroll-contain bg-arena/20"
        style={{ height: alto, touchAction: 'pan-x pan-y' }}
      >
        <Doc
          file={src}
          onLoadSuccess={(d) => setNumPaginas(d.numPages)}
          loading={<div className="p-6 text-center text-xs text-carbono/60">Cargando documento…</div>}
          error={<div className="p-6 text-center text-xs text-carbono/60">No se pudo cargar el documento.</div>}
        >
          {Array.from({ length: numPaginas }, (_, i) => {
            const h = altoPagina(i)
            return (
              <div key={i} style={{ width: ANCHO_RENDER * s, height: h * s }}>
                <div
                  style={{
                    width: ANCHO_RENDER,
                    height: h,
                    transform: `scale(${s})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <Page
                    pageNumber={i + 1}
                    width={ANCHO_RENDER}
                    onLoadSuccess={(page) => {
                      const viewport = page.getViewport({ scale: 1 })
                      setAspectos((prev) => ({ ...prev, [i]: viewport.height / viewport.width }))
                    }}
                  />
                </div>
              </div>
            )
          })}
        </Doc>
      </div>
    </div>
  )
}
