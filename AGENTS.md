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
| `src/data/financiamiento.ts` | Reglas de pago: entrada del 50%, cuotas hasta octubre 2027 y remanente a la firma. |
| `src/components/sections/MasterplanMontebello.tsx` | Masterplan SVG interactivo: polígonos, hover/foco, panel de lote, leyenda y WhatsApp. |
| `src/components/sections/masterplan-montebello/geo.ts` | Polígonos de los 37 lotes en coordenadas de `masterplan-final.jpg` (1600 × 879). |
| `src/components/sections/Faq.tsx` | Acordeón de preguntas frecuentes en dos columnas (Radix). |
| `src/components/LeadForm.tsx` | Formulario de leads: tarjeta, iconos, consentimiento y fallback a WhatsApp. |
| `src/routes/politica-de-privacidad.tsx` | Política de tratamiento de datos personales (LOPDP). |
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

## Hero de Montebello (fondo estático + slider 4:3)

- **Fondo estático:** una sola imagen `public/img/montebello/hero-estatico.jpg` (1920×1080,
  derivada del render del cliente). `hero` en `src/config/proyectos.ts` apunta ahí y `__root.tsx`
  la precarga. **No** hay slider ni rotación de fondo.
- **Slider de fotos dentro del hero:** las 7 fotos `proyecto/01.jpg … 07.jpg` (`heroSlides`) van
  en una tarjeta **4:3** (`aspect-[4/3]`, `object-cover`): a la derecha en desktop
  (≈520 px de ancho, dentro del rango 480–560) y a todo el ancho en móvil. Autoplay cada
  **2 s** con crossfade de 0,9 s; se pausa con hover o foco y con `prefers-reduced-motion` no
  rota (el cambio manual es instantáneo). Dots pequeños y contador `NN/07` dentro de la tarjeta.
- **Título sin recorte:** el `h1` usa `clamp()` con unidades del contenedor (`cqw`), no del
  viewport, para que "MONTEBELLO" quepa completo a 1440, 1024 y 390 px. Si se cambia el ancho de
  la columna, revisar `text-[clamp(2.6rem,13cqw,5.4rem)]` y el `tracking`.
- **Logo del cliente:** `logos/logo-hero.png` va en el panel azul del hero (chip circular de
  92 px, recortado con `scale-[1.35]`) junto a "Diseñado para construir tu futuro". Se edita con
  `logoHero`, `heroPanelTitulo` y `heroPanelTexto` en el config.

## Masterplan de Montebello (referencia del cliente + capa SVG)

El fondo es **`public/img/montebello/masterplan-final.jpg`** (1600 × 879): la **referencia exacta
del cliente**, copiada con `sharp` a calidad 85. Es un render aéreo con los **números, los m² y los
estados ya impresos**, así que el SVG no vuelve a dibujar nada encima. El único retoque es el
borrado del rótulo **"38"** de la esquina inferior derecha (era una etiqueta gráfica, no un lote):
se clonó un parche de rojo limpio del mismo lote 37 con una máscara alfa que respeta el seto.
Verificado a 8× y con diff de píxeles: no queda rastro.

El SVG usa `viewBox="0 0 1600 879"` y
`<image href="/img/montebello/masterplan-final.jpg" width="1600" height="879">`.

- **Polígonos transparentes**: 37 `<polygon>` con `fill="transparent"`. Solo dibujan contorno al
  hover y al foco (blanco), al seleccionar (oro `#f5c542`) y en `?debug=1` (cian + vértices
  magenta). Así se ve la imagen tal cual: colores, números, m² y el arbusto entre lotes.
- **Números y m²**: vienen impresos en la imagen; el SVG no contiene ningún `<text>`.
- **Geometría**: `src/components/sections/masterplan-montebello/geo.ts`. Son **37 polígonos de
  4–10 vértices** (bordes rectos, sin formas irregulares) en píxeles de la imagen. Se obtuvieron
  segmentando por color el plano final: máscara HSV de rojo (vendido) y verde (disponible),
  componentes conexos de 4 vecinos, relleno de los huecos que dejan los rótulos, contorno de
  píxel, suavizado, ajuste de rectas por mínimos cuadrados y esquinas por intersección de rectas.
  Los lotes **29, 35, 36 y 37** conservan su polígono con la muesca real de la bahía
  (calle/piscina); el resto usa el casco convexo del contorno, que elimina las muescas que dejan
  los números pequeños del plano.
- **Precisión y separación**: el contorno cae en el borde del relleno, no en el centro del seto,
  así que el arbusto queda visible entre lotes (6–14 px; en la curva de la rotonda, 6/7, se
  ensancha a ~20 px). `src/data/lotes.test.ts` valida 37 polígonos, 4–10 vértices, aristas rectas
  (sin vértices colineales ni lados < 4 px), sin solapes, separación 2–26 px entre vecinos, los 7
  verdes (7, 10, 11, 13, 14, 20 y 25) y que ningún centro caiga en otro lote.
- **Verificación**: 37/37 clics en el centro de cada polígono abren la ficha con su número
  correcto; `?lote=N` y `?debug=1` siguen funcionando. Capturas: `preview-final-seccion.jpg`,
  `preview-final-comparacion.jpg` (referencia | resultado) y `preview-final-38.jpg` (detalle del
  borrado).
- **Sin lote 38**: el "38" era una etiqueta gráfica, no un lote. El catálogo, la geometría, la
  leyenda y los textos solo manejan los lotes 1–37.
- **Datos comerciales**: `src/data/lotes.ts`. Cada fila de `DATOS` es
  `[número, área en m², estado]` y el precio se deriva con `precioTotal = area × PRECIO_M2`
  (`PRECIO_M2 = 120`). Hoy hay **37 lotes** y **7 disponibles** (7, 10, 11, 13, 14, 20 y 25).
- **Interacción**: cada lote es `role="button"`, `tabIndex=0` y tiene `aria-label`; Enter o
  Espacio abren el panel lateral (`Sheet`) con superficie, precio por m², precio calculado y el
  botón de WhatsApp (`getProyectoActivo().telefonoWa`). El lote abierto queda en `?lote=N`, así
  que el enlace se puede compartir. La capa SVG no depende del markup del panel: solo usa
  `lotes`, `geometriaLote` y los callbacks.
- **Leyenda y resumen**: el encabezado muestra `37 lotes · desde $120/m²`, `7 disponibles` y la
  leyenda Disponible / Vendido con los colores del plano (`#e0231b` y `#8aa53c`).
- **Imágenes anteriores**: `masterplan.jpg`, `masterplan-grid.jpg` y `plano-limpio.jpg` quedan
  solo como referencia histórica. **No** se usan en el render y sus coordenadas no sirven para la
  imagen nueva.

### Cómo recalibrar los polígonos (sharp + segmentación por color)

1. Si cambia la referencia, reemplaza `masterplan-final.jpg` y borra cualquier rótulo suelto con
   un parche del mismo material (rojo o verde) enmascarado al relleno del lote, para no tocar el
   seto. Comprueba con un zoom 8× y con la diferencia de píxeles.
2. Clasifica cada píxel en HSV: rojo `H < 22° | H > 338°`, `S > 0.55`, `V > 0.33`; verde
   `H 60–95°`, `S > 0.50`, `V 0.48–0.78`. Etiqueta componentes conexos de 4 vecinos y quédate con
   los de más de 3.000 px: salen **30 rojos + 7 verdes = 37**.
