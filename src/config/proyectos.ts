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
  /** Imagen a sangre de la tarjeta destacada (opcional). */
  imagen?: string
  /** Texto alternativo de `imagen`; si falta se usa el título. */
  imagenAlt?: string
  /**
   * Marco azul con resplandor y brillo sutil para las tarjetas con logo.
   * Sin esta bandera, la imagen se muestra a sangre con un degradado tenue.
   */
  marcoGlow?: boolean
  destacada?: boolean
}

export interface PuntoUbicacion {
  icono?: 'mercado' | 'escuela' | 'via' | 'servicios' | 'parque' | 'vista'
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

export interface FotoCarrusel {
  /** Ruta pública de la imagen. */
  src: string
  /** Título o leyenda visible sobre la foto; también se usa como texto alternativo. */
  titulo: string
  /** Texto alternativo opcional cuando el título no describe bien la imagen. */
  alt?: string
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
  /** Ruta pública del logo principal (idealmente con fondo transparente). */
  logo: string
  /** Variante clara/blanca del logo para fondos oscuros. Si falta, se usa `logo`. */
  logoClaro?: string
  /** Variante principal (oscura) del logo para fondos claros. Si falta, se usa `logo`. */
  logoPrincipal?: string
  /** Ruta pública de la imagen principal del hero. Es un fondo ESTÁTICO. */
  hero: string
  /**
   * Fotos del slider que va DENTRO del hero (tarjeta 4:3), en orden.
   * No son fondo: el fondo del hero nunca rota. Si falta o está vacío, el
   * slider se oculta y queda solo `hero` como imagen fija.
   */
  heroSlides?: string[]
  /** Texto alternativo de cada foto de `heroSlides`, en el mismo orden. */
  heroSlidesAlt?: string[]
  /** Logo circular para el panel azul del hero (opcional). */
  logoHero?: string
  /** Logo circular de la banda de marca que va inmediatamente después del hero. */
  logoBanda?: string
  /** Titular del panel azul del hero (junto al logo). */
  heroPanelTitulo?: string
  /** Bajada breve del panel azul del hero. */
  heroPanelTexto?: string
  /**
   * Rutas públicas de las fotos de galería. Campo heredado de la plantilla:
   * Montebello ya no usa la sección de galería (se reemplazó por el carrusel de
   * clientes y la línea de tiempo), así que queda opcional y sin consumidores.
   * @deprecated
   */
  galeria?: string[]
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
  /** Textos de la marquesina infinita bajo el hero. */
  marquesina?: string[]

  caracteristicas?: CaracteristicaProyecto[]
  puntos?: PuntoUbicacion[]
  faq?: PreguntaFrecuente[]

  /** Títulos de las fotos de galería; si faltan se usa un texto genérico. */
  galeriaTitulos?: string[]

  /** Carrusel de avance de obra. El orden del array es el orden del slider. */
  obras?: FotoCarrusel[]
  /** Carrusel de clientes. Sin autoplay; cada foto lleva una leyenda corta. */
  clientes?: FotoCarrusel[]

  /** Equipo desarrollador (nombre, rol y foto). */
  desarrolladores?: Array<{ nombre: string; rol: string; foto: string }>

  /** Empresas desarrolladoras del proyecto (franja "Desarrollado por"). */
  empresas?: Array<{
    nombre: string
    rol: string
    descripcion?: string
    /** Logo opcional; si falta se usa un monograma con las iniciales. */
    logo?: string
    web?: string
  }>

  /** Video del proyecto (URL de embed; se muestra en iframe). */
  video?: string

