# Proyectos — Plantilla de landings inmobiliarias

Landing de una página (TanStack Start + React 19 + Vite + Tailwind v4) pensada para servir
**varios proyectos inmobiliarios por dominio**, cada uno con su marca, textos, imágenes y
formulario de leads. El proyecto activo se resuelve por `window.location.hostname` o por la
variable `VITE_PROYECTO`.

Proyecto publicado con esta plantilla: **Montebello Ambato Club House** (`montebello.ec`),
urbanización privada con **37 lotes comerciales** en Ambato, Tungurahua. El conjunto es un solo
bloque con los lotes 1–37: la etiqueta "38" de la esquina del plano es gráfica y se ignora.

- Sin base de datos local: la configuración vive en código.
- Leads: `POST https://blis-corp.com/api/leads`.
- Supabase (`projects`) es **opcional** y solo sobreescribe datos de presentación.
- El módulo de lotes, masterplan, calculadora y recorrido 360° son opcionales: si no hay datos,
  las secciones no se renderizan y la landing sigue completa.

## Idioma (obligatorio)

- Responder **siempre en español latinoamericano neutro**.
- **NUNCA** voseo argentino: "tú tienes/puedes/quieres", no "vos tenés/podés/querés".
- Imperativos neutros: "crea, ingresa, guarda, agrega, prueba, elige", nunca "creá, ingresá, guardá, agregá, probá, elegí".
- Aplica también a textos de UI y documentación.

## Comandos

- `npm install` — instala dependencias (Node >= 20.19).
- `npm run dev` — servidor de desarrollo en el puerto 3000.
- `npm run build` — build de producción (Vite + Nitro) y typecheck (`tsc --noEmit`).
- `npm run start` — sirve el build de `.output` (Nitro).
- `npm run preview` — preview del build.
- `npm run test` — Vitest (`src/**/*.test.ts`).
- `npm run lint` — ESLint.
- `npm run format` — Prettier sobre `src`.

## Mapa del código

| Archivo | Rol |
|---|---|
| `src/config/proyectos.ts` | **Fuente de verdad**: entradas `Proyecto`, resolución por dominio y textos comerciales. |
| `src/data/proyecto-activo.ts` | Singleton del proyecto activo + fusión del proyecto remoto. |
| `src/data/site.ts` | API `sitio` (getters) que consumen los componentes: nombre, teléfono, redes, ubicación. |
| `src/data/assets.ts` | API `assets` (getters): logo, hero, galería, documentos, panoramas. |
| `src/data/lotes.ts` | Catálogo de los 37 lotes de Montebello: área, estado y precio derivado (`area × PRECIO_M2`). |
| `src/data/financiamiento.ts` | Reglas de pago opcionales para el módulo de lotes. |
| `src/components/sections/MasterplanMontebello.tsx` | Masterplan SVG interactivo: polígonos, hover/foco, panel de lote, leyenda y WhatsApp. |
| `src/components/sections/masterplan-montebello/geo.ts` | Polígonos (hotspots) de los 37 lotes en coordenadas de la imagen 1600 × 1108. |
| `src/server/lead.ts` | Server function que envía leads a blis-corp.com. |
| `src/server/proyecto.ts` | Server function que lee el proyecto desde Supabase. |
| `src/lib/supabase.ts` | Cliente PostgREST mínimo (`fetch`, sin SDK). |
| `src/lib/cargar-proyecto.ts` | Carga única del proyecto remoto, llamada desde `beforeLoad`. |
| `src/lib/colores.ts` | Deriva los tokens de tema desde `colores.primario/secundario`. |
| `src/routes/__root.tsx` | `beforeLoad`, SEO/JSON-LD, tokens de marca inline, navbar/footer. |
| `src/routes/index.tsx` | Orden de secciones y render condicional. |

## Cómo agregar un proyecto nuevo

1. **Copia las imágenes** en `public/img/<slug>/`:
   - `logo.png` (cuadrado, idealmente con fondo transparente o blanco).
   - `hero.jpg` (16:9, 1920×1080 recomendado).
   - `favicon.png` (64×64) e `icon-192.png` / `icon-512.png`.
   - `galeria-01.jpg`, `galeria-02.jpg`, … (6 a 10 fotos, 1280 px de ancho).
