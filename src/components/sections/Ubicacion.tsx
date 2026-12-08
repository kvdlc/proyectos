import {
  Car,
  GraduationCap,
  MapPin,
  Mountain,
  Navigation,
  ShoppingBasket,
  Trees,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { PuntoUbicacion } from '~/config/proyectos'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { sitio } from '~/data/site'
import { MapaGoogle } from '~/components/MapaGoogle'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Pila } from '~/components/ui/Pila'
import { Reveal } from '~/components/ui/reveal'

interface Punto {
  icono: LucideIcon
  titulo: string
  texto: string
  minutos?: string
}

const ICONOS: Record<string, LucideIcon> = {
  mercado: ShoppingBasket,
  escuela: GraduationCap,
  via: Car,
  servicios: Zap,
  parque: Trees,
  vista: Mountain,
}

const PUNTOS_POR_DEFECTO: PuntoUbicacion[] = [
  {
    icono: 'mercado',
    titulo: 'Comercios y servicios',
    texto: 'Mercados, bancos y servicios cerca del proyecto.',
    minutos: 'Minutos',
  },
  {
    icono: 'escuela',
    titulo: 'Colegios y universidades',
    texto: 'Opciones educativas para toda la familia.',
  },
  {
    icono: 'via',
    titulo: 'Vías principales',
    texto: 'Acceso rápido a las avenidas y al resto de la ciudad.',
  },
  {
    icono: 'vista',
    titulo: 'Entorno natural',
    texto: 'Áreas verdes, aire puro y excelentes vistas a la ciudad y las montañas.',
  },
]

function PuntoCard({ punto }: { punto: Punto }) {
  return (
    <div className="h-full rounded-3xl border border-arena/50 bg-arena-tenue p-5 transition-all duration-300 hover:-translate-y-1 hover:border-oro/60 hover:bg-arena-suave">
      <div className="flex items-start justify-between">
        <span className="flex size-11 items-center justify-center rounded-xl bg-oro text-verde">
          <punto.icono className="size-5" />
        </span>
        {punto.minutos ? <Badge variant="oro">{punto.minutos}</Badge> : null}
      </div>
      <h3 className="mt-4 font-display text-base font-bold text-verde">{punto.titulo}</h3>
      <p className="mt-1 text-sm leading-relaxed text-carbono/70">{punto.texto}</p>
    </div>
  )
}

export function Ubicacion() {
  const proyecto = getProyectoActivo()
  const configurados = proyecto.puntos?.length ? proyecto.puntos : PUNTOS_POR_DEFECTO
  const puntos: Punto[] = configurados.map((p) => ({
    icono: ICONOS[p.icono ?? ''] ?? MapPin,
    titulo: p.titulo,
    texto: p.texto,
    minutos: p.minutos,
  }))

  const consulta = encodeURIComponent(sitio.mapaQuery)
  const mapaDirecciones = `https://www.google.com/maps/dir/?api=1&destination=${consulta}`

  return (
    <section id="ubicacion" className="bg-blanco py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <Badge variant="verde" className="mb-4">
            <MapPin className="size-3.5" />
            Ubicación y entorno
          </Badge>
          <h2 className="titulo-seccion texto-balanceado text-verde">
            Todo lo que buscas, cerca de tu nuevo hogar
          </h2>
          <p className="mt-4 text-lg text-carbono/70">
            {sitio.direccion}. Un entorno conectado con los servicios, la educación y las vías
            principales de la ciudad.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <Reveal className="flex h-full flex-col">
            <MapaGoogle
              consulta={sitio.mapaQuery}
              titulo={`Mapa de ${sitio.nombre}`}
              className="min-h-[340px] flex-1 rounded-3xl border border-arena/60 shadow-xl shadow-verde-oscuro/10"
            />
            <Button asChild variant="primario" className="mt-4 w-full sm:w-auto">
              <a href={mapaDirecciones} target="_blank" rel="noopener noreferrer">
                <Navigation className="size-4" />
                Cómo llegar
              </a>
            </Button>
            <p className="mt-2 text-xs text-carbono/50">
              Mapa interactivo · en móvil toca el mapa para activar el arrastre. Requiere conexión a
              internet.
            </p>
          </Reveal>

          {/* Móvil: stack inmersivo */}
          <Pila
            className="sm:hidden"
            items={puntos.map((punto) => <PuntoCard key={punto.titulo} punto={punto} />)}
          />

          {/* Desktop: grilla */}
          <div className="hidden gap-4 sm:grid sm:grid-cols-2">
            {puntos.map((punto, i) => (
              <Reveal key={punto.titulo} delay={i * 0.08}>
                <PuntoCard punto={punto} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