3. Rellena los huecos que dejan los números y los m², extrae el contorno de píxel, suavízalo,
   aplica RDP (ε ≈ 4 px), ajusta cada lado por mínimos cuadrados e interseca las rectas para
   obtener esquinas. En los lotes de la bahía (29, 35, 36, 37) conserva el polígono ajustado; en
   el resto usa el casco convexo.
4. Vuelca los polígonos a `FORMAS_LOTES` en `geo.ts` (formato `p(x, y)`, coordenadas de la imagen
   de 1600 × 879) y corre `node scripts/preview-masterplan.mjs`, que escribe
   `preview-plano-poligonos.jpg` con el contorno y el número de cada lote.
5. Valida con `npx vitest run src/data/lotes.test.ts`, abre `?debug=1` y confirma que los 37 lotes
   siguen abriendo su ficha.

**Notas:**

- `scripts/recalibrar-lotes.mjs` corresponde al plano viejo `plano-limpio.jpg` (1600 × 1065); no
  aplica a la imagen final.
- Los números pequeños en rojo oscuro del plano (1, 9, 10, 11…) están impresos sobre el relleno y
  no son lotes: solo generan huecos que el relleno de contorno elimina.
- Si un polígono queda con una muesca de 5–10 px, casi siempre es un rótulo pegado al borde;
  súbelo al casco convexo o sube el ε del RDP.

### Cómo actualizar un lote

1. Cambia el estado o el área en `DATOS` (`src/data/lotes.ts`). El precio, el resumen y la
   leyenda se recalculan solos.
2. Si cambia la forma, posición o tamaño en el plano, edita su polígono en `FORMAS_LOTES`
   (`masterplan-montebello/geo.ts`), en coordenadas de la imagen (1600 × 879).
3. Para recalibrar, sigue los pasos de arriba y valida con `?debug=1`.
4. No repitas cifras en el componente: usa `lotes`, `totalLotes`, `lotesDisponibles`,
   `PRECIO_M2` y `buscarLote`.
5. Revisa `src/data/lotes.test.ts` (espera 37 lotes, 7 disponibles, precios a $120/m², 37
   polígonos dentro de 1600 × 879 y sin lote 38).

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
- El teléfono se normaliza a **E.164 con código de Ecuador**: `09XXXXXXXX` → `593XXXXXXXX`
  (`normalizarTelefonoEc` en `src/server/lead.ts`). Sin esto Blis Corp interpreta los números
  locales como Perú (+51) y el lead queda con un país equivocado.

El formulario (`src/components/LeadForm.tsx`) es una tarjeta blanca con sombra, labels con icono,
foco en verde, botón grande y estados de éxito/error. Pide nombre, teléfono, correo, presupuesto y
mensaje. El checkbox de consentimiento es obligatorio y enlaza a
`/politica-de-privacidad`; solo bloquea el envío, **no** viaja a la API (ver pendientes).

### Turnstile: llamada server-to-server con secreto

Blis Corp protege `POST /api/leads` con Cloudflare Turnstile (config en base,
`site_config.security_config.bot_protection`). Ese CAPTCHA no se puede resolver desde una server
function, así que la API acepta un **bypass para backends propios**:

- `src/server/lead.ts` lee `LEADS_INTERNAL_TOKEN` del entorno y, si existe, envía el header
  **`x-internal-token`**.
- Blis Corp compara ese header con su propio `LEADS_INTERNAL_TOKEN`; si coincide, omite Turnstile
  y guarda el lead. Si no coincide (o la variable no está definida), Turnstile sigue siendo
  obligatorio y la API responde **400** `Verificación de seguridad fallida`.
- El navegador nunca envía ese header: el formulario público de Blis Corp sigue protegido.
- El token debe tener **mínimo 32 caracteres** y ser **idéntico** en ambos servicios.
- Si falta la variable, la app no rompe: registra un `warn` y envía el lead sin header (con
  Turnstile activo eso termina en 400 y el usuario ve el fallback de WhatsApp).

**Rotación:** `openssl rand -hex 32` → actualizar `LEADS_INTERNAL_TOKEN` en Coolify de blis-corp y
redeployar → actualizar el mismo valor aquí y redeployar → probar el endpoint. El token viejo deja
de servir cuando blis-corp arranca con el nuevo. Nunca commitear el valor; en local va en `.env`
(ignorado por git).

## Variables de entorno

Ver `.env.example`.

| Variable | Dónde | Uso |
|---|---|---|
| `VITE_PROYECTO` | build | Slug activo. Recomendado fijarlo por despliegue. |
| `VITE_SUPABASE_URL` | build/runtime | URL del Supabase self-hosted. |
| `VITE_SUPABASE_ANON_KEY` | build/runtime | Anon key con permiso de lectura a `projects`. |
| `LEADS_API_URL` | runtime | Endpoint de leads (por defecto `https://blis-corp.com/api/leads`). |
| `LEADS_INTERNAL_TOKEN` | runtime | Secreto compartido con blis-corp (header `x-internal-token`). Mínimo 32 caracteres; mismo valor que en blis-corp. |
| `VITE_META_PIXEL_ID` | build | Píxel de Meta opcional. |

## Imágenes de Montebello

Se copiaron del sitio anterior en el VPS:

`/mnt/sb2/apps/sites/montebello.ec/wp-content/uploads/`

- Logo: `2025/03/Logo-Montebello.png` → `public/img/montebello/logo.png`.
- Hero estático: `2026/03/LOTES_5-Photo-2880x1800.jpg` → render aéreo recortado a 1920×1080
  (`hero-estatico.jpg`).
- Logo circular del hero: `logos/logo-hero.png` (600×600, recortado en círculo en el panel azul).
- Fotos del slider del hero: `proyecto/01.jpg … 07.jpg` (1920×1436, ya no son fondo).
- Galería: ingreso/apertura de vías, topografía, nivelación, disponibilidad de lotes y plano
  (`2025/03/*.png`), optimizados a JPG 1280 px.
- Open Graph: `og.jpg` (1200×630) derivado del hero.
- Favicon e iconos PWA: derivados del logo.

Las fotos de avance conservan los rótulos gráficos originales de Montebello; si se consiguen
originales sin rótulos, reemplazarlas manteniendo los mismos nombres de archivo.

El mapa usa coordenadas (`-1.281375,-78.645316`) y no el texto "Ismael Pérez Pasmiño", porque
Google Maps resolvía ese nombre a una calle homónima en Machala.

## Carruseles de obras y clientes (Montebello)

La landing tiene dos carruseles:

- **Obras** (`src/components/sections/Obras.tsx`, después de la galería): 7 fotos de avance con
  título visible, flechas, dots, contador `1/7`, teclado, swipe y autoplay opcional **apagado por
  defecto**.
- **Clientes** (`src/components/sections/Clientes.tsx`, antes de "Desarrolladores"): 9 fotos con
  leyenda corta y las mismas interacciones, sin autoplay.

Ambos usan el componente compartido `src/components/ui/carrusel-fotos.tsx`. La sección completa se
oculta si su array queda vacío.

**Dónde se edita:** en `src/config/proyectos.ts`, entrada `montebello`:

