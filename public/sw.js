const VERSION = 'v2'
const NUCLEO = `almeria-${VERSION}`
const RUNTIME = `almeria-runtime-${VERSION}`

const PRECACHE = ['/', '/manifest.webmanifest', '/logos/icon-192.png', '/logos/icon-512.png', '/logos/faviconalmeria.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(NUCLEO).then((c) => c.addAll(PRECACHE).catch(() => {})),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const claves = await caches.keys()
      await Promise.all(
        claves
          .filter((k) => k.startsWith('almeria-') && k !== NUCLEO && k !== RUNTIME)
          .map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== location.origin) return

  // Navegación: red primero, fallback a la copia precacheada/última vista.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone()
          caches.open(NUCLEO).then((c) => c.put('/__navegacion__', copia))
          return res
        })
        .catch(() =>
          caches.match('/__navegacion__').then((c) => c || caches.match('/')),
        ),
    )
    return
  }

  // Assets estáticos: cache-first + caché en runtime.
  event.respondWith(
    caches.match(req).then((enCache) => {
      const deRed = fetch(req).then((res) => {
        if (res && res.ok) {
          const copia = res.clone()
          caches.open(RUNTIME).then((c) => c.put(req, copia))
        }
        return res
      })
      return enCache || deRed
    }),
  )
})
