import { type ReactNode } from 'react'
import {
  Building2,
  FileCheck2,
  HandCoins,
  MapPin,
  Ruler,
  ShieldCheck,
  Sparkles,
  Trees,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { CaracteristicaProyecto } from '~/config/proyectos'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { sitio } from '~/data/site'
import { cn } from '~/lib/utils'
import { Reveal } from '~/components/ui/reveal'
import { Pila } from '~/components/ui/Pila'
import { Badge } from '~/components/ui/badge'

interface Tarjeta {
  icono: LucideIcon
  titulo: string
  texto: string
  clase: string
  imagen?: string
  imagenAlt?: string
  marcoGlow?: boolean
  destacada?: boolean
}

const ICONOS: Record<string, LucideIcon> = {
  area: Ruler,
  ubicacion: MapPin,
  servicios: Zap,
  credito: HandCoins,
  escritura: FileCheck2,
  privada: ShieldCheck,
  areas: Trees,
}

const TARJETAS_POR_DEFECTO: CaracteristicaProyecto[] = [
  {
    icono: 'area',
    titulo: 'Terrenos con espacio real',
    texto: 'Lotes de buen tamaño para construir la casa que imaginas, sin sacrificar áreas.',
    destacada: true,
  },
  {
    icono: 'ubicacion',
    titulo: 'Ubicación conectada',
    texto: 'Cerca de los servicios, comercios y vías principales de la ciudad.',
  },
  {
    icono: 'servicios',
    titulo: 'Servicios básicos',
    texto: 'Agua, luz y alcantarillado dentro del proyecto.',
  },
  {
    icono: 'credito',
    titulo: 'Financiamiento directo',
    texto: 'Planes de pago flexibles, sin bancos ni intermediarios.',
  },
  {
    icono: 'escritura',
    titulo: 'Escrituras individuales',
    texto: 'Cada lote se escritura a tu nombre al completar el plan de pago.',
  },
]

function TarjetaBento({ tarjeta }: { tarjeta: Tarjeta }) {
  const Icono = tarjeta.icono
  const conImagen = Boolean(tarjeta.imagen)
  const conMarco = conImagen && Boolean(tarjeta.marcoGlow)

  return (
    <div
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 transition-all duration-500 ease-out hover:-translate-y-1',
        conImagen ? 'justify-end bg-verde' : 'justify-start bg-arena-suave',
        conMarco
          ? 'tarjeta-logo-glow border-2 border-verde'
          : 'border border-arena/50 hover:border-oro/60 hover:shadow-xl hover:shadow-oro/10',
        tarjeta.destacada && 'min-h-[260px]',
      )}
    >
      {conImagen ? (
        <>
          {/*
            Imagen a sangre: sin marco ni padding.
            · Móvil: ocupa una franja fija de 320 px y el texto va debajo,
              sobre el azul sólido, para que el logo no se recorte ni el
              texto quede encima de la marca.
            · Desktop: cubre toda la tarjeta (`sm:absolute`) con un degradado
              inferior mínimo para la legibilidad del texto.
          */}
          <div className="relative -mx-6 -mt-6 mb-5 h-[320px] overflow-hidden sm:absolute sm:inset-0 sm:m-0 sm:h-auto">
            <img
              src={tarjeta.imagen}
              alt={tarjeta.imagenAlt ?? tarjeta.titulo}
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              loading="lazy"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 hidden h-[40%] bg-gradient-to-t from-verde via-verde/70 to-transparent sm:block"
            />
          </div>
          {conMarco ? (
            <span aria-hidden="true" className="tarjeta-logo-glow__brillo" />
          ) : null}
        </>
      ) : null}

      <div
        className={cn(
          'relative z-10 flex flex-1 flex-col justify-end',
          tarjeta.destacada && 'sm:mt-auto',
        )}
      >
        <span
          className={cn(
            'mb-3 inline-flex size-11 items-center justify-center rounded-xl',
            conImagen
              ? 'border border-oro/35 bg-oro/20 text-oro backdrop-blur-sm'
              : 'bg-oro text-verde',
          )}
        >
          <Icono className="size-5" />
        </span>
        <h3
          className={cn(
            'font-display text-xl font-bold',
            conImagen ? 'text-blanco [text-shadow:0_1px_10px_rgba(2,64,83,0.55)]' : 'text-verde',
          )}
        >
          {tarjeta.titulo}
        </h3>
        <p
          className={cn(
            'mt-2 text-sm leading-relaxed',
            conImagen ? 'text-blanco/90 [text-shadow:0_1px_8px_rgba(2,64,83,0.5)]' : 'text-carbono/75',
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

function TarjetaStats({ stats, compacto = false }: { stats: StatItem[]; compacto?: boolean }) {
  return (
    <div className="flex h-full flex-col justify-center gap-6 rounded-3xl bg-verde p-6 text-blanco">
      <div className="flex items-center gap-3">
        <ShieldCheck className="size-6 text-oro" />
        <h3 className="font-display text-xl font-bold">El proyecto en números</h3>
      </div>
      <div className={cn('grid grid-cols-2 gap-4', !compacto && 'sm:grid-cols-4')}>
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
  const proyecto = getProyectoActivo()
  const configuradas = proyecto.caracteristicas?.length
    ? proyecto.caracteristicas
    : TARJETAS_POR_DEFECTO

  const emparejarStats = configuradas.length % 2 === 0

  const tarjetas: Tarjeta[] = configuradas.map((item, i) => ({
    icono: ICONOS[item.icono ?? ''] ?? Building2,
    titulo: item.titulo,
    texto: item.texto,
    clase:
      item.destacada || (i === 0 && Boolean(item.imagen))
        ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2'
        : i === configuradas.length - 1 && emparejarStats
          ? 'sm:col-span-2 lg:col-span-2'
          : '',
    imagen: item.imagen,
    imagenAlt: item.imagenAlt,
    marcoGlow: item.marcoGlow,
    destacada: item.destacada || (i === 0 && Boolean(item.imagen)),
  }))

  const stats: StatItem[] = (proyecto.datosDestacados ?? []).map((d) => ({
    valor: d.valor,
    texto: d.etiqueta,
  }))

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
          <p className="mt-4 text-lg text-carbono/70">{proyecto.descripcion}</p>
        </Reveal>

        {/* Stack móvil inmersivo */}
        <Pila
          className="mt-12 sm:hidden"
          items={[
            ...tarjetas.map((tarjeta) => <TarjetaBento key={tarjeta.titulo} tarjeta={tarjeta} />),
            ...(stats.length > 0
              ? [<TarjetaStats key="stats" stats={stats} />]
              : []),
          ]}
        />

        {/* Bento desktop */}
        <div className="mt-12 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-fr">
          {tarjetas.map((tarjeta, i) => (
            <Reveal key={tarjeta.titulo} delay={i * 0.08} className={tarjeta.clase}>
              <TarjetaBento tarjeta={tarjeta} />
            </Reveal>
          ))}

          {stats.length > 0 && (
            <Reveal
              delay={0.4}
              className={emparejarStats ? 'sm:col-span-2 lg:col-span-2' : 'sm:col-span-2 lg:col-span-4'}
            >
              <TarjetaStats stats={stats} compacto={emparejarStats} />
            </Reveal>
          )}
        </div>

        <Reveal delay={0.2}>
          <p className="mt-8 text-center text-sm text-carbono/55">
            {sitio.nombre} · {sitio.direccion}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
