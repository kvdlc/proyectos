import { useEffect, useRef } from 'react'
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

  useEffect(() => {
    const contenedor = containerRef.current
    if (!contenedor) return

    let activo = true
    let viewer: { destroy: () => void } | undefined

    const cargar = async () => {
      try {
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

  return <div ref={containerRef} className="h-full w-full" />
}
