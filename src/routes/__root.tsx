import type { CSSProperties, ReactNode } from 'react'
import {
  Outlet,
  HeadContent,
  Scripts,
  createRootRoute,
  useRouterState,
} from '@tanstack/react-router'
import stylesCss from '../styles.css?url'
import { assets } from '~/data/assets'
import { sitio } from '~/data/site'
import { getProyectoActivo } from '~/data/proyecto-activo'
import { lotes } from '~/data/lotes'
import { seo } from '~/lib/seo'
import { cargarProyectoRemoto } from '~/lib/cargar-proyecto'
import { tokensMarca } from '~/lib/colores'
import { Navbar } from '~/components/Navbar'
import { FooterContacto } from '~/components/sections/FooterContacto'
import { FloatingWhatsApp } from '~/components/FloatingWhatsApp'
import { VolverArriba } from '~/components/VolverArriba'

function urlAbsoluta(ruta: string): string {
  if (/^https?:\/\//i.test(ruta)) return ruta
  return `${sitio.dominio}${ruta.startsWith('/') ? '' : '/'}${ruta}`
}

const pixelId = import.meta.env.VITE_META_PIXEL_ID as string | undefined

const pixelScript = pixelId
  ? {
      children: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`,
    }
  : null

export const Route = createRootRoute({
  // Carga el proyecto desde Supabase (si está configurado) antes de renderizar.
  beforeLoad: async () => {
    await cargarProyectoRemoto()
  },
  head: () => {
    const proyecto = getProyectoActivo()
    const imagenSeo = urlAbsoluta(proyecto.seo.imagen ?? proyecto.hero)

    const ofertas = lotes
      .filter((lote) => lote.estado === 'Disponible')
      .map((lote) => ({
        '@type': 'Offer',
        name: `Lote ${lote.numero} · Bloque ${lote.bloque}`,
        priceCurrency: 'USD',
        price: String(lote.precioTotal),
        availability: 'https://schema.org/InStock',
        url: `${sitio.dominio}/?lote=${lote.numero}`,
      }))

    const precios = lotes.map((lote) => lote.precioTotal)
    const precioMinimo = precios.length > 0 ? Math.min(...precios) : undefined

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: sitio.nombre,
      description: sitio.descripcion,
      url: sitio.dominio,
      image: [urlAbsoluta(assets.hero[0])],
      ...(precioMinimo != null
        ? {
            priceCurrency: 'USD',
            price: String(precioMinimo),
            numberOfItems: ofertas.length,
            offers: ofertas,
          }
        : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress: sitio.direccion,
        addressCountry: 'EC',
      },
      ...(sitio.geo.lat !== 0 && sitio.geo.lng !== 0
        ? {
            geo: {
              '@type': 'GeoCoordinates',
              latitude: sitio.geo.lat,
              longitude: sitio.geo.lng,
            },
          }
        : {}),
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: `+${sitio.telefonoLlamadas}`,
        contactType: 'sales',
        areaServed: 'EC',
        availableLanguage: ['Spanish'],
      },
      ...(proyecto.faq?.length
        ? {
            subjectOf: {
              '@type': 'FAQPage',
              mainEntity: proyecto.faq.map((p) => ({
                '@type': 'Question',
                name: p.q,
                acceptedAnswer: { '@type': 'Answer', text: p.a },
              })),
            },
          }
        : {}),
    }

    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: proyecto.colores.primario },
        ...seo({
          title: proyecto.seo.titulo || sitio.titulo,
          description: proyecto.seo.descripcion || sitio.descripcion,
          keywords: proyecto.seo.keywords,
          image: imagenSeo,
          siteName: sitio.nombre,
        }),
      ],
      links: [
        { rel: 'stylesheet', href: stylesCss },
        { rel: 'icon', type: 'image/png', href: assets.favicon },
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'preconnect', href: 'https://www.google.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
        // El fondo del hero es estático: se precarga esa imagen, no el slider.
        { rel: 'preload', as: 'image', href: assets.hero[0], fetchPriority: 'high' },
      ],
      scripts: [
        { type: 'application/ld+json', children: JSON.stringify(jsonLd) },
        ...(pixelScript ? [pixelScript] : []),
      ],
    }
  },
  component: RootLayout,
  shellComponent: RootDocument,
})

function RootLayout() {
  return <Outlet />
}

function RootDocument({ children }: { children: ReactNode }) {
  const proyecto = getProyectoActivo()
  const estiloMarca = tokensMarca(proyecto.colores) as CSSProperties
  // Las páginas de conversión no repiten el formulario del footer.
  const ruta = useRouterState({ select: (estado) => estado.location.pathname })
  const sinFooter = ruta === '/f1' || ruta === '/gracias'

  return (
    <html lang="es" style={estiloMarca}>
      <head>
        <HeadContent />
      </head>
      <body>
        <Navbar />
        {children}
        {!sinFooter && <FooterContacto />}
        <FloatingWhatsApp />
        <VolverArriba />
        <Scripts />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}",
          }}
        />
      </body>
    </html>
  )
}
