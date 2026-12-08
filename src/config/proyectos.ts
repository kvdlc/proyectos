/**
 * Configuración de proyectos de la plantilla.
 *
 * Cada entrada describe una landing inmobiliaria completa: identidad, colores,
 * imágenes, textos y datos de contacto. El proyecto activo se resuelve por
 * dominio (`window.location.hostname`) o por la variable `VITE_PROYECTO`.
 *
 * Para agregar un proyecto:
 *   1. Copia la entrada de `montebello` y cambia el `slug` (debe ser el `id`
 *      del proyecto en la tabla `projects` de Supabase, si se usa ese modo).
 *   2. Coloca tus imágenes en `public/img/<slug>/`.
 *   3. Ajusta `dominio`, textos, colores y `seo`.
 *   4. Si el dominio es nuevo, agrégalo al DNS y despliega la misma plantilla
 *      (idealmente con `VITE_PROYECTO=<slug>` fijado en el build).
 */

export interface ColoresProyecto {
  /** Color principal (fondo oscuro, navbar, footer). Hex #rrggbb. */
  primario: string
  /** Color de acento (botones, detalles, precios). Hex #rrggbb. */
  secundario: string
}

export interface SeoProyecto {
  titulo: string
  descripcion: string
  keywords: string
  /** Imagen absoluta o ruta pública para Open Graph. Si falta, se usa el hero. */
  imagen?: string
}

export interface CaracteristicaProyecto {
  /** Clave de icono disponible en `Caracteristicas.tsx`. */
  icono?: 'area' | 'ubicacion' | 'servicios' | 'credito' | 'escritura' | 'privada' | 'areas'
  titulo: string
  texto: string
  /** Imagen de fondo para la tarjeta destacada (opcional). */
  imagen?: string
  destacada?: boolean
}

export interface PuntoUbicacion {
  icono?: 'mercado' | 'escuela' | 'via' | 'servicios' | 'parque'
  titulo: string
  texto: string
  minutos?: string
}

export interface PreguntaFrecuente {
  q: string
  a: string
}

export interface DocumentoProyecto {
  id: string
  nombre: string
  resumen: string
  url: string
}

export interface PanoramicaProyecto {
  id: string
  nombre: string
  src: string
  marcadores: {
    id: string
    yaw: number | string
    pitch: number | string
    etiqueta: string
    tooltip: string
  }[]
}

export interface Proyecto {
  /** Identificador único; también el `id` en Supabase y la ruta de imágenes. */
  slug: string
  nombre: string
  /** Dominio sin protocolo, por ejemplo "montebello.ec". */
  dominio: string
  /** Título comercial / SEO principal. */
  titulo: string
  descripcion: string
  /** Dirección o sector, tal como se muestra al público. */
  ubicacion: string
  /** WhatsApp en formato internacional sin "+" ni espacios: 5939XXXXXXXX. */
  telefonoWa: string
  colores: ColoresProyecto
  /** Ruta pública del logo (idealmente cuadrado o con fondo transparente). */
  logo: string
  /** Ruta pública de la imagen principal del hero. */
  hero: string
  /** Rutas públicas de las fotos de galería. */
  galeria: string[]
  seo: SeoProyecto

  /* ---------- Opcionales de presentación ---------- */

  /** Estado comercial visible ("Preventa", "En construcción", ...). */
  estatus?: string
  web?: string
  /** Número tal como se muestra en pantalla. */
  telefonoMostrar?: string
  /** Número para llamadas (si difiere del WhatsApp). */
  telefonoLlamadas?: string
  asesora?: {
    nombre: string
    cargo?: string
    telefonoMostrar?: string
  }
  redes?: {
    facebook?: string
    instagram?: string
    tiktok?: string
  }
  geo?: { lat: number; lng: number }
  /** Consulta para Google Maps (texto o "lat,lng"). */
  mapaQuery?: string

  /** Textos del hero. Si faltan, se derivan de `nombre` y `descripcion`. */
  heroBadge?: string
  heroTitulo?: { superior: string; destacado: string }
  heroSubtitulo?: string
  heroChips?: string[]
  /** Datos de la barra inferior del hero. */
  datosDestacados?: { valor: string; etiqueta: string }[]
  /** Cifra de referencia para "Lotes desde ...". */
  precioDesde?: number
  /** Rangos del select de presupuesto del formulario de leads. */
  presupuestos?: string[]

