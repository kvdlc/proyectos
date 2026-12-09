export type EtapaTimeline =
  'Origen' | 'Planificación' | 'Desarrollo' | 'Comercialización' | 'Obras' | 'Entrega'

export interface HitoTimeline {
  id: string
  /** Fecha visible, literal del sitio anterior (incluye "Próximamente en …"). */
  fecha: string
  /** Etapa del proyecto a la que pertenece el hito. */
  etapa: EtapaTimeline
  titulo: string
  descripcion: string
  /** Hito clave que se destaca en el resumen de la landing. */
  destacado?: boolean
  /** Hito anunciado como "Próximamente": todavía no había ocurrido al publicarse. */
  proyeccion?: boolean
}

/**
 * Hitos de Montebello Ambato Club House.
 *
 * Fuente: la línea de tiempo del sitio anterior (`montebello.ec/timeline`,
 * copia en `/tmp/old_timeline.html`). Se reprodujo el **orden y las fechas
 * literales** de ese HTML, que no está ordenado cronológicamente: primero el
 * bloque de 2025, después el de 2023 y al final las proyecciones de 2024.
 * No se reordenó ni se inventó ninguna fecha.
 *
 * Del HTML original se descartó un solo hito (05 de julio de 2023), porque era
 * un aviso de la pausa del anteproyecto de **Residencial Ventura / Residencial
 * Montana** en Pujilí: otro proyecto. Los demás ítems que nombraban a ese
 * proyecto se conservaron como hitos de Montebello y se limpió su descripción
 * para no arrastrar el nombre ajeno (ver `AGENTS.md`).
 *
 * Los hitos "Próximamente en … 2024" son las proyecciones que publicaba el
 * sitio viejo; se mantienen tal cual, sin actualizarlas a las fechas
 * comerciales vigentes (entrega noviembre 2027).
 */
