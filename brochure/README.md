# Brochure Montebello — PDF de 8 páginas (A4 vertical)

Brochure comercial de **Montebello Ambato Club House** generado con HTML + CSS y
impreso a PDF con Chromium. No depende del sitio ni de un servidor: es un documento
autocontenido (fuentes e imágenes embebidas en el PDF).

Esta versión está pensada para **lectura sin zoom** (personas mayores): el cuerpo va a
13 pt, la tabla de precios a 11 pt y ningún texto baja de 9 pt.

## Entregables

| Archivo | Qué es |
|---|---|
| `../brochure-montebello.pdf` | PDF final, A4 vertical, **8 páginas** |
| `../preview-brochure-p1.jpg` | Captura de la portada (1588 × 2246) |
| `../preview-brochure-paginas.jpg` | Hoja de contacto con las 8 páginas |
| `../preview-brochure-tabla.jpg` | Página 4 renderizada al 100 % (96 dpi, 794 × 1123) |
| `index.html` | Documento HTML que se imprime (generado; no editar a mano) |
| `plantilla.html` | Maqueta editable con los estilos y los textos |

## Páginas

| # | Contenido |
|---|---|
| 1 | Portada: logo, imagen aérea a sangre, título, datos rápidos |
| 2 | El proyecto: 6 beneficios con iconos SVG, 2 fotos y ubicación |
| 3 | Plano: `masterplan-final.jpg`, leyenda, 7 lotes disponibles, nota del lote 38 |
| 4 | Precios 1–19 + cómo se paga (entrada 50 %, cuotas, remanente) |
| 5 | Precios 20–37 + ejemplo con el lote 10 |
| 6 | Clientes: mosaico de 5 fotos grandes + contador de lotes vendidos |
| 7 | Equipo: retratos + equipo técnico y comercial |
| 8 | Inversión y contacto: contado 3 %, sorteo SWM G01, WhatsApp, web, QR y cierre |

La tabla de precios se partió en dos páginas (19 + 18 lotes) para poder usar 11 pt
con filas altas; es la razón por la que el brochure pasó de 7 a 8 páginas.

## Escala tipográfica (en puntos reales del PDF)

| Uso | Tamaño | Interlineado |
|---|---|---|
| Párrafos y textos de apoyo | **13 pt** | 1,5 |
| Tarjetas, listas y descripciones | **12 pt** | 1,4 – 1,5 |
| Tabla de precios (celdas) | **11 pt** | 1,1 · filas de ~9 mm |
| Pies de foto, notas y legales | **10 pt** | 1,4 |
| Kickers, etiquetas y píldoras en mayúsculas | **9 pt** | — |
| Títulos de sección | 30 pt (34 en Equipo, 40 en el 3 %) | 1,05 |
| Título de portada | 50 pt | 0,92 |

Contraste: el texto va en `#024053` sobre blanco o sobre fondos claros; ya no se usan
grises claros para texto corrido.

## Cómo regenerar el PDF

Requisitos: Node ≥ 20, `/usr/bin/chromium`, `pdfinfo`, `pdftotext` y `pdftoppm`
(poppler-utils). El proyecto ya tiene `sharp` en `../node_modules`.

```bash
cd /workspace/proyectos/brochure
npm install          # solo la primera vez (qrcode, @fontsource/manrope)
npm run build        # = node build-assets.mjs && node build.mjs
```

Eso hace, en orden:

1. `build-assets.mjs`
   - Arma `assets/fonts.css` con **Manrope** (Fontsource, subset latin) en base64, en
     5 instancias estáticas (400/500/600/700/800). Las fuentes variables de Google
     Fonts se incrustan como Type 3 en el PDF; las estáticas no.
   - Recorta y optimiza las fotos a `assets/img/` (portada, vistas, plano, auto del
     sorteo, clientes, retratos y fotos de equipo).
   - Genera el **QR real** a `https://montebello.ec` en `assets/qr.svg`.