```ts
obras: [
  { src: `${IMG}/obras/01.jpg`, titulo: 'Llegada de maquinaria' },
  // …
],
clientes: [
  { src: `${IMG}/clientes/01.jpg`, titulo: 'Firmando su contrato' },
  // …
],
```

- **Agregar una foto:** cópiala en `public/img/montebello/obras/` (o `clientes/`) y agrega
  `{ src: `${IMG}/obras/08.jpg`, titulo: 'Título visible' }` en la posición deseada. El orden del
  array es el orden del slider; contador y dots se recalculan solos.
- **Quitar una foto:** elimina su entrada del array (el archivo puede quedarse en `public/`).
- **Cambiar título o leyenda:** edita `titulo`; se usa en el overlay y como `alt`. Si el título no
  describe la imagen, agrega `alt: '…'`.
- **Mantén los tests:** `src/config/proyectos.test.ts` verifica 7 obras, 9 clientes, el orden de
  los títulos y que cada archivo exista. Al agregar o quitar fotos, actualiza los conteos
  esperados en ese test.

## Copy comercial y conversión (Montebello)

Datos cerrados en `src/config/proyectos.ts` (hero, marquesina, SEO, características, FAQ y puntos
de ubicación):

- **37 lotes** desde **300 m²**, a **$120/m²**, desde **$36.000**.
- **Entrega: noviembre de 2027** (antes decía enero de 2027). También en el badge del hero, la
  barra de datos y el SEO.
- **Financiamiento:** **entrada del 50%** y saldo en **cuotas flexibles según tu capacidad de
  pago, hasta octubre de 2027**; el remanente se cancela a la firma de la escritura definitiva.
  Crédito directo, sin intereses. **No usar "precio de entrada":** "entrada" es el pago inicial.
- **Beneficios:** excelentes vistas, entorno natural, aire puro y vista a la ciudad y a las
  montañas. **No** mencionar canchas deportivas, parques ni áreas deportivas.
- `src/data/financiamiento.ts` expone `ENTRADA_PORCENTAJE`, `FECHA_LIMITE_CUOTAS`
  (`octubre de 2027`), `FECHA_ENTREGA_PROYECTO` (`noviembre de 2027`) y
  `FECHA_ENTREGA_ESCRITURAS`. La calculadora, la ficha HTML y el anteproyecto usan esas
  constantes: no repitas las fechas a mano.

### FAQ

`src/components/sections/Faq.tsx` es un acordeón Radix de **10 preguntas** en **dos columnas
independientes** (1 columna en móvil), con tarjetas de borde suave, numeración, icono `+`/`−`
animado y apertura animada (`.ps-collapsible`). Al abrir una tarjeta solo se desplaza su columna.
Las preguntas salen de `proyecto.faq`: edita el config, no el componente.

`src/config/proyectos.test.ts` falla si reaparecen "40 lotes", "200 m²", "$45.000", "enero 2027",
"canchas", "parques", "áreas deportivas", "precio de entrada", o si faltan 37 lotes, 300 m²,
$120/m², $36.000, noviembre 2027, octubre 2027 y las empresas.

### Formulario y privacidad

`src/components/LeadForm.tsx` es una tarjeta blanca con sombra, labels con icono, foco en verde,
botón grande y estados de éxito/error. El checkbox de consentimiento es obligatorio y enlaza a
`/politica-de-privacidad` (`src/routes/politica-de-privacidad.tsx`, contenido LOPDP). El footer
también enlaza la política. El navbar de esa ruta cambia a fondo blanco para mantener contraste.

### Empresas desarrolladoras

La franja **"Desarrollado por"** de `src/components/sections/Desarrolladores.tsx` usa
`proyecto.empresas`. Los nombres se tomaron de la sección "Empresas Desarrolladoras" del sitio
anterior (`/tmp/old.html`):

- **Blis Corp** — desarrollo y estructuración inmobiliaria (el sitio anterior dice
  "Blis Corp SAC").
- **Altic Proyectos Inmobiliarios** — proyectos inmobiliarios; aparece junto a Franklin Licta y
  Jorge Ramos.

Desde 2026-12-09 hay logos oficiales **verticales en blanco puro** (Blis Corp y Altic); la franja
los muestra grandes sobre el fondo oscuro con el rol debajo. Si faltara `empresa.logo`, cada
tarjeta cae al monograma con iniciales.

## Verificación

```bash
npm install
npm run build   # Vite + Nitro + tsc --noEmit
npm run test    # Vitest: copy/FAQ, carruseles, lotes/masterplan, planos y cronología
npm run lint
```

Comprobado en local:

- `npm run build` termina sin errores.
- `npm run preview` responde 200 y renderiza el HTML con los textos de Montebello, sin rastros
  de Almería.
- Formulario probado contra un mock local: payload exacto y pantalla de éxito.
- Formulario rediseñado comprobado en navegador: consentimiento obligatorio, foco visible, error
  elegante y fallback de WhatsApp cuando la API responde con error.
- FAQ comprobado en navegador: 2 columnas a 1440 px, 1 columna a 390 px, apertura animada y sin
  estiramiento de la tarjeta vecina.
- `/politica-de-privacidad` responde 200, está enlazada desde el checkbox y el footer, y el navbar
  cambia a fondo claro en esa ruta.
- Capturas de la verificación: `preview-faq.jpg` y `preview-formulario.jpg`.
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
4. **Probar el endpoint real** `https://blis-corp.com/api/leads` con un lead de prueba controlado.
   El **400** por Turnstile ya está resuelto en código con `LEADS_INTERNAL_TOKEN` (ver
   "Turnstile: llamada server-to-server con secreto"); falta configurar el mismo secreto en
   Coolify (blis-corp y Montebello) y redeployar ambos. Después, enviar un lead "Prueba
   Montebello" y confirmar HTTP 200 y la fila en `/superadmin/leads`.
5. **Empresas desarrolladoras:** confirmar la razón social en Ecuador de "Blis Corp" (el sitio
   anterior dice "Blis Corp SAC") y el rol formal de Altic Proyectos Inmobiliarios. Los logos
   oficiales ya están integrados (verticales en blanco puro, ver la sección de 2026-12-09).
6. **Derechos de imágenes**: las fotos provienen del sitio anterior; confirmar autorización de uso.
7. **Actualizar** `manifest.webmanifest`, `sitemap.xml`, `robots.txt` y `sw.js` si cambia el
   dominio o la marca.
8. **Opcional**: píxel de Meta (`VITE_META_PIXEL_ID`), analítica y eventos de conversión.
9. **Registrar el consentimiento en el CRM:** el checkbox bloquea el envío, pero `LeadData` no
   incluye un campo de consentimiento ni la API lo persiste. Agregar `consentimiento: true` y su
   fecha al payload (y al CRM) cuando se defina el requisito legal.

## Estado del repo

- No se desplegó ni se hizo `git push`.
- La rama local es `master`; no se creó commit.

## Visor 360, mapa y panel del lote (2026-12-08)

Trabajo de usabilidad y marca sobre Montebello. No se hizo push ni deploy.

### Visor 360 (`PanoViewer.tsx` / `Recorrido360.tsx`)

- **Sin autorrotación:** se eliminó `AutorotatePlugin` del visor y del `package.json`
  (`@photo-sphere-viewer/autorotate-plugin`). También se fijó `mousemove: false` para que la
  panorámica solo se mueva al arrastrar o con los controles; `touchmoveTwoFingers` sigue activo.
