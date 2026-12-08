import { useEffect, useRef } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'

export function Contador({ valor, sufijo = '' }: { valor: number; sufijo?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!inView || !ref.current) return
    if (reduced) {
      ref.current.textContent = `${valor}${sufijo}`
      return
    }
    const controles = animate(0, valor, {
      duration: 1.6,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${Math.round(v)}${sufijo}`
      },
    })
    return () => controles.stop()
  }, [inView, valor, sufijo, reduced])

  return <span ref={ref}>0</span>
}
