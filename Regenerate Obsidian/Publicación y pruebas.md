---
title: Publicación y pruebas
tags: [regenerate]
revisado: 2026-12-19
---

# Publicación y pruebas

[[Inicio]] · [[Estado y próximos pasos]] · [[Diseño y código]]

Trabajar desde `/Users/ibrejcha/Documents/ChatGPT/regenerate` con Node 24 y npm. Comprobar `git status -sb` antes de editar.

## Desarrollo local

Compilar con `npm run build`. Ejecutar `npm test` y `npm run test:server`. Para usar la API local, abrir [localhost](http://127.0.0.1:4322/) tras ejecutar `npm start`. La base `~/.regenerate/solicitudes.sqlite` es local y no recibe los envíos públicos.

## Producción

1. Confirmar el proyecto `regenerate-colombia` del equipo Astodev con `netlify status`.
2. Ejecutar `npm run build:netlify`. Revisar `dist-netlify/`, la URL canónica, el formulario y el enlace de agenda.
3. Para publicar una versión aprobada, ejecutar `netlify deploy --prod --no-build --dir=dist-netlify`. Evitar publicar `dist/`, que corresponde al servidor local.
4. Verificar en móvil y escritorio el retrato, el enlace a Esther, la agenda y el formulario detectado. Evitar reservar horas reales en pruebas.
5. Medir con `AUDIT_URL=https://regenerate-colombia.netlify.app/ npm run audit`.

## Última evidencia

El 19 de diciembre de 2026 pasaron 18 pruebas de navegador y 4 de servidor. Lighthouse obtuvo 100 en rendimiento, accesibilidad, buenas prácticas y SEO para móvil y escritorio. La medición se ejecutó desde el Mac sobre la web pública. GitHub Actions exige al menos 96 por categoría y perfil. Falta verificar su ejecución remota.

[Resultados](file:///Users/ibrejcha/Documents/ChatGPT/regenerate/docs/validation.md) · [Configuración de Netlify](file:///Users/ibrejcha/Documents/ChatGPT/regenerate/netlify.toml) · [Flujo de GitHub](file:///Users/ibrejcha/Documents/ChatGPT/regenerate/.github/workflows/lighthouse.yml)