- **Badge neón:** arriba a la izquierda del visor se muestra `360° · arrastra para explorar`
  (clase `.badge-360` en `src/styles.css`) con borde y glow lima, pulso suave de 3.4 s y
  `role="note"`. Respeta `prefers-reduced-motion`.
- **Respaldo intacto:** si `getContext('webgl')` falla, se muestra la imagen panorámica con el
  aviso "Vista panorámica (tu navegador no soporta 360 interactivo)"; el badge se mantiene.

### Mapa de Google (`src/components/MapaGoogle.tsx`)

Componente compartido por la sección **Ubicación** y el mapa del footer.

- **Zoom en desktop:** botones `+` / `−` superpuestos arriba a la derecha (visibles desde `sm`),
  con `aria-label`, `disabled` en los límites (4–19) y `role="status"` que anuncia el nivel.
  Cambian el parámetro `z` del iframe (el embed se recarga).
- **Móvil sin secuestro del scroll:** el iframe arranca con `pointer-events: none` y un overlay
  "Toca para mover el mapa"; al tocarlo se habilita el arrastre y aparece "Bloquear mapa" para
  devolver el scroll. La URL usa `gestureHandling=cooperative`.
- **Cómo llegar** se mantiene como botón `maps/dir/?api=1&destination=...`.

### Panel del lote (`MasterplanMontebello.tsx`)

- Portada con foto del hero, degradado, número grande (`text-6xl`), superficie/bloque y badge de
  estado.
- Precio destacado en tarjeta verde con `formatoMoneda`, detalle `m² × $120/m²`.
- Tarjetas `DatoLote`: superficie, precio por m², bloque y estado; aviso "Listo para separar" o
  "Lote no disponible".
- CTA de WhatsApp con icono, hover con elevación y escala del icono.
- Apertura `ps-panel` slide/fade de 0.45 s y overlay `bg-verde-oscuro/55 backdrop-blur-md`
  (`overlayClassName` nuevo en `SheetContent`).
- Accesibilidad: `SheetTitle`/`SheetDescription` de Radix, cierre con X/Escape, foco atrapado y
  `?lote=N` sigue abriendo/cerrando el lote (`useLoteSeleccionado`).

### Logos (`public/img/montebello/logos/`)

Descargados desde el enlace compartido `https://blis-corp.com/c/6iWboKq` (API
`/api/cloud/public/.../files/<id>/stream`):

| Archivo | Uso |
|---|---|
| `logo-principal.png` | Fondos claros: navbar con scroll. |
| `logo-principal-fondo-oscuro.png` | Fondos oscuros: navbar sobre hero/menú y footer. |
| `logo-contenedor.png` | Base del favicon e iconos PWA. |
| `logo-verde.png`, `logo-azul.png`, `logo-negro.png`, `logo-alternativo.png` | Variantes de marca disponibles. |

- `Proyecto` admite `logoClaro` y `logoPrincipal`; `assets.logos.blanco/verde` los usan y caen a
  `logo` si faltan.
- Navbar: logo claro sobre el hero y menú móvil; principal al hacer scroll (fondo blanco).
- Footer: logo claro.
- `favicon.png` (64), `icon-192.png` e `icon-512.png` se regeneraron desde `logo-contenedor.png`
  con `sharp` (fondo `#024053` en los PWA). Las rutas no cambiaron, así que `manifest` y `sw.js`
  siguen válidos.

### Verificación

- `npm run build` ✅ y `npm run typecheck` ✅.
- `npm run test` ✅ (26 tests al momento de este cambio).
- Navegador (Playwright local, WebGL SwiftShader):
  - `/?lote=7`: panel con título "Lote 7 · Bloque 1", WhatsApp `593939011068`, Escape cierra y
    limpia `?lote`.
  - Mapa desktop: `z=15 → 16` al pulsar `+`; enlace "Cómo llegar" presente.
  - Móvil 390 px: iframe con `pointer-events: none` y overlay; al tocar pasa a `auto` y aparece
    "Bloquear mapa".
  - Sin WebGL: imagen de respaldo y aviso visibles.
- Capturas: `preview-360.jpg` (badge neón), `preview-mapa.jpg` (zoom desktop) y
  `preview-panel-lote.jpg` (panel abierto en `?lote=7`).

## Páginas de campaña y conversión (2026-12-08)

Se trajeron tres páginas del sitio anterior y se adaptaron al copy comercial vigente: **37 lotes**
desde **300 m²**, **$120/m²**, desde **$36.000**, **entrada del 50%**, cuotas hasta **octubre de
2027**, saldo a la firma de la escritura definitiva y **entrega en noviembre de 2027** en Ambato
(Ismael Pérez Pasmiño). No se hizo push ni deploy.

| Ruta | Archivo | Rol |
|---|---|---|
| `/gracias` | `src/routes/gracias.tsx` | Confirmación de lead, resumen comercial, WhatsApp y evento `Lead`. |
| `/f1` | `src/routes/f1.tsx` | Landing de campaña con formulario corto y redirección a `/gracias`. |
| `/timeline` | `src/routes/timeline.tsx` | Línea de tiempo vertical de los hitos del proyecto. |

### Cómo cambiar el copy

- **Cifras y textos comerciales:** `src/config/proyectos.ts` (entrada `montebello`) y
  `src/data/lotes.ts` (`PRECIO_M2`, áreas y estados). Las páginas nuevas no repiten precios,
  superficies ni cantidades: usan `getProyectoActivo()`, `lotes`, `PRECIO_M2`,
  `ENTRADA_PORCENTAJE`, `FECHA_LIMITE_CUOTAS` y `FECHA_ENTREGA_PROYECTO`.
- **`/gracias`:** el gancho y el resumen están en `gracias.tsx`; el texto base del sitio viejo se
  mantiene ("¡Felicidades! Estás un paso más cerca de obtener tu lote..."). El botón de WhatsApp
  usa `mensajeInfo()` y el enlace "Volver al proyecto" apunta a `/`.
- **`/f1`:** el gancho, los chips y los textos del formulario están en `f1.tsx`. Los motivos se
  editan en `MOTIVOS` y los códigos de país en `CODIGOS`.
- **`/timeline`:** los hitos están en `src/data/timeline.ts` (fecha, etapa, título, descripción).
  Es una **selección curada de 9 hitos** (2025 → noviembre de 2027), no la cronología completa ni
  las fechas viejas de 2023/2024. El detalle está en "Cronología curada y logos verticales
  (2026-12-09)".

### Formulario de `/f1`

- Campos: nombre y apellido, celular con selector de código de país (+593 por defecto) y motivo
  (`Llámenme urgente`, `Envíen info por WhatsApp`, `Quiero visitar el proyecto`).
- Envía con la server function `enviarLead` al mismo endpoint del proyecto
  (`POST https://blis-corp.com/api/leads`, `proyecto: 'montebello'`). El payload lleva
  `email: ''`, `presupuesto: 'No definido'` y el motivo/origen en `mensaje`.
- `src/server/lead.ts` ahora acepta **email opcional** (valida solo si viene informado), porque
  la landing de campaña no lo pide. La API de Blis Corp acepta nombre + teléfono. Si
  `LEADS_INTERNAL_TOKEN` está configurado, la llamada usa el bypass server-to-server descrito en
  la sección de Turnstile.