2. `build.mjs`
   - Lee `../src/data/lotes.ts` (37 lotes, `PRECIO_M2 = 120`), calcula precios y
     reemplaza los marcadores `{{…}}` de `plantilla.html`.
   - Escribe `index.html`.
   - Imprime el PDF con Chromium headless a `../brochure-montebello.pdf`.
   - Verifica con `pdfinfo` que salgan **exactamente 8 páginas** y con `pdftotext`
     que ninguna quede vacía (falla el build si no se cumple).
   - Toma la captura de portada y arma la hoja de contacto.

Comando de impresión, si hace falta a mano:

```bash
/usr/bin/chromium --headless=new --no-sandbox --disable-gpu \
  --no-pdf-header-footer --print-to-pdf-no-header \
  --run-all-compositor-stages-before-draw --virtual-time-budget=10000 \
  --print-to-pdf=/workspace/proyectos/brochure-montebello.pdf \
  file:///workspace/proyectos/brochure/index.html
```

### Comprobar los tamaños de fuente

```bash
cd /workspace/proyectos
pdftohtml -xml -i -zoom 1 -stdout brochure-montebello.pdf \
  | grep -o 'size="[0-9.]*"' | sort -u
# 9 10 11 12 13 14 15 16 17 18 19 24 26 30 34 40 46 50
```

Con `-zoom 1` los tamaños salen en puntos reales. El mínimo es 9 pt (kickers y
píldoras) y no hay ningún texto corrido por debajo de 13 pt.

### Captura al 100 %

```bash
pdftoppm -r 96 -jpeg -jpegopt quality=92 -f 4 -l 4 \
  brochure-montebello.pdf preview-brochure-tabla
```

96 dpi sobre A4 = 794 × 1123 px, es decir, el tamaño real en pantalla sin escalar.

## Cómo cambiar el contenido

- **Textos y diseño:** `plantilla.html` (todo el CSS va inline en `<style>`). Cada
  página es un `<section class="page">` de 210 × 297 mm con `page-break-after`.
- **Datos de lotes, precios y disponibilidad:** `../src/data/lotes.ts`. Las dos tablas,
  la lista de disponibles, el ejemplo y los contadores (37 / 7 / 30) se recalculan
  solos; no hay cifras escritas a mano.
- **Fotos:** salen de `../public/img/montebello/`. Para cambiar recortes o tamaños,
  edita `build-assets.mjs` y corre `npm run build`.
- **Precio del m², descuento de contado y WhatsApp:** constantes al inicio de
  `build.mjs` (`PRECIO_M2`, `DESCUENTO_CONTADO`, `wa`).

## Decisiones de marca y datos

- Colores `#024053` (azul profundo) y `#88c226` (lima), fondos claros y Manrope.
- 6 iconos SVG dibujados a mano (vistas, entorno natural, servicios básicos, acceso
  controlado, vías adoquinadas, escrituras individuales). Sin emojis ni imágenes
  externas.
- Sin canchas, parques ni áreas deportivas. Se dice "entrada" (nunca "precio de
  entrada").
- Cifras de `src/data/lotes.ts`: 37 lotes desde 300 m², $120/m², desde $36.000,
  7 disponibles, entrega noviembre 2027, entrada 50 %, cuotas hasta octubre 2027,
  remanente a la firma de la escritura, 3 % por contado y sorteo de un SWM G01 0 km
  entre 3 participantes.
- La foto del sorteo es la imagen oficial del cliente, con el pie "Imagen referencial
  del vehículo del sorteo".

## Verificación hecha

- `pdfinfo`: **8 páginas**, A4 (594,96 × 841,92 pts).
- Sin páginas en blanco: cada página tiene texto propio (`pdftotext`).
- Tamaños medidos en el PDF: mínimo **9 pt**; cuerpo 13 pt; tabla 11 pt; pies 10 pt.
- Fuentes embebidas como CID TrueType (5 pesos).
- QR decodificado desde el PDF renderizado a 300 dpi: `https://montebello.ec`.
- Revisión visual de las 8 páginas a 110 dpi y de la tabla a 96 dpi (100 %).
