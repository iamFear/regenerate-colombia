# Solicitudes y agenda de Regenerate

## Producción

Gestiona los contactos en [Forms → consulta](https://app.netlify.com/projects/regenerate-colombia/forms/6b26e4f537482adb6986914c). Netlify filtra los envíos y puede marcar como spam una solicitud aceptada por HTTP. Revisa ambas bandejas. El primer registro técnico con datos de ejemplo quedó en spam.

La política de conservación es de 30 días. La tarea diaria de Codex se ejecuta a las 7 a. m. de Bogotá y depende de este equipo y de la sesión autorizada. En el Mac con la CLI de Netlify autorizada, `node scripts/retention.mjs` calcula el total vencido de solicitudes verificadas. Añade `--apply` para eliminarlas. El script solo opera sobre los identificadores fijos del sitio y formulario actuales. Si se reemplaza el formulario hay que verificar de nuevo el identificador. Revisa por separado el spam y las copias en correo. Las reservas de Cal.com se gestionan por separado.

## Entorno local

El servidor incluido usa Node 24 y SQLite. Una sola instancia sirve la web compilada y registra contactos en disco. Necesita almacenamiento persistente. Publicar únicamente `dist/` en GitHub Pages o en otro alojamiento estático deja la API fuera del despliegue.

## Configurar

1. Copia `.env.example` a `.env` si todavía no existe. Para activar la recepción define `PUBLIC_BOOKING_ENDPOINT=/api/solicitudes`, el nombre real de quien gestiona los datos en `PUBLIC_PRIVACY_CONTROLLER`, el canal de derechos en `PUBLIC_PRIVACY_CONTACT` y el plazo aprobado en `PUBLIC_RETENTION_DAYS` (entero entre 1 y 3650). Antes de publicar, revisa el aviso y las autorizaciones con la persona responsable.
2. En producción define `SITE_URL` con el origen HTTPS exacto del sitio y usa un proxy HTTPS hacia el servidor. Para pruebas locales deja esa variable vacía y abre el sitio en `http://127.0.0.1:4322`. Sin origen configurado, las solicitudes de navegador solo se aceptan desde localhost o 127.0.0.1.
3. Elige una agenda. Para Cal.com indica el enlace de evento en `PUBLIC_CAL_URL`. Las reservas hechas allí se gestionan en Cal.com. Para la agenda local deja esa variable vacía y define `BOOKING_SLOTS` con las horas autorizadas por Esther, separadas por comas, en formato `AAAA-MM-DDTHH:mm` de Bogotá. Por ejemplo, `2030-07-09T10:00,2030-07-09T14:30` ilustra la sintaxis. Solo se muestran horas válidas, futuras, libres y dentro del plazo de conservación. Sin horas configuradas se admiten solo solicitudes de contacto.
4. Compila e inicia con los mismos valores de entorno. Repite al modificar el aviso o una variable pública. Para actualizar únicamente los horarios locales basta reiniciar el proceso.

```sh
npm ci
npm run build
node --env-file-if-exists=.env server/index.mjs
```

El servidor escucha en `127.0.0.1:4322` por defecto. `HOST` y `PORT` permiten adaptarlo al alojamiento. Si la API está detrás de un proxy, los diez intentos por minuto por IP se comparten entre las visitas que llegan desde la misma IP de proxy. Configura protección adicional por visitante en el proxy. No se confía en cabeceras de IP aportadas por el cliente.

## Operar el registro

La base predeterminada es `~/.regenerate/solicitudes.sqlite`. Define `DATABASE_PATH` para usar un volumen privado persistente fuera del repositorio, de `dist/` y de cualquier carpeta pública. Usa disco cifrado, limita el acceso a la cuenta del servicio y aplica el mismo plazo de conservación a las copias de seguridad. La aplicación elimina registros caducados al arrancar y cada hora mientras está activa. No hay envío automático de correos ni sincronización de SQLite con calendarios externos.

La persona autorizada puede revisar las solicitudes con el cliente SQLite en el servidor. El siguiente comando muestra datos personales en la terminal. Evita ejecutarlo en registros de CI, pantallas compartidas o sesiones grabadas. Usa la ruta configurada si cambiaste la predeterminada.

```sh
sqlite3 -readonly -header -column "$HOME/.regenerate/solicitudes.sqlite" \
  "SELECT datetime(created_at/1000,'unixepoch','-5 hours') AS recibido_colombia,
          name,email,phone,service,preferred_date,preferred_time,slot
     FROM solicitudes ORDER BY created_at DESC LIMIT 30;"
```

Una fila con `slot` vacío requiere contacto para acordar la cita. Una fila con `slot` tiene una hora reservada. Para dejar de ofrecer una hora, retírala de `BOOKING_SLOTS` y reinicia. Esto conserva cualquier reserva existente. Coordina con la persona antes de cancelar o modificar una cita. Al eliminar anticipadamente una fila, su hora vuelve a estar disponible si sigue configurada. Al acortar el plazo de conservación revisa las citas futuras antes de reiniciar.

## Verificación

Tras compilar, ejecuta `node --test server/registro.test.mjs`. Las pruebas usan datos ficticios, un servidor HTTP de bucle local y una base temporal separada. Comprueban persistencia tras reinicio, eliminación por antigüedad, consentimiento, validaciones, límite de intentos, aislamiento entre agendas y exclusión de reservas simultáneas. No envían datos a Cal.com.

`GET /api/horarios` devuelve las horas libres. `POST /api/solicitudes` recibe JSON del mismo origen y devuelve 201 con `registered`, `id` y `slot` después de guardar. Una hora inexistente, caducada u ocupada produce 409. Dos peticiones por la misma hora no pueden crear dos reservas gracias a la restricción única de SQLite. Las solicitudes sin hora admiten múltiples envíos.
