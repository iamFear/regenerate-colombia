# Regenerate Colombia

Landing en español construida con Astro, TypeScript, CSS y GSAP/ScrollTrigger. HTML estático, tipografía Outfit alojada localmente, fotografías generadas y optimizadas en WebP, y logos originales de Regenerate.

## Desarrollo

Requiere Node 22.19 o superior (recomendado Node 24) y npm.

```sh
npm ci
npm run dev
npm run build
npm run preview -- --port 4322
```

Astro muestra el puerto efectivo en la terminal. `dist/` contiene la web lista para alojar en cualquier servidor estático. No utiliza Sites.

## Edición

- `src/pages/index.astro`: contenido, metadatos y estructura.
- `src/data/site.ts`: servicios, precios aproximados en COP y preguntas frecuentes.
- `src/styles/global.css`: diseño adaptable y extensión visual de la marca.
- `styles/brand.css`: colores originales de `design.md`.
- `src/scripts/main.ts`: animación, navegación, acordeón, carrusel y formulario.
- `public/images/`: imágenes optimizadas y versiones del logo con su dibujo original.
- `Regenerate_assets/`: material de referencia aportado; no se publica automáticamente.

Los precios son ejemplos solicitados para el diseño, no tarifas verificadas. Modifica `src/data/site.ts` antes del lanzamiento.

## Conectar el formulario

Por decisión del propietario, la conexión queda pendiente. Sin `PUBLIC_BOOKING_ENDPOINT`, el formulario valida los datos y muestra una demostración: **no transmite ni guarda datos ni reserva citas**.

1. Copia `.env.example` a `.env`.
2. Define `PUBLIC_BOOKING_ENDPOINT` con un endpoint HTTPS propio y `SITE_URL` con el dominio real.
3. El endpoint debe recibir JSON y devolver `2xx` solo después de aceptar la solicitud. Debe validar nuevamente, limitar abusos, gestionar el consentimiento y permitir CORS si está en otro dominio.
4. Completa la información de privacidad: responsable, contacto, retención y derechos. El texto actual explica la demostración.
5. Reconstruye con `npm run build` y prueba con una solicitud autorizada.

Payload: `name`, `email`, `phone`, `service`, `preferredDate` (opcional), `preferredTime`, `consent`, `timezone` (`America/Bogota`). Los nombres de servicio están en `src/data/site.ts`. Nunca pongas claves privadas en variables `PUBLIC_`.

La fecha es una preferencia. El sitio no verifica disponibilidad y no confirma una reserva; eso corresponde a la integración de agenda. El estado de error conserva los datos escritos. Las pruebas simulan respuestas sin enviar mensajes reales.

## Verificación

```sh
npm run check
npm test
npm run audit
```

Playwright usa Chrome instalado y comprueba escritorio y móvil: contenido, imágenes, desbordamiento, acordeón, carrusel, menú, movimiento reducido y formulario. `npm test` usa el puerto 4321 y puede reutilizar un servidor local.

Para Lighthouse, inicia la versión compilada y pasa su puerto si no es 4322:

```sh
AUDIT_URL=http://127.0.0.1:4322 npm run audit
```

En equipos donde Chrome no se detecta, define `CHROME_PATH`. Los informes HTML/JSON se guardan en `reports/`. Las puntuaciones varían con el equipo, la versión de Chrome y el alojamiento; no representan una garantía en producción.

## Criterios de contenido y diseño

Esther Gómez se presenta como especialista en Epigenética y Nutrigenómica, no como médica. No se publican diagnósticos, promesas de tratamiento, testimonios inventados ni certificaciones no aportadas. El alcance del informe se contrastó con [Epixlife](https://epixlife.com/informe-optimizacion/), que indica que no está destinado a diagnosticar, tratar, curar ni prevenir enfermedades.

Las tres fotografías ambientales fueron generadas para esta web; no representan a Esther ni el equipo físico de Epixlife. La sección de Esther utiliza su fotografía aportada en `public/images/esther.jpg`, optimizada sin alterar el contenido como `esther.webp`. Los logos proceden de `Regenerate_assets/Logo Regenerate/`; solo se ha retirado margen transparente y optimizado su formato. `scripts/prepare-assets.mjs` documenta el procesamiento. Los WebP finales están incluidos y no requieren regeneración.

GSAP fija el título del proceso en escritorio y anima escala/desvanecimiento de la imagen ambiental. Móvil conserva interacciones y transiciones ligeras. `prefers-reduced-motion` desactiva el movimiento; el pie permite pausarlo manualmente. El contenido esencial permanece visible sin animaciones.