- Si la API responde bien, redirige a `/gracias`; si falla, muestra el error y el botón
  **Continuar por WhatsApp** con los datos cargados. El consentimiento es obligatorio y enlaza a
  `/politica-de-privacidad`.

### Meta Pixel

- `__root.tsx` inyecta el píxel cuando existe `VITE_META_PIXEL_ID` (build) y dispara `PageView`.
- `src/components/MetaPixel.tsx` es el respaldo idempotente: si el píxel no está en el DOM lo
  inyecta, y en `/gracias` dispara `fbq('track', 'Lead')` **una sola vez por montaje**. No vuelve
  a inicializar el píxel si la raíz ya lo cargó.
- `/f1` incluye `<MetaPixel />` (solo asegura el píxel); la conversión se registra en `/gracias`.
- Sin `VITE_META_PIXEL_ID` no se inyecta nada, no se dispara `Lead` y las páginas funcionan igual.
- La variable es de **build**: se define en Coolify antes de construir la imagen.

### SEO y navegación

- Cada ruta nueva define `title`, `description`, Open Graph y `canonical`; `/gracias` lleva
  `noindex, follow`. El `canonical` de la raíz se movió de `__root.tsx` a cada ruta para evitar
  dos etiquetas canonical en la misma página (`/`, `/politica-de-privacidad`, `/f1`, `/gracias`,
  `/timeline`).
- `public/sitemap.xml` incluye `/f1` y `/timeline`; `/gracias` queda fuera por ser `noindex`.
- El enlace **Línea de tiempo** se agregó al footer. El footer completo (con su formulario) se
  oculta en `/f1` y `/gracias` para no duplicar la captación; el navbar se mantiene.
- `src/data/timeline.test.ts` verifica que los 9 hitos tengan fecha/título/descripción, que estén
  en **orden cronológico ascendente**, que arranquen en 2025 (sin 2023/2024), que cierren con la
  entrega de noviembre de 2027, que los 3 destacados sean los esperados y que no reaparezcan
  Pujilí/Montana/Ventura.

### Verificación de este cambio

- `npm run build` ✅ (Vite + Nitro + `tsc --noEmit`).
- `npm run test` ✅ (26 tests).
- `/gracias`, `/f1` y `/timeline` responden 200; títulos, descripciones, canonical y `noindex`
  verificados en el HTML del servidor.
- Formulario `/f1` probado con la server function interceptada: consentimiento obligatorio,
  payload con `montebello`, `+593`, nombre y motivo, redirección a `/gracias` cuando `ok: true`,
  y alerta + fallback de WhatsApp cuando `ok: false`.
- Píxel probado con `VITE_META_PIXEL_ID` de prueba y `fbevents.js` bloqueado: `/f1` deja
  `init` + `PageView`; `/gracias` deja `init` + `PageView` + **un** `Lead`. Sin ID no se inyecta
  ningún script y no hay errores de consola.
- Responsive revisado a 1440 px y 390 px.
- Capturas: `preview-gracias.jpg`, `preview-f1.jpg` y `preview-timeline.jpg`.

## Landing 2026-12-09: marca, orden de secciones y empresas

Cambios pedidos por el cliente (sin push ni deploy). Verificado con `npm run build` y
`npm run test` (43 tests).

### Nuevo orden de la landing (`src/routes/index.tsx`)

`Hero → MarcaBanda → Marquesina → Características → … → Ubicación → VideoProyecto →
Clientes → Obras → TimelineSeccion → Desarrolladores → FAQ → CTA`.

- **Galería eliminada**: se borró `src/components/sections/Galeria.tsx`, se quitó `galeria` y
  `galeriaTitulos` de la entrada `montebello` (el campo quedó opcional y `@deprecated`) y se
  retiró el enlace `#galeria` del navbar. El carrusel de clientes ocupa su lugar.
- **Línea de tiempo en la landing**: `src/components/sections/TimelineSeccion.tsx` concentra los
  hitos y se reutiliza en `/timeline`. Acepta `conCierre` para mostrar u omitir el bloque
  comercial final (la landing lo omite).
- **Banda de marca**: `MarcaBanda` va inmediatamente después del hero con el logo circular del
  cliente (`logos/logo-blanco.jpg`) en un marco con borde azul `#024053` y el texto
  "Montebello · Ambato Club House". Responsive: logo arriba y texto debajo en móvil.
- **Hero**: el slider 4:3 quedó solo con fotos, dots y contador `NN/07`. Se eliminó el overlay de
  play (icono, enlace y `aria-label`), el badge de estado y la leyenda inferior.

### Empresas desarrolladoras

`empresas` queda con **Blis Corp** y **Altic Proyectos Inmobiliarios** (se quitó Licta
Inmobiliaria). Textos extraídos de `/tmp/old.html` ("Empresas Desarrolladoras") y logos
descargados de la carpeta **Empresas** de la nube de Blis Corp:

| Empresa | Logo vigente (vertical blanco) | Logo anterior (color) |
|---|---|---|
| Blis Corp | `.../empresas/blis-corp-vertical-blanco.png` (648×900) | `.../empresas/blis-corp.png` (400 px) |
| Altic Proyectos Inmobiliarios | `.../empresas/altic-vertical-blanco.png` (1032×900) | `.../empresas/altic.png` (400 px) |

Los archivos en color quedan como referencia histórica; el config usa los verticales blancos. La
franja ya no es una tarjeta blanca: muestra el logo vertical grande (64–80 px de alto) directamente
sobre la franja oscura y cae al monograma si falta `empresa.logo`. El detalle está en
"Cronología curada y logos verticales (2026-12-09)".

### Verificación

- `npm run build` ✅ · `npx vitest run` ✅ (43 tests) · móvil 390 px sin desborde horizontal.
- Capturas: `preview-secciones-nuevas.jpg` (página completa, orden), `preview-logo-banda.jpg`
  (banda de marca) y `preview-desarrolladores.jpg` (equipo + franja de empresas).

## Cronología curada y logos verticales (2026-12-09)

Cambios pedidos por el cliente: la cronología debía mostrar **solo los hitos importantes desde
2025** y los logos de las empresas debían verse **más grandes, verticales y en blanco**. Sin push
ni deploy.

### Hitos curados (`src/data/timeline.ts`)

