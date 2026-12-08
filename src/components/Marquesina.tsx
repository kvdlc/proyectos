import { getProyectoActivo } from '~/data/proyecto-activo'
import { lotes } from '~/data/lotes'
import { sitio } from '~/data/site'

function itemsPorDefecto(): string[] {
  const items = [sitio.estatus, sitio.direccion.split(',')[0]]

  if (lotes.length > 0) {
    items.push(`${lotes.length} lotes`)
    const desde = Math.min(...lotes.map((l) => l.precioTotal))
    items.push(`Desde $${desde.toLocaleString('es-EC')}`)
  }

  items.push('Financiamiento directo', 'Escrituras individuales')
  return items.filter(Boolean)
}

export function Marquesina() {
  const proyecto = getProyectoActivo()
  const items = proyecto.marquesina?.length ? proyecto.marquesina : itemsPorDefecto()
  const lista = [...items, ...items]

  return (
    <div className="overflow-hidden border-y border-oro/20 bg-blanco py-4">
      <div className="flex w-max animate-marquee items-center gap-10">
        {lista.map((item, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center gap-10 whitespace-nowrap"
            aria-hidden={i >= items.length}
          >
            <span className="font-display text-sm font-bold uppercase tracking-wider text-verde">
              {item}
            </span>
            <span className="size-1.5 shrink-0 rotate-45 bg-oro" />
          </span>
        ))}
      </div>
    </div>
  )
}
