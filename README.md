# Regenerate Colombia

Landing en español construida con Astro, TypeScript, CSS y GSAP/ScrollTrigger. HTML estático, tipografía Outfit alojada localmente, fotografías generadas y optimizadas en WebP, y logos originales de Regenerate.

## Producción en Netlify

[Web pública](https://regenerate-colombia.netlify.app/) · [Formularios](https://app.netlify.com/projects/regenerate-colombia/forms) · [Despliegues](https://app.netlify.com/projects/regenerate-colombia/deploys)

La publicación es manual. El proyecto en Netlify pertenece al equipo Astodev. Tras comprobar la cuenta y el proyecto con `netlify status`, ejecuta `npm run build:netlify` y `netlify deploy --prod --no-build --dir=dist-netlify`. La configuración local de enlace se excluye de Git. Conserva activada la detección de formularios y comprueba el formulario `consulta` después de publicar.

Netlify Forms recibe los contactos y Cal.com gestiona la agenda. Revisa también la bandeja de spam. SQLite se usa solo para desarrollo local. El sitio público funciona con el Mac apagado.

## Desarrollo

Usa Node 24 y npm para ejecutar la web con registro persistente.

```sh
npm ci
npm run dev
npm run build
npm start
```

Antes de compilar por primera vez, copia `.env.example` a `.env` si todavía no existe. El servidor con API abre en http://127.0.0.1:4322. El modo de desarrollo de Astro y la vista previa estática por sí solos no incluyen la API.

## Edición

- `src/pages/index.astro`: contenido, metadatos y estructura.
- `src/data/site.ts`: servicios, precios aproximados en COP y preguntas frecuentes.
- `src/styles/global.css`: diseño adaptable y extensión visual de la marca.
- `styles/brand.css`: colores originales de `design.md`.
- `src/scripts/main.ts`: animación, navegación, acordeón, carrusel y formulario.
- `public/images/`: imágenes optimizadas y versiones del logo con su dibujo original.
- `Regenerate_assets/`: material de referencia aportado; no se publica automáticamente.

Los precios son ejemplos solicitados para el diseño, no tarifas verificadas. Modifica `src/data/site.ts` antes del lanzamiento.

## Agenda y registro

[Consulta con Esther Gómez](https://cal.com/daniel-burgoa-bicdjk/consulta-esther) abre Cal Video por 30 minutos y requiere aprobación de Daniel. Cal.com administra su propia disponibilidad, las solicitudes de reserva y los correos. El calendario se carga al abrir el diálogo. No se transfieren a Cal.com los datos introducidos en el formulario.

Para la configuración local y la política de conservación consulta [la guía de registro](docs/registro.md). Sin `PUBLIC_BOOKING_ENDPOINT` el formulario informa que no pudo enviar la solicitud y no guarda nada. Una publicación en Netlify con `CONTEXT=production` falla si falta ese endpoint o los datos de contacto (`PUBLIC_PRIVACY_CONTROLLER`, `PUBLIC_LEGAL_PHONE`, `PUBLIC_PRIVACY_CONTACT`; `PUBLIC_LEGAL_ID` y `PUBLIC_LEGAL_ADDRESS` son opcionales), porque las páginas `/privacidad`, `/terminos` y `/cookies` deben identificar al responsable.

## Verificación

Tras compilar, ejecuta `npm test` y `npm run test:server`. Playwright usa Chrome y un servidor aislado en el puerto 4373 con una base temporal. Para medir rendimiento deja `npm start` activo y ejecuta `npm run audit` en otra terminal. Puedes cambiar el destino con `AUDIT_URL` o el navegador con `CHROME_PATH`.

GitHub Actions ejecuta el control en los pull requests, al actualizar main y manualmente. Cada una de las ocho puntuaciones debe superar 95. Los informes HTML y JSON quedan en `reports/` o como artefactos en GitHub durante 14 días.

Consulta los [cinco referentes y las decisiones de diseño](docs/diseno.md).

## Criterios de contenido y diseño

Esther Gómez se presenta como especialista en Epigenética y Nutrigenómica, no como médica. No se publican diagnósticos, promesas de tratamiento, testimonios inventados ni certificaciones no aportadas. El alcance del informe se contrastó con [Epixlife](https://epixlife.com/informe-optimizacion/), que indica que no está destinado a diagnosticar, tratar, curar ni prevenir enfermedades.

Las tres fotografías ambientales fueron generadas para esta web; no representan a Esther ni el equipo físico de Epixlife. La sección de Esther utiliza su fotografía aportada en `public/images/esther.jpg`, optimizada sin alterar el contenido como `esther.webp`. Los logos proceden de `Regenerate_assets/Logo Regenerate/`; solo se ha retirado margen transparente y optimizado su formato. `scripts/prepare-assets.mjs` documenta el procesamiento. Los WebP finales están incluidos y no requieren regeneración.

GSAP fija el título del proceso en escritorio y anima escala/desvanecimiento de la imagen ambiental. Móvil conserva interacciones y transiciones ligeras. `prefers-reduced-motion` desactiva el movimiento; el pie permite pausarlo manualmente. El contenido esencial permanece visible sin animaciones.
