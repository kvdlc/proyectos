import type { ReactNode } from 'react'
import { Outlet, HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import stylesCss from '../styles.css?url'
import { assets } from '~/data/assets'
import { sitio } from '~/data/site'
import { lotes, precioMinimo } from '~/data/lotes'
import { seo } from '~/lib/seo'
import { Navbar } from '~/components/Navbar'
import { FooterContacto } from '~/components/sections/FooterContacto'
import { FloatingWhatsApp } from '~/components/FloatingWhatsApp'
import { VolverArriba } from '~/components/VolverArriba'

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

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateListing',
  name: sitio.nombre,
  description: sitio.descripcion,
  url: sitio.dominio,
  image: assets.hero.map((src) => `https://almeria.ec${src}`),
  priceCurrency: 'USD',
  price: String(precioMinimo),
  numberOfItems: ofertas.length,
  offers: ofertas,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Saquisilí',
    addressRegion: 'Cotopaxi',
    addressCountry: 'EC',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: sitio.geo.lat,
    longitude: sitio.geo.lng,
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+593962942309',
    contactType: 'sales',
    contactOption: 'TollFree',
    areaServed: 'EC',
    availableLanguage: ['Spanish'],
  },
  subjectOf: {
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '¿Cómo reservo un lote?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Contacta a la asesora comercial Salomé Arcos por WhatsApp, elige tu lote y se bloquea su disponibilidad.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Cuáles son las formas de pago?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Pago de contado con 3% de descuento, o el esquema de 50% de entrada más cuotas mensuales fijas hasta la entrega de escrituras.',
        },
      },
    ],
  },
}

const pixelId = import.meta.env.VITE_META_PIXEL_ID as string | undefined

const pixelScript = pixelId
  ? {
      children: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`,
    }
  : null

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      {
        name: 'theme-color',
        content: '#06260f',
      },
      ...seo({
        title: sitio.titulo,
        description: sitio.descripcion,
        keywords:
          'lotes saquisilí, lotes cotopaxi, terreno saquisilí, almería residencial, inversión inmobiliaria cotopaxi, lotes con escritura, proyecto de lotes saquisilí',
        image: `https://almeria.ec${assets.hero[0]}`,
      }),
    ],
    links: [
      { rel: 'stylesheet', href: stylesCss },
      { rel: 'icon', type: 'image/png', href: assets.favicon },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'canonical', href: sitio.dominio },
      { rel: 'preconnect', href: 'https://www.google.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'preload', as: 'image', href: assets.hero[0] },
    ],
    scripts: [
      { type: 'application/ld+json', children: JSON.stringify(jsonLd) },
      ...(pixelScript ? [pixelScript] : []),
    ],
  }),
  component: RootLayout,
  shellComponent: RootDocument,
})

function RootLayout() {
  return <Outlet />
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        <Navbar />
        {children}
        <FooterContacto />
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