2. **Agrega una entrada** en `PROYECTOS` dentro de `src/config/proyectos.ts`. Copia la entrada
   de `montebello` y cambia como mínimo:

   ```ts
   montebello: {
     slug: 'montebello',          // = id en Supabase y carpeta de imágenes
     nombre: '…',
     dominio: 'montebello.ec',    // sin protocolo
     titulo: '…',
     descripcion: '…',
     ubicacion: '…',
     telefonoWa: '5939XXXXXXXX',  // solo dígitos, con código de país
     colores: { primario: '#024053', secundario: '#88c226' },
     logo: '/img/montebello/logo.png',
     hero: '/img/montebello/hero.jpg',
     galeria: ['/img/montebello/galeria-01.jpg', '…'],
     seo: { titulo: '…', descripcion: '…', keywords: '…', imagen: '/img/montebello/og.jpg' },
   }
   ```

3. **Ajusta los textos opcionales** que quieras: `heroTitulo`, `heroSubtitulo`, `heroChips`,
   `datosDestacados`, `marquesina`, `caracteristicas`, `puntos`, `faq`, `mensajes`, `asesora`,
   `redes`, `geo`, `mapaQuery`.
4. **Opcional: activa lotes.** Copia el patrón de Montebello: catálogo en `src/data/lotes.ts`,
   geometría en `src/components/sections/masterplan-montebello/geo.ts` y sección en
   `src/components/sections/MasterplanMontebello.tsx`. Al haber lotes, `src/routes/index.tsx`
   muestra el masterplan y la Calculadora, y aparecen los enlaces del menú.
5. **Opcional: agrega documentos/panoramas** en la entrada (`documentos`, `panoramicas`,
   `planoAnteproyecto`). Sin ellos, Anteproyecto/Logros/Recorrido 360° no se muestran.
6. **Actualiza los archivos estáticos de la instancia**: `public/manifest.webmanifest`,
   `public/sitemap.xml`, `public/robots.txt` y `public/sw.js` (nombre, colores, iconos, dominio).
   Son estáticos porque cada dominio se despliega como una instancia.
7. **DNS + despliegue**: crea el registro del dominio hacia el VPS y una app en Coolify apuntando
   a este repo, con `VITE_PROYECTO=<slug>` y el dominio correspondiente.

## Cómo se resuelve el proyecto por dominio

`resolverSlug(hostname)` en `src/config/proyectos.ts`:

1. Normaliza el host: minúsculas, sin `https://`, sin ruta, sin puerto y sin `www.`.
2. Busca una entrada cuyo `dominio` o `web` coincida.
3. Si no hay coincidencia, usa `SLUG_POR_DEFECTO` (`montebello`).

`resolverSlugActivo()` aplica esta prioridad:

1. `VITE_PROYECTO` si existe y corresponde a un proyecto configurado.
2. `window.location.hostname` en el navegador.
3. `SLUG_POR_DEFECTO`.

Detalles importantes:

- En **SSR no existe `window`**. Para que el HTML del servidor coincida con el del cliente,
  **fija `VITE_PROYECTO` en cada despliegue**. Sin esa variable, el servidor renderiza
  `montebello` y el cliente cambia al proyecto del dominio, lo que puede producir un
  desajuste de hidratación.
- `localhost`, `127.0.0.1` y `*.local` usan el proyecto por defecto.
- Ejemplos: `montebello.ec` y `www.montebello.ec` → `montebello`; `otro-dominio.com` → `montebello`.

## Colores y tema

Cada proyecto define `colores.primario` y `colores.secundario`. `src/lib/colores.ts` deriva los
tokens semánticos y `__root.tsx` los inyecta como variables CSS inline en `<html>`, así que
**no hace falta rebuild para cambiar de paleta**. Los nombres de los tokens son heredados de la
plantilla original:

