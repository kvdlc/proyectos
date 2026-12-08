import { type ReactNode } from 'react'
import {
  FileCheck2,
  HandCoins,
  MapPin,
  Ruler,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { assets } from '~/data/assets'
import { areaPromedio, lotesDisponibles, precioMinimo } from '~/data/lotes'
import { cn } from '~/lib/utils'
import { Reveal } from '~/components/ui/reveal'
import { Pila } from '~/components/ui/Pila'
import { Contador } from '~/components/ui/Contador'
import { Badge } from '~/components/ui/badge'
import { formatoMoneda } from '~/lib/format'

interface Tarjeta {
  icono: LucideIcon
  titulo: string
  texto: string
  clase: string
  imagen?: string
  destacada?: boolean
}

const tarjetas: Tarjeta[] = [
  {
    icono: Ruler,
    titulo: 'Lotes desde 200 m²',
    texto:
      'Terrenos generosos para que construyas la casa que imaginas, con áreas desde 203 m².',
    clase: 'sm:col-span-2 lg:col-span-2 lg:row-span-2',
    imagen: assets.hero[1],
    destacada: true,
  },
  {
    icono: MapPin,
    titulo: 'A 5 minutos del centro',
    texto: 'Mercado, bancos y servicios a pocos minutos de tu lote.',
    clase: '',
  },
  {
    icono: Zap,
    titulo: 'Servicios básicos',
    texto: 'Agua, luz y vialidad definidos en el anteproyecto.',
    clase: '',
  },
  {
    icono: HandCoins,
    titulo: 'Crédito directo',
    texto:
      'Sin bancos: 50% de entrada y el saldo a la entrega de la escritura (Febrero de 2027).',
    clase: '',
  },
  {
    icono: FileCheck2,
    titulo: 'Escrituras individuales',
    texto: 'Cada lote con su propia escritura al cumplir el esquema de pago.',
    clase: '',
  },
]

function TarjetaBento({ tarjeta }: { tarjeta: Tarjeta }) {
  const Icono = tarjeta.icono

  return (
    <div
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-3xl border border-arena/50 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-oro/60 hover:shadow-xl hover:shadow-oro/10',
        tarjeta.imagen ? 'justify-end bg-verde' : 'justify-start bg-arena-suave',
        tarjeta.destacada && 'min-h-[260px]',
      )}
    >
      {tarjeta.imagen ? (
        <>
          <img
            src={tarjeta.imagen}
            alt="Lotes de Almería Residencial"
            className="absolute inset-0 h-full w-full object-cover opacity-40 transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-verde-oscuro/95 via-verde/50 to-transparent" />
        </>
      ) : null}

      <div className={cn('relative z-10', tarjeta.destacada ? 'mt-auto' : '')}>
        <span
          className={cn(
            'mb-3 inline-flex size-11 items-center justify-center rounded-xl',
            tarjeta.imagen ? 'bg-oro/20 text-oro' : 'bg-oro text-verde',
          )}
        >
          <Icono className="size-5" />
        </span>
        <h3
          className={cn(
            'font-display text-xl font-bold',
            tarjeta.imagen ? 'text-blanco' : 'text-verde',
          )}
        >
          {tarjeta.titulo}
        </h3>
        <p
          className={cn(
            'mt-2 text-sm leading-relaxed',
            tarjeta.imagen ? 'text-blanco/85' : 'text-carbono/75',
          )}
        >
          {tarjeta.texto}
        </p>
      </div>
    </div>
  )
}

interface StatItem {
  valor: ReactNode
  texto: string
}

function TarjetaStats({ stats }: { stats: StatItem[] }) {
  return (
    <div className="flex h-full flex-col justify-center gap-6 rounded-3xl bg-verde p-6 text-blanco">
      <div className="flex items-center gap-3">
        <ShieldCheck className="size-6 text-oro" />
        <h3 className="font-display text-xl font-bold">Inversión con respaldo</h3>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div key={stat.texto}>
            <p className="font-display text-lg font-bold text-oro sm:text-2xl">{stat.valor}</p>
            <p className="mt-1 text-xs text-blanco/75">{stat.texto}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Caracteristicas() {
  const stats: StatItem[] = [
    { valor: `Desde ${formatoMoneda(precioMinimo)}`, texto: 'precio de entrada' },
    { valor: <Contador valor={lotesDisponibles} />, texto: 'lotes disponibles' },
    { valor: `${areaPromedio} m²`, texto: 'área promedio' },
  ]

  return (
    <section id="caracteristicas" className="bg-blanco py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <Badge variant="verde" className="mb-4">
            <Sparkles className="size-3.5" />
            El proyecto
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">
            Diseñado para que construyas tu futuro
          </h2>
          <p className="mt-4 text-lg text-carbono/70">
            Almería Residencial es un proyecto ordenado y aprobado: lotes claros, vialidad definida
            y un camino directo a tus escrituras.
          </p>
        </Reveal>

        {/* Stack móvil inmersivo */}
        <Pila
          className="mt-12 sm:hidden"
          items={[
            ...tarjetas.map((tarjeta) => <TarjetaBento key={tarjeta.titulo} tarjeta={tarjeta} />),
            <TarjetaStats key="stats" stats={stats} />,
          ]}
        />

        {/* Bento desktop */}
        <div className="mt-12 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-fr">
          {tarjetas.map((tarjeta, i) => (
            <Reveal key={tarjeta.titulo} delay={i * 0.06} className={tarjeta.clase}>
              <TarjetaBento tarjeta={tarjeta} />
            </Reveal>
          ))}

          <Reveal delay={0.4} className="sm:col-span-2 lg:col-span-4">
            <TarjetaStats stats={stats} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
