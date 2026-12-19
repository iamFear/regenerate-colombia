# Validación del 19 de diciembre de 2026

Medición con Lighthouse 13.4.1 y Chrome contra [la web publicada en Netlify](https://regenerate-colombia.netlify.app/).

| Perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | --- | --- | --- | --- |
| Móvil | 100 | 100 | 100 | 100 |
| Escritorio | 100 | 100 | 100 | 100 |

La auditoría mide la carga inicial. Cal.com se descarga al abrir la agenda. Los informes HTML y JSON se generan en reports/ con npm run audit. GitHub Actions exige al menos 96 en cada columna de ambos perfiles. La auditoría se ejecutó desde el Mac, sin ejecutar el flujo remoto de GitHub.

Pasaron 18 pruebas de navegador y 4 de servidor. Chrome envió solicitudes ficticias a una instancia privada con SQLite temporal. Se verificaron la persistencia tras reiniciar, la eliminación por antigüedad y el rechazo de datos inválidos. El servidor de prueba no envió correos.

La comprobación manual de la agenda integrada mostró el evento de Esther, Cal Video, la duración de 30 minutos, la hora de Bogotá, la aprobación obligatoria y horarios seleccionables. No se completó una reserva real.

En producción, el formulario devolvió HTTP 200. Netlify registró la prueba técnica en spam. Se confirmó la carga de Cal.com desde la web publicada.

Se revisó la portada de Esther desde 320 hasta 1920 px. Sobre el fondo azul petróleo, el título blanco alcanza 13,69:1 y el texto cian 9,54:1. La pregunta del segundo bloque conserva el texto continuo y el retrato enlaza a la sección de Esther con el teclado.
