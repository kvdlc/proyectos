export type EtapaTimeline =
  'Origen' | 'Planificación' | 'Desarrollo' | 'Comercialización' | 'Obras' | 'Entrega'

export interface HitoTimeline {
  id: string
  /** Fecha visible, tomada del cronograma del proyecto. */
  fecha: string
  /** Etapa del proyecto a la que pertenece el hito. */
  etapa: EtapaTimeline
  titulo: string
  descripcion: string
  /** Hito clave que se destaca en el resumen de la landing. */
  destacado?: boolean
  /** Hito anunciado como proyección futura (se dibuja con borde discontinuo). */
  proyeccion?: boolean
}

/**
 * Hitos principales de Montebello Ambato Club House.
 *
 * El proyecto arrancó en 2025. Esta es una **selección curada** de los hitos
 * más importantes, no el cronograma completo de Notion. El criterio es:
 * inicio/negociación y compra del terreno, levantamiento y cabida
 * arquitectónica, plano oficial, primera venta, apertura de vías y limpieza
 * del terreno, lanzamiento de la web/marca y entrega en noviembre de 2027.
 *
 * Las fechas salen del cronograma del cliente (Notion, "Cronograma de
 * Desarrollo Montebello") y de las que ya estaban en el repo. No se inventó
 * ninguna fecha: por eso se omiten los hitos de 2023 y 2024 del sitio viejo y
 * la "evaluación de compra" de diciembre de 2025, que rompía el orden del
 * relato. El arreglo está ordenado de forma cronológica ascendente.
 *
 * Para agregar un hito, usa una fecha ya confirmada, insértalo en el orden que
 * corresponde y actualiza `timeline.test.ts`.
 */
export const hitos: HitoTimeline[] = [
  {
    id: 'negociacion-compra-terreno',
    fecha: '14 de enero de 2025',
    etapa: 'Origen',
    titulo: 'Negociación y compra del terreno',
    descripcion:
      'Se cierra la negociación de la propiedad y se firma la promesa de compra venta del terreno: el punto de partida de Montebello.',
    destacado: true,
  },
  {
    id: 'levantamiento-topografico',
    fecha: '29–30 de enero de 2025',
    etapa: 'Planificación',
    titulo: 'Levantamiento topográfico',
    descripcion:
      'El equipo de topografía recorre y mide el terreno para definir áreas, linderos y la viabilidad real del proyecto.',
  },
  {
    id: 'cabida-arquitectonica',
    fecha: '30 de enero de 2025',
    etapa: 'Planificación',
    titulo: 'Desarrollo de la cabida arquitectónica',
    descripcion:
      'Se trabaja la cabida arquitectónica y el anteproyecto que ordena los lotes, las vías y las áreas comunes.',
  },
  {
    id: 'plano-oficial',
    fecha: '1 de febrero de 2025',
    etapa: 'Planificación',
    titulo: 'Entrega y aprobación del plano oficial',
    descripcion:
      'El arquitecto entrega el plano oficial y el equipo aprueba el trazado final de lotes y vías para llevarlo al terreno.',
  },
  {
    id: 'primera-venta',
    fecha: '1 de febrero de 2025',
    etapa: 'Comercialización',
    titulo: 'Inicio de ventas y primera venta',
    descripcion:
      'Arranca la comercialización y se concreta la primera venta: la señal de que el proyecto tenía demanda real.',
    destacado: true,
  },
  {
    id: 'apertura-vias',
    fecha: '3–10 de febrero de 2025',
    etapa: 'Obras',
    titulo: 'Apertura de vías',
    descripcion:
      'Ingresa la maquinaria y se abren las calles del proyecto: la urbanización empieza a verse en el terreno.',
  },
  {
    id: 'limpieza-terreno',
    fecha: '10–25 de febrero de 2025',
    etapa: 'Obras',
    titulo: 'Limpieza y preparación del terreno',
    descripcion:
      'Se limpia el terreno y se prepara la plataforma para las siguientes etapas de obra y la ubicación de los lotes.',
  },
  {
    id: 'lanzamiento-web-marca',
    fecha: '20 de diciembre de 2025',
    etapa: 'Comercialización',
    titulo: 'Lanzamiento de la web y la marca',
    descripcion:
      'Se publica la nueva web y se consolida la marca del proyecto para comunicar Montebello a nuevos compradores.',
  },
  {
    id: 'entrega-proyecto',
    fecha: 'Noviembre de 2027',
    etapa: 'Entrega',
    titulo: 'Entrega del proyecto',
    descripcion:
      'Entrega de la urbanización y firma de las escrituras definitivas, con las obras y los servicios concluidos.',
    destacado: true,
  },
]

/** Hitos que se destacan en el bloque informativo de la landing. */
export const hitosDestacados = hitos.filter((hito) => hito.destacado)
