import { useRef, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'

function ItemPila({
  indice,
  total,
  progress,
  reduced,
  children,
}: {
  indice: number
  total: number
  progress: MotionValue<number>
  reduced: boolean
  children: ReactNode
}) {
  const targetScale = 1 - (total - 1 - indice) * 0.06
  const scale = useTransform(progress, [indice / total, 1], [1, targetScale])

  return (
    <div className="sticky" style={{ top: `${80 + indice * 10}px` }}>
      <motion.div style={reduced ? undefined : { scale }} className="origin-top">
        {children}
      </motion.div>
    </div>
  )
}

export function Pila({ items, className }: { items: ReactNode[]; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  const total = items.length

  return (
    <div ref={containerRef} className={className}>
      {items.map((item, i) => (
        <ItemPila key={i} indice={i} total={total} progress={scrollYProgress} reduced={reduced}>
          {item}
        </ItemPila>
      ))}
    </div>
  )
}
