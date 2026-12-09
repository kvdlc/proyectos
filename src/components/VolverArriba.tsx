import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { cn } from '~/lib/utils'

export function VolverArriba() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Volver arriba"
      className={cn(
        'fixed bottom-24 right-5 z-40 flex size-12 items-center justify-center rounded-full border border-oro/40 bg-blanco/90 text-verde shadow-lg backdrop-blur transition-all duration-500 ease-out hover:bg-oro',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
      )}
    >
      <ArrowUp className="size-5" />
    </button>
  )
}