El proyecto arranca en **2025**. La cronología ya **no** reproduce los 23 hitos del sitio viejo:
es una **selección curada de 9 hitos principales**, todos de 2025 en adelante y en orden
cronológico ascendente. Fechas tomadas del cronograma del cliente (Notion, "Cronograma de
Desarrollo Montebello") y de las que ya estaban en el repo; **no se inventó ninguna**:

| Fecha | Hito | Etapa |
|---|---|---|
| 14 de enero de 2025 | Negociación y compra del terreno (promesa de compra venta) | Origen |
| 29–30 de enero de 2025 | Levantamiento topográfico | Planificación |
| 30 de enero de 2025 | Desarrollo de la cabida arquitectónica | Planificación |
| 1 de febrero de 2025 | Entrega y aprobación del plano oficial | Planificación |
| 1 de febrero de 2025 | Inicio de ventas y primera venta | Comercialización |
| 3–10 de febrero de 2025 | Apertura de vías | Obras |
| 10–25 de febrero de 2025 | Limpieza y preparación del terreno | Obras |
| 20 de diciembre de 2025 | Lanzamiento de la web y la marca | Comercialización |
| Noviembre de 2027 | Entrega del proyecto | Entrega |

Reglas para no volver a inflar la cronología:

1. **Solo hitos importantes**, entre 8 y 10. No copiar el cronograma completo de Notion.
2. **Todos desde 2025**: nada de 2023/2024 ni de las proyecciones "Próximamente".
3. **Orden cronológico ascendente**; `timeline.test.ts` lo valida con un parser que entiende
   rangos como "3–10 de febrero de 2025".
4. **Cierre obligatorio en noviembre de 2027** (etapa `Entrega`).
5. `hitosDestacados` expone 3 (`negociacion-compra-terreno`, `primera-venta`,
   `entrega-proyecto`) para el resumen de la landing.
6. Sin referencias a Pujilí, Montana ni Ventura: el test las prohíbe.

### Landing vs. página completa

`TimelineSeccion` acepta `modo: 'resumen' | 'completo'`:

- `modo="resumen"` (landing, `src/routes/index.tsx`): bloque **"Conoce la historia del proyecto"**
  con 3 cifras (**9 hitos, 2025–2027, 7 lotes disponibles**), 3 hitos destacados y el botón
  **"Ver la línea de tiempo completa"** que lleva a `/timeline`. No renderiza la lista completa.
- `modo="completo"` (por defecto, `/timeline`): los 9 hitos en la línea vertical alternada, con
  `conCierre` para el bloque comercial final.

El test de orden de secciones (`src/config/proyectos.test.ts`) ahora busca `<TimelineSeccion` y
exige `<TimelineSeccion modo="resumen" />` en la landing.

### Logos verticales blancos

En la nube de Blis Corp (tabla `cloud_items`, carpeta **Empresas**), las versiones verticales son
las que **no** dicen "horizontal":

| Empresa | Archivo de origen | Destino |
|---|---|---|
| Blis Corp | `Bliscorp - blanco.png` (1333×1851) | `public/img/montebello/logos/empresas/blis-corp-vertical-blanco.png` (648×900) |
| Altic | `Altic Blanco.png` (2330×1743) | `public/img/montebello/logos/empresas/altic-vertical-blanco.png` (1032×900) |

Proceso con `sharp`: se recorta el margen transparente, se fuerza **RGB = #ffffff en todos los
píxeles visibles conservando el alfa** y se limita el alto a 900 px. Verificado: 0 píxeles visibles
con color distinto de blanco puro y `hasAlpha: true` en ambos archivos.

`Desarrolladores.tsx` muestra los logos a **80 px de alto en desktop** (64 px en móvil),
directamente sobre la franja oscura (ya no hay tarjeta blanca), con el nombre y el rol debajo y
centrados. Si falta `empresa.logo`, cae al monograma.

### Verificación

- `npm run build` ✅ (`vite build` + `tsc --noEmit`).
- `npm test` ✅ **84 tests** (6 archivos), incluidos los 9 de `timeline.test.ts`.
- SSR comprobado: `/` contiene "Conoce la historia del proyecto", el CTA a `/timeline` y los dos
  logos verticales; `/timeline` renderiza los **9 hitos**, desde enero de 2025 hasta noviembre de
  2027, sin fechas de 2023/2024.
- Navegador (Playwright local, 1440 px y 390 px): sin errores de consola, sin desborde horizontal
  (`scrollWidth === clientWidth`), logos a 80 px de alto y CTA visible.
- Capturas: `preview-timeline-curado.jpg` (`/timeline` completa con los 9 hitos),
  `preview-timeline-seccion.jpg` (bloque informativo con CTA), `preview-timeline-pagina.jpg`
  (referencia anterior) y `preview-empresas-logos.jpg` (franja "Desarrollado por").

## Calculadora de inversión con dos modalidades (2026-12-09)

La calculadora de `#inversion` (`src/components/sections/Calculadora.tsx`) se rehizo con dos
modalidades seleccionables: **Contado** y **En cuotas**. La lógica vive en
`src/data/financiamiento.ts` (funciones puras) y tiene tests propios en
`src/data/financiamiento.test.ts`. Sin push ni deploy.

### Reglas de negocio y fórmulas

| Concepto | Fórmula / regla | Dónde se cambia |
|---|---|---|
| Precio del lote | `area × PRECIO_M2` ($120/m²) | `PRECIO_M2` y áreas en `src/data/lotes.ts` |
| Contado: descuento | 3% → `precioFinal = precio × (1 − 0.03)` | `DESCUENTO_CONTADO` |
| Contado: sorteo | SWM G01 0 km, **solo 3 participantes** | textos en `Calculadora.tsx` |
| Entrada | `precio × 0.5` | `ENTRADA_PORCENTAJE` |
| Saldo financiado | `precio − entrada` | — |
| N.º de cuotas | meses desde el **mes siguiente a la compra** hasta **octubre de 2027**, ambos incluidos | `ULTIMO_ANIO_CUOTA`, `ULTIMO_MES_CUOTA` |
| Total en cuotas | `cuotaMensual × numeroCuotas` | — |
| Saldo a la firma | `max(0, precio − entrada − totalCuotas)` | — |
| Cuota de equilibrio (por defecto) | `max(CUOTA_MINIMA, ceil(saldoFinanciado / numeroCuotas))`; deja el saldo a la firma en **0** | `calcularCuotaEquilibrio` |
| Opciones fijas de cuota | 500 · 800 · 1000 · 1500 · 2000; queda marcada la que coincide o, si no, la inmediata superior a la de equilibrio | `CUOTAS_RAPIDAS` en `Calculadora.tsx` |
| Cuota mínima | $500; con menos se muestra "La cuota mínima es $500" y no se calcula el plan (no se usa como default) | `CUOTA_MINIMA` |
| Día de pago | 1–28; cada cuota cae ese día de su mes | `DIA_PAGO_MIN`, `DIA_PAGO_MAX` |

- La compra es "hoy" cuando se monta el componente (`useState(() => new Date())`). Las pruebas
  inyectan `fechaCompra` para no depender del día de ejecución.
- **Cuota por defecto = cuota de equilibrio.** Al abrir la modalidad "En cuotas" (o al cambiar de
  lote) el input ya trae `calcularCuotaEquilibrio(lote, fechaCompra)` y el saldo a la firma se
  muestra en **$0**. No se fomenta el mínimo de $500: si el usuario escribe menos, el plan no se
  calcula y aparece el error. El default se recalcula solo al cambiar el lote seleccionado.
- Ejemplo (lote 7, 300 m², $36.000, compra 9-dic-2026): entrada $18.000, 10 cuotas (ene–oct
  2027). La cuota de equilibrio es **$1.800** (`18.000 / 10`) y deja el saldo en **$0**. Con
  $1.000/mes el saldo a la firma sería $8.000. La opción fija marcada por defecto es **$2.000**
  (la inmediata superior, porque $1.800 no está en la lista); al pulsarla se recalcula con
  $2.000.
- Si la compra ocurre después de octubre de 2027, no hay cuotas: el plan muestra el saldo completo
  y un aviso de plazo cerrado.
- El saldo nunca se muestra negativo y el mensaje sugiere la cuota calculada, no un valor fijo.

### Cómo cambiar las reglas

1. **Precio y lotes:** `PRECIO_M2` y `DATOS` en `src/data/lotes.ts`. El total se deriva solo.
2. **Descuento de contado:** `DESCUENTO_CONTADO` en `src/data/financiamiento.ts`. El texto
   ("3%") se genera desde la constante.
3. **Entrada:** `ENTRADA_PORCENTAJE` (0.5 = 50%).
4. **Cuota de equilibrio:** `calcularCuotaEquilibrio` aplica
   `max(CUOTA_MINIMA, ceil(saldoFinanciado / numeroCuotas))`. Es el default de la calculadora.
   Si cambia la entrada o el plazo, el valor se recalcula solo.
5. **Cuota mínima:** `CUOTA_MINIMA`; el input, el mensaje de error y las opciones fijas se ajustan
   solos. El mínimo solo limita, no es el valor por defecto.
6. **Opciones fijas:** `CUOTAS_RAPIDAS` en `Calculadora.tsx`. La marcada se calcula con
   `opcionCuotaMarcada`: coincidencia exacta con el input o, si no, la inmediata superior a la
   cuota de equilibrio. Si el equilibrio supera la opción más alta, no se marca ninguna.
7. **Plazo:** `ULTIMO_ANIO_CUOTA` / `ULTIMO_MES_CUOTA` para el cálculo y `FECHA_LIMITE_CUOTAS`
   para el texto visible. Si cambia el plazo, actualiza también los números esperados en
   `financiamiento.test.ts` (10 cuotas desde dic-2026, 21 desde ene-2026, etc.).
8. **Día de pago:** `DIA_PAGO_MIN` / `DIA_PAGO_MAX` (1–28 porque así existe en todos los meses).
9. **Entrega / escritura:** `FECHA_ENTREGA_PROYECTO` y `FECHA_ENTREGA_ESCRITURAS`. La ficha HTML
   (`src/lib/ficha.ts`), el anteproyecto y la timeline también usan estas constantes.
10. Al terminar: `npm test` y `npm run build`.

La imagen del sorteo es `public/img/montebello/sorteo-swm-g01.jpg` (800 × 600). Es una **foto real
de un SWM G01** (no placeholder), descargada de Wikimedia Commons:
`File:SWM G01 005.jpg`, autor Jengtingchen, licencia **CC BY-SA 4.0**. La atribución se muestra
debajo de la tarjeta en el componente; si se reemplaza por una foto oficial del concesionario o
del cliente, actualiza el crédito y el `alt`.

### Interfaz y accesibilidad

- Dos tarjetas **radio** (`role="radiogroup"`, labels con `input type="radio"` oculto) para
  cambiar de modalidad; foco visible con `focus-within:ring-2`.
- Contado: precio de lista, descuento del 3%, precio final, ahorro y tarjeta destacada del sorteo
  con foto, "Solo 3 participantes" y CTA de WhatsApp.
- En cuotas: el input arranca con la **cuota de equilibrio** (ej. $1.800 para el lote 7) y el
  saldo a la firma se ve en **$0**. Es `inputMode="numeric"`, editable a mano; con menos de $500
  aparece "La cuota mínima es $500" y no se calcula el plan.
- Opciones fijas **500 · 800 · 1000 · 1500 · 2000**: queda marcada la que coincide con el input o,
  si no, la inmediata superior a la cuota de equilibrio. Al cambiar de lote se recalcula el default.
- Resultados: entrada, número de cuotas, primera y última fecha (formato largo en español),
  total en cuotas y saldo a la firma. Si la cuota no alcanza, aviso con el saldo restante y botón
  para aplicar la cuota sugerida.
- El lote se elige con el mismo `Select` de antes y se sincroniza con el masterplan (`?lote=N`).
- WhatsApp: se mantiene `mensajeLote(numero)` + `urlWhatsapp(...)` y se agrega el detalle del plan
  (contado o cuota mensual) al mensaje. No se tocó el formulario de leads.

### Verificación

- `npm test`: **84 tests** en 6 archivos (20 de `financiamiento.test.ts` y 9 de
  `timeline.test.ts`). Los casos nuevos cubren la cuota de equilibrio con saldo 0, el recálculo
  por lote/plazo, el piso de $500 y el mínimo como error.
- `npm run build` ✅ (Vite + Nitro + `tsc --noEmit`).
- Navegador local (Chromium + Playwright, `/?lote=7` → "En cuotas"): el input trae **$1.800**, el
  saldo a la firma muestra **$0**, la opción **$2.000** queda marcada, y con 400 aparece el error
  sin plan; sin errores de consola.
- Capturas: `preview-calculadora-default.jpg` (default con saldo $0), `preview-calculadora-contado.jpg`
  y `preview-calculadora-cuotas.jpg` (1440 px), más las variantes móviles
  `preview-calculadora-contado-390.jpg` y `preview-calculadora-cuotas-390.jpg` (390 px). En las
  capturas se oculta la barra fija para encuadrar la sección completa.

## Ajustes de estética, sliders y formulario (2026-12-09)

Segunda tanda de ajustes del cliente sobre la landing. Sin push ni deploy. Verificado con
`npm run build`, `npm run lint` y `npm test` (84 tests en 6 archivos).
No se tocaron la calculadora, `financiamiento.ts`, el masterplan, el hero estático, la línea de
tiempo ni el panel del lote.

### 1. Tarjeta del logo en "Características"

`src/components/sections/Caracteristicas.tsx` + entrada `caracteristicas` de
`src/config/proyectos.ts`.

- La imagen del logo (`logos/logo-blanco.jpg`) va **a sangre**: `object-cover`, sin padding ni
  marco gris. Ya no se encoge al 70 %.
- **Desktop:** la imagen cubre toda la tarjeta (`sm:absolute sm:inset-0`) y el texto va abajo
  sobre un degradado mínimo (`h-[40%]`, de `--color-verde` a transparente).
- **Móvil:** la imagen ocupa una franja de 320 px a todo el ancho (`-mx-6 -mt-6`) y el texto va
  **debajo**, sobre el azul sólido de la tarjeta. Así el logo no se recorta y el texto no se
  encima a la marca.
- **Marco azul `#024053`** (`border-2 border-verde`, el token `--color-verde` es el primario del
  proyecto) con **resplandor** y un **brillo muy sutil** que recorre la tarjeta cada 9 s. Las
  clases están en `src/styles.css`: `.tarjeta-logo-glow`, `.tarjeta-logo-glow__brillo` y los
  keyframes `tarjeta-logo-resplandor` (7 s) y `tarjeta-logo-brillo`. Respetan
  `prefers-reduced-motion` por la regla global.
- El texto (título y descripción) va sobre la franja inferior del degradado, con `text-shadow`
  suave. El icono pasa a un chip dorado con `backdrop-blur`.

**Dónde se edita:** en la tarjeta destacada del config:

```ts
{
  icono: 'area',
  titulo: 'Lotes desde 300 m²',
  texto: '…',
  imagen: `${IMG}/logos/logo-blanco.jpg`,
  imagenAlt: 'Logo de Montebello Ambato Club House',
  marcoGlow: true,   // marco azul + resplandor + brillo
  destacada: true,
}
```

`imagenAlt` y `marcoGlow` son campos nuevos de `CaracteristicaProyecto`. Sin `marcoGlow`, una
tarjeta con imagen usa borde neutro y el mismo comportamiento a sangre.

### 2. Transiciones más fluidas

- `src/components/ui/reveal.tsx`: la entrada baja a **600 ms** con `easeOut` de la casa
  (`[0.22, 1, 0.36, 1]`), desplazamientos más cortos (`y: 24`, `x: 28`, `scale: 0.94`) y
  desenfoque de 6 px. `StaggerItem` también a 600 ms. Antes eran 700/550 ms con movimientos de
  36/56 px.
- Hovers de tarjetas grandes (características, FAQ, logros, logos de empresas) a **500 ms** con
  `ease-out`; botones flotantes (WhatsApp, volver arriba) a 500 ms. Los micro-controles (dots,
  chevrons, links) siguen entre 200 y 300 ms para no sentirse lentos.
- El desplazamiento del carrusel pasa de 900 ms a **600 ms** con la misma curva suave. No hay
  rebotes ni `spring`.

### 3. Testimonios (`Clientes.tsx`)

- El autoplay **no arranca hasta que el carrusel entra en pantalla**. `CarruselFotos` crea un
  `IntersectionObserver` sobre su contenedor con umbral 0.35: al salir se detiene y al volver se
  reprograma.
- Al entrar, la **primera foto dura 4 s** y las siguientes **2 s** (`intervaloPrimero={4000}`,
  `intervalo={2000}`). El intervalo se calcula con `intervaloFoto` de `src/lib/carrusel.ts`.
- Se pausa con hover, con foco dentro del carrusel, con `prefers-reduced-motion` y cuando la
  pestaña queda oculta. El botón Pausar/Reanudar sigue disponible.
- **Contador variable:** muestra `lotesVendidos` (hoy **30**, derivado del catálogo de
  `src/data/lotes.ts`) en lugar del número de fotos. El texto es
  `30 historias reales · 30 lotes vendidos` (cifra grande + leyenda). Al cambiar el estado de un
  lote en `DATOS`, el contador se actualiza solo.

**Cómo conectarlo al panel de blis-corp:** hoy `blis-corp` **no expone un endpoint público de
inventario de lotes de Montebello** (el panel maneja proyectos, cobranza y leads, no este
catálogo), así que la cifra se deriva del catálogo local. Cuando exista el dato remoto:

1. Publicar en blis-corp un endpoint de solo lectura, por ejemplo
   `GET https://blis-corp.com/api/proyectos/montebello/lotes` que devuelva
   `{ total, vendidos, disponibles }` (o la tabla de lotes con su estado).
2. Consumirlo desde una **server function** nueva (`src/server/lotes.ts`) o desde Supabase,
   igual que `src/server/proyecto.ts`, para no exponer credenciales en el bundle.
3. Reemplazar en `Clientes.tsx` la constante `lotesVendidos` por el valor remoto (con el
   catálogo local como respaldo si la llamada falla).
4. Mientras tanto, la fuente de verdad es `DATOS` en `src/data/lotes.ts`; los tests
   (`src/data/lotes.test.ts`) fijan los 30 vendidos y los 7 disponibles.

### 4. Slider de obras (`Obras.tsx`)

- Misma lógica de visibilidad: no avanza hasta estar en pantalla y se detiene al salir.
- Autoplay cada **3,5 s** (`intervalo={3500}`), pausa con hover, foco o pestaña oculta. El botón
  manual Pausar/Reanudar se mantiene.

### 5. Logos de empresas más grandes (`Desarrolladores.tsx`)

- Logo vertical blanco: **190 px de alto en desktop** (antes 80) y **120 px en móvil** (antes 64),
  con `max-w` de 300/260 px.
- El contenedor crece a 212 px (desktop) y 132 px (móvil); el nombre y el rol siguen debajo,
  centrados. Hover suave de 500 ms con escala 1.03.
- Si falta `empresa.logo`, el monograma también crece (`size-28` en desktop).

### 6. Formulario: "Motivo del contacto" (`LeadForm.tsx` + `src/server/lead.ts`)

- Se reemplazó el select **Presupuesto** por **Motivo del contacto**, con las opciones exactas:
  `Quiero información por WhatsApp`, `Quiero que me llamen`, `Quiero visitar el lote`.
- Las opciones viven en `MOTIVOS_CONTACTO` (`src/lib/lead.ts`). El campo es **opcional**: si no se
  elige, el lead se envía igual.
- Payload: `presupuesto` viaja como **"No definido"** (`normalizarPresupuesto`) y el motivo se
  antepone al mensaje: `Motivo del contacto: <motivo>. <mensaje libre>` (`componerMensajeLead`,
  recortado a 1000 caracteres, el máximo que acepta la API).
- El fallback de WhatsApp arma `Motivo: <motivo>.` en lugar de `Presupuesto:`.
- `src/routes/politica-de-privacidad.tsx` ahora menciona "Motivo de tu contacto (opcional)."
- Se eliminó el campo `presupuestos` de `Proyecto` y el select viejo. `/f1` no cambió: sigue
  enviando su propio motivo en `mensaje` y `presupuesto: 'No definido'`.

### Tests agregados

| Archivo | Qué cubre |
|---|---|
| `src/lib/lead.test.ts` | Las 3 opciones exactas, composición motivo + mensaje, recorte a 1000, "No definido" y normalización del teléfono a `593`. |
| `src/lib/carrusel.test.ts` | Primera foto 4 s vs. siguientes 2 s, valor por defecto y piso de intervalo. |
| `src/data/lotes.test.ts` | 30 lotes vendidos + 7 disponibles = 37. |
| `src/config/proyectos.test.ts` | Logo a sangre con `marcoGlow`, formulario sin presupuesto, contador con `lotesVendidos`, intervalos de ambos sliders y alturas de los logos. |

### Verificación

- `npm run build` ✅ (`vite build` + `tsc --noEmit`), `npm run lint` ✅ y `npm test` ✅ **84 tests**.
- Navegador (Chromium + Playwright, 1440 px y 390 px):
  - Testimonios: con la página arriba se queda en `1/9` durante 6 s (no avanza fuera de pantalla);
    al entrar pasa a `2/9` a los ~4 s y a `3/9` 2 s después; con hover se detiene y al salir sigue.
  - Obras: al entrar pasa de `1/7` a `2/7` en ~3,5 s.
  - Tarjeta del logo: `object-fit: cover`, imagen de 596 × 580 en una tarjeta de 600 × 584, borde
    `rgb(2, 64, 83)` de 2 px, `box-shadow` activo y animación `tarjeta-logo-resplandor`.
  - Móvil 390 px: la tarjeta crece a 358 × 528, con el logo completo en la franja superior y el
    texto bajo el azul sólido; sin desborde horizontal.
  - Logos de empresas: 190 px de alto en desktop (Blis 137 × 190, Altic 218 × 190).
  - Formulario: el POST de la server function lleva `presupuesto: "No definido"` y
    `mensaje: "Motivo del contacto: Quiero visitar el lote. …"`; el fallback de WhatsApp incluye
    `Motivo: Quiero visitar el lote.`
  - Sin errores de consola ni de hidratación.
- Capturas: `preview-tarjeta-logo-glow.jpg`, `preview-tarjeta-logo-glow-movil.jpg`,
  `preview-testimonios.jpg`, `preview-obras.jpg`, `preview-empresas-grandes.jpg` y
  `preview-formulario-motivo.jpg` (en las capturas se oculta la barra fija y los botones
  flotantes para encuadrar la sección).