  /**
   * Video propio para la sección "Así será Montebello" (MP4/WebM local o URL
   * directa). Se muestra con controles nativos, sin autoplay.
   */
  videoProyecto?: {
    src: string
    poster?: string
    /** Texto breve que acompaña al reproductor. */
    descripcion?: string
    /** `true` si el video es vertical (9:16). Si falta, se detecta al cargar. */
    vertical?: boolean
  }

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
      'Urbanización privada de 37 lotes desde 300 m² en Ambato. Excelentes vistas, entorno natural y aire puro, con vista a la ciudad y a las montañas; vías adoquinadas y financiamiento directo sin intereses. Lotes a $120/m², desde $36.000.',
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
    logo: `${IMG}/logos/logo-horizontal.png`,
    // Logo horizontal oficial: blanco sobre fondo oscuro, color sobre fondo claro.
    logoClaro: `${IMG}/logos/logo-horizontal-blanco.png`,
    logoPrincipal: `${IMG}/logos/logo-horizontal.png`,
    // Logo circular del cliente para el panel azul del hero.
    logoHero: `${IMG}/logos/logo-hero.png`,
    // Logo circular (fondo blanco con puntos) de la banda de marca tras el hero.
    logoBanda: `${IMG}/logos/logo-blanco.jpg`,
    // Fondo ESTÁTICO del hero: no rota. Derivado del render aéreo del cliente.
    hero: `${IMG}/hero-estatico.jpg`,
    // Fotos del slider 4:3 que vive dentro del hero (no son fondo).
    heroSlides: [
      `${IMG}/proyecto/01.jpg`,
      `${IMG}/proyecto/02.jpg`,
      `${IMG}/proyecto/03.jpg`,
      `${IMG}/proyecto/04.jpg`,
      `${IMG}/proyecto/05.jpg`,
      `${IMG}/proyecto/06.jpg`,
      `${IMG}/proyecto/07.jpg`,
    ],
    heroSlidesAlt: [
      'Proyecto Montebello: lote 33 señalizado en el terreno',
      'Equipo técnico de Montebello en el terreno',
      'Vista de Ambato desde el proyecto Montebello',
      'Equipo comercial de Montebello',
      'Obras de la urbanización Montebello',
      'Vista desde la avenida de acceso a Montebello',
      'Vista nocturna del ingreso a Montebello',
    ],
    seo: {
      titulo: 'Montebello Ambato Club House · 37 lotes desde 300 m² en Ambato',
      descripcion:
        '37 lotes desde 300 m² a $120/m² en una urbanización privada de Ambato: excelentes vistas, entorno natural y aire puro, con vista a la ciudad y a las montañas. Entrega en noviembre de 2027. Agenda tu visita.',
      keywords:
        'lotes ambato, terrenos ambato, montebello ambato, urbanización privada ambato, lotes tungurahua, lotes con vista ambato, inversión inmobiliaria ambato, lotes con escritura ambato',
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

    heroBadge: '37 lotes · entrega noviembre 2027',
    heroTitulo: { superior: 'Tu futuro está en', destacado: 'Montebello' },
    heroPanelTitulo: 'Diseñado para construir tu futuro',
    heroPanelTexto: 'Urbanización privada en Ambato · Tungurahua',
    heroSubtitulo:
      'Una urbanización privada en Ambato con lotes desde 300 m² a $120/m², excelentes vistas, entorno natural y aire puro. Entrega en noviembre de 2027.',
    heroChips: [
      'Entrada del 50%',
      'Cuotas hasta octubre 2027',
      'Vías adoquinadas',
      'Escrituras individuales',
    ],
    datosDestacados: [
      { valor: '37', etiqueta: 'lotes en total' },
      { valor: 'Desde $36.000', etiqueta: 'precio por lote' },
      { valor: 'Desde 300 m²', etiqueta: 'superficie de cada lote' },
      { valor: 'Nov 2027', etiqueta: 'entrega estimada' },
    ],
    precioDesde: 36000,
    marquesina: [
      '37 lotes',
      'Desde 300 m²',
      'Desde $36.000',
      'Entrada del 50%',
      'Cuotas hasta octubre 2027',
      'Excelentes vistas',
      'Ambato · Tungurahua',
      'Entrega noviembre 2027',
    ],

    caracteristicas: [
      {
        icono: 'area',
        titulo: 'Lotes desde 300 m²',
        texto:
          'Terrenos amplios para diseñar la casa que buscas, en una urbanización privada pensada para familias.',
        imagen: `${IMG}/logos/logo-blanco.jpg`,
        imagenAlt: 'Logo de Montebello Ambato Club House',
        marcoGlow: true,
        destacada: true,
      },
      {
        icono: 'privada',
        titulo: 'Urbanización privada',
        texto:
          'Accesos controlados, áreas verdes y un entorno natural y tranquilo dentro de Ambato.',
      },
      {
        icono: 'servicios',
        titulo: 'Servicios básicos',
        texto: 'Agua, luz y alcantarillado, con vías adoquinadas, aceras y bordillos.',
      },
      {
        icono: 'areas',
        titulo: 'Vistas privilegiadas',
        texto:
          'Excelentes vistas a la ciudad y a las montañas, en un entorno natural con aire puro.',
      },
      {
        icono: 'credito',
        titulo: 'Crédito directo sin intereses',
        texto:
          'Entrada del 50% y cuotas flexibles según tu capacidad de pago, hasta octubre de 2027. El remanente se cancela a la firma de la escritura definitiva.',
      },
      {
        icono: 'escritura',
        titulo: 'Escrituras individuales',
        texto: 'Cada lote se escritura a tu nombre al completar el plan de pago acordado.',
      },
    ],

    puntos: [
      {
        icono: 'vista',
        titulo: 'Vistas a la ciudad y las montañas',
        texto: 'Excelentes vistas, entorno natural y aire puro, a minutos del centro de Ambato.',
        minutos: 'Entorno natural',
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
        q: '¿Cuál es la superficie de los lotes?',
        a: 'Los lotes parten desde 300 m². Cada uno tiene su área exacta según el plano y el precio se calcula sobre esa superficie.',
      },
      {
        q: '¿Cuánto cuesta un lote?',
        a: 'Los lotes se cotizan a $120 por m²: un lote de 300 m² cuesta $36.000. El precio final depende del área exacta del lote; el equipo comercial te comparte la disponibilidad actualizada.',
      },
      {
        q: '¿Cómo funciona el financiamiento?',
        a: 'La entrada es del 50% del valor del lote y el saldo se paga en cuotas flexibles según tu capacidad de pago, hasta octubre de 2027; el remanente se cancela a la firma de la escritura definitiva. Es crédito directo, sin intereses ni intermediarios.',
      },
      {
        q: '¿Qué incluye el proyecto?',
        a: 'Servicios básicos (agua, luz y alcantarillado), vías adoquinadas con aceras y bordillos, áreas verdes y jardines. El gran valor del proyecto es su entorno: excelentes vistas, aire puro y vista a la ciudad y a las montañas.',
      },
      {
        q: '¿Cuándo se entrega el proyecto?',
        a: 'La entrega está prevista para noviembre de 2027. Las fechas y condiciones exactas se confirman por escrito al momento de la reserva.',
      },
      {
        q: '¿Los lotes tienen escritura individual?',
        a: 'Sí. Cada lote se escritura a nombre del comprador a la firma de la escritura definitiva, una vez cumplido el plan de pago acordado.',
      },
      {
        q: '¿Dónde queda Montebello?',
        a: 'En el sector Ismael Pérez Pasmiño, en Ambato, provincia de Tungurahua. Puedes coordinar una visita con el equipo comercial.',
      },
      {
        q: '¿Puedo visitar el proyecto?',
        a: 'Sí. Agenda una visita por WhatsApp y el equipo comercial te acompaña para recorrer el terreno y resolver tus dudas.',
      },
      {
        q: '¿Cuántos lotes están disponibles?',
        a: 'Al día de hoy quedan 7 lotes disponibles. La disponibilidad cambia con las reservas, así que el equipo comercial te comparte el estado actualizado al momento de tu consulta.',
      },
    ],

    // Avance de obra: el orden de este array es el orden del carrusel.
    // Para agregar una foto, cópiala en public/img/montebello/obras/ y suma
    // su entrada aquí con el título que se muestra sobre la imagen.
    obras: [
      { src: `${IMG}/obras/01.jpg`, titulo: 'Llegada de maquinaria' },
      { src: `${IMG}/obras/02.jpg`, titulo: 'Apertura de vías' },
      { src: `${IMG}/obras/03.jpg`, titulo: 'Limpieza de terreno' },
      { src: `${IMG}/obras/04.jpg`, titulo: 'Excavación' },
      { src: `${IMG}/obras/05.jpg`, titulo: 'Movimiento de tierras' },
      { src: `${IMG}/obras/06.jpg`, titulo: 'Adecuación terminada' },
      { src: `${IMG}/obras/07.jpg`, titulo: 'Delimitando linderos' },
    ],

    // Clientes: misma mecánica, sin autoplay. La leyenda es corta y descriptiva.
    clientes: [
      { src: `${IMG}/clientes/01.jpg`, titulo: 'Firmando su contrato' },
      { src: `${IMG}/clientes/02.jpg`, titulo: 'Bienvenida a Montebello' },
      { src: `${IMG}/clientes/03.jpg`, titulo: 'Visitando su lote' },
      { src: `${IMG}/clientes/04.jpg`, titulo: 'Recibiendo su bienvenida' },
      { src: `${IMG}/clientes/05.jpg`, titulo: 'Entrega de documentos' },
      { src: `${IMG}/clientes/06.jpg`, titulo: 'Nuevos propietarios' },
      { src: `${IMG}/clientes/07.jpg`, titulo: 'Familias Montebello' },
      { src: `${IMG}/clientes/08.jpg`, titulo: 'Firmando su reserva' },
      { src: `${IMG}/clientes/09.jpg`, titulo: 'Clientes Montebello' },
    ],

    desarrolladores: [
      { nombre: 'Kevin Valdez', rol: 'Gerente Comercial', foto: `${IMG}/equipo-kevin.jpg` },
      { nombre: 'Franklin Licta', rol: 'Gerente General', foto: `${IMG}/equipo-franklin.jpg` },
      { nombre: 'Jorge Ramos', rol: 'Gerente de Proyecto', foto: `${IMG}/equipo-jorge.jpg` },
    ],

    // Empresas tomadas de la sección "Empresas Desarrolladoras" del sitio anterior
    // (montebello.ec): Blis Corp y Altic Proyectos Inmobiliarios. Los logos son
    // los lockups **verticales en blanco puro** (alfa) descargados de la carpeta
    // "Empresas" de la nube de Blis Corp y normalizados con sharp.
    empresas: [
      {
        nombre: 'Blis Corp',
        rol: 'Desarrollo y estructuración inmobiliaria',
        descripcion:
          'Empresa peruana de desarrollo inmobiliario con enfoque en innovación digital y construcción de alta calidad. Desde 2017 impulsa el sector con corretaje, conferencias internacionales, estudio jurídico y campus educativo virtual.',
        logo: `${IMG}/logos/empresas/blis-corp-vertical-blanco.png`,
        web: 'https://blis-corp.com',
      },
      {
        nombre: 'Altic Proyectos Inmobiliarios',
        rol: 'Proyectos inmobiliarios',
        descripcion:
          'Firma de proyectos inmobiliarios que forma parte del desarrollo de Montebello, con Franklin Licta y Jorge Ramos en la dirección del proyecto.',
        logo: `${IMG}/logos/empresas/altic-vertical-blanco.png`,
      },
    ],

    video: 'https://adilo.bigcommand.com/watch/nN1FhNou',

    // Render de la urbanización terminada. Se sirve local (720×1280, ~10 MB)
    // porque el endpoint original de Blis Cloud no permite streaming por rangos.
    // `/api/video` responde con HTTP Range para que el reproductor pueda buscar.
    videoProyecto: {
      src: '/api/video',
      poster: `${IMG}/proyecto/video-poster.jpg`,
      descripcion:
        'Este render muestra la urbanización terminada: vías adoquinadas con aceras y bordillos, áreas verdes y jardines, y la vista a la ciudad y a las montañas. Así se verá Montebello cuando se entregue, previsto para noviembre de 2027.',
      vertical: true,
    },

    panoramicas: [
      {
        id: 'avenida-1',
        nombre: 'Avenida principal · tramo 1',
        src: `${IMG}/pano-01.jpg`,
        marcadores: [],
      },
      {
        id: 'avenida-2',
        nombre: 'Avenida principal · tramo 2',
        src: `${IMG}/pano-02.jpg`,
        marcadores: [],
      },
      {
        id: 'avenida-3',
        nombre: 'Avenida principal · tramo 3',
        src: `${IMG}/pano-03.jpg`,
        marcadores: [],
      },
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