| Token | Valor |
|---|---|
| `--color-verde` | `primario` (fondos oscuros, navbar, footer) |
| `--color-verde-claro` | `primario` aclarado 12% |
| `--color-verde-oscuro` | `primario` oscurecido 62% |
| `--color-oro` | `secundario` (botones, acentos, precios) |
| `--color-oro-claro` | `secundario` aclarado 30% |
| `--color-arena` / `--color-arena-oscura` | neutros claros |
| `--color-carbono` | neutro oscuro para texto |

Los valores por defecto de `src/styles.css` (`@theme`) son solo un fallback; la marca real se
aplica en runtime. Las clases siguen siendo `bg-verde`, `text-oro`, `border-arena`, etc.

**Montebello**: los colores se muestrearon del logo oficial → `#024053` (teal profundo) y
`#88c226` (verde lima). Si el manual de marca indica otro Pantone/HEX, se cambian en
`src/config/proyectos.ts` y se ajusta el logo si corresponde. La aproximación `#1f3a5f` /
`#c9a227` no se usó porque el logo estaba accesible en el VPS.

## Secciones opcionales

| Sección | Se muestra si… |
|---|---|
| Hero, marquesina, características, ubicación, galería, FAQ, CTA, formulario | Siempre (con datos del config). |
| Anteproyecto / Logros / Documentos | `assets.documentos.length > 0` o `planoAnteproyecto` definido. |
| Recorrido 360° | `panoramicas.length > 0`. |
| Masterplan Montebello / Calculadora / enlaces "Lotes" e "Inversión" | `lotes.length > 0`. |

## Masterplan de Montebello (imagen real + hotspots)

El plano **usa la imagen real como fondo**. `public/img/montebello/masterplan.jpg` (1600 × 1108)
se renderiza con `<image href="/img/montebello/masterplan.jpg" width="1600" height="1108">`
dentro de un SVG con `viewBox="0 0 1600 1108"`. Encima van **37 `<polygon>` transparentes**
(hotspots) calcados a cada lote; solo muestran contorno en hover, foco, lote seleccionado o
`?debug=1`. No se dibujan calles, rotondas, ingreso, norte ni escala: ya están en la imagen.

- **Geometría**: `src/components/sections/masterplan-montebello/geo.ts`. Cada vértice está en
  píxeles de la imagen (mismo sistema que el `viewBox`) y se midió sobre la esquina visible del
  lote con la rejilla de 100 px (`masterplan-grid.jpg`), ajustando el trazo al borde coloreado.
  Los setos quedan entre polígono y polígono.
- **Sin lote 38**: el "38" de la esquina es una etiqueta del plano, no un lote. El catálogo, la
  geometría, la leyenda y los textos solo manejan los lotes 1–37.
- **Datos comerciales**: `src/data/lotes.ts`. Cada fila de `DATOS` es
  `[número, área en m², estado]` y el precio se deriva con `precioTotal = area × PRECIO_M2`
  (`PRECIO_M2 = 120`). Hoy hay **37 lotes** y **7 disponibles** (7, 10, 11, 13, 14, 20 y 25).
- **Estados**: `Disponible` usa verde lima `#88c226`; `Vendido`, rojo. El tipo admite
  `Reservado`, pero hoy no se usa en Montebello. El color real lo aporta la imagen; el polígono
  no lo repinta.
- **Interacción**: cada lote es `role="button"`, `tabIndex=0` y tiene `aria-label`; Enter o
  Espacio abren el panel lateral (`Sheet`) con superficie, precio por m², precio calculado y el
  botón de WhatsApp (`getProyectoActivo().telefonoWa`). El lote abierto queda en `?lote=N`, así
  que el enlace se puede compartir.
- **Leyenda y resumen**: el encabezado muestra `37 lotes · desde $120/m²`, `7 disponibles` y la
  leyenda Disponible / Vendido.
- **Calibración**: `?debug=1` dibuja los 37 contornos en cian y su número para comparar contra
  la imagen. El router puede normalizar el parámetro a `?debug=true`; ambos valores activan el
  modo.

### Cómo actualizar un lote

1. Cambia el estado o el área en `DATOS` (`src/data/lotes.ts`). El precio, el resumen y la
   leyenda se recalculan solos.
