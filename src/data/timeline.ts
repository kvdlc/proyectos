import { FECHA_ENTREGA_PROYECTO } from './financiamiento'

export type EtapaTimeline =
  'Origen' | 'Planificación' | 'Desarrollo' | 'Comercialización' | 'Obras' | 'Entrega'

export interface HitoTimeline {
  id: string
  /** Fecha visible; para hitos sin día exacto se usa el mes o el año. */
  fecha: string
  /** Etapa del proyecto a la que pertenece el hito. */
  etapa: EtapaTimeline
  titulo: string
  descripcion: string
  /** Destaca el hito de cierre (entrega del proyecto). */
  destacado?: boolean
}

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

/**
 * Hitos de Montebello Ambato Club House.
 *
 * Provienen de la línea de tiempo del sitio anterior (`montebello.ec/timeline`).
 * El sitio viejo mezclaba fechas y referencias de otro proyecto (Pujilí /
 * "Residencial Montana"); aquí se limpiaron los textos y se ordenaron por
 * etapa. Las fechas son referenciales: si el equipo comercial confirma una
 * fecha exacta, se cambia solo este archivo.
 *
 * El último hito reutiliza `FECHA_ENTREGA_PROYECTO` para no repetir la fecha.
 */
export const hitos: HitoTimeline[] = [
  {
    id: 'factibilidades',
    fecha: 'Abril 2023',
    etapa: 'Origen',
    titulo: 'Factibilidades de servicios básicos',
    descripcion:
      'Se solicitan y aprueban las factibilidades de energía eléctrica, telefonía, agua potable y alcantarillado para el terreno.',
  },
  {
    id: 'anteproyecto',
    fecha: 'Octubre 2023',
    etapa: 'Origen',
    titulo: 'Anteproyecto y georreferenciación',
    descripcion:
      'El anteproyecto de la urbanización ingresa al municipio con las factibilidades aprobadas y se integra a la georreferenciación.',
  },
  {
    id: 'aprobacion',
    fecha: '2024',
    etapa: 'Planificación',
    titulo: 'Aprobación del anteproyecto',
    descripcion:
      'Se completan los ajustes técnicos y el municipio aprueba el anteproyecto. El proyecto queda listo para avanzar.',
  },
  {
    id: 'evaluacion',
    fecha: 'Diciembre 2024',
    etapa: 'Planificación',
    titulo: 'Evaluación y decisión de compra',
    descripcion:
      'Se evalúa la compra del terreno y se visualiza la vida que se desarrollará en este lugar.',
  },
  {
    id: 'marca',
    fecha: 'Diciembre 2024',
    etapa: 'Planificación',
    titulo: 'Nace la marca Montebello',
    descripcion:
      'Se crean el nombre, la marca y el sitio web del proyecto para que la comunidad se sienta parte desde el inicio.',
  },
  {
    id: 'negociaciones',
    fecha: 'Enero 2025',
    etapa: 'Desarrollo',
    titulo: 'Negociaciones y documentación',
    descripcion:
      'Finalizan las negociaciones de la propiedad y comienza la documentación necesaria para concretar la compra.',
  },
  {
    id: 'topografia',
    fecha: 'Enero 2025',
    etapa: 'Desarrollo',
    titulo: 'Levantamiento topográfico',
    descripcion:
      'El equipo de topografía mide el terreno y el proyecto empieza a tomar dimensión real.',
  },
  {
    id: 'planos',
    fecha: 'Enero – febrero 2025',
    etapa: 'Desarrollo',
    titulo: 'Planos y delimitación de linderos',
    descripcion:
      'El arquitecto entrega el plano oficial y se delimitan los linderos con estacas y banderines numerados.',
  },
  {
    id: 'equipo-comercial',
    fecha: 'Febrero 2025',
    etapa: 'Comercialización',
    titulo: 'Presentación al equipo comercial',
    descripcion:
      'Los asesores conocen el proyecto, graban contenido y empiezan a invitar a sus interesados.',
  },
  {
    id: 'primera-venta',
    fecha: 'Febrero 2025',
    etapa: 'Comercialización',
    titulo: 'Primera venta',
    descripcion:
      'Se concreta la primera compra: un hito que confirma que el proyecto va por buen camino.',
  },
  {
    id: 'apertura-vias',
    fecha: 'Febrero 2025',
    etapa: 'Obras',
    titulo: 'Apertura de vías',
    descripcion:
      'Culmina la apertura de calles con maquinaria y ya se puede recorrer la urbanización.',
  },
  {
    id: 'obras',
    fecha: '2026',
    etapa: 'Obras',
    titulo: 'Obras de urbanización',
    descripcion:
      'Avanzan las vías, los servicios básicos y la adecuación del terreno para recibir a las familias.',
  },
  {
    id: 'entrega',
    fecha: capitalizar(FECHA_ENTREGA_PROYECTO),
    etapa: 'Entrega',
    titulo: 'Entrega del proyecto',
    descripcion:
      'Entrega de la urbanización con vías adoquinadas, servicios básicos y escrituras individuales.',
    destacado: true,
  },
]
