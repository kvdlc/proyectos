export interface MarcadorPano {
  id: string
  yaw: number | string
  pitch: number | string
  etiqueta: string
  tooltip: string
}

export interface Panorama {
  id: string
  nombre: string
  src: string
  marcadores: MarcadorPano[]
}

export const assets = {
  logos: {
    blanco: '/logos/logo-blanco.png',
    verde: '/logos/logo-verde.png',
  },
  favicon: '/logos/faviconalmeria.png',
  hero: ['/renders/hero-1.jpg', '/renders/hero-2.jpg', '/renders/hero-3.jpg'],
  panoramicas: [
    {
      id: 'bloque-1a',
      nombre: 'Bloque 1A · Lote 1',
      src: '/360/bloque-1a.jpg',
      marcadores: [
        { id: 'lote-1', yaw: '0deg', pitch: '3deg', etiqueta: 'Lote 1', tooltip: 'Lote 1 · 240,49 m²' },
        { id: 'lote-4', yaw: '70deg', pitch: '2deg', etiqueta: 'Lote 4', tooltip: 'Lote 4 · 233,63 m²' },
        { id: 'acceso', yaw: '150deg', pitch: '2deg', etiqueta: 'Acceso', tooltip: 'Acceso principal al proyecto' },
      ],
    },
    {
      id: 'bloque-a2',
      nombre: 'Bloque A2 · Lote 4',
      src: '/360/bloque-a2.jpg',
      marcadores: [
        { id: 'lote-4', yaw: '0deg', pitch: '3deg', etiqueta: 'Lote 4', tooltip: 'Lote 4 · 233,63 m²' },
        { id: 'lote-7', yaw: '70deg', pitch: '2deg', etiqueta: 'Lote 7', tooltip: 'Lote 7 · 256,36 m²' },
        { id: 'lote-1', yaw: '-70deg', pitch: '2deg', etiqueta: 'Lote 1', tooltip: 'Lote 1 · 240,49 m²' },
      ],
    },
    {
      id: 'bloque-b1',
      nombre: 'Bloque B1',
      src: '/360/bloque-b1.jpg',
      marcadores: [
        { id: 'bloque-2', yaw: '0deg', pitch: '2deg', etiqueta: 'Bloque 2', tooltip: 'Bloque 2 · 12 lotes' },
        { id: 'lote-13', yaw: '70deg', pitch: '2deg', etiqueta: 'Lote 13', tooltip: 'Lote 13 · 256,11 m²' },
        { id: 'lote-19', yaw: '-70deg', pitch: '2deg', etiqueta: 'Lote 19', tooltip: 'Lote 19 · 244,92 m²' },
      ],
    },
    {
      id: 'bloque-b2',
      nombre: 'Bloque B2',
      src: '/360/bloque-b2.jpg',
      marcadores: [
        { id: 'bloque-2', yaw: '0deg', pitch: '2deg', etiqueta: 'Bloque 2', tooltip: 'Bloque 2 · 12 lotes' },
        { id: 'lote-24', yaw: '70deg', pitch: '2deg', etiqueta: 'Lote 24', tooltip: 'Lote 24 · 207,35 m²' },
        { id: 'bloque-3', yaw: '-70deg', pitch: '2deg', etiqueta: 'Bloque 3', tooltip: 'Bloque 3 · 6 lotes' },
      ],
    },
    {
      id: 'bloque-c1',
      nombre: 'Bloque C1',
      src: '/360/bloque-c1.jpg',
      marcadores: [
        { id: 'bloque-3', yaw: '0deg', pitch: '2deg', etiqueta: 'Bloque 3', tooltip: 'Bloque 3 · 6 lotes' },
        { id: 'lote-25', yaw: '70deg', pitch: '2deg', etiqueta: 'Lote 25', tooltip: 'Lote 25 · 256,71 m²' },
        { id: 'lote-30', yaw: '-70deg', pitch: '2deg', etiqueta: 'Lote 30', tooltip: 'Lote 30 · 332,59 m²' },
      ],
    },
  ],
  galeria: [
    { src: '/renders/hero-1.jpg', caption: 'Acceso principal' },
    { src: '/renders/hero-2.jpg', caption: 'Vías internas' },
    { src: '/renders/hero-3.jpg', caption: 'Vista de lotes' },
  ],
  planoAnteproyecto:
    '/docs/Plano%20aprobado%20por%20el%20municipio%20de%20saquisili.pdf',
  documentos: [
    {
      id: 'informe-aprobacion',
      nombre: 'Informe municipal de aprobación',
      resumen: 'Informe oficial donde el municipio de Saquisilí aprueba el proyecto.',
      url: '/docs/Informe%20donde%20el%20municiio%20aprueba%20en%20proyecto.pdf',
    },
    {
      id: 'plano-aprobado',
      nombre: 'Plano aprobado por el municipio',
      resumen: 'Plano de lotización aprobado por el municipio de Saquisilí.',
      url: '/docs/Plano%20aprobado%20por%20el%20municipio%20de%20saquisili.pdf',
    },
    {
      id: 'plano-medidas',
      nombre: 'Plano con medidas y numeración',
      resumen: 'Plano oficial con las medidas de linderos y la numeración de los 30 lotes.',
      url: '/docs/Plano%20con%20medidas%20y%20numeracion%20del%20proyecto.pdf',
    },
  ],
} as const

export type GaleriaItem = (typeof assets.galeria)[number]

export type Documento = (typeof assets.documentos)[number]

export type PanoramicaItem = (typeof assets.panoramicas)[number]