2. Si cambia la forma, posición o tamaño en el plano, edita su polígono en `FORMAS_LOTES`
   (`masterplan-montebello/geo.ts`), en coordenadas de la imagen (1600 × 1108).
3. Para recalibrar, abre `?debug=1`, compara los contornos con `masterplan-grid.jpg` y ajusta
   los vértices. Los polígonos son hotspots transparentes: nunca repintan la imagen.
4. No repitas cifras en el componente: usa `lotes`, `totalLotes`, `lotesDisponibles`,
   `PRECIO_M2` y `buscarLote`.
5. Revisa `src/data/lotes.test.ts` (espera 37 lotes, 7 disponibles, precios a $120/m², 37
   polígonos dentro de 1600 × 1108 y sin lote 38).

## Supabase (opcional)

Si existen `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, la app lee la tabla `projects` por
`id = slug` usando PostgREST:

```
GET {VITE_SUPABASE_URL}/rest/v1/projects?id=eq.<slug>&select=*&limit=1
Headers: apikey / Authorization: Bearer <anon key>
```

La carga ocurre una sola vez en `beforeLoad` de la ruta raíz (`src/lib/cargar-proyecto.ts`).
Si la fila no existe, la petición falla o `is_active = false`, se usa el config local sin romper
la página.

Campos que se mapean:

| Columna | Campo del proyecto |
|---|---|
| `id` | `slug` |
| `name` | `nombre` |
| `status` | `estatus` |
| `website` | `web` |
| `location` | `ubicacion` |
| `description` | `descripcion` y `seo.descripcion` |
| `cover_image` | `hero` |
| `gallery_images[]` | `galeria` |
| `logo_url` | `logo` |
| `primary_color` | `colores.primario` |
| `secondary_color` | `colores.secundario` |

Lo que **no** viene de Supabase y se mantiene en el config local: `telefonoWa`, `telefonoMostrar`,
`asesora`, `redes`, `mensajes`, textos del hero, FAQ, características y el título SEO. La tabla
solo tiene los campos de presentación listados arriba.

Requisitos:

- La tabla debe permitir `SELECT` con la anon key (política RLS).
- Las variables deben estar disponibles **en el servidor** (runtime de Coolify) y, para el
  cliente, en el build (`VITE_*`). Si defines `VITE_SUPABASE_URL` en Coolify como variable de
  build, queda en el bundle; el server function también la lee de `process.env`.
- Para desactivar el modo remoto, elimina las variables. La landing sigue con el config local.

## Endpoint de leads

`src/server/lead.ts` es una **server function** que hace:

```
POST https://blis-corp.com/api/leads
Content-Type: application/json

{
  "nombre": "…",
  "telefono": "…",
  "email": "…",
  "presupuesto": "…",
  "proyecto": "montebello",
  "mensaje": "…"
}
```

- La URL se puede sobreescribir con `LEADS_API_URL` (útil para pruebas o staging).
- Se ejecuta del lado servidor para evitar CORS y no exponer la URL en el bundle.
- Valida nombre (2–120), teléfono (`[0-9+() -]{7,20}`), email, slug del proyecto, presupuesto
  (≤120) y mensaje (≤1000).
- Respuesta esperada: HTTP 200. Cualquier `!response.ok`, timeout (12 s) o error de red devuelve
  `{ ok: false, fallback: 'whatsapp' }` y el formulario muestra el botón **Continuar por WhatsApp**
  con los datos ya cargados.
- El proyecto se envía como slug (`sitio.slug`), no como nombre comercial.

El formulario (`src/components/LeadForm.tsx`) pide nombre, teléfono, email, presupuesto y mensaje.
No hay checkbox de consentimiento todavía: agregarlo antes de publicar si se requiere cumplir
con protección de datos.

## Variables de entorno

Ver `.env.example`.

| Variable | Dónde | Uso |
|---|---|---|
| `VITE_PROYECTO` | build | Slug activo. Recomendado fijarlo por despliegue. |
| `VITE_SUPABASE_URL` | build/runtime | URL del Supabase self-hosted. |
| `VITE_SUPABASE_ANON_KEY` | build/runtime | Anon key con permiso de lectura a `projects`. |
| `LEADS_API_URL` | runtime | Endpoint de leads (por defecto `https://blis-corp.com/api/leads`). |
| `VITE_META_PIXEL_ID` | build | Píxel de Meta opcional. |

