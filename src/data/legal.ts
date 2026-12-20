// Datos legales del responsable. Todos son públicos por ley (identificación del
// proveedor y del responsable del tratamiento); nunca guardes secretos aquí.
const env = import.meta.env;
const read = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export const brand = 'Regenerate Colombia';
export const legal = {
  name: read(env.PUBLIC_PRIVACY_CONTROLLER),
  id: read(env.PUBLIC_LEGAL_ID),
  address: read(env.PUBLIC_LEGAL_ADDRESS),
  phone: read(env.PUBLIC_LEGAL_PHONE),
  email: read(env.PUBLIC_PRIVACY_CONTACT),
  retentionDays: Number(env.PUBLIC_RETENTION_DAYS) || 30,
  updated: '19 de diciembre de 2026',
};

const labels: Record<string, string> = {
  name: 'nombre o razón social (PUBLIC_PRIVACY_CONTROLLER)',
  id: 'cédula o NIT (PUBLIC_LEGAL_ID)',
  address: 'dirección y ciudad (PUBLIC_LEGAL_ADDRESS)',
  phone: 'teléfono (PUBLIC_LEGAL_PHONE)',
  email: 'correo de contacto (PUBLIC_PRIVACY_CONTACT)',
};
export const missingLegal = Object.keys(labels).filter(key => !(legal as Record<string, unknown>)[key]).map(key => labels[key]);

// Una publicación a producción en Netlify no debe salir sin identificar al responsable.
if (process.env.CONTEXT === 'production' && missingLegal.length) {
  throw new Error(`Faltan datos legales obligatorios para publicar: ${missingLegal.join('; ')}.`);
}

/** Valor para mostrar; fuera de producción marca lo pendiente en lugar de ocultarlo. */
export const show = (value: string, label: string) => value || `[por completar: ${label}]`;