export const hitos: HitoTimeline[] = [
  {
    id: 'evaluacion-compra',
    fecha: '15 de Diciembre del 2025',
    etapa: 'Origen',
    titulo: 'Evaluación de la opción de compra del proyecto',
    descripcion:
      'Se evalúa cuidadosamente la opción de compra del proyecto y se empieza a visualizar la vida que se desarrollará en este lugar.',
  },
  {
    id: 'marca-y-web',
    fecha: '20 de Diciembre del 2025',
    etapa: 'Origen',
    titulo: 'Se crea la web, la marca y el nombre del proyecto',
    descripcion:
      'Se crean la marca, el nombre y el sitio web del proyecto para que la comunidad se sienta parte desde el inicio.',
  },
  {
    id: 'negociaciones-propiedad',
    fecha: '14 de Enero del 2025',
    etapa: 'Desarrollo',
    titulo: 'Terminamos las negociaciones de la propiedad',
    descripcion:
      'Finalizan las negociaciones de la propiedad y comienza el trabajo en la documentación necesaria para la compra.',
  },
  {
    id: 'levantamiento-topografico',
    fecha: '29 de Enero del 2025',
    etapa: 'Desarrollo',
    titulo: 'Levantamiento topográfico',
    descripcion:
      'El equipo de topografía realiza el levantamiento del terreno y el proyecto empieza a tomar dimensión real.',
  },
  {
    id: 'inicio-plano',
    fecha: '30 de Enero del 2025',
    etapa: 'Desarrollo',
    titulo: 'Se inicia la realización del plano',
    descripcion:
      'Se inicia la realización del plano del proyecto y las ideas empiezan a tomar forma sobre el papel.',
  },
  {
    id: 'plano-oficial',
    fecha: '01 de Febrero del 2025',
    etapa: 'Desarrollo',
    titulo: 'El arquitecto entrega el plano oficial del proyecto',
    descripcion:
      'El arquitecto entrega el plano oficial del proyecto y el equipo ve que la urbanización está tomando forma.',
  },
  {
    id: 'delimitacion-linderos',
    fecha: '02 de Febrero del 2025',
    etapa: 'Desarrollo',
    titulo: 'Delimitación de linderos con estacas',
    descripcion:
      'Se delimitan los linderos del proyecto con estacas y el proyecto empieza a asentarse en el terreno.',
  },
  {
    id: 'presentacion-equipo-comercial',
    fecha: '04 de Febrero del 2025',
    etapa: 'Comercialización',
    titulo: 'Se presenta el proyecto al equipo comercial',
    descripcion:
      'Se invita a todos los asesores comerciales para que conozcan el proyecto, graben contenido e inviten a sus interesados.',
  },
  {
    id: 'primera-venta',
    fecha: '04 de Febrero del 2025',
    etapa: 'Comercialización',
    titulo: 'Se realiza la primera venta',
    descripcion:
      'En la misma actividad se concreta la primera compra, un hito que confirma que el trabajo previo estaba dando frutos.',
    destacado: true,
  },
  {
    id: 'apertura-vias',
    fecha: '06 de Febrero del 2025',
    etapa: 'Obras',
    titulo: 'Se culmina la apertura de vías',
    descripcion:
      'Culmina la apertura de las calles del proyecto con maquinaria y ya se puede visualizar la urbanización en la realidad.',
    destacado: true,
  },
  {
    id: 'banderines-lotes',
    fecha: '06 de Abril del 2023',
    etapa: 'Desarrollo',
    titulo: 'Colocación de banderines con la numeración de cada lote',
    descripcion:
      'Se empiezan a delinear los lotes para las futuras propiedades, con banderines y su respectiva numeración.',
  },
  {
    id: 'escritura-propiedad',
    fecha: '04 de Abril del 2023',
    etapa: 'Origen',
    titulo: 'Nos registran la escritura de la propiedad adquirida',
    descripcion:
      'Se registra la escritura de la propiedad adquirida: es oficial y se celebra este hito en la creación del proyecto.',
    destacado: true,
  },
  {
    id: 'factibilidad-energia-solicitud',
    fecha: '11 de Abril del 2023',
    etapa: 'Origen',
    titulo: 'Solicitud de factibilidad de energía eléctrica',
    descripcion:
      'Se presenta la solicitud de factibilidad de energía eléctrica para asegurar los servicios básicos de los futuros residentes.',
  },
  {
    id: 'factibilidad-telefonia-solicitud',
    fecha: '12 de Abril del 2023',
    etapa: 'Origen',
    titulo: 'Solicitud de factibilidad de servicio de telefonía',
    descripcion:
      'Se presenta la solicitud de factibilidad del servicio de telefonía para que la comunicación quede asegurada.',
  },
  {
    id: 'factibilidad-luz-aprobacion',
    fecha: '13 de Abril del 2023',
    etapa: 'Origen',
    titulo: 'Aprobación de factibilidad de luz',
    descripcion:
      'Se aprueba la factibilidad de luz y los futuros residentes podrán disfrutar del servicio en sus hogares.',
  },
  {
    id: 'factibilidad-cnt-aprobacion',
    fecha: '20 de Abril del 2023',
    etapa: 'Origen',
    titulo: 'Aprobación de factibilidad de CNT',
    descripcion:
      'Se aprueba la factibilidad de CNT para que los futuros residentes cuenten con servicios de telecomunicaciones.',
  },
  {
    id: 'factibilidad-agua-aprobacion',
    fecha: '04 de Julio del 2023',
    etapa: 'Origen',
    titulo: 'Aprobación de factibilidad de agua potable y alcantarillado',
    descripcion:
      'Se aprueba la factibilidad de agua potable y alcantarillado, un paso clave para los servicios de cada vivienda.',
  },
  {
    id: 'anteproyecto-georreferenciacion',
    fecha: '04 de Octubre del 2023',
    etapa: 'Planificación',
    titulo: 'Ingreso a georreferenciación del anteproyecto',
    descripcion:
      'Se presenta el anteproyecto en el municipio, con todas las factibilidades aprobadas, y queda ingresado a georreferenciación.',
  },
  {
    id: 'aprobacion-anteproyecto',
    fecha: 'Próximamente en Enero 2024',
    etapa: 'Planificación',
    titulo: 'Aprobación del anteproyecto',
    descripcion:
      'Se espera la aprobación del anteproyecto por parte del municipio y se realizan los ajustes finales para cumplir sus normas y requisitos.',
    proyeccion: true,
  },
  {
    id: 'estudios-servicios-basicos',
    fecha: 'Próximamente en Marzo 2024',
    etapa: 'Planificación',
    titulo: 'Estudios de servicios básicos',
    descripcion:
      'Se realizan los estudios de servicios básicos para la presentación del proyecto final.',
    proyeccion: true,
  },
  {
    id: 'presentacion-proyecto-final',
    fecha: 'Próximamente en Mayo 2024',
    etapa: 'Planificación',
    titulo: 'Presentación del proyecto final al municipio',
    descripcion:
      'Se presenta el proyecto final al municipio con todos los estudios y cumpliendo los requisitos y normas municipales.',
    proyeccion: true,
  },
  {
    id: 'entrega-proyecto-final',
    fecha: 'Próximamente en Junio 2024',
    etapa: 'Entrega',
    titulo: 'Entrega del proyecto final aprobado',
    descripcion:
      'Entrega del proyecto final aprobado, cronograma y plan de obra, protocolización y registro del proyecto, y entrega de escrituras a los propietarios.',
    proyeccion: true,
  },
  {
    id: 'inicio-obras',
    fecha: 'Próximamente en Septiembre 2024',
    etapa: 'Obras',
    titulo: 'Inicio de obras y entrega de obras',
    descripcion:
      'Inicio de obras según el cronograma municipal y entrega de obras: acometidas de agua, alcantarillado, adoquinado de vías, postes, alumbrado, aceras y bordillos.',
    proyeccion: true,
  },
]

/** Hitos que se destacan en el bloque informativo de la landing. */
export const hitosDestacados = hitos.filter((hito) => hito.destacado)
