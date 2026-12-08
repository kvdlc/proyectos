import { useEffect, useRef, useState } from 'react'
import type { MarcadorPano } from '~/data/assets'
import { sitio } from '~/data/site'

export function PanoViewer({
  src,
  marcadores = [],
}: {
  src: string
  marcadores?: readonly MarcadorPano[]
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [sinWebgl, setSinWebgl] = useState(false)

  useEffect(() => {
    const contenedor = containerRef.current
    if (!contenedor) return

    let activo = true
    let viewer: { destroy: () => void } | undefined

    const cargar = async () => {
      try {
        const canvas = document.createElement('canvas')
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
        if (!gl) { if (activo) setSinWebgl(true); return }

        const [{ Viewer }, { MarkersPlugin }, { AutorotatePlugin }] = await Promise.all([
          import('@photo-sphere-viewer/core'),
          import('@photo-sphere-viewer/markers-plugin'),
          import('@photo-sphere-viewer/autorotate-plugin'),
        ])
        await import('@photo-sphere-viewer/core/index.css')
        await import('@photo-sphere-viewer/markers-plugin/index.css')

        if (!activo || !contenedor) return

        viewer = new Viewer({
          container: contenedor,
          panorama: src,
          caption: `${sitio.nombre} — ${sitio.direccion}`,
          minFov: 40,
          maxFov: 100,
          defaultZoomLvl: 55,
          mousewheel: true,
          mousemove: true,
          touchmoveTwoFingers: true,
          moveInertia: true,
          keyboard: 'fullscreen',
          lang: {
            zoom: 'Zoom',
            zoomOut: 'Alejar',
            zoomIn: 'Acercar',
            moveUp: 'Mover arriba',
            moveDown: 'Mover abajo',
            moveLeft: 'Mover a la izquierda',
            moveRight: 'Mover a la derecha',
            description: 'Descripción',
            download: 'Descargar',
            fullscreen: 'Pantalla completa',
            loading: 'Cargando…',
            menu: 'Menú',
            close: 'Cerrar',
            twoFingers: 'Usa dos dedos para navegar',
            ctrlZoom: 'Usa ctrl + scroll para hacer zoom',
            loadError: 'No se pudo cargar la panorámica',
            webglError: 'Tu navegador no soporta WebGL',
          },
          plugins: [
            [
              AutorotatePlugin,
              {
                autorotateIdleDelay: 4000,
              },
            ],
            [
              MarkersPlugin,
              {
                markers: marcadores.map((m) => ({
                  id: m.id,
                  position: { yaw: m.yaw, pitch: m.pitch },
                  circle: 7,
                  style: { fill: '#c59742', stroke: '#06260f', strokeWidth: 2 },
                  tooltip: m.tooltip,
                })),
              },
            ],
          ],
        })
      } catch (error) {
        console.error('Error cargando el visor 360°:', error)
      }
    }

    cargar()

    return () => {
      activo = false
      viewer?.destroy()
      viewer = undefined
    }
  }, [src, marcadores])

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      {sinWebgl && (
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
          <img src={src} alt="Vista panorámica del proyecto" className="h-full w-full object-cover" />
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-verde-oscuro/80 px-3 py-1 text-xs text-arena">
            Vista panorámica (tu navegador no soporta 360 interactivo)
          </span>
        </div>
      )}
    </div>
  )
}
