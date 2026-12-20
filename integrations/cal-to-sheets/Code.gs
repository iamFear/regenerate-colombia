/**
 * Receptor único de webhooks para Regenerate Colombia:
 *  - Cal.com (reservas)           -> pestaña «Reservas»
 *  - Netlify Forms (formulario)   -> pestaña «Solicitudes»
 * Cada reserva o solicitud nueva envía además un correo de aviso.
 *
 * Configuración: ver README.md de esta carpeta. Propiedades del script:
 *   WEBHOOK_TOKEN  cadena larga y aleatoria (la misma que va en la URL de cada webhook).
 *   NOTIFY_EMAIL   correo(s) que reciben los avisos, separados por coma.
 */
const BOOKINGS = { name: 'Reservas', headers: ['Registrado', 'UID', 'Estado', 'Nombre', 'Correo', 'Zona horaria', 'Inicio', 'Fin', 'Evento', 'Notas', 'Enlace de la reunión'] };
const REQUESTS = { name: 'Solicitudes', headers: ['Registrado', 'ID', 'Nombre', 'Correo', 'WhatsApp', 'Servicio de interés', 'Día preferido', 'Momento del día', 'Autorización'] };
const COL_UID = 2;
const COL_STATUS = 3;

function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('WEBHOOK_TOKEN');
  if (!token || !e || !e.parameter || e.parameter.token !== token) return reply({ ok: false, error: 'unauthorized' });

  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return reply({ ok: false, error: 'invalid json' }); }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const result = body.triggerEvent ? handleBooking(body) : handleForm(body);
    if (result && result.notify) notify(props.getProperty('NOTIFY_EMAIL'), result.notify.subject, result.notify.lines, result.notify.link);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Cal.com ---------- */
function handleBooking(body) {
  const sheet = getSheet(BOOKINGS);
  const event = body.triggerEvent;
  const p = body.payload || {};
  const attendee = (p.attendees && p.attendees[0]) || {};
  const responses = p.responses || {};
  const row = [
    new Date(), p.uid || '', bookingStatus(event),
    attendee.name || (responses.name && responses.name.value) || '',
    attendee.email || (responses.email && responses.email.value) || '',
    attendee.timeZone || '', p.startTime || '', p.endTime || '', p.title || p.eventTitle || '',
    p.additionalNotes || (responses.notes && responses.notes.value) || '',
    (p.videoCallData && p.videoCallData.url) || (p.metadata && p.metadata.videoCallUrl) || p.location || '',
  ];
  const summary = { subject: '', lines: [['Nombre', row[3]], ['Correo', row[4]], ['Inicio', row[6]], ['Evento', row[8]], ['Notas', row[9]]], link: sheetUrl() };

  if (event === 'BOOKING_CREATED' || event === 'BOOKING_REQUESTED') {
    if (findRow(sheet, p.uid)) return null;
    sheet.appendRow(row);
    summary.subject = 'Nueva reserva en Cal.com: ' + row[3];
    return { notify: summary };
  }
  if (event === 'BOOKING_RESCHEDULED') {
    const old = findRow(sheet, p.rescheduleUid || p.uid);
    if (old) sheet.getRange(old, 1, 1, row.length).setValues([row]); else sheet.appendRow(row);
    summary.subject = 'Reserva reprogramada: ' + row[3];
    return { notify: summary };
  }
  if (event === 'BOOKING_CANCELLED' || event === 'BOOKING_REJECTED') {
    const existing = findRow(sheet, p.uid);
    if (existing) sheet.getRange(existing, COL_STATUS).setValue(bookingStatus(event)); else sheet.appendRow(row);
    summary.subject = 'Reserva cancelada: ' + row[3];
    return { notify: summary };
  }
  return null;
}

function bookingStatus(event) {
  return { BOOKING_CREATED: 'Confirmada', BOOKING_REQUESTED: 'Pendiente de aprobación', BOOKING_RESCHEDULED: 'Reprogramada', BOOKING_CANCELLED: 'Cancelada', BOOKING_REJECTED: 'Rechazada' }[event] || event || '';
}

/* ---------- Formulario (Netlify Forms, webhook de salida) ---------- */
function handleForm(body) {
  const sub = body.payload && body.payload.data ? body.payload : body; // Netlify envía el envío directamente
  const d = sub.data || {};
  if (!d.email && !d.name) return null;
  const id = String(sub.id || sub.number || '');
  const sheet = getSheet(REQUESTS);
  if (id && findRow(sheet, id)) return null; // reintento del webhook
  const row = [new Date(), id, d.name || '', d.email || '', d.phone || '', d.service || '', d.preferredDate || '', d.preferredTime || '', d.consent ? 'Aceptada' : ''];
  sheet.appendRow(row);
  return { notify: { subject: 'Nueva solicitud de consulta: ' + row[2], lines: [['Nombre', row[2]], ['Correo', row[3]], ['WhatsApp', row[4]], ['Interés', row[5]], ['Día preferido', row[6]], ['Momento', row[7]]], link: sheetUrl() } };
}

/* ---------- Utilidades ---------- */
function notify(to, subject, lines, link) {
  const recipient = to || Session.getEffectiveUser().getEmail();
  const text = lines.filter(function (l) { return l[1]; }).map(function (l) { return l[0] + ': ' + l[1]; }).join('\n') + (link ? '\n\nHoja de cálculo: ' + link : '');
  try { MailApp.sendEmail(recipient, subject, text); } catch (err) { console.error('No se pudo enviar el aviso: ' + err); }
}

function sheetUrl() { return SpreadsheetApp.getActiveSpreadsheet().getUrl(); }

function getSheet(def) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(def.name);
  if (!sheet) sheet = book.insertSheet(def.name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(def.headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, def.headers.length).setFontWeight('bold');
  }
  return sheet;
}

function findRow(sheet, id) {
  if (!id || sheet.getLastRow() < 2) return 0;
  const hit = sheet.getRange(2, COL_UID, sheet.getLastRow() - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findNext();
  return hit ? hit.getRow() : 0;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