  /** Textos de la marquesina infinita bajo el hero. */
  marquesina?: string[]

  caracteristicas?: CaracteristicaProyecto[]
  puntos?: PuntoUbicacion[]
  faq?: PreguntaFrecuente[]

  /** Títulos de las fotos de galería; si faltan se usa un texto genérico. */
  galeriaTitulos?: string[]

  /** Equipo desarrollador (nombre, rol y foto). */
  desarrolladores?: Array<{ nombre: string; rol: string; foto: string }>

  /** Video del proyecto (URL de embed; se muestra en iframe). */
  video?: string

  /** Documentos descargables (planos, aprobaciones). Si está vacío, se oculta la sección. */
  documentos?: DocumentoProyecto[]
  /** Panoramas 360°. Si está vacío, se oculta el recorrido. */
  panoramicas?: PanoramicaProyecto[]
  /** Plano del anteproyecto para el visor embebido (opcional). */
  planoAnteproyecto?: string
  /** Textos de WhatsApp. `{proyecto}` y `{nombre}` se reemplazan al usarlos. */
  mensajes?: {
    visita?: string
    info?: string
    lote?: string
  }
}

const IMG = '/img/montebello'

export const PROYECTOS: Record<string, Proyecto> = {
  montebello: {
    slug: 'montebello',
    nombre: 'Montebello Ambato Club House',
    dominio: 'montebello.ec',
    titulo: 'Montebello · Lotes en Ambato, Tungurahua',
    descripcion:
      'Urbanización privada de 37 lotes desde 300 m² en Ambato. Áreas verdes, canchas deportivas, vías adoquinadas y crédito directo sin intereses. Lotes a $120 el m², desde $36.000.',
    ubicacion: 'Ismael Pérez Pasmiño, Ambato, Tungurahua, Ecuador',
    // WhatsApp tomado del sitio anterior de Montebello (wa.me/593939011068).
    // El teléfono público que se muestra es 099 5075 828.
    telefonoWa: '593939011068',
    colores: {
      // Muestreados del logo oficial (teal profundo y verde lima).
      // Si el manual de marca indica otro Pantone, ajusta aquí y en el logo.
      primario: '#024053',
      secundario: '#88c226',
    },
    logo: `${IMG}/logo.png`,
    hero: `${IMG}/hero.jpg`,
    galeria: [
      `${IMG}/galeria-01.jpg`,
      `${IMG}/galeria-02.jpg`,
      `${IMG}/galeria-03.jpg`,
      `${IMG}/galeria-04.jpg`,
      `${IMG}/galeria-05.jpg`,
      `${IMG}/galeria-06.jpg`,
      `${IMG}/galeria-07.jpg`,
    ],
    seo: {
      titulo: 'Montebello Ambato Club House · 37 lotes a $120/m² en Ambato',
      descripcion:
        '37 lotes desde 300 m² a $120/m² en una urbanización privada de Ambato: áreas verdes, canchas deportivas, vías adoquinadas y crédito directo sin intereses. Agenda tu visita.',
      keywords:
        'lotes ambato, terrenos ambato, montebello ambato, urbanización privada ambato, lotes tungurahua, inversión inmobiliaria ambato, lotes con escritura ambato',
      imagen: `${IMG}/og.jpg`,
    },
    estatus: 'En preventa',
    web: 'https://montebello.ec',
    telefonoMostrar: '099 5075 828',
    telefonoLlamadas: '593939094385',
    asesora: {
      nombre: 'Equipo comercial Montebello',
      cargo: 'Asesoría comercial',
    },
    redes: {
      facebook: 'https://www.facebook.com/KevinValdezdelaCruz/',
    },
    geo: { lat: -1.281375, lng: -78.645316 },
    // Coordenadas del mapa del sitio anterior; el nombre de la calle se repite
    // en otras ciudades y Google Maps resolvía a Machala.
    mapaQuery: '-1.281375,-78.645316',

    heroBadge: '37 lotes · entrega estimada enero 2027',
    heroTitulo: { superior: 'Tu futuro está en', destacado: 'Montebello' },
    heroSubtitulo:
      'Una urbanización privada en Ambato con lotes desde 300 m² a $120/m², áreas verdes, canchas deportivas y crédito directo sin intereses.',
    heroChips: ['Crédito directo sin intereses', 'Vías adoquinadas', 'Escrituras individuales'],
    datosDestacados: [
      { valor: '37', etiqueta: 'lotes en total' },
      { valor: 'Desde $36.000', etiqueta: 'precio de entrada' },
      { valor: '300 m²', etiqueta: 'área promedio' },
      { valor: 'Ene 2027', etiqueta: 'entrega estimada' },
    ],
    precioDesde: 36000,
    marquesina: [
      '37 lotes',
      'Desde $36.000',
      'Ambato · Tungurahua',
      'Crédito directo sin intereses',
      'Vías adoquinadas',
      'Áreas verdes y canchas',
      'Escrituras individuales',
      'Entrega enero 2027',
    ],

    caracteristicas: [
      {
        icono: 'area',
        titulo: 'Lotes desde 300 m²',
        texto:
          'Terrenos amplios para diseñar la casa que buscas, en una urbanización privada pensada para familias.',
        imagen: `${IMG}/hero.jpg`,
        destacada: true,
      },
      {
        icono: 'privada',
        titulo: 'Urbanización privada',
        texto: 'Accesos controlados, áreas verdes y un entorno tranquilo dentro de Ambato.',
      },
      {
        icono: 'servicios',
        titulo: 'Servicios básicos',
        texto: 'Agua, luz y alcantarillado, con vías adoquinadas, aceras y bordillos.',
      },
      {
        icono: 'areas',
        titulo: 'Áreas deportivas y parques',
        texto: 'Canchas deportivas, parques y jardines para compartir en familia.',
      },
      {
        icono: 'credito',
        titulo: 'Crédito directo sin intereses',
        texto: 'Financiamiento directo con cuotas accesibles, sin bancos ni intermediarios.',
      },
      {
        icono: 'escritura',
        titulo: 'Escrituras individuales',
        texto: 'Cada lote se escritura a tu nombre al completar el plan de pago acordado.',
      },
    ],

    puntos: [
      {
        icono: 'parque',
        titulo: 'Sector Ismael Pérez Pasmiño',
        texto: 'Un sector residencial consolidado, dentro de Ambato y cerca de todo.',
        minutos: 'Ambato',
      },
      {
        icono: 'mercado',
        titulo: 'Centro de Ambato',
        texto: 'Comercios, bancos, mercados y servicios a pocos minutos del proyecto.',
        minutos: '10 min',
      },
      {
        icono: 'via',
        titulo: 'Vía principal',
        texto: 'Acceso rápido a la avenida y conexión con el resto de la ciudad.',
        minutos: '3 min',
      },
      {
        icono: 'escuela',
        titulo: 'Colegios y universidades',
        texto: 'Opciones educativas de la ciudad al alcance de tu familia.',
        minutos: '10 min',
      },
    ],

    faq: [
      {
        q: '¿Cuántos lotes tiene Montebello?',
        a: 'Montebello Ambato Club House tiene 37 lotes para primera vivienda, dentro de una urbanización privada en Ambato.',
      },
      {
        q: '¿Desde qué precio puedo comprar?',
        a: 'Los lotes se cotizan a $120 por m²: un lote de 300 m² cuesta $36.000. El precio final depende del área exacta del lote; el equipo comercial te comparte la disponibilidad actualizada.',
      },
      {
        q: '¿Qué incluye el proyecto?',
        a: 'Servicios básicos (agua, luz y alcantarillado), vías adoquinadas con aceras y bordillos, áreas verdes, parques, jardines y canchas deportivas.',
      },
      {
        q: '¿Cómo funciona el financiamiento?',
        a: 'Ofrecemos crédito directo sin intereses, sin bancos ni intermediarios. El plan de pagos se define con el equipo comercial según el lote y la forma de pago.',
      },
      {
        q: '¿Cuándo se entrega el proyecto?',
        a: 'La entrega estimada de obras es enero de 2027. Las fechas y condiciones exactas se confirman por escrito al momento de la reserva.',
      },
      {
        q: '¿Dónde queda Montebello?',
        a: 'En el sector Ismael Pérez Pasmiño, en Ambato, provincia de Tungurahua. Puedes coordinar una visita con el equipo comercial.',
      },
      {
        q: '¿Puedo visitar el proyecto?',
        a: 'Sí. Agenda una visita por WhatsApp y el equipo comercial te acompaña para recorrer el terreno y resolver tus dudas.',
      },
    ],

    galeriaTitulos: [
      'Firma de contrato',
      'Entrega del proyecto',
      'Visita al terreno',
      'Maquinaria en obra',
      'Ingreso al proyecto',
      'Movimiento de tierras',
      'Vista general',
    ],

    desarrolladores: [
      { nombre: 'Kevin Valdez', rol: 'Desarrollador', foto: `${IMG}/equipo-kevin.jpg` },
      { nombre: 'Franklin Licta', rol: 'Desarrollador', foto: `${IMG}/equipo-franklin.jpg` },
      { nombre: 'Jorge Ramos', rol: 'Desarrollador', foto: `${IMG}/equipo-jorge.jpg` },
    ],

    video: 'https://adilo.bigcommand.com/watch/nN1FhNou',

    panoramicas: [
      { id: 'avenida-1', nombre: 'Avenida principal · tramo 1', src: `${IMG}/pano-01.jpg`, marcadores: [] },
      { id: 'avenida-2', nombre: 'Avenida principal · tramo 2', src: `${IMG}/pano-02.jpg`, marcadores: [] },
      { id: 'avenida-3', nombre: 'Avenida principal · tramo 3', src: `${IMG}/pano-03.jpg`, marcadores: [] },
    ],

    mensajes: {
      visita: 'Hola 👋, quiero agendar una visita a Montebello en Ambato.',
      info: 'Hola 👋, quiero información sobre Montebello Ambato Club House.',
    },
  },
}

