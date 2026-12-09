# Brochure Montebello — PDF de 7 páginas (A4 vertical)

Brochure comercial de **Montebello Ambato Club House** generado con HTML + CSS y
impreso a PDF con Chromium. No depende del sitio ni de un servidor: es un documento
autocontenido (fuentes e imágenes embebidas en el PDF).

## Entregables

| Archivo | Qué es |
|---|---|
| `../brochure-montebello.pdf` | PDF final, A4 vertical, **7 páginas** |
| `../preview-brochure-p1.jpg` | Captura de la portada (1588 × 2246 px) |
| `../preview-brochure-paginas.jpg` | Hoja de contacto con las 7 páginas |
| `index.html` | Documento HTML que se imprime (generado; no editar a mano) |
| `plantilla.html` | Maqueta editable con los estilos y los textos |

## Páginas

| # | Contenido |
|---|---|
| 1 | Portada: logo, imagen aérea a sangre, título, datos rápidos |
| 2 | El proyecto: 6 beneficios con iconos SVG, 2 fotos y ubicación |
| 3 | Plano: `masterplan-final.jpg`, leyenda, 7 lotes disponibles, nota del lote 38 |
| 4 | Lista de precios: los 37 lotes en dos tablas + financiamiento y ejemplo |
| 5 | Clientes: mosaico editorial con 9 fotos y el contador de lotes vendidos |
| 6 | Equipo: retratos + equipo técnico y comercial |
| 7 | Inversión y contacto: contado 3 %, sorteo SWM G01, WhatsApp, web, QR y cierre |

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
   - Descarga/instala **Manrope** (Fontsource, subset latin) y arma `assets/fonts.css`
     con las 5 instancias (400/500/600/700/800) en base64.
     Se usan instancias estáticas: las variables de Google Fonts se incrustan como
     fuentes Type 3 en el PDF.
   - Recorta y optimiza las fotos a `assets/img/` (portada, vistas, plano, auto del
     sorteo, 9 clientes, 3 retratos y 2 fotos de equipo).
   - Genera el **QR real** a `https://montebello.ec` en `assets/qr.svg`.
2. `build.mjs`
   - Lee `../src/data/lotes.ts` (37 lotes, `PRECIO_M2 = 120`), calcula precios y
     reemplaza los marcadores `{{…}}` de `plantilla.html`.
   - Escribe `index.html`.
   - Imprime el PDF con Chromium headless a `../brochure-montebello.pdf`.
   - Verifica con `pdfinfo` que salgan **exactamente 7 páginas** y con `pdftotext`
     que ninguna quede vacía (falla el build si no se cumple).
   - Toma la captura de portada y arma la hoja de contacto de las 7 páginas.

Comando de impresión, si hace falta a mano:

```bash
/usr/bin/chromium --headless=new --no-sandbox --disable-gpu \
  --no-pdf-header-footer --print-to-pdf-no-header \
  --run-all-compositor-stages-before-draw --virtual-time-budget=10000 \
  --print-to-pdf=/workspace/proyectos/brochure-montebello.pdf \
  file:///workspace/proyectos/brochure/index.html
```

## Cómo cambiar el contenido

- **Textos y diseño:** `plantilla.html` (todo el CSS va inline en `<style>`). Cada
  página es un `<section class="page">` de 210 × 297 mm con `page-break-after`.
- **Datos de lotes, precios y disponibilidad:** `../src/data/lotes.ts`. La tabla, los
  chips de disponibles, el ejemplo de financiamiento y los contadores (37 / 7 / 30)
  se recalculan solos; no hay cifras escritas a mano en el HTML.
- **Fotos:** se toman de `../public/img/montebello/`. Para cambiar un recorte o un
  tamaño, edita `build-assets.mjs` y vuelve a correr `npm run build`.
- **Precio del m², descuento de contado y WhatsApp:** constantes al inicio de
  `build.mjs` (`PRECIO_M2`, `DESCUENTO_CONTADO`, `wa`) y en `plantilla.html` para
  los textos fijos.

## Decisiones de marca y datos

- Colores `#024053` (azul profundo) y `#88c226` (lima), fondos claros y tipografía
  Manrope embebida.
- 6 iconos SVG dibujados a mano (vistas, entorno natural, servicios básicos, acceso
  controlado, vías adoquinadas, escrituras individuales). Sin emojis ni imágenes
  externas.
- Sin canchas, parques ni áreas deportivas. Se habla de "entrada" (nunca "precio de
  entrada").
- Cifras tomadas de `src/data/lotes.ts`: 37 lotes desde 300 m², $120/m², desde
  $36.000, 7 disponibles, entrega noviembre 2027, entrada 50 %, cuotas hasta octubre
  2027, remanente a la firma de la escritura, 3 % de descuento por contado y sorteo de
  un SWM G01 0 km entre 3 participantes.
- La foto del sorteo es la imagen oficial enviada por el cliente; lleva el pie
  "Imagen referencial del vehículo del sorteo".

## Verificación hecha

- `pdfinfo`: **7 páginas**, A4 (594,96 × 841,92 pts), ~2,6 MB.
- Sin páginas en blanco: cada página tiene texto propio (`pdftotext`).
- Fuentes embebidas como CID TrueType (5 pesos, subsetting correcto).
- QR decodificado desde el PDF renderizado a 300 dpi: `https://montebello.ec`.
- Revisión visual de las 7 páginas a 110 y 300 dpi (sin texto cortado ni desbordes).
