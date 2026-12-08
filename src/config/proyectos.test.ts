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
    expect(p.galeria.length).toBeGreaterThanOrEqual(6)
    expect(p.seo.titulo.length).toBeGreaterThan(10)
  })

  it('obtenerProyecto usa el fallback', () => {
    expect(obtenerProyecto('montebello').slug).toBe('montebello')
    expect(obtenerProyecto('inexistente').slug).toBe(SLUG_POR_DEFECTO)
  })
})
