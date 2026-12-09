import { describe, expect, it } from 'vitest'
import {
  componerMensajeLead,
  MENSAJE_MAX,
  MOTIVOS_CONTACTO,
  normalizarPresupuesto,
  normalizarTelefonoEc,
} from './lead'

describe('motivo del contacto del formulario', () => {
  it('ofrece exactamente los tres motivos pedidos por el cliente', () => {
    expect([...MOTIVOS_CONTACTO]).toEqual([
      'Quiero información por WhatsApp',
      'Quiero que me llamen',
      'Quiero visitar el lote',
    ])
  })

  it('antepone el motivo al mensaje libre', () => {
    expect(componerMensajeLead('Quiero visitar el lote', 'El sábado por la mañana')).toBe(
      'Motivo del contacto: Quiero visitar el lote. El sábado por la mañana',
    )
  })

  it('funciona sin motivo o sin mensaje', () => {
    expect(componerMensajeLead('', 'Solo el mensaje')).toBe('Solo el mensaje')
    expect(componerMensajeLead('Quiero que me llamen', '   ')).toBe(
      'Motivo del contacto: Quiero que me llamen.',
    )
    expect(componerMensajeLead(undefined, undefined)).toBe('')
  })

  it('recorta el mensaje al máximo que acepta la API', () => {
    const largo = componerMensajeLead('Quiero información por WhatsApp', 'x'.repeat(1200))
    expect(largo.length).toBe(MENSAJE_MAX)
  })
})

describe('payload del lead', () => {
  it('envía "No definido" cuando no hay presupuesto', () => {
    expect(normalizarPresupuesto()).toBe('No definido')
    expect(normalizarPresupuesto('   ')).toBe('No definido')
    expect(normalizarPresupuesto('Entre $40.000 y $60.000')).toBe('Entre $40.000 y $60.000')
  })

  it('normaliza el teléfono de Ecuador a E.164', () => {
    expect(normalizarTelefonoEc('099 5075 828')).toBe('593995075828')
    expect(normalizarTelefonoEc('0995075828')).toBe('593995075828')
    expect(normalizarTelefonoEc('+593 99 507 5828')).toBe('593995075828')
    expect(normalizarTelefonoEc('593939011068')).toBe('593939011068')
  })
})
