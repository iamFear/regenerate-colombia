import { execFileSync } from 'node:child_process';

const siteId = '55ba3a0a-78a4-428b-b039-45bc7cb515cd';
const formId = '6b26e4f537482adb6986914c';
const cutoff = Date.now() - 30 * 86400000;
const apply = process.argv.includes('--apply');

function api(method, data) {
  const result = execFileSync('npx', [
    '--yes', '--package=netlify-cli@27.31.0', '--', 'netlify', 'api', method, '--data', JSON.stringify(data),
  ], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024, timeout: 90000 });
  return result.trim() ? JSON.parse(result) : null;
}

const forms = api('listSiteForms', { site_id: siteId });
if (!forms.some(form => form.id === formId && form.name === 'consulta')) throw new Error('Formulario no reconocido');
const expired = new Set();
for (let page = 1; ; page++) {
  const rows = api('listFormSubmissions', { form_id: formId, page, per_page: 100 });
  if (!Array.isArray(rows)) throw new Error('Respuesta no válida');
  for (const row of rows) {
    if (!/^[a-f0-9]{24}$/.test(row.id) || !Number.isFinite(Date.parse(row.created_at))) {
      throw new Error('Registro no reconocido');
    }
    if (Date.parse(row.created_at) <= cutoff) expired.add(row.id);
  }
  if (rows.length < 100) break;
  if (page >= 100) throw new Error('Revisar paginación antes de continuar');
}
if (apply) {
  for (const id of expired) api('deleteSubmission', { submission_id: id });
}
console.log('Solicitudes verificadas de Regenerate ' + (apply ? 'eliminadas' : 'vencidas'), expired.size);