export const SLUG_POR_DEFECTO = 'montebello'

/** Normaliza un hostname o URL: minúsculas, sin protocolo, ruta, "www." ni puerto. */
export function normalizarHost(host: string | undefined | null): string {
  return (host ?? '')
    .toLowerCase()
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '')
    .replace(/^www\./, '')
}

/**
 * Devuelve el slug del proyecto para un hostname.
 * - Coincide con `dominio` (ignorando www y puerto).
 * - localhost / 127.0.0.1 / dominios de preview usan `SLUG_POR_DEFECTO`.
 * - Cualquier host desconocido cae a `SLUG_POR_DEFECTO`.
 */
export function resolverSlug(hostname?: string | null): string {
  const host = normalizarHost(hostname)
  if (!host || host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) {
    return SLUG_POR_DEFECTO
  }

  const proyecto = Object.values(PROYECTOS).find(
    (p) => normalizarHost(p.dominio) === host || normalizarHost(p.web) === host,
  )

  return proyecto?.slug ?? SLUG_POR_DEFECTO
}

export function obtenerProyecto(slug?: string | null): Proyecto {
  if (slug && PROYECTOS[slug]) return PROYECTOS[slug]
  return PROYECTOS[SLUG_POR_DEFECTO]
}

/**
 * Slug activo al iniciar la app.
 * Prioridad: `VITE_PROYECTO` (útil para previews y despliegues por dominio)
 * y, si no existe, el hostname del navegador. En SSR no hay `window`, así que
 * se usa el valor por defecto; fija `VITE_PROYECTO` en cada despliegue para
 * que el HTML del servidor coincida con el del cliente.
 */
export function resolverSlugActivo(): string {
  const desdeEnv = import.meta.env.VITE_PROYECTO as string | undefined
  if (desdeEnv && PROYECTOS[desdeEnv]) return desdeEnv

  if (typeof window !== 'undefined' && window.location?.hostname) {
    return resolverSlug(window.location.hostname)
  }

  return SLUG_POR_DEFECTO
}
