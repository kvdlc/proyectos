import type { ReactNode } from 'react'
import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react'

type Variante = 'arriba' | 'escala' | 'izquierda' | 'derecha'

/**
 * Entradas suaves: desplazamientos cortos y desenfoque leve para que el
 * contenido no "salte" al aparecer. La duración está en 600 ms y la curva
 * `ease-out` de la casa, dentro del rango 500–700 ms acordado con el cliente.
 */
const variantes: Record<Variante, { hidden: TargetAndTransition; visible: TargetAndTransition }> = {
  arriba: {
    hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
  },
  escala: {
    hidden: { opacity: 0, scale: 0.94, y: 14, filter: 'blur(6px)' },
    visible: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' },
  },
  izquierda: {
    hidden: { opacity: 0, x: -28, filter: 'blur(6px)' },
    visible: { opacity: 1, x: 0, filter: 'blur(0px)' },
  },
  derecha: {
    hidden: { opacity: 0, x: 28, filter: 'blur(6px)' },
    visible: { opacity: 1, x: 0, filter: 'blur(0px)' },
  },
}

export function Reveal({
  children,
  className,
  delay = 0,
  variante = 'arriba',
}: {
  children: ReactNode
  className?: string
  delay?: number
  variante?: Variante
}) {
  const reduced = useReducedMotion()
  const v = variantes[variante]

  return (
    <motion.div
      className={className}
      initial={reduced ? false : v.hidden}
      whileInView={v.visible}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function Stagger({
  children,
  className,
  margen = 0.08,
  delayInicial = 0,
}: {
  children: ReactNode
  className?: string
  margen?: number
  delayInicial?: number
}) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduced ? false : 'oculto'}
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        oculto: {},
        visible: { transition: { staggerChildren: margen, delayChildren: delayInicial } },
      }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        oculto: { opacity: 0, y: 20, scale: 0.97, filter: 'blur(5px)' },
        visible: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
      }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
