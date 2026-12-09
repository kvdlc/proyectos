import { createFileRoute } from '@tanstack/react-router'
import { assets } from '~/data/assets'
import { lotes } from '~/data/lotes'
import { sitio } from '~/data/site'
import { Anteproyecto } from '~/components/sections/Anteproyecto'
import { Calculadora } from '~/components/sections/Calculadora'
import { Caracteristicas } from '~/components/sections/Caracteristicas'
import { Clientes } from '~/components/sections/Clientes'
import { Desarrolladores } from '~/components/sections/Desarrolladores'
import { CtaFinal } from '~/components/sections/CtaFinal'
import { Faq } from '~/components/sections/Faq'
import { Hero } from '~/components/sections/Hero'
import { Logros } from '~/components/sections/Logros'
import { MarcaBanda } from '~/components/sections/MarcaBanda'
import { MasterplanMontebello } from '~/components/sections/MasterplanMontebello'
import { Obras } from '~/components/sections/Obras'
import { Recorrido360 } from '~/components/sections/Recorrido360'
import { TimelineSeccion } from '~/components/sections/TimelineSeccion'
import { Ubicacion } from '~/components/sections/Ubicacion'
import { VideoProyecto } from '~/components/sections/VideoProyecto'
import { Divisor } from '~/components/ui/Divisor'
import { Marquesina } from '~/components/Marquesina'

export const Route = createFileRoute('/')({
  head: () => ({
    links: [{ rel: 'canonical', href: sitio.dominio }],
  }),
  validateSearch: (search: Record<string, unknown>) => {
    const lote = typeof search.lote === 'string' ? Number(search.lote) : search.lote
    const valido =
      typeof lote === 'number' && Number.isFinite(lote) && lotes.some((l) => l.numero === lote)
    // ?debug=1 dibuja todos los polígonos para calibrar el masterplan.
    const debug = search.debug === '1' || search.debug === 1 || search.debug === true
    return { lote: valido ? lote : undefined, ...(debug ? { debug: true as const } : {}) }
  },
  component: Home,
})

function Home() {
  const hayDocumentos = assets.documentos.length > 0
  const hayLotes = lotes.length > 0

  return (
    <main>
      <Hero />
      <MarcaBanda />
      <Marquesina />
      <Caracteristicas />
      <Divisor />

      {hayDocumentos && (
        <>
          <Anteproyecto />
          <Logros />
          <Divisor />
        </>
      )}

      <Recorrido360 />

      {hayLotes && (
        <>
          <MasterplanMontebello />
          <Calculadora />
        </>
      )}

      <Ubicacion />
      <Divisor />
      <VideoProyecto />
      <Clientes />
      <Obras />
      <TimelineSeccion />
      <Divisor />
      <Desarrolladores />
      <Faq />
      <CtaFinal />
    </main>
  )
}
