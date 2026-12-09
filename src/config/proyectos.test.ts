import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  PROYECTOS,
  SLUG_POR_DEFECTO,
  normalizarHost,
  obtenerProyecto,
  resolverSlug,
} from './proyectos'

describe('resolución de proyectos por dominio', () => {
  it('normaliza www, mayúsculas y puerto', () => {
    expect(normalizarHost('WWW.Montebello.EC:443')).toBe('montebello.ec')
    expect(normalizarHost('https://montebello.ec/ruta')).toBe('montebello.ec')
  })

  it('resuelve montebello.ec y www.montebello.ec', () => {
    expect(resolverSlug('montebello.ec')).toBe('montebello')
    expect(resolverSlug('www.montebello.ec')).toBe('montebello')
    expect(resolverSlug('montebello.ec:3000')).toBe('montebello')
  })

  it('cae al proyecto por defecto con host desconocido o vacío', () => {
    expect(resolverSlug('otro-dominio.com')).toBe(SLUG_POR_DEFECTO)
    expect(resolverSlug('localhost')).toBe(SLUG_POR_DEFECTO)
    expect(resolverSlug('127.0.0.1')).toBe(SLUG_POR_DEFECTO)
    expect(resolverSlug(undefined)).toBe(SLUG_POR_DEFECTO)
  })

  it('la entrada de Montebello tiene los campos mínimos', () => {
    const p = PROYECTOS.montebello
    expect(p).toBeDefined()
    expect(p.slug).toBe('montebello')
    expect(p.dominio).toBe('montebello.ec')
    expect(p.colores.primario).toMatch(/^#[0-9a-f]{6}$/i)
    expect(p.colores.secundario).toMatch(/^#[0-9a-f]{6}$/i)
    expect(p.logo).toMatch(/^\/img\/montebello\//)
    expect(p.seo.titulo.length).toBeGreaterThan(10)
  })

  it('obtenerProyecto usa el fallback', () => {
    expect(obtenerProyecto('montebello').slug).toBe('montebello')
    expect(obtenerProyecto('inexistente').slug).toBe(SLUG_POR_DEFECTO)
  })
})

describe('carruseles de Montebello', () => {
  it('tiene las 7 fotos de obra en el orden y con los títulos exactos', () => {
    expect(PROYECTOS.montebello.obras?.map((foto) => foto.titulo)).toEqual([
      'Llegada de maquinaria',
      'Apertura de vías',
      'Limpieza de terreno',
      'Excavación',
      'Movimiento de tierras',
      'Adecuación terminada',
      'Delimitando linderos',
    ])
  })

  it('tiene 9 fotos de clientes, todas con leyenda corta', () => {
    const clientes = PROYECTOS.montebello.clientes ?? []
    expect(clientes).toHaveLength(9)
    for (const foto of clientes) {
      expect(foto.titulo.trim().length).toBeGreaterThan(0)
      expect(foto.titulo.length).toBeLessThanOrEqual(40)
    }
  })

  it('todas las fotos de ambos carruseles existen en public', () => {
    const fotos = [...(PROYECTOS.montebello.obras ?? []), ...(PROYECTOS.montebello.clientes ?? [])]
    expect(fotos).toHaveLength(16)
    for (const foto of fotos) {
      const ruta = join(process.cwd(), 'public', foto.src.replace(/^\//, ''))
      expect(existsSync(ruta), `falta ${foto.src}`).toBe(true)
    }
  })
})

describe('hero slider y video de Montebello', () => {
  const proyecto = PROYECTOS.montebello

  it('tiene las 7 fotos del hero en el orden indicado', () => {
    expect(proyecto.heroSlides).toEqual(
      Array.from({ length: 7 }, (_, i) => `/img/montebello/proyecto/0${i + 1}.jpg`),
    )
    expect(proyecto.heroSlidesAlt).toHaveLength(7)
    expect(proyecto.heroSlidesAlt?.every((alt) => alt.trim().length > 0)).toBe(true)
  })

  it('cada foto del hero slider existe en public', () => {
    for (const src of proyecto.heroSlides ?? []) {
      const ruta = join(process.cwd(), 'public', src.replace(/^\//, ''))
      expect(existsSync(ruta), `falta ${src}`).toBe(true)
    }
  })

  it('usa un fondo estático y el logo circular del panel azul', () => {
    expect(proyecto.hero).toBe('/img/montebello/hero-estatico.jpg')
    expect(proyecto.logoHero).toBe('/img/montebello/logos/logo-hero.png')
    for (const src of [proyecto.hero, proyecto.logoHero!]) {
      const ruta = join(process.cwd(), 'public', src.replace(/^\//, ''))
      expect(existsSync(ruta), `falta ${src}`).toBe(true)
    }
  })

  it('define el video local y su poster', () => {
    expect(proyecto.videoProyecto?.src).toBe('/api/video')
    expect(proyecto.videoProyecto?.poster).toBe('/img/montebello/proyecto/video-poster.jpg')
    expect(proyecto.videoProyecto?.vertical).toBe(true)
    expect(
      existsSync(join(process.cwd(), 'public', 'video', 'proyecto.mp4')),
      'falta public/video/proyecto.mp4',
    ).toBe(true)
    expect(
      existsSync(
        join(process.cwd(), 'public', 'img', 'montebello', 'proyecto', 'video-poster.jpg'),
      ),
      'falta el poster del video',
    ).toBe(true)
  })
})

describe('copy comercial vigente de Montebello', () => {
  const proyecto = PROYECTOS.montebello
  const copy = JSON.stringify(proyecto).toLowerCase()

  it('no conserva cifras ni fechas antiguas', () => {
    expect(copy).not.toContain('40 lotes')
    expect(copy).not.toContain('200 m²')
    expect(copy).not.toContain('$45.000')
    expect(copy).not.toContain('enero 2027')
    expect(copy).not.toContain('ene 2027')
  })

  it('no menciona canchas, parques ni áreas deportivas', () => {
    expect(copy).not.toMatch(/cancha|parque|áreas? deportivas?/)
  })

  it('no usa la expresión "precio de entrada"', () => {
    expect(copy).not.toContain('precio de entrada')
  })

  it('mantiene los datos comerciales aprobados', () => {
    expect(copy).toContain('37 lotes')
    expect(copy).toContain('300 m²')
    expect(copy).toContain('$120')
    expect(copy).toContain('$36.000')
    expect(copy).toContain('noviembre de 2027')
    expect(copy).toContain('octubre de 2027')
    expect(copy).toContain('entrada del 50%')
    expect(copy).toContain('escritura definitiva')
  })

  it('describe beneficios de entorno en lugar de áreas deportivas', () => {
    expect(copy).toContain('excelentes vistas')
    expect(copy).toContain('entorno natural')
    expect(copy).toContain('aire puro')
    expect(copy).toContain('montañas')
  })

  it('tiene un FAQ amplio para el acordeón en dos columnas', () => {
    expect(proyecto.faq?.length ?? 0).toBeGreaterThanOrEqual(8)
    for (const pregunta of proyecto.faq ?? []) {
      expect(pregunta.q.length).toBeGreaterThan(5)
      expect(pregunta.a.length).toBeGreaterThan(20)
    }
  })

  it('incluye solo a Blis Corp y Altic como empresas desarrolladoras', () => {
    const nombres = (proyecto.empresas ?? []).map((empresa) => empresa.nombre)
    expect(nombres).toEqual(['Blis Corp', 'Altic Proyectos Inmobiliarios'])
    expect(nombres).not.toContain('Licta Inmobiliaria')
    for (const empresa of proyecto.empresas ?? []) {
      expect(empresa.rol.trim().length).toBeGreaterThan(0)
      expect(empresa.descripcion?.trim().length ?? 0).toBeGreaterThan(40)
      expect(empresa.logo, `falta el logo de ${empresa.nombre}`).toMatch(
        /^\/img\/montebello\/logos\/empresas\//,
      )
    }
  })

  it('los logos de las empresas existen en public', () => {
    for (const empresa of proyecto.empresas ?? []) {
      const ruta = join(process.cwd(), 'public', empresa.logo!.replace(/^\//, ''))
      expect(existsSync(ruta), `falta ${empresa.logo}`).toBe(true)
    }
  })
})

describe('banda de marca y galería eliminada', () => {
  const proyecto = PROYECTOS.montebello

  it('define el logo del cliente para la banda posterior al hero', () => {
    expect(proyecto.logoBanda).toBe('/img/montebello/logos/logo-blanco.jpg')
    const ruta = join(process.cwd(), 'public', proyecto.logoBanda!.replace(/^\//, ''))
    expect(existsSync(ruta), `falta ${proyecto.logoBanda}`).toBe(true)
  })

  it('ya no define fotos de galería ni el componente Galeria', () => {
    expect(proyecto.galeria).toBeUndefined()
    expect(proyecto.galeriaTitulos).toBeUndefined()
    expect(
      existsSync(join(process.cwd(), 'src', 'components', 'sections', 'Galeria.tsx')),
      'Galeria.tsx debería estar eliminado',
    ).toBe(false)
  })
})

describe('orden de secciones de la landing', () => {
  const index = readFileSync(join(process.cwd(), 'src', 'routes', 'index.tsx'), 'utf8')
  const posiciones = [
    '<Hero />',
    '<MarcaBanda />',
    '<Clientes />',
    '<Obras />',
    '<TimelineSeccion',
    '<Desarrolladores />',
    '<Faq />',
    '<CtaFinal />',
  ].map((etiqueta) => ({ etiqueta, posicion: index.indexOf(etiqueta) }))

  it('renderiza todas las secciones nuevas', () => {
    for (const { etiqueta, posicion } of posiciones) {
      expect(posicion, `falta ${etiqueta}`).toBeGreaterThanOrEqual(0)
    }
  })

  it('usa el bloque informativo de la timeline en la landing', () => {
    expect(index).toContain('<TimelineSeccion modo="resumen" />')
  })

  it('respeta el orden Hero → marca → Clientes → Obras → Timeline → Desarrolladores', () => {
    const ordenados = [...posiciones].sort((a, b) => a.posicion - b.posicion)
    expect(ordenados.map((item) => item.etiqueta)).toEqual(posiciones.map((item) => item.etiqueta))
  })

  it('no renderiza la galería antigua ni el slider con play', () => {
    expect(index).not.toContain('Galeria')
    const hero = readFileSync(join(process.cwd(), 'src', 'components', 'sections', 'Hero.tsx'), 'utf8')
    expect(hero).not.toContain('Ver el recorrido 360 del proyecto')
    expect(hero).not.toMatch(/from 'lucide-react'[\s\S]*\bPlay\b/)
  })
})

describe('tarjeta del logo, formulario y carruseles visibles', () => {
  const proyecto = PROYECTOS.montebello
  const leer = (...partes: string[]) => readFileSync(join(process.cwd(), ...partes), 'utf8')

  it('la tarjeta destacada usa el logo a sangre con marco azul y glow', () => {
    const destacada = proyecto.caracteristicas?.find((item) => item.destacada)
    expect(destacada?.imagen).toBe('/img/montebello/logos/logo-blanco.jpg')
    expect(destacada?.marcoGlow).toBe(true)
    expect(destacada?.imagenAlt?.trim().length ?? 0).toBeGreaterThan(5)

    const componente = leer('src', 'components', 'sections', 'Caracteristicas.tsx')
    expect(componente).toContain('object-cover')
    expect(componente).toContain('tarjeta-logo-glow')
    expect(componente).not.toContain('object-contain')
    expect(componente).not.toContain('bg-gradient-to-t from-verde-oscuro/95')
  })

  it('el formulario pide motivo del contacto y ya no presupuesto', () => {
    const formulario = leer('src', 'components', 'LeadForm.tsx')
    expect(formulario).toContain('Motivo del contacto')
    expect(formulario).toContain('MOTIVOS_CONTACTO')
    expect(formulario).not.toContain('Wallet')
    expect(formulario).not.toContain('Selecciona un rango')
    expect(formulario).toContain('presupuesto: normalizarPresupuesto()')
  })

  it('el servidor envía "No definido" cuando falta el presupuesto', () => {
    const servidor = leer('src', 'server', 'lead.ts')
    expect(servidor).toContain('normalizarPresupuesto')
  })

  it('los testimonios cuentan lotes vendidos y no fotos', () => {
    const clientes = leer('src', 'components', 'sections', 'Clientes.tsx')
    expect(clientes).toContain('lotesVendidos')
    expect(clientes).toContain('lotes vendidos')
    expect(clientes).not.toContain('String(fotos.length)')
    expect(clientes).toContain('intervaloPrimero={4000}')
    expect(clientes).toContain('intervalo={2000}')
  })

  it('obras avanza solo al estar visible y cada 3–4 s', () => {
    const obras = leer('src', 'components', 'sections', 'Obras.tsx')
    expect(obras).toContain('intervalo={3500}')
    const carrusel = leer('src', 'components', 'ui', 'carrusel-fotos.tsx')
    expect(carrusel).toContain('IntersectionObserver')
  })

  it('los logos de las empresas se muestran grandes', () => {
    const desarrolladores = leer('src', 'components', 'sections', 'Desarrolladores.tsx')
    expect(desarrolladores).toContain('sm:h-[190px]')
    expect(desarrolladores).toContain('h-[120px]')
  })
})
