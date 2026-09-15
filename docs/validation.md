# Validación de la landing

Medición local de la compilación de producción con Lighthouse 13.4.1.

| Perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | --- | --- | --- | --- |
| Móvil | 99 | 100 | 100 | 100 |
| Escritorio | 99 | 100 | 100 | 100 |

- Compilación Astro y comprobación de tipos completadas.
- Diez pruebas Playwright aprobadas entre escritorio y móvil.
- Imágenes, navegación, acordeones, carrusel, preferencias de movimiento y estados del formulario comprobados.
- Sin desbordamiento horizontal en las vistas revisadas de 1440 y 390 píxeles.
- Npm reportó cero vulnerabilidades tras actualizar las herramientas.
- El formulario permanece en demostración: sin transmisión de datos, almacenamiento ni reserva de citas. Las respuestas de integración se comprobaron con mocks.

Los informes completos están en reports/lighthouse-mobile.html y reports/lighthouse-desktop.html, generados mediante npm run audit. Las métricas reflejan esta ejecución local y deben repetirse en el alojamiento final.