## Imágenes de Montebello

Se copiaron del sitio anterior en el VPS:

`/mnt/sb2/apps/sites/montebello.ec/wp-content/uploads/`

- Logo: `2025/03/Logo-Montebello.png` → `public/img/montebello/logo.png`.
- Hero: `2026/03/LOTES_5-Photo-2880x1800.jpg` → render aéreo recortado a 1920×1080.
- Galería: ingreso/apertura de vías, topografía, nivelación, disponibilidad de lotes y plano
  (`2025/03/*.png`), optimizados a JPG 1280 px.
- Open Graph: `og.jpg` (1200×630) derivado del hero.
- Favicon e iconos PWA: derivados del logo.

Las fotos de avance conservan los rótulos gráficos originales de Montebello; si se consiguen
originales sin rótulos, reemplazarlas manteniendo los mismos nombres de archivo.

El mapa usa coordenadas (`-1.281375,-78.645316`) y no el texto "Ismael Pérez Pasmiño", porque
Google Maps resolvía ese nombre a una calle homónima en Machala.

## Verificación

```bash
npm install
npm run build   # Vite + Nitro + tsc --noEmit
npm run test    # 11 tests: 5 de proyectos + 6 de lotes/masterplan
npm run lint
```

Comprobado en local:

- `npm run build` termina sin errores.
- `npm run preview` responde 200 y renderiza el HTML con los textos de Montebello, sin rastros
  de Almería.
- Formulario probado contra un mock local: payload exacto y pantalla de éxito.
- Fallback probado con HTTP 500: muestra el error y el enlace de WhatsApp con nombre, proyecto
  y teléfono.
- Override de Supabase probado con un mock de PostgREST: cambia nombre, descripción, hero y
  colores en el HTML del servidor.
- Masterplan probado en navegador: la imagen real es el fondo, 37 hotspots transparentes,
  clic y Enter abren el panel, el enlace de WhatsApp usa `593939011068`, `?lote=20` abre el
  lote 20 y `?debug=1` dibuja los 37 contornos; sin errores de consola ni de hidratación.

## Pendientes para publicar Montebello

1. **Confirmar el WhatsApp comercial.** Se usa `593939011068` (el `wa.me` del sitio anterior);
   el teléfono público mostrado es `099 5075 828` y el de llamadas `593939094385`. Validar cuál
   debe recibir los leads y ajustar `telefonoWa`, `telefonoMostrar` y `telefonoLlamadas`.
2. **Fila en Supabase** `projects` con `id = 'montebello'`, imágenes en Storage, colores
   `#024053` / `#88c226`, `is_active = true` y política RLS de lectura. Definir
   `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` en Coolify.
3. **DNS y Coolify**: apuntar `montebello.ec` y `www` al VPS, crear la app, fijar
   `VITE_PROYECTO=montebello`, construir la imagen y emitir SSL.
4. **Probar el endpoint real** `https://blis-corp.com/api/leads` con un lead de prueba controlado
   y confirmar que llega al CRM/WhatsApp del equipo.
5. **Unificar el copy comercial con el plano real**: el masterplan ya muestra 37 lotes y
   `$120/m²`, pero `src/config/proyectos.ts` (hero, marquesina, SEO y FAQ) todavía habla de
   "40 lotes", "desde 200 m²" y "desde $45.000". Confirmar con el cliente y actualizar el config
   cuando estén aprobados los textos. Agregar aviso de privacidad y consentimiento en el
   formulario.
6. **Derechos de imágenes**: las fotos provienen del sitio anterior; confirmar autorización de uso.
7. **Actualizar** `manifest.webmanifest`, `sitemap.xml`, `robots.txt` y `sw.js` si cambia el
   dominio o la marca.
8. **Opcional**: píxel de Meta (`VITE_META_PIXEL_ID`), analítica y eventos de conversión.

## Estado del repo

- No se desplegó ni se hizo `git push`.
- La rama local es `master`; no se creó commit.
