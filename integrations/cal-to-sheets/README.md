# Reservas y solicitudes → Google Sheets + aviso por correo

Un único Google Apps Script recibe dos webhooks y los registra en una hoja de cálculo:

| Origen | Pestaña | Aviso por correo |
| --- | --- | --- |
| Cal.com (reserva creada, reprogramada o cancelada) | `Reservas` | Sí |
| Formulario del sitio (Netlify Forms) | `Solicitudes` | Sí |

Sin servidores ni costos. El aviso llega a las direcciones de `NOTIFY_EMAIL`.

## Instalación (15 minutos, una sola vez)

1. Crea una hoja en [sheets.new](https://sheets.new) con la cuenta de Google de Regenerate («Reservas Regenerate»).
2. **Extensiones → Apps Script**. Borra el contenido y pega [`Code.gs`](./Code.gs). Guarda.
3. **Configuración del proyecto (⚙) → Propiedades del script**, agrega:
   - `WEBHOOK_TOKEN`: cadena larga y aleatoria (por ejemplo, la salida de `openssl rand -hex 24`).
   - `NOTIFY_EMAIL`: el correo (o varios, separados por coma) donde quieres recibir los avisos. Si lo omites, se usa el de la cuenta dueña del script.
4. **Implementar → Nueva implementación → Aplicación web**. *Ejecutar como*: **Yo**. *Quién tiene acceso*: **Cualquier persona**. Autoriza los permisos (hoja y envío de correo) y copia la URL que termina en `/exec`.
5. **Cal.com** → Configuración → Desarrollador → Webhooks → Nuevo:
   - *URL*: `<URL /exec>?token=<WEBHOOK_TOKEN>`
   - *Eventos*: Reserva creada, reprogramada, cancelada (y «solicitada» si el evento requiere aprobación). Usa **Probar**.
6. **Netlify** → Site configuration → Forms → Form notifications → Add notification → **Outgoing webhook**:
   - *Event*: New form submission. *Form*: `consulta`.
   - *URL*: la misma `<URL /exec>?token=<WEBHOOK_TOKEN>`.

Para recibir además el aviso nativo de Netlify, agrega otra notificación de tipo *Email* en el mismo menú.

## Seguridad y límites

- Apps Script no puede leer cabeceras, así que no se verifica la firma HMAC de Cal.com. El script exige el `token` secreto en la URL y rechaza todo lo demás. No publiques esa URL.
- Para rotar el token: cambia `WEBHOOK_TOKEN` y las dos URLs (Cal.com y Netlify).
- Cal.com o Netlify pueden mostrar el webhook como «fallido» porque Apps Script responde con una redirección; la fila se escribe y el aviso se envía igualmente.
- Cuota de correo de Apps Script: 100 envíos/día en cuentas gratuitas, de sobra para este volumen.
- La hoja contiene datos personales (nombre, correo, WhatsApp, notas). Compártela solo con quien deba verla. Está declarada en la política de privacidad.
