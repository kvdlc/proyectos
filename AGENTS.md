# Almería Residencial — Landing

Landing de una sola página (TanStack Start + Tailwind v4) para el proyecto de 30 lotes en
Saquisilí, Cotopaxi. Sin base de datos: los lotes viven en código y los leads salen por
webhook/WhatsApp.

## Idioma (obligatorio)

- Responder **siempre en español latinoamericano neutro**.
- **NUNCA** voseo argentino: "tú tienes/puedes/quieres", no "vos tenés/podés/querés".
- Imperativos neutros: "crea, ingresa, guarda, agrega, prueba, elige", nunca "creá, ingresá, guardá, agregá, probá, elegí".
- Aplica también a textos de UI y documentación.

## Comandos

- `npm run dev` — servidor de desarrollo (recarga automática).
- `npm run build` — build de producción (Vite + Nitro) y typecheck (`tsc --noEmit`).
- `npm run start` — sirve el build de producción (`.output`).
- `npm run lint` — ESLint.
- `npm run format` — Prettier sobre `src`.
- `npm run test` — Vitest (tests de datos/reglas).
- `iniciar.bat` — mata el puerto 3000, compila si hace falta y abre el sitio en el navegador.

## Convenciones

- **Colores/fuentes**: tokens en `src/styles.css` (`@theme`). No hardcodear colores en componentes
  (`bg-verde`, `text-oro`, `fill-vendido`, etc.).
- **Datos (única fuente de verdad)**:
  - `src/data/lotes.ts` — lotes, bloques y estados (`Disponible | Reservado | Vendido`).
  - `src/data/financiamiento.ts` — regla 50% + cuotas, descuento 3% contado y fecha de escrituras.
  - `src/data/site.ts` — datos de contacto/redes.
  - `src/data/assets.ts` — rutas de imágenes, panorama 360 y plano.
- **Reglas derivadas**: totales, precios y conteos se derivan de `lotes.ts` (`totalLotes`,
  `precioMinimo`, `lotesDisponibles`, ...). No repetir números en la copia.
- **Fecha de escrituras**: usar `FECHA_ENTREGA_ESCRITURAS` / `FECHA_ENTREGA_ESCRITURAS_CORTA`
  de `financiamiento.ts` (actualizar ahí cuando pase Febrero de 2027).
- **Leads**: `src/server/lead.ts` (server function) POSTea al webhook `LEAD_WEBHOOK_URL` con
  fallback a WhatsApp. Variables en `.env.example` (`VITE_META_PIXEL_ID` opcional para el píxel).
- **Visor 360°**: `@photo-sphere-viewer/core` se carga solo en cliente (import dinámico en
  `PanoViewer`). Los panoramas se listan en `assets.panoramicas`.
- **Masterplan**: geometría en `src/components/masterplan/geo.ts`; render en `MasterplanSvg.tsx`;
  lógica de filtros/tabla/comparador en `src/components/masterplan/`.
